import { useDeferredValue, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  PlayCircle,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import { getCatalog, baseCatalogBySlug } from '@/data/catalog';
import { getCatalogVersion, subscribeCatalog } from '@/data/catalog-events';
import { useProgress } from '@/lib/progress';
import { useAuth } from '@/lib/auth';
import { Header } from '@/components/Header';
import { CourseCard } from '@/components/CourseCard';
import { tracks } from '@/data/tracks';
import { TrackCard } from '@/components/TrackCard';
import { ProgressExport } from '@/components/ProgressExport';
import { Button } from '@/components/ui/button';
import { ReportError } from '@/components/ReportError';
import { categories, courseCategory } from '@/data/categories';
import type { CategoryId } from '@/data/categories';
import { cn } from '@/lib/utils';
import { StreakWidget } from '@/components/StreakWidget';

type CategoryFilter = 'all' | CategoryId | 'other';

const LEVEL_ORDER = ['Новичок', 'Средний', 'Продвинутый'] as const;

export default function Home() {
  const catalogVersion = useSyncExternalStore(subscribeCatalog, getCatalogVersion);
  const catalog = useMemo(() => {
    // getCatalog читает localStorage; версия — сигнал пересчитать после редактора.
    void catalogVersion;
    return getCatalog();
  }, [catalogVersion]);
  const allTags = useMemo(
    () => ['Все', ...Array.from(new Set(catalog.flatMap((c) => c.tags)))],
    [catalog],
  );
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [tag, setTag] = useState('Все');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const deferredQuery = useDeferredValue(query);
  const { state, totalStats, courseProgress, getDueCount } = useProgress();
  const { mode: authMode } = useAuth();
  const dueCount = useMemo(() => getDueCount(), [getDueCount]);

  // URL → state
  useEffect(() => {
    setQuery(params.get('q') ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('q')]);

  // state → URL (replace)
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (query) next.set('q', query); else next.delete('q');
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const stats = useMemo(() => totalStats(), [totalStats]);
  const totalSteps = useMemo(() => catalog.reduce((a, c) => a + c.steps, 0), [catalog]);

  const inProgressCourses = useMemo(
    () => catalog.filter((c) => {
      const p = courseProgress(c.slug);
      return p.done > 0 && p.pct < 100;
    }),
    [catalog, courseProgress],
  );

  const completedCourses = useMemo(
    () => catalog.filter((c) => courseProgress(c.slug).pct === 100),
    [catalog, courseProgress],
  );

  // Продолжаем последний посещённый курс, где реально есть прогресс
  // (хотя бы один пройденный шаг). Иначе — «Начать обучение»: после сброса
  // прогресса не должно оставаться «Продолжить» на пустом курсе.
  const continueTarget = useMemo(() => {
    const entries = Object.entries(state.lastVisited).sort((a, b) => b[1].ts - a[1].ts);
    for (const [slug, visit] of entries) {
      const course = catalog.find((c) => c.slug === slug);
      const progress = course ? courseProgress(slug) : null;
      if (course && visit.lessonId && progress && progress.done > 0) {
        return {
          to: `/course/${course.slug}/lesson/${visit.lessonId}?step=${visit.stepIndex}`,
          label: 'Продолжить обучение',
          courseTitle: course.title,
        };
      }
    }
    const first = catalog[0];
    return {
      to: first ? `/course/${first.slug}` : '/',
      label: 'Начать обучение',
      courseTitle: '',
    };
  }, [state.lastVisited, courseProgress, catalog]);

  const bySearch = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return catalog.filter((c) => {
      const byTag = tag === 'Все' || c.tags.includes(tag);
      const byQuery =
        !q || [c.title, c.subtitle, c.description ?? '', ...c.tags].join(' ').toLowerCase().includes(q);
      return byTag && byQuery;
    });
  }, [deferredQuery, tag, catalog]);

  const countsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const course of bySearch) {
      const cat = courseCategory[course.slug] ?? 'other';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }, [bySearch]);

  const visibleCourses = useMemo(
    () =>
      category === 'all'
        ? bySearch
        : bySearch.filter((c) => (courseCategory[c.slug] ?? 'other') === category),
    [bySearch, category],
  );

  const levelOrder = LEVEL_ORDER;
  const coursesByLevel = useMemo(
    () =>
      levelOrder
        .map((level) => ({ level, courses: visibleCourses.filter((c) => c.level === level) }))
        .filter((group) => group.courses.length > 0),
    [visibleCourses, levelOrder],
  );

  const hasCustomCourses = useMemo(
    () => catalog.some((c) => !baseCatalogBySlug.has(c.slug)),
    [catalog],
  );

  const isFiltering = query.trim().length > 0 || tag !== 'Все' || category !== 'all';

  const resetFilters = () => {
    setQuery('');
    setTag('Все');
    setCategory('all');
  };

  const filterProps: FiltersProps = {
    query,
    onQueryChange: setQuery,
    tag,
    onTagChange: setTag,
    tags: allTags,
    category,
    onCategoryChange: setCategory,
    totalCount: bySearch.length,
    counts: countsByCategory,
    hasCustom: hasCustomCourses,
    isFiltering,
    onReset: resetFilters,
  };

  return (
    <div className="min-h-dvh">
      <Header />

      <main className="mx-auto max-w-6xl px-4 pb-20">
        <div className="md:grid md:grid-cols-[236px_minmax(0,1fr)] md:gap-8 lg:gap-10">
          {/* Левая панель: продолжить/повторить/завершено и навигация по каталогу */}
          <aside className="hidden md:block">
            <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pb-4 pr-1 pt-8 [scrollbar-width:thin]">
              <div className="space-y-5">
                {inProgressCourses.length > 0 && (
                  <section aria-labelledby="sidebar-continue">
                    <h2
                      id="sidebar-continue"
                      className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      Продолжить
                    </h2>
                    <div className="max-h-56 space-y-1 overflow-y-auto [scrollbar-width:thin]">
                      {inProgressCourses.map((c) => {
                        const p = courseProgress(c.slug);
                        return (
                          <Link
                            key={c.slug}
                            to={`/course/${c.slug}`}
                            className="block rounded-md px-2.5 py-2 transition-colors hover:bg-accent/50"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-xs font-medium text-foreground">
                                {c.title}
                              </span>
                              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                                {p.pct}%
                              </span>
                            </div>
                            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-secondary">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${p.pct}%` }}
                              />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                )}

                {dueCount > 0 && (
                  <Link
                    to="/review"
                    className="flex items-center justify-between rounded-lg border border-primary/30 bg-accent/20 px-3 py-2 text-sm transition-colors hover:bg-accent/30"
                  >
                    <span className="font-semibold text-primary">Повторить</span>
                    <span className="text-[11px] text-muted-foreground">{dueCount} вопросов</span>
                  </Link>
                )}

                {completedCourses.length > 0 && (
                  <details className="group">
                    <summary className="flex cursor-pointer select-none items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      Завершено
                      <span className="rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold text-primary">
                        {completedCourses.length}
                      </span>
                      <ChevronDown
                        className="ml-auto h-3.5 w-3.5 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="mt-1 space-y-0.5">
                      {completedCourses.map((c) => (
                        <Link
                          key={c.slug}
                          to={`/course/${c.slug}`}
                          className="block truncate rounded px-2.5 py-1 text-xs text-foreground/75 hover:bg-accent/50 hover:text-foreground"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  </details>
                )}

                <div className="border-t border-border pt-4">
                  <CatalogFilters layout="sidebar" {...filterProps} />
                </div>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            {/* Dashboard hero */}
            <section className="relative isolate mt-6 overflow-hidden rounded-2xl border border-primary/20 bg-card px-5 py-6 shadow-sm sm:mt-8 sm:px-7 sm:py-8">
              <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))]" />
                Личный учебный центр
                {authMode === 'offline' && (
                  <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2 py-1 normal-case tracking-normal text-muted-foreground">
                    <WifiOff className="h-3 w-3 text-primary" aria-hidden="true" />
                    Офлайн-режим
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0">
                  <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                    Инженерная база знаний<span className="text-primary">.</span>
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Развивайте инженерные навыки через короткие уроки, практику в песочницах и проверку знаний.
                    Ваш прогресс и учебные маршруты — в одном месте.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-start gap-2">
                  <Button asChild className="min-h-11 shadow-[0_8px_24px_-12px_hsl(var(--primary)/0.8)]">
                    <Link to={continueTarget.to}>
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      {continueTarget.label}
                      <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  {continueTarget.courseTitle && (
                    <span className="max-w-[230px] truncate text-xs text-muted-foreground">
                      {continueTarget.courseTitle}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Dashboard overview: только метрики, уже доступные из текущего прогресса */}
            <section aria-label="Обзор обучения" className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
              <div className="rounded-xl border border-border/80 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  Курсы в каталоге
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums">{catalog.length}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">доступно для изучения</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  Начато
                  <PlayCircle className="h-4 w-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums">{stats.started}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">курсов с посещениями</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  Завершено
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums">{completedCourses.length}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">полностью пройденных курсов</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-card/80 p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  Общий прогресс
                  <span className="text-xs font-semibold text-primary">{stats.donePct}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${stats.donePct}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">{totalSteps} учебных шагов в каталоге</p>
              </div>
            </section>

            <div className="mt-4 rounded-xl border border-border/80 bg-card/70 p-3 sm:p-4">
              <StreakWidget />
            </div>

            {inProgressCourses.length > 0 && (
              <section className="mt-8" aria-labelledby="continue-learning-title">
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">Ваш маршрут</p>
                    <h2 id="continue-learning-title" className="mt-1 text-lg font-bold tracking-tight">Продолжить обучение</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">{inProgressCourses.length} в процессе</span>
                    <Link
                      to="/learning"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      Все курсы
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {inProgressCourses.slice(0, 2).map((course) => {
                    const progress = courseProgress(course.slug);
                    return (
                      <Link
                        key={course.slug}
                        to={`/course/${course.slug}`}
                        className="group rounded-xl border border-border/80 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Курс</p>
                            <h3 className="mt-1 line-clamp-2 font-semibold leading-snug">{course.title}</h3>
                          </div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
                        </div>
                        <div className="mt-5 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{progress.done} из {progress.total} шагов</span>
                          <span className="font-semibold tabular-nums text-primary">{progress.pct}%</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${progress.pct}%` }} />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Каталог: на десктопе фильтры в левой панели, на мобильных — здесь */}
            <section id="catalog" className="mt-8 w-full scroll-mt-20">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold tracking-tight">Каталог курсов</h2>
                <span className="text-xs text-muted-foreground" aria-live="polite" aria-atomic="true">
                  {visibleCourses.length} из {catalog.length}
                </span>
              </div>

              <div className="mt-3 md:hidden">
                <CatalogFilters layout="inline" {...filterProps} />
              </div>

              {visibleCourses.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-border bg-card p-8 text-center">
                  <p className="font-semibold">Ничего не найдено</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Попробуйте другой запрос или сбросьте фильтры.
                  </p>
                  {isFiltering && (
                    <Button variant="outline" size="sm" className="mt-3" onClick={resetFilters}>
                      Сбросить фильтры
                    </Button>
                  )}
                </div>
              ) : (
                <div className="mt-4 space-y-7">
                  {coursesByLevel.map(({ level, courses: levelCourses }) => (
                    <section key={level} aria-labelledby={`level-${level}`}>
                      <div className="flex items-center gap-3">
                        <h3
                          id={`level-${level}`}
                          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                        >
                          {level}
                        </h3>
                        <span className="text-[11px] tabular-nums text-muted-foreground/70">
                          {levelCourses.length}
                        </span>
                        <div className="h-px flex-1 bg-border" aria-hidden="true" />
                      </div>
                      <div className="mt-3 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {levelCourses.map((c) => <CourseCard key={c.slug} course={c} />)}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </section>

            {/* Треки — компактной лентой после каталога */}
            <section id="tracks" className="mt-12 scroll-mt-20">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold tracking-tight">Треки обучения</h2>
                <span className="text-xs text-muted-foreground">Готовые маршруты под роль</span>
              </div>
              <div className="-mx-4 mt-3 flex items-stretch gap-3 overflow-x-auto px-4 pb-4 [scrollbar-width:thin]">
                {tracks.map((t) => (
                  <div key={t.slug} className="flex w-[280px] shrink-0 snap-start">
                    <TrackCard track={t} />
                  </div>
                ))}
              </div>
            </section>

            <ProgressExport />
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-semibold text-foreground">
              Dev<span className="text-primary">Академия</span>
            </p>
            <p className="text-xs">Прогресс хранится локально на этом устройстве</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <ReportError context="Главная" className="bg-background" />
          </div>
        </div>
      </footer>
    </div>
  );
}

interface FiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  tag: string;
  onTagChange: (value: string) => void;
  tags: string[];
  category: CategoryFilter;
  onCategoryChange: (value: CategoryFilter) => void;
  totalCount: number;
  counts: Map<string, number>;
  hasCustom: boolean;
  isFiltering: boolean;
  onReset: () => void;
}

function CatalogFilters({
  layout,
  query,
  onQueryChange,
  tag,
  onTagChange,
  tags,
  category,
  onCategoryChange,
  totalCount,
  counts,
  hasCustom,
  isFiltering,
  onReset,
}: FiltersProps & { layout: 'sidebar' | 'inline' }) {
  const isSidebar = layout === 'sidebar';

  const categoryItems: { id: CategoryFilter; title: string; count: number }[] = [
    { id: 'all', title: 'Все курсы', count: totalCount },
    ...categories.map((cat) => ({
      id: cat.id as CategoryFilter,
      title: cat.title,
      count: counts.get(cat.id) ?? 0,
    })),
    ...(hasCustom
      ? [{ id: 'other' as CategoryFilter, title: 'Мои курсы', count: counts.get('other') ?? 0 }]
      : []),
  ];

  return (
    <div className={isSidebar ? 'space-y-5' : 'space-y-3'}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={isSidebar ? 'Поиск по курсам…' : 'Найти курс: docker, sql…'}
          aria-label="Поиск по каталогу курсов"
          className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-9 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Очистить поиск"
            className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isSidebar ? (
        <nav aria-label="Категории курсов" className="space-y-0.5">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Категории
          </p>
          {categoryItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onCategoryChange(item.id)}
              aria-pressed={category === item.id}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                category === item.id
                  ? 'bg-primary/10 font-semibold text-primary'
                  : 'text-foreground/75 hover:bg-accent/50 hover:text-foreground',
              )}
            >
              <span className="truncate">{item.title}</span>
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                {item.count}
              </span>
            </button>
          ))}
        </nav>
      ) : (
        <div
          role="group"
          aria-label="Категории курсов"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:thin]"
        >
          {categoryItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onCategoryChange(item.id)}
              aria-pressed={category === item.id}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                category === item.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground/75 hover:border-primary/40 hover:text-foreground',
              )}
            >
              {item.title}
              <span
                className={cn(
                  'text-[11px] tabular-nums',
                  category === item.id ? 'text-primary-foreground/80' : 'text-muted-foreground',
                )}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>
      )}

      <details className="group">
        <summary className="inline-flex cursor-pointer select-none items-center gap-1.5 rounded-md px-1 py-0.5 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Темы
          {tag !== 'Все' && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
              {tag}
            </span>
          )}
          <ChevronDown
            className="h-3.5 w-3.5 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div role="group" aria-label="Фильтр по темам" className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onTagChange(t)}
              aria-pressed={tag === t}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                tag === t
                  ? 'border-primary/50 bg-primary/10 text-primary'
                  : 'border-transparent bg-muted/50 text-muted-foreground hover:text-foreground',
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </details>

      {isFiltering && (
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Сбросить фильтры
        </button>
      )}
    </div>
  );
}
