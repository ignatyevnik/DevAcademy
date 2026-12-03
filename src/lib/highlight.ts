/** Сегмент текста для подсветки: совпал с запросом или нет. */
export interface HighlightPart {
  text: string;
  hit: boolean;
}

/** Экранирует спецсимволы, чтобы запрос искался буквально. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Разбивает текст на чередующиеся сегменты: совпадения с запросом (`hit: true`)
 * и весь остальной текст (`hit: false`).
 *
 * Регистр не важен, возвращаются все вхождения. Пустой запрос (или запрос из
 * одних пробелов) даёт один сегмент без подсветки. Спецсимволы регулярных
 * выражений экранируются, поэтому запрос трактуется как обычная строка.
 *
 * Чистая функция: не хранит состояние и не использует `lastIndex` общего
 * regex-объекта — именно из-за него подсветка раньше срабатывала через раз.
 */
export function splitHighlightParts(text: string, query: string): HighlightPart[] {
  const q = query.trim();
  if (!q) return [{ text, hit: false }];
  if (!text) return [{ text: '', hit: false }];

  // Одна группа захвата: split кладёт совпадения на нечётные позиции,
  // а промежутки между ними — на чётные. Делим по строке, а не по индексам,
  // поэтому суррогатные пары (эмодзи) не разрезаются.
  const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'gi'));

  return parts
    .map((part, index) => ({ text: part, hit: index % 2 === 1 }))
    .filter((part) => part.text.length > 0);
}
