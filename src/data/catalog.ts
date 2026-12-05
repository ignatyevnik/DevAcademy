import type { CourseIcon } from './types';

export interface CourseMeta {
  slug: string;
  title: string;
  subtitle: string;
  description?: string;
  level: 'Новичок' | 'Средний' | 'Продвинутый';
  tags: string[];
  accent: string;
  icon: CourseIcon;
  lessons: number;
  steps: number;
  minutes: number;
}

/** В каркасе нет встроенных курсов: платформа пустая by design. */
export const baseCatalog: CourseMeta[] = [];

export const baseCatalogBySlug = new Map(baseCatalog.map((c) => [c.slug, c]));

export function getCourseMeta(slug: string): CourseMeta | undefined {
  return baseCatalogBySlug.get(slug);
}

export const CUSTOM_COURSES_STORAGE_KEY = 'uchebnik-online-custom-courses';

function readCustomMeta(): CourseMeta[] {
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: CourseMeta[] = [];
    for (const c of parsed) {
      if (!c || typeof c.slug !== 'string' || typeof c.title !== 'string') continue;
      let lessons = 0;
      let steps = 0;
      let minutes = 0;
      for (const m of c.modules ?? []) {
        for (const l of m.lessons ?? []) {
          lessons++;
          steps += l.steps?.length ?? 0;
          minutes += typeof l.minutes === 'number' ? l.minutes : 0;
        }
      }
      if (lessons === 0) continue;
      result.push({
        slug: c.slug,
        title: c.title,
        subtitle: typeof c.subtitle === 'string' ? c.subtitle : '',
        level: c.level ?? 'Новичок',
        tags: Array.isArray(c.tags) ? c.tags : [],
        accent: typeof c.accent === 'string' ? c.accent : '#0ea5e9',
        icon: c.icon ?? 'cs',
        lessons,
        steps,
        minutes,
      });
    }
    return result;
  } catch {
    return [];
  }
}

/** Лёгкие метаданные каталога: пустая база + пользовательские курсы. */
export function getCatalog(): CourseMeta[] {
  return readCustomMeta();
}

export function getCatalogMeta(slug: string): CourseMeta | undefined {
  return getCatalog().find((c) => c.slug === slug);
}
