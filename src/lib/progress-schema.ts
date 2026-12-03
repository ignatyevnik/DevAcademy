import { z } from 'zod';
import type { ProgressState } from './progress';

/** Максимальная длина одной заметки — защита от переполнения localStorage. */
export const MAX_NOTE_LENGTH = 20_000;

const KEY_MAX = 300;

/** Ключи, которые нельзя записывать в объекты из JSON (защита от prototype pollution). */
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Схема сохранённого прогресса. Используется и для localStorage, и для импорта
 * JSON — чтобы формат проверялся одинаково и в одном месте.
 *
 * Все секции необязательны: старые версии и минимальные файлы импорта
 * (например, только `done`) остаются совместимыми.
 */
export const progressStateSchema = z.object({
  done: z.record(z.string().max(KEY_MAX), z.literal(true)).optional().default({}),
  lastVisited: z
    .record(
      z.string().max(KEY_MAX),
      z.object({
        lessonId: z.string().min(1),
        stepIndex: z.number().int().nonnegative(),
        ts: z.number().nonnegative(),
      }),
    )
    .optional()
    .default({}),
  quizResults: z
    .record(z.string().max(KEY_MAX), z.enum(['ok', 'partial', 'fail']))
    .optional()
    .default({}),
  bookmarks: z.record(z.string().max(KEY_MAX), z.literal(true)).optional().default({}),
  notes: z.record(z.string().max(KEY_MAX), z.string()).optional().default({}),
  srs: z
    .record(
      z.string().max(KEY_MAX),
      z.object({
        interval: z.number().nonnegative(),
        nextReview: z.number().nonnegative(),
        ease: z.number().nonnegative(),
        repetitions: z.number().int().nonnegative(),
      }),
    )
    .optional()
    .default({}),
});

function withoutDangerousKeys<T>(record: Record<string, T>): Record<string, T> {
  const result: Record<string, T> = {};
  for (const [key, value] of Object.entries(record)) {
    if (!DANGEROUS_KEYS.has(key)) result[key] = value;
  }
  return result;
}

/** Убирает опасные ключи из всех словарей состояния. */
export function stripDangerousKeys(state: ProgressState): ProgressState {
  return {
    done: withoutDangerousKeys(state.done),
    lastVisited: withoutDangerousKeys(state.lastVisited),
    quizResults: withoutDangerousKeys(state.quizResults),
    bookmarks: withoutDangerousKeys(state.bookmarks),
    notes: withoutDangerousKeys(state.notes),
    srs: withoutDangerousKeys(state.srs),
  };
}

/**
 * Парсит состояние из localStorage. В отличие от импорта файла при битых
 * данных не бросает исключение, а возвращает null — вызывающий код подставит
 * пустое состояние вместо падения приложения.
 */
export function parseStoredProgress(raw: string | null): ProgressState | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = progressStateSchema.safeParse(parsed);
  if (!result.success) return null;
  return stripDangerousKeys(result.data as ProgressState);
}
