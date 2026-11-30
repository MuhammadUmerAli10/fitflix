'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, apiClient } from '@fitflix/api-client';
import { User, UserRole, RegisterData } from './types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, context?: string) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<void>;
  hasRole: (role: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, attempt to restore session, then set up unauthorized handler
  useEffect(() => {
    async function restoreSession() {
      try {
        // Explicitly refresh first — avoids the 401 → refresh → retry dance on every page load
        const refreshed = await apiClient.tryRefresh();
        if (refreshed) {
          // me() may still throw (e.g. user deleted mid-session) — outer catch handles it
          const userData = await api.auth.me();
          setUser(userData);
        } else {
          setUser(null); // explicit: no valid refresh token → signed out
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);

        // Set up unauthorized handler AFTER session restore completes.
        // This handler catches 401s that occur mid-session (e.g. refresh token expires).
        const authAppUrl = process.env.NEXT_PUBLIC_AUTH_APP_URL || 'http://localhost:3001';
        const appContext = process.env.NEXT_PUBLIC_APP_CONTEXT;
        const loginUrl = appContext
          ? `${authAppUrl}/login?context=${appContext}`
          : `${authAppUrl}/login`;
        apiClient.setOnUnauthorized(() => {
          setUser(null);
          apiClient.setAccessToken(null);
          window.location.href = loginUrl;
        });
      }
    }
    restoreSession();
    return () => apiClient.setOnUnauthorized(null);
  }, []);

  const login = async (email: string, password: string, context?: string): Promise<User> => {
    const { user, accessToken } = await api.auth.login({ email, password }, context);
    setUser(user);
    apiClient.setAccessToken(accessToken);
    return user;
  };

  const register = async (data: RegisterData): Promise<User> => {
    const { user, accessToken } = await api.auth.register(data);
    setUser(user);
    apiClient.setAccessToken(accessToken);
    return user;
  };

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
    apiClient.setAccessToken(null);
  };

  const hasRole = (role: UserRole) => user?.role === role;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
