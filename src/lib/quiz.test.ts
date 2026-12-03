import { describe, it, expect } from 'vitest';
import {
  normalizeAnswer,
  answerMatches,
  shuffleWithSeed,
  makeSortingOrder,
  makeMatchingOrder,
} from './quiz';

describe('normalizeAnswer', () => {
  it('обрезает пробелы и приводит к нижнему регистру', () => {
    expect(normalizeAnswer('  Hello World ')).toBe('hello world');
  });

  it('нормализует ё → е', () => {
    expect(normalizeAnswer('Расчёта')).toBe('расчета');
    expect(normalizeAnswer('ЁЖИК')).toBe('ежик');
  });

  it('схлопывает повторные и неразрывные пробелы', () => {
    expect(normalizeAnswer('is  null')).toBe('is null');
    expect(normalizeAnswer('a\u00a0\u00a0b')).toBe('a b');
  });
});

describe('answerMatches', () => {
  it('засчитывает ответ с другим регистром и ё/е', () => {
    expect(answerMatches('Расчета', ['расчёта'])).toBe(true);
  });

  it('засчитывает ответ с лишними пробелами', () => {
    expect(answerMatches('  is   null ', ['is null'])).toBe(true);
  });

  it('не засчитывает другой ответ', () => {
    expect(answerMatches('null', ['is null'])).toBe(false);
  });
});

describe('shuffleWithSeed', () => {
  it('детерминирован для одного seed', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    expect(shuffleWithSeed(items, 'seed-1')).toEqual(shuffleWithSeed(items, 'seed-1'));
  });

  it('не меняет исходный массив и сохраняет состав', () => {
    const items = ['a', 'b', 'c', 'd'];
    const result = shuffleWithSeed(items, 'seed-1');
    expect(items).toEqual(['a', 'b', 'c', 'd']);
    expect([...result].sort()).toEqual([...items].sort());
  });
});

describe('makeSortingOrder', () => {
  const correct = ['А', 'Б', 'В', 'Г'];

  it('возвращает перестановку элементов', () => {
    const order = makeSortingOrder(correct, correct, 'step-1');
    expect([...order].sort()).toEqual([...correct].sort());
  });

  it('не оставляет уже правильный порядок даже при items === correct', () => {
    for (const seed of ['s1', 's2', 's3', 's4', 's5']) {
      const order = makeSortingOrder(correct, correct, seed);
      expect(order).not.toEqual(correct);
    }
  });

  it('корректно работает для двух элементов', () => {
    const pair = ['first', 'second'];
    expect(makeSortingOrder(pair, pair, 'seed')).toEqual(['second', 'first']);
  });
});

describe('makeMatchingOrder', () => {
  const pairs = [{ right: 'one' }, { right: 'two' }, { right: 'three' }];

  it('возвращает перестановку правой колонки', () => {
    const order = makeMatchingOrder(pairs, 'match-1');
    expect([...order].sort()).toEqual(['one', 'three', 'two'].sort());
  });

  it('не совпадает с порядком пар', () => {
    for (const seed of ['m1', 'm2', 'm3']) {
      const order = makeMatchingOrder(pairs, seed);
      expect(order).not.toEqual(pairs.map((p) => p.right));
    }
  });
});
