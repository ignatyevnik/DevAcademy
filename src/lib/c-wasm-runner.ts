export interface ConsoleRunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  timedOut: boolean;
  error: string | null;
}

export type ConsoleProgress = (percent: number) => void;

interface WorkerResult {
  type: 'result';
  id: number;
  stdout?: string;
  stderr?: string;
  errors?: string[];
  exitCode?: number;
  compileMs?: number;
  runMs?: number;
  error?: string;
}

let worker: Worker | null = null;
let nextId = 1;
let activeProgress: ConsoleProgress | null = null;
const pending = new Map<
  number,
  {
    resolve: (result: ConsoleRunResult) => void;
    timer: ReturnType<typeof setTimeout>;
  }
>();

function ensureWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./c-wasm-runner.worker.ts', import.meta.url), {
    type: 'module',
  });
  worker.onmessage = (event: MessageEvent) => {
    const data = event.data as
      | { type: 'progress'; loaded: number; total: number }
      | WorkerResult;
    if (data.type === 'progress') {
      const percent = data.total > 0 ? Math.round((data.loaded / data.total) * 100) : 0;
      activeProgress?.(percent);
      return;
    }
    if (data.type !== 'result') return;
    const entry = pending.get(data.id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pending.delete(data.id);
    entry.resolve({
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
      exitCode: data.exitCode ?? -1,
      durationMs: (data.compileMs ?? 0) + (data.runMs ?? 0),
      timedOut: false,
      error: data.error
        ? data.error
        : data.errors && data.errors.length > 0
          ? data.errors.join('\n')
          : null,
    });
  };
  worker.onerror = (event) => {
    const error = event.message || 'C-раннер упал при инициализации';
    for (const [id, entry] of pending) {
      clearTimeout(entry.timer);
      entry.resolve({
        stdout: '',
        stderr: '',
        exitCode: -1,
        durationMs: 0,
        timedOut: false,
        error,
      });
      pending.delete(id);
    }
    worker?.terminate();
    worker = null;
  };
  return worker;
}

function baseUrl(): string {
  return new URL(`${import.meta.env.BASE_URL}clang/`, window.location.href).href;
}

/** Запускает C-код в Web Worker: clang-wasm грузит ~28 МБ ассетов один раз. */
export function runC(
  code: string,
  timeoutMs = 60_000,
  onProgress?: ConsoleProgress,
): Promise<ConsoleRunResult> {
  const w = ensureWorker();
  const id = nextId++;
  activeProgress = onProgress ?? null;

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      worker?.terminate();
      worker = null;
      resolve({
        stdout: '',
        stderr: '',
        exitCode: -1,
        durationMs: timeoutMs,
        timedOut: true,
        error: null,
      });
    }, timeoutMs);

    pending.set(id, { resolve, timer });
    w.postMessage({ type: 'run', id, code, baseUrl: baseUrl(), timeoutMs });
  });
}

export function disposeCWorker(): void {
  worker?.terminate();
  worker = null;
  pending.clear();
}
