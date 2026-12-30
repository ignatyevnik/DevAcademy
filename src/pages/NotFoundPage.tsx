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
    <main className="relative isolate flex min-h-[75vh] items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:40px_40px]" />
      </div>
      <section className="w-full max-w-2xl rounded-3xl border border-border/80 bg-card/75 p-7 text-center shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-12">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/20 to-violet-500/5 text-primary shadow-lg shadow-primary/10">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.28em] text-primary">Route not found / 404</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Страница не найдена</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
          Такого адреса нет. Возможно, ссылка устарела или в ней опечатка.
          Вернитесь в каталог — ваши курсы и прогресс на месте.
        </p>
        {path !== '/' && (
          <code className="mx-auto mt-5 block max-w-full truncate rounded-xl border border-border bg-background/70 px-3 py-2 text-xs text-muted-foreground">
            {path}
          </code>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-2">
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
      </section>
    </main>
  );
}
