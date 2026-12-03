import { Input } from '@/components/ui/input';
import type { CSharpBlock } from '@/data/types';

interface Props {
  csharp: CSharpBlock;
  onChange: (next: CSharpBlock) => void;
  language?: 'csharp' | 'c';
}

export function CSharpEditor({ csharp, onChange, language = 'csharp' }: Props) {
  const label = language === 'c' ? 'C' : 'C#';
  const patch = (p: Partial<CSharpBlock>) => onChange({ ...csharp, ...p });

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      <div>
        <label className="mb-1 block text-xs font-semibold">Задание {label}-блока</label>
        <textarea
          value={csharp.task}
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
            value={csharp.starterCode ?? ''}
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
            value={csharp.solution}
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
            value={csharp.expectedStdout}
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
            max={20000}
            value={csharp.timeoutMs ?? 10000}
            onChange={(e) => patch({ timeoutMs: Number(e.target.value) || 10000 })}
            aria-label={`Таймаут ${label}-блока`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">Подсказка</label>
          <Input
            value={csharp.hint ?? ''}
            onChange={(e) => patch({ hint: e.target.value || undefined })}
            aria-label={`Подсказка ${label}-блока`}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Forbidden (regex, через запятую)</label>
          <Input
            value={(csharp.forbidden ?? []).join(', ')}
            onChange={(e) => {
              const raw = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
              patch({ forbidden: raw.length > 0 ? raw : undefined });
            }}
            aria-label={`Запрещённые конструкции ${label}-блока`}
            placeholder="System.IO, Process"
          />
        </div>
      </div>
    </div>
  );
}
