import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

type MermaidApi = (typeof import('mermaid'))['default'];

// Загружаем mermaid один раз на модуль: повторные dynamic import не нужны,
// а при ошибке загрузки даём шанс повторить попытку.
let mermaidPromise: Promise<MermaidApi> | null = null;

function loadMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid')
      .then((module) => module.default)
      .catch((error: unknown) => {
        mermaidPromise = null;
        throw error;
      });
  }
  return mermaidPromise;
}

interface MermaidDiagramProps {
  code: string;
  caption?: string;
  className?: string;
}

/**
 * Единый рендерер Mermaid-диаграмм для теории.
 *
 * Тема берётся из приложения и применяется перед каждым рендером. Сам SVG
 * вставляется через innerHTML — при `securityLevel: 'strict'` mermaid уже
 * очищает разметку, поэтому этого достаточно. Ошибка же хранится в состоянии
 * React и выводится обычным текстом, без вставки HTML.
 */
export function MermaidDiagram({ code, caption, className }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();
  // Номер актуального рендера: ответ устаревшего запроса не должен попасть в DOM.
  const renderSeq = useRef(0);

  useEffect(() => {
    if (!code) return;

    let cancelled = false;
    const seq = ++renderSeq.current;

    const renderDiagram = async () => {
      try {
        const mermaid = await loadMermaid();
        if (cancelled || seq !== renderSeq.current) return;

        // Инициализация перед каждым рендером: тема могла смениться.
        mermaid.initialize({
          startOnLoad: false,
          theme: theme === 'dark' ? 'dark' : 'default',
          securityLevel: 'strict',
          themeVariables: {
            fontFamily: 'inherit',
          },
        });

        setError(null);
        const id = `mermaid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
        const { svg } = await mermaid.render(id, code);

        // Пока шёл рендер, шаг или тема могли смениться — такой SVG устарел.
        if (cancelled || seq !== renderSeq.current) return;
        if (containerRef.current) containerRef.current.innerHTML = svg;
      } catch (err) {
        if (cancelled || seq !== renderSeq.current) return;
        console.error('Mermaid render error:', err);
        const message = err instanceof Error ? err.message : String(err);
        setError(`Ошибка в синтаксисе Mermaid: ${message}`);
        if (containerRef.current) containerRef.current.innerHTML = '';
      }
    };

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [code, theme]);

  return (
    <figure className={cn('my-6', className)}>
      <div
        ref={containerRef}
        className={cn(
          'flex justify-center overflow-x-auto rounded-lg border border-border bg-muted/10 p-4 [&>svg]:max-w-full',
          error && 'hidden',
        )}
      />
      {error && (
        <div
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          role="alert"
        >
          {error}
        </div>
      )}
      {caption && (
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
