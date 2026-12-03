/**
 * Чистые помощники для проверки ответов и перемешивания,
 * чтобы квизы не зависели от порядка данных.
 */

/**
 * Нормализует свободный ответ перед сравнением:
 * - обрезает пробелы по краям;
 * - приводит к нижнему регистру;
 * - «ё» → «е» (пользователи пишут и так, и так);
 * - схлопывает повторные пробелы (включая неразрывный).
 */
export function normalizeAnswer(value: string): string {
  return value
    .replace(/\u00a0/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ');
}

/** Совпадает ли ответ пользователя хотя бы с одним из допустимых вариантов. */
export function answerMatches(given: string, accepted: readonly string[]): boolean {
  const normalized = normalizeAnswer(given);
  return accepted.some((a) => normalizeAnswer(a) === normalized);
}

/** Детерминированный 32-битный хеш строки (FNV-1a). */
export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** PRNG mulberry32 — одинаковый seed даёт одинаковую последовательность. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Перемешивает копию массива детерминированно (Fisher–Yates с seed). */
export function shuffleWithSeed<T>(items: readonly T[], seed: string): T[] {
  const random = mulberry32(hashString(seed));
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Порядок элементов для quiz-kind `sorting`: перемешанный, но гарантированно
 * НЕ совпадающий с правильным (иначе задание решается одним кликом «Проверить»).
 */
export function makeSortingOrder<T>(items: readonly T[], correct: readonly T[], seed: string): T[] {
  if (items.length < 2) return [...items];
  const shuffled = shuffleWithSeed(items, seed);
  const alreadyCorrect = shuffled.every((item, i) => item === correct[i]);
  if (!alreadyCorrect) return shuffled;
  // Сдвиг на один — минимальное изменение, ломающее «правильный» порядок.
  return [...shuffled.slice(1), shuffled[0]];
}

/**
 * Порядок правой колонки для `matching`: перемешанный, но не совпадающий
 * с порядком пар (иначе соответствия видны по позиции).
 */
export function makeMatchingOrder(pairs: readonly { right: string }[], seed: string): string[] {
  const rights = pairs.map((p) => p.right);
  if (rights.length < 2) return rights;
  const shuffled = shuffleWithSeed(rights, seed);
  const inPairOrder = shuffled.every((right, i) => right === rights[i]);
  if (!inPairOrder) return shuffled;
  return [...shuffled.slice(1), shuffled[0]];
}
