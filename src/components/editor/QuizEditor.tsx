import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  duplicates,
  firstFreeOptionId,
  formatTableRow,
  isSameComposition,
  parseTableRow,
} from '@/components/editor/quiz-draft';
import type {
  Quiz, SingleQuiz, MultipleQuiz, FillQuiz, MatchingQuiz,
  SortingQuiz, TableQuiz, NumberQuiz, ClozeQuiz, CodeQuiz,
} from '@/data';

interface Props { quiz: Quiz; onChange: (q: Quiz) => void; }

/**
 * Демонстрационное правило для code-квиза: `[\s\S]` требует хотя бы один
 * символ, т.е. непустой код. Паттерн `.*` (было раньше) принимал вообще всё,
 * включая пустую строку, — тест сохранялся, но ничего не проверял.
 */
const CODE_EXAMPLE_PATTERN = '[\\s\\S]';
const CODE_EXAMPLE_MESSAGE = 'Код не должен быть пустым';

/** Паттерны, которые пропускают любой код и потому бесполезны как проверка. */
function isWeakPattern(pattern: string): boolean {
  const p = pattern.trim();
  return p === '' || p === '.*' || p === '^.*$' || p === '[\\s\\S]*';
}

const DEFAULT_QUIZ: Record<Quiz['kind'], (q: Partial<Quiz>) => Quiz> = {
  single: (q) => ({
    kind: 'single',
    question: q.question || '',
    explanation: q.explanation || '',
    options: [{ id: 'a', text: 'Вариант A' }, { id: 'b', text: 'Вариант B' }],
    correct: ['a']
  }) as SingleQuiz,
  // correct не может быть пустым (схема: min 1), иначе «Сохранить» молча падало
  multiple: (q) => ({
    kind: 'multiple',
    question: q.question || '',
    explanation: q.explanation || '',
    options: [{ id: 'a', text: 'Вариант A' }, { id: 'b', text: 'Вариант B' }],
    correct: ['a']
  }) as MultipleQuiz,
  fill: (q) => ({ kind: 'fill', question: q.question || '', explanation: q.explanation || '', accepted: ['ответ'] }) as FillQuiz,
  matching: (q) => ({ kind: 'matching', question: q.question || '', explanation: q.explanation || '', pairs: [{ left: 'Слева 1', right: 'Справа 1' }, { left: 'Слева 2', right: 'Справа 2' }] }) as MatchingQuiz,
  sorting: (q) => ({ kind: 'sorting', question: q.question || '', explanation: q.explanation || '', items: ['А', 'Б', 'В'], correct: ['А', 'Б', 'В'] }) as SortingQuiz,
  table: (q) => ({ kind: 'table', question: q.question || '', explanation: q.explanation || '', columns: ['Колонка 1', 'Колонка 2'], rows: [{ label: 'Строка 1', correct: [] }] }) as TableQuiz,
  number: (q) => ({ kind: 'number', question: q.question || '', explanation: q.explanation || '', correct: 0 }) as NumberQuiz,
  cloze: (q) => ({ kind: 'cloze', question: q.question || '', explanation: q.explanation || '', text: 'git ____ main', blanks: [{ accepted: ['checkout'], hint: 'переключиться' }] }) as ClozeQuiz,
  code: (q) => ({
    kind: 'code',
    question: q.question || '',
    explanation: q.explanation || '',
    starterCode: '',
    mustInclude: [{ pattern: CODE_EXAMPLE_PATTERN, message: CODE_EXAMPLE_MESSAGE }],
  }) as CodeQuiz,
};

export function QuizEditor({ quiz, onChange }: Props) {
  const changeKind = (kind: Quiz['kind']) => {
    if (kind === quiz.kind) return;
    onChange(DEFAULT_QUIZ[kind]({ question: quiz.question, explanation: quiz.explanation }));
  };

  // ── Проверки для подсказок автору (только отображение, данные не меняем) ──
  const choiceQuiz = quiz.kind === 'single' || quiz.kind === 'multiple' ? quiz : null;
  const optionDups = choiceQuiz ? duplicates(choiceQuiz.options.map((o) => o.id)) : [];
  const sortingDups = quiz.kind === 'sorting' ? duplicates(quiz.correct) : [];
  const sortingCompositionMismatch =
    quiz.kind === 'sorting' && !isSameComposition(quiz.items, quiz.correct);
  const unknownColumns =
    quiz.kind === 'table'
      ? [...new Set(quiz.rows.flatMap((r) => r.correct.filter((c) => !quiz.columns.includes(c))))]
      : [];
  const weakRules = quiz.kind === 'code' ? quiz.mustInclude.filter((r) => isWeakPattern(r.pattern)) : [];
  const exampleRules =
    quiz.kind === 'code'
      ? quiz.mustInclude.filter((r) => r.pattern === CODE_EXAMPLE_PATTERN && r.message === CODE_EXAMPLE_MESSAGE)
      : [];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <select
          value={quiz.kind}
          onChange={(e) => changeKind(e.target.value as Quiz['kind'])}
          aria-label="Тип теста"
          className="h-9 rounded border border-input bg-background px-3 text-sm"
        >
          <option value="single">Один ответ</option>
          <option value="multiple">Несколько ответов</option>
          <option value="fill">Текстовый ввод</option>
          <option value="matching">Сопоставление</option>
          <option value="sorting">Сортировка</option>
          <option value="table">Таблица</option>
          <option value="number">Число</option>
          <option value="cloze">Пропуски</option>
          <option value="code">Код</option>
        </select>
      </div>

      <div>
        <Input
          value={quiz.question}
          onChange={(e) => onChange({ ...quiz, question: e.target.value })}
          placeholder="Вопрос (можно использовать `код`)"
          className="bg-background"
        />
        <div className="text-[10px] text-muted-foreground text-right mt-1">
          {quiz.question.length} символов
        </div>
      </div>

      {(quiz.kind === 'single' || quiz.kind === 'multiple') && (
        <div className="space-y-2">
          {quiz.options.map((opt, i) => (
            <div key={opt.id} className="flex items-center gap-2">
              <Input
                value={opt.id}
                onChange={(e) => {
                  const oldId = quiz.options[i].id;
                  // Никаких мутаций: исходный объект варианта принадлежит state курса
                  const options = quiz.options.map((o, j) => (j === i ? { ...o, id: e.target.value } : o));
                  const correct = quiz.correct.map((c) => (c === oldId ? e.target.value : c));
                  onChange({ ...quiz, options, correct } as Quiz);
                }}
                aria-label={`id варианта ${i + 1}`}
                className="w-14 text-center font-mono"
              />
              <Input
                value={opt.text}
                onChange={(e) => {
                  const options = quiz.options.map((o, j) => (j === i ? { ...o, text: e.target.value } : o));
                  onChange({ ...quiz, options } as Quiz);
                }}
                aria-label={`Текст варианта ${i + 1}`}
                className="flex-1"
                placeholder="Текст варианта"
              />
              <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                <input
                  type={quiz.kind === 'single' ? 'radio' : 'checkbox'}
                  checked={quiz.correct.includes(opt.id)}
                  aria-label={`Вариант ${opt.id} — верный`}
                  onChange={(e) => {
                    if (quiz.kind === 'single') onChange({ ...quiz, correct: [opt.id] } as Quiz);
                    else onChange({ ...quiz, correct: e.target.checked ? [...quiz.correct, opt.id] : quiz.correct.filter((c) => c !== opt.id) } as Quiz);
                  }}
                />
                верный
              </label>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Удалить вариант ${opt.id}`}
                title={`Удалить вариант ${opt.id}`}
                onClick={() => {
                  const removed = quiz.options[i];
                  const options = quiz.options.filter((_, j) => j !== i);
                  let correct = quiz.correct.filter((c) => c !== removed.id);
                  if (quiz.kind === 'single') {
                    // Для radio нужен ровно один верный ответ: если удалили
                    // отмеченный вариант — переносим отметку на первый оставшийся.
                    const fallback = correct[0] ?? options[0]?.id;
                    correct = fallback ? [fallback] : [];
                  }
                  onChange({ ...quiz, options, correct } as Quiz);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}

          {quiz.options.length < 2 && (
            <p className="text-xs text-destructive">Нужно минимум 2 варианта — иначе тест не пройдёт схему и не сохранится.</p>
          )}
          {optionDups.length > 0 && (
            <p className="text-xs text-destructive">id вариантов должны быть уникальны: повторяются {optionDups.join(', ')}</p>
          )}

          <Button
            variant="outline"
            size="sm"
            title="Добавить вариант ответа"
            onClick={() => {
              // Первый свободный id: 'a'..'z', затем 'opt-<n>'
              const newId = firstFreeOptionId(quiz.options.map((o) => o.id));
              onChange({ ...quiz, options: [...quiz.options, { id: newId, text: '' }] } as Quiz);
            }}
          >
            <Plus className="h-3 w-3" /> Добавить вариант
          </Button>
        </div>
      )}

      {quiz.kind === 'fill' && (
        <>
          <p className="text-xs text-muted-foreground">Принимаемые ответы (по одному на строку):</p>
          <textarea
            value={quiz.accepted.join('\n')}
            onChange={(e) => onChange({ ...quiz, accepted: e.target.value.split('\n').filter(Boolean) })}
            aria-label="Принимаемые ответы"
            className="w-full rounded border border-input bg-background p-2 text-sm font-mono"
            rows={3}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input value={quiz.hint || ''} onChange={(e) => onChange({ ...quiz, hint: e.target.value })} placeholder="Подсказка" />
            <Input value={quiz.placeholder || ''} onChange={(e) => onChange({ ...quiz, placeholder: e.target.value })} placeholder="Placeholder в поле ввода" />
          </div>
        </>
      )}

      {quiz.kind === 'matching' && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Правая колонка должна быть уникальной: по ней строится выбор в тесте.
          </p>
          {quiz.pairs.map((pair, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={pair.left}
                onChange={(e) => onChange({ ...quiz, pairs: quiz.pairs.map((p, j) => (j === i ? { ...p, left: e.target.value } : p)) })}
                aria-label={`Левая часть пары ${i + 1}`}
                placeholder="Слева"
              />
              <span className="text-muted-foreground">→</span>
              <Input
                value={pair.right}
                onChange={(e) => onChange({ ...quiz, pairs: quiz.pairs.map((p, j) => (j === i ? { ...p, right: e.target.value } : p)) })}
                aria-label={`Правая часть пары ${i + 1}`}
                placeholder="Справа"
              />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Удалить пару ${i + 1}`}
                title={`Удалить пару ${i + 1}`}
                onClick={() => onChange({ ...quiz, pairs: quiz.pairs.filter((_, j) => j !== i) })}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          {quiz.pairs.length < 2 && (
            <p className="text-xs text-destructive">Нужно минимум 2 пары.</p>
          )}
          <Button
            variant="outline"
            size="sm"
            title="Добавить пару"
            onClick={() => onChange({ ...quiz, pairs: [...quiz.pairs, { left: '', right: '' }] })}
          >
            <Plus className="h-3 w-3" /> Добавить пару
          </Button>
        </div>
      )}

      {quiz.kind === 'sorting' && (
        <>
          <p className="text-xs text-muted-foreground">
            Элементы в правильном порядке (по одному на строку). Этот список попадает
            и в <code>items</code>, и в <code>correct</code> — набор элементов всегда совпадает,
            а при показе quiz элементы перемешиваются автоматически.
          </p>
          <textarea
            value={quiz.correct.join('\n')}
            onChange={(e) => {
              const arr = e.target.value.split('\n').filter(Boolean);
              // Новые массивы: иначе items и correct ссылались бы на один объект
              onChange({ ...quiz, items: [...arr], correct: [...arr] });
            }}
            aria-label="Элементы в правильном порядке"
            className="w-full rounded border border-input bg-background p-2 text-sm font-mono"
            rows={4}
          />
          {quiz.correct.length < 2 && (
            <p className="text-xs text-destructive">Нужно минимум 2 элемента — иначе тест не сохранится.</p>
          )}
          {sortingDups.length > 0 && (
            <p className="text-xs text-destructive">
              Элементы должны быть уникальны (повторяются: {sortingDups.join(', ')}) — иначе перемешивание и проверка порядка работают неверно.
            </p>
          )}
          {sortingCompositionMismatch && quiz.correct.length >= 2 && (
            <p className="text-xs text-amber-600">
              В загруженном тесте <code>items</code> и <code>correct</code> различаются по составу.
              Любая правка списка синхронизирует их (схема требует одинаковый набор).
            </p>
          )}
        </>
      )}

      {quiz.kind === 'table' && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Колонки через <code>|</code>:</p>
          <Input
            value={quiz.columns.join(' | ')}
            onChange={(e) => onChange({ ...quiz, columns: e.target.value.split('|').map((s) => s.trim()) })}
            aria-label="Колонки таблицы"
          />
          <p className="text-xs text-muted-foreground">
            Строки. Формат: <code>подпись: верные колонки через запятую</code>.
            Делим по первому двоеточию, поэтому «12:30» и «https://x:8080» в подписи не ломают разбор.
          </p>
          <textarea
            value={quiz.rows.map(formatTableRow).join('\n')}
            onChange={(e) => {
              const rows = e.target.value
                .split('\n')
                .filter(Boolean)
                .map(parseTableRow);
              onChange({ ...quiz, rows });
            }}
            aria-label="Строки таблицы"
            className="w-full rounded border border-input bg-background p-2 text-sm font-mono"
            rows={4}
            placeholder="Делит ядро: Docker&#10;Тяжёлый: VM"
          />
          {quiz.rows.length === 0 && (
            <p className="text-xs text-destructive">Нужна хотя бы одна строка — иначе тест не сохранится.</p>
          )}
          {unknownColumns.length > 0 && (
            <p className="text-xs text-destructive">
              В строках указаны колонки, которых нет в списке колонок: {unknownColumns.join(', ')}
            </p>
          )}
        </div>
      )}

      {quiz.kind === 'number' && (
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" value={quiz.correct} onChange={(e) => onChange({ ...quiz, correct: Number(e.target.value) })} placeholder="Правильный ответ" />
          <Input type="number" value={quiz.tolerance ?? 0} onChange={(e) => onChange({ ...quiz, tolerance: Number(e.target.value) })} placeholder="Допуск (±)" />
        </div>
      )}

      {quiz.kind === 'cloze' && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Текст с пропусками (<code>____</code> — четыре подчёркивания). Пропусков: <strong>{quiz.blanks.length}</strong>
          </p>
          <textarea
            value={quiz.text}
            onChange={(e) => {
              const count = (e.target.value.match(/____/g) || []).length;
              // Существующие пропуски переиспользуем по индексу, но не мутируем
              const newBlanks = Array.from({ length: count }, (_, i) => quiz.blanks[i] ?? { accepted: [''], hint: '' });
              onChange({ ...quiz, text: e.target.value, blanks: newBlanks });
            }}
            aria-label="Текст с пропусками"
            className="w-full rounded border border-input bg-background p-2 text-sm font-mono"
            rows={3}
          />
          {quiz.blanks.map((b, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr] gap-2 text-xs">
              <Input
                value={b.accepted.join(', ')}
                onChange={(e) => onChange({
                  ...quiz,
                  blanks: quiz.blanks.map((bl, j) => (j === i
                    ? { ...bl, accepted: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }
                    : bl)),
                })}
                aria-label={`Ответ пропуска ${i + 1}`}
                placeholder={`Ответ ${i + 1} (варианты через запятую)`}
              />
              <Input
                value={b.hint || ''}
                onChange={(e) => onChange({
                  ...quiz,
                  blanks: quiz.blanks.map((bl, j) => (j === i ? { ...bl, hint: e.target.value } : bl)),
                })}
                aria-label={`Подсказка пропуска ${i + 1}`}
                placeholder="Подсказка"
              />
            </div>
          ))}
          {(quiz.text.match(/____/g) || []).length !== quiz.blanks.length && (
            <p className="text-xs text-destructive">
              Количество <code>____</code> в тексте не совпадает с количеством пропусков.
            </p>
          )}
        </div>
      )}

      {quiz.kind === 'code' && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Стартовый код:</p>
          <textarea
            value={quiz.starterCode || ''}
            onChange={(e) => onChange({ ...quiz, starterCode: e.target.value })}
            aria-label="Стартовый код"
            className="w-full rounded border border-input bg-background p-2 text-sm font-mono text-foreground"
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            Правила проверки (regex → сообщение при провале). Паттерн ищется в коде пользователя:
            пишите конкретное требование, например <code>\bprint\s*\(</code>.
          </p>
          {quiz.mustInclude.map((rule, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <Input
                value={rule.pattern}
                onChange={(e) => onChange({
                  ...quiz,
                  mustInclude: quiz.mustInclude.map((r, j) => (j === i ? { ...r, pattern: e.target.value } : r)),
                })}
                aria-label={`Regex-паттерн правила ${i + 1}`}
                placeholder="regex"
                className="font-mono text-xs"
              />
              <Input
                value={rule.message}
                onChange={(e) => onChange({
                  ...quiz,
                  mustInclude: quiz.mustInclude.map((r, j) => (j === i ? { ...r, message: e.target.value } : r)),
                })}
                aria-label={`Сообщение правила ${i + 1}`}
                placeholder="Сообщение при провале"
              />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Удалить правило ${i + 1}`}
                title={`Удалить правило ${i + 1}`}
                onClick={() => onChange({ ...quiz, mustInclude: quiz.mustInclude.filter((_, j) => j !== i) })}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          {exampleRules.length > 0 && (
            <p className="text-xs text-amber-600">
              Это демонстрационное правило: оно требует только непустой код.
              Замените паттерн и сообщение на проверку конкретного требования.
            </p>
          )}
          {weakRules.length > 0 && (
            <p className="text-xs text-amber-600">
              Паттерн {weakRules.map((r) => `«${r.pattern}»`).join(', ')} пропускает любой код —
              замените его на осмысленное требование, иначе задание проверяет только факт ввода.
            </p>
          )}
          {quiz.mustInclude.length === 0 && (
            <p className="text-xs text-destructive">Нужно хотя бы одно правило проверки.</p>
          )}
          <Button
            variant="outline"
            size="sm"
            title="Добавить правило проверки"
            onClick={() => onChange({ ...quiz, mustInclude: [...quiz.mustInclude, { pattern: '', message: '' }] })}
          >
            <Plus className="h-3 w-3" /> Правило
          </Button>
        </div>
      )}

      <div>
        <label className="text-xs font-medium block mb-1">Объяснение (показывается после ответа):</label>
        <textarea
          value={quiz.explanation}
          onChange={(e) => onChange({ ...quiz, explanation: e.target.value })}
          aria-label="Объяснение"
          className="w-full min-h-[60px] rounded-md border border-input bg-background p-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="Почему этот ответ верный?"
        />
        <div className="text-[10px] text-muted-foreground text-right mt-1">
          {quiz.explanation.length} символов
        </div>
      </div>
    </div>
  );
}
