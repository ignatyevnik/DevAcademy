import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthApi, AuthMode, AuthUser, Role } from './auth-types';

export const AUTH_MODE: AuthMode =
  (import.meta.env.VITE_AUTH_MODE as AuthMode | undefined) ?? 'offline';

const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) ?? '/api').replace(/\/$/, '');

const AuthCtx = createContext<AuthApi | null>(null);

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = (await response.json().catch(() => null)) as
    | { error?: string; user?: AuthUser; users?: AuthUser[]; needsSetup?: boolean }
    | null;
  if (!response.ok) {
    throw new Error(data?.error ?? `Ошибка сервера: HTTP ${response.status}`);
  }
  return data as T;
}

export function ServerAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await request<{ user: AuthUser | null; needsSetup: boolean }>('/auth/me');
      setUser(data.user);
      setNeedsSetup(data.needsSetup);
      setDbError(null);
    } catch (error) {
      setDbError(error instanceof Error ? error.message : String(error));
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (identifier: string, password: string) => {
    const data = await request<{ user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login: identifier, password }),
    });
    setUser(data.user);
    setNeedsSetup(false);
    setDbError(null);
  }, []);

  const setupAdmin = useCallback(async (username: string, email: string, password: string) => {
    const data = await request<{ user: AuthUser }>('/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
    setUser(data.user);
    setNeedsSetup(false);
    setDbError(null);
  }, []);

  const requestRegistration = useCallback(async (email: string, username: string, password: string) => {
    await request('/auth/register/request', {
      method: 'POST',
      body: JSON.stringify({ email, username, password }),
    });
  }, []);

  const verifyRegistration = useCallback(async (email: string, code: string) => {
    const data = await request<{ user: AuthUser }>('/auth/register/verify', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
    setUser(data.user);
    setNeedsSetup(false);
    setDbError(null);
  }, []);

  const createUser = useCallback(async (username: string, email: string, password: string, role: Role) => {
    await request('/admin/users', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, role }),
    });
  }, []);

  const deleteUser = useCallback(async (id: number) => {
    await request(`/admin/users/${id}`, { method: 'DELETE' });
  }, []);

  const listUsers = useCallback(async () => {
    const data = await request<{ users: AuthUser[] }>('/admin/users');
    return data.users;
  }, []);

  const logout = useCallback(() => {
    void request('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setUser(null);
  }, []);

  const value = useMemo<AuthApi>(() => ({
    mode: 'server',
    user,
    ready,
    needsSetup,
    dbError,
    login,
    setupAdmin,
    createUser,
    requestRegistration,
    verifyRegistration,
    deleteUser,
    listUsers,
    logout,
  }), [user, ready, needsSetup, dbError, login, setupAdmin, createUser, requestRegistration, verifyRegistration, deleteUser, listUsers, logout]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function OfflineAuthProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AuthApi>(() => ({
    mode: 'offline',
    user: { id: 0, username: 'Офлайн', role: 'admin', createdAt: '' },
    ready: true,
    needsSetup: false,
    dbError: null,
    login: async () => { throw new Error('В офлайн-версии вход отключён'); },
    setupAdmin: async () => { throw new Error('В офлайн-версии вход отключён'); },
    createUser: async () => { throw new Error('В офлайн-версии управление пользователями отключено'); },
    requestRegistration: async () => { throw new Error('В офлайн-версии регистрация отключена'); },
    verifyRegistration: async () => { throw new Error('В офлайн-версии регистрация отключена'); },
    deleteUser: async () => { throw new Error('В офлайн-версии управление пользователями отключено'); },
    listUsers: async () => [],
    logout: () => undefined,
  }), []);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function useAuthOptional(): AuthApi | null {
  return useContext(AuthCtx);
}

export { AuthCtx };
