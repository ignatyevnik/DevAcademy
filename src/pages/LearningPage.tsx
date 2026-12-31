import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2, PlayCircle } from 'lucide-react';
import { getCatalog } from '@/data/catalog';
import { findLesson, getCourse } from '@/data';
import { useProgress } from '@/lib/progress';
import { Header } from '@/components/Header';
import { CourseIcon } from '@/components/CourseIcon';
import { Button } from '@/components/ui/button';

export default function LearningPage() {
  const catalog = useMemo(() => getCatalog(), []);
  const { state, courseProgress, totalStats } = useProgress();
  const stats = useMemo(() => totalStats(), [totalStats]);

  const inProgress = useMemo(
    () =>
      catalog
        .map((course, index) => {
          const progress = courseProgress(course.slug);
          if (progress.done <= 0 || progress.pct >= 100) return null;

          const courseData = getCourse(course.slug);
          const last = state.lastVisited[course.slug];
          const lastFound = courseData && last ? findLesson(courseData, last.lessonId) : null;
          const firstLesson = courseData?.modules[0]?.lessons[0];
          const continueTo =
            lastFound && last
              ? `/course/${course.slug}/lesson/${last.lessonId}?step=${last.stepIndex}`
              : firstLesson
                ? `/course/${course.slug}/lesson/${firstLesson.id}`
                : `/course/${course.slug}`;

          return {
            course,
            progress,
            continueTo,
            lastLessonTitle: lastFound?.lesson.title ?? null,
            lastTs: last?.ts ?? 0,
            index,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => b.lastTs - a.lastTs || a.index - b.index),
    [catalog, courseProgress, state.lastVisited],
  );

  const completedCount = useMemo(
    () => catalog.filter((course) => courseProgress(course.slug).pct === 100).length,
    [catalog, courseProgress],
  );

  return (
    <div className="min-h-dvh">
      <Header />

      <main className="mx-auto max-w-5xl px-4 pb-20">
        <Link
          to="/"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Назад на главную
        </Link>

        <section className="relative isolate mt-4 overflow-hidden rounded-2xl border border-primary/20 bg-card px-5 py-6 shadow-sm sm:px-7 sm:py-8">
          <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Личный учебный центр
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Моё обучение
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Курсы, которые вы уже начали. Продолжайте с последнего урока или откройте страницу курса,
            чтобы выбрать другой урок.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 font-semibold text-primary">
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              В процессе: {inProgress.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 font-medium text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Завершено: {completedCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 font-medium text-muted-foreground">
              <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Общий прогресс: {stats.donePct}%
            </span>
          </div>
        </section>

        {inProgress.length > 0 ? (
          <section className="mt-8" aria-labelledby="in-progress-title">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">
                  Ваш маршрут
                </p>
                <h2 id="in-progress-title" className="mt-1 text-xl font-bold tracking-tight">
                  Продолжить обучение
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                {inProgress.length} в процессе
              </span>
            </div>

            <div className="grid gap-4">
              {inProgress.map(({ course, progress, continueTo, lastLessonTitle }) => (
                <article
                  key={course.slug}
                  className="rounded-2xl border border-border/80 bg-card p-5 transition-shadow hover:shadow-lg hover:shadow-primary/5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <CourseIcon
                      icon={course.icon}
                      accent={course.accent}
                      className="h-12 w-12 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/course/${course.slug}`}
                            className="text-lg font-bold leading-snug tracking-tight hover:text-primary"
                          >
                            {course.title}
                          </Link>
                          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                            {course.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">
                          {progress.pct}%
                        </span>
                      </div>

                      <div
                        className="mt-4 h-2 overflow-hidden rounded-full bg-secondary"
                        role="progressbar"
                        aria-valuenow={progress.pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Прогресс курса ${course.title}`}
                      >
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-300"
                          style={{ width: `${progress.pct}%` }}
                        />
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>
                          {progress.done} из {progress.total} шагов
                        </span>
                        {lastLessonTitle && (
                          <span className="truncate">Последний урок: {lastLessonTitle}</span>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button asChild className="min-h-11">
                          <Link to={continueTo}>
                            <PlayCircle className="h-4 w-4" aria-hidden="true" />
                            Продолжить
                          </Link>
                        </Button>
                        <Button asChild variant="outline" className="min-h-11">
                          <Link to={`/course/${course.slug}`}>
                            Открыть курс
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="mt-8 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold tracking-tight">Пока нет начатых курсов</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Выберите курс в каталоге или готовый трек на главной — курс появится здесь, как только
              вы пройдёте первый шаг.
            </p>
            <Button asChild className="mt-5 min-h-11">
              <Link to="/">Перейти в каталог</Link>
            </Button>
          </section>
        )}
      </main>
    </div>
  );
}
