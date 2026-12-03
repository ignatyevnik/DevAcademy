import { createContext, useCallback, useContext, useEffect, useMemo, useState, useRef } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { getCatalog, type CourseMeta } from '@/data/catalog';
import type { SrsCard } from './srs';
import { calculateSrs } from './srs';
import { useStreak } from './streak';
import { MAX_NOTE_LENGTH, parseStoredProgress, stripDangerousKeys } from './progress-schema';
import { safeGetItem, safeSetItem } from './storage';
import { useAuthOptional } from './auth';

const STORAGE_KEY = 'devlearn-progress-v1';

function storageKeyFor(userId?: number): string {
  return userId ? `${STORAGE_KEY}:u${userId}` : STORAGE_KEY;
}

export type QuizResult = 'ok' | 'partial' | 'fail';

export interface ProgressState {
  done: Record<string, true>;
  lastVisited: Record<string, { lessonId: string; stepIndex: number; ts: number }>;
  quizResults: Record<string, 'ok' | 'partial' | 'fail'>;
  bookmarks: Record<string, true>; // ключ: `${courseSlug}:${lessonId}`
  notes: Record<string, string>; // <-- ДОБАВИТЬ: ключ `${courseSlug}:${stepId}`
  srs: Record<string, SrsCard>;
}

const empty: ProgressState = { done: {}, lastVisited: {}, quizResults: {}, bookmarks: {}, notes: {}, srs: {} };

export function stepKey(slug: string, stepId: string) {
  return `${slug}:${stepId}`;
}

function load(storageKey: string): ProgressState {
  // Импорт и localStorage валидируются одной схемой: битая форма
  // (например, "done": null) не должна ронять приложение.
  return parseStoredProgress(safeGetItem(storageKey)) ?? empty;
}

const RANK: Record<QuizResult, number> = { fail: 0, partial: 1, ok: 2 };

interface ProgressApi {
  state: ProgressState;
  /** Режим предпросмотра: ничего не пишем и не показываем тосты. */
  preview: boolean;
  isStepDone: (slug: string, stepId: string) => boolean;
  completeStep: (slug: string, stepId: string) => void;
  setQuizResult: (slug: string, stepId: string, result: QuizResult) => void;
  quizResult: (slug: string, stepId: string) => QuizResult | undefined;
  visit: (slug: string, lessonId: string, stepIndex: number) => void;
  courseProgress: (slug: string) => { done: number; total: number; pct: number };
  lessonProgress: (slug: string, stepIds: string[]) => number;
  resetCourse: (slug: string) => void;
  replaceState: (newState: ProgressState) => void;
  totalStats: () => { started: number; donePct: number };
  isBookmarked: (slug: string, lessonId: string) => boolean;
  toggleBookmark: (slug: string, lessonId: string) => void;
  getNote: (slug: string, stepId: string) => string;
  setNote: (slug: string, stepId: string, text: string) => void;
  recordSrsAnswer: (slug: string, stepId: string, result: QuizResult) => void;
  getDueCount: () => number;
  getDueKeys: () => { slug: string; stepId: string }[];
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const auth = useAuthOptional();
  const storageKey = storageKeyFor(auth?.user?.id);
  const [state, setState] = useState<ProgressState>(() => load(storageKey));
  const { recordActivity } = useStreak();
  const prevDoneRef = useRef(state.done);
  // Импорт/синхронизация вкладок не должны начислять «активность» за все шаги.
  const skipActivityRef = useRef(false);
  const storageWarnedRef = useRef(false);

  useEffect(() => {
    const prev = prevDoneRef.current;
    const curr = state.done;
    if (skipActivityRef.current) {
      skipActivityRef.current = false;
      prevDoneRef.current = curr;
      return;
    }
    let added = 0;
    for (const k in curr) {
      if (!prev[k]) added++;
    }
    if (added > 0) {
      recordActivity(added * 2); // Считаем каждый шаг за 2 минуты
    }
    prevDoneRef.current = curr;
  }, [state.done, recordActivity]);

  useEffect(() => {
    const saved = safeSetItem(storageKey, JSON.stringify(state));
    if (!saved && !storageWarnedRef.current) {
      storageWarnedRef.current = true;
      toast.error('Не удалось сохранить прогресс: хранилище браузера переполнено или недоступно');
    }
  }, [state, storageKey]);

  // Стабилен, пока не изменились заметки: черновик в textarea не стирается
  // при ответах на квизы и прочих изменений прогресса.
  const getNote = useCallback((slug: string, stepId: string) => {
    return state.notes[`${slug}:${stepId}`] || '';
  }, [state.notes]);

  const setNote = useCallback((slug: string, stepId: string, text: string) => {
    const key = `${slug}:${stepId}`;
    // Ограничение длины — защита от переполнения localStorage.
    const value = text.slice(0, MAX_NOTE_LENGTH);
    setState((s) => {
      const nextNotes = { ...s.notes };
      if (!value.trim()) {
        delete nextNotes[key];
      } else {
        nextNotes[key] = value;
      }
      return { ...s, notes: nextNotes };
    });
  }, []);

  // Синхронизация между вкладками: иначе устаревшая вкладка перезаписывала
  // прогресс из свежей своим полным снапшотом.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey || !event.newValue) return;
      const incoming = parseStoredProgress(event.newValue);
      if (!incoming) return;
      skipActivityRef.current = true;
      setState(incoming);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storageKey]);

  const completeStep = useCallback((slug: string, stepId: string) => {
    setState((s) => {
      const k = stepKey(slug, stepId);
      if (s.done[k]) return s;
      return { ...s, done: { ...s.done, [k]: true } };
    });
  }, []);

  const setQuizResult = useCallback((slug: string, stepId: string, result: QuizResult) => {
    setState((s) => {
      const k = stepKey(slug, stepId);
      const prev = s.quizResults[k];
      if (prev && RANK[prev] >= RANK[result]) return s;
      return { ...s, quizResults: { ...s.quizResults, [k]: result } };
    });
  }, []);

  const visit = useCallback((slug: string, lessonId: string, stepIndex: number) => {
    setState((s) => ({
      ...s,
      lastVisited: { ...s.lastVisited, [slug]: { lessonId, stepIndex, ts: Date.now() } },
    }));
  }, []);

  const api = useMemo<ProgressApi>(() => {
    const countDoneInCourse = (slug: string) => {
      const meta = getCatalog().find((c) => c.slug === slug) as CourseMeta | undefined;
      if (!meta) return { done: 0, total: 0 };
      let done = 0;
      const prefix = `${slug}:`;
      for (const key of Object.keys(state.done)) {
        if (key.startsWith(prefix)) done++;
      }
      return { done, total: meta.steps };
    };

    return {
      state,
      preview: false,
      isStepDone: (slug, stepId) => !!state.done[stepKey(slug, stepId)],
      completeStep,
      setQuizResult,
      quizResult: (slug, stepId) => state.quizResults[stepKey(slug, stepId)],
      visit,
      replaceState: (newState) => {
        // Импорт файла — не повод начислять минуты активности за все шаги.
        skipActivityRef.current = true;
        const cleaned = stripDangerousKeys(newState);
        setState({
          done: cleaned.done ?? {},
          lastVisited: cleaned.lastVisited ?? {},
          quizResults: cleaned.quizResults ?? {},
          bookmarks: cleaned.bookmarks ?? {},
          notes: cleaned.notes ?? {},
          srs: cleaned.srs ?? {}
        });
      },

      courseProgress: (slug) => {
        const { done, total } = countDoneInCourse(slug);
        return { done, total, pct: total ? Math.min(100, Math.round((done / total) * 100)) : 0 };
      },
      lessonProgress: (slug, stepIds) => {
        if (!stepIds.length) return 0;
        const done = stepIds.filter((id) => state.done[stepKey(slug, id)]).length;
        return done / stepIds.length;
      },
      resetCourse: (slug) => {
        setState((s) => {
          const done: Record<string, true> = {};
          const quizResults: Record<string, QuizResult> = {};
          for (const k of Object.keys(s.done)) if (!k.startsWith(slug + ':')) done[k] = true;
          for (const [k, v] of Object.entries(s.quizResults)) if (!k.startsWith(slug + ':')) quizResults[k] = v;

          const lastVisited = { ...s.lastVisited };
          delete lastVisited[slug];

          const bookmarks = { ...s.bookmarks };
          for (const k of Object.keys(bookmarks)) {
            if (k.startsWith(slug + ':')) delete bookmarks[k];
          }

          // Удаляем заметки этого курса
          const notes = { ...s.notes };
          for (const k of Object.keys(notes)) {
            if (k.startsWith(slug + ':')) delete notes[k];
          }

          // Удаляем заметки этого курса
          const srs = { ...s.srs };
          for (const k of Object.keys(srs)) {
            if (k.startsWith(slug + ':')) delete srs[k];
          }

          return { done, quizResults, lastVisited, bookmarks, notes, srs };
        });
      },
      totalStats: () => {
        const started = Object.keys(state.lastVisited).length;
        let done = 0;
        let total = 0;
        for (const c of getCatalog()) {
          const s = countDoneInCourse(c.slug);
          done += s.done;
          total += s.total;
        }
        return { started, donePct: total ? Math.round((done / total) * 100) : 0 };
      },

      recordSrsAnswer: (slug, stepId, result) => {
        const key = stepKey(slug, stepId);
        setState((s) => {
          const nextSrs = { ...s.srs };
          nextSrs[key] = calculateSrs(result, nextSrs[key]);
          return { ...s, srs: nextSrs };
        });
      },
      getDueKeys: () => {
        const now = Date.now();
        const keys = new Set<string>();
        for (const [key, card] of Object.entries(state.srs)) {
          if (card.nextReview <= now) keys.add(key);
        }
        for (const [key, result] of Object.entries(state.quizResults)) {
          if (result === 'ok') keys.add(key);
        }
        return [...keys].map((key) => {
          const i = key.indexOf(':');
          return { slug: key.slice(0, i), stepId: key.slice(i + 1) };
        });
      },
      getDueCount: () => {
        const now = Date.now();
        const keys = new Set<string>();
        for (const [key, card] of Object.entries(state.srs)) {
          if (card.nextReview <= now) keys.add(key);
        }
        for (const [key, result] of Object.entries(state.quizResults)) {
          if (result === 'ok') keys.add(key);
        }
        return keys.size;
      },

      isBookmarked: (slug, lessonId) => !!state.bookmarks[`${slug}:${lessonId}`],
      toggleBookmark: (slug, lessonId) => {
        const key = `${slug}:${lessonId}`;
        setState((s) => {
          const next = { ...s.bookmarks };
          if (next[key]) {
            delete next[key];
          } else {
            next[key] = true;
          }
          return { ...s, bookmarks: next };
        });
      },
      getNote,
      setNote,
    };
  }, [state, completeStep, setQuizResult, visit, getNote, setNote]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/**
 * Изолированный прогресс для предпросмотра в редакторе: квизы работают как
 * обычно, но ничего не пишут в localStorage (прогресс/SRS/тосты не появляются).
 */
const previewApi: ProgressApi = {
  state: empty,
  preview: true,
  isStepDone: () => false,
  completeStep: () => { },
  setQuizResult: () => { },
  quizResult: () => undefined,
  visit: () => { },
  courseProgress: () => ({ done: 0, total: 0, pct: 0 }),
  lessonProgress: () => 0,
  resetCourse: () => { },
  replaceState: () => { },
  totalStats: () => ({ started: 0, donePct: 0 }),
  isBookmarked: () => false,
  toggleBookmark: () => { },
  getNote: () => '',
  setNote: () => { },
  recordSrsAnswer: () => { },
  getDueCount: () => 0,
  getDueKeys: () => [],
};

export function PreviewProgressProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={previewApi}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}