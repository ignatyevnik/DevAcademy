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
      <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background p-6">
        <div aria-hidden="true" className="absolute h-80 w-80 rounded-full bg-destructive/10 blur-[110px]" />
        <div className="relative w-full max-w-lg rounded-3xl border border-destructive/20 bg-card/90 p-7 text-center shadow-2xl backdrop-blur-xl sm:p-9">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-destructive/10 text-destructive"><span className="text-2xl font-black">!</span></span>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-destructive">Runtime exception</p>
          <h1 className="mt-2 text-xl font-bold tracking-tight">Что-то пошло не так</h1>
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
            className="mt-5 min-h-[44px] rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Перезагрузить
          </button>
        </div>
      </div>
    );
  }
}
