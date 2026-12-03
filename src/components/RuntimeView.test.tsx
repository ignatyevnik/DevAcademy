import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RuntimeBlock } from '@/data/types';
import { RuntimeView } from './RuntimeView';

const { runRuntimeTask } = vi.hoisted(() => ({ runRuntimeTask: vi.fn() }));

vi.mock('@/lib/runtime-sandbox', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/runtime-sandbox')>();
  return { ...actual, runRuntimeTask };
});

vi.mock('@/components/LazyCodeMirror', () => ({
  LazyCodeMirror: ({
    value,
    onChange,
    onSubmit,
  }: {
    value: string;
    onChange: (value: string) => void;
    onSubmit?: () => void;
  }) => (
    <textarea
      aria-label="Редактор задачи"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onSubmit?.();
      }}
    />
  ),
}));

vi.mock('@/lib/theme', () => ({
  useTheme: () => ({ theme: 'light' }),
}));

const block: RuntimeBlock = {
  language: 'javascript',
  task: 'Верните сумму двух чисел',
  starterCode: 'function sum(a, b) {\n  return a + b;\n}\n',
  solution: 'function sum(a, b) { return a + b; }',
  functionName: 'sum',
  tests: [{ name: '2 + 3', args: [2, 3], expected: 5 }],
};

const okResult = {
  error: null,
  stdout: '',
  results: [{ name: '2 + 3', ok: true, expected: '5', actual: '5' }],
};

const failResult = {
  error: null,
  stdout: '',
  results: [{ name: '2 + 3', ok: false, expected: '5', actual: '6' }],
};

describe('RuntimeView', () => {
  beforeEach(() => {
    runRuntimeTask.mockReset();
  });

  it('проверяет задачу и сообщает ok', async () => {
    runRuntimeTask.mockResolvedValue(okResult);
    const onResult = vi.fn();
    render(<RuntimeView runtime={block} onResult={onResult} />);

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('ok'));
    expect(screen.getByText(/Все тесты прошли/)).toBeInTheDocument();
    expect(screen.getByText('2 + 3')).toBeInTheDocument();
  });

  it('сообщает fail при расхождении теста', async () => {
    runRuntimeTask.mockResolvedValue(failResult);
    const onResult = vi.fn();
    render(<RuntimeView runtime={block} onResult={onResult} />);

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(screen.getByText(/Пока не совпадает/)).toBeInTheDocument();
  });

  it('не запускает запрещённый код', async () => {
    const onResult = vi.fn();
    render(
      <RuntimeView
        runtime={{ ...block, forbidden: ['eval\\s*\\('] }}
        onResult={onResult}
      />,
    );
    fireEvent.change(screen.getByLabelText('Редактор задачи'), {
      target: { value: 'eval("1 + 1")' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith('fail'));
    expect(runRuntimeTask).not.toHaveBeenCalled();
    expect(screen.getByText(/запрещённую конструкцию/)).toBeInTheDocument();
  });

  it('показывает эталон после двух неудач', async () => {
    runRuntimeTask.mockResolvedValue(failResult);
    render(<RuntimeView runtime={block} />);

    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));
    await waitFor(() => expect(screen.getByText(/Пока не совпадает/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Проверить/ }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Показать решение/ })).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Показать решение/ }));
    expect(screen.getByText(/Эталонное решение/)).toBeInTheDocument();
  });
});
