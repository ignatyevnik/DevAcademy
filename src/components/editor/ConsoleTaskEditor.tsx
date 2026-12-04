import { Input } from '@/components/ui/input';
import type { ConsoleTaskBlock, JsConsoleBlock } from '@/data/types';

interface Props {
  block: ConsoleTaskBlock;
  language: 'c' | 'csharp' | 'javascript' | 'typescript';
  onChange: (next: ConsoleTaskBlock) => void;
  showLanguage?: boolean;
}

export function ConsoleTaskEditor({ block, language, onChange, showLanguage = false }: Props) {
  const label =
    language === 'c'
      ? 'C'
      : language === 'typescript'
        ? 'TS'
        : language === 'javascript'
          ? 'JS'
          : 'C#';
  const patch = (p: Partial<ConsoleTaskBlock>) => onChange({ ...block, ...p });

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      {showLanguage && (
        <div>
          <label className="mb-1 block text-xs font-semibold">Язык песочницы</label>
          <select
            value={(block as JsConsoleBlock).language ?? 'javascript'}
            onChange={(e) =>
              onChange({
                ...block,
                language: e.target.value as 'javascript' | 'typescript',
              } as JsConsoleBlock)
            }
            className="h-9 w-full rounded border border-input bg-background px-2 text-sm"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
          </select>
        </div>
      )}
      <div>
        <label className="mb-1 block text-xs font-semibold">Задание {label}-блока</label>
        <textarea
          value={block.task}
          onChange={(e) => patch({ task: e.target.value })}
          rows={2}
          aria-label={`Задание ${label}-блока`}
          className="w-full resize-y rounded border border-input bg-background p-2 text-sm"
        />
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Стартовый код {label}-блока</label>
          <textarea
            value={block.starterCode ?? ''}
            onChange={(e) => patch({ starterCode: e.target.value })}
            rows={6}
            spellCheck={false}
            aria-label={`Стартовый код ${label}-блока`}
            className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Эталонное решение {label}-блока</label>
          <textarea
            value={block.solution}
            onChange={(e) => patch({ solution: e.target.value })}
            rows={6}
            spellCheck={false}
            aria-label={`Эталонное решение ${label}-блока`}
            className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
          />
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold">Ожидаемый stdout {label}-блока</label>
          <textarea
            value={block.expectedStdout}
            onChange={(e) => patch({ expectedStdout: e.target.value })}
            rows={3}
            spellCheck={false}
            aria-label={`Ожидаемый stdout ${label}-блока`}
            className="w-full resize-y rounded border border-input bg-background p-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Таймаут, мс</label>
          <Input
            type="number"
            min={1000}
            max={180000}
            value={block.timeoutMs ?? 60000}
            onChange={(e) => patch({ timeoutMs: Number(e.target.value) || 60000 })}
            aria-label={`Таймаут ${label}-блока`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Подсказка</label>
          <Input
            value={block.hint ?? ''}
            onChange={(e) => patch({ hint: e.target.value || undefined })}
            aria-label={`Подсказка ${label}-блока`}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Forbidden (regex, через запятую)</label>
          <Input
            value={(block.forbidden ?? []).join(', ')}
            onChange={(e) => {
              const raw = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
              patch({ forbidden: raw.length > 0 ? raw : undefined });
            }}
            aria-label={`Запрещённые конструкции ${label}-блока`}
            placeholder="system, fopen"
          />
        </div>
      </div>
    </div>
  );
}

