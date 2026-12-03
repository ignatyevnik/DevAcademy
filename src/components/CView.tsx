import type { CBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import { runC } from '@/lib/c-wasm-runner';
import { ConsoleTaskView } from '@/components/ConsoleTaskView';

export function CView({ c, onResult }: { c: CBlock; onResult?: (result: QuizResult) => void }) {
  return <ConsoleTaskView block={c} language="c" run={runC} onResult={onResult} />;
}
