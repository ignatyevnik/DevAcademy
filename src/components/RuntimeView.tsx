import { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Play, RotateCcw } from 'lucide-react';
import type { RuntimeBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import {
  checkRuntimeForbidden,
  checkRuntimeResult,
  runRuntimeTask,
  type RuntimeRunResult,
} from '@/lib/runtime-sandbox';
import { Button } from '@/components/ui/button';
import { LazyCodeMirror } from '@/components/LazyCodeMirror';
import { useTheme } from '@/lib/theme';

interface Props {
  runtime: RuntimeBlock;
  onResult?: (result: QuizResult) => void;
}

export function RuntimeView({ runtime, onResult }: Props) {
  const [code, setCode] = useState(runtime.starterCode ?? '');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RuntimeRunResult | null>(null);
  const [check, setCheck] = useState<'ok' | 'fail' | null>(null);
  const [failed, setFailed] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const { theme } = useTheme();
  const runningRef = useRef(false);

  async function execute(): Promise<RuntimeRunResult> {
    return runRuntimeTask(runtime, code);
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

    const forbidden = checkRuntimeForbidden(code, runtime.forbidden);
    if (forbidden) {
      setResult({ results: [], stdout: '', error: forbidden });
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
      const ok = checkRuntimeResult(r);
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

  const isTs = runtime.language === 'typescript';
  const fnName = runtime.functionName ?? 'solve';

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card" aria-busy={running}>
      <div className="border-b border-border p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {isTs ? 'TypeScript-песочница' : 'JS-песочница'}
          </p>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            выполняется в браузере
          </span>
        </div>
        <p className="text-sm leading-relaxed">{runtime.task}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Реализуйте функцию <code className="rounded bg-muted px-1">{fnName}</code> — она будет
          вызвана на наборе тестов.
        </p>
        {runtime.caption && (
          <p className="mt-2 text-xs text-muted-foreground">{runtime.caption}</p>
        )}
      </div>

      <div className="space-y-3 p-5">
        <LazyCodeMirror
          value={code}
          onChange={setCode}
          language={isTs ? 'typescript' : 'javascript'}
          theme={theme}
          minHeight="200px"
          onSubmit={handleCheck}
        />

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
          {code !== (runtime.starterCode ?? '') && (
            <Button variant="ghost" onClick={() => setCode(runtime.starterCode ?? '')} className="min-h-[44px]">
              <RotateCcw className="h-4 w-4" /> Сбросить
            </Button>
          )}
        </div>

        {result?.error && (
          <div role="alert" aria-live="assertive" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            <pre className="whitespace-pre-wrap font-mono">{result.error}</pre>
          </div>
        )}

        {check === 'ok' && (
          <div role="status" aria-live="polite" className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
            <span className="font-semibold text-primary">Верно.</span> Все тесты прошли.
          </div>
        )}
        {check === 'fail' && !result?.error && (
          <div role="status" aria-live="polite" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            <span className="font-semibold">Пока не совпадает.</span> Посмотрите, какой тест
            расходится с ожиданием.
          </div>
        )}

        {result && result.results.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Результаты тестов задачи</caption>
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-semibold">Тест</th>
                  <th className="px-3 py-2 font-semibold">Ожидалось</th>
                  <th className="px-3 py-2 font-semibold">Получено</th>
                  <th className="px-3 py-2 font-semibold">Статус</th>
                </tr>
              </thead>
              <tbody>
                {result.results.map((r, i) => (
                  <tr key={i} className="border-t border-border align-top">
                    <td className="px-3 py-2">{r.name}</td>
                    <td className="px-3 py-2 font-mono text-xs">{r.expected}</td>
                    <td className="px-3 py-2 font-mono text-xs">
                      {r.error ? <span className="text-destructive">{r.error}</span> : r.actual}
                    </td>
                    <td className="px-3 py-2">
                      {r.ok ? (
                        <span className="text-primary">✓</span>
                      ) : (
                        <span className="text-destructive">✗</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {result?.stdout && (
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-1 text-xs font-semibold text-muted-foreground">console.log</p>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">{result.stdout}</pre>
          </div>
        )}

        {showSolution && (
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Эталонное решение</p>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">{runtime.solution}</pre>
            {runtime.hint && (
              <p className="mt-2 text-xs text-muted-foreground">Подсказка: {runtime.hint}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
