'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  getPalette,
  SafeRouteApiClient,
  type SafeRouteThemePalette,
  type SafeUser,
  type ThemeMode,
} from '@saferoute/shared';

const TOKEN_STORAGE_KEY = 'saferoute_admin_token';
const THEME_STORAGE_KEY = 'saferoute_web_theme_v2';

interface AdminContextValue {
  user: SafeUser | null;
  token: string | null;
  isInitializing: boolean;
  mode: ThemeMode;
  palette: SafeRouteThemePalette;
  api: SafeRouteApiClient;
  toggleTheme: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [mode, setMode] = useState<ThemeMode>('dark');

  const api = useMemo(
    () =>
      new SafeRouteApiClient({
        getBaseUrl: () => '',
        getToken: () =>
          typeof window !== 'undefined'
            ? window.localStorage.getItem(TOKEN_STORAGE_KEY)
            : null,
      }),
    []
  );

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setMode(savedTheme);
        }
        const savedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
        if (savedToken) {
          const profile = await api.fetchProfile(savedToken);
          if (profile.user.role === 'admin' && active) {
            setToken(savedToken);
            setUser(profile.user);
          } else {
            window.localStorage.removeItem(TOKEN_STORAGE_KEY);
          }
        }
      } catch {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      } finally {
        if (active) setIsInitializing(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [api]);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api.login(email, password);
      if (result.user.role !== 'admin') {
        throw new Error(
          'This portal is restricted to Safety Operations Administrators. Commuters should use the SafeRoute Android app.'
        );
      }
      window.localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
    },
    [api]
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const palette = useMemo(() => getPalette(mode), [mode]);

  const value = useMemo<AdminContextValue>(
    () => ({
      user,
      token,
      isInitializing,
      mode,
      palette,
      api,
      toggleTheme,
      login,
      logout,
    }),
    [user, token, isInitializing, mode, palette, api, toggleTheme, login, logout]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdminContext() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdminContext must be used inside AdminProvider');
  }
  return ctx;
}
