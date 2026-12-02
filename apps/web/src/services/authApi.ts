import { UserProfile } from '@hisab/shared';
import { appStorage } from '../lib/storage';

export interface SessionResponse {
  authenticated: boolean;
  user: UserProfile | null;
}

const DEMO_USER: UserProfile = {
  id: 'demo_user_ramesh',
  email: 'ramesh.sharma@example.com',
  name: 'Ramesh Sharma',
  picture: '',
  driveConnected: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
  }
}

export const authApi = {
  /**
   * Sign in with Google Account (client-side GIS) + optional custom Name for greeting
   */
  async loginWithGoogle(customName?: string): Promise<UserProfile> {
    const clientId = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new Error(
        'Google Sign-In is not configured yet (missing VITE_GOOGLE_CLIENT_ID). Use Name + Email or Demo Sign-In below.'
      );
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      throw new Error('Google Sign-In script is still loading. Please try again in a moment.');
    }

    return new Promise<UserProfile>((resolve, reject) => {
      const client = oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            reject(new Error(tokenResponse.error || 'Google sign-in was cancelled.'));
            return;
          }

          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            if (!res.ok) {
              throw new Error('Failed to fetch Google profile.');
            }
            const profile = (await res.json()) as {
              sub: string;
              email: string;
              name?: string;
              picture?: string;
            };

            const displayName = customName?.trim() || profile.name || profile.email.split('@')[0];
            const user: UserProfile = {
              id: `google_${profile.sub}`,
              name: displayName,
              email: profile.email.toLowerCase(),
              picture: profile.picture || '',
              driveConnected: false,
            };

            appStorage.setActiveUser({
              id: user.id,
              name: user.name,
              email: user.email,
            });
            resolve(user);
          } catch (err) {
            reject(err instanceof Error ? err : new Error('Google sign-in failed.'));
          }
        },
      });

      client.requestAccessToken();
    });
  },

  /**
   * Sign in locally with Name + valid Email, scoped per user in storage
   */
  async loginWithCredentials(name: string, email: string): Promise<UserProfile> {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      throw new Error('Please enter your full name (at least 2 characters).');
    }
    if (!isValidEmail(trimmedEmail)) {
      throw new Error('Please enter a valid email address.');
    }

    const user: UserProfile = {
      id: `user_${trimmedEmail.replace(/[^a-z0-9]/g, '_')}`,
      name: trimmedName,
      email: trimmedEmail,
      picture: '',
      driveConnected: false,
    };

    appStorage.setActiveUser({
      id: user.id,
      name: user.name,
      email: user.email,
    });

    return user;
  },

  /**
   * Fetch current authenticated session from local storage
   */
  async getSession(): Promise<SessionResponse> {
    const saved = appStorage.getActiveUser();
    if (saved && saved.email && saved.name) {
      return {
        authenticated: true,
        user: {
          id: saved.id,
          name: saved.name,
          email: saved.email,
          picture: '',
          driveConnected: false,
        },
      };
    }
    return { authenticated: false, user: null };
  },

  /**
   * Instant demo sign-in
   */
  async loginWithDemo(): Promise<UserProfile> {
    appStorage.setActiveUser({
      id: DEMO_USER.id,
      name: DEMO_USER.name,
      email: DEMO_USER.email,
    });
    return DEMO_USER;
  },

  /**
   * Sign out active user
   */
  async logout(): Promise<void> {
    appStorage.setActiveUser(null);
  },
};
