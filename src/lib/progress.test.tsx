import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ProgressProvider, PreviewProgressProvider, useProgress } from './progress';
import { useStreak } from './streak';
import type { ReactNode } from 'react';

function wrapper({ children }: { children: ReactNode }) {
  return <ProgressProvider>{children}</ProgressProvider>;
}

beforeEach(() => {
  localStorage.clear();
});

describe('ProgressProvider', () => {
  it('начальное состояние пустое', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    expect(result.current.state.done).toEqual({});
    expect(result.current.state.lastVisited).toEqual({});
    expect(result.current.state.quizResults).toEqual({});
  });

  it('completeStep добавляет шаг в done', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.completeStep('py', 'step-1'));
    expect(result.current.isStepDone('py', 'step-1')).toBe(true);
    expect(result.current.isStepDone('py', 'step-2')).toBe(false);
  });

  it('completeStep идемпотентен', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => {
      result.current.completeStep('py', 'step-1');
      result.current.completeStep('py', 'step-1');
    });
    expect(Object.keys(result.current.state.done)).toHaveLength(1);
  });

  it('setQuizResult не понижает ok → fail', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.setQuizResult('py', 's1', 'ok'));
    act(() => result.current.setQuizResult('py', 's1', 'fail'));
    expect(result.current.quizResult('py', 's1')).toBe('ok');
  });

  it('setQuizResult повышает fail → ok', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.setQuizResult('py', 's1', 'fail'));
    act(() => result.current.setQuizResult('py', 's1', 'ok'));
    expect(result.current.quizResult('py', 's1')).toBe('ok');
  });

  it('setQuizResult не понижает ok → partial', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.setQuizResult('py', 's1', 'ok'));
    act(() => result.current.setQuizResult('py', 's1', 'partial'));
    expect(result.current.quizResult('py', 's1')).toBe('ok');
  });

  it('visit сохраняет lastVisited с шагом', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.visit('py', 'lesson-1', 2));
    const last = result.current.state.lastVisited['py'];
    expect(last?.lessonId).toBe('lesson-1');
    expect(last?.stepIndex).toBe(2);
    expect(last?.ts).toBeGreaterThan(0);
  });

  it('resetCourse очищает только этот курс', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => {
      result.current.completeStep('py', 'step-1');
      result.current.completeStep('py', 'step-2');
      result.current.completeStep('qa', 'step-3');
    });
    act(() => result.current.resetCourse('py'));
    expect(result.current.isStepDone('py', 'step-1')).toBe(false);
    expect(result.current.isStepDone('py', 'step-2')).toBe(false);
    expect(result.current.isStepDone('qa', 'step-3')).toBe(true);
  });

  it('resetCourse очищает lastVisited, заметки, закладки и SRS курса', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => {
      result.current.completeStep('py', 'step-1');
      result.current.visit('py', 'lesson-1', 2);
      result.current.setNote('py', 'step-1', 'заметка');
      result.current.toggleBookmark('py', 'lesson-1');
      result.current.recordSrsAnswer('py', 'step-1', 'ok');
      result.current.completeStep('qa', 'step-3');
      result.current.visit('qa', 'lesson-2', 0);
    });
    act(() => result.current.resetCourse('py'));

    expect(result.current.state.lastVisited['py']).toBeUndefined();
    expect(result.current.getNote('py', 'step-1')).toBe('');
    expect(result.current.isBookmarked('py', 'lesson-1')).toBe(false);
    expect(result.current.state.srs['py:step-1']).toBeUndefined();
    // чужой курс не затронут
    expect(result.current.state.lastVisited['qa']?.lessonId).toBe('lesson-2');
  });

  it('сохраняет состояние в localStorage', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.completeStep('py', 'step-1'));
    const raw = localStorage.getItem('devlearn-progress-v1');
    expect(raw).toBeTruthy();
    const saved = JSON.parse(raw!);
    expect(saved.done['py:step-1']).toBe(true);
  });

  it('загружает состояние из localStorage при старте', () => {
    localStorage.setItem(
      'devlearn-progress-v1',
      JSON.stringify({
        done: { 'py:step-1': true },
        lastVisited: {},
        quizResults: {},
      }),
    );
    const { result } = renderHook(() => useProgress(), { wrapper });
    expect(result.current.isStepDone('py', 'step-1')).toBe(true);
  });

  it('устойчив к битому localStorage', () => {
    localStorage.setItem('devlearn-progress-v1', 'not a json {');
    const { result } = renderHook(() => useProgress(), { wrapper });
    expect(result.current.state.done).toEqual({});
  });

  it.skip('courseProgress возвращает корректные числа', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    const before = result.current.courseProgress('python-basics');
    expect(before.pct).toBe(0);
    expect(before.total).toBeGreaterThan(0);
  });

  it('toggleBookmark добавляет и удаляет закладку', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });

    act(() => result.current.toggleBookmark('py', 'lesson-1'));
    expect(result.current.isBookmarked('py', 'lesson-1')).toBe(true);

    act(() => result.current.toggleBookmark('py', 'lesson-1'));
    expect(result.current.isBookmarked('py', 'lesson-1')).toBe(false);
  });

  it('устойчив к битой форме localStorage (done: null)', () => {
    localStorage.setItem('devlearn-progress-v1', JSON.stringify({ done: null }));
    const { result } = renderHook(() => useProgress(), { wrapper });
    expect(result.current.state.done).toEqual({});
  });

  it('getNote стабилен между апдейтами состояния (черновик заметки не стирается)', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    const first = result.current.getNote;
    act(() => result.current.completeStep('py', 'step-1'));
    expect(result.current.getNote).toBe(first);
  });

  it('ограничивает длину заметки', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => result.current.setNote('py', 'step-1', 'x'.repeat(30_000)));
    expect(result.current.getNote('py', 'step-1').length).toBe(20_000);
  });

  it('подхватывает прогресс из другой вкладки через storage-событие', () => {
    const { result } = renderHook(() => useProgress(), { wrapper });
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'devlearn-progress-v1',
          newValue: JSON.stringify({
            done: { 'qa:step-x': true },
            lastVisited: {},
            quizResults: {},
          }),
        }),
      );
    });
    expect(result.current.isStepDone('qa', 'step-x')).toBe(true);
  });

  it('replaceState (импорт) не начисляет минуты активности', () => {
    const { result } = renderHook(
      () => ({ progress: useProgress(), streak: useStreak() }),
      { wrapper },
    );
    const before = result.current.streak.todayMinutes;

    act(() =>
      result.current.progress.replaceState({
        done: {
          'python-basics:py-l1-s1': true,
          'python-basics:py-l1-s2': true,
          'python-basics:py-l1-s3': true,
        },
        lastVisited: {},
        quizResults: {},
        bookmarks: {},
        notes: {},
        srs: {},
      }),
    );

    expect(result.current.streak.todayMinutes).toBe(before);
  });
});

describe('PreviewProgressProvider', () => {
  const previewWrapper = ({ children }: { children: ReactNode }) => (
    <PreviewProgressProvider>{children}</PreviewProgressProvider>
  );

  it('не пишет прогресс и не сохраняет его в localStorage', () => {
    const { result } = renderHook(() => useProgress(), { wrapper: previewWrapper });

    act(() => {
      result.current.completeStep('py', 'step-1');
      result.current.setQuizResult('py', 'step-1', 'ok');
      result.current.setNote('py', 'step-1', 'текст');
      result.current.toggleBookmark('py', 'lesson-1');
    });

    expect(result.current.isStepDone('py', 'step-1')).toBe(false);
    expect(result.current.quizResult('py', 'step-1')).toBeUndefined();
    expect(result.current.getNote('py', 'step-1')).toBe('');
    expect(result.current.isBookmarked('py', 'lesson-1')).toBe(false);
    expect(localStorage.getItem('devlearn-progress-v1')).toBeNull();
  });
});