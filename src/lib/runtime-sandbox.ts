import type { RuntimeBlock } from '@/data/types';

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
