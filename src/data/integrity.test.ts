import { describe, it, expect } from 'vitest';
import { courses } from './index';
import { courseCategory } from './categories';
import { tracks } from './tracks';
import { validateAllCourses } from './validate';
import type { Course } from './types';

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const v of values) {
    if (seen.has(v)) dups.add(v);
    seen.add(v);
  }
  return [...dups];
}

describe('целостность контента', () => {
  it('все базовые курсы проходят валидацию', () => {
    expect(() => validateAllCourses(courses)).not.toThrow();
  });

  it('slug курсов уникальны', () => {
    const slugs = courses.map((c) => c.slug);
    expect(duplicates(slugs)).toEqual([]);
  });

  it('module.id, lesson.id и step.id уникальны в пределах каждого курса', () => {
    const problems: string[] = [];
    for (const course of courses) {
      const moduleIds = course.modules.map((m) => m.id);
      const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
      const stepIds = course.modules.flatMap((m) => m.lessons.flatMap((l) => l.steps.map((s) => s.id)));

      for (const id of duplicates(moduleIds)) problems.push(`${course.slug}: module.id «${id}» повторяется`);
      for (const id of duplicates(lessonIds)) problems.push(`${course.slug}: lesson.id «${id}» повторяется`);
      for (const id of duplicates(stepIds)) problems.push(`${course.slug}: step.id «${id}» повторяется`);
    }
    expect(problems).toEqual([]);
  });

  it('у каждого курса в каталоге есть категория', () => {
    const missing = courses.filter((c) => !courseCategory[c.slug]).map((c) => c.slug);
    expect(missing).toEqual([]);
  });

  it('треки ссылаются только на существующие курсы', () => {
    const slugs = new Set(courses.map((c) => c.slug));
    const missing: string[] = [];
    for (const track of tracks) {
      for (const tc of track.courses) {
        if (!slugs.has(tc.slug)) missing.push(`${track.slug}: ${tc.slug}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('у всех шагов теории есть хотя бы один блок', () => {
    const empty: string[] = [];
    for (const course of courses) {
      for (const module of course.modules) {
        for (const lesson of module.lessons) {
          for (const step of lesson.steps) {
            if (step.type === 'theory' && step.blocks.length === 0) {
              empty.push(`${course.slug}/${lesson.id}/${step.id}`);
            }
          }
        }
      }
    }
    expect(empty).toEqual([]);
  });
});

describe('validateAllCourses ловит дубли ID', () => {
  function cloneCourse(slug: string): Course {
    const found = courses.find((c) => c.slug === slug);
    if (!found) throw new Error(`Курс ${slug} не найден`);
    return JSON.parse(JSON.stringify(found)) as Course;
  }

  it('падает на дубле step.id внутри курса (разные уроки)', () => {
    const course = cloneCourse('python-basics');
    const duplicateStep = JSON.parse(
      JSON.stringify(course.modules[0].lessons[0].steps[0]),
    ) as Course['modules'][number]['lessons'][number]['steps'][number];
    course.modules[0].lessons[1].steps.push(duplicateStep);

    expect(() => validateAllCourses([course])).toThrow(/step\.id/);
  });

  it('падает на дубле lesson.id внутри курса (разные модули)', () => {
    const course = cloneCourse('python-basics');
    if (course.modules.length < 2) throw new Error('Нужен курс с двумя модулями');
    const duplicateLesson = JSON.parse(
      JSON.stringify(course.modules[0].lessons[0]),
    ) as Course['modules'][number]['lessons'][number];
    course.modules[1].lessons.push(duplicateLesson);

    expect(() => validateAllCourses([course])).toThrow(/lesson\.id/);
  });

  it('падает на дубле slug между курсами', () => {
    const first = cloneCourse('python-basics');
    const second = cloneCourse('python-basics');
    expect(() => validateAllCourses([first, second])).toThrow(/Дубли slug/);
  });
});
