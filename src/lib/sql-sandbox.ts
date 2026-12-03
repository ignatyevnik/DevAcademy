import type { QueryExecResult } from 'sql.js';

export interface RunResult {
  columns: string[];
  rows: unknown[][];
}

export interface SandboxHandle {
  id: string;
  /** Схема песочницы: нужна, чтобы восстановить БД после перезапуска воркера. */
  schema: string;
  /** Поколение воркера, в котором создана песочница. */
  generation: number;
}

// ─── Singleton worker + request/response protocol ────────────────────────────

/** Таймаут одного запроса к SQL-воркеру (мс). */
export const SQL_QUERY_TIMEOUT_MS = 10_000;

const TIMEOUT_ERROR =
  'Запрос выполнялся слишком долго и был прерван. Упростите запрос или попробуйте ещё раз.';

/**
 * Ошибка жизненного цикла воркера (таймаут, аварийное завершение, потеря БД),
 * а не ошибка в тексте SQL-запроса.
 */
export class SqlWorkerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SqlWorkerError';
  }
}

let workerPromise: Promise<Worker> | null = null;
let worker: Worker | null = null;
/** Номер текущего воркера: по нему понимаем, что песочницу нужно пересоздать. */
let workerGeneration = 0;
let msgId = 0;

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout> | null;
}

const pending = new Map<number, PendingRequest>();

function rejectAllPending(error: Error): void {
  for (const request of pending.values()) {
    if (request.timer !== null) clearTimeout(request.timer);
    request.reject(error);
  }
  pending.clear();
}

/**
 * Полный сброс воркера: terminate, обнуление singleton и отказ всем ожидающим
 * запросам. Следующий вызов `getWorker` поднимет новый воркер.
 */
function resetWorker(error: Error): void {
  const dead = worker;
  worker = null;
  workerPromise = null;
  if (dead) {
    try {
      dead.terminate();
    } catch {
      // Воркер уже мог быть завершён — ничего страшного.
    }
  }
  rejectAllPending(error);
}

function sendRaw<T>(
  w: Worker,
  msg: Record<string, unknown>,
  timeoutMs: number = SQL_QUERY_TIMEOUT_MS,
): Promise<T> {
  const id = ++msgId;
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      // sql.js выполняет запрос синхронно, поэтому прервать его можно только
      // вместе с воркером: terminate + пересоздание при следующем запросе.
      if (worker !== w) {
        // Воркер уже заменён — убивать новый из-за старого запроса нельзя.
        const stale = pending.get(id);
        if (stale) {
          pending.delete(id);
          stale.reject(new SqlWorkerError(TIMEOUT_ERROR));
        }
        return;
      }
      resetWorker(new SqlWorkerError(TIMEOUT_ERROR));
    }, timeoutMs);

    pending.set(id, {
      resolve: (value) => resolve(value as T),
      reject,
      timer,
    });

    try {
      w.postMessage({ ...msg, id });
    } catch (e) {
      clearTimeout(timer);
      pending.delete(id);
      reject(e instanceof Error ? e : new Error(String(e)));
    }
  });
}

function getWorker(): Promise<Worker> {
  if (workerPromise) return workerPromise;

  const created = (async (): Promise<Worker> => {
    const w = new Worker(new URL('./sql.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker = w;
    workerGeneration += 1;

    w.onmessage = (event: MessageEvent) => {
      const { id, ok, error, ...rest } = (event.data ?? {}) as {
        id?: number;
        ok?: boolean;
        error?: string;
      };
      if (typeof id !== 'number') return;
      const request = pending.get(id);
      if (!request) return;
      pending.delete(id);
      if (request.timer !== null) clearTimeout(request.timer);
      if (ok) request.resolve(rest);
      else {
        request.reject(
          new Error(error || 'Не удалось выполнить запрос в SQL-песочнице.'),
        );
      }
    };

    // Фатальные ошибки воркера: убиваем его, чтобы следующий запрос создал новый.
    w.onerror = (event) => {
      event.preventDefault?.();
      if (worker !== w) return; // ошибка от уже заменённого воркера
      resetWorker(
        new SqlWorkerError(
          'SQL-воркер аварийно завершился. Попробуйте выполнить запрос ещё раз.',
        ),
      );
    };
    w.onmessageerror = () => {
      if (worker !== w) return;
      resetWorker(
        new SqlWorkerError(
          'SQL-воркер вернул некорректное сообщение. Попробуйте выполнить запрос ещё раз.',
        ),
      );
    };

    try {
      await sendRaw(w, { type: 'init' });
    } catch (e) {
      resetWorker(e instanceof Error ? e : new Error(String(e)));
      throw e;
    }
    return w;
  })();

  workerPromise = created;
  // Не оставляем потенциальный unhandled rejection: ошибку получает вызывающий.
  void created.catch(() => {});
  return created;
}

async function send<T>(msg: Record<string, unknown>): Promise<T> {
  const w = await getWorker();
  return sendRaw<T>(w, msg);
}

/**
 * Приводит песочницу в актуальное состояние: после таймаута или падения
 * воркера БД в нём уже нет, поэтому создаём её заново по сохранённой схеме.
 */
async function ensureSandbox(handle: SandboxHandle): Promise<void> {
  const w = await getWorker();
  if (handle.generation === workerGeneration) return;
  await sendRaw(w, { type: 'create', handle: handle.id, schema: handle.schema });
  handle.generation = workerGeneration;
}

// ─── Public API ──────────────────────────────────────────────────────────────

export async function createSandbox(schema: string): Promise<SandboxHandle> {
  const id = `sb-${Math.random().toString(36).slice(2, 10)}`;
  await send({ type: 'create', handle: id, schema });
  return { id, schema, generation: workerGeneration };
}

export async function runQuery(
  handle: SandboxHandle,
  sql: string,
  forbidden?: string[],
): Promise<QueryExecResult[]> {
  await ensureSandbox(handle);
  const res = await send<{ results: QueryExecResult[] }>({
    type: 'run',
    handle: handle.id,
    sql,
    forbidden,
  });
  return res.results ?? [];
}

export async function evaluateWithSchema(
  schema: string,
  sql: string,
  forbidden?: string[],
  options?: { check?: boolean },
): Promise<QueryExecResult[]> {
  // check=true — проверяем ответ студента: в воркере применяется та же политика,
  // что и в песочнице (assertSafe + лимит изменённых строк). Без check —
  // доверенный режим для эталонного решения, ограничения ему не нужны.
  const check = options?.check ?? forbidden !== undefined;
  const res = await send<{ results: QueryExecResult[] }>({
    type: 'evaluate',
    schema,
    sql,
    ...(check ? { forbidden: forbidden ?? [], check: true } : {}),
  });
  return res.results ?? [];
}

export async function closeSandbox(handle: SandboxHandle): Promise<void> {
  // Воркер уже пересоздан — закрывать нечего.
  if (!worker || handle.generation !== workerGeneration) return;
  try {
    await send({ type: 'close', handle: handle.id });
  } catch {
    // Воркер мог умереть между запросами — закрывать всё равно нечего.
  }
}

// ─── Pure helpers (остаются синхронными, работают на главном потоке) ────────

export function pickResult(results: QueryExecResult[]): RunResult | null {
  if (!results || results.length === 0) return null;
  const last = results[results.length - 1];
  if (!last || !last.columns) return null;
  return { columns: last.columns, rows: last.values as unknown[][] };
}

const NULL_KEY = '\u0000null';
/** Простое число (в т.ч. «1500», «1.5», «1e3»), но не «12 шт». */
const NUMERIC_TEXT = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

/**
 * Приводит значение ячейки к сравнимому виду.
 * Числа и числовые строки сравниваются как числа (1500 === "1500"),
 * у строк игнорируются пробелы по краям, null сравнивается только с null.
 */
function normalizeCell(value: unknown): string {
  if (value === null || value === undefined) return NULL_KEY;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? `num:${value}` : `raw:${String(value)}`;
  }
  if (typeof value === 'boolean') return `bool:${value}`;
  if (value instanceof Uint8Array) return `blob:${Array.from(value).join(',')}`;

  const text = String(value).trim();
  if (text !== '' && NUMERIC_TEXT.test(text)) {
    const num = Number(text);
    if (Number.isFinite(num)) return `num:${num}`;
  }
  return `text:${text}`;
}

/** Имена колонок сравниваем без учёта регистра и лишних пробелов. */
function normalizeColumnName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function columnsMatch(actual: string[], expected: string[]): boolean {
  if (actual.length !== expected.length) return false;
  return actual.every(
    (name, i) => normalizeColumnName(name) === normalizeColumnName(expected[i]),
  );
}

export function resultsMatch(
  actual: RunResult,
  expected: RunResult & { order?: 'order' | 'set' },
): boolean {
  if (!columnsMatch(actual.columns, expected.columns)) return false;
  if (actual.rows.length !== expected.rows.length) return false;

  const rowKey = (row: unknown[]) => row.map(normalizeCell).join('\u0001');

  // 'set' — сравниваем как множества строк, порядок не важен.
  // 'order' или отсутствие — строгий порядок.
  if (expected.order === 'set') {
    const a = actual.rows.map(rowKey).sort();
    const e = expected.rows.map(rowKey).sort();
    return a.every((v, i) => v === e[i]);
  }

  return actual.rows.every((row, i) => rowKey(row) === rowKey(expected.rows[i]));
}
