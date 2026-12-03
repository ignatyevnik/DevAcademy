import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SandboxEditor } from './SandboxEditor';
import type { SandboxBlock } from '@/data/types';

function makeBlock(overrides: Partial<SandboxBlock> = {}): SandboxBlock {
  return {
    schema: 'CREATE TABLE t (id INTEGER);',
    task: 'Задание',
    solution: 'SELECT * FROM t;',
    ...overrides,
  };
}

function expectedArea(): HTMLTextAreaElement {
  return screen.getByLabelText('Ожидаемый результат (JSON)') as HTMLTextAreaElement;
}

describe('SandboxEditor — синхронизация expected с props', () => {
  it('пересинхронизирует текст, когда блок сменился (EditorPage переиспользует компонент)', () => {
    const onChange = vi.fn();
    const first = makeBlock({
      task: 'Первый',
      expected: { columns: ['email'], rows: [['a@x.com']] },
    });
    const second = makeBlock({
      task: 'Второй',
      expected: { columns: ['name'], rows: [['Иван']], order: 'set' },
    });

    const { rerender } = render(<SandboxEditor sandbox={first} onChange={onChange} />);
    expect(expectedArea().value).toContain('"email"');

    rerender(<SandboxEditor sandbox={second} onChange={onChange} />);

    const value = expectedArea().value;
    expect(value).toContain('"name"');
    expect(value).not.toContain('email');
    expect(JSON.parse(value)).toEqual({ columns: ['name'], rows: [['Иван']], order: 'set' });
  });

  it('очищает текст, если у нового блока expected нет', () => {
    const onChange = vi.fn();
    const withExpected = makeBlock({ expected: { columns: ['a'], rows: [] } });
    const withoutExpected = makeBlock({ task: 'Без эталона' });

    const { rerender } = render(<SandboxEditor sandbox={withExpected} onChange={onChange} />);
    expect(expectedArea().value).not.toBe('');

    rerender(<SandboxEditor sandbox={withoutExpected} onChange={onChange} />);
    expect(expectedArea().value).toBe('');
  });

  it('не переформатирует ввод, пока props-эталон не менялся', () => {
    const onChange = vi.fn();
    const block = makeBlock();
    const { rerender } = render(<SandboxEditor sandbox={block} onChange={onChange} />);

    const typed = '{"columns":["a"],"rows":[]}';
    fireEvent.change(expectedArea(), { target: { value: typed } });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith({
      ...block,
      expected: { columns: ['a'], rows: [] },
    });
    expect(expectedArea().value).toBe(typed);

    // родитель вернул то же значение в props — текст должен остаться как вводили
    rerender(
      <SandboxEditor
        sandbox={{ ...block, expected: { columns: ['a'], rows: [] } }}
        onChange={onChange}
      />,
    );
    expect(expectedArea().value).toBe(typed);
  });
});

describe('SandboxEditor — валидация expected', () => {
  it('понятно сообщает про JSON null вместо TypeError', () => {
    const onChange = vi.fn();
    render(<SandboxEditor sandbox={makeBlock()} onChange={onChange} />);

    fireEvent.change(expectedArea(), { target: { value: 'null' } });

    expect(screen.getByRole('alert').textContent).toMatch(/JSON-объект/i);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('не применяет кривой order и показывает ошибку', () => {
    const onChange = vi.fn();
    render(<SandboxEditor sandbox={makeBlock()} onChange={onChange} />);

    fireEvent.change(expectedArea(), {
      target: { value: '{"columns":["a"],"rows":[],"order":"any"}' },
    });

    expect(screen.getByRole('alert').textContent).toMatch(/order/);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('пустой текст снимает expected', () => {
    const onChange = vi.fn();
    const block = makeBlock({ expected: { columns: ['a'], rows: [['1']] } });
    render(<SandboxEditor sandbox={block} onChange={onChange} />);

    fireEvent.change(expectedArea(), { target: { value: '' } });

    expect(onChange).toHaveBeenCalledWith({ ...block, expected: undefined });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
