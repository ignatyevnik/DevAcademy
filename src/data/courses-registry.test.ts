import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { Course } from './types';

const STORAGE_KEY = 'dev-academy-custom-courses';

async function importRegistry() {
  vi.resetModules();
  return import('./index');
}

function cloneCourse(slug: string, title: string): Course {
  const source = JSON.parse(
    // Минимальный валидный курс: один модуль, один урок, один шаг.
    JSON.stringify({
      slug,
      title,
      subtitle: 'Подзаголовок',
      description: 'Описание',
      level: 'Новичок',
      tags: ['Custom'],
      accent: '#4a90d9',
      icon: 'python',
      outcomes: ['Научиться'],
      requirements: ['Желание'],
      modules: [
        {
          id: `${slug}-m1`,
          title: 'Модуль',
          lessons: [
            {
              id: `${slug}-l1`,
              title: 'Урок',
              minutes: 10,
              steps: [
                {
                  id: `${slug}-l1-s1`,
                  title: 'Шаг',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Текст' }],
                },
                {
                  id: `${slug}-l1-s2`,
                  title: 'Шаг 2',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Текст 2' }],
                },
                {
                  id: `${slug}-l1-s3`,
                  title: 'Шаг 3',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Текст 3' }],
                },
                {
                  id: `${slug}-l1-s4`,
                  title: 'Шаг 4',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Текст 4' }],
                },
                {
                  id: `${slug}-l1-s5`,
                  title: 'Шаг 5',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Текст 5' }],
                },
              ],
            },
          ],
        },
      ],
    }),
  ) as Course;
  return source;
}

describe('реестр курсов', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('refreshCustomCourses добавляет кастомный курс и уведомляет подписчиков', async () => {
    const registry = await importRegistry();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([cloneCourse('my-test-course', 'Мой тестовый курс')]));

    expect(registry.getCourse('my-test-course')).toBeUndefined();

    const listener = vi.fn();
    const unsubscribe = registry.subscribeCourses(listener);
    registry.refreshCustomCourses();
    unsubscribe();

    expect(registry.getCourse('my-test-course')?.title).toBe('Мой тестовый курс');
    expect(listener).toHaveBeenCalledTimes(1);

    localStorage.clear();
    registry.refreshCustomCourses();
  });

  it('кастомная копия заменяет базовый курс с тем же slug', async () => {
    const registry = await importRegistry();
    const base = registry.getCourse('python-basics');
    expect(base).toBeTruthy();

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([cloneCourse('python-basics', 'Python: локальная версия')]),
    );
    registry.refreshCustomCourses();

    expect(registry.getCourse('python-basics')?.title).toBe('Python: локальная версия');
    expect(registry.courses.filter((c) => c.slug === 'python-basics')).toHaveLength(1);

    localStorage.clear();
    registry.refreshCustomCourses();
    expect(registry.getCourse('python-basics')?.title).toBe(base?.title);
  });

  it('version растёт при обновлении каталога', async () => {
    const registry = await importRegistry();
    const before = registry.getCoursesVersion();
    registry.refreshCustomCourses();
    expect(registry.getCoursesVersion()).toBe(before + 1);
  });
});
