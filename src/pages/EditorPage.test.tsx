import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import EditorPage from './EditorPage';

const successMock = vi.fn();
const errorMock = vi.fn();

vi.mock('sonner', () => ({
  toast: {
    success: (...args: unknown[]) => successMock(...args),
    error: (...args: unknown[]) => errorMock(...args),
    warning: vi.fn(),
    message: vi.fn(),
  },
}));

describe('EditorPage', () => {
  it('smoke: рендерится без падения', () => {
    const { container } = render(
      <MemoryRouter>
        <EditorPage />
      </MemoryRouter>,
    );
    expect(container).toBeTruthy();
  });

  it('показывает ошибку валидации при сохранении пустого курса', () => {
    const { getByRole } = render(
      <MemoryRouter>
        <EditorPage />
      </MemoryRouter>,
    );

    fireEvent.click(getByRole('button', { name: /Сохранить/ }));

    expect(errorMock).toHaveBeenCalledWith(
      expect.stringContaining('сохранять пока нечего'),
    );
    expect(successMock).not.toHaveBeenCalled();
  });
});