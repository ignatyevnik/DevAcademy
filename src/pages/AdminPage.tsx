import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, BookOpen, Loader2, LogOut, Shield, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth';
import type { AuthUser, Role } from '@/lib/auth-db';
import { baseSlugs, deleteCustomCourse } from '@/data';
import { getCatalog } from '@/data/catalog';
import type { CourseMeta } from '@/data/catalog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminPage() {
  const { user, mode, listUsers, createUser, deleteUser, logout } = useAuth();
  const [users, setUsers] = useState<AuthUser[] | null>(null);
  const [customCourses, setCustomCourses] = useState<CourseMeta[]>([]);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('user');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setUsers(await listUsers());
      setCustomCourses(getCatalog().filter((c) => !baseSlugs.has(c.slug)));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [listUsers]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await createUser(username, mode === 'server' ? email : '', password, role);
      setUsername('');
      setEmail('');
      setPassword('');
      setRole('user');
      await refresh();
      toast.success('Пользователь создан');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(target: AuthUser) {
    if (!window.confirm(`Удалить пользователя «${target.username}»?`)) return;
    setError(null);
    try {
      await deleteUser(target.id);
      await refresh();
      toast.success('Пользователь удалён');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function onDeleteCourse(course: CourseMeta) {
    if (baseSlugs.has(course.slug)) return;
    if (!window.confirm(`Удалить созданный курс «${course.title}»? Базовые курсы не затрагиваются.`)) return;
    if (deleteCustomCourse(course.slug)) {
      setCustomCourses(getCatalog().filter((c) => !baseSlugs.has(c.slug)));
      toast.success('Курс удалён');
    } else {
      toast.error('Не удалось удалить курс');
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl p-6">
        <p className="text-sm text-destructive">Недостаточно прав. Войдите как администратор.</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Link
            to="/"
            className="grid h-10 w-10 place-items-center rounded-md hover:bg-accent"
            aria-label="На главную"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Администрирование</p>
            <h1 className="text-lg font-bold">Пользователи</h1>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Shield className="h-3.5 w-3.5" /> admin
          </span>
          <button
            type="button"
            onClick={logout}
            className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent"
            aria-label="Выйти"
            title="Выйти"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        <form onSubmit={onCreate} className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
            <UserPlus className="h-4 w-4" /> Новый пользователь
          </h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_140px_auto]">
            <div>
              <label htmlFor="admin-username" className="mb-1 block text-xs font-medium">
                Имя
              </label>
              <Input
                id="admin-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={2}
                required
              />
            </div>
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-medium">
                Email
              </label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required={mode === 'server'}
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1 block text-xs font-medium">
                Пароль
              </label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                autoComplete="new-password"
                required
              />
            </div>
            <div>
              <label htmlFor="admin-role" className="mb-1 block text-xs font-medium">
                Роль
              </label>
              <select
                id="admin-role"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" className="min-h-[40px] w-full sm:w-auto" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                Создать
              </Button>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </form>

        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-bold">Пользователи ({users?.length ?? 0})</h2>
          </div>
          {users === null ? (
            <div className="flex items-center gap-2 p-5 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Загружаем…
            </div>
          ) : (
            <div className="divide-y divide-border">
              {users.map((u) => (
                <div key={u.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{u.username}</p>
                    <p className="text-xs text-muted-foreground">
                      {u.email ?? 'без email'} · {u.role} · создан {new Date(u.createdAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {u.role}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onDelete(u)}
                    disabled={u.id === user.id}
                    className="ml-auto grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                    aria-label={`Удалить ${u.username}`}
                    title={u.id === user.id ? 'Нельзя удалить текущего пользователя' : 'Удалить'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border px-5 py-3">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-bold">Созданные курсы ({customCourses.length})</h2>
          </div>
          {customCourses.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">
              Пользовательских курсов нет. Базовые курсы удалить нельзя — их можно только
              переопределить локально и вернуть оригинал в редакторе.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {customCourses.map((course) => (
                <div key={course.slug} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{course.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {course.slug} · {course.lessons} уроков · {course.steps} шагов
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    custom
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteCourse(course)}
                    className="ml-auto grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Удалить курс ${course.title}`}
                    title="Удалить созданный курс"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Пароли хранятся как PBKDF2-хеши с солью. Это локальная база SQLite в IndexedDB:
          админка защищает от случайного доступа, но не от человека с доступом к браузеру.
        </p>
      </main>
    </div>
  );
}
