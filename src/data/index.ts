import type { Course } from './types';
import { validateAllCourses } from './validate';
import { courseSchema } from './schemas';
import { notifyCatalogChanged } from './catalog-events';
import { CUSTOM_COURSES_STORAGE_KEY } from './catalog';

export { CUSTOM_COURSES_STORAGE_KEY };

/** Каркас не содержит встроенного контента. */
const baseCourses: Course[] = [];

export const baseSlugs = new Set(baseCourses.map((c) => c.slug));

function loadCustomCourses(): Course[] {
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: Course[] = [];
    for (const c of parsed) {
      const cleaned: Course = {
        ...c,
        modules: (c.modules || [])
          .map((m: any) => ({
            ...m,
            lessons: (m.lessons || []).filter((l: any) => l.steps && l.steps.length > 0),
          }))
          .filter((m: any) => m.lessons.length > 0),
      };

      if (cleaned.modules.length === 0) continue;

      const result = courseSchema.safeParse(cleaned);
      if (result.success) valid.push(result.data as Course);
      else console.warn('Пользовательский курс не прошёл валидацию:', result.error.issues);
    }

    const bySlug = new Map<string, Course>();
    for (const c of valid) bySlug.set(c.slug, c);
    return [...bySlug.values()];
  } catch {
    return [];
  }
}

function buildCourseList(custom: Course[]): { activeBase: Course[]; all: Course[] } {
  const customSlugs = new Set(custom.map((c) => c.slug));
  const activeBase = baseCourses.filter((c) => !customSlugs.has(c.slug));
  return { activeBase, all: [...activeBase, ...custom] };
}

export const courses: Course[] = [];

export {
  getCatalogVersion as getCoursesVersion,
  subscribeCatalog as subscribeCourses,
} from './catalog-events';

function applyCourseList(): void {
  const { activeBase, all } = buildCourseList(loadCustomCourses());
  courses.splice(0, courses.length, ...all);
  try {
    validateAllCourses(activeBase);
  } catch (error) {
    console.error('Ошибка валидации базовых курсов:', error);
  }
}

export function refreshCustomCourses(): void {
  applyCourseList();
  notifyCatalogChanged();
}

export function deleteCustomCourse(slug: string): boolean {
  if (baseSlugs.has(slug)) return false;
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    const existing: Course[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(existing)) return false;
    const updated = existing.filter((c) => c?.slug !== slug);
    if (updated.length === existing.length) return false;
    localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify(updated));
    refreshCustomCourses();
    return true;
  } catch {
    return false;
  }
}

applyCourseList();

export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export * from './types';
