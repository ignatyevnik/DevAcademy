import { transform } from 'sucrase';

export interface RuntimeTest {
  name?: string;
  args: unknown[];
  expected: unknown;
}

export interface RuntimeTestResult {
  name: string;
  ok: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface RuntimeExecution {
  results: RuntimeTestResult[];
  error: string | null;
}

export function formatRuntimeValue(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (typeof value === 'bigint') return `${value}n`;
  if (typeof value === 'function') return '[function]';
  if (typeof value === 'symbol') return value.toString();
  try {
    return JSON.stringify(value, (_key, v) => (typeof v === 'bigint' ? `${v}n` : v)) ?? String(value);
  } catch {
    return String(value);
  }
}

export function runtimeDeepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (typeof a !== 'object') return false;

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, i) => runtimeDeepEqual(item, b[i]));
  }

  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const ak = Object.keys(ao);
  const bk = Object.keys(bo);
  if (ak.length !== bk.length) return false;
  return ak.every((key) => Object.prototype.hasOwnProperty.call(bo, key) && runtimeDeepEqual(ao[key], bo[key]));
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/**
 * Транспилирует (TS) и выполняет код пользователя, прогоняя тесты.
 * Не занимается изоляцией и таймаутом — это задача Web Worker-обёртки.
 */
export async function executeRuntime(input: {
  language: 'javascript' | 'typescript';
  code: string;
  functionName?: string;
  tests: RuntimeTest[];
}): Promise<RuntimeExecution> {
  const { language, code, functionName = 'solve', tests } = input;
  const results: RuntimeTestResult[] = [];

  try {
    const js =
      language === 'typescript' ? transform(code, { transforms: ['typescript'] }).code : code;

    // new Function создаёт отдельную область: пользовательские const/let
    // доступны в конце тела, поэтому можно вернуть функцию по имени.
    const factory = new Function(
      `"use strict";\n${js}\n;return typeof ${functionName} === 'function' ? ${functionName} : undefined;`,
    );
    const fn = factory();

    if (typeof fn !== 'function') {
      throw new Error(
        `Функция «${functionName}» не найдена. Объявите её через function ${functionName}(...) или const ${functionName} = (...) => ...`,
      );
    }

    for (const test of tests) {
      const name = test.name ?? `тест ${results.length + 1}`;
      try {
        let value = fn(...test.args);
        if (value && typeof (value as PromiseLike<unknown>).then === 'function') {
          value = await value;
        }
        results.push({
          name,
          ok: runtimeDeepEqual(value, test.expected),
          expected: formatRuntimeValue(test.expected),
          actual: formatRuntimeValue(value),
        });
      } catch (error) {
        results.push({
          name,
          ok: false,
          expected: formatRuntimeValue(test.expected),
          actual: '—',
          error: errorMessage(error),
        });
      }
    }

    return { results, error: null };
  } catch (error) {
    return { results, error: errorMessage(error) };
  }
}

/**
 * Выполняет произвольный JS/TS-код и возвращает только ошибку выполнения.
 * stdout перехватывает Web Worker; тесты и имя функции здесь не нужны.
 */
export async function executeConsole(input: {
  language: 'javascript' | 'typescript';
  code: string;
}): Promise<RuntimeExecution> {
  try {
    const js =
      input.language === 'typescript'
        ? transform(input.code, { transforms: ['typescript'] }).code
        : input.code;
    const factory = new Function(`"use strict"; return (async () => {\n${js}\n})();`);
    await factory();
    return { results: [], error: null };
  } catch (error) {
    return { results: [], error: errorMessage(error) };
  }
}
