import type { CSharpBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import { runCSharp } from '@/lib/csharp-wasm-runner';
import { ConsoleTaskView } from '@/components/ConsoleTaskView';

export function CSharpView({
  csharp,
  onResult,
}: {
  csharp: CSharpBlock;
  onResult?: (result: QuizResult) => void;
}) {
  return <ConsoleTaskView block={csharp} language="csharp" run={runCSharp} onResult={onResult} />;
}
