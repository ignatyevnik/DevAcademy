/**
 * Чистые помощники редактора тестов (QuizEditor).
 *
 * Вынесены в отдельный модуль, чтобы их можно было покрыть юнит-тестами
 * без рендера React-компонента.
 */

const LATIN_IDS = 'abcdefghijklmnopqrstuvwxyz';

/**
 * Первый свободный id варианта: сначала 'a'..'z', затем 'opt-<n>'.
 *
 * Раньше id вычислялся как `String.fromCharCode(97 + options.length)`, и после
 * удаления варианта длина массива уменьшалась — новый вариант получал id
 * удалённого и дублировал существующий (схема требует уникальные id).
 */
export function firstFreeOptionId(usedIds: readonly string[]): string {
  const used = new Set(usedIds);
  for (const id of LATIN_IDS) {
    if (!used.has(id)) return id;
  }
  let n = 1;
  while (used.has(`opt-${n}`)) n += 1;
  return `opt-${n}`;
}

export interface TableRowDraft {
  label: string;
  correct: string[];
}

/**
 * Разбирает строку табличного теста: `подпись: колонка1, колонка2`.
 *
 * Делим только по ПЕРВОМУ двоеточию: в подписи/значении может встретиться
 * своё двоеточие (URL `https://x:8080`, время `12:30`), и раньше
 * `line.split(':')` обрезал такую строку.
 */
export function parseTableRow(line: string): TableRowDraft {
  const sep = line.indexOf(':');
  const label = (sep === -1 ? line : line.slice(0, sep)).trim();
  const rest = sep === -1 ? '' : line.slice(sep + 1);
  return {
    label,
    correct: rest
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

/** Обратное преобразование строки табличного теста для textarea. */
export function formatTableRow(row: TableRowDraft): string {
  return `${row.label}: ${row.correct.join(', ')}`;
}

/** Одинаковый ли состав у двух списков (порядок не важен, дубликаты учитываются). */
export function isSameComposition(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return [...a].sort().join('\u0000') === [...b].sort().join('\u0000');
}

/** Значения, которые встречаются в списке больше одного раза. */
export function duplicates(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const v of values) {
    if (seen.has(v)) dups.add(v);
    seen.add(v);
  }
  return [...dups];
}
