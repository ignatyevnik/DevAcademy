import type { CBlock } from '@/data/types';
import { CSharpEditor } from '@/components/editor/CSharpEditor';

interface Props {
  c: CBlock;
  onChange: (next: CBlock) => void;
}

export function CEditor({ c, onChange }: Props) {
  return <CSharpEditor csharp={c} onChange={onChange} language="c" />;
}
