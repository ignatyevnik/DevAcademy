import { useState } from 'react';
import { AlertTriangle, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function LoginPage() {
  const { needsSetup, setupAdmin, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (needsSetup && password !== confirm) {
      setError('Пароли не совпадают');
      return;
    }
    setBusy(true);
    try {
      if (needsSetup) await setupAdmin(username, password);
      else await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-background px-4 py-10">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Локальный профиль
            </p>
            <h1 className="text-xl font-bold">
              {needsSetup ? 'Создайте администратора' : 'Вход в DevAcademy'}
            </h1>
          </div>
        </div>

        {needsSetup && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed">
            Это первый запуск. Создайте локального администратора: он сможет добавлять
            пользователей и открывать редактор курсов.
          </div>
        )}

        <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div>
            <label htmlFor="auth-username" className="mb-1.5 block text-sm font-medium">
              Имя пользователя
            </label>
            <Input
              id="auth-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              minLength={2}
              required
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium">
              Пароль
            </label>
            <Input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={needsSetup ? 'new-password' : 'current-password'}
              minLength={6}
              required
            />
          </div>

          {needsSetup && (
            <div>
              <label htmlFor="auth-confirm" className="mb-1.5 block text-sm font-medium">
                Повторите пароль
              </label>
              <Input
                id="auth-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
          )}

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <Button type="submit" className="min-h-[44px] w-full" disabled={busy}>
            <LockKeyhole className="h-4 w-4" />
            {busy ? 'Проверяем…' : needsSetup ? 'Создать администратора' : 'Войти'}
          </Button>
        </form>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <UserRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Профили и прогресс хранятся локально в SQLite (IndexedDB). Это удобно для офлайн-работы,
          но не защищает от человека с доступом к этому браузеру.
        </p>
      </div>
    </div>
  );
}
