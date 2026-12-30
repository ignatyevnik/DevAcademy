import type { ReactNode } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { LoginPage } from '@/components/LoginPage';

export function AuthGate({ children }: { children: ReactNode }) {
  const { ready, user, dbError } = useAuth();

  if (!ready) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background p-6">
        <div aria-hidden="true" className="absolute h-72 w-72 rounded-full bg-primary/10 blur-[100px]" />
        <div className="relative flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-border/70 bg-card/80 p-8 text-center shadow-2xl backdrop-blur-xl" role="status">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          </span>
          <div><p className="font-semibold">Подготавливаем workspace</p><p className="mt-1 text-sm text-muted-foreground">Открываем локальную базу и профиль…</p></div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted"><div className="h-full w-1/3 animate-pulse rounded-full bg-primary" /></div>
        </div>
      </div>
    );
  }

  if (dbError) {
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background p-6 text-center">
        <div aria-hidden="true" className="absolute h-80 w-80 rounded-full bg-destructive/10 blur-[110px]" />
        <div className="relative w-full max-w-lg rounded-3xl border border-destructive/20 bg-card/90 p-8 shadow-2xl backdrop-blur-xl">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-destructive/10 text-destructive"><ShieldAlert className="h-7 w-7" aria-hidden="true" /></span>
          <h1 className="mt-5 text-xl font-bold">Не удалось открыть локальную базу</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{dbError}</p>
          <button
          type="button"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          onClick={() => window.location.reload()}
          >
            Перезагрузить
          </button>
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return <>{children}</>;
}
