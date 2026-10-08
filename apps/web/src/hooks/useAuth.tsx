import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { UserProfile } from '@hisab/shared';
import { authApi } from '../services/authApi';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isActionLoading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  loginWithDemo: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isActionLoading, setIsActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const session = await authApi.getSession();
      if (session.authenticated && session.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }
    } catch (err: any) {
      console.warn('Session check warning:', err.message);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle OAuth code/state in callback URL automatically
  useEffect(() => {
    const handleCallbackParam = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');

      if (code && state) {
        setIsLoading(true);
        setError(null);
        try {
          const res = await authApi.exchangeCode(code, state);
          if (res.success && res.user) {
            setUser(res.user);
            // Clean URL query parameters without reloading
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } catch (err: any) {
          setError(err.message || 'Google authentication failed. Please try again.');
        } finally {
          setIsLoading(false);
        }
      } else {
        checkSession();
      }
    };

    handleCallbackParam();
  }, [checkSession]);

  const loginWithGoogle = async () => {
    setIsActionLoading(true);
    setError(null);
    try {
      const data = await authApi.getGoogleAuthUrl();
      if (data.configured && data.url) {
        // Redirect browser to Google Consent Screen
        window.location.href = data.url;
      } else {
        // When Google OAuth keys are not configured yet, notify user and provide demo login
        setError(data.message || 'Google OAuth is not configured on the server yet.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to start Google sign-in. Please try again.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const loginWithDemo = async () => {
    setIsActionLoading(true);
    setError(null);
    try {
      const res = await authApi.demoLogin();
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Demo sign-in failed.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const logout = async () => {
    setIsActionLoading(true);
    try {
      await authApi.logout();
      setUser(null);
    } catch (err: any) {
      console.error('Logout error:', err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isActionLoading,
        error,
        loginWithGoogle,
        loginWithDemo,
        logout,
        clearError,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
