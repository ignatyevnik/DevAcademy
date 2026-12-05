import { courses } from '@/data';
import type { TextBlock } from '@/data';

export interface SearchResult {
  courseSlug: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  stepIndex: number;
  stepTitle: string;
  snippet: string;
  matchType: 'theory' | 'quiz' | 'title';
}

type ScoredResult = SearchResult & { score: number };

/**
 * Релевантность важнее порядка курсов в каталоге: запрос «JavaScript»
 * должен вести в курс JavaScript, а не в случайное упоминание слова
 * в SQL-уроке. Совпадения в названии курса/урока/шага весят больше,
 * чем совпадения в тексте.
 */
function scoreResult(
  course: { title: string; tags: string[] },
  lesson: { title: string },
  step: { title: string },
  matchType: SearchResult['matchType'],
  text: string,
  q: string,
): number {
  const title = course.title.toLowerCase();
  const lessonTitle = lesson.title.toLowerCase();
  const stepTitle = step.title.toLowerCase();
  let score = 0;

  if (title === q) score += 2000;
  else if (title.startsWith(q)) score += 1200;
  else if (title.includes(q)) score += 900;

  if (lessonTitle === q) score += 700;
  else if (lessonTitle.includes(q)) score += 450;

  if (stepTitle === q) score += 500;
  else if (stepTitle.includes(q)) score += 300;

  if (course.tags.some((tag) => tag.toLowerCase().includes(q))) score += 250;
  if (matchType === 'title') score += 100;

  const occurrences = text.toLowerCase().split(q).length - 1;
  score += Math.min(occurrences, 10) * 10;

  return score;
}

/** Рекурсивно собирает весь текст из блоков теории */
function extractText(blocks: TextBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'p':
        case 'h3':
        case 'note':
          return b.text;
        case 'list':
          return b.items.join(' ');
        case 'code':
          return b.code;
        case 'sandbox':                                        // ← добавить
          return `${b.sandbox.task} ${b.sandbox.solution}`;
        case 'python':
          return `${b.python.task} ${b.python.solution}`;
        case 'runtime':
          return [
            b.runtime.task,
            b.runtime.solution,
            b.runtime.hint ?? '',
            ...b.runtime.tests.map((t) => `${t.name ?? ''} ${JSON.stringify(t.args)}`),
          ].join(' ');
        case 'js':
          return `${b.js.task} ${b.js.solution} ${b.js.expectedStdout} ${b.js.hint ?? ''}`;
        case 'c':
          return `${b.c.task} ${b.c.solution} ${b.c.expectedStdout}`;
        case 'csharp':
          return `${b.csharp.task} ${b.csharp.solution} ${b.csharp.expectedStdout}`;
        case 'table':
          return [...b.head, ...b.rows.flat()].join(' ');
        case 'image':
          return `${b.alt} ${b.caption ?? ''}`;
        case 'video':
          return `${b.title ?? ''} ${b.caption ?? ''}`;
        case 'mermaid':
          return `${b.code} ${b.caption ?? ''}`;
        case 'terminal': {
          // Индексируем задание, решение, подсказки и текст шагов сценария,
          // чтобы задание находилось по команде из acceptedPatterns.
          const terminal = b.terminal;
          return [
            terminal.task,
            terminal.solution,
            terminal.hint ?? '',
            terminal.caption ?? '',
            ...terminal.commands.flatMap((c) => [c.instruction ?? '', ...c.acceptedPatterns]),
          ].join(' ');
        }
        default:
          return '';
      }
    })
    .join(' ');
}

function getSnippet(text: string, query: string): string {
  const idx = text.toLowerCase().indexOf(query);
  if (idx === -1) return text.slice(0, 80) + '...';
  const start = Math.max(0, idx - 30);
  const end = Math.min(text.length, idx + query.length + 50);
  return (start > 0 ? '...' : '') + text.slice(start, end) + (end < text.length ? '...' : '');
}

/**
 * Поиск по контенту.
 * @param catalogVersion — версия каталога из реестра курсов. Нужна вызывающему
 * (useMemo в SearchModal), чтобы результаты инвалидировались после сохранения
 * курса в редакторе; на сам поиск не влияет.
 */
export function searchContent(query: string, catalogVersion?: number): SearchResult[] {
  void catalogVersion;
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const results: ScoredResult[] = [];

  for (const course of courses) {
    for (const mod of course.modules) {
      for (const lesson of mod.lessons) {
        lesson.steps.forEach((step, stepIndex) => {
          let searchableText = '';
          let matchType: SearchResult['matchType'] = 'theory';

          if (step.type === 'theory') {
            searchableText = extractText(step.blocks);
          } else if (step.type === 'quiz') {
            matchType = 'quiz';
            if (step.quiz.kind === 'fill') {
              searchableText = step.quiz.question + ' ' + step.quiz.accepted.join(' ');
            } else if (step.quiz.kind === 'cloze') {
              searchableText = step.quiz.question + ' ' + step.quiz.text + ' ' + step.quiz.blanks.map((b) => b.accepted.join(' ')).join(' ');
            } else if (step.quiz.kind === 'code') {
              searchableText = step.quiz.question + ' ' + (step.quiz.starterCode || '');
            } else if (step.quiz.kind === 'number') {
              searchableText = step.quiz.question + ' ' + step.quiz.correct;
            } else if (step.quiz.kind === 'table') {
              searchableText =
                step.quiz.question + ' ' +
                step.quiz.columns.join(' ') + ' ' +
                step.quiz.rows.map((r) => `${r.label} ${r.correct.join(' ')}`).join(' ');
            } else if ('options' in step.quiz) {
              searchableText = step.quiz.question + ' ' + step.quiz.options.map((o) => o.text).join(' ');
            } else if ('pairs' in step.quiz) {
              searchableText = step.quiz.question + ' ' + step.quiz.pairs.map((p) => `${p.left} ${p.right}`).join(' ');
            } else if ('items' in step.quiz) {
              searchableText = step.quiz.question + ' ' + step.quiz.items.join(' ');
            }
          }

          if (searchableText.toLowerCase().includes(q)) {
            results.push({
              courseSlug: course.slug,
              courseTitle: course.title,
              lessonId: lesson.id,
              lessonTitle: lesson.title,
              stepIndex,
              stepTitle: step.title,
              snippet: getSnippet(searchableText, q),
              matchType,
              score: scoreResult(course, lesson, step, matchType, searchableText, q),
            });
          } else if (lesson.title.toLowerCase().includes(q) && stepIndex === 0) {
            results.push({
              courseSlug: course.slug,
              courseTitle: course.title,
              lessonId: lesson.id,
              lessonTitle: lesson.title,
              stepIndex: 0,
              stepTitle: step.title,
              snippet: lesson.title,
              matchType: 'title',
              score: scoreResult(course, lesson, step, 'title', lesson.title, q),
            });
          }
        });
      }
    }
  }

  const unique = new Map<string, ScoredResult>();
  for (const r of results) {
    const key = `${r.courseSlug}-${r.lessonId}-${r.stepIndex}`;
    if (!unique.has(key)) unique.set(key, r);
  }

  return Array.from(unique.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map(({ score: _score, ...result }) => result);
}