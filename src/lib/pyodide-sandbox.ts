import type { PyodideInterface } from 'pyodide';
import type { PythonBlock } from '@/data/types';

/** Таймаут инициализации Pyodide (загрузка wasm) — 30 с. */
export const PYTHON_INIT_TIMEOUT_MS = 30_000;
/** Таймаут выполнения кода пользователя — 5 с (загрузку wasm не учитываем). */
export const PYTHON_RUN_TIMEOUT_MS = 5_000;
/** Текст ошибки, когда прогон снят пользователем или воркер перезапущен. */
export const PYTHON_STOPPED_MESSAGE = 'Выполнение прервано';
const RUN_ALREADY_ACTIVE_MESSAGE =
  'Выполнение уже запущено. Дождитесь его завершения или нажмите «Остановить».';

let pyodidePromise: Promise<PyodideInterface> | null = null;
let worker: Worker | null = null;
let workerInitPromise: Promise<void> | null = null;
/** Отклоняет незавершённую инициализацию, чтобы `await init` не завис навсегда. */
let rejectInit: ((error: Error) => void) | null = null;

type PyProxy = ReturnType<PyodideInterface['toPy']>;

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  error: string | null;
  /** Отдельный namespace запуска (для прямого запуска без воркера). */
  namespace: PyProxy | null;
  /** Извлечённые переменные при запуске через Web Worker (текст как в Python). */
  variables?: Record<string, string>;
}

export async function getPyodide(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const { loadPyodide } = await import('pyodide');
      return loadPyodide({
        indexURL: `${import.meta.env.BASE_URL}assets/pyodide/`,
      });
    })().catch((e) => {
      pyodidePromise = null;
      throw e;
    });
  }
  return pyodidePromise;
}

export async function runPython(
  py: PyodideInterface,
  code: string,
): Promise<PythonRunResult> {
  let stdout = '';
  let stderr = '';
  py.setStdout({ batched: (s) => { stdout += s + '\n'; } });
  py.setStderr({ batched: (s) => { stderr += s + '\n'; } });

  const ns = py.toPy({});
  ns.set('__builtins__', py.globals.get('__builtins__'));
  ns.set('__name__', '__main__');

  try {
    await py.runPythonAsync(code, { globals: ns });
    return {
      stdout: stdout.trimEnd(),
      stderr: stderr.trimEnd(),
      error: null,
      namespace: ns,
    };
  } catch (e) {
    return {
      stdout: stdout.trimEnd(),
      stderr: stderr.trimEnd(),
      error: e instanceof Error ? e.message : String(e),
      namespace: ns,
    };
  }
}

function normalizeStdout(value: string, mode: 'trim' | 'lines' = 'trim'): string {
  const trimmed = value.trimEnd();
  if (mode === 'lines') {
    return trimmed.split('\n').map((l) => l.trimEnd()).join('\n');
  }
  return trimmed;
}

export function checkForbidden(code: string, forbidden: string[] = []): string | null {
  for (const pattern of forbidden) {
    try {
      if (new RegExp(pattern, 'i').test(code)) {
        return `Код содержит запрещённую конструкцию (${pattern}).`;
      }
    } catch {
      // некорректный regex в forbidden — игнорируем
    }
  }
  return null;
}

/**
 * Приводит ожидаемое значение из данных курса к тексту так, как его вывел бы
 * Python: JS-`true` — это Python-`True`, а не строка "true".
 */
export function normalizePythonValue(value: string | number | boolean): string {
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (typeof value === 'number') return String(value);
  return value;
}

/**
 * Сравнивает значение из Python с ожидаемым: числа — численно (1500 и "1500.0"
 * равны), строки — как есть, bool — как True/False.
 */
export function pythonValuesMatch(
  actual: string,
  expected: string | number | boolean,
): boolean {
  const a = actual.trim();
  const e = normalizePythonValue(expected).trim();
  if (a === e) return true;

  const na = Number(a);
  const ne = Number(e);
  return (
    a !== '' && e !== '' && Number.isFinite(na) && Number.isFinite(ne) && na === ne
  );
}

/** Достаёт текст переменной из результата прогона (воркер или namespace). */
function getVariableText(result: PythonRunResult, name: string): string | null {
  if (result.variables && name in result.variables) {
    return result.variables[name];
  }

  // Fallback для прямого запуска с PyProxy namespace
  if (!result.namespace) return null;
  let proxy: PyProxy | null = null;
  try {
    if (!result.namespace.has(name)) return null;
    proxy = result.namespace.get(name);
    return String(proxy);
  } catch {
    return null;
  } finally {
    try {
      proxy?.destroy();
    } catch {
      // Прокси мог быть уже уничтожен — не мешаем проверке.
    }
  }
}

export function checkPythonResult(
  result: PythonRunResult,
  expected: PythonBlock['expected'],
): boolean {
  if (result.error) return false;

  if (expected.type === 'stdout') {
    return (
      normalizeStdout(result.stdout, expected.normalize) ===
      normalizeStdout(expected.value, expected.normalize)
    );
  }

  const actual = getVariableText(result, expected.name);
  if (actual === null) return false;
  return pythonValuesMatch(actual, expected.value);
}

// ─── Web Worker ──────────────────────────────────────────────────────────────

interface ActiveRun {
  id: string;
  controller: AbortController;
  timer: ReturnType<typeof setTimeout> | null;
  /** Завершает прогон: снимает таймер и слушатели, резолвит промис. */
  settle: (result: PythonRunResult) => void;
}

let activeRun: ActiveRun | null = null;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./pyodide.worker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return worker;
}

/** Убивает воркер, не трогая активный прогон (его завершит вызывающий). */
function killWorker(): void {
  if (worker) {
    try {
      worker.terminate();
    } catch {
      // Воркер мог быть уже завершён.
    }
    worker = null;
  }
  workerInitPromise = null;
}

/**
 * Полная остановка: активный прогон немедленно завершается ошибкой
 * «Выполнение прервано», таймеры и слушатели снимаются, воркер уничтожается.
 */
export function terminatePythonWorker(): void {
  const run = activeRun;
  activeRun = null;
  if (run) {
    if (run.timer !== null) {
      clearTimeout(run.timer);
      run.timer = null;
    }
    run.settle({
      stdout: '',
      stderr: '',
      error: PYTHON_STOPPED_MESSAGE,
      namespace: null,
    });
  }

  killWorker();

  // Прерванная инициализация тоже должна завершиться, иначе `await` зависнет.
  const failInit = rejectInit;
  rejectInit = null;
  failInit?.(new Error(PYTHON_STOPPED_MESSAGE));
}

export function initPythonWorker(): Promise<void> {
  if (workerInitPromise) return workerInitPromise;

  const promise = new Promise<void>((resolve, reject) => {
    const w = getWorker();
    const id = `init-${Math.random().toString(36).slice(2)}`;
    const controller = new AbortController();
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      if (timer !== null) clearTimeout(timer);
      controller.abort();
      rejectInit = null;
      // Убиваем воркер, чтобы «Повторить загрузку» начинало с чистого листа.
      // Активный прогон (если он ждал инициализацию) получит эту же ошибку
      // через reject ниже — поэтому killWorker, а не terminatePythonWorker.
      killWorker();
      reject(new Error(message));
    };

    rejectInit = (error: Error) => fail(error.message);

    w.addEventListener(
      'message',
      (event: MessageEvent) => {
        if (event.data?.id !== id || settled) return;
        settled = true;
        if (timer !== null) clearTimeout(timer);
        controller.abort();
        rejectInit = null;
        if (event.data.ok) {
          resolve();
        } else {
          killWorker();
          reject(new Error(event.data.error || 'Ошибка инициализации Pyodide Worker'));
        }
      },
      { signal: controller.signal },
    );

    w.addEventListener(
      'error',
      () => {
        fail(
          'Не удалось запустить Python: воркер аварийно завершился. Попробуйте повторить загрузку.',
        );
      },
      { signal: controller.signal },
    );

    w.addEventListener(
      'messageerror',
      () => {
        fail(
          'Не удалось запустить Python: воркер вернул некорректное сообщение. Попробуйте повторить загрузку.',
        );
      },
      { signal: controller.signal },
    );

    timer = setTimeout(() => {
      fail(
        `Загрузка Python заняла больше ${PYTHON_INIT_TIMEOUT_MS / 1000} с. Проверьте соединение и попробуйте повторить загрузку.`,
      );
    }, PYTHON_INIT_TIMEOUT_MS);

    w.postMessage({ id, type: 'init' });
  });

  workerInitPromise = promise;
  // Ошибка доставляется вызывающему; не оставляем unhandled rejection.
  void promise.catch(() => {});
  return promise;
}

/**
 * Запускает код в воркере. Прогоны сериализуются: второй вызов во время
 * активного выполнения получает понятную ошибку вместо гонки в одном воркере.
 * Таймаут стартует только после инициализации Pyodide.
 */
export function runPythonInWorker(
  code: string,
  expected?: PythonBlock['expected'],
  timeoutMs = PYTHON_RUN_TIMEOUT_MS,
): Promise<PythonRunResult> {
  if (activeRun) {
    return Promise.resolve({
      stdout: '',
      stderr: '',
      error: RUN_ALREADY_ACTIVE_MESSAGE,
      namespace: null,
    });
  }

  const id = `run-${Math.random().toString(36).slice(2)}`;
  const varName = expected?.type === 'variable' ? expected.name : undefined;

  return new Promise<PythonRunResult>((resolve) => {
    const controller = new AbortController();
    let settled = false;

    const run: ActiveRun = {
      id,
      controller,
      timer: null,
      // Заполняется ниже; объявление нужно, чтобы settle видел run целиком.
      settle: () => { },
    };

    const settle = (result: PythonRunResult) => {
      if (settled) return;
      settled = true;
      controller.abort();
      if (run.timer !== null) {
        clearTimeout(run.timer);
        run.timer = null;
      }
      if (activeRun === run) activeRun = null;
      resolve(result);
    };

    run.settle = settle;
    activeRun = run;

    void (async () => {
      try {
        // Сначала дожидаемся загрузки Pyodide: таймаут выполнения не должен
        // тратиться на скачивание wasm.
        await initPythonWorker();
        if (settled) return;

        const w = getWorker();

        run.timer = setTimeout(() => {
          // Останавливаем прогон и убиваем воркер: бесконечный цикл в Python
          // иначе не прервать.
          settle({
            stdout: '',
            stderr: '',
            error: `TimeoutError: Выполнение превысило лимит ${timeoutMs / 1000} сек. Проверьте код на бесконечные циклы.`,
            namespace: null,
          });
          terminatePythonWorker();
        }, timeoutMs);

        w.addEventListener(
          'message',
          (event: MessageEvent) => {
            if (event.data?.id !== id) return;
            const payload = event.data.result;
            if (!payload) {
              settle({
                stdout: '',
                stderr: '',
                error: 'Python-воркер вернул пустой ответ.',
                namespace: null,
              });
              return;
            }
            settle({ ...payload, namespace: null });
          },
          { signal: controller.signal },
        );

        w.addEventListener(
          'error',
          () => {
            settle({
              stdout: '',
              stderr: '',
              error:
                'Python-воркер аварийно завершился. Попробуйте выполнить код ещё раз.',
              namespace: null,
            });
            terminatePythonWorker();
          },
          { signal: controller.signal },
        );

        w.addEventListener(
          'messageerror',
          () => {
            settle({
              stdout: '',
              stderr: '',
              error: 'Python-воркер вернул некорректное сообщение. Попробуйте ещё раз.',
              namespace: null,
            });
            terminatePythonWorker();
          },
          { signal: controller.signal },
        );

        w.postMessage({ id, type: 'run', code, varName });
      } catch (e) {
        settle({
          stdout: '',
          stderr: '',
          error: e instanceof Error ? e.message : String(e),
          namespace: null,
        });
      }
    })();
  });
}
