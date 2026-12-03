import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  formatExpected,
  parsePythonExpected,
  serializeExpected,
} from '@/components/editor/expected-json';
import type { PythonBlock } from '@/data/types';

interface Props {
  python: PythonBlock;
  onChange: (next: PythonBlock) => void;
}

export function PythonEditor({ python, onChange }: Props) {
  const patch = (p: Partial<PythonBlock>) => onChange({ ...python, ...p });

  // См. комментарий в SandboxEditor: локальный текст пересинхронизируется
  // только когда изменился props-эталон (например, EditorPage переиспользовал
  // компонент под другим блоком), а не на каждом рендере.
  const expectedKey = serializeExpected(python.expected);
  const [expectedJson, setExpectedJson] = useState(() => formatExpected(python.expected));
  const [expectedError, setExpectedError] = useState<string | null>(null);
  const syncedKeyRef = useRef(expectedKey);

  useEffect(() => {
    if (syncedKeyRef.current === expectedKey) return;
    syncedKeyRef.current = expectedKey;
    setExpectedJson(formatExpected(python.expected));
    setExpectedError(null);
  }, [expectedKey, python.expected]);

  const updateExpected = (text: string) => {
    setExpectedJson(text);
    const result = parsePythonExpected(text);
    if (!result.ok) {
      setExpectedError(result.error);
      return;
    }
    setExpectedError(null);
    // Ключ запоминаем ДО onChange, чтобы эффект не переформатировал ввод.
    syncedKeyRef.current = serializeExpected(result.value);
    patch({ expected: result.value });
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      <div>
        <label className="mb-1 block text-xs font-semibold">Стартовый код</label>
        <textarea
          value={python.starterCode ?? ''}
          onChange={(e) => patch({ starterCode: e.target.value })}
          rows={4}
          spellCheck={false}
          aria-label="Стартовый код python-блока"
          placeholder="# ваш код"
          className="w-full min-h-[180px] rounded-lg border border-input bg-card p-4 font-mono text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Задание</label>
        <textarea
          value={python.task}
          onChange={(e) => patch({ task: e.target.value })}
          rows={2}
          aria-label="Задание python-блока"
          placeholder="Что должен сделать пользователь?"
          className="w-full resize-y rounded border border-input bg-background p-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Эталонный код (solution)</label>
        <textarea
          value={python.solution}
          onChange={(e) => patch({ solution: e.target.value })}
          rows={4}
          spellCheck={false}
          aria-label="Эталонный код python-блока"
          placeholder="print('Hello')"
          className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs text-foreground"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Ожидаемый результат (JSON)</label>
        <textarea
          value={expectedJson}
          onChange={(e) => updateExpected(e.target.value)}
          rows={4}
          spellCheck={false}
          aria-label="Ожидаемый результат python (JSON)"
          aria-invalid={expectedError !== null}
          placeholder={'{ "type": "stdout", "value": "Hello" }'}
          className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs text-foreground"
        />
        {expectedError ? (
          <p className="mt-1 text-xs text-destructive" role="alert">{expectedError}</p>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">
            stdout: <code>{'{ "type": "stdout", "value": "...", "normalize": "trim" }'}</code> или
            variable: <code>{'{ "type": "variable", "name": "x", "value": 42 }'}</code>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Подсказка</label>
          <Input
            value={python.hint ?? ''}
            onChange={(e) => patch({ hint: e.target.value || undefined })}
            aria-label="Подсказка python-блока"
            placeholder="Например: используйте print()"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Forbidden (regex, через запятую)</label>
          <Input
            value={(python.forbidden ?? []).join(', ')}
            onChange={(e) => {
              const raw = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
              patch({ forbidden: raw.length > 0 ? raw : undefined });
            }}
            aria-label="Запрещённые конструкции python (regex)"
            placeholder="import os, open("
          />
        </div>
      </div>
    </div>
  );
}
