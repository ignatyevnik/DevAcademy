import { Link, useLocation, useNavigate } from 'react-router';
import { Compass, Home } from 'lucide-react';

/**
 * Единый экран для неизвестного маршрута и несуществующих курсов/уроков.
 * Раньше неизвестный путь молча показывал главную, а битый урок — пустоту.
 */
export default function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = `${location.pathname}${location.search}`;

  const goToCatalog = () => {
    navigate('/');
    window.setTimeout(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">404</p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Страница не найдена</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        Такого адреса нет, возможно ссылка устарела или в ней опечатка.
        Вернитесь в каталог — все курсы и прогресс на месте.
      </p>
      {path !== '/' && (
        <code className="mt-4 max-w-full truncate rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
          {path}
        </code>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          На главную
        </Link>
        <button
          type="button"
          onClick={goToCatalog}
          className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 text-sm font-semibold hover:bg-accent"
        >
          К каталогу курсов
        </button>
      </div>
    </main>
  );
}
