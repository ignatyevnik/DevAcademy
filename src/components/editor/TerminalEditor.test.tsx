import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TerminalEditor } from './TerminalEditor';
import type { TerminalBlock } from '@/data/types';

function Harness({
  initial,
  onChange,
}: {
  initial: TerminalBlock;
  onChange: (v: TerminalBlock) => void;
}) {
  const [value, setValue] = useState<TerminalBlock>(initial);
  return (
    <TerminalEditor
      value={value}
      onChange={(v) => {
        onChange(v);
        setValue(v);
      }}
    />
  );
}

function makeBlock(overrides: Partial<TerminalBlock> = {}): TerminalBlock {
  return {
    prompt: 'student@devacademy:~$',
    task: 'Выведите список файлов',
    commands: [{ acceptedPatterns: ['^ls$'], output: 'file.txt' }],
    solution: 'ls',
    ...overrides,
  };
}

function lastChange(spy: ReturnType<typeof vi.fn>): TerminalBlock {
  const calls = spy.mock.calls;
  return calls[calls.length - 1][0] as TerminalBlock;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TerminalEditor — шаги', () => {
  it('новый шаг получает валидный пример паттерна и подсказку «замените»', () => {
    const onChange = vi.fn();
    render(<Harness initial={makeBlock()} onChange={onChange} />);

    expect(screen.getByText(/замените паттерн/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Добавить шаг/ }));

    const result = lastChange(onChange);
    expect(result.commands).toHaveLength(2);
    expect(result.commands[1].acceptedPatterns).toEqual(['^ls$']);
    expect(result.commands[1].instruction).toBe('');
  });

  it('удаление шага спрашивает подтверждение', () => {
    const onChange = vi.fn();
    const initial = makeBlock({
      commands: [{ acceptedPatterns: ['^ls$'] }, { acceptedPatterns: ['^pwd$'] }],
    });
    render(<Harness initial={initial} onChange={onChange} />);

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByLabelText('Удалить шаг 1'));
    expect(confirmSpy).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();

    confirmSpy.mockReturnValue(true);
    fireEvent.click(screen.getByLabelText('Удалить шаг 1'));

    const result = lastChange(onChange);
    expect(result.commands).toHaveLength(1);
    expect(result.commands[0].acceptedPatterns).toEqual(['^pwd$']);
  });
});

describe('TerminalEditor — частые ошибки', () => {
  it('добавляет, редактирует и удаляет пары pattern/output', () => {
    const onChange = vi.fn();
    const initial = makeBlock();
    const snapshot = JSON.stringify(initial);
    render(<Harness initial={initial} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText('Добавить частую ошибку к шагу 1'));
    expect(lastChange(onChange).commands[0].commonMistakes).toEqual([{ pattern: '', output: '' }]);

    fireEvent.change(screen.getByLabelText('Regex частой ошибки 1, шаг 1'), {
      target: { value: '^ls -l$' },
    });
    expect(lastChange(onChange).commands[0].commonMistakes).toEqual([
      { pattern: '^ls -l$', output: '' },
    ]);

    fireEvent.change(screen.getByLabelText('Вывод частой ошибки 1, шаг 1'), {
      target: { value: 'Флаг -l не показывает скрытые файлы' },
    });
    expect(lastChange(onChange).commands[0].commonMistakes).toEqual([
      { pattern: '^ls -l$', output: 'Флаг -l не показывает скрытые файлы' },
    ]);

    fireEvent.click(screen.getByLabelText('Удалить частую ошибку 1, шаг 1'));
    expect(lastChange(onChange).commands[0].commonMistakes).toBeUndefined();

    // исходный объект блока не мутировал
    expect(JSON.stringify(initial)).toBe(snapshot);
  });
});
