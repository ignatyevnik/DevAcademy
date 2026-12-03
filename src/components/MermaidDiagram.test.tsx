import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, waitFor, screen } from '@testing-library/react';
import mermaid from 'mermaid';
import { MermaidDiagram } from './MermaidDiagram';

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: '<svg><text>Mock</text></svg>' }),
  },
}));

// Компонент берёт тему из провайдера приложения — в тесте подменяем хук,
// чтобы не поднимать весь ThemeProvider с matchMedia.
vi.mock('@/lib/theme', () => ({
  useTheme: () => ({ theme: 'light', toggle: vi.fn(), setTheme: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

describe('MermaidDiagram', () => {
  it('инициализирует mermaid со strict и вставляет SVG', async () => {
    const { container } = render(
      <MermaidDiagram code="graph TD; A-->B;" />,
    );

    await waitFor(() => {
      expect(container.querySelector('svg')).toBeTruthy();
    });
    expect(vi.mocked(mermaid.initialize)).toHaveBeenCalledWith(
      expect.objectContaining({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'default',
      }),
    );
  });

  it('отображает подпись', () => {
    const { getByText } = render(
      <MermaidDiagram code="graph TD; A-->B;" caption="Тестовая диаграмма" />,
    );
    expect(getByText('Тестовая диаграмма')).toBeTruthy();
  });

  it('показывает ошибку рендера текстом, а не через innerHTML', async () => {
    vi.mocked(mermaid.render).mockRejectedValueOnce(new Error('битый синтаксис'));

    const { container } = render(<MermaidDiagram code="bad" />);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Ошибка в синтаксисе Mermaid');
    expect(alert.textContent).toContain('битый синтаксис');
    expect(alert.querySelector('div')).toBeNull();
    expect(container.querySelector('svg')).toBeNull();
  });

  it('не вставляет SVG устаревшего рендера при быстрой смене кода', async () => {
    let resolveFirst: (value: { svg: string; diagramType: string }) => void = () => {};
    const firstRender = new Promise<{ svg: string; diagramType: string }>((resolve) => {
      resolveFirst = resolve;
    });

    vi.mocked(mermaid.render)
      .mockReturnValueOnce(firstRender)
      .mockResolvedValueOnce({ svg: '<svg data-render="second"></svg>', diagramType: 'flowchart' });

    const { container, rerender } = render(<MermaidDiagram code="first" />);
    // Ждём, пока первый рендер действительно начнётся, и только потом
    // переключаем код: его ответ придёт уже после смены шага.
    await waitFor(() => {
      expect(vi.mocked(mermaid.render)).toHaveBeenCalledTimes(1);
    });
    rerender(<MermaidDiagram code="second" />);

    await waitFor(() => {
      expect(container.querySelector('svg[data-render="second"]')).toBeTruthy();
    });

    // Первый (уже неактуальный) рендер завершается позже — его SVG игнорируется.
    resolveFirst({ svg: '<svg data-render="first"></svg>', diagramType: 'flowchart' });
    await waitFor(() => {
      expect(container.querySelector('svg[data-render="first"]')).toBeNull();
    });
    expect(container.querySelector('svg[data-render="second"]')).toBeTruthy();
  });
});
