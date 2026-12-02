import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { UserProfile } from '@hisab/shared';
import { authApi } from '../services/authApi';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isActionLoading: boolean;
  error: string | null;
  loginWithGoogle: (customName?: string) => Promise<void>;
  loginWithCredentials: (name: string, email: string) => Promise<void>;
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

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const loginWithGoogle = async (customName?: string) => {
    setIsActionLoading(true);
    setError(null);
    try {
      const loggedInUser = await authApi.loginWithGoogle(customName);
      setUser(loggedInUser);
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const loginWithCredentials = async (name: string, email: string) => {
    setIsActionLoading(true);
    setError(null);
    try {
      const loggedInUser = await authApi.loginWithCredentials(name, email);
      setUser(loggedInUser);
    } catch (err: any) {
      setError(err.message || 'Sign-in failed. Please check your name and email.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const loginWithDemo = async () => {
    setIsActionLoading(true);
    setError(null);
    try {
      const demoUser = await authApi.loginWithDemo();
      setUser(demoUser);
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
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
      setUser(null);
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
        loginWithCredentials,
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

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
