'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User, UserRole } from '@/types';
import { api } from './api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseJwt(token: string): { id?: number; email?: string; role?: UserRole } | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const decoded = JSON.parse(jsonPayload);

    const idStr =
      decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
      decoded['nameid'] ||
      decoded['sub'] ||
      decoded['id'];
    const email =
      decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
      decoded['email'];
    const role =
      decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      decoded['role'];

    return {
      id: idStr ? parseInt(idStr, 10) : undefined,
      email: email as string,
      role: (role as UserRole) || 'Student',
    };
  } catch (e) {
    console.error('Failed to parse JWT', e);
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();
  const pathname = usePathname();

  const loadUserFromToken = useCallback(async (jwt: string) => {
    try {
      const parsed = parseJwt(jwt);
      if (!parsed || !parsed.id) {
        throw new Error('Invalid token');
      }

      // First create fallback user from claims
      const fallbackUser: User = {
        id: parsed.id,
        name: parsed.email?.split('@')[0] || 'User',
        email: parsed.email || '',
        role: parsed.role || 'Student',
      };
      setUser(fallbackUser);

      // Fetch fresh full user profile from backend
      try {
        const fullUser = await api.getUserById(parsed.id);
        if (fullUser) {
          setUser(fullUser);
        }
      } catch (err) {
        console.warn('Could not fetch full user details, using token claims', err);
      }
    } catch {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      loadUserFromToken(storedToken);
    } else {
      setIsLoading(false);
    }
  }, [loadUserFromToken]);

  const login = async (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    await loadUserFromToken(newToken);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  const refreshUser = async () => {
    if (token && user?.id) {
      try {
        const fullUser = await api.getUserById(user.id);
        setUser(fullUser);
      } catch (e) {
        console.error('Failed to refresh user', e);
      }
    }
  };

  // Route protection
  useEffect(() => {
    if (isLoading) return;
    const isAuthRoute = pathname.startsWith('/login') || pathname === '/';
    if (!token && !isAuthRoute) {
      router.push('/login');
    }
  }, [token, isLoading, pathname, router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
