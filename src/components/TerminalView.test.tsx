import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TerminalView } from './TerminalView';
import type { TerminalBlock } from '@/data/types';

function makeBlock(commands: TerminalBlock['commands']): TerminalBlock {
  return {
    task: 'Выполните команды',
    commands,
    solution: 'cd /var/log\nls',
  };
}

function typeCommand(command: string) {
  const input = screen.getByLabelText('Ввод команды терминала');
  fireEvent.change(input, { target: { value: command } });
  fireEvent.keyDown(input, { key: 'Enter' });
}

describe('TerminalView', () => {
  it('сначала проверяет правило шага, а не сервисную команду', () => {
    const block = makeBlock([
      { acceptedPatterns: ['^pwd$'], output: 'Вывод правила шага' },
      { acceptedPatterns: ['^ls$'], output: 'Готово' },
    ]);
    render(<TerminalView terminal={block} />);

    typeCommand('pwd');

    // Шаг засчитан правилом, а не перехвачен сервисной командой pwd
    expect(screen.getByText('Вывод правила шага')).toBeTruthy();
    expect(screen.getByText('Шаг 2 из 2')).toBeTruthy();
    expect(screen.queryByText('/home/student/workspace')).toBeNull();
  });

  it('после принятого cd меняет cwd, и pwd выводит новый путь', () => {
    const block = makeBlock([
      { acceptedPatterns: ['^cd\\s+/var/log/?$'], output: 'Перешли в /var/log' },
      { acceptedPatterns: ['^ls$'], output: 'Готово' },
    ]);
    render(<TerminalView terminal={block} />);

    typeCommand('cd /var/log');
    expect(screen.getByText('Перешли в /var/log')).toBeTruthy();

    // pwd не подходит под правило шага (^ls$) — срабатывает сервисная команда
    typeCommand('pwd');
    expect(screen.getByText('/var/log')).toBeTruthy();
  });

  it('принимает команду с лишними пробелами', () => {
    const block = makeBlock([
      { acceptedPatterns: ['^git commit -m "x"$'], output: 'Коммит создан' },
      { acceptedPatterns: ['^git status$'], output: 'Готово' },
    ]);
    render(<TerminalView terminal={block} />);

    typeCommand('git  commit   -m "x"');

    expect(screen.getByText('Коммит создан')).toBeTruthy();
    expect(screen.getByText('Шаг 2 из 2')).toBeTruthy();
  });

  it('сброс очищает историю, ошибки и подсказку с решением', () => {
    const block = makeBlock([{ acceptedPatterns: ['^ls$'], output: 'Готово' }]);
    render(<TerminalView terminal={block} />);

    typeCommand('foo');
    typeCommand('bar');
    expect(screen.getByText('Показать решение')).toBeTruthy();

    fireEvent.click(screen.getByText('Сбросить'));

    expect(screen.queryByText('Показать решение')).toBeNull();
    expect(screen.queryByText('foo')).toBeNull();
    expect(screen.queryByText('bar')).toBeNull();
    // История команд (стрелки ↑/↓) тоже очищена
    const input = screen.getByLabelText('Ввод команды терминала');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect((input as HTMLInputElement).value).toBe('');
  });

  it('невалидный regex в данных не ломает тренажёр', () => {
    const block = makeBlock([
      { acceptedPatterns: ['['], output: 'Правило с битым regex' },
      { acceptedPatterns: ['^ls$'], output: 'Готово' },
    ]);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => { });
    render(<TerminalView terminal={block} />);

    expect(() => typeCommand('ls')).not.toThrow();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
