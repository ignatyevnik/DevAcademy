import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Проверяет жизненный цикл SQL-воркера на подставном Worker:
 * таймаут запроса, отказ ожидающих промисов и восстановление без перезагрузки.
 */

interface PostedMessage {
  id: number;
  type: string;
  [key: string]: unknown;
}

class FakeWorker {
  static instances: FakeWorker[] = [];

  posted: PostedMessage[] = [];
  terminated = false;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: ((event: MessageEvent) => void) | null = null;

  constructor(_url: URL, _options?: unknown) {
    FakeWorker.instances.push(this);
  }

  postMessage(message: PostedMessage) {
    this.posted.push(message);
  }

  terminate() {
    this.terminated = true;
  }
}

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

async function loadModule() {
  vi.resetModules();
  return import('@/lib/sql-sandbox');
}

function lastPosted(worker: FakeWorker): PostedMessage {
  const message = worker.posted[worker.posted.length - 1];
  if (!message) throw new Error('воркер ничего не получил');
  return message;
}

function reply(worker: FakeWorker, payload: Record<string, unknown> = {}) {
  const message = lastPosted(worker);
  worker.onmessage?.(
    new MessageEvent('message', { data: { id: message.id, ok: true, ...payload } }),
  );
}

describe('жизненный цикл SQL-воркера', () => {
  beforeEach(() => {
    FakeWorker.instances = [];
    vi.stubGlobal('Worker', FakeWorker);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('по таймауту убивает воркер, отклоняет запрос и восстанавливается при следующем вызове', async () => {
    vi.useFakeTimers();
    const sandbox = await loadModule();

    // 1. Создание песочницы: init → create
    const created = sandbox.createSandbox('CREATE TABLE t (id INTEGER)');
    const first = FakeWorker.instances[0];
    expect(first).toBeDefined();
    expect(lastPosted(first).type).toBe('init');
    reply(first);
    await flush();
    expect(lastPosted(first).type).toBe('create');
    reply(first);
    const handle = await created;
    expect(handle.schema).toBe('CREATE TABLE t (id INTEGER)');

    // 2. Запрос, который «завис» — по таймауту воркер убивается
    const pendingRun = sandbox.runQuery(handle, 'SELECT * FROM t');
    // Подписываемся на отказ заранее, чтобы он не стал unhandled rejection
    const rejected = expect(pendingRun).rejects.toThrow(/слишком долго/);
    await flush();
    expect(lastPosted(first).type).toBe('run');

    await vi.advanceTimersByTimeAsync(sandbox.SQL_QUERY_TIMEOUT_MS);
    await rejected;
    expect(first.terminated).toBe(true);

    // 3. Повторный запрос поднимает НОВЫЙ воркер и пересоздаёт БД по схеме
    const retried = sandbox.runQuery(handle, 'SELECT * FROM t');
    await flush();
    const second = FakeWorker.instances[1];
    expect(second).toBeDefined();
    expect(second).not.toBe(first);
    expect(lastPosted(second).type).toBe('init');
    reply(second);
    await flush();
    expect(lastPosted(second).type).toBe('create');
    expect(lastPosted(second).handle).toBe(handle.id);
    reply(second);
    await flush();
    expect(lastPosted(second).type).toBe('run');
    reply(second, {
      results: [{ columns: ['id'], values: [[1]] }],
    });
    await expect(retried).resolves.toEqual([{ columns: ['id'], values: [[1]] }]);
  });

  it('при аварии воркера отклоняет запросы и создаёт новый воркер на следующий вызов', async () => {
    const sandbox = await loadModule();

    const created = sandbox.createSandbox('CREATE TABLE t (id INTEGER)');
    const first = FakeWorker.instances[0];
    expect(first).toBeDefined();

    const failed = expect(created).rejects.toThrow(/аварийно завершился/);
    first.onerror?.(new ErrorEvent('error', { message: 'boom' }));
    await failed;
    expect(first.terminated).toBe(true);

    const retried = sandbox.createSandbox('CREATE TABLE t (id INTEGER)');
    await flush();
    const second = FakeWorker.instances[1];
    expect(second).toBeDefined();
    reply(second);
    await flush();
    reply(second);
    await expect(retried).resolves.toMatchObject({ schema: 'CREATE TABLE t (id INTEGER)' });
  });

  it('не отклоняет успешный запрос раньше времени', async () => {
    vi.useFakeTimers();
    const sandbox = await loadModule();

    const created = sandbox.createSandbox('CREATE TABLE t (id INTEGER)');
    const w = FakeWorker.instances[0];
    reply(w);
    await flush();
    reply(w);
    const handle = await created;

    const run = sandbox.runQuery(handle, 'SELECT 1');
    await flush();
    reply(w, { results: [{ columns: ['x'], values: [[1]] }] });
    await expect(run).resolves.toEqual([{ columns: ['x'], values: [[1]] }]);

    // Таймер запроса должен быть снят — воркер жив
    await vi.advanceTimersByTimeAsync(sandbox.SQL_QUERY_TIMEOUT_MS);
    expect(w.terminated).toBe(false);
  });
});
