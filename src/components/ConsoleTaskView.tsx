import { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Play, RotateCcw, ServerOff } from 'lucide-react';
import type { ConsoleTaskBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import type { ConsoleProgress, ConsoleRunResult } from '@/lib/c-wasm-runner';
import { Button } from '@/components/ui/button';
import { LazyCodeMirror } from '@/components/LazyCodeMirror';
import { useTheme } from '@/lib/theme';

interface Props {
  block: ConsoleTaskBlock;
  language: 'c' | 'csharp' | 'javascript' | 'typescript';
  run: (code: string, timeoutMs: number, onProgress?: ConsoleProgress) => Promise<ConsoleRunResult>;
  onResult?: (result: QuizResult) => void;
}

function normalize(value: string, mode: 'trim' | 'lines' = 'trim'): string {
  const trimmed = value.replace(/\r\n/g, '\n').trimEnd();
  if (mode === 'lines') {
    return trimmed.split('\n').map((line) => line.trimEnd()).join('\n');
  }
  return trimmed;
}

function matchesStdout(actual: string, expected: string, mode: 'trim' | 'lines' = 'trim'): boolean {
  return normalize(actual, mode) === normalize(expected, mode);
}

function forbiddenError(code: string, forbidden: string[] = []): string | null {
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

/** Общий UI для C/C#: код уходит в браузерный WASM-раннер. */
export function ConsoleTaskView({ block, language, run, onResult }: Props) {
  const isC = language === 'c';
  const isJs = language === 'javascript' || language === 'typescript';
  const languageLabel = isC ? 'C' : isJs ? (language === 'typescript' ? 'TS' : 'JS') : 'C#';
  const [code, setCode] = useState(block.starterCode ?? '');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<ConsoleRunResult | null>(null);
  const [check, setCheck] = useState<'ok' | 'fail' | null>(null);
  const [failed, setFailed] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const { theme } = useTheme();
  const runningRef = useRef(false);

  async function execute(): Promise<ConsoleRunResult> {
    setProgress(0);
    try {
      return await run(code, block.timeoutMs ?? 60_000, (percent) => setProgress(percent));
    } finally {
      setProgress(null);
    }
  }

  async function handleRun() {
    if (!code.trim() || runningRef.current) return;
    runningRef.current = true;
    setCheck(null);
    setRunning(true);
    try {
      setResult(await execute());
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }

  async function handleCheck() {
    if (!code.trim() || runningRef.current) return;

    const forbidden = forbiddenError(code, block.forbidden);
    if (forbidden) {
      setResult({
        stdout: '',
        stderr: '',
        exitCode: -1,
        durationMs: 0,
        timedOut: false,
        error: forbidden,
      });
      setCheck('fail');
      setFailed((n) => n + 1);
      onResult?.('fail');
      return;
    }

    runningRef.current = true;
    setRunning(true);
    try {
      const r = await execute();
      setResult(r);
      const ok =
        !r.error &&
        !r.timedOut &&
        r.exitCode === 0 &&
        matchesStdout(r.stdout, block.expectedStdout, block.normalize);
      setCheck(ok ? 'ok' : 'fail');
      if (ok) onResult?.('ok');
      else {
        setFailed((n) => n + 1);
        onResult?.('fail');
      }
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm" aria-busy={running}>
      <div className="border-b border-border/80 bg-secondary/20 p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {isC ? 'C-песочница' : isJs ? `${languageLabel}-песочница` : 'C#-песочница'}
          </p>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Web{isJs ? ' Worker' : 'Assembly'} · работает без сервера
          </span>
        </div>
        <p className="text-sm leading-relaxed">{block.task}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Программа должна вывести ожидаемый stdout:{' '}
          <code className="rounded bg-muted px-1">{JSON.stringify(block.expectedStdout)}</code>
        </p>
        {block.caption && <p className="mt-2 text-xs text-muted-foreground">{block.caption}</p>}
      </div>

      <div className="space-y-3 bg-card/60 p-4 sm:p-5">
        <LazyCodeMirror
          value={code}
          onChange={setCode}
          language={language}
          theme={theme}
          minHeight="220px"
          onSubmit={handleCheck}
        />

        {progress !== null && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm" role="status">
            <div className="mb-2 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {isC
                ? 'Загружаем C-раннер (Clang WASM)…'
                : isJs
                  ? 'Запускаем JS-песочницу…'
                  : 'Загружаем C#-раннер (Roslyn WASM)…'}
              {progress > 0 && <span className="ml-auto tabular-nums">{progress}%</span>}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${Math.max(3, progress)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Первая загрузка тяжёлая, дальше раннер остаётся в памяти браузера.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleRun} variant="outline" disabled={!code.trim() || running} className="min-h-[44px]">
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Выполнить
          </Button>
          <Button onClick={handleCheck} disabled={!code.trim() || running} className="min-h-[44px]">
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Проверить
          </Button>
          {failed >= 2 && !showSolution && (
            <Button variant="ghost" onClick={() => setShowSolution(true)} className="min-h-[44px]">
              Показать решение
            </Button>
          )}
          {code !== (block.starterCode ?? '') && (
            <Button variant="ghost" onClick={() => setCode(block.starterCode ?? '')} className="min-h-[44px]">
              <RotateCcw className="h-4 w-4" /> Сбросить
            </Button>
          )}
        </div>

        {result?.error && (
          <div role="alert" aria-live="assertive" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            <pre className="whitespace-pre-wrap font-mono">{result.error}</pre>
          </div>
        )}
        {result?.timedOut && (
          <div role="alert" aria-live="assertive" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            Превышен таймаут выполнения. Проверьте код на бесконечные циклы.
          </div>
        )}

        {check === 'ok' && (
          <div role="status" aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
            <span className="font-semibold text-primary">Верно.</span> stdout совпал с ожидаемым.
          </div>
        )}
        {check === 'fail' && !result?.error && !result?.timedOut && (
          <div role="status" aria-live="polite" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            <span className="font-semibold">Пока не совпадает.</span> Сверьте stdout и код возврата.
          </div>
        )}

        {result && !result.error && (
          <div className="space-y-2 rounded-xl border border-border/80 bg-[#0b0d14] p-3 text-zinc-100">
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>exit code: {result.exitCode}</span>
              {result.durationMs > 0 && <span>{result.durationMs} мс</span>}
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-muted-foreground">stdout</p>
              <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">
                {result.stdout || '(пусто)'}
              </pre>
            </div>
            {result.stderr && (
              <div>
                <p className="mb-1 text-xs font-semibold text-muted-foreground">stderr</p>
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm text-amber-600">
                  {result.stderr}
                </pre>
              </div>
            )}
          </div>
        )}

        {showSolution && (
          <div className="rounded-xl border border-border/80 bg-[#0b0d14] p-3 text-zinc-100">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Эталонное решение</p>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">{block.solution}</pre>
            {block.hint && <p className="mt-2 text-xs text-muted-foreground">Подсказка: {block.hint}</p>}
          </div>
        )}

        {!isC && !isJs && (
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ServerOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            C#-раннер — Roslyn на .NET WASM; первая загрузка ~40 МБ, выполнение идёт в изолированном iframe.
          </p>
        )}
        {isJs && (
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ServerOff className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Выполняется в браузерном Web Worker: сеть отключена, таймаут защищает от бесконечных циклов.
          </p>
        )}
      </div>
    </div>
  );
}
