import { useCallback, useSyncExternalStore } from 'react';
import { safeGetItem, safeSetItem } from './storage';

const STORAGE_KEY = 'devlearn-streak';
const GOAL_MINUTES = 15;

export interface StreakState {
  lastDay: string;
  streak: number;
  todayMinutes: number;
}

const EMPTY: StreakState = { lastDay: '', streak: 0, todayMinutes: 0 };

function dayString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function todayString(): string {
  return dayString(new Date());
}

function yesterdayString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayString(d);
}

function positiveInt(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/**
 * Приводит сохранённый стрик к актуальному состоянию:
 * - последняя активность сегодня — сохраняем streak и минуты;
 * - вчера — streak жив (продолжится при следующем действии), минуты сбрасываются;
 * - раньше — серия прервана, streak сбрасывается (иначе UI показывал бы ложные
 *   «12 дней подряд» после недели простоя).
 */
export function normalizeLoadedStreak(
  value: unknown,
  today: string,
  yesterday: string,
): StreakState {
  if (!value || typeof value !== 'object') return EMPTY;
  const raw = value as Partial<StreakState>;
  const lastDay = typeof raw.lastDay === 'string' ? raw.lastDay : '';
  const streak = positiveInt(raw.streak);
  const todayMinutes = positiveInt(raw.todayMinutes);

  if (lastDay === today) return { lastDay, streak, todayMinutes };
  if (lastDay === yesterday) return { lastDay, streak, todayMinutes: 0 };
  return { lastDay, streak: 0, todayMinutes: 0 };
}

/** Чистая функция начисления активности (вынесена для тестов). */
export function applyActivity(
  prev: StreakState,
  minutes: number,
  today: string,
  yesterday: string,
): StreakState {
  let streak = prev.streak;
  let todayMinutes = prev.todayMinutes;

  if (prev.lastDay !== today) {
    streak = prev.lastDay === yesterday ? prev.streak + 1 : 1;
    todayMinutes = 0;
  }

  return {
    lastDay: today,
    streak,
    todayMinutes: todayMinutes + Math.max(1, Math.round(minutes)),
  };
}

function load(): StreakState {
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) return EMPTY;
  try {
    return normalizeLoadedStreak(JSON.parse(raw), todayString(), yesterdayString());
  } catch {
    return EMPTY;
  }
}

// Общий стор на всё приложение: раньше useStreak() создавал независимые
// экземпляры в ProgressProvider и StreakWidget, и виджет не обновлялся.
let streakState: StreakState = load();
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function persist(next: StreakState): void {
  streakState = next;
  safeSetItem(STORAGE_KEY, JSON.stringify(next));
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): StreakState {
  return streakState;
}

/** Синхронизация между вкладками (без записи обратно, чтобы не зациклиться). */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      streakState = normalizeLoadedStreak(
        JSON.parse(event.newValue),
        todayString(),
        yesterdayString(),
      );
      notify();
    } catch {
      // битые данные в другой вкладке — игнорируем
    }
  });
}

export function useStreak() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const recordActivity = useCallback((minutes: number = 1) => {
    persist(applyActivity(streakState, minutes, todayString(), yesterdayString()));
  }, []);

  return { ...state, recordActivity, goalMinutes: GOAL_MINUTES };
}
