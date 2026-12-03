/**
 * Разбор и нормализация JSON-полей «эталонный результат» в редакторе курсов
 * (SandboxEditor / PythonEditor).
 *
 * Чистые функции без React — их удобно покрывать тестами и переиспользовать.
 */
import type { PythonBlock, SandboxBlock } from '@/data/types';

export type SandboxExpected = NonNullable<SandboxBlock['expected']>;
export type PythonExpected = PythonBlock['expected'];

/** Результат разбора: либо значение, либо понятный автору текст ошибки. */
export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

/** Человекочитаемый JSON для textarea (пустая строка, если значения нет). */
export function formatExpected(value: unknown): string {
  return value == null ? '' : JSON.stringify(value, null, 2);
}

/**
 * Стабильный ключ props-значения. По нему редактор понимает, что эталон
 * пришёл снаружи (сменился блок) и локальный текст нужно пересинхронизировать,
 * а не что это эхо собственного ввода.
 */
export function serializeExpected(value: unknown): string {
  return JSON.stringify(value ?? null);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Допустимое значение ячейки эталонной таблицы. */
function isCell(value: unknown): value is string | number | null {
  return value === null || typeof value === 'string' || typeof value === 'number';
}

/**
 * Разбор эталонного результата SQL-песочницы.
 * `expected` необязателен: пустая строка → `{ ok: true, value: undefined }`.
 */
export function parseSandboxExpected(text: string): ParseResult<SandboxExpected | undefined> {
  const trimmed = text.trim();
  if (!trimmed) return { ok: true, value: undefined };

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Невалидный JSON: проверьте кавычки, запятые и скобки' };
  }

  // JSON.parse('null') раньше падал на `parsed.columns` с TypeError.
  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Ожидался JSON-объект вида { "columns": [...], "rows": [...] }' };
  }

  const columns = parsed.columns;
  if (!Array.isArray(columns) || columns.length === 0) {
    return { ok: false, error: 'columns должен быть непустым массивом строк' };
  }
  if (!columns.every((c) => typeof c === 'string' && c.trim() !== '')) {
    return { ok: false, error: 'columns должен содержать только непустые строки' };
  }

  const rows = parsed.rows;
  if (!Array.isArray(rows)) {
    return { ok: false, error: 'rows должен быть массивом массивов' };
  }
  for (let i = 0; i < rows.length; i += 1) {
    const row: unknown = rows[i];
    if (!Array.isArray(row)) {
      return { ok: false, error: `rows[${i}] должен быть массивом` };
    }
    for (let j = 0; j < row.length; j += 1) {
      if (!isCell(row[j])) {
        return {
          ok: false,
          error: `rows[${i}][${j}]: допустимы только строки, числа и null`,
        };
      }
    }
  }

  const value: SandboxExpected = {
    columns: columns as string[],
    rows: rows as (string | number | null)[][],
  };

  if (parsed.order !== undefined) {
    if (parsed.order !== 'order' && parsed.order !== 'set') {
      return { ok: false, error: 'order может быть только "order" или "set"' };
    }
    value.order = parsed.order;
  }

  // Лишние поля игнорируем: в expected их всё равно никто не читает.
  return { ok: true, value };
}

/**
 * Разбор эталонного результата python-блока.
 * Поле обязательное (в отличие от sandbox), поэтому пустая строка — ошибка.
 */
export function parsePythonExpected(text: string): ParseResult<PythonExpected> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, error: 'Ожидаемый результат обязателен: укажите stdout или variable' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Невалидный JSON: проверьте кавычки, запятые и скобки' };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      error: 'Ожидался JSON-объект: { "type": "stdout", "value": "..." } или { "type": "variable", ... }',
    };
  }

  if (parsed.type === 'stdout') {
    if (typeof parsed.value !== 'string') {
      return { ok: false, error: 'Для type "stdout" поле value должно быть строкой' };
    }
    if (
      parsed.normalize !== undefined &&
      parsed.normalize !== 'trim' &&
      parsed.normalize !== 'lines'
    ) {
      return { ok: false, error: 'normalize может быть только "trim" или "lines"' };
    }
    const normalize =
      parsed.normalize === 'trim' || parsed.normalize === 'lines' ? parsed.normalize : undefined;
    return {
      ok: true,
      value:
        normalize !== undefined
          ? { type: 'stdout', value: parsed.value, normalize }
          : { type: 'stdout', value: parsed.value },
    };
  }

  if (parsed.type === 'variable') {
    if (typeof parsed.name !== 'string' || parsed.name.trim() === '') {
      return { ok: false, error: 'Для type "variable" поле name должно быть непустой строкой' };
    }
    const val = parsed.value;
    if (typeof val !== 'string' && typeof val !== 'number' && typeof val !== 'boolean') {
      return {
        ok: false,
        error: 'Для type "variable" поле value должно быть строкой, числом или boolean',
      };
    }
    return { ok: true, value: { type: 'variable', name: parsed.name, value: val } };
  }

  return { ok: false, error: 'type должен быть "stdout" или "variable"' };
}
