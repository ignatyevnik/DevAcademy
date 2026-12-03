import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { safeGetItem, safeSetItem } from './storage';

export type Theme = 'light' | 'dark';

interface ThemeApi {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

const STORAGE_KEY = 'theme';
const Ctx = createContext<ThemeApi | null>(null);

function getStoredTheme(): Theme | null {
  const stored = safeGetItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : null;
}

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#17211c' : '#2c9e66');
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  // Явный выбор пользователя: только его сохраняем в localStorage и
  // приоритезируем над системной темой.
  const explicitRef = useRef<boolean>(getStoredTheme() !== null);

  useEffect(() => {
    applyTheme(theme);
    if (explicitRef.current) safeSetItem(STORAGE_KEY, theme);
  }, [theme]);

  // Слушаем системные изменения, пока пользователь не выбрал тему вручную.
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      if (explicitRef.current) return;
      setThemeState(e.matches ? 'dark' : 'light');
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const setTheme = (next: Theme) => {
    explicitRef.current = true;
    setThemeState(next);
  };

  const toggle = () => {
    explicitRef.current = true;
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  return <Ctx.Provider value={{ theme, toggle, setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
