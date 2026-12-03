import { describe, it, expect } from 'vitest';
import {
  progressStateSchema,
  parseStoredProgress,
  stripDangerousKeys,
} from './progress-schema';
import type { ProgressState } from './progress';

const full: ProgressState = {
  done: { 'python-basics:py-l1-s1': true },
  lastVisited: {
    'python-basics': { lessonId: 'py-l1', stepIndex: 1, ts: 1730000000000 },
  },
  quizResults: { 'python-basics:py-l1-s2': 'ok' },
  bookmarks: { 'python-basics:py-l1': true },
  notes: { 'python-basics:py-l1-s1': 'заметка' },
  srs: {
    'python-basics:py-l1-s2': { interval: 1, nextReview: 1730000000000, ease: 2.5, repetitions: 1 },
  },
};

describe('progressStateSchema', () => {
  it('принимает полное состояние', () => {
    const result = progressStateSchema.safeParse(full);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual(full);
  });

  it('дополняет пустыми секциями минимальное состояние', () => {
    const result = progressStateSchema.safeParse({ done: { 'py:s1': true } });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toEqual({});
      expect(result.data.srs).toEqual({});
      expect(result.data.bookmarks).toEqual({});
      expect(result.data.lastVisited).toEqual({});
    }
  });

  it('отвергает битую форму (done: null)', () => {
    expect(progressStateSchema.safeParse({ done: null }).success).toBe(false);
  });

  it('отвергает неверный тип заметок', () => {
    expect(progressStateSchema.safeParse({ notes: { 'py:s1': 42 } }).success).toBe(false);
  });

  it('отвергает неверный результат квиза', () => {
    expect(
      progressStateSchema.safeParse({ quizResults: { 'py:s1': 'unknown' } }).success,
    ).toBe(false);
  });
});

describe('parseStoredProgress', () => {
  it('возвращает null для отсутствующих данных', () => {
    expect(parseStoredProgress(null)).toBeNull();
    expect(parseStoredProgress('')).toBeNull();
  });

  it('возвращает null для не-JSON и битой формы', () => {
    expect(parseStoredProgress('not json {')).toBeNull();
    expect(parseStoredProgress(JSON.stringify({ done: null }))).toBeNull();
    expect(parseStoredProgress(JSON.stringify({ lastVisited: { x: {} } }))).toBeNull();
  });

  it('парсит корректные данные', () => {
    const parsed = parseStoredProgress(JSON.stringify(full));
    expect(parsed).toEqual(full);
  });

  it('выбрасывает опасные ключи из словарей', () => {
    const raw = '{"done":{"__proto__":true,"py:s1":true},"constructor":{}}';
    const parsed = parseStoredProgress(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.done['py:s1']).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(parsed?.done, '__proto__')).toBe(false);
  });
});

describe('stripDangerousKeys', () => {
  it('чистит все секции состояния', () => {
    const dirty = {
      ...full,
      done: { ...full.done, __proto__: true, constructor: true },
      notes: { ...full.notes, prototype: 'x' },
    } as unknown as ProgressState;
    const cleaned = stripDangerousKeys(dirty);
    expect(Object.keys(cleaned.done)).toEqual(['python-basics:py-l1-s1']);
    expect(Object.keys(cleaned.notes)).toEqual(['python-basics:py-l1-s1']);
  });
});
