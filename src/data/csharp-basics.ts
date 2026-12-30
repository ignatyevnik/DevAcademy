import type { Course } from './types';

export const csharpBasicsCourse: Course = {
  slug: 'csharp-basics',
  title: 'C#: основы',
  subtitle: '.NET, типы, ООП, коллекции, LINQ и async',
  description: 'C# с нуля: платформа .NET и CLR, типы и операторы, классы/структуры/интерфейсы, records и generics, коллекции и LINQ, исключения и nullable, файлы и JSON, async/await и консольный мини-проект.',
  level: 'Новичок',
  tags: [
    'C#',
    '.NET',
    'Backend',
    'ООП',
    'LINQ',
  ],
  accent: '#512BD4',
  icon: 'csharp',
  outcomes: [
    'Понимать .NET, CLR, сборки и структуру проекта',
    'Писать типы, операторы, циклы и методы на C#',
    'Проектировать классы, свойства, наследование и интерфейсы',
    'Использовать records, generics и коллекции',
    'Писать LINQ-запросы и понимать deferred execution',
    'Работать с исключениями, IDisposable и nullable',
    'Читать/писать JSON и файлы',
    'Писать async-код и собрать консольное приложение',
  ],
  requirements: [
    'Базовое программирование (переменные, циклы, функции)',
    'Понимание ООП на уровне идей',
    'Умение работать в терминале',
    'Желательно: опыт с любым статически типизированным языком',
  ],
  modules: [
    {
      id: 'cs-m1',
      title: 'Основы C# и .NET',
      lessons: [
        {
          id: 'cs-l1',
          title: '.NET, CLR и первый проект',
          minutes: 25,
          steps: [
            {
              id: 'cs-l1-s1',
              title: 'Платформа .NET: CLR, библиотека и SDK',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`.NET` — платформа, а не язык: C#, F# и VB компилируются в общий промежуточный код, поэтому один рантайм обслуживает все три. Внутри три слоя. **CLR** (Common Language Runtime) — движок выполнения: загрузка сборок, JIT-компиляция, сборка мусора, проверка типов, исключения. **BCL** (Base Class Library) — стандартная библиотека: `System.String`, коллекции, файлы, `HttpClient`, JSON. **SDK** — инструменты разработчика: компилятор Roslyn, CLI `dotnet`, шаблоны проектов, MSBuild. На машине разработчика стоит SDK, в production-контейнере достаточно рантайма — это разные установки, и их путают чаще всего.',
                },
                {
                  type: 'p',
                  text: 'На конец 2026 года поддерживаются .NET 10 (LTS) и .NET 11 (STS); обе линии получают обновления безопасности, а LTS предпочтительнее для приложений с длинным циклом сопровождения. C# 14 поставляется с .NET 10, C# 15 — с .NET 11. Для новых production-проектов в этом курсе используем .NET 10 как стабильную LTS-базу; .NET 11 рассматриваем как актуальную STS-линию для оценки новых возможностей. Пакеты NuGet общие для всех .NET, а вот `net10.0` в `.csproj` — это контракт: для запуска нужен runtime .NET 10.x (либо явно настроенный roll-forward); это не совместимость с .NET Framework. Проверить окружение: `dotnet --list-sdks` и `dotnet --list-runtimes`; если SDK нет, а рантайм есть, `dotnet build` не заработает. Для библиотек, которые должны работать и со старым .NET Framework, существует `netstandard2.0`, но для новых приложений берите актуальный TFM. Мультитаргетинг (`<TargetFrameworks>net10.0;net11.0</TargetFrameworks>`) позволяет собирать одну библиотеку под несколько рантаймов, а условная компиляция (`#if NET10_0_OR_GREATER`) — учитывать различия API. Не ставьте несколько SDK «на всякий случай»: `global.json` и `dotnet --list-sdks` покажут, каким именно вы собираете.',
                },
                {
                  type: 'table',
                  head: [
                    'Слой',
                    'За что отвечает',
                    'Где живёт',
                  ],
                  rows: [
                    [
                      'CLR',
                      'JIT, GC, типы, исключения, загрузка сборок',
                      'Рантайм (`Microsoft.NETCore.App`)',
                    ],
                    [
                      'BCL',
                      '`System.*`: строки, коллекции, файлы, HTTP, JSON',
                      'Рантайм (та же папка `shared`)',
                    ],
                    [
                      'SDK',
                      'Компилятор, `dotnet`, шаблоны, MSBuild',
                      'Машина разработчика и CI-агент',
                    ],
                    [
                      'Рантайм',
                      'Только выполнение готовых `.dll`',
                      'Production-контейнер',
                    ],
                    [
                      'NuGet',
                      'Сторонние пакеты и их версии',
                      'Кэш `~/.nuget/packages`',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Production-правило: версия SDK — часть сборки, а не «что стоит на ноутбуке». Фиксируйте её в `global.json` (`sdk.version`), иначе CI и локальная машина дадут разные результаты. В образ кладите `aspnet`/`runtime`, а не `sdk`: меньше размер и меньше поверхность атаки. Ошибка `The framework \'Microsoft.NETCore.App\', version \'8.0.0\' was not found` означает несовпадение рантайма на целевой машине, а не проблему в коде; `DOTNET_ROLL_FORWARD` управляет тем, разрешено ли взять старший минор. И ещё: `dotnet --version` показывает SDK, а `dotnet --list-runtimes` — то, что реально исполнит приложение.',
                },
              ],
            },
            {
              id: 'cs-l1-s2',
              title: 'CLR, JIT и путь от кода до запуска',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Компиляция C# не даёт машинный код сразу. Roslyn превращает исходники в **IL** (Intermediate Language) и метаданные, которые упаковываются в **сборку** — обычно `.dll` (у `.exe` на Windows тот же формат плюс launcher). При запуске CLR читает манифест, находит точку входа, проверяет ссылки и передаёт IL **JIT-компилятору**, который на первом вызове метода генерирует машинные инструкции. Поэтому «сборка» и «запуск» — разные этапы: `dotnet build` компилирует, `dotnet run` ещё и запускает. JIT работает в два уровня: Tier-0 компилирует быстро и без агрессивных оптимизаций, Tier-1 — позже, по профилю выполнения (PGO), с инлайнингом и векторизацией. Отсюда «первый запуск медленнее»: код разогревается. ReadyToRun и NativeAOT снимают часть прогрева, но AOT ограничивает рефлексию и динамическую загрузку. GC делит объекты на поколения 0/1/2 и отдельно LOH; большие массивы попадают в LOH и живут дольше, поэтому «просто массив побольше» в горячем пути — плохая идея. `dotnet publish` кладёт рядом `*.runtimeconfig.json` (какой рантайм нужен) и `*.deps.json` (какие сборки и версии), поэтому переносить только `.dll` нельзя. `PublishSingleFile` упаковывает всё в один файл, но увеличивает старт; `PublishTrimmed` и `PublishAot` уменьшают размер и прогрев ценой ограничений рефлексии.',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  A["Program.cs"] --> B["Roslyn: компиляция"]\n  B --> C["Сборка .dll: IL + metadata"]\n  C --> D["CLR: загрузка и проверка"]\n  D --> E["JIT: IL -> машинный код"]\n  E --> F["Выполнение"]',
                  caption: 'Путь от исходника до выполнения',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Build, run и publish',
                  code: 'dotnet --info\ndotnet new console -n Hello\ncd Hello\ndotnet run                     # build + run, Debug\ndotnet build -c Release        # только сборка\ndotnet publish -c Release -r linux-x64 --self-contained false -o out\ndotnet out/Hello.dll           # запуск как в production',
                },
                {
                  type: 'note',
                  text: '`dotnet run` неявно собирает проект, поэтому «работает» не равно «собрано Release». В CI разделяйте: `dotnet restore`, `dotnet build -c Release --no-restore`, `dotnet test --no-build`, `dotnet publish`. Падение `dotnet Hello.dll` с `Unable to find ... runtimeconfig.json` значит, что запускаете не опубликованный артефакт. `--self-contained true` тянет рантайм в папку (сотни мегабайт), `false` требует установленный рантайм — выбирайте по среде. Не публикуйте Debug: там нет оптимизаций и есть лишние проверки. `PublishTrimmed` уменьшает размер, но ломает рефлексию без аннотаций.',
                },
              ],
            },
            {
              id: 'cs-l1-s3',
              title: 'Проверка: порядок команд сборки',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Упорядочьте команды от пустого каталога до запуска уже собранного приложения.',
                items: [
                  '`dotnet build -c Release`',
                  '`dotnet new console -n Hello`',
                  '`dotnet run --no-build -c Release`',
                  '`cd Hello`',
                  '`dotnet restore`',
                ],
                correct: [
                  '`dotnet new console -n Hello`',
                  '`cd Hello`',
                  '`dotnet restore`',
                  '`dotnet build -c Release`',
                  '`dotnet run --no-build -c Release`',
                ],
                explanation: 'Сначала шаблон создаёт каталог проекта, затем вы входите в него. `restore` разрешает зависимости из `.csproj`, `build -c Release` компилирует IL в `bin/Release/net10.0/`, а `run --no-build` запускает уже собранный артефакт без повторной компиляции. В CI те же шаги разнесены по стадиям, и `--no-build` экономит время: сборка должна произойти ровно один раз.',
              },
            },
            {
              id: 'cs-l1-s4',
              title: 'Структура проекта и top-level statements',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`dotnet new console` создаёт SDK-style проект из нескольких файлов. `Hello.csproj` — декларация: `<TargetFramework>net10.0</TargetFramework>`, `<ImplicitUsings>enable</ImplicitUsings>` (подключает `System`, `System.Linq` и др. без `using`), `<Nullable>enable</Nullable>` (nullable-контекст), `<OutputType>Exe</OutputType>`. `Program.cs` — код. `obj/` и `bin/` — артефакты restore и сборки, их не коммитят; в `.gitignore` они попадают из шаблона `dotnet new gitignore`. Top-level statements (C# 9) позволяют писать код без `class Program` и `static void Main`: компилятор сам генерирует точку входа. Правила: операторы — в одном файле, `using` идут до первого оператора, доступна переменная `args`. Методы и типы можно объявлять ниже операторов — это обычные члены сгенерированного класса. Ограничение: один файл с top-level на проект; если нужны две точки входа (например, для тестов), придётся вернуться к явному `Main` или разнести код по библиотеке. `dotnet new list` показывает доступные шаблоны, `dotnet new sln` — solution для нескольких проектов. `<AssemblyName>` и `<RootNamespace>` задают имя сборки и пространство имён по умолчанию. Если в решении несколько проектов, `dotnet build MySolution.sln` соберёт все, а `dotnet run --project src/Api` — только нужный.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Program.cs с top-level statements',
                  code: '// Program.cs — top-level statements\nConsole.WriteLine($"Hello, .NET {Environment.Version}");\n\nif (args.Length > 0)\n    Console.WriteLine($"Первый аргумент: {args[0]}");\nelse\n    Console.WriteLine("Аргументы не переданы");\n\n// Эквивалент без top-level:\n// class Program { static void Main(string[] args) { /* ... */ } }',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Что лежит в каталоге проекта',
                  code: 'Hello/\n├── Hello.csproj          # TFM, Nullable, ImplicitUsings\n├── Program.cs            # top-level statements\n├── obj/                  # restore и промежуточные файлы\n└── bin/Debug/net10.0/\n    ├── Hello.dll         # IL + metadata\n    ├── Hello.runtimeconfig.json\n    └── Hello.deps.json',
                },
                {
                  type: 'table',
                  head: [
                    'Команда',
                    'Что делает',
                    'Результат',
                  ],
                  rows: [
                    [
                      '`dotnet build`',
                      'restore + компиляция',
                      '`bin/<Configuration>/net10.0/`',
                    ],
                    [
                      '`dotnet run`',
                      'сборка и запуск (по умолчанию Debug)',
                      'вывод в консоль',
                    ],
                    [
                      '`dotnet publish`',
                      'сборка под целевую среду',
                      'готовый каталог для деплоя',
                    ],
                    [
                      '`dotnet clean`',
                      'удаляет артефакты сборки',
                      'пустые `bin/` и `obj/`',
                    ],
                    [
                      '`dotnet test`',
                      'запуск тестов проекта',
                      'отчёт и код возврата',
                    ],
                    [
                      '`dotnet add package`',
                      'добавляет NuGet-зависимость',
                      'запись `PackageReference`',
                    ],
                  ],
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Напечатайте \"C# ready\".",
                    "starterCode": "// ваш код\n",
                    "solution": "Console.WriteLine(\"C# ready\");\n",
                    "expectedStdout": "C# ready",
                    "timeoutMs": 120000,
                    "hint": "Console.WriteLine.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l1-s5',
              title: 'Практика: top-level, аргументы и версия CLR',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `Program.cs` с top-level statements: выведите приветствие, версию CLR из `Environment.Version` и первый аргумент командной строки, если он передан. Проверка статическая — код не исполняется.',
                starterCode: '// Program.cs — top-level statements\n\n',
                mustInclude: [
                  {
                    pattern: 'Console\\.WriteLine',
                    message: 'Используйте Console.WriteLine для вывода',
                  },
                  {
                    pattern: 'Environment\\.Version',
                    message: 'Выведите версию CLR через Environment.Version',
                  },
                  {
                    pattern: 'args',
                    message: 'Обратитесь к args, чтобы показать аргумент',
                  },
                  {
                    pattern: 'args\\.Length',
                    message: 'Проверьте args.Length перед доступом к элементу',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'static\\s+void\\s+Main',
                    message: 'В top-level statements явный Main не нужен',
                  },
                ],
                explanation: '`Console.WriteLine` — базовый вывод; `Environment.Version` показывает версию CLR, а не SDK, поэтому на машине с SDK 8 и рантаймом 10 вывод будет 10.x. `args` в top-level statements — это `string[]`, который передаётся после `--`: `dotnet run -- hello`. Явный `class Program`/`static void Main` не нужен: компилятор сам создаёт точку входа, а второй `Main` даст ошибку CS0017. Проверка статическая: код не исполняется, `mustNotInclude` ловит лишний `Main`.',
              },
            },
          ],
        },
        {
          id: 'cs-l2',
          title: 'Типы, переменные, строки',
          minutes: 25,
          steps: [
            {
              id: 'cs-l2-s1',
              title: 'Value и reference types, var и nullable',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Все типы .NET делятся на **value** и **reference**. Value-типы (структуры: `int`, `double`, `bool`, `decimal`, `DateTime`, `Guid`, ваши `struct`) хранят данные прямо в переменной: присваивание копирует значение, а `null` без `Nullable<T>` невозможен. Reference-типы (`class`, `string`, массивы, `object`, делегаты) хранят ссылку: копируется ссылка, объект один, и переменная может быть `null`. Отсюда классика: передали массив в метод и изменили элемент — изменился исходный; передали `int` — метод получил копию. `string` — reference-тип, но ведёт себя как значение: он неизменяем, а `==` сравнивает содержимое, а не адреса. `var` — это не `dynamic` и не «без типа»: компилятор выводит конкретный тип из правой части, и дальше проверка статическая. `var` нельзя использовать без инициализатора и с `null`. Nullable: для value-типов `int?` — это `Nullable<int>` с `HasValue`/`Value`; для ссылок `string?` — только аннотация для компилятора (NRT), в рантайме её нет. `required` (C# 11) заставляет инициализировать свойство при создании объекта, а `record` даёт value-equality и `with`.',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    'Категория',
                    'По умолчанию',
                    'Особенность',
                  ],
                  rows: [
                    [
                      '`int`, `bool`, `DateTime`',
                      'value (`struct`)',
                      '`0`, `false`, `01.01.0001`',
                      'копируется при присваивании',
                    ],
                    [
                      '`decimal`',
                      'value (`struct`)',
                      '`0`',
                      'точные деньги, не `double`',
                    ],
                    [
                      '`string`',
                      'reference (`class`)',
                      '`null`',
                      'неизменяемый, `==` по содержимому',
                    ],
                    [
                      '`int[]`',
                      'reference (`class`)',
                      '`null`',
                      'ссылка на массив в куче',
                    ],
                    [
                      '`int?`',
                      '`Nullable<int>` (`struct`)',
                      '`null`',
                      '`HasValue`, `Value`, `GetValueOrDefault()`',
                    ],
                    [
                      '`record`',
                      'reference (`class`)',
                      '`null`',
                      'value-equality, `with`, `ToString`',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Объявления и поведение',
                  code: 'int count = 3;\nvar total = count * 2;          // int: тип выведен, не dynamic\nint? maybe = null;              // Nullable<int>\nstring? name = null;            // NRT-аннотация\nConsole.WriteLine(maybe ?? 0);  // 0\n\nif (maybe is int value)         // pattern: проверка + извлечение\n    Console.WriteLine(value);\n\npublic sealed record Order(string Id, decimal Amount, string? Note);',
                },
                {
                  type: 'note',
                  text: 'Типичные ошибки. `var x = null;` не компилируется (CS0815) — нужен явный тип. `int? n = null; n + 1` не падает, а даёт `null` (lifted operators), поэтому проверяйте `HasValue`. NRT — это предупреждения, а не гарантия: `string?` можно передать в `string` через `!`, и приложение упадёт с `NullReferenceException`. Включайте `<Nullable>enable</Nullable>` и `<TreatWarningsAsErrors>` в CI. `double` для денег даёт `0.30000000000000004` — берите `decimal`. `record` сравнивает по значениям, `class` — по ссылке; не путайте. `struct` больше 16–24 байт копировать дорого — для крупных данных `class`.',
                },
              ],
            },
            {
              id: 'cs-l2-s2',
              title: 'Строки: неизменяемость, интерполяция, StringBuilder, culture',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`string` неизменяем: любой `+`, `Substring`, `Replace` создаёт новый объект. В цикле на 10 000 итераций `s += part` даёт O(n²) по памяти и нагрузку на GC. Решения: `StringBuilder` для цикла, `string.Join`/`Concat` для известного набора, интерполяция — для читаемости. `StringBuilder` — изменяемый буфер; `Append`, `AppendLine`, `AppendFormat`, затем `ToString()`. Он не потокобезопасен, а capacity лучше задать заранее. Интерполяция `$"..."` поддерживает формат и выравнивание: `$"{amount,10:F2}"`. Начиная с .NET 6 она компилируется в `DefaultInterpolatedStringHandler`, а не в `string.Format`, поэтому стала дешевле, но осталась строкой. Raw string literals (C# 11) `"""..."""` удобны для JSON и SQL: кавычки и обратный слэш не нужно экранировать, отступы срезаются по закрывающей кавычке. Verbatim `@"..."` — для путей Windows. Сравнение: `==` у `string` — ординальное (по кодам символов), а `Compare`/`CompareTo` по умолчанию культурно-зависимые, поэтому для идентификаторов и протоколов явно берите `StringComparison.Ordinal`/`OrdinalIgnoreCase`. `StartsWith`/`IndexOf` без `StringComparison` — классическая находка анализатора CA1307.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Сборка строк и культура',
                  code: 'decimal amount = 1234.5m;\nConsole.WriteLine($"{amount,12:N2}");   // 1 234,50 в ru-RU\n\nvar sb = new StringBuilder(capacity: 1024);\nforeach (var id in ids)\n    sb.AppendLine(id);\nstring report = sb.ToString();\n\nvar json = """\n    { "id": 42, "name": "C#" }\n    """;\n\nbool ok = "API".Equals(key, StringComparison.OrdinalIgnoreCase);',
                },
                {
                  type: 'list',
                  items: [
                    'В цикле — `StringBuilder`; для массива строк — `string.Join(separator, items)`',
                    '`$"{value:F2}"` и `CultureInfo.InvariantCulture` для логов, файлов и API',
                    'Сравнение идентификаторов — `StringComparison.Ordinal`, регистронезависимо — `OrdinalIgnoreCase`',
                    'Не используйте `ToLower()` для сравнения: лишняя аллокация и культурная ловушка',
                    '`ToUpperInvariant()`/`ToLowerInvariant()` — только когда действительно нужно сменить регистр',
                    '`StringBuilder` не потокобезопасен: не делите один экземпляр между задачами',
                  ],
                },
                {
                  type: 'note',
                  text: 'Культура — источник самых неочевидных багов. `decimal.Parse("1.5")` в `ru-RU` бросит `FormatException`, потому что разделитель там запятая; в `en-US` тот же код сработает. Поэтому для машинных форматов (JSON, CSV, логи, конфиги) всегда указывайте `CultureInfo.InvariantCulture`, а текущую культуру оставляйте для UI. `decimal.ToString()` без аргументов использует текущую культуру — отсюда «1,5» в JSON и падение парсера на другой машине. Форматируйте деньги на границе (UI), а внутри храните `decimal`. И не сравнивайте строки через `ToLower()`: аллокация плюс турецкая `I` ломает регистронезависимость — используйте `StringComparison`.',
                },
              ],
            },
            {
              id: 'cs-l2-s3',
              title: 'Проверка: семантика типов',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте объявление и его смысл.',
                pairs: [
                  {
                    left: '`int`',
                    right: 'value-тип: копируется при присваивании',
                  },
                  {
                    left: '`string`',
                    right: 'reference-тип: неизменяемый, `==` по содержимому',
                  },
                  {
                    left: '`int?`',
                    right: '`Nullable<int>`: значение или `null`',
                  },
                  {
                    left: '`var`',
                    right: 'вывод типа компилятором, не `dynamic`',
                  },
                  {
                    left: '`const`',
                    right: 'константа времени компиляции, подставляется в IL',
                  },
                ],
                shuffle: true,
                explanation: '`string` — reference-тип, но из-за неизменяемости и перегруженного `==` ведёт себя как значение. `int?` — это `Nullable<int>`, структура с `HasValue`/`Value`, а не «особый int». `var` выводит конкретный статический тип на этапе компиляции и не является `dynamic`. `const` подставляется в места использования на этапе компиляции, поэтому менять его в чужой сборке без пересборки бесполезно. Путаница value/reference проявляется в копировании: массив копирует ссылку, `int` — значение.',
              },
            },
            {
              id: 'cs-l2-s4',
              title: 'Практика: ввод, разбор и форматирование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ввод из консоли — всегда строка: `Console.ReadLine()` возвращает `string?` и `null` в конце потока, поэтому проверяйте результат. Для чисел выбирайте осознанно: `int.Parse` бросает `FormatException`/`OverflowException`, `int.TryParse` возвращает `bool` и безопасен для пользовательского ввода, `Convert.ToInt32` бросает исключение на мусоре, но `null` превращает в `0` — это скрывает ошибку. Для денег — `decimal.Parse` с `NumberStyles.Number` и явной культурой. Форматирование — обратная операция: `"N2"` — тысячи и два знака, `"F2"` — без разделителей тысяч, `"P1"` — проценты, `"C"` — валюта по культуре. Для отчёта в консоли удобно выравнивание `$"{name,-20}{amount,12:F2}"`. На Windows консоль по умолчанию не UTF-8: `Console.OutputEncoding = Encoding.UTF8` избавит от кракозябр. И не парсите `double` для суммы счёта: двоичное представление даст расхождение в копейку, которое всплывёт в сверке.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Безопасный разбор ввода',
                  code: 'Console.OutputEncoding = Encoding.UTF8;\nstring? input = Console.ReadLine();\nif (!int.TryParse(input, out int qty) || qty <= 0)\n{\n    Console.WriteLine("Нужно положительное целое");\n    return;\n}\n\ndecimal price = decimal.Parse("1234.50", CultureInfo.InvariantCulture);\ndecimal total = price * qty;\nConsole.WriteLine($"{qty,5} x {price,10:F2} = {total,12:F2}");',
                },
                {
                  type: 'table',
                  head: [
                    'Выражение',
                    'Поведение',
                  ],
                  rows: [
                    [
                      '`int.Parse("12")`',
                      '`12`; на мусоре — `FormatException`',
                    ],
                    [
                      '`int.TryParse("x", out var n)`',
                      '`false`, `n == 0`, без исключения',
                    ],
                    [
                      '`Convert.ToInt32((string?)null)`',
                      '`0` — ошибка ввода маскируется',
                    ],
                    [
                      '`decimal.Parse("1.5")`',
                      'в `ru-RU` — `FormatException`, нужна `InvariantCulture`',
                    ],
                    [
                      '`amount.ToString("F2")`',
                      'по текущей культуре: «1234,50» в `ru-RU`',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки, которые ловят на ревью: `Console.ReadLine()` без проверки на `null`; `int.Parse` для пользовательского ввода вместо `TryParse`; `Convert.ToInt32` там, где нужно отличить «не ввели» от «ввели 0»; `double` для денег; `ToString()` без культуры в JSON/CSV; `Parse` без `NumberStyles`, когда во вводе пробелы-разделители. Ещё: не доверяйте длине строки — `input.Length > 100` проверяется до парсинга. В UI культуру берут текущую, в логах и файлах — `InvariantCulture`. Если данные приходят из API, фиксируйте формат контрактом (ISO 8601 для дат, точка для дробей), а не «как получится».',
                },
                {
                  type: 'csharp',
                  csharp: {
                    task: 'Разберите строку "42" через int.Parse, прибавьте 1 и напечатайте результат. Ожидается 43.',
                    starterCode: 'string raw = "42";\n// разберите и напечатайте raw + 1\n',
                    solution: 'string raw = "42";\nint value = int.Parse(raw);\nConsole.WriteLine(value + 1);\n',
                    expectedStdout: '43',
                    hint: 'int.Parse(raw) + 1',
                    forbidden: ['System\\.IO', 'Process'],
                  },
                },
              ],
            },
            {
              id: 'cs-l2-s5',
              title: 'Проверка: сборка строк и культура',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в правиле сборки строк.',
                text: 'В цикле на тысячи итераций `+` создаёт новую строку каждый раз, поэтому берут `____`, добавляют фрагменты через `____` и получают результат вызовом `____`. Для чисел в логах и файлах явно указывают `____`, чтобы разделитель дробной части не зависел от машины.',
                blanks: [
                  {
                    accepted: [
                      'StringBuilder',
                    ],
                  },
                  {
                    accepted: [
                      'Append',
                      'AppendLine',
                    ],
                  },
                  {
                    accepted: [
                      'ToString',
                    ],
                  },
                  {
                    accepted: [
                      'CultureInfo.InvariantCulture',
                      'InvariantCulture',
                    ],
                  },
                ],
                explanation: '`StringBuilder` — изменяемый буфер, `Append` добавляет фрагменты без создания новой строки на каждой итерации, `ToString()` фиксирует результат. `CultureInfo.InvariantCulture` делает формат независимым от машины: точка как разделитель дробной части, без национальных разделителей тысяч. Для логов, CSV и JSON это обязательно, иначе файл, записанный в `ru-RU`, не прочитается в `en-US`.',
              },
            },
          ],
        },
        {
          id: 'cs-l3',
          title: 'Операторы, ветвления, циклы, массивы',
          minutes: 30,
          steps: [
            {
              id: 'cs-l3-s1',
              title: 'Арифметика, логика и границы значений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Арифметика в C# предсказуема, пока не начинаются границы. `int / int` — целочисленное деление с отбрасыванием дробной части, причём к нулю: `7 / 2 == 3`, `-7 / 2 == -3`. Остаток `%` сохраняет знак делимого: `-7 % 2 == -1`. Деление на ноль для целых бросает `DivideByZeroException`, для `double` даёт `Infinity`/`NaN` — и `double.NaN != double.NaN`. `decimal` — точный для денег, `double` — быстрый, но `0.1 + 0.2 != 0.3`, сравнивать нужно с допуском. Переполнение по умолчанию `unchecked`: `int.MaxValue + 1` молча становится `int.MinValue`. `checked { ... }` или свойство `<CheckForOverflowUnderflow>` превращают это в `OverflowException`. Логика: `&&` и `||` вычисляют правый операнд лениво (short-circuit), а `&`, `|`, `^` — всегда оба; для `bool` это редко нужно, но порядок проверок в `&&` важен, если справа есть побочный эффект или потенциальный `NullReferenceException`. `?.`, `??`, `??=` и `is not null` — базовые инструменты безопасной работы с `null`.',
                },
                {
                  type: 'table',
                  head: [
                    'Выражение',
                    'Результат',
                    'Почему',
                  ],
                  rows: [
                    [
                      '`7 / 2`',
                      '`3`',
                      'деление целых отбрасывает дробь',
                    ],
                    [
                      '`-7 / 2`',
                      '`-3`',
                      'округление к нулю, не к `-4`',
                    ],
                    [
                      '`-7 % 2`',
                      '`-1`',
                      'знак остатка = знак делимого',
                    ],
                    [
                      '`int.MaxValue + 1`',
                      '`int.MinValue`',
                      '`unchecked` по умолчанию',
                    ],
                    [
                      '`checked { int.MaxValue + 1 }`',
                      '`OverflowException`',
                      'явная проверка',
                    ],
                    [
                      '`0.1 + 0.2 == 0.3`',
                      '`false`',
                      'двоичное представление',
                    ],
                    [
                      '`null ?? "x"`',
                      '`"x"`',
                      'оператор объединения с null',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Деление, checked и decimal',
                  code: 'int sold = 7, packs = 2;\nConsole.WriteLine(sold / packs);   // 3\nConsole.WriteLine(sold % packs);   // 1\n\ntry\n{\n    int max = int.MaxValue;\n    checked { max++; }             // OverflowException\n}\ncatch (OverflowException ex)\n{\n    Console.WriteLine(ex.Message);\n}\n\ndecimal price = 19.99m;            // деньги — decimal\nif (user is not null && user.Age >= 18) { /* ... */ }\nstring label = user?.Name ?? "гость";',
                },
                {
                  type: 'note',
                  text: 'Практика: включайте `checked` в расчётах, где переполнение — ошибка (платежи, счётчики, размеры буферов), и оставляйте `unchecked` там, где переполнение ожидаемо (хеши). Суммы и цены — `decimal`, не `double`; для больших сумм учитывайте, что `decimal` медленнее. Не полагайтесь на `==` для `double`: используйте `Math.Abs(a - b) < 1e-9` или `decimal`. В `if` ставьте дешёвые и защитные проверки первыми: `if (items is not null && items.Count > 0)`. `&` вместо `&&` — почти всегда баг, если справа вызов метода. И помните: `x++` в аргументе метода читается хуже, чем отдельная строка; в сложных выражениях это источник ошибок на единицу.',
                },
              ],
            },
            {
              id: 'cs-l3-s2',
              title: 'Ветвления: if, switch и pattern matching',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`if`/`else if` — для двух-трёх ветвей; глубже трёх уровней вложенности код становится трудночитаемым, и его стоит разложить на методы или ранние `return`. `switch`-инструкция — для многих веток с побочными эффектами; не забывайте `break`, иначе компилятор выдаст CS0163 (в C# проваливание запрещено). `switch`-выражение (C# 8) возвращает значение: `var kind = value switch { < 0 => "negative", 0 => "zero", _ => "positive" };` — ветки `_` или `default` нужны для исчерпываемости. Pattern matching превращает проверки в декларацию: константный (`0`), тип (`is string s`), реляционный (`> 0`), логический (`and`, `or`, `not`), свойство (`{ Length: > 0 }`), позиционный и списочный (`[1, .., var last]`, C# 11+). `when` добавляет guard: `case int n when n % 2 == 0`. Порядок веток важен: частный случай должен идти до общего, иначе он недостижим. Для `null` есть отдельный паттерн `null`; `is not null` — самый читаемый способ проверки.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Switch-выражение с паттернами',
                  code: 'static string Describe(object value) => value switch\n{\n    null => "null",\n    int n when n < 0 => $"negative int {n}",\n    int n => $"int {n}",\n    string { Length: 0 } => "empty string",\n    string s => $"string of {s.Length}",\n    int[] [1, .. var rest] => $"starts with 1, tail {rest.Length}",\n    _ => value.GetType().Name\n};\n\nConsole.WriteLine(Describe(new[] { 1, 2, 3 })); // starts with 1, tail 2',
                },
                {
                  type: 'table',
                  head: [
                    'Конструкция',
                    'Когда выбирать',
                    'Подвох',
                  ],
                  rows: [
                    [
                      '`if` / `else`',
                      '2–3 условия, разные действия',
                      'глубокая вложенность',
                    ],
                    [
                      '`switch`-инструкция',
                      'много веток, побочные эффекты',
                      'забытый `break` — CS0163',
                    ],
                    [
                      '`switch`-выражение',
                      'нужно вернуть значение',
                      'нужна ветка `_`/`default`',
                    ],
                    [
                      '`is`-паттерн',
                      'проверка типа + извлечение',
                      'порядок веток: общий раньше частного',
                    ],
                    [
                      '`when`',
                      'дополнительное условие',
                      'длинный guard читается хуже `if`',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Типичные ошибки: `switch`-выражение без покрытия всех значений компилируется с предупреждением CS8509 и бросает `SwitchExpressionException` в рантайме — добавляйте `_` осознанно. В `switch` по строке сравнение ординальное, поэтому регистр имеет значение; для регистронезависимости приведите к `OrdinalIgnoreCase` заранее. Паттерн типа с `&&` (`x is string && ((string)x).Length > 0`) устарел — используйте `x is string { Length: > 0 }`. Не делайте побочных эффектов в условиях `switch`-выражения: ветки должны быть выражениями. И не путайте `is` с `as`: `as` даёт `null` при несовпадении, `is` — `false`; для значимых типов `as` неприменим.',
                },
              ],
            },
            {
              id: 'cs-l3-s3',
              title: 'Проверка: операторы и циклы',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения верны для C# 14/.NET 10?',
                options: [
                  {
                    id: 'a',
                    text: '`foreach` не позволяет присваивать значение переменной итерации',
                  },
                  {
                    id: 'b',
                    text: '`checked { int x = int.MaxValue; x++; }` выбросит `OverflowException`',
                  },
                  {
                    id: 'c',
                    text: '`-7 % 2` равно `1`',
                  },
                  {
                    id: 'd',
                    text: '`array[array.Length]` возвращает последний элемент',
                  },
                  {
                    id: 'e',
                    text: '`&&` вычисляет правый операнд только если левый равен `true`',
                  },
                  {
                    id: 'f',
                    text: '`Span<T>` можно хранить в поле обычного класса',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'e',
                ],
                partial: true,
                explanation: '`checked` включает проверку переполнения и бросает `OverflowException` — это верно. `&&` ленив: правый операнд не вычисляется, если левый `false`. `foreach` даёт переменной итерации статус readonly, поэтому `x = 1` внутри цикла не компилируется. `-7 % 2` равно `-1`, а не `1`: знак остатка совпадает со знаком делимого. `array[array.Length]` — выход за границу и `IndexOutOfRangeException`; последний элемент — `array[^1]`. `Span<T>` — `ref struct`, его нельзя хранить в поле обычного класса.',
              },
            },
            {
              id: 'cs-l3-s4',
              title: 'Массивы, индексы, диапазоны и Span',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Массив — фиксированная ссылочная коллекция: `new int[5]` создаёт пять нулей, `new[] { 1, 2, 3 }` выводит тип, `int[,]` — прямоугольный, `int[][]` — зубчатый (массив массивов), и это разные типы с разным синтаксисом доступа. Индексы от `0` до `Length - 1`; `array[array.Length]` бросает `IndexOutOfRangeException`. Индексы с конца `[^1]` — последний элемент, диапазоны `[1..^1]` — срез; у массива срез копирует данные, у `Span` — это view без аллокации. `Span<T>` и `ReadOnlySpan<T>` — `ref struct`: ссылка на непрерывную память (массив, `stackalloc`, нативная память) без копирования. Ограничения: нельзя хранить в поле класса, захватывать в лямбду или `async`-метод — компилятор не даст. `stackalloc int[16]` выделяет на стеке и живёт до конца метода. `Memory<T>` — тот же смысл, но переживает `await`. `List<T>` нужен, когда размер меняется: массив не растёт, `Array.Resize` создаёт новый и копирует.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Индексы, диапазоны и Span',
                  code: 'int[] scores = { 90, 75, 88, 60 };\nConsole.WriteLine(scores[^1]);        // 60\nSpan<int> tail = scores.AsSpan(1..^1);\ntail[0] = 80;                         // изменит scores[1]\n\nSpan<int> buffer = stackalloc int[4];\nbuffer.Fill(1);\nConsole.WriteLine(buffer.Length);     // 4\n\nArray.Sort(scores);\nint idx = Array.IndexOf(scores, 88);  // 2\nList<int> dynamic = new() { 1, 2 };\ndynamic.Add(3);',
                },
                {
                  type: 'list',
                  items: [
                    '`Length` у массива, `Count` у `List<T>` — не перепутайте',
                    '`^1` — последний элемент, `[a..b]` — полуинтервал `[a, b)`',
                    'Срез массива копирует; `Span`/`Memory` — view',
                    '`Span<T>` нельзя в поле класса, лямбде и `async`',
                    '`Array.Resize` возвращает новый массив, старый не меняется',
                    'Для горячих путей — `ArrayPool<T>`, а не `new` в цикле',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки на границах: путаница `Length`/`Count`, `<=` вместо `<` в `for`, обращение к `[^0]` (это исключение: `^0` = `Length`), срез `[2..1]` (пустой, но не ошибка), изменение коллекции внутри `foreach` (`InvalidOperationException` у `List<T>`, у массива размер фиксирован). `new int[0]` — валидный пустой массив, а `null` — отсутствие массива; проверяйте `is null` до `Length`. Ковариантность `object[] a = new string[1]; a[0] = 1;` компилируется, но падает в рантайме с `ArrayTypeMismatchException`. В production избегайте LINQ-цепочек в горячем цикле и лишних `ToArray()`: они аллоцируют. Для парсинга берите `ReadOnlySpan<char>` и `int.TryParse(span, out var n)` — без подстроки и без лишней строки.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Отсортируйте массив { 3, 1, 2 } и напечатайте элементы через запятую. Ожидается 1,2,3.",
                    "starterCode": "int[] nums = { 3, 1, 2 };\n// отсортируйте и напечатайте\n",
                    "solution": "int[] nums = { 3, 1, 2 };\nArray.Sort(nums);\nConsole.WriteLine(string.Join(\",\", nums));\n",
                    "expectedStdout": "1,2,3",
                    "timeoutMs": 120000,
                    "hint": "Array.Sort и string.Join.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l3-s5',
              title: 'Проверка: границы, переполнение и массивы',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Определите результат каждого фрагмента. Код компилируется, `using System;` подключён, переполнение по умолчанию (`unchecked`).',
                columns: [
                  '`3`',
                  '`4`',
                  '`true`',
                  '`int.MinValue`',
                  '`Исключение`',
                ],
                rows: [
                  {
                    label: '`7 / 2`',
                    correct: [
                      '`3`',
                    ],
                  },
                  {
                    label: '`"C#12".Length`',
                    correct: [
                      '`4`',
                    ],
                  },
                  {
                    label: '`new[] { 1, 2, 3 }.Length == 3`',
                    correct: [
                      '`true`',
                    ],
                  },
                  {
                    label: '`int[] a = new int[3]; a[3]`',
                    correct: [
                      '`Исключение`',
                    ],
                  },
                  {
                    label: '`int x = int.MaxValue; unchecked { x++; }`',
                    correct: [
                      '`int.MinValue`',
                    ],
                  },
                  {
                    label: '`int x = int.MaxValue; checked { x++; }`',
                    correct: [
                      '`Исключение`',
                    ],
                  },
                ],
                explanation: '`7 / 2` — целочисленное деление, дробная часть отбрасывается. `"C#12".Length` — четыре символа (`C`, `#`, `1`, `2`). `new[] { 1, 2, 3 }.Length == 3` — `true`. `a[3]` при длине 3 выходит за границы и бросает `IndexOutOfRangeException`. В `unchecked` (по умолчанию) `int.MaxValue + 1` заворачивается в `int.MinValue`, а `checked` бросает `OverflowException` — поэтому критичные вычисления оборачивают в `checked`.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'cs-m2',
      title: 'ООП',
      lessons: [
        {
          id: 'cs-l4',
          title: 'Классы, свойства, конструкторы',
          minutes: 32,
          steps: [
            {
              id: 'cs-l4-s1',
              title: 'Класс, поля и инкапсуляция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Класс — ссылочный тип: переменная хранит ссылку на объект в управляемой куче, а не сами данные. Состояние класса описывают поля, а снаружи доступ к нему принято открывать свойствами. Поле `private decimal _balance` — деталь реализации; свойство `public decimal Balance => _balance` — контракт только для чтения. Смысл инкапсуляции не в том, чтобы «спрятать всё», а в том, чтобы инвариант нельзя было нарушить: если баланс меняется только через `Deposit` и `Withdraw`, все проверки собраны в одном месте. Публичное поле `public decimal Balance` позволяет присвоить любое значение в обход правил — типичная ошибка новичка. Свойство с `private set` или вовсе без сеттера оставляет запись внутри класса. Ключевое слово `this` явно указывает на текущий экземпляр; оно нужно, когда параметр метода называется так же, как поле: `this.owner = owner`. По умолчанию члены класса `private`, поэтому писать `private` у полей не обязательно, но полезно для читаемости. Из-за ссылочной семантики два экземпляра с одинаковыми значениями — разные объекты, а `==` для класса без перегрузки сравнивает ссылки.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Инкапсуляция баланса',
                  code: 'public sealed class BankAccount\n{\n    private decimal _balance;\n    private readonly List<string> _history = new();\n\n    public BankAccount(string owner, decimal initial)\n    {\n        Owner = owner;\n        if (initial < 0) throw new ArgumentOutOfRangeException(nameof(initial));\n        _balance = initial;\n    }\n\n    public string Owner { get; }\n    public decimal Balance => _balance;\n    public IReadOnlyList<string> History => _history;\n\n    public void Deposit(decimal amount)\n    {\n        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));\n        _balance += amount;\n        _history.Add($"+{amount}");\n    }\n}',
                },
                {
                  type: 'note',
                  text: 'Свойство — не «поле с геттером»: каждый вызов `Balance` выполняет код, поэтому в вычисляемое свойство не стоит прятать тяжёлый запрос к БД или сети — для этого нужен метод с понятным именем. Публичное поле нельзя позже заменить свойством без изменения бинарного контракта: для потребителей это разные члены. И не отдавайте наружу изменяемую коллекцию как `List<T>`: вызывающий добавит элемент в обход инвариантов — используйте `IReadOnlyList<T>` или копию.',
                },
              ],
            },
            {
              id: 'cs-l4-s2',
              title: 'Свойства: auto, init и required',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Автосвойство `public string Name { get; set; }` компилятор превращает в скрытое поле и пару методов доступа. Если сеттер не нужен, оставляйте `{ get; }`: значение задаётся только в конструкторе. `init` разрешает присваивание в конструкторе и объектном инициализаторе, но не после создания объекта: `new User { Name = "Аня" }` работает, а `user.Name = "Боря"` — нет. Модификатор `required` (C# 11) идёт дальше: он обязывает задать свойство в объектном инициализаторе, иначе код не скомпилируется. Это удобно для DTO и конфигураций, где забытое поле опаснее исключения. Вычисляемое свойство `public decimal TotalWithVat => Total * 1.2m` не хранит значение и пересчитывается при каждом обращении. Статическое свойство принадлежит типу, а не экземпляру. C# 14 добавляет первичные конструкторы классов: параметры `class Point(double x, double y)` захватываются и доступны в членах, но публичными свойствами автоматически не становятся — их объявляют явно.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'required, init и вычисляемые свойства',
                  code: 'public sealed class Order\n{\n    public required string Number { get; init; }\n    public required string Customer { get; init; }\n    public List<OrderLine> Lines { get; } = [];\n    public decimal Total => Lines.Sum(l => l.Price * l.Quantity);\n    public decimal TotalWithVat => Total * 1.2m;\n    public DateTime CreatedAt { get; init; } = DateTime.UtcNow;\n}\n\npublic sealed class OrderLine\n{\n    public required string Sku { get; init; }\n    public required decimal Price { get; init; }\n    public required int Quantity { get; init; }\n}\n\nvar order = new Order { Number = "A-100", Customer = "Аня" };\n// new Order() не скомпилируется: Number и Customer обязательны',
                },
                {
                  type: 'table',
                  head: [
                    'Форма свойства',
                    'Запись',
                    'Где можно присвоить',
                  ],
                  rows: [
                    [
                      'Изменяемое',
                      '`{ get; set; }`',
                      'Везде',
                    ],
                    [
                      'Только при создании',
                      '`{ get; init; }`',
                      'Конструктор и объектный инициализатор',
                    ],
                    [
                      'Только для чтения',
                      '`{ get; }` или `=>`',
                      'Только конструктор (или никогда)',
                    ],
                    [
                      'Обязательное',
                      '`required ... { get; init; }`',
                      'Обязательно в инициализаторе',
                    ],
                  ],
                  caption: 'Формы свойств и момент записи',
                },
              ],
            },
            {
              id: 'cs-l4-s3',
              title: 'Проверка: свойства и required',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Класс `Order` объявляет `public required string Number { get; init; }`. Что произойдёт при выполнении `var order = new Order();`?',
                options: [
                  {
                    id: 'a',
                    text: 'Свойство `Number` получит `null`, исключение возникнет позже',
                  },
                  {
                    id: 'b',
                    text: 'Ошибка компиляции: `required`-свойство не задано',
                  },
                  {
                    id: 'c',
                    text: 'Компилятор подставит пустую строку',
                  },
                  {
                    id: 'd',
                    text: 'Объект создастся, а `Number` будет проигнорировано',
                  },
                ],
                correct: [
                  'b',
                ],
                explanation: '`required` — проверка на этапе компиляции: объектный инициализатор обязан задать все `required`-члены, иначе ошибка CS9035. Если конструктор помечен `[SetsRequiredMembers]`, он берёт эту обязанность на себя, и вызов без инициализатора допустим. `init` лишь ограничивает момент записи, но не делает свойство обязательным.',
              },
            },
            {
              id: 'cs-l4-s4',
              title: 'Конструкторы, this и sealed',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Конструктор — единственное место, где объект должен получать корректное начальное состояние. Если не объявить ни одного конструктора, компилятор создаст открытый конструктор без параметров; как только появляется свой собственный, неявный исчезает. Перегрузки делегируют работу главному через `this(...)`, чтобы валидация не дублировалась: `public Connection() : this("localhost", 5432) { }`. Инициализаторы полей выполняются до тела конструктора в порядке объявления. Статический конструктор вызывается один раз перед первым обращением к типу и подходит для ленивой инициализации статических данных. `sealed` запрещает наследование: это и проектное решение («расширять не предполагается»), и подсказка JIT для девиртуализации. `sealed override` закрывает конкретное переопределение, не запрещая наследовать класс целиком. В конструкторе нельзя полагаться на инициализацию наследника, поэтому вызов виртуального метода из конструктора — известная ловушка.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Делегирование конструкторов и sealed',
                  code: 'public sealed class Connection\n{\n    private static readonly string DefaultHost;\n\n    static Connection() => DefaultHost = "localhost";\n\n    public Connection() : this(DefaultHost, 5432) { }\n\n    public Connection(string host, int port)\n    {\n        Host = string.IsNullOrWhiteSpace(host)\n            ? throw new ArgumentException("Пустой host", nameof(host))\n            : host;\n        Port = port is > 0 and <= 65535\n            ? port\n            : throw new ArgumentOutOfRangeException(nameof(port));\n    }\n\n    public string Host { get; }\n    public int Port { get; }\n\n    public static Connection CreateDefault() => new();\n}',
                },
                {
                  type: 'note',
                  text: 'Порядок инициализации: инициализаторы полей базового класса, конструктор базового класса, инициализаторы полей наследника, тело конструктора наследника. Поэтому виртуальный вызов из конструктора базового класса попадёт в переопределение наследника, у которого поля ещё не заполнены. `sealed` не делает класс иммутабельным и не ускоряет его волшебным образом — выигрыш от девиртуализации обычно мал; главное — ясный контракт. И не путайте `sealed class` с `sealed override`: первое запрещает наследование, второе — только дальнейшее переопределение члена.',
                },
                {
                  type: 'csharp',
                  csharp: {
                    task: 'Опишите sealed class Connection с конструктором Connection(string host, int port) и свойствами Host/Port. Создайте Connection("localhost", 5432) и напечатайте host:port. Ожидается localhost:5432.',
                    starterCode: 'var c = new Connection("localhost", 5432);\nConsole.WriteLine($"{c.Host}:{c.Port}");\n\npublic sealed class Connection\n{\n    // конструктор и свойства\n}\n',
                    solution: 'var c = new Connection("localhost", 5432);\nConsole.WriteLine($"{c.Host}:{c.Port}");\n\npublic sealed class Connection\n{\n    public Connection(string host, int port)\n    {\n        Host = host;\n        Port = port;\n    }\n\n    public string Host { get; }\n    public int Port { get; }\n}\n',
                    expectedStdout: 'localhost:5432',
                    hint: 'Свойства только для чтения можно задать в конструкторе.',
                    forbidden: ['System\\.IO', 'Process'],
                  },
                },
              ],
            },
            {
              id: 'cs-l4-s5',
              title: 'Практика: класс Temperature',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `sealed class Temperature`: приватное поле `_celsius`, конструктор с проверкой (ниже абсолютного нуля — `ArgumentOutOfRangeException`), свойство `Celsius` только для чтения и вычисляемое свойство `Fahrenheit` по формуле `C * 9 / 5 + 32`.',
                starterCode: 'public sealed class Temperature\n{\n    // TODO: приватное поле _celsius\n    // TODO: конструктор с проверкой значения\n    // TODO: свойства Celsius и Fahrenheit\n}',
                mustInclude: [
                  {
                    pattern: 'sealed\\s+class\\s+Temperature',
                    message: 'Класс должен быть объявлен как sealed class Temperature',
                  },
                  {
                    pattern: 'private\\s+(readonly\\s+)?double\\s+_celsius',
                    message: 'Нужно приватное поле _celsius типа double',
                  },
                  {
                    pattern: 'public\\s+double\\s+Celsius',
                    message: 'Нужно публичное свойство Celsius',
                  },
                  {
                    pattern: 'ArgumentOutOfRangeException',
                    message: 'Проверка должна бросать ArgumentOutOfRangeException',
                  },
                  {
                    pattern: 'Fahrenheit',
                    message: 'Нужно вычисляемое свойство Fahrenheit',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'public\\s+double\\s+_celsius',
                    message: 'Поле _celsius не должно быть публичным',
                  },
                ],
                explanation: 'Конструктор принимает `double celsius`, проверяет `celsius < -273.15` и только потом присваивает полю. `Celsius` открывается как `public double Celsius => _celsius;` или `{ get; }`, а `Fahrenheit` считается из `Celsius`. Закрытое поле не даёт присвоить температуру в обход проверки, а `sealed` фиксирует намерение не расширять класс.',
              },
            },
          ],
        },
        {
          id: 'cs-l5',
          title: 'Наследование, интерфейсы, полиморфизм',
          minutes: 34,
          steps: [
            {
              id: 'cs-l5-s1',
              title: 'Наследование и virtual/override',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Наследование в C# одиночное: у класса один базовый класс, но сколько угодно интерфейсов. Наследник вызывает конструктор базы через `: base(...)` и получает доступ к `protected`-членам. Полиморфизм включается ключевыми словами: базовый метод объявляют `virtual`, наследник — `override`; вызов через ссылку базового типа уходит в реализацию фактического типа во время выполнения. Это динамическая диспетчеризация: компилятор не знает, какой именно метод выполнится. `base.Render()` вызывает реализацию базового класса, а не рекурсию. Если написать в наследнике `new` вместо `override`, метод спрячет базовый: выбор зависит от статического типа ссылки, и полиморфизм ломается. `sealed override` разрешает переопределить метод в последний раз. Все классы неявно наследуют `object`, поэтому `ToString`, `Equals` и `GetHashCode` можно переопределять. Наследование применяйте для отношения «является» и подмены поведения, а не только для переиспользования кода: общая реализация в базе создаёт жёсткую связь.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Виртуальный вызов через базовую ссылку',
                  code: 'public class Document\n{\n    public Document(string title) => Title = title;\n    public string Title { get; }\n\n    public virtual string Render() => $"[{Title}]";\n    public override string ToString() => $"Document({Title})";\n}\n\npublic sealed class Invoice : Document\n{\n    public Invoice(string title, decimal amount) : base(title)\n        => Amount = amount;\n\n    public decimal Amount { get; }\n\n    public override string Render()\n        => $"{base.Render()} total={Amount:C}";\n}\n\nDocument doc = new Invoice("A-1", 1200m);\nConsole.WriteLine(doc.Render()); // Invoice.Render: вызов по фактическому типу',
                },
                {
                  type: 'note',
                  text: '`new`-метод не участвует в виртуальной диспетчеризации: `Document doc = new Invoice(...); doc.Render()` вызовет `Document.Render`, даже если в `Invoice` объявлен `new Render`. Компилятор предупредит, но не запретит. Второй риск — виртуальный вызов из конструктора: наследник ещё не инициализирован. И третье: не делайте `virtual` всё подряд — каждый виртуальный вызов сложнее анализировать, а публичный API становится труднее менять.',
                },
              ],
            },
            {
              id: 'cs-l5-s2',
              title: 'abstract, интерфейсы и default-реализации',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`abstract`-класс — недоделанный базовый класс: его нельзя создать через `new`, он может содержать абстрактные члены без тела и обычные члены с реализацией и состоянием. Наследник обязан реализовать все абстрактные члены, иначе сам должен быть `abstract`. Интерфейс — чистый контракт: методы, свойства, события, индексаторы; экземплярных полей у него нет, а класс может реализовать несколько интерфейсов. С C# 8 интерфейсы поддерживают реализации по умолчанию: метод с телом вызывается, если класс его не реализовал. Это позволяет добавлять члены в публичный интерфейс, не ломая существующие реализации, но такой метод доступен только через ссылку на интерфейс и не видит состояние класса. Явная реализация `void INotifier.Send(...)` делает член доступным только через интерфейс — удобно при конфликте имён. Выбор: `abstract class` — когда нужны общее состояние и каркас; интерфейс — когда нужен контракт для нескольких независимых типов.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Абстрактная база и default-метод интерфейса',
                  code: 'public interface IShape\n{\n    double Area();\n    string Describe() => $"Площадь: {Area():F2}";\n}\n\npublic abstract class Shape : IShape\n{\n    public abstract double Area();\n    public abstract string Name { get; }\n    public override string ToString() => $"{Name}: {Area():F2}";\n}\n\npublic sealed class Circle(double radius) : Shape\n{\n    public override string Name => "Круг";\n    public override double Area() => Math.PI * radius * radius;\n}\n\npublic sealed class Rectangle(double width, double height) : Shape\n{\n    public override string Name => "Прямоугольник";\n    public override double Area() => width * height;\n}\n\nIShape shape = new Circle(2);\nConsole.WriteLine(shape.Describe()); // default-реализация интерфейса',
                },
                {
                  type: 'mermaid',
                  code: 'classDiagram\n  class IShape {\n    <<interface>>\n    +Area() double\n    +Describe() string\n  }\n  class Shape {\n    <<abstract>>\n    +Area()* double\n    +Name* string\n  }\n  class Circle {\n    +Area() double\n  }\n  class Rectangle {\n    +Area() double\n  }\n  IShape <|.. Shape\n  Shape <|-- Circle\n  Shape <|-- Rectangle',
                  caption: 'Иерархия IShape → Shape → Circle/Rectangle',
                },
                {
                  type: 'note',
                  text: 'Default-реализация не делает интерфейс абстрактным классом: у него нет состояния, а метод не переопределяется через `override` — класс просто реализует член. Если вызвать `Describe` через конкретный тип `Circle`, default-метод не найдётся: нужна ссылка `IShape`. Явная реализация также скрывает член от конкретного типа. И не добавляйте в интерфейс всё сразу: широкий контракт заставляет реализовывать лишнее — дробите его.',
                },
              ],
            },
            {
              id: 'cs-l5-s3',
              title: 'Проверка: механизмы полиморфизма',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм C# и его эффект.',
                pairs: [
                  {
                    left: '`virtual` + `override`',
                    right: 'Вызов уходит в реализацию фактического типа во время выполнения',
                  },
                  {
                    left: '`new` в наследнике',
                    right: 'Скрывает член базы; выбор зависит от статического типа ссылки',
                  },
                  {
                    left: '`abstract`-член',
                    right: 'Без тела; конкретный наследник обязан его реализовать',
                  },
                  {
                    left: 'Default-метод интерфейса',
                    right: 'Реализация в интерфейсе; используется, если класс её не предоставил',
                  },
                  {
                    left: 'Явная реализация интерфейса',
                    right: 'Член доступен только через ссылку на интерфейс',
                  },
                  {
                    left: 'Композиция',
                    right: 'Объект делегирует поведение другому объекту вместо наследования',
                  },
                ],
                explanation: '`virtual`/`override` — динамическая диспетчеризация по фактическому типу. `new` — статическое скрытие: метод выбирается по типу переменной. Абстрактный член не имеет тела и заставляет наследника дать реализацию. Default-метод интерфейса подхватывается, только если класс не реализовал член сам, и вызывается через интерфейс. Явная реализация прячет член от конкретного типа. Композиция заменяет наследование делегированием и снижает связанность.',
              },
            },
            {
              id: 'cs-l5-s4',
              title: 'LSP, композиция и зависимости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Полиморфизм ценен не сам по себе, а тем, что вызывающий код зависит от контракта, а не от конкретных классов. Принцип подстановки Лисков требует, чтобы наследник усиливал, а не ослаблял контракт базы: принимал не меньше, возвращал не больше, не бросал новые исключения и не нарушал инварианты. Классический антипример — `Square : Rectangle`, где ширина и высота связаны: код, который меняет их независимо, ломается. Если метод базы обещает отправить уведомление, наследник не должен бросать `NotSupportedException` — это нарушение контракта. Полиморфная коллекция `IEnumerable<IShape>` позволяет единообразно обработать разнородные объекты. Композиция часто лучше наследования: класс-обёртка хранит зависимость и делегирует ей работу, его проще тестировать и заменять. Интерфейсы стоит делать узкими: `IReadable` и `IWritable` лучше одного `IRepository` на десять методов. Зависимости передавайте через конструктор — это инверсия зависимостей.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Композиция и полиморфная коллекция',
                  code: 'public interface INotifier\n{\n    void Send(string text);\n}\n\npublic sealed class EmailNotifier(string address) : INotifier\n{\n    public void Send(string text)\n        => Console.WriteLine($"Email {address}: {text}");\n}\n\npublic sealed class SmsNotifier(string phone) : INotifier\n{\n    public void Send(string text)\n        => Console.WriteLine($"SMS {phone}: {text}");\n}\n\npublic sealed class CompositeNotifier(params INotifier[] items) : INotifier\n{\n    public void Send(string text)\n    {\n        foreach (var notifier in items)\n            notifier.Send(text);\n    }\n}\n\npublic static decimal TotalArea(IEnumerable<IShape> shapes)\n    => shapes.Sum(s => (decimal)s.Area());\n\nvar notifier = new CompositeNotifier(\n    new EmailNotifier("ops@example.dev"),\n    new SmsNotifier("+7-900-000-00-00"));\nnotifier.Send("Деплой завершён");',
                },
                {
                  type: 'table',
                  head: [
                    'Критерий',
                    'Наследование',
                    'Интерфейс',
                    'Композиция',
                  ],
                  rows: [
                    [
                      'Переиспользование реализации',
                      'Да',
                      'Только default-методы',
                      'Да, через делегирование',
                    ],
                    [
                      'Несколько источников поведения',
                      'Нет, один базовый класс',
                      'Да',
                      'Да',
                    ],
                    [
                      'Связанность',
                      'Высокая',
                      'Средняя',
                      'Низкая',
                    ],
                    [
                      'Когда выбирать',
                      'Отношение «является»',
                      'Контракт без реализации',
                      'Отношение «содержит»',
                    ],
                  ],
                  caption: 'Три способа переиспользовать поведение',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Опишите interface IShape с double Area(), sealed class Square : IShape со стороной 3 и напечатайте Area(). Ожидается 9.",
                    "starterCode": "var shape = new Square(3);\nConsole.WriteLine(shape.Area());\n\ninterface IShape\n{\n    double Area();\n}\n\nsealed class Square : IShape\n{\n    // сторона и Area\n}\n",
                    "solution": "var shape = new Square(3);\nConsole.WriteLine(shape.Area());\n\ninterface IShape\n{\n    double Area();\n}\n\nsealed class Square : IShape\n{\n    public Square(double side) => Side = side;\n    public double Side { get; }\n    public double Area() => Side * Side;\n}\n",
                    "expectedStdout": "9",
                    "timeoutMs": 120000,
                    "hint": "Свойство Side и Area() => Side * Side.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l5-s5',
              title: 'Практика: IShape и полиморфизм',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `sealed class Circle : IShape` с конструктором `Circle(double radius)`, `sealed class Rectangle : IShape` с конструктором `Rectangle(double width, double height)` и метод `static decimal TotalArea(IEnumerable<IShape> shapes)`, суммирующий площади через полиморфизм.',
                starterCode: 'public interface IShape\n{\n    double Area();\n    string Describe() => $"Фигура с площадью {Area():F2}";\n}\n\n// TODO: sealed class Circle : IShape\n// TODO: sealed class Rectangle : IShape\n// TODO: static decimal TotalArea(IEnumerable<IShape> shapes)',
                mustInclude: [
                  {
                    pattern: 'interface\\s+IShape',
                    message: 'Нужен интерфейс IShape',
                  },
                  {
                    pattern: 'double\\s+Area\\s*\\(\\s*\\)',
                    message: 'Нужен метод double Area()',
                  },
                  {
                    pattern: 'class\\s+Circle\\s*:\\s*IShape',
                    message: 'Circle должен реализовать IShape',
                  },
                  {
                    pattern: 'class\\s+Rectangle\\s*:\\s*IShape',
                    message: 'Rectangle должен реализовать IShape',
                  },
                  {
                    pattern: 'IEnumerable<IShape>',
                    message: 'TotalArea должен принимать IEnumerable<IShape>',
                  },
                  {
                    pattern: '\\.Sum\\s*\\(',
                    message: 'Суммируйте площади через LINQ Sum',
                  },
                ],
                explanation: '`Circle` возвращает `Math.PI * radius * radius`, `Rectangle` — `width * height`. `TotalArea` принимает `IEnumerable<IShape>` и вызывает `shapes.Sum(s => (decimal)s.Area())`: метод не знает конкретных классов и работает с любым будущим `IShape`. Это и есть полиморфизм — код зависит от контракта, а не от реализации.',
              },
            },
          ],
        },
        {
          id: 'cs-l6',
          title: 'Records, структуры, generics',
          minutes: 36,
          steps: [
            {
              id: 'cs-l6-s1',
              title: 'Records: равенство, with и деконструкция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`record` — ссылочный тип, для которого компилятор генерирует равенство по значениям, `GetHashCode`, `ToString`, деконструкцию и копирующий конструктор. Позиционная запись `public sealed record Money(decimal Amount, string Currency)` создаёт `init`-свойства `Amount` и `Currency`. Сравнение `==` у record проверяет тип и все поля: два разных экземпляра с одинаковыми значениями равны. `with` создаёт неглубокую копию и позволяет изменить часть свойств: `price with { Amount = 90m }`; вложенные ссылочные объекты остаются общими. Деконструкция `var (amount, currency) = money` работает благодаря сгенерированному `Deconstruct`. `ToString` печатает свойства и удобен для логов, но его формат не стоит считать стабильным контрактом. Записи могут наследоваться от записей, а `record struct` — значимая версия с теми же удобствами. Для сущностей с идентичностью (заказ в БД, пользователь) record опасен: два заказа с одинаковыми полями — всё ещё разные записи, их равенство не должно быть структурным.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'record, with и деконструкция',
                  code: 'public sealed record Money(decimal Amount, string Currency)\n{\n    public Money Add(Money other) =>\n        other.Currency == Currency\n            ? this with { Amount = Amount + other.Amount }\n            : throw new InvalidOperationException("Разные валюты");\n\n    public override string ToString() => $"{Amount:F2} {Currency}";\n}\n\nvar price = new Money(100m, "RUB");\nvar discounted = price with { Amount = price.Amount * 0.9m };\nvar (amount, currency) = discounted;\n\nConsole.WriteLine(price == new Money(100m, "RUB")); // True\nConsole.WriteLine(price == discounted);            // False\nConsole.WriteLine(discounted);                     // 90,00 RUB',
                },
                {
                  type: 'note',
                  text: '`with` копирует неглубоко: если у record есть свойство-коллекция, новая запись будет ссылаться на тот же список. Не делайте record с изменяемыми свойствами и не используйте его как ключ словаря, если свойства меняются: `GetHashCode` перестанет соответствовать состоянию. `record` не заменяет валидацию: позиционный конструктор не проверяет аргументы, поэтому инварианты добавляйте вручную. И помните, что `sealed` у record ограничивает иерархию — для DTO это обычно плюс.',
                },
              ],
            },
            {
              id: 'cs-l6-s2',
              title: 'Struct vs class, readonly и IEquatable',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`struct` — значимый тип: переменная хранит сами данные, при присваивании и передаче в метод создаётся копия. «Структуры живут в стеке» — упрощение: структура может быть полем класса в куче, элементом массива или результатом упаковки. У структуры не бывает наследования (кроме интерфейсов), а `default(Point)` — валидное значение со всеми нулями, даже если конструктор не вызывался. Изменяемая структура особенно опасна: вызов метода через свойство или `readonly`-поле может работать с копией, и изменения теряются. Поэтому структуры делают маленькими и неизменяемыми: `readonly struct` запрещает менять поля после конструктора. Класс уместен для объектов с идентичностью и изменяемым состоянием, структура — для небольших значений: координата, деньги, диапазон. `record struct` генерирует равенство по значениям и `with`; `readonly record struct` — компактная неизменяемая запись.',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    'Семантика',
                    'Наследование',
                    'Когда использовать',
                  ],
                  rows: [
                    [
                      '`class`',
                      'Ссылка',
                      'Да',
                      'Сущности, изменяемое состояние',
                    ],
                    [
                      '`struct`',
                      'Значение',
                      'Только интерфейсы',
                      'Маленькие значения, копирование дёшево',
                    ],
                    [
                      '`record`',
                      'Ссылка',
                      'Да, от record',
                      'DTO и значения с равенством по полям',
                    ],
                    [
                      '`record struct`',
                      'Значение',
                      'Только интерфейсы',
                      'Небольшие неизменяемые значения',
                    ],
                  ],
                  caption: 'Сравнение четырёх форм типа',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'readonly struct с IEquatable<T>',
                  code: 'public readonly struct Point : IEquatable<Point>\n{\n    public Point(double x, double y) { X = x; Y = y; }\n\n    public double X { get; }\n    public double Y { get; }\n\n    public bool Equals(Point other) => X == other.X && Y == other.Y;\n    public override bool Equals(object? obj) => obj is Point p && Equals(p);\n    public override int GetHashCode() => HashCode.Combine(X, Y);\n\n    public static Point operator +(Point a, Point b) => new(a.X + b.X, a.Y + b.Y);\n}',
                },
                {
                  type: 'note',
                  text: 'Реализация `IEquatable<T>` избавляет от упаковки при сравнении и даёт типизированный `Equals`; без неё `Equals(object)` сравнивает через отражение и медленнее. Всегда переопределяйте `GetHashCode` вместе с `Equals` — иначе словари и множества будут работать неправильно. И не делайте структуру изменяемой только ради удобства: однажды она скопируется в неожиданном месте.',
                },
              ],
            },
            {
              id: 'cs-l6-s3',
              title: 'Проверка: record, record struct, class',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие свойства верны для каждого типа.',
                columns: [
                  'record',
                  'record struct',
                  'class',
                ],
                rows: [
                  {
                    label: 'Ссылочная семантика',
                    correct: [
                      'record',
                      'class',
                    ],
                  },
                  {
                    label: 'Равенство по значениям по умолчанию',
                    correct: [
                      'record',
                      'record struct',
                    ],
                  },
                  {
                    label: 'Может иметь наследников',
                    correct: [
                      'record',
                      'class',
                    ],
                  },
                  {
                    label: 'Копируется при присваивании',
                    correct: [
                      'record struct',
                    ],
                  },
                  {
                    label: 'Поддерживает `with`',
                    correct: [
                      'record',
                      'record struct',
                    ],
                  },
                ],
                explanation: '`record` — ссылочный тип, поэтому переменные ссылаются на объект, а не копируют его; `record struct` — значимый и при присваивании копируется. Равенство по значениям генерируется у обеих записей. Наследников могут иметь обычный класс и `record` (запись наследует только запись), но не структуры. `with` есть у record и record struct; обычный класс его не получает.',
              },
            },
            {
              id: 'cs-l6-s4',
              title: 'Generics и ограничения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Generic-тип параметризуется другим типом: `Repository<T>` один раз описывает логику, а `Repository<User>` и `Repository<Order>` получают проверяемые компилятором версии без дублирования и без упаковки. Ограничения (`where`) задают, что можно делать с `T`. `where T : class` — ссылочный тип, `struct` — значимый, `new()` — обязательный открытый конструктор без параметров, `notnull` — ненулевой тип, `unmanaged` — только неуправляемые типы. Можно указать базовый класс, интерфейс и комбинации: `where T : Entity, IComparable<T>, new()`. Порядок ограничений фиксирован: сначала `class` или `struct`, затем базовый класс, затем интерфейсы, затем `new()`. `default(T)` даёт `null` для ссылочных и нулевое значение для значимых. Вариативность (`out`/`in`) поддерживают интерфейсы и делегаты: `IEnumerable<out T>` позволяет присвоить `IEnumerable<string>` переменной `IEnumerable<object>`. Если тип не нужен, не обобщайте: generic ради generic усложняет API.',
                },
                {
                  type: 'list',
                  items: [
                    '`where T : class` — только ссылочные типы;',
                    '`where T : struct` — только значимые типы;',
                    '`where T : new()` — открытый конструктор без параметров;',
                    '`where T : IComparable<T>` — контракт сравнения;',
                    '`where T : notnull` — ненулевой тип;',
                    '`where T : unmanaged` — простые значимые типы без ссылок.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Generic-репозиторий и generic Max',
                  code: 'public interface IEntity { Guid Id { get; } }\n\npublic sealed class Repository<T> where T : class, IEntity, new()\n{\n    private readonly Dictionary<Guid, T> _items = new();\n\n    public void Add(T item) => _items[item.Id] = item;\n    public T? Find(Guid id) => _items.GetValueOrDefault(id);\n}\n\npublic static class Sequence\n{\n    public static T Max<T>(IEnumerable<T> items) where T : IComparable<T>\n    {\n        using var e = items.GetEnumerator();\n        if (!e.MoveNext())\n            throw new InvalidOperationException("Пустая последовательность");\n        var max = e.Current;\n        while (e.MoveNext())\n            if (e.Current.CompareTo(max) > 0) max = e.Current;\n        return max;\n    }\n}\n\nvar max = Sequence.Max(new[] { 3, 7, 2 }); // 7',
                },
                {
                  type: 'note',
                  text: '`new()` не гарантирует осмысленное состояние: у класса может быть пустой конструктор, а у структуры — всегда. Ограничение интерфейсом позволяет вызывать его члены, но не даёт доступа к полям. `default(T)` для ссылочного типа — `null`: в nullable-контексте это надо обрабатывать. И не добавляйте `where T : class` по привычке: для `record struct` это ограничение сразу отсечёт значимые типы.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Для массива { 1, 2, 3, 4, 5 } напечатайте сумму квадратов чётных чисел. Ожидается 20.",
                    "starterCode": "using System;\nusing System.Linq;\n\nint[] nums = { 1, 2, 3, 4, 5 };\n// отфильтруйте чётные, возведите в квадрат и сложите\n",
                    "solution": "using System;\nusing System.Linq;\n\nint[] nums = { 1, 2, 3, 4, 5 };\nint sum = nums.Where(n => n % 2 == 0).Select(n => n * n).Sum();\nConsole.WriteLine(sum);\n",
                    "expectedStdout": "20",
                    "timeoutMs": 120000,
                    "hint": "Where(n => n % 2 == 0), Select(n => n * n), Sum().",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ,
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Опишите record Point(int X, int Y), создайте Point(2, 3) и напечатайте сумму координат. Ожидается 5.",
                    "starterCode": "record Point(int X, int Y);\n\nvar p = new Point(2, 3);\n// напечатайте p.X + p.Y\n",
                    "solution": "record Point(int X, int Y);\n\nvar p = new Point(2, 3);\nConsole.WriteLine(p.X + p.Y);\n",
                    "expectedStdout": "5",
                    "timeoutMs": 120000,
                    "hint": "Свойства record доступны как p.X и p.Y.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ,
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Опишите record Point(int X, int Y), создайте Point(2, 3) и напечатайте сумму координат. Ожидается 5.",
                    "starterCode": "var p = new Point(2, 3);\n// напечатайте p.X + p.Y\n\nrecord Point(int X, int Y);\n",
                    "solution": "var p = new Point(2, 3);\nConsole.WriteLine(p.X + p.Y);\n\nrecord Point(int X, int Y);\n",
                    "expectedStdout": "5",
                    "timeoutMs": 120000,
                    "hint": "Свойства record доступны как p.X и p.Y.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l6-s5',
              title: 'Практика: record struct и generic Max',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Объявите `readonly record struct Measurement(double Value)`, реализующий `IComparable<Measurement>` по значению, и generic-метод `static T Max<T>(T a, T b)` с ограничением `where T : IComparable<T>`, возвращающий больший из аргументов.',
                starterCode: '// TODO: readonly record struct Measurement(double Value) : IComparable<Measurement>\n// Сравнение по Value.\n\npublic static class MathHelpers\n{\n    // TODO: public static T Max<T>(T a, T b) where T : IComparable<T>\n}',
                mustInclude: [
                  {
                    pattern: 'readonly\\s+record\\s+struct\\s+Measurement',
                    message: 'Нужна readonly record struct Measurement',
                  },
                  {
                    pattern: 'IComparable<Measurement>',
                    message: 'Measurement должен реализовать IComparable<Measurement>',
                  },
                  {
                    pattern: 'static\\s+T\\s+Max<T>',
                    message: 'Нужен generic-метод static T Max<T>(...)',
                  },
                  {
                    pattern: 'where\\s+T\\s*:\\s*IComparable<T>',
                    message: 'Нужно ограничение where T : IComparable<T>',
                  },
                  {
                    pattern: 'CompareTo\\s*\\(',
                    message: 'Сравнивайте через CompareTo',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'where\\s+T\\s*:\\s*class',
                    message: 'Ограничение class отсекло бы record struct — используйте IComparable<T>',
                  },
                ],
                explanation: '`readonly record struct Measurement(double Value)` уже даёт `Equals`, `GetHashCode` и `with`; остаётся реализовать `CompareTo(Measurement other) => Value.CompareTo(other.Value)`. Метод `Max` вызывает `a.CompareTo(b) >= 0` и возвращает соответствующий аргумент. Ограничение `IComparable<T>` гарантирует наличие `CompareTo` у любого `T`, включая значимые типы, без упаковки.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'cs-m3',
      title: 'Коллекции и LINQ',
      lessons: [
        {
          id: 'cs-l7',
          title: 'Коллекции',
          minutes: 35,
          steps: [
            {
              id: 'cs-l7-s1',
              title: 'List<T>: capacity и сложность операций',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`List<T>` — не «массив без границ», а обёртка над обычным массивом с полем `Count` и запасом `Capacity`. `Add` пишет в свободную ячейку и увеличивает `Count`; когда места нет, список выделяет новый массив большего размера (обычно вдвое), копирует элементы и только потом добавляет новый — поэтому одиночный `Add` может быть O(n), но амортизированно он O(1). Если заранее известен размер, задайте ёмкость: `new List<Order>(capacity: 10_000)` или `EnsureCapacity` в .NET 6+, и вы избежите нескольких копирований. Доступ по индексу — O(1), `Count` — O(1); `Insert(0, x)`, `RemoveAt(0)` и `Remove(x)` — O(n), потому что сдвигают хвост или ищут элемент. `BinarySearch` требует отсортированного списка и даёт O(log n), `Sort` — O(n log n). `Capacity` — это не количество элементов: `Count <= Capacity`, лишние ячейки держат ссылки и мешают GC, поэтому после массового удаления полезен `TrimExcess()`. Для сценариев «только читать» наружу отдают `IReadOnlyList<T>`, а не сам `List<T>`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'var queue = new List<string>(capacity: 4);\nConsole.WriteLine($"{queue.Count}/{queue.Capacity}"); // 0/4\n\nqueue.AddRange(["new", "paid", "shipped"]);\nqueue.Add("done");                 // O(1) амортизированно\nConsole.WriteLine($"{queue.Count}/{queue.Capacity}"); // 4/4\n\nqueue.Add("next");                 // места нет: рост и копирование\nConsole.WriteLine($"{queue.Count}/{queue.Capacity}"); // 5/8\n\nqueue.Insert(0, "created");        // O(n): сдвиг всех элементов\nqueue.RemoveAt(queue.Count - 1);   // O(1) в конце\nConsole.WriteLine(string.Join(", ", queue)); // created, new, paid, shipped',
                  caption: 'Ёмкость, рост и стоимость вставки',
                },
                {
                  type: 'p',
                  text: '`foreach` по списку использует структуру-энумератор и проверяет версию: любое изменение коллекции внутри цикла, даже `Add` или `Remove`, бросает `InvalidOperationException`. Для удаления по условию есть `RemoveAll(predicate)` — он делает один проход и возвращает число удалённых. `AddRange` принимает `IEnumerable<T>` и при необходимости заранее увеличивает ёмкость, поэтому массовое добавление эффективнее цикла `Add`. Массив `T[]` быстрее по памяти и не имеет накладных расходов на `Count`/`Capacity`, но фиксирован по длине; `List<T>` уместен, когда размер меняется. Конвертация `ToArray()` копирует, `CollectionsMarshal.AsSpan(list)` (.NET 5+) даёт `Span<T>` без копии на время вызова — полезно в горячем коде, но не сохраняйте span после изменения списка.',
                },
                {
                  type: 'note',
                  text: 'Ошибки: обращаться к `list[list.Count]` — индекс уже за границей; удалять элементы в `foreach` — `InvalidOperationException`, для фильтрации берите `RemoveAll` или новый список; путать `Count` и `Capacity`; каждый раз создавать список без ёмкости в горячем цикле; возвращать `List<T>` из публичного API и позволять вызывающему менять внутреннее состояние.',
                },
              ],
            },
            {
              id: 'cs-l7-s2',
              title: 'Dictionary, HashSet, Queue и Stack',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`Dictionary<TKey, TValue>` — хеш-таблица: ключ хешируется, по хешу вычисляется бакет, коллизии разрешаются цепочками или открытой адресацией. В среднем `TryGetValue`, `Add` и `Remove` — O(1), но при плохом хеше или массовых коллизиях деградируют до O(n). Ключ обязан быть неизменяемым в части, влияющей на `GetHashCode` и `Equals`; `record` с `string`-полями подходит, а класс без переопределения — нет. `dict[key]` бросает `KeyNotFoundException`, если ключа нет; `TryGetValue` делает одну проверку и отдаёт значение через `out`, `GetValueOrDefault(key)` возвращает `default`, `TryAdd` не перезаписывает существующий ключ. Для строковых ключей без учёта регистра передайте `StringComparer.OrdinalIgnoreCase` в конструктор. Порядок перечисления `Dictionary` не является контрактом — не полагайтесь на него. `HashSet<T>` хранит только уникальные значения, даёт O(1) `Contains` и операции `UnionWith`, `IntersectWith`, `ExceptWith`; порядок тоже не гарантирован. `Queue<T>` — FIFO (`Enqueue`/`Dequeue`), `Stack<T>` — LIFO (`Push`/`Pop`); оба O(1) амортизированно, `Peek` не удаляет, `TryDequeue`/`TryPop` безопасны на пустой коллекции. `PriorityQueue<TElement, TPriority>` (.NET 6+) извлекает минимальный приоритет.',
                },
                {
                  type: 'table',
                  head: [
                    'Коллекция',
                    'Операция',
                    'Сложность',
                  ],
                  rows: [
                    [
                      '`List<T>`',
                      '`Add` в конец',
                      'O(1) амортизированно',
                    ],
                    [
                      '`List<T>`',
                      '`Insert(0, x)`',
                      'O(n)',
                    ],
                    [
                      '`Dictionary<TKey, TValue>`',
                      '`TryGetValue`',
                      'O(1) в среднем',
                    ],
                    [
                      '`HashSet<T>`',
                      '`Contains`',
                      'O(1) в среднем',
                    ],
                    [
                      '`Queue<T>`',
                      '`Enqueue`/`Dequeue`',
                      'O(1)',
                    ],
                    [
                      '`Stack<T>`',
                      '`Push`/`Pop`',
                      'O(1)',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'var stock = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)\n{\n    ["apple"] = 10,\n    ["pear"] = 4,\n};\n\nif (!stock.TryGetValue("APPLE", out var count))\n    count = 0;\nstock["plum"] = 7;            // Add или обновление\nstock.TryAdd("pear", 100);    // false: ключ уже есть, значение не меняется\n\nvar seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "apple" };\nseen.Add("APPLE");            // false: дубликат\nConsole.WriteLine(seen.Count); // 1\n\nvar fifo = new Queue<string>();\nfifo.Enqueue("first");\nfifo.Enqueue("second");\nConsole.WriteLine(fifo.Dequeue()); // first\n\nvar lifo = new Stack<string>();\nlifo.Push("first");\nlifo.Push("second");\nConsole.WriteLine(lifo.Pop());     // second',
                  caption: 'Словарь, множество, очередь и стек',
                },
                {
                  type: 'note',
                  text: 'Ошибки: использовать изменяемый класс как ключ и потерять значение после смены поля; проверять `ContainsKey`, а потом брать `dict[key]` — двойной поиск и гонка в многопоточном коде; ждать сортировки от `HashSet`; путать `Queue` и `Stack`; менять коллекцию в `foreach` (`InvalidOperationException`); считать `Dictionary` потокобезопасным — для конкурентного доступа нужен `ConcurrentDictionary` или блокировка.',
                },
              ],
            },
            {
              id: 'cs-l7-s3',
              title: 'Проверка: выбор коллекции',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о коллекциях .NET верны?',
                options: [
                  {
                    id: 'a',
                    text: '`List<T>.Add` в конец — амортизированно O(1), но при росте `Capacity` возможна копировка массива',
                  },
                  {
                    id: 'b',
                    text: '`Dictionary<TKey, TValue>.TryGetValue` в среднем O(1) и не бросает исключение при отсутствии ключа',
                  },
                  {
                    id: 'c',
                    text: '`HashSet<T>` сохраняет порядок вставки при перечислении',
                  },
                  {
                    id: 'd',
                    text: '`Queue<T>` извлекает элементы по принципу LIFO',
                  },
                  {
                    id: 'e',
                    text: '`foreach` по `Dictionary<TKey, TValue>` отдаёт `KeyValuePair<TKey, TValue>`',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'e',
                ],
                partial: true,
                explanation: '`List<T>` — динамический массив: обычно `Add` не копирует, но при исчерпании ёмкости выделяется новый массив, поэтому амортизированная оценка O(1), а худший случай O(n). `Dictionary` ищет по хешу и в среднем работает за O(1); `TryGetValue` возвращает `false` вместо исключения. `HashSet` и `Dictionary` не дают контракта на порядок обхода. `Queue` — FIFO (`Dequeue` с начала), `Stack` — LIFO (`Pop` с конца). Перечисление словаря даёт пары ключ-значение.',
              },
            },
            {
              id: 'cs-l7-s4',
              title: 'Интерфейсы коллекций и выбор структуры',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Интерфейсы коллекций описывают контракт, а не реализацию. `IEnumerable<T>` — минимум: `GetEnumerator`, `foreach` и LINQ; он ничего не говорит о количестве и изменяемости и может быть ленивым или одноразовым. `ICollection<T>` добавляет `Count`, `Add`, `Remove`, `Clear`, `Contains`; `IList<T>` — доступ по индексу и `Insert`; `IReadOnlyCollection<T>`/`IReadOnlyList<T>` дают чтение без изменения. Принцип: принимайте самую слабую абстракцию, которая нужна, возвращайте самую безопасную. Параметру метода достаточно `IEnumerable<T>`, если вы только перебираете; наружу из библиотеки отдавайте `IReadOnlyList<T>`, если вызывающему нужен `Count` и индекс. Массив реализует `IList<T>`, но `Add` бросает `NotSupportedException` — ещё причина не просить `IList<T>` без необходимости. `List<T>` можно привести к `IReadOnlyList<T>`, но это не защита от изменений: исходная ссылка осталась у владельца. `yield return` создаёт ленивый итератор, который выполняется при перечислении; его нельзя перечислять повторно, если он читает поток. Для снимка состояния используют `ToArray`/`ToList`, для уникальности — `ToHashSet`, для словаря — `ToDictionary`.',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart TD\n  Q[Нужен доступ по ключу?] -->|да| D[Dictionary]\n  Q -->|нет| U[Нужна уникальность?]\n  U -->|да| H[HashSet]\n  U -->|нет| O[Нужен порядок обработки?]\n  O -->|FIFO| Qq[Queue]\n  O -->|LIFO| S[Stack]\n  O -->|индекс| L[List]',
                  caption: 'Дерево выбора коллекции',
                },
                {
                  type: 'table',
                  head: [
                    'Задача',
                    'Коллекция',
                    'Почему',
                  ],
                  rows: [
                    [
                      'Частый поиск по ключу',
                      '`Dictionary<TKey, TValue>`',
                      'Среднее O(1) по хешу',
                    ],
                    [
                      'Уникальность и проверка вхождения',
                      '`HashSet<T>`',
                      'O(1) `Contains`, операции над множествами',
                    ],
                    [
                      'Обработка в порядке поступления',
                      '`Queue<T>`',
                      'FIFO: `Enqueue`/`Dequeue`',
                    ],
                    [
                      'История для отмены',
                      '`Stack<T>`',
                      'LIFO: `Push`/`Pop`',
                    ],
                    [
                      'Индексный доступ и обход',
                      '`List<T>`',
                      'O(1) по индексу, кэш-локальность',
                    ],
                    [
                      'Приоритетная обработка',
                      '`PriorityQueue<TElement, TPriority>`',
                      'Минимум приоритета за O(log n)',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: объявлять параметр как `List<T>`, хотя достаточно `IEnumerable<T>`; возвращать изменяемый `List<T>` из публичного метода; считать, что `IReadOnlyList<T>` — глубокая неизменяемость; перечислять ленивый `IEnumerable<T>` дважды (два запроса в БД или повторное чтение файла); приводить `IEnumerable<T>` к `List<T>` через `as` без проверки — получите `null`.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Посчитайте слова в массиве { \"a\", \"b\", \"a\" } через Dictionary и напечатайте \"a=2 b=1\".",
                    "starterCode": "var words = new[] { \"a\", \"b\", \"a\" };\nvar counts = new Dictionary<string, int>();\n// заполните counts\nConsole.WriteLine($\"a={counts[\"a\"]} b={counts[\"b\"]}\");\n",
                    "solution": "var words = new[] { \"a\", \"b\", \"a\" };\nvar counts = new Dictionary<string, int>();\nforeach (var word in words)\n{\n    counts.TryGetValue(word, out var count);\n    counts[word] = count + 1;\n}\nConsole.WriteLine($\"a={counts[\"a\"]} b={counts[\"b\"]}\");\n",
                    "expectedStdout": "a=2 b=1",
                    "timeoutMs": 120000,
                    "hint": "TryGetValue и индексатор.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l7-s5',
              title: 'Практика: подсчёт слов через Dictionary',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `CountWords(IEnumerable<string> words)`: верните `Dictionary<string, int>` с частотой слов без учёта регистра. Используйте `TryGetValue`, чтобы не искать ключ дважды, и `StringComparer.OrdinalIgnoreCase`.',
                starterCode: 'static Dictionary<string, int> CountWords(IEnumerable<string> words)\n{\n    // ваш код\n}\n',
                mustInclude: [
                  {
                    pattern: 'new\\s+Dictionary<string,\\s*int>\\s*\\(\\s*StringComparer\\.OrdinalIgnoreCase\\s*\\)',
                    message: 'Создайте словарь с StringComparer.OrdinalIgnoreCase',
                  },
                  {
                    pattern: 'foreach\\s*\\(\\s*var\\s+\\w+\\s+in\\s+words\\s*\\)',
                    message: 'Переберите words через foreach',
                  },
                  {
                    pattern: 'TryGetValue\\s*\\(',
                    message: 'Используйте TryGetValue',
                  },
                  {
                    pattern: '(?:\\w+\\[[^\\]]+\\]|\\w+)\\s*(?:\\+\\+|=\\s*[^;=]*\\+\\s*1)',
                    message: 'Увеличивайте счётчик на 1',
                  },
                  {
                    pattern: 'return\\s+\\w+\\s*;',
                    message: 'Верните словарь',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'ContainsKey\\s*\\(',
                    message: 'Не делайте ContainsKey + индексатор: это два поиска, используйте TryGetValue',
                  },
                ],
                explanation: 'Рабочее решение: `var result = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase); foreach (var word in words) { result.TryGetValue(word, out var count); result[word] = count + 1; } return result;`. `OrdinalIgnoreCase` сравнивает строки без учёта регистра без культурных правил. `TryGetValue` возвращает `false` и `0` для нового слова, поэтому отдельная проверка `ContainsKey` не нужна. Для пустого входа вернётся пустой словарь.',
              },
            },
          ],
        },
        {
          id: 'cs-l8',
          title: 'LINQ',
          minutes: 40,
          steps: [
            {
              id: 'cs-l8-s1',
              title: 'Операторы LINQ: Where, Select, GroupBy, Join',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'LINQ — набор extension-методов над `IEnumerable<T>`: запрос строится из операторов, каждый из которых принимает последовательность и возвращает новую. `Where` фильтрует по предикату, `Select` проецирует каждый элемент, `OrderBy`/`OrderByDescending` сортируют, `ThenBy`/`ThenByDescending` добавляют вторичный ключ (сортировка устойчивая), `GroupBy` возвращает `IGrouping<TKey, TElement>` с ключом `Key`, `Join` соединяет две последовательности по ключам и принимает селекторы ключей и результата, `SelectMany` разворачивает вложенные коллекции в плоскую, `Aggregate` сворачивает последовательность в одно значение. Синтаксис запроса (`from x in xs where ... select ...`) компилируется в те же вызовы; он читается лучше для `join`, `let` и нескольких `from`, а цепочка методов — для коротких преобразований. Лямбды должны быть без побочных эффектов: LINQ не гарантирует порядок и число вызовов. `GroupBy` и `OrderBy` буферизуют всю последовательность, `Where`, `Select`, `Take` работают потоково. Для пользовательских типов помните про `IEquatable<T>` и компараторы.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'record Order(int Id, string Customer, string Category, decimal Total);\n\nvar orders = new[]\n{\n    new Order(1, "Аня", "books", 1200m),\n    new Order(2, "Боря", "games", 4500m),\n    new Order(3, "Аня", "games", 3200m),\n};\n\nvar topByCustomer = orders\n    .Where(o => o.Total >= 1000m)\n    .GroupBy(o => o.Customer)\n    .Select(g => new { Customer = g.Key, Sum = g.Sum(o => o.Total) })\n    .OrderByDescending(x => x.Sum)\n    .ToList();\n\nvar query = from o in orders\n            where o.Category == "games"\n            orderby o.Total descending\n            select new { o.Id, o.Total };',
                  caption: 'Методный и query-синтаксис',
                },
                {
                  type: 'table',
                  head: [
                    'Оператор',
                    'Что делает',
                    'Буферизует?',
                  ],
                  rows: [
                    [
                      '`Where`',
                      'Фильтр по предикату',
                      'Нет',
                    ],
                    [
                      '`Select`',
                      'Проекция каждого элемента',
                      'Нет',
                    ],
                    [
                      '`OrderBy`',
                      'Сортировка по ключу',
                      'Да',
                    ],
                    [
                      '`GroupBy`',
                      'Группировка по ключу',
                      'Да',
                    ],
                    [
                      '`Join`',
                      'Соединение по ключу',
                      'Да, строит lookup',
                    ],
                    [
                      '`Aggregate`',
                      'Свёртка в одно значение',
                      'Нет',
                    ],
                  ],
                },
                {
                  type: 'p',
                  text: 'Синтаксис запроса удобен, когда нужны `let` (промежуточное вычисление), `join ... into` (group join) или несколько `from` (вложенные циклы). `join` по умолчанию — inner join: заказы без клиента исчезнут; для левого соединения нужен `GroupJoin` + `SelectMany` + `DefaultIfEmpty`. `GroupBy` не сортирует группы: порядок групп зависит от первого появления ключа, а внутри группы сохраняется порядок источника. Агрегаты `Count`, `Sum`, `Min`, `Max`, `Average` перечисляют последовательность один раз; `Aggregate` с seed нужен для нестандартной свёртки, например сборки строки через `StringBuilder`. Порядок строк в `OrderBy` без компаратора зависит от культуры — для воспроизводимого результата передайте `StringComparer.Ordinal` или `OrdinalIgnoreCase`.',
                },
              ],
            },
            {
              id: 'cs-l8-s2',
              title: 'Deferred execution и IQueryable',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'LINQ-запрос ленив: `Where` не выполняется в момент вызова, а лишь запоминает предикат; работа начинается при перечислении — `foreach`, `ToList`, `Count`, `First`. Отсюда два следствия. Первое: если изменить исходную коллекцию после построения запроса, запрос увидит новое состояние, а не снимок. Второе: повторное перечисление выполнит запрос заново — для БД это второй запрос, для файла повторное чтение. Материализуйте результат, когда нужен снимок или когда последовательность будет использоваться несколько раз: `ToList`, `ToArray`, `ToDictionary`, `ToHashSet`. `IEnumerable<T>` выполняет код в процессе (LINQ to Objects), `IQueryable<T>` хранит дерево выражений `Expression<Func<...>>` и передаёт его провайдеру: EF Core переводит его в SQL. После `AsEnumerable()` дальнейшие операторы выполняются в памяти, а после `AsQueryable()` снова строят выражение; `ToList()` до `Where` вытянет всю таблицу. `IQueryable` умеет только то, что умеет перевести провайдер: свои методы и сложные конструкции придётся материализовать. В EF Core используйте `ToListAsync`, `AsNoTracking` для чтения и проверяйте сгенерированный SQL.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'var numbers = new List<int> { 1, 2, 3, 4 };\n\nIEnumerable<int> even = numbers.Where(n => n % 2 == 0);\nnumbers.Add(6);\nConsole.WriteLine(string.Join(",", even)); // 2,4,6 — запрос увидел изменение\n\nConsole.WriteLine(string.Join(",", even)); // второй проход выполнит Where снова\n\nList<int> snapshot = even.ToList();\nnumbers.Add(8);\nConsole.WriteLine(string.Join(",", snapshot)); // 2,4,6 — снимок\n\nIQueryable<Order> query = db.Orders.Where(o => o.Total > 1000m);\nvar sql = query.ToQueryString();     // SQL строит провайдер\nvar page = query.OrderBy(o => o.Id).Take(20);',
                  caption: 'Ленивое выполнение, снимок и IQueryable',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  A[IEnumerable] --> B[LINQ to Objects]\n  B --> C[Делегаты Func]\n  C --> D[Выполнение в памяти]\n  E[IQueryable] --> F[Expression tree]\n  F --> G[Провайдер EF Core]\n  G --> H[SQL и БД]',
                  caption: 'Две ветки выполнения',
                },
                {
                  type: 'note',
                  text: 'Ошибки: перечислять `IQueryable` в цикле и получать N+1; вызывать `ToList` до фильтра; возвращать `IQueryable` из репозитория — вызывающий добавит неподдерживаемый оператор; использовать `DateTime.Now` в запросе EF Core, который не переводится или кэшируется неудачно; сравнивать `Count() > 0` вместо `Any()`; забыть `await` у `ToListAsync` и получить `Task<List<T>>`. `AsNoTracking` отключает отслеживание изменений — не применяйте его к сущностям, которые планируете менять.',
                },
              ],
            },
            {
              id: 'cs-l8-s3',
              title: 'Проверка: назначение операторов',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте оператор LINQ и его назначение.',
                pairs: [
                  {
                    left: '`Where`',
                    right: 'Фильтрация по предикату',
                  },
                  {
                    left: '`Select`',
                    right: 'Проекция каждого элемента',
                  },
                  {
                    left: '`GroupBy`',
                    right: 'Группировка по ключу',
                  },
                  {
                    left: '`Join`',
                    right: 'Соединение двух последовательностей по ключу',
                  },
                  {
                    left: '`SelectMany`',
                    right: 'Разворачивание вложенных коллекций',
                  },
                  {
                    left: '`Aggregate`',
                    right: 'Свёртка в одно значение',
                  },
                ],
                explanation: '`Where` оставляет элементы, удовлетворяющие предикату; `Select` меняет форму каждого элемента; `GroupBy` создаёт группы с общим ключом; `Join` сопоставляет элементы двух источников по ключу; `SelectMany` склеивает вложенные последовательности в одну; `Aggregate` последовательно сворачивает все элементы в аккумулятор. `OrderBy` в этом списке нет — он сортирует, но не меняет количество элементов.',
              },
            },
            {
              id: 'cs-l8-s4',
              title: 'Читаемость и производительность LINQ',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Читаемость LINQ начинается с коротких цепочек и осмысленных имён. Если цепочка длиннее пяти-шести операторов или содержит `join`/`let`, синтаксис запроса часто понятнее; смешивать оба стиля в одном методе не стоит. Промежуточный результат с именем (`var active = ...`) облегчает отладку, а `AsEnumerable()` после сложного SQL-фильтра отделяет серверную часть от клиентской. Производительность: `Any()` вместо `Count() > 0` (не перечисляет всё), `FirstOrDefault()` — когда нужен первый, `SingleOrDefault()` — когда важна уникальность, `MinBy`/`MaxBy` (.NET 6+) вместо `OrderBy(...).First()`, `DistinctBy`/`Chunk` для новых сценариев, `ToHashSet` для проверки вхождения внутри большого `Where`, `TryGetNonEnumeratedCount` — чтобы узнать длину без перечисления. В EF Core фильтруйте и сортируйте до `Skip`/`Take`, добавляйте `OrderBy` для стабильной пагинации, не тащите лишние колонки через `Select`. Помните про аллокации: каждое лямбда-замыкание и каждый итератор — объект; в горячем коде измеряйте, а не угадывайте.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'var orders = new List<Order> { /* ... */ };\n\nbool hasExpensive = orders.Any(o => o.Total > 5000m);      // не считает все\nOrder? newest = orders.MaxBy(o => o.CreatedAt);            // один проход\nList<Order> page = orders\n    .Where(o => o.CustomerId == userId)\n    .OrderByDescending(o => o.CreatedAt)\n    .Skip(page * 20)\n    .Take(20)\n    .ToList();\n\nvar known = orders.Select(o => o.Id).ToHashSet();\nvar fresh = incoming.Where(o => !known.Contains(o.Id));\n\nforeach (var chunk in orders.Chunk(100))\n    await ProcessAsync(chunk);',
                  caption: 'Дешёвые проверки и стабильная страница',
                },
                {
                  type: 'list',
                  items: [
                    'Сначала фильтр и проекция, потом сортировка — меньше данных на входе дорогих операторов.',
                    '`Any()` вместо `Count() > 0`: `Count()` перечисляет всю последовательность.',
                    'Стабильная пагинация: `OrderBy` до `Skip`/`Take`, иначе страницы «плывут».',
                    'Для проверки вхождения — `HashSet<T>`, а не `List<T>.Contains` внутри цикла.',
                    'Не возвращайте `IQueryable` из репозитория: вызывающий может добавить неподдерживаемый оператор.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: `Single()` на данных, где дубликаты допустимы; `First()` на пустой последовательности; `OrderBy(...).First()` вместо `MinBy`; `ToList()` внутри цикла; `Count()` в условии; лямбда с побочным эффектом (`list.Add`) внутри `Select` — при повторном перечислении эффект повторится. Для сортировки строк задавайте `StringComparer.Ordinal`, иначе результат зависит от культуры. Для чтения в EF Core включайте `AsNoTracking`.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Разберите строку \"abc\" через int.Parse, поймайте FormatException и напечатайте bad input.",
                    "starterCode": "using System;\n\ntry\n{\n    int.Parse(\"abc\");\n}\ncatch (FormatException)\n{\n    // напечатайте bad input\n}\n",
                    "solution": "using System;\n\ntry\n{\n    int.Parse(\"abc\");\n}\ncatch (FormatException)\n{\n    Console.WriteLine(\"bad input\");\n}\n",
                    "expectedStdout": "bad input",
                    "timeoutMs": 120000,
                    "hint": "Console.WriteLine(\"bad input\") в catch.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ,
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Для массива { 1, 2, 3, 4, 5 } напечатайте сумму квадратов чётных чисел. Ожидается 20.",
                    "starterCode": "using System;\nusing System.Linq;\n\nint[] nums = { 1, 2, 3, 4, 5 };\n// Where + Select + Sum\n",
                    "solution": "using System;\nusing System.Linq;\n\nint[] nums = { 1, 2, 3, 4, 5 };\nint sum = nums.Where(n => n % 2 == 0).Select(n => n * n).Sum();\nConsole.WriteLine(sum);\n",
                    "expectedStdout": "20",
                    "timeoutMs": 120000,
                    "hint": "Where(n => n % 2 == 0), Select(n => n * n), Sum().",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ,
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Для массива { 1, 2, 3, 4, 5 } напечатайте сумму квадратов чётных чисел. Ожидается 20.",
                    "starterCode": "int[] nums = { 1, 2, 3, 4, 5 };\nint sum = 0;\nforeach (var n in nums.Where(n => n % 2 == 0).Select(n => n * n))\n{\n    // накапливайте sum\n}\nConsole.WriteLine(sum);\n",
                    "solution": "int[] nums = { 1, 2, 3, 4, 5 };\nint sum = 0;\nforeach (var n in nums.Where(n => n % 2 == 0).Select(n => n * n))\n{\n    sum += n;\n}\nConsole.WriteLine(sum);\n",
                    "expectedStdout": "20",
                    "timeoutMs": 120000,
                    "hint": "Where(n => n % 2 == 0), Select(n => n * n).",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l8-s5',
              title: 'Практика: топ товаров через LINQ',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `TopProductNames(products, minPrice, take)`: оставьте товары с `Price >= minPrice`, отсортируйте по цене по убыванию, при равной цене — по имени по возрастанию, возьмите `take` штук, спроецируйте в `Name` и верните `List<string>`. Используйте цепочку методов.',
                starterCode: 'record Product(string Name, decimal Price);\n\nstatic List<string> TopProductNames(IEnumerable<Product> products, decimal minPrice, int take)\n{\n    // ваш код\n}\n',
                mustInclude: [
                  {
                    pattern: '\\.Where\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.Price\\s*>=\\s*minPrice\\s*\\)',
                    message: 'Отфильтруйте products по Price >= minPrice',
                  },
                  {
                    pattern: '\\.OrderByDescending\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.Price\\s*\\)',
                    message: 'Отсортируйте по цене по убыванию',
                  },
                  {
                    pattern: '\\.ThenBy\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.Name',
                    message: 'Добавьте ThenBy по имени',
                  },
                  {
                    pattern: '\\.Take\\s*\\(\\s*take\\s*\\)',
                    message: 'Ограничьте результат через Take',
                  },
                  {
                    pattern: '\\.Select\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.Name\\s*\\)',
                    message: 'Спроецируйте в имена через Select',
                  },
                  {
                    pattern: '\\.ToList\\s*\\(\\s*\\)',
                    message: 'Материализуйте результат через ToList',
                  },
                ],
                explanation: 'Решение: `return products.Where(p => p.Price >= minPrice).OrderByDescending(p => p.Price).ThenBy(p => p.Name).Take(take).Select(p => p.Name).ToList();`. `OrderByDescending` задаёт основной ключ, `ThenBy` — вторичный; без него порядок равных цен не определён. `Take` после сортировки отбрасывает хвост, `Select` сужает форму до строки, `ToList` материализует результат, чтобы запрос выполнился один раз и вернулся нужный тип.',
              },
            },
          ],
        },
        {
          id: 'cs-l9',
          title: 'Исключения, IDisposable и nullable',
          minutes: 40,
          steps: [
            {
              id: 'cs-l9-s1',
              title: 'try/catch/finally и фильтры исключений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Исключение — объект, который прерывает нормальный поток управления и разворачивает стек до ближайшего подходящего `catch`. Наследники `Exception`: `ArgumentException` (`ArgumentNullException`, `ArgumentOutOfRangeException`), `InvalidOperationException`, `NotSupportedException`, `IOException`, `TimeoutException`. Ловите самый конкретный тип и ставьте `catch` от частного к общему; `catch (Exception)` допустим только на границе приложения, где вы логируете и преобразуете ошибку. `finally` выполняется всегда — и при `return`, и при новом исключении — поэтому там освобождают ресурсы, но не прячут ошибки. `throw;` в `catch` сохраняет исходный стек, `throw ex;` обрезает его до текущей строки, а `throw new MyException("контекст", ex)` оборачивает причину в `InnerException`. Фильтр `when (условие)` проверяется до разворачивания стека; если условие ложно, исключение идёт дальше, а стек остаётся целым. Свои исключения наследуют `Exception`, имеют конструкторы с сообщением и внутренним исключением, называются `...Exception` и не используются для ожидаемого ветвления — для него лучше `TryXxx` или результат-тип.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'try\n{\n    var text = File.ReadAllText(path);\n    return int.Parse(text);\n}\ncatch (FileNotFoundException ex)\n{\n    logger.LogWarning(ex, "Файл {Path} не найден", path);\n    return 0;\n}\ncatch (FormatException ex) when (attempt < 3)\n{\n    logger.LogWarning(ex, "Попытка {Attempt}: некорректное число", attempt);\n    return 0;\n}\ncatch (Exception ex)\n{\n    throw new ConfigException($"Не удалось прочитать {path}", ex);\n}\nfinally\n{\n    Stopwatch.Stop();\n}',
                  caption: 'Конкретные catch, фильтр и оборачивание',
                },
                {
                  type: 'table',
                  head: [
                    'Приём',
                    'Поведение',
                    'Когда использовать',
                  ],
                  rows: [
                    [
                      '`throw;`',
                      'Пробрасывает исключение с исходным стеком',
                      'В `catch`, если не можете обработать',
                    ],
                    [
                      '`throw ex;`',
                      'Обрезает стек до текущей строки',
                      'Практически никогда',
                    ],
                    [
                      '`throw new E(..., ex)`',
                      'Добавляет контекст, сохраняет причину',
                      'На границе слоя',
                    ],
                    [
                      '`when (...)`',
                      'Фильтр до разворачивания стека',
                      'Условная обработка и логирование',
                    ],
                    [
                      '`finally`',
                      'Выполняется всегда',
                      'Освобождение ресурсов',
                    ],
                  ],
                },
                {
                  type: 'p',
                  text: '`try` без `catch`, но с `finally` допустим: исключение уйдёт вызывающему, а ресурсы освободятся. `catch` без типа и `catch` с фильтром не заменяют логирование: на границе приложения логируйте один раз, иначе получите дубли. Если исключение ожидаемо (нет файла, неверный ввод), возвращайте `bool`/`TryParse` или результат-тип, а исключения оставьте для нарушений инвариантов. В `async`-методах исключение из `await` приходит из `Task`, а не из `try` вокруг создания задачи — оборачивайте `await`. `AggregateException` появляется при `Task.Wait`/`Result`, а `await` разворачивает исходное исключение.',
                },
              ],
            },
            {
              id: 'cs-l9-s2',
              title: 'IDisposable, using и IAsyncDisposable',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`IDisposable` — контракт детерминированного освобождения ресурсов: файлов, сокетов, соединений, нативных handle. `using` вызывает `Dispose` даже при исключении; `using var stream = ...` освобождает ресурс в конце области видимости, а `using (...)` — в конце блока. Несколько ресурсов можно объявить одной строкой, они освобождаются в обратном порядке. `IAsyncDisposable` нужен, когда освобождение асинхронное (сетевой поток, `DbContext`), и используется с `await using`; `await foreach` по `IAsyncEnumerable<T>` также требует асинхронного освобождения. Классический паттерн: `public void Dispose() { Dispose(true); GC.SuppressFinalize(this); }`, `protected virtual void Dispose(bool disposing)` освобождает управляемые ресурсы только при `disposing == true`, а финализатор нужен только при владении неуправляемыми ресурсами (обычно его заменяет `SafeHandle`). Не вызывайте `Dispose` у внедрённых зависимостей, которыми владеет контейнер, и не возвращайте объект наружу после `using`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public sealed class ReportWriter : IDisposable\n{\n    private readonly StreamWriter _writer;\n\n    public ReportWriter(string path) =>\n        _writer = new StreamWriter(path, append: false);\n\n    public void Write(string line) => _writer.WriteLine(line);\n\n    public void Dispose() => _writer.Dispose();\n}\n\nusing (var writer = new ReportWriter("report.txt"))\n{\n    writer.Write("итог");\n} // Dispose вызван даже при исключении внутри\n\nusing var reader = new StreamReader("report.txt");\nvar first = reader.ReadLine();\n\nawait using var connection = new SqlConnection(connectionString);\nawait connection.OpenAsync();',
                  caption: 'Синхронный и асинхронный using',
                },
                {
                  type: 'p',
                  text: '`using` — синтаксический сахар: компилятор разворачивает его в `try/finally` с проверкой на `null` и вызовом `Dispose`. Поэтому `using` работает и со структурами, реализующими `IDisposable`, и с `null` (тогда `Dispose` не вызывается). `await using` требует `IAsyncDisposable`; если тип реализует только `IDisposable`, используйте обычный `using`. `Dispose` должен быть идемпотентным: повторный вызов не должен падать. В библиотеках принято также реализовывать `IAsyncDisposable`, если освобождение включает сетевой ввод-вывод, — это избегает блокировки потока. `IAsyncEnumerable<T>` в `await foreach` освобождает энумератор асинхронно; не забывайте передавать `CancellationToken`.',
                },
                {
                  type: 'note',
                  text: 'Ошибки: забыть `await using` для `IAsyncDisposable` и получить утечку; вызывать `Dispose` у зависимости из DI; использовать объект после выхода из `using`; реализовать финализатор без `GC.SuppressFinalize`; считать, что `Dispose` обязателен для всех объектов — для управляемых коллекций достаточно дать GC сделать работу, но внешние ресурсы освобождайте явно.',
                },
              ],
            },
            {
              id: 'cs-l9-s3',
              title: 'Проверка: каркас обработки исключения',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в каркасе обработки исключения.',
                text: 'try { ... } ____ (TimeoutException ex) ____ (attempt < 3) { ... } ____ { ... }',
                blanks: [
                  {
                    accepted: [
                      'catch',
                    ],
                    hint: 'Блок, который перехватывает исключение',
                  },
                  {
                    accepted: [
                      'when',
                    ],
                    hint: 'Фильтр условия после типа исключения',
                  },
                  {
                    accepted: [
                      'finally',
                    ],
                    hint: 'Блок, который выполняется всегда',
                  },
                ],
                explanation: '`catch` перехватывает исключение указанного типа; `when (attempt < 3)` — фильтр, который проверяется до разворачивания стека, и при `false` исключение продолжает путь. `finally` выполняется всегда: и после `catch`, и при выходе через `return`, поэтому в нём освобождают ресурсы. Порядок блоков фиксирован: `try`, затем `catch`, затем `finally`.',
              },
            },
            {
              id: 'cs-l9-s4',
              title: 'Nullable reference types: string?, ! и проверки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Nullable reference types (NRT) — это статический анализ, а не проверка в рантайме. Включённый `<Nullable>enable</Nullable>` заставляет компилятор различать `string` (не должен быть `null`) и `string?` (может). Присваивание `null` в `string` даёт предупреждение CS8600, разыменование `string?` без проверки — CS8602; это предупреждения, а не ошибки, если не включён `TreatWarningsAsErrors`. Анализ потоковый: после `if (value is null) return;` компилятор считает `value` ненулевым дальше по коду, после `??` — тоже. Оператор `!` подавляет предупреждение, но не добавляет проверку: используйте его только там, где инвариант доказан (например, после `TryGetValue` или в тестах). `?.` и `??` сокращают проверки, `??=` присваивает значение по умолчанию, `ArgumentNullException.ThrowIfNull(name)` — стандартный guard в .NET 6+. Для методов вида `TryGet` атрибут `[NotNullWhen(true)]` сообщает анализатору, что при `true` выходной параметр не null. `required` (C# 11) требует инициализации свойства в объектном инициализаторе. Nullable-значимые типы (`int?`) — это `Nullable<T>` с `HasValue` и `Value`; не путайте их с NRT. Не подавляйте все предупреждения `#nullable disable`: лучше чинить поток.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using System.Diagnostics.CodeAnalysis;\n\n#nullable enable\n\nstatic string Normalize(string? raw)\n{\n    if (string.IsNullOrWhiteSpace(raw))\n        return "unknown";\n    return raw.Trim();          // анализ понял: raw не null\n}\n\nstatic bool TryGetPort(string? text, [NotNullWhen(true)] out string? port)\n{\n    port = text?.Trim();\n    return !string.IsNullOrEmpty(port);\n}\n\nstring? name = Environment.GetEnvironmentVariable("APP_NAME");\nstring display = name ?? "гость";\nname ??= "гость";\n\nArgumentNullException.ThrowIfNull(display, nameof(display));',
                  caption: 'Потоковый анализ и аннотации',
                },
                {
                  type: 'table',
                  head: [
                    'Аннотация',
                    'Смысл',
                    'Пример',
                  ],
                  rows: [
                    [
                      '`string`',
                      'Ссылка не должна быть null',
                      '`string name`',
                    ],
                    [
                      '`string?`',
                      'Может быть null, требует проверки',
                      '`string? nickname`',
                    ],
                    [
                      '`!`',
                      'Подавить предупреждение, проверки нет',
                      '`value!`',
                    ],
                    [
                      '`??`',
                      'Значение по умолчанию для null',
                      '`name ?? "гость"`',
                    ],
                    [
                      '`required`',
                      'Обязательная инициализация',
                      '`required string Id { get; init; }`',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибки: ставить `!` вместо проверки; думать, что NRT проверяет данные из JSON или БД (нужна валидация); включать nullable только в одном файле; игнорировать CS8602; использовать `?.` и затем обращаться к результату как к ненулевому; забыть `[NotNullWhen(true)]` в `Try`-методе и получить ложное предупреждение у вызывающего.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Разберите строку \"abc\" через int.Parse, поймайте FormatException и напечатайте bad input.",
                    "starterCode": "using System;\n\ntry\n{\n    int.Parse(\"abc\");\n}\ncatch (FormatException)\n{\n    // напечатайте bad input\n}\n",
                    "solution": "using System;\n\ntry\n{\n    int.Parse(\"abc\");\n}\ncatch (FormatException)\n{\n    Console.WriteLine(\"bad input\");\n}\n",
                    "expectedStdout": "bad input",
                    "timeoutMs": 120000,
                    "hint": "Console.WriteLine(\"bad input\") в catch.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ,
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Разберите строку \"abc\" через int.Parse, поймайте FormatException и напечатайте bad input.",
                    "starterCode": "try\n{\n    int.Parse(\"abc\");\n}\ncatch (FormatException)\n{\n    // напечатайте bad input\n}\n",
                    "solution": "try\n{\n    int.Parse(\"abc\");\n}\ncatch (FormatException)\n{\n    Console.WriteLine(\"bad input\");\n}\n",
                    "expectedStdout": "bad input",
                    "timeoutMs": 120000,
                    "hint": "Console.WriteLine(\"bad input\") в catch.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l9-s5',
              title: 'Практика: чтение файла с using и nullable',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `ReadFirstLine(string path)`: проверьте путь через `ArgumentException.ThrowIfNullOrWhiteSpace`, откройте файл через `using var` и `StreamReader`, прочитайте строку в `string?` и верните её или `string.Empty`, если файл пуст.',
                starterCode: 'static string ReadFirstLine(string path)\n{\n    // ваш код\n}\n',
                mustInclude: [
                  {
                    pattern: 'ArgumentException\\.ThrowIfNullOrWhiteSpace\\s*\\(\\s*path\\s*\\)',
                    message: 'Проверьте path через ArgumentException.ThrowIfNullOrWhiteSpace',
                  },
                  {
                    pattern: 'using\\s+var\\s+\\w+\\s*=\\s*new\\s+StreamReader\\s*\\(\\s*path\\s*\\)',
                    message: 'Откройте файл через using var и StreamReader',
                  },
                  {
                    pattern: 'string\\?\\s+\\w+\\s*=\\s*\\w+\\.ReadLine\\s*\\(\\s*\\)',
                    message: 'ReadLine возвращает string?, сохраните это в string?',
                  },
                  {
                    pattern: '\\?\\?\\s*string\\.Empty',
                    message: 'Обработайте null через ?? string.Empty',
                  },
                  {
                    pattern: 'return\\s+[^;]+;',
                    message: 'Верните результат',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.Dispose\\s*\\(',
                    message: 'using сделает Dispose сам, не вызывайте его вручную',
                  },
                  {
                    pattern: 'ReadLine\\s*\\(\\s*\\)\\s*!',
                    message: 'Не подавляйте null через !: ReadLine честно возвращает string?',
                  },
                ],
                explanation: 'Решение: `ArgumentException.ThrowIfNullOrWhiteSpace(path); using var reader = new StreamReader(path); string? line = reader.ReadLine(); return line ?? string.Empty;`. Guard проверяет вход до открытия файла. `using var` гарантирует `Dispose` при любом выходе, включая исключение. `ReadLine` возвращает `null` в конце файла, и `??` превращает его в пустую строку без оператора `!`.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'cs-m4',
      title: 'Практика',
      lessons: [
        {
          id: 'cs-l10',
          title: 'Файлы и JSON',
          minutes: 30,
          steps: [
            {
              id: 'cs-l10-s1',
              title: 'Файлы, потоки и пути',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`File` — статический фасад над файловой системой: `ReadAllText`, `WriteAllText`, `Exists`, `Move`. Один вызов открывает и закрывает дескриптор: удобно для небольших файлов и плохо для гигабайтного потока, где нужен `FileStream` с буфером и явным `using`. `FileInfo` кэширует атрибуты на момент создания, а `File` спрашивает ОС каждый раз: после удаления старый `FileInfo.Exists` ещё возвращает `true`. Путь собирайте через `Path.Combine`, а не конкатенацией: разделитель зависит от ОС, а `Path.GetFullPath` нормализует `..`. Файлы рядом с приложением — `AppContext.BaseDirectory`, настройки пользователя — `Environment.SpecialFolder.ApplicationData`. `File.WriteAllText("data/app.json")` бросит `DirectoryNotFoundException`, если каталога нет, поэтому `Directory.CreateDirectory` вызывают заранее. Проверка `File.Exists` перед чтением — гонка (TOCTOU): надёжнее поймать `FileNotFoundException`.',
                },
                {
                  type: 'table',
                  head: [
                    'Инструмент',
                    'Когда выбирать',
                    'Подвох',
                  ],
                  rows: [
                    [
                      '`File.ReadAllText` / `WriteAllText`',
                      'Небольшой файл, простая операция',
                      'Вся строка в памяти; кодировку задают явно',
                    ],
                    [
                      '`FileStream` + `StreamReader`',
                      'Большие файлы, построчное чтение',
                      'Забытый `using` держит дескриптор',
                    ],
                    [
                      '`File.Move(overwrite: true)`',
                      'Атомарная публикация новой версии',
                      'Атомарно только в пределах одной ФС',
                    ],
                    [
                      '`FileShare.Read`',
                      'Параллельные читатели при записи',
                      '`FileShare.None` по умолчанию блокирует всех',
                    ],
                  ],
                  caption: 'Выбор API — это выбор политики доступа',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using System.Text;\n\nvar dir = Path.Combine(AppContext.BaseDirectory, "data");\nDirectory.CreateDirectory(dir);\nvar path = Path.Combine(dir, "app.json");\n\n// атомарная замена: пишем во временный файл, потом переименовываем\nvar tmp = path + ".tmp";\nawait File.WriteAllTextAsync(tmp, payload, new UTF8Encoding(false));\nFile.Move(tmp, path, overwrite: true);\n\n// построчное чтение: файл не загружается в память целиком\nawait using var stream = File.OpenRead(path);\nusing var reader = new StreamReader(stream, Encoding.UTF8);\nwhile (await reader.ReadLineAsync() is { } line)\n    Process(line);\n',
                  caption: 'Запись, атомарная замена и построчное чтение',
                },
                {
                  type: 'note',
                  text: '`StreamReader` умеет определять BOM, а `new UTF8Encoding(false)` при записи BOM не ставит — файл читается одинаково любой программой. `File.ReadAllLines` режет по `\\n`, `\\r\\n` и `\\r`, а `ReadLineAsync` убирает только терминатор: не полагайтесь на `Split(\'\\n\')`. Незакрытый `FileStream` живёт до финализации, и следующий `File.Move` падает с `IOException: file is being used`. Для логов берите `FileMode.Append`.',
                },
              ],
            },
            {
              id: 'cs-l10-s2',
              title: 'System.Text.Json: модели и настройки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`System.Text.Json` входит в рантайм и не тянет внешних зависимостей. Базовая пара — `JsonSerializer.Serialize(obj)` и `Deserialize<T>(json)`; поведение задаёт `JsonSerializerOptions`: `PropertyNamingPolicy = JsonNamingPolicy.CamelCase` даёт `userName` вместо `UserName`, `PropertyNameCaseInsensitive = true` прощает регистр, `WriteIndented` включает отступы. Готовый набор таких настроек — `JsonSerializerDefaults.Web`: его используют ASP.NET Core и Minimal API. Исключения задаются атрибутами: `[JsonPropertyName("user_name")]` фиксирует имя, `[JsonIgnore]` убирает поле. Enum по умолчанию пишется числом, `JsonStringEnumConverter` делает его строкой — контракт переживает переименование констант.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using System.Text.Json;\nusing System.Text.Json.Serialization;\n\npublic sealed record AppConfig(\n    [property: JsonPropertyName("base_url")] string BaseUrl,\n    int RetryCount = 3);\n\nvar options = new JsonSerializerOptions(JsonSerializerDefaults.Web)\n{\n    WriteIndented = true,\n    Converters = { new JsonStringEnumConverter() },\n};\n\nvar json = JsonSerializer.Serialize(new AppConfig("https://api.local"), options);\nvar config = JsonSerializer.Deserialize<AppConfig>(json, options);\n\ntry\n{\n    JsonSerializer.Deserialize<AppConfig>("{\\"retryCount\\": \\"много\\"}", options);\n}\ncatch (JsonException ex)\n{\n    Console.Error.WriteLine($"Ошибка в {ex.Path}: {ex.Message}");\n}\n',
                  caption: 'record как DTO, общий options и диагностика JsonException',
                },
                {
                  type: 'list',
                  items: [
                    'Порядок свойств в JSON задают политика и атрибуты, а не порядок в классе; при чтении он не важен',
                    '`JsonSerializerOptions` потокобезопасен после первого использования: один `static readonly` на приложение, иначе кэш метаданных пересобирается на каждый вызов',
                    '`JsonDocument` и `JsonNode` — для произвольного JSON без DTO: первый только читает, второй правит дерево',
                    '`JsonSerializerContext` с `[JsonSerializable]` включает source generation — нужна для trimming и Native AOT',
                    '`Deserialize<T>` возвращает `null` и для пустого ввода, и для литерала `null`',
                  ],
                },
                {
                  type: 'note',
                  text: 'DTO — не доменная модель: сериализуются публичные свойства, а параметры конструктора сопоставляются с именами свойств, поэтому `record` с `init` подходит идеально. Ссылочная строка может оказаться `null` после десериализации, хотя объявлена non-nullable. `JsonException` содержит `Path`, `LineNumber` и `BytePositionInLine` — выводите их, иначе останется бесполезное «ошибка формата».',
                },
              ],
            },
            {
              id: 'cs-l10-s3',
              title: 'Проверка: настройки System.Text.Json',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте настройки и API `System.Text.Json` с эффектами, которые они дают.',
                pairs: [
                  {
                    left: '`PropertyNamingPolicy = JsonNamingPolicy.CamelCase`',
                    right: 'Свойство `UserName` читается и пишется как `userName`',
                  },
                  {
                    left: '`JsonIgnoreCondition.WhenWritingNull`',
                    right: 'Свойства со значением `null` не попадают в JSON',
                  },
                  {
                    left: '`JsonSerializerContext` + `[JsonSerializable]`',
                    right: 'Source generation: работает при trimming и Native AOT',
                  },
                  {
                    left: '`JsonException.Path`',
                    right: 'Путь до проблемного элемента JSON',
                  },
                  {
                    left: '`JsonDocument.Parse`',
                    right: 'Чтение произвольного JSON без DTO',
                  },
                  {
                    left: '`JsonStringEnumConverter`',
                    right: 'Enum пишется строкой, а не числом',
                  },
                ],
                explanation: 'Политика именования работает и при чтении, и при записи, поэтому одного `CamelCase` хватает, чтобы связать camelCase-JSON с PascalCase-свойствами. `WhenWritingNull` — условие записи, а не разрешение на `null` при чтении. Source generation не использует рефлексию, поэтому переживает trimming и AOT. `JsonException.Path` показывает `$.items[3].price`, что полезнее общего «неверный JSON».',
              },
            },
            {
              id: 'cs-l10-s4',
              title: 'Async-IO и устойчивость к ошибкам',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Асинхронный ввод-вывод не ускоряет диск, но освобождает поток на время ожидания: в приложении с параллельными задачами это заметно. Асинхронность включается флагом `FileOptions.Asynchronous` в `FileStreamOptions` и методами `ReadAsync`, `ReadAllTextAsync`, `DeserializeAsync`. Поток нельзя закрыть до завершения операции: `await using` гарантирует `DisposeAsync` даже при исключении. Отмена — часть контракта: токен пробрасывают в `ReadAsync`, иначе закрытие приложения ждёт окончания чтения. Ошибки делятся на три класса: файла нет (`FileNotFoundException`), нет прав (`UnauthorizedAccessException`), файл занят или повреждён (`IOException`, `JsonException`). Первый класс обычно означает «взять значения по умолчанию», третий — «сообщить и не продолжать с мусором».',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'static async Task<AppConfig> LoadAsync(string path, CancellationToken ct)\n{\n    var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);\n\n    try\n    {\n        await using var stream = new FileStream(path, new FileStreamOptions\n        {\n            Mode = FileMode.Open,\n            Access = FileAccess.Read,\n            Share = FileShare.Read,\n            Options = FileOptions.Asynchronous | FileOptions.SequentialScan,\n        });\n\n        return await JsonSerializer.DeserializeAsync<AppConfig>(stream, options, ct)\n               ?? throw new InvalidDataException($"Пустой конфиг: {path}");\n    }\n    catch (FileNotFoundException) { return AppConfig.Default; }\n    catch (JsonException ex)\n    {\n        throw new InvalidDataException($"Некорректный JSON в {path}, элемент {ex.Path}", ex);\n    }\n}\n',
                  caption: 'Загрузчик: валидный объект или исключение с контекстом',
                },
                {
                  type: 'list',
                  items: [
                    'Ловите конкретные исключения, а не `Exception`: иначе проглотите `OutOfMemoryException` и баги в своём коде',
                    '`IOException` при записи часто транзиентна (файл занят) — помогают 1–3 повтора с нарастающей паузой',
                    'Возврат значений по умолчанию при `FileNotFoundException` — продуктовое решение: логируйте его предупреждением',
                    '`CancellationToken` пробрасывайте во все ожидания, включая `Task.Delay` внутри повторов',
                  ],
                },
                {
                  type: 'note',
                  text: 'Качественный загрузчик либо возвращает валидный объект, либо бросает исключение с контекстом: полупустой конфиг хуже падения — приложение стартует и ломается позже. Проверяйте `null` после `DeserializeAsync` (пустой файл даёт `null`) и валидируйте обязательные поля. Для записи — схема «временный файл → `File.Move(overwrite: true)`»: читатель увидит либо старую, либо новую версию, но не половину.',
                },
              ],
            },
            {
              id: 'cs-l10-s5',
              title: 'Практика: асинхронная загрузка JSON-конфига',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `LoadAsync`: прочитайте JSON через `File.ReadAllTextAsync`, десериализуйте в `AppConfig` с camelCase и верните значения по умолчанию, если файла нет. Токен отмены пробросьте в чтение.',
                starterCode: 'using System.Text.Json;\n\npublic sealed record AppConfig(string BaseUrl, int RetryCount);\n\npublic static class ConfigLoader\n{\n    public static async Task<AppConfig> LoadAsync(string path, CancellationToken ct)\n    {\n        // TODO: прочитать файл, десериализовать, обработать FileNotFoundException\n    }\n}\n',
                placeholder: 'await File.ReadAllTextAsync(path, ct) ...',
                mustInclude: [
                  {
                    pattern: 'File\\.ReadAllTextAsync',
                    message: 'Читайте файл через File.ReadAllTextAsync',
                  },
                  {
                    pattern: 'JsonSerializer\\.Deserialize<AppConfig>',
                    message: 'Десериализуйте через JsonSerializer.Deserialize<AppConfig>',
                  },
                  {
                    pattern: 'catch\\s*\\(\\s*FileNotFoundException',
                    message: 'Отсутствие файла обработайте через catch (FileNotFoundException)',
                  },
                  {
                    pattern: 'JsonNamingPolicy\\.CamelCase',
                    message: 'Включите camelCase через JsonNamingPolicy.CamelCase',
                  },
                  {
                    pattern: 'CancellationToken|\\bct\\b',
                    message: 'Передайте токен отмены в асинхронный вызов',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.Result\\b|\\.Wait\\(\\)',
                    message: 'Не блокируйте поток через .Result или .Wait()',
                  },
                  {
                    pattern: 'catch\\s*\\(\\s*Exception',
                    message: 'Не ловите все исключения подряд — только ожидаемые',
                  },
                ],
                explanation: 'Каркас ответа: `var json = await File.ReadAllTextAsync(path, ct);` в `try`, затем `JsonSerializer.Deserialize<AppConfig>(json, options)` с `PropertyNamingPolicy = JsonNamingPolicy.CamelCase`, `catch (FileNotFoundException) { return AppConfig.Default; }`. Пустой файл даёт `null` — это отдельный случай: превращайте его в `InvalidDataException`, а не в `NullReferenceException` позже. `.Result` и `.Wait()` запрещены: они занимают поток пула.',
              },
            },
          ],
        },
        {
          id: 'cs-l11',
          title: 'async/await и Task',
          minutes: 30,
          steps: [
            {
              id: 'cs-l11-s1',
              title: 'Task, Task<T> и асинхронные методы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`Task` — обещание завершения, а не поток. Асинхронный метод компилятор превращает в конечный автомат: код до первого незавершённого `await` идёт синхронно в вызывающем потоке, остальное — continuation. Следствия: `async` не создаёт поток и не ускоряет CPU-работу, а `Task` начинает работу сразу при вызове — `Task.Delay(1000)` тикает, даже если его никто не ждёт. `Task` — без результата, `Task<T>` — с результатом, `ValueTask<T>` — для горячих путей с частым синхронным завершением (ожидать один раз, нельзя хранить в поле). `async void` допустим только в обработчиках событий: его исключение не поймать вызывающему, оно уходит в `SynchronizationContext` и роняет процесс. `TaskCompletionSource<T>` — мост от колбэков к `await`.',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    'Что означает',
                    'Когда использовать',
                  ],
                  rows: [
                    [
                      '`Task`',
                      'Операция без результата',
                      'Публичный `Task SaveAsync()`',
                    ],
                    [
                      '`Task<T>`',
                      'Операция с результатом',
                      '`Task<AppConfig> LoadAsync()`',
                    ],
                    [
                      '`ValueTask<T>`',
                      'Частое синхронное завершение',
                      'Горячие пути, не поля и не кэши',
                    ],
                    [
                      '`async void`',
                      'Результат не наблюдается',
                      'Только обработчики событий UI',
                    ],
                    [
                      '`TaskCompletionSource<T>`',
                      'Завершением управляет ваш код',
                      'Мост от колбэка к `await`',
                    ],
                  ],
                  caption: 'Пять форм одного обещания',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: '// участок до первого незавершённого await идёт синхронно\npublic static async Task<int> CountLinesAsync(string path, CancellationToken ct)\n{\n    var count = 0;\n    await using var stream = File.OpenRead(path);\n    using var reader = new StreamReader(stream);\n\n    while (await reader.ReadLineAsync(ct) is not null)\n        count++;\n\n    return count;      // Task<int> завершается здесь\n}\n\n// Task.Run — только для CPU-bound работы\nvar total = await Task.Run(() => HeavyCpuWork(data), ct);\n',
                  caption: 'Где здесь поток, а где просто состояние',
                },
                {
                  type: 'note',
                  text: '`await` не блокирует поток: он подписывается на завершение и возвращает управление вызывающему, поэтому после `await` нельзя рассчитывать на `Thread.CurrentThread`. Метод без единого `await` даёт CS1998 — чаще всего он должен быть синхронным и возвращать `Task.FromResult`. `Task` хранит исключение, а не бросает его: если task никто не ожидает, ошибка останется незамеченной. Для «запустил и забыл» делайте обёртку с логированием внутри.',
                },
              ],
            },
            {
              id: 'cs-l11-s2',
              title: 'Исключения, отмена и WhenAll',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`await` разворачивает результат и пробрасывает исходное исключение: `AggregateException` виден только у `task.Exception` или `Task.WaitAll`. `Task.WhenAll` ждёт все задачи и после их завершения бросает первое исключение, остальные доступны через `task.Exception.InnerExceptions` — если нужны все ошибки, обходите задачи после `catch`. Отмена кооперативная: `CancellationToken` передаётся в операции, которые его проверяют, а `Cancel()` лишь выставляет флаг. `CancelAfter` даёт таймаут, `CreateLinkedTokenSource` объединяет внешний токен с локальным. Различайте отмену по инициативе приложения и по таймауту: `cts.IsCancellationRequested` и `token.IsCancellationRequested` отвечают на разные вопросы.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using var cts = CancellationTokenSource.CreateLinkedTokenSource(requestAborted);\ncts.CancelAfter(TimeSpan.FromSeconds(10));\n\nvar tasks = ids.Select(id => LoadAsync(id, cts.Token)).ToArray();\ntry\n{\n    return await Task.WhenAll(tasks);\n}\ncatch (OperationCanceledException) when (cts.IsCancellationRequested)\n{\n    logger.LogWarning("Загрузка отменена или не уложилась в таймаут");\n    throw;\n}\ncatch\n{\n    foreach (var failure in tasks.Where(t => t.IsFaulted).Select(t => t.Exception!.InnerException))\n        logger.LogError(failure, "Элемент не загружен");\n    throw;\n}\n',
                  caption: 'Таймаут, отмена и сбор всех ошибок пакета',
                },
                {
                  type: 'list',
                  items: [
                    '`Task.WhenAll` не останавливает остальные задачи при первом падении — они выполнятся, результат собирайте явно',
                    '`Task.WhenAny` возвращает первую завершившуюся задачу, и его самого нужно ожидать: `await await Task.WhenAny(...)`',
                    'Не глотайте `OperationCanceledException`: по нему вызывающий отличает отмену от ошибки',
                    'Токен передавайте последним параметром и по умолчанию `default`, а не `CancellationToken.None` внутри метода',
                    '`await Task.Delay(ts, ct)` вместо `Thread.Sleep`: второй блокирует поток и не отменяется',
                  ],
                },
                {
                  type: 'note',
                  text: '`WhenAll` не ограничивает параллелизм: тысяча задач разом — это тысяча сокетов и перегрузка чужого API, для массовых операций берите `Parallel.ForEachAsync` с `MaxDegreeOfParallelism` или `SemaphoreSlim`. Исключения задач, которые никто не ожидал, теряются. `TaskCanceledException` наследует `OperationCanceledException`, поэтому в `HttpClient` он означает и таймаут, и отмену: проверяйте `ct.IsCancellationRequested`.',
                },
              ],
            },
            {
              id: 'cs-l11-s3',
              title: 'Проверка: загрузка с таймаутом и отменой',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Упорядочьте шаги загрузки набора элементов с общим таймаутом так, чтобы отмена и исключения обрабатывались корректно.',
                items: [
                  '`catch (OperationCanceledException) when (cts.IsCancellationRequested) { log("таймаут"); }`',
                  '`var tasks = ids.Select(id => GetAsync(id, cts.Token)).ToArray()`',
                  '`using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(8))`',
                  '`finally { cts.Cancel(); }`',
                  '`try { var pages = await Task.WhenAll(tasks); }`',
                ],
                correct: [
                  '`using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(8))`',
                  '`var tasks = ids.Select(id => GetAsync(id, cts.Token)).ToArray()`',
                  '`try { var pages = await Task.WhenAll(tasks); }`',
                  '`catch (OperationCanceledException) when (cts.IsCancellationRequested) { log("таймаут"); }`',
                  '`finally { cts.Cancel(); }`',
                ],
                explanation: 'Источник отмены создаётся до запуска задач и живёт в `using`, чтобы освободить таймер. Все задачи получают один и тот же токен, ожидание идёт через `WhenAll`, а отмена обрабатывается `catch` с фильтром по `IsCancellationRequested` — иначе поймаете и чужие отмены. `finally` отменяет оставшиеся задачи при досрочном выходе, а повторный `Cancel()` безопасен. Без `finally` «висящие» запросы продолжат работать после возврата.',
              },
            },
            {
              id: 'cs-l11-s4',
              title: 'Deadlock-ловушки и ConfigureAwait',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Самый частый продакшн-дедлок — синхронное ожидание асинхронного кода: `LoadAsync().Result` в потоке с `SynchronizationContext` (WPF, WinForms, legacy ASP.NET). Поток блокируется и ждёт continuation, а continuation запланирован в тот же поток — взаимная блокировка. Лечение — «async растягивается вверх»: метод становится `async Task`, блокирующего ожидания нет ни на одном уровне. В библиотечном коде добавляют `ConfigureAwait(false)`: continuation идёт в пул потоков, и дедлок невозможен. `GetAwaiter().GetResult()` чуть лучше `.Result` — не оборачивает исключение в `AggregateException`, — но тоже блокирует. В консоли и ASP.NET Core классического дедлока нет, однако `.Result` съедает поток пула: под нагрузкой это истощение потоков.',
                },
                {
                  type: 'table',
                  head: [
                    'Ловушка',
                    'Почему плохо',
                    'Замена',
                  ],
                  rows: [
                    [
                      '`.Result`, `.Wait()`',
                      'Блокирует поток, риск дедлока',
                      '`await` до самого верха цепочки',
                    ],
                    [
                      '`async void`',
                      'Исключение не наблюдаемо',
                      '`async Task` и явное `await`',
                    ],
                    [
                      '`Thread.Sleep`',
                      'Держит поток, отмена не работает',
                      '`await Task.Delay(ts, ct)`',
                    ],
                    [
                      '`lock` вокруг `await`',
                      '`lock` нельзя удерживать через `await`',
                      '`SemaphoreSlim.WaitAsync`',
                    ],
                    [
                      '`Task.Run` в библиотеке',
                      'Лишний поток, потеря контекста',
                      'Честный async-метод',
                    ],
                    [
                      '`ConfigureAwait(false)` в UI',
                      'Продолжение не в потоке интерфейса',
                      'Только в библиотеках',
                    ],
                  ],
                  caption: 'Ловушка → цена → замена',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: '// ПЛОХО: блокирует поток и ждёт continuation, которому нужен тот же поток\nvar json = LoadAsync(path).Result;\n\n// ХОРОШО: async растягивается до самого верха цепочки вызовов\nvar json = await LoadAsync(path);\n\n// Библиотечный код: не захватываем контекст вызывающего\nvar data = await stream.ReadAsync(buffer, ct).ConfigureAwait(false);\n\n// Массовая обработка: ограниченный параллелизм вместо тысяч задач\nawait Parallel.ForEachAsync(urls, new ParallelOptions\n{\n    MaxDegreeOfParallelism = 8,\n    CancellationToken = ct,\n}, async (url, token) => await SaveAsync(await GetAsync(url, token)));\n',
                  caption: 'Четыре привычки, которые убирают большинство дедлоков',
                },
                {
                  type: 'note',
                  text: '`ConfigureAwait(false)` нужен в библиотеках и общем коде, а не в приложении: обработчик UI-события с ним вернётся не в UI-поток, и обращение к контролам упадёт. `IAsyncEnumerable<T>` с `await foreach` — аналог `WhenAll` для потоковой обработки: элементы приходят по одному, память не растёт. Верхний уровень приложения — `static async Task Main`: рантайм сам синхронно ждёт задачу, поэтому внутри `Main` блокировать нечего.',
                },
              
              ],
            },
            {
              id: 'cs-l11-s5',
              title: 'Практика: параллельная загрузка с отменой',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `LoadAllAsync`: параллельно загрузите элементы через `LoadOneAsync`, дождитесь их через `Task.WhenAll`, поддержите отмену и обработайте её отдельно от прочих ошибок. Порядок результатов должен совпадать с порядком идентификаторов.',
                starterCode: 'public static class Loader\n{\n    public static async Task<string[]> LoadAllAsync(IEnumerable<int> ids, CancellationToken ct)\n    {\n        // TODO: параллельный запуск, Task.WhenAll, обработка OperationCanceledException\n    }\n\n    // Уже реализовано: имитация сетевого вызова\n    private static async Task<string> LoadOneAsync(int id, CancellationToken ct)\n    {\n        await Task.Delay(50, ct);\n        return $"item-{id}";\n    }\n}\n',
                placeholder: 'var tasks = ids.Select(id => LoadOneAsync(id, ct)).ToArray();',
                mustInclude: [
                  {
                    pattern: 'Task\\.WhenAll',
                    message: 'Дождитесь всех задач через Task.WhenAll',
                  },
                  {
                    pattern: 'catch\\s*\\(\\s*OperationCanceledException',
                    message: 'Обработайте отмену через catch (OperationCanceledException)',
                  },
                  {
                    pattern: 'CancellationToken',
                    message: 'Пробросьте токен отмены в задачи',
                  },
                  {
                    pattern: 'Select\\(\\s*id\\s*=>',
                    message: 'Запустите задачи через Select по идентификаторам',
                  },
                  {
                    pattern: 'await\\s+Task\\.WhenAll',
                    message: 'Именно await Task.WhenAll, а не WhenAny',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.Result\\b|\\.Wait\\(\\)',
                    message: 'Не блокируйте поток через .Result или .Wait()',
                  },
                  {
                    pattern: 'async\\s+void',
                    message: 'Не используйте async void',
                  },
                  {
                    pattern: 'Thread\\.Sleep',
                    message: 'Не блокируйте поток через Thread.Sleep',
                  },
                ],
                explanation: 'Каркас ответа: `var tasks = ids.Select(id => LoadOneAsync(id, ct)).ToArray();`, затем `return await Task.WhenAll(tasks);` в `try`, а в `catch (OperationCanceledException) when (ct.IsCancellationRequested)` — логирование и `throw`. `WhenAll` возвращает результаты в порядке задач, то есть в порядке исходных `id`. Он бросает первое исключение, но остальные задачи выполнятся, поэтому повторный запуск должен быть идемпотентным. Если элементы нужны по мере готовности, берите `Task.WhenAny` в цикле.',
              },
            },
          ],
        },
        {
          id: 'cs-l12',
          title: 'Мини-проект: консольное приложение',
          minutes: 40,
          steps: [
            {
              id: 'cs-l12-s1',
              title: 'Структура решения и слои',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Консольное приложение на .NET 10 — проект SDK-стиля: `.csproj` с `TargetFramework` `net10.0`, `<Nullable>enable</Nullable>`, `<ImplicitUsings>enable</ImplicitUsings>`. Решение (`dotnet new sln`) объединяет проекты и даёт единые команды `dotnet build/test/run`; связи между проектами — `ProjectReference`. Минимальная раскладка: `Cli` — вход и разбор аргументов, `Core` — модели и правила без ввода-вывода, `Infrastructure` — файлы, JSON, HTTP. Зависимости направлены внутрь: `Cli` знает про `Core` и `Infrastructure`, а `Core` ничего о них не знает. Чистый `Core` тестируется без диска и сети, а подмена хранилища на фейк занимает одну строку. Общие свойства компилятора выносят в `Directory.Build.props`, иначе настройки разъезжаются по проектам.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  code: 'Checkout/\n├── Checkout.sln\n├── Directory.Build.props        # net10.0, nullable, warnings-as-errors для всех проектов\n├── src/\n│   ├── Checkout.Core/           # модели и правила, без IO\n│   │   └── Order.cs\n│   ├── Checkout.Infrastructure/ # JSON, файлы, HTTP\n│   │   └── JsonOrderStore.cs\n│   └── Checkout.Cli/            # вход: аргументы, DI, вывод\n│       ├── Program.cs\n│       └── appsettings.json\n└── tests/\n    └── Checkout.Tests/          # xUnit, ссылается только на Core\n',
                  caption: 'Раскладка, которая переживает рост проекта',
                },
                {
                  type: 'list',
                  items: [
                    '`dotnet new sln -n Checkout` и `dotnet new console -o src/Checkout.Cli` — каркас собирается за минуту',
                    '`dotnet add src/Checkout.Cli reference src/Checkout.Core` — явная ссылка, без неё `using` не скомпилируется',
                    '`Core` не должен ссылаться на `Infrastructure`, иначе тесты потребуют файловой системы',
                    '`Directory.Build.props` действует на все проекты ниже по дереву — место для `TreatWarningsAsErrors`',
                    'Правило проверки: если в `Core` встречается `Console.` или `File.`, это утечка слоя',
                  ],
                },
                {
                  type: 'note',
                  text: '«Один проект — тоже нормально»: для учебного мини-проекта три проекта могут быть избыточны. Даже внутри одного проекта разделяйте папки по слоям и следите за направлением зависимостей. Практический минимум для сдачи — не число проектов, а тестируемость: бизнес-логика должна вызываться без запуска приложения. Ещё две вещи экономят время на ревью: единый `namespace` и отсутствие `static`-состояния.',
                },
              ],
            },
            {
              id: 'cs-l12-s2',
              title: 'DI, конфигурация и Generic Host',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Generic Host (`Microsoft.Extensions.Hosting`) — стандартный способ собрать конфигурацию, DI и логирование в консольном приложении. `Host.CreateApplicationBuilder(args)` создаёт билдер с `IConfiguration`, где источники уже упорядочены: `appsettings.json` → `appsettings.{Environment}.json` → переменные окружения → аргументы командной строки. Побеждает последний источник, поэтому секреты кладут в переменные окружения. Сервисы регистрируются в `builder.Services`: `AddSingleton` — один экземпляр на приложение, `AddTransient` — новый на каждое разрешение, `AddScoped` — на scope (в консоли без явного scope ведёт себя как singleton). Конфигурация связывается с типом через `Configure<T>` и читается как `IOptions<T>`; `ValidateOnStart` превращает ошибку конфига в падение на старте, а не в `NullReferenceException` посреди работы.',
                },
                {
                  type: 'mermaid',
                  code: 'graph TD\n    A["args"] --> C["IConfiguration"]\n    B["appsettings.json"] --> C\n    E["appsettings.Production.json"] --> C\n    F["CHECKOUT_* env"] --> C\n    C --> O["IOptions&lt;AppConfig&gt;"]\n    O --> S["OrderService"]\n    R["IOrderStore → JsonOrderStore"] --> S\n    S --> P["Program.cs: вывод и код возврата"]',
                  caption: 'Источники конфигурации и DI сходятся в одной точке',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using Microsoft.Extensions.Configuration;\nusing Microsoft.Extensions.DependencyInjection;\nusing Microsoft.Extensions.Hosting;\n\nvar builder = Host.CreateApplicationBuilder(args);\nbuilder.Configuration.AddEnvironmentVariables(prefix: "CHECKOUT_");\n\nbuilder.Services.Configure<AppConfig>(builder.Configuration.GetSection("Checkout"));\nbuilder.Services.AddSingleton<IOrderStore, JsonOrderStore>();\nbuilder.Services.AddTransient<OrderService>();\n\nusing var host = builder.Build();\nvar service = host.Services.GetRequiredService<OrderService>();\n\nreturn await service.RunAsync(args);\n',
                  caption: 'Program.cs: сборка хоста, регистрация сервисов, запуск',
                },
                {
                  type: 'note',
                  text: '`IOptions<T>` — снимок, прочитанный один раз; `IOptionsSnapshot<T>` перечитывает на каждый scope, а `IOptionsMonitor<T>` уведомляет об изменениях, если источник умеет `reloadOnChange` (json-файлы умеют). Не читайте `Configuration["..."]` по всему коду: строковые ключи не проверяет компилятор. `dotnet run` ищет `appsettings.json` в рабочем каталоге, а `EnvironmentName` по умолчанию `Production`, если не задан `DOTNET_ENVIRONMENT`.',
                },
              ],
            },
            {
              id: 'cs-l12-s3',
              title: 'Проверка: DI и конфигурация',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про времена жизни в DI и приоритет источников конфигурации в консольном приложении на Generic Host?',
                options: [
                  {
                    id: 'a',
                    text: 'Singleton создаётся один раз и должен быть потокобезопасным',
                  },
                  {
                    id: 'b',
                    text: 'Scoped без явного scope в консольном приложении ведёт себя как Singleton',
                  },
                  {
                    id: 'c',
                    text: 'Transient — новый экземпляр на каждое разрешение зависимости',
                  },
                  {
                    id: 'd',
                    text: 'Значения из `appsettings.json` перекрывают переменные окружения',
                  },
                  {
                    id: 'e',
                    text: '`IOptions<T>` перечитывает конфигурацию при каждом обращении',
                  },
                  {
                    id: 'f',
                    text: 'Порядок: `appsettings.json` → `appsettings.{Env}.json` → env → аргументы',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'c',
                  'f',
                ],
                partial: true,
                explanation: 'Singleton живёт всё приложение, поэтому его поля должны быть потокобезопасными. В консоли без `CreateScope()` все разрешения идут из корневого scope, где scoped-сервис фактически один — но опираться на это не стоит. Переменные окружения перекрывают `appsettings.json`, аргументы командной строки перекрывают всё: так один образ запускают в разных средах. `IOptions<T>` — singleton-снимок; для перечитывания нужны `IOptionsSnapshot<T>` или `IOptionsMonitor<T>`.',
              },
            },
            {
              id: 'cs-l12-s4',
              title: 'Тесты, запуск и чек-лист сдачи',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тесты консольного приложения пишутся против `Core`, а не против `Main`: вход с аргументами и `Console` — тонкая оболочка, её достаточно проверить ручным прогоном. Структура — Arrange-Act-Assert тремя блоками, имя теста описывает поведение (`LoadAsync_MissingFile_ReturnsDefaults`). Внешние зависимости подменяются интерфейсом: `IOrderStore` в тесте реализуется фейком в памяти, поэтому тест не трогает диск. Запуск: `dotnet test` собирает и выполняет найденные тесты; в CI после отдельного `restore` добавляйте `-c Release --no-restore`. `dotnet run --project src/Checkout.Cli -- --file data/orders.json` — двойной дефис отделяет аргументы приложения от аргументов `dotnet`. Код возврата — часть контракта: 0 / 1 / 2, именно его проверяют CI и shell-обёртки.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using Xunit;\n\npublic sealed class JsonOrderStoreTests\n{\n    [Fact]\n    public async Task LoadAsync_MissingFile_ReturnsEmptyList()\n    {\n        var path = Path.Combine(Path.GetTempPath(), Guid.NewGuid() + ".json");\n        var store = new JsonOrderStore(path);\n\n        var orders = await store.LoadAsync(CancellationToken.None);\n\n        Assert.Empty(orders);\n    }\n\n    [Fact]\n    public void Parse_BrokenJson_ThrowsInvalidDataException()\n    {\n        var ex = Assert.Throws<InvalidDataException>(() => OrderJson.Parse("{ broken"));\n\n        Assert.Contains("JSON", ex.Message);\n    }\n}\n',
                  caption: 'xUnit: один тест на async-поведение, один на ошибку формата',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: 'dotnet new xunit -o tests/Checkout.Tests\ndotnet add tests/Checkout.Tests reference src/Checkout.Core\ndotnet restore\ndotnet test -c Release --no-restore --nologo\ndotnet run --project src/Checkout.Cli -- --file data/orders.json --dry-run\ngit status --porcelain        # bin/ и obj/ не должны попасть в коммит\n',
                  caption: 'Команды, которые повторяют CI и ревьюер',
                },
                {
                  type: 'list',
                  items: [
                    '`dotnet build -warnaserror` проходит без предупреждений',
                    '`dotnet test` зелёный, тесты не зависят от сети и диска',
                    '`appsettings.json` с примером значений в репозитории, реальные секреты — в переменных окружения',
                    '`README.md`: как запустить, какие аргументы, что считается успехом',
                    '`.gitignore` исключает `bin/`, `obj/`, `*.user` и локальные файлы данных',
                    'Код возврата отражает результат: 0 / 1 / 2, ошибки идут в stderr',
                    'Ctrl+C обработан: `Console.CancelKeyPress` выставляет `cts.Cancel()`',
                  ],
                },

              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Разберите JSON {\"a\":2,\"b\":3} через System.Text.Json и напечатайте сумму значений. Ожидается 5.",
                    "starterCode": "using System;\nusing System.Text.Json;\n\nvar doc = JsonDocument.Parse(\"{\\\"a\\\":2,\\\"b\\\":3}\");\nint sum = 0;\n// просуммируйте значения свойств\nConsole.WriteLine(sum);\n",
                    "solution": "using System;\nusing System.Text.Json;\n\nvar doc = JsonDocument.Parse(\"{\\\"a\\\":2,\\\"b\\\":3}\");\nint sum = 0;\nforeach (var property in doc.RootElement.EnumerateObject())\n{\n    sum += property.Value.GetInt32();\n}\nConsole.WriteLine(sum);\n",
                    "expectedStdout": "5",
                    "timeoutMs": 120000,
                    "hint": "EnumerateObject() и GetInt32().",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ,
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Из строки {\"a\":2,\"b\":3} извлеките числа и напечатайте сумму. Ожидается 5.",
                    "starterCode": "var raw = \"{\\\"a\\\":2,\\\"b\\\":3}\";\nint sum = 0;\nforeach (var part in raw.Trim('{', '}').Split(','))\n{\n    // возьмите часть после : и прибавьте число\n}\nConsole.WriteLine(sum);\n",
                    "solution": "var raw = \"{\\\"a\\\":2,\\\"b\\\":3}\";\nint sum = 0;\nforeach (var part in raw.Trim('{', '}').Split(','))\n{\n    sum += int.Parse(part.Split(':')[1]);\n}\nConsole.WriteLine(sum);\n",
                    "expectedStdout": "5",
                    "timeoutMs": 120000,
                    "hint": "part.Split(':')[1] и int.Parse.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'cs-l12-s5',
              title: 'Практика: xUnit-тест на загрузчик конфига',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите два xUnit-теста для `ConfigLoader`: успешная десериализация camelCase-JSON в `AppConfig` и `InvalidDataException` на повреждённом JSON. Используйте `[Fact]`, настоящий `JsonSerializer` и утверждения `Assert`.',
                starterCode: 'using System.Text.Json;\nusing Xunit;\n\npublic sealed record AppConfig(string BaseUrl, int RetryCount);\n\npublic static class ConfigLoader\n{\n    public static AppConfig Parse(string json) =>\n        JsonSerializer.Deserialize<AppConfig>(json, new JsonSerializerOptions\n        {\n            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,\n        }) ?? throw new InvalidDataException("Пустой конфиг");\n}\n\npublic sealed class ConfigLoaderTests\n{\n    // TODO: тест на успешный разбор и тест на битый JSON\n}\n',
                placeholder: '[Fact]\npublic void Parse_CamelCase_ReturnsConfig() { ... }',
                mustInclude: [
                  {
                    pattern: '\\[Fact\\]',
                    message: 'Каждый тест помечается атрибутом [Fact]',
                  },
                  {
                    pattern: 'using\\s+Xunit',
                    message: 'Нужен using Xunit',
                  },
                  {
                    pattern: 'ConfigLoader\\.Parse',
                    message: 'Тесты должны вызывать ConfigLoader.Parse',
                  },
                  {
                    pattern: 'Assert\\.Throws<InvalidDataException>',
                    message: 'Ожидаемое исключение проверяйте через Assert.Throws<InvalidDataException>',
                  },
                  {
                    pattern: 'Assert\\.(Equal|Empty|True|Contains|NotNull)',
                    message: 'Проверьте результат одним из Assert-методов',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.Result\\b',
                    message: 'Не блокируйте поток через .Result',
                  },
                  {
                    pattern: 'Thread\\.Sleep',
                    message: 'Не добавляйте Thread.Sleep в тест',
                  },
                ],
                explanation: 'Рабочая пара тестов: `var config = ConfigLoader.Parse("{\\"baseUrl\\":\\"https://api\\"}");` и `Assert.Equal("https://api", config.BaseUrl);` — так проверяется, что camelCase сопоставляется со свойствами. Второй: `Assert.Throws<InvalidDataException>(() => ConfigLoader.Parse("{ broken"));`. Точность типа важна: `Assert.Throws<Exception>` пройдёт и на `NullReferenceException`, замаскировав баг. Если тесту нужен файл, создавайте его в `Path.GetTempPath()` и удаляйте в `finally`.',
              },
            },
          ],
        },
      ],
    },
  ],
};


