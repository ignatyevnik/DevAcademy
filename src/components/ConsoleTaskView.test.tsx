import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ConsoleTaskBlock } from '@/data/types';
import { ConsoleTaskView } from './ConsoleTaskView';

vi.mock('@/components/LazyCodeMirror', () => ({
  LazyCodeMirror: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <textarea
      aria-label="Редактор"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
}));

vi.mock('@/lib/theme', () => ({
  useTheme: () => ({ theme: 'light' }),
}));

const block: ConsoleTaskBlock = {
  task: 'Выведите 42',
  starterCode: 'Console.WriteLine(42);\n',
  solution: 'Console.WriteLine(42);\n',
  expectedStdout: '42',
  timeoutMs: 10000,
};

function result(stdout: string, overrides = {}) {
  return {
    stdout,
    stderr: '',
    exitCode: 0,
    durationMs: 10,
    timedOut: false,
    error: null,
    ...overrides,
  };
}

describe('ConsoleTaskView', () => {
  it('проверяет stdout и сообщает ok', async () => {
    const run = vi.fn().mockResolvedValue(result('42'));
    const onResult = vi.fn();
    render(
      <ConsoleTaskView block={block} language="csharp" run={run} onResult={onResult} />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith('ok'));
    expect(screen.getByText(/stdout совпал/)).toBeInTheDocument();
  });

  it('сообщает fail при другом stdout', async () => {
    const run = vi.fn().mockResolvedValue(result('41'));
    const onResult = vi.fn();
    render(
      <ConsoleTaskView block={block} language="c" run={run} onResult={onResult} />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(screen.getByText(/Пока не совпадает/)).toBeInTheDocument();
  });

  it('показывает прогресс загрузки рантайма', async () => {
    let finish: (value: ReturnType<typeof result>) => void = () => {};
    const run = vi.fn().mockImplementation(
      (_code: string, _timeout: number, onProgress?: (percent: number) => void) => {
        onProgress?.(50);
        return new Promise((resolve) => {
          finish = resolve;
        });
      },
    );
    render(<ConsoleTaskView block={block} language="c" run={run} />);

    fireEvent.click(screen.getByRole('button', { name: /Выполнить/ }));
    expect(await screen.findByText(/50%/)).toBeInTheDocument();
    finish(result('42'));
  });

  it('не запускает запрещённый код', async () => {
    const run = vi.fn();
    const onResult = vi.fn();
    render(
      <ConsoleTaskView
        block={{ ...block, forbidden: ['system\\s*\\('] }}
        language="c"
        run={run}
        onResult={onResult}
      />,
    );
    fireEvent.change(screen.getByLabelText('Редактор'), {
      target: { value: 'system("rm -rf /");' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(run).not.toHaveBeenCalled();
    expect(screen.getByText(/запрещённую конструкцию/)).toBeInTheDocument();
  });
});
