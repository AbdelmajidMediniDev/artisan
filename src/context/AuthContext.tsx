import React, { createContext, useCallback, useContext, useState } from 'react';
import { apiRequest, setAuthToken } from '../lib/api';
import type { Artisan, User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  artisan: Artisan | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ user: User; artisan?: Artisan }>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    shopName?: string;
    city?: string;
    specialty?: string;
    phone?: string;
  }) => Promise<{ user: User; artisan?: Artisan }>;
  logout: () => void;
  updateUserLocal: (user: User) => void;
  updateArtisanLocal: (artisan: Artisan) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; user: User; artisan?: Artisan }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    setArtisan(res.artisan || null);
    return { user: res.user, artisan: res.artisan };
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
      shopName?: string;
      city?: string;
      specialty?: string;
      phone?: string;
    }) => {
      const res = await apiRequest<{ token: string; user: User; artisan?: Artisan }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
      setArtisan(res.artisan || null);
      return { user: res.user, artisan: res.artisan };
    },
    []
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setArtisan(null);
  }, []);

  const updateUserLocal = useCallback((nextUser: User) => {
    setUser(nextUser);
  }, []);

  const updateArtisanLocal = useCallback((nextArtisan: Artisan) => {
    setArtisan(nextArtisan);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        artisan,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        updateUserLocal,
        updateArtisanLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
