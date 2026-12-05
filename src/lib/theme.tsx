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

function getInitialTheme(): Theme {
  return getStoredTheme() ?? 'dark';
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#0b1220' : '#0891b2');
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

  // Каркас по умолчанию тёмно-синий; пользователь может переключить тему вручную.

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
