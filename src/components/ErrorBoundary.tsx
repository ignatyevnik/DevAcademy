import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Страховка от «белого экрана»: любая необработанная ошибка рендера/эффекта
 * (например, переполнение localStorage или повреждённые данные) показывает
 * понятное сообщение вместо пустой страницы.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Необработанная ошибка интерфейса:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
          <h1 className="text-xl font-bold tracking-tight">Что-то пошло не так</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Интерфейс столкнулся с неожиданной ошибкой. Прогресс хранится в этом
            браузере — перезагрузите страницу, чтобы продолжить.
          </p>
          <details className="mt-4 text-left text-xs text-muted-foreground">
            <summary className="cursor-pointer select-none">Технические детали</summary>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-muted/50 p-2">
              {this.state.error.message}
            </pre>
          </details>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 min-h-[44px] rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Перезагрузить
          </button>
        </div>
      </div>
    );
  }
}
