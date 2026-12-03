import { z } from 'zod';
import type { ProgressState } from './progress';
import { progressStateSchema, stripDangerousKeys } from './progress-schema';

const APP_ID = 'dev-academy';
const FORMAT_VERSION = 1;

const exportFileSchema = z.object({
  app: z.literal(APP_ID, {
    message: `не тот файл: ожидается "${APP_ID}"`,
  }),
  version: z.literal(FORMAT_VERSION, {
    message: `неподдерживаемая версия формата (ожидается ${FORMAT_VERSION})`,
  }),
  exported_at: z.string(),
  progress: progressStateSchema,
});

export type ExportFile = z.infer<typeof exportFileSchema>;

/** Сериализует состояние в строку JSON для скачивания. */
export function serializeProgress(state: ProgressState): string {
  const data: ExportFile = {
    app: APP_ID,
    version: FORMAT_VERSION,
    exported_at: new Date().toISOString(),
    progress: state,
  };
  return JSON.stringify(data, null, 2);
}

/** Парсит JSON и возвращает весь файл, включая метаданные. */
export function parseProgressFile(raw: string): ExportFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('файл не является корректным JSON');
  }

  const result = exportFileSchema.safeParse(parsed);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue.path.length > 0 ? issue.path.join('.') : '(корень)';
    throw new Error(`${path}: ${issue.message}`);
  }

  return result.data;
}

/** Парсит JSON и возвращает только состояние прогресса. */
export function parseProgressJson(raw: string): ProgressState {
  return parseProgressFile(raw).progress;
}

interface CourseProgressIndex {
  lessons: Set<string>;
  steps: Set<string>;
}

const courseIndexCache = new Map<string, CourseProgressIndex | null>();

async function getCourseIndex(slug: string): Promise<CourseProgressIndex | null> {
  if (courseIndexCache.has(slug)) return courseIndexCache.get(slug) ?? null;
  // Полный контент нужен только при импорте прогресса — не тянем его на старте.
  const { getCourse } = await import('@/data');
  const course = getCourse(slug);
  if (!course) {
    courseIndexCache.set(slug, null);
    return null;
  }
  const lessons = new Set<string>();
  const steps = new Set<string>();
  for (const module of course.modules) {
    for (const lesson of module.lessons) {
      lessons.add(lesson.id);
      for (const step of lesson.steps) steps.add(step.id);
    }
  }
  const index = { lessons, steps };
  courseIndexCache.set(slug, index);
  return index;
}

async function isValidKey(key: string, kind: 'lesson' | 'step'): Promise<boolean> {
  const sep = key.indexOf(':');
  if (sep <= 0 || sep === key.length - 1) return false;
  const slug = key.slice(0, sep);
  const id = key.slice(sep + 1);
  const index = await getCourseIndex(slug);
  if (!index) return false;
  return kind === 'lesson' ? index.lessons.has(id) : index.steps.has(id);
}

async function filterValidKeys<T>(
  record: Record<string, T>,
  kind: 'lesson' | 'step',
): Promise<Record<string, T>> {
  const result: Record<string, T> = {};
  for (const [key, value] of Object.entries(record)) {
    if (await isValidKey(key, kind)) result[key] = value;
  }
  return result;
}

/**
 * Чистит импортируемое состояние прогресса: оставляет только ключи
 * существующих курсов/уроков/шагов, убирает опасные ключи и чинит
 * lastVisited (курс/урок удалён, stepIndex вне диапазона).
 */
export async function sanitizeProgressState(state: ProgressState): Promise<ProgressState> {
  const cleaned = stripDangerousKeys(state);
  const { getCourse, findLesson } = await import('@/data');

  const lastVisited: ProgressState['lastVisited'] = {};
  for (const [slug, visit] of Object.entries(cleaned.lastVisited)) {
    const course = getCourse(slug);
    if (!course) continue;
    const found = findLesson(course, visit.lessonId);
    if (!found) continue;
    const maxIndex = Math.max(0, found.lesson.steps.length - 1);
    lastVisited[slug] = { ...visit, stepIndex: Math.min(visit.stepIndex, maxIndex) };
  }

  return {
    done: await filterValidKeys(cleaned.done, 'step'),
    lastVisited,
    quizResults: await filterValidKeys(cleaned.quizResults, 'step'),
    bookmarks: await filterValidKeys(cleaned.bookmarks, 'lesson'),
    notes: await filterValidKeys(cleaned.notes, 'step'),
    srs: await filterValidKeys(cleaned.srs, 'step'),
  };
}

/** Скачивает JSON как файл через Blob. */
export function downloadJson(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Имя файла с локальной датой и временем: dev-academy-progress-2025-11-01_14-30-45.json */
export function progressFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  const ss = pad2(date.getSeconds());
  return `dev-academy-progress-${y}-${m}-${d}_${hh}-${mm}-${ss}.json`;
}

/** Форматирует ISO-timestamp в читаемый вид: 2025-11-01 14:30 */
export function formatExportedAt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  } catch {
    return iso;
  }
}

export interface NotesExportResult {
  markdown: string;
  count: number;
}

/** Собирает все заметки в Markdown, сгруппированные по курсам. */
export async function exportNotesMarkdown(state: ProgressState): Promise<NotesExportResult> {
  const { getCourse } = await import('@/data');
  interface NoteEntry {
    courseTitle: string;
    lessonTitle: string;
    stepTitle: string;
    note: string;
    sortKey: string;
  }

  const entries: NoteEntry[] = [];

  for (const [key, text] of Object.entries(state.notes)) {
    const trimmed = text.trim();
    if (!trimmed) continue;
    const sep = key.indexOf(':');
    if (sep === -1) continue;
    const slug = key.slice(0, sep);
    const stepId = key.slice(sep + 1);
    const course = getCourse(slug);

    let lessonTitle = '';
    let stepTitle = '';
    if (course) {
      for (const m of course.modules) {
        for (const l of m.lessons) {
          const s = l.steps.find((st) => st.id === stepId);
          if (s) {
            lessonTitle = l.title;
            stepTitle = s.title;
            break;
          }
        }
        if (lessonTitle) break;
      }
    }

    // Заметку не выбрасываем, даже если курс/шаг удалён: иначе пользователь
    // молча теряет текст при экспорте.
    const courseTitle = course ? course.title : 'Без курса';
    entries.push({
      courseTitle,
      lessonTitle,
      stepTitle: stepTitle || stepId,
      note: trimmed,
      sortKey: `${courseTitle}|${lessonTitle}|${stepId}`,
    });
  }

  entries.sort((a, b) => a.sortKey.localeCompare(b.sortKey, 'ru'));

  if (entries.length === 0) {
    return { markdown: '', count: 0 };
  }

  const now = new Date();
  const lines: string[] = [];
  lines.push('# Заметки DevAcademy');
  lines.push('');
  lines.push(`Экспортировано: ${now.toLocaleString('ru-RU')}`);
  lines.push(`Всего заметок: ${entries.length}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  let lastCourse = '';
  let lastLesson = '';
  for (const e of entries) {
    if (e.courseTitle !== lastCourse) {
      lines.push(`## ${e.courseTitle}`);
      lines.push('');
      lastCourse = e.courseTitle;
      lastLesson = '';
    }
    if (e.lessonTitle && e.lessonTitle !== lastLesson) {
      lines.push(`### ${e.lessonTitle}`);
      lines.push('');
      lastLesson = e.lessonTitle;
    }
    lines.push(`**${e.stepTitle}**`);
    lines.push('');
    lines.push(e.note);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return { markdown: lines.join('\n'), count: entries.length };
}

/** Имя файла заметок: dev-academy-notes-2025-11-04_14-30-45.md */
export function notesFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  const ss = pad2(date.getSeconds());
  return `dev-academy-notes-${y}-${m}-${d}_${hh}-${mm}-${ss}.md`;
}

/** Скачать произвольный текст как файл. */
export function downloadText(content: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}