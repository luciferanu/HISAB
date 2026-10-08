/**
 * Cryptographic helpers for OAuth 2.0 PKCE, session hashing,
 * and AES-256-GCM server-side encryption.
 * Uses the standard Web Crypto API (SubtleCrypto).
 */

function bufferToBase64Url(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlToUint8Array(base64url: string): Uint8Array {
  let base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generate PKCE code_verifier and code_challenge (RFC 7636)
 */
export async function generatePkce(): Promise<{ codeVerifier: string; codeChallenge: string }> {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  const codeVerifier = bufferToBase64Url(randomBytes);

  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const hash = await crypto.subtle.digest('SHA-256', data);
  const codeChallenge = bufferToBase64Url(hash);

  return { codeVerifier, codeChallenge };
}

/**
 * Generate cryptographically secure random state nonce
 */
export function generateRandomString(byteLength = 32): string {
  const randomBytes = new Uint8Array(byteLength);
  crypto.getRandomValues(randomBytes);
  return bufferToBase64Url(randomBytes);
}

/**
 * Compute SHA-256 hex digest of a token
 */
export async function hashToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Derives a 256-bit AES-GCM CryptoKey from a secret passphrase or hex string
 */
async function getCryptoKey(rawKey: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(rawKey.padEnd(32, '0').slice(0, 32));
  return crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt a sensitive token (e.g. Google refresh token) using AES-256-GCM
 */
export async function encryptSecret(
  plaintext: string,
  keyString: string
): Promise<{ ciphertext: string; iv: string }> {
  const key = await getCryptoKey(keyString);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encodedPlaintext = new TextEncoder().encode(plaintext);

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encodedPlaintext
  );

  return {
    ciphertext: bufferToBase64Url(encryptedBuffer),
    iv: bufferToBase64Url(iv),
  };
}

/**
 * Decrypt an AES-256-GCM ciphertext
 */
export async function decryptSecret(
  encrypted: { ciphertext: string; iv: string },
  keyString: string
): Promise<string> {
  const key = await getCryptoKey(keyString);
  const iv = base64UrlToUint8Array(encrypted.iv);
  const ciphertextBuffer = base64UrlToUint8Array(encrypted.ciphertext);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    ciphertextBuffer as unknown as BufferSource
  );

  return new TextDecoder().decode(decryptedBuffer);
}
