import type { RuntimeBlock } from '@/data/types';
import type { ConsoleRunResult } from './c-wasm-runner';

export interface RuntimeTestResult {
  name: string;
  ok: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface RuntimeRunResult {
  results: RuntimeTestResult[];
  stdout: string;
  error: string | null;
}

export const RUNTIME_RUN_TIMEOUT_MS = 5_000;

/**
 * Выполняет JS/TS-задачу в отдельном Web Worker.
 *
 * Воркер создаётся на каждый запуск: так бесконечный цикл пользователя
 * гарантированно снимается через terminate, а состояние прошлых прогонов
 * не протекает в следующий.
 */
export function runRuntimeTask(
  block: Pick<RuntimeBlock, 'language' | 'functionName' | 'tests'>,
  code: string,
  timeoutMs = RUNTIME_RUN_TIMEOUT_MS,
): Promise<RuntimeRunResult> {
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./runtime.worker.ts', import.meta.url), {
        type: 'module',
      });
    } catch (error) {
      resolve({
        results: [],
        stdout: '',
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }

    let settled = false;
    const finish = (result: RuntimeRunResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };

    const timer = setTimeout(() => {
      finish({
        results: [],
        stdout: '',
        error: `TimeoutError: выполнение превысило ${timeoutMs / 1000} с. Проверьте код на бесконечные циклы.`,
      });
    }, timeoutMs);

    worker.addEventListener('message', (event: MessageEvent) => {
      if (event.data?.id !== 'run') return;
      const result = event.data.result as RuntimeRunResult | undefined;
      if (!result) {
        finish({ results: [], stdout: '', error: 'Воркер вернул пустой ответ.' });
        return;
      }
      finish(result);
    });

    worker.addEventListener('error', () => {
      finish({
        results: [],
        stdout: '',
        error: 'Не удалось выполнить код: воркер аварийно завершился.',
      });
    });

    worker.addEventListener('messageerror', () => {
      finish({
        results: [],
        stdout: '',
        error: 'Воркер вернул некорректное сообщение.',
      });
    });

    worker.postMessage({
      id: 'run',
      language: block.language,
      code,
      functionName: block.functionName ?? 'solve',
      tests: block.tests,
    });
  });
}

/** Все тесты прошли и не было ошибки выполнения. */
export function checkRuntimeResult(result: RuntimeRunResult): boolean {
  return !result.error && result.results.length > 0 && result.results.every((r) => r.ok);
}

/**
 * Запускает произвольный JS/TS-код в том же изолированном Worker,
 * что и runtime-задачи, и возвращает stdout/ошибку как консольная песочница.
 */
export function runJsConsole(
  code: string,
  language: 'javascript' | 'typescript' = 'javascript',
  timeoutMs = 5_000,
): Promise<ConsoleRunResult> {
  return new Promise((resolve) => {
    const started = performance.now();
    let worker: Worker;
    try {
      worker = new Worker(new URL('./runtime.worker.ts', import.meta.url), { type: 'module' });
    } catch (error) {
      resolve({
        stdout: '',
        stderr: '',
        exitCode: 1,
        durationMs: 0,
        timedOut: false,
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }

    let settled = false;
    const finish = (result: ConsoleRunResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };

    const timer = setTimeout(() => {
      finish({
        stdout: '',
        stderr: '',
        exitCode: 1,
        durationMs: Math.round(performance.now() - started),
        timedOut: true,
        error: 'Превышено время выполнения',
      });
    }, timeoutMs);

    worker.addEventListener('message', (event: MessageEvent) => {
      const data = event.data as {
        id?: string;
        result?: { stdout?: string; error?: string | null };
      };
      if (!data?.result) return;
      const error = data.result.error ?? null;
      finish({
        stdout: data.result.stdout ?? '',
        stderr: error ?? '',
        exitCode: error ? 1 : 0,
        durationMs: Math.round(performance.now() - started),
        timedOut: false,
        error,
      });
    });

    worker.addEventListener('error', (event) => {
      finish({
        stdout: '',
        stderr: event.message ?? '',
        exitCode: 1,
        durationMs: Math.round(performance.now() - started),
        timedOut: false,
        error: event.message || 'Ошибка Worker',
      });
    });

    worker.postMessage({ id: 'console', mode: 'console', language, code });
  });
}

/** Проверка запрещённых конструкций (регулярные выражения, без учёта регистра). */
export function checkRuntimeForbidden(code: string, forbidden: string[] = []): string | null {
  for (const pattern of forbidden) {
    try {
      if (new RegExp(pattern, 'i').test(code)) {
        return `Код содержит запрещённую конструкцию (${pattern}).`;
      }
    } catch {
      // некорректный regex в данных — игнорируем
    }
  }
  return null;
}
