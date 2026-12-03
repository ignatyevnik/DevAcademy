import type { ReactNode } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { LoginPage } from '@/components/LoginPage';

export function AuthGate({ children }: { children: ReactNode }) {
  const { ready, user, dbError } = useAuth();

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Открываем локальную базу…
        </div>
      </div>
    );
  }

  if (dbError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background p-6 text-center">
        <ShieldAlert className="h-10 w-10 text-destructive" aria-hidden="true" />
        <h1 className="text-lg font-bold">Не удалось открыть локальную базу</h1>
        <p className="max-w-md text-sm text-muted-foreground">{dbError}</p>
        <button
          type="button"
          className="text-sm font-medium text-primary underline"
          onClick={() => window.location.reload()}
        >
          Перезагрузить
        </button>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return <>{children}</>;
}
