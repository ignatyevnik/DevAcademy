import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { applyActivity, normalizeLoadedStreak, useStreak } from './streak';

const TODAY = '2026-12-03';
const YESTERDAY = '2026-12-02';

describe('normalizeLoadedStreak', () => {
  it('сохраняет серию и минуты, если последняя активность сегодня', () => {
    expect(
      normalizeLoadedStreak(
        { lastDay: TODAY, streak: 5, todayMinutes: 7 },
        TODAY,
        YESTERDAY,
      ),
    ).toEqual({ lastDay: TODAY, streak: 5, todayMinutes: 7 });
  });

  it('сохраняет серию, но сбрасывает минуты, если активность вчера', () => {
    expect(
      normalizeLoadedStreak(
        { lastDay: YESTERDAY, streak: 5, todayMinutes: 7 },
        TODAY,
        YESTERDAY,
      ),
    ).toEqual({ lastDay: YESTERDAY, streak: 5, todayMinutes: 0 });
  });

  it('сбрасывает серию, если пропущен день', () => {
    expect(
      normalizeLoadedStreak(
        { lastDay: '2026-11-20', streak: 12, todayMinutes: 3 },
        TODAY,
        YESTERDAY,
      ),
    ).toEqual({ lastDay: '2026-11-20', streak: 0, todayMinutes: 0 });
  });

  it('устойчив к битым данным', () => {
    expect(normalizeLoadedStreak(null, TODAY, YESTERDAY)).toEqual({
      lastDay: '',
      streak: 0,
      todayMinutes: 0,
    });
    expect(
      normalizeLoadedStreak(
        { lastDay: 42, streak: -3, todayMinutes: Number.NaN },
        TODAY,
        YESTERDAY,
      ),
    ).toEqual({ lastDay: '', streak: 0, todayMinutes: 0 });
  });
});

describe('applyActivity', () => {
  it('добавляет минуты в тот же день', () => {
    const prev = { lastDay: TODAY, streak: 3, todayMinutes: 10 };
    expect(applyActivity(prev, 5, TODAY, YESTERDAY)).toEqual({
      lastDay: TODAY,
      streak: 3,
      todayMinutes: 15,
    });
  });

  it('продолжает серию на следующий день', () => {
    const prev = { lastDay: YESTERDAY, streak: 3, todayMinutes: 10 };
    expect(applyActivity(prev, 2, TODAY, YESTERDAY)).toEqual({
      lastDay: TODAY,
      streak: 4,
      todayMinutes: 2,
    });
  });

  it('начинает серию заново после пропуска', () => {
    const prev = { lastDay: '2026-11-01', streak: 9, todayMinutes: 0 };
    expect(applyActivity(prev, 1, TODAY, YESTERDAY)).toEqual({
      lastDay: TODAY,
      streak: 1,
      todayMinutes: 1,
    });
  });

  it('не начисляет меньше минуты и округляет дробные', () => {
    const prev = { lastDay: TODAY, streak: 1, todayMinutes: 0 };
    expect(applyActivity(prev, 0, TODAY, YESTERDAY).todayMinutes).toBe(1);
    expect(applyActivity(prev, 2.6, TODAY, YESTERDAY).todayMinutes).toBe(3);
  });
});

describe('useStreak: общий стор', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('два экземпляра хука видят одно и то же состояние', () => {
    const first = renderHook(() => useStreak());
    const second = renderHook(() => useStreak());

    act(() => first.result.current.recordActivity(5));

    expect(second.result.current.todayMinutes).toBe(first.result.current.todayMinutes);
    expect(second.result.current.streak).toBe(first.result.current.streak);
    expect(first.result.current.todayMinutes).toBeGreaterThanOrEqual(5);
  });
});
