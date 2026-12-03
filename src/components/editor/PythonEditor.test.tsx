import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PythonEditor } from './PythonEditor';
import type { PythonBlock } from '@/data/types';

function makeBlock(overrides: Partial<PythonBlock> = {}): PythonBlock {
  return {
    task: 'Напечатайте Hello',
    solution: "print('Hello')",
    expected: { type: 'stdout', value: 'Hello' },
    ...overrides,
  };
}

function expectedArea(): HTMLTextAreaElement {
  return screen.getByLabelText('Ожидаемый результат python (JSON)') as HTMLTextAreaElement;
}

describe('PythonEditor — синхронизация expected с props', () => {
  it('подхватывает эталон другого блока (не висит чужой expected)', () => {
    const onChange = vi.fn();
    const first = makeBlock({ task: 'Первый', expected: { type: 'stdout', value: 'Hello' } });
    const second = makeBlock({
      task: 'Второй',
      expected: { type: 'variable', name: 'x', value: 42 },
    });

    const { rerender } = render(<PythonEditor python={first} onChange={onChange} />);
    expect(expectedArea().value).toContain('"Hello"');

    rerender(<PythonEditor python={second} onChange={onChange} />);

    expect(expectedArea().value).not.toContain('Hello');
    expect(JSON.parse(expectedArea().value)).toEqual({ type: 'variable', name: 'x', value: 42 });
  });

  it('первое нажатие клавиши не перезаписывает новый блок чужими данными', () => {
    const onChange = vi.fn();
    const first = makeBlock({ expected: { type: 'stdout', value: 'Hello' } });
    const second = makeBlock({ expected: { type: 'stdout', value: 'World' } });

    const { rerender } = render(<PythonEditor python={first} onChange={onChange} />);
    rerender(<PythonEditor python={second} onChange={onChange} />);

    // Имитируем набор одного символа в конце текущего текста: до фиксации
    // в textarea лежал JSON первого блока и патч уходил чужим данным.
    const before = expectedArea().value;
    fireEvent.change(expectedArea(), {
      target: { value: before.replace('"World"', '"World!"') },
    });

    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as PythonBlock;
    expect(last.expected).toEqual({ type: 'stdout', value: 'World!' });
  });

  it('не переформатирует ввод, пока props-эталон не менялся', () => {
    const onChange = vi.fn();
    const block = makeBlock();
    const { rerender } = render(<PythonEditor python={block} onChange={onChange} />);

    const typed = '{"type":"stdout","value":"Hello"}';
    fireEvent.change(expectedArea(), { target: { value: typed } });
    expect(expectedArea().value).toBe(typed);

    rerender(<PythonEditor python={{ ...block, expected: { type: 'stdout', value: 'Hello' } }} onChange={onChange} />);
    expect(expectedArea().value).toBe(typed);
  });
});

describe('PythonEditor — валидация expected', () => {
  it('понятно сообщает про JSON null', () => {
    const onChange = vi.fn();
    render(<PythonEditor python={makeBlock()} onChange={onChange} />);

    fireEvent.change(expectedArea(), { target: { value: 'null' } });

    expect(screen.getByRole('alert').textContent).toMatch(/JSON-объект/);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('не применяет неизвестный type', () => {
    const onChange = vi.fn();
    render(<PythonEditor python={makeBlock()} onChange={onChange} />);

    fireEvent.change(expectedArea(), { target: { value: '{"type":"stderr","value":"x"}' } });

    expect(screen.getByRole('alert').textContent).toMatch(/stdout/);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('не патчит пустой expected (поле обязательное)', () => {
    const onChange = vi.fn();
    render(<PythonEditor python={makeBlock()} onChange={onChange} />);

    fireEvent.change(expectedArea(), { target: { value: '   ' } });

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/обязателен/i);
  });

  it('нормализует variable и не тащит лишние поля', () => {
    const onChange = vi.fn();
    render(<PythonEditor python={makeBlock()} onChange={onChange} />);

    fireEvent.change(expectedArea(), {
      target: { value: '{"type":"variable","name":"x","value":42,"extra":true}' },
    });

    expect(onChange).toHaveBeenCalledWith(
      makeBlock({ expected: { type: 'variable', name: 'x', value: 42 } }),
    );
  });
});
