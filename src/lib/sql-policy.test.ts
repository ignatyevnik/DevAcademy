// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { QueryExecResult } from 'sql.js';
import {
  MAX_MODIFIED_ROWS,
  assertSafe,
  countInsertRows,
  executeWithRowLimit,
  normalizeSqlText,
  normalizeTableName,
  parseBaseTables,
  parseDmlTargets,
  sanitizeSqlForParsing,
  stripSqlComments,
  type SqlExecutable,
} from '@/lib/sql-policy';

/** Подставная sql.js Database — проверяем протокол SAVEPOINT/ROLLBACK. */
class FakeDb implements SqlExecutable {
  calls: string[] = [];
  rowsModified = 0;
  results: QueryExecResult[] = [{ columns: ['x'], values: [[1]] }];
  execError: Error | null = null;

  run(sql: string) {
    this.calls.push(sql);
  }

  exec() {
    if (this.execError) throw this.execError;
    return this.results;
  }

  getRowsModified() {
    return this.rowsModified;
  }
}

describe('stripSqlComments / normalizeSqlText / sanitizeSqlForParsing', () => {
  it('схлопывает пробелы и убирает комментарии', () => {
    expect(normalizeSqlText('SELECT   1\n-- комментарий\n   FROM   t')).toBe(
      'SELECT 1 FROM t',
    );
  });

  it('не трогает содержимое строковых литералов при зачистке комментариев', () => {
    expect(stripSqlComments("SELECT 'a--b', 'c/*d*/'")).toBe("SELECT 'a--b', 'c/*d*/'");
  });

  it('вырезает содержимое строковых литералов для структурного разбора', () => {
    expect(sanitizeSqlForParsing("INSERT INTO t VALUES ('a(b), -- c')")).toBe(
      "INSERT INTO t VALUES ('')",
    );
  });

  it('сохраняет кавычки-идентификаторы', () => {
    expect(sanitizeSqlForParsing('CREATE TABLE "users" (id INTEGER)')).toBe(
      'CREATE TABLE "users" (id INTEGER)',
    );
    expect(sanitizeSqlForParsing('CREATE TABLE `users` (id INTEGER)')).toBe(
      'CREATE TABLE `users` (id INTEGER)',
    );
  });
});

describe('parseBaseTables', () => {
  it('находит таблицы из CREATE TABLE', () => {
    expect(
      parseBaseTables(`
        CREATE TABLE users (id INTEGER, name TEXT);
        CREATE TABLE IF NOT EXISTS orders (id INTEGER);
      `),
    ).toEqual(['users', 'orders']);
  });

  it('не считает базовыми CREATE TEMP TABLE и закомментированные CREATE', () => {
    expect(
      parseBaseTables(`
        CREATE TABLE users (id INTEGER);
        CREATE TEMP TABLE tmp (id INTEGER);
        -- CREATE TABLE ghost (id INTEGER);
        /* CREATE TABLE shadow (id INTEGER); */
      `),
    ).toEqual(['users']);
  });

  it('понимает кавычки и схему', () => {
    expect(
      parseBaseTables('CREATE TABLE "Users" (id INTEGER); CREATE TABLE main.events (id INTEGER)'),
    ).toEqual(['users', 'events']);
    expect(parseBaseTables('CREATE TABLE main."users" (id INTEGER)')).toEqual(['users']);
  });

  it('возвращает пустой список, если таблиц нет', () => {
    expect(parseBaseTables('')).toEqual([]);
  });
});

describe('normalizeTableName', () => {
  it('убирает кавычки и схему', () => {
    expect(normalizeTableName('users')).toBe('users');
    expect(normalizeTableName('"Users"')).toBe('users');
    expect(normalizeTableName('`users`')).toBe('users');
    expect(normalizeTableName('[users]')).toBe('users');
    expect(normalizeTableName('main.users')).toBe('users');
    expect(normalizeTableName('main."users"')).toBe('users');
    expect(normalizeTableName('temp.`users`')).toBe('users');
  });
});

describe('parseDmlTargets', () => {
  it('находит INSERT / UPDATE / DELETE и REPLACE', () => {
    expect(parseDmlTargets('INSERT INTO tmp VALUES (1)')).toEqual([
      { operation: 'insert', table: 'tmp', isTempSchema: false },
    ]);
    expect(parseDmlTargets('INSERT OR REPLACE INTO "logs" VALUES (1)')).toEqual([
      { operation: 'insert', table: 'logs', isTempSchema: false },
    ]);
    expect(parseDmlTargets('REPLACE INTO tmp VALUES (1)')).toEqual([
      { operation: 'insert', table: 'tmp', isTempSchema: false },
    ]);
    expect(parseDmlTargets('UPDATE users SET name = 1 WHERE id = 2')).toEqual([
      { operation: 'update', table: 'users', isTempSchema: false },
    ]);
    expect(parseDmlTargets('DELETE FROM base WHERE id = 1')).toEqual([
      { operation: 'delete', table: 'base', isTempSchema: false },
    ]);
  });

  it('отмечает явную схему temp', () => {
    expect(parseDmlTargets('UPDATE temp.stats SET n = 1')).toEqual([
      { operation: 'update', table: 'stats', isTempSchema: true },
    ]);
  });

  it('понимает UPDATE с алиасом', () => {
    expect(parseDmlTargets('UPDATE users AS u SET name = 1')).toEqual([
      { operation: 'update', table: 'users', isTempSchema: false },
    ]);
  });

  it('не путается из-за слов в строковых литералах и комментариях', () => {
    expect(parseDmlTargets("SELECT 'INSERT INTO users VALUES (1)'")).toEqual([]);
    expect(parseDmlTargets('-- INSERT INTO users VALUES (1)\nSELECT 1')).toEqual([]);
  });

  it('находит DELETE после CTE', () => {
    expect(parseDmlTargets('WITH x AS (SELECT 1) DELETE FROM users')).toEqual([
      { operation: 'delete', table: 'users', isTempSchema: false },
    ]);
  });
});

describe('countInsertRows', () => {
  it('считает кортежи VALUES', () => {
    expect(countInsertRows('INSERT INTO t VALUES (1)')).toBe(1);
    expect(countInsertRows('INSERT INTO t (a, b) VALUES (1, 2), (3, 4), (5, 6)')).toBe(3);
    expect(countInsertRows("INSERT INTO t VALUES (strftime('%s', 'now')), (1)")).toBe(2);
  });

  it('возвращает 0 для INSERT ... SELECT и запросов без VALUES', () => {
    expect(countInsertRows('INSERT INTO t SELECT * FROM s')).toBe(0);
    expect(countInsertRows('SELECT 1')).toBe(0);
  });
});

describe('assertSafe: политика песочницы', () => {
  it('разрешает SELECT и CREATE TEMP TABLE', () => {
    expect(() => assertSafe('SELECT * FROM users')).not.toThrow();
    expect(() => assertSafe('CREATE TEMP TABLE t (id INTEGER)')).not.toThrow();
    expect(() => assertSafe('CREATE TEMPORARY TABLE t (id INTEGER)')).not.toThrow();
    expect(() => assertSafe('CREATE TEMP/**/TABLE t (id INTEGER)')).not.toThrow();
  });

  it('запрещает DROP/ALTER/ATTACH/DETACH/PRAGMA/VACUUM/REINDEX', () => {
    for (const sql of [
      'DROP TABLE users',
      'ALTER TABLE users ADD COLUMN x INTEGER',
      "ATTACH DATABASE 'x.db' AS x",
      'DETACH DATABASE x',
      'PRAGMA table_info(users)',
      'VACUUM',
      'REINDEX users',
    ]) {
      expect(() => assertSafe(sql)).toThrow(/запрещены DROP/);
    }
  });

  it('запрещает постоянные CREATE и ловит маскировку комментарием', () => {
    expect(() => assertSafe('CREATE TABLE t (id INTEGER)')).toThrow(/CREATE TEMP TABLE/);
    expect(() => assertSafe('CREATE/**/TABLE t (id INTEGER)')).toThrow(/CREATE TEMP TABLE/);
    expect(() => assertSafe('CREATE VIEW v AS SELECT 1')).toThrow(/CREATE TEMP TABLE/);
  });

  it('не считает опасным текст внутри строкового литерала', () => {
    expect(() => assertSafe("INSERT INTO tmp VALUES ('DROP TABLE users')")).not.toThrow();
    expect(() => assertSafe("INSERT INTO tmp VALUES ('CREATE TABLE users (id)')")).not.toThrow();
  });

  it('запрещает менять исходные таблицы из схемы', () => {
    const base = ['users'];
    for (const sql of [
      'INSERT INTO users VALUES (1)',
      'INSERT OR REPLACE INTO users VALUES (1)',
      'UPDATE users SET name = 1',
      'DELETE FROM users',
      'DELETE FROM "users"',
      'INSERT INTO main.users VALUES (1)',
      'INSERT INTO main."users" VALUES (1)',
      'WITH x AS (SELECT 1) DELETE FROM users',
    ]) {
      expect(() => assertSafe(sql, [], base)).toThrow(/Исходные таблицы менять нельзя/);
    }
  });

  it('разрешает наполнять временные таблицы', () => {
    const base = ['users'];
    expect(() =>
      assertSafe('CREATE TEMP TABLE tmp (id INTEGER); INSERT INTO tmp VALUES (1)', [], base),
    ).not.toThrow();
    expect(() => assertSafe('INSERT INTO temp.users VALUES (1)', [], base)).not.toThrow();
    expect(() =>
      assertSafe('UPDATE tmp SET id = 2', [], base),
    ).not.toThrow();
  });

  it('статически отклоняет INSERT с более чем 50 кортежами', () => {
    const build = (n: number) =>
      `INSERT INTO tmp VALUES ${Array.from({ length: n }, (_, i) => `(${i})`).join(', ')}`;
    expect(() => assertSafe(build(MAX_MODIFIED_ROWS))).not.toThrow();
    expect(() => assertSafe(build(MAX_MODIFIED_ROWS + 1))).toThrow(
      /Слишком много строк в INSERT \(лимит 50\)/,
    );
  });

  it('применяет forbidden-паттерны', () => {
    expect(() => assertSafe('SELECT * FROM secret', ['secret'])).toThrow(/запрещённую/);
    expect(() => assertSafe('SELECT * FROM users', ['secret'])).not.toThrow();
  });

  it('сообщает о неверном паттерне запрета как об ошибке автора курса', () => {
    expect(() => assertSafe('SELECT 1', ['['])).toThrow(/неверный паттерн запрета/);
    expect(() => assertSafe('SELECT 1', ['('])).toThrow(/обратитесь к автору курса/);
  });
});

describe('executeWithRowLimit', () => {
  it('выполняет запрос и отпускает savepoint, если строк мало', () => {
    const db = new FakeDb();
    db.rowsModified = 3;
    const results = executeWithRowLimit(db, 'INSERT INTO tmp VALUES (1), (2), (3)');

    expect(results).toEqual([{ columns: ['x'], values: [[1]] }]);
    expect(db.calls).toEqual([
      'SAVEPOINT devacademy_row_limit',
      'RELEASE devacademy_row_limit',
    ]);
  });

  it('откатывает запрос, если изменено больше лимита', () => {
    const db = new FakeDb();
    db.rowsModified = MAX_MODIFIED_ROWS + 10;

    expect(() => executeWithRowLimit(db, 'UPDATE t SET x = 1')).toThrow(
      /Слишком много изменённых строк \(лимит 50\)/,
    );
    expect(db.calls).toContain('ROLLBACK TO devacademy_row_limit');
    expect(db.calls).toContain('RELEASE devacademy_row_limit');
  });

  it('поддерживает настраиваемый лимит', () => {
    const db = new FakeDb();
    db.rowsModified = 3;
    expect(() => executeWithRowLimit(db, 'UPDATE t SET x = 1', 2)).toThrow(/лимит 2/);
  });

  it('не проверяет счётчик для SELECT (он относится к прошлому DML)', () => {
    const db = new FakeDb();
    db.rowsModified = 999;
    expect(() => executeWithRowLimit(db, 'SELECT * FROM t')).not.toThrow();
    expect(db.calls).not.toContain('ROLLBACK TO devacademy_row_limit');
  });

  it('откатывает savepoint при ошибке SQL', () => {
    const db = new FakeDb();
    db.execError = new Error('syntax error');
    expect(() => executeWithRowLimit(db, 'INSERT INTO t VALUES (1)')).toThrow(/syntax error/);
    expect(db.calls).toContain('ROLLBACK TO devacademy_row_limit');
  });
});
