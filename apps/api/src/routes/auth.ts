import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import {
  generatePkce,
  generateRandomString,
  hashToken,
  encryptSecret,
} from '../auth/crypto';

export interface AuthEnv {
  HISAB_AUTH_KV: KVNamespace;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
  ENCRYPTION_KEY?: string;
  APP_URL?: string;
}

const auth = new Hono<{ Bindings: AuthEnv }>();

const SESSION_COOKIE_NAME = '__hisab_session';
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

/**
 * 1. GET /api/auth/google/url
 * Initiates the Google OAuth 2.0 PKCE flow
 */
auth.get('/google/url', async (c) => {
  const clientId = c.env.GOOGLE_CLIENT_ID;
  const appUrl = c.env.APP_URL || 'http://localhost:5173';

  if (!clientId || clientId === 'DEMO_CLIENT_ID') {
    return c.json({
      configured: false,
      message: 'Google OAuth Client ID is not configured yet. Demo mode available.',
    });
  }

  const { codeVerifier, codeChallenge } = await generatePkce();
  const state = generateRandomString(24);

  // Store state and codeVerifier in KV with 10-minute expiry
  await c.env.HISAB_AUTH_KV.put(
    `oauth_state:${state}`,
    JSON.stringify({ codeVerifier, state }),
    { expirationTtl: 600 }
  );

  const redirectUri = `${appUrl}/auth/callback`;
  const scope = [
    'openid',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/drive.file', // Least privilege
  ].join(' ');

  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', clientId);
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', scope);
  googleAuthUrl.searchParams.set('state', state);
  googleAuthUrl.searchParams.set('code_challenge', codeChallenge);
  googleAuthUrl.searchParams.set('code_challenge_method', 'S256');
  googleAuthUrl.searchParams.set('access_type', 'offline');
  googleAuthUrl.searchParams.set('prompt', 'consent');

  return c.json({
    configured: true,
    url: googleAuthUrl.toString(),
  });
});

/**
 * 2. POST /api/auth/google/callback
 * Exchanges authorization code for tokens, encrypts refresh token,
 * stores session in KV, and issues HttpOnly cookie
 */
auth.post('/google/callback', async (c) => {
  const body = await c.req.json<{ code?: string; state?: string }>();
  const { code, state } = body;

  if (!code || !state) {
    return c.json({ error: 'Missing code or state parameter' }, 400);
  }

  // 1. Verify state nonce from KV
  const storedStateRaw = await c.env.HISAB_AUTH_KV.get(`oauth_state:${state}`);
  if (!storedStateRaw) {
    return c.json({ error: 'Invalid or expired OAuth state' }, 400);
  }

  const storedState = JSON.parse(storedStateRaw) as { codeVerifier: string; state: string };
  // One-time use: delete from KV immediately
  await c.env.HISAB_AUTH_KV.delete(`oauth_state:${state}`);

  const clientId = c.env.GOOGLE_CLIENT_ID;
  const clientSecret = c.env.GOOGLE_CLIENT_SECRET;
  const encryptionKey = c.env.ENCRYPTION_KEY || 'default-fallback-key-32-chars-long!';
  const appUrl = c.env.APP_URL || 'http://localhost:5173';
  const redirectUri = `${appUrl}/auth/callback`;

  // 2. Exchange code with Google
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId || '',
      client_secret: clientSecret || '',
      code,
      code_verifier: storedState.codeVerifier,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    const errorText = await tokenResponse.text();
    return c.json({ error: `Failed to exchange token with Google: ${errorText}` }, 400);
  }

  const tokenData = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    id_token: string;
  };

  // 3. Retrieve user profile from Google
  const userResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userResponse.ok) {
    return c.json({ error: 'Failed to fetch user profile from Google' }, 400);
  }

  const userProfile = (await userResponse.json()) as {
    sub: string;
    email: string;
    name: string;
    picture: string;
  };

  // 4. Encrypt Refresh Token using AES-256-GCM and store in KV (Server-side ONLY)
  if (tokenData.refresh_token) {
    const encryptedToken = await encryptSecret(tokenData.refresh_token, encryptionKey);
    await c.env.HISAB_AUTH_KV.put(
      `user_tokens:${userProfile.sub}`,
      JSON.stringify({
        encryptedRefreshToken: encryptedToken.ciphertext,
        iv: encryptedToken.iv,
        accessToken: tokenData.access_token,
        accessTokenExpiresAt: Math.floor(Date.now() / 1000) + tokenData.expires_in,
      }),
      { expirationTtl: 90 * 24 * 60 * 60 } // 90 days
    );
  }

  // 5. Create secure server-side session in KV
  const rawSessionToken = generateRandomString(32);
  const sessionHash = await hashToken(rawSessionToken);

  const sessionPayload = {
    userId: userProfile.sub,
    email: userProfile.email,
    name: userProfile.name,
    picture: userProfile.picture,
    createdAt: Math.floor(Date.now() / 1000),
    lastActiveAt: Math.floor(Date.now() / 1000),
  };

  await c.env.HISAB_AUTH_KV.put(
    `session:${sessionHash}`,
    JSON.stringify(sessionPayload),
    { expirationTtl: SESSION_MAX_AGE_SECONDS }
  );

  // 6. Set HttpOnly, Secure, SameSite=Lax cookie
  const isHttps = c.req.url.startsWith('https:');
  setCookie(c, SESSION_COOKIE_NAME, rawSessionToken, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return c.json({
    success: true,
    user: {
      id: userProfile.sub,
      email: userProfile.email,
      name: userProfile.name,
      picture: userProfile.picture,
    },
  });
});

/**
 * 3. GET /api/auth/session
 * Validates current session from HttpOnly cookie
 */
auth.get('/session', async (c) => {
  const sessionToken = getCookie(c, SESSION_COOKIE_NAME);

  if (!sessionToken) {
    return c.json({ authenticated: false, user: null });
  }

  const sessionHash = await hashToken(sessionToken);
  const sessionRaw = await c.env.HISAB_AUTH_KV.get(`session:${sessionHash}`);

  if (!sessionRaw) {
    // Clear invalid or expired cookie
    deleteCookie(c, SESSION_COOKIE_NAME, { path: '/' });
    return c.json({ authenticated: false, user: null });
  }

  const session = JSON.parse(sessionRaw) as {
    userId: string;
    email: string;
    name: string;
    picture: string;
  };

  return c.json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      name: session.name,
      picture: session.picture,
    },
  });
});

/**
 * 4. POST /api/auth/logout
 * Destroys session from KV and removes session cookie
 */
auth.post('/logout', async (c) => {
  const sessionToken = getCookie(c, SESSION_COOKIE_NAME);

  if (sessionToken) {
    const sessionHash = await hashToken(sessionToken);
    await c.env.HISAB_AUTH_KV.delete(`session:${sessionHash}`);
  }

  deleteCookie(c, SESSION_COOKIE_NAME, { path: '/' });
  return c.json({ success: true });
});

/**
 * 5. POST /api/auth/demo-login
 * Development & Preview helper: Allows testing full signed-in state
 * without requiring real Google Cloud Client Secrets
 */
auth.post('/demo-login', async (c) => {
  const rawSessionToken = generateRandomString(32);
  const sessionHash = await hashToken(rawSessionToken);

  const demoUser = {
    userId: 'demo_user_10293847',
    email: 'ramesh.sharma@gmail.com',
    name: 'Ramesh Sharma',
    picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: Math.floor(Date.now() / 1000),
    lastActiveAt: Math.floor(Date.now() / 1000),
  };

  await c.env.HISAB_AUTH_KV.put(
    `session:${sessionHash}`,
    JSON.stringify(demoUser),
    { expirationTtl: SESSION_MAX_AGE_SECONDS }
  );

  const isHttps = c.req.url.startsWith('https:');
  setCookie(c, SESSION_COOKIE_NAME, rawSessionToken, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return c.json({
    success: true,
    user: {
      id: demoUser.userId,
      email: demoUser.email,
      name: demoUser.name,
      picture: demoUser.picture,
    },
  });
});

export default auth;
