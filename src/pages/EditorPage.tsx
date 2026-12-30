import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Plus, Trash2, Download, Save, ArrowLeft, RotateCcw, Clock, Eye, Edit, Copy, Upload, FileJson } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import type { Course, Module, Lesson, Step } from '@/data';
import { baseSlugs, courses, CUSTOM_COURSES_STORAGE_KEY, deleteCustomCourse, refreshCustomCourses } from '@/data';
import { courseSchema } from '@/data/schemas';
import { PreviewProgressProvider } from '@/lib/progress';
import { BlockEditor } from '@/components/editor/BlockEditor';
import { QuizEditor } from '@/components/editor/QuizEditor';
import { TextBlocks, QuizView } from '@/components/StepContent';

const CUSTOM_COURSES_BACKUP_KEY = 'dev-academy-custom-courses-backup';
const AUTOSAVE_DELAY_MS = 5000;

function createEmptyCourse(): Course {
  return {
    slug: 'my-custom-course',
    title: 'Мой новый курс',
    subtitle: 'Описание',
    description: 'Подробное описание',
    level: 'Новичок',
    tags: ['Custom'],
    accent: '#4a90d9',
    icon: 'python',
    outcomes: ['Чему-то научиться'],
    requirements: ['Желание учиться'],
    modules: [],
  };
}

export default function EditorPage() {
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course>(createEmptyCourse);

  const [previewMode, setPreviewMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');
  const isBase = baseSlugs.has(course.slug);

  // Для автосейва и flush: актуальный курс, признак несохранённых изменений
  // и «эталон» последнего сохранённого/загруженного состояния.
  const courseRef = useRef(course);
  const baselineRef = useRef(JSON.stringify(course));
  const dirtyRef = useRef(false);
  const lastErrorRef = useRef('');

  useEffect(() => {
    courseRef.current = course;
    dirtyRef.current = JSON.stringify(course) !== baselineRef.current;
  }, [course]);

  const updateCourse = (field: keyof Course, value: any) => {
    setCourse(prev => ({ ...prev, [field]: value }));
  };

  const loadCourse = (slug: string) => {
    // Сначала сохраняем текущие правки, чтобы переключение не теряло данные.
    if (!flushPendingChanges()) return;
    const next = slug ? courses.find((c) => c.slug === slug) : undefined;
    const nextCourse = next ? (JSON.parse(JSON.stringify(next)) as Course) : createEmptyCourse();
    baselineRef.current = JSON.stringify(nextCourse);
    dirtyRef.current = false;
    setSaveStatus('idle');
    setSaveError('');
    setCourse(nextCourse);
  };

  const addModule = () => {
    const newModule: Module = {
      id: `mod-${Date.now()}`,
      title: 'Новый модуль',
      lessons: [],
    };
    setCourse(prev => ({ ...prev, modules: [...prev.modules, newModule] }));
  };

  const addLesson = (moduleIndex: number) => {
    const newLesson: Lesson = {
      id: `les-${Date.now()}`,
      title: 'Новый урок',
      minutes: 10,
      steps: [],
    };
    const newModules = [...course.modules];
    newModules[moduleIndex].lessons.push(newLesson);
    setCourse(prev => ({ ...prev, modules: newModules }));
  };

  const addStep = (moduleIndex: number, lessonIndex: number, type: 'theory' | 'quiz') => {
    let newStep: Step;
    if (type === 'theory') {
      newStep = {
        id: `step-${Date.now()}`,
        title: 'Новый шаг',
        type: 'theory',
        blocks: [{ type: 'p', text: 'Текст теории' }],
      };
    } else {
      newStep = {
        id: `step-${Date.now()}`,
        title: 'Проверь себя',
        type: 'quiz',
        quiz: {
          kind: 'single',
          question: 'Вопрос?',
          options: [{ id: 'a', text: 'Да' }, { id: 'b', text: 'Нет' }],
          correct: ['a'],
          explanation: 'Объяснение',
        },
      };
    }
    const newModules = [...course.modules];
    newModules[moduleIndex].lessons[lessonIndex].steps.push(newStep);
    setCourse(prev => ({ ...prev, modules: newModules }));
  };

  const failSave = useCallback((message: string, silent: boolean) => {
    setSaveStatus('error');
    setSaveError(message);
    if (!silent || lastErrorRef.current !== message) {
      lastErrorRef.current = message;
      toast.error(message);
    }
  }, []);

  /** Сохраняет локальную копию курса. Возвращает true при успехе. */
  const saveToLocal = useCallback((silent = false): boolean => {
    const current = courseRef.current;
    const cleanedModules = current.modules
      .map((m) => ({ ...m, lessons: m.lessons.filter((l) => l.steps.length > 0) }))
      .filter((m) => m.lessons.length > 0);

    if (cleanedModules.length === 0) {
      failSave('Добавьте хотя бы один модуль с уроком и шагом — сохранять пока нечего.', silent);
      return false;
    }

    const cleanedCourse: Course = { ...current, modules: cleanedModules };
    const result = courseSchema.safeParse(cleanedCourse);
    if (!result.success) {
      const issue = result.error.issues[0];
      const path = issue.path.length > 0 ? issue.path.join('.') : '(корень)';
      failSave(`Курс не сохранён: ${path} — ${issue.message}`, silent);
      return false;
    }

    try {
      const prev = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
      if (prev && prev !== '[]') localStorage.setItem(CUSTOM_COURSES_BACKUP_KEY, prev);
      const existing: Course[] = prev ? JSON.parse(prev) : [];
      const updated = [...existing.filter((c) => c.slug !== cleanedCourse.slug), cleanedCourse];
      localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      failSave('Не удалось сохранить: хранилище браузера переполнено или недоступно.', silent);
      return false;
    }

    baselineRef.current = JSON.stringify(courseRef.current);
    dirtyRef.current = false;
    lastErrorRef.current = '';
    setSaveStatus('saved');
    setSaveError('');
    // Обновляем каталог на лету: новый/изменённый курс виден без перезагрузки.
    refreshCustomCourses();
    if (!silent) toast.success('Курс сохранён.');
    return true;
  }, [failSave]);

  /** Сохраняет несохранённые правки перед уходом; false — если сохранить не удалось. */
  const flushPendingChanges = useCallback((): boolean => {
    if (!dirtyRef.current) return true;
    return saveToLocal(true);
  }, [saveToLocal]);

  // Автосейв: только при реальных изменениях (dirty), через 5 секунд после правки.
  useEffect(() => {
    if (!dirtyRef.current) return;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveToLocal(true);
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [course, saveToLocal]);

  // Через пару секунд после успешного сохранения возвращаем индикатор в покой.
  useEffect(() => {
    if (saveStatus !== 'saved') return;
    const timer = window.setTimeout(() => setSaveStatus('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [saveStatus]);

  // Уход со страницы: не теряем последний несохранённый хвост.
  useEffect(() => {
    return () => {
      if (dirtyRef.current) saveToLocal(true);
    };
  }, [saveToLocal]);

  // Закрытие вкладки при несохранённых правках — просим подтверждение.
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const restoreOriginal = () => {    if (!window.confirm(`Удалить локальную версию курса «${course.title}» и вернуть оригинал?`)) return;
    try {
      const existing: Course[] = JSON.parse(localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY) || '[]');
      const updated = existing.filter((c) => c.slug !== course.slug);
      localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      toast.error('Не удалось удалить локальную версию курса');
      return;
    }
    baselineRef.current = JSON.stringify(courseRef.current);
    dirtyRef.current = false;
    setSaveStatus('idle');
    refreshCustomCourses();
    toast.success('Локальная версия удалена — в каталоге снова исходный курс.');
  };

  const deleteCreatedCourse = () => {
    if (baseSlugs.has(course.slug)) return;
    if (!window.confirm(`Удалить созданный курс «${course.title}»? Базовые курсы не затрагиваются.`)) return;
    if (!deleteCustomCourse(course.slug)) {
      toast.error('Не удалось удалить курс');
      return;
    }
    toast.success('Курс удалён');
    navigate('/');
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(course, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateId = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const duplicateLesson = (mIdx: number, lIdx: number) => {
    const newModules = [...course.modules];
    const original = newModules[mIdx].lessons[lIdx];
    const clone = JSON.parse(JSON.stringify(original));

    clone.id = generateId('les');
    clone.title = `${original.title} (копия)`;
    clone.steps = clone.steps.map((s: any) => ({ ...s, id: generateId('step') }));

    newModules[mIdx].lessons.splice(lIdx + 1, 0, clone);
    setCourse({ ...course, modules: newModules });
  };

  const duplicateStep = (mIdx: number, lIdx: number, sIdx: number) => {
    const newModules = [...course.modules];
    const original = newModules[mIdx].lessons[lIdx].steps[sIdx];
    const clone = JSON.parse(JSON.stringify(original));

    clone.id = generateId('step');
    clone.title = `${original.title} (копия)`;

    newModules[mIdx].lessons[lIdx].steps.splice(sIdx + 1, 0, clone);
    setCourse({ ...course, modules: newModules });
  };

  const importRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const template = {
      slug: 'my-new-course',
      title: 'Мой новый курс',
      subtitle: 'Краткое описание',
      description: 'Подробное описание курса',
      level: 'Новичок',
      tags: ['Custom'],
      accent: '#4a90d9',
      icon: 'python',
      outcomes: ['Чему-то научиться'],
      requirements: ['Желание учиться'],
      modules: [
        {
          id: 'mod-1',
          title: 'Модуль 1',
          lessons: [
            {
              id: 'les-1',
              title: 'Урок 1',
              minutes: 10,
              steps: [
                {
                  id: 'step-1',
                  title: 'Введение',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Текст теории' }],
                },
              ],
            },
          ],
        },
      ],
    };
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'course-template.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Шаблон скачан');
  };

  const onImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = await file.text();
      const json = JSON.parse(raw);
      const result = courseSchema.safeParse(json);
      if (!result.success) {
        const issue = result.error.issues[0];
        const path = issue.path.length ? issue.path.join('.') : '(корень)';
        toast.error(`Невалидный курс: ${path} — ${issue.message}`);
        return;
      }
      if (!flushPendingChanges()) return;
      const imported = result.data as Course;
      setCourse(imported);
      // Импортированный курс ещё не сохранён — автосейв запишет его через несколько секунд.
      baselineRef.current = '';
      dirtyRef.current = true;
      setSaveStatus('idle');
      setSaveError('');
      if (baseSlugs.has(imported.slug)) {
        toast.warning(`Курс «${imported.slug}» заменит встроенный курс в этом браузере`);
      }
      toast.success(`Курс «${imported.title}» загружен, изменения сохранятся автоматически`);
    } catch (err) {
      toast.error(`Ошибка импорта: ${err instanceof Error ? err.message : 'неизвестная'}`);
    }
  };

  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_50%_-12%,rgb(124_58_237_/_0.12),transparent_42%),hsl(var(--background))]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-card/80 shadow-[0_1px_0_rgb(255_255_255_/_0.03)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
          <Link to="/" className="grid h-10 w-10 place-items-center rounded-md hover:bg-accent shrink-0" aria-label="Назад в каталог" title="Назад в каталог"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-lg font-bold hidden sm:block">Редактор</h1>

          <select
            value={courses.some(c => c.slug === course.slug) ? course.slug : ''}
            onChange={(e) => loadCourse(e.target.value)}
            className="h-9 flex-1 max-w-[250px] rounded border border-input bg-background px-3 text-sm ml-2 hidden sm:block"
          >
            <option value="">+ Создать новый курс</option>
            <optgroup label="Редактировать существующий">
              {courses.map(c => (
                <option key={c.slug} value={c.slug}>{c.title}</option>
              ))}
            </optgroup>
          </select>

          <div className="ml-auto flex items-center gap-2">
            <Button
              onClick={() => setPreviewMode(!previewMode)}
              variant={previewMode ? "secondary" : "outline"}
              className="gap-2"
            >
              {previewMode ? <Edit className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span className="hidden sm:inline">{previewMode ? 'В редактор' : 'Предпросмотр'}</span>
            </Button>

            {isBase && !previewMode && (
              <Button onClick={restoreOriginal} variant="outline" className="gap-2 hidden md:flex">
                <RotateCcw className="h-4 w-4" /> Вернуть оригинал
              </Button>
            )}
            {!isBase && !previewMode && (
              <Button onClick={deleteCreatedCourse} variant="outline" className="gap-2 hidden md:flex text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" /> Удалить курс
              </Button>
            )}
            {!previewMode && (
              <>
                <Button
                  onClick={downloadTemplate}
                  variant="outline"
                  className="gap-2 hidden lg:flex"
                  title="Скачать шаблон JSON"
                >
                  <FileJson className="h-4 w-4" />
                  <span className="hidden xl:inline">Шаблон</span>
                </Button>
                <Button
                  onClick={() => importRef.current?.click()}
                  variant="outline"
                  className="gap-2"
                  title="Импорт курса из JSON"
                >
                  <Upload className="h-4 w-4" />
                  <span className="hidden sm:inline">Импорт</span>
                </Button>
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={onImportFile}
                  className="hidden"
                  aria-hidden="true"
                  tabIndex={-1}
                />
                <Button onClick={() => saveToLocal()} variant="outline" className="gap-2 hidden sm:flex"><Save className="h-4 w-4" /> Сохранить</Button>
                <div className="w-28 text-xs text-right">
                  {saveStatus === 'saving' && <span className="text-muted-foreground animate-pulse">Сохранение...</span>}
                  {saveStatus === 'saved' && <span className="text-green-500 font-medium">Сохранено</span>}
                  {saveStatus === 'error' && (
                    <span className="text-destructive font-medium" title={saveError}>Ошибка сохранения</span>
                  )}
                </div>
                <Button onClick={downloadJson} className="gap-2" aria-label="Скачать курс в JSON" title="Скачать курс в JSON"><Download className="h-4 w-4" /></Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-4 pb-24 sm:p-6 sm:pb-24">
        {!previewMode && (
          <section className="relative isolate overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#171329] via-[#111522] to-[#0b0e17] p-5 shadow-[0_24px_80px_-40px_rgba(139,92,246,.32)] sm:p-7">
            <div className="pointer-events-none absolute -right-10 -top-20 -z-10 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl">
                <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[.18em] text-violet-200"><FileJson className="h-3.5 w-3.5" /> Course workspace</span>
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Конструктор учебных курсов</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">Структурируйте программу, собирайте уроки и проверяйте результат в предпросмотре.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[.04] px-4 py-3">
                <p className="text-[10px] uppercase tracking-[.16em] text-slate-400">Состояние документа</p>
                <p className={`mt-1 text-sm font-semibold ${saveStatus === 'error' ? 'text-rose-300' : saveStatus === 'saved' ? 'text-emerald-300' : 'text-violet-200'}`}>{saveStatus === 'saving' ? 'Сохранение…' : saveStatus === 'saved' ? 'Сохранено' : saveStatus === 'error' ? 'Есть ошибка' : 'Готов к работе'}</p>
              </div>
            </div>
          </section>
        )}
        {!previewMode && isBase && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <p className="font-medium">Встроенный курс</p>
            <p className="mt-1 text-muted-foreground">
              При сохранении будет создана локальная копия, которая заменит оригинал <strong>только в этом браузере</strong>. Исходник в коде приложения не изменится.
            </p>
          </div>
        )}

        {!previewMode && (
          <div className="rounded-2xl border border-white/10 bg-card/85 p-5 shadow-[0_14px_40px_-32px_rgba(139,92,246,.35)] sm:p-6">
            <h2 className="font-bold text-lg">Основная информация</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1"><span className="text-sm font-medium">Название</span><Input value={course.title} onChange={e => updateCourse('title', e.target.value)} /></label>
              <label className="space-y-1">
                <span className="text-sm font-medium">Slug (URL)</span>
                <Input value={course.slug} onChange={e => updateCourse('slug', e.target.value)} disabled={isBase} />
              </label>
            </div>
            <label className="space-y-1 block"><span className="text-sm font-medium">Описание</span><Input value={course.subtitle} onChange={e => updateCourse('subtitle', e.target.value)} /></label>
          </div>
        )}

        {course.modules.map((mod, mIdx) => (
          <div key={mod.id} className="rounded-2xl border border-white/10 bg-card/85 p-5 shadow-[0_14px_40px_-32px_rgba(139,92,246,.35)] sm:p-6">
            <div className="flex items-center gap-2">
              {previewMode ? (
                <h2 className="font-bold text-lg py-2">{mod.title}</h2>
              ) : (
                <>
                  <Input value={mod.title} onChange={e => { const n = [...course.modules]; n[mIdx].title = e.target.value; setCourse({ ...course, modules: n }); }} className="font-bold max-w-sm" />
                  <Button variant="destructive" size="sm" aria-label={`Удалить модуль «${mod.title}»`} title="Удалить модуль" onClick={() => { if (confirm(`Удалить модуль «${mod.title}»?`)) setCourse({ ...course, modules: course.modules.filter((_, i) => i !== mIdx) }); }}><Trash2 className="h-4 w-4" /></Button>
                </>
              )}
            </div>

            {mod.lessons.map((les, lIdx) => (
              <div key={les.id} className="ml-0 sm:ml-6 sm:border-l-2 border-border sm:pl-4 space-y-3 mt-4">
                <div className="flex items-center gap-2">
                  {previewMode ? (
                    <h3 className="font-medium text-base py-2 border-b border-border w-full">{les.title}</h3>
                  ) : (
                    <>
                      <Input value={les.title} onChange={(e) => { const n = [...course.modules]; n[mIdx].lessons[lIdx].title = e.target.value; setCourse({ ...course, modules: n }); }} className="font-medium max-w-xs" />
                      <div className="relative flex items-center" title="Примерное время прохождения урока в минутах">
                        <Clock className="absolute left-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <Input type="number" min={1} value={les.minutes} onChange={(e) => { const n = [...course.modules]; n[mIdx].lessons[lIdx].minutes = Number(e.target.value); setCourse({ ...course, modules: n }); }} className="w-32 pl-8 pr-12 text-sm" aria-label="Время прохождения в минутах" />
                        <span className="absolute right-2.5 text-xs font-medium text-muted-foreground pointer-events-none">мин</span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => duplicateLesson(mIdx, lIdx)} title="Дублировать урок" aria-label="Дублировать урок">
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" aria-label={`Удалить урок «${les.title}»`} title="Удалить урок" onClick={() => { if (confirm(`Удалить урок «${les.title}»?`)) { const n = [...course.modules]; n[mIdx].lessons.splice(lIdx, 1); setCourse({ ...course, modules: n }); } }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>

                {les.steps.map((step, sIdx) => (
                  <div key={step.id} className={`rounded-lg border p-3 space-y-3 ${previewMode ? 'border-transparent bg-background' : 'border-border bg-background'}`}>
                    {previewMode ? (
                      <div className="p-2 sm:p-6 bg-card rounded-xl">
                        <h4 className="text-xl font-bold mb-4">{step.title}</h4>
                        <PreviewProgressProvider>
                          {step.type === 'theory' ? (
                            <TextBlocks key={step.id} blocks={step.blocks} />
                          ) : (
                            <QuizView key={step.id} slug={course.slug} step={step} onResult={() => { }} />
                          )}
                        </PreviewProgressProvider>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${step.type === 'theory' ? 'bg-blue-500/10 text-blue-600' : 'bg-green-500/10 text-green-600'}`}>
                            {step.type === 'theory' ? 'Теория' : 'Тест'}
                          </span>
                          <Input value={step.title} onChange={(e) => { const n = [...course.modules]; n[mIdx].lessons[lIdx].steps[sIdx].title = e.target.value; setCourse({ ...course, modules: n }); }} className="flex-1 h-8 text-sm font-medium" />
                          <Button variant="ghost" size="sm" onClick={() => duplicateStep(mIdx, lIdx, sIdx)} title="Дублировать шаг" aria-label="Дублировать шаг">
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" aria-label={`Удалить шаг «${step.title}»`} title="Удалить шаг" onClick={() => { if (confirm(`Удалить шаг «${step.title}»?`)) { const n = [...course.modules]; n[mIdx].lessons[lIdx].steps.splice(sIdx, 1); setCourse({ ...course, modules: n }); } }}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        {step.type === 'theory' && (
                          <div className="space-y-2">
                            {step.blocks.map((b, bIdx) => (
                              <BlockEditor
                                key={bIdx}
                                block={b}
                                onChange={(newB) => { const n = [...course.modules]; (n[mIdx].lessons[lIdx].steps[sIdx] as any).blocks[bIdx] = newB; setCourse({ ...course, modules: n }); }}
                                onDelete={() => { if (confirm('Удалить этот блок?')) { const n = [...course.modules]; (n[mIdx].lessons[lIdx].steps[sIdx] as any).blocks.splice(bIdx, 1); setCourse({ ...course, modules: n }); } }}
                              />
                            ))}
                            <div className="flex flex-wrap gap-1">
                              {(['p', 'h3', 'list', 'code', 'note', 'table', 'image', 'video', 'mermaid', 'sandbox', 'python', 'runtime', 'js', 'c', 'csharp', 'terminal'] as const).map((t) => (
                                <Button key={t} variant="outline" size="sm" onClick={() => {
                                  const newBlock: any = { type: t };
                                  if (t === 'p' || t === 'h3' || t === 'note') newBlock.text = '';
                                  else if (t === 'list') newBlock.items = [''];
                                  else if (t === 'code') { newBlock.lang = 'text'; newBlock.code = ''; }
                                  else if (t === 'table') { newBlock.head = ['A', 'B']; newBlock.rows = [['', '']]; }
                                  else if (t === 'image') {
                                    newBlock.src = 'https://placehold.co/600x400?text=Image';
                                    newBlock.alt = 'Описание изображения';
                                  }
                                  else if (t === 'video') {
                                    newBlock.src = '';
                                    newBlock.poster = '';
                                    newBlock.title = '';
                                    newBlock.caption = '';
                                  }
                                  else if (t === 'mermaid') { newBlock.code = 'graph TD\n  A --> B'; }
                                  else if (t === 'sandbox') {
                                    newBlock.sandbox = {
                                      schema: 'CREATE TABLE users (id INTEGER, email TEXT);\nINSERT INTO users VALUES (1, \'a@x.com\');',
                                      task: 'Выберите все email.',
                                      solution: 'SELECT email FROM users;',
                                    };
                                  }
                                  else if (t === 'python') {
                                    newBlock.python = {
                                      starterCode: '# ваш код\n',
                                      task: 'Напечатайте Hello, World!',
                                      solution: "print('Hello, World!')",
                                      expected: { type: 'stdout', value: 'Hello, World!' },
                                    };
                                  }
                                  else if (t === 'runtime') {
                                    newBlock.runtime = {
                                      language: 'javascript',
                                      task: 'Реализуйте функцию solve(a, b), возвращающую сумму.',
                                      starterCode: 'function solve(a, b) {\n  // ваш код\n}\n',
                                      solution: 'function solve(a, b) {\n  return a + b;\n}\n',
                                      functionName: 'solve',
                                      tests: [
                                        { name: '2 + 3', args: [2, 3], expected: 5 },
                                        { name: 'отрицательные', args: [-2, 7], expected: 5 },
                                      ],
                                    };
                                  }
                                  else if (t === 'js') {
                                    newBlock.js = {
                                      language: 'javascript',
                                      task: 'Напечатайте сумму чисел от 1 до 5 через console.log.',
                                      starterCode: 'let sum = 0;\n// сложите числа и напечатайте результат\n',
                                      solution: 'let sum = 0;\nfor (let i = 1; i <= 5; i++) sum += i;\nconsole.log(sum);\n',
                                      expectedStdout: '15',
                                      normalize: 'trim',
                                      timeoutMs: 5000,
                                    };
                                  }
                                  else if (t === 'c') {
                                    newBlock.c = {
                                      task: 'Напечатайте Hello, C!',
                                      starterCode: '#include <stdio.h>\n\nint main(void)\n{\n    printf("Hello, C!\\n");\n    return 0;\n}\n',
                                      solution: '#include <stdio.h>\n\nint main(void)\n{\n    printf("Hello, C!\\n");\n    return 0;\n}\n',
                                      expectedStdout: 'Hello, C!',
                                      timeoutMs: 60000,
                                    };
                                  }
                                  else if (t === 'csharp') {
                                    newBlock.csharp = {
                                      task: 'Напечатайте Hello, C#!',
                                      starterCode: 'Console.WriteLine("Hello, C#!");\n',
                                      solution: 'Console.WriteLine("Hello, C#!");\n',
                                      expectedStdout: 'Hello, C#!',
                                      timeoutMs: 120000,
                                    };
                                  }
                                  else if (t === 'terminal') {
                                    newBlock.terminal = {
                                      prompt: 'student@devacademy:~$',
                                      task: 'Выведите подробный список всех файлов (включая скрытые) в текущей директории.',
                                      commands: [
                                        {
                                          instruction: 'Введите ls с флагами -la',
                                          acceptedPatterns: ['^ls\\s+-(la|al)$'],
                                          output: 'drwxr-xr-x 2 student student 4096 .bashrc',
                                        },
                                      ],
                                      solution: 'ls -la',
                                    };
                                  }
                                  const n = [...course.modules];
                                  (n[mIdx].lessons[lIdx].steps[sIdx] as any).blocks.push(newBlock);
                                  setCourse({ ...course, modules: n });
                                }}>+ {t}</Button>
                              ))}
                            </div>
                          </div>
                        )}

                        {step.type === 'quiz' && (
                          <QuizEditor
                            quiz={step.quiz}
                            onChange={(newQ) => { const n = [...course.modules]; (n[mIdx].lessons[lIdx].steps[sIdx] as any).quiz = newQ; setCourse({ ...course, modules: n }); }}
                          />
                        )}
                      </>
                    )}
                  </div>
                ))}

                {!previewMode && (
                  <div className="flex gap-2 mt-2">
                    <Button variant="outline" size="sm" onClick={() => addStep(mIdx, lIdx, 'theory')}>+ Теория</Button>
                    <Button variant="outline" size="sm" onClick={() => addStep(mIdx, lIdx, 'quiz')}>+ Тест</Button>
                  </div>
                )}
              </div>
            ))}
            {!previewMode && <Button variant="secondary" size="sm" onClick={() => addLesson(mIdx)}>+ Добавить урок</Button>}
          </div>
        ))}
        {!previewMode && <Button onClick={addModule} className="w-full gap-2" variant="outline"><Plus className="h-4 w-4" /> Добавить модуль</Button>}
      </main>
    </div>
  );
}