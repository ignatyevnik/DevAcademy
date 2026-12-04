import { describe, expect, it } from 'vitest';
import { executeConsole, executeRuntime, runtimeDeepEqual } from './runtime-runner';

describe('executeRuntime', () => {
  it('выполняет JS и сравнивает результаты тестов', async () => {
    const result = await executeRuntime({
      language: 'javascript',
      code: 'function sum(a, b) { return a + b; }',
      functionName: 'sum',
      tests: [
        { name: 'целые', args: [2, 3], expected: 5 },
        { name: 'строки', args: ['a', 'b'], expected: 'ab' },
      ],
    });
    expect(result.error).toBeNull();
    expect(result.results.every((r) => r.ok)).toBe(true);
  });

  it('помечает неверный тест и показывает фактическое значение', async () => {
    const result = await executeRuntime({
      language: 'javascript',
      code: 'const sum = (a, b) => a * b;',
      functionName: 'sum',
      tests: [{ name: 'сумма', args: [2, 3], expected: 5 }],
    });
    expect(result.error).toBeNull();
    expect(result.results[0].ok).toBe(false);
    expect(result.results[0].actual).toBe('6');
  });

  it('транспилирует TypeScript и сохраняет generics/аннотации', async () => {
    const result = await executeRuntime({
      language: 'typescript',
      code: 'function unique<T>(items: readonly T[]): T[] { return [...new Set(items)]; }',
      functionName: 'unique',
      tests: [
        { args: [[1, 2, 1, 3]], expected: [1, 2, 3] },
        { args: [['a', 'b', 'a']], expected: ['a', 'b'] },
      ],
    });
    expect(result.error).toBeNull();
    expect(result.results.every((r) => r.ok)).toBe(true);
  });

  it('возвращает понятную ошибку, если функция не объявлена', async () => {
    const result = await executeRuntime({
      language: 'javascript',
      code: 'const value = 42;',
      functionName: 'solve',
      tests: [{ args: [], expected: 42 }],
    });
    expect(result.error).toMatch(/Функция «solve» не найдена/);
    expect(result.results).toHaveLength(0);
  });

  it('ловит исключение внутри теста и не роняет остальные', async () => {
    const result = await executeRuntime({
      language: 'javascript',
      code: 'function solve(n) { if (n < 0) throw new Error("negative"); return n * 2; }',
      functionName: 'solve',
      tests: [
        { name: 'плохой', args: [-1], expected: 0 },
        { name: 'хороший', args: [2], expected: 4 },
      ],
    });
    expect(result.error).toBeNull();
    expect(result.results[0].ok).toBe(false);
    expect(result.results[0].error).toMatch(/negative/);
    expect(result.results[1].ok).toBe(true);
  });

  it('поддерживает асинхронные функции', async () => {
    const result = await executeRuntime({
      language: 'typescript',
      code: 'async function solve(n: number): Promise<number> { return n + 1; }',
      functionName: 'solve',
      tests: [{ args: [1], expected: 2 }],
    });
    expect(result.error).toBeNull();
    expect(result.results[0].ok).toBe(true);
  });
});

describe('runtimeDeepEqual', () => {
  it('сравнивает примитивы, массивы и объекты', () => {
    expect(runtimeDeepEqual(1, 1)).toBe(true);
    expect(runtimeDeepEqual([1, 2], [1, 2])).toBe(true);
    expect(runtimeDeepEqual({ a: 1 }, { a: 1 })).toBe(true);
    expect(runtimeDeepEqual({ a: 1 }, { a: 2 })).toBe(false);
    expect(runtimeDeepEqual([1], [1, 2])).toBe(false);
    expect(runtimeDeepEqual(NaN, NaN)).toBe(true);
    expect(runtimeDeepEqual(0, -0)).toBe(false);
  });
});

describe('executeConsole', () => {
  it('выполняет произвольный код без поиска функции', async () => {
    const result = await executeConsole({
      language: 'javascript',
      code: 'const values = [1, 2, 3]; values.forEach((n) => console.log(n));',
    });
    expect(result.error).toBeNull();
    expect(result.results).toHaveLength(0);
  });

  it('возвращает понятную ошибку выполнения', async () => {
    const result = await executeConsole({
      language: 'typescript',
      code: 'const n: number = 1; throw new Error("boom");',
    });
    expect(result.error).toMatch(/boom/);
  });
});
