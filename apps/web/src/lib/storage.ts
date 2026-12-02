/**
 * Storage wrapper designed for web localStorage today and easy replacement
 * with Capacitor Preferences / AsyncStorage / SQLite when wrapping as a mobile app.
 */

const ACTIVE_USER_KEY = 'hisab_active_user';

export interface LocalUserSession {
  id: string;
  name: string;
  email: string;
}

function normalizeEmailKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
}

export function getUserStoragePrefix(email?: string | null): string {
  if (!email) return 'hisab_guest_';
  return `hisab_u_${normalizeEmailKey(email)}_`;
}

export const appStorage = {
  getActiveUser(): LocalUserSession | null {
    try {
      const raw = localStorage.getItem(ACTIVE_USER_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as LocalUserSession;
    } catch {
      return null;
    }
  },

  setActiveUser(user: LocalUserSession | null): void {
    try {
      if (!user) {
        localStorage.removeItem(ACTIVE_USER_KEY);
      } else {
        localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
      }
    } catch {
      // Ignore storage quota errors
    }
  },

  getUserItem<T>(key: string, email?: string | null): T | null {
    try {
      const activeEmail = email ?? this.getActiveUser()?.email;
      const prefix = getUserStoragePrefix(activeEmail);
      const raw = localStorage.getItem(`${prefix}${key}`);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  setUserItem<T>(key: string, value: T, email?: string | null): void {
    try {
      const activeEmail = email ?? this.getActiveUser()?.email;
      const prefix = getUserStoragePrefix(activeEmail);
      localStorage.setItem(`${prefix}${key}`, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  },

  removeUserItem(key: string, email?: string | null): void {
    try {
      const activeEmail = email ?? this.getActiveUser()?.email;
      const prefix = getUserStoragePrefix(activeEmail);
      localStorage.removeItem(`${prefix}${key}`);
    } catch {
      // Ignore
    }
  },
};
