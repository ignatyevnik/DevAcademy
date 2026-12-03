import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';

function Boom(): never {
  throw new Error('тестовая ошибка рендера');
}

describe('ErrorBoundary', () => {
  it('показывает fallback вместо белого экрана', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Что-то пошло не так')).toBeTruthy();
    expect(screen.getByText('тестовая ошибка рендера')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Перезагрузить' })).toBeTruthy();

    consoleSpy.mockRestore();
  });

  it('рендерит детей, если ошибки нет', () => {
    render(
      <ErrorBoundary>
        <p>всё хорошо</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('всё хорошо')).toBeTruthy();
  });
});
