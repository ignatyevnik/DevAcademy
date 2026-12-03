import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QuizEditor } from './QuizEditor';
import { courseSchema } from '@/data/schemas';
import type { Course, MultipleQuiz, Quiz, SingleQuiz, SortingQuiz, TableQuiz } from '@/data/types';

/** Управляемая обёртка: компонент — controlled, поэтому храним quiz в state. */
function Harness({ initial, onChange }: { initial: Quiz; onChange: (q: Quiz) => void }) {
  const [quiz, setQuiz] = useState<Quiz>(initial);
  return (
    <QuizEditor
      quiz={quiz}
      onChange={(q) => {
        onChange(q);
        setQuiz(q);
      }}
    />
  );
}

function lastChange(spy: ReturnType<typeof vi.fn>): Quiz {
  const calls = spy.mock.calls;
  return calls[calls.length - 1][0] as Quiz;
}

/** Минимальный курс, чтобы проверить квиз настоящей courseSchema. */
function makeCourseWithQuiz(quiz: Quiz): Course {
  return {
    slug: 'test-course',
    title: 'Тестовый курс',
    subtitle: 'Проверка схемы',
    description: 'Курс-заглушка для теста схемы квиза',
    level: 'Новичок',
    tags: ['тест'],
    accent: '#2c9e66',
    icon: 'flask',
    modules: [
      {
        id: 'm1',
        title: 'Модуль',
        lessons: [
          {
            id: 'l1',
            title: 'Урок',
            minutes: 5,
            steps: [{ id: 's1', title: 'Шаг', type: 'quiz', quiz }],
          },
        ],
      },
    ],
    outcomes: ['уметь'],
    requirements: ['знать'],
  };
}

const singleQuiz: SingleQuiz = {
  kind: 'single',
  question: 'Столица Франции?',
  explanation: 'Париж.',
  options: [{ id: 'a', text: 'Париж' }, { id: 'b', text: 'Лион' }],
  correct: ['a'],
};

describe('QuizEditor — варианты ответа', () => {
  it('после удаления варианта новый получает уникальный id, а не id удалённого', () => {
    const onChange = vi.fn();
    const initial: MultipleQuiz = {
      kind: 'multiple',
      question: 'Выберите чётные',
      explanation: 'Чётные делятся на 2.',
      options: [
        { id: 'a', text: '2' },
        { id: 'b', text: '3' },
        { id: 'c', text: '4' },
      ],
      correct: ['a'],
    };
    render(<Harness initial={initial} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText('Удалить вариант b'));
    expect((lastChange(onChange) as MultipleQuiz).options.map((o) => o.id)).toEqual(['a', 'c']);

    fireEvent.click(screen.getByRole('button', { name: /Добавить вариант/ }));

    const result = lastChange(onChange) as MultipleQuiz;
    const ids = result.options.map((o) => o.id);
    expect(ids).toEqual(['a', 'c', 'b']);
    expect(new Set(ids).size).toBe(ids.length);
    // correct по-прежнему ссылается только на существующие варианты
    expect(result.correct).toEqual(['a']);

    // заполняем текст нового варианта — теперь тест валиден по схеме
    fireEvent.change(screen.getByLabelText('Текст варианта 3'), { target: { value: '6' } });
    const filled = lastChange(onChange) as MultipleQuiz;
    expect(filled.options.map((o) => o.text)).toEqual(['2', '4', '6']);
    expect(courseSchema.safeParse(makeCourseWithQuiz(filled)).success).toBe(true);
  });

  it('не мутирует объекты quiz из props', () => {
    const onChange = vi.fn();
    const initial: MultipleQuiz = {
      kind: 'multiple',
      question: 'Вопрос',
      explanation: 'Объяснение.',
      options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }],
      correct: ['a'],
    };
    const snapshot = JSON.stringify(initial);
    render(<Harness initial={initial} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Текст варианта 1'), { target: { value: 'Новый текст' } });
    fireEvent.change(screen.getByLabelText('id варианта 2'), { target: { value: 'z' } });

    const result = lastChange(onChange) as MultipleQuiz;
    expect(result.options[1]).toEqual({ id: 'z', text: 'B' });
    // исходные объекты не изменились
    expect(JSON.stringify(initial)).toBe(snapshot);
    expect(result.options[0]).not.toBe(initial.options[0]);
    // переименование id обновляет correct
    expect(result.correct).toEqual(['a']);
  });

  it('при удалении отмеченного варианта в single переносит отметку на оставшийся', () => {
    const onChange = vi.fn();
    render(<Harness initial={singleQuiz} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText('Удалить вариант a'));

    const result = lastChange(onChange) as SingleQuiz;
    expect(result.options.map((o) => o.id)).toEqual(['b']);
    expect(result.correct).toEqual(['b']);
  });
});

describe('QuizEditor — дефолты при смене типа', () => {
  it('multiple по умолчанию валиден: correct не пуст и проходит courseSchema', () => {
    const onChange = vi.fn();
    render(<Harness initial={singleQuiz} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Тип теста'), { target: { value: 'multiple' } });

    const result = lastChange(onChange) as MultipleQuiz;
    expect(result.kind).toBe('multiple');
    expect(result.question).toBe('Столица Франции?');
    expect(result.explanation).toBe('Париж.');
    expect(result.correct.length).toBeGreaterThanOrEqual(1);
    expect(result.correct.every((c) => result.options.some((o) => o.id === c))).toBe(true);

    const parsed = courseSchema.safeParse(makeCourseWithQuiz(result));
    expect(parsed.success ? [] : parsed.error.issues).toEqual([]);
  });

  it('code по умолчанию требует непустой код и подсказывает заменить правило', () => {
    const onChange = vi.fn();
    render(<Harness initial={singleQuiz} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Тип теста'), { target: { value: 'code' } });

    const result = lastChange(onChange) as Extract<Quiz, { kind: 'code' }>;
    expect(result.mustInclude).toHaveLength(1);
    const [rule] = result.mustInclude;
    expect(rule.message).toBe('Код не должен быть пустым');
    // демо-паттерн не пропускает пустую строку, но пропускает любой код
    expect(new RegExp(rule.pattern).test('')).toBe(false);
    expect(new RegExp(rule.pattern).test('print(1)')).toBe(true);
    expect(courseSchema.safeParse(makeCourseWithQuiz(result)).success).toBe(true);
    // автору явно сказано, что правило нужно заменить
    expect(screen.getByText(/демонстрационное правило/i)).toBeTruthy();
  });
});

describe('QuizEditor — таблица', () => {
  it('строка с двоеточием внутри не обрезается', () => {
    const onChange = vi.fn();
    const initial: TableQuiz = {
      kind: 'table',
      question: 'Заполните таблицу',
      explanation: 'Так принято.',
      columns: ['Да', 'Нет'],
      rows: [{ label: 'Строка', correct: ['Да'] }],
    };
    render(<Harness initial={initial} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Строки таблицы'), {
      target: { value: 'Сайт: https://example.com:8080\nВремя: 12:30' },
    });

    const result = lastChange(onChange) as TableQuiz;
    expect(result.rows).toEqual([
      { label: 'Сайт', correct: ['https://example.com:8080'] },
      { label: 'Время', correct: ['12:30'] },
    ]);
  });
});

describe('QuizEditor — сортировка', () => {
  it('items и correct обновляются согласованно и не делят один массив', () => {
    const onChange = vi.fn();
    const initial: SortingQuiz = {
      kind: 'sorting',
      question: 'Поставьте по порядку',
      explanation: 'Порядок такой.',
      items: ['А', 'Б', 'В'],
      correct: ['А', 'Б', 'В'],
    };
    render(<Harness initial={initial} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Элементы в правильном порядке'), {
      target: { value: 'Б\nА\nВ' },
    });

    const result = lastChange(onChange) as SortingQuiz;
    expect(result.correct).toEqual(['Б', 'А', 'В']);
    expect(result.items).toEqual(['Б', 'А', 'В']);
    expect(result.items).not.toBe(result.correct);
    expect(courseSchema.safeParse(makeCourseWithQuiz(result)).success).toBe(true);
  });
});
