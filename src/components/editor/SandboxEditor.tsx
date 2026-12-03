import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  formatExpected,
  parseSandboxExpected,
  serializeExpected,
} from '@/components/editor/expected-json';
import type { SandboxBlock } from '@/data/types';

interface Props {
  sandbox: SandboxBlock;
  onChange: (next: SandboxBlock) => void;
}

export function SandboxEditor({ sandbox, onChange }: Props) {
  const patch = (p: Partial<SandboxBlock>) => onChange({ ...sandbox, ...p });

  // JSON `expected` держим локально, чтобы не переформатировать ввод на каждом
  // рендере. Ключ — сериализованный props-эталон: по нему отличаем внешнее
  // изменение (в EditorPage блоки идут с key={index}, поэтому при удалении
  // блока компонент переиспользуется с чужими props) от эха своего же ввода.
  const expectedKey = serializeExpected(sandbox.expected);
  const [expectedText, setExpectedText] = useState(() => formatExpected(sandbox.expected));
  const [expectedError, setExpectedError] = useState<string | null>(null);
  const syncedKeyRef = useRef(expectedKey);

  useEffect(() => {
    if (syncedKeyRef.current === expectedKey) return;
    syncedKeyRef.current = expectedKey;
    setExpectedText(formatExpected(sandbox.expected));
    setExpectedError(null);
  }, [expectedKey, sandbox.expected]);

  const updateExpected = (text: string) => {
    setExpectedText(text);
    const result = parseSandboxExpected(text);
    if (!result.ok) {
      setExpectedError(result.error);
      return;
    }
    setExpectedError(null);
    // Ключ запоминаем ДО onChange: когда родитель вернёт это же значение
    // в props, эффект выше не станет переформатировать введённый текст.
    syncedKeyRef.current = serializeExpected(result.value);
    patch({ expected: result.value });
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      <div>
        <label className="mb-1 block text-xs font-semibold">Схема (CREATE + INSERT)</label>
        <textarea
          value={sandbox.schema}
          onChange={(e) => patch({ schema: e.target.value })}
          rows={5}
          spellCheck={false}
          aria-label="SQL-схема песочницы"
          placeholder={'CREATE TABLE ...;\nINSERT INTO ...;'}
          className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Задание</label>
        <textarea
          value={sandbox.task}
          onChange={(e) => patch({ task: e.target.value })}
          rows={2}
          aria-label="Задание песочницы"
          placeholder="Что должен сделать пользователь?"
          className="w-full resize-y rounded border border-input bg-background p-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">Эталонный запрос (solution)</label>
        <textarea
          value={sandbox.solution}
          onChange={(e) => patch({ solution: e.target.value })}
          rows={3}
          spellCheck={false}
          aria-label="Эталонный запрос песочницы"
          placeholder="SELECT ..."
          className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold">
          Ожидаемый результат (JSON, опционально)
        </label>
        <textarea
          value={expectedText}
          onChange={(e) => updateExpected(e.target.value)}
          rows={6}
          spellCheck={false}
          aria-label="Ожидаемый результат (JSON)"
          aria-invalid={expectedError !== null}
          placeholder={'{\n  "columns": ["email"],\n  "rows": [["a@x.com"]],\n  "order": "set"\n}'}
          className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
        />
        {expectedError ? (
          <p className="mt-1 text-xs text-destructive" role="alert">{expectedError}</p>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">
            Оставьте пустым — сверка пойдёт по результату solution. Поля: columns (непустой массив строк),
            rows (массив массивов), order — «order» или «set».
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Подсказка</label>
          <Input
            value={sandbox.hint ?? ''}
            onChange={(e) => patch({ hint: e.target.value || undefined })}
            aria-label="Подсказка песочницы"
            placeholder="Например: используйте WHERE"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Forbidden (regex, через запятую)</label>
          <Input
            value={(sandbox.forbidden ?? []).join(', ')}
            onChange={(e) => {
              const raw = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              patch({ forbidden: raw.length > 0 ? raw : undefined });
            }}
            aria-label="Запрещённые конструкции (regex)"
            placeholder="JOIN, ORDER BY"
          />
        </div>
      </div>
    </div>
  );
}
