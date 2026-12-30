import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { safeGetItem, safeSetItem } from './storage';

export type Theme = 'light' | 'dark';

export interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeApi {
  theme: Theme;
  toggle: (origin?: ThemeOrigin) => void;
  setTheme: (t: Theme, origin?: ThemeOrigin) => void;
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

let transitionTimer: number | null = null;

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition: () => void;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionLike;
};

function applyTheme(theme: Theme, animate = false): void {
  const root = document.documentElement;
  if (animate) {
    root.classList.add('theme-transition');
    if (transitionTimer !== null) window.clearTimeout(transitionTimer);
    // Даём браузеру зафиксировать transition-property до смены палитры.
    void root.offsetWidth;
  }
  root.classList.toggle('dark', theme === 'dark');

  const color = theme === 'dark' ? '#0b0d14' : '#f3f3f7';
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', color);
  });

  if (animate) {
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transition');
      transitionTimer = null;
    }, 320);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  // Явный выбор пользователя: только его сохраняем в localStorage и
  // приоритезируем над системной темой.
  const explicitRef = useRef<boolean>(getStoredTheme() !== null);
  const mountedRef = useRef(false);
  const skipColorTransitionRef = useRef(false);

  useEffect(() => {
    applyTheme(theme, mountedRef.current && !skipColorTransitionRef.current);
    skipColorTransitionRef.current = false;
    mountedRef.current = true;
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

  const transitionTo = (next: Theme, origin?: ThemeOrigin) => {
    if (next === theme) return;
    explicitRef.current = true;

    const viewDocument = document as ViewTransitionDocument;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Без View Transitions (или при reduced-motion) работает обычный
    // плавный переход цветов из CSS.
    if (!viewDocument.startViewTransition || reduceMotion) {
      setThemeState(next);
      return;
    }

    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    try {
      // Во время снимка новой темы не запускаем параллельный color-transition:
      // иначе View Transition получит уже промежуточные цвета.
      skipColorTransitionRef.current = true;
      const transition = viewDocument.startViewTransition(() => {
        flushSync(() => setThemeState(next));
      });
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 700,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => {
          // Браузер может отменить View Transition при быстром повторном клике.
        });
    } catch {
      skipColorTransitionRef.current = false;
      setThemeState(next);
    }
  };

  const setTheme = (next: Theme, origin?: ThemeOrigin) => {
    transitionTo(next, origin);
  };

  const toggle = (origin?: ThemeOrigin) => {
    transitionTo(theme === 'dark' ? 'light' : 'dark', origin);
  };

  return <Ctx.Provider value={{ theme, toggle, setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
