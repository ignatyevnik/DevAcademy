import { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from 'react';

// Поиск тянет полный контент курсов — грузим только при открытии.
const SearchModal = lazy(() =>
  import('./SearchModal').then((m) => ({ default: m.SearchModal })),
);

interface SearchContextProps {
  openSearch: () => void;
}

const Ctx = createContext<SearchContextProps | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K или Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <Ctx.Provider value={{ openSearch: () => setIsOpen(true) }}>
      {children}
      {isOpen && (
        <Suspense fallback={null}>
          <SearchModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </Ctx.Provider>
  );
}

export function useSearch() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSearch must be used inside SearchProvider');
  return ctx;
}