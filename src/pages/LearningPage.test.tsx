import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import LearningPage from './LearningPage';

const mocks = vi.hoisted(() => {
  const courses = [
    {
      slug: 'java-from-zero',
      title: 'Java с нуля',
      subtitle: 'Базовый курс Java',
      description: '',
      level: 'Новичок',
      tags: ['Java'],
      accent: '#E76F00',
      icon: 'java',
      lessons: 25,
      steps: 125,
      minutes: 653,
    },
    {
      slug: 'java-spring',
      title: 'Java Spring',
      subtitle: 'Spring Boot',
      description: '',
      level: 'Средний',
      tags: ['Java'],
      accent: '#E76F00',
      icon: 'java',
      lessons: 24,
      steps: 120,
      minutes: 815,
    },
    {
      slug: 'application-security',
      title: 'Application Security',
      subtitle: 'DevSecOps',
      description: '',
      level: 'Средний',
      tags: ['Security'],
      accent: '#16A34A',
      icon: 'security',
      lessons: 24,
      steps: 120,
      minutes: 645,
    },
  ];

  const progress: Record<string, { done: number; total: number; pct: number }> = {
    'java-from-zero': { done: 5, total: 125, pct: 4 },
    'java-spring': { done: 0, total: 120, pct: 0 },
    'application-security': { done: 120, total: 120, pct: 100 },
  };

  const lastVisited: Record<string, { lessonId: string; stepIndex: number; ts: number }> = {
    'java-from-zero': { lessonId: 'java-from-zero-l1', stepIndex: 2, ts: 1000 },
  };

  return { courses, progress, lastVisited };
});

vi.mock('@/components/Header', () => ({ Header: () => null }));

vi.mock('@/lib/progress', () => ({
  useProgress: () => ({
    state: { lastVisited: mocks.lastVisited },
    courseProgress: (slug: string) => mocks.progress[slug] ?? { done: 0, total: 1, pct: 0 },
    totalStats: () => ({ started: 1, donePct: 4 }),
  }),
}));

vi.mock('@/data/catalog', () => ({
  getCatalog: () => mocks.courses,
}));

vi.mock('@/data', () => ({
  getCourse: (slug: string) => ({
    slug,
    modules: [
      {
        id: 'module-1',
        title: 'Модуль',
        lessons: [{ id: `${slug}-l1`, title: 'Первый урок', minutes: 5, steps: [] }],
      },
    ],
  }),
  findLesson: (course: { slug: string }, lessonId: string) =>
    lessonId === `${course.slug}-l1`
      ? {
          module: { id: 'module-1', title: 'Модуль', lessons: [] },
          lesson: { id: lessonId, title: 'Последний урок', minutes: 5, steps: [] },
        }
      : null,
}));

describe('LearningPage', () => {
  it('показывает только начатые курсы и ведёт к последнему уроку', () => {
    render(
      <MemoryRouter initialEntries={['/learning']}>
        <LearningPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Моё обучение' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Java с нуля' })).toHaveAttribute(
      'href',
      '/course/java-from-zero',
    );
    expect(screen.getByRole('link', { name: 'Продолжить' })).toHaveAttribute(
      'href',
      '/course/java-from-zero/lesson/java-from-zero-l1?step=2',
    );
    expect(screen.getByText('Последний урок: Последний урок')).toBeInTheDocument();
    expect(screen.getByText('В процессе: 1')).toBeInTheDocument();

    expect(screen.queryByText('Java Spring')).not.toBeInTheDocument();
    expect(screen.queryByText('Application Security')).not.toBeInTheDocument();
  });
});
