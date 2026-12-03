import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import type { RuntimeBlock, RuntimeTest } from '@/data/types';

interface Props {
  runtime: RuntimeBlock;
  onChange: (next: RuntimeBlock) => void;
}

function formatTests(tests: RuntimeTest[]): string {
  return JSON.stringify(tests, null, 2);
}

export function RuntimeEditor({ runtime, onChange }: Props) {
  const patch = (p: Partial<RuntimeBlock>) => onChange({ ...runtime, ...p });
  const [testsJson, setTestsJson] = useState(() => formatTests(runtime.tests));
  const [testsError, setTestsError] = useState<string | null>(null);
  // Пересинхронизация только при смене блока, чтобы не ломать ввод.
  const blockKeyRef = useRef(runtime);
  const lastSerialized = useRef(formatTests(runtime.tests));

  useEffect(() => {
    if (blockKeyRef.current === runtime) return;
    blockKeyRef.current = runtime;
    const serialized = formatTests(runtime.tests);
    if (serialized !== lastSerialized.current) {
      lastSerialized.current = serialized;
      setTestsJson(serialized);
      setTestsError(null);
    }
  }, [runtime]);

  const updateTests = (text: string) => {
    setTestsJson(text);
    try {
      const parsed = JSON.parse(text) as unknown;
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setTestsError('Нужен непустой массив тестов');
        return;
      }
      const tests = parsed as RuntimeTest[];
      setTestsError(null);
      lastSerialized.current = formatTests(tests);
      patch({ tests });
    } catch (error) {
      setTestsError(error instanceof Error ? error.message : 'Некорректный JSON');
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Язык</label>
          <select
            value={runtime.language}
            onChange={(e) => patch({ language: e.target.value as RuntimeBlock['language'] })}
            aria-label="Язык runtime-блока"
            className="h-9 w-full rounded border border-input bg-background px-2 text-sm"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Имя функции</label>
          <Input
            value={runtime.functionName ?? ''}
            onChange={(e) => patch({ functionName: e.target.value || undefined })}
            aria-label="Имя функции runtime-блока"
            placeholder="solve"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Задание</label>
        <textarea
          value={runtime.task}
          onChange={(e) => patch({ task: e.target.value })}
          rows={2}
          aria-label="Задание runtime-блока"
          className="w-full resize-y rounded border border-input bg-background p-2 text-sm"
        />
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Стартовый код</label>
          <textarea
            value={runtime.starterCode ?? ''}
            onChange={(e) => patch({ starterCode: e.target.value })}
            rows={5}
            spellCheck={false}
            aria-label="Стартовый код runtime-блока"
            className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Эталонное решение</label>
          <textarea
            value={runtime.solution}
            onChange={(e) => patch({ solution: e.target.value })}
            rows={5}
            spellCheck={false}
            aria-label="Эталонное решение runtime-блока"
            className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Тесты (JSON)</label>
        <textarea
          value={testsJson}
          onChange={(e) => updateTests(e.target.value)}
          rows={7}
          spellCheck={false}
          aria-label="Тесты runtime-блока (JSON)"
          aria-invalid={testsError !== null}
          placeholder={'[{ "name": "базовый", "args": [2, 3], "expected": 5 }]'}
          className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
        />
        {testsError ? (
          <p className="mt-1 text-xs text-destructive" role="alert">{testsError}</p>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">
            Каждый тест: <code>{'{ "name": "...", "args": [...], "expected": ... }'}</code>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Подсказка</label>
          <Input
            value={runtime.hint ?? ''}
            onChange={(e) => patch({ hint: e.target.value || undefined })}
            aria-label="Подсказка runtime-блока"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Forbidden (regex, через запятую)</label>
          <Input
            value={(runtime.forbidden ?? []).join(', ')}
            onChange={(e) => {
              const raw = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
              patch({ forbidden: raw.length > 0 ? raw : undefined });
            }}
            aria-label="Запрещённые конструкции runtime-блока"
            placeholder="eval, document"
          />
        </div>
      </div>
    </div>
  );
}
