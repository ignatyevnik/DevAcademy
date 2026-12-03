import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, Loader2, Play } from 'lucide-react';
import type { SandboxBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import {
  createSandbox,
  closeSandbox,
  evaluateWithSchema,
  pickResult,
  resultsMatch,
  runQuery,
  type RunResult,
  type SandboxHandle,
} from '@/lib/sql-sandbox';
import { Button } from '@/components/ui/button';
import { LazyCodeMirror } from '@/components/LazyCodeMirror';
import { MAX_MODIFIED_ROWS } from '@/lib/sql-policy';
import { useTheme } from '@/lib/theme';

interface Props {
  sandbox: SandboxBlock;
  onResult?: (result: QuizResult) => void;
}

type BusyMode = 'run' | 'check';

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function SandboxView({ sandbox, onResult }: Props) {
  const handleRef = useRef<SandboxHandle | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  const [sql, setSql] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [check, setCheck] = useState<'ok' | 'fail' | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [busy, setBusy] = useState<BusyMode | null>(null);
  const { theme } = useTheme();

  // Синхронный «замок» от двойного клика: setState успевает не всегда.
  const busyRef = useRef(false);
  // Последний отправленный в прогресс результат — чтобы не дублировать onResult.
  const reportedRef = useRef<{ sql: string; result: 'ok' | 'fail' } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const handle = await createSandbox(sandbox.schema);
        if (cancelled) {
          closeSandbox(handle).catch(() => { });
          return;
        }
        handleRef.current = handle;
        setLoading(false);
      } catch (e) {
        if (cancelled) return;
        setInitError(
          e instanceof Error ? e.message : 'Не удалось загрузить SQL-движок',
        );
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      if (handleRef.current) {
        closeSandbox(handleRef.current).catch(() => { });
        handleRef.current = null;
      }
    };
  }, [sandbox.schema]);

  async function ensureHandle(): Promise<SandboxHandle> {
    if (!handleRef.current) {
      handleRef.current = await createSandbox(sandbox.schema);
    }
    return handleRef.current;
  }

  /** Сообщает результат в прогресс, не повторяя его для того же запроса. */
  function reportOutcome(outcome: 'ok' | 'fail') {
    const query = sql.trim();
    const last = reportedRef.current;
    if (last && last.sql === query && last.result === outcome) return;
    reportedRef.current = { sql: query, result: outcome };
    if (outcome === 'ok') {
      onResult?.('ok');
    } else {
      setFailedAttempts((n) => n + 1);
      onResult?.('fail');
    }
  }

  async function handleRun() {
    if (busyRef.current || !sql.trim()) return;
    busyRef.current = true;
    setBusy('run');
    setRunError(null);
    setCheck(null);
    try {
      // Песочница восстановится сама, если воркер перезапускался после таймаута.
      const handle = await ensureHandle();
      const results = await runQuery(handle, sql, sandbox.forbidden);
      setResult(pickResult(results));
    } catch (e) {
      setResult(null);
      setRunError(errorText(e));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  async function handleCheck() {
    if (busyRef.current || !sql.trim()) return;
    busyRef.current = true;
    setBusy('check');
    setRunError(null);
    setCheck(null);
    try {
      // Проверяем на СВЕЖЕЙ БД: схема создаётся заново, поэтому повторная
      // проверка не падает на «table already exists» и не зависит от того,
      // что студент уже успел натворить в основной песочнице.
      // Переданный forbidden включает в воркере дополнительный assertSafe.
      const results = await evaluateWithSchema(
        sandbox.schema,
        sql,
        sandbox.forbidden ?? [],
        { check: true },
      );
      const actual = pickResult(results);
      setResult(actual);

      if (!actual) {
        setCheck('fail');
        setRunError(
          'Запрос не вернул результата. Для проверки нужен SELECT (наполнение временных таблиц можно делать в том же запросе перед SELECT).',
        );
        reportOutcome('fail');
        return;
      }

      let expected: (RunResult & { order?: 'order' | 'set' }) | null =
        sandbox.expected ?? null;

      if (!expected) {
        // Эталон считаем без forbidden — сохраняем прежний режим для solution.
        const solResults = await evaluateWithSchema(
          sandbox.schema,
          sandbox.solution,
        );
        const sol = pickResult(solResults);
        if (!sol) {
          setCheck('fail');
          setRunError('Не удалось вычислить эталонный результат.');
          return;
        }
        expected = sol;
      }

      const ok = resultsMatch(actual, expected);
      setCheck(ok ? 'ok' : 'fail');
      reportOutcome(ok ? 'ok' : 'fail');
    } catch (e) {
      setCheck('fail');
      setRunError(errorText(e));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <div className="my-6 flex items-center gap-3 rounded-xl border border-border bg-card p-5">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Загружаем SQL-движок…</span>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="my-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <p className="font-semibold text-destructive">Не удалось загрузить SQL-песочницу</p>
        <p className="mt-1 text-sm text-muted-foreground">{initError}</p>
      </div>
    );
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
          SQL-песочница
        </p>
        <p className="text-sm leading-relaxed">{sandbox.task}</p>
        {sandbox.caption && (
          <p className="mt-2 text-xs text-muted-foreground">{sandbox.caption}</p>
        )}
        <p className="mt-3 rounded-md border border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
          Разрешено: SELECT, CREATE TEMP TABLE и наполнение временных таблиц
          (INSERT/UPDATE/DELETE, не более {MAX_MODIFIED_ROWS} строк за запуск).
          Исходные таблицы из условия менять нельзя.
        </p>
      </div>

      <div className="space-y-3 p-5">
        <LazyCodeMirror
          value={sql}
          onChange={setSql}
          language="sql"
          theme={theme}
          minHeight="140px"
          onSubmit={handleCheck}
        />

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleRun}
            variant="outline"
            disabled={!sql.trim() || busy !== null}
          >
            {busy === 'run' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Выполнить
          </Button>
          <Button onClick={handleCheck} disabled={!sql.trim() || busy !== null}>
            {busy === 'check' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Проверить
          </Button>
          {failedAttempts >= 2 && !showSolution && (
            <Button
              variant="ghost"
              onClick={() => setShowSolution(true)}
              disabled={busy !== null}
            >
              <Eye className="h-4 w-4" /> Показать решение
            </Button>
          )}
        </div>

        {runError && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {runError}
          </div>
        )}

        {check === 'ok' && (
          <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
            <span className="font-semibold text-primary">Верно.</span> Результат совпал с ожидаемым.
          </div>
        )}
        {check === 'fail' && !runError && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            <span className="font-semibold">Пока не совпадает.</span> Сверьте колонки и строки.
          </div>
        )}

        {showSolution && (
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Эталонный запрос</p>
            <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">
              {sandbox.solution}
            </pre>
            {sandbox.hint && (
              <p className="mt-2 text-xs text-muted-foreground">Подсказка: {sandbox.hint}</p>
            )}
          </div>
        )}

        {result && (
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {result.columns.map((c) => (
                    <th key={c} className="px-3 py-2 text-left font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={result.columns.length || 1}
                      className="px-3 py-2 text-muted-foreground"
                    >
                      (пусто)
                    </td>
                  </tr>
                ) : (
                  result.rows.map((row, i) => (
                    <tr key={i} className="border-t border-border">
                      {row.map((v, j) => (
                        <td key={j} className="px-3 py-1.5 font-mono">
                          {v === null ? (
                            <span className="text-muted-foreground">NULL</span>
                          ) : (
                            String(v)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
