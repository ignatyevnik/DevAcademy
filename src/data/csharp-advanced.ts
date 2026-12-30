import type { Course } from './types';

export const csharpAdvancedCourse: Course = {
  slug: 'csharp-advanced',
  title: 'C#: продвинуто',
  subtitle: 'Generics, EF Core, ASP.NET Core, тесты и деплой',
  description: 'Продвинутый C#: generics и variance, delegates/events, async streams, EF Core и миграции, LINQ to Entities, minimal API и DI, middleware и auth, xUnit-тесты, фоновые сервисы, Docker и наблюдаемость.',
  level: 'Средний',
  tags: [
    'C#',
    '.NET',
    'ASP.NET Core',
    'EF Core',
    'Backend',
  ],
  accent: '#512BD4',
  icon: 'csharp',
  outcomes: [
    'Применять generics, variance и delegates осознанно',
    'Строить слой данных на EF Core с миграциями',
    'Проектировать minimal API с DI и валидацией',
    'Настраивать auth и обработку ошибок',
    'Писать unit/integration тесты на xUnit',
    'Использовать фоновые сервисы и async streams',
    'Собирать Docker-образ и деплоить сервис',
    'Наблюдать приложение: логи, метрики, health checks',
  ],
  requirements: [
    'C#: основы',
    'SQL и реляционные БД',
    'HTTP и REST',
    'Желательно: Docker и CI/CD',
  ],
  modules: [
    {
      id: 'csa-m1',
      title: 'Продвинутый C#',
      lessons: [
        {
          id: 'csa-l1',
          title: 'Generics и variance',
          minutes: 30,
          steps: [
            {
              id: 'csa-l1-s1',
              title: 'Generics и ограничения: контракт вместо магии',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Generics в .NET — это не шаблоны C++ и не стирание типов, как в Java. Компилятор записывает тип-аргумент в метаданные, а JIT создаёт отдельную машинную версию метода для каждого значимого типа (`List<int>`, `List<Guid>`) и переиспользует одну версию для всех ссылочных. Отсюда практические следствия: структуры внутри generic-коллекций не упаковываются, а ограничения `where` дают JIT-у знание о типе — без них он не сможет ни вызвать метод, ни создать экземпляр. Ограничение — часть публичного контракта: компилятор проверяет его на стороне вызывающего и открывает внутри метода только разрешённые операции, поэтому `where` стоит воспринимать как документацию, которую невозможно нарушить.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public static class ObjectStore\n{\n    // TKey не может быть null — это требование словаря;\n    // TValue создаётся через new() — компилятор должен знать конструктор.\n    public static TValue GetOrAdd<TKey, TValue>(\n        IDictionary<TKey, TValue> items,\n        TKey key)\n        where TKey : notnull\n        where TValue : class, new()\n    {\n        if (items.TryGetValue(key, out var existing))\n            return existing;\n\n        var created = new TValue();\n        items[key] = created;\n        return created;\n    }\n}\n\n// типы выводятся из аргументов, ограничения проверяются здесь\nvar cache = new Dictionary<string, Session>();\nvar session = ObjectStore.GetOrAdd(cache, "user-42");',
                  caption: 'Ограничения проверяются в точке вызова, а не в рантайме',
                },
                {
                  type: 'list',
                  items: [
                    '`where T : class` — ссылочный тип; `class?` разрешает null, без него nullable-анализ считает T не-null.',
                    '`where T : struct` — значимый тип, но не `Nullable<T>`; связка `struct, Enum` сужает до перечислений.',
                    '`where T : new()` — открытый конструктор без параметров; требует конкретного типа, не абстракции.',
                    '`where T : notnull` — запрещает null-аргумент; критично для ключей словаря, кэшей и индексов.',
                    '`where T : unmanaged` — структура без ссылочных полей: interop, `sizeof`, `stackalloc`.',
                    '`where T : IComparable<T>` — интерфейс или базовый класс; порядок: primary-ограничение, затем интерфейсы, `new()` последним.',
                  ],
                },
                {
                  type: 'note',
                  text: '`default(T)` при ограничении `notnull` — это `null` для ссылочных типов, и компилятор предупредит о возможном null. Если API допускает отсутствие значения, верните `T?` и задокументируйте это; оператор `default!` лишь подавляет предупреждение и переносит NullReferenceException в рантайм.',
                },
              ],
            },
            {
              id: 'csa-l1-s2',
              title: 'Variance: out, in и правила совместимости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Вариантность — это правило, по которому `IEnumerable<string>` можно передать туда, где ждут `IEnumerable<object>`. Работает она только для интерфейсов и делегатов с явно помеченными параметрами: `out T` разрешает T в позиции результата (ковариантность), `in T` — только в позиции аргумента (контравариантность). Классы не вариантны никогда: `List<string>` не является `List<object>`, и это защищает от записи чужого типа. Массивы — исключение из безопасности: `string[]` приводится к `object[]`, но попытка положить туда `object` падает с `ArrayTypeMismatchException` в рантайме, поэтому ковариантные массивы в новых API лучше не отдавать.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'IEnumerable<string> names = new List<string> { "ann", "bob" };\nIEnumerable<object> objects = names;              // out T: ковариантность\n\nIComparer<object> byText = Comparer<object>.Create(\n    (a, b) => string.CompareOrdinal(a.ToString(), b.ToString()));\nIComparer<string> stringComparer = byText;        // in T: контравариантность\n\nstatic object Describe(string value) => value;\nFunc<object, string> format = o => o.ToString() ?? "";\nFunc<string, object> widen = format;               // Func<in T, out TResult>: обе позиции\n\n// List<object> list = new List<string>();         // нельзя: инвариантность\n// IEnumerable<object> boxed = new List<int>();     // нельзя: значимый тип не вариантн',
                  caption: 'Одна и та же подпись, разные направления совместимости',
                },
                {
                  type: 'mermaid',
                  code: 'graph LR\n  A["IEnumerable string"] -->|"out T: string → object"| B["IEnumerable object"]\n  C["IComparer object"] -->|"in T: object → string"| D["IComparer string"]\n  E["Func object,string"] -->|"in T + out TResult"| F["Func string,object"]',
                  caption: 'Направление стрелки — направление разрешённого преобразования',
                },
                {
                  type: 'note',
                  text: 'Вариантность не работает для значимых типов: `IEnumerable<int>` не приводится к `IEnumerable<object>`, потому что преобразование потребовало бы упаковки. `in`/`out` нельзя ставить на классы, структуры и параметры с `ref`/`out`. Если сомневаетесь, возвращайте из API `IEnumerable<T>` или `IReadOnlyList<T>`: они ковариантны по T и не дают вызывающему менять коллекцию.',
                },
              ],
            },
            {
              id: 'csa-l1-s3',
              title: 'Проверка: вариантность',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте generic-тип и вид вариантности его параметра T.',
                pairs: [
                  {
                    left: '`IEnumerable<out T>`',
                    right: 'Ковариантность: T только возвращается',
                  },
                  {
                    left: '`IComparer<in T>`',
                    right: 'Контравариантность: T только принимается',
                  },
                  {
                    left: '`Action<in T>`',
                    right: 'Контравариантность: T только на вход',
                  },
                  {
                    left: '`Func<in T, out TResult>`',
                    right: 'T контравариантен, TResult ковариантен',
                  },
                  {
                    left: '`List<T>`',
                    right: 'Инвариантность: T и на вход, и на выход',
                  },
                ],
                explanation: '`out` разрешает подставить более производный тип вместо базового: `IEnumerable<string>` превращается в `IEnumerable<object>`, потому что элементы только читаются. `in` работает наоборот: `IComparer<object>` годится там, где нужен `IComparer<string>`, ведь он умеет сравнивать любые объекты. `List<T>` меняет T в обе стороны (`Add`, индексатор), поэтому инвариантен, а `Func` совмещает обе позиции и потому вариантность применяется к каждой из них независимо.',
              },
            },
            {
              id: 'csa-l1-s4',
              title: 'Проектирование generic API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Проектировать generic-API стоит от конкретного сценария: если дублирования нет, generic только усложнит сигнатуру и ухудшит вывод типов. Хорошее ограничение минимально: оно описывает ровно те операции, которые использует тело метода, и не больше. Параметр `IEnumerable<T>` вместо `List<T>` расширяет применимость, `IReadOnlyCollection<T>` добавляет `Count`, а возврат конкретного типа привязывает клиента к реализации. Для алгоритмов над числами в .NET 7+ есть generic math: `INumber<T>` и статические абстрактные члены интерфейса позволяют писать `Sum<T>` без `dynamic` и без потери производительности.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public static class MathOps\n{\n    // Статические абстрактные члены (C# 11 / .NET 7+):\n    // T.Zero и оператор + доступны благодаря INumber<T>.\n    public static T Sum<T>(ReadOnlySpan<T> values) where T : INumber<T>\n    {\n        var total = T.Zero;\n        foreach (var value in values)\n            total += value;\n        return total;\n    }\n}\n\nvar ints = MathOps.Sum<int>(new[] { 1, 2, 3 }.AsSpan());          // 6\nvar decimals = MathOps.Sum<decimal>(new[] { 1.5m, 2.5m }.AsSpan()); // 4.0m\n// JIT специализирует код под int и decimal, бокса нет',
                  caption: 'Generic math вместо dynamic и перегрузок на каждый числовой тип',
                },
                {
                  type: 'list',
                  items: [
                    'Начинайте с не-generic версии и обобщайте только при устойчивом дублировании.',
                    'Ограничение должно отражать операции тела: `new()` — только если реально создаёте T.',
                    'Для ключей словарей и кэшей ставьте `notnull`, иначе nullable-анализ пропустит null.',
                    'Возвращайте `IEnumerable<T>`/`IReadOnlyList<T>`, если вызывающему не нужна запись.',
                    'Не делайте generic-класс ради одного метода: `static` generic-метод проще для вывода типов.',
                    'Проверяйте стоимость: generic по структуре убирает бокс, но увеличивает размер кода в AOT.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Variance и generic-дизайн связаны: если метод возвращает `IEnumerable<T>`, потребитель может работать с более общим типом без приведения. Если параметр принимает `IComparer<T>`, передайте компаратор для базового типа — контравариантность позволит. И не ставьте `where T : class` «на всякий случай»: это ломает вызовы со структурами и не даёт выгоды, если тело не использует ссылочную семантику.',
                },
                {
                  type: 'csharp',
                  csharp: {
                    task: 'Опишите generic-класс Box<T> со свойством Value и конструктором. Создайте Box<int> со значением 42 и напечатайте Value.',
                    starterCode: 'var box = new Box<int>(42);\nConsole.WriteLine(box.Value);\n\npublic sealed class Box<T>\n{\n    // свойство и конструктор\n}\n',
                    solution: 'var box = new Box<int>(42);\nConsole.WriteLine(box.Value);\n\npublic sealed class Box<T>\n{\n    public Box(T value) => Value = value;\n\n    public T Value { get; }\n}\n',
                    expectedStdout: '42',
                    hint: 'Value имеет тип T; конструктор принимает T value.',
                    forbidden: ['System\\.IO', 'Process'],
                  },
                },
              ],
            },
            {
              id: 'csa-l1-s5',
              title: 'Практика: generic Max<T>',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте generic-метод `Max<T>`, возвращающий максимальный элемент непустой последовательности. Используйте ограничение `where T : IComparable<T>` и сравнение через `Comparer<T>.Default`. Для пустой последовательности бросьте `ArgumentException`.',
                starterCode: 'public static class Sequence\n{\n    public static T Max<T>(IEnumerable<T> items) where T : IComparable<T>\n    {\n        // ваш код\n        throw new NotImplementedException();\n    }\n}\n',
                placeholder: 'Реализация должна работать и для структур, и для ссылочных типов',
                mustInclude: [
                  {
                    pattern: 'where\\s+T\\s*:\\s*IComparable<T>',
                    message: 'Добавьте ограничение where T : IComparable<T>',
                  },
                  {
                    pattern: 'Comparer<T>\\.Default',
                    message: 'Сравнивайте элементы через Comparer<T>.Default',
                  },
                  {
                    pattern: 'ArgumentException',
                    message: 'Пустая последовательность должна давать ArgumentException',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'new\\s+Exception\\s*\\(',
                    message: 'Не бросайте общий Exception — нужен ArgumentException',
                  },
                ],
                explanation: 'Ограничение даёт компилятору право сравнивать T, но `Comparer<T>.Default` лучше ручного `CompareTo`: он учитывает null, выбирает `IComparable<T>` или `IComparable` и не упаковывает структуры. Аккуратный обход без `First()` выглядит так: `using var e = items.GetEnumerator(); if (!e.MoveNext()) throw new ArgumentException("empty", nameof(items)); var max = e.Current; while (e.MoveNext()) if (Comparer<T>.Default.Compare(e.Current, max) > 0) max = e.Current; return max;`. Enumerator освобождается через `using`, поэтому метод корректен и для ленивых источников.',
              },
            },
          ],
        },
        {
          id: 'csa-l2',
          title: 'Delegates, events, lambdas',
          minutes: 30,
          steps: [
            {
              id: 'csa-l2-s1',
              title: 'Func, Action, Predicate и multicast',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Делегат — это тип, описывающий сигнатуру метода, и объект, хранящий ссылку на метод вместе с целевым объектом. `Func<TResult>`, `Func<T, TResult>`, `Action<T>` и `Predicate<T>` покрывают большинство случаев, и объявлять собственный делегат нужно редко: только ради читаемого имени или `ref`/`out`-параметров. Делегаты неизменяемы: `+=` и `-=` возвращают новый экземпляр, а вызов multicast-делегата проходит по всему списку и возвращает результат последнего обработчика. В продакшене это важно: исключение в одном обработчике останавливает остальные, а порядок вызовов определяется порядком подписки.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'Func<int, int, int> add = (a, b) => a + b;\nAction<string> log = Console.WriteLine;\nPredicate<Order> isPaid = o => o.Status == OrderStatus.Paid;\n\nFunc<int, int, int> combined = add;\ncombined += (a, b) => a * b;\nConsole.WriteLine(combined(2, 3)); // 6 — результат последнего делегата\n\n// явный обход списка: ошибка одного обработчика не скрывает остальные\nforeach (var item in combined.GetInvocationList())\n{\n    var handler = (Func<int, int, int>)item;\n    try { _ = handler(2, 3); }\n    catch (Exception ex) { log($"handler failed: {ex.Message}"); }\n}',
                  caption: 'Multicast: список вызовов и последний результат',
                },
                {
                  type: 'list',
                  items: [
                    'Интерфейс — когда нужны состояние, DI и несколько методов; делегат — когда нужен один колбэк.',
                    '`Predicate<T>` уже есть в `List<T>.Find`, `Comparison<T>` — в `Sort`; не изобретайте дубли.',
                    'Для событий используйте `EventHandler`/`EventHandler<T>`, а не сырой `Action`.',
                    'Кэшируйте делегаты в поле, если подписываетесь в горячем цикле: каждая подписка — аллокация.',
                    'Не передавайте `Func` с пятью параметрами: это признак, что нужен класс-команда.',
                    'Помните про `async void`: такой делегат не даёт наблюдать исключения и завершение.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Лямбда без захвата компилируется в статический метод и кэшируется, поэтому почти бесплатна. Лямбда с захватом создаёт объект-замыкание на каждый вызов внешнего метода; method group (`list.Add`) может аллоцировать делегат при каждом преобразовании. В hot path (обработка запросов, парсинг) это видно в аллокациях — проверяйте `dotnet-counters` или BenchmarkDotNet.',
                },
              ],
            },
            {
              id: 'csa-l2-s2',
              title: 'Замыкания и время жизни захваченных переменных',
              type: 'theory',
              blocks: [
                {
                  type: 'h3',
                  text: 'Замыкание — это объект, а не синтаксический сахар',
                },
                {
                  type: 'p',
                  text: 'Компилятор превращает захваченные переменные в поля служебного класса (display class), а саму лямбду — в метод этого класса. Поэтому замыкание не «копирует значение», а продлевает жизнь переменной: пока жив делегат, живут и захваченные объекты. Все лямбды в одном лексическом блоке обычно делят один display class, а значит, и одно поле — изменение через одну лямбду видно другой. Отсюда две классические проблемы: неожиданное состояние в многопоточном коде и утечки, когда обработчик события захватывает `this` страницы или scoped-сервиса, а издатель живёт дольше. Стоимость замыкания — один объект на область видимости, а не на каждую лямбду: три захватывающие лямбды в методе обычно делят один display class и одно состояние. Это экономит память, но усиливает связность — изменение поля через одну лямбду видно остальным, поэтому в горячем коде переносите состояние в параметр или в отдельную структуру-состояние.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'var handlers = new List<Func<int>>();\nfor (var i = 0; i < 3; i++)\n{\n    var copy = i;              // своя переменная на итерацию\n    handlers.Add(() => copy);\n}\nConsole.WriteLine(string.Join(",", handlers.Select(h => h()))); // 0,1,2\n\nstatic Action<int> CreateAccumulator()\n{\n    var total = 0;\n    return value => total += value; // total живёт в display class\n}\n\nvar acc = CreateAccumulator();\nacc(5);\nacc(7);\nConsole.WriteLine(acc(0)); // 12',
                  caption: 'Захват переменной цикла и накопление состояния',
                },
                {
                  type: 'list',
                  items: [
                    '`foreach` с C# 5 заводит новую переменную на итерацию, `for` — одну на весь цикл: копируйте в локальную.',
                    'Захват изменяемой переменной в нескольких потоках — гонка; синхронизируйте или передавайте значение параметром.',
                    '`static`-лямбда (C# 9) запрещает захват и делает намерение явным.',
                    'Долгоживущие события и таймеры удерживают замыкание: отписывайтесь или применяйте weak event pattern.',
                    'Замыкание вокруг `this` в ASP.NET-контроллере или scoped-сервисе — частая причина утечки scope.',
                    'Захват `ref`-локальной и `ref struct` запрещён компилятором: такие значения не переживут делегат.',
                  ],
                },
              ],
            },
            {
              id: 'csa-l2-s3',
              title: 'Проверка: сигнатуры делегатов',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании стандартных делегатов и событий.',
                text: 'Делегат `Func<____, ____>` принимает строку и возвращает число. `Predicate<T>` возвращает ____. Событие объявляют с модификатором ____, чтобы снаружи были доступны только `+=` и `-=`; подписка на событие выполняется оператором ____.',
                blanks: [
                  {
                    accepted: [
                      'string',
                      'String',
                    ],
                    hint: 'тип входного аргумента',
                  },
                  {
                    accepted: [
                      'int',
                      'Int32',
                    ],
                    hint: 'тип результата',
                  },
                  {
                    accepted: [
                      'bool',
                      'Boolean',
                    ],
                    hint: 'тип результата предиката',
                  },
                  {
                    accepted: [
                      'event',
                    ],
                    hint: 'ключевое слово члена класса',
                  },
                  {
                    accepted: [
                      '+=',
                    ],
                    hint: 'два символа',
                  },
                ],
                explanation: '`Func<in T, out TResult>` — обобщённый делегат с входом и результатом; `Predicate<T>` — это фактически `Func<T, bool>`, применяемый в `List<T>.Find` и подобных API. `event` компилируется в приватное поле-делегат и пару аксессоров `add`/`remove`, поэтому снаружи доступны только `+=` (подписка) и `-=` (отписка), а вызвать событие может лишь владелец класса.',
              },
            },
            {
              id: 'csa-l2-s4',
              title: 'События, EventHandler и expression trees',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Событие — это делегат с ограниченным доступом: снаружи видны только `+=` и `-=`, а вызвать его может лишь владелец. Стандартный контракт .NET — `EventHandler` или `EventHandler<TEventArgs>` с сигнатурой `(object? sender, TEventArgs e)`; `sender` позволяет подписчику понять источник, а `e` несёт данные и наследует `EventArgs`. Вызов делайте через `?.Invoke`: он считывает делегат один раз, поэтому гонка с отпиской не превратится в NullReferenceException. Ручная проверка `if (OrderPlaced != null) OrderPlaced(...)` делает два чтения и может упасть между ними.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public sealed class OrderService\n{\n    public event EventHandler<OrderPlacedEventArgs>? OrderPlaced;\n\n    public void Place(Order order)\n    {\n        // ... сохранение заказа\n        OrderPlaced?.Invoke(this, new OrderPlacedEventArgs(order.Id, order.Total));\n    }\n}\n\npublic sealed class OrderPlacedEventArgs(Guid orderId, decimal total) : EventArgs\n{\n    public Guid OrderId { get; } = orderId;\n    public decimal Total { get; } = total;\n}\n\nvar service = new OrderService();\nEventHandler<OrderPlacedEventArgs> handler =\n    (_, e) => Console.WriteLine($"order {e.OrderId}: {e.Total:C}");\n\nservice.OrderPlaced += handler;\nservice.Place(order);\nservice.OrderPlaced -= handler;   // без отписки подписчик живёт вместе с сервисом',
                  caption: 'Событие, аргументы и явная отписка',
                },
                {
                  type: 'list',
                  items: [
                    '`EventHandler<T>` — конвенция, а не требование: свои делегаты допустимы, но ломают ожидания инструментов.',
                    '`event` vs публичное поле-делегат: поле позволяет внешнему коду перезаписать список подписчиков.',
                    'Expression trees (`Expression<Func<T,bool>>`) — это AST для провайдеров (EF Core), а не исполняемый код.',
                    '`Compile()` у expression tree дорог: кэшируйте результат, не вызывайте в цикле.',
                    'Делегаты не нужны для простого полиморфизма и там, где важна аллокация: виртуальный метод дешевле.',
                    'Не используйте события для request/response и бизнес-логики с гарантией доставки — это in-process уведомление.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Исключение в одном подписчике останавливает остальные: если это недопустимо, итерируйте `GetInvocationList()` и изолируйте `try/catch`. `async void`-обработчики не дают дождаться завершения и теряют исключения; для асинхронной реакции используйте `async Task`-метод, который вызывающий ожидает явно, либо очередь и канал. Для долгоживущих издателей применяйте слабые события или явную отписку в `Dispose`.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Создайте Func<int,int> square = x => x * x и напечатайте square(5). Ожидается 25.",
                    "starterCode": "Func<int, int> square = x => x * x;\n// вывод\n",
                    "solution": "Func<int, int> square = x => x * x;\nConsole.WriteLine(square(5));\n",
                    "expectedStdout": "25",
                    "timeoutMs": 120000,
                    "hint": "Func<int,int> и лямбда.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'csa-l2-s5',
              title: 'Практика: событие OrderPlaced',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Добавьте в `OrderService` событие `OrderPlaced` типа `EventHandler<OrderPlacedEventArgs>?`, вызовите его в `Place` через `?.Invoke` и оформите подписку и отписку лямбдой. Класс `OrderPlacedEventArgs` уже объявлен.',
                starterCode: 'public sealed class OrderService\n{\n    // объявите событие\n\n    public void Place(Order order)\n    {\n        // вызовите событие\n    }\n}\n\npublic sealed class OrderPlacedEventArgs(Guid orderId, decimal total) : EventArgs\n{\n    public Guid OrderId { get; } = orderId;\n    public decimal Total { get; } = total;\n}\n\n// подпишитесь и отпишитесь\n',
                placeholder: 'Событие должно быть видно снаружи, но вызываться только внутри сервиса',
                mustInclude: [
                  {
                    pattern: 'event\\s+EventHandler<OrderPlacedEventArgs>\\?',
                    message: 'Объявите event EventHandler<OrderPlacedEventArgs>?',
                  },
                  {
                    pattern: 'OrderPlaced\\?\\.Invoke',
                    message: 'Вызывайте событие через ?.Invoke',
                  },
                  {
                    pattern: '\\+=',
                    message: 'Нужна подписка через +=',
                  },
                  {
                    pattern: '-=',
                    message: 'Нужна отписка через -=',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'async\\s+void',
                    message: 'Не используйте async void для обработчика',
                  },
                ],
                explanation: '`event` скрывает делегат за аксессорами `add`/`remove`, поэтому внешний код может только подписаться и отписаться. `?.Invoke` считывает делегат один раз и безопасен относительно одновременной отписки. Лямбда-обработчик нельзя отписать повторным литералом — сохраните её в переменную или поле, иначе подписка останется навсегда и удержит захваченные объекты. Отписка в `Dispose` или по завершении сценария обязательна для долгоживущего сервиса.',
              },
            },
          ],
        },
        {
          id: 'csa-l3',
          title: 'Span, ref struct и async streams',
          minutes: 30,
          steps: [
            {
              id: 'csa-l3-s1',
              title: 'Span<T> и stackalloc',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`Span<T>` и `ReadOnlySpan<T>` — это `ref struct`: структура, которая хранит указатель и длину и обязана жить только на стеке. Она не аллоцирует память, режет существующий буфер через `Slice`/range без копирования и не может быть полем класса, аргументом `async`-метода или объектом в куче. Отсюда основной сценарий — парсинг и обработка на месте: заголовки HTTP, CSV, бинарные протоколы, где раньше каждая подстрока создавала `string`. `stackalloc` даёт буфер прямо на стеке, но его размер ограничен (обычно 1 МБ на поток) — большие буферы берите из `ArrayPool<byte>`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public static int CountNonEmptyLines(ReadOnlySpan<char> text)\n{\n    var count = 0;\n    foreach (var range in text.Split(\'\\n\'))   // MemoryExtensions.Split, .NET 8\n    {\n        if (!text[range].Trim().IsEmpty)\n            count++;\n    }\n    return count;\n}\n\nSpan<byte> buffer = stackalloc byte[256];\nvar written = Encoding.UTF8.GetBytes("GET /health HTTP/1.1\\r\\n", buffer);\nvar requestLine = buffer[..written];       // срез без копирования\nvar method = requestLine[..3];             // "GET" как Span<byte>\n\nReadOnlySpan<char> pair = "id=42;name=ann".AsSpan();\nvar id = int.Parse(pair[3..5]);            // без Substring и без мусора',
                  caption: 'Парсинг и срезы без единой аллокации',
                },
                {
                  type: 'list',
                  items: [
                    '`stackalloc` в цикле — риск переполнения стека; выделяйте один буфер на метод.',
                    'Не возвращайте `Span<T>` из метода: компилятор не даст для стекового буфера, но даст для массива — помните о времени жизни.',
                    '`Span<T>` нельзя использовать в `async`/`yield`-методах и лямбдах: `ref struct` не переживает await.',
                    '`ReadOnlySpan<char>` для входа, `Span<char>` только если пишете в буфер.',
                    '`MemoryMarshal.Cast` переинтерпретирует байты без копирования — следите за выравниванием и endianness.',
                    'Для маленьких срезов `Span` дешевле `string`, но не тащите его через слои приложения: границы API должны быть явными.',
                  ],
                },
                {
                  type: 'note',
                  text: '`stackalloc` по умолчанию обнуляет память; `[SkipLocalsInit]` убирает обнуление, но требует уверенности, что вы не прочитаете мусор. `Span<T>` над массивом безопасен и не копирует данные, но массив должен быть жив: span не владеет памятью. Если нужен буфер, который переживёт метод, используйте `ArrayPool<T>.Shared.Rent`/`Return` или `Memory<T>`.',
                },
              ],
            },
            {
              id: 'csa-l3-s2',
              title: 'Memory<T> и границы ref struct',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`Memory<T>` и `ReadOnlyMemory<T>` — «кучевые» аналоги span: их можно хранить в поле, передавать в `async`-метод и использовать как тип параметра. Они не дают прямой адресации без `Span`, зато переживают await: получите `.Span` уже после пробуждения и работайте с ним синхронно. `ref struct` (Span, `ReadOnlySequence<T>.Enumerator`, самописные обёртки) подчиняется строгим правилам: не боксуется, не может быть аргументом generic-типа (до C# 13), не реализует интерфейсы и не захватывается лямбдой. Модификатор `scoped` (C# 11) уточняет, что ссылка не должна пережить метод.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public sealed class Frame\n{\n    private readonly ReadOnlyMemory<byte> _payload;   // можно хранить в поле\n\n    public Frame(ReadOnlyMemory<byte> payload) => _payload = payload;\n\n    public ReadOnlySpan<byte> Payload => _payload.Span; // только синхронно\n\n    public async Task<int> ChecksumAsync(CancellationToken ct)\n    {\n        await Task.Yield();\n        // Span нельзя объявить локально в async-методе —\n        // создаём его в аргументе синхронного вызова\n        return Checksum(_payload.Span);\n    }\n\n    private static int Checksum(ReadOnlySpan<byte> span)\n    {\n        var sum = 0;\n        foreach (var b in span)\n            sum += b;\n        return sum;\n    }\n}',
                  caption: 'Memory в поле, Span — только в синхронном вызове',
                },
                {
                  type: 'list',
                  items: [
                    '`Memory<T>.Span` — это property, а не поле: сохранить его в поле класса нельзя.',
                    '`ref struct` нельзя использовать как тип-аргумент generic-метода до C# 13 (`allows ref struct`).',
                    'Лямбда или локальная функция, захватывающая `Span`, не скомпилируется — передавайте параметром.',
                    '`scoped` ограничивает время жизни ссылки и помогает компилятору разрешить возврат `ref`.',
                    '`ReadOnlySequence<T>` нужен для сегментированных буферов (pipe, SocketAsyncEventArgs), а не для массива.',
                    '`MemoryMarshal.TryGetArray` даёт доступ к базовому массиву без копирования — используйте для interop.',
                  ],
                },
                {
                  type: 'note',
                  text: '`IMemoryOwner<T>` из `System.Buffers` и `ArrayPool<T>` снижают давление на GC, но требуют дисциплины: `Dispose` должен быть гарантирован, иначе буфер не вернётся в пул. Не кэшируйте `IMemoryOwner` в статике и не передавайте pooled-буфер через границу, где владение неясно. Сетевой код на `PipeReader` возвращает `ReadOnlySequence<byte>` и продвигает позицию — это тот же принцип «смотреть без копирования».',
                },
              ],
            },
            {
              id: 'csa-l3-s3',
              title: 'Проверка: Span, Memory и массивы',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие утверждения верны для каждого типа.',
                columns: [
                  'Смотрит на чужую память без копирования',
                  'Можно хранить в поле класса',
                  'Можно использовать после await',
                ],
                rows: [
                  {
                    label: '`Span<T>`',
                    correct: [
                      'Смотрит на чужую память без копирования',
                    ],
                  },
                  {
                    label: '`Memory<T>`',
                    correct: [
                      'Смотрит на чужую память без копирования',
                      'Можно хранить в поле класса',
                      'Можно использовать после await',
                    ],
                  },
                  {
                    label: '`ReadOnlySpan<char>`',
                    correct: [
                      'Смотрит на чужую память без копирования',
                    ],
                  },
                  {
                    label: '`byte[]`',
                    correct: [
                      'Можно хранить в поле класса',
                      'Можно использовать после await',
                    ],
                  },
                ],
                explanation: '`Span<T>` и `ReadOnlySpan<char>` — `ref struct`: они смотрят на чужой буфер, но обязаны жить на стеке, поэтому их нельзя хранить в поле и нельзя пронести через await. `Memory<T>` — обычная структура-владелец ссылки на память: хранится в поле, переживает await, а `.Span` создаётся по требованию в синхронном коде. Массив сам владеет памятью, поэтому «смотрит на чужую память» для него неверно, зато он спокойно живёт в поле и после await.',
              },
            },
            {
              id: 'csa-l3-s4',
              title: 'IAsyncEnumerable и Channel',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`IAsyncEnumerable<T>` — pull-модель асинхронного потока: потребитель вызывает `MoveNextAsync`, получает элемент и решает, когда запросить следующий. Это естественный backpressure: медленный потребитель замедляет производителя, и буфер не растёт. `await foreach` разворачивается в цикл с `MoveNextAsync` и `DisposeAsync`; `yield return` в `async`-итераторе создаёт состояние, а `[EnumeratorCancellation]` позволяет передать токен через `WithCancellation`, не добавляя его в сигнатуру явно. В отличие от `Task<List<T>>`, поток отдаёт первый элемент сразу и не держит весь результат в памяти.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public static async IAsyncEnumerable<Order> StreamOrdersAsync(\n    DbConnection connection,\n    [EnumeratorCancellation] CancellationToken ct = default)\n{\n    await using var command = connection.CreateCommand();\n    command.CommandText = "SELECT id, total FROM orders WHERE total > 0";\n\n    await using var reader = await command.ExecuteReaderAsync(ct);\n    while (await reader.ReadAsync(ct))\n    {\n        yield return new Order(reader.GetGuid(0), reader.GetDecimal(1));\n    }\n}\n\n// потребитель: отмена и освобождение — на его стороне\nawait foreach (var order in StreamOrdersAsync(connection)\n                   .WithCancellation(ct)\n                   .ConfigureAwait(false))\n{\n    await ProcessAsync(order, ct);\n}',
                  caption: 'Асинхронный итератор и его потребитель',
                },
                {
                  type: 'list',
                  items: [
                    '`Channel<T>` — очередь producer/consumer: `CreateBounded` даёт backpressure, `CreateUnbounded` рискует OOM.',
                    '`BoundedChannelFullMode.Wait` — производитель ждёт; `DropOldest`/`DropWrite` — осознанная потеря данных.',
                    'Один `Channel` может иметь несколько писателей и читателей; `Complete()` завершает `ReadAllAsync`.',
                    'Исключение из итератора всплывает на `MoveNextAsync`; `finally`/`await using` внутри выполнятся при dispose.',
                  ],
                },
                {
                  type: 'note',
                  text: 'В ASP.NET Core не возвращайте `IAsyncEnumerable<T>` из экшена, если клиент не умеет streaming: сериализация начнётся, а ошибка после первых байт уже не превратится в 500. Для EF Core используйте `AsAsyncEnumerable()` и не забывайте про `CancellationToken` — он должен дойти до каждого `await`. `Channel` хорошо подходит для фоновой обработки: HTTP-запрос только пишет в очередь, а `BackgroundService` читает и обрабатывает с ограничением параллелизма.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Отсортируйте имена { \"bob\", \"ana\" } по алфавиту и напечатайте их в верхнем регистре через запятую. Ожидается ANA,BOB.",
                    "starterCode": "using System;\nusing System.Linq;\n\nstring[] names = { \"bob\", \"ana\" };\n// OrderBy + Select + string.Join\n",
                    "solution": "using System;\nusing System.Linq;\n\nstring[] names = { \"bob\", \"ana\" };\nConsole.WriteLine(string.Join(\",\", names.OrderBy(n => n).Select(n => n.ToUpperInvariant())));\n",
                    "expectedStdout": "ANA,BOB",
                    "timeoutMs": 120000,
                    "hint": "string.Join(\",\", ...) и ToUpperInvariant().",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'csa-l3-s5',
              title: 'Практика: ReadLinesAsync',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте асинхронный итератор `ReadLinesAsync`, который построчно читает файл через `StreamReader.ReadLineAsync(ct)` и отдаёт строки через `yield return`. Токен отмены должен приниматься через `[EnumeratorCancellation]`.',
                starterCode: 'using System.Runtime.CompilerServices;\n\npublic static class LogReader\n{\n    public static async IAsyncEnumerable<string> ReadLinesAsync(\n        string path,\n        [EnumeratorCancellation] CancellationToken ct = default)\n    {\n        // ваш код\n        yield break;\n    }\n}\n',
                placeholder: 'Не забудьте освободить StreamReader и проверить строку на null',
                mustInclude: [
                  {
                    pattern: 'IAsyncEnumerable<string>',
                    message: 'Сигнатура должна возвращать IAsyncEnumerable<string>',
                  },
                  {
                    pattern: '\\[EnumeratorCancellation\\]',
                    message: 'Пометьте токен атрибутом [EnumeratorCancellation]',
                  },
                  {
                    pattern: 'yield\\s+return',
                    message: 'Отдавайте строки через yield return',
                  },
                  {
                    pattern: 'ReadLineAsync',
                    message: 'Читайте файл через StreamReader.ReadLineAsync',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.Result\\b',
                    message: 'Не блокируйте поток на .Result',
                  },
                  {
                    pattern: 'File\\.ReadAllLines',
                    message: 'Читайте потоково, а не загружайте файл целиком',
                  },
                  {
                    pattern: 'async\\s+void',
                    message: 'Итератор должен возвращать IAsyncEnumerable, а не async void',
                  },
                ],
                explanation: 'Рабочая форма: `await using var reader = new StreamReader(path); string? line; while ((line = await reader.ReadLineAsync(ct)) is not null) yield return line;`. `await using` гарантирует закрытие файла при выходе из итератора, в том числе когда потребитель прерывает `await foreach` через `break` или отмену. `[EnumeratorCancellation]` сообщает компилятору, что токен из `WithCancellation` нужно связать с параметром ct, иначе отмена не дойдёт до чтения. `ConfigureAwait(false)` в библиотечном коде снижает риск лишних переключений контекста.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csa-m2',
      title: 'Данные и EF Core',
      lessons: [
        {
          id: 'csa-l4',
          title: 'EF Core: контекст и модели',
          minutes: 35,
          steps: [
            {
              id: 'csa-l4-s1',
              title: 'DbContext и DbSet: единица работы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`DbContext` — это сессия работы с базой: подключение, кэш первого уровня (identity map) и change tracker, который помнит загруженные сущности и их изменения. `DbSet<T>` — не таблица и не потокобезопасная коллекция, а корень запросов и команд `Add`, `Remove`, `Update`. Один контекст обычно живёт один HTTP-запрос, а `SaveChangesAsync` вызывается один раз в конце операции: тогда все изменения уходят в одной транзакции. В minimal API контекст внедряется через DI со scoped-временем жизни. Держать его в singleton или static нельзя: он не потокобезопасен, накапливает отслеживаемые объекты и отдаёт устаревшие данные из кэша. Для фоновых сервисов создавайте отдельный scope или фабрику контекстов.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Сущности, контекст и запрос в minimal API',
                  code: '// Контекст приходит из DI и живёт до конца запроса\napp.MapGet("/orders/{id:int}", async (int id, AppDbContext db) =>\n    await db.Orders\n        .Where(o => o.Id == id)\n        .Select(o => new { o.Id, o.Number, Items = o.Items.Count })\n        .FirstOrDefaultAsync());\n\npublic sealed class Order\n{\n    public int Id { get; set; }\n    public string Number { get; set; } = "";\n    public int CustomerId { get; set; }\n    public DateTime CreatedAt { get; set; }\n    public Address ShippingAddress { get; set; } = new();\n    public List<OrderItem> Items { get; set; } = [];\n}\n\npublic sealed class Address\n{\n    public string City { get; set; } = "";\n    public string Street { get; set; } = "";\n}\n\npublic sealed class OrderItem\n{\n    public int Id { get; set; }\n    public int OrderId { get; set; }\n    public string Sku { get; set; } = "";\n    public int Quantity { get; set; }\n}\n\npublic sealed class AppDbContext(DbContextOptions<AppDbContext> options)\n    : DbContext(options)\n{\n    public DbSet<Order> Orders => Set<Order>();\n    public DbSet<OrderItem> OrderItems => Set<OrderItem>();\n}',
                },
                {
                  type: 'list',
                  items: [
                    '`DbContext` — единица работы и кэш первого уровня: повторная загрузка той же строки вернёт тот же экземпляр.',
                    '`DbSet<T>` — корень запросов и операций `Add`/`Remove`/`Update`; LINQ по нему транслируется в SQL.',
                    '`SaveChangesAsync` — одна транзакция на пачку изменений; два вызова подряд — уже две транзакции.',
                    'Время жизни — scoped на запрос; для фоновых задач нужен `IDbContextFactory<T>` или отдельный scope.',
                    'Контекст не потокобезопасен: параллельные запросы на одном экземпляре дают `InvalidOperationException`.',
                  ],
                },
              ],
            },
            {
              id: 'csa-l4-s2',
              title: 'Конфигурация модели: соглашения и Fluent API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'EF Core сначала применяет соглашения: свойство `Id` или `<Type>Id` становится ключом, имя `DbSet` — именем таблицы, навигационное свойство задаёт внешний ключ. Атрибуты (`[Required]`, `[MaxLength]`, `[Column]`) уточняют модель, но самый сильный инструмент — Fluent API в `OnModelCreating`: он побеждает соглашения и атрибуты, умеет owned-типы, query filters, составные индексы и точные имена колонок. В production конфигурации разносят по `IEntityTypeConfiguration<T>`, чтобы не держать один гигантский метод и не конфликтовать в PR.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Конфигурация Order: таблица, owned-тип, индекс и связь',
                  code: 'public sealed class OrderConfiguration : IEntityTypeConfiguration<Order>\n{\n    public void Configure(EntityTypeBuilder<Order> b)\n    {\n        b.ToTable("orders");\n        b.HasKey(o => o.Id);\n        b.Property(o => o.Number).HasMaxLength(32).IsRequired();\n        b.HasIndex(o => new { o.CustomerId, o.CreatedAt });\n\n        b.OwnsOne(o => o.ShippingAddress, addr =>\n        {\n            addr.Property(a => a.City)\n                .HasColumnName("shipping_city")\n                .HasMaxLength(80);\n            addr.Property(a => a.Street)\n                .HasColumnName("shipping_street")\n                .HasMaxLength(200);\n        });\n\n        b.HasMany(o => o.Items)\n         .WithOne()\n         .HasForeignKey(i => i.OrderId)\n         .OnDelete(DeleteBehavior.Cascade);\n    }\n}\n\npublic sealed class AppDbContext(DbContextOptions<AppDbContext> options)\n    : DbContext(options)\n{\n    public DbSet<Order> Orders => Set<Order>();\n\n    protected override void OnModelCreating(ModelBuilder modelBuilder)\n    {\n        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);\n    }\n}',
                },
                {
                  type: 'note',
                  text: 'Owned-тип (`OwnsOne`) — value object внутри сущности: у него нет своего ключа и identity, колонки лежат в таблице владельца, а `null` означает отсутствие значения. `OwnsMany` выносит коллекцию в отдельную таблицу. Не делайте owned-тип разделяемым между сущностями и помните, что его нельзя загрузить отдельным запросом — только вместе с владельцем.',
                },
                {
                  type: 'list',
                  items: [
                    'Ключ по соглашению: `Id` или `<Type>Id`.',
                    'Имя таблицы по соглашению: имя свойства `DbSet` (или класса).',
                    'Внешний ключ по соглашению: `<Navigation>Id` или `<Principal>Id`.',
                    'Обязательность: non-nullable ссылка при включённом nullable reference types.',
                    'Каскад по умолчанию: обязательная связь — `Cascade`, необязательная — `ClientSetNull`.',
                  ],
                },
              ],
            },
            {
              id: 'csa-l4-s3',
              title: 'Практика: контекст для PostgreSQL',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Настройте `AppDbContext` для PostgreSQL: строка подключения из конфигурации, пул контекстов, owned-тип `Address` в отдельных колонках и индекс по `Order.CreatedAt`. Допишите код.',
                starterCode: 'var builder = WebApplication.CreateBuilder(args);\n\nbuilder.Services.AddDbContextPool<AppDbContext>(options =>\n{\n    // TODO: провайдер PostgreSQL и строка подключения\n});\n\npublic sealed class AppDbContext(DbContextOptions<AppDbContext> options)\n    : DbContext(options)\n{\n    public DbSet<Order> Orders => Set<Order>();\n\n    protected override void OnModelCreating(ModelBuilder modelBuilder)\n    {\n        // TODO: owned type Address и индекс по CreatedAt\n    }\n}',
                mustInclude: [
                  {
                    pattern: 'UseNpgsql\\s*\\(',
                    message: 'Подключите провайдер PostgreSQL через UseNpgsql.',
                  },
                  {
                    pattern: 'GetConnectionString\\s*\\(',
                    message: 'Берите строку подключения из конфигурации, а не хардкодьте её.',
                  },
                  {
                    pattern: 'AddDbContextPool\\s*<',
                    message: 'Нужен именно пул контекстов AddDbContextPool.',
                  },
                  {
                    pattern: 'OwnsOne\\s*\\(',
                    message: 'Опишите Address как owned-тип через OwnsOne.',
                  },
                  {
                    pattern: 'HasIndex\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.CreatedAt',
                    message: 'Добавьте индекс по Order.CreatedAt через HasIndex.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'UseInMemoryDatabase',
                    message: 'InMemory не проверяет ограничения PostgreSQL — для такой конфигурации он не подходит.',
                  },
                ],
                explanation: 'Пул переиспользует экземпляры контекста между запросами, поэтому контекст не должен хранить состояние запроса. `UseNpgsql` включает провайдер PostgreSQL и его пул соединений, `GetConnectionString` читает строку из `appsettings` или секретов. `OwnsOne` раскладывает value object по колонкам владельца, а `HasIndex` ускоряет выборки по дате. `UseInMemoryDatabase` не проверяет типы, ограничения и SQL — для тестов PostgreSQL берите Testcontainers.',
              },
            },
            {
              id: 'csa-l4-s4',
              title: 'Подключение к PostgreSQL и жизненный цикл',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Строка подключения хранится в конфигурации (`appsettings`, переменные окружения, secret store), а не в коде. `AddDbContextPool` переиспользует экземпляры контекста: это снижает давление на GC, но контекст не должен накапливать состояние между запросами. Пул контекстов и пул соединений Npgsql — разные вещи: первый экономит аллокации, второй переиспользует TCP-соединения. Размер пула контекстов согласуйте с `Maximum Pool Size` и лимитом `max_connections` PostgreSQL, иначе приложение упрётся в отказ соединений раньше, чем в CPU. Для read-only нагрузки держите отдельный контекст на реплику: смешивать запись и чтение в одном пуле — значит получить stale-данные и лишние блокировки. `NpgsqlDataSource` позволяет один раз настроить пул соединений и передать его в `UseNpgsql(dataSource)`, не дублируя строку подключения.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Пул контекстов, ретраи и таймауты',
                  code: 'builder.Services.AddDbContextPool<AppDbContext>(\n    options => options.UseNpgsql(\n        builder.Configuration.GetConnectionString("Default"),\n        npgsql =>\n        {\n            npgsql.EnableRetryOnFailure(3, TimeSpan.FromSeconds(2), null);\n            npgsql.CommandTimeout(15);\n        }),\n    poolSize: 128);',
                },
                {
                  type: 'note',
                  text: '`EnableRetryOnFailure` повторяет транзиентные ошибки, но не заменяет идемпотентность операции: повтор `SaveChanges` может задвоить вставку, если нет уникального ключа. Tracking нужен для записи; в read-only запросах добавляйте `AsNoTracking`, а не отключайте его глобально для контекста, который сохраняет изменения. Логирование SQL включайте осознанно и не смешивайте с `EnableSensitiveDataLogging` в production.',
                },
                {
                  type: 'list',
                  items: [
                    'Scoped-контекст на HTTP-запрос; не передавайте его в singleton-сервисы.',
                    'Для `BackgroundService` — `IDbContextFactory<AppDbContext>` или `IServiceScopeFactory`.',
                    'Health check БД настройте через провайдер, а не через `db.Database.CanConnect()` вручную.',
                    'Секреты — в переменных окружения или secret store, не в репозитории.',
                    'При 100+ инстансах приложения пул соединений должен вписываться в лимит БД.',
                  ],
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Отсортируйте имена { \"bob\", \"ana\" } по алфавиту и напечатайте их в верхнем регистре через запятую. Ожидается ANA,BOB.",
                    "starterCode": "using System;\nusing System.Linq;\n\nstring[] names = { \"bob\", \"ana\" };\n// OrderBy + Select + string.Join\n",
                    "solution": "using System;\nusing System.Linq;\n\nstring[] names = { \"bob\", \"ana\" };\nConsole.WriteLine(string.Join(\",\", names.OrderBy(n => n).Select(n => n.ToUpperInvariant())));\n",
                    "expectedStdout": "ANA,BOB",
                    "timeoutMs": 120000,
                    "hint": "string.Join(\",\", ...) и ToUpperInvariant().",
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
                    "task": "Отсортируйте имена { \"bob\", \"ana\" } по алфавиту и напечатайте их в верхнем регистре через запятую. Ожидается ANA,BOB.",
                    "starterCode": "string[] names = { \"bob\", \"ana\" };\n// OrderBy + Select + string.Join\n",
                    "solution": "string[] names = { \"bob\", \"ana\" };\nConsole.WriteLine(string.Join(\",\", names.OrderBy(n => n).Select(n => n.ToUpperInvariant())));\n",
                    "expectedStdout": "ANA,BOB",
                    "timeoutMs": 120000,
                    "hint": "string.Join(\",\", ...) и ToUpperInvariant().",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'csa-l4-s5',
              title: 'Проверка: уровни конфигурации',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Какими способами настраивается каждое свойство модели? Отметьте все подходящие колонки.',
                columns: [
                  'Соглашение',
                  'Атрибут',
                  'Fluent API',
                ],
                rows: [
                  {
                    label: 'Owned-тип в колонках владельца',
                    correct: [
                      'Fluent API',
                    ],
                  },
                  {
                    label: 'Максимальная длина строки',
                    correct: [
                      'Атрибут',
                      'Fluent API',
                    ],
                  },
                  {
                    label: 'Обязательность non-nullable ссылки',
                    correct: [
                      'Соглашение',
                      'Атрибут',
                      'Fluent API',
                    ],
                  },
                  {
                    label: 'Каскадное удаление',
                    correct: [
                      'Fluent API',
                    ],
                  },
                  {
                    label: 'Составной индекс',
                    correct: [
                      'Атрибут',
                      'Fluent API',
                    ],
                  },
                  {
                    label: 'Глобальный фильтр запросов',
                    correct: [
                      'Fluent API',
                    ],
                  },
                ],
                explanation: 'Соглашения покрывают базовые случаи: ключ по `Id`, обязательность по nullable reference types, имена таблиц и внешних ключей. Атрибуты (`[Required]`, `[MaxLength]`, `[Index]`) удобны для простых правил, но не умеют owned-типы, query filters и тонкую настройку каскадов. Fluent API в `OnModelCreating` — самый полный уровень и имеет приоритет над атрибутами и соглашениями. Если правило выражается атрибутом, это не значит, что его там стоит держать: в крупном проекте конфигурацию собирают в одном месте.',
              },
            },
          ],
        },
        {
          id: 'csa-l5',
          title: 'Миграции и связи',
          minutes: 40,
          steps: [
            {
              id: 'csa-l5-s1',
              title: 'Миграции: модель как версионируемая схема',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Миграция — это сгенерированный код изменения схемы плюс снимок модели (`ModelSnapshot`), по которому EF Core считает следующий diff. Применённые миграции записываются в таблицу `__EFMigrationsHistory`; менять уже применённую миграцию нельзя — создавайте новую. В production схему обычно применяют отдельным шагом деплоя: идемпотентным SQL-скриптом или bundle, а не вызовом `Database.Migrate()` из каждого инстанса приложения. Иначе несколько реплик одновременно полезут менять схему и будут конкурировать за блокировки. Порядок деплоя тоже часть миграции: сначала выпускайте обратно-совместимое изменение схемы, затем код; удаление колонки — отдельным релизом, когда старый код перестал её читать. Это expand/contract, а не «поменяли всё за один деплой».',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Безопасный цикл миграции',
                  code: '# 1. Создать миграцию после изменения модели\ndotnet ef migrations add AddOrderIndex\n\n# 2. Проверить сгенерированные Up/Down и SQL\ndotnet ef migrations script --idempotent -o artifacts/migrate.sql\n\n# 3. Применить к локальной базе\ndotnet ef database update\n\n# 4. Проверить в CI, что модель не разошлась с миграциями (EF Core 8+)\ndotnet ef migrations has-pending-model-changes\n\n# 5. Собрать bundle для деплоя без SDK\ndotnet ef migrations bundle -o artifacts/efbundle',
                },
                {
                  type: 'list',
                  items: [
                    'Одна миграция — одно логическое изменение; не смешивайте рефакторинг и новую функциональность.',
                    'Проверяйте SQL: при переименовании свойства EF Core может предложить `DROP COLUMN` и `ADD COLUMN`.',
                    '`Down` нужен для отката, но в production откат чаще делают новой миграцией вперёд.',
                    'Снимок модели коммитится вместе с миграцией; конфликт снимка в PR решается пересозданием миграции.',
                    'Пустая миграция — сигнал, что модель не изменилась или конфигурация не подключена.',
                  ],
                },
                {
                  type: 'note',
                  text: '`dotnet ef` — отдельный инструмент: держите `dotnet-ef` той же мажорной версии, что и пакет `Microsoft.EntityFrameworkCore.Design`. В CI ставьте его локально через manifest и `dotnet tool restore`, а не глобально на агенте.',
                },
              ],
            },
            {
              id: 'csa-l5-s2',
              title: 'Связи: one-to-many и many-to-many',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'One-to-many: внешний ключ лежит на зависимой стороне (`OrderItem.OrderId`), principal — `Order.Items`. Обязательность определяется nullability: non-nullable FK — обязательная связь, `int?` — необязательная. Many-to-many в EF Core 8/9 можно не описывать вручную: EF создаст join-таблицу, но если в связи есть полезные поля (дата, роль, количество), нужна явная join-сущность и `UsingEntity`. Каскады задаются на стороне зависимости и должны быть согласованы с ограничениями БД.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Явная join-сущность ProductTag',
                  code: 'public sealed class ProductTag\n{\n    public int ProductId { get; set; }\n    public int TagId { get; set; }\n    public DateTime AddedAt { get; set; }\n}\n\npublic sealed class ProductConfiguration : IEntityTypeConfiguration<Product>\n{\n    public void Configure(EntityTypeBuilder<Product> b)\n    {\n        b.HasIndex(p => p.Sku).IsUnique();\n\n        b.HasMany(p => p.Tags)\n         .WithMany(t => t.Products)\n         .UsingEntity<ProductTag>(\n             join => join.HasOne<Tag>()\n                 .WithMany()\n                 .HasForeignKey(pt => pt.TagId),\n             join => join.HasOne<Product>()\n                 .WithMany()\n                 .HasForeignKey(pt => pt.ProductId),\n             join =>\n             {\n                 join.HasKey(pt => new { pt.ProductId, pt.TagId });\n                 join.Property(pt => pt.AddedAt)\n                     .HasDefaultValueSql("now()");\n             });\n    }\n}',
                },
                {
                  type: 'mermaid',
                  caption: 'Схема связей заказа, товара и тега',
                  code: 'erDiagram\n    CUSTOMER ||--o{ ORDER : places\n    ORDER ||--|{ ORDER_ITEM : contains\n    PRODUCT ||--o{ ORDER_ITEM : "ordered as"\n    PRODUCT }o--o{ TAG : "via PRODUCT_TAG"\n    PRODUCT_TAG {\n        int ProductId PK\n        int TagId PK\n        datetime AddedAt\n    }',
                },
                {
                  type: 'note',
                  text: 'По умолчанию обязательная связь удаляется каскадом, необязательная — `ClientSetNull`: EF обнуляет FK в памяти, а в БД `ON DELETE` может отсутствовать. Явно задавайте `OnDelete` и проверяйте, что миграция создала ожидаемое поведение. Циклические каскадные пути PostgreSQL не пропустит — разрывайте их через `Restrict` или `SetNull`.',
                },
              ],
            },
            {
              id: 'csa-l5-s3',
              title: 'Проверка: порядок работы с миграцией',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Упорядочьте безопасный цикл изменения схемы: от правки модели до применения в production.',
                items: [
                  'Прочитать `Up`/`Down` и сгенерированный SQL',
                  'Сгенерировать идемпотентный SQL-скрипт',
                  'Изменить модель и конфигурацию EF Core',
                  'Применить скрипт в CI/CD после резервной копии',
                  'Выполнить `dotnet ef migrations add <Name>`',
                  'Применить миграцию к локальной БД и прогнать тесты',
                ],
                correct: [
                  'Изменить модель и конфигурацию EF Core',
                  'Выполнить `dotnet ef migrations add <Name>`',
                  'Прочитать `Up`/`Down` и сгенерированный SQL',
                  'Применить миграцию к локальной БД и прогнать тесты',
                  'Сгенерировать идемпотентный SQL-скрипт',
                  'Применить скрипт в CI/CD после резервной копии',
                ],
                explanation: 'Миграция создаётся только после изменения модели, иначе она будет пустой. Чтение `Up`/`Down` и SQL — обязательный шаг: EF Core может предложить destructive change, который удалит данные. Локальный прогон и тесты ловят ошибки раньше CI. В production применяется идемпотентный скрипт или bundle под отдельной учётной записью после резервной копии; `Database.Migrate()` на старте каждого инстанса плохо масштабируется и создаёт гонки.',
              },
            },
            {
              id: 'csa-l5-s4',
              title: 'Каскады, индексы, транзакции и CI',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`DeleteBehavior` определяет судьбу зависимых строк: `Cascade` удаляет, `Restrict` запрещает, `SetNull` обнуляет FK, `NoAction` оставляет решение БД. EF Core применяет каскад и в change tracker, и в схеме, поэтому поведение нужно проверять в обоих местах. Индексы обязательны на внешних ключах, на колонках фильтрации и сортировки, а также для уникальных бизнес-ключей. Транзакция начинается автоматически на `SaveChanges`, но если в операции несколько `SaveChanges` или несколько агрегатов, нужна явная транзакция. На большой таблице PostgreSQL индекс создавайте через `CREATE INDEX CONCURRENTLY` в миграции с `suppressTransaction: true`, иначе запись в таблицу встанет на время построения. Проверяйте размер индексов: неиспользуемые индексы замедляют вставку и едят диск.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Явная транзакция внутри execution strategy',
                  code: 'var strategy = db.Database.CreateExecutionStrategy();\n\nawait strategy.ExecuteAsync(async () =>\n{\n    await using var tx = await db.Database.BeginTransactionAsync();\n\n    var order = await db.Orders.SingleAsync(o => o.Number == number);\n    order.Status = OrderStatus.Paid;\n    db.Payments.Add(new Payment\n    {\n        OrderId = order.Id,\n        Amount = order.Total\n    });\n\n    await db.SaveChangesAsync();\n    await tx.CommitAsync();\n});',
                },
                {
                  type: 'list',
                  items: [
                    '`SaveChangesAsync` атомарен: либо все изменения, либо ни одного.',
                    'Execution strategy нужен для ретраев; транзакция создаётся внутри `ExecuteAsync`.',
                    'Индексы: FK, `created_at`, уникальные бизнес-ключи; план проверяйте через `EXPLAIN (ANALYZE, BUFFERS)`.',
                    'CI: `has-pending-model-changes`, сборка скрипта, применение под отдельным пользователем, бэкап.',
                    'Zero-downtime: expand → backfill → contract; старый и новый код должны работать со схемой одновременно.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не включайте `Database.Migrate()` в `Program.cs` для multi-instance production: реплики стартуют одновременно и конкурируют за блокировки. Вынесите миграцию в отдельный job или init-container, а приложение проверяйте health check-ом готовности схемы.',
                },
              ],
            },
            {
              id: 'csa-l5-s5',
              title: 'Практика: связи и индекс в модели',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Опишите в `OnModelCreating` связи и индекс: `Order` → много `OrderItem` с каскадным удалением, `Product` ↔ `Tag` через явную `ProductTag` с составным ключом, уникальный индекс по `Product.Sku`.',
                starterCode: 'public sealed class AppDbContext(DbContextOptions<AppDbContext> options)\n    : DbContext(options)\n{\n    public DbSet<Order> Orders => Set<Order>();\n    public DbSet<Product> Products => Set<Product>();\n    public DbSet<Tag> Tags => Set<Tag>();\n\n    protected override void OnModelCreating(ModelBuilder modelBuilder)\n    {\n        // TODO: one-to-many Order -> OrderItem\n\n        // TODO: many-to-many Product <-> Tag через ProductTag\n\n        // TODO: уникальный индекс по Product.Sku\n    }\n}',
                mustInclude: [
                  {
                    pattern: 'HasMany\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.Items\\s*\\)',
                    message: 'Опишите one-to-many через HasMany(o => o.Items).',
                  },
                  {
                    pattern: 'OnDelete\\s*\\(\\s*DeleteBehavior\\.Cascade\\s*\\)',
                    message: 'Для связи Order → OrderItem укажите каскадное удаление.',
                  },
                  {
                    pattern: 'UsingEntity\\s*<\\s*ProductTag\\s*>',
                    message: 'Для связи с полезными полями нужна явная join-сущность через UsingEntity<ProductTag>.',
                  },
                  {
                    pattern: 'HasKey\\s*\\(\\s*\\w+\\s*=>\\s*new',
                    message: 'Задайте составной ключ ProductTag через HasKey.',
                  },
                  {
                    pattern: 'HasIndex\\s*\\(\\s*\\w+\\s*=>\\s*\\w+\\.Sku\\s*\\)',
                    message: 'Добавьте индекс по Product.Sku.',
                  },
                  {
                    pattern: 'IsUnique\\s*\\(\\s*\\)',
                    message: 'Индекс по Sku должен быть уникальным.',
                  },
                ],
                explanation: 'Для one-to-many зависимая сторона — `OrderItem`: `HasMany(o => o.Items).WithOne().HasForeignKey(i => i.OrderId).OnDelete(DeleteBehavior.Cascade)`. В many-to-many с датой нужна явная join-сущность: `UsingEntity<ProductTag>` создаёт таблицу, а `HasKey` задаёт составной первичный ключ, который заодно защищает от дублей пары. Уникальный индекс по `Sku` — бизнес-ограничение на уровне БД, а не только проверка в коде. Не забудьте, что миграция должна отразить и FK, и индексы.',
              },
            },
          ],
        },
        {
          id: 'csa-l6',
          title: 'LINQ to Entities и производительность',
          minutes: 40,
          steps: [
            {
              id: 'csa-l6-s1',
              title: 'IQueryable: выражение, а не коллекция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`IQueryable<T>` описывает запрос как дерево выражений: EF Core переводит его в SQL только в момент материализации (`ToListAsync`, `FirstOrDefaultAsync`, `CountAsync`). До этого запрос можно собирать по частям: `Where` добавляет условие, `OrderBy` — сортировку, `Select` — проекцию. `IEnumerable<T>` после `AsEnumerable` или `ToList` исполняется в памяти, и дальнейшие `Where` уже не попадут в SQL. Отсюда правило: граница между SQL и памятью должна быть явной и как можно ближе к выдаче результата. Композиция не выполняет запрос: каждый оператор добавляет узел дерева, а провайдер переводит всё дерево целиком. Поэтому `Where` после `Select` может не найти нужное свойство — проекция уже сузила форму, и порядок операторов имеет значение.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Композиция запроса и просмотр SQL',
                  code: 'IQueryable<Order> query = db.Orders;\n\nif (status is not null)\n    query = query.Where(o => o.Status == status);\n\nif (from is not null)\n    query = query.Where(o => o.CreatedAt >= from);\n\nquery = query.OrderByDescending(o => o.CreatedAt);\n\n// SQL можно посмотреть до выполнения\nConsole.WriteLine(query.ToQueryString());\n\nvar page = await query\n    .Skip((pageNumber - 1) * pageSize)\n    .Take(pageSize)\n    .Select(o => new OrderDto(o.Id, o.Number, o.CreatedAt))\n    .ToListAsync();',
                },
                {
                  type: 'list',
                  items: [
                    '`IQueryable` — запрос, `IEnumerable` — уже данные в памяти.',
                    'Материализация: `ToListAsync`, `ToArrayAsync`, `FirstOrDefaultAsync`, `CountAsync`.',
                    '`AsEnumerable` или `AsAsyncEnumerable` — явная граница клиентской обработки.',
                    '`ToQueryString` показывает SQL без выполнения — первый инструмент отладки.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Провайдер транслирует не всё: методы вашего класса, сложные строковые операции и кастомный C# в `Where` вызовут исключение перевода. EF Core 8 умеет больше, но границы проверяйте через `ToQueryString` и тесты. Возвращать `IQueryable` из репозитория наружу опасно: вызывающий код добавит неподдерживаемую операцию или случайно материализует весь граф.',
                },
              ],
            },
            {
              id: 'csa-l6-s2',
              title: 'Проекции, Include и проблема N+1',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'N+1 — это один запрос за списком плюс отдельный запрос на каждую строку. В EF Core ленивая загрузка не включена по умолчанию, но N+1 легко получить циклом с `Where(...).ToListAsync()` по каждой сущности или обращением к navigation при включённом lazy loading. Лечение — проекция в DTO (`Select`) или явный `Include`, когда нужен весь граф. `Include` с несколькими коллекциями даёт декартово произведение строк — здесь помогает `AsSplitQuery`. Ещё один источник N+1 — сериализация сущности с ленивыми связями: JSON-сериализатор обходит navigation и добивает базу запросами.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Плохо: запрос в цикле. Хорошо: проекция в DTO',
                  code: '// ПЛОХО: 1 запрос за заказами + N запросов за позициями\nvar orders = await db.Orders.AsNoTracking().ToListAsync();\nforeach (var order in orders)\n    order.Items = await db.OrderItems\n        .Where(i => i.OrderId == order.Id)\n        .ToListAsync();\n\n// ХОРОШО: один запрос, только нужные поля\nvar dtos = await db.Orders\n    .AsNoTracking()\n    .OrderByDescending(o => o.CreatedAt)\n    .Select(o => new OrderDto(\n        o.Id,\n        o.Number,\n        o.Items.Select(i => new ItemDto(i.Sku, i.Quantity)).ToList()))\n    .Take(50)\n    .ToListAsync();',
                },
                {
                  type: 'list',
                  items: [
                    'Симптом: время ответа растёт линейно с числом строк, в логах — одинаковая пачка SQL.',
                    'Проекция в DTO лучше `Include`: меньше колонок, нет tracking, нет лишних данных.',
                    '`Include` нужен, когда без графа не обойтись; фильтруйте и пагинируйте до загрузки.',
                    '`AsSplitQuery` разбивает запрос с коллекциями на несколько и убирает дубли строк.',
                    'Считайте запросы в интеграционном тесте или по логам EF Core.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Пагинация с `Include` коллекции требует явного `OrderBy`: EF Core ограничивает principal подзапросом, но при нескольких коллекциях JOIN размножает строки и запрос дорожает. Для больших страниц используйте проекцию или `AsSplitQuery`, а `TotalCount` считайте отдельным запросом. Проверяйте план: иногда дешевле два запроса, чем один широкий JOIN.',
                },
              ],
            },
            {
              id: 'csa-l6-s3',
              title: 'Проверка: стоимость N+1',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'В таблице 5 заказов. Код загружает все заказы одним запросом, затем в цикле по каждому заказу отдельно запрашивает его позиции (`OrderItems.Where(...).ToListAsync()`). Сколько всего SQL-запросов уйдёт в PostgreSQL?',
                correct: 6,
                placeholder: 'Число запросов',
                explanation: 'Один запрос за списком заказов плюс пять запросов за позициями — итого 6. Это классический N+1: при 500 заказах будет 501 запрос. Лечится проекцией с вложенным `Select` (один SQL) или `Include(o => o.Items)` для загрузки графа. Проверяйте количество запросов в тесте, а не только время ответа: в интеграционном тесте удобно считать SQL через logger категории `Microsoft.EntityFrameworkCore.Database.Command`.',
              },
            },
            {
              id: 'csa-l6-s4',
              title: 'AsNoTracking, compiled queries и логирование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Tracking стоит денег: EF Core создаёт записи change tracker, сравнивает значения при `SaveChanges` и держит сущности в памяти. Для чтения без последующего изменения используйте `AsNoTracking`; если в графе повторяются сущности и нужна identity, `AsNoTrackingWithIdentityResolution`. Для горячих запросов с фиксированной формой применяйте `EF.CompileAsyncQuery`: компиляция в делегат убирает расходы на построение выражения, но кэш привязан к форме запроса — разные формы сводят выигрыш к нулю.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Compiled query и логирование SQL',
                  code: 'private static readonly Func<AppDbContext, int, Task<OrderDto?>> GetOrder =\n    EF.CompileAsyncQuery((AppDbContext db, int id) =>\n        db.Orders\n          .AsNoTracking()\n          .Where(o => o.Id == id)\n          .Select(o => new OrderDto(o.Id, o.Number, o.Items.Count))\n          .FirstOrDefault());\n\nvar order = await GetOrder(db, id);\n\nbuilder.Services.AddDbContext<AppDbContext>(options => options\n    .UseNpgsql(connectionString)\n    .LogTo(Console.WriteLine, LogLevel.Information)\n    .EnableSensitiveDataLogging(builder.Environment.IsDevelopment()));',
                },
                {
                  type: 'list',
                  items: [
                    '`Include` — жадная загрузка; `ThenInclude` — вложенные связи.',
                    '`AsSplitQuery` при нескольких коллекциях; `AsSingleQuery` — если важен единый снимок.',
                    '`LogTo` или `ILoggerFactory` плюс категория `Microsoft.EntityFrameworkCore.Database.Command`.',
                    '`EnableSensitiveDataLogging` — только dev: в SQL попадут параметры и персональные данные.',
                    '`ToQueryString` и `EXPLAIN (ANALYZE, BUFFERS)` — до и после оптимизации.',
                    '`TagWith("orders-page")` добавляет комментарий в SQL — удобно искать запрос в `pg_stat_statements`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Кэш compiled query чувствителен к форме выражения: `Where(o => o.Status == status)` с параметром — одна форма, а `Where(o => o.Status == OrderStatus.Paid)` с константой — другая. Не подставляйте значения интерполяцией строк в LINQ и не собирайте выражения рефлексией без необходимости: это ломает и кэш, и параметризацию.',
                },
              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Для массива { 1, 2, 3, 4 } напечатайте сумму чётных через LINQ. Ожидается 6.",
                    "starterCode": "int[] nums = { 1, 2, 3, 4 };\n// Where + Sum\n",
                    "solution": "int[] nums = { 1, 2, 3, 4 };\nint sum = 0;\nforeach (var n in nums)\n    if (n % 2 == 0) sum += n;\nConsole.WriteLine(sum);\n",
                    "expectedStdout": "6",
                    "timeoutMs": 120000,
                    "hint": "Пройдите массив циклом и проверьте чётность.",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'csa-l6-s5',
              title: 'Практика: быстрый endpoint со списком',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Оптимизируйте endpoint: вернуть страницу заказов с позициями, без tracking, только поля `OrderDto`, с сортировкой по `CreatedAt` и пагинацией `Skip/Take`. Допишите LINQ.',
                starterCode: 'app.MapGet("/orders", async (AppDbContext db, int page, int size) =>\n{\n    // TODO: AsNoTracking, OrderBy, Skip/Take, Select в OrderDto\n    return await db.Orders.ToListAsync();\n});\n\npublic sealed record OrderDto(\n    int Id,\n    string Number,\n    DateTime CreatedAt,\n    List<ItemDto> Items);\n\npublic sealed record ItemDto(string Sku, int Quantity);',
                mustInclude: [
                  {
                    pattern: 'AsNoTracking\\s*\\(\\s*\\)',
                    message: 'Для чтения отключите tracking через AsNoTracking.',
                  },
                  {
                    pattern: 'Select\\s*\\(\\s*\\w+\\s*=>\\s*new\\s+OrderDto',
                    message: 'Проецируйте результат в OrderDto прямо в SQL.',
                  },
                  {
                    pattern: '\\.Items\\s*\\.\\s*Select\\s*\\(',
                    message: 'Позиции спроецируйте вложенным Select, а не отдельным запросом.',
                  },
                  {
                    pattern: 'OrderBy(?:Descending)?\\s*\\(',
                    message: 'Отсортируйте заказы по CreatedAt.',
                  },
                  {
                    pattern: 'Skip\\s*\\(',
                    message: 'Добавьте Skip для пагинации.',
                  },
                  {
                    pattern: 'Take\\s*\\(',
                    message: 'Добавьте Take для пагинации.',
                  },
                  {
                    pattern: 'To(?:List|Array)Async\\s*\\(',
                    message: 'Материализуйте результат асинхронно.',
                  },
                ],
                explanation: 'Один запрос с проекцией возвращает только нужные колонки и не создаёт tracking-записей. Вложенный `Select` по `Items` транслируется в JOIN и позволяет не делать N+1. Пагинация применяется к заказам: `OrderByDescending(o => o.CreatedAt).Skip((page - 1) * size).Take(size)`. Для больших страниц `Skip` деградирует — в hot path переходите на keyset-пагинацию по `CreatedAt` и `Id`.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csa-m3',
      title: 'ASP.NET Core',
      lessons: [
        {
          id: 'csa-l7',
          title: 'Minimal API и DI',
          minutes: 30,
          steps: [
            {
              id: 'csa-l7-s1',
              title: 'Маршруты и привязка параметров',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Minimal API — не «урезанный MVC», а другой способ сборки endpoint-ов: маршрут, делегат и метаданные регистрируются в одном месте, а конвейер строится на `WebApplication`. Шаблон маршрута задаёт и сопоставление, и источник привязки: `{id:int}` требует целое, `{slug?}` делает сегмент необязательным, `{**path}` ловит остаток URL. Ограничения (`int`, `guid`, `min(1)`, `length(3,20)`, `regex(...)`) — это фильтр маршрутизации, а не валидация бизнес-правил: запрос с `abc` в `{id:int}` не дойдёт до кода и получит 404, а не 400. Группы `MapGroup` задают общий префикс, теги OpenAPI, фильтры и требования авторизации, поэтому один `RequireAuthorization` на группе закрывает все вложенные маршруты.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Группа, ограничения и типизированные результаты',
                  code: 'var items = app.MapGroup("/api/items").WithTags("Items");\n\nitems.MapGet("/{id:int}", async (int id, IItemService svc, CancellationToken ct) =>\n{\n    var item = await svc.GetAsync(id, ct);\n    return item is null ? Results.NotFound() : Results.Ok(item);\n});\n\nitems.MapGet("/", async ([AsParameters] ItemsQuery query, AppDbContext db, CancellationToken ct) =>\n{\n    var page = Math.Clamp(query.Page, 1, 1000);\n    var size = Math.Clamp(query.Size, 1, 100);\n    var rows = await db.Items.AsNoTracking()\n        .Where(i => query.Search == null || i.Name.Contains(query.Search))\n        .OrderBy(i => i.Name)\n        .Skip((page - 1) * size).Take(size)\n        .Select(i => new ItemDto(i.Id, i.Name, i.Price))\n        .ToListAsync(ct);\n    return Results.Ok(new PagedResult<ItemDto>(rows, page, size));\n});\n\npublic record struct ItemsQuery(int Page = 1, int Size = 20, string? Search = null);',
                },
                {
                  type: 'table',
                  head: [
                    'Источник',
                    'Как выбирается',
                    'Пример',
                  ],
                  rows: [
                    [
                      'Route',
                      'имя совпало с параметром шаблона',
                      '`{id:int}` → `int id`',
                    ],
                    [
                      'Query',
                      'простой тип, которого нет в маршруте',
                      '`?page=2` → `int page`',
                    ],
                    [
                      'Body',
                      'сложный тип (record или class), JSON',
                      '`ItemCreate body`',
                    ],
                    [
                      'Header',
                      'только явный атрибут',
                      '`[FromHeader(Name = "X-Api-Version")] string version`',
                    ],
                    [
                      'Services',
                      'явный атрибут или keyed-сервис',
                      '`[FromServices] IClock clock`',
                    ],
                  ],
                  caption: 'Откуда minimal API берёт значения параметров',
                },
                {
                  type: 'note',
                  text: 'Атрибуты `[FromServices]` и `[FromKeyedServices("stripe")]` задают источник явно. Специальные параметры (`HttpContext`, `CancellationToken`, `ClaimsPrincipal`, `IFormFile`) связываются по типу. Для собственного типа достаточно реализовать `IParsable<T>` или `BindAsync` — тогда он читается из route/query без ручного разбора. Формы требуют `AddAntiforgery()`, `app.UseAntiforgery()` и `[FromForm]`: в .NET 8 minimal API включает антифоржери-проверку для form-binding, и без middleware запрос упадёт с 400.',
                },
              ],
            },
            {
              id: 'csa-l7-s2',
              title: 'DI lifetimes и конфигурация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Контейнер DI живёт всё время работы приложения, а scope создаётся на каждый HTTP-запрос. Время жизни — это контракт не только про производительность: singleton создаётся один раз и живёт до остановки, scoped — один экземпляр на запрос, transient — новый при каждом разрешении. Главная ошибка — captive dependency: singleton, который в конструкторе получает scoped-сервис, навсегда захватывает первый экземпляр и перестаёт видеть новые запросы. Поэтому `DbContext`, `IUnitOfWork` и всё, что зависит от запроса, регистрируется как scoped, а фоновые сервисы берут зависимости через `IServiceScopeFactory`. Для minimal API параметры обработчика разрешаются из request scope, поэтому `AppDbContext` можно просто указать в сигнатуре.',
                },
                {
                  type: 'table',
                  head: [
                    'Lifetime',
                    'Когда создаётся',
                    'Типичное применение',
                    'Риск',
                  ],
                  rows: [
                    [
                      'Singleton',
                      'Один на приложение',
                      'Кэши, настройки, `IHttpClientFactory`',
                      'Захват scoped-зависимости',
                    ],
                    [
                      'Scoped',
                      'Один на запрос или scope',
                      '`DbContext`, репозитории, текущий пользователь',
                      'Долгое удержание в фоне',
                    ],
                    [
                      'Transient',
                      'Новый при каждом resolve',
                      'Лёгкие stateless-сервисы',
                      'Раздувание графа при вложенности',
                    ],
                    [
                      'Keyed',
                      'Отдельный экземпляр по ключу',
                      'Разные реализации `IPayment`',
                      'Ключ нельзя забыть при resolve',
                    ],
                  ],
                  caption: 'Времена жизни и их цена',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Регистрация сервисов и валидируемые Options',
                  code: 'builder.Services.AddSingleton<IClock, SystemClock>();\nbuilder.Services.AddScoped<IItemService, ItemService>();\nbuilder.Services.AddTransient<IEmailSender, SmtpEmailSender>();\nbuilder.Services.AddDbContext<AppDbContext>(o =>\n    o.UseNpgsql(builder.Configuration.GetConnectionString("db")));\nbuilder.Services.AddKeyedScoped<IPayment, StripePayment>("stripe");\n\nbuilder.Services.AddOptions<JwtOptions>()\n    .Bind(builder.Configuration.GetSection("Jwt"))\n    .ValidateDataAnnotations()\n    .ValidateOnStart();',
                },
                {
                  type: 'note',
                  text: 'Порядок источников конфигурации: `appsettings.json`, затем `appsettings.{Environment}.json`, user secrets (только Development), переменные окружения — каждый следующий слой перекрывает предыдущий. В контейнерах удобно задавать `ConnectionStrings__db` и `Jwt__Key`: двойное подчёркивание заменяет `:`. Секреты не коммитят: локально — `dotnet user-secrets`, в production — Key Vault или секреты оркестратора. `IOptions<T>` — singleton и читает значения один раз; `IOptionsSnapshot<T>` — scoped и перечитывает при новом запросе; `IOptionsMonitor<T>` — singleton с подпиской на изменения.',
                },
              ],
            },
            {
              id: 'csa-l7-s3',
              title: 'Практика: DI в minimal API',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Зарегистрируйте scoped-сервис `IClock` с реализацией `Clock` и добавьте endpoint `GET /time`, который получает `IClock` через DI и возвращает `TypedResults.Ok(clock.UtcNow)`.',
                starterCode: 'var builder = WebApplication.CreateBuilder(args);\n\n// 1. Зарегистрируйте IClock -> Clock как Scoped\n\nvar app = builder.Build();\n\n// 2. Добавьте GET /time с внедрением IClock через параметр\n\napp.Run();',
                placeholder: 'builder.Services.AddScoped<...>(); app.MapGet("/time", ...);',
                mustInclude: [
                  {
                    pattern: 'AddScoped<IClock,\\s*Clock>',
                    message: 'Нужна регистрация `AddScoped<IClock, Clock>()`',
                  },
                  {
                    pattern: 'MapGet\\("/time"',
                    message: 'Добавьте маршрут `GET /time`',
                  },
                  {
                    pattern: '\\(IClock clock\\)',
                    message: 'Внедрите `IClock` параметром обработчика, а не создавайте через `new`',
                  },
                  {
                    pattern: 'TypedResults\\.Ok\\(clock\\.UtcNow\\)',
                    message: 'Верните `TypedResults.Ok(clock.UtcNow)`',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'AddSingleton<IClock',
                    message: 'Singleton закрепит один экземпляр на всё приложение — для запросных зависимостей нужен Scoped',
                  },
                  {
                    pattern: 'new Clock\\(',
                    message: 'Сервис должен приходить из контейнера, а не создаваться вручную',
                  },
                ],
                explanation: '`AddScoped<IClock, Clock>()` создаёт экземпляр на время запроса и освобождает его вместе со scope. Параметр `(IClock clock)` minimal API разрешает из request services — атрибут `[FromServices]` не обязателен. `new Clock()` внутри обработчика обходит контейнер: тесты не смогут подменить время.',
              },
            },
            {
              id: 'csa-l7-s4',
              title: 'OpenAPI и health checks',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OpenAPI в современном ASP.NET Core встроен: `builder.Services.AddOpenApi()` регистрирует генератор, `app.MapOpenApi()` отдаёт документ по `/openapi/v1.json`, а Swagger UI или Scalar подключаются отдельно. В .NET 8 тот же пакет `Microsoft.AspNetCore.OpenApi` работает иначе, а чаще берут Swashbuckle. Схема строится из сигнатур и метаданных endpoint-а: `WithSummary`, `WithDescription`, `Produces<T>`, `ProducesProblem`, `WithTags`. `TypedResults` важен не только для тестов: `Results<Ok<ItemDto>, NotFound>` даёт точные ответы в схеме, тогда как `IResult` оставляет только 200. Health checks отвечают на другой вопрос: жив ли процесс и готов ли он принимать трафик. Liveness не должен трогать внешние зависимости, readiness проверяет БД, брокер и кэш; в Kubernetes это разные probe с разными порогами.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'OpenAPI и раздельные liveness/readiness',
                  code: 'builder.Services.AddOpenApi();\nbuilder.Services.AddHealthChecks()\n    .AddCheck("self", () => HealthCheckResult.Healthy(), tags: ["live"])\n    .AddDbContextCheck<AppDbContext>("db", tags: ["ready"]);\n\nvar app = builder.Build();\napp.MapOpenApi();\napp.MapHealthChecks("/health/live", new HealthCheckOptions\n{\n    Predicate = r => r.Tags.Contains("live")\n});\napp.MapHealthChecks("/health/ready", new HealthCheckOptions\n{\n    Predicate = r => r.Tags.Contains("ready")\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Документируйте коды ошибок: `.ProducesProblem(404)` и `.ProducesValidationProblem()`',
                    'Не выставляйте `/openapi` и `/health/*` в публичный интернет без авторизации или сетевых политик',
                    'Liveness должен быть дешёвым: без БД, Redis и внешних HTTP-вызовов',
                    'Readiness с `AddDbContextCheck` даёт 503, когда БД недоступна, и балансировщик выводит под из ротации',
                    'Для JSON-ответа health check добавьте `ResponseWriter`, иначе по умолчанию вернётся `text/plain`',
                  ],
                },
                {
                  type: 'note',
                  text: '`AddDbContextCheck` из пакета `Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore` выполняет лёгкий `CanConnectAsync`; для production добавьте таймаут, иначе зависшая БД повесит probe. В ASP.NET Core документ OpenAPI можно менять через document transformer: добавить security scheme, серверы или примеры. Не включайте `MapOpenApi` в production без необходимости, а если включаете — закройте авторизацией: схема раскрывает все маршруты и модели.',
                },
              ],
            },
            {
              id: 'csa-l7-s5',
              title: 'Проверка: времена жизни и поведение',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте регистрацию в DI и поведение, которое она даёт.',
                pairs: [
                  {
                    left: '`AddSingleton`',
                    right: 'Один экземпляр на всё приложение',
                  },
                  {
                    left: '`AddScoped`',
                    right: 'Один экземпляр на HTTP-запрос',
                  },
                  {
                    left: '`AddTransient`',
                    right: 'Новый экземпляр при каждом разрешении',
                  },
                  {
                    left: '`IOptionsSnapshot`',
                    right: 'Перечитывает настройки в рамках запроса',
                  },
                  {
                    left: '`IOptionsMonitor`',
                    right: 'Отслеживает изменения и вызывает OnChange',
                  },
                ],
                shuffle: true,
                explanation: 'Singleton живёт до остановки приложения и подходит для кэшей, но опасен захватом scoped-зависимостей. Scoped — стандарт для `DbContext` и репозиториев. Transient даёт новый объект на каждый resolve. `IOptionsSnapshot` scoped и перечитывает значения при каждом запросе, `IOptionsMonitor` singleton и уведомляет об изменениях через `OnChange`; `IOptions` читает один раз.',
              },
            },
          ],
        },
        {
          id: 'csa-l8',
          title: 'Middleware, валидация и ошибки',
          minutes: 30,
          steps: [
            {
              id: 'csa-l8-s1',
              title: 'Конвейер middleware',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Конвейер ASP.NET Core — это цепочка `RequestDelegate`: каждый middleware получает `HttpContext` и ссылку на следующий компонент. `app.Use(...)` добавляет звено, `app.Run(...)` завершает цепочку и дальше не пускает, `app.Map(...)` создаёт ветку по пути, `UseWhen` — условную ветку. Порядок регистрации — это и есть порядок выполнения: `UseExceptionHandler` обязан стоять первым, иначе исключения из следующих middleware не попадут в его обработчик, а `UseAuthentication` — раньше `UseAuthorization`, иначе политика увидит анонимного пользователя. Middleware может короткозамкнуть цепочку, не вызывая `next`: так делают кэш и rate limiter. После `next` можно доработать ответ, но заголовки уже отправлены — используйте `context.Response.OnStarting`, если нужно добавить заголовок, и не пишите в тело после старта ответа.',
                },
                {
                  type: 'mermaid',
                  caption: 'Порядок звеньев в типичном API',
                  code: 'flowchart LR\n  A[Запрос] --> B[ExceptionHandler]\n  B --> C[HttpsRedirection]\n  C --> D[Authentication]\n  D --> E[Authorization]\n  E --> F[Endpoint]\n  F --> G[Ответ]',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Класс-middleware с замером времени',
                  code: 'public sealed class RequestTimingMiddleware(\n    RequestDelegate next,\n    ILogger<RequestTimingMiddleware> logger)\n{\n    public async Task InvokeAsync(HttpContext context)\n    {\n        var sw = Stopwatch.StartNew();\n        context.Response.OnStarting(() =>\n        {\n            context.Response.Headers["X-Elapsed-Ms"] =\n                sw.ElapsedMilliseconds.ToString();\n            return Task.CompletedTask;\n        });\n\n        await next(context);\n        logger.LogInformation("HTTP {Method} {Path} -> {Status} за {Elapsed} мс",\n            context.Request.Method, context.Request.Path,\n            context.Response.StatusCode, sw.ElapsedMilliseconds);\n    }\n}\n\napp.UseMiddleware<RequestTimingMiddleware>();',
                },
                {
                  type: 'note',
                  text: 'Класс-middleware регистрируется как singleton, поэтому нельзя внедрять scoped-сервисы в конструктор: получите captive dependency. Передавайте scoped-зависимость параметром `InvokeAsync` или берите её из `context.RequestServices`. `IMiddleware` регистрируется как transient и создаётся на запрос — удобно, когда нужен scoped-конструктор, но добавляет аллокацию. Не вызывайте `next` дважды и не пишите ответ в обход `Content-Type`: после начала ответа исключение уже не превратить в 500.',
                },
              ],
            },
            {
              id: 'csa-l8-s2',
              title: 'ProblemDetails, валидация и exception handler',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ошибки в API должны иметь один формат: `application/problem+json` по RFC 9457. В ASP.NET Core это `ProblemDetails`: поля `type`, `title`, `status`, `detail`, `instance` и расширения. `builder.Services.AddProblemDetails()` регистрирует фабрику, `app.UseExceptionHandler()` перехватывает необработанные исключения и отдаёт 500 в этом формате, `UseStatusCodePages()` добавляет ProblemDetails для 404/401/403. Свои исключения обрабатывают через `IExceptionHandler`: он получает `HttpContext`, исключение и `CancellationToken`, возвращает `true`, если ответ уже сформирован. В `ProblemDetails` не должно быть stack trace, SQL и текста исключения — это утечка внутренностей; полная информация идёт в лог с `TraceId`, а клиенту возвращается идентификатор для поддержки. Для validation-ошибок формат другой: `ValidationProblemDetails` с `errors: { поле: [сообщения] }`, его удобно отдавать через `TypedResults.ValidationProblem`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Глобальный обработчик исключений',
                  code: 'public sealed class ApiExceptionHandler(\n    ILogger<ApiExceptionHandler> logger) : IExceptionHandler\n{\n    public async ValueTask<bool> TryHandleAsync(\n        HttpContext ctx, Exception ex, CancellationToken ct)\n    {\n        var (status, title) = ex switch\n        {\n            NotFoundException => (StatusCodes.Status404NotFound, "Не найдено"),\n            _ => (StatusCodes.Status500InternalServerError, "Ошибка")\n        };\n\n        logger.LogError(ex, "Unhandled exception. TraceId={TraceId}",\n            ctx.TraceIdentifier);\n        ctx.Response.StatusCode = status;\n        await ctx.Response.WriteAsJsonAsync(new ProblemDetails\n        {\n            Status = status,\n            Title = title,\n            Extensions = { ["traceId"] = ctx.TraceIdentifier }\n        }, ct);\n        return true;\n    }\n}\n\nbuilder.Services.AddProblemDetails();\nbuilder.Services.AddExceptionHandler<ApiExceptionHandler>();\napp.UseExceptionHandler();',
                },
                {
                  type: 'list',
                  items: [
                    'Валидируйте на границе: DataAnnotations через endpoint filter или FluentValidation',
                    'Возвращайте 400 с `errors`, а не 500 из-за `NullReferenceException`',
                    'Не отдавайте `ex.Message` наружу, если он может содержать SQL',
                  ],
                },
                {
                  type: 'note',
                  text: '`UseExceptionHandler` и `UseStatusCodePages` ставьте до маршрутизации, иначе часть исключений пройдёт мимо. В Development оставьте `UseDeveloperExceptionPage` только для локальной отладки — он показывает stack trace. Для 401/403 без тела проверьте, что `UseStatusCodePages` включён: иначе клиент получит пустой ответ.',
                },
              ],
            },
            {
              id: 'csa-l8-s3',
              title: 'Практика: middleware корреляции',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Допишите middleware, который добавляет заголовок `X-Request-Id` из `context.TraceIdentifier` (если клиент не прислал свой), замеряет время и логирует метод, путь, статус и длительность.',
                starterCode: 'var app = builder.Build();\n\napp.Use(async (context, next) =>\n{\n    // 1. Возьмите requestId из заголовка или TraceIdentifier\n    // 2. Замерьте время\n    // 3. Вызовите следующий middleware\n    // 4. Залогируйте результат\n});\n\napp.Run();',
                placeholder: 'app.Use(async (context, next) => { ... });',
                mustInclude: [
                  {
                    pattern: 'context\\.TraceIdentifier',
                    message: 'Используйте `context.TraceIdentifier` как fallback для идентификатора',
                  },
                  {
                    pattern: '"X-Request-Id"',
                    message: 'Заголовок должен называться `X-Request-Id`',
                  },
                  {
                    pattern: 'await next\\(context\\)',
                    message: 'Middleware обязан вызвать `await next(context)`',
                  },
                  {
                    pattern: 'Stopwatch\\.StartNew\\(\\)',
                    message: 'Замерьте длительность через `Stopwatch.StartNew()`',
                  },
                  {
                    pattern: 'LogInformation',
                    message: 'Логируйте результат через `ILogger`, а не `Console`',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'Console\\.WriteLine',
                    message: 'В приложении используйте `ILogger`, `Console` обходит уровни и структуру',
                  },
                ],
                explanation: 'Идентификатор берут из входящего `X-Request-Id`, если он есть, иначе из `TraceIdentifier`. Заголовок ответа нужно установить до вызова `next`, а длительность — после. `ILogger` с шаблоном `{Method} {Path} {Status} {Elapsed}` даёт структурированную запись, по которой можно фильтровать.',
              },
            },
            {
              id: 'csa-l8-s4',
              title: 'Логирование запросов и наблюдаемость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Логирование — часть контракта эксплуатации. `ILogger<T>` пишет структурированные сообщения: шаблон с именованными плейсхолдерами компилируется один раз, а значения попадают в JSON как поля, по которым можно фильтровать. Интерполяция строки (`$"..."`) ломает структуру и создаёт строку даже при выключенном уровне — не используйте её в шаблоне. Уровни: `Trace/Debug` — диагностика, `Information` — значимые события (старт, миграции, HTTP-запрос), `Warning` — деградация, `Error` — исключение, требующее внимания. `HttpLogging` middleware логирует метод, путь, статус, длительность и (опционально) тела; тела и заголовки авторизации включайте только осознанно, иначе в логах окажутся пароли, токены и персональные данные. Корреляция запроса держится на `Activity.Current` и `TraceIdentifier`: один `TraceId` должен связать лог приложения, SQL-запрос EF Core и вызов внешнего сервиса.',
                },
                {
                  type: 'table',
                  head: [
                    'Событие',
                    'Уровень',
                    'Что не писать',
                  ],
                  rows: [
                    [
                      'HTTP-запрос завершён',
                      'Information',
                      'Тело, cookies, `Authorization`',
                    ],
                    [
                      'Необработанное исключение',
                      'Error + stack trace',
                      'Только один раз, на верхнем уровне',
                    ],
                    [
                      'Миграции при старте',
                      'Information',
                      'Строку подключения с паролем',
                    ],
                    [
                      'Проверка health',
                      'Debug',
                      'Каждый вызов kubelet в Information',
                    ],
                  ],
                  caption: 'Что и на каком уровне логировать',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'HttpLogging и scope с TraceId',
                  code: 'builder.Services.AddHttpLogging(o =>\n{\n    o.LoggingFields = HttpLoggingFields.RequestMethod\n        | HttpLoggingFields.RequestPath\n        | HttpLoggingFields.ResponseStatusCode\n        | HttpLoggingFields.Duration;\n    o.CombineLogs = true;\n});\n\napp.UseHttpLogging();\napp.Use(async (ctx, next) =>\n{\n    using var scope = app.Logger.BeginScope(new Dictionary<string, object?>\n    {\n        ["TraceId"] = Activity.Current?.TraceId.ToString() ?? ctx.TraceIdentifier,\n        ["Path"] = ctx.Request.Path.Value\n    });\n    var sw = Stopwatch.StartNew();\n    await next(ctx);\n    app.Logger.LogInformation("HTTP {Method} {Path} -> {Status} за {Elapsed} мс",\n        ctx.Request.Method, ctx.Request.Path,\n        ctx.Response.StatusCode, sw.ElapsedMilliseconds);\n});',
                },
                {
                  type: 'note',
                  text: 'Если `Activity.Current` равен null, fallback на `HttpContext.TraceIdentifier` обязателен — иначе поле `TraceId` будет пустым. `AddHttpLogging` не логирует тело по умолчанию: включение `Request/ResponseBody` без редактирования превращает лог в хранилище секретов. Настройте `LogLevel` для категорий `Microsoft.AspNetCore.HttpLogging` и `Microsoft.EntityFrameworkCore.Database.Command`: в production `Information` для команд БД — это шум.',
                },
              ],
            },
            {
              id: 'csa-l8-s5',
              title: 'Проверка: порядок middleware',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте звенья конвейера в правильном порядке для типичного API (сверху вниз).',
                items: [
                  'UseExceptionHandler',
                  'UseHttpsRedirection',
                  'UseHttpLogging',
                  'UseAuthentication',
                  'UseAuthorization',
                  'MapGet("/api/items")',
                ],
                correct: [
                  'UseExceptionHandler',
                  'UseHttpsRedirection',
                  'UseHttpLogging',
                  'UseAuthentication',
                  'UseAuthorization',
                  'MapGet("/api/items")',
                ],
                explanation: 'Exception handler стоит первым, чтобы ловить исключения всей цепочки и превращать их в ProblemDetails. HTTPS-редирект выполняется до тяжёлой работы. HttpLogging должен видеть финальный статус, поэтому его ставят после исключений, но до auth. Аутентификация обязана идти раньше авторизации: политика проверяет уже заполненный `ClaimsPrincipal`.',
              },
            },
          ],
        },
        {
          id: 'csa-l9',
          title: 'Auth и EF в API',
          minutes: 35,
          steps: [
            {
              id: 'csa-l9-s1',
              title: 'JWT bearer и Identity',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Аутентификация отвечает на вопрос «кто ты», авторизация — «что тебе можно». В API на JWT первая реализуется `AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(...)`: middleware читает заголовок `Authorization: Bearer <token>`, проверяет подпись, issuer, audience, срок жизни и только потом создаёт `ClaimsPrincipal`. Если проверка не прошла, endpoint с `RequireAuthorization` вернёт 401, а не 403. JWT — подписанный, но не зашифрованный контейнер: полезная нагрузка читается кем угодно, поэтому в claims не кладут пароли, персональные данные и внутренние идентификаторы, которые нельзя раскрывать. `ClockSkew` по умолчанию 5 минут — для короткоживущих access-токенов его уменьшают до 30 секунд.',
                },
                {
                  type: 'mermaid',
                  caption: 'Выпуск и проверка access-токена',
                  code: 'sequenceDiagram\n  participant C as Клиент\n  participant A as API /auth/token\n  participant I as UserManager\n  participant R as API /items\n  C->>A: email + password\n  A->>I: CheckPasswordAsync\n  I-->>A: user + roles\n  A-->>C: access JWT (15 мин) + refresh\n  C->>R: Authorization: Bearer ...\n  R->>R: подпись, issuer, audience, exp\n  R-->>C: 200 + ClaimsPrincipal',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Настройка JwtBearer',
                  code: 'builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)\n    .AddJwtBearer(o =>\n    {\n        o.MapInboundClaims = false;\n        o.RequireHttpsMetadata = true;\n        o.TokenValidationParameters = new TokenValidationParameters\n        {\n            ValidateIssuer = true,\n            ValidIssuer = builder.Configuration["Jwt:Issuer"],\n            ValidateAudience = true,\n            ValidAudience = builder.Configuration["Jwt:Audience"],\n            ValidateLifetime = true,\n            IssuerSigningKey = new SymmetricSecurityKey(\n                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!)),\n            ClockSkew = TimeSpan.FromSeconds(30),\n            NameClaimType = "sub",\n            RoleClaimType = "role"\n        };\n    });',
                },
                {
                  type: 'note',
                  text: 'ASP.NET Core Identity — готовый слой пользователей, ролей, claims и хеширования паролей: `AddIdentityCore<AppUser>().AddEntityFrameworkStores<AppDbContext>()` регистрирует `UserManager`, `RoleManager` и stores. Пароли хеширует `PasswordHasher<AppUser>` (PBKDF2), свои алгоритмы писать не нужно; `SignInManager` нужен для cookie-сценариев, а для JWT-API обычно используют `UserManager.CheckPasswordAsync` и выпуск токена вручную. `MapInboundClaims = false` сохраняет имена claim-ов из токена (`sub`, `role`) и спасает от рассинхрона с `ClaimTypes.*`.',
                },
              ],
            },
            {
              id: 'csa-l9-s2',
              title: 'Авторизация по ролям и политикам',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'После аутентификации работает авторизация. `RequireAuthorization()` требует аутентифицированного пользователя, `RequireAuthorization("policy")` — выполнения политики; `AllowAnonymous()` снимает требование с endpoint-а (например, `/health/live`). Политики регистрируются в `AddAuthorizationBuilder()` и собираются из требований (`RequireRole`, `RequireClaim`, `RequireAssertion`), а не из проверок внутри обработчика. Fallback policy применяется ко всем endpoint-ам без явной авторизации — это защита от забытого `RequireAuthorization`; default policy срабатывает на `[Authorize]` без параметров. Для владельца ресурса `IAuthorizationService.AuthorizeAsync(User, resource, "OwnerOnly")` передаёт объект в handler. Роли в токене — снимок на момент выпуска: сняли роль у пользователя, а токен действует ещё 15 минут.',
                },
                {
                  type: 'table',
                  head: [
                    'Задача',
                    'Конструкция',
                    'Отказ',
                  ],
                  rows: [
                    [
                      'Только аутентифицированные',
                      '`RequireAuthorization()`',
                      '401',
                    ],
                    [
                      'Роль admin',
                      '`AddPolicy("admin", p => p.RequireRole("admin"))`',
                      '403',
                    ],
                    [
                      'Scope в токене',
                      '`RequireClaim("scope", "items.write")`',
                      '403',
                    ],
                    [
                      'Владелец объекта',
                      '`AuthorizeAsync(User, item, "OwnerOnly")`',
                      '403 или 404',
                    ],
                    [
                      'Публичный health',
                      '`AllowAnonymous()`',
                      '—',
                    ],
                  ],
                  caption: 'Какую конструкцию выбирать',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Политики, fallback и защита группы',
                  code: 'builder.Services.AddAuthorizationBuilder()\n    .SetFallbackPolicy(new AuthorizationPolicyBuilder()\n        .RequireAuthenticatedUser()\n        .Build())\n    .AddPolicy("items.write", p => p\n        .RequireAuthenticatedUser()\n        .RequireClaim("scope", "items.write"))\n    .AddPolicy("admin", p => p.RequireRole("admin"));\n\nvar api = app.MapGroup("/api/items")\n    .RequireAuthorization("items.write");\n\napi.MapPost("/", CreateItem);\napi.MapGet("/{id:int}", GetItem);\n\napp.MapGroup("/admin")\n    .RequireAuthorization("admin")\n    .MapGet("/stats", () => Results.Ok(new { users = 42 }));',
                },
                {
                  type: 'note',
                  text: '403 означает «аутентифицирован, но прав нет», 401 — «не аутентифицирован»; не смешивайте их. Fallback policy закрывает всё, включая новые endpoint-ы: не забудьте `AllowAnonymous()` для health и логина. Если роль не распознаётся, проверьте `RoleClaimType` и `MapInboundClaims`: имена `role` и `ClaimTypes.Role` должны совпадать.',
                },
              ],
            },
            {
              id: 'csa-l9-s3',
              title: 'Практика: JWT и политика',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Настройте JWT bearer с проверкой подписи и issuer; группу `/admin` защитите политикой `admin`.',
                starterCode: 'var builder = WebApplication.CreateBuilder(args);\n\nbuilder.Services.AddAuthorizationBuilder()\n    .AddPolicy("admin", p => p.RequireRole("admin"));\n\n// 1. AddAuthentication + AddJwtBearer\n\nvar app = builder.Build();\napp.UseAuthentication();\napp.UseAuthorization();\n\n// 2. Защитите группу /admin\n\napp.Run();',
                placeholder: 'builder.Services.AddAuthentication(...).AddJwtBearer(...);',
                mustInclude: [
                  {
                    pattern: 'AddAuthentication\\(JwtBearerDefaults\\.AuthenticationScheme\\)',
                    message: 'Укажите схему `JwtBearerDefaults.AuthenticationScheme`',
                  },
                  {
                    pattern: 'AddJwtBearer\\(',
                    message: 'Добавьте `AddJwtBearer` с настройкой параметров',
                  },
                  {
                    pattern: 'TokenValidationParameters',
                    message: 'Проверка подписи и issuer настраивается через `TokenValidationParameters`',
                  },
                  {
                    pattern: 'RequireAuthorization\\("admin"\\)',
                    message: 'Защитите группу через `RequireAuthorization("admin")`',
                  },
                  {
                    pattern: 'MapGroup\\("/admin"\\)',
                    message: 'Создайте группу `MapGroup("/admin")`',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'IssuerSigningKey\\s*=\\s*null',
                    message: 'Ключ подписи обязателен, иначе токен нечем проверить',
                  },
                  {
                    pattern: 'RequireHttpsMetadata\\s*=\\s*false',
                    message: 'В production не отключайте HTTPS-требование к metadata',
                  },
                ],
                explanation: '`AddAuthentication` задаёт схему по умолчанию, `AddJwtBearer` — параметры проверки: issuer, audience, lifetime и `IssuerSigningKey`. Без ключа подпись не проверяется, и любой токен пройдёт. `RequireAuthorization("admin")` на группе применяет политику ко всем вложенным endpoint-ам. Порядок middleware важен: `UseAuthentication` заполняет `User`, `UseAuthorization` проверяет политику.',
              },
            },
            {
              id: 'csa-l9-s4',
              title: 'EF Core в запросах и миграции',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`DbContext` — не потокобезопасный объект, живущий один запрос: `AddDbContext<T>()` регистрирует его scoped, и это правильно. `AsNoTracking()` отключает change tracker и ускоряет чтение; проекция в DTO через `Select` тянет только нужные колонки и спасает от N+1 лучше, чем `Include` вслепую. Пагинация обязательна: `Skip/Take` без `OrderBy` даёт нестабильные страницы. `ExecuteUpdateAsync` и `ExecuteDeleteAsync` выполняют один SQL-батч и обходят change tracker — после них не ждите, что сущность в памяти обновится. Для нескольких операций используйте транзакцию, а при включённых retry-политиках — `CreateExecutionStrategy().ExecuteAsync(...)`, иначе EF Core бросит исключение о несовместимости.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Чтение с проекцией и bulk-обновление',
                  code: 'app.MapGet("/items", async (int page, int size, AppDbContext db, CancellationToken ct) =>\n{\n    page = Math.Max(page, 1);\n    size = Math.Clamp(size, 1, 100);\n\n    var rows = await db.Items.AsNoTracking()\n        .OrderBy(i => i.Name)\n        .Skip((page - 1) * size)\n        .Take(size)\n        .Select(i => new ItemDto(i.Id, i.Name, i.Price))\n        .ToListAsync(ct);\n\n    return Results.Ok(new PagedResult<ItemDto>(rows, page, size));\n});\n\napp.MapPut("/items/{id:int}/price", async (int id, decimal price, AppDbContext db, CancellationToken ct) =>\n{\n    var affected = await db.Items\n        .Where(i => i.Id == id)\n        .ExecuteUpdateAsync(s => s.SetProperty(i => i.Price, price), ct);\n\n    return affected == 0 ? Results.NotFound() : Results.NoContent();\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Миграции на старте: `await db.Database.MigrateAsync()` в scope после `app.Build()`',
                    'Мигрируйте один экземпляр, а не каждый pod: гонка `__EFMigrationsHistory` ломает схему',
                    '`EnsureCreated()` — только для тестов и прототипов; он не совместим с миграциями',
                    'Проверяйте готовность после миграции: `/health/ready` с `AddDbContextCheck`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если приложение стартует в нескольких репликах, `MigrateAsync` на каждой — прямой путь к `duplicate key` в таблице истории миграций. Используйте распределённую блокировку (advisory lock в PostgreSQL), идемпотентный SQL-скрипт или отдельный шаг деплоя.',
                },
              ],
            },
            {
              id: 'csa-l9-s5',
              title: 'Проверка: production-настройки',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о production-настройке аутентификации и EF Core верны?',
                options: [
                  {
                    id: 'a',
                    text: 'JWT проверяется по подписи, issuer, audience и сроку жизни',
                  },
                  {
                    id: 'b',
                    text: 'DbContext регистрируют как singleton, чтобы не создавать его на каждый запрос',
                  },
                  {
                    id: 'c',
                    text: 'Миграции на старте каждого экземпляра безопасны без блокировки',
                  },
                  {
                    id: 'd',
                    text: 'Для read-only запросов уместны AsNoTracking и проекция в DTO',
                  },
                  {
                    id: 'e',
                    text: 'Fallback policy не даёт новым endpoint-ам остаться анонимными по умолчанию',
                  },
                ],
                correct: [
                  'a',
                  'd',
                  'e',
                ],
                partial: true,
                explanation: 'JWT без проверки подписи, issuer и audience принимает любой самоподписанный токен. `DbContext` обязан быть scoped: singleton разделяет change tracker между запросами и падает на конкурентном доступе. Миграции на старте нескольких реплик без блокировки дают гонку в `__EFMigrationsHistory`; нужен job, bundle или advisory lock. AsNoTracking и проекции снижают память и трафик для чтения. Fallback policy — страховка от забытого `RequireAuthorization` на новом endpoint-е.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csa-m4',
      title: 'Качество и деплой',
      lessons: [
        {
          id: 'csa-l10',
          title: 'Тесты xUnit: unit и integration',
          minutes: 40,
          steps: [
            {
              id: 'csa-l10-s1',
              title: 'Unit против integration: где проходит граница',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В ASP.NET Core тесты делят на два слоя, и путать их дорого. Юнит-тест работает с одним классом: зависимости подменены, БД нет, сеть не нужна, время фиксировано. Интеграционный тест поднимает настоящее приложение — DI-контейнер, пайплайн middleware, сериализацию, EF Core и SQL — и ходит в него по HTTP через `TestServer`. Граница определяется вопросом «что именно может сломаться»: ветвление расчёта скидки проверяет юнит-тест, а контракт `POST /orders`, коды ответов и запись в БД — только интеграционный. Интеграционный тест дороже: он поднимает хост и БД, поэтому его пишут на сценарий, а не на каждую ветку.',
                },
                {
                  type: 'p',
                  text: 'Моки дают скорость, но возвращают ровно то, что вы в них заложили. Если заглушка `ICustomerRepository` всегда отдаёт `Vip`, тест не заметит, что SQL-запрос сломан, колонка переименована миграцией или DI регистрирует другую реализацию. Поэтому мокают границы — HTTP-клиент, время, файловую систему, очередь, — а не собственный код. И не мокайте `DbContext`: LINQ to Entities проверяется только на реальном провайдере, иначе тест зелёный, а продакшн падает на трансляции запроса. Правило простое: если тесту нужно пять заглушек, вероятно, класс делает слишком много. Проверяйте, что мок вообще вызывался: `Received(1)` в NSubstitute ловит случай, когда код молча перестал ходить в зависимость.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using NSubstitute;\nusing Xunit;\n\npublic class PriceCalculatorTests\n{\n    [Fact]\n    public async Task Vip_gets_ten_percent_off()\n    {\n        var repo = Substitute.For<ICustomerRepository>();\n        repo.GetTierAsync(42, Arg.Any<CancellationToken>())\n            .Returns(Tier.Vip);\n\n        var sut = new PriceCalculator(repo);\n\n        var price = await sut.CalculateAsync(42, 100m);\n\n        Assert.Equal(90m, price);\n    }\n}',
                  caption: 'Unit-тест: репозиторий подменён, БД не нужна',
                },
                {
                  type: 'note',
                  text: 'Интеграционные тесты не заменяют юнит-тесты: они медленнее и чаще флакуют. Держите десятки быстрых юнит-тестов на бизнес-правила и единицы интеграционных на критичные пути: health, авторизацию, создание заказа, миграции.',
                },
              ],
            },
            {
              id: 'csa-l10-s2',
              title: 'Фикстуры, моки и WebApplicationFactory',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`WebApplicationFactory<Program>` поднимает приложение в памяти и отдаёт `HttpClient`, который идёт в `TestServer` без сокета и порта. Для minimal API класс `Program` по умолчанию `internal`, поэтому в конец `Program.cs` добавляют `public partial class Program { }` — иначе тестовый проект не увидит точку входа. Через `WithWebHostBuilder` фабрика позволяет заменить конфигурацию и сервисы: подставить строку подключения, выключить внешние клиенты.',
                },
                {
                  type: 'p',
                  text: 'Фикстуры xUnit задают время жизни окружения. `IClassFixture<T>` создаёт экземпляр на класс, `ICollectionFixture<T>` — один на всю коллекцию тестов; второй вариант нужен, когда поднимается контейнер БД. Для Postgres берите Testcontainers: реальный провайдер, реальные типы и ограничения. SQLite in-memory быстрее, но расходится с Postgres в регистре, типах и трансляции SQL. Миграции применяйте один раз в фикстуре, а не в каждом тесте.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'using Microsoft.AspNetCore.Hosting;\nusing Microsoft.AspNetCore.Mvc.Testing;\nusing Microsoft.EntityFrameworkCore;\nusing Microsoft.Extensions.DependencyInjection;\nusing Microsoft.Extensions.DependencyInjection.Extensions;\nusing Testcontainers.PostgreSql;\nusing Xunit;\n\npublic sealed class ApiFixture : IAsyncLifetime\n{\n    private readonly PostgreSqlContainer _db = new PostgreSqlBuilder()\n        .WithImage("postgres:16-alpine")\n        .Build();\n\n    public WebApplicationFactory<Program> Factory { get; private set; } = null!;\n\n    public async Task InitializeAsync()\n    {\n        await _db.StartAsync();\n        Factory = new WebApplicationFactory<Program>()\n            .WithWebHostBuilder(builder => builder.ConfigureServices(services =>\n            {\n                services.RemoveAll<DbContextOptions<AppDbContext>>();\n                services.AddDbContext<AppDbContext>(options =>\n                    options.UseNpgsql(_db.GetConnectionString()));\n            }));\n    }\n\n    public async Task DisposeAsync()\n    {\n        await Factory.DisposeAsync();\n        await _db.DisposeAsync();\n    }\n}',
                  caption: 'Фикстура: контейнер Postgres + фабрика с подменённым DbContext',
                },
                {
                  type: 'note',
                  text: '`IClassFixture` — окружение на класс, `ICollectionFixture` — на группу. Контейнер БД поднимайте один раз; порядок тестов не гарантирован, поэтому каждый тест создаёт свои данные.',
                },
              ],
            },
            {
              id: 'csa-l10-s3',
              title: 'Проверь себя: что ловит интеграционный тест',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что интеграционный тест через `WebApplicationFactory` проверяет лучше юнит-теста? Выберите все верные варианты.',
                options: [
                  {
                    id: 'a',
                    text: 'Трансляцию LINQ в SQL и соответствие схеме БД',
                  },
                  {
                    id: 'b',
                    text: 'Регистрацию сервисов и время жизни в DI-контейнере',
                  },
                  {
                    id: 'c',
                    text: 'Сериализацию DTO, коды ответов и заголовки',
                  },
                  {
                    id: 'd',
                    text: 'Ветвление внутри чистого метода расчёта скидки',
                  },
                  {
                    id: 'e',
                    text: 'Арифметику `decimal` в изолированном классе',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'c',
                ],
                explanation: '`WebApplicationFactory` исполняет реальный пайплайн: DI, middleware, сериализацию и EF Core. Ошибки регистрации, JSON-контракта и SQL всплывают здесь. Ветвление чистой функции и арифметику `decimal` быстрее проверять юнит-тестом: интеграционный тест для этого слишком дорог.',
              },
            },
            {
              id: 'csa-l10-s4',
              title: 'Тестовая БД, покрытие и CI',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тестовая БД должна быть одноразовой и изолированной. Дешёвый вариант — транзакция на тест с откатом, но он не подходит для DDL и кода, который сам управляет транзакциями. Надёжнее один контейнер Postgres на коллекцию и сброс состояния через Respawn или пересоздание схемы. Параллельные коллекции xUnit выполняются одновременно: либо каждая получает свою схему, либо БД-тесты собираются в одну коллекцию с отключённой параллельностью. Никогда не запускайте тесты против dev-базы: один `DELETE` без `WHERE` — и данных нет. Покрытие ветвей честнее покрытия строк: `if (x) return a; return b;` даёт 100% строк при непроверенной ветке. Покрытие — сигнал, а не цель: смотрите на ветки и на изменённые строки, а не на общий процент.',
                },
                {
                  type: 'table',
                  head: [
                    'Стратегия',
                    'Скорость',
                    'Изоляция',
                    'Когда использовать',
                  ],
                  rows: [
                    [
                      'SQLite in-memory',
                      'очень быстро',
                      'условная',
                      'простые запросы, специфика Postgres не важна',
                    ],
                    [
                      'Testcontainers Postgres',
                      'секунды на старт',
                      'полная',
                      'EF Core, JSONB, транзакции, миграции',
                    ],
                    [
                      'Respawn',
                      'миллисекунды на сброс',
                      'полная',
                      'один контейнер на всю сборку',
                    ],
                    [
                      'Транзакция с откатом',
                      'быстро',
                      'полная, кроме DDL',
                      'тесты без собственных транзакций',
                    ],
                  ],
                  caption: 'Чем платим за изоляцию',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  code: 'name: ci\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    services:\n      postgres:\n        image: postgres:16-alpine\n        env:\n          POSTGRES_PASSWORD: test\n        ports: ["5432:5432"]\n        options: >-\n          --health-cmd "pg_isready -U postgres"\n          --health-interval 5s\n          --health-retries 10\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-dotnet@v4\n        with:\n          dotnet-version: "10.0.x"\n      - run: dotnet test --collect:"XPlat Code Coverage"',
                  caption: 'Postgres как service-контейнер и сбор покрытия',
                },
                {
                  type: 'note',
                  text: 'В CI кэшируйте NuGet и публикуйте TRX/coverage как артефакты. Флакующий тест не «перезапускайте до зелёного» — изолируйте или удалите: он маскирует реальные гонки и обесценивает красный CI.',
                },

              
                {
                  "type": "csharp",
                  "csharp": {
                    "task": "Напишите локальную функцию AssertEqual(expected, actual), которая кидает исключение при расхождении. Проверьте 2 + 3 == 5 и напечатайте OK.",
                    "starterCode": "using System;\n\nAssertEqual(2 + 3, 5);\nConsole.WriteLine(\"OK\");\n\nstatic void AssertEqual(int expected, int actual)\n{\n    // сравните и бросьте Exception\n}\n",
                    "solution": "using System;\n\nAssertEqual(2 + 3, 5);\nConsole.WriteLine(\"OK\");\n\nstatic void AssertEqual(int expected, int actual)\n{\n    if (expected != actual)\n        throw new Exception($\"expected {expected}, got {actual}\");\n}\n",
                    "expectedStdout": "OK",
                    "timeoutMs": 120000,
                    "hint": "if (expected != actual) throw new Exception(...).",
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
                    "task": "Напишите локальную функцию AssertEqual(expected, actual), которая кидает исключение при расхождении. Проверьте 2 + 3 == 5 и напечатайте OK.",
                    "starterCode": "AssertEqual(2 + 3, 5);\nConsole.WriteLine(\"OK\");\n\nstatic void AssertEqual(int expected, int actual)\n{\n    // сравните и бросьте Exception\n}\n",
                    "solution": "AssertEqual(2 + 3, 5);\nConsole.WriteLine(\"OK\");\n\nstatic void AssertEqual(int expected, int actual)\n{\n    if (expected != actual)\n        throw new Exception($\"expected {expected}, got {actual}\");\n}\n",
                    "expectedStdout": "OK",
                    "timeoutMs": 120000,
                    "hint": "if (expected != actual) throw new Exception(...).",
                    "forbidden": [
                      "System\\.IO",
                      "Process"
                    ]
                  }
                }
              ],
            },
            {
              id: 'csa-l10-s5',
              title: 'Практика: интеграционный тест health',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите интеграционный тест xUnit: `GET /health` должен вернуть `200 OK`. Используйте `WebApplicationFactory<Program>`, `CreateClient`, `GetAsync` и `HttpStatusCode.OK`.',
                starterCode: 'using Xunit;\n\npublic class HealthTests\n{\n    // фабрика, HttpClient, GET /health\n}\n',
                placeholder: 'Тест на xUnit с WebApplicationFactory',
                mustInclude: [
                  {
                    pattern: '\\[Fact\\]',
                    message: 'Пометьте тест атрибутом [Fact].',
                  },
                  {
                    pattern: 'WebApplicationFactory<Program>',
                    message: 'Нужна фабрика WebApplicationFactory<Program>.',
                  },
                  {
                    pattern: 'CreateClient\\s*\\(',
                    message: 'Получите HttpClient через CreateClient().',
                  },
                  {
                    pattern: 'GetAsync\\s*\\(\\s*"[^"]*health"',
                    message: 'Сделайте GET-запрос на /health.',
                  },
                  {
                    pattern: 'HttpStatusCode\\.OK',
                    message: 'Проверьте 200 через HttpStatusCode.OK.',
                  },
                  {
                    pattern: 'Assert\\.',
                    message: 'Добавьте проверку xUnit через Assert.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\.Result\\b',
                    message: 'Не блокируйте поток через .Result — используйте await.',
                  },
                  {
                    pattern: 'Thread\\.Sleep',
                    message: 'Не используйте Thread.Sleep в тестах.',
                  },
                ],
                explanation: 'Фабрика поднимает приложение в памяти, `CreateClient` отдаёт `HttpClient` поверх `TestServer`. `await client.GetAsync("/health")` возвращает `HttpResponseMessage`; проверьте `StatusCode`. Тест должен быть async: `.Result` может зависнуть и маскирует deadlock.',
              },
            },
          ],
        },
        {
          id: 'csa-l11',
          title: 'Фоновые сервисы и health',
          minutes: 40,
          steps: [
            {
              id: 'csa-l11-s1',
              title: 'IHostedService и BackgroundService',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`IHostedService` — контракт фоновой задачи: `StartAsync` вызывается при старте хоста, `StopAsync` — при остановке. `BackgroundService` — удобная база: вы переопределяете `ExecuteAsync`, а базовый класс сам запускает его и отменяет токен при остановке. Хост поднимает их последовательно, поэтому `StartAsync` обязан завершаться быстро: иначе приложение не начнёт принимать трафик. Воркер — синглтон, поэтому scoped-зависимости берите через `IServiceScopeFactory`: прямой захват `DbContext` в конструкторе — это captive dependency и один контекст на все потоки.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'public sealed class OutboxWorker(\n    IServiceScopeFactory scopes,\n    ILogger<OutboxWorker> log) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(5));\n        try\n        {\n            while (await timer.WaitForNextTickAsync(stoppingToken))\n            {\n                await using var scope = scopes.CreateAsyncScope();\n                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n\n                var batch = await db.Outbox\n                    .Where(x => x.SentAt == null)\n                    .OrderBy(x => x.Id)\n                    .Take(50)\n                    .ToListAsync(stoppingToken);\n\n                await PublishBatchAsync(batch, stoppingToken);\n                await db.SaveChangesAsync(stoppingToken);\n            }\n        }\n        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)\n        {\n            log.LogInformation("Outbox worker stopped");\n        }\n    }\n}',
                  caption: 'Воркер: scope на итерацию, PeriodicTimer, отмена по токену',
                },
                {
                  type: 'list',
                  items: [
                    '`StartAsync` — только быстрая инициализация, тяжёлая работа в `ExecuteAsync`.',
                    '`ExecuteAsync` не должен блокировать поток: никаких `Thread.Sleep` и `.Result`.',
                    'Токен `stoppingToken` пробрасывайте во все `await`, иначе остановка зависнет.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Необработанное исключение из `ExecuteAsync` по умолчанию останавливает хост (`StopHost`). Это осознанно: молча умерший воркер хуже падения. Если задача необязательна, ловите исключение внутри итерации и логируйте; если критична — дайте упасть, чтобы оркестратор перезапустил pod.',
                },
              ],
            },
            {
              id: 'csa-l11-s2',
              title: 'Очереди и graceful shutdown',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Очередь внутри процесса — это `Channel<T>`: bounded-канал с `FullMode = Wait` даёт backpressure и не позволяет памяти расти бесконечно, `SingleReader = true` избавляет от гонок при одном воркере. Backpressure означает, что продюсер ждёт, а не теряет задачи; `DropOldest` и `DropWrite` выбирайте осознанно — это уже политика потери данных. In-memory очередь теряет задачи при рестарте, поэтому для критичных операций нужен transactional outbox или внешний брокер: запись в БД и постановка задачи должны коммититься вместе. Graceful shutdown — не «поймать SIGTERM», а успеть доиграть: перестать брать новые задачи, завершить текущую и уложиться в `ShutdownTimeout` (по умолчанию 30 секунд). Kubernetes сначала убирает pod из Endpoints, потом шлёт SIGTERM; `preStop` с небольшой паузой закрывает гонку, когда трафик ещё идёт на умирающий pod.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'builder.Services.Configure<HostOptions>(options =>\n    options.ShutdownTimeout = TimeSpan.FromSeconds(20));\n\nvar queue = Channel.CreateBounded<Job>(new BoundedChannelOptions(500)\n{\n    FullMode = BoundedChannelFullMode.Wait,\n    SingleReader = true\n});\nbuilder.Services.AddSingleton(queue);\nbuilder.Services.AddHostedService<JobWorker>();\n\napp.Lifetime.ApplicationStopping.Register(() =>\n    queue.Writer.TryComplete());',
                  caption: 'Bounded-канал и остановка без приёма новой работы',
                },
                {
                  type: 'mermaid',
                  code: 'sequenceDiagram\n    participant K8s\n    participant App\n    participant Worker\n    K8s->>App: SIGTERM + вывод из Endpoints\n    App->>App: перестать принимать трафик\n    App->>Worker: cancel stoppingToken\n    Worker->>Worker: доиграть текущую задачу\n    App-->>K8s: exit 0',
                  caption: 'Остановка: сначала трафик, потом задачи',
                },
                {
                  type: 'note',
                  text: '`terminationGracePeriodSeconds` в Kubernetes должен быть больше `ShutdownTimeout` приложения, иначе SIGKILL придёт раньше, чем воркер закончит. Если задача не идемпотентна, повтор после рестарта создаст дубль — поэтому consumer должен дедуплицировать по бизнес-ключу.',
                },
              ],
            },
            {
              id: 'csa-l11-s3',
              title: 'Проверь себя: порядок остановки',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги корректной остановки pod с фоновым воркером.',
                items: [
                  'Kubernetes убирает pod из Endpoints и отправляет SIGTERM',
                  'Kestrel перестаёт принимать новые соединения, текущие запросы доигрывают',
                  'Токен отменяется: воркер завершает текущую задачу и выходит из цикла',
                  'Хост ждёт `ShutdownTimeout`, затем процесс завершается',
                ],
                correct: [
                  'Kubernetes убирает pod из Endpoints и отправляет SIGTERM',
                  'Kestrel перестаёт принимать новые соединения, текущие запросы доигрывают',
                  'Токен отменяется: воркер завершает текущую задачу и выходит из цикла',
                  'Хост ждёт `ShutdownTimeout`, затем процесс завершается',
                ],
                explanation: 'Сначала pod выводится из балансировки, чтобы новый трафик не пришёл; `preStop`-пауза закрывает гонку с kube-proxy. Затем хост перестаёт слушать, отменяет `stoppingToken`, воркеры доигрывают текущую итерацию. `ShutdownTimeout` — крайний срок: если воркер не уложился, процесс убивают, и задача повторится после рестарта.',
              },
            },
            {
              id: 'csa-l11-s4',
              title: 'Health checks и метрики',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Health checks отвечают на два разных вопроса. Liveness — «процесс жив и не завис»: никаких БД и внешних вызовов, иначе падение базы вызовет лавину рестартов. Readiness — «можно слать трафик»: проверяет БД, очередь, применённые миграции; при провале pod выводится из Service, но не перезапускается. В ASP.NET Core это `AddHealthChecks` с тегами и два `MapHealthChecks` с предикатами: `/health/live` без проверок и `/health/ready` только с тегом `ready`. Метрики — `Meter`: счётчик обработанных задач, гистограмма длительности и observable gauge глубины очереди. Метрики не заменяют health: health отвечает «слать ли трафик», метрики — «как дела».',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'builder.Services.AddHealthChecks()\n    .AddDbContextCheck<AppDbContext>("db", tags: ["ready"])\n    .AddCheck("queue", () => queue.Reader.Count < 400\n        ? HealthCheckResult.Healthy()\n        : HealthCheckResult.Degraded("queue is filling up"), tags: ["ready"]);\n\nvar app = builder.Build();\n\napp.MapHealthChecks("/health/live", new HealthCheckOptions\n{\n    Predicate = _ => false\n});\n\napp.MapHealthChecks("/health/ready", new HealthCheckOptions\n{\n    Predicate = check => check.Tags.Contains("ready")\n});',
                  caption: 'Две пробы: liveness без зависимостей, readiness с тегом ready',
                },
                {
                  type: 'table',
                  head: [
                    'Проба',
                    'Что проверяет',
                    'Реакция оркестратора',
                  ],
                  rows: [
                    [
                      'liveness',
                      'процесс отвечает, поток не заблокирован',
                      'перезапуск pod',
                    ],
                    [
                      'readiness',
                      'БД, очередь, миграции, зависимости',
                      'вывод из Service без рестарта',
                    ],
                    [
                      'startup',
                      'приложение успело инициализироваться',
                      'ждёт до старта остальных проб',
                    ],
                  ],
                  caption: 'Пробу выбирают по реакции, а не по удобству',
                },
                {
                  type: 'note',
                  text: 'Не кладите тяжёлые проверки в liveness: таймаут внешней системы превратится в бесконечные рестарты. Readiness должна возвращать 503 при недоступной БД — тогда трафик уйдёт на живые реплики, а pod останется для диагностики. `/health/ready` не закрывайте авторизацией: её дёргает kubelet каждые 10 секунд.',
                },
              
              ],
            },
            {
              id: 'csa-l11-s5',
              title: 'Практика: воркер на Channel',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Реализуйте `QueueWorker`: читайте `Channel<Job>` через `ReadAllAsync(stoppingToken)`, обрабатывайте элементы и не роняйте хост из-за ошибки одной задачи.',
                starterCode: 'using System.Threading.Channels;\n\npublic sealed class QueueWorker : BackgroundService\n{\n    private readonly Channel<Job> _queue;\n    private readonly ILogger<QueueWorker> _log;\n\n    public QueueWorker(Channel<Job> queue, ILogger<QueueWorker> log)\n        => (_queue, _log) = (queue, log);\n\n    // сделайте метод async и читайте очередь до отмены\n    protected override Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        return Task.CompletedTask;\n    }\n}\n',
                placeholder: 'Воркер, читающий Channel',
                mustInclude: [
                  {
                    pattern: 'ReadAllAsync\\s*\\(\\s*stoppingToken\\s*\\)',
                    message: 'Читайте канал через ReadAllAsync(stoppingToken).',
                  },
                  {
                    pattern: 'await\\s+foreach',
                    message: 'Используйте await foreach, чтобы не блокировать поток.',
                  },
                  {
                    pattern: 'catch\\s*\\(\\s*Exception',
                    message: 'Ловите ошибку обработки элемента, чтобы воркер не падал.',
                  },
                  {
                    pattern: 'OperationCanceledException',
                    message: 'Отмену обрабатывайте отдельно от ошибок задач.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'Thread\\.Sleep',
                    message: 'Thread.Sleep блокирует поток и не реагирует на отмену.',
                  },
                  {
                    pattern: '\\.Result\\b',
                    message: 'Не блокируйте поток через .Result.',
                  },
                ],
                explanation: '`ReadAllAsync` завершается, когда писатель закрыл канал или отменён токен. `await foreach` не блокирует поток. Отмену ловите отдельно и выходите, а ошибку обработки — логируйте и продолжайте: иначе необработанное исключение остановит хост.',
              },
            },
          ],
        },
        {
          id: 'csa-l12',
          title: 'Docker и наблюдаемость',
          minutes: 40,
          steps: [
            {
              id: 'csa-l12-s1',
              title: 'Multi-stage Dockerfile и non-root',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Многостадийная сборка .NET — не оптимизация ради галочки, а разница между образом на 900 МБ и на 220 МБ. SDK-образ нужен только для `restore` и `publish`; в финал идёт `aspnet` с рантаймом. Кэш слоёв строится вокруг `csproj`: сначала копируем только файлы проектов и делаем `restore`, потом исходники — тогда изменение кода не инвалидирует восстановление пакетов. `Directory.Build.props` и `NuGet.config` копируйте в том же слое, что и `csproj`: иначе restore не увидит настройки и кэш будет бесполезен. Не копируйте `bin` и `obj` из контекста: `.dockerignore` обязателен, иначе локальная сборка под другой ОС попадёт в образ и сломает publish.',
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  code: '# syntax=docker/dockerfile:1.7\nFROM mcr.microsoft.com/dotnet/sdk:10.0 AS build\nWORKDIR /src\nCOPY Directory.Build.props NuGet.config ./\nCOPY src/Api/Api.csproj src/Api/\nRUN dotnet restore src/Api/Api.csproj\n\nCOPY . .\nRUN dotnet publish src/Api/Api.csproj -c Release -o /app/publish \\\n    --no-restore /p:UseAppHost=false\n\nFROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime\nWORKDIR /app\nENV ASPNETCORE_HTTP_PORTS=8080 \\\n    DOTNET_EnableDiagnostics=0\nCOPY --from=build --chown=$APP_UID:$APP_UID /app/publish .\nUSER $APP_UID\nEXPOSE 8080\nENTRYPOINT ["dotnet", "Api.dll"]',
                  caption: 'Build-стадия с кэшем restore, runtime — non-root',
                },
                {
                  type: 'list',
                  items: [
                    '`AS build` и `AS runtime` — имена стадий; в финал копируется только `publish`.',
                    '`dotnet restore` отдельно от `COPY . .` — иначе кэш пакетов сбрасывается на каждом изменении.',
                    '`USER $APP_UID` — встроенный non-root пользователь образов .NET 8+ (UID 1654).',
                    '`--chown` при `COPY` избавляет от лишнего слоя `chown`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не запускайте `dotnet publish` без `--no-restore`, если restore уже был: команда восстановит пакеты заново. Тег `latest` в базовом образе делает сборку невоспроизводимой — фиксируйте минорную версию и обновляйте осознанно. Проверьте образ сканером и запустите с `--read-only`: приложение не должно писать в файловую систему, кроме явно смонтированного тома.',
                },
              ],
            },
            {
              id: 'csa-l12-s2',
              title: 'Compose, логи и OpenTelemetry',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Контейнер пишет логи в stdout/stderr, а не в файлы: сборщик читает поток, а файлы внутри контейнера теряются при рестарте. Для структурных логов включите JSON-формат — одна строка на событие, поля `TraceId`, `SpanId`, `RequestId` связывают запись с трейсом. OpenTelemetry забирает трассировки и метрики и отправляет их по OTLP в Collector, а тот — в Tempo, Prometheus и Loki. Приложение не должно знать адреса бэкендов: только `OTEL_EXPORTER_OTLP_ENDPOINT` из окружения.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  code: 'services:\n  api:\n    build: .\n    environment:\n      ASPNETCORE_ENVIRONMENT: Production\n      ConnectionStrings__Db: Host=db;Database=app;Username=app;Password=secret\n      OTEL_EXPORTER_OTLP_ENDPOINT: http://otel-collector:4317\n    ports: ["8080:8080"]\n    depends_on:\n      db: { condition: service_healthy }\n  db:\n    image: postgres:16-alpine\n    environment: { POSTGRES_DB: app, POSTGRES_USER: app, POSTGRES_PASSWORD: secret }\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U app"]\n      interval: 5s\n      retries: 10\n  otel-collector:\n    image: otel/opentelemetry-collector-contrib:0.111.0',
                  caption: 'Compose: API, Postgres с healthcheck, Collector',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  code: 'builder.Logging.AddJsonConsole(options => options.IncludeScopes = true);\n\nbuilder.Services.AddOpenTelemetry()\n    .ConfigureResource(resource => resource.AddService("orders-api"))\n    .WithTracing(tracing => tracing\n        .AddAspNetCoreInstrumentation()\n        .AddHttpClientInstrumentation()\n        .AddOtlpExporter())\n    .WithMetrics(metrics => metrics\n        .AddAspNetCoreInstrumentation()\n        .AddRuntimeInstrumentation()\n        .AddOtlpExporter());',
                  caption: 'JSON-логи и OTLP-экспорт трейсов и метрик',
                },
                {
                  type: 'mermaid',
                  code: 'graph LR\n    A["ASP.NET Core<br/>traces + metrics"] -->|OTLP :4317| B["OTel Collector"]\n    B --> C["Tempo / Jaeger"]\n    B --> D["Prometheus"]\n    A -->|stdout JSON| E["агент → Loki / ELK"]',
                  caption: 'Данные приложения и бэкенды наблюдаемости',
                },
              ],
            },
            {
              id: 'csa-l12-s3',
              title: 'Проверь себя: стадии Dockerfile',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании многостадийной сборки .NET.',
                text: 'Многостадийная сборка .NET: стадия сборки использует образ `mcr.microsoft.com/dotnet/____:10.0`, в ней выполняется `dotnet ____ -c Release -o /app/publish`. Финальная стадия берёт `aspnet:10.0`, копирует артефакт через `COPY ____ /app/publish .` и запускается от пользователя `USER $____`.',
                blanks: [
                  {
                    accepted: [
                      'sdk',
                    ],
                    hint: 'образ с компилятором',
                  },
                  {
                    accepted: [
                      'publish',
                    ],
                    hint: 'команда публикации',
                  },
                  {
                    accepted: [
                      '--from=build',
                    ],
                    hint: 'флаг и имя стадии',
                  },
                  {
                    accepted: [
                      'APP_UID',
                    ],
                    hint: 'переменная встроенного пользователя',
                  },
                ],
                explanation: 'SDK-образ нужен только на сборке; в финал идёт aspnet. `dotnet publish` собирает артефакт, `COPY --from=build` переносит его из стадии build, а `USER $APP_UID` запускает процесс от non-root пользователя (UID 1654), который уже есть в образах .NET 8+.',
              },
            },
            {
              id: 'csa-l12-s4',
              title: 'Деплой и чек-лист production',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Деплой начинается не с `kubectl apply`, а с артефакта: соберите образ один раз, запишите digest и продвигайте именно его — тег можно перезаписать, digest нельзя. Миграции запускайте отдельным job до выката и пишите их по схеме expand/contract: сначала добавить колонку, потом задеплоить код, потом удалить старое. Rolling update опирается на readiness: новый pod получает трафик только после успешной проверки, старый выводится из Endpoints и доигрывает запросы. Перед выкатом прогоните smoke-тест: контейнер стартует, `/health/ready` отвечает 200, миграции применились. Откат по digest должен быть отрепетирован до инцидента, иначе им не воспользуются.',
                },
                {
                  type: 'table',
                  head: [
                    'Область',
                    'Проверка',
                    'Почему',
                  ],
                  rows: [
                    [
                      'Образ',
                      'non-root, digest, скан CVE',
                      'подмена тега и уязвимости',
                    ],
                    [
                      'Секреты',
                      'не в образе и не в compose',
                      'утечка через registry и историю',
                    ],
                    [
                      'Health',
                      'liveness без БД, readiness с зависимостями',
                      'каскадные рестарты',
                    ],
                    [
                      'Данные',
                      'миграции expand/contract, бэкап',
                      'откат не ломает схему',
                    ],
                    [
                      'Наблюдаемость',
                      'trace_id в логах, алерты на ошибки и latency',
                      'диагностика без SSH',
                    ],
                    [
                      'Ресурсы',
                      'requests/limits, `ShutdownTimeout`',
                      'OOM и потеря запросов',
                    ],
                  ],
                  caption: 'Минимальный чек-лист перед выкатом',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: 'IMAGE=ghcr.io/acme/orders\nTAG=$(git rev-parse --short HEAD)\ndocker buildx build --platform linux/amd64,linux/arm64 \\\n  -t "$IMAGE:$TAG" --push .\nDIGEST=$(docker buildx imagetools inspect "$IMAGE:$TAG" \\\n  --format \'{{.Manifest.Digest}}\')\nkubectl set image deploy/orders api="$IMAGE@$DIGEST"\nkubectl rollout status deploy/orders --timeout=120s\nkubectl rollout undo deploy/orders   # откат',
                  caption: 'Сборка, публикация по digest и откат',
                },
                {
                  type: 'note',
                  text: 'Чек-лист работает, только если его проверяют в CI и на ревью: non-root, digest, секреты из vault, readiness, лимиты, алерты. Секреты монтируйте в runtime, а не в build-стадию: слой с секретом остаётся в истории образа даже после удаления файла. Откат должен быть отрепетирован на staging — `kubectl rollout undo` не поможет, если миграция уже удалила колонку.',
                },
              ],
            },
            {
              id: 'csa-l12-s5',
              title: 'Практика: Dockerfile для .NET 10',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите Dockerfile для .NET 10: стадия `build` на `sdk:10.0` публикует в Release, финальная — на `aspnet:10.0`, запуск от `$APP_UID`, порт 8080. Тег `latest` и root запрещены.',
                starterCode: '# Dockerfile\nFROM mcr.microsoft.com/dotnet/sdk:10.0 AS build\nWORKDIR /src\n\n# восстановите зависимости и опубликуйте в /app/publish\n',
                placeholder: 'Многостадийный Dockerfile',
                mustInclude: [
                  {
                    pattern: 'FROM\\s+mcr\\.microsoft\\.com/dotnet/sdk:10\\.0\\s+AS\\s+build',
                    message: 'Первая стадия — sdk:10.0 AS build.',
                  },
                  {
                    pattern: 'dotnet\\s+publish[^\\n]*(-c|--configuration)\\s+Release',
                    message: 'Публикуйте через dotnet publish в Release.',
                  },
                  {
                    pattern: 'FROM\\s+mcr\\.microsoft\\.com/dotnet/aspnet:10\\.0',
                    message: 'Финальная стадия — aspnet:10.0.',
                  },
                  {
                    pattern: 'COPY\\s+--from=build',
                    message: 'Копируйте артефакт через COPY --from=build.',
                  },
                  {
                    pattern: 'USER\\s+\\$APP_UID',
                    message: 'Запускайте от USER $APP_UID.',
                  },
                  {
                    pattern: 'EXPOSE\\s+8080',
                    message: 'Откройте порт 8080.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: ':latest',
                    message: 'Не используйте тег latest.',
                  },
                  {
                    pattern: 'USER\\s+root',
                    message: 'Не запускайте контейнер от root.',
                  },
                ],
                explanation: 'Сначала SDK восстанавливает и публикует приложение в `/app/publish`, затем `COPY --from=build` переносит результат в лёгкий aspnet-образ. `USER $APP_UID` переключает процесс на non-root пользователя (UID 1654), `EXPOSE 8080` документирует порт.',
              },
            },
          ],
        },
      ],
    },
  ],
};

