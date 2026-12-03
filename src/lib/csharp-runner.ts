import type { CSharpBlock } from '@/data/types';

export interface CSharpRunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  timedOut: boolean;
  error: string | null;
}

const DEFAULT_JUDGE_URL = 'http://127.0.0.1:5188';
const ENV_JUDGE_URL = (import.meta.env.VITE_JUDGE_URL as string | undefined)?.trim();
const JUDGE_URL = ENV_JUDGE_URL || DEFAULT_JUDGE_URL;

export function getCSharpJudgeUrl(): string {
  return JUDGE_URL;
}

export function isCSharpRunnerConfigured(): boolean {
  // В dev считаем localhost-сервис доступным по умолчанию; в production
  // нужен явный VITE_JUDGE_URL.
  return Boolean(ENV_JUDGE_URL) || Boolean(import.meta.env.DEV);
}

function normalize(value: string, mode: 'trim' | 'lines' = 'trim'): string {
  const trimmed = value.replace(/\r\n/g, '\n').trimEnd();
  if (mode === 'lines') {
    return trimmed.split('\n').map((line) => line.trimEnd()).join('\n');
  }
  return trimmed;
}

export function csharpStdoutMatches(
  actual: string,
  expected: string,
  mode: 'trim' | 'lines' = 'trim',
): boolean {
  return normalize(actual, mode) === normalize(expected, mode);
}

/** Отправляет код в judge-сервис; таймаут и лимиты — на стороне сервиса. */
export async function runOnJudge(
  code: string,
  timeoutMs = 10_000,
  language: 'csharp' | 'c' = 'csharp',
  judgeUrl = JUDGE_URL,
): Promise<CSharpRunResult> {
  if (!judgeUrl) {
    return {
      stdout: '',
      stderr: '',
      exitCode: -1,
      durationMs: 0,
      timedOut: false,
      error:
        'Раннер не настроен: запустите judge-сервис и задайте VITE_JUDGE_URL (по умолчанию http://127.0.0.1:5188).',
    };
  }

  try {
    const response = await fetch(`${judgeUrl.replace(/\/$/, '')}/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, timeoutMs, language }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return {
        stdout: '',
        stderr: '',
        exitCode: -1,
        durationMs: 0,
        timedOut: false,
        error: `Judge вернул HTTP ${response.status}${text ? `: ${text}` : ''}`,
      };
    }

    const data = (await response.json()) as {
      stdout?: string;
      stderr?: string;
      exitCode?: number;
      durationMs?: number;
      timedOut?: boolean;
    };
    return {
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
      exitCode: data.exitCode ?? -1,
      durationMs: data.durationMs ?? 0,
      timedOut: !!data.timedOut,
      error: null,
    };
  } catch (error) {
    return {
      stdout: '',
      stderr: '',
      exitCode: -1,
      durationMs: 0,
      timedOut: false,
      error:
        error instanceof Error
          ? `Не удалось связаться с C#-раннером: ${error.message}`
          : 'Не удалось связаться с C#-раннером.',
    };
  }
}

export function runCSharp(
  code: string,
  timeoutMs = 10_000,
  judgeUrl = JUDGE_URL,
): Promise<CSharpRunResult> {
  return runOnJudge(code, timeoutMs, 'csharp', judgeUrl);
}

export function runC(
  code: string,
  timeoutMs = 10_000,
  judgeUrl = JUDGE_URL,
): Promise<CSharpRunResult> {
  return runOnJudge(code, timeoutMs, 'c', judgeUrl);
}

export function checkCSharpResult(
  result: CSharpRunResult,
  block: Pick<CSharpBlock, 'expectedStdout' | 'normalize'>,
): boolean {
  if (result.error || result.timedOut) return false;
  if (result.exitCode !== 0) return false;
  return csharpStdoutMatches(result.stdout, block.expectedStdout, block.normalize);
}

export function checkCSharpForbidden(code: string, forbidden: string[] = []): string | null {
  for (const pattern of forbidden) {
    try {
      if (new RegExp(pattern, 'i').test(code)) {
        return `Код содержит запрещённую конструкцию (${pattern}).`;
      }
    } catch {
      // некорректный regex в данных — игнорируем
    }
  }
  return null;
}
