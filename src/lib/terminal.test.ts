// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  INITIAL_CWD,
  applyCd,
  collapseSpaces,
  commandVariants,
  findMistake,
  matchesAnyPattern,
  matchesPattern,
  normalizePath,
  serviceCommand,
} from '@/lib/terminal';
import type { TerminalStepRule } from '@/data/types';

describe('collapseSpaces / commandVariants', () => {
  it('схлопывает повторяющиеся пробелы', () => {
    expect(collapseSpaces('git  commit   -m "x"')).toBe('git commit -m "x"');
    expect(collapseSpaces('  pwd  ')).toBe('pwd');
    expect(collapseSpaces('ls\t-la')).toBe('ls -la');
  });

  it('возвращает и исходный, и схлопнутый вариант', () => {
    expect(commandVariants('git  commit -m "x"')).toEqual([
      'git  commit -m "x"',
      'git commit -m "x"',
    ]);
    expect(commandVariants('pwd')).toEqual(['pwd']);
  });
});

describe('serviceCommand', () => {
  it('распознаёт сервисные команды', () => {
    expect(serviceCommand('pwd')).toBe('pwd');
    expect(serviceCommand('  whoami ')).toBe('whoami');
    expect(serviceCommand('clear')).toBe('clear');
    expect(serviceCommand('help')).toBe('help');
  });

  it('не считает сервисной команду с аргументами', () => {
    expect(serviceCommand('pwd -P')).toBeNull();
    expect(serviceCommand('cd /var/log')).toBeNull();
  });
});

describe('matchesPattern', () => {
  it('сравнивает команду как есть', () => {
    expect(matchesPattern('^ls -la$', 'ls -la')).toBe(true);
    expect(matchesPattern('^ls -la$', 'ls -l')).toBe(false);
  });

  it('пропускает команду с лишними пробелами (второй вариант сравнения)', () => {
    expect(matchesPattern('^git commit -m "x"$', 'git  commit -m "x"')).toBe(true);
    expect(matchesPattern('^git commit$', 'git  commit')).toBe(true);
  });

  it('невалидный regex не роняет тренажёр и логируется', () => {
    const onInvalid = vi.fn();
    expect(() => matchesPattern('[', 'pwd', onInvalid)).not.toThrow();
    expect(matchesPattern('[', '[', onInvalid)).toBe(true);
    expect(matchesPattern('[', 'pwd', onInvalid)).toBe(false);
    expect(onInvalid).toHaveBeenCalledTimes(3);
  });

  it('matchesAnyPattern проверяет все паттерны шага', () => {
    expect(matchesAnyPattern(['^pwd$', '^cd\\s+/var/log/?$'], 'cd /var/log')).toBe(true);
    expect(matchesAnyPattern(['^pwd$'], 'ls')).toBe(false);
    expect(matchesAnyPattern(undefined, 'pwd')).toBe(false);
  });
});

describe('findMistake', () => {
  const rule: TerminalStepRule = {
    acceptedPatterns: ['^ls -la$'],
    commonMistakes: [{ pattern: '^ls -l$', output: 'Не хватает -a' }],
  };

  it('находит подходящую частую ошибку', () => {
    expect(findMistake(rule, 'ls -l')?.output).toBe('Не хватает -a');
    expect(findMistake(rule, 'ls -la')).toBeUndefined();
    expect(findMistake(undefined, 'ls -l')).toBeUndefined();
  });

  it('невалидный regex в данных не ломает поиск', () => {
    const onInvalid = vi.fn();
    const broken: TerminalStepRule = {
      acceptedPatterns: ['^ls$'],
      commonMistakes: [{ pattern: '(', output: 'x' }],
    };
    expect(findMistake(broken, 'ls', onInvalid)).toBeUndefined();
    expect(onInvalid).toHaveBeenCalledTimes(1);
  });
});

describe('normalizePath / applyCd', () => {
  it('нормализует путь', () => {
    expect(normalizePath('/a//b/./c/../d')).toBe('/a/b/d');
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('/var/log/')).toBe('/var/log');
  });

  it('переходит в абсолютный путь', () => {
    expect(applyCd(INITIAL_CWD, 'cd /var/log')).toBe('/var/log');
    expect(applyCd(INITIAL_CWD, 'cd /var/log/')).toBe('/var/log');
  });

  it('переходит по относительному пути и вверх', () => {
    expect(applyCd(INITIAL_CWD, 'cd projects')).toBe('/home/student/workspace/projects');
    expect(applyCd(INITIAL_CWD, 'cd ..')).toBe('/home/student');
    expect(applyCd('/var/log', 'cd ../tmp')).toBe('/var/tmp');
  });

  it('обрабатывает cd без аргумента и домашний каталог', () => {
    expect(applyCd(INITIAL_CWD, 'cd')).toBe(INITIAL_CWD);
    expect(applyCd('/var/log', 'cd')).toBe(INITIAL_CWD);
    expect(applyCd('/var/log', 'cd ~')).toBe(INITIAL_CWD);
    expect(applyCd(INITIAL_CWD, 'cd ~/projects')).toBe('/home/student/workspace/projects');
  });

  it('понимает кавычки и экранирование в путях', () => {
    expect(applyCd(INITIAL_CWD, 'cd "My Documents"')).toBe(
      '/home/student/workspace/My Documents',
    );
    expect(applyCd(INITIAL_CWD, 'cd My\\ Documents')).toBe(
      '/home/student/workspace/My Documents',
    );
  });

  it('не меняет cwd для остальных команд', () => {
    expect(applyCd('/var/log', 'ls -la')).toBe('/var/log');
    expect(applyCd('/var/log', 'git status')).toBe('/var/log');
    expect(applyCd('/var/log', 'pwd')).toBe('/var/log');
  });

  it('cd - оставляет текущий каталог', () => {
    expect(applyCd('/var/log', 'cd -')).toBe('/var/log');
  });
});
