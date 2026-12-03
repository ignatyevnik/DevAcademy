import { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Play, RotateCcw, ServerOff } from 'lucide-react';
import type { CSharpBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import {
  checkCSharpForbidden,
  checkCSharpResult,
  getCSharpJudgeUrl,
  isCSharpRunnerConfigured,
  runC,
  runCSharp,
  type CSharpRunResult,
} from '@/lib/csharp-runner';
import { Button } from '@/components/ui/button';
import { LazyCodeMirror } from '@/components/LazyCodeMirror';
import { useTheme } from '@/lib/theme';

interface Props {
  csharp: CSharpBlock;
  onResult?: (result: QuizResult) => void;
  /** c — задачи CS50 на C; по умолчанию csharp. */
  language?: 'csharp' | 'c';
}

export function CSharpView({ csharp, onResult, language = 'csharp' }: Props) {
  const isC = language === 'c';
  const [code, setCode] = useState(csharp.starterCode ?? '');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CSharpRunResult | null>(null);
  const [check, setCheck] = useState<'ok' | 'fail' | null>(null);
  const [failed, setFailed] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const { theme } = useTheme();
  const runningRef = useRef(false);
  const configured = isCSharpRunnerConfigured();

  async function execute(): Promise<CSharpRunResult> {
    return isC
      ? runC(code, csharp.timeoutMs ?? 10_000)
      : runCSharp(code, csharp.timeoutMs ?? 10_000);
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

    const forbidden = checkCSharpForbidden(code, csharp.forbidden);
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
      const ok = checkCSharpResult(r, csharp);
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
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card" aria-busy={running}>
      <div className="border-b border-border p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {isC ? 'C-песочница' : 'C#-песочница'}
          </p>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            компилируется на judge-сервере
          </span>
        </div>
        <p className="text-sm leading-relaxed">{csharp.task}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Программа должна вывести ожидаемый stdout. Ожидание:{' '}
          <code className="rounded bg-muted px-1">{JSON.stringify(csharp.expectedStdout)}</code>
        </p>
        {csharp.caption && <p className="mt-2 text-xs text-muted-foreground">{csharp.caption}</p>}
      </div>

      <div className="space-y-3 p-5">
        {!configured && (
          <div className="flex gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            <ServerOff className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              {isC ? 'C-раннер' : 'C#-раннер'} не запущен. Запустите judge-сервис: <code>dotnet run --project judge</code>{' '}
              и задайте <code>VITE_JUDGE_URL</code> при сборке (по умолчанию{' '}
              <code>{getCSharpJudgeUrl()}</code>).
            </p>
          </div>
        )}

        <LazyCodeMirror
          value={code}
          onChange={setCode}
          language={isC ? 'c' : 'csharp'}
          theme={theme}
          minHeight="220px"
          onSubmit={handleCheck}
        />

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleRun} variant="outline" disabled={!code.trim() || running || !configured} className="min-h-[44px]">
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Выполнить
          </Button>
          <Button onClick={handleCheck} disabled={!code.trim() || running || !configured} className="min-h-[44px]">
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Проверить
          </Button>
          {failed >= 2 && !showSolution && (
            <Button variant="ghost" onClick={() => setShowSolution(true)} className="min-h-[44px]">
              Показать решение
            </Button>
          )}
          {code !== (csharp.starterCode ?? '') && (
            <Button variant="ghost" onClick={() => setCode(csharp.starterCode ?? '')} className="min-h-[44px]">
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

        {result && (
          <div className="space-y-2 rounded-lg border border-border bg-background p-3">
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>exit code: {result.exitCode}</span>
              <span>{result.durationMs} мс</span>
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
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Эталонное решение</p>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">{csharp.solution}</pre>
            {csharp.hint && (
              <p className="mt-2 text-xs text-muted-foreground">Подсказка: {csharp.hint}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
