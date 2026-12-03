import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthUser, Role } from './auth-db';

const SESSION_KEY = 'devacademy-auth-session-v1';

export interface AuthApi {
  user: AuthUser | null;
  ready: boolean;
  needsSetup: boolean;
  dbError: string | null;
  login: (username: string, password: string) => Promise<void>;
  setupAdmin: (username: string, password: string) => Promise<void>;
  createUser: (username: string, password: string, role: Role) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
  listUsers: () => Promise<AuthUser[]>;
  logout: () => void;
}

const AuthCtx = createContext<AuthApi | null>(null);

function readSessionId(): number | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: unknown };
    return typeof parsed.id === 'number' ? parsed.id : null;
  } catch {
    return null;
  }
}

function saveSession(user: AuthUser | null): void {
  try {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id }));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // localStorage может быть недоступен — сессия просто не переживёт перезагрузку.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const dbRef = useRef<typeof import('./auth-db') | null>(null);

  const loadDb = useCallback(async () => {
    dbRef.current ??= await import('./auth-db');
    return dbRef.current;
  }, []);

  const refreshUsers = useCallback(async () => {
    const db = await loadDb();
    return db.listUsers();
  }, [loadDb]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = await loadDb();
        const users = await db.listUsers();
        if (cancelled) return;
        setNeedsSetup(users.length === 0);
        const id = readSessionId();
        const current = id === null ? undefined : users.find((u) => u.id === id);
        setUser(current ?? null);
      } catch (error) {
        if (!cancelled) {
          setDbError(error instanceof Error ? error.message : String(error));
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadDb]);

  const login = useCallback(async (username: string, password: string) => {
    const db = await loadDb();
    const found = await db.loginUser(username, password);
    if (!found) throw new Error('Неверное имя пользователя или пароль');
    setUser(found);
    setNeedsSetup(false);
    saveSession(found);
  }, [loadDb]);

  const setupAdmin = useCallback(async (username: string, password: string) => {
    const db = await loadDb();
    if ((await db.countUsers()) > 0) throw new Error('Администратор уже создан');
    const created = await db.createUser(username, password, 'admin');
    // Переносим прогресс, накопленный до появления профилей.
    try {
      const guest = localStorage.getItem('devlearn-progress-v1');
      const target = `devlearn-progress-v1:u${created.id}`;
      if (guest && !localStorage.getItem(target)) localStorage.setItem(target, guest);
    } catch {
      // localStorage может быть недоступен — не критично.
    }
    setUser(created);
    setNeedsSetup(false);
    saveSession(created);
  }, [loadDb]);

  const createUser = useCallback(async (username: string, password: string, role: Role) => {
    if (user?.role !== 'admin') throw new Error('Недостаточно прав');
    const db = await loadDb();
    await db.createUser(username, password, role);
    setNeedsSetup(false);
  }, [loadDb, user]);

  const deleteUser = useCallback(async (id: number) => {
    if (user?.role !== 'admin') throw new Error('Недостаточно прав');
    if (user.id === id) throw new Error('Нельзя удалить текущего пользователя');
    const db = await loadDb();
    await db.deleteUser(id);
  }, [loadDb, user]);

  const logout = useCallback(() => {
    setUser(null);
    saveSession(null);
  }, []);

  const value = useMemo<AuthApi>(() => ({
    user,
    ready,
    needsSetup,
    dbError,
    login,
    setupAdmin,
    createUser,
    deleteUser,
    listUsers: refreshUsers,
    logout,
  }), [user, ready, needsSetup, dbError, login, setupAdmin, createUser, deleteUser, refreshUsers, logout]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** Для ProgressProvider в тестах и preview без AuthProvider. */
export function useAuthOptional(): AuthApi | null {
  return useContext(AuthCtx);
}
