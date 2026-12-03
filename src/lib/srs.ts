export interface SrsCard {
  interval: number; // интервал в днях
  nextReview: number; // timestamp следующего показа
  ease: number; // коэффициент легкости
  repetitions: number; // сколько раз подряд ответили верно
}

export type SrsAnswer = 'ok' | 'partial' | 'fail';

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 10 * 60 * 1000;
const MIN_EASE = 1.3;
const MAX_EASE = 2.8;

/**
 * SM-2 (упрощённый):
 * - верный ответ увеличивает серию и ease (но не больше 2.8), интервал растёт;
 * - частично верный ответ не штрафует ease и не сбрасывает серию — карточка
 *   просто вернётся через 10 минут;
 * - ошибка сбрасывает серию, уменьшает ease и возвращает карточку через 10 минут
 *   для быстрого закрепления.
 */
export function calculateSrs(result: SrsAnswer, current?: SrsCard): SrsCard {
  const now = Date.now();
  const ease = current?.ease ?? 2.5;
  const interval = current?.interval ?? 0;
  const repetitions = current?.repetitions ?? 0;

  if (result === 'ok') {
    const nextRepetitions = repetitions + 1;
    const nextInterval =
      nextRepetitions === 1
        ? 1
        : nextRepetitions === 2
          ? 3
          : Math.max(1, Math.round(interval * ease));

    return {
      interval: nextInterval,
      nextReview: now + nextInterval * DAY_MS,
      ease: Math.min(MAX_EASE, ease + 0.1),
      repetitions: nextRepetitions,
    };
  }

  if (result === 'partial') {
    return {
      interval: Math.max(1, interval),
      nextReview: now + RETRY_MS,
      ease,
      repetitions,
    };
  }

  return {
    interval: 1,
    nextReview: now + RETRY_MS,
    ease: Math.max(MIN_EASE, ease - 0.2),
    repetitions: 0,
  };
}
