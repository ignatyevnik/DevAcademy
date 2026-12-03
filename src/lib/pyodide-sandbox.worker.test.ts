import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Проверяет жизненный цикл Python-воркера на подставном Worker:
 * таймаут инициализации, отмену, сериализацию прогонов и то, что таймаут
 * выполнения стартует только после загрузки Pyodide.
 */

interface PostedMessage {
  id: string;
  type: string;
  code?: string;
  varName?: string;
}

type Listener = (event: Event) => void;

class FakeWorker {
  static instances: FakeWorker[] = [];

  posted: PostedMessage[] = [];
  terminated = false;
  listeners = new Map<string, Set<Listener>>();

  constructor(_url: URL, _options?: unknown) {
    FakeWorker.instances.push(this);
  }

  postMessage(message: PostedMessage) {
    this.posted.push(message);
  }

  terminate() {
    this.terminated = true;
  }

  addEventListener(type: string, handler: Listener, options?: AddEventListenerOptions) {
    if (options?.signal?.aborted) return;
    const set = this.listeners.get(type) ?? new Set<Listener>();
    set.add(handler);
    this.listeners.set(type, set);
    options?.signal?.addEventListener('abort', () => set.delete(handler));
  }

  removeEventListener(type: string, handler: Listener) {
    this.listeners.get(type)?.delete(handler);
  }

  emitMessage(data: unknown) {
    for (const handler of [...(this.listeners.get('message') ?? [])]) {
      handler(new MessageEvent('message', { data }));
    }
  }

  emit(type: 'error' | 'messageerror', event: Event) {
    for (const handler of [...(this.listeners.get(type) ?? [])]) handler(event);
  }

  lastPosted(): PostedMessage {
    const message = this.posted[this.posted.length - 1];
    if (!message) throw new Error('воркер ничего не получил');
    return message;
  }
}

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

async function loadModule() {
  vi.resetModules();
  return import('@/lib/pyodide-sandbox');
}

describe('жизненный цикл Python-воркера', () => {
  beforeEach(() => {
    FakeWorker.instances = [];
    vi.stubGlobal('Worker', FakeWorker);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('не запускает таймаут выполнения до окончания инициализации', async () => {
    vi.useFakeTimers();
    const sandbox = await loadModule();

    const run = sandbox.runPythonInWorker('print(1)');
    const worker = FakeWorker.instances[0];
    expect(worker.posted[0]?.type).toBe('init');

    // Пока инициализация не завершена, таймер выполнения не тикает
    await vi.advanceTimersByTimeAsync(sandbox.PYTHON_RUN_TIMEOUT_MS * 2);
    expect(worker.terminated).toBe(false);
    expect(worker.posted.map((m) => m.type)).toEqual(['init']);

    worker.emitMessage({ id: worker.posted[0].id, ok: true });
    await flush();
    expect(worker.lastPosted().type).toBe('run');
    expect(worker.lastPosted().code).toBe('print(1)');

    // Теперь таймаут выполнения действует
    await vi.advanceTimersByTimeAsync(sandbox.PYTHON_RUN_TIMEOUT_MS);
    const result = await run;
    expect(result.error).toMatch(/превысило лимит/);
    expect(worker.terminated).toBe(true);
  });

  it('возвращает результат прогона, включая переменные', async () => {
    const sandbox = await loadModule();

    const run = sandbox.runPythonInWorker('flag = True');
    const worker = FakeWorker.instances[0];
    worker.emitMessage({ id: worker.posted[0].id, ok: true });
    await flush();
    const runMessage = worker.lastPosted();
    expect(runMessage.type).toBe('run');
    expect(runMessage.varName).toBeUndefined();

    worker.emitMessage({
      id: runMessage.id,
      result: { stdout: '1\n', stderr: '', error: null, variables: { flag: 'True' } },
    });
    await expect(run).resolves.toMatchObject({
      stdout: '1\n',
      error: null,
      variables: { flag: 'True' },
      namespace: null,
    });
  });

  it('немедленно прерывает активный прогон по Остановить', async () => {
    const sandbox = await loadModule();

    const run = sandbox.runPythonInWorker('while True: pass');
    const worker = FakeWorker.instances[0];
    worker.emitMessage({ id: worker.posted[0].id, ok: true });
    await flush();
    expect(worker.lastPosted().type).toBe('run');

    sandbox.terminatePythonWorker();
    const result = await run;
    expect(result.error).toBe(sandbox.PYTHON_STOPPED_MESSAGE);
    expect(worker.terminated).toBe(true);
    // Слушатели сняты — «позднее» сообщение уже ничего не меняет
    expect(worker.listeners.get('message')?.size ?? 0).toBe(0);
  });

  it('отказывает второму одновременному прогону', async () => {
    const sandbox = await loadModule();

    const first = sandbox.runPythonInWorker('a = 1');
    const second = await sandbox.runPythonInWorker('b = 2');
    expect(second.error).toMatch(/уже запущено/);

    sandbox.terminatePythonWorker();
    await first;
  });

  it('по таймауту инициализации сбрасывает промис и позволяет повторить загрузку', async () => {
    vi.useFakeTimers();
    const sandbox = await loadModule();

    const init = sandbox.initPythonWorker();
    const failed = expect(init).rejects.toThrow(/больше 30 с/);
    const first = FakeWorker.instances[0];

    await vi.advanceTimersByTimeAsync(sandbox.PYTHON_INIT_TIMEOUT_MS);
    await failed;
    expect(first.terminated).toBe(true);

    // Повторная загрузка поднимает новый воркер и может завершиться успешно
    const retry = sandbox.initPythonWorker();
    await flush();
    const second = FakeWorker.instances[1];
    expect(second).toBeDefined();
    expect(second).not.toBe(first);
    second.emitMessage({ id: second.posted[0].id, ok: true });
    await expect(retry).resolves.toBeUndefined();
  });

  it('новый прогон не убивается таймером предыдущего', async () => {
    vi.useFakeTimers();
    const sandbox = await loadModule();

    const first = sandbox.runPythonInWorker('a = 1');
    const firstWorker = FakeWorker.instances[0];
    firstWorker.emitMessage({ id: firstWorker.posted[0].id, ok: true });
    await flush();
    expect(firstWorker.lastPosted().type).toBe('run');

    // Прерываем первый прогон — его таймер должен быть снят
    sandbox.terminatePythonWorker();
    await first;

    // Через 2 секунды запускаем новый прогон (его таймер истечёт на 7-й секунде)
    await vi.advanceTimersByTimeAsync(2000);
    const second = sandbox.runPythonInWorker('b = 2');
    const secondWorker = FakeWorker.instances[1];
    expect(secondWorker).toBeDefined();
    secondWorker.emitMessage({ id: secondWorker.posted[0].id, ok: true });
    await flush();
    const runMessage = secondWorker.lastPosted();
    expect(runMessage.type).toBe('run');

    // Проходим момент, когда сработал бы таймер первого прогона (5 с от старта)
    await vi.advanceTimersByTimeAsync(3000);
    expect(secondWorker.terminated).toBe(false);
    expect(secondWorker.listeners.get('message')?.size ?? 0).toBeGreaterThan(0);

    secondWorker.emitMessage({
      id: runMessage.id,
      result: { stdout: 'ok', stderr: '', error: null, variables: {} },
    });
    await expect(second).resolves.toMatchObject({ stdout: 'ok', error: null });
  });

  it('при аварии воркера сообщает понятную ошибку', async () => {
    const sandbox = await loadModule();

    const init = sandbox.initPythonWorker();
    const failed = expect(init).rejects.toThrow(/аварийно завершился/);
    FakeWorker.instances[0].emit('error', new ErrorEvent('error', { message: 'boom' }));
    await failed;
  });
});
