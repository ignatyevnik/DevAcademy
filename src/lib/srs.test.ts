import { describe, it, expect } from 'vitest';
import { calculateSrs, type SrsCard } from './srs';

const RETRY_MS = 10 * 60 * 1000;

function card(overrides: Partial<SrsCard> = {}): SrsCard {
  return { interval: 0, nextReview: 0, ease: 2.5, repetitions: 0, ...overrides };
}

describe('calculateSrs: верный ответ', () => {
  it('первый верный ответ — интервал 1 день, ease растёт', () => {
    const result = calculateSrs('ok', card());
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
    expect(result.ease).toBeCloseTo(2.6);
    expect(result.nextReview).toBeGreaterThan(Date.now() + 23 * 60 * 60 * 1000);
  });

  it('второй верный ответ — интервал 3 дня', () => {
    const result = calculateSrs('ok', card({ repetitions: 1, interval: 1, ease: 2.6 }));
    expect(result.interval).toBe(3);
    expect(result.repetitions).toBe(2);
  });

  it('дальше интервал умножается на ease', () => {
    const result = calculateSrs('ok', card({ repetitions: 2, interval: 3, ease: 2.5 }));
    expect(result.interval).toBe(8); // round(3 * 2.5)
  });

  it('ease не превышает 2.8', () => {
    const result = calculateSrs('ok', card({ repetitions: 5, interval: 20, ease: 2.8 }));
    expect(result.ease).toBe(2.8);
  });
});

describe('calculateSrs: частичный ответ', () => {
  it('не сбрасывает серию и не штрафует ease, возвращает через 10 минут', () => {
    const before = card({ repetitions: 4, interval: 8, ease: 2.5 });
    const result = calculateSrs('partial', before);
    expect(result.repetitions).toBe(4);
    expect(result.interval).toBe(8);
    expect(result.ease).toBe(2.5);
    expect(result.nextReview).toBeGreaterThan(Date.now() + RETRY_MS - 5000);
    expect(result.nextReview).toBeLessThan(Date.now() + RETRY_MS + 5000);
  });
});

describe('calculateSrs: ошибка', () => {
  it('сбрасывает серию, снижает ease и возвращает через 10 минут', () => {
    const result = calculateSrs('fail', card({ repetitions: 4, interval: 8, ease: 2.5 }));
    expect(result.repetitions).toBe(0);
    expect(result.interval).toBe(1);
    expect(result.ease).toBeCloseTo(2.3);
    expect(result.nextReview).toBeLessThan(Date.now() + RETRY_MS + 5000);
  });

  it('ease не опускается ниже 1.3', () => {
    const result = calculateSrs('fail', card({ ease: 1.3 }));
    expect(result.ease).toBe(1.3);
  });
});
