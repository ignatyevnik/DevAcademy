import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  checkCSharpForbidden,
  checkCSharpResult,
  csharpStdoutMatches,
  runC,
  runCSharp,
} from './csharp-runner';

describe('runCSharp', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('отправляет код в judge и возвращает stdout', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        stdout: 'Hello, C#!',
        stderr: '',
        exitCode: 0,
        durationMs: 120,
        timedOut: false,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await runCSharp('Console.WriteLine("Hello, C#!");', 5000, 'http://judge');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://judge/run',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          code: 'Console.WriteLine("Hello, C#!");',
          timeoutMs: 5000,
          language: 'csharp',
        }),
      }),
    );
    expect(result).toMatchObject({ stdout: 'Hello, C#!', exitCode: 0, error: null });
  });

  it('возвращает понятную ошибку при HTTP-ошибке judge', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500, text: async () => 'boom' }),
    );
    const result = await runCSharp('x', 1000, 'http://judge');
    expect(result.error).toContain('HTTP 500');
  });

  it('ловит сетевую ошибку', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')));
    const result = await runCSharp('x', 1000, 'http://judge');
    expect(result.error).toContain('ECONNREFUSED');
  });

  it('передаёт language=c для C-задач', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ stdout: '1', stderr: '', exitCode: 0, durationMs: 1, timedOut: false }),
    });
    vi.stubGlobal('fetch', fetchMock);
    await runC('#include <stdio.h>\nint main(void){return 0;}', 5000, 'http://judge');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://judge/run',
      expect.objectContaining({
        body: JSON.stringify({
          code: '#include <stdio.h>\nint main(void){return 0;}',
          timeoutMs: 5000,
          language: 'c',
        }),
      }),
    );
  });
});

describe('checkCSharpResult', () => {
  const block = { expectedStdout: '55', normalize: 'trim' as const };
  const base = { stdout: '55', stderr: '', exitCode: 0, durationMs: 1, timedOut: false, error: null };

  it('совпадает по stdout и exit code', () => {
    expect(checkCSharpResult(base, block)).toBe(true);
  });

  it('не проходит при ненулевом exit code, таймауте или ошибке', () => {
    expect(checkCSharpResult({ ...base, exitCode: 1 }, block)).toBe(false);
    expect(checkCSharpResult({ ...base, timedOut: true }, block)).toBe(false);
    expect(checkCSharpResult({ ...base, error: 'fail' }, block)).toBe(false);
  });

  it('нормализует хвостовые пробелы в режиме lines', () => {
    expect(csharpStdoutMatches('1  \n2\n', '1\n2', 'lines')).toBe(true);
    expect(csharpStdoutMatches('1  \n2\n', '1\n2', 'trim')).toBe(false);
  });
});

describe('checkCSharpForbidden', () => {
  it('находит запрещённую конструкцию', () => {
    expect(checkCSharpForbidden('System.IO.File.ReadAllText("x")', ['System\\.IO'])).toContain(
      'запрещённую конструкцию',
    );
    expect(checkCSharpForbidden('Console.WriteLine(1)', ['System\\.IO'])).toBeNull();
  });
});
