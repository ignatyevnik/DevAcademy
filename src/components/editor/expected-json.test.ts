import { describe, expect, it } from 'vitest';
import {
  formatExpected,
  parsePythonExpected,
  parseSandboxExpected,
  serializeExpected,
} from './expected-json';

describe('parseSandboxExpected', () => {
  it('пустая строка означает «эталон не задан»', () => {
    expect(parseSandboxExpected('   ')).toEqual({ ok: true, value: undefined });
  });

  it('принимает корректный объект и сохраняет order', () => {
    const text = JSON.stringify({
      columns: ['email'],
      rows: [['a@x.com'], [null]],
      order: 'set',
    });
    expect(parseSandboxExpected(text)).toEqual({
      ok: true,
      value: { columns: ['email'], rows: [['a@x.com'], [null]], order: 'set' },
    });
  });

  it('не падает на JSON null (был TypeError)', () => {
    const result = parseSandboxExpected('null');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/JSON-объект/i);
    }
  });

  it('отклоняет массив вместо объекта', () => {
    const result = parseSandboxExpected('[]');
    expect(result.ok).toBe(false);
  });

  it('требует непустой columns', () => {
    const empty = parseSandboxExpected('{"columns":[],"rows":[]}');
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.error).toMatch(/columns/);

    const blank = parseSandboxExpected('{"columns":["  "],"rows":[]}');
    expect(blank.ok).toBe(false);
  });

  it('требует rows массивом массивов', () => {
    const notArray = parseSandboxExpected('{"columns":["a"],"rows":{}}');
    expect(notArray.ok).toBe(false);

    const notRows = parseSandboxExpected('{"columns":["a"],"rows":["a"]}');
    expect(notRows.ok).toBe(false);
    if (!notRows.ok) expect(notRows.error).toMatch(/rows\[0\]/);
  });

  it('не пропускает ячейку-объект', () => {
    const result = parseSandboxExpected('{"columns":["a"],"rows":[[{"x":1}]]}');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/rows\[0\]\[0\]/);
  });

  it('не применяет кривой order', () => {
    const result = parseSandboxExpected('{"columns":["a"],"rows":[],"order":"bogus"}');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/order/);
  });

  it('игнорирует лишние поля', () => {
    const result = parseSandboxExpected('{"columns":["a"],"rows":[],"foo":1}');
    expect(result).toEqual({ ok: true, value: { columns: ['a'], rows: [] } });
  });

  it('сообщает о невалидном JSON текстом, а не исключением', () => {
    const result = parseSandboxExpected('{ columns: [] }');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/Невалидный JSON/);
  });
});

describe('parsePythonExpected', () => {
  it('разбирает stdout и сохраняет normalize', () => {
    const result = parsePythonExpected('{"type":"stdout","value":"Hello","normalize":"trim"}');
    expect(result).toEqual({
      ok: true,
      value: { type: 'stdout', value: 'Hello', normalize: 'trim' },
    });
  });

  it('пустая строка — ошибка (поле обязательное)', () => {
    const result = parsePythonExpected('  ');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/обязателен/i);
  });

  it('не падает на JSON null', () => {
    const result = parsePythonExpected('null');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/JSON-объект/);
  });

  it('проверяет type', () => {
    const result = parsePythonExpected('{"type":"stderr","value":"x"}');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/stdout/);
  });

  it('проверяет поля variable', () => {
    const noName = parsePythonExpected('{"type":"variable","name":"","value":1}');
    expect(noName.ok).toBe(false);

    const badValue = parsePythonExpected('{"type":"variable","name":"x","value":{"a":1}}');
    expect(badValue.ok).toBe(false);

    const ok = parsePythonExpected('{"type":"variable","name":"x","value":42}');
    expect(ok).toEqual({ ok: true, value: { type: 'variable', name: 'x', value: 42 } });
  });

  it('проверяет stdout.value и normalize', () => {
    expect(parsePythonExpected('{"type":"stdout","value":1}').ok).toBe(false);
    expect(parsePythonExpected('{"type":"stdout","value":"x","normalize":"upper"}').ok).toBe(false);
  });
});

describe('formatExpected / serializeExpected', () => {
  it('форматирует отсутствующее значение в пустую строку', () => {
    expect(formatExpected(undefined)).toBe('');
    expect(formatExpected(null)).toBe('');
  });

  it('сериализует отсутствующее значение стабильным ключом', () => {
    expect(serializeExpected(undefined)).toBe('null');
    expect(serializeExpected({ columns: ['a'], rows: [] })).toBe('{"columns":["a"],"rows":[]}');
  });
});
