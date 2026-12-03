import { Component, lazy, Suspense, useMemo } from 'react';
import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { sql, SQLite } from '@codemirror/lang-sql';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { StreamLanguage } from '@codemirror/language';
import { c, csharp } from '@codemirror/legacy-modes/mode/clike';
import { oneDark } from '@codemirror/theme-one-dark';
import { keymap } from '@codemirror/view';

// Лениво грузим только сам React-компонент CodeMirror
const CodeMirror = lazy(() => import('@uiw/react-codemirror'));

interface Props {
  value: string;
  onChange: (val: string) => void;
  language: 'sql' | 'python' | 'javascript' | 'typescript' | 'csharp' | 'c';
  theme: 'light' | 'dark';
  onSubmit?: () => void;
  minHeight?: string;
}

interface BoundaryProps {
  children: ReactNode;
  value: string;
  onChange: (val: string) => void;
  onSubmit?: () => void;
  minHeight: string;
}

interface BoundaryState {
  failed: boolean;
}

/**
 * Локальный error boundary для ленивого CodeMirror.
 *
 * Если чанк редактора не загрузился (офлайн, обновление service worker),
 * шаг не должен падать целиком: показываем обычный <textarea> с тем же
 * значением и обработчиком, а Ctrl+Enter по-прежнему запускает проверку.
 */
class CodeMirrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Не удалось загрузить редактор CodeMirror:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="space-y-2">
        <p
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          Редактор кода не загрузился. Можно продолжать в простом текстовом поле — проверка задания работает.
        </p>
        <textarea
          value={this.props.value}
          onChange={(e) => this.props.onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              this.props.onSubmit?.();
            }
          }}
          spellCheck={false}
          aria-label="Редактор кода (упрощённый)"
          className="w-full rounded-lg border border-input bg-card p-4 font-mono text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ minHeight: this.props.minHeight }}
        />
        <p className="text-xs text-muted-foreground">Ctrl+Enter — проверить</p>
      </div>
    );
  }
}

export function LazyCodeMirror({
  value,
  onChange,
  language,
  theme,
  onSubmit,
  minHeight = '160px',
}: Props) {
  // Расширения зависят только от языка, а не от каждого рендера.
  const languageExt = useMemo(() => {
    if (language === 'sql') return sql({ dialect: SQLite });
    if (language === 'python') return python();
    if (language === 'csharp') return StreamLanguage.define(csharp);
    if (language === 'c') return StreamLanguage.define(c);
    return javascript({ typescript: language === 'typescript' });
  }, [language]);

  // Перехват Ctrl+Enter / Cmd+Enter средствами CodeMirror.
  // useMemo по onSubmit: keymap пересоздаётся только при смене обработчика.
  const keymapExt = useMemo(
    () =>
      keymap.of([
        {
          key: 'Ctrl-Enter',
          mac: 'Cmd-Enter',
          run: () => {
            onSubmit?.();
            return true; // Предотвращаем стандартное поведение (перенос строки)
          },
        },
      ]),
    [onSubmit],
  );

  const extensions = useMemo(() => [languageExt, keymapExt], [languageExt, keymapExt]);

  return (
    <CodeMirrorBoundary
      value={value}
      onChange={onChange}
      onSubmit={onSubmit}
      minHeight={minHeight}
    >
      <Suspense
        fallback={
          <div
            className="flex items-center gap-2 p-4 text-sm text-muted-foreground border border-border rounded-lg bg-background"
            style={{ minHeight }}
          >
            <Loader2 className="h-4 w-4 animate-spin" /> Загрузка редактора…
          </div>
        }
      >
        <CodeMirror
          value={value}
          onChange={onChange}
          extensions={extensions}
          theme={theme === 'dark' ? oneDark : 'light'}
          minHeight={minHeight}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            autocompletion: true,
          }}
          className="text-sm font-mono border border-input rounded-lg overflow-hidden"
        />
      </Suspense>
    </CodeMirrorBoundary>
  );
}
