import { Link, useLocation, useNavigate } from 'react-router';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, GraduationCap, Menu, X, Bookmark, StickyNote, LogOut, Shield, LayoutDashboard, BookOpen, RotateCcw, Code2, Route } from 'lucide-react';
import { useSearch } from '@/components/SearchProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useProgress } from '@/lib/progress';
import { useAuth } from '@/lib/auth';
import { getCatalog } from '@/data/catalog';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openSearch } = useSearch();
  const { state } = useProgress();
  const { user, logout, mode: authMode } = useAuth();
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  // Считаем общий прогресс по всем курсам
  const globalPct = useMemo(() => {
    const catalog = getCatalog();
    let total = 0;
    for (const c of catalog) total += c.steps;
    const known = new Set(catalog.map((c) => c.slug));
    let done = 0;
    for (const key of Object.keys(state.done)) {
      if (known.has(key.split(':')[0])) done++;
    }
    return total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  }, [state.done]);
  const bookmarksCount = Object.keys(state.bookmarks).length;

  const notesCount = Object.keys(state.notes).length;
  const canEdit = authMode === 'offline' || user?.role === 'admin';

  const goMyCourses = () => {
    setMobileOpen(false);
    const scroll = () => {
      const el = document.getElementById('my-courses') ?? document.getElementById('catalog');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname !== '/') {
      navigate('/');
      scrollTimerRef.current = window.setTimeout(scroll, 120);
    } else {
      scroll();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.65)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
      <div className="header-search-grid mx-auto h-[68px] max-w-[1480px] items-center gap-3 px-4 sm:gap-5 lg:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex min-h-[44px] items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20 ring-1 ring-white/10">
              <GraduationCap className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
            </span>
            <span className="text-[17px] font-bold tracking-tight">
              Dev<span className="text-primary">Академия</span>
            </span>
          </Link>

          {globalPct > 0 && (
            <div className="hidden lg:flex items-center gap-2 ml-2 pl-4 border-l border-border/50">
              <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${globalPct}%` }} />
              </div>
              <span className="text-xs font-semibold text-muted-foreground">{globalPct}%</span>
            </div>
          )}
        </div>

        <div className="hidden justify-center md:flex">
          <button
            type="button"
            onClick={openSearch}
            className="relative flex h-10 w-full max-w-[560px] items-center gap-2 rounded-xl border border-border/80 bg-card/70 px-3.5 text-sm text-muted-foreground shadow-sm transition-all hover:border-primary/40 hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">Поиск курсов, уроков и тем...</span>
            <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
              Ctrl K
            </kbd>
          </button>
        </div>

        <nav className="ml-auto hidden items-center justify-end gap-1.5 md:flex">
          <button
            type="button"
            onClick={goMyCourses}
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/75 transition-colors hover:bg-accent/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Моё обучение
          </button>

          <ThemeToggle />

          {authMode !== 'offline' && user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-md px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-foreground lg:flex"
              title="Пользователи и роли"
            >
              <Shield className="h-4 w-4" /> Админка
            </Link>
          )}

          {authMode !== 'offline' && (
            <>
              <span className="hidden max-w-[120px] truncate text-sm font-medium text-muted-foreground lg:block" title={user?.username}>
                {user?.username}
              </span>
              <button
                type="button"
                onClick={logout}
                className="hidden h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent lg:grid"
                aria-label="Выйти"
                title="Выйти"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </nav>

        <button
          type="button"
          className="ml-auto grid h-11 w-11 place-items-center rounded-xl border border-border/70 bg-card/70 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className="hidden border-t border-border/60 bg-card/35 md:block">
        <nav aria-label="Основная навигация" className="mx-auto flex h-11 max-w-[1480px] items-center gap-1 px-4 lg:px-7">
          {[
            { to: '/', label: 'Обзор', icon: LayoutDashboard, exact: true },
            { to: '/bookmarks', label: 'Закладки', icon: Bookmark },
            { to: '/notes', label: 'Заметки', icon: StickyNote },
            { to: '/review', label: 'Повторение', icon: RotateCcw },
            ...(canEdit ? [{ to: '/editor', label: 'Редактор', icon: Code2 }] : []),
          ].map(({ to, label, icon: Icon, exact }) => {
            const active = exact ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
          <button
            type="button"
            onClick={goMyCourses}
            className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Моё обучение
          </button>
          <Link
            to="/"
            onClick={() => window.setTimeout(() => document.getElementById('tracks')?.scrollIntoView({ behavior: 'smooth' }), 100)}
            className="inline-flex h-8 items-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            Треки
          </Link>
          <div className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]" />
            {authMode === 'offline' ? 'Офлайн-режим' : 'Серверный режим'}
          </div>
        </nav>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 pb-4 pt-3 md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openSearch();
            }}
            className="flex w-full h-11 items-center gap-2 rounded-md border border-input bg-transparent px-3 text-sm text-muted-foreground hover:bg-accent"
          >
            <Search className="h-4 w-4" />
            Поиск курсов, уроков и тем...
          </button>
          <div className="mt-2 flex flex-col">
            <button
              type="button"
              onClick={goMyCourses}
              className="rounded-md px-3 py-3 text-left text-sm font-medium hover:bg-accent"
            >
              Моё обучение
            </button>
            <Link
              to="/review"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 rounded-md px-3 py-3 text-left text-sm font-medium ${
                location.pathname === '/review' ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
              }`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Повторение
            </Link>
            {canEdit && (
              <Link
                to="/editor"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-md px-3 py-3 text-left text-sm font-medium ${
                  location.pathname === '/editor' ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
                }`}
              >
                <Code2 className="h-4 w-4" aria-hidden="true" /> Редактор курсов
              </Link>
            )}
            <div className="flex items-center px-3 py-1">
              <ThemeToggle />
              <span className="ml-2 text-sm font-medium">Сменить тему</span>
            </div>
            <Link
              to="/notes"
              onClick={() => setMobileOpen(false)}
              className={`rounded-md px-3 py-3 text-left text-sm font-medium ${
                location.pathname === '/notes' ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
              }`}
            >
              Мои заметки {notesCount > 0 && `(${notesCount})`}
            </Link>
            <Link
              to="/bookmarks"
              onClick={() => setMobileOpen(false)}
              className={`rounded-md px-3 py-3 text-left text-sm font-medium ${
                location.pathname === '/bookmarks' ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
              }`}
            >
              Закладки {bookmarksCount > 0 && `(${bookmarksCount})`}
            </Link>
            {authMode !== 'offline' && user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-3 text-left text-sm font-medium hover:bg-accent"
              >
                Админка
              </Link>
            )}
            {authMode !== 'offline' && (
              <div className="mt-1 flex items-center justify-between gap-2 border-t border-border px-3 pt-3">
                <span className="truncate text-sm font-medium">{user?.username}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent"
                >
                  <LogOut className="h-4 w-4" /> Выйти
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
