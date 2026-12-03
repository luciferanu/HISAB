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

export function isDemoUser(user?: { id?: string; email?: string } | null): boolean {
  if (!user) return false;
  return user.id === 'demo_user_ramesh' || user.email?.toLowerCase() === 'ramesh.sharma@example.com';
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

  /**
   * Export all projects and records for the active user as a JSON backup string
   */
  exportUserBackup(email?: string | null): string {
    const activeEmail = email ?? this.getActiveUser()?.email;
    const prefix = getUserStoragePrefix(activeEmail);
    const data: Record<string, unknown> = {};

    for (let i = 0; i < localStorage.length; i++) {
      const fullKey = localStorage.key(i);
      if (fullKey && fullKey.startsWith(prefix)) {
        const shortKey = fullKey.slice(prefix.length);
        try {
          data[shortKey] = JSON.parse(localStorage.getItem(fullKey) || 'null');
        } catch {
          data[shortKey] = localStorage.getItem(fullKey);
        }
      }
    }

    return JSON.stringify(
      {
        app: 'HISAB',
        version: 1,
        exportedAt: new Date().toISOString(),
        email: activeEmail || 'guest',
        data,
      },
      null,
      2
    );
  },

  /**
   * Restore projects and records from a JSON backup string into the active user's namespace
   */
  importUserBackup(jsonString: string, email?: string | null): { keysRestored: number } {
    const parsed = JSON.parse(jsonString) as { app?: string; data?: Record<string, unknown> };
    if (!parsed || parsed.app !== 'HISAB' || !parsed.data || typeof parsed.data !== 'object') {
      throw new Error('Invalid HISAB backup file.');
    }

    const activeEmail = email ?? this.getActiveUser()?.email;
    const prefix = getUserStoragePrefix(activeEmail);
    let keysRestored = 0;

    for (const [shortKey, value] of Object.entries(parsed.data)) {
      localStorage.setItem(`${prefix}${shortKey}`, JSON.stringify(value));
      keysRestored++;
    }

    return { keysRestored };
  },
};
