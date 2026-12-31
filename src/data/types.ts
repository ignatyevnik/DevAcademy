export type TextBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; lang: string; code: string; caption?: string }
  | { type: 'note'; text: string }
  | { type: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { type: 'image'; src: string; alt: string; caption?: string }
| { type: 'video'; src: string; poster?: string; title?: string; caption?: string }
  | { type: 'mermaid'; code: string; caption?: string }
  | { type: 'python'; python: PythonBlock }
  | { type: 'runtime'; runtime: RuntimeBlock }
  | { type: 'js'; js: JsConsoleBlock }
  | { type: 'csharp'; csharp: ConsoleTaskBlock }
  | { type: 'c'; c: ConsoleTaskBlock }
  | { type: 'sandbox'; sandbox: SandboxBlock }
  | { type: 'terminal'; terminal: TerminalBlock };

export interface QuizBase {
  question: string;
  explanation: string;
}

export interface SingleQuiz extends QuizBase {
  kind: 'single';
  options: { id: string; text: string }[];
  correct: [string];
}

export interface MultipleQuiz extends QuizBase {
  kind: 'multiple';
  options: { id: string; text: string }[];
  correct: string[];
  /** если true — частично верный ответ (без ложных выборов) даёт partial, а не fail */
  partial?: boolean;
}

export interface FillQuiz extends QuizBase {
  kind: 'fill';
  accepted: string[];
  placeholder?: string;
  hint?: string;
}

export interface MatchingQuiz extends QuizBase {
  kind: 'matching';
  pairs: { left: string; right: string }[];
  /** перемешивать правую колонку (по умолчанию true) */
  shuffle?: boolean;
}

export type Quiz =
  | SingleQuiz
  | MultipleQuiz
  | FillQuiz
  | MatchingQuiz
  | SortingQuiz
  | TableQuiz
  | NumberQuiz
  | ClozeQuiz
  | CodeQuiz;

export type Step =
  | { id: string; title: string; type: 'theory'; blocks: TextBlock[] }
  | { id: string; title: string; type: 'quiz'; quiz: Quiz };

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  steps: Step[];
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export type CourseIcon =
  | 'flask'
  | 'docker'
  | 'helm'
  | 'helm-advanced'
  | 'bot'
  | 'python'
  | 'python-advanced'
  | 'git'
  | 'linux'
  | 'network'
  | 'cicd'
  | 'gitops'
  | 'terraform'
  | 'ansible'
  | 'kafka'
  | 'sql'
  | 'sql-advanced'
  | 'design'
  | 'system-design'
  | 'qa-automation'
  | 'qa-senior'
  | 'cs'
  | 'observability'
  | 'ai'
  | 'proxy'
  | 'fastapi'
  | 'redis'
  | 'api'
  | 'sre'
  | 'aws'
  | 'cloud'
  | 'go'
  | 'broker'
  | 'mongo'
  | 'algo'
  | 'html'
  | 'js'
  | 'ts'
  | 'react'
  | 'nextjs'
  | 'performance'
  | 'node'
  | 'testing'
  | 'data'
  | 'capstone'
  | 'csharp'
  | 'java'
  | 'security';

export interface Course {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: 'Новичок' | 'Средний' | 'Продвинутый';
  tags: string[];
  accent: string;
  icon: CourseIcon;
  modules: Module[];
  outcomes: string[];
  requirements: string[];
}

export function courseStats(course: Course) {
  let lessons = 0;
  let steps = 0;
  for (const m of course.modules) {
    lessons += m.lessons.length;
    for (const l of m.lessons) steps += l.steps.length;
  }
  return { lessons, steps };
}

export function findLesson(course: Course, lessonId: string) {
  for (const m of course.modules) {
    const lesson = m.lessons.find((l) => l.id === lessonId);
    if (lesson) return { module: m, lesson };
  }
  return null;
}

export function allLessons(course: Course): Lesson[] {
  return course.modules.flatMap((m) => m.lessons);
}

export interface SortingQuiz extends QuizBase {
  kind: 'sorting';
  items: string[];
  correct: string[];
}

export interface TableQuiz extends QuizBase {
  kind: 'table';
  columns: string[];
  rows: { label: string; correct: string[] }[];
}

export interface NumberQuiz extends QuizBase {
  kind: 'number';
  correct: number;
  tolerance?: number;
  placeholder?: string;
}

export interface ClozeQuiz extends QuizBase {
  kind: 'cloze';
  text: string; // содержит ____ для пропусков
  blanks: { accepted: string[]; hint?: string }[];
}

export interface CodeQuiz extends QuizBase {
  kind: 'code';
  starterCode?: string;
  placeholder?: string;
  mustInclude: { pattern: string; message: string }[];
  mustNotInclude?: { pattern: string; message: string }[];
}

export interface SandboxBlock {
  /** SQL для CREATE TABLE + INSERT. Выполняется один раз при открытии шага. */
  schema: string;
  /** Задание для пользователя. */
  task: string;
  /** Эталонный запрос: показывается в «Показать решение» и используется как fallback для проверки. */
  solution: string;
  /** Ожидаемый результат. Если нет — сравниваем с результатом solution. */
  expected?: {
    columns: string[];
    rows: (string | number | null)[][];
    /** 'order' — порядок важен, 'set' — не важен. По умолчанию 'order'. */
    order?: 'order' | 'set';
  };
  /** Дополнительные regex-запреты (кроме встроенного DDL/DML). */
  forbidden?: string[];
  hint?: string;
  caption?: string;
}

export interface PythonBlock {
  starterCode?: string;
  task: string;
  solution: string;
  expected:
  | { type: 'stdout'; value: string; normalize?: 'trim' | 'lines' }
  | { type: 'variable'; name: string; value: string | number | boolean };
  hint?: string;
  forbidden?: string[];
  caption?: string;
}

export interface RuntimeTest {
  /** Необязательное имя проверки для UI. */
  name?: string;
  /** Аргументы, с которыми вызывается функция пользователя. */
  args: unknown[];
  /** Ожидаемое значение (сравнивается глубоко). */
  expected: unknown;
}

export interface RuntimeBlock {
  language: 'javascript' | 'typescript';
  task: string;
  starterCode?: string;
  solution: string;
  /** Имя функции, которую реализует пользователь. По умолчанию solve. */
  functionName?: string;
  tests: RuntimeTest[];
  hint?: string;
  forbidden?: string[];
  caption?: string;
}

export interface ConsoleTaskBlock {
  task: string;
  starterCode?: string;
  solution: string;
  /** Ожидаемый stdout (сравнивается после нормализации). */
  expectedStdout: string;
  /** trim — обрезать края, lines — ещё и пробелы в конце строк. */
  normalize?: 'trim' | 'lines';
  timeoutMs?: number;
  hint?: string;
  forbidden?: string[];
  caption?: string;
}

export interface JsConsoleBlock extends ConsoleTaskBlock {
  language?: 'javascript' | 'typescript';
}

export type CBlock = ConsoleTaskBlock;
export type CSharpBlock = ConsoleTaskBlock;

export interface TerminalStepRule {
  /** Заголовок/подсказка текущего шага сценария (опционально) */
  instruction?: string;
  /** Массив regex-паттернов, любой из которых засчитывает команду */
  acceptedPatterns: string[];
  /** Вывод в терминал при успешном вводе команды */
  output?: string;
  /** Частые ошибки: если команда совпала с regex, показать кастомный вывод/подсказку без зачёта шага */
  commonMistakes?: {
    pattern: string;
    output: string;
  }[];
}

export interface TerminalBlock {
  /** Приглашение командной строки, по умолчанию "student@devacademy:~$" */
  prompt?: string;
  /** Общее задание для пользователя */
  task: string;
  /** Шаги сценария (может быть 1 шаг или цепочка команд, например: git add -> git commit) */
  commands: TerminalStepRule[];
  /** Эталонное решение (показывается после 2 неудачных попыток) */
  solution: string;
  hint?: string;
  caption?: string;
}
