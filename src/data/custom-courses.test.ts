import { beforeEach, describe, expect, it } from 'vitest';
import {
  baseSlugs,
  courses,
  CUSTOM_COURSES_STORAGE_KEY,
  deleteCustomCourse,
  refreshCustomCourses,
} from './index';

describe('удаление пользовательских курсов', () => {
  beforeEach(() => {
    localStorage.clear();
    refreshCustomCourses();
  });

  it('удаляет только созданный курс', () => {
    const source = courses.find((c) => c.slug === 'python-basics');
    if (!source) throw new Error('базовый курс не найден');
    const custom = {
      ...structuredClone(source),
      slug: 'my-custom-course',
      title: 'Мой курс',
    };
    localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify([custom]));
    refreshCustomCourses();

    expect(courses.some((c) => c.slug === 'my-custom-course')).toBe(true);
    expect(deleteCustomCourse('my-custom-course')).toBe(true);
    expect(courses.some((c) => c.slug === 'my-custom-course')).toBe(false);
  });

  it('не даёт удалить базовый курс', () => {
    expect(baseSlugs.size).toBeGreaterThan(0);
    expect(deleteCustomCourse('python-basics')).toBe(false);
  });
});
