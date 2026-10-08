import { UserProfile } from '@hisab/shared';

const API_BASE = '/api/auth';

export interface SessionResponse {
  authenticated: boolean;
  user: UserProfile | null;
}

export interface GoogleUrlResponse {
  configured: boolean;
  url?: string;
  message?: string;
}

export interface AuthCallbackResponse {
  success: boolean;
  user?: UserProfile;
  error?: string;
}

const DEMO_USER: UserProfile = {
  id: 'demo_user_10293847',
  email: 'ramesh.sharma@gmail.com',
  name: 'Ramesh Sharma',
  picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  driveConnected: true,
};

export const authApi = {
  /**
   * Fetch the Google OAuth PKCE authorization URL from backend
   */
  async getGoogleAuthUrl(): Promise<GoogleUrlResponse> {
    try {
      const res = await fetch(`${API_BASE}/google/url`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      return await res.json();
    } catch {
      return {
        configured: false,
        message: 'Google OAuth backend is in offline/preview mode. Please use the Instant Demo sign-in below to test.',
      };
    }
  },

  /**
   * Exchange OAuth authorization code and state with backend
   */
  async exchangeCode(code: string, state: string): Promise<AuthCallbackResponse> {
    const res = await fetch(`${API_BASE}/google/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ code, state }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Authentication code exchange failed');
    }
    return data;
  },

  /**
   * Fetch current authenticated session from HttpOnly cookie
   */
  async getSession(): Promise<SessionResponse> {
    try {
      const res = await fetch(`${API_BASE}/session`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'include',
      });
      if (!res.ok) {
        // Check local preview session fallback
        const previewUser = sessionStorage.getItem('hisab_preview_user');
        if (previewUser) {
          return { authenticated: true, user: JSON.parse(previewUser) };
        }
        return { authenticated: false, user: null };
      }
      return await res.json();
    } catch {
      // In offline or standalone preview mode, check sessionStorage
      const previewUser = sessionStorage.getItem('hisab_preview_user');
      if (previewUser) {
        return { authenticated: true, user: JSON.parse(previewUser) };
      }
      return { authenticated: false, user: null };
    }
  },

  /**
   * Log out and invalidate session cookie
   */
  async logout(): Promise<void> {
    sessionStorage.removeItem('hisab_preview_user');
    try {
      await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {}
  },

  /**
   * Demo / Preview login helper for testing
   */
  async demoLogin(): Promise<AuthCallbackResponse> {
    try {
      const res = await fetch(`${API_BASE}/demo-login`, {
        method: 'POST',
        credentials: 'include',
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {}

    // Fallback: If backend is not currently connected in standalone preview,
    // establish preview session in sessionStorage
    sessionStorage.setItem('hisab_preview_user', JSON.stringify(DEMO_USER));
    return {
      success: true,
      user: DEMO_USER,
    };
  },
};
