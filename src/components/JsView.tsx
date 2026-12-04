import type { JsConsoleBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import { runJsConsole } from '@/lib/runtime-sandbox';
import { ConsoleTaskView } from '@/components/ConsoleTaskView';

export function JsView({ js, onResult }: { js: JsConsoleBlock; onResult?: (result: QuizResult) => void }) {
  const language = js.language ?? 'javascript';
  return (
    <ConsoleTaskView
      block={js}
      language={language}
      run={(code, timeoutMs) => runJsConsole(code, language, timeoutMs)}
      onResult={onResult}
    />
  );
}
