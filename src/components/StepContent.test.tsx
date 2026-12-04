import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuizView, TextBlocks } from './StepContent';
import { ProgressProvider } from '@/lib/progress';
import { ExamModeProvider } from '@/lib/exam-mode';
import type { ClozeQuiz, Step } from '@/data';

const singleStep: Step = {
  id: 'q-single-1',
  title: 'Проверь себя',
  type: 'quiz',
  quiz: {
    kind: 'single',
    question: 'Сколько будет 2 + 2?',
    options: [
      { id: 'a', text: 'Три' },
      { id: 'b', text: 'Четыре' },
    ],
    correct: ['b'],
    explanation: 'ПРАВИЛЬНО: четыре',
  },
};

const fillStep: Step = {
  id: 'q-fill-1',
  title: 'Проверь себя',
  type: 'quiz',
  quiz: {
    kind: 'fill',
    question: 'Введите слово «расчёт»',
    accepted: ['расчета'],
    explanation: 'Нормализация должна засчитать «расчёта».',
  },
};

const sortingStep: Step = {
  id: 'q-sorting-1',
  title: 'Проверь себя',
  type: 'quiz',
  quiz: {
    kind: 'sorting',
    question: 'Расставьте по порядку',
    items: ['Первый', 'Второй', 'Третий'],
    correct: ['Первый', 'Второй', 'Третий'],
    explanation: 'Порядок: 1, 2, 3.',
  },
};

const matchingStep: Step = {
  id: 'q-matching-1',
  title: 'Проверь себя',
  type: 'quiz',
  quiz: {
    kind: 'matching',
    question: 'Сопоставьте',
    pairs: [
      { left: 'A', right: 'Один' },
      { left: 'B', right: 'Два' },
      { left: 'C', right: 'Три' },
    ],
    explanation: 'A→1, B→2, C→3.',
  },
};

function makeClozeStep(id: string, blanks: number): Extract<Step, { type: 'quiz' }> {
  return {
    id,
    title: 'Проверь себя',
    type: 'quiz',
    quiz: {
      kind: 'cloze',
      question: 'Заполните пропуски',
      text: Array.from({ length: blanks }, () => '____').join(' '),
      blanks: Array.from({ length: blanks }, () => ({ accepted: ['a'] })),
      explanation: 'Везде «a».',
    },
  };
}

function renderQuiz(step: Step, { exam = false }: { exam?: boolean } = {}) {
  const onResult = vi.fn();
  const quiz = <QuizView slug="test-course" step={step} onResult={onResult} />;
  render(
    <ProgressProvider>
      {exam ? <ExamModeProvider>{quiz}</ExamModeProvider> : quiz}
    </ProgressProvider>,
  );
  return { onResult };
}

describe('QuizView: режим экзамена', () => {
  it('фиксирует первый ответ и не показывает объяснение', () => {
    const { onResult } = renderQuiz(singleStep, { exam: true });

    fireEvent.click(screen.getByText('Три'));
    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith('fail');
    // Объяснение и правильный ответ в экзамене не раскрываются.
    expect(screen.queryByText('ПРАВИЛЬНО: четыре')).toBeNull();
    expect(screen.getByText('Ответ принят.')).toBeTruthy();
    // Повторная проверка заблокирована.
    const checkButton = screen.getByRole('button', { name: 'Проверить' }) as HTMLButtonElement;
    expect(checkButton.disabled).toBe(true);
  });

  it('не даёт переотвечать после первой попытки', () => {
    const { onResult } = renderQuiz(singleStep, { exam: true });

    fireEvent.click(screen.getByText('Три'));
    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    // Правильный вариант в exam-режиме уже недоступен для клика.
    fireEvent.click(screen.getByText('Четыре'));
    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith('fail');
  });
});

describe('QuizView: вне экзамена', () => {
  it('показывает объяснение после ответа', () => {
    renderQuiz(singleStep);

    fireEvent.click(screen.getByText('Четыре'));
    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    expect(screen.getByText('ПРАВИЛЬНО: четыре')).toBeTruthy();
  });

  it('нормализует ответ в fill-квизе (регистр, ё/е, пробелы)', () => {
    const { onResult } = renderQuiz(fillStep);

    fireEvent.change(screen.getByLabelText('Ответ'), { target: { value: '  Расчёта ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    expect(onResult).toHaveBeenCalledWith('ok');
  });

  it('перемешивает sorting: «Проверить» сразу после показа не даёт «ok»', () => {
    const { onResult } = renderQuiz(sortingStep);

    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    expect(onResult).toHaveBeenCalledWith('fail');
  });

  it('перемешивает matching: порядок правой колонки не совпадает с порядком пар', () => {
    renderQuiz(matchingStep);

    const selects = screen.getAllByRole('combobox');
    const values = Array.from(
      (selects[0] as HTMLSelectElement).options,
    )
      .map((o) => o.value)
      .filter(Boolean);

    expect(values).not.toEqual(['Один', 'Два', 'Три']);
  });

  it('растягивает пропуск под длинную подсказку', () => {
    const step = makeClozeStep('cloze-wide', 1);
    step.quiz = { ...step.quiz, blanks: [{ accepted: ['a'], hint: 'довольно длинная подсказка' }] } as ClozeQuiz;
    renderQuiz(step);

    const input = screen.getByLabelText('Пропуск 1');
    expect(input.style.width).toBe(`${'довольно длинная подсказка'.length + 1}ch`);
  });

  it('сбрасывает cloze при смене шага с другим числом пропусков', () => {
    const onResult = vi.fn();
    const first = makeClozeStep('cloze-1', 2);
    const second = makeClozeStep('cloze-2', 3);

    const { rerender } = render(
      <ProgressProvider>
        <QuizView slug="c" step={first} onResult={onResult} />
      </ProgressProvider>,
    );
    rerender(
      <ProgressProvider>
        <QuizView slug="c" step={second} onResult={onResult} />
      </ProgressProvider>,
    );

    const inputs = screen.getAllByLabelText(/Пропуск/);
    expect(inputs).toHaveLength(3);
    for (const input of inputs) {
      fireEvent.change(input, { target: { value: 'a' } });
    }
    fireEvent.click(screen.getByRole('button', { name: 'Проверить' }));

    expect(onResult).toHaveBeenCalledWith('ok');
  });
});

describe('TextBlocks', () => {
  it('рендерит видеоблок с постером и подписью', () => {
    const { container } = render(
      <TextBlocks
        blocks={[
          {
            type: 'video',
            src: '/videos/lesson.mp4',
            poster: '/images/poster.jpg',
            title: 'Демонстрация',
            caption: 'Подпись',
          },
        ]}
      />,
    );
    const video = container.querySelector('video');
    expect(video).toHaveAttribute('src', '/videos/lesson.mp4');
    expect(video).toHaveAttribute('poster', '/images/poster.jpg');
    expect(screen.getByText('Демонстрация')).toBeInTheDocument();
    expect(screen.getByText('Подпись')).toBeInTheDocument();
  });
});
