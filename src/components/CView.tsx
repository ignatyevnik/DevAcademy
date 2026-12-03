import type { CBlock } from '@/data/types';
import type { QuizResult } from '@/lib/progress';
import { CSharpView } from '@/components/CSharpView';

interface Props {
  c: CBlock;
  onResult?: (result: QuizResult) => void;
}

/** C-задача CS50: тот же judge, что и C#, но компиляция через gcc/clang. */
export function CView({ c, onResult }: Props) {
  return <CSharpView csharp={c} onResult={onResult} language="c" />;
}
