import type { Course } from './types';

export const nodejsBackendCourse: Course = {
  "slug": "nodejs-backend",
  "title": "Node.js: бэкенд на TypeScript",
  "subtitle": "Fastify, REST, PostgreSQL, auth, тесты и Docker",
  "description": "Практический курс по бэкенду на Node.js и TypeScript: event loop и модули, HTTP и Fastify, валидация и ошибки, PostgreSQL и SQL, аутентификация по cookie/JWT, тесты API, конфигурация, Docker и наблюдаемость.",
  "level": "Средний",
  "tags": [
    "Node.js",
    "TypeScript",
    "Fastify",
    "Backend",
    "PostgreSQL"
  ],
  "accent": "#5FA04E",
  "icon": "node",
  "outcomes": [
    "Понимать event loop, модули и асинхронность Node.js",
    "Строить типизированный REST API на Fastify",
    "Валидировать входные данные и обрабатывать ошибки",
    "Работать с PostgreSQL и транзакциями",
    "Делать аутентификацию и защищённые маршруты",
    "Покрывать API тестами и запускать в Docker"
  ],
  "requirements": [
    "JavaScript: функции, промисы, async/await",
    "Базовый TypeScript",
    "Понимание HTTP и SQL"
  ],
  "modules": [
    {
      "id": "node-m1",
      "title": "Runtime и TypeScript",
      "lessons": [
        {
          "id": "node-l1",
          "title": "Event loop, процессы и потоки",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l1-s1",
              "title": "Event loop: фазы и порядок работы",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Node.js выполняет JavaScript в одном основном потоке, но сам рантайм не однопоточный: сетевой ввод-вывод, файлы, DNS и часть криптографии обслуживает libuv и его пул потоков. Event loop — цикл, который забирает готовые колбэки и выполняет их по фазам. Сначала синхронно выполняется весь главный модуль, затем начинается обход: timers (setTimeout и setInterval с истёкшим сроком), pending callbacks (отложенные системные колбэки), poll (ожидание и приём ввода-вывода, выполнение большинства колбэков), check (setImmediate), close callbacks (закрытие сокетов и хэндлов). Между фазами и после каждого колбэка дренируются микрозадачи: сначала process.nextTick, затем промисы. Поэтому await не останавливает поток, а лишь откладывает продолжение функции до следующей микрозадачи. Тяжёлый синхронный цикл внутри обработчика блокирует все фазы: таймеры опаздывают, новые соединения не принимаются, а health-check не отвечает."
                },
                {
                  "type": "h3",
                  "text": "Фазы цикла и их назначение"
                },
                {
                  "type": "list",
                  "items": [
                    "timers — колбэки setTimeout и setInterval, у которых наступил срок; точность зависит от загрузки цикла.",
                    "pending callbacks — отложенные операции уровня ОС, например ошибки сокетов и повторные попытки.",
                    "poll — ядро цикла: ждёт ввод-вывод, выполняет колбэки файлов, сети и DNS; если задач нет, может спать до ближайшего таймера.",
                    "check — setImmediate; выполняется сразу после poll, поэтому внутри I/O-колбэка он раньше setTimeout.",
                    "close callbacks — события close и освобождение ресурсов.",
                    "Микрозадачи (process.nextTick, Promise.then, await) выполняются между фазами и после каждого колбэка — до перехода к следующей фазе."
                  ]
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Вывод: sync, nextTick, promise; порядок timer и immediate в главном модуле недетерминирован",
                  "code": "import { readFile } from 'node:fs/promises';\n\nprocess.nextTick(() => console.log('nextTick'));\nPromise.resolve().then(() => console.log('promise'));\nsetTimeout(() => console.log('timer'), 0);\nsetImmediate(() => console.log('immediate'));\n\nreadFile(new URL(import.meta.url), 'utf8', () => {\n  setImmediate(() => console.log('io: immediate'));\n  setTimeout(() => console.log('io: timer'), 0);\n});\n\nconsole.log('sync');"
                }
              ]
            },
            {
              "id": "node-l1-s2",
              "title": "Микрозадачи, макрозадачи и async/await",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Микрозадачи и макрозадачи — не термины стандарта, а удобная модель для предсказания порядка. К микрозадачам относят process.nextTick и промисы (then, await, queueMicrotask), к макрозадачам — таймеры, ввод-вывод и setImmediate. Микрозадачи выполняются после текущего колбэка и между фазами, причём очередь nextTick всегда идёт раньше очереди промисов. Продолжение после await — тоже микрозадача: код ниже await не выполнится синхронно, даже если промис уже выполнен. Каждый .then добавляет отдельную микрозадачу, поэтому длинная цепочка может заметно отложить таймеры. Рекурсивный nextTick или бесконечная цепочка промисов способны полностью занять цикл: ввод-вывод не получит управления. Для отложенной, но не срочной работы используйте setImmediate или setTimeout, а не микрозадачи. Не смешивайте process.nextTick с логикой, которая должна уступить вводу-выводу: рекурсивный nextTick не даёт циклу дойти до poll. Для «после текущей операции» обычно достаточно await или queueMicrotask."
                },
                {
                  "type": "h3",
                  "text": "Как читать порядок выполнения"
                },
                {
                  "type": "list",
                  "items": [
                    "Сначала выполняется весь синхронный код текущего колбэка — до последнего оператора.",
                    "Затем дренируются микрозадачи: nextTick, потом промисы; новые микрозадачи добавляются в тот же дренаж.",
                    "Только после этого цикл переходит к следующей фазе: таймеры, poll, check.",
                    "await Promise.resolve() откладывает продолжение на микрозадачу, а await new Promise((r) => setTimeout(r, 0)) — на фазу timers.",
                    "setTimeout(fn, 0) не гарантирует порядок относительно setImmediate в главном модуле: внутри I/O-колбэка setImmediate раньше.",
                    "Рекурсивный process.nextTick не уступает цикл: планировщик не увидит ввод-вывод, пока очередь не опустеет."
                  ]
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Вывод: 1, 4, 2, 5, 3 — продолжение после await раньше queueMicrotask",
                  "code": "async function load() {\n  console.log('1: load start');\n  await Promise.resolve();\n  console.log('2: after await');\n  await new Promise((resolve) => setTimeout(resolve, 0));\n  console.log('3: after timer');\n}\n\nload();\nconsole.log('4: sync end');\nqueueMicrotask(() => console.log('5: queueMicrotask'));"
                }
              ]
            },
            {
              "id": "node-l1-s3",
              "title": "Проверка: event loop",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения об event loop Node.js верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "Микрозадачи (process.nextTick и промисы) выполняются между фазами цикла и после каждого колбэка."
                  },
                  {
                    "id": "b",
                    "text": "setTimeout(fn, 0) гарантированно выполнится раньше setImmediate в главном модуле."
                  },
                  {
                    "id": "c",
                    "text": "Синхронный цикл на миллион итераций задерживает таймеры и обработку ввода-вывода."
                  },
                  {
                    "id": "d",
                    "text": "Очередь process.nextTick обрабатывается раньше очереди промисов в пределах одного дренажа микрозадач."
                  },
                  {
                    "id": "e",
                    "text": "worker_threads позволяют разделить один и тот же JS-объект между потоками без копирования."
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "Микрозадачи дренируются после каждого колбэка и между фазами, поэтому `a` верно. Порядок `setTimeout(fn, 0)` и `setImmediate` в главном модуле недетерминирован: он зависит от того, успел ли истечь таймер к моменту входа в цикл; внутри I/O-колбэка `setImmediate` идёт первым, так что `b` неверно. Синхронный CPU-код блокирует единственный JS-поток и все фазы — `c` верно. `process.nextTick` имеет отдельную очередь с приоритетом над промисами — `d` верно. Потоки не разделяют обычные объекты: они обмениваются копиями через `postMessage`, а общая память возможна только через `SharedArrayBuffer`; `e` неверно."
              }
            },
            {
              "id": "node-l1-s4",
              "title": "Blocking CPU, worker_threads и cluster",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Синхронный CPU-код — главный враг event loop. Если обработчик сортирует миллион записей, парсит огромный JSON или считает хэши в цикле, цикл не может выполнить ни таймеры, ни ввод-вывод: запросы стоят в очереди, а время ответа растёт линейно. Node не делает JavaScript параллельным сам: worker_threads запускает отдельные JS-потоки в том же процессе, cluster — несколько процессов, каждый со своим event loop и своей памятью. Пул libuv (переменная UV_THREADPOOL_SIZE, по умолчанию 4 потока) помогает только для файлов, DNS и crypto, но не для вашего JavaScript. Для CPU-задач выносите вычисления в worker, для масштабирования HTTP — поднимайте несколько процессов или инстансов за балансировщиком. Помните о цене: запуск worker — десятки миллисекунд, а обмен данными копирует структуры. cluster по умолчанию распределяет соединения round-robin, кроме Windows, где используется общий сокет; worker_threads дешевле процесса, но разделяет с ним память и падает вместе с ним."
                },
                {
                  "type": "h3",
                  "text": "worker_threads против cluster"
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "main.ts и cpu.ts: вычисление в отдельном потоке",
                  "code": "// main.ts\nimport { Worker } from 'node:worker_threads';\n\nconst worker = new Worker(new URL('./cpu.ts', import.meta.url));\nworker.on('message', (sum: number) => console.log('sum:', sum));\nworker.on('error', (error) => console.error('worker:', error));\nworker.on('exit', (code) => console.log('exit:', code));\nworker.postMessage(1_000_000);\n\n// cpu.ts\nimport { parentPort } from 'node:worker_threads';\n\nparentPort?.on('message', (n: number) => {\n  let sum = 0;\n  for (let i = 1; i <= n; i++) sum += i;\n  parentPort?.postMessage(sum);\n});"
                },
                {
                  "type": "table",
                  "head": [
                    "Критерий",
                    "worker_threads",
                    "cluster"
                  ],
                  "rows": [
                    [
                      "Модель",
                      "Потоки внутри одного процесса",
                      "Несколько процессов"
                    ],
                    [
                      "Память",
                      "Общая только через SharedArrayBuffer",
                      "Полностью изолирована"
                    ],
                    [
                      "Обмен",
                      "postMessage и structured clone",
                      "IPC через мастер-процесс"
                    ],
                    [
                      "Падение",
                      "Может уронить весь процесс",
                      "Изолировано по процессам"
                    ],
                    [
                      "Когда применять",
                      "CPU-задачи: парсинг, crypto, сжатие",
                      "HTTP-нагрузка на несколько ядер"
                    ]
                  ]
                }
              ]
            },
            {
              "id": "node-l1-s5",
              "title": "Проверка: вычисление в worker",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Реализуйте `sumInWorker(n)`: создайте Worker из `./sum-worker.ts`, отправьте число, дождитесь результата, завершите worker и верните сумму чисел от 1 до n.",
                "starterCode": "export function sumInWorker(n: number): Promise<number> {\n  // создайте Worker, отправьте n и дождитесь message\n  return Promise.reject(new Error('не реализовано'));\n}\n",
                "placeholder": "new Worker(new URL('./sum-worker.ts', import.meta.url))",
                "mustInclude": [
                  {
                    "pattern": "from\\s+['\"]node:worker_threads['\"]",
                    "message": "Импортируйте Worker из node:worker_threads."
                  },
                  {
                    "pattern": "new\\s+Worker\\s*\\(",
                    "message": "Создайте Worker через new Worker(...)."
                  },
                  {
                    "pattern": "import\\.meta\\.url",
                    "message": "Передайте путь к файлу через new URL('./sum-worker.ts', import.meta.url)."
                  },
                  {
                    "pattern": "postMessage\\s*\\(",
                    "message": "Отправьте число в worker через postMessage(n)."
                  },
                  {
                    "pattern": "['\"]message['\"]",
                    "message": "Подпишитесь на событие 'message', чтобы получить результат."
                  },
                  {
                    "pattern": "terminate\\s*\\(",
                    "message": "Завершите worker через terminate() после получения ответа."
                  }
                ],
                "explanation": "Решение: `import { Worker } from 'node:worker_threads'; export function sumInWorker(n: number): Promise<number> { return new Promise((resolve, reject) => { const worker = new Worker(new URL('./sum-worker.ts', import.meta.url)); worker.once('message', (sum: number) => { resolve(sum); void worker.terminate(); }); worker.once('error', reject); worker.postMessage(n); }); }`. Ошибку worker нужно пробрасывать в reject, иначе промис зависнет; terminate освобождает поток. В реальном коде добавьте таймаут и AbortSignal, чтобы зависший worker не жил вечно."
              }
            }
          ]
        },
        {
          "id": "node-l2",
          "title": "Модули, TypeScript и структура проекта",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l2-s1",
              "title": "ESM и CommonJS: два формата модулей",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Node.js знает две системы модулей: CommonJS (require и module.exports) и ESM (import и export). Для новых production-проектов используйте Node.js 26 LTS или 24 LTS; на них пишут новый ESM-код: в package.json добавляют \"type\": \"module\", исходники на TypeScript компилируют в ESM, а .cjs остаётся для совместимости. В ESM импорты статические: анализатор видит граф модулей до выполнения, поэтому работают подъём импортов и top-level await. В CommonJS require можно вызвать где угодно, он синхронный и кэширует модуль после первого выполнения. В ESM нет __dirname, __filename и require: используйте import.meta.dirname (Node 20.11+), import.meta.url и createRequire для старых пакетов. Относительный импорт в Node ESM указывают с расширением: './user.js', даже если исходник называется user.ts — после сборки в dist будет именно .js. Единый формат модулей на проект избавляет от двойных стандартов и неожиданного поведения при импорте CJS-зависимостей."
                },
                {
                  "type": "h3",
                  "text": "Что меняется в ESM"
                },
                {
                  "type": "list",
                  "items": [
                    "\"type\": \"module\" включает ESM для .js; .mjs — всегда ESM, .cjs — всегда CommonJS.",
                    "Импорты выполняются до тела модуля; циклические зависимости могут приводить к TDZ-ошибкам при обращении к ещё не инициализированному значению.",
                    "Вместо require используйте createRequire(import.meta.url), вместо __dirname — import.meta.dirname.",
                    "Динамический import('./module.js') возвращает промис и загружает модуль по требованию.",
                    "CommonJS-пакет импортируется из ESM: default — это module.exports; именованные экспорты зависят от статического анализа.",
                    "Поле exports в package.json задаёт публичные точки входа и скрывает внутренние файлы от глубокого импорта.",
                    "Правило проекта: один формат модулей. Не смешивайте require и import в одном файле, а для старых CJS-зависимостей используйте default import или createRequire."
                  ]
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "ESM: чтение package.json и пути через import.meta",
                  "code": "import { readFile } from 'node:fs/promises';\nimport { createRequire } from 'node:module';\n\nconst require = createRequire(import.meta.url);\nconst pkg = require('./package.json') as { version: string };\n\nawait readFile(new URL('./config.json', import.meta.url), 'utf8');\nconsole.log(`version: ${pkg.version}, dir: ${import.meta.dirname}`);"
                }
              ]
            },
            {
              "id": "node-l2-s2",
              "title": "tsconfig и запуск TypeScript в Node",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "tsconfig для Node отличается от браузерного. Компилятору нужно знать, что модули разрешаются по правилам Node: module и moduleResolution NodeNext, target под Node 26 — ES2025 (или более консервативный ES2024, если этого требует библиотека). Strict-набор обязателен, а verbatimModuleSyntax запрещает неявное стирание импортов: типы импортируют через import type, иначе после транспиляции останется пустой импорт. Для разработки удобен tsx: он транспилирует на лету, понимает ESM и перезапускает процесс в режиме tsx watch, но не проверяет типы. Проверка типов — отдельный шаг tsc --noEmit в CI. ts-node тоже умеет запускать TypeScript, но требует более сложной настройки с ESM. В Node.js 26 и 24 type stripping доступен без экспериментального флага: .ts запускается напрямую, но только с erasable-синтаксисом — enum, namespace и parameter properties нужно заменить на обычные конструкции или включить --experimental-transform-types. Для production надёжнее собрать tsc в dist и запускать node dist/server.js. Держите проверку типов отдельным шагом CI: сборка без tsc пропускает ошибки, которые проявятся только в рантайме."
                },
                {
                  "type": "code",
                  "lang": "json",
                  "caption": "tsconfig.json для Node 26 LTS / 24 LTS",
                  "code": "{\n  \"compilerOptions\": {\n    \"target\": \"ES2023\",\n    \"module\": \"NodeNext\",\n    \"moduleResolution\": \"NodeNext\",\n    \"strict\": true,\n    \"noUncheckedIndexedAccess\": true,\n    \"verbatimModuleSyntax\": true,\n    \"outDir\": \"dist\",\n    \"rootDir\": \"src\",\n    \"types\": [\"node\"],\n    \"skipLibCheck\": true\n  },\n  \"include\": [\"src\"]\n}"
                },
                {
                  "type": "h3",
                  "text": "Запуск и сборка"
                },
                {
                  "type": "code",
                  "lang": "bash",
                  "caption": "package.json scripts в разработке и production",
                  "code": "npm i -D typescript tsx @types/node\nnpx tsc --noEmit                  # проверка типов\nnpx tsx watch src/server.ts       # dev-запуск с перезапуском\nnpx tsc -p tsconfig.json          # сборка в dist\nnode dist/server.js               # production-запуск\nnode src/server.ts                 # Node 24/26: type stripping"
                }
              ]
            },
            {
              "id": "node-l2-s3",
              "title": "Проверка: модули и TypeScript",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что верно про ESM, CommonJS и TypeScript в Node 24/26 LTS?",
                "options": [
                  {
                    "id": "a",
                    "text": "При module и moduleResolution NodeNext относительные импорты в ESM указывают с расширением .js."
                  },
                  {
                    "id": "b",
                    "text": "В ESM доступны __dirname и __filename."
                  },
                  {
                    "id": "c",
                    "text": "verbatimModuleSyntax требует явного import type для типов, которые не нужны в рантайме."
                  },
                  {
                    "id": "d",
                    "text": "Node 24 запускает .ts-файлы с type stripping без флага, но enum и namespace в таком режиме не поддерживаются."
                  },
                  {
                    "id": "e",
                    "text": "tsx проверяет типы при запуске, поэтому отдельный tsc --noEmit не нужен."
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "Node ESM разрешает относительные пути как URL, поэтому расширение обязательно; TypeScript с NodeNext требует писать './user.js' — `a` верно. В ESM нет __dirname и __filename, их заменяют import.meta.dirname и import.meta.url — `b` неверно. `verbatimModuleSyntax` оставляет импорты как есть, поэтому типы нужно помечать `import type`, иначе в рантайме останется импорт несуществующего значения — `c` верно. Type stripping в Node 24 включён по умолчанию, но стирает только erasable-синтаксис; enum, namespace и parameter properties требуют трансформации — `d` верно. tsx использует esbuild и не проверяет типы: `tsc --noEmit` всё равно нужен — `e` неверно."
              }
            },
            {
              "id": "node-l2-s4",
              "title": "Слои проекта и конфигурация окружения",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Структура проекта важнее выбора фреймворка. Разделяйте слои по ответственности: HTTP-слой (маршруты, схемы запросов, коды ответов), сервисы (сценарии и бизнес-правила), репозитории (SQL, кэш, внешние API), домен (типы и чистые функции), инфраструктура (конфиг, логгер, пул соединений). Зависимости направлены внутрь: сервис не знает про Fastify, репозиторий не импортирует HTTP, а домен не зависит от базы. Такой проект тестируется без сети и сервера, а замена фреймворка не переписывает бизнес-логику. Конфигурация читается один раз на старте, валидируется и замораживается; process.env возвращает только строки, поэтому порт приводите к числу, а отсутствие обязательной переменной должно ронять приложение сразу, а не в середине запроса. Node 20.6+ читает .env через --env-file, а process.loadEnvFile() доступен с Node 20.12/21.7. Секреты не коммитьте: .env в .gitignore, в продакшене — переменные окружения платформы. Для локального запуска удобно node --env-file=.env src/server.ts, а не самописный парсер .env. Тип Env экспортируйте рядом: сервисы получают конфиг параметром, а не читают process.env напрямую."
                },
                {
                  "type": "h3",
                  "text": "Слои и правило зависимостей"
                },
                {
                  "type": "table",
                  "head": [
                    "Слой",
                    "Отвечает за",
                    "Не должен знать"
                  ],
                  "rows": [
                    [
                      "HTTP / routes",
                      "Разбор запроса, схемы, коды ответов",
                      "SQL и бизнес-правила"
                    ],
                    [
                      "Сервис",
                      "Сценарии и правила домена",
                      "Fastify, pg, req/res"
                    ],
                    [
                      "Репозиторий",
                      "SQL, кэш, внешние API",
                      "HTTP-статусы"
                    ],
                    [
                      "Домен",
                      "Типы, value objects, чистые функции",
                      "Ввод-вывод и фреймворки"
                    ],
                    [
                      "Инфраструктура",
                      "Конфиг, логгер, пул соединений",
                      "Сценарии запросов"
                    ]
                  ]
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "src/config/env.ts: валидация окружения на старте",
                  "code": "import { z } from 'zod';\n\nconst EnvSchema = z.object({\n  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),\n  PORT: z.coerce.number().int().positive().default(3000),\n  DATABASE_URL: z.string().url(),\n});\n\nexport const env = Object.freeze(EnvSchema.parse(process.env));\nexport type Env = z.infer<typeof EnvSchema>;"
                }
              ,
                {
                  "type": "runtime",
                  "runtime": {
                    "language": "typescript",
                    "task": "Реализуйте parseBool(value, fallback): true для \"1/true/yes/on\", false для \"0/false/no/off\", иначе fallback.",
                    "starterCode": "function parseBool(value: string | undefined, fallback: boolean): boolean {\n  // ...\n}\n",
                    "solution": "function parseBool(value: string | undefined, fallback: boolean): boolean {\n  if (value === undefined) return fallback;\n  const v = value.trim().toLowerCase();\n  if ([\"1\", \"true\", \"yes\", \"on\"].includes(v)) return true;\n  if ([\"0\", \"false\", \"no\", \"off\"].includes(v)) return false;\n  return fallback;\n}\n",
                    "functionName": "parseBool",
                    "tests": [
                      {
                        "name": "on",
                        "args": [
                          "YES",
                          false
                        ],
                        "expected": true
                      },
                      {
                        "name": "off",
                        "args": [
                          "0",
                          true
                        ],
                        "expected": false
                      },
                      {
                        "name": "неизвестно",
                        "args": [
                          "maybe",
                          true
                        ],
                        "expected": true
                      }
                    ],
                    "hint": "Приведите строку к нижнему регистру.",
                    "forbidden": []
                  }
                }
              ]
            },
            {
              "id": "node-l2-s5",
              "title": "Проверка: загрузка конфигурации",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите `loadConfig()`: прочитайте `process.env`, приведите `PORT` к числу (по умолчанию 3000), проверьте обязательный `DATABASE_URL`, бросьте понятную ошибку при его отсутствии и верните замороженный объект.",
                "starterCode": "export interface Config {\n  port: number;\n  databaseUrl: string;\n}\n\nexport function loadConfig(): Config {\n  // ваш код\n}\n",
                "placeholder": "const port = Number(process.env.PORT ?? 3000);",
                "mustInclude": [
                  {
                    "pattern": "process\\.env",
                    "message": "Читайте значения из process.env."
                  },
                  {
                    "pattern": "Number\\s*\\(",
                    "message": "Приведите PORT к числу через Number(...)."
                  },
                  {
                    "pattern": "DATABASE_URL",
                    "message": "Проверьте обязательную переменную DATABASE_URL."
                  },
                  {
                    "pattern": "throw\\s+new\\s+Error\\s*\\(",
                    "message": "Бросьте Error с понятным сообщением, если переменная отсутствует."
                  },
                  {
                    "pattern": "Object\\.freeze\\s*\\(",
                    "message": "Верните замороженный объект через Object.freeze(...)."
                  }
                ],
                "explanation": "Решение: `const port = Number(process.env.PORT ?? 3000); const databaseUrl = process.env.DATABASE_URL; if (!databaseUrl) throw new Error('DATABASE_URL is required'); if (!Number.isInteger(port) || port <= 0) throw new Error('PORT must be a positive integer'); return Object.freeze({ port, databaseUrl });`. Проверка на старте даёт падение с понятным сообщением, а не 500 на первом запросе. `Number('')` даёт 0, `Number('abc')` — NaN, поэтому одной проверки на undefined недостаточно; для сложной конфигурации используйте zod и `z.coerce.number()`."
              }
            }
          ]
        },
        {
          "id": "node-l3",
          "title": "Buffers, streams и работа с файлами",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l3-s1",
              "title": "Buffer: бинарные данные и кодировки",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Buffer — подкласс Uint8Array для бинарных данных: байтов, сетевых протоколов, файлов и кодировок. Buffer.from(string) копирует строку в UTF-8, Buffer.alloc(n) создаёт обнулённый буфер, а Buffer.allocUnsafe(n) быстрее, но содержит старые данные из памяти — его обязательно заполняют перед отправкой. Длина в байтах не равна длине строки: кириллица занимает 2 байта, эмодзи — 4, поэтому Buffer.byteLength считает точнее, чем string.length. Для чтения чисел из протокола есть readUInt32BE, readInt16LE и родственные методы: порядок байтов указывают явно, иначе на другой архитектуре данные прочитаются неверно. Метод subarray возвращает представление над той же памятью, а Buffer.from(arrayBuffer) может делить память с исходным массивом; копию создаёт только Buffer.from(buf) или Buffer.concat. Buffer.slice — устаревший псевдоним subarray. Для точной работы с бинарным форматом проверяйте длину перед чтением: выход за границы даёт RangeError. Сравнивайте буферы через Buffer.compare или equals: оператор === сравнивает ссылки, а не содержимое."
                },
                {
                  "type": "h3",
                  "text": "Кодировки и представление"
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Байты, base64 и общая память subarray",
                  "code": "import { Buffer } from 'node:buffer';\n\nconst text = Buffer.from('Привет, Node!', 'utf8');\nconsole.log(text.length);                    // 19 байт\nconsole.log(Buffer.byteLength('Привет'));    // 12\nconsole.log(text.toString('base64'));\n\nconst header = Buffer.alloc(4);\nheader.writeUInt32BE(text.length, 0);\n\nconst view = text.subarray(0, 6);            // та же память\nview[0] = 0x50;                              // меняет и text\nconsole.log(Buffer.concat([header, text]).length);"
                },
                {
                  "type": "table",
                  "head": [
                    "Операция",
                    "Поведение"
                  ],
                  "rows": [
                    [
                      "Buffer.from(string, enc)",
                      "Копирует строку в новый буфер"
                    ],
                    [
                      "Buffer.alloc(n)",
                      "Нулевой буфер, безопасный"
                    ],
                    [
                      "Buffer.allocUnsafe(n)",
                      "Без затирания: заполните перед отправкой"
                    ],
                    [
                      "buf.subarray(a, b)",
                      "Представление над той же памятью"
                    ],
                    [
                      "Buffer.concat(list)",
                      "Новый буфер-конкатенация"
                    ],
                    [
                      "buf.toString('base64')",
                      "Кодирование в строку"
                    ]
                  ]
                }
              ]
            },
            {
              "id": "node-l3-s2",
              "title": "Потоки, backpressure и pipeline",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Потоки обрабатывают данные порциями, не загружая файл целиком в память. Readable отдаёт чанки, Writable принимает, Transform меняет данные по пути, Duplex совмещает чтение и запись. Свойство highWaterMark задаёт порог внутреннего буфера: для файловых потоков по умолчанию 64 КиБ, для stream — 16 КиБ. Когда буфер заполнен, write() возвращает false — это сигнал backpressure, и писать дальше без ожидания нельзя: память растёт, пока процесс не упадёт по OOM. Ждите событие 'drain' или используйте pipeline, который связывает потоки, ставит их на паузу и возобновляет автоматически. Чтение через for await (const chunk of stream) тоже учитывает backpressure: цикл обрабатывает чанк, прежде чем запросить следующий. При ошибке pipeline уничтожает все потоки цепочки и возвращает отклонённый промис, поэтому одного try/catch вокруг await достаточно. Не забывайте про AbortSignal для отмены долгих операций."
                },
                {
                  "type": "h3",
                  "text": "pipeline и асинхронная итерация"
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Сжатие файла через pipeline с обработкой ошибок",
                  "code": "import { createReadStream, createWriteStream } from 'node:fs';\nimport { Transform } from 'node:stream';\nimport { pipeline } from 'node:stream/promises';\nimport { createGzip } from 'node:zlib';\n\nlet bytes = 0;\nconst meter = new Transform({\n  transform(chunk, _encoding, callback) {\n    bytes += chunk.length;\n    callback(null, chunk);\n  },\n});\n\ntry {\n  await pipeline(\n    createReadStream('input.log'),\n    meter,\n    createGzip(),\n    createWriteStream('output.log.gz'),\n  );\n  console.log('готово:', bytes, 'байт');\n} catch (error) {\n  console.error('pipeline:', error);\n}"
                },
                {
                  "type": "note",
                  "text": "При ошибке pipeline уничтожает все потоки и возвращает отклонённый промис: один try/catch вокруг await достаточно. Если собираете цепочку вручную через .pipe(), обработчик 'error' нужен на каждом потоке — иначе ошибка чтения не закроет запись и останется висящий дескриптор. Для потока объектов включите objectMode: highWaterMark тогда считается в штуках, а не в байтах. Не используйте readFile для больших файлов: он держит весь файл в памяти."
                }
              ]
            },
            {
              "id": "node-l3-s3",
              "title": "Проверка: Buffer и потоки",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что верно про Buffer, backpressure и потоки Node.js?",
                "options": [
                  {
                    "id": "a",
                    "text": "Buffer.from(string) копирует данные, а buf.subarray() возвращает представление над той же памятью."
                  },
                  {
                    "id": "b",
                    "text": "write() возвращает false, когда внутренний буфер заполнен; нужно дождаться события 'drain'."
                  },
                  {
                    "id": "c",
                    "text": "pipeline из node:stream/promises при ошибке уничтожает все потоки цепочки."
                  },
                  {
                    "id": "d",
                    "text": "highWaterMark задаёт максимальный размер файла, который можно прочитать."
                  },
                  {
                    "id": "e",
                    "text": "Readable можно перебирать через for await (const chunk of stream), и это учитывает backpressure."
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c",
                  "e"
                ],
                "explanation": "`Buffer.from(string)` создаёт новый буфер с копией, а `subarray` — представление над исходной памятью; изменение view меняет исходный буфер — `a` верно. `write()` возвращает false при переполнении highWaterMark, и продолжать можно после 'drain' — `b` верно. `pipeline` при ошибке уничтожает всю цепочку и отклоняет промис — `c` верно. `highWaterMark` — порог буфера в байтах или объектах, а не ограничение размера файла — `d` неверно. Асинхронный for await читает по чанку и приостанавливает источник, пока тело цикла не завершится, — `e` верно."
              }
            },
            {
              "id": "node-l3-s4",
              "title": "fs/promises, ошибки и атомарная запись",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "fs/promises — основной способ работы с файлами в современном Node: readFile, writeFile, mkdir, readdir, stat, rm, rename и cp возвращают промисы и принимают AbortSignal. Ошибки приходят с кодом: ENOENT — файла нет, EACCES — нет прав, EEXIST — уже существует, ENOSPC — диск заполнен. Проверяйте error.code, а не текст сообщения, и не делайте exists() перед операцией: между проверкой и открытием файл может исчезнуть, поэтому работайте через try/catch. readFile загружает файл целиком и подходит для небольших конфигов; для больших данных используйте createReadStream. Запись «в лоб» опасна: падение посередине оставит битый файл. Надёжный приём — писать во временный файл в той же директории, вызывать fsync при необходимости и атомарно переименовывать в целевой: rename в пределах одной файловой системы не оставляет частично записанного файла. Для рекурсивных операций есть readdir({ recursive: true, withFileTypes: true }), mkdir(..., { recursive: true }) и rm(..., { recursive: true, force: true })."
                },
                {
                  "type": "h3",
                  "text": "Ошибки и атомарная запись"
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Атомарная запись JSON через временный файл",
                  "code": "import { open, rename, rm } from 'node:fs/promises';\nimport { randomUUID } from 'node:crypto';\n\nexport async function writeJsonAtomic(path: string, data: unknown) {\n  const tmp = `${path}.${randomUUID()}.tmp`;\n  const handle = await open(tmp, 'w');\n  try {\n    await handle.writeFile(JSON.stringify(data, null, 2), 'utf8');\n    await handle.sync();\n  } finally {\n    await handle.close();\n  }\n  try {\n    await rename(tmp, path);\n  } catch (error) {\n    await rm(tmp, { force: true });\n    throw error;\n  }\n}"
                },
                {
                  "type": "note",
                  "text": "Ловите ошибки по code: `if (error.code === 'ENOENT')`. Не подавляйте все ошибки одним catch — EACCES и ENOSPC требуют разных действий. Для отмены передавайте signal из AbortController и проверяйте `error.name === 'AbortError'`. После open дескриптор закрывайте в finally, иначе при ошибке записи останется утечка. Временный файл создавайте в той же директории, что и целевой, иначе rename между файловыми системами завершится EXDEV."
                }
              ]
            },
            {
              "id": "node-l3-s5",
              "title": "Проверка: копирование файла потоком",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите `copyFile(src, dest)`: скопируйте файл через createReadStream и createWriteStream, соедините их pipeline из node:stream/promises и верните промис, который отклоняется при ошибке.",
                "starterCode": "export async function copyFile(src: string, dest: string): Promise<void> {\n  // создайте потоки и вызовите pipeline\n}\n",
                "placeholder": "await pipeline(createReadStream(src), createWriteStream(dest));",
                "mustInclude": [
                  {
                    "pattern": "createReadStream\\s*\\(",
                    "message": "Создайте источник через createReadStream(src)."
                  },
                  {
                    "pattern": "createWriteStream\\s*\\(",
                    "message": "Создайте приёмник через createWriteStream(dest)."
                  },
                  {
                    "pattern": "from\\s+['\"]node:stream/promises['\"]",
                    "message": "Импортируйте pipeline из node:stream/promises."
                  },
                  {
                    "pattern": "await\\s+pipeline\\s*\\(",
                    "message": "Дождитесь завершения pipeline через await."
                  }
                ],
                "explanation": "Решение: `import { createReadStream, createWriteStream } from 'node:fs'; import { pipeline } from 'node:stream/promises'; export async function copyFile(src: string, dest: string): Promise<void> { await pipeline(createReadStream(src), createWriteStream(dest)); }`. pipeline управляет backpressure и при ошибке уничтожает оба потока, а промис отклоняется — вызывающий код может поймать ошибку и убрать частично записанный dest. Если нужна атомарность, пишите в dest.tmp и переименовывайте после успеха."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "node-m2",
      "title": "HTTP и API",
      "lessons": [
        {
          "id": "node-l4",
          "title": "HTTP, Fastify и маршруты",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l4-s1",
              "title": "HTTP-методы, статусы и заголовки",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "HTTP — протокол запроса и ответа: клиент присылает метод, путь, версию, заголовки и, возможно, тело; сервер отвечает статусом, заголовками и телом. Метод задаёт семантику. `GET` читает и не меняет состояние, `POST` создаёт подчинённый ресурс, `PUT` заменяет ресурс целиком, `PATCH` меняет часть, `DELETE` удаляет. `GET` и `HEAD` безопасны: клиент не ожидает побочных эффектов. `PUT` и `DELETE` идемпотентны — повтор оставляет сервер в том же состоянии, а `POST` идемпотентным не считается, поэтому повтор может создать дубль. Статус — часть контракта, а не украшение: `2xx` — успех, `3xx` — перенаправление, `4xx` — ошибка клиента, `5xx` — ошибка сервера. `201 Created` сопровождается `Location` на новый ресурс, `204 No Content` не имеет тела. `400` означает сломанный запрос, `401` — не аутентифицирован, `403` — аутентифицирован, но прав нет, `404` — ресурса нет, `409` — конфликт, `422` — данные синтаксически верны, но не проходят правила, `429` — превышен лимит, `503` — зависимость недоступна. Клиенты, прокси и мониторинг читают именно код, поэтому `200` с телом `{ ok: false }` ломает всю цепочку."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Запрос: метод, заголовки и тело; ответ: статус и Location",
                  "code": "const response = await fetch('/api/tasks', {\n  method: 'POST',\n  headers: {\n    'content-type': 'application/json',\n    authorization: `Bearer ${token}`,\n  },\n  body: JSON.stringify({ title: 'Оплатить счёт', priority: 2 }),\n});\n\nconsole.log(response.status);                    // 201\nconsole.log(response.headers.get('location')); // /api/tasks/42"
                },
                {
                  "type": "list",
                  "items": [
                    "Безопасные методы (`GET`, `HEAD`, `OPTIONS`) не меняют состояние; идемпотентные (`GET`, `PUT`, `DELETE`, `HEAD`) дают тот же результат при повторе.",
                    "`POST` не идемпотентен: если ответ потерялся, повтор может создать вторую запись. Для безопасных повторов применяйте ключ идемпотентности.",
                    "Заголовки `Content-Type` и `Accept` описывают формат тела; без `Content-Type: application/json` Fastify не станет разбирать JSON.",
                    "`Authorization`, `Cookie`, `ETag`, `If-None-Match`, `Location` и `Retry-After` — часть контракта: их читают клиенты, прокси и мониторинг.",
                    "Не отдавайте `200` с полем `ok: false`: клиенты, балансировщики и алерты ориентируются на код, а не на тело.",
                    "`401` и `403` не взаимозаменяемы: первый предлагает аутентифицироваться, второй сообщает, что прав всё равно нет."
                  ]
                },
                {
                  "type": "note",
                  "text": "Ошибку проектируйте от кода: `400` — сломан JSON или параметр, `422` — не прошла бизнес-валидация, `404` — ресурса нет, `409` — конфликт версий или уникальности, `503` — недоступна зависимость. Один и тот же случай должен всегда давать один код — на этом строятся клиенты и алерты."
                }
              ]
            },
            {
              "id": "node-l4-s2",
              "title": "Экземпляр Fastify и маршруты",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Fastify — фабрика: `const app = Fastify({ logger: true })` создаёт экземпляр с настройками, а маршруты регистрируются на нём. Обработчик имеет вид `async (request, reply) => ...`. Можно вернуть значение — Fastify сериализует его в JSON и поставит `200`, либо вызвать `reply.code(...).send(...)`. Смешивать `return` и `send` в одном обработчике нельзя: ответ уйдёт дважды. `app.get`, `app.post`, `app.put`, `app.patch` и `app.delete` принимают путь и обработчик. Параметры пути объявляются как `:id`, а `request.params.id` всегда строка. Типы задаются generic-параметрами: `app.post<{ Body: CreateTask }>('/tasks', ...)` — тогда `request.body` типизирован, и TypeScript проверяет поля. `app.listen({ port: 3000, host: '0.0.0.0' })` запускает сервер; в контейнере `host: '0.0.0.0'` обязателен, иначе порт останется доступен только внутри. Fastify 5 формально поддерживает Node.js 20+, но Node 20 снят с поддержки; для новых production-сервисов используйте Node.js 24 или 26 LTS. Fastify поддерживает top-level await и не подменяет `request.body` при чужом `Content-Type`."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Маршруты с типизированным body и params",
                  "code": "import Fastify from 'fastify';\n\ntype CreateTask = { title: string; priority: number };\ntype Task = CreateTask & { id: string };\n\nconst app = Fastify({ logger: true });\nconst tasks = new Map<string, Task>();\n\napp.get('/health', async () => ({ status: 'ok' }));\n\napp.post<{ Body: CreateTask }>('/tasks', async (request, reply) => {\n  const task: Task = { id: crypto.randomUUID(), ...request.body };\n  tasks.set(task.id, task);\n  return reply.code(201).header('location', `/tasks/${task.id}`).send(task);\n});\n\napp.get<{ Params: { id: string } }>('/tasks/:id', async (request, reply) => {\n  const task = tasks.get(request.params.id);\n  if (!task) return reply.code(404).send({ error: 'not_found' });\n  return task;\n});\n\nawait app.listen({ port: 3000, host: '0.0.0.0' });"
                },
                {
                  "type": "list",
                  "items": [
                    "Возвращённый объект Fastify сериализует сам; `reply.send` нужен, когда статус или заголовки задаются явно.",
                    "`request.params` — всегда строки; числа приводите вручную или схемой с `type: 'integer'`.",
                    "`request.body` существует только при подходящем `Content-Type`; иначе будет `undefined` или ошибка разбора.",
                    "Ошибка внутри async-обработчика превращается в `500` и попадает в `setErrorHandler`; свой `try/catch` нужен только для особой логики.",
                    "`app.listen` возвращает адрес; после него сервер принимает соединения, а `await` гарантирует, что порт уже открыт."
                  ]
                },
                {
                  "type": "note",
                  "text": "Неизвестный маршрут Fastify закрывает `404` сам, но формат ответа будет стандартным. `setNotFoundHandler` задаёт тот же конверт ошибки, что и остальные маршруты. Не создавайте отдельный экземпляр на каждый модуль — используйте `register`, чтобы сохранить один пул соединений и общие настройки."
                }
              ]
            },
            {
              "id": "node-l4-s3",
              "title": "Проверка: HTTP и маршруты Fastify",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения о HTTP-семантике и маршрутах Fastify 5 верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "`GET` безопасен и идемпотентен, а `POST` не является ни тем, ни другим."
                  },
                  {
                    "id": "b",
                    "text": "Повторный `PUT` с тем же телом приводит сервер в то же состояние."
                  },
                  {
                    "id": "c",
                    "text": "Ответ `201 Created` принято сопровождать заголовком `Location`."
                  },
                  {
                    "id": "d",
                    "text": "`request.params.id` приходит числом, если в пути было `/tasks/42`."
                  },
                  {
                    "id": "e",
                    "text": "В Fastify обработчик обязан вызвать `reply.send`, иначе ответ не отправится."
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "c"
                ],
                "explanation": "`GET` не меняет состояние и повторяется безопасно, `POST` создаёт новый ресурс при каждом вызове и идемпотентным не считается. `PUT` заменяет ресурс целиком, поэтому повтор с тем же телом оставляет сервер в том же состоянии. `201` сообщает о создании, и `Location` даёт адрес нового ресурса — на него рассчитывают клиенты и кэши. Параметры пути в Fastify всегда строки, число нужно приводить явно или схемой. Обработчик может просто вернуть объект: Fastify сам сериализует его и отправит ответ, `reply.send` не обязателен."
              }
            },
            {
              "id": "node-l4-s4",
              "title": "Хуки, плагины и graceful shutdown",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Жизненный цикл запроса в Fastify проходит через хуки: `onRequest` — до разбора тела и маршрута, `preParsing`, `preValidation`, `preHandler` — после валидации, перед обработчиком, `onSend` — перед отправкой тела, `onResponse` — после ответа, `onError` — при ошибке. Хук объявляется как `app.addHook('preHandler', async (request, reply) => ...)`; если он бросит ошибку или вызовет `reply.send`, обработчик не выполнится. Хуки и декораторы живут в контексте плагина: `app.register(plugin, { prefix: '/v1' })` создаёт изолированный дочерний экземпляр, маршруты получают префикс, а хуки плагина не протекают наружу. `fastify-plugin` (`fp`) намеренно ломает изоляцию, когда плагин должен обогатить корневой экземпляр — например, добавить `app.db`. Завершение работы — тоже контракт: по `SIGTERM` приложение перестаёт принимать новые соединения, ждёт текущие запросы, закрывает пул базы и только потом выходит. `app.close()` вызывает `onClose`-хуки, поэтому ресурсы освобождаются централизованно. `SIGKILL` перехватить нельзя, а оркестратор обычно даёт 10–30 секунд до принудительного убийства."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Плагин с onClose и корректное завершение",
                  "code": "import Fastify from 'fastify';\nimport fp from 'fastify-plugin';\n\nconst app = Fastify({ logger: true });\n\nconst dbPlugin = fp(async (app) => {\n  const pool = await createPool();\n  app.decorate('db', pool);\n  app.addHook('onClose', async () => pool.end());\n}, { name: 'db' });\n\nawait app.register(dbPlugin);\n\napp.addHook('onResponse', async (request, reply) => {\n  request.log.info({ status: reply.statusCode }, 'request completed');\n});\n\nasync function shutdown(signal: string) {\n  app.log.info({ signal }, 'shutdown');\n  await app.close();\n  process.exit(0);\n}\n\nprocess.once('SIGTERM', () => void shutdown('SIGTERM'));\nprocess.once('SIGINT', () => void shutdown('SIGINT'));\n\nawait app.listen({ port: 3000, host: '0.0.0.0' });"
                },
                {
                  "type": "list",
                  "items": [
                    "Хуки выполняются в порядке регистрации: `onRequest` подходит для request-id, `preHandler` — для проверки прав.",
                    "`onSend` получает уже сериализованное тело — здесь удобно добавить подпись или заголовок.",
                    "Плагин без `fp` изолирован: его декораторы не видны родителю, что полезно для версионированных модулей.",
                    "`onClose` вызывается и при `app.close()` — используйте его для пулов, таймеров и подписок.",
                    "Повторный вызов `shutdown` должен быть идемпотентным, иначе второй сигнал запустит двойное закрытие."
                  ]
                },
                {
                  "type": "note",
                  "text": "Graceful shutdown нужен не только серверу: фоновые задачи должны перестать брать новые сообщения, а текущие — завершиться. Проверяйте, что после `app.close()` процесс действительно выходит: забытый `setInterval` или открытый сокет удержат event loop."
                }
              ]
            },
            {
              "id": "node-l4-s5",
              "title": "Проверка: маршруты задач на Fastify",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Допишите маршруты Fastify: `GET /health` возвращает `{ status: 'ok' }`; `POST /tasks` принимает типизированное тело `{ title: string }`, создаёт задачу и отвечает `201` с заголовком `Location`; `GET /tasks/:id` возвращает `404`, если задачи нет. Используйте `app.get`/`app.post` и `reply.code`.",
                "starterCode": "import Fastify from 'fastify';\n\ntype CreateTask = { title: string };\ntype Task = CreateTask & { id: string };\ntype TaskParams = { id: string };\n\nconst app = Fastify({ logger: true });\nconst tasks = new Map<string, Task>();\n\n// GET /health\n\n// POST /tasks\n\n// GET /tasks/:id\n\nawait app.listen({ port: 3000, host: '0.0.0.0' });\n",
                "placeholder": "Добавьте три маршрута и обработчики…",
                "mustInclude": [
                  {
                    "pattern": "app\\.get\\s*\\(",
                    "message": "Объявите GET-маршруты через `app.get(...)`."
                  },
                  {
                    "pattern": "app\\.post\\s*<",
                    "message": "Типизируйте тело через generic-параметр: `app.post<{ Body: CreateTask }>(...)`."
                  },
                  {
                    "pattern": "reply\\.code\\s*\\(\\s*201",
                    "message": "Создание задачи подтверждайте статусом `201`."
                  },
                  {
                    "pattern": "[Ll]ocation",
                    "message": "Верните заголовок `Location` с адресом новой задачи."
                  },
                  {
                    "pattern": "reply\\.code\\s*\\(\\s*404",
                    "message": "Для отсутствующей задачи верните `404`."
                  }
                ],
                "explanation": "Решение: `app.get('/health', async () => ({ status: 'ok' }))`; `app.post<{ Body: CreateTask }>('/tasks', async (request, reply) => { const task = { id: crypto.randomUUID(), ...request.body }; tasks.set(task.id, task); return reply.code(201).header('location', `/tasks/${task.id}`).send(task); })`; `app.get<{ Params: TaskParams }>('/tasks/:id', async (request, reply) => { const task = tasks.get(request.params.id); return task ?? reply.code(404).send({ error: 'not_found' }); })`. Статус `201` и `Location` — часть контракта создания, а `params.id` приходит строкой, что и описывает `TaskParams`."
              }
            }
          ]
        },
        {
          "id": "node-l5",
          "title": "Валидация, ошибки и логирование",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l5-s1",
              "title": "Валидация body, params и query",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Валидация — граница, где внешние данные превращаются в доверенные. В Fastify две опоры: JSON Schema, которую фреймворк проверяет и компилирует в быстрый валидатор, и схемы TypeScript-уровня. TypeBox даёт JSON Schema и тип одновременно: `const CreateTask = Type.Object({ title: Type.String({ minLength: 1 }) })`, а `type CreateTask = Static<typeof CreateTask>` выводит статический тип. Fastify принимает `schema: { body, params, querystring, response }`; при ошибке он возвращает `400` с деталями, а `request.body` типизирован, если объявить `Body` через `Static`. Zod приходит из мира TypeScript: `z.object`, `safeParse`, вывод типов; его удобно использовать в сервисах, но на маршруте нужен адаптер. Проверяйте все три входа: `body`, `params` и `querystring`; в query приходит строками и требует приведения. Не валидируйте только на клиенте: сервер обязан проверять данные повторно. Валидация — не только типы: ограничения длины, диапазоны, `format: 'email'`, `additionalProperties: false` защищают от лишних полей."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "TypeBox: одна схема для валидации и типа",
                  "code": "import Fastify from 'fastify';\nimport { Type, type Static } from '@sinclair/typebox';\n\nconst app = Fastify({ logger: true });\n\nconst CreateTask = Type.Object({\n  title: Type.String({ minLength: 1, maxLength: 120 }),\n  priority: Type.Integer({ minimum: 1, maximum: 5 }),\n}, { additionalProperties: false });\n\nconst TaskParams = Type.Object({ id: Type.String({ format: 'uuid' }) });\n\ntype CreateTaskBody = Static<typeof CreateTask>;\n\napp.post<{ Body: CreateTaskBody }>(\n  '/tasks',\n  { schema: { body: CreateTask } },\n  async (request, reply) => {\n    const task = await taskService.create(request.body);\n    return reply.code(201).send(task);\n  },\n);\n\napp.get<{ Params: Static<typeof TaskParams> }>(\n  '/tasks/:id',\n  { schema: { params: TaskParams } },\n  async (request) => taskService.get(request.params.id),\n);"
                },
                {
                  "type": "list",
                  "items": [
                    "`body`, `params` и `querystring` валидируются независимо: ошибка в любом возвращает `400` до обработчика.",
                    "В query и params значения приходят строками; Fastify с ajv по умолчанию приводит типы по схеме (`'20'` становится `20`).",
                    "`additionalProperties: false` отсекает неизвестные поля — иначе клиент может незаметно передать лишнее.",
                    "Тип из схемы берите через `Static`, а не дублируйте вручную: две копии неизбежно разойдутся.",
                    "Для zod используйте `safeParse` на границе сервиса или type-provider, иначе схема останется декоративной."
                  ]
                },
                {
                  "type": "note",
                  "text": "Валидация не заменяет авторизацию: успешно разобранный `userId` из тела не означает, что текущий пользователь имеет право действовать от его имени. Права проверяйте по сессии, а не по данным запроса."
                }
              ]
            },
            {
              "id": "node-l5-s2",
              "title": "Централизованная обработка ошибок",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Ошибки — такой же контракт, как успешные ответы. В Fastify ошибка из обработчика или хука попадает в `setErrorHandler`, где её приводят к единому формату `{ error: { code, message, requestId } }`. Собственный класс `AppError` с полями `statusCode`, `code` и `details` расширяет `Error`; обработчик проверяет `instanceof`, отдаёт известный статус и маскирует внутренние детали. Неизвестные ошибки логируют целиком и отвечают `500` без стека. `setNotFoundHandler` закрывает неизвестные маршруты в том же формате. Важно не терять исходную ошибку: `error.cause` и `request.log.error({ err })` сохраняют стек для разбора, пока клиент видит безопасное сообщение. Валидационные ошибки Fastify (`error.validation`) тоже перехватываются — их можно превращать в `422` или оставлять `400`, но формат должен совпадать с остальными. Не вызывайте `reply.send` после того, как ответ уже сформирован обработчиком ошибки: это приведёт к повторной отправке. Для асинхронных операций вне запроса используйте `app.log.error`, а не `console.log`."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "AppError и единый конверт ошибки",
                  "code": "import Fastify from 'fastify';\n\nconst app = Fastify({ logger: true });\n\nclass AppError extends Error {\n  constructor(\n    readonly statusCode: number,\n    readonly code: string,\n    message: string,\n    readonly details?: unknown,\n  ) {\n    super(message, { cause: details });\n  }\n}\n\napp.setErrorHandler((error, request, reply) => {\n  if (error instanceof AppError) {\n    return reply.code(error.statusCode).send({\n      error: { code: error.code, message: error.message },\n    });\n  }\n\n  if (error.validation) {\n    return reply.code(400).send({\n      error: { code: 'validation_failed', details: error.validation },\n    });\n  }\n\n  request.log.error({ err: error }, 'unhandled error');\n  return reply.code(500).send({ error: { code: 'internal_error' } });\n});"
                },
                {
                  "type": "list",
                  "items": [
                    "Известные ошибки — `AppError` с машинным кодом; неизвестные — `500` и полный лог, но не стек клиенту.",
                    "`setNotFoundHandler` возвращает тот же конверт, что и остальные ошибки.",
                    "Логируйте `err` целиком: pino сериализует стек, код и `cause`.",
                    "Не смешивайте бизнес-коды и HTTP-статусы: `code` — машинный, `message` — для человека.",
                    "Клиенту не нужны SQL-ошибки, имена таблиц и пути файлов — это утечка внутренностей."
                  ]
                },
                {
                  "type": "note",
                  "text": "В обработчике ошибки всегда возвращайте `reply`, иначе выполнение продолжится и вы попытаетесь отправить второй ответ. Если ошибка произошла до маршрута (например, в `onRequest`), `request.id` уже существует — используйте его в теле ответа, чтобы поддержка нашла запрос."
                }
              ]
            },
            {
              "id": "node-l5-s3",
              "title": "Проверка: валидация и ошибки",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что верно про валидацию и централизованные ошибки в Fastify?",
                "options": [
                  {
                    "id": "a",
                    "text": "`setErrorHandler` перехватывает ошибки из обработчиков и хуков."
                  },
                  {
                    "id": "b",
                    "text": "Стек и текст SQL-ошибки нужно вернуть клиенту, чтобы ему было проще отладить запрос."
                  },
                  {
                    "id": "c",
                    "text": "`setNotFoundHandler` задаёт единый формат ответа для неизвестных маршрутов."
                  },
                  {
                    "id": "d",
                    "text": "Валидационные ошибки Fastify можно превратить в свой формат внутри `setErrorHandler`."
                  },
                  {
                    "id": "e",
                    "text": "`console.log` в проде равноценен pino по структуре и уровням."
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "`setErrorHandler` — единая точка для исключений из обработчиков, хуков и плагинов, поэтому формат ошибки задаётся там. Стек, SQL и пути файлов — внутренняя информация: клиенту нужен стабильный код и понятное сообщение, а детали остаются в логах. `setNotFoundHandler` закрывает неизвестные маршруты тем же конвертом, что и остальные ошибки. Ошибки валидации помечены `error.validation`, и обработчик может отдать `400` или `422` в общем формате. `console.log` пишет неструктурированный текст без `reqId`, уровней и сериализации ошибок, поэтому в проде его заменяет pino."
              }
            },
            {
              "id": "node-l5-s4",
              "title": "Логи pino и request-id",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Логи — структурированные события, а не текст. Fastify по умолчанию использует pino: `Fastify({ logger: true })` пишет JSON в stdout, а `logger: { level: 'info', redact: ['req.headers.authorization', 'req.headers.cookie'] }` убирает секреты. В обработчике доступен `request.log` — он автоматически добавляет `reqId`, поэтому запись `request.log.info({ taskId }, 'task created')` связывает строки одного запроса. Request-id приходит из заголовка `x-request-id` или генерируется; его полезно вернуть клиенту тем же заголовком и включить в тело ошибки. Для распределённых систем добавляйте `trace_id` из OpenTelemetry, но не подменяйте им `reqId`: один запрос может содержать несколько спанов. Уровни (`trace`, `debug`, `info`, `warn`, `error`, `fatal`) задавайте конфигурацией, а не правкой кода. В проде не логируйте тело запроса целиком: там бывают пароли, токены и персональные данные. Поля пишите объектом (`{ userId, status }`), а не склейкой строки — тогда логи можно фильтровать и агрегировать."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "pino, redact и request-id в ответе",
                  "code": "import Fastify from 'fastify';\n\nconst app = Fastify({\n  logger: {\n    level: process.env.LOG_LEVEL ?? 'info',\n    redact: ['req.headers.authorization', 'req.headers.cookie'],\n  },\n  requestIdHeader: 'x-request-id',\n  genReqId: () => crypto.randomUUID(),\n});\n\napp.addHook('onRequest', async (request, reply) => {\n  reply.header('x-request-id', request.id);\n});\n\napp.get('/tasks/:id', async (request) => {\n  const started = performance.now();\n  const task = await taskService.get(request.params.id);\n  request.log.info(\n    { taskId: task.id, durationMs: performance.now() - started },\n    'task loaded',\n  );\n  return task;\n});"
                },
                {
                  "type": "list",
                  "items": [
                    "`request.log` уже содержит `reqId`; `app.log` — для старта, плагинов и фоновых задач.",
                    "`redact` вырезает секреты из заголовков и тела до записи — не полагайтесь только на дисциплину разработчиков.",
                    "Возвращайте `x-request-id` клиенту: по нему поддержка найдёт все строки запроса.",
                    "`durationMs` и `status` — обязательные поля access-лога; без них метрики и алерты бесполезны.",
                    "В тестах ставьте `logger: false`, иначе вывод pino забьёт отчёт."
                  ]
                },
                {
                  "type": "note",
                  "text": "`pino-pretty` — только для локальной разработки. В проде stdout читает сборщик логов, и JSON остаётся машинно-разбираемым; раскрашенный текст там только мешает и увеличивает объём."
                }
              ]
            },
            {
              "id": "node-l5-s5",
              "title": "Проверка: схема, 400 и 500",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Добавьте к маршрутам валидацию и централизованные ошибки: `POST /tasks` валидирует body схемой `CreateTask`, `GET /tasks/:id` — params схемой `TaskParams`; `setErrorHandler` отдаёт `400` при `error.validation` и `500` с кодом `internal_error` в остальных случаях; `setNotFoundHandler` возвращает `404`. Используйте `request.log.error` вместо `console.log`.",
                "starterCode": "import Fastify from 'fastify';\nimport { Type, type Static } from '@sinclair/typebox';\n\nconst app = Fastify({ logger: true });\n\nconst CreateTask = Type.Object({\n  title: Type.String({ minLength: 1 }),\n});\nconst TaskParams = Type.Object({ id: Type.String() });\n\ntype CreateTaskBody = Static<typeof CreateTask>;\n\n// POST /tasks с schema.body\n\n// GET /tasks/:id с schema.params\n\n// setErrorHandler и setNotFoundHandler\n\nawait app.listen({ port: 3000, host: '0.0.0.0' });\n",
                "placeholder": "Подключите схемы и обработчики ошибок…",
                "mustInclude": [
                  {
                    "pattern": "schema\\s*:\\s*\\{\\s*body",
                    "message": "Подключите схему тела: `schema: { body: CreateTask }`."
                  },
                  {
                    "pattern": "schema\\s*:\\s*\\{\\s*params",
                    "message": "Провалидируйте параметры пути: `schema: { params: TaskParams }`."
                  },
                  {
                    "pattern": "setErrorHandler",
                    "message": "Добавьте централизованный `setErrorHandler`."
                  },
                  {
                    "pattern": "setNotFoundHandler",
                    "message": "Закройте неизвестные маршруты через `setNotFoundHandler`."
                  },
                  {
                    "pattern": "reply\\.code\\s*\\(\\s*400",
                    "message": "Ошибку валидации возвращайте со статусом `400`."
                  },
                  {
                    "pattern": "reply\\.code\\s*\\(\\s*500",
                    "message": "Неизвестную ошибку возвращайте со статусом `500`."
                  }
                ],
                "mustNotInclude": [
                  {
                    "pattern": "error\\.stack",
                    "message": "Не отдавайте стек ошибки клиенту."
                  },
                  {
                    "pattern": "console\\.log",
                    "message": "Используйте `request.log` или `app.log`, а не `console.log`."
                  }
                ],
                "explanation": "Решение: `app.post<{ Body: CreateTaskBody }>('/tasks', { schema: { body: CreateTask } }, ...)` и `app.get<{ Params: Static<typeof TaskParams> }>('/tasks/:id', { schema: { params: TaskParams } }, ...)`. В `setErrorHandler` сначала проверяется `error.validation` — ответ `400` с кодом `validation_failed`; всё остальное логируется через `request.log.error({ err: error })` и отдаётся как `500` с `internal_error`. `setNotFoundHandler` возвращает `404` в том же конверте. Стек и внутренние детали в ответ не попадают, а `console.log` не даёт ни уровня, ни `reqId`."
              }
            }
          ]
        },
        {
          "id": "node-l6",
          "title": "REST, пагинация и контракты",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l6-s1",
              "title": "Дизайн REST: ресурсы и статусы",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "REST — стиль, где API моделируется ресурсами, а не действиями. Ресурс — существительное во множественном числе (`/tasks`, `/users`), идентификатор — сегмент пути (`/tasks/:id`), вложенность — только для принадлежности (`/users/:id/tasks`), глубже двух уровней обычно не нужно. Метод выражает операцию: `GET` — чтение, `POST` — создание в коллекции, `PUT` — полная замена, `PATCH` — частичное изменение, `DELETE` — удаление. Статусы: `200` — успешное чтение или изменение, `201` и `Location` — создание, `204` — удаление или операция без тела, `400` — сломанный запрос, `401` и `403` — доступ, `404` — нет ресурса, `409` — конфликт, `422` — бизнес-валидация, `429` — лимит, `503` — недоступность. Формат ошибок единый на всех маршрутах. Пагинация, сортировка и фильтры — параметры запроса, а не новые пути. `Content-Type: application/json` и `Accept` — часть контракта. Статус `200` с телом `{ error }` ломает клиентов: ошибка должна быть ошибкой и на транспортном уровне."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Карта ресурсов и статусов",
                  "code": "type Endpoint = {\n  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';\n  path: string;\n  status: number;\n};\n\nconst contract: Endpoint[] = [\n  { method: 'GET', path: '/tasks', status: 200 },\n  { method: 'POST', path: '/tasks', status: 201 },\n  { method: 'GET', path: '/tasks/:id', status: 200 },\n  { method: 'PATCH', path: '/tasks/:id', status: 200 },\n  { method: 'DELETE', path: '/tasks/:id', status: 204 },\n];"
                },
                {
                  "type": "table",
                  "head": [
                    "Задача",
                    "Метод и путь",
                    "Успех"
                  ],
                  "rows": [
                    [
                      "Список с фильтром",
                      "`GET /tasks?status=open`",
                      "`200` + `items`"
                    ],
                    [
                      "Создание",
                      "`POST /tasks`",
                      "`201` + `Location`"
                    ],
                    [
                      "Один ресурс",
                      "`GET /tasks/:id`",
                      "`200` или `404`"
                    ],
                    [
                      "Частичное изменение",
                      "`PATCH /tasks/:id`",
                      "`200` или `409`"
                    ],
                    [
                      "Удаление",
                      "`DELETE /tasks/:id`",
                      "`204` или `404`"
                    ]
                  ]
                },
                {
                  "type": "note",
                  "text": "Единый формат ошибки `{ error: { code, message } }` важнее конкретных слов: клиент должен обрабатывать `code`, а не парсить текст. Пути и статусы фиксируйте в контракте и тестах, иначе каждый новый разработчик придумает свой `/getTasks`."
                }
              ]
            },
            {
              "id": "node-l6-s2",
              "title": "Пагинация: offset и cursor",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Пагинация защищает и базу, и клиента от ответа на миллион строк. Offset-подход (`?limit=20&offset=40`) прост: `LIMIT` и `OFFSET` в SQL. Но `OFFSET` заставляет базу перебирать строки, а при вставках и удалениях страницы смещаются: пользователь видит дубли или пропуски. Cursor-подход (`?limit=20&cursor=...`) передаёт позицию последней записи — обычно закодированный `(created_at, id)` — и запрос идёт по индексу. Keyset-поиск стабилен при изменениях и не деградирует на глубине. Курсор должен быть непрозрачным для клиента: base64url от JSON или подписанный токен, чтобы клиент не строил его сам и не ломал порядок. В ответе отдавайте `items` и `nextCursor` (или `null`); `total` не обязателен. Лимит ограничивайте сверху (`max 100`), иначе клиент попросит всё. Сортировка должна быть детерминированной по полному ключу."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Keyset-пагинация с limit + 1",
                  "code": "type Page<T> = { items: T[]; nextCursor: string | null };\ntype Cursor = { createdAt: string; id: string };\n\nfunction encodeCursor(cursor: Cursor): string {\n  return Buffer.from(JSON.stringify(cursor)).toString('base64url');\n}\n\nfunction decodeCursor(raw: string): Cursor {\n  const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));\n  return { createdAt: String(parsed.createdAt), id: String(parsed.id) };\n}\n\nasync function listTasks(limit: number, cursor?: string): Promise<Page<Task>> {\n  const after = cursor ? decodeCursor(cursor) : null;\n  const rows = await db.query(\n    `SELECT id, title, created_at\n       FROM tasks\n      WHERE ($1::timestamptz IS NULL OR (created_at, id) < ($1, $2))\n      ORDER BY created_at DESC, id DESC\n      LIMIT $3`,\n    [after?.createdAt ?? null, after?.id ?? null, limit + 1],\n  );\n  const hasMore = rows.length > limit;\n  const items = rows.slice(0, limit);\n  const last = items.at(-1);\n  return {\n    items,\n    nextCursor: hasMore && last\n      ? encodeCursor({ createdAt: last.created_at, id: last.id })\n      : null,\n  };\n}"
                },
                {
                  "type": "list",
                  "items": [
                    "Offset годится для админок с небольшими таблицами и переходом на страницу N; cursor — для лент и больших таблиц.",
                    "Курсор кодируйте и проверяйте: битый или подделанный курсор — `400`, а не `500`.",
                    "Запрашивайте `limit + 1`, чтобы понять `hasMore` без второго запроса.",
                    "Сортировка по `id` без `created_at` ломает порядок, если id не монотонен; фиксируйте полный ключ.",
                    "Не смешивайте offset и cursor в одном API: клиент запутается, а кэш — тоже."
                  ]
                },
                {
                  "type": "note",
                  "text": "`total` считайте отдельным запросом или приблизительно; на больших таблицах честный `COUNT(*)` часто дороже самой страницы. Если интерфейсу нужен номер страницы, а не бесконечная лента, offset всё ещё уместен."
                }
              ]
            },
            {
              "id": "node-l6-s3",
              "title": "Проверка: REST и пагинация",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения о REST-дизайне и пагинации верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "Offset-пагинация может пропускать или дублировать строки, если данные меняются между запросами."
                  },
                  {
                    "id": "b",
                    "text": "Cursor-пагинация обычно опирается на индекс и стабильна при вставках."
                  },
                  {
                    "id": "c",
                    "text": "Курсор стоит отдавать клиенту в открытом виде, чтобы он мог менять сортировку."
                  },
                  {
                    "id": "d",
                    "text": "Запрос `limit + 1` помогает узнать, есть ли следующая страница, без `COUNT(*)`."
                  },
                  {
                    "id": "e",
                    "text": "Ответ с курсором обязан содержать `total` для корректной работы клиента."
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d"
                ],
                "explanation": "`OFFSET` отсчитывает строки заново при каждом запросе, поэтому вставка или удаление перед текущей страницей сдвигает выдачу: появляются дубли и пропуски. Cursor-пагинация ищет по индексу от позиции последней записи и не зависит от смещения, поэтому стабильна при изменениях. Курсор должен быть непрозрачным: если клиент может его собрать или поменять, он сломает порядок и, возможно, увидит чужие данные. `limit + 1` — дешёвый способ определить `hasMore` без подсчёта всех строк. `total` не обязателен: честный `COUNT(*)` дорог, и многие API отдают только `nextCursor`."
              }
            },
            {
              "id": "node-l6-s4",
              "title": "Версионирование, идемпотентность и OpenAPI",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Версионирование нужно, когда меняется контракт, а старые клиенты ещё живы. Путь (`/v1/tasks`) — самый заметный вариант: просто маршрутизировать и кэшировать, но версия зашита в каждый URL. Заголовок (`Accept` с версией media type) чище, но хуже виден в логах и кэшах. Ломающие изменения — удаление поля, смена типа, новый обязательный параметр — требуют новой версии; добавление необязательного поля обычно совместимо. Держите одну кодовую базу и описывайте различия адаптерами, а не копируйте проект. Идемпотентность записи: клиент присылает `Idempotency-Key`, сервер сохраняет результат первой операции и на повтор возвращает тот же ответ, не создавая дубль. Ключ живёт ограниченное время и привязан к пользователю и маршруту. OpenAPI — исполняемый контракт: схемы запросов и ответов, коды ошибок, примеры. В Fastify есть `@fastify/swagger` и `@fastify/swagger-ui`; при генерации из TypeBox или zod схемы не дублируются. Контракт проверяйте в CI: diff OpenAPI и тесты на совместимость ловят ломающие изменения до релиза."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "caption": "Idempotency-Key на маршруте создания",
                  "code": "import Fastify from 'fastify';\nimport { Type, type Static } from '@sinclair/typebox';\n\nconst app = Fastify({ logger: true });\n\nconst Idempotency = Type.Object({\n  'idempotency-key': Type.String({ minLength: 8 }),\n});\n\napp.post<{ Body: CreateTaskBody; Headers: Static<typeof Idempotency> }>(\n  '/v1/tasks',\n  { schema: { body: CreateTask, headers: Idempotency } },\n  async (request, reply) => {\n    const key = request.headers['idempotency-key'];\n    const cached = await idempotency.get(key);\n    if (cached) {\n      return reply.code(cached.status).send(cached.body);\n    }\n\n    const task = await taskService.create(request.body);\n    await idempotency.save(key, { status: 201, body: task }, '24h');\n    return reply.code(201).header('location', `/v1/tasks/${task.id}`).send(task);\n  },\n);"
                },
                {
                  "type": "list",
                  "items": [
                    "Ломающая версия — новая база пути или media type; не меняйте смысл поля под тем же именем.",
                    "`Idempotency-Key` обязателен для платежей, заказов и любых `POST`, где повтор создаёт дубль.",
                    "Храните идемпотентный результат в Redis или БД с TTL и уникальным индексом по ключу.",
                    "OpenAPI генерируйте из тех же схем, что валидируют запросы, иначе документация начнёт врать.",
                    "Версию и заголовки устаревания фиксируйте в контракте: клиенту нужно время на миграцию."
                  ]
                },
                {
                  "type": "note",
                  "text": "Добавление обязательного поля — ломающее изменение, даже если старый клиент просто его не присылает. Совместимость проверяйте тестами: запрос из предыдущей версии должен по-прежнему получать осмысленный ответ или явную ошибку с кодом, а не `500`."
                }
              ,
                {
                  "type": "runtime",
                  "runtime": {
                    "language": "typescript",
                    "task": "Реализуйте paginate(items, page, size): { items, page, totalPages }. page с 1, size >= 1; страница вне диапазона даёт пустой items.",
                    "starterCode": "function paginate<T>(items: T[], page: number, size: number): { items: T[]; page: number; totalPages: number } {\n  // ...\n}\n",
                    "solution": "function paginate<T>(items: T[], page: number, size: number): { items: T[]; page: number; totalPages: number } {\n  const totalPages = Math.max(1, Math.ceil(items.length / size));\n  const start = (page - 1) * size;\n  return { items: items.slice(start, start + size), page, totalPages };\n}\n",
                    "functionName": "paginate",
                    "tests": [
                      {
                        "name": "первая",
                        "args": [
                          [
                            1,
                            2,
                            3,
                            4,
                            5
                          ],
                          1,
                          2
                        ],
                        "expected": {
                          "items": [
                            1,
                            2
                          ],
                          "page": 1,
                          "totalPages": 3
                        }
                      },
                      {
                        "name": "за пределами",
                        "args": [
                          [
                            1
                          ],
                          5,
                          2
                        ],
                        "expected": {
                          "items": [],
                          "page": 5,
                          "totalPages": 1
                        }
                      }
                    ],
                    "hint": "slice(start, start + size).",
                    "forbidden": []
                  }
                }
              ]
            },
            {
              "id": "node-l6-s5",
              "title": "Проверка: cursor-пагинация",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Реализуйте курсорную пагинацию: `parseLimit` приводит `limit` к числу, ограничивает диапазоном 1–100 и по умолчанию даёт 20; `encodeCursor` кодирует `{ id }` в base64url; `decodeCursor` разбирает его и бросает ошибку с `statusCode: 400`, если курсор битый; `paginate` получает строки с запасом `limit + 1` и возвращает `items` и `nextCursor`.",
                "starterCode": "import { Buffer } from 'node:buffer';\n\ntype Cursor = { id: string };\ntype Page<T> = { items: T[]; nextCursor: string | null };\n\nexport function parseLimit(raw: unknown): number {\n  // 1..100, по умолчанию 20\n}\n\nexport function encodeCursor(cursor: Cursor): string {\n  // JSON -> base64url\n}\n\nexport function decodeCursor(raw: string): Cursor {\n  // base64url -> JSON, битый курсор -> 400\n}\n\nexport function paginate<T extends { id: string }>(rows: T[], limit: number): Page<T> {\n  // rows приходят с limit + 1\n}\n",
                "placeholder": "Допишите parseLimit, encodeCursor, decodeCursor и paginate…",
                "mustInclude": [
                  {
                    "pattern": "Math\\.min\\s*\\(\\s*100",
                    "message": "Ограничьте `limit` сверху сотней: `Math.min(100, ...)`."
                  },
                  {
                    "pattern": "Math\\.max\\s*\\(\\s*1",
                    "message": "Минимум — одна запись: `Math.max(1, ...)`."
                  },
                  {
                    "pattern": "base64url",
                    "message": "Кодируйте курсор в `base64url`."
                  },
                  {
                    "pattern": "try\\s*\\{",
                    "message": "Битый JSON или base64 обрабатывайте через `try/catch`."
                  },
                  {
                    "pattern": "statusCode\\s*:\\s*400",
                    "message": "Битый курсор — ошибка клиента: `statusCode: 400`."
                  },
                  {
                    "pattern": "slice\\s*\\(\\s*0\\s*,\\s*limit\\s*\\)",
                    "message": "В `items` отдавайте не больше `limit` строк: `rows.slice(0, limit)`."
                  }
                ],
                "mustNotInclude": [
                  {
                    "pattern": "offset",
                    "message": "В этом API не смешивайте offset и cursor."
                  }
                ],
                "explanation": "Решение: `parseLimit` приводит значение через `Number`, проверяет `Number.isFinite`, по умолчанию берёт 20 и зажимает в `Math.max(1, Math.min(100, value))`. `encodeCursor` делает `Buffer.from(JSON.stringify({ id })).toString('base64url')`, а `decodeCursor` в `try/catch` разбирает base64url и JSON и при ошибке бросает `Object.assign(new Error('bad_cursor'), { statusCode: 400 })`. `paginate` считает `hasMore = rows.length > limit`, берёт `rows.slice(0, limit)` и кодирует `id` последней строки только при `hasMore`. Курсор непрозрачен для клиента, а лишняя строка позволяет узнать о следующей странице без `COUNT(*)`."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "node-m3",
      "title": "Данные, auth и тесты",
      "lessons": [
        {
          "id": "node-l7",
          "title": "PostgreSQL, pg и транзакции",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l7-s1",
              "title": "Пул соединений и параметризованные запросы",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "PostgreSQL обслуживает каждое подключение отдельным процессом, поэтому открывать соединение на каждый HTTP-запрос дорого: установка занимает десятки миллисекунд, а память расходуется на процесс и его кэши. Драйвер pg даёт класс Pool — небольшой набор постоянных соединений, которые переиспользуются между запросами. Пул создают один раз при старте приложения и закрывают при остановке, а в обработчиках берут из него готовый клиент. В Fastify пул удобно завернуть в плагин и повесить закрытие на событие onClose. Размер пула — компромисс между пропускной способностью и нагрузкой на базу. Формула «больше соединений — быстрее» не работает: PostgreSQL с сотнями активных сессий тратит время на переключение контекста и блокировки. Для одного инстанса API обычно хватает max: 10–20, а суммарное число соединений всех инстансов должно оставаться ниже лимита max_connections. Параметр idleTimeoutMillis закрывает простаивающие соединения, connectionTimeoutMillis не даёт запросу висеть в очереди бесконечно. Полезно выставить statement_timeout: зависший запрос не должен занимать соединение минутами."
                },
                {
                  "type": "p",
                  "text": "Любое значение из внешнего мира передавайте отдельным аргументом: pg отправит его по протоколу extended query, и база подставит его уже после разбора SQL. Такой запрос невозможно сломать кавычками, потому что значение никогда не становится частью текста запроса. Заодно параметры правильно экранируются и типизируются: число остаётся числом, NULL — NULL, а строка не превращается в фрагмент SQL. Шаблонная строка с подстановкой — это конкатенация, а не параметризация. Для динамических частей — имени таблицы, направления сортировки — используйте белый список значений."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { Pool } from 'pg';\n\ntype User = { id: string; email: string; role: string };\n\nexport const pool = new Pool({\n  connectionString: process.env.DATABASE_URL,\n  max: 10,\n  idleTimeoutMillis: 30_000,\n  connectionTimeoutMillis: 2_000,\n});\n\nexport async function findUser(id: string): Promise<User | null> {\n  const { rows } = await pool.query<User>(\n    'SELECT id, email, role FROM users WHERE id = $1',\n    [id],\n  );\n  return rows[0] ?? null;\n}"
                },
                {
                  "type": "note",
                  "text": "Тип pool.query<T> не валидирует данные, а лишь обещает форму строки. NUMERIC и BIGINT драйвер возвращает строками, TIMESTAMPTZ — объектом Date, JSONB — уже разобранным значением. Если API отдаёт bigint числом, преобразуйте его явно и проверьте диапазон: JSON не умеет безопасно хранить целые больше 2^53. Не импортируйте пул из модуля, который подключают тесты: тестам нужен отдельный пул и отдельная база."
                }
              ]
            },
            {
              "id": "node-l7-s2",
              "title": "Транзакции: BEGIN, COMMIT и ROLLBACK",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Транзакция — это группа запросов, которая применяется целиком или не применяется вовсе. Без неё перевод между счетами может списать деньги и не зачислить их, если второй UPDATE упадёт. В PostgreSQL транзакция начинается командой BEGIN, фиксируется COMMIT и отменяется ROLLBACK. Пока транзакция открыта, изменения видны только внутри неё, а блокировки, взятые запросами, держатся до завершения. Поэтому транзакцию открывают как можно позже и закрывают как можно раньше, не смешивая с ней сетевые вызовы. Классический пример — оформление заказа: запись в orders и строки в order_items должны появиться вместе, иначе заказ без позиций бессмысленен. В REPEATABLE READ транзакция видит согласованный снимок: все запросы внутри работают с одним состоянием базы, даже если параллельные транзакции уже что-то закоммитили. Уровень по умолчанию READ COMMITTED такого не гарантирует — каждый оператор получает новый снимок, поэтому возможны неповторяющееся чтение и фантомы."
                },
                {
                  "type": "p",
                  "text": "Ключевой момент в pg: BEGIN, COMMIT и ROLLBACK выполняются на одном и том же соединении. pool.query берёт произвольный свободный клиент под каждый вызов, поэтому три отдельных pool.query могут попасть на три разных соединения, и никакой транзакции не получится. Нужно явно вызвать pool.connect(), работать с полученным client и вернуть его в пул через release() в finally. Если забыть release, соединение останется занятым навсегда, и после нескольких таких утечек пул исчерпается."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "const client = await pool.connect();\ntry {\n  await client.query('BEGIN');\n  await client.query(\n    'UPDATE accounts SET balance = balance - $1 WHERE id = $2',\n    [amount, fromId],\n  );\n  await client.query(\n    'UPDATE accounts SET balance = balance + $1 WHERE id = $2',\n    [amount, toId],\n  );\n  await client.query('COMMIT');\n} catch (error) {\n  await client.query('ROLLBACK');\n  throw error;\n} finally {\n  client.release();\n}"
                },
                {
                  "type": "note",
                  "text": "ROLLBACK нужно вызывать и тогда, когда ошибка уже возникла: иначе соединение вернётся в пул с открытой транзакцией, и следующий запрос случайно попадёт в неё. Если ошибка произошла внутри транзакции, PostgreSQL помечает её как aborted, и до ROLLBACK любые команды, кроме ROLLBACK, возвращают ошибку 25P02. Вложенные транзакции делают через SAVEPOINT: ROLLBACK TO SAVEPOINT отменяет часть работы, не закрывая внешнюю транзакцию. Ошибки сериализации 40001 и дедлоки 40P01 имеет смысл повторять, но только всю транзакцию целиком."
                }
              ]
            },
            {
              "id": "node-l7-s3",
              "title": "Проверка: пул, параметры и транзакции",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что верно про пул pg, параметризованные запросы и транзакции?",
                "options": [
                  {
                    "id": "a",
                    "text": "pool.query подходит для одиночного параметризованного запроса, а для транзакции нужен явно взятый client."
                  },
                  {
                    "id": "b",
                    "text": "Параметры $1 защищают от SQL-инъекций, потому что значение передаётся отдельно от текста запроса."
                  },
                  {
                    "id": "c",
                    "text": "Если вызвать pool.query('BEGIN'), последующие pool.query попадут в ту же транзакцию."
                  },
                  {
                    "id": "d",
                    "text": "client.release() можно не вызывать, если транзакция завершилась командой COMMIT."
                  },
                  {
                    "id": "e",
                    "text": "ROLLBACK в catch нужен, чтобы соединение не вернулось в пул с открытой или aborted-транзакцией."
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "e"
                ],
                "explanation": "Параметры $1 — это не шаблон строки, а отдельные значения в протоколе extended query: база разбирает SQL до подстановки, поэтому инъекция через значение невозможна. Пул не хранит состояние транзакции между вызовами pool.query: каждый вызов может взять другое соединение, поэтому BEGIN и последующие запросы обязаны идти через один client. release() возвращает соединение в пул, и делать это нужно в finally независимо от того, чем закончилась транзакция; иначе после нескольких утечек пул закончится. ROLLBACK в catch важен ещё и потому, что PostgreSQL помечает транзакцию как aborted и не принимает новые команды до отката."
              }
            },
            {
              "id": "node-l7-s4",
              "title": "withTransaction и слой репозиториев",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Повторять connect, BEGIN, COMMIT, ROLLBACK и release в каждом обработчике — источник ошибок: рано или поздно кто-то забудет release или перепутает порядок. Вынесите шаблон в функцию withTransaction, которая принимает пул и колбэк, а внутрь передаёт клиента. Функция сама открывает транзакцию, коммитит результат колбэка и откатывает всё при исключении. Возвращаемое значение колбэка становится результатом withTransaction, поэтому бизнес-код остаётся линейным и не знает о деталях драйвера. Функция должна поддерживать и вложенные вызовы: если репозиторий уже получил client, не открывайте вторую транзакцию, а переиспользуйте существующую. Для этого в сигнатуре предусматривают необязательный client или передают его явно."
                },
                {
                  "type": "p",
                  "text": "Репозиторий — это слой, который прячет SQL за типизированными методами: findById, create, listByUser. Он принимает клиента или пул, выполняет параметризованные запросы и отображает строки базы в доменные объекты. Репозиторий не должен решать, коммитить ли транзакцию: этим управляет вызывающий код, передавая ему client. Тогда несколько операций можно объединить в одну транзакцию, не меняя репозитории. Держите SQL в одном месте, а бизнес-правила — в сервисах: так проще тестировать и менять схему. Маппинг строк в доменные объекты — ещё одна причина не размазывать SQL по обработчикам: имена колонок и типы живут в одном файле, и изменение схемы правится в одном месте. Для юнит-тестов репозитория подставляют фейковый клиент с нужными ответами query, а для интеграционных — настоящую тестовую базу."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import type { Pool, PoolClient } from 'pg';\n\nexport async function withTransaction<T>(\n  pool: Pool,\n  fn: (client: PoolClient) => Promise<T>,\n): Promise<T> {\n  const client = await pool.connect();\n  try {\n    await client.query('BEGIN');\n    const result = await fn(client);\n    await client.query('COMMIT');\n    return result;\n  } catch (error) {\n    await client.query('ROLLBACK');\n    throw error;\n  } finally {\n    client.release();\n  }\n}"
                },
                {
                  "type": "note",
                  "text": "Границы транзакции совпадают с границами бизнес-операции, а не с отдельным запросом. Не держите транзакцию открытой во время вызова внешнего API, отправки письма или ожидания пользователя: блокировки и соединение заняты, а таймаут базы может оборвать работу. Если внутри нужен побочный эффект, сначала зафиксируйте транзакцию, затем выполните эффект, либо используйте паттерн outbox. И помните, что withTransaction не делает операцию идемпотентной: повторный вызов создаст вторую запись, если нет уникального ограничения."
                }
              ]
            },
            {
              "id": "node-l7-s5",
              "title": "Практика: withTransaction и createOrder",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Реализуйте withTransaction(pool, fn): BEGIN, COMMIT при успехе, ROLLBACK при ошибке и release в finally. Затем добавьте createOrder, который внутри одной транзакции вставляет заказ параметрами $1 и $2.",
                "starterCode": "import type { Pool, PoolClient } from 'pg';\n\nexport async function withTransaction<T>(\n  pool: Pool,\n  fn: (client: PoolClient) => Promise<T>,\n): Promise<T> {\n  // ваш код\n}\n\nexport async function createOrder(\n  pool: Pool,\n  userId: string,\n  total: number,\n): Promise<string> {\n  // используйте withTransaction и параметры $1, $2\n}",
                "placeholder": "const client = await pool.connect(); try { await client.query('BEGIN'); ... } finally { client.release(); }",
                "mustInclude": [
                  {
                    "pattern": "BEGIN",
                    "message": "Транзакция должна начинаться с BEGIN"
                  },
                  {
                    "pattern": "COMMIT",
                    "message": "При успехе зафиксируйте изменения через COMMIT"
                  },
                  {
                    "pattern": "ROLLBACK",
                    "message": "В catch откатите транзакцию через ROLLBACK"
                  },
                  {
                    "pattern": "finally",
                    "message": "Возвращайте соединение в пул в finally"
                  },
                  {
                    "pattern": "release",
                    "message": "Вызовите client.release()"
                  },
                  {
                    "pattern": "\\$1",
                    "message": "Передавайте userId отдельным параметром $1, а не конкатенацией"
                  }
                ],
                "explanation": "Рабочий вариант: const client = await pool.connect(); в try вызовите BEGIN, fn(client), COMMIT и верните результат; в catch вызовите ROLLBACK и пробросьте ошибку; в finally обязательно client.release(). createOrder вызывает withTransaction(pool, async (client) => { const { rows } = await client.query('INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING id', [userId, total]); return rows[0].id; }). Параметры идут отдельным массивом, поэтому значения не могут изменить текст SQL. Ошибка на любом шаге откатит и вставку заказа, и связанные записи, а соединение вернётся в пул."
              }
            }
          ]
        },
        {
          "id": "node-l8",
          "title": "Аутентификация: cookie, JWT и права",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l8-s1",
              "title": "Сессии на cookie и хеширование паролей",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Сессия начинается с проверки пароля и продолжается установкой cookie с идентификатором. В cookie не кладут ни email, ни роль: только случайный opaque-идентификатор, например 32 байта из crypto.randomBytes в base64url. На сервере этот идентификатор связывают с пользователем и сроком жизни — в Redis, PostgreSQL или другом хранилище. Клиент не может подделать сессию, потому что все данные остаются на сервере, а cookie — лишь ключ. При входе идентификатор перевыпускают, чтобы закрыть fixation: старый cookie не должен стать валидным после логина. Флаги cookie — часть модели угроз. httpOnly запрещает читать cookie из JavaScript, поэтому XSS не украдёт сессию напрямую. secure отправляет cookie только по HTTPS, а sameSite ограничивает кросс-сайтовые запросы: lax пропускает навигацию, strict — почти ничего, none требует secure и нужен для встраивания. Max-Age задаёт срок жизни, а на сервере тот же срок хранится рядом с сессией — клиентское значение нельзя считать доверенным."
                },
                {
                  "type": "p",
                  "text": "Пароли не шифруют и не хешируют быстрыми функциями вроде SHA-256: их подбирают на GPU миллиардами в секунду. Нужны медленные, память-ёмкие алгоритмы: argon2id с параметрами memoryCost, timeCost и parallelism либо bcrypt с cost не ниже 10–12. Для каждого пароля генерируется своя соль, её хранит сам хеш. Проверка выполняется функцией verify, которая сравнивает за постоянное время. Если пользователь не найден, всё равно выполните фиктивный verify, чтобы время ответа не выдавало существование аккаунта."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { randomBytes } from 'node:crypto';\nimport cookie from '@fastify/cookie';\nimport argon2 from 'argon2';\n\nawait app.register(cookie);\n\napp.post('/login', async (request, reply) => {\n  const { email, password } = request.body;\n  const user = await users.findByEmail(email);\n  const ok = user && (await argon2.verify(user.passwordHash, password));\n  if (!ok) return reply.code(401).send({ error: 'invalid_credentials' });\n\n  const sid = randomBytes(32).toString('base64url');\n  await sessions.create({ id: sid, userId: user.id, ttl: 604_800 });\n\n  reply.setCookie('sid', sid, {\n    httpOnly: true,\n    secure: true,\n    sameSite: 'lax',\n    path: '/',\n    maxAge: 604_800,\n  });\n  return { ok: true };\n});"
                },
                {
                  "type": "note",
                  "text": "Не храните пароль, его хеш и секреты в cookie или в токене. Ограничьте число попыток входа по IP и по аккаунту, иначе даже argon2 не спасёт от онлайн-перебора. За обратным прокси включайте trustProxy у Fastify, иначе secure-cookie не выставится при HTTPS снаружи и HTTP внутри. Плагин @fastify/cookie подключайте до маршрутов, а JWT_SECRET и другие секреты держите в переменных окружения."
                }
              ]
            },
            {
              "id": "node-l8-s2",
              "title": "JWT: access и refresh",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "JWT — это подписанный набор утверждений, а не зашифрованное хранилище. Сервер выпускает токен, подписывает его секретом и отдаёт клиенту; при следующем запросе проверяет подпись и срок, не обращаясь к базе. Поэтому access-токен делают короткоживущим: 5–15 минут. Если токен украли, злоумышленник пользуется им до истечения срока, и отозвать его без дополнительного хранилища нельзя. В payload кладут идентификатор субъекта, роль и служебные поля вроде jti, iat и exp, но никогда — пароль, платёжные данные или персональные секреты. Подпись гарантирует целостность, но не конфиденциальность: любой может прочитать payload, декодировав base64url. Поэтому JWT не заменяет серверную сессию там, где нужен мгновенный отзыв доступа: уволенный сотрудник сохранит доступ до истечения access-токена."
                },
                {
                  "type": "p",
                  "text": "Пара access + refresh решает проблему срока. Access живёт минуты и передаётся в заголовке Authorization, refresh — дни или недели, хранится в httpOnly-cookie и используется только на одном эндпоинте обновления. При обновлении refresh проверяют, сравнивают jti с сохранённым в базе и ротируют: старый отзывают, новый выдают. Если пришёл уже использованный refresh, это признак кражи — отзывают всю цепочку сессий пользователя. Refresh нельзя переиспользовать бесконечно: абсолютный срок жизни ограничивает цепочку. Хранить refresh-токены лучше в виде хешей: утечка таблицы не должна давать готовые токены. При ротации в одной транзакции помечают старый jti использованным и вставляют новый, иначе два параллельных запроса на обновление могут выдать две действующие цепочки."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { randomUUID } from 'node:crypto';\nimport jwt from '@fastify/jwt';\n\nawait app.register(jwt, { secret: process.env.JWT_SECRET });\n\nconst access = app.jwt.sign(\n  { sub: user.id, role: user.role },\n  { expiresIn: '15m' },\n);\n\nconst jti = randomUUID();\nconst refresh = app.jwt.sign(\n  { sub: user.id, jti },\n  { expiresIn: '30d' },\n);\nawait refreshTokens.save({ jti, userId: user.id, expiresAt });\n\nreply.setCookie('refresh', refresh, {\n  httpOnly: true,\n  secure: true,\n  sameSite: 'strict',\n  path: '/auth/refresh',\n});"
                },
                {
                  "type": "note",
                  "text": "Проверяя токен, фиксируйте алгоритм: принимайте только тот, которым подписываете. Библиотека @fastify/jwt проверяет подпись и exp, но не проверяет, что пользователь ещё существует и не заблокирован; для чувствительных операций смотрите в базу. Access-токен лучше держать в памяти вкладки, а не в localStorage: XSS читает localStorage так же легко, как обычный объект. Refresh в httpOnly-cookie плюс CSRF-защита на эндпоинте обновления — более безопасный вариант для браузера."
                }
              ]
            },
            {
              "id": "node-l8-s3",
              "title": "Проверка: сессии, токены и права",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие утверждения о cookie-сессиях, JWT и проверке прав верны?",
                "options": [
                  {
                    "id": "a",
                    "text": "httpOnly не даёт JavaScript прочитать cookie, но не защищает от CSRF."
                  },
                  {
                    "id": "b",
                    "text": "Access-токен стоит делать долгоживущим, чтобы клиент реже обновлял его."
                  },
                  {
                    "id": "c",
                    "text": "Refresh-токен с ротацией позволяет отозвать цепочку, если старый токен использовали повторно."
                  },
                  {
                    "id": "d",
                    "text": "Роль из payload токена можно доверять без проверки подписи, если токен пришёл по HTTPS."
                  },
                  {
                    "id": "e",
                    "text": "Проверка владения объектом нужна даже тогда, когда роль пользователя допускает маршрут."
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "e"
                ],
                "explanation": "httpOnly закрывает доступ к cookie из JavaScript, но браузер всё равно автоматически приложит её к запросу с чужого сайта — от этого защищают sameSite, проверка Origin и CSRF-токен. Долгоживущий access-токен увеличивает окно атаки при краже, поэтому его делают коротким, а обновление выносят в refresh. Ротация refresh с проверкой jti позволяет заметить повторное использование и отозвать всю цепочку. HTTPS защищает канал, но не заменяет проверку подписи: payload может подделать любой, у кого нет секрета. Роль разрешает операцию в целом, а владение проверяет конкретный объект — иначе customer прочитает чужой заказ."
              }
            },
            {
              "id": "node-l8-s4",
              "title": "RBAC, CSRF и защита маршрутов",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Аутентификация отвечает на вопрос «кто это», авторизация — «что ему можно». Роль пользователя хранят на сервере и проверяют на каждом защищённом маршруте, а не доверяют полю role из тела запроса. Простая модель RBAC описывает роли и разрешения: customer видит свои заказы, support — все, admin управляет пользователями. Проверку удобно вынести в preHandler-хук, который разбирает токен или сессию и кладёт субъекта в request.user. Отсутствие сессии — 401, недостаток прав — 403, и это разные ответы. В Fastify хук preHandler выполняется после парсинга тела и валидации, но до обработчика, поэтому именно там удобно проверять субъекта. Декоратор app.decorate добавляет метод в экземпляр, а TypeScript требует объявить его тип через declaration merging, иначе компилятор не увидит app.authenticate."
                },
                {
                  "type": "p",
                  "text": "Одной роли мало: нужно проверять владение объектом. Пользователь с ролью customer не должен читать чужой заказ, даже если маршрут ему разрешён. Такие проверки делают в сервисе или репозитории по userId из проверенного токена, а не по параметру запроса. Для CSRF важно понять, что cookie отправляется браузером автоматически. Если API полагается на cookie, сторонний сайт может инициировать запрос от имени пользователя. Защита — sameSite, проверка Origin и Referer и CSRF-токен, привязанный к сессии. CSRF-токен сравнивают за постоянное время и не принимают, если он пришёл в query-параметре: query попадает в логи и историю браузера."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "type Role = 'customer' | 'support' | 'admin';\n\napp.decorate('authenticate', async function (request, reply) {\n  const token = request.cookies.access;\n  if (!token) return reply.code(401).send({ error: 'unauthorized' });\n  try {\n    request.user = app.jwt.verify(token);\n  } catch {\n    return reply.code(401).send({ error: 'unauthorized' });\n  }\n});\n\napp.decorate('requireRole', function (role: Role) {\n  return async function (request, reply) {\n    if (request.user.role !== role) {\n      return reply.code(403).send({ error: 'forbidden' });\n    }\n  };\n});\n\nawait app.register(async (scope) => {\n  scope.addHook('preHandler', app.authenticate);\n  scope.get('/admin/users', { preHandler: app.requireRole('admin') }, listUsers);\n});"
                },
                {
                  "type": "note",
                  "text": "CSRF-токен кладут в форму или в отдельную cookie и сравнивают при unsafe-методах; он должен быть непредсказуемым и привязанным к сессии. Для API, который принимает только Bearer-токен из заголовка, CSRF не нужен: браузер не подставляет такой заголовок автоматически. Проверяйте права на каждом слое: интерфейс может скрыть кнопку, но сервер обязан вернуть 403. И не логируйте токены целиком: в логах достаточно jti и sub."
                }
              ]
            },
            {
              "id": "node-l8-s5",
              "title": "Практика: authenticate и requireRole",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Реализуйте preHandler authenticate: возьмите access-токен из httpOnly-cookie, проверьте его через request.server.jwt.verify и верните 401 при ошибке. Добавьте декоратор requireRole(role), который возвращает 403, если роли не хватает.",
                "starterCode": "import type { FastifyReply, FastifyRequest } from 'fastify';\n\ntype Role = 'customer' | 'support' | 'admin';\n\nexport async function authenticate(request: FastifyRequest, reply: FastifyReply) {\n  // прочитайте request.cookies.access и проверьте токен через request.server.jwt.verify\n}\n\nexport function requireRole(role: Role) {\n  return async function (request: FastifyRequest, reply: FastifyReply) {\n    // сравните request.user.role с role\n  };\n}",
                "placeholder": "const token = request.cookies.access; const payload = request.server.jwt.verify(token);",
                "mustInclude": [
                  {
                    "pattern": "cookies",
                    "message": "Берите токен из httpOnly-cookie, а не из тела запроса"
                  },
                  {
                    "pattern": "jwt\\.verify|jwtVerify",
                    "message": "Проверьте подпись и срок токена"
                  },
                  {
                    "pattern": "401",
                    "message": "Без валидного токена возвращайте 401"
                  },
                  {
                    "pattern": "403",
                    "message": "При нехватке роли возвращайте 403"
                  },
                  {
                    "pattern": "preHandler",
                    "message": "Подключите authenticate как preHandler"
                  },
                  {
                    "pattern": "role",
                    "message": "Сравнивайте роль из проверенного токена"
                  }
                ],
                "explanation": "authenticate читает request.cookies.access; если токена нет — сразу reply.code(401).send({ error: 'unauthorized' }). Дальше try { request.user = request.server.jwt.verify(token) } catch { return reply.code(401).send({ error: 'unauthorized' }); }. requireRole(role) возвращает async-функцию, которая сравнивает request.user.role с ожидаемой и при несовпадении отдаёт 403. Подключают так: scope.addHook('preHandler', authenticate) для группы маршрутов, а конкретный маршрут получает { preHandler: requireRole('admin') }. Важно, что и 401, и 403 возвращаются до обработчика, а роль берётся только из проверенного payload."
              }
            }
          ]
        },
        {
          "id": "node-l9",
          "title": "Тесты API и тестовая БД",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l9-s1",
              "title": "Vitest и fastify.inject",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Тестировать HTTP-обработчики через реальный порт неудобно: нужен свободный порт, сеть, аккуратное закрытие сервера, а ошибки приходят в виде ECONNREFUSED. Fastify предоставляет inject — он прогоняет запрос через тот же роутинг, хуки и сериализацию, но без сокета. Возвращается объект с statusCode, body, headers и json(). Это быстрый интеграционный тест: он проверяет приложение целиком, включая валидацию схемы, обработку ошибок и формат ответа. Тест не зависит от сети и работает в несколько раз быстрее реального запроса. Держите пирамиду тестов: много быстрых юнит-тестов на чистые функции и валидаторы, меньше интеграционных через inject и совсем немного end-to-end."
                },
                {
                  "type": "p",
                  "text": "Чтобы inject работал, приложение должно строиться фабрикой: функция buildApp(config) создаёт экземпляр Fastify, регистрирует плагины и возвращает его, не вызывая listen. Тогда каждый тест получает свежее приложение со своим пулом и конфигом, а afterAll закрывает его через app.close(). Vitest запускает тестовые файлы в параллельных воркерах, поэтому общая база и общий пул должны быть изолированы. Для юнит-тестов сервисов inject не нужен — там достаточно вызвать функцию с моками. Конфигурацию передавайте в buildApp аргументом, а не читайте process.env в глубине модулей: тогда тест задаёт тестовую базу и секреты явно, а продакшен — через окружение. Фабрика также позволяет зарегистрировать фейковые плагины: почтовый сервис, платёжный шлюз, часы."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { afterAll, beforeAll, expect, it } from 'vitest';\nimport { buildApp } from '../src/app';\n\nlet app: Awaited<ReturnType<typeof buildApp>>;\n\nbeforeAll(async () => {\n  app = await buildApp({ databaseUrl: process.env.TEST_DATABASE_URL });\n});\n\nafterAll(async () => {\n  await app.close();\n});\n\nit('POST /orders возвращает 201', async () => {\n  const response = await app.inject({\n    method: 'POST',\n    url: '/orders',\n    payload: { items: [{ sku: 'book-1', quantity: 2 }] },\n  });\n\n  expect(response.statusCode).toBe(201);\n  expect(response.json()).toMatchObject({ status: 'created' });\n});"
                },
                {
                  "type": "note",
                  "text": "supertest делает то же самое, но поднимает сервер на порту и работает через HTTP; для Fastify это лишний слой, хотя для Express-приложений он привычнее. В тестах проверяйте не только happy path: 400 на невалидное тело, 401 без токена, 404 на чужой ресурс, 500 при сбое зависимости. Схема ответа, которую проверяет Fastify, должна совпадать с реальным JSON, иначе клиент сломается на первом же неожиданном поле. Снапшоты ответов лучше не использовать: они фиксируют случайные детали вроде timestamp."
                }
              ]
            },
            {
              "id": "node-l9-s2",
              "title": "Тестовая БД и изоляция",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Тесты, которые ходят в общую dev-базу, рано или поздно портят данные друг другу и падают по понедельникам. Для интеграционных тестов нужна отдельная база, которую можно свободно очищать. Имя берут из TEST_DATABASE_URL, а в CI поднимают контейнер PostgreSQL. Важно исключить случайный запуск против продакшена: тестовая конфигурация должна явно проверять имя базы и падать, если оно не оканчивается на _test. Миграции применяют один раз перед всем прогоном, а не в каждом тесте. Команда миграций должна быть идемпотентной и совпадать с продакшеном: если тестовая схема собирается вручную, она быстро разойдётся с реальной. Проверяйте, что база пустая при старте, и не переиспользуйте dev-базу: случайный DELETE в тесте уничтожит рабочие данные."
                },
                {
                  "type": "p",
                  "text": "Изоляция — главная проблема тестов с базой. Варианты: очищать таблицы перед каждым тестом через TRUNCATE ... RESTART IDENTITY CASCADE; откатывать транзакцию после теста, если приложение принимает клиента; создавать отдельную схему или базу на воркера. Первый вариант прост и предсказуем, но медленнее на больших данных. Второй быстрее, но требует, чтобы весь код использовал один и тот же client, а не пул. При параллельном запуске Vitest у каждого воркера должна быть своя база или схема, иначе TRUNCATE одного воркера удалит данные другого."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { beforeEach } from 'vitest';\n\nbeforeEach(async () => {\n  await pool.query(\n    'TRUNCATE orders, order_items, users RESTART IDENTITY CASCADE',\n  );\n});\n\nbeforeEach(async () => {\n  await seedReferenceData(pool);\n});"
                },
                {
                  "type": "note",
                  "text": "Порядок очистки важен из-за внешних ключей: TRUNCATE ... CASCADE удалит зависимые строки, но лучше перечислить таблицы в правильном порядке или использовать CASCADE осознанно. Фикстуры должны быть детерминированными: фиксированные id, даты и email, иначе тест начнёт зависеть от текущего времени и порядка вставки. Не оставляйте открытые транзакции между тестами: соединение вернётся в пул и следующий тест получит чужую незавершённую работу. Для медленных тестов с реальной базой полезен testcontainers, который поднимает PostgreSQL в Docker и удаляет его после прогона. Уникальные ограничения — ваши союзники: тест на конфликт email проще написать, когда база сама гарантирует уникальность. Не отключайте внешние ключи ради скорости очистки: они ловят ошибки, которые иначе всплывут в продакшене."
                }
              ]
            },
            {
              "id": "node-l9-s3",
              "title": "Проверка: inject, изоляция и моки",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что верно про тесты Fastify-приложения с реальной базой?",
                "options": [
                  {
                    "id": "a",
                    "text": "inject проходит через роутинг и хуки, не открывая сетевой порт."
                  },
                  {
                    "id": "b",
                    "text": "Снапшот ответа с timestamp — лучший способ проверки контракта API."
                  },
                  {
                    "id": "c",
                    "text": "TRUNCATE ... RESTART IDENTITY CASCADE очищает таблицы и сбрасывает счётчики."
                  },
                  {
                    "id": "d",
                    "text": "В параллельных воркерах Vitest можно всем использовать одну базу без изоляции."
                  },
                  {
                    "id": "e",
                    "text": "В интеграционном тесте мокают внешние границы, а не собственный SQL."
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "e"
                ],
                "explanation": "inject — это внутренний диспетчер Fastify: запрос проходит все хуки, валидацию и сериализацию, но сокет не открывается, поэтому тест быстрее и не конфликтует за порт. Снапшоты с timestamp и случайными id хрупки: любой запуск меняет значение, поэтому проверяйте значимые поля через toMatchObject или отдельные expect. TRUNCATE с RESTART IDENTITY и CASCADE очищает таблицы, сбрасывает последовательности и удаляет зависимые строки. Параллельные воркеры должны иметь свои базы или схемы, иначе они увидят и удалят данные друг друга. SQL лучше не мокать: интеграционный тест как раз проверяет, что запросы соответствуют схеме, а мокать стоит почту, платежи и время."
              }
            },
            {
              "id": "node-l9-s4",
              "title": "Фикстуры, фабрики и моки",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Фикстура — это подготовленные данные для теста, фабрика — функция, которая создаёт объект с разумными значениями по умолчанию. Фабрики удобнее: тест указывает только важные поля, а остальное заполняется автоматически, и при добавлении обязательного столбца не приходится править сотни фикстур. Фабрика user(overrides) генерирует уникальный email, фиксированную дату создания и роль customer, а конкретный тест переопределяет role: 'admin'. Данные в базу вставляют через репозиторий или прямой параметризованный INSERT — главное, чтобы тест не зависел от порядка тестов. Сеять данные лучше через те же репозитории или фабрики, что и в приложении: тогда тест проверяет реальные ограничения и типы. Но не превращайте фабрику в скрытый конструктор всего графа: если для заказа нужен пользователь, создавайте его явно в тесте, чтобы связи были видны."
                },
                {
                  "type": "p",
                  "text": "Мокают только границы, которые тест не проверяет: отправку писем, внешний платёжный API, часы, генератор случайных чисел. Внутреннюю логику и SQL лучше не мокать в интеграционном тесте, иначе он перестанет ловить ошибки схемы. Для зависимостей Fastify удобно регистрировать подменённые плагины в buildApp: тест передаёт фейковый mailer, а приложение не знает, настоящий он или нет. vi.mock поднимается над импортами и заменяет модуль целиком, поэтому его применяют точечно, а не глобально."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { randomUUID } from 'node:crypto';\n\ntype User = { id: string; email: string; role: string; createdAt: Date };\n\nexport function userFactory(overrides: Partial<User> = {}): User {\n  return {\n    id: randomUUID(),\n    email: `user-${randomUUID()}@example.com`,\n    role: 'customer',\n    createdAt: new Date('2025-01-01T00:00:00Z'),\n    ...overrides,\n  };\n}"
                },
                {
                  "type": "note",
                  "text": "Мок, который повторяет реализацию, бесполезен: он подтверждает только то, что тест и мок согласованы. Проверяйте наблюдаемое поведение: письмо поставлено в очередь, ответ содержит нужный статус, в базе появилась строка. Для времени используйте vi.useFakeTimers и фиксированную дату, но не забывайте vi.useRealTimers в afterEach. Чистите моки через vi.restoreAllMocks: иначе счётчики вызовов перетекут в следующий тест. И держите тесты независимыми — Vitest может выполнять их в любом порядке. Фабрики стоит держать рядом с тестами, а не в продакшен-коде: они нужны только для подготовки данных. Если фабрика стала большой, это сигнал, что у доменного объекта слишком много обязательных полей."
                }
              ]
            },
            {
              "id": "node-l9-s5",
              "title": "Практика: интеграционный тест POST /orders",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите интеграционный тест POST /orders: постройте приложение через buildApp, очистите базу, получите cookie авторизованного пользователя и проверьте через inject, что ответ 201, а тело содержит созданный заказ.",
                "starterCode": "import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';\nimport { buildApp } from '../src/app';\nimport { truncateAll } from './helpers/db';\n\nlet app: Awaited<ReturnType<typeof buildApp>>;\n\nbeforeAll(async () => {\n  app = await buildApp({ databaseUrl: process.env.TEST_DATABASE_URL });\n});\n\nafterAll(async () => {\n  await app.close();\n});\n\nbeforeEach(async () => {\n  await truncateAll(app.pool);\n});\n\nit('создаёт заказ для авторизованного пользователя', async () => {\n  // получите cookie и вызовите inject\n});",
                "placeholder": "const response = await app.inject({ method: 'POST', url: '/orders', cookies: { sid }, payload: { items } });",
                "mustInclude": [
                  {
                    "pattern": "inject",
                    "message": "Отправьте запрос через app.inject, а не через реальный порт"
                  },
                  {
                    "pattern": "statusCode",
                    "message": "Проверьте response.statusCode"
                  },
                  {
                    "pattern": "toBe\\(201\\)",
                    "message": "Ожидайте статус 201"
                  },
                  {
                    "pattern": "json\\(\\)",
                    "message": "Разберите тело через response.json()"
                  },
                  {
                    "pattern": "cookies|authorization",
                    "message": "Передайте авторизацию: cookie сессии или Bearer-токен"
                  },
                  {
                    "pattern": "toMatchObject",
                    "message": "Проверьте значимые поля тела через toMatchObject"
                  }
                ],
                "explanation": "Тест готовит пользователя и сессию, очищает таблицы в beforeEach, затем вызывает app.inject({ method: 'POST', url: '/orders', cookies: { sid }, payload: { items: [{ sku: 'book-1', quantity: 2 }] } }). Проверки: expect(response.statusCode).toBe(201); const body = response.json(); expect(body).toMatchObject({ status: 'created' }); expect(body.items).toHaveLength(1). Если приложение принимает Bearer, вместо cookies передайте headers: { authorization: `Bearer ${access}` }. После теста приложение закрывается в afterAll, а база очищается до следующего теста, поэтому порядок выполнения не важен."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "node-m4",
      "title": "Продакшен",
      "lessons": [
        {
          "id": "node-l10",
          "title": "Конфигурация, секреты и окружения",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l10-s1",
              "title": "12-factor: конфигурация в окружении",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "12-factor требует хранить конфигурацию в окружении, а не в коде: один и тот же артефакт должен запускаться в разработке, на staging и в продакшене, отличаясь только переменными окружения. Конфигурация — это всё, что меняется между средами: строка подключения к PostgreSQL, порт, уровень логов, адреса внешних сервисов и секреты. В репозитории держат `.env.example` с именами переменных и безопасными примерами, а реальный `.env` добавляют в `.gitignore`; в CI и продакшене значения приходят из панели деплоя или менеджера секретов. `NODE_ENV` — не переключатель окружения, а подсказка библиотекам: `production` включает оптимизации и отключает подробные ошибки, поэтому выставляйте его явно в контейнере. Не читайте `process.env` в случайных местах: соберите конфиг один раз на старте и передавайте его в приложение как зависимость. Так тесты смогут подставить свой конфиг, а код не будет зависеть от глобального состояния. Правило простое: если значение может отличаться на другой машине — это конфигурация; если оно описывает поведение кода — это код. Секреты — частный случай конфигурации, но с более строгими правилами: их не пишут в образ, не логируют и выдают минимально необходимый доступ."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "// src/config/env.ts — пока без валидации: следующий шаг это исправит\nexport const env = {\n  nodeEnv: process.env.NODE_ENV ?? 'development',\n  port: Number(process.env.PORT ?? 3000),\n  databaseUrl: process.env.DATABASE_URL,\n  jwtSecret: process.env.JWT_SECRET,\n  logLevel: process.env.LOG_LEVEL ?? 'info',\n} as const;",
                  "caption": "Единственное место чтения process.env"
                },
                {
                  "type": "list",
                  "items": [
                    "Один артефакт — много сред: образ собирается один раз, окружение подставляется при запуске.",
                    "`.env` не коммитится; в репозитории только `.env.example` без реальных секретов.",
                    "`NODE_ENV=production` выставляется в runtime, а не зашивается в код или образ.",
                    "Значения из окружения — всегда строки: приводите типы и проверяйте их на старте."
                  ]
                },
                {
                  "type": "note",
                  "text": "Переменные окружения наследуются процессами и видны в `docker inspect`, поэтому секреты лучше передавать файлом или через менеджер секретов. Не полагайтесь на значения по умолчанию в продакшене: отсутствие `DATABASE_URL` должно ронять приложение, а не подключать его к localhost. Проверка конфига — часть запуска, а не отдельная команда."
                }
              ]
            },
            {
              "id": "node-l10-s2",
              "title": "Схема env на zod и fail-fast",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Ручное чтение `process.env` быстро превращается в набор `Number(...)`, проверок на `undefined` и падений в рантайме. Схема на zod описывает окружение как контракт: какие переменные обязательны, каких типов, какие значения допустимы и что использовать по умолчанию. `z.coerce.number()` приводит строку к числу, `z.enum` ограничивает `NODE_ENV`, `z.string().min(32)` задаёт минимальную длину секрета, а `.default()` избавляет от лишних веток. Разбор выполняют один раз при старте через `safeParse(process.env)`: при ошибке печатают список проблемных полей без самих значений и завершают процесс с ненулевым кодом. Это и есть fail-fast: приложение не открывает порт и не начинает принимать трафик с неверной конфигурацией. Результат сохраняют в `Object.freeze` и экспортируют тип через `z.infer`, чтобы дальше не было `string | undefined`. Не логируйте весь `process.env`: в нём есть секреты. В сообщении об ошибке достаточно имени переменной и ожидаемого формата. Схему стоит держать рядом с `.env.example`, чтобы список переменных не расходился с документацией. Так документация не отстаёт от кода."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { z } from 'zod';\n\nconst envSchema = z.object({\n  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),\n  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),\n  DATABASE_URL: z.string().url(),\n  JWT_SECRET: z.string().min(32),\n  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug']).default('info'),\n});\n\nconst parsed = envSchema.safeParse(process.env);\nif (!parsed.success) {\n  const fields = parsed.error.issues.map((issue) => issue.path.join('.'));\n  console.error('Некорректное окружение:', fields.join(', '));\n  process.exit(1);\n}\n\nexport type Config = z.infer<typeof envSchema>;\nexport const config: Readonly<Config> = Object.freeze(parsed.data);",
                  "caption": "Схема, разбор и остановка до listen"
                },
                {
                  "type": "list",
                  "items": [
                    "`.default()` применяется при `undefined`, но не при пустой строке: `PORT=` даст 0 и ошибку `min(1)`.",
                    "`z.coerce.number()` делает `Number(value)`; проверяйте `int`, диапазон и отсутствие `NaN`.",
                    "Схема живёт в одном модуле; остальной код получает готовый `config`, а не `process.env`.",
                    "Для тестов вызывайте разбор с явным объектом, а не с настоящим окружением машины."
                  ]
                },
                {
                  "type": "note",
                  "text": "`safeParse` возвращает `issues` с путями и кодами ошибок; список полей безопаснее выводить, чем всё окружение. Если конфиг нужен в нескольких процессах (миграции, воркеры), вынесите загрузку в общий пакет и не дублируйте схему. Валидация не заменяет проверку доступности базы: строка может быть синтаксически верной, а сервер — недоступным; readiness проверит это отдельно."
                }
              ]
            },
            {
              "id": "node-l10-s3",
              "title": "Проверка: конфигурация и секреты",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что соответствует 12-factor и безопасной работе с конфигурацией?",
                "options": [
                  {
                    "id": "a",
                    "text": "Конфигурация читается из переменных окружения и валидируется один раз на старте"
                  },
                  {
                    "id": "b",
                    "text": "`.env` с боевыми секретами коммитится, чтобы команда не настраивала окружение вручную"
                  },
                  {
                    "id": "c",
                    "text": "Секреты передаются в образ через `ARG` и `ENV` на этапе сборки"
                  },
                  {
                    "id": "d",
                    "text": "При невалидном окружении процесс завершается с ненулевым кодом до открытия порта"
                  },
                  {
                    "id": "e",
                    "text": "Один и тот же артефакт запускается в dev, staging и prod с разным окружением"
                  }
                ],
                "correct": [
                  "a",
                  "d",
                  "e"
                ],
                "explanation": "12-factor отделяет конфигурацию от кода и требует одного артефакта для всех сред: значения приходят при запуске. Fail-fast означает, что неверная конфигурация обнаруживается до `listen`, а не на первом запросе. `.env` с секретами в репозитории — утечка, а `ARG`/`ENV` на сборке оставляют значения в слоях образа и в `docker history`; секреты передают в рантайме через менеджер секретов или смонтированные файлы. `NODE_ENV` влияет на поведение библиотек, но не заменяет отдельное окружение и его креды."
              }
            },
            {
              "id": "node-l10-s4",
              "title": "Секреты и окружения в продакшене",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Окружения — это не только разные значения, но и разные права. В разработке допустим локальный Postgres с паролем `app`, на staging — отдельная база с тестовыми данными, в продакшене — отдельные креды, выданные менеджером секретов. Секреты не попадают в git, в Dockerfile, в `ARG`/`ENV` на этапе сборки и в логи: `docker history` покажет слои, а стектрейс или дамп конфига — значение. Передавайте их во время запуска: через переменные окружения от оркестратора, смонтированные файлы (например, `/run/secrets/jwt`) или SDK менеджера секретов. Доступ к секрету должен быть минимальным: отдельный пользователь БД только с нужными правами, отдельный ключ на сервис, короткий срок жизни. Ротация — штатная операция: приложение должно перечитывать секрет при рестарте, а не требовать пересборки образа. Разделяйте конфигурацию и секреты: первая может лежать в конфиг-мапе, вторые — только в защищённом хранилище. В продакшене включайте запрет на небезопасные значения по умолчанию и падайте, если секрет не задан. Локальный `.env` не должен попадать в образ: он предназначен только для разработки и не заменяет секреты окружения."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "// src/config/index.ts — секрет из файла, остальное из окружения\nimport { readFileSync } from 'node:fs';\nimport { envSchema } from './schema';\n\nfunction readSecret(name: string): string | undefined {\n  const file = process.env[`${name}_FILE`];\n  if (!file) return undefined;\n  return readFileSync(file, 'utf8').trim();\n}\n\nexport const config = envSchema.parse({\n  ...process.env,\n  JWT_SECRET: readSecret('JWT_SECRET') ?? process.env.JWT_SECRET,\n});",
                  "caption": "Соглашение NAME_FILE для секретов"
                },
                {
                  "type": "list",
                  "items": [
                    "Секреты не коммитьте и не передавайте через `ARG`/`ENV` на сборке: они останутся в слоях образа.",
                    "Файлы секретов монтируйте только для чтения и не включайте в образ.",
                    "У каждого окружения свои креды; продакшен-секрет не должен работать на staging.",
                    "Ротация и отзыв — часть процедуры: храните владельца и срок жизни секрета.",
                    "В логах и ошибках маскируйте Authorization, cookie и строки подключения."
                  ]
                },
                {
                  "type": "note",
                  "text": "Если секрет пришёл пустым, схема должна упасть до подключения к базе. Не печатайте значение в сообщении об ошибке — только имя переменной. Для локальной разработки `.env` удобен, но он не должен быть единственным способом запуска: новый разработчик должен подняться по README и `.env.example`."
                }
              ]
            },
            {
              "id": "node-l10-s5",
              "title": "Проверка: типизированный конфиг",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите `src/config/index.ts`: схема zod для `NODE_ENV`, `PORT`, `DATABASE_URL` и `JWT_SECRET` (минимум 32 символа); разберите `process.env` через `safeParse`; при ошибке выведите имена проблемных полей и завершите процесс с кодом 1; экспортируйте тип `Config` и замороженный `config`.",
                "starterCode": "// src/config/index.ts\n// 1. Опишите схему окружения на zod.\n// 2. Разберите process.env через safeParse с fail-fast.\n// 3. Экспортируйте тип Config и замороженный config.\n",
                "placeholder": "z.object, z.coerce.number, safeParse(process.env), process.exit(1), z.infer",
                "mustInclude": [
                  {
                    "pattern": "import\\s+\\{\\s*z\\s*\\}\\s+from\\s+['\"]zod['\"]",
                    "message": "Импортируйте z из zod"
                  },
                  {
                    "pattern": "z\\.object\\(",
                    "message": "Опишите схему через z.object"
                  },
                  {
                    "pattern": "PORT:\\s*z\\.coerce\\.number\\(\\)",
                    "message": "Приведите PORT к числу через z.coerce.number()"
                  },
                  {
                    "pattern": "DATABASE_URL:\\s*z\\.string\\(\\)",
                    "message": "Проверьте DATABASE_URL как строку"
                  },
                  {
                    "pattern": "JWT_SECRET:\\s*z\\.string\\(\\)\\.min\\(\\s*32\\s*\\)",
                    "message": "Задайте JWT_SECRET минимум из 32 символов"
                  },
                  {
                    "pattern": "\\.safeParse\\(\\s*process\\.env\\s*\\)",
                    "message": "Разберите process.env через safeParse"
                  },
                  {
                    "pattern": "process\\.exit\\(1\\)",
                    "message": "При ошибке завершите процесс с кодом 1"
                  },
                  {
                    "pattern": "export\\s+type\\s+Config\\s*=\\s*z\\.infer",
                    "message": "Экспортируйте тип Config через z.infer"
                  },
                  {
                    "pattern": "Object\\.freeze\\(",
                    "message": "Заморозьте готовый конфиг через Object.freeze"
                  }
                ],
                "mustNotInclude": [
                  {
                    "pattern": "process\\.env\\.(PORT|DATABASE_URL|JWT_SECRET)",
                    "message": "Не читайте переменные по одной: разбирайте всё окружение схемой"
                  },
                  {
                    "pattern": "console\\.log\\(\\s*process\\.env",
                    "message": "Не выводите всё окружение: там секреты"
                  }
                ],
                "explanation": "Схема задаёт контракт окружения: `z.enum` ограничивает `NODE_ENV`, `z.coerce.number().int().min(1)` приводит и проверяет порт, `z.string().url()` проверяет строку подключения, а `min(32)` не даёт запуститься со слабым секретом. `safeParse` не бросает исключение, поэтому вы сами печатаете имена проблемных полей через `issues` и вызываете `process.exit(1)` до `listen`. `z.infer` выводит тип из схемы, `Object.freeze` защищает от случайной мутации, а прямое чтение `process.env.PORT` в обход схемы сводит всю проверку на нет."
              }
            }
          ]
        },
        {
          "id": "node-l11",
          "title": "Docker и деплой Node.js",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l11-s1",
              "title": "Multi-stage Dockerfile для Node.js",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Dockerfile для Node.js почти всегда multi-stage: в builder ставятся все зависимости и выполняется `pnpm build`, в runtime копируются только `dist`, манифесты и production-зависимости. Это уменьшает образ, убирает компилятор TypeScript и dev-зависимости из продакшена и снижает поверхность атаки. Ставьте зависимости до копирования исходников: слой с `pnpm install` закэшируется, пока не изменился lockfile. Используйте `--frozen-lockfile`, чтобы сборка не меняла версии, и `--prod` на финальном слое. `node:22-alpine` даёт маленькую базу, но проверьте нативные модули: musl несовместим с некоторыми prebuilt-бинарниками, тогда берите `node:22-bookworm-slim`. Не копируйте `.env`, `.git`, тесты и `node_modules` из хоста — их исключает `.dockerignore`. Образ собирается один раз и продвигается между средами; конфигурация приходит при запуске. Не запускайте `tsc` в runtime и не копируйте `src`: в образе нужен только `dist`. Если образ собирается в CI, кэш слоёв ускоряет сборку, но не влияет на содержимое: теги и digest фиксируйте в манифесте деплоя."
                },
                {
                  "type": "code",
                  "lang": "dockerfile",
                  "code": "FROM node:22-alpine AS base\nRUN corepack enable\nWORKDIR /app\n\nFROM base AS deps\nCOPY package.json pnpm-lock.yaml ./\nRUN pnpm install --frozen-lockfile\n\nFROM deps AS build\nCOPY . .\nRUN pnpm build\n\nFROM base AS runtime\nENV NODE_ENV=production\nCOPY package.json pnpm-lock.yaml ./\nRUN pnpm install --prod --frozen-lockfile --ignore-scripts\nCOPY --from=build /app/dist ./dist\nUSER node\nEXPOSE 3000\nCMD [\"node\", \"dist/server.js\"]",
                  "caption": "Три стадии: зависимости, сборка, runtime"
                },
                {
                  "type": "list",
                  "items": [
                    "`COPY package.json pnpm-lock.yaml` до `COPY . .` — кэш зависимостей не сбрасывается на каждой правке кода.",
                    "`--prod` в runtime убирает devDependencies; `--ignore-scripts` отключает postinstall, если он не нужен.",
                    "`.dockerignore`: `node_modules`, `dist`, `.git`, `.env`, `coverage`.",
                    "`USER node` переключает процесс с root; файлы приложения должны быть доступны только на чтение.",
                    "`CMD` в exec-форме: `[\"node\", \"dist/server.js\"]`, а не shell-строка."
                  ]
                },
                {
                  "type": "note",
                  "text": "Фиксируйте базовый образ по digest, если важна воспроизводимость. `HEALTHCHECK` и обработку сигналов добавьте отдельно: multi-stage сам по себе не делает контейнер управляемым. Если в проекте есть нативные зависимости, собирайте их на той же платформе и том же libc, что и runtime, иначе бинарник не запустится."
                }
              ]
            },
            {
              "id": "node-l11-s2",
              "title": "Non-root, healthcheck и graceful shutdown",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "В контейнере Node.js должен быть PID 1 или работать под `init`: иначе сигналы и зомби-процессы ведут себя не так, как ожидает оркестратор. `docker stop` отправляет SIGTERM, ждёт `stop_grace_period` и только потом убивает процесс. Приложению нужно перестать принимать новые соединения, доработать текущие запросы, закрыть пул PostgreSQL и выйти с кодом 0. В Fastify `app.close()` останавливает сервер и выполняет `onClose`-хуки; после него не принимайте запросы и не пишите в закрытую базу. Поставьте страховочный таймер: если закрытие зависло, завершите процесс с кодом 1, но не раньше, чем через несколько секунд. Запускайте от непривилегированного пользователя, монтируйте корневую ФС только для чтения, где возможно, и не храните данные внутри контейнера. `HEALTHCHECK` проверяет liveness — процесс жив и отвечает; readiness отдельно сообщает, готов ли он к трафику. Частый `HEALTHCHECK` с малым таймаутом и `retries` даёт оркестратору шанс перезапустить зависший контейнер, не дожидаясь пользовательских ошибок. Порт наружу открывайте только для API, а метрики и админ-маршруты держите на внутренней сети. Так безопаснее."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import Fastify from 'fastify';\nimport { config } from './config';\nimport { pool } from './db';\n\nconst app = Fastify({ logger: true });\napp.get('/healthz', async () => 'ok');\n\nasync function start() {\n  await app.listen({ port: config.PORT, host: '0.0.0.0' });\n  const shutdown = async (signal: string) => {\n    app.log.info({ signal }, 'stop');\n    setTimeout(() => process.exit(1), 10_000).unref();\n    try {\n      await app.close();\n      await pool.end();\n      process.exit(0);\n    } catch (err) {\n      app.log.error(err);\n      process.exit(1);\n    }\n  };\n  process.on('SIGTERM', () => void shutdown('SIGTERM'));\n  process.on('SIGINT', () => void shutdown('SIGINT'));\n}\n\nstart().catch((err) => {\n  app.log.error(err);\n  process.exit(1);\n});",
                  "caption": "Graceful shutdown с жёстким таймаутом"
                },
                {
                  "type": "list",
                  "items": [
                    "`USER node` и `read_only: true` уменьшают последствия компрометации.",
                    "`init: true` в Compose или `--init` в `docker run` пересылает сигналы и убирает зомби.",
                    "`stop_grace_period` должен быть больше таймера принудительного завершения.",
                    "`HEALTHCHECK` не должен ходить в базу: liveness проверяет сам процесс.",
                    "`app.close()` вызывайте после `listen`; при ошибке старта завершайтесь с кодом 1."
                  ]
                },
                {
                  "type": "note",
                  "text": "Не вешайте `process.exit(0)` сразу после `app.close()` без `await`: текущие запросы оборвутся. Если используете `close-with-grace`, он делает то же самое, но проверьте порядок закрытия пула. В Kubernetes SIGTERM приходит до удаления endpoint, поэтому дайте readiness стать 503 и только потом закрывайте сервер."
                }
              ]
            },
            {
              "id": "node-l11-s3",
              "title": "Проверка: Docker и сигналы",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Что обязательно для продакшен-контейнера Node.js?",
                "options": [
                  {
                    "id": "a",
                    "text": "Multi-stage build: сборка в builder, в runtime только `dist` и production-зависимости"
                  },
                  {
                    "id": "b",
                    "text": "Запуск от root, чтобы процесс мог писать в любой смонтированный volume"
                  },
                  {
                    "id": "c",
                    "text": "`CMD` в exec-форме, чтобы SIGTERM доходил до процесса Node.js"
                  },
                  {
                    "id": "d",
                    "text": "`HEALTHCHECK` и обработка SIGTERM с корректным `app.close()`"
                  },
                  {
                    "id": "e",
                    "text": "`docker compose up` с Postgres без healthcheck: приложение само подождёт базу"
                  }
                ],
                "correct": [
                  "a",
                  "c",
                  "d"
                ],
                "explanation": "Multi-stage уменьшает образ и убирает инструменты сборки из runtime, а `CMD` в exec-форме запускает Node.js как основной процесс, который получает SIGTERM. `app.close()` перестаёт принимать соединения и даёт завершиться текущим запросам; `HEALTHCHECK` позволяет оркестратору заметить зависание. Root не нужен: файлы приложения должны быть доступны на чтение, а запись — только в явно подготовленные каталоги. `depends_on` без healthcheck не гарантирует готовность Postgres, поэтому приложение всё равно должно повторять подключение, а лучше добавить healthcheck и условие `service_healthy`."
              }
            },
            {
              "id": "node-l11-s4",
              "title": "docker compose с PostgreSQL",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "`docker compose` удобен для локального стенда и небольших staging-окружений: один файл описывает API, PostgreSQL и их сеть. Приложение не должно стартовать раньше базы, но одного `depends_on` мало — нужен healthcheck у Postgres и условие `service_healthy`. Сеть compose даёт DNS-имена сервисов: API подключается к `db:5432`, а не к localhost. Даже с healthcheck код обязан переживать временную недоступность: пул соединений делает retry, а не падает на первом отказе. Пароль и строка подключения не должны лежать в compose-файле: используйте `.env` для локального запуска или секреты оркестратора. Данные Postgres храните в named volume, иначе `docker compose down` их удалит. Миграции запускайте отдельным one-shot сервисом с тем же образом, а не в `CMD` API: несколько реплик не должны соревноваться за схему. Для продакшена compose годится как вспомогательный инструмент, но не заменяет оркестратор с rolling update и секретами. Для локальной разработки подойдёт `docker compose up`, но в CI полезно поднимать только базу, а приложение запускать на хосте — так тесты быстрее и проще отлаживаются."
                },
                {
                  "type": "code",
                  "lang": "yaml",
                  "code": "services:\n  api:\n    build: .\n    env_file: .env\n    environment:\n      DATABASE_URL: postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}\n    ports: [\"3000:3000\"]\n    depends_on:\n      db:\n        condition: service_healthy\n    init: true\n    stop_grace_period: 20s\n\n  db:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: ${POSTGRES_USER}\n      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}\n      POSTGRES_DB: ${POSTGRES_DB}\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}\"]\n      interval: 5s\n      timeout: 3s\n      retries: 10\n\nvolumes:\n  pgdata:",
                  "caption": "API ждёт здоровый Postgres"
                },
                {
                  "type": "list",
                  "items": [
                    "`depends_on: condition: service_healthy` — только порядок старта, а не гарантия доступности навсегда.",
                    "Named volume `pgdata` переживает перезапуск; `down -v` удаляет данные.",
                    "Пароли в compose — только для локального стенда; в staging и prod — секреты.",
                    "Миграции — отдельный сервис или шаг, который завершается до старта API.",
                    "`init: true` и `stop_grace_period` нужны и в compose."
                  ]
                },
                {
                  "type": "note",
                  "text": "Не публикуйте порт Postgres наружу без необходимости: API ходит по внутренней сети, а для отладки откройте `5432` на `127.0.0.1`. Проверяйте `docker compose config`, чтобы увидеть подстановки переменных, и не храните в репозитории реальный `.env`. Помните, что `pg_isready` подтверждает доступность сервера, но не наличие миграций и не корректность схемы."
                }
              ]
            },
            {
              "id": "node-l11-s5",
              "title": "Проверка: graceful shutdown сервера",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Напишите `src/server.ts`: создайте приложение Fastify 5, добавьте `GET /healthz`, слушайте `0.0.0.0` и `PORT`; по SIGTERM и SIGINT перестаньте принимать запросы, дождитесь `app.close()`, но не дольше 10 секунд — таймер с `unref()` и `process.exit(1)`; ошибка старта тоже должна завершать процесс с кодом 1.",
                "starterCode": "// src/server.ts\n// 1. Создайте Fastify и маршрут /healthz.\n// 2. Запустите listen на 0.0.0.0 и PORT.\n// 3. Обработайте SIGTERM/SIGINT с таймаутом и app.close().\n",
                "placeholder": "Fastify(), app.get('/healthz'), app.listen({ port, host }), process.on, await app.close(), setTimeout().unref()",
                "mustInclude": [
                  {
                    "pattern": "Fastify\\(",
                    "message": "Создайте приложение через Fastify()"
                  },
                  {
                    "pattern": "app\\.get\\(\\s*['\"]/healthz['\"]",
                    "message": "Добавьте GET /healthz"
                  },
                  {
                    "pattern": "app\\.listen\\(",
                    "message": "Запустите сервер через app.listen"
                  },
                  {
                    "pattern": "host:\\s*['\"]0\\.0\\.0\\.0['\"]",
                    "message": "Слушайте 0.0.0.0, а не localhost"
                  },
                  {
                    "pattern": "process\\.(on|once)\\(\\s*['\"]SIGTERM['\"]",
                    "message": "Обработайте SIGTERM"
                  },
                  {
                    "pattern": "process\\.(on|once)\\(\\s*['\"]SIGINT['\"]",
                    "message": "Обработайте SIGINT"
                  },
                  {
                    "pattern": "await\\s+app\\.close\\(\\)",
                    "message": "Дождитесь app.close() через await"
                  },
                  {
                    "pattern": "setTimeout\\(",
                    "message": "Поставьте страховочный таймер завершения"
                  },
                  {
                    "pattern": "\\.unref\\(\\)",
                    "message": "Снимите таймер с удержания event loop через unref()"
                  },
                  {
                    "pattern": "process\\.exit\\(1\\)",
                    "message": "Завершайтесь с кодом 1 при ошибке или истечении таймаута"
                  }
                ],
                "mustNotInclude": [
                  {
                    "pattern": "host:\\s*['\"]localhost['\"]",
                    "message": "localhost внутри контейнера недоступен снаружи: нужен 0.0.0.0"
                  },
                  {
                    "pattern": "SIGKILL",
                    "message": "SIGKILL нельзя перехватить: обрабатывайте SIGTERM"
                  }
                ],
                "explanation": "`Fastify()` создаёт приложение, `app.listen({ port, host: '0.0.0.0' })` открывает порт для внешнего мира. На SIGTERM и SIGINT обработчик перестаёт принимать соединения и ждёт `await app.close()`: Fastify завершает текущие запросы и выполняет `onClose`-хуки, где закрывается пул. Таймер на 10 секунд с `unref()` не держит event loop, но если закрытие зависло, `process.exit(1)` завершает процесс, и оркестратор не ждёт вечно. Ошибку `listen` ловят в `catch` и тоже завершают с кодом 1. `localhost` и `SIGKILL` — типичные ошибки: первый не виден снаружи контейнера, второй нельзя обработать."
              }
            }
          ]
        },
        {
          "id": "node-l12",
          "title": "Наблюдаемость и итоговый проект",
          "minutes": 35,
          "steps": [
            {
              "id": "node-l12-s1",
              "title": "Структурные логи и request-id",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Логи в продакшене — поток JSON-событий в stdout, а не текст для человека. Pino в Fastify пишет структурированный JSON; каждая запись содержит уровень, время, сообщение и поля. Добавляйте request-id в каждую запись: без него нельзя связать ошибку с конкретным запросом. Fastify умеет брать id из заголовка `x-request-id` или генерировать UUID; верните его клиенту в ответе, чтобы поддержка могла найти запрос. Логируйте события, а не предложения: `{ event: 'order.created', orderId }` проще фильтровать, чем склеенную строку. Никогда не пишите пароли, токены, cookie и тела запросов целиком; настройте `redact` для чувствительных заголовков. Уровень `info` — для бизнес-событий, `debug` — для диагностики, `error` — для ошибок со стектрейсом. В разработке подключайте `pino-pretty`, в продакшене — только JSON: форматирование стоит CPU и ломает сбор логов. Не логируйте в цикле на каждый SQL-запрос и не дублируйте access-log: одна запись на событие дешевле и полезнее. В продакшене логи должны быть только в stdout/stderr, а сборщик — отдельным агентом: приложение не пишет файлы и не ротирует их самостоятельно."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import Fastify from 'fastify';\nimport { randomUUID } from 'node:crypto';\n\nexport const app = Fastify({\n  logger: {\n    level: process.env.LOG_LEVEL ?? 'info',\n    redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers[\"set-cookie\"]'],\n  },\n  genReqId: (req) => (req.headers['x-request-id'] as string) ?? randomUUID(),\n  requestIdHeader: 'x-request-id',\n  requestIdLogLabel: 'requestId',\n});\n\napp.addHook('onSend', async (request, reply) => {\n  reply.header('x-request-id', request.id);\n});\n\napp.get('/orders/:id', async (request) => {\n  request.log.info({ event: 'order.requested', orderId: request.params.id }, 'order');\n  return { id: request.params.id };\n});",
                  "caption": "Request-id из заголовка или UUID"
                },
                {
                  "type": "list",
                  "items": [
                    "`genReqId` и `requestIdHeader` задают id; `request.id` доступен в логах и ответе.",
                    "`redact` маскирует Authorization, cookie и set-cookie.",
                    "`request.log` — дочерний логгер с request-id; используйте его вместо глобального.",
                    "`pino-pretty` — только для локальной разработки.",
                    "Семплируйте debug-логи и не логируйте высококардинальные поля без нужды."
                  ]
                },
                {
                  "type": "note",
                  "text": "Ошибку логируйте с `err`, а не с `String(error)`: Pino сохранит стек. Не дублируйте access-log и `onResponse`, иначе каждый запрос даст две записи. Если логи уходят в Loki или ELK, держите стабильные имена полей — дашборды и алерты зависят от схемы. Идентификатор запроса полезен только тогда, когда он есть и во фронтенде, и в ответе API, и в логах downstream-сервисов."
                }
              ]
            },
            {
              "id": "node-l12-s2",
              "title": "Метрики, трейсы и health/readiness",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Метрики отвечают на вопрос «как система работает», логи — «что случилось», трейсы — «где именно». Для HTTP используйте RED: rate, errors, duration; для ресурсов — USE: utilization, saturation, errors. В Node.js метрики удобно отдавать через `prom-client`: счётчики, гистограммы и default-метрики процесса. Кардинальность — главный враг Prometheus: не кладите в метки сырой URL, user-id или request-id, иначе серия взорвётся. Берите шаблон маршрута (`request.routeOptions.url`), метод и статус. Гистограмма latency даёт квантили на стороне запроса, а summary считает их в приложении. OpenTelemetry добавляет распределённые трейсы: `NodeSDK` с auto-instrumentation связывает входящий HTTP, SQL и исходящие вызовы через context propagation. `/healthz` — liveness без зависимостей, `/readyz` — readiness с проверкой базы. Алерты ставьте на симптомы и SLO: рост доли 5xx, p95 выше цели, исчерпание пула, а не на каждый скачок CPU. Хороший алерт отвечает на вопрос «что делать» и имеет порог, по которому его не хочется отключать. Для каждого алерта фиксируйте владельца и порог, иначе дежурный не поймёт, когда реагировать."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import client from 'prom-client';\n\nclient.collectDefaultMetrics();\nconst httpDuration = new client.Histogram({\n  name: 'http_request_duration_seconds',\n  help: 'HTTP request duration',\n  labelNames: ['method', 'route', 'status'],\n  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5],\n});\n\napp.addHook('onResponse', async (request, reply) => {\n  httpDuration.observe(\n    { method: request.method, route: request.routeOptions.url ?? 'unknown', status: reply.statusCode },\n    reply.elapsedTime / 1000,\n  );\n});\n\napp.get('/readyz', async (_request, reply) => {\n  try {\n    await pool.query('SELECT 1');\n    return { status: 'ready' };\n  } catch {\n    return reply.code(503).send({ status: 'not-ready' });\n  }\n});",
                  "caption": "Гистограмма latency и readiness с базой"
                },
                {
                  "type": "list",
                  "items": [
                    "`/metrics` не публикуйте в интернет: только внутренняя сеть или отдельный порт.",
                    "Гистограмма предпочтительнее summary, если нужны агрегируемые квантили по репликам.",
                    "`routeOptions.url` даёт шаблон маршрута, а не конкретный id.",
                    "`NodeSDK` запускайте до импорта приложения и вызывайте `shutdown()` при SIGTERM.",
                    "Liveness не проверяет БД; readiness возвращает 503, пока зависимости недоступны."
                  ]
                },
                {
                  "type": "note",
                  "text": "OTel-экспортёр не должен блокировать запросы: используйте batch-процессор и таймауты. Сэмплируйте трейсы в высоком трафике, но сохраняйте ошибки. Алерт без runbook — шум: добавьте ссылку на дашборд и действие. Метрики без единиц измерения и стабильных меток превращаются в гадание, поэтому договаривайтесь о схеме имён заранее."
                }
              ]
            },
            {
              "id": "node-l12-s3",
              "title": "Проверка: наблюдаемость",
              "type": "quiz",
              "quiz": {
                "kind": "multiple",
                "question": "Какие практики наблюдаемости корректны?",
                "options": [
                  {
                    "id": "a",
                    "text": "JSON-логи в stdout с request-id, без секретов и лишних персональных данных"
                  },
                  {
                    "id": "b",
                    "text": "Request-id генерируется на входе и возвращается клиенту в заголовке"
                  },
                  {
                    "id": "c",
                    "text": "В метку Prometheus кладут сырой URL с id пользователя, чтобы было проще искать"
                  },
                  {
                    "id": "d",
                    "text": "Liveness не проверяет БД, а readiness проверяет зависимости и отдаёт 503"
                  },
                  {
                    "id": "e",
                    "text": "OpenTelemetry связывает HTTP, SQL и внешние вызовы через context propagation"
                  }
                ],
                "correct": [
                  "a",
                  "b",
                  "d",
                  "e"
                ],
                "explanation": "Структурные логи с request-id позволяют связать события одного запроса, а редактирование чувствительных полей не даёт утечь токенам и cookie. Request-id, возвращённый клиенту, помогает поддержке найти конкретный запрос. Сырой URL в метке — ошибка: каждая комбинация id создаёт новую временную серию и убивает Prometheus; нужен шаблон маршрута. Liveness проверяет только жизнь процесса, readiness — готовность принимать трафик, включая базу. OTel передаёт контекст между сервисами и инструментирует SQL и HTTP автоматически."
              }
            },
            {
              "id": "node-l12-s4",
              "title": "Итоговый проект: API, тесты и Docker",
              "type": "theory",
              "blocks": [
                {
                  "type": "p",
                  "text": "Итоговый проект собирает всё вместе: конфиг через zod, Fastify-приложение фабрикой `buildApp(config)`, PostgreSQL через `pg`, аутентификацию по JWT, тесты через `app.inject`, Docker и наблюдаемость. Разделите `app.ts` и `server.ts`: фабрика не слушает порт, поэтому её можно тестировать без сети; `server.ts` читает конфиг, поднимает сервер и обрабатывает SIGTERM. Роуты держите в плагинах, доступ к базе — в репозиториях, проверку токена — в `preHandler`. Миграции — отдельная команда, которая выполняется перед деплоем; тесты используют отдельную БД и очищают данные между кейсами. Покройте минимум: health и readiness, 401 без токена, создание и чтение ресурса, ошибку валидации. В Docker используйте multi-stage, non-root, healthcheck и graceful shutdown; в compose — Postgres с healthcheck и named volume. В README опишите запуск, переменные и команды проверки. CI должен запускать typecheck, lint, test, build и сборку образа; секреты — только в CI-хранилище. Проверьте, что проект поднимается одной командой на чистой машине: это лучший тест документации и конфигурации. В сдачу включите короткое демо основных сценариев и объяснение принятых компромиссов."
                },
                {
                  "type": "code",
                  "lang": "ts",
                  "code": "import { expect, test } from 'vitest';\nimport { buildApp } from '../src/app';\nimport { testConfig } from './helpers';\n\ntest('GET /api/orders без токена — 401', async () => {\n  const app = buildApp(testConfig);\n  await app.ready();\n\n  const response = await app.inject({ method: 'GET', url: '/api/orders' });\n\n  expect(response.statusCode).toBe(401);\n  await app.close();\n});",
                  "caption": "Тест API без сети"
                },
                {
                  "type": "list",
                  "items": [
                    "`src/app.ts` — фабрика; `src/server.ts` — единственное место `listen` и сигналов.",
                    "`config.ts`, `db.ts`, `plugins/auth.ts`, `routes/*.ts` — границы, которые видно в тестах.",
                    "Тестовая БД отдельная; миграции прогоняются до тестов, данные очищаются.",
                    "В CI: typecheck, lint, test, build, docker build; образ собирается один раз.",
                    "README и `.env.example` — часть сдачи, а не приложение к ней."
                  ]
                },
                {
                  "type": "note",
                  "text": "Не превращайте capstone в набор технологий: цель — работающий API с понятными границами. Если останется время, добавьте метрику latency и request-id в логи. Проверьте сценарий «база упала»: readiness отдаёт 503, API не падает, а после восстановления базы готовность возвращается."
                }
              ]
            },
            {
              "id": "node-l12-s5",
              "title": "Проверка: итоговый API",
              "type": "quiz",
              "quiz": {
                "kind": "code",
                "question": "Соберите `src/app.ts` итогового API: экспортируйте `buildApp(config)`, создайте Fastify с `genReqId`, добавьте `GET /healthz`, `GET /readyz` с `SELECT 1`, `preHandler` с `request.jwtVerify()`, роут `GET /api/orders` и тест через `app.inject` на 401 без токена.",
                "starterCode": "// src/app.ts\nimport Fastify from 'fastify';\nimport { Pool } from 'pg';\n\n// export function buildApp(config) { ... }\n// Маршруты, health/readiness, авторизация и тест через app.inject.\n",
                "placeholder": "buildApp, genReqId, /healthz, /readyz, SELECT 1, preHandler, jwtVerify, app.inject, toBe(401)",
                "mustInclude": [
                  {
                    "pattern": "export\\s+(async\\s+function|function|const)\\s+buildApp",
                    "message": "Экспортируйте фабрику buildApp"
                  },
                  {
                    "pattern": "Fastify\\(",
                    "message": "Создайте приложение через Fastify()"
                  },
                  {
                    "pattern": "genReqId",
                    "message": "Настройте генерацию request-id"
                  },
                  {
                    "pattern": "request\\.id",
                    "message": "Используйте request.id в ответе или логах"
                  },
                  {
                    "pattern": "['\"]/healthz['\"]",
                    "message": "Добавьте GET /healthz"
                  },
                  {
                    "pattern": "['\"]/readyz['\"]",
                    "message": "Добавьте GET /readyz"
                  },
                  {
                    "pattern": "SELECT\\s+1",
                    "message": "Проверьте базу запросом SELECT 1"
                  },
                  {
                    "pattern": "preHandler",
                    "message": "Проверяйте токен в preHandler"
                  },
                  {
                    "pattern": "jwtVerify\\(",
                    "message": "Верифицируйте JWT через request.jwtVerify()"
                  },
                  {
                    "pattern": "app\\.inject\\(",
                    "message": "Напишите тест через app.inject"
                  },
                  {
                    "pattern": "toBe\\(401\\)",
                    "message": "Проверьте статус 401 без токена"
                  }
                ],
                "mustNotInclude": [
                  {
                    "pattern": "app\\.listen\\(",
                    "message": "Фабрика не должна слушать порт: listen живёт в server.ts"
                  },
                  {
                    "pattern": "jwt\\.decode\\(",
                    "message": "Не декодируйте токен без проверки подписи: используйте jwtVerify"
                  },
                  {
                    "pattern": "console\\.log\\(",
                    "message": "Используйте логгер приложения, а не console.log"
                  }
                ],
                "explanation": "Фабрика `buildApp(config)` принимает зависимости и не открывает порт, поэтому тест вызывает `app.inject()` без сети. `genReqId` задаёт идентификатор запроса, а `request.id` попадает в лог и заголовок ответа. `/healthz` отвечает без базы, `/readyz` выполняет `SELECT 1` и отдаёт 503 при недоступности. Закрытый роут защищён `preHandler`, который вызывает `request.jwtVerify()`: без валидного токена возвращается 401. `jwt.decode()` не проверяет подпись и не годится для авторизации, а `console.log` обходит структурированные логи. В тесте после проверки статуса приложение закрывают через `app.close()`."
              }
            }
          ]
        }
      ]
    }
  ]
};
