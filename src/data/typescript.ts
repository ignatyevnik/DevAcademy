import type { Course } from './types';

export const typescriptCourse: Course = {
  slug: 'typescript',
  title: 'TypeScript',
  subtitle: 'Типы, generics, narrowing, модули и типизированный фронтенд',
  description: 'TypeScript для фронтенда и не только: зачем типы, tsconfig и компиляция, базовые типы и вывод, union/литералы и narrowing, generics и утилитарные типы, интерфейсы/классы, type guards и satisfies, модули и декларации, DOM/fetch и runtime-валидация, конфигурация, тестирование и практикум с типизированным API-клиентом.',
  level: 'Средний',
  tags: [
    'TypeScript',
    'Frontend',
    'Типы',
    'JavaScript',
    'Web',
  ],
  accent: '#3178C6',
  icon: 'ts',
  outcomes: [
    'Понимать, как TypeScript компилируется и что стирается в рантайме',
    'Уверенно описывать типы, union, литералы и дискриминированные объединения',
    'Писать generics и утилитарные типы без злоупотреблений',
    'Использовать interface/type/классы и понимать их различия',
    'Делать narrow и type guards, применять satisfies',
    'Настраивать tsconfig, модули и декларации',
    'Типизировать DOM, fetch и валидировать данные в рантайме',
    'Собрать типизированный API-клиент с zod и тестами',
  ],
  requirements: [
    'Уверенный JavaScript (курс «JavaScript: основы»)',
    'Понимание ESM и npm',
    'Опыт работы с редактором кода',
    'Желательно: базовый HTML/CSS',
  ],
  modules: [
    {
      id: 'ts-m1',
      title: 'Типизация',
      lessons: [
        {
          id: 'ts-l1',
          title: 'Зачем TypeScript',
          minutes: 25,
          steps: [
            {
              id: 'ts-l1-s1',
              title: 'JavaScript и статическая типизация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'JavaScript — язык с динамической типизацией: тип принадлежит значению, а не переменной. Функция `total(items)` не сообщает, что получит массив объектов, и никто не проверит, что внутри есть `price` и `qty`. Такая ошибка не видна при чтении и всплывает поздно — в браузере пользователя: `items.reduce is not a function`, `Cannot read properties of undefined`. TypeScript добавляет к JavaScript статическую систему типов: синтаксис остаётся JS-овым (объекты, прототипы, замыкания, промисы, модули), но компилятор до запуска проверяет, согласованы ли значения и ожидания. Ловятся опечатки в именах полей, лишние и недостающие аргументы, обращения к `null`, нарушенные контракты функций и несовпадения с чужим API. Чего типы не делают: не проверяют данные, пришедшие из сети, не находят логические ошибки, не ускоряют код и не существуют в рантайме — после компиляции от аннотаций не остаётся ничего. Главная практическая выгода — скорость изменений: редактор знает типы, предлагает поля, а после правки интерфейса подсвечивает все сломанные места вместо надежды на тесты.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type Item = { sku: string; price: number; qty: number };\n\nfunction total(items: Item[]): number {\n  return items.reduce((sum, item) => sum + item.price * item.qty, 0);\n}\n\ntotal([{ sku: \'A-1\', price: 490, qty: 2 }]); // 980\n\ntotal();                 // Expected 1 arguments, but got 0\ntotal([{ sku: \'A-1\' }]); // Property \'price\' is missing\ntotal([{ sku: \'A-1\', price: \'490\', qty: 2 }]);\n// Type \'string\' is not assignable to type \'number\'',
                  caption: 'Ошибки, которые видит редактор, а не пользователь',
                },
                {
                  type: 'list',
                  items: [
                    'Ловит: опечатки в свойствах, неверные типы аргументов и возврата, забытые `null`/`undefined`, несовпадение с чужим API, неполный `switch` по объединению.',
                    'Не ловит: бизнес-логику, пустые массивы, данные из `fetch` или `localStorage` (их проверяют в рантайме), утечки памяти и производительность.',
                    'Не заменяет тесты: типы доказывают форму данных, тесты — поведение.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Аннотации — это документация, которая не расходится с кодом: компилятор падает при расхождении. Но `as` и `any` умеют врать: при `data as User` проверка формы не выполняется, и ошибка переезжает в рантайм. Правило: тип — обещание, которое подтверждают либо кодом, либо валидацией на границе (ответ сервера, JSON-файл, аргументы CLI).',
                },
              ],
            },
            {
              id: 'ts-l1-s2',
              title: 'Компиляция и транспиляция: tsc и tsconfig',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`tsc` — компилятор проекта, а не одиночного файла. Он читает `tsconfig.json`, собирает Program (файлы из `include` плюс их зависимости), связывает имена, проверяет типы и эмитит результат. Ключевые опции: `target` — в какой JavaScript писать (`ES2022` сохранит классы и `async`, `ES5` развернёт их в функции); `module` и `moduleResolution` — формат модулей и правила поиска пакетов; `lib` — описания доступных API окружения (`DOM`, `ES2023`); `strict` — набор строгих проверок; `outDir` и `rootDir` — куда и откуда писать; `declaration` — генерация `.d.ts`; `noEmit` — только проверка, без файлов; `skipLibCheck` — не перепроверять типы из `node_modules`. По умолчанию `tsc` при ошибках типов всё равно выдаёт JS: чтобы сборка останавливалась, включают `noEmitOnError` или, чаще, гоняют отдельный шаг `tsc --noEmit` в CI. Путь к конфигу и его фрагменты можно переопределять флагами: `tsc -p tsconfig.build.json`, `tsc --noEmit --strict`.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  code: '{\n  "compilerOptions": {\n    "target": "ES2022",\n    "module": "ESNext",\n    "moduleResolution": "bundler",\n    "lib": ["ES2023", "DOM"],\n    "strict": true,\n    "noEmit": true,\n    "skipLibCheck": true\n  },\n  "include": ["src"]\n}',
                  caption: 'Минимальный конфиг приложения',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  A[.ts файлы] --> B[tsc: разбор в AST]\n  B --> C[Проверка типов]\n  C -->|ошибки| D[Диагностика в редакторе и CI]\n  C -->|ок| E[Стирание аннотаций]\n  E --> F[.js, .d.ts, source map]\n  F --> G[Node.js или браузер]',
                  caption: 'Что происходит при сборке',
                },
                {
                  type: 'note',
                  text: 'Транспиляция — только стирание типов и переписывание синтаксиса под `target`, без проверки. Её делают esbuild, swc, babel и Vite: быстро, но объявленный тип ни с чем не сверяется. Отсюда типичная ситуация: dev-сервер собрался, а `npx tsc --noEmit` показывает двадцать ошибок. Проверку типов держите отдельным шагом (`npx tsc --init`, затем `npx tsc --noEmit`, в разработке — `npx tsc --noEmit --watch`), а `isolatedModules: true` и `verbatimModuleSyntax` предупредят о конструкциях вроде `const enum` и реэкспорта типов, которые нельзя обработать по одному файлу.',
                },
              ],
            },
            {
              id: 'ts-l1-s3',
              title: 'Проверка: конвейер tsc',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы работы `tsc` по порядку: от чтения конфига до готовых файлов.',
                items: [
                  'Прочитать `tsconfig.json` и собрать список файлов проекта',
                  'Разобрать каждый `.ts` в AST и связать имена',
                  'Проверить типы и выдать диагностику',
                  'Стереть аннотации и транспилировать синтаксис под `target`',
                  'Записать `.js`, `.d.ts` и source map',
                ],
                correct: [
                  'Прочитать `tsconfig.json` и собрать список файлов проекта',
                  'Разобрать каждый `.ts` в AST и связать имена',
                  'Проверить типы и выдать диагностику',
                  'Стереть аннотации и транспилировать синтаксис под `target`',
                  'Записать `.js`, `.d.ts` и source map',
                ],
                explanation: '`tsc` сначала определяет состав проекта по `include`/`exclude` и ссылкам, затем строит AST, связывает символы и только после проверки типов занимается эмиссией. Важная деталь: ошибки типов по умолчанию не блокируют запись `.js` — чтобы сборка не выпускала файлы, включают `noEmitOnError`, а в CI обычно просто вызывают `tsc --noEmit`, где после проверки эмиссии вообще нет.',
              },
            },
            {
              id: 'ts-l1-s4',
              title: 'Структурная типизация, стирание и внедрение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'TypeScript сравнивает типы по форме, а не по имени — это структурная типизация. Объект подходит, если у него есть все нужные поля нужных типов; лишние поля не мешают, кроме случая «свежего» литерала, где работает excess property check и подсказывает опечатку. Номинальность включается только специально: `private`-поле в классе делает типы несовместимыми по структуре, а `unique symbol` позволяет сымитировать брендированные типы. Практический вывод: тип описывает контракт, а не происхождение значения, поэтому `interface User { name: string }` примет любой объект с `name: string`. Второе ключевое свойство — стирание типов: после компиляции остаются те же значения, а `type`, `interface`, `as`, `!` и параметры generic исчезают. Значит, в рантайме нельзя проверить `instanceof` для интерфейса, прочитать generic-параметр или отличить `User` от `Admin` при одинаковой форме.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type User = { id: string; name: string };\n\n// Структурно совместимо: лишнее поле у переменной допустимо\nconst apiUser = { id: \'u-1\', name: \'Аня\', role: \'admin\' };\nconst user: User = apiUser;\n\n// В свежем литерале опечатка — ошибка\n// const bad: User = { id: \'u-1\', nmae: \'Аня\' };\n// Object literal may only specify known properties\n\n// Аннотации стираются: в JS останется только объект\nfunction greet(u: User): string { return `Привет, ${u.name}`; }\n\n// Номинальность поверх string: брендированный тип\ntype UserId = string & { readonly __brand: \'UserId\' };\nconst toUserId = (raw: string) => raw as UserId;',
                  caption: 'Совместимость по форме и стирание',
                },
                {
                  type: 'list',
                  items: [
                    'Начинайте с `allowJs: true` и `checkJs: false`: JS остаётся как есть, а TS-файлы появляются рядом.',
                    'Включайте `strict` по одному флагу: сначала `noImplicitAny` и `strictNullChecks` на новых каталогах, потом расширяйте `include`.',
                    'Помечайте известные проблемы `// @ts-expect-error` с пояснением: в отличие от `@ts-ignore`, такая строка упадёт, когда ошибка исчезнет.',
                    'Типизируйте границы — API-клиенты, props, публичные функции; внутренности правьте по мере изменений.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Держите проверку типов отдельным шагом CI (`tsc --noEmit`) и ограничивайте рост `any` правилом `no-explicit-any` в ESLint. Не путайте «код компилируется» с «данные корректны»: тип из `fetch` — обещание сервера, а не факт. Заглушки вроде `@ts-ignore` и `as any` переносят ошибку из редактора в прод, где её искать дороже.',
                },
              ],
            },
            {
              id: 'ts-l1-s5',
              title: 'Проверка: стирание и стратегия',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о TypeScript верны?',
                options: [
                  {
                    id: 'a',
                    text: 'Типы стираются: в рантайме нельзя проверить `instanceof` для интерфейса',
                  },
                  {
                    id: 'b',
                    text: 'JS-проект можно переводить постепенно: `allowJs`, `checkJs`, JSDoc-аннотации',
                  },
                  {
                    id: 'c',
                    text: 'Если код скомпилировался, данные из `fetch` соответствуют объявленному типу',
                  },
                  {
                    id: 'd',
                    text: '`any` отключает проверку только в строке объявления и дальше не распространяется',
                  },
                  {
                    id: 'e',
                    text: '`tsc --noEmit` проверяет типы и не создаёт файлов — удобно для CI',
                  },
                  {
                    id: 'f',
                    text: 'esbuild проверяет типы при транспиляции',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'e',
                ],
                explanation: 'Стирание означает, что `type` и `interface` не существуют в рантайме: остаются только реальные значения, поэтому форму проверяют `typeof`, `in`, `instanceof` по классам или валидацией. Поэтапное внедрение работает через `allowJs`/`checkJs` и JSDoc; `tsc --noEmit` — стандартный шаг CI. Обратное неверно: вывод типа из `fetch` — лишь обещание, проверять данные нужно в рантайме. `any` распространяется по цепочке присваиваний и вызовов, заражая соседний код. esbuild и swc только стирают типы, не проверяя их.',
              },
            },
          ],
        },
        {
          id: 'ts-l2',
          title: 'Базовые типы и вывод',
          minutes: 30,
          steps: [
            {
              id: 'ts-l2-s1',
              title: 'Примитивы, массивы и кортежи',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Базовые типы — `string`, `number`, `boolean`, `null`, `undefined`, `bigint`, `symbol` и `object`. Аннотация ставится после имени: `const name: string = \'Аня\'`. При `strictNullChecks` `null` и `undefined` — отдельные типы, поэтому `string` не принимает `null`; это главная страховка от «Cannot read properties of undefined». Массивы записываются двумя равнозначными способами — `number[]` и `Array<number>`; `readonly number[]` запрещает мутацию. Кортеж (tuple) — массив фиксированной длины с типами по позициям: `[string, number]`, с необязательным элементом в хвосте `[string, number?]` или rest-частью `[string, ...number[]]`. Без `as const` вывод массивов расширяется: `const list = [1, 2]` даёт `number[]`, а `const list = [1, 2] as const` — `readonly [1, 2]` с литеральными типами. Именно поэтому `as const` — основной способ получить объединение из массива: `typeof ROLES[number]`.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'let title: string = \'TypeScript\';\nlet price: number = 490;\nlet active: boolean = true;\nlet big: bigint = 10n;\n\nconst ids: number[] = [1, 2, 3];\nconst names: Array<string> = [\'Аня\', \'Борис\'];\n\nconst pair: [string, number] = [\'age\', 27];\nconst withRest: [string, ...number[]] = [\'scores\', 90, 85, 70];\n\nconst roles = [\'admin\', \'editor\'] as const; // readonly [\'admin\', \'editor\']\ntype Role = (typeof roles)[number];         // \'admin\' | \'editor\'\n\n// pair[2] = 1; // Tuple type \'[string, number]\' of length \'2\' has no element at index \'2\'',
                  caption: 'Аннотации, кортежи и `as const`',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    'Пример',
                    'Особенность',
                  ],
                  rows: [
                    [
                      '`string`',
                      '`\'Аня\'`',
                      'Литералы `\'admin\'` — тоже тип',
                    ],
                    [
                      '`number`',
                      '`490`, `NaN`, `Infinity`',
                      'Все числа — double, целых отдельно нет',
                    ],
                    [
                      '`boolean`',
                      '`true`',
                      'Литералы `true`/`false` — тоже типы',
                    ],
                    [
                      '`null` / `undefined`',
                      '`null`',
                      'Отдельны только под `strictNullChecks`',
                    ],
                    [
                      '`bigint`',
                      '`10n`',
                      'Несовместим с `number` без приведения',
                    ],
                    [
                      '`T[]` / `[A, B]`',
                      '`number[]` / `[string, number]`',
                      'Кортеж фиксирует длину и позиции',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: писать `String`, `Number`, `Boolean` — это объектные обёртки, а не примитивы; брать `Object` и `{}` (они принимают почти всё); ждать, что `[1, \'a\']` выведется кортежем (будет `(string | number)[]`); пытаться мутировать `readonly`-массив из `as const`; путать `number?` в кортеже (только в конце) с `| undefined` внутри.',
                },
              ],
            },
            {
              id: 'ts-l2-s2',
              title: 'Объекты, функции и вывод типов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Объектный тип описывает набор свойств: `{ name: string; age?: number }`, где `?` значит «свойства может не быть». `readonly` запрещает присваивание после создания, а `Record<string, number>` (или индексная сигнатура `[key: string]: number`) описывает словарь. `type` и `interface` чаще всего взаимозаменяемы: `interface` сливается при повторном объявлении и расширяется через `extends`, `type` описывает объединения и вычисляемые типы; для объектов обычно берут `interface`, для union и преобразований — `type`. Функции типизируются как значения: `type Handler = (event: Event) => void`. Аннотировать нужно параметры, а тип возврата компилятор выводит из `return`; исключение — рекурсия и публичные API, где возврат фиксируют явно. `void` означает «результат не используется»: колбэк с возвратом значения подойдёт туда, где ждут `void`. `never` — «функция не возвращает управление»: бросает или зациклена. Контекстная типизация работает в обратную сторону: в `numbers.map((n) => n * 2)` параметр уже `number` и аннотация не нужна.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'interface User {\n  readonly id: string;\n  name: string;\n  age?: number;\n}\n\nconst user: User = { id: \'u-1\', name: \'Аня\' };\n// user.id = \'u-2\'; // Cannot assign to \'id\' because it is read-only\n\n// Функциональный тип: параметры аннотируем, возврат выводится\ntype Mapper = (value: number) => string;\nconst toLabel: Mapper = (n) => `#${n}`;\n\nfunction sum(nums: number[]) {          // (nums: number[]) => number\n  return nums.reduce((acc, n) => acc + n, 0);\n}\n\n// Контекстная типизация: n уже number\nconst doubled = [1, 2, 3].map((n) => n * 2);\n\n// Словарь и JSON-совместимое значение\nconst scores: Record<string, number> = { math: 5, physics: 4 };',
                  caption: 'Свойства, функциональные типы, вывод',
                },
                {
                  type: 'list',
                  items: [
                    'Литерал при инициализации расширяется: `let s = \'a\'` → `string`, `const s = \'a\'` → `\'a\'`.',
                    'Параметры не выводятся: в strict-режиме без аннотации — ошибка `implicitly has an \'any\' type`.',
                    'Возврат выводится по `return`; пустая функция даёт `void`, только бросающая — `never`.',
                    'Объектный литерал выводится по фактическим полям, лишнее поле в свежем литерале — ошибка.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ловушки: `age?: number` при `exactOptionalPropertyTypes` — не то же самое, что `age: number | undefined` (второе требует явного `undefined`); `readonly` защищает только от переприсваивания, вложенный объект менять можно; `void` не равен `undefined` в позиции возврата; `interface` при повторном объявлении молча сливается, что иногда добавляет лишние поля. Если тип нужен из функции — возьмите `ReturnType<typeof sum>`, а не второе описание.',
                },
              ],
            },
            {
              id: 'ts-l2-s3',
              title: 'Проверка: вывод литералов и кортежей',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой тип выведет TypeScript для `const pair = [1, \'x\'] as const`?',
                options: [
                  {
                    id: 'a',
                    text: '`(string | number)[]`',
                  },
                  {
                    id: 'b',
                    text: '`readonly [1, \'x\']`',
                  },
                  {
                    id: 'c',
                    text: '`[number, string]`',
                  },
                  {
                    id: 'd',
                    text: '`readonly [number, string]`',
                  },
                  {
                    id: 'e',
                    text: 'Ошибку: `as const` к массиву неприменим',
                  },
                ],
                correct: [
                  'b',
                ],
                explanation: '`as const` применяется к литералам и массивам и делает вывод максимально узким: массив становится `readonly`-кортежем, а значения — литеральными типами. Без `as const` было бы `(string | number)[]`. В `[number, string]` литералы расширились бы до общих типов, а `readonly` потерялся. Дальше из такого кортежа удобно получать объединения через `(typeof pair)[number]`.',
              },
            },
            {
              id: 'ts-l2-s4',
              title: 'any, unknown, never и strict-флаги',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`any` отключает проверку типа: с ним разрешены любые операции, и он расползается по присваиваниям и вызовам, заражая соседний код. `unknown` — безопасная альтернатива: в него можно положить что угодно, но использовать без сужения нельзя. `never` — пустое множество значений: тип функции, которая всегда бросает или зациклена, и результат исчерпывающей проверки; в объединении `never` исчезает, а `T | never` равно `T`. `void` — «результат не нужен», типичный возврат обработчика. Флаг `strict` включает набор проверок: `strictNullChecks` (нет неявных `null`/`undefined`), `noImplicitAny` (запрет неявного `any`), `strictFunctionTypes` (контравариантность параметров), `strictPropertyInitialization` (поля инициализируются в конструкторе), `useUnknownInCatchVariables` (`catch (e)` даёт `unknown`), `alwaysStrict`. Сверх `strict` полезны `noUncheckedIndexedAccess` (индекс массива даёт `T | undefined`), `exactOptionalPropertyTypes`, `noImplicitOverride` и `noFallthroughCasesInSwitch`.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'let loose: any = \'текст\';\nloose = 42;\nloose.notAThing();       // проверится только в рантайме\n\nlet safe: unknown = \'текст\';\n// safe.toUpperCase();   // \'safe\' is of type \'unknown\'\nif (typeof safe === \'string\') {\n  safe.toUpperCase();    // здесь уже string\n}\n\nfunction fail(message: string): never {\n  throw new Error(message);\n}\n\nfunction assertNever(value: never): never {\n  throw new Error(`Необработанный вариант: ${JSON.stringify(value)}`);\n}',
                  caption: '`any`, `unknown` и `never` в деле',
                },
                {
                  type: 'table',
                  head: [
                    'Флаг',
                    'Что запрещает',
                    'Пример ошибки',
                  ],
                  rows: [
                    [
                      '`strictNullChecks`',
                      'Неявные `null`/`undefined`',
                      '`const s: string = null`',
                    ],
                    [
                      '`noImplicitAny`',
                      'Параметры и переменные без типа',
                      '`function f(x) {}`',
                    ],
                    [
                      '`strictFunctionTypes`',
                      'Небезопасные типы параметров',
                      'Передача `(a: unknown) => void` вместо `(a: string) => void`',
                    ],
                    [
                      '`strictPropertyInitialization`',
                      'Поля без инициализации',
                      '`class A { x: number }` без конструктора',
                    ],
                    [
                      '`useUnknownInCatchVariables`',
                      '`catch (e)` как `any`',
                      '`e.message` без сужения',
                    ],
                    [
                      '`noUncheckedIndexedAccess`',
                      'Ложную уверенность в индексе',
                      '`arr[0].toFixed()`',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: глушить проблемы `as any` и `@ts-ignore`; проверять `unknown` через `as` вместо сужения; писать `strict: false` «чтобы собралось»; использовать `!` вместо проверки на `null`; путать `never` с `void` (первый — «не возвращает управление», второй — «возвращает ничего»); считать `catch (e)` объектом с `message` под `strict`. И включайте `strict` в новом проекте сразу: позже это дороже.',
                },
              ],
            },
            {
              id: 'ts-l2-s5',
              title: 'Проверка: выведенные типы',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Соотнесите объявления с типами, которые выведет TypeScript при `strict: true`.',
                columns: [
                  '`string`',
                  '`number`',
                  '`boolean`',
                  '`string[]`',
                  '`(string | number)[]`',
                ],
                rows: [
                  {
                    label: '`let a = \'hi\'`',
                    correct: [
                      '`string`',
                    ],
                  },
                  {
                    label: '`let b = 42`',
                    correct: [
                      '`number`',
                    ],
                  },
                  {
                    label: '`let c = true`',
                    correct: [
                      '`boolean`',
                    ],
                  },
                  {
                    label: '`let d = [\'a\', \'b\']`',
                    correct: [
                      '`string[]`',
                    ],
                  },
                  {
                    label: '`let e = [1, \'a\']`',
                    correct: [
                      '`(string | number)[]`',
                    ],
                  },
                ],
                explanation: '`let` расширяет литерал до общего типа, поэтому получаются `string`, `number` и `boolean`; `const` дал бы литеральные `\'hi\'`, `42` и `true`. Массив из строк выводится как `string[]`, а смешанный массив — как `(string | number)[]` (не кортеж: длина неизвестна). Кортеж требует явной аннотации или `as const`, а `as const` дополнительно делает его `readonly` и сохраняет литералы.',
              },
            },
          ],
        },
        {
          id: 'ts-l3',
          title: 'Union, литералы, narrowing',
          minutes: 30,
          steps: [
            {
              id: 'ts-l3-s1',
              title: 'Union и литеральные типы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Объединение `A | B` означает «значение одного из типов». Без сужения доступны только операции, общие для всех членов, поэтому у `string | number` нет ни `toUpperCase`, ни `toFixed`. Литеральные типы делают объединения точными: `\'idle\' | \'loading\' | \'error\'` — это уже не «строка», а закрытый набор состояний, и опечатка `\'loding\'` станет ошибкой компиляции. Литералом может быть строка, число, `true`/`false` и `bigint`, а шаблонные строковые типы (`id-${number}`) позволяют описывать форматы вроде идентификаторов. Главная ловушка — расширение (widening): `let role = \'admin\'` выводит `string`, а не `\'admin\'`, потому что переменную можно переприсвоить. Нужен `const`, явная аннотация `const role: Role = \'admin\'` или `as const` для массива и объекта. Из массива объединение получают так: `const ROLES = [\'admin\', \'editor\'] as const; type Role = (typeof ROLES)[number]` — один источник правды для проверки и типа.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type Status = \'idle\' | \'loading\' | \'error\';\nlet current: Status = \'idle\';\n// current = \'loding\'; // Type \'"loding"\' is not assignable to type \'Status\'\n\nconst ROLES = [\'admin\', \'editor\', \'viewer\'] as const;\ntype Role = (typeof ROLES)[number];   // \'admin\' | \'editor\' | \'viewer\'\n\n// Общие операции объединения: только они и доступны\ntype Id = string | number;\nconst id: Id = 10;\n// id.toUpperCase(); // Property \'toUpperCase\' does not exist on type \'string | number\'',
                  caption: 'Закрытые наборы значений и расширение',
                },
                {
                  type: 'table',
                  head: [
                    'Запись',
                    'Что даёт',
                    'Когда выбирать',
                  ],
                  rows: [
                    [
                      '`type S = \'a\' | \'b\'`',
                      'Объединение литералов',
                      'Статусы, режимы, роли',
                    ],
                    [
                      '`const A = [\'a\', \'b\'] as const`',
                      'Кортеж литералов, из него union',
                      'Списки значений и валидация',
                    ],
                    [
                      '`enum E { A = \'a\' }`',
                      'Объект в рантайме',
                      'Нужны значения в рантайме',
                    ],
                    [
                      '`keyof T`',
                      'Объединение ключей объекта',
                      'Индексация и словари',
                    ],
                    [
                      '`${T[number]}`',
                      'Объединение значений массива',
                      'Один источник правды',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: объявить статус как `string` и потерять проверку; положить литеральный union в `let` без аннотации; ждать, что `\'admin\'` совпадёт с `\'ADMIN\'`; брать `enum` ради двух значений; забыть, что объединение с `undefined` всё равно требует проверки.',
                },
              ],
            },
            {
              id: 'ts-l3-s2',
              title: 'Narrowing: typeof, in, instanceof',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сужение (narrowing) — это анализ потока управления: в каждой ветке компилятор знает более узкий тип. `typeof` работает для примитивов и функций и возвращает `\'string\' | \'number\' | \'boolean\' | \'bigint\' | \'symbol\' | \'undefined\' | \'object\' | \'function\'`, но помнит историческую ловушку: `typeof null === \'object\'`. Проверка равенства сужает по литералу: `if (x === \'ok\')` оставит только `\'ok\'`, а `if (status !== null)` уберёт `null`. Оператор `in` проверяет наличие свойства и сужает объект по его составу: `if (\'error\' in res)`. `instanceof` работает с классами и встроенными типами (`Date`, `Error`, `Map`) и сужает объединение до нужного класса. `Array.isArray(x)` сужает `unknown` до массива. Когда встроенных средств не хватает, пишут собственный предикат: `function isUser(v: unknown): v is User` — его тело обязано быть честным, а компилятор проверять не будет. Отдельная ловушка — сужение не выводится из колбэка: `array.filter(Boolean)` не убирает `null` из типа, для этого нужен явный предикат.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type ApiResult = { ok: true; data: string[] } | { ok: false; error: string };\n\nfunction describe(result: ApiResult): string {\n  if (result.ok) {\n    return `Строк: ${result.data.length}`; // здесь data доступна\n  }\n  return result.error;                     // здесь error\n}\n\nfunction isUser(value: unknown): value is { name: string } {\n  return typeof value === \'object\' && value !== null && \'name\' in value;\n}\n\nfunction format(value: string | number | Date): string {\n  if (typeof value === \'string\') return value;\n  if (typeof value === \'number\') return value.toFixed(2);\n  return value.toISOString();              // остался Date\n}\n\n// Предикат из колбэка не выводится: тип остаётся (string | null)[]\nconst values = [\'a\', null, \'b\'];\nconst defined = values.filter(Boolean);\nconst typed = values.filter((v): v is string => v !== null); // string[]',
                  caption: 'typeof, in, instanceof и предикаты',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart TD\n  A["string | number | Date"] --> B{"typeof === \'string\'?"}\n  B -->|да| C[string]\n  B -->|нет| D{"typeof === \'number\'?"}\n  D -->|да| E[number]\n  D -->|нет| F[Date]',
                  caption: 'Сужение объединения по шагам',
                },
                {
                  type: 'note',
                  text: 'Ловушки: `typeof x === \'object\'` истинно и для `null` — добавляйте явную проверку; `in` проверяет наличие ключа, а не осмысленность значения; `instanceof` не работает для интерфейсов и типов, только для классов и встроенных конструкторов; `as` не сужает, а заставляет замолчать компилятор; предикат `v is User` легко сделать лживым, и тогда ошибка уйдёт в рантайм; `filter(Boolean)` не сужает тип элементов без явного предиката.',
                },
              ],
            },
            {
              id: 'ts-l3-s3',
              title: 'Проверка: сопоставьте guard и случай',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте проверку и ситуацию, где она уместна.',
                pairs: [
                  {
                    left: '`typeof x === \'string\'`',
                    right: 'Примитивы: строка, число, boolean, функция',
                  },
                  {
                    left: '`\'error\' in res`',
                    right: 'Наличие свойства у объекта из объединения',
                  },
                  {
                    left: '`x instanceof Date`',
                    right: 'Экземпляр класса или встроенного типа',
                  },
                  {
                    left: '`res.kind === \'success\'`',
                    right: 'Дискриминант: сужение всего union по тегу',
                  },
                  {
                    left: '`Array.isArray(x)`',
                    right: 'Массив из `unknown` или `any`',
                  },
                ],
                shuffle: true,
                explanation: '`typeof` даёт грубую проверку примитивов и функций, но `typeof null === \'object\'`, а массив тоже `object`. `in` проверяет присутствие свойства, поэтому хорошо работает для вариантов объекта, где различающее поле может отсутствовать. `instanceof` опирается на прототип и работает только с классами и встроенными конструкторами — для интерфейса его применить нельзя. Сравнение с литералом по общему полю (`kind`, `status`, `type`) — самый надёжный способ сузить дискриминированное объединение. `Array.isArray` — точечная проверка массива.',
              },
            },
            {
              id: 'ts-l3-s4',
              title: 'Discriminated unions и exhaustive switch',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Дискриминированное объединение — это union объектов с общим литеральным полем-тегом (`kind`, `type`, `status`). Тег превращает набор «похожих объектов с необязательными полями» в закрытое множество вариантов, и `switch` по нему сужает тип в каждой ветке. Паттерн даёт три эффекта: в ветке доступны только поля своего варианта, добавление нового варианта ломает сборку там, где его не обработали, а код описывает состояние как данные, а не как флаги. Исчерпываемость обеспечивает `never`: в `default` вызывают `assertNever(shape)`, и если какой-то вариант не обработан, компилятор ругается `Argument of type \'Circle\' is not assignable to parameter of type \'never\'`. Вместо функции можно написать `const exhaustive: never = shape;`. Не ставьте в `default` возврат значения по умолчанию — это тихо отключает проверку исчерпываемости.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type Circle = { kind: \'circle\'; r: number };\ntype Square = { kind: \'square\'; side: number };\ntype Triangle = { kind: \'triangle\'; base: number; height: number };\ntype Shape = Circle | Square | Triangle;\n\nfunction assertNever(value: never): never {\n  throw new Error(`Неизвестная фигура: ${JSON.stringify(value)}`);\n}\n\nfunction area(shape: Shape): number {\n  switch (shape.kind) {\n    case \'circle\':\n      return Math.PI * shape.r ** 2;\n    case \'square\':\n      return shape.side ** 2;\n    case \'triangle\':\n      return (shape.base * shape.height) / 2;\n    default:\n      return assertNever(shape); // новый вариант — ошибка компиляции\n  }\n}\n\ntype Handlers = Record<Shape[\'kind\'], (shape: Shape) => number>;',
                  caption: 'Исчерпывающий разбор вариантов',
                },
                {
                  type: 'list',
                  items: [
                    'Один литеральный тег на объединение, без `string` — иначе сужение перестаёт работать.',
                    'Поля каждого варианта обязательны для него; не делайте всё опциональным.',
                    '`default` — только `assertNever`, без возврата «на всякий случай».',
                    '`Record<Shape[\'kind\'], ...>` ловит забытый обработчик ещё до `switch`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Частые ошибки: тег объявлен как `string`, и сужение рассыпается; в `default` стоит `return undefined`, и новая фигура молча даёт `undefined`; варианты описаны флагами `isCircle?`/`isSquare?` — тогда запрещённых комбинаций нет; в `switch` забыт `return` или `break`, и результат теряется после провала.',
                },

                {
                  "type": "runtime",
                  "runtime": {
                    "language": "typescript",
                    "task": "Реализуйте pick<T, K extends keyof T>(obj, keys): объект только с выбранными ключами.",
                    "starterCode": "function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {\n  // ...\n}\n",
                    "solution": "function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {\n  const out = {} as Pick<T, K>;\n  for (const key of keys) out[key] = obj[key];\n  return out;\n}\n",
                    "functionName": "pick",
                    "tests": [
                      {
                        "name": "два поля",
                        "args": [
                          {
                            "a": 1,
                            "b": 2,
                            "c": 3
                          },
                          [
                            "a",
                            "c"
                          ]
                        ],
                        "expected": {
                          "a": 1,
                          "c": 3
                        }
                      }
                    ],
                    "hint": "Скопируйте только переданные ключи.",
                    "forbidden": []
                  }
                }
              ,
                {
                  "type": "js",
                  "js": {
                    "language": "typescript",
                    "task": "Напишите типизированную функцию add(a: number, b: number): number и напечатайте add(2, 3).",
                    "starterCode": "// объявите add с типами\n",
                    "solution": "const add = (a: number, b: number): number => a + b;\nconsole.log(add(2, 3));\n",
                    "expectedStdout": "5",
                    "normalize": "trim",
                    "timeoutMs": 5000,
                    "hint": "Типы параметров и возвращаемого значения указываются через двоеточие."
                  }
                }
              ],
            },
            {
              id: 'ts-l3-s5',
              title: 'Проверка: исчерпывающий switch',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Допишите `area(shape)`: разберите все фигуры через `switch (shape.kind)`, а в `default` вызовите `assertNever(shape)`, чтобы новый вариант ломал компиляцию.',
                starterCode: 'type Circle = { kind: \'circle\'; r: number };\ntype Square = { kind: \'square\'; side: number };\ntype Triangle = { kind: \'triangle\'; base: number; height: number };\ntype Shape = Circle | Square | Triangle;\n\nfunction assertNever(value: never): never {\n  throw new Error(\'Неизвестная фигура\');\n}\n\nfunction area(shape: Shape): number {\n  // ваш код\n}\n',
                placeholder: 'switch (shape.kind) { ... }',
                mustInclude: [
                  {
                    pattern: '(?:function|const)\\s+area\\b',
                    message: 'Объявите функцию area',
                  },
                  {
                    pattern: 'switch\\s*\\(\\s*shape\\.kind\\s*\\)',
                    message: 'Разбирайте по дискриминанту shape.kind',
                  },
                  {
                    pattern: 'case\\s*\'circle\'\\s*:',
                    message: 'Добавьте ветку для circle',
                  },
                  {
                    pattern: 'case\\s*\'triangle\'\\s*:',
                    message: 'Обработайте все три варианта',
                  },
                  {
                    pattern: 'default\\s*:',
                    message: 'Добавьте default для исчерпывающей проверки',
                  },
                  {
                    pattern: 'assertNever\\s*\\(\\s*shape\\s*\\)',
                    message: 'Вызовите assertNever(shape) в default',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'default\\s*:\\s*return\\s+(?!assertNever\\b)',
                    message: 'default не должен возвращать значение в обход проверки: только assertNever',
                  },
                  {
                    pattern: 'as\\s+any\\b',
                    message: 'Не подавляйте проверку через as any',
                  },
                ],
                explanation: 'Решение: `switch (shape.kind)` с ветками `\'circle\'`, `\'square\'` и `\'triangle\'`; каждая возвращает площадь, а `default` вызывает `assertNever(shape)`. Пока все варианты обработаны, в `default` остаётся `never`; новая фигура в `Shape` ломает сборку с понятным сообщением. Возврат из `default` или `as any` защиту уничтожают.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'ts-m2',
      title: 'Функции и объекты',
      lessons: [
        {
          id: 'ts-l4',
          title: 'Функции и generics',
          minutes: 30,
          steps: [
            {
              id: 'ts-l4-s1',
              title: 'Type parameters и вывод типов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Generic — это способ параметризовать тип, не теряя связи между аргументом и результатом. Объявление `function identity<T>(value: T): T` вводит type parameter `T`: он виден только внутри сигнатуры и тела функции и при каждом вызове подставляется конкретным типом. В скомпилированном JavaScript от `T` не остаётся ничего: одна функция обслуживает все типы, поэтому generic-код не создаёт копий в рантайме и не умеет проверять типы во время выполнения. TypeScript выводит аргументы из фактических значений: `identity(42)` даёт `number`, а `identity(\'a\')` — `string`, потому что строковый литерал в изменяемом контексте расширяется. Если параметр встречается только в возвращаемом типе (`function parse<T>(): T`), выводить не из чего — подставится `unknown` или default, и понадобится явный аргумент: `parse<User>()`. `const` type parameter (`<const T extends readonly unknown[]>`, TS 5.0) сохраняет литералы и readonly-кортежи там, где обычный вывод их расширяет.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Generic-функции, вывод и const type parameter',
                  code: 'function identity<T>(value: T): T {\n  return value;\n}\n\nconst a = identity(42);          // number\nconst b = identity(\'привет\');    // string: литерал расширен\n\n// const type parameter сохраняет литералы и readonly\nfunction tuple<const T extends readonly unknown[]>(items: T): T {\n  return items;\n}\nconst t = tuple([1, \'a\']);       // readonly [1, \'a\']\n\nfunction map<T, U>(items: readonly T[], fn: (item: T) => U): U[] {\n  return items.map(fn);\n}\n\nconst pair = <A, B>(x: A, y: B): [A, B] => [x, y]; // в .tsx: <A, B,>\n// const broken = <T>(x: T) => x;  // в .tsx это JSX, а не generic',
                },
                {
                  type: 'list',
                  items: [
                    '`T` без ограничения не даёт доступа к свойствам: `value.length` внутри generic-функции — ошибка компиляции, пока не добавлен constraint.',
                    'Generic не заменяет рантайм-валидацию: `JSON.parse(text) as T` — обещание компилятору, а не проверка; данные валидируют zod-схемой или guard-функцией.',
                    'Один параметр в нескольких позициях связывает аргументы: `merge<T>(a: T, b: T)` не даст смешать разные типы без явного union.',
                  ],
                },
              ],
            },
            {
              id: 'ts-l4-s2',
              title: 'Constraints, defaults и ключи',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ограничение (`constraint`) задаётся через `extends` и говорит, какие типы допустимы: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][]`. Внутри функции известно ровно то, что обещает constraint, — не больше: с `T extends { id: string }` можно читать `obj.id`, но нельзя вызвать `obj.save()`. Без ограничения единственная безопасная операция с `T` — вернуть его как есть. Связка `K extends keyof T` привязывает ключ к объекту: компилятор проверит, что `\'name\'` существует в `T`, и выведет тип значения `T[K]`. Параметры по умолчанию (`<T = unknown>`) подставляются, когда вывод не удался и явный аргумент не передан; на аргументы функции default не влияет. В TypeScript 5.0 появились `const` type parameters: `<const T extends readonly unknown[]>` выводит кортеж литералов вместо `unknown[]`. Порядок параметров важен: более поздние могут ссылаться на более ранние (`<T, K extends keyof T>`), обратное невозможно.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'keyof-ограничение, default и ошибка без constraint',
                  code: 'function getProp<O extends object, K extends keyof O>(obj: O, key: K): O[K] {\n  return obj[key];\n}\nconst user = { id: 1, name: \'Аня\' };\nconst name = getProp(user, \'name\'); // string\n// getProp(user, \'age\');            // ошибка: \'age\' нет в keyof O\n\nfunction pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {\n  return items.map((item) => item[key]);\n}\nconst names = pluck([user], \'name\'); // string[]\n\n// default срабатывает, если тип не выведен и не передан явно\ntype Box<T = string> = { value: T };\nconst box: Box = { value: \'ok\' };   // Box<string>\n\nfunction merge<A extends object, B extends object>(a: A, b: B): A & B {\n  return { ...a, ...b };\n}\n\nfunction broken<T>(value: T) {\n  return value.length; // Property \'length\' does not exist on type \'T\'\n}',
                },
                {
                  type: 'note',
                  text: 'Constraint — контракт для вызывающего кода, а не проверка данных в рантайме: `T extends { id: string }` исчезает после компиляции. `keyof` от объединения — пересечение ключей (`keyof (A | B)` равен `keyof A & keyof B`), поэтому `K extends keyof T` не примет ключ, который есть только у одного члена union. Не пишите `extends any` или `extends unknown`: они ничего не ограничивают, только маскируют ошибку.',
                },
              ],
            },
            {
              id: 'ts-l4-s3',
              title: 'Проверка: вывод типов и constraints',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о generic-функциях верны?',
                options: [
                  {
                    id: 'a',
                    text: 'Если параметр встречается только в возвращаемом типе, вывести его из аргументов нельзя — нужен явный тип или default.',
                  },
                  {
                    id: 'b',
                    text: 'Ограничение `<T extends { id: string }>` проверяется в рантайме перед каждым вызовом функции.',
                  },
                  {
                    id: 'c',
                    text: 'Внутри функции с `<T>` без ограничений нельзя обращаться к `length` и другим свойствам: известно только, что `T` — любой тип.',
                  },
                  {
                    id: 'd',
                    text: '`<T extends string>` сохраняет литеральный тип аргумента (`\'a\'`), а `<T>` без ограничения расширяет его до `string`.',
                  },
                  {
                    id: 'e',
                    text: 'Generic-параметры попадают в скомпилированный JavaScript, и их можно прочитать во время выполнения.',
                  },
                ],
                correct: [
                  'a',
                  'c',
                  'd',
                ],
                explanation: 'Вывод идёт из аргументов (и иногда из контекста результата), поэтому параметр только в возвращаемой позиции требует явного аргумента. Ограничение — типовая проверка на этапе компиляции, в рантайме её нет. Без constraint у `T` нет известных свойств, поэтому `value.length` не компилируется. Литералы расширяются до `string`/`number` в свободном параметре, но constraint `extends string` сохраняет литерал. В JavaScript generic-параметров не существует: стирание типов убирает их полностью.',
              },
            },
            {
              id: 'ts-l4-s4',
              title: 'Перегрузки и generic-компоненты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Перегрузка — это несколько сигнатур с одним именем и одна реализация. Вызывающему коду видны только сигнатуры; реализация не участвует в проверке вызовов, но должна быть совместима со всеми вариантами, поэтому её параметры обычно шире — union, `unknown` или `any`. TypeScript выбирает первую подходящую сигнатуру сверху вниз, так что общие варианты ставят после специфичных. Возвращаемый тип может зависеть от аргумента: `parse(value: string): object` и `parse(value: object): string`. Если варианты различаются только типом результата, лучше union или generic. Generic-компоненты: `function List<T>(props: ListProps<T>)` выводит `T` из `items` прямо в JSX, но `React.FC` стирает параметр — объявляйте компонент обычной функцией; generic-стрелка в `.tsx` требует запятой — `<T,>`.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Перегрузки, generic-компонент и generic-хук',
                  code: 'function parse(value: string): Record<string, unknown>;\nfunction parse(value: Record<string, unknown>): string;\nfunction parse(value: string | Record<string, unknown>) {\n  return typeof value === \'string\' ? JSON.parse(value) : JSON.stringify(value);\n}\n\n// специфичная сигнатура первой: иначе до неё не дойдёт очередь\nfunction format(value: Date): string;\nfunction format(value: string | number): string;\nfunction format(value: Date | string | number): string {\n  return value instanceof Date ? value.toISOString() : String(value);\n}\n\ntype ListProps<T> = {\n  items: readonly T[];\n  render: (item: T, index: number) => React.ReactNode;\n};\nfunction List<T>({ items, render }: ListProps<T>) {\n  return <ul>{items.map((item, i) => <li key={i}>{render(item, i)}</li>)}</ul>;\n}\nconst users = [{ id: 1, name: \'Аня\' }];\n<List items={users} render={(u) => u.name} />; // T = { id: number; name: string }\n\nfunction useFetch<T>(url: string): Promise<T> {\n  return fetch(url).then((res) => res.json() as Promise<T>);\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Реализация не участвует в выборе перегрузки: лишний тип, который она принимает, снаружи не вызвать.',
                    'Перегрузки с одинаковыми параметрами и разным результатом компилятор не различит: нужен discriminant или generic.',
                    '`as Promise<T>` в `useFetch` — обещание без валидации: проверяйте форму ответа на границе.',
                  ],
                },
                {
                  type: 'runtime',
                  runtime: {
                    language: 'typescript',
                    task: 'Реализуйте generic-функцию unique<T>(items: readonly T[]): T[], которая убирает повторы, сохраняя порядок первого появления.',
                    starterCode: 'function unique<T>(items: readonly T[]): T[] {\n  // ваш код\n}\n',
                    solution: 'function unique<T>(items: readonly T[]): T[] {\n  return [...new Set(items)];\n}\n',
                    functionName: 'unique',
                    tests: [
                      { name: 'числа', args: [[1, 2, 1, 3, 2]], expected: [1, 2, 3] },
                      { name: 'строки', args: [['a', 'b', 'a']], expected: ['a', 'b'] },
                      { name: 'пустой', args: [[]], expected: [] },
                    ],
                    hint: 'Set сохраняет порядок вставки; spread превращает его обратно в массив.',
                  },
                },
              ],
            },
            {
              id: 'ts-l4-s5',
              title: 'Проверка: generic-функция pluck',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Допишите `pluck`: она принимает массив объектов и ключ, а возвращает массив значений этого ключа. Нужны параметры `T` и `K`, ограничение `K extends keyof T` и возвращаемый тип `T[K][]`. Используйте `map`, без `any` и приведения типов.',
                starterCode: 'function pluck(items, key) {\n  // ваш код\n}',
                placeholder: 'Допишите сигнатуру и тело функции...',
                mustInclude: [
                  {
                    pattern: '<\\s*T\\s*,',
                    message: 'Объявите параметр `T` в сигнатуре: `pluck<T, K ...>`.',
                  },
                  {
                    pattern: 'K\\s+extends\\s+keyof\\s+T',
                    message: 'Ограничьте ключ: `K extends keyof T`.',
                  },
                  {
                    pattern: '\\.map\\s*\\(',
                    message: 'Соберите значения через `items.map(...)`.',
                  },
                  {
                    pattern: 'T\\s*\\[\\s*K\\s*\\]\\s*\\[\\s*\\]',
                    message: 'Верните `T[K][]` — массив значений выбранного ключа.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\bas\\s+any\\b|:\\s*any\\b',
                    message: 'Не используйте `any` и `as any`: ошибку нужно исправить типом, а не заглушить.',
                  },
                ],
                explanation: 'Решение: `function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] { return items.map((item) => item[key]); }`. Компилятор выводит `T` из массива и `K` из литерала ключа: `pluck(users, \'name\')` даёт `string[]`, а несуществующий ключ — ошибку. `any` в сигнатуре ломает вывод: результат перестаёт зависеть от ключа. Если ключ приходит из рантайма строкой, сузьте его guard-функцией, а не приведением.',
              },
            },
          ],
        },
        {
          id: 'ts-l5',
          title: 'Интерфейсы, типы, классы',
          minutes: 32,
          steps: [
            {
              id: 'ts-l5-s1',
              title: 'interface и type: что выбирать',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`interface` и `type` описывают форму значения и полностью стираются при компиляции — в JavaScript не остаётся ни того, ни другого. `interface` умеет только объектные формы (включая call/construct и index signature), может наследовать несколько интерфейсов через `extends A, B` и поддерживает declaration merging: одноимённые объявления складываются в один тип, а несовместимые свойства дают ошибку. `type` — псевдоним для любого типа: union, tuple, примитив, mapped, conditional, template literal, `typeof`. Он не мержится: повторное объявление — ошибка. `interface` даёт более читаемые сообщения об ошибках и лучше подходит для публичных API и расширения чужих типов, `type` незаменим для композиции и вычисляемых типов. Практическое правило: форма объекта в публичном контракте — `interface`; union и утилитарная композиция — `type`. При этом `interface extends` проверяет совместимость при объявлении, а `A & B` с конфликтующими свойствами молча даёт `never` вместо ошибки.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Наследование, слияние и композиция',
                  code: 'interface Timestamped { createdAt: Date; updatedAt: Date; }\ninterface User extends Timestamped {\n  readonly id: string;\n  name: string;\n  role: \'admin\' | \'user\';\n}\n\n// declaration merging: оба объявления — один и тот же Window\ninterface Window { analytics?: { track(event: string): void } }\ndeclare global { interface Window { appVersion: string } }\n\ntype Role = User[\'role\'];                         // \'admin\' | \'user\'\ntype UserPatch = Partial<Omit<User, \'id\' | \'createdAt\'>>;\ntype Pair<T> = readonly [T, T];                   // tuple — только type\ntype WithMeta<T> = T & { meta: { source: string } };\n\ninterface ApiClient {\n  (path: string): Promise<unknown>;                 // call signature\n  baseUrl: string;\n}\nconst client: ApiClient = Object.assign(\n  (path: string) => fetch(path).then((r) => r.json()),\n  { baseUrl: \'/api\' }\n);',
                },
                {
                  type: 'table',
                  head: [
                    'Возможность',
                    'interface',
                    'type',
                  ],
                  rows: [
                    [
                      'Union, tuple, примитив',
                      '—',
                      'да',
                    ],
                    [
                      'Declaration merging',
                      'да',
                      '—',
                    ],
                    [
                      'Несколько предков через `extends`',
                      'да',
                      'через `&`',
                    ],
                    [
                      'Mapped/conditional/template literal',
                      '—',
                      'да',
                    ],
                    [
                      'Расширение чужих типов (Window, Express)',
                      'да',
                      '—',
                    ],
                  ],
                  caption: 'Практическая разница',
                },
              ],
            },
            {
              id: 'ts-l5-s2',
              title: 'Классы: implements, модификаторы, abstract',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Класс в TypeScript — одновременно значение и тип. `implements` проверяет, что класс реализует контракт, но не наследует реализацию: интерфейсов можно реализовать несколько, а `extends` допускает только один класс. Модификаторы доступа: `public` по умолчанию, `private` и `protected` — проверки компилятора, в JavaScript остаётся обычное поле; `readonly` разрешает запись только в конструкторе и не защищает вложенные объекты. `abstract class` нельзя создать через `new`, он может содержать `abstract`-методы без реализации и общий код для наследников — классический template method. Приватные поля `#balance` дают настоящую рантайм-приватность: поле не существует как свойство, а обращение вне класса — синтаксическая ошибка; класс с `#`-полем становится номинальным для структурной совместимости. `override` (при `noImplicitOverride`) фиксирует намерение переопределить метод.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Абстрактная база, модификаторы и #-поле',
                  code: 'interface Shape { readonly kind: string; area(): number; }\n\nabstract class BaseShape implements Shape {\n  abstract readonly kind: string;\n  abstract area(): number;\n  describe(): string {\n    return `${this.kind}: ${this.area().toFixed(2)}`;\n  }\n}\n\nclass Circle extends BaseShape {\n  readonly kind = \'circle\';\n  constructor(private readonly radius: number) {\n    super();\n  }\n  override area(): number {\n    return Math.PI * this.radius ** 2;\n  }\n}\n\nclass Wallet {\n  #balance = 0;\n  constructor(readonly owner: string) {}\n  deposit(amount: number): void { this.#balance += amount; }\n  get balance(): number { return this.#balance; }\n}\n// wallet.#balance — синтаксическая ошибка вне класса;\n// Object.keys(wallet) не покажет \'#balance\': это не обычное свойство',
                },
                {
                  type: 'note',
                  text: '`private` в TypeScript — не безопасность: значение доступно через `as any`, `Object.keys` и отладчик, потому что в JS это обычное свойство. `#`-поля скрыты по-настоящему, но требуют целевого ES2022 или downlevel-хелпера. И не путайте `readonly` с иммутабельностью: `readonly string[]` защищает от `push`, но объекты внутри остаются изменяемыми.',
                },
              ],
            },
            {
              id: 'ts-l5-s3',
              title: 'Проверка: сопоставьте конструкции',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте конструкцию TypeScript и её поведение.',
                pairs: [
                  {
                    left: '`interface A extends B, C`',
                    right: 'Наследует несколько контрактов; реализация не наследуется',
                  },
                  {
                    left: 'Два `interface User` в разных файлах',
                    right: 'Сливаются в один тип; конфликт типов свойств — ошибка компиляции',
                  },
                  {
                    left: '`class Repo implements Store`',
                    right: 'Проверяет форму класса; требует реализовать все члены `Store`',
                  },
                  {
                    left: '`abstract class`',
                    right: 'Нельзя создать через `new`; может содержать методы без реализации',
                  },
                  {
                    left: '`#balance` в классе',
                    right: 'Приватность в рантайме; влияет на структурную совместимость классов',
                  },
                ],
                explanation: '`interface` наследует несколько интерфейсов, но реализации не даёт — её пишет класс. Одноимённые интерфейсы сливаются, и это используют для расширения чужих типов; конфликт свойств — ошибка. `implements` проверяет, что класс содержит все члены интерфейса, но не добавляет их. `abstract class` — шаблон: экземпляр не создаётся, абстрактные методы реализуют наследники. `#`-поле — нативная приватность: снаружи имя недоступно, а два класса с разными `#`-полями структурно несовместимы.',
              },
            },
            {
              id: 'ts-l5-s4',
              title: 'Generics в классах и declaration merging',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Generic-классы параметризуют не только данные, но и поведение: `class Repository<T extends { id: string }>` хранит методы, зависящие от `T`, а наследники фиксируют конкретный тип. `interface X extends SomeClass` захватывает форму класса вместе с `private`/`protected`-членами: реализовать его сможет только наследник этого класса, зато контракт отделяется от реализации. Declaration merging на практике — это module augmentation: `declare module \'express-serve-static-core\' { interface Request { user?: User } }` расширяет чужой тип без патча библиотеки; работает только для `interface` и требует, чтобы файл был модулем (с `import`/`export`). Слияние возможно для interface+interface и class+interface (интерфейс добавляет члены экземпляра), но не для `type`. Абстрактный репозиторий задаёт каркас, наследники реализуют `table` и маппинг. Фабрику, которой нужен абстрактный класс, типизируют конструктором `abstract new (...args: any[]) => T`, а инстанцирующую — обычным `new`.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Абстрактный репозиторий, augmentation и generic-фабрика',
                  code: 'abstract class Repository<T extends { id: string }> {\n  protected abstract table: string;\n  abstract findById(id: string): Promise<T | null>;\n  async save(entity: T): Promise<T> {\n    console.log(`INSERT INTO ${this.table}`, entity.id);\n    return entity;\n  }\n}\n\nclass UserRepository extends Repository<{ id: string; name: string }> {\n  protected table = \'users\';\n  async findById(id: string) {\n    return id ? { id, name: \'Аня\' } : null;\n  }\n}\n\ndeclare module \'express-serve-static-core\' {\n  interface Request { user?: { id: string; role: \'admin\' | \'user\' } }\n}\n\ntype Ctor<T> = new (...args: any[]) => T;\nfunction create<T>(ctor: Ctor<T>): T { return new ctor(); }\nconst userRepo = create(UserRepository);\nuserRepo.save({ id: \'u1\', name: \'Аня\' }); // T выведен из класса',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart TD\n  R["abstract Repository: тип T с полем id"] --> A["UserRepository: table = users"]\n  R --> B["OrderRepository: table = orders"]\n  R --> C["save(entity: T): Promise of T — общий код"]\n  A --> D["findById: Promise of User or null"]\n  B --> E["findById: Promise of Order or null"]',
                  caption: 'Каркас в базовом классе, конкретика — в наследниках',
                },
                {
                  type: 'note',
                  text: 'Merging — не магия: TypeScript складывает объявления только для интерфейсов и пространств имён; два `type` с одним именем дадут ошибку, а два `interface` с конфликтующим свойством — тоже. Module augmentation обязан находиться в модуле, иначе `declare module` станет ambient-объявлением и не сработает. Абстрактный конструктор типизируется как `abstract new`, но инстанцировать его нельзя: `new` требует конкретный класс. Augmentation глобальна: расширение ради удобства может конфликтовать с другой библиотекой.',
                },
              ],
            },
            {
              id: 'ts-l5-s5',
              title: 'Проверка: таблица возможностей',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие конструкции поддерживают каждую возможность.',
                columns: [
                  'interface',
                  'type',
                  'class',
                ],
                rows: [
                  {
                    label: 'Описывает union, tuple или примитив',
                    correct: [
                      'type',
                    ],
                  },
                  {
                    label: 'Сливается при повторном объявлении',
                    correct: [
                      'interface',
                    ],
                  },
                  {
                    label: 'Может содержать `abstract`-методы',
                    correct: [
                      'class',
                    ],
                  },
                  {
                    label: '`#field` даёт приватность в рантайме',
                    correct: [
                      'class',
                    ],
                  },
                  {
                    label: 'Существует в рантайме как значение',
                    correct: [
                      'class',
                    ],
                  },
                  {
                    label: 'Расширяет несколько интерфейсов через `extends`',
                    correct: [
                      'interface',
                    ],
                  },
                ],
                explanation: 'Union, tuple, примитивы и вычисляемые типы выражает только `type`; `interface` — исключительно объектные формы. Declaration merging есть у интерфейсов (и у пространств имён), а `type` повторно объявить нельзя. `abstract`, `#`-поля и существование в рантайме — признаки класса: интерфейс и псевдоним типа стираются. Класс реализует несколько интерфейсов через `implements`, но `extends` у него только один; интерфейс же расширяет сколько угодно предков.',
              },
            },
          ],
        },
        {
          id: 'ts-l6',
          title: 'Утилитарные типы',
          minutes: 30,
          steps: [
            {
              id: 'ts-l6-s1',
              title: 'Partial, Pick, Omit и другие утилиты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Утилитарные типы — типы-функции из стандартной библиотеки; в рантайме их нет. `Partial<T>` превращает все свойства в необязательные (shallow, только первый уровень), `Required<T>` снимает `?`, `Readonly<T>` добавляет `readonly` тоже на верхнем уровне. `Pick<T, K>` оставляет указанные ключи, `Omit<T, K>` убирает их (реализован через `Exclude`), причём `K` в `Omit` не проверяется на принадлежность `keyof T` — опечатка пройдёт молча. `Record<K, V>` строит объект с ключами `K` и значениями `V`; `Record<string, T>` — словарь, а не индексная сигнатура. `ReturnType<F>` и `Parameters<F>` извлекают типы из функции через `infer`, `ConstructorParameters` — из конструктора, `Awaited<T>` разворачивает `Promise`. Для `ReturnType` важна перегрузка: берётся последняя сигнатура, поэтому порядок объявлений влияет на результат.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Базовые утилиты и извлечение типов функции',
                  code: 'interface User { id: string; name: string; email: string; role: \'admin\' | \'user\'; }\n\ntype UserPatch = Partial<Omit<User, \'id\'>>;     // всё, кроме id, необязательно\ntype UserPreview = Pick<User, \'id\' | \'name\'>;\ntype RoleMap = Record<User[\'role\'], string[]>;  // { admin: string[]; user: string[] }\ntype FrozenUser = Readonly<User>;\n\ntype Handler = (id: string, dryRun?: boolean) => Promise<User>;\ntype Args = Parameters<Handler>;   // [id: string, dryRun?: boolean]\ntype Result = ReturnType<Handler>; // Promise<User>\ntype Resolved = Awaited<Result>;   // User\n\n// Omit не проверяет ключи: опечатка не даст ошибки\ntype Bad = Omit<User, \'emial\'>;    // User без изменений\n\n// shallow: вложенный объект остаётся обязательным\ntype Nested = { user: User };\ntype Loose = Partial<Nested>;      // { user?: User }',
                },
                {
                  type: 'table',
                  head: [
                    'Утилита',
                    'Что делает',
                    'Подводный камень',
                  ],
                  rows: [
                    [
                      '`Partial<T>`',
                      'все свойства необязательные',
                      'только верхний уровень; вложенные объекты остаются обязательными',
                    ],
                    [
                      '`Omit<T, K>`',
                      'убирает ключи `K`',
                      '`K` не проверяется по `keyof T`; на union даёт не то, что ждут',
                    ],
                    [
                      '`Record<K, V>`',
                      'объект с ключами `K`',
                      'чтение несуществующего ключа даёт `V` без `undefined`',
                    ],
                    [
                      '`Readonly<T>`',
                      'запрещает запись свойств',
                      'shallow: вложенные объекты и массивы мутабельны',
                    ],
                    [
                      '`ReturnType<F>`',
                      'тип результата функции',
                      'на перегрузках берёт последнюю сигнатуру',
                    ],
                  ],
                  caption: 'Где утилиты ведут себя не так, как кажется',
                },
              ],
            },
            {
              id: 'ts-l6-s2',
              title: 'keyof, mapped и conditional types',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`keyof T` — объединение ключей; для union объектов это пересечение (`keyof (A | B)`). `typeof` в позиции типа берёт тип значения: `const config = { retries: 3 }` даёт `{ retries: number }`, а `as const` сужает до `{ readonly retries: 3 }`; `keyof typeof config` — `\'retries\'`. Mapped types проходят по ключам: `{ [K in keyof T]: F<T[K]> }`. Homomorphic mapped type (`in keyof T`) сохраняет модификаторы, а `+?`/`-?` и `+readonly`/`-readonly` их добавляют или снимают. Переименование ключей делает `as`: `{ [K in keyof T as `on${Capitalize<K & string>}`]: ... }`, фильтрация — `as K extends ... ? K : never`. Conditional типы: `T extends U ? X : Y`, причём «голый» type parameter распределяется по union — `T extends any ? T[] : never` для `A | B` даёт `A[] | B[]`. Чтобы отключить распределение, оборачивают в кортеж: `[T] extends [U] ? X : Y`. `infer` извлекает тип из позиции (так устроены `ReturnType`, `Parameters`, `Awaited`). Template literal types строят строковые объединения.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Mapped, conditional, infer и шаблонные ключи',
                  code: 'type User = { id: string; name: string; email: string };\n\ntype Getters<T> = { [K in keyof T as `get${Capitalize<K & string>}`]: () => T[K] };\ntype UserGetters = Getters<User>;\n// { getId: () => string; getName: () => string; getEmail: () => string }\n\ntype Mutable<T> = { -readonly [K in keyof T]: T[K] };\n\ntype SubKeys<T> = { [K in keyof T as K extends `on${string}` ? K : never]: T[K] };\ntype Handlers = SubKeys<{ onClick: () => void; title: string }>; // { onClick: () => void }\n\ntype Unwrap<T> = T extends Promise<infer U> ? U : T;\ntype A = Unwrap<Promise<number>>;   // number\n\n// распределение по union и его отключение\ntype Boxed<T> = T extends any ? T[] : never;\ntype C = Boxed<\'a\' | \'b\'>;          // \'a\'[] | \'b\'[]\ntype NotDistributed<T> = [T] extends [any] ? T[] : never;\n\nconst config = { port: 8080, host: \'localhost\' } as const;\ntype ConfigKey = keyof typeof config; // \'port\' | \'host\'',
                },
                {
                  type: 'note',
                  text: 'Распределение — главный источник сюрпризов: `type Boxed<T> = T extends any ? T[] : never` на union даёт массив каждого члена, а не массив объединения. `never` в распределительном conditional схлопывается в `never`, потому что распределять не по чему. `any` в позиции проверяемого типа даёт объединение обеих веток. И не стройте рекурсивные типы без необходимости: глубокие цепочки mapped/conditional замедляют проверку и ухудшают сообщения об ошибках.',
                },
              ],
            },
            {
              id: 'ts-l6-s3',
              title: 'Проверка: порядок вычисления',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расположите шаги вычисления распределительного conditional-типа `T extends U ? X : Y` для union-типа `T`.',
                items: [
                  'Взять тип `T` и условие `T extends U`',
                  'Если `T` — union и параметр «голый», разбить его на члены',
                  'Для каждого члена отдельно проверить совместимость с `U`',
                  'Выбрать ветку `X` или `Y` и подставить в неё член',
                  'Объединить результаты через `|`',
                ],
                correct: [
                  'Взять тип `T` и условие `T extends U`',
                  'Если `T` — union и параметр «голый», разбить его на члены',
                  'Для каждого члена отдельно проверить совместимость с `U`',
                  'Выбрать ветку `X` или `Y` и подставить в неё член',
                  'Объединить результаты через `|`',
                ],
                explanation: 'Если проверяемый параметр «голый» (не обёрнут в кортеж) и его тип — union, TypeScript распределяет его по членам: условие проверяется для каждого отдельно, затем ветки объединяются через `|`. Поэтому `string | number` с условием `T extends string ? \'s\' : \'n\'` даёт `\'s\' | \'n\'`. Обёртка `[T] extends [U]` отключает распределение — union проверяется целиком. `never` даёт `never`: распределять не по чему.',
              },
            },
            {
              id: 'ts-l6-s4',
              title: 'Композиция утилит в реальном коде',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В реальном коде утилиты собирают в слои. DTO для создания и обновления выводят из доменного типа: `type UserCreate = Omit<User, \'id\' | \'createdAt\'>`, `type UserPatch = Partial<Omit<User, \'id\' | \'createdAt\'>>` — так изменение модели автоматически отражается в API. Ответы оборачивают в `ApiResponse<T>`, словари прав — в `Record<Role, Permission[]>`, ключи эндпоинтов — в template literal типы. `ReturnType<typeof createStore>` избавляет от дублирования типа стора, `Parameters<typeof fetchUser>` — от типа аргументов. `satisfies` проверяет объект по типу, сохраняя литеральные типы: `const config = { retries: 3 } satisfies Config` даёт `retries: 3`, а аннотация `: Config` расширила бы до `number`. Глубокие утилиты пишут рекурсивно: `type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }`, но массивы и функции требуют отдельного ветвления, иначе получаются странные структуры.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'DTO, DeepPartial, satisfies и вывод типа стора',
                  code: 'type User = { id: string; name: string; email: string; createdAt: Date };\n\ntype UserCreate = Omit<User, \'id\' | \'createdAt\'> & { password: string };\ntype UserPatch = Partial<Omit<User, \'id\' | \'createdAt\'>>;\ntype ApiResponse<T> = { data: T; error: null } | { data: null; error: string };\n\ntype DeepPartial<T> = T extends (infer U)[]\n  ? DeepPartial<U>[]\n  : T extends object\n    ? { [K in keyof T]?: DeepPartial<T[K]> }\n    : T;\n\nconst defaults = { retries: 3, timeout: 5_000 } satisfies Record<string, number>;\nconst retries: 3 = defaults.retries; // литерал, а не number\n\nfunction createStore(initial: User) {\n  return { get: () => initial };\n}\ntype Store = ReturnType<typeof createStore>; // { get: () => User }\n\ntype Endpoints = \'/users\' | \'/orders\';\ntype RouteMap = { [K in Endpoints as `GET ${K}`]: () => Promise<unknown> };',
                },
                {
                  type: 'list',
                  items: [
                    '`Partial<T>` не делает вложенные объекты необязательными: для patch-DTO с вложенностью нужен `DeepPartial` или явные вложенные `Partial`.',
                    '`Omit` с индексной сигнатурой не удаляет ключ из строкового индекса: `Omit<Record<string, T>, \'id\'>` всё ещё допускает `id`.',
                    '`Readonly<T>` защищает только верхний уровень; для массивов нужен `readonly T[]`, а объекты внутри остаются мутабельными.',
                    'Не выносите «типовую гимнастику» в публичный контракт: сложные conditional-типы ухудшают ошибки и IntelliSense, проще именованный интерфейс.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Утилиты — инструмент, а не самоцель. Если тип получается через пять вложенных `Omit`/`Pick`/conditional, вероятно, стоит упростить модель. Проверяйте вычисленные типы тестами (`expectTypeOf`, `tsd`) и следите за `tsc --generateTrace`: рекурсивные mapped-типы по большим union — частая причина медленной компиляции.',
                },
              ],
            },
            {
              id: 'ts-l6-s5',
              title: 'Проверка: Parameters и ReturnType',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Функция объявлена как `function request(url: string, init?: RequestInit) {}`. Сколько элементов в типе `Parameters<typeof request>`?',
                correct: 2,
                placeholder: 'Число',
                explanation: '`Parameters<F>` возвращает кортеж параметров: `[url: string, init?: RequestInit]`. Необязательный параметр всё равно занимает позицию в кортеже, поэтому элементов два, а не один; `length` такого кортежа равен 2. Rest-параметр разворачивался бы в вариативную часть. `ReturnType<typeof request>` при этом даёт `void`. И помните, что `Parameters` работает только с функциональным типом: для класса нужен `ConstructorParameters`, а для перегруженной функции — последняя сигнатура.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'ts-m3',
      title: 'Продвинутая система типов',
      lessons: [
        {
          id: 'ts-l7',
          title: 'Type guards и assertions',
          minutes: 45,
          steps: [
            {
              id: 'ts-l7-s1',
              title: 'Narrowing: сужение union по потоку управления',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'TypeScript не проверяет типы в рантайме: после компиляции остаются обычные объекты, а аннотации стираются. Проверки `typeof`, `instanceof` и `in` нужны не движку, а анализатору: они сужают (narrow) union в ветке. Сужение идёт по потоку управления: компилятор проходит `if/else`, `switch`, ранние `return` и `throw` и для каждой точки вычисляет набор возможных типов. Поэтому внутри `if (typeof value === \'string\')` переменная имеет тип `string`, а после блока — снова union. `typeof` различает `string`, `number`, `boolean`, `undefined`, `object`, `function`, `symbol` и `bigint`, но `null` тоже даёт `object`. `instanceof` работает с классами, а `in` проверяет наличие свойства.',
                },
                {
                  type: 'list',
                  items: [
                    '`typeof value === \'object\'` пропускает `null`: добавляйте проверку `value !== null`.',
                    '`in` сужает только объектные типы; для `unknown` сначала нужен `typeof`.',
                    'Поле-дискриминатор (`kind`, `type`, `status`) — самый устойчивый способ разделить union.',
                    'Сужение на `let` не переносится в колбэк: внутри `setTimeout` переменная снова union.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type Shape =\n  | { kind: \'circle\'; radius: number }\n  | { kind: \'square\'; side: number }\n  | { kind: \'rect\'; w: number; h: number };\n\nfunction area(shape: Shape): number {\n  switch (shape.kind) {\n    case \'circle\': return Math.PI * shape.radius ** 2;\n    case \'square\': return shape.side ** 2;\n    case \'rect\': return shape.w * shape.h;\n  }\n}\n\nfunction label(value: string | number | null): string {\n  if (value === null) return \'пусто\';\n  return typeof value === \'string\' ? value.trim() : value.toFixed(2);\n}',
                  caption: 'Дискриминатор и `typeof`: одна проверка — и компилятор знает набор полей',
                },
                {
                  type: 'note',
                  text: 'Первая ошибка — думать, что `typeof` различает все объекты: `null`, `Date`, массив и `Map` дают `object`. Вторая — сужать свойство и менять его в той же ветке: после присваивания сужение сбрасывается. Третья — проверять truthiness вместо типа: `0`, `NaN` и пустая строка — валидные значения, но `if (value)` их отбросит.',
                },
              ],
            },
            {
              id: 'ts-l7-s2',
              title: 'Предикаты `x is T` и assertion-функции',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Пользовательская проверка оформляется как type predicate: функция возвращает `boolean`, а в сигнатуре указано `value is User`. Компилятор верит сигнатуре и в ветке `if (isUser(data))` считает `data` типом `User`. В рантайме остаётся обычная функция — `is User` стирается, поэтому предикат должен действительно проверять все поля, которые обещает. Assertion-функции решают смежную задачу: `function assertUser(value: unknown): asserts value is User` либо сужает переменную до конца области видимости, либо бросает исключение. Форма `asserts condition` сужает без привязки к типу, а `never` и `assertNever` ловят забытый вариант union. Ограничение: assertion-функция обязана иметь явную аннотацию возвращаемого типа и вызывается только по имени с явным типом.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type User = { id: number; email: string };\n\nfunction isUser(value: unknown): value is User {\n  if (typeof value !== \'object\' || value === null) return false;\n  const c = value as Record<string, unknown>;\n  return typeof c.id === \'number\' && typeof c.email === \'string\';\n}\n\nfunction assertUser(value: unknown): asserts value is User {\n  if (!isUser(value)) throw new TypeError(\'ожидался User\');\n}\n\ndeclare const payload: unknown;\nassertUser(payload);\npayload.email; // string',
                  caption: 'Предикат проверяет данные, assertion превращает проверку в инвариант',
                },
                {
                  type: 'table',
                  head: [
                    'Конструкция',
                    'Что проверяет',
                    'Что получает компилятор',
                  ],
                  rows: [
                    [
                      '`value is T`',
                      '`boolean`, проверка в теле',
                      'Сужение в ветке `true`',
                    ],
                    [
                      '`asserts value is T`',
                      'Бросает исключение',
                      'Сужение после вызова',
                    ],
                    [
                      '`asserts condition`',
                      'Условие без типа',
                      'Инвариант дальше по коду',
                    ],
                    [
                      '`never` + `assertNever`',
                      'Разбор union',
                      'Ошибка на новом варианте',
                    ],
                  ],
                  caption: 'Четыре формы сужения: от проверки значения до контроля исчерпываемости',
                },
                {
                  type: 'note',
                  text: 'Главная ловушка — предикат, который врёт: `isUser`, всегда возвращающий `true`, компилируется и «доказывает» что угодно, а падение случится при первом обращении к полю. Вторая — `as` внутри предиката: он скрывает пропущенную проверку. Третья — assertion без `throw`: функция вернулась, компилятор сузил тип, а данные остались неверными.',
                },
              ],
            },
            {
              id: 'ts-l7-s3',
              title: 'Проверка: предикаты и assertions',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о type predicates и assertion-функциях верны? Выберите все подходящие.',
                options: [
                  {
                    id: 'a',
                    text: '`function isUser(v: unknown): v is User` сужает `v`, если вернула `true`.',
                  },
                  {
                    id: 'b',
                    text: 'Type predicate сам проверяет поля в рантайме: достаточно `v is User`.',
                  },
                  {
                    id: 'c',
                    text: 'После `assertUser(value)` компилятор сужает `value` до `User` до конца области.',
                  },
                  {
                    id: 'd',
                    text: '`as User` и `v is User` — взаимозаменяемые способы сужения.',
                  },
                  {
                    id: 'e',
                    text: 'Assertion-функция обязана бросить исключение, иначе сужение ложно.',
                  },
                  {
                    id: 'f',
                    text: '`assertNever` с `never` ловит забытый вариант union.',
                  },
                ],
                correct: [
                  'a',
                  'c',
                  'e',
                  'f',
                ],
                explanation: 'Предикат — только сигнатура: проверка полей остаётся на авторе, поэтому b неверен. `as` — утверждение без проверки, поэтому d неверен. Assertion-функция либо сужает, либо бросает; без `throw` обещание ложно. `assertNever` принимает только `never`, поэтому новый вариант без обработки не скомпилируется.',
              },
            },
            {
              id: 'ts-l7-s4',
              title: '`as`, `satisfies` и граница `unknown`',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`as` — утверждение, а не проверка: оно говорит компилятору «считай значение этим типом» и не добавляет ни строки в вывод. Если типы не пересекаются, TypeScript требует `as unknown as T` — это сигнал, что модель данных неверна. `satisfies` проверяет совместимость выражения с типом, но не расширяет выведенный тип: литералы остаются литералами, а набор ключей объекта — известным. Аннотация `const config: Config = ...` наоборот расширяет тип и теряет точные значения. Для внешних данных берите `unknown`: он требует проверки, тогда как `any` отключает анализ и заражает соседние выражения. Граница доверия: `JSON.parse` → `unknown` → проверка → типизированное значение.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'type Route = `/${string}`;\n\nconst routes = {\n  home: \'/\',\n  user: \'/users/:id\',\n  health: \'/health\',\n} satisfies Record<string, Route>;\n// ключи известны, опечатка в имени — ошибка\n\nconst config = { mode: \'dark\', retries: 3 } as const satisfies {\n  mode: \'dark\' | \'light\';\n  retries: number;\n};\n// config.mode: \'dark\', объект readonly\n\nconst raw: unknown = JSON.parse(\'{"id":1}\');\nif (typeof raw === \'object\' && raw !== null && \'id\' in raw) {\n  const id = raw.id; // unknown, нужна проверка\n}',
                  caption: '`satisfies` сохраняет точный тип, `as` подменяет его без проверки',
                },
                {
                  type: 'table',
                  head: [
                    'Запись',
                    'Проверяет совместимость',
                    'Что делает с типом',
                  ],
                  rows: [
                    [
                      '`const x: T = expr`',
                      'Да',
                      'Расширяет до `T`, литералы теряются',
                    ],
                    [
                      '`expr satisfies T`',
                      'Да',
                      'Сохраняет точный выведенный тип',
                    ],
                    [
                      '`expr as T`',
                      'Только пересечение типов',
                      'Подменяет тип без проверки значения',
                    ],
                    [
                      '`expr as unknown as T`',
                      'Нет',
                      'Полностью отключает проверку',
                    ],
                    [
                      '`expr as const`',
                      'Нет',
                      'Делает литералы readonly и точными',
                    ],
                  ],
                  caption: 'Пять похожих записей — четыре разных контракта с компилятором',
                },
                {
                  type: 'note',
                  text: '`as` на границе — главный источник багов: `(await res.json()) as User[]` выглядит типизированно, но данные никто не проверял. Вторая ошибка — `satisfies` там, где нужен широкий тип: выражение сохранит точные ключи, и добавить новый обработчик позже не получится. Третья — `as const` делает объект `readonly`, поэтому изменение поля — ошибка компиляции. И не путайте `satisfies` с валидацией: схема проверяет данные, `satisfies` — форму выражения.',
                },
              ],
            },
            {
              id: 'ts-l7-s5',
              title: 'Проверка: напишите предикат и assertion',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Допишите предикат `isApiError` и assertion `assertApiError` для `ApiError`: это не `null`, а объект с числовым `status` и строковым `message`; assertion бросает `TypeError`.',
                starterCode: 'type ApiError = { status: number; message: string };\n\nfunction isApiError(value: unknown): value is ApiError {\n  // ваш код\n}\n\nfunction assertApiError(value: unknown): asserts value is ApiError {\n  // ваш код\n}',
                placeholder: 'Проверьте typeof, null и оба поля...',
                mustInclude: [
                  {
                    pattern: 'typeof\\s+value\\s*(?:===|!==)\\s*[^;\\n]{0,12}object',
                    message: 'Проверьте `typeof value` на объект.',
                  },
                  {
                    pattern: 'value\\s*(?:===|!==)\\s*null',
                    message: 'Исключите `null`.',
                  },
                  {
                    pattern: 'typeof\\s+[\\w.$]*status\\s*(?:===|!==)\\s*[^;\\n]{0,12}number',
                    message: 'Проверьте, что `status` — число.',
                  },
                  {
                    pattern: 'typeof\\s+[\\w.$]*message\\s*(?:===|!==)\\s*[^;\\n]{0,12}string',
                    message: 'Проверьте, что `message` — строка.',
                  },
                  {
                    pattern: 'throw\\s+new\\s+TypeError',
                    message: 'Бросьте `TypeError` при несоответствии.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\bas\\s+ApiError\\b',
                    message: 'Не приводите значение к `ApiError`.',
                  },
                ],
                explanation: '`typeof value === \'object\'` и `value !== null` отсекают примитивы и `null`, затем приведение к `Record<string, unknown>` и проверка полей через `typeof`. Assertion переиспользует предикат и бросает `TypeError`. `Number.isFinite` дополнительно отсекает `NaN`.',
              },
            },
          ],
        },
        {
          id: 'ts-l8',
          title: 'Модули и декларации',
          minutes: 45,
          steps: [
            {
              id: 'ts-l8-s1',
              title: 'ESM: import/export и type-only импорты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Современный TypeScript-проект — это ESM: каждый файл — модуль, `import` и `export` статические, зависимости видны до запуска, а сборщик удаляет неиспользуемое. Компилятор различает импорт значения и типа. Запись `import { User } from \'./types\'` становится обычным импортом, даже если `User` — только тип; во время выполнения такого экспорта может не быть, и код упадёт. Решение — `import type { User }` или inline-форма `import { type User, createUser }`. Флаг `verbatimModuleSyntax` делает поведение явным, а `isolatedModules` ловит конструкции, неразрешимые по одному файлу: реэкспорт типа нужно писать как `export type { User }`, а `const enum` запрещён. Динамический `import(\'./module\')` грузит код по требованию, побочный `import \'./styles.css\'` нужен ради эффекта.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: '// types.ts\nexport type User = { id: number; email: string };\nexport type Role = \'admin\' | \'user\';\n\n// store.ts\nimport type { User } from \'./types\';\nexport function createUser(email: string): User {\n  return { id: 1, email };\n}\nexport type { User };\n\n// user.ts\nimport { type User, createUser } from \'./store\';\nimport type { Role } from \'./types\';\nexport type { Role };\n\nconst user: User = createUser(\'a@b.c\');\nexport const isAdmin = (role: Role): boolean => role === \'admin\';',
                  caption: 'Тип и значение разводятся явно: `import type` не попадает в JS',
                },
                {
                  type: 'table',
                  head: [
                    'Синтаксис',
                    'Что делает',
                    'Когда нужен',
                  ],
                  rows: [
                    [
                      '`import type { T }`',
                      'Только тип, стирается',
                      'Аннотации и сигнатуры',
                    ],
                    [
                      '`import { type T, fn }`',
                      'Смешанный, `T` стирается',
                      'Тип и значение в строке',
                    ],
                    [
                      '`export type { T }`',
                      'Реэкспорт типа',
                      '`isolatedModules`',
                    ],
                    [
                      '`export * from \'./x\'`',
                      'Всё, кроме default',
                      'Barrel-файл',
                    ],
                    [
                      '`import(\'./x\')`',
                      'Промис, ленивая загрузка',
                      'Код по требованию',
                    ],
                    [
                      '`import \'./x.css\'`',
                      'Побочный эффект',
                      'Стили и полифилы',
                    ],
                  ],
                  caption: 'Шесть форм импорта и экспорта: что останется в рантайме',
                },
                {
                  type: 'note',
                  text: 'Ошибка новичка — включить `verbatimModuleSyntax` и оставить `import { User }`: сборка упадёт, потому что импорт типа остался в JS. Вторая — `export *` из barrel-файла: он тянет все модули в граф, ломает tree-shaking и создаёт циклы. Третья — смешивать `import type` с тем, что нужно в рантайме: декораторы, DI и `instanceof` требуют значения. `enum` компилируется в объект, поэтому `const enum` при `isolatedModules` запрещён.',
                },
              ],
            },
            {
              id: 'ts-l8-s2',
              title: 'Декларации `.d.ts`, `@types` и moduleResolution',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`.d.ts` — файл только с типами: он описывает форму модуля, но не выполняется. `declare function`, `declare const`, `declare class` и `interface` описывают контракт, а `export` делает файл модулем. Для библиотеки на JS декларации либо поставляются с пакетом (поле `types` в `package.json`), либо отдельно в `@types/<name>`. TypeScript подхватывает `node_modules/@types` автоматически, если не заданы `types` или `typeRoots`. Свои декларации кладут в `src/types/*.d.ts` и добавляют в `include`; ambient-модуль `declare module \'legacy-lib\'` работает только в файле без top-level `import`/`export`, иначе это module augmentation. `moduleResolution` определяет поиск: `bundler` — для Vite и webpack, `node16`/`nodenext` — для Node с `exports` и явными расширениями, `node10` — устаревший.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: '// src/types/legacy.d.ts\ndeclare module \'legacy-lib\' {\n  export interface Payload {\n    id: number;\n    tags: string[];\n  }\n  export function parse(input: string): Payload;\n}\n\n// src/main.ts\nimport { parse } from \'legacy-lib\';\nconst payload = parse(\'{"id":1,"tags":[]}\');\npayload.tags; // string[]',
                  caption: 'Декларация в `.d.ts` и импорт в отдельном файле',
                },
                {
                  type: 'table',
                  head: [
                    'Настройка',
                    'Что включает',
                    'Типичная ошибка',
                  ],
                  rows: [
                    [
                      '`moduleResolution: bundler`',
                      '`exports` для Vite и webpack',
                      'Ставить в Node-библиотеке',
                    ],
                    [
                      '`moduleResolution: node16`',
                      'Node: `exports` и расширения',
                      'Забыть `.js` в импорте',
                    ],
                    [
                      '`types: [\'vite/client\']`',
                      'Только эти глобальные пакеты',
                      'Ждать автоподхвата `@types/node`',
                    ],
                    [
                      '`paths`',
                      'Алиасы для компилятора',
                      'Ждать работы в рантайме',
                    ],
                    [
                      '`skipLibCheck`',
                      'Не проверять `.d.ts` зависимостей',
                      'Считать лечением неверных типов',
                    ],
                  ],
                  caption: 'Настройки, которые чаще всего расходятся между редактором и сборкой',
                },
                {
                  type: 'note',
                  text: 'Три ошибки. Первая: `skipLibCheck: true` прячет конфликты версий `@types`, но не делает декларации правильными — если типы пакета неверны, ошибка переедет в вызов. Вторая: файл `types.d.ts` с `import` превращается в модуль, и `declare module \'x\'` внутри становится дополнением, а не объявлением. Третья: `moduleResolution: bundler` в Node-библиотеке: код соберётся, а при публикации импорты без расширений упадут в рантайме.',
                },
              ],
            },
            {
              id: 'ts-l8-s3',
              title: 'Проверка: синтаксис модулей',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте синтаксис модулей и деклараций с его назначением.',
                pairs: [
                  {
                    left: '`import type { User }`',
                    right: 'Только тип, исчезает в JS',
                  },
                  {
                    left: '`export type { Role }`',
                    right: 'Реэкспорт типа при `isolatedModules`',
                  },
                  {
                    left: '`declare module \'legacy-lib\'`',
                    right: 'Ambient-описание модуля в `.d.ts`',
                  },
                  {
                    left: '`types: [\'vite/client\']`',
                    right: 'Ограничивает глобальные декларации',
                  },
                  {
                    left: '`exports` в `package.json`',
                    right: 'Точки входа и условия пакета',
                  },
                  {
                    left: '`moduleResolution: bundler`',
                    right: 'Поиск по `exports` без расширений',
                  },
                ],
                explanation: '`import type` и `export type` стираются, а при `isolatedModules` явность обязательна. `declare module` в файле без импортов объявляет ambient-модуль, а в модуле — дополняет существующий. Поле `types` ограничивает автоподключение `@types/*`, `exports` задаёт точки входа пакета, а `bundler` читает `exports`, но не требует расширений, в отличие от `node16`.',
              },
            },
            {
              id: 'ts-l8-s4',
              title: 'Публикация пакета: `exports`, `types` и сборка',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Публикация — это контракт: потребитель видит только то, что попало в пакет и описано в `package.json`. Минимум для типизированного пакета: `name`, `version`, `files` (что попадёт в tarball), `exports` с условиями и `types`. Условие `types` должно идти первым, иначе сборщик может взять JS-ветку и не найти декларации. Для ESM-пакета укажите `type: module`, а точку входа опишите условиями `types`, `import`, `require` — тогда TypeScript при `node16` увидит правильные декларации для обеих систем модулей. Сборка: `tsc --declaration --emitDeclarationOnly` для `.d.ts` плюс сборщик для JS либо один `tsc` с `outDir`. Проверяйте `npm pack --dry-run` и версию по semver: ломающие изменения — только мажором.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  code: '{\n  "name": "@acme/typed-client",\n  "version": "1.2.0",\n  "type": "module",\n  "main": "./dist/index.cjs",\n  "types": "./dist/index.d.ts",\n  "exports": {\n    ".": {\n      "types": "./dist/index.d.ts",\n      "import": "./dist/index.js",\n      "require": "./dist/index.cjs"\n    }\n  },\n  "files": ["dist"],\n  "scripts": {\n    "build": "tsc -p tsconfig.build.json && vite build",\n    "prepublishOnly": "npm run build && npm test"\n  },\n  "peerDependencies": { "typescript": ">=5.0" }\n}',
                  caption: '`package.json` типизированного ESM-пакета с CJS-совместимостью',
                },
                {
                  type: 'table',
                  head: [
                    'Поле',
                    'Зачем',
                    'Ошибка',
                  ],
                  rows: [
                    [
                      '`files`',
                      'Белый список файлов в tarball',
                      'Забыли `dist`, и пакет пустой',
                    ],
                    [
                      '`exports`',
                      'Точки входа и условия',
                      '`types` не первый — типы не находятся',
                    ],
                    [
                      '`types`',
                      'Главный файл деклараций',
                      'Указан `.ts` вместо `.d.ts`',
                    ],
                    [
                      '`type: module`',
                      'Все `.js` — ESM',
                      'Смешали `require` без CJS-сборки',
                    ],
                    [
                      '`peerDependencies`',
                      'Версия хоста, не дублируется',
                      'Забыли — у потребителя две копии',
                    ],
                  ],
                  caption: 'Пять полей, которые проверяют в первую очередь',
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка — публиковать `src` без `dist` и без `files`: пакет работает у автора, но падает у потребителя. Вторая — `types` внутри `exports` после `import`: TypeScript при `node16` идёт по условиям по порядку и до `types` не доходит. Третья — «dual package hazard»: ESM и CJS копии создают разные классы и singleton-состояние. И проверяйте `npm pack --dry-run`: он показывает ровно то, что получат пользователи.',
                },
              ],
            },
            {
              id: 'ts-l8-s5',
              title: 'Проверка: импорты и декларации',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски терминами из урока.',
                text: 'Type-only импорт пишется как `import ____ { User } from \'./types\'` и стирается компилятором. Декларации типов для npm-пакета хранят в файле с расширением ____. Чтобы TypeScript подхватил глобальные декларации только из `vite/client`, в `compilerOptions` указывают поле ____. Для Vite-проекта `moduleResolution` — ____, а для Node-библиотеки — `node16` или `nodenext`.',
                blanks: [
                  {
                    accepted: [
                      'type',
                    ],
                    hint: 'ключевое слово перед списком',
                  },
                  {
                    accepted: [
                      'd.ts',
                      '.d.ts',
                      'd ts',
                    ],
                    hint: 'два символа через точку',
                  },
                  {
                    accepted: [
                      'types',
                    ],
                    hint: 'поле tsconfig',
                  },
                  {
                    accepted: [
                      'bundler',
                      'Bundler',
                    ],
                    hint: 'режим для сборщиков',
                  },
                ],
                explanation: '`import type` стирается, поэтому имя типа не попадает в JS. Декларации распознаются по `.d.ts`, а поле `types` в tsconfig ограничивает автоподключение `@types/*`. `bundler` понимает `exports` и не требует расширений; в Node нужен `node16` или `nodenext`, иначе относительные импорты без `.js` упадут в рантайме.',
              },
            },
          ],
        },
        {
          id: 'ts-l9',
          title: 'DOM, fetch и runtime-валидация',
          minutes: 50,
          steps: [
            {
              id: 'ts-l9-s1',
              title: 'DOM: типы элементов, generics и события',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'DOM-типы приходят из `lib.dom.d.ts`: `Node` — база дерева, `Element` — узел с атрибутами, `HTMLElement` — элемент со стилями и обработчиками, `HTMLInputElement` — конкретный тег со своими полями. `document.querySelector` возвращает `Element | null`, и до проверки обращаться к `.value` нельзя. Дженерик `querySelector<HTMLInputElement>(\'#email\')` — это приведение, а не проверка: селектор может совпасть с `div`, и код упадёт на `.value`. `querySelectorAll` возвращает `NodeListOf<Element>`, который итерируется только при подключённом `DOM.Iterable` в `lib` — `Array.from` решает проблему без правки конфига. События типизируются по имени: `addEventListener(\'click\', e => ...)` выводит `MouseEvent`, но `e.target` и `e.currentTarget` имеют тип `EventTarget | null`, поэтому нужен `instanceof`.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'const form = document.querySelector<HTMLFormElement>(\'#signup\');\nform?.addEventListener(\'submit\', (event) => {\n  event.preventDefault();\n  if (!(event.currentTarget instanceof HTMLFormElement)) return;\n  const data = new FormData(event.currentTarget);\n  const email = data.get(\'email\');\n  if (typeof email !== \'string\') return;\n  console.log(email.trim());\n});\n\nconst cards = document.querySelectorAll(\'.card\');\nfor (const card of Array.from(cards)) {\n  if (card instanceof HTMLElement) card.hidden = true;\n}',
                  caption: 'Проверка `instanceof` превращает `EventTarget` в конкретный элемент',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    'Что гарантирует',
                    'Чего не гарантирует',
                  ],
                  rows: [
                    [
                      '`Node`',
                      'Узел дерева',
                      'Атрибуты и стили',
                    ],
                    [
                      '`Element`',
                      'Тег, атрибуты, `querySelector`',
                      'Поля конкретного тега',
                    ],
                    [
                      '`HTMLElement`',
                      'Стили, `dataset`, обработчики',
                      'Что это `input` или `form`',
                    ],
                    [
                      '`HTMLInputElement`',
                      '`value`, `checked`, `type`',
                      'Что элемент есть в DOM',
                    ],
                    [
                      '`EventTarget`',
                      '`addEventListener`',
                      'Что цель — элемент',
                    ],
                  ],
                  caption: 'Иерархия DOM: чем ниже тип, тем больше полей и меньше гарантий',
                },
                {
                  type: 'note',
                  text: 'Ошибки из прода: `document.querySelector(\'#app\')!` — non-null assertion не проверяет ничего, и при подключении скрипта до разметки будет `Cannot read properties of null`. `querySelector<HTMLInputElement>` без проверки — то же приведение. `e.target` вместо `e.currentTarget` ломает делегирование: target — вложенный элемент. И `NodeListOf` в `for...of` без `DOM.Iterable` даёт TS2488.',
                },
              ],
            },
            {
              id: 'ts-l9-s2',
              title: '`fetch`, `JSON.parse` и схемы zod',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`fetch` типизирован только на уровне запроса: он возвращает `Promise<Response>`, а `response.json()` — `Promise<any>`. Ошибки HTTP не отклоняют промис: 404 и 500 — это успешно завершённый `fetch`, поэтому проверяйте `response.ok` и бросайте исключение сами. Обёртка вида `getJson<T>(url): Promise<T>` создаёт иллюзию типа: `T` не проверяется. Правильная граница — `unknown`: `const payload: unknown = await response.json()`, дальше runtime-валидация. `JSON.parse` тоже возвращает `any` — присваивайте результат `unknown`, иначе `any` расползётся. Схема zod объединяет проверку и тип: `z.object` описывает форму, `.parse` бросает `ZodError`, `.safeParse` возвращает результат-объединение, а `z.infer` выводит статический тип, который не может разойтись с проверкой.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'import { z } from \'zod\';\n\nconst UserSchema = z.object({\n  id: z.number().int().positive(),\n  email: z.email(),\n  name: z.string().min(1),\n  role: z.enum([\'admin\', \'user\']).default(\'user\'),\n});\ntype User = z.infer<typeof UserSchema>;\n\nasync function getJson<T>(url: string, schema: z.ZodType<T>): Promise<T> {\n  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  const raw: unknown = await res.json();\n  return schema.parse(raw);\n}\n\nconst user = await getJson(\'/api/me\', UserSchema);',
                  caption: 'Одна граница: `unknown` на входе, `T` на выходе после `parse`',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  A[HTTP-ответ] --> B[response.json]\n  B --> C[unknown]\n  C --> D{schema.safeParse}\n  D -->|success| E[T: типизировано]\n  D -->|error| F[ZodError: path и message]',
                  caption: 'Данные становятся типом только после проверки',
                },
                {
                  type: 'note',
                  text: '`as User` после `res.json()` — самая дорогая ошибка: сервер может вернуть `{error: ...}`, а приложение читает `user.email`. Вторая: `catch` вокруг `parse` глотает `ZodError` и возвращает `null` — теряются `path` и `message` из `issues`. Третья: `z.object` по умолчанию отбрасывает лишние ключи (strip); для полного объекта есть `.passthrough()`, для запрета — `.strict()`. В zod 4 проверки вынесены в отдельные схемы: `z.email()`, `z.url()`.',
                },
              ],
            },
            {
              id: 'ts-l9-s3',
              title: 'Проверка: тип или runtime-проверка',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Разделите конструкции: только тип на этапе компиляции или реальная проверка во время выполнения.',
                columns: [
                  'Только тип (стирается)',
                  'Проверка в рантайме',
                ],
                rows: [
                  {
                    label: '`(await res.json()) as User`',
                    correct: [
                      'Только тип (стирается)',
                    ],
                  },
                  {
                    label: '`UserSchema.parse(raw)`',
                    correct: [
                      'Проверка в рантайме',
                    ],
                  },
                  {
                    label: '`response.ok`',
                    correct: [
                      'Проверка в рантайме',
                    ],
                  },
                  {
                    label: '`interface User`',
                    correct: [
                      'Только тип (стирается)',
                    ],
                  },
                  {
                    label: '`isUser(raw)` с проверкой полей',
                    correct: [
                      'Проверка в рантайме',
                    ],
                  },
                  {
                    label: '`querySelector<HTMLInputElement>(\'#email\')`',
                    correct: [
                      'Только тип (стирается)',
                    ],
                  },
                ],
                explanation: '`as` и generic у `querySelector` живут только в типах: в JS от них ничего не остаётся, поэтому неверные данные дойдут до бизнес-логики. `interface` — тоже описание формы. Реальную проверку делают `parse`, `safeParse`, предикаты с телом и `response.ok`; но `response.ok` проверяет статус HTTP, а не форму тела.',
              },
            },
            {
              id: 'ts-l9-s4',
              title: 'Контракт API: схемы как источник истины',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Типизация API начинается с контракта, а не с `interface`. Если схема zod объявлена в одном месте, из неё выводятся и проверка, и тип: `z.infer` не даст им разойтись, а `z.ZodType<T>` позволит передать схему в общий клиент. Ответ эндпоинта описывайте дискриминированным union: `{ ok: true; data: T } | { ok: false; error: ApiError }`, тогда обработку ошибок проверит компилятор. Вложенные схемы переиспользуйте через `.extend`, `.pick`, `.omit`, `.partial`; для дат — `z.iso.datetime()` и `.transform` в `Date`, но помните, что `transform` меняет выходной тип и должен идти последним.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  code: 'const ApiErrorSchema = z.object({ code: z.string(), message: z.string() });\n\nconst MeResponseSchema = z.discriminatedUnion(\'ok\', [\n  z.object({ ok: z.literal(true), data: UserSchema }),\n  z.object({ ok: z.literal(false), error: ApiErrorSchema }),\n]);\ntype MeResponse = z.infer<typeof MeResponseSchema>;\n\nasync function request<T>(input: string, schema: z.ZodType<T>): Promise<T> {\n  const res = await fetch(input);\n  const raw: unknown = await res.json();\n  const parsed = schema.safeParse(raw);\n  if (!parsed.success) {\n    const first = parsed.error.issues[0];\n    throw new Error(`${first.path.join(\'.\')}: ${first.message}`);\n  }\n  return parsed.data;\n}\n\nconst result = await request(\'/api/me\', MeResponseSchema);\nif (!result.ok) console.error(result.error.code);',
                  caption: 'Дискриминированный ответ API и разбор ошибок по путям',
                },
                {
                  type: 'table',
                  head: [
                    'Подход',
                    'Плюсы',
                    'Риски',
                  ],
                  rows: [
                    [
                      '`as User` и `getJson<T>`',
                      'Быстро, ноль кода',
                      'Не проверены, падение в глубине',
                    ],
                    [
                      '`interface` и ручные `if`',
                      'Без зависимостей',
                      'Легко забыть поле',
                    ],
                    [
                      'Схема zod и `z.infer`',
                      'Один источник истины',
                      'Стоимость и размер бандла',
                    ],
                    [
                      '`safeParse` и union-ответ',
                      'Ошибка как данные',
                      'Обработка в каждом вызове',
                    ],
                  ],
                  caption: 'Четыре способа типизировать ответ и их цена',
                },
                {
                  type: 'note',
                  text: 'Главная ошибка — валидировать ответ дважды и по-разному: `fetch`-обёртка проверяет `UserSchema`, а компонент ещё раз приводит `as User`. Вторая — `transform` в середине схемы: следующие проверки видят уже преобразованное значение, а выходной тип меняется неочевидно. Третья — валидировать весь ответ целиком: выбирайте `.pick`. И не смешивайте `parse` и `safeParse` в одном слое.',
                },
              ],
            },
            {
              id: 'ts-l9-s5',
              title: 'Проверка: порядок обработки ответа',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги обработки ответа API в правильном порядке — от сырых данных до типизированного значения.',
                items: [
                  'Получить `Response` и проверить `response.ok`',
                  'Прочитать тело: `await response.json()` в `unknown`',
                  'Проверить форму через `schema.safeParse(raw)`',
                  'Обработать `parsed.success === false`: разобрать `issues`',
                  'Вернуть `parsed.data` с выведенным типом',
                ],
                correct: [
                  'Получить `Response` и проверить `response.ok`',
                  'Прочитать тело: `await response.json()` в `unknown`',
                  'Проверить форму через `schema.safeParse(raw)`',
                  'Обработать `parsed.success === false`: разобрать `issues`',
                  'Вернуть `parsed.data` с выведенным типом',
                ],
                explanation: 'Сначала проверяется транспорт: `response.ok` отсекает 4xx и 5xx, которые `fetch` не считает ошибкой. Тело читается один раз и сразу в `unknown` — так `any` из `json()` не попадает в код. Затем `safeParse`: ветка ошибки разбирает `issues`, ветка успеха возвращает `parsed.data` уже типом `T`. Возвращать `parsed.data` до `success` нельзя: в union-результате этого поля ещё нет.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'ts-m4',
      title: 'Практика',
      lessons: [
        {
          id: 'ts-l10',
          title: 'Конфигурация и сборка',
          minutes: 30,
          steps: [
            {
              id: 'ts-l10-s1',
              title: 'strict: что включает и где границы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`strict: true` — это пакет проверок, а не один флаг. В него входят `noImplicitAny`, `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`, `useUnknownInCatchVariables`, `alwaysStrict` и `noImplicitThis`. Главный по эффекту — `strictNullChecks`: без него `null` и `undefined` совместимы со всем. `strictFunctionTypes` проверяет параметры только у функциональных типов, методы остаются бивариантными. `strictPropertyInitialization` требует инициализировать поля класса в конструкторе или помечать `!`. При этом `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noUnusedLocals` и `noPropertyAccessFromIndexSignature` в `strict` не входят — их включают отдельно. Новый проект начинайте со `strict: true`.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Строгий старт: strict плюс флаги, которые он не включает',
                  code: '{\n  "compilerOptions": {\n    "strict": true,\n    "noUncheckedIndexedAccess": true,\n    "exactOptionalPropertyTypes": true,\n    "noImplicitOverride": true,\n    "noUnusedLocals": true,\n    "noFallthroughCasesInSwitch": true,\n    "noEmit": true\n  }\n}',
                },
                {
                  type: 'list',
                  items: [
                    '`arr[0]` при `noUncheckedIndexedAccess` получает тип `T | undefined`; `for...of` этого не требует.',
                    '`catch (e)` при `useUnknownInCatchVariables` даёт `unknown`: проверьте `e instanceof Error`.',
                    '`strictPropertyInitialization` обходится инициализатором или `field?: T`, а не `!`.',
                    '`skipLibCheck` не отключает проверку вашего кода — только `.d.ts`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибка №1 — лечить сообщение через `any`: он отключает проверки и расползается по вызовам. Ошибка №2 — `!` вместо реальной проверки: компилятор верит, рантайм падает. Ошибка №3 — ослабленный tsconfig в новом пакете: его типы протекают в импортирующие модули. Для осознанных исключений используйте `// @ts-expect-error` с причиной: он упадёт, когда ошибка исчезнет, в отличие от `// @ts-ignore`.',
                },
              ],
            },
            {
              id: 'ts-l10-s2',
              title: 'target, lib и moduleResolution',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`target` отвечает за синтаксис: TypeScript понижает `async`, классы и optional chaining, а также подставляет helpers. `lib` отвечает за типы глобальных API: `DOM`, `ES2022`, `DOM.Iterable`. Это разные оси: `target: "ES2022"` не добавляет `fetch` в рантайм, а `lib: ["DOM"]` не создаёт `document` — только описывает его. `module` задаёт формат модулей, `moduleResolution` — алгоритм поиска. Приложению на Vite подходят `module: "ESNext"` и `moduleResolution: "Bundler"`: разрешены импорты без расширения и учитывается `exports`. Библиотеке для Node нужен `NodeNext`, иначе сгенерированные импорты не совпадут с резолвом. `isolatedModules` и `verbatimModuleSyntax` обязательны, если файлы транспилируются по одному: они запрещают конструкции, требующие межфайлового анализа.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'tsconfig приложения на Vite',
                  code: '{\n  "compilerOptions": {\n    "target": "ES2022",\n    "lib": ["ES2022", "DOM", "DOM.Iterable"],\n    "module": "ESNext",\n    "moduleResolution": "Bundler",\n    "types": ["vite/client"],\n    "isolatedModules": true,\n    "verbatimModuleSyntax": true,\n    "noEmit": true\n  },\n  "include": ["src", "vite.config.ts"]\n}',
                },
                {
                  type: 'table',
                  head: [
                    'Настройка',
                    'Что делает',
                    'Типичная ошибка',
                  ],
                  rows: [
                    [
                      'target: ES2022',
                      'Синтаксис и helpers',
                      'Ждать полифилы Promise или fetch',
                    ],
                    [
                      'lib: ["DOM"]',
                      'Типы глобальных API',
                      'Оставить DOM в серверном пакете',
                    ],
                    [
                      'moduleResolution: Bundler',
                      'Резолв как у сборщика',
                      'Публиковать такую библиотеку для Node',
                    ],
                    [
                      'types: ["vite/client"]',
                      'Ограничивает автоподключение @types',
                      'Забыть node и получить ошибку process',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: '`vite build` не проверяет типы: esbuild стирает аннотации, и ошибки доживают до продакшена — ставьте `tsc --noEmit` перед сборкой. `moduleResolution: "node"` — устаревший алиас `node10`, он не понимает `exports`. `allowImportingTsExtensions` требует `noEmit` или `emitDeclarationOnly`. `skipLibCheck: true` обычно оправдан: чужие `.d.ts` ломаются чаще вашего кода. И не путайте `types` с `lib`: `types` ограничивает автоподключение пакетов `@types/*`, а не список глобальных API.',
                },
              ],
            },
            {
              id: 'ts-l10-s3',
              title: 'Проверь себя: флаги и сборка',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о tsconfig и сборке верны? Выберите все подходящие варианты.',
                options: [
                  {
                    id: 'a',
                    text: '`strict: true` включает `noUncheckedIndexedAccess` и `exactOptionalPropertyTypes`',
                  },
                  {
                    id: 'b',
                    text: 'Если включён `strict`, отдельный флаг `strictNullChecks` переопределить нельзя',
                  },
                  {
                    id: 'c',
                    text: '`skipLibCheck` ускоряет сборку, пропуская проверку `.d.ts`, но не отключает проверку ваших `.ts`',
                  },
                  {
                    id: 'd',
                    text: 'Vite и esbuild проверяют типы перед выпуском бандла',
                  },
                  {
                    id: 'e',
                    text: '`moduleResolution: "bundler"` — правильный выбор для пакета, который будут импортировать в Node',
                  },
                  {
                    id: 'f',
                    text: '`declaration: true` заставляет `tsc` выпускать `.d.ts`; esbuild сам их не генерирует',
                  },
                  {
                    id: 'g',
                    text: '`lib` задаёт типы глобальных API, но не добавляет полифилы в рантайм',
                  },
                ],
                correct: [
                  'c',
                  'f',
                  'g',
                ],
                explanation: '`strict` не включает `noUncheckedIndexedAccess` и `exactOptionalPropertyTypes` — это отдельные флаги. Отдельный `strictNullChecks` при `strict: true` переопределить можно, хотя делать это не стоит. `skipLibCheck` пропускает проверку деклараций, но ваш код проверяется. Vite и esbuild только транспилируют, поэтому типы проверяет `tsc`. `declaration` генерирует `tsc`, а esbuild декларации не выпускает. `lib` влияет только на компилятор и не добавляет API в рантайм.',
              },
            },
            {
              id: 'ts-l10-s4',
              title: 'paths, declaration output и качество кода',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`paths` — удобство на уровне типов, но `tsc` не переписывает `@/api` в относительный путь. Рантайм должен резолвить алиас сам: в Vite через `resolve.alias`, в Node через `imports` или загрузчик. Держите `paths` и `resolve.alias` синхронными. `declaration: true` выпускает `.d.ts`, `declarationMap` связывает их с исходниками, `emitDeclarationOnly` оставляет только типы. В `package.json` поле `types` и условие `"types"` в `exports` должны указывать на существующие файлы; в `exports` условие `types` ставят первым. `isolatedDeclarations` требует явных аннотаций, зато позволяет генерировать декларации параллельно. `tsc` и ESLint не заменяют друг друга: первый проверяет типы, второй — правила и опасные паттерны.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Отдельный build-конфиг: только декларации, без тестов',
                  code: '{\n  "extends": "./tsconfig.json",\n  "compilerOptions": {\n    "noEmit": false,\n    "declaration": true,\n    "declarationMap": true,\n    "emitDeclarationOnly": true,\n    "outDir": "dist/types",\n    "rootDir": "src"\n  },\n  "exclude": ["src/**/*.test.ts", "src/**/*.test-d.ts"]\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Сначала `tsc -p tsconfig.build.json` выпускает `dist/types/*.d.ts`, затем `vite build` собирает JS.',
                    '`files: ["dist"]` и `exports` не дают опубликовать тесты и исходники; `types` в `exports` идёт раньше `import`.',
                    '`rootDir: "src"` сохраняет структуру путей, иначе декларации окажутся в неожиданных каталогах.',
                    'Type-aware ESLint (`recommendedTypeChecked`) ловит `no-floating-promises` и `no-misused-promises`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не публикуйте `src` вместо `dist` и не указывайте `types` на несуществующий файл. В монорепозитории используйте project references (`composite: true`), иначе `tsc -b` не соберёт пакеты инкрементально. Type-aware линт работает медленнее обычного, поэтому генерируемый код и `dist` исключайте из проверки. И помните: `paths` в опубликованном пакете не работают у потребителя — либо относительные импорты, либо `imports` в `package.json`.',
                },
              ],
            },
            {
              id: 'ts-l10-s5',
              title: 'Код: tsconfig для Vite',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Соберите `tsconfig.json` для Vite-приложения: `strict`, `target` ES2022, `lib` с DOM, `module` ESNext, `moduleResolution` Bundler, псевдоним `@/*` → `./src/*` и проверка без эмита.',
                starterCode: '{\n  "compilerOptions": {\n    "target": "ES2020",\n    "module": "CommonJS"\n  },\n  "include": ["src"]\n}',
                placeholder: '"strict": true,\n    "moduleResolution": "Bundler",\n    "paths": { "@/*": ["./src/*"] },\n    "noEmit": true',
                mustInclude: [
                  {
                    pattern: '"strict"\\s*:\\s*true',
                    message: 'Включите "strict": true',
                  },
                  {
                    pattern: '"target"\\s*:\\s*"ES2022"',
                    message: 'Укажите "target": "ES2022"',
                  },
                  {
                    pattern: '"lib"\\s*:\\s*\\[[\\s\\S]*?"DOM"',
                    message: 'Добавьте DOM в "lib"',
                  },
                  {
                    pattern: '"module"\\s*:\\s*"ESNext"',
                    message: 'Укажите "module": "ESNext"',
                  },
                  {
                    pattern: '"moduleResolution"\\s*:\\s*"[Bb]undler"',
                    message: 'Укажите "moduleResolution": "Bundler"',
                  },
                  {
                    pattern: '"paths"\\s*:\\s*\\{[\\s\\S]*?"@/\\*"\\s*:\\s*\\[\\s*"\\./src/\\*"\\s*\\]',
                    message: 'Добавьте псевдоним "@/*": ["./src/*"]',
                  },
                  {
                    pattern: '"noEmit"\\s*:\\s*true',
                    message: 'Проверяйте типы без эмита: "noEmit": true',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '"strict"\\s*:\\s*false',
                    message: 'Не отключайте strict',
                  },
                  {
                    pattern: '"module"\\s*:\\s*"CommonJS"',
                    message: 'Для Vite нужен ESNext, а не CommonJS',
                  },
                  {
                    pattern: '"noEmit"\\s*:\\s*false',
                    message: 'Оставьте "noEmit": true',
                  },
                ],
                explanation: 'Для Vite нужен `target: ES2022`, `lib` с `DOM`, `module: ESNext` и `moduleResolution: Bundler`. `strict: true` включает базовые проверки, `noEmit: true` оставляет tsc только проверяющим, а сборку отдаёт Vite. `paths` работает на этапе типов, поэтому в `vite.config.ts` нужен ещё `resolve.alias`. `CommonJS` и `noEmit: false` противоречат сценарию.',
              },
            },
          ],
        },
        {
          id: 'ts-l11',
          title: 'Тестирование и миграция',
          minutes: 30,
          steps: [
            {
              id: 'ts-l11-s1',
              title: 'Тесты на Vitest: типы без any',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тесты на Vitest — обычные TS-файлы, и их тоже проверяет `tsc`. Типы приходят из пакета `vitest`: `describe`, `it`, `expect` и `vi` импортируются явно, а глобальный режим требует `types: ["vitest/globals"]` в tsconfig. Главный источник `any` — моки. `vi.fn<typeof fetch>()` задаёт сигнатуру, `vi.mocked(obj.method)` сохраняет тип метода и добавляет mock-API, а `MockedFunction<typeof fn>` удобен в helper-функциях. Табличные тесты типизируют кортежем: `it.each<[string, number]>([...])`, иначе аргументы станут `any`. Фикстуры проверяйте через `satisfies Order`, а не `as Order`: `satisfies` сохраняет литеральные типы и ловит лишние поля. `expect(...).rejects` и `resolves` возвращают промис — их нужно `await`, иначе тест пройдёт до проверки.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Типизированный мок fetch и табличный тест без any',
                  code: 'import { describe, expect, it, vi } from \'vitest\';\nimport { fetchOrders, type Order } from \'./orders\';\n\nconst order = {\n  id: \'o-1\',\n  total: 1200,\n  status: \'paid\',\n} satisfies Order;\n\ndescribe(\'fetchOrders\', () => {\n  it(\'возвращает заказы и держит тип\', async () => {\n    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(\n      new Response(JSON.stringify([order]), { status: 200 }),\n    );\n    vi.stubGlobal(\'fetch\', fetchMock);\n\n    const result = await fetchOrders();\n\n    expect(result).toEqual([order]);\n    expect(fetchMock).toHaveBeenCalledWith(\'/api/orders\');\n  });\n\n  it.each<[string, number]>([\n    [\'o-1\', 1200],\n    [\'o-2\', 0],\n  ])(\'принимает заказ %s на сумму %d\', (id, total) => {\n    expect(id).toMatch(/^o-\\d+$/);\n    expect(total).toBeGreaterThanOrEqual(0);\n  });\n});',
                },
                {
                  type: 'note',
                  text: 'Не исключайте тесты из typecheck: ошибка типа в тесте — такая же поломка, как в коде. Держите отдельный `tsconfig.test.json` с `types: ["vitest/globals", "node"]`, если используете глобалы, и не включайте тесты в build-конфиг. `vi.mock` поднимается в начало файла, поэтому фабрика не видит переменные модуля — импортируйте внутри через `importOriginal`. Мок, возвращающий неполный объект, лучше типизировать через `Partial<Order>`, а не `as Order`: тогда тест не притворяется, что данные полные.',
                },
              ],
            },
            {
              id: 'ts-l11-s2',
              title: 'Type-level тесты: tsd и expect-type',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Runtime-тест проверяет поведение, но не тип: функция может вернуть `string` вместо `number`, и `expect` этого не заметит, если значение не сравнивается с типом. Type-level тесты фиксируют контракт на этапе компиляции. В Vitest есть `expectTypeOf` и `assertType`; пакет `expect-type` даёт тот же DSL без раннера, а `tsd` — CLI, который компилирует файлы `*.test-d.ts` и падает при расхождении. `expectTypeOf(fn).returns.toEqualTypeOf<Order[]>()` проверяет точное совпадение, `.toMatchTypeOf<T>()` — совместимость. `tsd` добавляет `expectType`, `expectError`, `expectAssignable` и `expectNotAssignable`. Тестируйте публичную поверхность: сигнатуры экспортов, вывод generics, сужение union. Если библиотека публикует `.d.ts`, гоняйте `tsd` против `dist/index.d.ts` — это ловит ошибки, которых нет в исходниках.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'expectTypeOf в Vitest: точный тип параметра и результата',
                  code: '// orders.test-d.ts\nimport { expectTypeOf, it } from \'vitest\';\nimport { parseOrder, type Order } from \'./orders\';\n\nit(\'parseOrder сужает unknown до Order\', () => {\n  expectTypeOf(parseOrder).parameter(0).toEqualTypeOf<unknown>();\n  expectTypeOf(parseOrder).returns.toEqualTypeOf<Order | null>();\n});',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'tsd проверяет уже собранные декларации',
                  code: '// test-d/client.test-d.ts\nimport { expectError, expectType } from \'tsd\';\nimport { createClient } from \'../dist/index.js\';\n\nconst client = createClient({ baseUrl: \'/api\' });\nexpectType<string>(client.baseUrl);\nexpectError(createClient({}));',
                },
                {
                  type: 'note',
                  text: '`expectError` проходит только если строка действительно содержит ошибку типа; после изменения сообщений тест может упасть, даже если контракт стал лучше. `// @ts-expect-error` — минимальный заменитель tsd: он проверяет наличие ошибки на следующей строке, но не её вид. Не тестируйте `any`: `toEqualTypeOf<any>()` пропустит что угодно. Type-тесты должны попадать в CI (`tsc --noEmit` или `vitest --typecheck`), иначе они существуют только в редакторе.',
                },
              ],
            },
            {
              id: 'ts-l11-s3',
              title: 'Проверь себя: инструменты тестирования',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент или приём с его ролью в тестах.',
                pairs: [
                  {
                    left: '`vi.mocked(fn)`',
                    right: 'Типизированная обёртка над моком: сохраняет сигнатуру и добавляет mock-API',
                  },
                  {
                    left: '`expectTypeOf(fn).returns.toEqualTypeOf<T>()`',
                    right: 'Проверка точного типа возвращаемого значения на этапе компиляции',
                  },
                  {
                    left: '`tsd`',
                    right: 'CLI-раннер файлов `*.test-d.ts` с `expectType` и `expectError`',
                  },
                  {
                    left: '`// @ts-expect-error`',
                    right: 'Утверждение, что следующая строка обязана содержать ошибку типов',
                  },
                  {
                    left: '`test.each([...] as const)`',
                    right: 'Табличные кейсы с сохранением литеральных типов кортежа',
                  },
                  {
                    left: '`vi.stubGlobal(\'fetch\', mock)`',
                    right: 'Подмена глобального `fetch` с восстановлением после теста',
                  },
                ],
                shuffle: true,
                explanation: '`vi.mocked` не создаёт мок, а типизирует существующий. `expectTypeOf` проверяет типы при компиляции и не требует запуска теста в рантайме. `tsd` работает как отдельный CLI по файлам `*.test-d.ts`, а `@ts-expect-error` — минимальная проверка ожидаемой ошибки. `as const` сохраняет литералы в табличных кейсах, `stubGlobal` подменяет глобал и восстанавливает его после теста.',
              },
            },
            {
              id: 'ts-l11-s4',
              title: 'Миграция JS → TS и постепенный strict',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Миграция — это не переписывание, а сужение неизвестности. Начните с `allowJs: true` и `checkJs: true`, добавьте `tsc --noEmit` в CI, но не меняйте код: вы получите карту ошибок. Затем типизируйте границы — API-клиент, хранилище, публичные функции: их типы дают максимальный эффект. Файлы переименовывайте по одному, от листьев графа зависимостей к корню, чтобы каждый шаг компилировался и тесты оставались зелёными. `noImplicitAny` включайте раньше `strictNullChecks`: он дешевле и сразу убирает неявные `any`. `strictNullChecks` — самый большой источник правок, его включают отдельным этапом, без параллельных фич. Новые файлы сразу пишите строго: ослабленный tsconfig для старых зон не должен распространяться на весь проект.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Промежуточный tsconfig: JS уже проверяется, nullability ещё не блокирует',
                  code: '{\n  "compilerOptions": {\n    "allowJs": true,\n    "checkJs": true,\n    "noEmit": true,\n    "strict": false,\n    "noImplicitAny": true,\n    "strictNullChecks": false,\n    "skipLibCheck": true\n  },\n  "include": ["src"]\n}',
                },
                {
                  type: 'table',
                  head: [
                    'Этап',
                    'Флаг',
                    'Что происходит',
                  ],
                  rows: [
                    [
                      '1. Карта',
                      'allowJs + checkJs',
                      'JS-файлы проверяются, ошибок может быть много',
                    ],
                    [
                      '2. Границы',
                      'noImplicitAny',
                      'Неявные any становятся ошибками, API получает типы',
                    ],
                    [
                      '3. Nullability',
                      'strictNullChecks',
                      'Самый большой объём правок: null и undefined',
                    ],
                    [
                      '4. Строгость',
                      'strictFunctionTypes + strictPropertyInitialization',
                      'Проверяются функции и поля классов',
                    ],
                    [
                      '5. Долг',
                      'noUncheckedIndexedAccess',
                      'Индексы и `arr[0]` требуют проверки',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не делайте big-bang миграцию: один PR на весь проект невозможно отревьюить, а `any` становится цементом. Не заменяйте ошибки на `// @ts-ignore`: используйте `// @ts-expect-error` с комментарием и задачей, и считайте их количество — это метрика долга. Не включайте `strictNullChecks` вместе с крупной фичей: правки смешаются. Для сторонних библиотек ставьте `@types/*`, для необъявленных модулей — локальный `declare module` с минимальным контрактом, а не `any`. `skipLibCheck: true` на время миграции прагматичен; отключайте его, когда появится время на чужие декларации.',
                },
              ],
            },
            {
              id: 'ts-l11-s5',
              title: 'Проверь себя: порядок миграции',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы миграции JS-проекта на TypeScript от первого к последнему.',
                items: [
                  'Добавить TypeScript, `allowJs`/`checkJs` и `tsc --noEmit` в CI, не меняя код',
                  'Типизировать границы: API-клиент, хранилище и публичные функции, включить `noImplicitAny`',
                  'Переименовывать модули `.js` → `.ts` по одному, начиная с листьев графа зависимостей',
                  'Включить `strictNullChecks` и разобрать `null`/`undefined` в потоке данных',
                  'Включить остальные strict-флаги, убрать `any` и сократить подавления',
                  'Закрепить `strict: true` для новых файлов и проверять `tsc` и тесты в CI',
                ],
                correct: [
                  'Добавить TypeScript, `allowJs`/`checkJs` и `tsc --noEmit` в CI, не меняя код',
                  'Типизировать границы: API-клиент, хранилище и публичные функции, включить `noImplicitAny`',
                  'Переименовывать модули `.js` → `.ts` по одному, начиная с листьев графа зависимостей',
                  'Включить `strictNullChecks` и разобрать `null`/`undefined` в потоке данных',
                  'Включить остальные strict-флаги, убрать `any` и сократить подавления',
                  'Закрепить `strict: true` для новых файлов и проверять `tsc` и тесты в CI',
                ],
                explanation: 'Сначала проект должен получить компилятор и карту ошибок без изменения поведения. Затем типизируются границы и включается дешёвый `noImplicitAny`. Переименование идёт по одному модулю от листьев к корню, чтобы сборка оставалась рабочей. `strictNullChecks` — отдельный большой этап. После него включают остальные флаги и сокращают подавления, а в конце закрепляют строгий режим и проверки в CI.',
              },
            },
          ],
        },
        {
          id: 'ts-l12',
          title: 'Практикум: типизированный API-клиент',
          minutes: 35,
          steps: [
            {
              id: 'ts-l12-s1',
              title: 'zod-схема как контракт API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'TypeScript стирает типы, поэтому данные из сети в рантайме имеют тип `unknown`, а `as Order` — обещание, которое никто не проверяет. Zod превращает схему в единственный источник правды: `z.object` описывает форму, `z.infer` выводит тип, `safeParse` возвращает результат без исключения, `parse` бросает. Для ответа API используйте `safeParse`: ошибка валидации — ожидаемая ветка, а не сбой программы. `z.discriminatedUnion(\'kind\', [...])` хорошо ложится на тегированные ошибки и состояния. Вложенные массивы, enum и даты описывайте явно: `z.array`, `z.enum`, `z.iso.datetime()`. `z.coerce.number()` помогает для query-параметров, но превращает `\'\'` и `null` в `0` — применяйте осознанно. Схема должна быть строже типа: тип выводится из неё, а не дублируется интерфейсом.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Одна схема — и runtime-проверка, и тип',
                  code: 'import { z } from \'zod\';\n\nexport const OrderSchema = z.object({\n  id: z.string().min(1),\n  total: z.number().int().nonnegative(),\n  status: z.enum([\'new\', \'paid\', \'cancelled\']),\n  createdAt: z.iso.datetime(),\n});\n\nexport type Order = z.infer<typeof OrderSchema>;\n\nexport const ServerErrorSchema = z.discriminatedUnion(\'kind\', [\n  z.object({ kind: z.literal(\'http\'), status: z.number().int() }),\n  z.object({ kind: z.literal(\'validation\'), issues: z.array(z.string()) }),\n]);\n\nexport type ServerError = z.infer<typeof ServerErrorSchema>;',
                },
                {
                  type: 'note',
                  text: 'Типичные ошибки: объявить `interface Order` рядом со схемой и получить два расходящихся контракта; использовать `as Order` после `response.json()`; вызывать `parse` в рендере и ловить исключение как ошибку UI; включать `.strict()` на ответах API — новый серверный флаг сломает клиент. По умолчанию zod отбрасывает лишние ключи — для API это forward-compatible выбор. Сообщения `error.issues` не показывайте пользователю дословно: это диагностика для логов.',
                },
              ],
            },
            {
              id: 'ts-l12-s2',
              title: 'Typed fetch wrapper и Result',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`fetch` не бросает исключение на 404 или 500: промис отклоняется только при сетевом сбое или отмене. Поэтому обёртка обязана проверить `response.ok`, разобрать JSON и провалидировать его схемой. Возвращайте `Result<T, ApiError>` вместо `throw` для ожидаемых ошибок: вызывающий не забудет `try/catch`, а discriminated union заставит обработать все ветки. `ApiError` — тоже union: `network`, `http`, `validation` и `abort`; у каждой ветки свои поля. Ошибки неизвестного происхождения ловите как `unknown` и нормализуйте.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Обёртка: сеть, HTTP, JSON и схема — каждая ошибка в своей ветке',
                  code: 'export type Result<T, E> =\n  | { ok: true; data: T }\n  | { ok: false; error: E };\n\nexport type ApiError =\n  | { kind: \'network\'; message: string }\n  | { kind: \'http\'; status: number }\n  | { kind: \'validation\'; issues: string[] }\n  | { kind: \'abort\' };\n\nexport async function request<T>(\n  path: string,\n  schema: z.ZodType<T>,\n  signal?: AbortSignal,\n): Promise<Result<T, ApiError>> {\n  let response: Response;\n  try {\n    response = await fetch(`${BASE_URL}${path}`, { signal });\n  } catch (cause) {\n    if (cause instanceof DOMException && cause.name === \'AbortError\') {\n      return { ok: false, error: { kind: \'abort\' } };\n    }\n    return { ok: false, error: { kind: \'network\', message: String(cause) } };\n  }\n\n  if (!response.ok) {\n    return { ok: false, error: { kind: \'http\', status: response.status } };\n  }\n\n  const parsed = schema.safeParse(await response.json().catch(() => undefined));\n  if (!parsed.success) {\n    return {\n      ok: false,\n      error: { kind: \'validation\', issues: parsed.error.issues.map(i => i.message) },\n    };\n  }\n  return { ok: true, data: parsed.data };\n}',
                },
                {
                  type: 'table',
                  head: [
                    'Ситуация',
                    'Result',
                    'Что делает UI',
                  ],
                  rows: [
                    [
                      '200 и схема прошла',
                      '{ ok: true, data }',
                      'Показывает данные',
                    ],
                    [
                      '200, но схема не прошла',
                      '{ ok: false, error: validation }',
                      'Сообщает о некорректном ответе, детали — в лог',
                    ],
                    [
                      '404 или 500',
                      '{ ok: false, error: http }',
                      'Показывает статус и Retry для идемпотентного запроса',
                    ],
                    [
                      'Сеть или таймаут',
                      '{ ok: false, error: network }',
                      'Предлагает повторить и проверить соединение',
                    ],
                    [
                      'AbortError',
                      '{ ok: false, error: abort }',
                      'Молча отменяет устаревший запрос',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не подменяйте `Result` исключениями «наполовину»: если функция иногда бросает, иногда возвращает `Result`, вызывающий не знает, что обрабатывать. `response.json()` тоже может упасть — парсинг тела входит в зону `validation`, а не `network`. Не типизируйте ответ через `as T`: это ровно та дыра, ради закрытия которой нужен zod. Для 401 и 403 нужны разные ветки: первая означает «нужен вход», вторая — «прав нет».',
                },
              ],
            },
            {
              id: 'ts-l12-s3',
              title: 'Проверь себя: валидация и Result',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски.',
                text: 'Ответ API приходит как `unknown`, поэтому на границе его проверяют zod-схемой через метод ____: он не бросает исключение, а возвращает результат разбора. Данные успешной ветки лежат в поле ____. Ошибку удобно вернуть как ____-объединение `{ ok: true, data } | { ok: false, error }`, и тогда компилятор заставит обработать обе ветки. `fetch` не отклоняет промис на 404, поэтому перед разбором тела проверяют `response.____`. Для отмены устаревшего запроса передают ____ и отличают отмену по `name === \'AbortError\'`.',
                blanks: [
                  {
                    accepted: [
                      'safeParse',
                      'safe-parse',
                    ],
                    hint: 'Метод схемы без исключений, camelCase',
                  },
                  {
                    accepted: [
                      'data',
                    ],
                    hint: 'Поле успешной ветки',
                  },
                  {
                    accepted: [
                      'discriminated',
                      'дискриминированное',
                      'размеченное',
                      'тегированное',
                    ],
                    hint: 'Вид объединения по общему полю',
                  },
                  {
                    accepted: [
                      'ok',
                    ],
                    hint: 'Свойство Response, латиницей',
                  },
                  {
                    accepted: [
                      'AbortSignal',
                      'signal',
                      'AbortController.signal',
                      'AbortController',
                    ],
                    hint: 'Объект отмены запроса',
                  },
                ],
                explanation: '`safeParse` возвращает `{ success, data }` или `{ success, error }` и не бросает. Данные лежат в `data`, а `Result` — дискриминированное объединение по полю `ok`. `fetch` считает 404 успешным ответом, поэтому проверяют `response.ok`. Отмену передают через `AbortSignal`.',
              },
            },
            {
              id: 'ts-l12-s4',
              title: 'Состояния экрана, рендер и тесты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Состояние экрана — это дискриминированное объединение, а не набор булевых флагов. `{ status: \'idle\' }`, `{ status: \'loading\' }`, `{ status: \'success\', orders }` и `{ status: \'error\', error }` взаимоисключающие: невозможно одновременно быть загруженным и ошибочным, и TypeScript это проверяет. В `switch` по `status` каждая ветка получает свои поля, а `default` с `assertNever(state)` ловит добавленное состояние на этапе компиляции. Ответ на устаревший запрос не должен перезаписать свежий: устраняйте гонки `AbortController` или номером запроса. Рендер — только через `textContent` и `replaceChildren`; `aria-busy` на время загрузки, `role="alert"` для ошибки, отдельное сообщение для пустого списка.',
                },
                {
                  type: 'code',
                  lang: 'typescript',
                  caption: 'Исчерпывающий switch: новое состояние ломает сборку, а не UI',
                  code: 'type State =\n  | { status: \'idle\' }\n  | { status: \'loading\' }\n  | { status: \'success\'; orders: Order[] }\n  | { status: \'error\'; error: ApiError };\n\nfunction assertNever(value: never): never {\n  throw new Error(\'Необработанное состояние\');\n}\n\nfunction render(root: HTMLElement, state: State): void {\n  root.setAttribute(\'aria-busy\', String(state.status === \'loading\'));\n  switch (state.status) {\n    case \'loading\':\n      root.replaceChildren(document.createTextNode(\'Загрузка…\'));\n      break;\n    case \'success\':\n      root.replaceChildren(...state.orders.map(order => {\n        const item = document.createElement(\'li\');\n        item.textContent = order.id;\n        return item;\n      }));\n      break;\n    case \'error\':\n      root.replaceChildren(document.createTextNode(state.error.kind));\n      break;\n    case \'idle\':\n      root.replaceChildren();\n      break;\n    default:\n      assertNever(state);\n  }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Обёртку тестируйте на подменённом `fetch`: успех, HTTP-ошибка, невалидный JSON, невалидная схема, сетевой сбой и `AbortError`.',
                    'Рендер проверяйте через Testing Library по роли и тексту: `findByRole(\'listitem\')`, `getByRole(\'alert\')`, а не по CSS-классам.',
                    'Для интеграции с контрактом используйте MSW: он перехватывает `fetch` и отдаёт те же фикстуры, что и прод.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки практикума: `isLoading` и `error` одновременно; ответ устаревшего запроса перезаписывает новый; ошибка валидации проглатывается, и UI показывает пустой список; в `textContent` кладут `error.message` от сервера и утекают внутренние детали; тестируется только успешная ветка. Для отмены проверяйте `error instanceof DOMException && error.name === \'AbortError\'`, а не текст сообщения.',
                },
              ],
            },
            {
              id: 'ts-l12-s5',
              title: 'Код: request с Result и zod',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `request<T>`: `fetch` с `signal`, проверка `response.ok`, разбор JSON как `unknown`, валидация через `schema.safeParse` и возврат `Result` с ветками `network` для сетевого сбоя, `http` для статуса и `validation` для тела. Не бросайте исключения на ожидаемых ошибках.',
                starterCode: 'import { z } from \'zod\';\n\nexport type Result<T, E> =\n  | { ok: true; data: T }\n  | { ok: false; error: E };\n\nexport type ApiError =\n  | { kind: \'network\'; message: string }\n  | { kind: \'http\'; status: number }\n  | { kind: \'validation\'; issues: string[] };\n\nexport async function request<T>(\n  url: string,\n  schema: z.ZodType<T>,\n  signal?: AbortSignal,\n): Promise<Result<T, ApiError>> {\n  // TODO: fetch, response.ok, safeParse\n}',
                placeholder: 'try {\n    const response = await fetch(url, { signal });\n    if (!response.ok) return { ok: false, error: { kind: \'http\', status: response.status } };\n  } catch (cause) { /* network */ }',
                mustInclude: [
                  {
                    pattern: 'export\\s+async\\s+function\\s+request\\s*<',
                    message: 'Сохраните сигнатуру export async function request<T>',
                  },
                  {
                    pattern: 'fetch\\(',
                    message: 'Выполните запрос через fetch',
                  },
                  {
                    pattern: '\\.ok\\b',
                    message: 'Проверьте response.ok: HTTP-ошибка не отклоняет промис',
                  },
                  {
                    pattern: 'await\\s+\\w+\\.json\\(\\)',
                    message: 'Разберите тело через await response.json()',
                  },
                  {
                    pattern: 'schema\\.safeParse\\(',
                    message: 'Валидируйте тело через schema.safeParse',
                  },
                  {
                    pattern: 'kind:\\s*[\'"]network[\'"]',
                    message: 'Верните ветку network при сбое fetch',
                  },
                  {
                    pattern: 'kind:\\s*[\'"]http[\'"]',
                    message: 'Верните ветку http при статусе не 2xx',
                  },
                  {
                    pattern: 'kind:\\s*[\'"]validation[\'"]',
                    message: 'Верните ветку validation при несоответствии схеме',
                  },
                  {
                    pattern: 'ok:\\s*true',
                    message: 'Верните успешную ветку { ok: true, data }',
                  },
                  {
                    pattern: 'ok:\\s*false',
                    message: 'Верните ошибочную ветку { ok: false, error }',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.json\\(\\)\\s+as\\s+',
                    message: 'Не утверждайте тип JSON через as: валидируйте его схемой',
                  },
                  {
                    pattern: 'schema\\.parse\\(',
                    message: 'Используйте safeParse, чтобы не бросать исключение',
                  },
                  {
                    pattern: 'as\\s+T\\b',
                    message: 'Не приводите payload к T утверждением типа',
                  },
                  {
                    pattern: 'TODO',
                    message: 'Уберите TODO: функция должна быть реализована',
                  },
                ],
                explanation: '`fetch` в `try/catch`: сбой сети даёт `network`. Затем `!response.ok` — ветка `http` со статусом. Тело читается как `unknown`, а `schema.safeParse` различает `data` и `validation`. Успех возвращает `{ ok: true, data }`, ошибки — `{ ok: false, error }`; `safeParse` не бросает.',
              },
            },

            {
              id: 'ts-l12-s6',
              title: 'Проверьте исчерпывающий union',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в switch по discriminated union добавляют `assertNever(value: never)` в default?',
                options: [
                  {
                    id: 'a',
                    text: 'Чтобы компилятор сообщил о новом варианте, который не обработан'
                  },
                  {
                    id: 'b',
                    text: 'Чтобы автоматически сериализовать объект'
                  },
                  {
                    id: 'c',
                    text: 'Чтобы отключить strictNullChecks'
                  },
                  {
                    id: 'd',
                    text: 'Чтобы превратить union в enum'
                  }
                ],
                correct: [
                  'a'
                ],
                explanation: 'Если новый вариант добавлен в union, значение в default перестаёт быть never. Компилятор подсветит забытый case до запуска приложения.'
              }
            },
            {
              id: 'ts-l12-s7',
              title: 'Сопоставьте границы доверия',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм и его задачу.',
                pairs: [
                  {
                    left: '`unknown`',
                    right: 'Безопасный тип для непроверенных внешних данных'
                  },
                  {
                    left: '`safeParse`',
                    right: 'Проверка runtime-схемы без исключения на ожидаемой ошибке'
                  },
                  {
                    left: '`AbortController`',
                    right: 'Отмена устаревшего сетевого запроса'
                  },
                  {
                    left: '`assertNever`',
                    right: 'Проверка исчерпывающего разбора union'
                  }
                ],
                explanation: 'TypeScript types исчезают в runtime, поэтому внешние данные нужно валидировать схемой, а сетевые гонки и exhaustiveness решаются отдельными механизмами.'
              }
            },
            {
              id: 'ts-l12-s8',
              title: 'Код: узкий тип после проверки',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Проверьте unknown значение через typeof и верните строку. Не используйте приведение `as string`.',
                starterCode: 'function asText(value: unknown): string { return value as string; }',
                placeholder: 'if (typeof value === \'string\') return value; throw new TypeError(\'Expected string\');',
                mustInclude: [
                  {
                    pattern: 'typeof\\s+value\\s*===\\s*[\'"]string[\'"]',
                    message: 'Проверьте тип в runtime'
                  },
                  {
                    pattern: 'throw\\s+new\\s+TypeError',
                    message: 'Отклоните значение другого типа'
                  }
                ],
                explanation: '`unknown` требует сужения типа. Assertion `as string` только убеждает компилятор и не проверяет реальное значение.'
              }
            },
            {
              id: 'ts-l12-s9',
              title: 'Проверьте обработку гонок',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что защищает UI от ответа старого запроса после смены фильтра?',
                options: [
                  {
                    id: 'a',
                    text: 'AbortController и отмена предыдущего fetch'
                  },
                  {
                    id: 'b',
                    text: 'Проверка идентификатора запроса перед применением результата'
                  },
                  {
                    id: 'c',
                    text: 'Установка timeout на 1 секунду без проверки'
                  },
                  {
                    id: 'd',
                    text: 'Проверка response.ok и схемы ответа'
                  }
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Отмена снижает лишнюю работу, request id защищает от гонки, а проверка HTTP и схемы защищает контракт. Таймер не гарантирует порядок завершения.'
              }
            },
            {
              id: 'ts-l12-s10',
              title: 'Проверьте runtime-валидацию',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой тип следует использовать для JSON, полученного из `response.json()`, до проверки схемой?',
                accepted: [
                  'unknown'
                ],
                placeholder: 'any / unknown',
                hint: 'Выберите тип, который требует явного сужения до использования.',
                explanation: '`unknown` не разрешает произвольное обращение к полям до runtime-валидации; `any` отключает проверки.'
              }
            },
          ],
        },
      ],
    },
  ],
};
