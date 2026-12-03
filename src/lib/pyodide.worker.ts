/// <reference lib="webworker" />
import type { PyodideInterface } from 'pyodide';

type PyProxy = ReturnType<PyodideInterface['toPy']>;
type PyStrCallable = (value: PyProxy) => PyProxy;

let pyodidePromise: Promise<PyodideInterface> | null = null;

function getWorkerPyodide(): Promise<PyodideInterface> {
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

/** Освобождает PyProxy, не роняя прогон, если прокси уже уничтожен. */
function safeDestroy(proxy: PyProxy | null): void {
  if (!proxy) return;
  try {
    proxy.destroy();
  } catch {
    // Прокси мог быть уничтожен раньше — для нас это не ошибка.
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, code, varName } = event.data;

  if (type === 'init') {
    try {
      await getWorkerPyodide();
      self.postMessage({ id, ok: true });
    } catch (e) {
      self.postMessage({
        id,
        ok: false,
        error: e instanceof Error ? e.message : 'Не удалось загрузить Python',
      });
    }
    return;
  }

  if (type !== 'run') return;

  let stdout = '';
  let stderr = '';
  let py: PyodideInterface | null = null;
  let ns: PyProxy | null = null;
  let builtins: PyProxy | null = null;
  let describe: PyProxy | null = null;
  const variables: Record<string, string> = {};
  let error: string | null = null;

  try {
    py = await getWorkerPyodide();
    py.setStdout({ batched: (s) => { stdout += s + '\n'; } });
    py.setStderr({ batched: (s) => { stderr += s + '\n'; } });

    ns = py.toPy({});
    builtins = py.globals.get('__builtins__');
    ns.set('__builtins__', builtins);
    ns.set('__name__', '__main__');

    await py.runPythonAsync(code, { globals: ns });

    if (varName && ns.has(varName)) {
      // str() из Python даёт привычное представление: True/False, 42, 'text'.
      // Это надёжнее, чем String() на PyProxy.
      const strFn = py.runPython('lambda v: str(v)') as PyStrCallable;
      describe = strFn;
      const raw = ns.get(varName) as PyProxy;
      try {
        const asText = strFn(raw);
        try {
          variables[varName] = String(asText);
        } finally {
          safeDestroy(asText);
        }
      } finally {
        safeDestroy(raw);
      }
    }
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  } finally {
    // Освобождаем все прокси и сбрасываем обработчики вывода, чтобы следующий
    // прогон не писал в буферы предыдущего.
    safeDestroy(describe);
    safeDestroy(ns);
    safeDestroy(builtins);
    if (py) {
      py.setStdout({});
      py.setStderr({});
    }
  }

  self.postMessage({
    id,
    result: {
      stdout: stdout.trimEnd(),
      stderr: stderr.trimEnd(),
      error,
      variables,
    },
  });
};

export { };
