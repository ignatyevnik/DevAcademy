import { Plus, Trash2 } from 'lucide-react';
import type { TerminalBlock, TerminalStepRule } from '@/data/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
  value: TerminalBlock;
  onChange: (val: TerminalBlock) => void;
}

/** Пример паттерна для нового шага — автор должен заменить его под задание. */
const EXAMPLE_PATTERN = '^ls$';

export function TerminalEditor({ value, onChange }: Props) {
  const update = (patch: Partial<TerminalBlock>) => {
    onChange({ ...value, ...patch });
  };

  const updateStep = (idx: number, patch: Partial<TerminalStepRule>) => {
    const next = [...value.commands];
    next[idx] = { ...next[idx], ...patch };
    update({ commands: next });
  };

  const addStep = () => {
    update({
      commands: [
        ...value.commands,
        {
          instruction: '',
          // Схема требует минимум 1 acceptedPattern, поэтому подставляем
          // пример, а не пустоту. В UI рядом есть подсказка «замените пример».
          acceptedPatterns: [EXAMPLE_PATTERN],
          output: '',
          commonMistakes: [],
        },
      ],
    });
  };

  const removeStep = (idx: number) => {
    if (value.commands.length <= 1) return;
    if (!confirm(`Удалить шаг #${idx + 1}?`)) return;
    update({ commands: value.commands.filter((_, i) => i !== idx) });
  };

  const addMistake = (stepIdx: number) => {
    const step = value.commands[stepIdx];
    updateStep(stepIdx, {
      commonMistakes: [...(step.commonMistakes ?? []), { pattern: '', output: '' }],
    });
  };

  const updateMistake = (
    stepIdx: number,
    mistakeIdx: number,
    patch: Partial<{ pattern: string; output: string }>,
  ) => {
    const step = value.commands[stepIdx];
    updateStep(stepIdx, {
      commonMistakes: (step.commonMistakes ?? []).map((m, j) => (j === mistakeIdx ? { ...m, ...patch } : m)),
    });
  };

  const removeMistake = (stepIdx: number, mistakeIdx: number) => {
    const step = value.commands[stepIdx];
    const next = (step.commonMistakes ?? []).filter((_, j) => j !== mistakeIdx);
    // Пустой массив не оставляем: в схеме поле опциональное, а `[]` — лишний шум
    updateStep(stepIdx, { commonMistakes: next.length > 0 ? next : undefined });
  };

  return (
    <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Prompt (приглашение строки)
          </label>
          <Input
            value={value.prompt ?? ''}
            onChange={(e) => update({ prompt: e.target.value || undefined })}
            aria-label="Prompt терминала"
            placeholder="student@devacademy:~$"
            className="font-mono text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Подпись (caption, опционально)
          </label>
          <Input
            value={value.caption ?? ''}
            onChange={(e) => update({ caption: e.target.value || undefined })}
            aria-label="Подпись терминального блока"
            placeholder="Практика в терминале"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Задание (task) *
        </label>
        <textarea
          value={value.task}
          onChange={(e) => update({ task: e.target.value })}
          rows={2}
          aria-label="Задание терминального блока"
          className="w-full rounded-md border border-input bg-background p-2 text-sm"
          placeholder="Опишите, что нужно сделать в терминале…"
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            Шаги сценария ({value.commands.length})
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground">
              новый шаг создаётся с примером <code>{EXAMPLE_PATTERN}</code> — замените паттерн
            </span>
            <Button type="button" size="sm" variant="outline" onClick={addStep} title="Добавить шаг сценария">
              <Plus className="h-3.5 w-3.5" /> Добавить шаг
            </Button>
          </div>
        </div>

        {value.commands.map((cmd, idx) => (
          <div key={idx} className="space-y-2.5 rounded-md border border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Шаг #{idx + 1}</span>
              {value.commands.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => removeStep(idx)}
                  aria-label={`Удалить шаг ${idx + 1}`}
                  title={`Удалить шаг ${idx + 1}`}
                  className="h-7 px-2 text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Подсказка текущего шага (instruction, опционально)
              </label>
              <Input
                value={cmd.instruction ?? ''}
                onChange={(e) => updateStep(idx, { instruction: e.target.value || undefined })}
                aria-label={`Подсказка шага ${idx + 1}`}
                placeholder="Например: Шаг 1 — перейдите в папку /var/log"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Допустимые Regex-паттерны (по одному на строку) *
              </label>
              <textarea
                value={cmd.acceptedPatterns.join('\n')}
                onChange={(e) =>
                  updateStep(idx, {
                    acceptedPatterns: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                rows={2}
                aria-label={`Regex-паттерны шага ${idx + 1}`}
                className="w-full rounded-md border border-input bg-background p-2 font-mono text-xs"
                placeholder="^ls\s+-la$"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Команда засчитывается, если совпала хотя бы с одним паттерном.
                {cmd.acceptedPatterns.length === 0 && (
                  <span className="text-destructive"> Нужен хотя бы один паттерн — иначе шаг не сохранится.</span>
                )}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Вывод терминала при успехе (output)
              </label>
              <textarea
                value={cmd.output ?? ''}
                onChange={(e) => updateStep(idx, { output: e.target.value || undefined })}
                rows={2}
                aria-label={`Вывод при успехе, шаг ${idx + 1}`}
                className="w-full rounded-md border border-input bg-background p-2 font-mono text-xs"
                placeholder="drwxr-xr-x 2 root root 4096 ..."
              />
            </div>

            {/* Частые ошибки: не засчитывают шаг и показывают свой вывод */}
            <div className="space-y-1.5 rounded-md border border-dashed border-border bg-muted/20 p-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Частые ошибки (regex → свой вывод, шаг не засчитывается)
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => addMistake(idx)}
                  aria-label={`Добавить частую ошибку к шагу ${idx + 1}`}
                  title="Добавить частую ошибку"
                  className="h-7 px-2"
                >
                  <Plus className="h-3.5 w-3.5" /> Ошибка
                </Button>
              </div>

              {(cmd.commonMistakes ?? []).length === 0 && (
                <p className="text-[11px] text-muted-foreground">
                  Пока нет правил. Добавьте, чтобы объяснять типичные неверные команды.
                </p>
              )}

              {(cmd.commonMistakes ?? []).map((mistake, mistakeIdx) => (
                <div key={mistakeIdx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <Input
                    value={mistake.pattern}
                    onChange={(e) => updateMistake(idx, mistakeIdx, { pattern: e.target.value })}
                    aria-label={`Regex частой ошибки ${mistakeIdx + 1}, шаг ${idx + 1}`}
                    placeholder="^ls -l$"
                    className="font-mono text-xs"
                  />
                  <Input
                    value={mistake.output}
                    onChange={(e) => updateMistake(idx, mistakeIdx, { output: e.target.value })}
                    aria-label={`Вывод частой ошибки ${mistakeIdx + 1}, шаг ${idx + 1}`}
                    placeholder="Почему так делать не нужно"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeMistake(idx, mistakeIdx)}
                    aria-label={`Удалить частую ошибку ${mistakeIdx + 1}, шаг ${idx + 1}`}
                    title="Удалить частую ошибку"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}

              {(cmd.commonMistakes ?? []).some((m) => m.pattern.trim() === '' || m.output.trim() === '') && (
                <p className="text-[11px] text-destructive">
                  Заполните pattern и output или удалите правило: пустые значения не проходят схему.
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Эталонное решение (solution) *
          </label>
          <textarea
            value={value.solution}
            onChange={(e) => update({ solution: e.target.value })}
            rows={2}
            aria-label="Эталонное решение терминального блока"
            className="w-full rounded-md border border-input bg-background p-2 font-mono text-xs"
            placeholder="cd /var/log&#10;ls -la"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Подсказка (hint, опционально)
          </label>
          <textarea
            value={value.hint ?? ''}
            onChange={(e) => update({ hint: e.target.value || undefined })}
            rows={2}
            aria-label="Подсказка терминального блока"
            className="w-full rounded-md border border-input bg-background p-2 text-xs"
            placeholder="Используйте флаг -la…"
          />
        </div>
      </div>
    </div>
  );
}
