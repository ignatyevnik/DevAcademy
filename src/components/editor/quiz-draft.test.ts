import { describe, expect, it } from 'vitest';
import {
  duplicates,
  firstFreeOptionId,
  formatTableRow,
  isSameComposition,
  parseTableRow,
} from './quiz-draft';

describe('firstFreeOptionId', () => {
  it('начинает с "a"', () => {
    expect(firstFreeOptionId([])).toBe('a');
  });

  it('берёт первый свободный id, а не длину массива', () => {
    // Регрессия: после удаления "b" длина = 2, fromCharCode(97 + 2) давал "c"
    expect(firstFreeOptionId(['a', 'c'])).toBe('b');
    expect(firstFreeOptionId(['a'])).toBe('b');
    expect(firstFreeOptionId(['b', 'c'])).toBe('a');
  });

  it('после исчерпания a..z выдаёт opt-<n>', () => {
    const allLetters = 'abcdefghijklmnopqrstuvwxyz'.split('');
    expect(firstFreeOptionId(allLetters)).toBe('opt-1');
    expect(firstFreeOptionId([...allLetters, 'opt-1'])).toBe('opt-2');
    expect(firstFreeOptionId([...allLetters, 'opt-1', 'opt-2'])).toBe('opt-3');
  });
});

describe('parseTableRow / formatTableRow', () => {
  it('разбирает подпись и колонки', () => {
    expect(parseTableRow('Делит ядро: Docker, VM')).toEqual({
      label: 'Делит ядро',
      correct: ['Docker', 'VM'],
    });
  });

  it('делит только по первому двоеточию (URL с портом)', () => {
    expect(parseTableRow('Сайт: https://example.com:8080')).toEqual({
      label: 'Сайт',
      correct: ['https://example.com:8080'],
    });
  });

  it('сохраняет время с двоеточием', () => {
    expect(parseTableRow('Время: 12:30')).toEqual({ label: 'Время', correct: ['12:30'] });
  });

  it('строка без двоеточия становится подписью без колонок', () => {
    expect(parseTableRow('Без колонок')).toEqual({ label: 'Без колонок', correct: [] });
  });

  it('формат и разбор симметричны', () => {
    const row = { label: 'Порт', correct: ['https://x:443', '80'] };
    expect(parseTableRow(formatTableRow(row))).toEqual(row);
  });
});

describe('isSameComposition / duplicates', () => {
  it('сравнивает состав без учёта порядка', () => {
    expect(isSameComposition(['a', 'b'], ['b', 'a'])).toBe(true);
    expect(isSameComposition(['a', 'b'], ['a', 'c'])).toBe(false);
    expect(isSameComposition(['a'], ['a', 'a'])).toBe(false);
  });

  it('находит повторяющиеся значения', () => {
    expect(duplicates(['a', 'b', 'a', 'c', 'b'])).toEqual(['a', 'b']);
    expect(duplicates(['a', 'b'])).toEqual([]);
  });
});
