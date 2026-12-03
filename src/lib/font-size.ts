import { useState, useEffect } from 'react';
import { safeGetItem, safeSetItem } from './storage';

const STORAGE_KEY = 'devlearn-font-size';
export type FontSize = 's' | 'm' | 'l';

function getInitial(): FontSize {
  const stored = safeGetItem(STORAGE_KEY);
  if (stored === 's' || stored === 'm' || stored === 'l') return stored;
  return 'm';
}

const SIZES: Record<FontSize, string> = {
  s: '15px',
  m: '16px',
  l: '18px',
};

export function useFontSize() {
  const [size, setSize] = useState<FontSize>(getInitial);

  useEffect(() => {
    safeSetItem(STORAGE_KEY, size);
    document.documentElement.style.setProperty('--reading-font-size', SIZES[size]);
  }, [size]);

  return { size, setSize };
}
