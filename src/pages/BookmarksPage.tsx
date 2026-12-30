import { Link, useNavigate } from 'react-router';
import { ArrowLeft, ArrowUpRight, Bookmark, BookOpen, Clock3, Layers3 } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { getCourse, findLesson } from '@/data';
import type { Course, Lesson } from '@/data';
import { Header } from '@/components/Header';

interface BookmarkItem { course: Course; lesson: Lesson; }

export default function BookmarksPage() {
  const { state } = useProgress();
  const navigate = useNavigate();
  const items: BookmarkItem[] = [];
  for (const key of Object.keys(state.bookmarks)) {
    const [slug, lessonId] = key.split(':');
    const course = getCourse(slug);
    if (!course) continue;
    const found = findLesson(course, lessonId);
    if (!found) continue;
    items.push({ course, lesson: found.lesson });
  }

  // Сортируем закладки: недавно посещенные — сверху.
  items.sort((a, b) => {
    const visitA = state.lastVisited[a.course.slug];
    const visitB = state.lastVisited[b.course.slug];
    const timeA = visitA && visitA.lessonId === a.lesson.id ? visitA.ts : 0;
    const timeB = visitB && visitB.lessonId === b.lesson.id ? visitB.ts : 0;
    return timeB - timeA;
  });

  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-7 pb-24 sm:px-6 sm:py-10">
        <button type="button" onClick={() => navigate('/')} className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="h-4 w-4" /> На главную
        </button>

        <section className="relative mb-8 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-violet-950/25 p-6 shadow-[0_24px_80px_-52px_rgba(139,92,246,0.45)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary"><Bookmark className="h-3.5 w-3.5" /> Personal library</div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Закладки</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Сохранённые уроки и материалы, к которым удобно вернуться в любой момент.</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/50 px-5 py-3">
              <p className="text-xs text-muted-foreground">Сохранено уроков</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums">{items.length}</p>
            </div>
          </div>
        </section>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-primary/20 bg-primary/10"><Bookmark className="h-6 w-6 text-primary" /></div>
            <p className="font-semibold">Закладок пока нет</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Нажмите иконку закладки на странице урока, чтобы сохранить его здесь.</p>
            <Link to="/" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Перейти к курсам <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map(({ course, lesson }) => (
              <Link key={`${course.slug}-${lesson.id}`} to={`/course/${course.slug}/lesson/${lesson.id}`} className="group flex min-h-48 flex-col rounded-2xl border border-border bg-card/75 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-[0_18px_50px_-36px_rgba(139,92,246,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl border border-primary/20 bg-primary/10"><BookOpen className="h-5 w-5 text-primary" /></div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <span className="mt-5 text-xs font-medium text-primary">{course.title}</span>
                <span className="mt-1 text-lg font-bold leading-snug tracking-tight">{lesson.title}</span>
                <span className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> {lesson.minutes} мин <span className="mx-1 text-border">·</span><Layers3 className="h-3.5 w-3.5" /> Урок</span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
