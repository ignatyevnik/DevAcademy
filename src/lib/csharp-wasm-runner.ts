import type { ConsoleProgress, ConsoleRunResult } from './c-wasm-runner';

interface PendingRun {
  id: number;
  resolve: (result: ConsoleRunResult) => void;
  timer: ReturnType<typeof setTimeout>;
}

let frame: HTMLIFrameElement | null = null;
let nextId = 1;
let activeProgress: ConsoleProgress | null = null;
const pending = new Map<number, PendingRun>();
let frameReady: Promise<void> | null = null;
let frameError: string | null = null;

function ensureFrame(): Promise<void> {
  if (frameReady) return frameReady;

  frameReady = new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe');
    iframe.src = `${import.meta.env.BASE_URL}csharp-runner.html`;
    iframe.title = 'C# runner';
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText =
      'position:fixed;width:1px;height:1px;left:-10000px;top:0;border:0;visibility:hidden;';
    frame = iframe;
    document.body.appendChild(iframe);

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow) return;
      const data = event.data as
        | { type: 'frame-ready' }
        | { type: 'progress'; loaded: number; total: number }
        | { type: 'ready' }
        | { type: 'error'; error: string }
        | {
            type: 'result';
            id: number;
            success: boolean;
            stdout: string;
            stderr: string;
            diagnostics: string[];
            error?: string;
          };
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'progress') {
        const percent = data.total > 0 ? Math.round((data.loaded / data.total) * 100) : 0;
        activeProgress?.(percent);
        return;
      }
      if (data.type === 'ready') {
        resolve();
        return;
      }
      if (data.type === 'error') {
        frameError = data.error;
        reject(new Error(data.error));
        return;
      }
      if (data.type !== 'result') return;

      const entry = pending.get(data.id);
      if (!entry) return;
      clearTimeout(entry.timer);
      pending.delete(data.id);
      const diagnostics = data.diagnostics ?? [];
      entry.resolve({
        stdout: data.stdout ?? '',
        stderr: data.stderr ?? '',
        exitCode: data.success ? 0 : 1,
        durationMs: 0,
        timedOut: false,
        error: data.error ?? (diagnostics.length > 0 ? diagnostics.join('\n') : null),
      });
    };

    window.addEventListener('message', onMessage);
    iframe.addEventListener('error', () => {
      frameError = 'Не удалось загрузить страницу C#-раннера';
      reject(new Error(frameError));
    });
  });

  return frameReady;
}

export async function runCSharp(
  code: string,
  timeoutMs = 120_000,
  onProgress?: ConsoleProgress,
): Promise<ConsoleRunResult> {
  activeProgress = onProgress ?? null;
  try {
    await ensureFrame();
  } catch (error) {
    return {
      stdout: '',
      stderr: '',
      exitCode: -1,
      durationMs: 0,
      timedOut: false,
      error: frameError ?? (error instanceof Error ? error.message : String(error)),
    };
  }

  if (!frame?.contentWindow) {
    return {
      stdout: '',
      stderr: '',
      exitCode: -1,
      durationMs: 0,
      timedOut: false,
      error: 'C#-раннер недоступен',
    };
  }

  const id = nextId++;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      // Код мог зависнуть в главном потоке iframe — пересоздаём его.
      frame?.remove();
      frame = null;
      frameReady = null;
      resolve({
        stdout: '',
        stderr: '',
        exitCode: -1,
        durationMs: timeoutMs,
        timedOut: true,
        error: null,
      });
    }, timeoutMs);

    pending.set(id, { id, resolve, timer });
    frame!.contentWindow!.postMessage({ type: 'run', id, code }, '*');
  });
}

export function disposeCSharpRunner(): void {
  frame?.remove();
  frame = null;
  frameReady = null;
  pending.clear();
}
