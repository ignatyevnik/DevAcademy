import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useProgress } from '@/lib/progress';
import { getCourse } from '@/data';
import type { Step } from '@/data';
import { QuizView } from '@/components/StepContent';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, BrainCircuit, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface ReviewCard {
  slug: string;
  lessonId: string;
  step: Step;
  courseTitle: string;
}

export default function ReviewPage() {
  const { getDueKeys } = useProgress();
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const result: ReviewCard[] = [];
    for (const { slug, stepId } of getDueKeys()) {
      const course = getCourse(slug);
      if (!course) continue;
      for (const mod of course.modules) {
        for (const lesson of mod.lessons) {
          const step = lesson.steps.find((s) => s.id === stepId);
          if (step?.type === 'quiz') {
            result.push({ slug, lessonId: lesson.id, step, courseTitle: course.title });
          }
        }
      }
    }
    setCards(result);
    // Карточки фиксируем при входе: ответы не должны менять очередь на лету.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = cards?.[index];
  const handleNext = () => {
    if (cards && index < cards.length - 1) {
      setIndex((i) => i + 1);
      setAnswered(false);
    } else {
      toast.success('Отличная работа! Все повторено.');
      navigate('/');
    }
  };

  if (cards === null) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background p-4">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!current) {
    return (
      <div className="min-h-dvh bg-background px-4 py-12">
        <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center rounded-3xl border border-border bg-card/80 p-8 text-center shadow-[0_24px_80px_-48px_rgba(139,92,246,0.35)]">
          <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-primary/20 bg-primary/10">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Review complete</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Все повторено!</h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">На сегодня нет карточек, которые требуют повторения. Возвращайтесь завтра, чтобы закрепить знания.</p>
          <Button asChild className="mt-7 min-h-11"><Link to="/">На главную <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </div>
      </div>
    );
  }

  const progress = Math.round(((index + (answered ? 1 : 0)) / cards.length) * 100);

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <button type="button" onClick={() => navigate('/')} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition hover:border-primary/40 hover:text-foreground" aria-label="На главную">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Knowledge review</p>
            <p className="truncate text-sm font-bold">{current.courseTitle}</p>
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 sm:flex">
            <BrainCircuit className="h-4 w-4 text-primary" />
            <span className="font-mono text-xs font-semibold tabular-nums">{index + 1} / {cards.length}</span>
          </div>
        </div>
        <div className="h-1 bg-secondary/70">
          <div className="h-full bg-gradient-to-r from-violet-500 via-primary to-fuchsia-400 transition-[width] duration-300" style={{ width: `${progress}%` }} role="progressbar" aria-label="Прогресс повторения" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-7 pb-24 sm:px-6 sm:py-10">
        <section className="relative mb-7 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-card via-card to-violet-950/25 p-5 shadow-[0_24px_80px_-52px_rgba(139,92,246,0.5)] sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary"><Sparkles className="h-3.5 w-3.5" /> Spaced repetition</div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Закрепляем знания</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Повторите вопросы, которые система отметила как требующие внимания. Ответьте на текущий вопрос, чтобы перейти дальше.</p>
            </div>
            <div className="min-w-36 rounded-2xl border border-border/80 bg-background/50 px-4 py-3">
              <p className="text-xs text-muted-foreground">Готовность сессии</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{progress}%</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} /></div>
            </div>
          </div>
        </section>

        <div className="mb-4 flex items-center justify-between gap-3 px-1">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Текущий вопрос</p><p className="mt-1 text-sm font-semibold">Карточка {index + 1} из {cards.length}</p></div>
          <span className="rounded-lg border border-border bg-card px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">{Math.max(cards.length - index - (answered ? 1 : 0), 0)} осталось</span>
        </div>
        <section className="rounded-2xl border border-border bg-card/70 p-3 shadow-sm sm:rounded-3xl sm:p-6">
          <QuizView key={`${current.slug}:${current.lessonId}:${current.step.id}`} slug={current.slug} step={current.step} onResult={() => setAnswered(true)} />
        </section>

        {answered && <div className="mt-6 flex justify-end"><Button onClick={handleNext} className="min-h-[46px] px-5">{index < cards.length - 1 ? 'Следующий вопрос' : 'Завершить повторение'} <ArrowRight className="ml-2 h-4 w-4" /></Button></div>}
      </main>
    </div>
  );
}
