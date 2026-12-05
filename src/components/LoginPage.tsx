import { useState } from 'react';
import { AlertTriangle, ArrowLeft, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function LoginPage() {
  const { needsSetup, mode, setupAdmin, login, requestRegistration, verifyRegistration } = useAuth();
  const [screen, setScreen] = useState<'login' | 'register' | 'code'>(needsSetup ? 'login' : 'login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const serverMode = mode === 'server';
  const requiresEmail = serverMode || screen === 'register';
  const registration = serverMode && !needsSetup && screen !== 'login';

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (needsSetup) {
        if (password !== confirm) throw new Error('Пароли не совпадают');
        await setupAdmin(username, requiresEmail ? email : '', password);
      } else if (screen === 'code') {
        await verifyRegistration(email, code);
      } else if (screen === 'register') {
        if (password !== confirm) throw new Error('Пароли не совпадают');
        await requestRegistration(email, username, password);
        setScreen('code');
      } else {
        await login(identifier, password);
      }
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
              {mode === 'server' ? 'Локальный сервер' : 'Локальный профиль'}
            </p>
            <h1 className="text-xl font-bold">
              {needsSetup
                ? 'Создайте администратора'
                : screen === 'code'
                  ? 'Подтвердите email'
                  : screen === 'register'
                    ? 'Регистрация'
                    : 'Вход в УчебникОнлайн'}
            </h1>
          </div>
          {registration && (
            <button
              type="button"
              onClick={() => { setScreen('login'); setError(null); }}
              className="ml-auto grid h-9 w-9 place-items-center rounded-md hover:bg-accent"
              aria-label="Назад ко входу"
              title="Назад ко входу"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {needsSetup && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed">
            Это первый запуск. Создайте локального администратора: он сможет добавлять
            пользователей и открывать редактор курсов. Email нужен для уникальности профиля.
          </div>
        )}

        {screen === 'code' && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed">
            Код отправлен на <strong>{email}</strong>. Он действует 10 минут.
            {serverMode && <span className="block text-xs text-muted-foreground">Если письмо не пришло, проверьте настройки почты на сервере или запросите код заново.</span>}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-card p-5">
          {screen === 'code' ? (
            <div>
              <label htmlFor="auth-code" className="mb-1.5 block text-sm font-medium">
                Код из письма
              </label>
              <Input
                id="auth-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                pattern="[0-9]{6}"
                required
                autoFocus
              />
            </div>
          ) : (
            <>
              {needsSetup || screen === 'register' ? (
                <>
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
                  {requiresEmail && (
                    <div>
                      <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium">
                        Email
                      </label>
                      <Input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <label htmlFor="auth-identifier" className="mb-1.5 block text-sm font-medium">
                    {serverMode ? 'Email' : 'Имя пользователя'}
                  </label>
                  <Input
                    id="auth-identifier"
                    type={serverMode ? 'email' : 'text'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium">
                  Пароль
                </label>
                <Input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={needsSetup || screen === 'register' ? 'new-password' : 'current-password'}
                  minLength={6}
                  required
                />
              </div>

              {(needsSetup || screen === 'register') && (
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
            </>
          )}

          {error && (
            <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <Button type="submit" className="min-h-[44px] w-full" disabled={busy}>
            {screen === 'code' ? <Mail className="h-4 w-4" /> : <LockKeyhole className="h-4 w-4" />}
            {busy
              ? 'Проверяем…'
              : needsSetup
                ? 'Создать администратора'
                : screen === 'code'
                  ? 'Подтвердить email'
                  : screen === 'register'
                    ? 'Получить код'
                    : 'Войти'}
          </Button>
        </form>

        {serverMode && !needsSetup && screen === 'login' && (
          <button
            type="button"
            onClick={() => { setScreen('register'); setError(null); }}
            className="text-sm font-medium text-primary hover:underline"
          >
            Зарегистрироваться по email
          </button>
        )}

        <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <UserRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {mode === 'server'
            ? 'Email уникален и подтверждается кодом. Пароль хранится как scrypt-хеш, сессия — в httpOnly cookie.'
            : 'Профили и прогресс хранятся локально в SQLite (IndexedDB). Это не защита от человека с доступом к браузеру.'}
        </p>
      </div>
    </div>
  );
}
