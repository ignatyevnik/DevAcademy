/// <reference lib="webworker" />
import initSqlJs, { type Database, type SqlJsStatic, type QueryExecResult } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { assertSafe, executeWithRowLimit, parseBaseTables } from './sql-policy';

type Msg =
    | { id: number; type: 'init' }
    | { id: number; type: 'create'; handle: string; schema: string }
    | { id: number; type: 'run'; handle: string; sql: string; forbidden?: string[] }
    | {
          id: number;
          type: 'evaluate';
          schema: string;
          sql: string;
          forbidden?: string[];
          /** true — проверяем ответ студента: та же политика, что и в песочнице. */
          check?: boolean;
      }
    | { id: number; type: 'close'; handle: string };

interface SandboxDatabase {
    db: Database;
    /** Базовые таблицы из схемы задания — их менять нельзя. */
    baseTables: string[];
}

let SQL: SqlJsStatic | null = null;
const databases = new Map<string, SandboxDatabase>();

self.onmessage = async (e: MessageEvent<Msg>) => {
    const msg = e.data;
    try {
        if (msg.type === 'init') {
            if (!SQL) {
                SQL = await initSqlJs({ locateFile: () => wasmUrl });
            }
            self.postMessage({ id: msg.id, ok: true });
            return;
        }

        if (!SQL) throw new Error('SQL.js не инициализирован');

        if (msg.type === 'create') {
            const db = new SQL.Database();
            if (msg.schema) db.run(msg.schema);
            databases.set(msg.handle, {
                db,
                baseTables: parseBaseTables(msg.schema),
            });
            self.postMessage({ id: msg.id, ok: true });
            return;
        }

        if (msg.type === 'run') {
            const entry = databases.get(msg.handle);
            if (!entry) throw new Error('БД не найдена');
            assertSafe(msg.sql, msg.forbidden, entry.baseTables);
            const results: QueryExecResult[] = executeWithRowLimit(entry.db, msg.sql);
            self.postMessage({ id: msg.id, ok: true, results });
            return;
        }

        if (msg.type === 'evaluate') {
            // Свежая БД с той же схемой — для проверки ответа и для эталонного решения.
            // check=true — ответ студента: применяем политику песочницы и лимит строк.
            // Без check — доверенный режим (эталонное решение), ограничения не нужны.
            const db = new SQL.Database();
            try {
                if (msg.schema) db.run(msg.schema);
                const results: QueryExecResult[] = msg.check
                    ? runChecked(db, msg)
                    : db.exec(msg.sql);
                self.postMessage({ id: msg.id, ok: true, results });
            } finally {
                db.close();
            }
            return;
        }

        if (msg.type === 'close') {
            const entry = databases.get(msg.handle);
            if (entry) {
                entry.db.close();
                databases.delete(msg.handle);
            }
            self.postMessage({ id: msg.id, ok: true });
            return;
        }
    } catch (err) {
        self.postMessage({
            id: msg.id,
            ok: false,
            error: err instanceof Error ? err.message : String(err),
        });
    }
};

/** Проверка ответа студента: политика песочницы + лимит изменённых строк. */
function runChecked(db: Database, msg: Extract<Msg, { type: 'evaluate' }>): QueryExecResult[] {
    assertSafe(msg.sql, msg.forbidden ?? [], parseBaseTables(msg.schema));
    return executeWithRowLimit(db, msg.sql);
}

export { };
