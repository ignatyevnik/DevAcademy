// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { columnsMatch, pickResult, resultsMatch, type RunResult } from '@/lib/sql-sandbox';
import type { QueryExecResult } from 'sql.js';

function run(columns: string[], rows: unknown[][]): RunResult {
  return { columns, rows };
}

describe('columnsMatch', () => {
  it('сравнивает имена без учёта регистра и пробелов', () => {
    expect(columnsMatch(['ID', 'Full Name'], ['id', ' full  name '])).toBe(true);
    expect(columnsMatch(['id'], ['user_id'])).toBe(false);
    expect(columnsMatch(['id', 'name'], ['id'])).toBe(false);
  });
});

describe('resultsMatch', () => {
  it('считает число 1500 и строку "1500" равными', () => {
    const actual = run(['count'], [[1500]]);
    const expected = run(['count'], [['1500']]);
    expect(resultsMatch(actual, expected)).toBe(true);
  });

  it('сравнивает числа численно, в том числе float и int', () => {
    expect(resultsMatch(run(['x'], [[3]]), run(['x'], [[3.0]]))).toBe(true);
    expect(resultsMatch(run(['x'], [[1500.0]]), run(['x'], [['1500']]))).toBe(true);
    expect(resultsMatch(run(['x'], [[1.5]]), run(['x'], [['1.500']]))).toBe(true);
  });

  it('игнорирует пробелы по краям строк, но не внутри', () => {
    expect(resultsMatch(run(['s'], [['  Анна  ']]), run(['s'], [['Анна']]))).toBe(true);
    expect(resultsMatch(run(['s'], [['Ан на']]), run(['s'], [['Анна']]))).toBe(false);
  });

  it('сравнивает null только с null', () => {
    expect(resultsMatch(run(['v'], [[null]]), run(['v'], [[null]]))).toBe(true);
    expect(resultsMatch(run(['v'], [[null]]), run(['v'], [['NULL']]))).toBe(false);
    expect(resultsMatch(run(['v'], [[null]]), run(['v'], [['']]))).toBe(false);
    expect(resultsMatch(run(['v'], [[null]]), run(['v'], [[0]]))).toBe(false);
  });

  it('сравнивает имена колонок без учёта регистра и пробелов', () => {
    expect(resultsMatch(run(['Name'], [['a']]), run([' name '], [['a']]))).toBe(true);
    expect(resultsMatch(run(['name'], [['a']]), run(['title'], [['a']]))).toBe(false);
  });

  it('проверяет число колонок', () => {
    expect(resultsMatch(run(['a', 'b'], [[1, 2]]), run(['a'], [[1]]))).toBe(false);
  });

  it('проверяет число строк', () => {
    expect(resultsMatch(run(['a'], [[1], [2]]), run(['a'], [[1]]))).toBe(false);
  });

  it('по умолчанию требует порядок строк', () => {
    const actual = run(['id'], [[2], [1]]);
    const expected = run(['id'], [[1], [2]]);
    expect(resultsMatch(actual, expected)).toBe(false);
  });

  it('с order: "set" игнорирует порядок строк', () => {
    const actual = run(['id'], [[2], [1]]);
    const expected = run(['id'], [[1], [2]]) as RunResult & { order: 'set' };
    expected.order = 'set';
    expect(resultsMatch(actual, expected)).toBe(true);
  });

  it('в режиме set учитывает значения с числовой коэрцией', () => {
    const expected = { columns: ['id'], rows: [['1'], ['2']], order: 'set' as const };
    expect(resultsMatch(run(['id'], [[2], [1]]), expected)).toBe(true);
  });
});

describe('pickResult', () => {
  it('берёт результат последнего запроса', () => {
    const results: QueryExecResult[] = [
      { columns: ['a'], values: [[1]] },
      { columns: ['b'], values: [[2], [3]] },
    ];
    expect(pickResult(results)).toEqual({ columns: ['b'], rows: [[2], [3]] });
  });

  it('возвращает null для пустого списка', () => {
    expect(pickResult([])).toBeNull();
  });
});
