import type { TerminalStepRule } from '@/data/types';

/** Начальный cwd терминального тренажёра (совпадает с прежним выводом pwd). */
export const INITIAL_CWD = '/home/student/workspace';

/** Сервисные команды, которые эмулятор обрабатывает сам. */
export type ServiceCommand = 'clear' | 'help' | 'pwd' | 'whoami';

/** Частая ошибка из правила шага. */
export interface TerminalMistake {
  pattern: string;
  output: string;
}

export type InvalidPatternHandler = (pattern: string, error: unknown) => void;

/** Схлопывает повторяющиеся пробелы: «git  commit» → «git commit». */
export function collapseSpaces(command: string): string {
  return command.replace(/\s+/g, ' ').trim();
}

/**
 * Варианты команды для сравнения с паттернами: как есть и со схлопнутыми
 * пробелами. Второй вариант нужен, чтобы `git  commit -m "x"` проходил.
 */
export function commandVariants(command: string): string[] {
  const raw = command.trim();
  const collapsed = collapseSpaces(raw);
  return raw === collapsed ? [raw] : [raw, collapsed];
}

/** Определяет сервисную команду (без аргументов). */
export function serviceCommand(command: string): ServiceCommand | null {
  switch (collapseSpaces(command)) {
    case 'clear':
      return 'clear';
    case 'help':
      return 'help';
    case 'pwd':
      return 'pwd';
    case 'whoami':
      return 'whoami';
    default:
      return null;
  }
}

/**
 * Проверяет команду на соответствие regex-паттерну задания.
 * Некорректный regex в данных не роняет тренажёр: сообщаем через
 * onInvalidPattern и сравниваем команду с паттерном буквально.
 */
export function matchesPattern(
  pattern: string,
  command: string,
  onInvalidPattern?: InvalidPatternHandler,
): boolean {
  let regex: RegExp;
  try {
    regex = new RegExp(pattern);
  } catch (error) {
    onInvalidPattern?.(pattern, error);
    return commandVariants(command).includes(pattern);
  }
  return commandVariants(command).some((variant) => regex.test(variant));
}

/** Проверяет команду по любому из паттернов шага. */
export function matchesAnyPattern(
  patterns: string[] | undefined,
  command: string,
  onInvalidPattern?: InvalidPatternHandler,
): boolean {
  return (patterns ?? []).some((pattern) =>
    matchesPattern(pattern, command, onInvalidPattern),
  );
}

/** Ищет подходящую «частую ошибку» в правиле шага. */
export function findMistake(
  rule: TerminalStepRule | undefined,
  command: string,
  onInvalidPattern?: InvalidPatternHandler,
): TerminalMistake | undefined {
  return rule?.commonMistakes?.find((mistake) =>
    matchesPattern(mistake.pattern, command, onInvalidPattern),
  );
}

/** Нормализует абсолютный путь: убирает '.', '..' и повторные слэши. */
export function normalizePath(path: string): string {
  const parts: string[] = [];
  for (const segment of path.split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') {
      parts.pop();
      continue;
    }
    parts.push(segment);
  }
  return `/${parts.join('/')}`;
}

/** Снимает кавычки и экранирование пробелов в аргументе пути. */
function unquotePath(value: string): string {
  const quoted = /^["'](.+)["']$/.exec(value);
  const unquoted = quoted ? quoted[1] : value;
  return unquoted.replace(/\\(.)/g, '$1');
}

/**
 * Возвращает cwd после принятой команды: `cd <path>` меняет текущий каталог,
 * остальные команды его не трогают.
 */
export function applyCd(currentCwd: string, command: string): string {
  const match = /^cd(?:\s+(.+))?$/.exec(collapseSpaces(command));
  if (!match) return currentCwd;

  const rawTarget = (match[1] ?? '').trim();
  if (!rawTarget || rawTarget === '~') return INITIAL_CWD;

  const target = unquotePath(rawTarget);
  if (target === '-') return currentCwd; // историю переходов не ведём
  if (!target || target === '~') return INITIAL_CWD;

  const absolute = target.startsWith('~/')
    ? `${INITIAL_CWD}/${target.slice(2)}`
    : target;
  if (absolute.startsWith('/')) return normalizePath(absolute);
  return normalizePath(`${currentCwd}/${absolute}`);
}
