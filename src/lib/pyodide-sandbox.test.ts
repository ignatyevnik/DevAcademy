// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  checkForbidden,
  checkPythonResult,
  normalizePythonValue,
  pythonValuesMatch,
  type PythonRunResult,
} from '@/lib/pyodide-sandbox';

function runResult(overrides: Partial<PythonRunResult> = {}): PythonRunResult {
  return {
    stdout: '',
    stderr: '',
    error: null,
    namespace: null,
    ...overrides,
  };
}

describe('normalizePythonValue', () => {
  it('переводит JS-булевы в Python-вид', () => {
    expect(normalizePythonValue(true)).toBe('True');
    expect(normalizePythonValue(false)).toBe('False');
  });

  it('оставляет числа и строки как есть', () => {
    expect(normalizePythonValue(1500)).toBe('1500');
    expect(normalizePythonValue(1.5)).toBe('1.5');
    expect(normalizePythonValue('hello')).toBe('hello');
  });
});

describe('pythonValuesMatch', () => {
  it('сравнивает bool как True/False, а не как "true"', () => {
    expect(pythonValuesMatch('True', true)).toBe(true);
    expect(pythonValuesMatch('False', false)).toBe(true);
    expect(pythonValuesMatch('true', true)).toBe(false);
  });

  it('сравнивает числа численно', () => {
    expect(pythonValuesMatch('1500', 1500)).toBe(true);
    expect(pythonValuesMatch('1500.0', 1500)).toBe(true);
    expect(pythonValuesMatch('1500.5', 1500)).toBe(false);
  });

  it('сравнивает строки как есть', () => {
    expect(pythonValuesMatch('hello', 'hello')).toBe(true);
    expect(pythonValuesMatch('hello ', 'hello')).toBe(true);
    expect(pythonValuesMatch('Hello', 'hello')).toBe(false);
  });

  it('не считает пустую строку числом', () => {
    expect(pythonValuesMatch('', '')).toBe(true);
    expect(pythonValuesMatch('', 0)).toBe(false);
  });
});

describe('checkPythonResult', () => {
  it('проверяет stdout с нормализацией', () => {
    const expected = { type: 'stdout' as const, value: 'Привет' };
    expect(checkPythonResult(runResult({ stdout: 'Привет' }), expected)).toBe(true);
    expect(checkPythonResult(runResult({ stdout: 'Пока' }), expected)).toBe(false);
  });

  it('нормализует stdout по строкам', () => {
    const expected = {
      type: 'stdout' as const,
      value: 'a\nb',
      normalize: 'lines' as const,
    };
    expect(checkPythonResult(runResult({ stdout: 'a  \nb' }), expected)).toBe(true);
  });

  it('сравнивает переменную с bool-ожиданием', () => {
    const expected = { type: 'variable' as const, name: 'flag', value: true };
    expect(
      checkPythonResult(runResult({ variables: { flag: 'True' } }), expected),
    ).toBe(true);
    expect(
      checkPythonResult(runResult({ variables: { flag: 'False' } }), expected),
    ).toBe(false);
  });

  it('сравнивает числовую переменную', () => {
    const expected = { type: 'variable' as const, name: 'result', value: 3 };
    expect(
      checkPythonResult(runResult({ variables: { result: '3' } }), expected),
    ).toBe(true);
    expect(
      checkPythonResult(runResult({ variables: { result: '3.0' } }), expected),
    ).toBe(true);
    expect(
      checkPythonResult(runResult({ variables: { result: '4' } }), expected),
    ).toBe(false);
  });

  it('возвращает false, если переменной нет', () => {
    const expected = { type: 'variable' as const, name: 'x', value: 1 };
    expect(checkPythonResult(runResult({ variables: {} }), expected)).toBe(false);
  });

  it('возвращает false при ошибке выполнения', () => {
    const expected = { type: 'stdout' as const, value: '' };
    expect(
      checkPythonResult(
        runResult({ error: 'SyntaxError', stdout: '' }),
        expected,
      ),
    ).toBe(false);
  });
});

describe('checkForbidden', () => {
  it('находит запрещённую конструкцию', () => {
    expect(checkForbidden('import os', ['import\\s+os'])).toMatch(/запрещённую/);
  });

  it('возвращает null, если запретов нет', () => {
    expect(checkForbidden('print(1)', [])).toBeNull();
    expect(checkForbidden('print(1)', ['import\\s+os'])).toBeNull();
  });

  it('невалидный regex в данных не роняет проверку', () => {
    expect(() => checkForbidden('print(1)', ['['])).not.toThrow();
    expect(checkForbidden('print(1)', ['['])).toBeNull();
  });
});
