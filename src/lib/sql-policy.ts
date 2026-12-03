import type { QueryExecResult } from 'sql.js';

/**
 * Чистые помощники политики SQL-песочницы.
 *
 * Модуль намеренно не зависит от DOM/воркеров: его используют и Web Worker
 * (реальное исполнение), и UI (подсказки), и тесты.
 */

/** Максимум изменённых строк за один запуск SQL в песочнице. */
export const MAX_MODIFIED_ROWS = 50;

const DANGEROUS = /\b(DROP|ALTER|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX)\b/i;
// Разрешён только CREATE TEMP/TEMPORARY TABLE; остальные CREATE (включая
// CREATE TABLE, CREATE VIEW, CREATE INDEX) запрещены.
const CREATE_TABLE = /\bCREATE\s+(?!TEMP(?:ORARY)?\s+TABLE\b)\w+/i;

/** Один компонент имени таблицы: users, "users", `users`, [users]. */
const TABLE_PART = '(?:"[^"]+"|`[^`]+`|\\[[^\\]]+\\]|[A-Za-z_][A-Za-z0-9_$]*)';
/** Имя таблицы, возможно с схемой: users, "users", main.users, main."users". */
const TABLE_IDENT = `(?:${TABLE_PART})(?:\\.(?:${TABLE_PART}))?`;

const MESSAGES = {
  dangerous:
    'В песочнице запрещены DROP, ALTER, ATTACH, DETACH, PRAGMA, VACUUM и REINDEX.',
  createTable: 'Создание постоянных таблиц запрещено. Используйте CREATE TEMP TABLE.',
  baseTable:
    'Исходные таблицы менять нельзя — создайте временную таблицу через CREATE TEMP TABLE.',
  insertTooMany: `Слишком много строк в INSERT (лимит ${MAX_MODIFIED_ROWS}). Разбейте вставку на несколько запросов.`,
} as const;

export interface DmlTarget {
  operation: 'insert' | 'update' | 'delete';
  /** Имя таблицы без кавычек/схемы, в нижнем регистре. */
  table: string;
  /** Явно указана схема temp (temp.users) — это временная таблица. */
  isTempSchema: boolean;
}

/**
 * Убирает SQL-комментарии, не трогая содержимое строковых литералов.
 * Без этого проверки можно обойти: `SELECT '--'; DROP TABLE t` после наивной
 * зачистки комментариев выглядел бы безобидным SELECT.
 */
export function stripSqlComments(sql: string): string {
  let result = '';
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    // Однострочный комментарий: -- до конца строки
    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      result += ' ';
      continue;
    }

    // Блочный комментарий: /* ... */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i += 2;
      result += ' ';
      continue;
    }

    // Строковый литерал переносим как есть, чтобы не спутать его с комментарием
    if (ch === "'" || ch === '"') {
      const quote = ch;
      result += ch;
      i++;
      while (i < sql.length) {
        result += sql[i];
        if (sql[i] === quote) {
          // Удвоенная кавычка — экранирование внутри литерала
          if (sql[i + 1] === quote) {
            result += sql[i + 1];
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    result += ch;
    i++;
  }

  return result;
}

/** Текст запроса без комментариев и с схлопнутыми пробелами — для проверок. */
export function normalizeSqlText(sql: string): string {
  return stripSqlComments(sql).replace(/\s+/g, ' ').trim();
}

/**
 * Текст запроса для структурного разбора: комментарии убраны, содержимое
 * строковых литералов вырезано (остались пустые ''), кавычки-идентификаторы
 * сохраняются, пробелы схлопнуты.
 */
export function sanitizeSqlForParsing(sql: string): string {
  let result = '';
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      result += ' ';
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i += 2;
      result += ' ';
      continue;
    }

    // Строковый литерал: содержимое не влияет на структуру запроса
    if (ch === "'") {
      i++;
      while (i < sql.length) {
        if (sql[i] === "'") {
          if (sql[i + 1] === "'") {
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      result += "''";
      continue;
    }

    // Кавычки-идентификаторы ("users", `users`) сохраняем как есть
    if (ch === '"' || ch === '`') {
      const quote = ch;
      result += ch;
      i++;
      while (i < sql.length) {
        result += sql[i];
        if (sql[i] === quote) {
          if (sql[i + 1] === quote) {
            result += sql[i + 1];
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // [users] — тоже идентификатор
    if (ch === '[') {
      result += ch;
      i++;
      while (i < sql.length) {
        result += sql[i];
        if (sql[i] === ']') {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    result += ch;
    i++;
  }

  return result.replace(/\s+/g, ' ').trim();
}

/** Приводит имя таблицы к виду для сравнения: без кавычек/схемы, в нижнем регистре. */
export function normalizeTableName(raw: string): string {
  const parts = raw.split('.');
  const last = parts[parts.length - 1] ?? '';
  return last
    .trim()
    .replace(/^[[`"]+/, '')
    .replace(/[\]`"]+$/, '')
    .toLowerCase();
}

/**
 * Имена базовых таблиц из схемы задания (CREATE TABLE без TEMP).
 * Именно их студент менять не должен.
 */
export function parseBaseTables(schema: string): string[] {
  const text = sanitizeSqlForParsing(schema);
  const regex = new RegExp(
    `\\bCREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(${TABLE_IDENT})`,
    'gi',
  );
  const tables: string[] = [];
  for (let match = regex.exec(text); match; match = regex.exec(text)) {
    tables.push(normalizeTableName(match[1]));
  }
  return tables;
}

/** Находит таблицы, которые меняет INSERT/UPDATE/DELETE/REPLACE. */
export function parseDmlTargets(sql: string): DmlTarget[] {
  const text = sanitizeSqlForParsing(sql);
  const targets: DmlTarget[] = [];

  const patterns: { operation: DmlTarget['operation']; regex: RegExp }[] = [
    {
      operation: 'insert',
      regex: new RegExp(
        `\\b(?:INSERT|REPLACE)\\s+(?:OR\\s+\\w+\\s+)?INTO\\s+(${TABLE_IDENT})`,
        'gi',
      ),
    },
    {
      operation: 'update',
      regex: new RegExp(
        `\\bUPDATE\\s+(?:OR\\s+\\w+\\s+)?(${TABLE_IDENT})(?:\\s+AS\\s+[A-Za-z_][A-Za-z0-9_$]*)?\\s+SET\\b`,
        'gi',
      ),
    },
    {
      operation: 'delete',
      regex: new RegExp(`\\bDELETE\\s+FROM\\s+(${TABLE_IDENT})`, 'gi'),
    },
  ];

  for (const { operation, regex } of patterns) {
    for (let match = regex.exec(text); match; match = regex.exec(text)) {
      const raw = match[1];
      targets.push({
        operation,
        table: normalizeTableName(raw),
        isTempSchema: /^temp\s*\./i.test(raw),
      });
    }
  }

  return targets;
}

/** Индекс последнего ключевого слова VALUES вне скобок (-1, если его нет). */
function findLastValuesKeyword(text: string): number {
  let depth = 0;
  let last = -1;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth !== 0) continue;
    if (ch !== 'v' && ch !== 'V') continue;
    if (i > 0 && /[\w$]/.test(text[i - 1])) continue;
    if (!/^values\b/i.test(text.slice(i, i + 6))) continue;
    last = i;
  }

  return last;
}

/**
 * Считает кортежи значений в `INSERT ... VALUES (...), (...)`.
 * Возвращает 0, если VALUES нет (например, `INSERT ... SELECT`).
 */
export function countInsertRows(sql: string): number {
  const text = sanitizeSqlForParsing(sql);
  const valuesIndex = findLastValuesKeyword(text);
  if (valuesIndex < 0) return 0;

  let count = 0;
  let depth = 0;
  for (let i = valuesIndex + 'VALUES'.length; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') {
      if (depth === 0) count++;
      depth++;
      continue;
    }
    if (ch === ')') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (ch === ';' && depth === 0) break;
  }

  return count;
}

/**
 * Проверяет запрос на соответствие политике песочницы:
 * только SELECT, CREATE TEMP TABLE и изменение временных таблиц.
 */
export function assertSafe(
  rawSql: string,
  forbidden: string[] = [],
  baseTables: string[] = [],
): void {
  const parsed = sanitizeSqlForParsing(rawSql);

  if (DANGEROUS.test(parsed)) {
    throw new Error(MESSAGES.dangerous);
  }
  if (CREATE_TABLE.test(parsed)) {
    throw new Error(MESSAGES.createTable);
  }

  const base = new Set(baseTables.map(normalizeTableName));
  if (base.size > 0) {
    for (const target of parseDmlTargets(rawSql)) {
      if (target.isTempSchema) continue;
      if (base.has(target.table)) {
        throw new Error(MESSAGES.baseTable);
      }
    }
  }

  const hasInsert = parseDmlTargets(rawSql).some((t) => t.operation === 'insert');
  if (hasInsert && countInsertRows(rawSql) > MAX_MODIFIED_ROWS) {
    throw new Error(MESSAGES.insertTooMany);
  }

  for (const pattern of forbidden) {
    let regex: RegExp;
    try {
      regex = new RegExp(pattern, 'i');
    } catch {
      // Ошибка в данных курса, а не в ответе студента.
      throw new Error(
        `В задании неверный паттерн запрета (обратитесь к автору курса): ${pattern}`,
      );
    }
    if (regex.test(normalizeSqlText(rawSql))) {
      throw new Error('Запрос содержит запрещённую конструкцию.');
    }
  }
}

/** Минимальный интерфейс sql.js Database, нужный для лимита строк. */
export interface SqlExecutable {
  run(sql: string): void;
  exec(sql: string): QueryExecResult[];
  getRowsModified(): number;
}

const SAVEPOINT = 'devacademy_row_limit';

function rollbackToSavepoint(db: SqlExecutable): void {
  try {
    db.run(`ROLLBACK TO ${SAVEPOINT}`);
  } catch {
    // Запрос мог сам завершить транзакцию — тогда откатывать нечего.
  }
  try {
    db.run(`RELEASE ${SAVEPOINT}`);
  } catch {
    // Сейвпоинта уже нет.
  }
}

/**
 * Выполняет запрос под SAVEPOINT и откатывает его, если изменено больше
 * `limit` строк (защита от массового наполнения таблиц).
 */
export function executeWithRowLimit(
  db: SqlExecutable,
  sql: string,
  limit: number = MAX_MODIFIED_ROWS,
): QueryExecResult[] {
  // getRowsModified() хранит счётчик последнего DML-запроса, поэтому проверяем
  // его только для запросов, которые действительно что-то меняют.
  const isDml = parseDmlTargets(sql).length > 0;

  db.run(`SAVEPOINT ${SAVEPOINT}`);
  let released = false;
  try {
    const results = db.exec(sql);
    if (isDml && db.getRowsModified() > limit) {
      throw new Error(
        `Слишком много изменённых строк (лимит ${limit}). Разбейте запрос на несколько запросов.`,
      );
    }
    db.run(`RELEASE ${SAVEPOINT}`);
    released = true;
    return results;
  } finally {
    if (!released) rollbackToSavepoint(db);
  }
}
