import { describe, it, expect, vi } from 'vitest';
import { searchContent } from './search';

const { mockCourses } = vi.hoisted(() => ({
  mockCourses: [
    {
      slug: 'test-course',
      title: 'Тестовый курс',
      subtitle: '',
      description: '',
      level: 'Новичок',
      tags: [],
      accent: '#000',
      icon: 'python',
      outcomes: [],
      requirements: [],
      modules: [
        {
          id: 'mod-1',
          title: 'Модуль 1',
          lessons: [
            {
              id: 'les-1',
              title: 'Урок про Docker',
              minutes: 10,
              steps: [
                {
                  id: 'step-1',
                  title: 'Теория',
                  type: 'theory',
                  blocks: [
                    {
                      type: 'p',
                      text: 'Docker — это платформа контейнеризации.',
                    },
                  ],
                },
                {
                  id: 'step-2',
                  title: 'Квиз',
                  type: 'quiz',
                  quiz: {
                    kind: 'single',
                    question: 'Что такое Docker?',
                    options: [
                      { id: 'a', text: 'Платформа контейнеризации' },
                      { id: 'b', text: 'База данных' },
                    ],
                    correct: ['a'],
                    explanation: '',
                  },
                },
                {
                  id: 'step-3',
                  title: 'Терминал: git',
                  type: 'theory',
                  blocks: [
                    {
                      type: 'terminal',
                      terminal: {
                        task: 'Создайте резервную копию ветки',
                        solution: 'git branch backup',
                        commands: [
                          {
                            instruction: 'Сначала создайте отдельную ветку',
                            acceptedPatterns: ['^git branch backup$'],
                          },
                        ],
                      },
                    },
                  ],
                },
                {
                  id: 'step-4',
                  title: 'Диаграмма',
                  type: 'theory',
                  blocks: [
                    {
                      type: 'mermaid',
                      code: 'graph TD; A[Клиент]-->B[Сервер];',
                      caption: 'Схема взаимодействия',
                    },
                  ],
                },
                {
                  id: 'step-5',
                  title: 'Картинка',
                  type: 'theory',
                  blocks: [
                    {
                      type: 'image',
                      src: '/img/architecture.png',
                      alt: 'Архитектура приложения',
                      caption: 'Слои системы',
                    },
                  ],
                },
                {
                  id: 'step-6',
                  title: 'Таблица',
                  type: 'quiz',
                  quiz: {
                    kind: 'table',
                    question: 'Отметьте свойства протоколов',
                    columns: ['Синхронный', 'Асинхронный'],
                    rows: [{ label: 'HTTP-запрос', correct: ['Синхронный'] }],
                    explanation: '',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      slug: 'docker-course',
      title: 'Docker: основы',
      subtitle: '',
      description: '',
      level: 'Новичок',
      tags: ['Docker'],
      accent: '#000',
      icon: 'docker',
      outcomes: [],
      requirements: [],
      modules: [
        {
          id: 'mod-2',
          title: 'Контейнеры',
          lessons: [
            {
              id: 'les-2',
              title: 'Контейнеры',
              minutes: 10,
              steps: [
                {
                  id: 'step-2-1',
                  title: 'Что такое Docker',
                  type: 'theory',
                  blocks: [{ type: 'p', text: 'Docker запускает контейнеры.' }],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}));

vi.mock('@/data', () => ({
  courses: mockCourses,
}));

describe('searchContent', () => {
  it('возвращает пустой массив для запроса короче 2 символов', () => {
    expect(searchContent('')).toEqual([]);
    expect(searchContent('a')).toEqual([]);
  });

  it('находит совпадение в тексте теории', () => {
    const results = searchContent('контейнеризации');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].matchType).toBe('theory');
    expect(results[0].courseSlug).toBe('test-course');
  });

  it('находит совпадение в квизе', () => {
    const results = searchContent('Docker');
    const quizResult = results.find((r) => r.matchType === 'quiz');
    expect(quizResult).toBeDefined();
    expect(quizResult?.lessonTitle).toBe('Урок про Docker');
  });

  it('находит совпадение по заголовку урока', () => {
    const results = searchContent('урок');
    const titleResult = results.find((r) => r.matchType === 'title');
    expect(titleResult).toBeDefined();
    expect(titleResult?.stepIndex).toBe(0);
  });

  it('ставит совпадение в названии курса выше упоминания в тексте', () => {
    const results = searchContent('Docker');
    expect(results[0].courseSlug).toBe('docker-course');
  });

  it('возвращает не более 30 результатов', () => {
    const results = searchContent('Docker');
    expect(results.length).toBeLessThanOrEqual(30);
  });

  it('находит terminal-задание по слову из task', () => {
    const results = searchContent('резервную');
    const terminalResult = results.find((r) => r.stepTitle === 'Терминал: git');
    expect(terminalResult).toBeDefined();
    expect(terminalResult?.matchType).toBe('theory');
  });

  it('находит terminal-задание по instruction/acceptedPatterns', () => {
    expect(
      searchContent('отдельную ветку').some((r) => r.stepTitle === 'Терминал: git'),
    ).toBe(true);
    expect(
      searchContent('git branch backup').some((r) => r.stepTitle === 'Терминал: git'),
    ).toBe(true);
  });

  it('находит mermaid по подписи', () => {
    const results = searchContent('взаимодействия');
    expect(results.some((r) => r.stepTitle === 'Диаграмма')).toBe(true);
  });

  it('находит mermaid по коду диаграммы', () => {
    const results = searchContent('Клиент');
    expect(results.some((r) => r.stepTitle === 'Диаграмма')).toBe(true);
  });

  it('находит изображение по alt и подписи', () => {
    expect(
      searchContent('архитектура').some((r) => r.stepTitle === 'Картинка'),
    ).toBe(true);
    expect(
      searchContent('слои системы').some((r) => r.stepTitle === 'Картинка'),
    ).toBe(true);
  });

  it('находит table-квиз по слову из columns', () => {
    const results = searchContent('асинхронный');
    const tableResult = results.find((r) => r.stepTitle === 'Таблица');
    expect(tableResult).toBeDefined();
    expect(tableResult?.matchType).toBe('quiz');
  });

  it('находит table-квиз по label и correct', () => {
    expect(
      searchContent('http-запрос').some((r) => r.stepTitle === 'Таблица'),
    ).toBe(true);
    expect(
      searchContent('синхронный').some((r) => r.stepTitle === 'Таблица'),
    ).toBe(true);
  });

  it('новые поля terminal/mermaid/table попадают в непустой сниппет', () => {
    const cases: [string, string][] = [
      ['резервную', 'Терминал: git'],
      ['отдельную ветку', 'Терминал: git'],
      ['взаимодействия', 'Диаграмма'],
      ['Клиент', 'Диаграмма'],
      ['асинхронный', 'Таблица'],
      ['http-запрос', 'Таблица'],
    ];

    for (const [query, stepTitle] of cases) {
      const result = searchContent(query).find((r) => r.stepTitle === stepTitle);
      expect(result, `нет результата для «${query}»`).toBeDefined();
      expect(result?.snippet.trim().length).toBeGreaterThan(0);
      // Сниппет строится вокруг совпадения, поэтому найденное слово в нём есть.
      expect(result?.snippet.toLowerCase()).toContain(query.toLowerCase());
    }
  });
});