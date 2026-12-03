import { describe, expect, it } from 'vitest';
import { courses } from './index';
import { baseCatalog, baseCatalogBySlug, getCourseMeta } from './catalog';

describe('метаданные каталога', () => {
  it('содержат все базовые курсы и совпадают по ключевым полям', () => {
    expect(baseCatalog).toHaveLength(courses.length);
    for (const course of courses) {
      const meta = baseCatalogBySlug.get(course.slug);
      expect(meta, `нет метаданных для ${course.slug}`).toBeTruthy();
      expect(meta!.title).toBe(course.title);
      expect(meta!.subtitle).toBe(course.subtitle);
      expect(meta!.level).toBe(course.level);
      expect(meta!.icon).toBe(course.icon);
      expect(meta!.tags).toEqual(course.tags);

      let lessons = 0;
      let steps = 0;
      let minutes = 0;
      for (const m of course.modules) {
        for (const l of m.lessons) {
          lessons++;
          steps += l.steps.length;
          minutes += l.minutes;
        }
      }
      expect(meta!.lessons).toBe(lessons);
      expect(meta!.steps).toBe(steps);
      expect(meta!.minutes).toBe(minutes);
      expect(getCourseMeta(course.slug)).toBe(meta);
    }
  });

  it('не содержит дублей slug', () => {
    const slugs = baseCatalog.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
