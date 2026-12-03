import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CSharpBlock } from '@/data/types';
import { CSharpView } from './CSharpView';
import { CView } from './CView';

const { runCSharp, runC } = vi.hoisted(() => ({ runCSharp: vi.fn(), runC: vi.fn() }));

vi.mock('@/lib/csharp-runner', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/csharp-runner')>();
  return {
    ...actual,
    runCSharp,
    runC,
    isCSharpRunnerConfigured: () => true,
    getCSharpJudgeUrl: () => 'http://judge',
  };
});

vi.mock('@/components/LazyCodeMirror', () => ({
  LazyCodeMirror: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <textarea
      aria-label="Редактор C#"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
}));

vi.mock('@/lib/theme', () => ({
  useTheme: () => ({ theme: 'light' }),
}));

const block: CSharpBlock = {
  task: 'Выведите 55',
  starterCode: 'Console.WriteLine(55);\n',
  solution: 'Console.WriteLine(55);\n',
  expectedStdout: '55',
  timeoutMs: 10000,
};

const okResult = {
  stdout: '55',
  stderr: '',
  exitCode: 0,
  durationMs: 120,
  timedOut: false,
  error: null,
};

describe('CSharpView', () => {
  beforeEach(() => {
    runCSharp.mockReset();
    runC.mockReset();
  });

  it('проверяет stdout и сообщает ok', async () => {
    runCSharp.mockResolvedValue(okResult);
    const onResult = vi.fn();
    render(<CSharpView csharp={block} onResult={onResult} />);

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('ok'));
    expect(screen.getByText(/stdout совпал/)).toBeInTheDocument();
    expect(screen.getByText('55')).toBeInTheDocument();
  });

  it('сообщает fail при другом stdout', async () => {
    runCSharp.mockResolvedValue({ ...okResult, stdout: '54' });
    const onResult = vi.fn();
    render(<CSharpView csharp={block} onResult={onResult} />);

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(screen.getByText(/Пока не совпадает/)).toBeInTheDocument();
  });

  it('показывает ошибку сети и не падает', async () => {
    runCSharp.mockResolvedValue({
      ...okResult,
      error: 'Не удалось связаться с C#-раннером',
      exitCode: -1,
    });
    const onResult = vi.fn();
    render(<CSharpView csharp={block} onResult={onResult} />);

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(screen.getByText(/Не удалось связаться/)).toBeInTheDocument();
  });

  it('не запускает запрещённый код', async () => {
    const onResult = vi.fn();
    render(
      <CSharpView
        csharp={{ ...block, forbidden: ['System\\.IO'] }}
        onResult={onResult}
      />,
    );
    fireEvent.change(screen.getByLabelText('Редактор C#'), {
      target: { value: 'System.IO.File.ReadAllText("x");' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(runCSharp).not.toHaveBeenCalled();
    expect(screen.getByText(/запрещённую конструкцию/)).toBeInTheDocument();
  });

  it('C-режим отправляет задачу через runC', async () => {
    runC.mockResolvedValue(okResult);
    const onResult = vi.fn();
    render(<CView c={{ ...block, task: 'Выведите 55' }} onResult={onResult} />);

    expect(screen.getByText('C-песочница')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('ok'));
    expect(runC).toHaveBeenCalled();
    expect(runCSharp).not.toHaveBeenCalled();
  });
});
