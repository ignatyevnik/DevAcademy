import type { Course } from './types';

export const csharpDotnetBackendCourse: Course = {
  slug: 'csharp-dotnet-backend',
  title: 'C# и .NET Backend Advanced',
  subtitle: 'Production-инженерия API: ASP.NET Core, EF Core, безопасность, устойчивость, тесты и эксплуатация',
  description:
    'Продолжение C#-трека для backend-разработчиков: как устроены runtime и хостинг .NET, как проектировать minimal API, middleware, валидацию и ProblemDetails, версионировать контракты, моделировать данные в EF Core, проводить миграции без простоя, строить аутентификацию и авторизацию на OAuth 2.0, OIDC, JWT и ASP.NET Core Identity, защищать API, выполнять фоновую работу с outbox, применять ретраи, circuit breaker и кэширование, писать unit- и integration-тесты с Testcontainers, настраивать OpenTelemetry и безопасно выпускать сервис в контейнерах.',
  level: 'Продвинутый',
  tags: ['C#', '.NET', 'ASP.NET Core', 'Backend', 'EF Core', 'Testing', 'Security'],
  accent: '#512BD4',
  icon: 'csharp',
  outcomes: [
    'Объяснять, как Roslyn, JIT, GC и ThreadPool влияют на latency и память серверного приложения',
    'Проектировать minimal API: маршрутизация, привязка, endpoint filters, TypedResults и OpenAPI',
    'Строить конвейер middleware с корректным порядком, обработкой ошибок и ProblemDetails',
    'Настраивать конфигурацию и DI: Options с валидацией, lifetimes, keyed services, модульная композиция',
    'Проектировать слой данных на EF Core: связи, owned-типы и JSON, конкурентность, транзакции, bulk-операции',
    'Проводить миграции по схеме expand/contract и устранять N+1, выбирая EF Core, Dapper или SQL',
    'Настраивать OAuth 2.0/OIDC/JWT, ASP.NET Core Identity, политики авторизации и защиту от типовых атак',
    'Реализовывать надёжную фоновую обработку: outbox, идемпотентные консьюмеры, ретраи и circuit breaker',
    'Писать unit- и integration-тесты на xUnit, WebApplicationFactory и Testcontainers',
    'Настраивать OpenTelemetry, health checks, контейнеризацию и production-деплой',
  ],
  requirements: [
    'Пройден курс «C#: продвинуто» или уверенное владение generics, async/await, LINQ и EF Core',
    'Опыт разработки HTTP API и понимание REST',
    'Знание SQL: JOIN, индексы, транзакции, уровни изоляции',
    'Базовое знакомство с Docker и Git',
  ],
  modules: [
    {
      id: 'csharp-dotnet-backend-m1',
      title: '.NET runtime, minimal APIs, middleware и DI',
      lessons: [
        {
          id: 'csharp-backend-l1',
          title: '.NET runtime: от сборки до процесса',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l1-s1',
              title: 'Roslyn, IL и JIT: путь от исходника до процесса',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сборка .NET-приложения — это не один исполняемый файл, а набор артефактов. Компилятор Roslyn превращает C# в промежуточный язык (IL) и метаданные, упакованные в сборку `.dll`. Рядом появляются `deps.json` (граф зависимостей), `runtimeconfig.json` (режим запуска, версия runtime, настройки GC) и `.pdb` с отладочной информацией. При запуске CLR загружает сборки, а JIT компилирует методы в машинный код по мере вызова; горячие методы позже перекомпилируются оптимизированным компилятором. Поэтому время до первого запроса и стабильная latency зависят не только от кода, но и от режима публикации, прогрева и настроек runtime.',
                },
                {
                  type: 'code',
                  lang: 'xml',
                  caption: 'Минимальный csproj веб-сервиса: SDK Web подключает Kestrel и ASP.NET Core',
                  code: '<Project Sdk="Microsoft.NET.Sdk.Web">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <Nullable>enable</Nullable>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <!-- Server GC включён для веб-приложений по умолчанию -->\n    <ServerGarbageCollection>true</ServerGarbageCollection>\n  </PropertyGroup>\n</Project>',
                },
                {
                  type: 'table',
                  caption: 'Режимы публикации и их компромиссы',
                  head: ['Режим', 'Что лежит в образе', 'Плюсы', 'Минусы'],
                  rows: [
                    ['Framework-dependent', 'IL и deps.json, нужен установленный runtime', 'Малый размер, быстрый билд', 'Зависит от версии runtime на хосте'],
                    ['Self-contained', 'IL и runtime в комплекте', 'Работает без установленного .NET', 'Образ больше на десятки мегабайт'],
                    ['ReadyToRun', 'IL и заранее скомпилированный машинный код', 'Быстрее старт, меньше работы JIT', 'Больше образ, привязка к платформе'],
                    ['Native AOT', 'Один нативный бинарник без JIT', 'Быстрый старт, низкая память', 'Нет динамической загрузки и части reflection, сложности с EF Core'],
                  ],
                },
                {
                  type: 'note',
                  text: '`dotnet run` по умолчанию собирает Debug: оптимизации выключены, проверки включены. Любые замеры latency и памяти делайте на Release-сборке и на данных, похожих на production. Многоуровневая JIT-компиляция означает, что первые запросы после старта медленнее: учитывайте это в прогреве, readiness-проверках и автоскейлинге.',
                },
                {
                  type: 'terminal',
                  terminal: {
                    task: 'Вы в корне проекта API. Проверьте установленную версию SDK и опубликуйте проект в Release в папку publish.',
                    commands: [
                      {
                        instruction: 'Покажите установленные SDK и runtime.',
                        acceptedPatterns: ['^dotnet\\s+--info$'],
                        output: '.NET SDK:\n 10.0.100\nHost:\n  Version: 10.0.0',
                      },
                      {
                        instruction: 'Опубликуйте проект в Release в папку ./publish.',
                        acceptedPatterns: ['^dotnet\\s+publish\\s+-c\\s+Release\\s+-o\\s+\\.?/?publish/?$'],
                        output: 'Determining projects to restore...\nApi -> /src/Api/bin/Release/net10.0/Api.dll\nApi -> /src/publish/',
                      },
                    ],
                    solution: 'dotnet --info\ndotnet publish -c Release -o ./publish',
                    hint: 'Публикация framework-dependent: runtime остаётся на хосте, в publish попадут только сборки приложения и deps.json.',
                  },
                },
              ],
            },
            {
              id: 'csharp-backend-l1-s2',
              title: 'Сборщик мусора в серверном процессе',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'GC в .NET поколенческий. Новые объекты попадают в поколение 0; выжившие повышаются до 1 и затем до 2. Сборки Gen0 дешёвые и частые, Gen2 — дорогие и редкие. Объекты размером от 85 000 байт размещаются в Large Object Heap, который собирается вместе с Gen2; поэтому крупные массивы в горячем пути запроса — это не только давление на память, но и лишние паузы. Закреплённые объекты (POH) нужны для interop и тоже фрагментируют кучу. Серверные приложения ASP.NET Core по умолчанию используют Server GC: отдельная куча и поток сборки на ядро, выше пропускная способность ценой памяти.',
                },
                {
                  type: 'code',
                  lang: 'xml',
                  caption: 'Настройки GC задаются в csproj и попадают в runtimeconfig.json',
                  code: '<PropertyGroup>\n  <ServerGarbageCollection>true</ServerGarbageCollection>\n  <ConcurrentGarbageCollection>true</ConcurrentGarbageCollection>\n  <!-- RetainVM оставляйте выключенным, если не доказали обратное -->\n</PropertyGroup>',
                },
                {
                  type: 'table',
                  head: ['Поколение', 'Что там', 'Когда собирается'],
                  rows: [
                    ['Gen0', 'Короткоживущие объекты: DTO, строки, буферы запроса', 'Когда исчерпан бюджет выделения Gen0'],
                    ['Gen1', 'Пережившие одну сборку', 'Как буфер между Gen0 и Gen2'],
                    ['Gen2', 'Долгоживущие: кэши, синглтоны, статические данные', 'По бюджету и под давлением памяти'],
                    ['LOH', 'Массивы и строки от 85 000 байт', 'Вместе со сборкой Gen2'],
                  ],
                },
                {
                  type: 'note',
                  text: 'В контейнере .NET читает лимит памяти cgroup и ограничивает heap долей от него. Задавать `DOTNET_GCHeapHardLimit` вручную стоит только при доказанной проблеме: неверное значение приводит к `OutOfMemoryException` раньше, чем закончится память контейнера. Для буферов используйте `ArrayPool<T>` и `RecyclableMemoryStream`, для потоковой обработки — `Span<T>` и `IBufferWriter<byte>`, а не `byte[]` на каждый запрос.',
                },
              ],
            },
            {
              id: 'csharp-backend-l1-s3',
              title: 'ThreadPool, async/await и голодание потоков',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Каждый HTTP-запрос обслуживается на потоке из ThreadPool. Когда код доходит до `await` над незавершённой операцией ввода-вывода (сокет, диск, БД), поток возвращается в пул и может обслуживать другой запрос; продолжение выполнится, когда операция завершится, на свободном потоке пула. В ASP.NET Core нет `SynchronizationContext`, поэтому `.Result` и `.Wait()` обычно не дают классического deadlock, как в UI, но блокируют поток на всё время операции. Если так делают все запросы, пул упирается в лимит, а новые потоки вводятся постепенно — это и есть thread pool starvation: CPU простаивает, latency растёт, throughput падает.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Асинхронное ожидание не занимает поток, синхронное — занимает',
                  code: '// Плохо: поток пула блокируется, пока внешний сервис отвечает\npublic OrderDto GetOrder(Guid id) => _client.GetOrderAsync(id).Result;\n\n// Хорошо: ожидание не занимает поток\npublic async Task<OrderDto> GetOrderAsync(Guid id, CancellationToken ct)\n    => await _client.GetOrderAsync(id, ct);\n\n// CPU-работа: ограничиваем параллелизм и уважаем отмену\nawait Parallel.ForEachAsync(ids, new ParallelOptions\n{\n    MaxDegreeOfParallelism = 4,\n    CancellationToken = ct\n}, async (id, token) => await _indexer.IndexAsync(id, token));',
                },
                {
                  type: 'table',
                  head: ['Симптом', 'Причина', 'Как увидеть'],
                  rows: [
                    ['CPU низкий, latency высокая, запросы копятся', 'Синхронные ожидания I/O занимают потоки', '`dotnet-counters`: ThreadPool Queue Length, Thread Count'],
                    ['Рост памяти и паузы', 'Крупные аллокации на запрос, LOH', 'GC-метрики, `dotnet-trace`'],
                    ['Резкий рост latency под нагрузкой', 'Блокирующие вызовы и отсутствие таймаутов', 'Профиль CPU, flame graph, трейсы с долгими span'],
                    ['Запросы висят минутами', 'Нет `CancellationToken` и таймаутов у внешних вызовов', 'Трейсы, метрики зависимостей'],
                  ],
                },
                {
                  type: 'note',
                  text: '`Task.Run` в обработчике запроса нужен только для CPU-bound работы, которую нужно увести с потока запроса; для I/O он вреден — превращает асинхронную операцию в занятый поток. В библиотеках используйте `ConfigureAwait(false)`, если не нужен контекст; в коде приложения ASP.NET Core это не обязательно. Отмену пробрасывайте через `CancellationToken`: обрыв соединения клиентом должен прекращать работу, а таймаут внешнего вызова — комбинироваться с токеном запроса через `CreateLinkedTokenSource`.',
                },
              ],
            },
            {
              id: 'csharp-backend-l1-s4',
              title: 'Generic Host, Kestrel и жизненный цикл приложения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`WebApplication.CreateBuilder(args)` создаёт Generic Host: конфигурацию, логирование, DI и окружение. `builder.Build()` собирает провайдер сервисов, а `app.Run()` запускает Kestrel и hosted services. Жизненный цикл: `ApplicationStarting` → `ApplicationStarted` → обработка запросов → `ApplicationStopping` → `ApplicationStopped`. При остановке Kestrel перестаёт принимать новые соединения, ждёт завершения активных запросов, затем останавливает `IHostedService`; на всё это отводится `HostOptions.ShutdownTimeout` (по умолчанию 30 секунд). Если фоновая работа не уложилась, оставшиеся задачи прерываются, поэтому долгие операции должны проверять токен остановки и уметь продолжать работу с другого места.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Типичная композиция Program.cs',
                  code: 'var builder = WebApplication.CreateBuilder(args);\n\nbuilder.Services.AddProblemDetails();\nbuilder.Services.AddDbContext<AppDbContext>(o =>\n    o.UseNpgsql(builder.Configuration.GetConnectionString("Default")));\nbuilder.Services.AddHostedService<OutboxDispatcher>();\nbuilder.Services.Configure<HostOptions>(o =>\n    o.ShutdownTimeout = TimeSpan.FromSeconds(20));\n\nvar app = builder.Build();\n\napp.MapGet("/health/live", () => Results.Ok(new { status = "live" }));\napp.Run();',
                },
                {
                  type: 'mermaid',
                  caption: 'Жизненный цикл веб-приложения .NET',
                  code: 'flowchart TD\n  A["WebApplication.CreateBuilder"] --> B["Регистрация сервисов в DI"]\n  B --> C["builder.Build()"]\n  C --> D["Запуск Kestrel и hosted services"]\n  D --> E["ApplicationStarted"]\n  E --> F["Обработка запросов"]\n  F --> G["SIGTERM и ApplicationStopping"]\n  G --> H["Kestrel перестаёт принимать соединения"]\n  H --> I["StopAsync у hosted services, дренаж запросов"]\n  I --> J["ApplicationStopped, выход процесса"]',
                },
                {
                  type: 'note',
                  text: '`CreateSlimBuilder` убирает часть провайдеров конфигурации и логирования и подходит для AOT-сценариев, но не для типового веб-приложения без причины. Не выполняйте в `Program.cs` долгую синхронную инициализацию до `Run()`: Kestrel ещё не принимает запросы, а оркестратор может убить pod по таймауту. Тяжёлую инициализацию делайте в hosted service или отдельном job.',
                },
              ],
            },
            {
              id: 'csharp-backend-l1-s5',
              title: 'Проверка: этапы запуска и остановки',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы в порядке, в котором они происходят при запуске и штатной остановке ASP.NET Core приложения.',
                items: [
                  'Чтение appsettings.json и переменных окружения',
                  'Регистрация сервисов в DI и сборка контейнера (Build)',
                  'Запуск Kestrel и старт hosted services',
                  'ApplicationStarted и приём HTTP-запросов',
                  'ApplicationStopping и остановка Kestrel',
                ],
                correct: [
                  'Чтение appsettings.json и переменных окружения',
                  'Регистрация сервисов в DI и сборка контейнера (Build)',
                  'Запуск Kestrel и старт hosted services',
                  'ApplicationStarted и приём HTTP-запросов',
                  'ApplicationStopping и остановка Kestrel',
                ],
                explanation:
                  'Конфигурация читается при создании builder, DI-контейнер собирается в `Build()`, Kestrel и hosted services стартуют в `Run()`, после чего поднимается `ApplicationStarted`. По SIGTERM начинается `ApplicationStopping`: Kestrel прекращает принимать новые соединения и дренирует активные запросы, затем останавливаются hosted services.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l2',
          title: 'Minimal APIs: маршруты, привязка, фильтры и результаты',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l2-s1',
              title: 'Endpoint routing: шаблоны, ограничения и группы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Endpoint routing в ASP.NET Core строит таблицу маршрутов при старте и сопоставляет запрос с endpoint по шаблону и HTTP-методу. Middleware работает с любым запросом, а endpoint — конечная точка конвейера; `WebApplication` автоматически добавляет `UseRouting` в начало конвейера, если эндпоинты зарегистрированы. Шаблон `/orders/{id:guid}` связывает ограничение `guid` с параметром маршрута: если значение не подходит, endpoint не выбирается и клиент получает 404, а не 400. Ограничения маршрута — это часть маршрутизации, а не валидация домена; семантику (например, положительность номера) проверяйте в обработчике или фильтре.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Группа маршрутов, ограничения и имена операций',
                  code: 'var api = app.MapGroup("/api/orders").WithTags("Orders");\n\napi.MapGet("/{id:guid}", async (Guid id, IOrderService orders, CancellationToken ct) =>\n{\n    var order = await orders.FindAsync(id, ct);\n    return order is null ? Results.NotFound() : Results.Ok(order);\n})\n.WithName("GetOrder");\n\napi.MapGet("/by-number/{number:int:min(1)}",\n    (int number, IOrderService orders, CancellationToken ct) => orders.FindByNumberAsync(number, ct));\n\n// Группа наследует префикс и теги, а также требование авторизации\nvar admin = api.MapGroup("/admin").RequireAuthorization("orders.admin");\nadmin.MapPost("/{id:guid}/refund", RefundOrder);',
                },
                {
                  type: 'table',
                  head: ['Ограничение', 'Пример', 'Поведение при несовпадении'],
                  rows: [
                    ['Тип', '`{id:int}`, `{id:guid}`', 'Endpoint не выбран → 404'],
                    ['Диапазон', '`{page:int:min(1)}`', '404, если значение вне диапазона'],
                    ['Длина и регулярка', '`{code:length(8)}`, `{slug:regex(^[a-z0-9-]+$)}`', '404; не используйте для пользовательской валидации'],
                    ['Catch-all', '`{*path}`', 'Ловит остаток пути; порядок и конфликты важны'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Литеральные сегменты имеют приоритет над параметрами: `/orders/export` выиграет у `/orders/{id}` независимо от порядка регистрации. Если два маршрута неоднозначны, приложение падает при старте — это лучше, чем случайный выбор в рантайме. Не помещайте идентификатор ресурса в query, если он является частью пути: это ломает кэширование и REST-семантику.',
                },
              ],
            },
            {
              id: 'csharp-backend-l2-s2',
              title: 'Привязка параметров: откуда берётся значение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Minimal API выводит источник значения по типу параметра. Простые типы (`int`, `Guid`, `string`, `DateOnly`) берутся из маршрута, если имя совпадает с параметром шаблона, иначе из query-строки. Сложный тип без атрибута считается телом запроса JSON; для GET-эндпоинтов тело не читается, поэтому сложные фильтры оформляйте через `[AsParameters]` — тогда свойства записи привязываются из query по отдельности. Специальные типы (`HttpContext`, `CancellationToken`, `ClaimsPrincipal`, `IFormFile`) приходят от фреймворка, а зарегистрированные в DI сервисы — из контейнера. Если обязательный параметр отсутствует, слой привязки вернёт 400 до входа в обработчик.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Явные источники значений и параметры-записи',
                  code: 'public sealed record OrderFilter(string? Status, DateOnly? From, int Page = 1, int Size = 20);\n\napi.MapGet("/", ( [AsParameters] OrderFilter filter, IOrderService orders, CancellationToken ct)\n    => orders.SearchAsync(filter, ct));\n\napi.MapGet("/{id:guid}", async (\n    [FromRoute] Guid id,\n    [FromHeader(Name = "If-None-Match")] string? etag,\n    IOrderService orders,\n    CancellationToken ct) => ...);\n\napi.MapPost("/", async (CreateOrderRequest request, ClaimsPrincipal user, IOrderService orders, CancellationToken ct) =>\n{\n    var customerId = user.FindFirstValue("sub")\n        ?? throw new InvalidOperationException("Нет claim sub");\n    var created = await orders.CreateAsync(customerId, request, ct);\n    return Results.Created($"/api/orders/{created.Id}", created);\n});',
                },
                {
                  type: 'table',
                  head: ['Источник', 'Как задаётся', 'Когда использовать'],
                  rows: [
                    ['Route', '`{id:guid}` в шаблоне маршрута', 'Идентификатор ресурса; ограничения дают 404, а не 400'],
                    ['Query', 'Имя свойства или `[FromQuery]`; сложный объект — `[AsParameters]`', 'Фильтры, сортировка, пагинация'],
                    ['Body', 'Сложный тип или `[FromBody]`', 'JSON-команда; допустим только один body-параметр'],
                    ['Header', '`[FromHeader(Name = "...")]`', 'Версия API, ключ идемпотентности, ETag'],
                    ['Services', 'Тип из DI или `[FromServices]`', 'Сервисы приложения; не путать с данными запроса'],
                    ['Form', '`IFormFile`, `[FromForm]`', 'Загрузка файлов и form-urlencoded'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не привязывайте к телу сущность EF Core: клиент сможет прислать `Status`, `Total` и чужие идентификаторы (mass assignment). DTO-запись в запросе и отдельная запись в ответе — это не бюрократия, а граница безопасности и контракта. Настройки JSON задавайте централизованно через `ConfigureHttpJsonOptions`; помните, что имена свойств по умолчанию сериализуются в camelCase, а `enum` без конвертера — числом, что ломает контракт при перестановке значений.',
                },
              ],
            },
            {
              id: 'csharp-backend-l2-s3',
              title: 'Endpoint filters: валидация и сквозная логика без middleware',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Endpoint filter — это middleware уровня endpoint: он получает контекст вызова (аргументы обработчика, `HttpContext`, метаданные) и делегат продолжения. В отличие от middleware, фильтр знает, какой endpoint и с какими аргументами вызывается, может вернуть результат и коротко замкнуть выполнение. Фильтры регистрируются на отдельный endpoint или на группу и выполняются после выбора endpoint, аутентификации и авторизации, перед обработчиком. Типичные задачи: валидация тела, логирование параметров, проверка идемпотентности, преобразование результата.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Фильтр валидации через FluentValidation и его регистрация',
                  code: 'public sealed class ValidationFilter<T>(IValidator<T> validator) : IEndpointFilter\n{\n    public async ValueTask<object?> InvokeAsync(\n        EndpointFilterInvocationContext context,\n        EndpointFilterDelegate next)\n    {\n        var argument = context.Arguments.OfType<T>().FirstOrDefault();\n        if (argument is null)\n            return Results.Problem(statusCode: 400, title: "Тело запроса обязательно");\n\n        var result = await validator.ValidateAsync(argument, context.HttpContext.RequestAborted);\n        if (!result.IsValid)\n            return Results.ValidationProblem(result.ToDictionary());\n\n        return await next(context);\n    }\n}\n\nvar orders = app.MapGroup("/api/orders");\norders.MapPost("/", CreateOrder)\n      .AddEndpointFilter<ValidationFilter<CreateOrderRequest>>();',
                },
                {
                  type: 'list',
                  items: [
                    'Валидация запроса: `ValidationFilter<T>` вызывает `IValidator<T>` и возвращает `Results.ValidationProblem`, обработчик не выполняется.',
                    'Идемпотентность: фильтр читает `Idempotency-Key`, ищет сохранённый ответ и возвращает его повторно.',
                    'Аудит: сохраняет, кто и с какими параметрами вызвал операцию, не засоряя обработчик.',
                    'Преобразование результата: единообразно упаковывает доменный результат в HTTP-ответ.',
                    'Не подходит для: аутентификации, CORS, обработки исключений и всего, что должно работать для несуществующих маршрутов (404/405).',
                  ],
                },
                {
                  type: 'note',
                  text: 'Фильтр — класс, а не лямбда, если он должен получать зависимости из DI: `AddEndpointFilter<T>()` резолвит конструктор через контейнер. Возвращайте `Results.*` или `TypedResults.*`, а не бросайте исключение для ожидаемых ошибок валидации. Не регистрируйте один и тот же фильтр дважды — на группе и на endpoint: он выполнится два раза.',
                },
              ],
            },
            {
              id: 'csharp-backend-l2-s4',
              title: 'TypedResults, ProblemDetails и OpenAPI как контракт',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Обработчик minimal API возвращает `IResult`. `Results` создаёт результат по месту, `TypedResults` — типизированный результат, который сохраняет тип для OpenAPI и позволяет объявить union-тип ответа, например `Results<Ok<OrderDto>, NotFound>`. Это не украшение: по union-типу генератор документации понимает возможные статусы и схемы, а компилятор ловит забытую ветку. Не возвращайте из endpoint сущности EF Core и анонимные объекты: сериализация навигаций даёт циклы и лишние данные, а контракт становится неявным. Возвращайте DTO.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Union-типы результатов и ProblemDetails из обработчика',
                  code: 'api.MapGet("/{id:guid}", async Task<Results<Ok<OrderDto>, NotFound>> (\n    Guid id, IOrderService orders, CancellationToken ct) =>\n{\n    var order = await orders.FindAsync(id, ct);\n    return order is null ? TypedResults.NotFound() : TypedResults.Ok(order);\n});\n\napi.MapGet("/export", () => TypedResults.Problem(\n    title: "Экспорт временно недоступен",\n    statusCode: StatusCodes.Status503ServiceUnavailable,\n    extensions: new Dictionary<string, object?> { ["code"] = "export_disabled" }));\n\napi.MapPost("/", async Task<IResult> (\n    CreateOrderRequest request, IOrderService orders, CancellationToken ct) =>\n{\n    var result = await orders.CreateAsync(request, ct);\n    if (!result.IsSuccess)\n        return Results.Problem(statusCode: result.Error.StatusCode, title: result.Error.Title,\n            extensions: new Dictionary<string, object?> { ["code"] = result.Error.Code });\n\n    return Results.Created($"/api/orders/{result.Value.Id}", result.Value);\n});',
                },
                {
                  type: 'p',
                  text: 'Документация: в .NET 9 и новее в ASP.NET Core встроен генератор OpenAPI — `builder.Services.AddOpenApi()` и `app.MapOpenApi()`, для .NET 8 и раньше обычно берут Swashbuckle. Документ строится из маршрутов, типов запроса и ответа, атрибутов валидации и метаданных (`WithName`, `WithTags`, `WithSummary`). В production документ либо не публикуют, либо закрывают авторизацией: он раскрывает структуру API. Детально тема разобрана в модуле 2.',
                },
                {
                  type: 'note',
                  text: 'Не возвращайте `IQueryable`, `IEnumerable` с отложенным выполнением и сущности с навигациями — сериализатор либо упадёт на циклах, либо вытянет в ответ лишние поля, включая персональные данные. Явные DTO и union-типы результатов — это одновременно контракт, документация и защита от случайного изменения ответа.',
                },
              ],
            },
            {
              id: 'csharp-backend-l2-s5',
              title: 'Проверка: ограничение маршрута',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Маршрут `/api/orders/{id:guid}` получил запрос `/api/orders/42`. Что вернёт приложение?',
                options: [
                  { id: 'a', text: '400 с ProblemDetails от валидации' },
                  { id: 'b', text: '404, потому что endpoint не выбран по ограничению маршрута' },
                  { id: 'c', text: '422 с ошибкой семантики' },
                  { id: 'd', text: '500 из-за исключения преобразования типа' },
                ],
                correct: ['b'],
                explanation:
                  'Ограничение `guid` участвует в сопоставлении маршрута: строка `42` не подходит, endpoint не выбирается, и routing возвращает 404. Это не валидация входных данных — до обработчика и фильтров запрос не доходит. Если клиенту нужен 400 с объяснением, принимайте идентификатор строкой и валидируйте явно.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l3',
          title: 'Middleware и конвейер запроса',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l3-s1',
              title: 'Модель middleware: next, короткое замыкание и порядок',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Конвейер ASP.NET Core — цепочка `RequestDelegate`: каждый middleware получает `HttpContext` и следующий делегат, может выполнить код до и после `await next(context)`, изменить ответ или не вызывать `next` вовсе (короткое замыкание). Порядок регистрации — это порядок выполнения: middleware, зарегистрированный раньше, видит запрос первым и ответ последним. `app.Run(...)` добавляет терминальный middleware, который не вызывает следующий. В minimal hosting `WebApplication` сам вставляет `UseRouting` в начало конвейера (если есть endpoint), а `UseAuthentication` и `UseAuthorization` — после routing, если сервисы аутентификации зарегистрированы; ваши middleware встают туда, куда вы их поставили, поэтому порядок нужно проектировать явно.',
                },
                {
                  type: 'mermaid',
                  caption: 'Типичный порядок middleware в production API',
                  code: 'flowchart LR\n  A["ExceptionHandler"] --> B["HSTS и HTTPS Redirection"]\n  B --> C["ForwardedHeaders"]\n  C --> D["Routing"]\n  D --> E["CORS"]\n  E --> F["RateLimiter"]\n  F --> G["Authentication"]\n  G --> H["Authorization"]\n  H --> I["Endpoint"]',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Регистрация middleware и измерение времени ответа',
                  code: 'var app = builder.Build();\n\napp.UseExceptionHandler();          // ловит исключения всего, что ниже\napp.UseForwardedHeaders();\napp.UseHsts();\napp.UseHttpsRedirection();\napp.UseCors("spa");\napp.UseRateLimiter();\napp.UseAuthentication();\napp.UseAuthorization();\n\napp.Use(async (context, next) =>\n{\n    var started = Stopwatch.GetTimestamp();\n    await next(context);            // ответ формируется ниже\n    var elapsed = Stopwatch.GetElapsedTime(started);\n    context.Response.Headers["X-Response-Time-Ms"] = elapsed.TotalMilliseconds.ToString("F1");\n});\n\napp.MapOrders();\napp.Run();',
                },
                {
                  type: 'note',
                  text: '`app.Use` с лямбдой создаёт один экземпляр middleware на всё приложение, поэтому замыкание не должно захватывать scoped-сервисы (например, `DbContext`) — они попадут в singleton и будут использоваться конкурентно. Зависимости запроса берите из `context.RequestServices` внутри вызова или пишите класс-middleware. И не вызывайте `next` дважды: ответ уже может быть отправлен.',
                },
              ],
            },
            {
              id: 'csharp-backend-l3-s2',
              title: 'Свои middleware: convention-based, IMiddleware и лямбды',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Есть два способа оформить middleware классом. Convention-based класс имеет конструктор с `RequestDelegate next` и метод `InvokeAsync` (или `Invoke`): экземпляр создаётся один раз, поэтому зависимости конструктора должны быть singleton, а scoped-зависимости передаются параметрами `InvokeAsync(HttpContext context, IOrderRepository repo)` и резолвятся на каждый запрос. `IMiddleware` с методом `InvokeAsync(HttpContext, RequestDelegate)` регистрируется в DI (обычно scoped) и создаётся фабрикой на запрос — это выбор, когда нужны scoped-зависимости в конструкторе и переиспользование в тестах. Регистрация: `app.UseMiddleware<T>()` для обоих вариантов; для `IMiddleware` класс должен быть зарегистрирован в контейнере.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Два подхода: зависимости в InvokeAsync и IMiddleware',
                  code: 'public sealed class RequestLoggingMiddleware(\n    RequestDelegate next,\n    ILogger<RequestLoggingMiddleware> logger)   // только singleton-зависимости\n{\n    public async Task InvokeAsync(HttpContext context, IOrderRepository orders)\n    {\n        // orders — scoped, резолвится на каждый запрос\n        logger.LogInformation("Начало {Method} {Path}", context.Request.Method, context.Request.Path);\n        await next(context);\n        logger.LogInformation("Конец {StatusCode}", context.Response.StatusCode);\n    }\n}\n\npublic sealed class TenantMiddleware(ILogger<TenantMiddleware> logger) : IMiddleware\n{\n    public async Task InvokeAsync(HttpContext context, RequestDelegate next)\n    {\n        var tenant = context.User.FindFirst("tenant_id")?.Value;\n        if (tenant is null)\n        {\n            context.Response.StatusCode = StatusCodes.Status403Forbidden;\n            return;\n        }\n\n        using (logger.BeginScope(new Dictionary<string, object> { ["TenantId"] = tenant }))\n            await next(context);\n    }\n}\n\nbuilder.Services.AddScoped<TenantMiddleware>();\napp.UseMiddleware<TenantMiddleware>();',
                },
                {
                  type: 'table',
                  head: ['Подход', 'Время жизни', 'Зависимости', 'Когда'],
                  rows: [
                    ['Класс с `InvokeAsync`', 'Один экземпляр на приложение', 'Конструктор — только singleton; scoped — в параметрах `InvokeAsync`', 'Типовой middleware: логирование, заголовки, защита'],
                    ['`IMiddleware`', 'Создаётся фабрикой на запрос', 'Любые, включая scoped, в конструкторе', 'Нужны scoped-зависимости или юнит-тесты класса'],
                    ['Лямбда `app.Use`', 'Один экземпляр на приложение', 'Захваченные объекты живут всё время жизни приложения', 'Быстрый одноразовый код; сложное — классом'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Если middleware пишет заголовок, проверяйте `context.Response.HasStarted`: после начала отправки заголовки изменить нельзя. Для ветвления конвейера есть `UseWhen` и `Map`, но не превращайте их в бизнес-логику: маршрутизация должна оставаться в endpoints. И не ловите исключения в middleware, чтобы «просто залогировать»: после частично отправленного ответа корректно сформировать ProblemDetails уже нельзя.',
                },
              ],
            },
            {
              id: 'csharp-backend-l3-s3',
              title: 'Обработка ошибок: от исключения до ProblemDetails',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ошибки делятся на ожидаемые (валидация, конфликт, отсутствие ресурса) и неожиданные (исключение, сбой инфраструктуры). Ожидаемые лучше возвращать явным результатом, неожиданные — ловить централизованно и превращать в ProblemDetails без внутренних деталей. В ASP.NET Core для этого есть `AddProblemDetails()` и `UseExceptionHandler()`: middleware вызывает зарегистрированные `IExceptionHandler` по очереди, первый, вернувший `true`, формирует ответ; если никто не обработал, `IProblemDetailsService` отдаёт стандартный 500. В Development по умолчанию показывается страница с деталями — в production её быть не должно.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Централизованный IExceptionHandler с маппингом исключений',
                  code: 'builder.Services.AddProblemDetails();\nbuilder.Services.AddExceptionHandler<GlobalExceptionHandler>();\n...\napp.UseExceptionHandler();\n\npublic sealed class GlobalExceptionHandler(\n    ILogger<GlobalExceptionHandler> logger,\n    IProblemDetailsService problemDetails) : IExceptionHandler\n{\n    public async ValueTask<bool> TryHandleAsync(\n        HttpContext context, Exception exception, CancellationToken ct)\n    {\n        var (status, code, title) = exception switch\n        {\n            NotFoundException => (StatusCodes.Status404NotFound, "not_found", "Ресурс не найден"),\n            OrderConflictException => (StatusCodes.Status409Conflict, "order_conflict", "Конфликт состояния заказа"),\n            BadHttpRequestException bad => (bad.StatusCode, "bad_request", "Некорректный запрос"),\n            _ => (StatusCodes.Status500InternalServerError, "internal_error", "Внутренняя ошибка")\n        };\n\n        if (status >= 500)\n            logger.LogError(exception, "Необработанная ошибка при {Method} {Path}",\n                context.Request.Method, context.Request.Path);\n        else\n            logger.LogWarning(exception, "Ожидаемая ошибка {Code}", code);\n\n        return await problemDetails.TryWriteAsync(new ProblemDetailsContext\n        {\n            HttpContext = context,\n            ProblemDetails = new ProblemDetails\n            {\n                Status = status,\n                Title = title,\n                Type = $"urn:problem:{code}",\n                Instance = context.Request.Path,\n                Extensions =\n                {\n                    ["code"] = code,\n                    ["traceId"] = Activity.Current?.TraceId.ToString()\n                }\n            }\n        });\n    }\n}',
                },
                {
                  type: 'mermaid',
                  caption: 'Путь исключения до клиента',
                  code: 'sequenceDiagram\n  participant C as Клиент\n  participant M as ExceptionHandler middleware\n  participant H as IExceptionHandler\n  participant P as IProblemDetailsService\n  C->>M: POST /api/orders\n  M->>M: endpoint бросает OrderConflictException\n  M->>H: TryHandleAsync\n  H->>H: маппинг в 409 и логирование\n  H->>P: TryWriteAsync(ProblemDetails)\n  P-->>C: 409 application/problem+json',
                },
                {
                  type: 'note',
                  text: '`IExceptionHandler` не заменяет валидацию: ошибки привязки и валидации должны приводить к 400 с полями, а не к 500. `BadHttpRequestException` (например, битый JSON) приходит из слоя привязки — маппьте его статус. Не логируйте одно исключение несколько раз: логируйте в одном месте с контекстом, а выше пробрасывайте. В ответе 500 не должно быть stack trace, имени таблицы, строки SQL или пути к файлу.',
                },
              ],
            },
            {
              id: 'csharp-backend-l3-s4',
              title: 'Порядок сквозных middleware и типичные ошибки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Порядок middleware — частая причина уязвимостей и странных ошибок. `UseExceptionHandler` ставится первым, чтобы ловить всё, что ниже. `UseForwardedHeaders` должен идти до всего, что читает схему, хост и IP клиента (HTTPS-редирект, HSTS, rate limiting, логи): за обратным прокси `Request.Scheme` по умолчанию `http`, и без forwarded headers вы получите цикл редиректов или неверный `Secure`-cookie. `UseCors` должен быть между routing и авторизацией; в minimal hosting достаточно поставить его до `UseAuthentication`. `UseRateLimiter` — после CORS и до аутентификации, если лимит по IP, или после, если ключ — пользователь.',
                },
                {
                  type: 'table',
                  head: ['Middleware', 'Где в конвейере', 'Почему'],
                  rows: [
                    ['`UseExceptionHandler`', 'Первым', 'Ловит исключения остальных middleware и endpoints'],
                    ['`UseForwardedHeaders`', 'До HTTPS, HSTS, auth и rate limit', 'Восстанавливает схему и IP за прокси; доверяйте только известным прокси'],
                    ['`UseHsts` и `UseHttpsRedirection`', 'После forwarded headers, до остальных', 'HSTS только по HTTPS; редирект должен знать реальную схему'],
                    ['`UseRouting`', 'Перед CORS, auth и лимитами по endpoint', 'Выбирает endpoint и его метаданные'],
                    ['`UseCors`', 'После routing, до auth', 'Применяет политику к выбранному endpoint; preflight обрабатывается здесь'],
                    ['`UseRateLimiter`', 'После CORS, до или после auth', 'Лимит по IP — до auth; по пользователю — после'],
                    ['`UseAuthentication`, затем `UseAuthorization`', 'После CORS и лимитов', 'Сначала аутентификация, затем проверка политик; порядок обязателен'],
                    ['`MapXxx`', 'В конце', 'Terminal middleware выполняет endpoint'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Forwarded headers: доверяем только известному прокси',
                  code: 'builder.Services.Configure<ForwardedHeadersOptions>(options =>\n{\n    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;\n    // В production укажите KnownProxies/KnownNetworks вашего ingress-контроллера.\n});\napp.UseForwardedHeaders();',
                },
                {
                  type: 'note',
                  text: 'Не доверяйте `X-Forwarded-*` от любого клиента: по умолчанию `ForwardedHeadersOptions` доверяет только loopback. Если разрешить все адреса, клиент подделает IP и обойдёт IP-лимиты и логи. `UseHttpsRedirection` в контейнере без forwarded headers бесполезен или вреден; TLS может терминироваться на ingress — тогда приложение работает по HTTP внутри, но должно знать, что снаружи HTTPS.',
                },
              ],
            },
            {
              id: 'csharp-backend-l3-s5',
              title: 'Проверка: утверждения о middleware',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о middleware и фильтрах верны?',
                options: [
                  { id: 'a', text: 'Convention-based middleware создаётся один раз, поэтому scoped-зависимости нельзя внедрять через его конструктор' },
                  { id: 'b', text: '`IMiddleware` резолвится из DI на запрос и может получать scoped-зависимости в конструкторе' },
                  { id: 'c', text: '`UseExceptionHandler` ставят как можно раньше, чтобы он ловил исключения последующих middleware и endpoints' },
                  { id: 'd', text: 'Endpoint filter выполнится для запроса, не совпавшего ни с одним маршрутом, и вернёт 404' },
                  { id: 'e', text: 'Если middleware не вызывает `next`, следующие middleware и endpoint не выполняются' },
                ],
                correct: ['a', 'b', 'c', 'e'],
                explanation:
                  'Convention-based middleware живёт всё время работы приложения, поэтому scoped-зависимости в конструкторе стали бы captive. `IMiddleware` создаётся фабрикой на запрос и может принимать scoped-сервисы. `UseExceptionHandler` должен стоять первым. Endpoint filter выполняется только после выбора endpoint — для 404/405 он не вызывается. Невозврат `next` — штатное короткое замыкание конвейера.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l4',
          title: 'Конфигурация и DI: Options, lifetimes и композиция',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l4-s1',
              title: 'Слои конфигурации и Options-паттерн',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Конфигурация в ASP.NET Core — это набор провайдеров «ключ-значение»; при совпадении ключей побеждает провайдер, добавленный позже. `CreateBuilder` подключает `appsettings.json`, `appsettings.{Environment}.json`, переменные окружения, аргументы командной строки; в Development добавляются user secrets. В переменных окружениях иерархию задают двойным подчёркиванием: `Orders__MaxLines=100` соответствует `Orders:MaxLines`. Ключи регистронезависимы. Переменные окружения не перечитываются, а JSON-файлы при `reloadOnChange` обновляются. Сырой `IConfiguration` в прикладной код не передают: его связывают в типизированные Options.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'appsettings.json и привязка секции к Options',
                  code: '{\n  "Orders": {\n    "MaxLines": 50,\n    "ReservationMinutes": 15,\n    "PaymentTimeoutSeconds": 300,\n    "BaseUrl": "https://orders.internal"\n  }\n}\n\n// Program.cs\nbuilder.Services.Configure<OrderOptions>(\n    builder.Configuration.GetSection("Orders"));',
                },
                {
                  type: 'table',
                  head: ['Интерфейс', 'Время жизни', 'Перечитывает изменения', 'Когда использовать'],
                  rows: [
                    ['`IOptions<T>`', 'Singleton', 'Нет: значение вычисляется один раз', 'Настройки, которые не меняются без рестарта'],
                    ['`IOptionsSnapshot<T>`', 'Scoped (раз на запрос)', 'Да, на следующем запросе', 'Настройки, читаемые в рамках HTTP-запроса'],
                    ['`IOptionsMonitor<T>`', 'Singleton', 'Да, через `CurrentValue` и `OnChange`', 'Фоновые сервисы и горячая перезагрузка настроек'],
                  ],
                },
                {
                  type: 'note',
                  text: 'User secrets — только для локальной разработки; в production секреты приходят из защищённого хранилища (Key Vault, Secrets Manager) или как переменные окружения от оркестратора. `appsettings.Production.json` не место для паролей: он попадает в образ. И не читайте `builder.Configuration["..."]` в обработчиках — это скрытая зависимость и невозможность проверить конфигурацию на старте.',
                },
              ],
            },
            {
              id: 'csharp-backend-l4-s2',
              title: 'Валидация Options и окружения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Валидация Options переносит ошибки конфигурации из рантайма в старт: `.ValidateDataAnnotations()` проверяет атрибуты, `.Validate(...)` — произвольные правила, `.ValidateOnStart()` заставляет провайдер проверить значения при старте хоста и упасть с `OptionsValidationException`, а не отдавать 500 на первом запросе. Для сложных правил, например согласованности нескольких полей, реализуйте `IValidateOptions<T>`. Помните, что `IOptions<T>` вычисляется один раз, а `IOptionsMonitor<T>` — при каждом чтении `CurrentValue`, поэтому валидатор должен быть быстрым и без побочных эффектов.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'DataAnnotations, собственное правило и ValidateOnStart',
                  code: 'public sealed class OrderOptions\n{\n    [Range(1, 200)]\n    public int MaxLines { get; init; } = 50;\n\n    [Range(1, 120)]\n    public int ReservationMinutes { get; init; } = 15;\n\n    [Range(30, 3600)]\n    public int PaymentTimeoutSeconds { get; init; } = 300;\n\n    [Required]\n    public string BaseUrl { get; init; } = string.Empty;\n}\n\nbuilder.Services\n    .AddOptions<OrderOptions>()\n    .BindConfiguration("Orders")\n    .ValidateDataAnnotations()\n    .Validate(o => Uri.TryCreate(o.BaseUrl, UriKind.Absolute, out _),\n        "Orders:BaseUrl должен быть абсолютным URL")\n    .ValidateOnStart();\n\npublic sealed class OrderOptionsValidator : IValidateOptions<OrderOptions>\n{\n    public ValidateOptionsResult Validate(string? name, OrderOptions options)\n    {\n        if (options.ReservationMinutes * 60 > options.PaymentTimeoutSeconds)\n            return ValidateOptionsResult.Fail(\n                "Резерв заказа не может истечь раньше таймаута оплаты");\n\n        return ValidateOptionsResult.Success;\n    }\n}\n\nbuilder.Services.AddSingleton<IValidateOptions<OrderOptions>, OrderOptionsValidator>();',
                },
                {
                  type: 'list',
                  items: [
                    'Ошибка конфигурации должна останавливать деплой, а не превращаться в 500 у клиентов: `ValidateOnStart` — обязательный минимум для критичных опций.',
                    'Не используйте `builder.Environment.IsProduction()` для бизнес-ветвлений: заведите опцию (`EnableDetailedErrors`, `UseFakePayments`) и задавайте её в окружении.',
                    'Секции с секретами не привязывайте к Options, которые логируются или сериализуются: переопределите `ToString` или не выводите объект целиком.',
                    'Тестируйте связывание и валидаторы отдельно: `Options.Create(new OrderOptions { ... })` или реальный конфигурационный провайдер в тесте.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Именованные опции (`AddOptions<PaymentOptions>("stripe")`, `IOptionsMonitor<PaymentOptions>.Get("stripe")`) нужны, когда один тип описывает несколько независимых интеграций. Валидаторы и `ValidateOnStart` работают и с ними, если вы регистрируете именованную конфигурацию через `AddOptions("stripe")`. Не смешивайте в одной секции настройки разных провайдеров: это затрудняет валидацию и ротацию секретов.',
                },
              ],
            },
            {
              id: 'csharp-backend-l4-s3',
              title: 'Lifetimes, captive dependencies и scopes',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Время жизни сервиса определяет, сколько экземпляров и как долго живёт: Transient — новый на каждое разрешение, Scoped — один на scope (в ASP.NET Core scope равен HTTP-запросу), Singleton — один на приложение. Ошибка captive dependency — singleton держит scoped-сервис: тогда один `DbContext` переживает запросы и используется конкурентно. В Development контейнер проверяет такие зависимости при построении (`ValidateScopes`, `ValidateOnBuild`), но в Production эти проверки по умолчанию выключены — не полагайтесь на них как на защиту. Для фоновых сервисов создавайте scope на единицу работы или используйте `IDbContextFactory<T>`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Captive dependency и правильная работа со scope в singleton',
                  code: '// Плохо: singleton захватывает scoped DbContext и держит его до перезапуска\nbuilder.Services.AddSingleton<OrderCache>();     // OrderCache(DbContext db)\n\n// Хорошо: singleton создаёт scope на единицу работы\npublic sealed class OrderCache(IServiceScopeFactory scopes, IMemoryCache cache)\n{\n    public async Task<OrderDto?> GetAsync(Guid id, CancellationToken ct)\n    {\n        if (cache.TryGetValue(id, out OrderDto? cached)) return cached;\n\n        await using var scope = scopes.CreateAsyncScope();\n        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n        var order = await db.Orders.AsNoTracking()\n            .Where(o => o.Id == id)\n            .Select(o => new OrderDto(o.Id, o.Status, o.Total))\n            .FirstOrDefaultAsync(ct);\n\n        if (order is not null) cache.Set(id, order, TimeSpan.FromMinutes(2));\n        return order;\n    }\n}',
                },
                {
                  type: 'table',
                  head: ['Lifetime', 'Экземпляр', 'Типичные примеры', 'Риск'],
                  rows: [
                    ['Transient', 'Каждое разрешение', 'Лёгкие stateless-обёртки, валидаторы', 'Много аллокаций; захват в singleton бесполезен'],
                    ['Scoped', 'Один на HTTP-запрос', '`DbContext`, репозитории, unit of work', 'Использование после запроса, параллельные задачи в одном scope'],
                    ['Singleton', 'Один на приложение', 'Кэши, фабрика `HttpClient`, опции, `TimeProvider`', 'Захват scoped-зависимости и изменяемое состояние'],
                  ],
                },
                {
                  type: 'note',
                  text: '`DbContext` не потокобезопасен: один экземпляр нельзя использовать в параллельных `Task.WhenAll`. `IHttpContextAccessor` — singleton, но обращаться к `HttpContext` можно только во время запроса. Keyed services (.NET 8+) позволяют иметь несколько реализаций одного интерфейса: `AddKeyedScoped<IStorage, S3Storage>("s3")` и параметр `[FromKeyedServices("s3")] IStorage storage` в обработчике; для перебора реализаций используйте `IEnumerable<IPaymentProvider>`.',
                },
              ],
            },
            {
              id: 'csharp-backend-l4-s4',
              title: 'Композиция приложения и тестируемость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Композиция приложения — единственное место, где видны все слои. Вместо сотни регистраций в `Program.cs` разложите их по модулям-расширениям: `AddOrders(IServiceCollection, IConfiguration)` и `MapOrders(IEndpointRouteBuilder)`. Такой модуль можно тестировать и переиспользовать, а границы становятся явными. Избегайте service locator (`serviceProvider.GetRequiredService<T>()` в обработчике): зависимости должны быть видны в сигнатуре. `TryAddScoped` и `TryAddSingleton` из библиотек не перезаписывают уже зарегистрированный сервис, а `Add` — перезаписывает; для приложения это нормально, для библиотеки — нет.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Модуль заказов: сервисы и маршруты в одном месте',
                  code: 'public static class OrdersModule\n{\n    public static IServiceCollection AddOrders(\n        this IServiceCollection services, IConfiguration config)\n    {\n        services.AddOptions<OrderOptions>()\n            .BindConfiguration("Orders")\n            .ValidateDataAnnotations()\n            .ValidateOnStart();\n\n        services.AddScoped<IOrderRepository, EfOrderRepository>();\n        services.AddScoped<OrderService>();\n        services.TryAddSingleton(TimeProvider.System);\n        return services;\n    }\n\n    public static IEndpointRouteBuilder MapOrders(this IEndpointRouteBuilder app)\n    {\n        var group = app.MapGroup("/api/orders").WithTags("Orders");\n        group.MapGet("/{id:guid}", OrderEndpoints.GetById);\n        group.MapPost("/", OrderEndpoints.Create);\n        return app;\n    }\n}\n\n// Program.cs\nbuilder.Services.AddOrders(builder.Configuration);\n...\napp.MapOrders();',
                },
                {
                  type: 'list',
                  items: [
                    'Регистрируйте `TimeProvider` и другие внешние ресурсы явно: это точки подмены в тестах.',
                    'Декораторы (кэш, метрики, логирование поверх `IOrderService`) регистрируйте вручную через фабрику; не создавайте «божественный» интерфейс.',
                    'Настройки модуля валидируйте при старте и не читайте их из `IConfiguration` в глубине кода.',
                    'Внутренние типы открывайте тестам через `InternalsVisibleTo`, а не делайте всё public.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не стройте собственный DI-контейнер и не заменяйте `IServiceProvider` статическим доступом. Composition root в `Program.cs` — это нормально; главное, чтобы бизнес-код не зависел от контейнера. Если тесту нужно подменить зависимость, используйте `WebApplicationFactory.WithWebHostBuilder` и `ConfigureTestServices` (подробно в модуле 6).',
                },
              ],
            },
            {
              id: 'csharp-backend-l4-s5',
              title: 'Проверка: интерфейсы Options',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие свойства верны для каждого интерфейса работы с настройками.',
                columns: ['`IOptions<T>`', '`IOptionsSnapshot<T>`', '`IOptionsMonitor<T>`'],
                rows: [
                  { label: 'Живёт как singleton и не видит изменений файла конфигурации', correct: ['`IOptions<T>`'] },
                  { label: 'Создаётся заново на каждый HTTP-запрос (scoped)', correct: ['`IOptionsSnapshot<T>`'] },
                  { label: 'Позволяет подписаться на изменения через `OnChange`', correct: ['`IOptionsMonitor<T>`'] },
                  { label: 'Можно внедрить в singleton-сервис без captive dependency', correct: ['`IOptions<T>`', '`IOptionsMonitor<T>`'] },
                ],
                explanation:
                  '`IOptions<T>` — singleton, значение вычисляется один раз. `IOptionsSnapshot<T>` — scoped, перечитывает настройки на каждый запрос, поэтому его нельзя держать в singleton. `IOptionsMonitor<T>` — singleton с `CurrentValue` и `OnChange`, подходит для фоновых сервисов и горячей перезагрузки. Все три читают одни и те же секции, различаются временем жизни и поведением при изменениях.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l5',
          title: 'Логирование, корреляция и контракт ошибок',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l5-s1',
              title: 'ILogger и структурированные сообщения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Логи в .NET — это абстракция `ILogger<T>` и провайдеры (консоль, файл, OTLP, Seq, Elastic). Структурированное сообщение содержит шаблон с именованными плейсхолдерами и отдельные аргументы: `LogInformation("Order {OrderId} created", order.Id)` сохраняет `OrderId` как поле, по которому можно искать и строить метрики, а интерполяция `$"Order {order.Id}"` превращает всё в одну строку и теряет структуру. Категория (`ILogger<OrderService>`) позволяет включать уровни по пространствам имён. Уровни: Trace, Debug, Information, Warning, Error, Critical. В production включайте Information для приложения, Warning для фреймворка и отдельно настраивайте шумные категории.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Источникогенерируемое логирование: быстрее и AOT-дружелюбнее',
                  code: 'public sealed partial class OrderService(\n    AppDbContext db,\n    ILogger<OrderService> logger)\n{\n    public async Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken ct)\n    {\n        var order = Order.Create(request.CustomerId, request.Lines);\n        db.Orders.Add(order);\n        await db.SaveChangesAsync(ct);\n\n        LogOrderCreated(logger, order.Id, order.CustomerId, order.Lines.Count);\n        return OrderDto.From(order);\n    }\n\n    [LoggerMessage(\n        EventId = 1001,\n        Level = LogLevel.Information,\n        Message = "Order {OrderId} created for customer {CustomerId} with {LineCount} lines")]\n    private static partial void LogOrderCreated(\n        ILogger logger, Guid orderId, string customerId, int lineCount);\n}',
                },
                {
                  type: 'list',
                  items: [
                    '`LogError(exception, "…")` — исключение передаётся первым аргументом, тогда провайдер сохранит stack trace и внутренние исключения.',
                    '`EventId` помогает фильтровать события и строить по ним алерты, не завися от текста сообщения.',
                    'Не логируйте секреты, токены, пароли, номера карт и полный адрес: логи уходят в централизованное хранилище с широким доступом.',
                    'Логируйте на границах (вход в use case, результат, ошибка) и в точках ветвления, а не каждый шаг цикла.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Интерполяция строк в логах — типичная ошибка на ревью: она вычисляет строку всегда, даже если уровень логирования выключен, и убивает структурированный поиск. `[LoggerMessage]`-метод не создаёт строку, если событие не будет записано, и не использует reflection. Для горячих путей с миллионами вызовов это заметная разница по аллокациям и CPU.',
                },
              ],
            },
            {
              id: 'csharp-backend-l5-s2',
              title: 'Корреляция, области и контекст запроса',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Чтобы связать записи одного запроса и запросы разных сервисов, нужен идентификатор корреляции. В .NET его даёт `Activity.Current.TraceId` (W3C trace context), который автоматически создаётся ASP.NET Core и распространяется через заголовок `traceparent` при вызовах `HttpClient`. Дополнительно можно принимать `X-Correlation-Id` от клиента, но проверять его длину и допустимые символы. Контекст (tenant, пользователь, request id) добавляют в `ILogger.BeginScope` — структурированные провайдеры приложат эти поля к каждой записи внутри области. В OpenTelemetry те же trace и span id попадают в логи автоматически.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Middleware корреляции и логической области',
                  code: 'app.Use(async (context, next) =>\n{\n    var correlationId = context.Request.Headers["X-Correlation-Id"].ToString();\n    if (string.IsNullOrWhiteSpace(correlationId) || correlationId.Length > 64)\n        correlationId = Activity.Current?.TraceId.ToString() ?? Guid.NewGuid().ToString("N");\n\n    context.Response.Headers["X-Correlation-Id"] = correlationId;\n\n    using (logger.BeginScope(new Dictionary<string, object>\n    {\n        ["CorrelationId"] = correlationId,\n        ["TraceId"] = Activity.Current?.TraceId.ToString() ?? string.Empty,\n        ["TenantId"] = context.User.FindFirst("tenant_id")?.Value ?? string.Empty\n    }))\n    {\n        await next(context);\n    }\n});',
                },
                {
                  type: 'table',
                  head: ['Сигнал', 'Для чего', 'Где смотреть'],
                  rows: [
                    ['Логи', 'Детали конкретного события, причина ошибки', 'Централизованный поиск по trace id и полям'],
                    ['Трейсы', 'Путь запроса по сервисам и время каждого шага', 'Трейсинг-бэкенд, waterfall'],
                    ['Метрики', 'Тренды, алерты, SLO', 'Дашборды и правила алертинга'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не отражайте произвольный заголовок клиента в ответе без проверки: это log injection и потенциальный XSS в админ-панелях. Значения scope должны иметь ограниченную кардинальность — не кладите туда URL с идентификаторами и сырой payload. `IHttpContextAccessor` подключайте только там, где действительно нужен доступ к текущему запросу из инфраструктурного кода: в бизнес-логике контекст должен приходить параметром.',
                },
              ],
            },
            {
              id: 'csharp-backend-l5-s3',
              title: 'Ошибки и Result: исключения против результата',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Исключения — для неожиданных ситуаций и нарушения инвариантов, а не для штатного ветвления. Ожидаемые бизнес-отказы (заказ уже отменён, недостаточно товара, дубликат) удобно возвращать через `Result<T>`: вызывающий код обязан обработать ошибку, а endpoint маппит её в HTTP-статус и код. Исключение стоит бросать, когда продолжение операции невозможно и ошибку должен поймать централизованный обработчик. Смешивать подходы можно: домен бросает на нарушении инварианта, прикладной слой возвращает `Result` для ожидаемых отказов, инфраструктура бросает исключения, которые ловит middleware.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Result с кодом ошибки и маппинг в HTTP на границе',
                  code: 'public readonly record struct Error(int StatusCode, string Code, string Title, string? Detail = null);\n\npublic sealed class Result<T>\n{\n    public bool IsSuccess { get; }\n    public T Value { get; }\n    public Error Error { get; }\n\n    private Result(T value) { IsSuccess = true; Value = value; }\n    private Result(Error error) { IsSuccess = false; Error = error; Value = default!; }\n\n    public static Result<T> Ok(T value) => new(value);\n    public static Result<T> Fail(Error error) => new(error);\n}\n\npublic static class ErrorExtensions\n{\n    public static IResult ToProblem(this Error error) => Results.Problem(\n        statusCode: error.StatusCode,\n        title: error.Title,\n        detail: error.Detail,\n        extensions: new Dictionary<string, object?> { ["code"] = error.Code });\n}\n\n// В обработчике\nvar result = await orders.CancelAsync(id, ct);\nreturn result.IsSuccess ? Results.NoContent() : result.Error.ToProblem();',
                },
                {
                  type: 'table',
                  head: ['Ситуация', 'Механизм', 'HTTP'],
                  rows: [
                    ['Ошибка входных данных', 'Валидация до вызова use case', '400, `errors` в ProblemDetails'],
                    ['Нарушение бизнес-правила', '`Result.Fail` или доменное исключение', '409 или 422 с кодом'],
                    ['Ресурс не найден или чужой', '`Result.Fail`, без раскрытия существования', '404'],
                    ['Неожиданный сбой', 'Исключение и `IExceptionHandler`', '500 без деталей'],
                    ['Недоступность зависимости', 'Исключение транспорта, ретраи исчерпаны', '503/504 с `Retry-After`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Исключения не «медленные» сами по себе, если их немного; проблема — использовать их как обычный поток управления на каждом запросе и скрывать ожидаемые ошибки от вызывающего кода. Главное — единый контракт: клиент должен различать ошибки по стабильному `code`, а не по тексту сообщения. Никогда не возвращайте текст исключения или SQL наружу.',
                },
              ],
            },
            {
              id: 'csharp-backend-l5-s4',
              title: 'Логи в production: уровни, объём и приватность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В контейнере приложение пишет логи в stdout, а сбор и хранение берет на себя платформа. Уровни настраивайте по категориям: `Default: Information`, `Microsoft.AspNetCore: Warning`, `Microsoft.EntityFrameworkCore.Database.Command: Warning` — иначе один запрос с N+1 может породить сотни строк и съесть бюджет логирования. Для высоконагруженных путей используйте `Debug`/`Trace` и включайте их точечно. Не логируйте тела запросов и ответов по умолчанию, персональные данные, токены и ключи идемпотентности. Логи — не замена метрикам и трейсам: алерты строят по метрикам, а по логам ищут причину.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'JSON-логи в консоль и точечное включение уровней',
                  code: '// В Program.cs: машиночитаемый вывод для контейнера\nbuilder.Logging.ClearProviders();\nbuilder.Logging.AddJsonConsole(options =>\n{\n    options.IncludeScopes = true;\n    options.TimestampFormat = "yyyy-MM-ddTHH:mm:ss.fffZ";\n    options.UseUtcTimestamp = true;\n});\n\n// appsettings.json\n{\n  "Logging": {\n    "LogLevel": {\n      "Default": "Information",\n      "Microsoft.AspNetCore": "Warning",\n      "Microsoft.EntityFrameworkCore.Database.Command": "Warning",\n      "Orders.Payments": "Debug"\n    }\n  }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Ошибку логируйте один раз — там, где у вас есть контекст и решение, что с ней делать; не дублируйте в каждом слое.',
                    'Health-check запросы исключайте из access-логов, чтобы не забивать хранилище и не платить за шум.',
                    'Для исключений сохраняйте stack trace и inner exception, но фильтруйте параметры подключения и персональные данные.',
                    'Логи с уровнем выше Warning должны быть сигналом; если Warning никого не будит, понижайте уровень или заводите алерт.',
                  ],
                },
                {
                  type: 'note',
                  text: '`AddJsonConsole` перезаписывает форматирование для консольного провайдера; если вы добавите ещё один консольный провайдер, получите дубли. В Kubernetes и большинстве платформ логи собираются из stdout/stderr, файлы внутри контейнера теряются при перезапуске. Не пишите собственные файловые ротаторы без необходимости — это забота платформы.',
                },
              ],
            },
            {
              id: 'csharp-backend-l5-s5',
              title: 'Проверка: структурированное логирование',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в правиле структурированного логирования.',
                text: 'Для горячих путей вместо интерполяции строки используют атрибут `____` на partial-методе. Контекст запроса (tenant, trace id) добавляют к сообщениям через `ILogger.____`. Сообщения с уровнем `____` и выше должны быть поводом для реакции, а не фоновым шумом.',
                blanks: [
                  { accepted: ['LoggerMessage'], hint: 'Атрибут источника генерации' },
                  { accepted: ['BeginScope'], hint: 'Метод, открывающий логическую область' },
                  { accepted: ['Warning', 'Error'], hint: 'Уровень, с которого начинается сигнал' },
                ],
                explanation:
                  '`[LoggerMessage]` генерирует код логирования без лишних аллокаций и reflection. `ILogger.BeginScope` добавляет структурированные поля ко всем сообщениям внутри области. Warning и выше — сигналы, которые должны либо приводить к действию, либо быть понижены, чтобы не создавать шум и не приучать команду игнорировать логи.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csharp-dotnet-backend-m2',
      title: 'Архитектура ASP.NET Core, валидация, ошибки и версии API',
      lessons: [
        {
          id: 'csharp-backend-l6',
          title: 'Слои, use case и границы приложения',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l6-s1',
              title: 'Слои и правило зависимостей',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Классическая раскладка backend-сервиса: Api (HTTP, DI, middleware), Application (сценарии использования), Domain (сущности, value objects, инварианты), Infrastructure (EF Core, брокеры, HTTP-клиенты). Главное правило: зависимости направлены внутрь, к домену. Domain не знает ни про ASP.NET Core, ни про EF Core; Application определяет порты — интерфейсы репозиториев и шлюзов, Infrastructure их реализует, а Api собирает всё в composition root. На практике не обязательно заводить четыре проекта: для небольшого сервиса достаточно папок, но границы должны быть видны по зависимостям и проверяться тестами.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Направление ссылок между проектами',
                  code: 'src/\n  Orders.Api/            -> Orders.Application, Orders.Infrastructure (только для DI)\n  Orders.Application/    -> Orders.Domain\n  Orders.Domain/         -> ничего\n  Orders.Infrastructure/ -> Orders.Application, Orders.Domain',
                },
                {
                  type: 'table',
                  head: ['Слой', 'Что содержит', 'Чего не должен знать'],
                  rows: [
                    ['Domain', 'Сущности, value objects, инварианты, доменные события', 'HTTP, EF Core, JSON, DI-контейнер'],
                    ['Application', 'Сценарии, порты, DTO, маппинг, границы транзакций', 'Конкретный провайдер БД, `HttpContext`'],
                    ['Infrastructure', 'Реализации портов: EF Core, брокер, HTTP-клиенты', 'HTTP-эндпоинты и бизнес-правила'],
                    ['Api', 'Маршруты, middleware, аутентификация, DI', 'Бизнес-логику и прямые запросы к БД'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Clean Architecture — не про количество проектов. Если вы тратите больше времени на маппинг между слоями, чем на доставку фич, границы выбраны неудачно. Generic repository поверх EF Core почти всегда вреден: он скрывает `Include`, проекции, `ExecuteUpdate` и транзакции. Репозиторий имеет смысл как интерфейс конкретного агрегата с осмысленными методами.',
                },
              ],
            },
            {
              id: 'csharp-backend-l6-s2',
              title: 'Use case: сервис приложения и Result',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Прикладной сервис, или handler, оркестрирует один сценарий: загружает агрегат, вызывает доменный метод, сохраняет изменения, фиксирует событие для внешнего мира. Один публичный метод — один сценарий. Здесь же граница транзакции: `SaveChanges` — это unit of work. HTTP-контекст, `ClaimsPrincipal` и `HttpContext` в сервис не передают — только значения: идентификатор пользователя, tenant, DTO. Валидацию входа выполняют до вызова, доменные инварианты — внутри агрегата, а результат сценария возвращают как DTO или `Result<T>`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Сценарий отмены заказа: загрузка агрегата, доменное решение, сохранение',
                  code: 'public sealed class CancelOrderHandler(\n    IOrderRepository orders,\n    IUnitOfWork unitOfWork,\n    TimeProvider time)\n{\n    public async Task<Result<OrderDto>> HandleAsync(\n        Guid orderId, string actorId, CancellationToken ct)\n    {\n        var order = await orders.GetAsync(orderId, ct);\n        if (order is null)\n            return Result<OrderDto>.Fail(new Error(404, "order_not_found", "Заказ не найден"));\n\n        var cancel = order.Cancel(actorId, time.GetUtcNow());\n        if (!cancel.IsSuccess)\n            return Result<OrderDto>.Fail(cancel.Error);\n\n        await unitOfWork.SaveChangesAsync(ct);\n        return Result<OrderDto>.Ok(OrderDto.From(order));\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Сценарий отвечает за: оркестрацию, проверку прав на ресурс, границу транзакции, маппинг в DTO, идемпотентность.',
                    'Сценарий не отвечает за: разбор HTTP, SQL-запросы, JSON-сериализацию, чтение `ClaimsPrincipal`.',
                    'Один сценарий — один публичный метод; общие вспомогательные методы выносите в домен или в сервисы-политики.',
                    'Внешние вызовы (оплата, доставка) не оборачивайте в транзакцию БД: используйте outbox и саги, разобранные в модуле 5.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Handler на каждый сценарий (vertical slice) масштабируется лучше, чем «OrderService» на тысячу строк. MediatR и подобные библиотеки добавляют indirection; они не обязательны. Если сценарий требует нескольких агрегатов, подумайте о саге или процесс-менеджере и outbox, а не о транзакции «на всё».',
                },
              ],
            },
            {
              id: 'csharp-backend-l6-s3',
              title: 'Persistence: DbContext как unit of work',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`DbContext` — это unit of work и identity map: изменения отслеживаются до `SaveChangesAsync`, который одной транзакцией применяет их и сбрасывает трекер. В типичном сценарии репозиторий возвращает агрегат или его проекцию, сервис меняет агрегат, `SaveChangesAsync` сохраняет. Для чтения не стесняйтесь запрашивать через `DbContext` напрямую с проекцией в DTO — «репозиторий на каждый запрос» только умножает слои. DbContext scoped на запрос, не потокобезопасен и не должен жить дольше scope; для фоновых задач используют `IDbContextFactory<T>`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Репозиторий агрегата и отдельный запрос чтения с проекцией',
                  code: 'public sealed class EfOrderRepository(AppDbContext db) : IOrderRepository\n{\n    public Task<Order?> GetAsync(Guid id, CancellationToken ct) =>\n        db.Orders\n          .Include(o => o.Lines)\n          .SingleOrDefaultAsync(o => o.Id == id, ct);\n\n    public async Task AddAsync(Order order, CancellationToken ct) =>\n        await db.Orders.AddAsync(order, ct);\n}\n\n// Чтение: проекция прямо в DTO, без загрузки агрегата\nvar dto = await db.Orders.AsNoTracking()\n    .Where(o => o.Id == id)\n    .Select(o => new OrderDto(o.Id, o.Status, o.Total, o.Lines.Count))\n    .SingleOrDefaultAsync(ct);',
                },
                {
                  type: 'list',
                  items: [
                    'Граница транзакции: один сценарий — один `SaveChangesAsync`; не сохраняйте изменения в цикле по строкам.',
                    'Не передавайте один `DbContext` в параллельные задачи: он не потокобезопасен, а трекер изменений не рассчитан на конкурентные изменения.',
                    'Не отдавайте `IQueryable<T>` за пределы слоя данных: клиент начнёт строить запросы снаружи, и граница исчезнет.',
                    'Пишите outbox-сообщение в той же транзакции, что и изменение агрегата: подробно в модуле 5.',
                  ],
                },
                {
                  type: 'note',
                  text: '`IUnitOfWork` поверх `DbContext` — факультативная абстракция. Если вы всё равно вызываете `SaveChangesAsync` в handler, интерфейс не даёт пользы и прячет возможности EF Core. Исключение — когда вы тестируете сценарии с фейковым unit of work; но чаще проще тестировать с реальной БД в контейнере.',
                },
              ],
            },
            {
              id: 'csharp-backend-l6-s4',
              title: 'Vertical slices, модульный монолит и микросервисы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Vertical slice организует код по фичам: `Features/Orders/Cancel/CancelOrderHandler.cs`, рядом endpoint и валидатор. Фича меняется целиком в одной папке, а не растягивается по слоям. Модульный монолит идёт дальше: модули (Orders, Payments, Inventory) имеют собственные контракты и, при необходимости, собственные схемы или DbContext, но разворачиваются одним процессом. Микросервисы дают независимый деплой и масштабирование ценой сети, распределённых транзакций и эксплуатации; они оправданы, когда границы команд и нагрузки этого требуют. Начинать почти всегда стоит с модульного монолита.',
                },
                {
                  type: 'mermaid',
                  caption: 'Модульный монолит с outbox и внешним брокером',
                  code: 'flowchart LR\n  subgraph App["Orders.Api — модульный монолит"]\n    O["Orders: endpoint, handler, DbContext"] --> OO["outbox Orders"]\n    P["Payments: endpoint, handler, DbContext"] --> PO["outbox Payments"]\n  end\n  OO --> B["Брокер сообщений"]\n  PO --> B\n  B --> N["Inventory: консьюмер"]',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Архитектурный тест: домен не ссылается на инфраструктуру',
                  code: '[Fact]\npublic void Domain_не_ссылается_на_инфраструктуру()\n{\n    var domainAssembly = typeof(Order).Assembly;\n    var forbidden = new[] { "Microsoft.EntityFrameworkCore", "Microsoft.AspNetCore" };\n\n    var violations = domainAssembly.GetReferencedAssemblies()\n        .Where(a => forbidden.Any(f => a.Name!.StartsWith(f)))\n        .ToList();\n\n    Assert.Empty(violations);\n}',
                },
                {
                  type: 'note',
                  text: 'Не называйте модули микросервисами, если они не могут деплоиться независимо. Общий код (DTO, контракты) выносите в отдельную версионируемую библиотеку, но не делайте её свалкой. Интеграционные события — версионированная схема, а не сериализованный внутренний класс: потребители переживут добавление поля, но не переименование.',
                },
              ],
            },
            {
              id: 'csharp-backend-l6-s5',
              title: 'Проверка: ответственность слоёв',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте слой и его основную ответственность.',
                pairs: [
                  { left: 'Domain', right: 'Инварианты и типы предметной области без внешних зависимостей' },
                  { left: 'Application', right: 'Оркестрация сценария, граница транзакции и маппинг в DTO' },
                  { left: 'Infrastructure', right: 'EF Core, брокеры и HTTP-клиенты, реализующие порты' },
                  { left: 'Api', right: 'HTTP-маршруты, middleware, DI и аутентификация' },
                ],
                explanation:
                  'Зависимости направлены к домену: Domain не знает внешнего мира, Application зависит от Domain и объявляет порты, Infrastructure реализует порты, а Api собирает приложение и отвечает за транспорт. Проверить это можно архитектурным тестом по ссылкам сборок.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l7',
          title: 'Валидация: DTO, DataAnnotations и FluentValidation',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l7-s1',
              title: 'Уровни валидации и DTO',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Валидация — это несколько уровней. Транспортный (формат JSON, типы, длины) выполняется при привязке; семантический (дата в будущем, сумма положительна) — правилами входа; доменный (нельзя отменить доставленный заказ) — инвариантами агрегата. Не смешивайте: DTO-валидатор не должен знать состояние БД, а домен не должен зависеть от атрибутов ASP.NET Core. Входные DTO — отдельные записи, а не сущности; так вы защищаетесь от mass assignment и получаете стабильный контракт. Для простых правил хватает DataAnnotations, для сложных — FluentValidation.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Записи входа и простые атрибуты',
                  code: 'public sealed record CreateOrderRequest(\n    string CustomerId,\n    IReadOnlyList<CreateOrderLine> Lines);\n\npublic sealed record CreateOrderLine(string Sku, int Quantity);\n\n// DataAnnotations на отдельной записи входа\npublic sealed class UpdateProfileRequest\n{\n    [Required, StringLength(100, MinimumLength = 2)]\n    public required string DisplayName { get; init; }\n\n    [EmailAddress, StringLength(254)]\n    public string? Email { get; init; }\n}',
                },
                {
                  type: 'table',
                  head: ['Проверка', 'Где', 'Пример'],
                  rows: [
                    ['Обязательность и длина', 'DTO входа', '`CustomerId` не пустой, не длиннее 64'],
                    ['Формат', 'DTO входа', 'Email, ISO-дата, положительное число'],
                    ['Согласованность полей', 'Валидатор входа', 'Дата окончания позже даты начала'],
                    ['Уникальность', 'БД: unique-индекс', 'Email, номер заказа, ключ идемпотентности'],
                    ['Состояние агрегата', 'Доменный метод или `Result`', 'Нельзя отменить отгруженный заказ'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Клиентская валидация — только UX. Сервер проверяет всё заново. Не доверяйте `Content-Type`, размерам и числам из тела: ограничивайте размер запроса и глубину вложенности. `decimal` разбирайте из строки с `InvariantCulture`, даты — в ISO 8601, иначе получите разные результаты на машинах с разной локалью.',
                },
              ],
            },
            {
              id: 'csharp-backend-l7-s2',
              title: 'FluentValidation и endpoint filters',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'FluentValidation — зрелая библиотека правил с читаемым синтаксисом, условными и асинхронными правилами и локализацией. Валидатор — обычный класс, регистрируется через `AddValidatorsFromAssemblyContaining<Program>()` (пакет `FluentValidation.DependencyInjectionExtensions`), а в minimal API подключается endpoint filter, который резолвит `IValidator<T>`. Асинхронные правила (`MustAsync`) нужны редко: проверка уникальности в валидаторе — это гонка, надёжнее уникальный индекс в БД и обработка нарушения. Валидируйте один раз на границе и не дублируйте правила в сервисе.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Валидатор заказа и подключение фильтра к эндпоинту',
                  code: 'public sealed class CreateOrderRequestValidator : AbstractValidator<CreateOrderRequest>\n{\n    public CreateOrderRequestValidator()\n    {\n        RuleFor(x => x.CustomerId).NotEmpty().MaximumLength(64);\n        RuleFor(x => x.Lines)\n            .NotEmpty().WithMessage("Заказ должен содержать хотя бы одну строку")\n            .Must(l => l.Count <= 100).WithMessage("Слишком много строк заказа");\n\n        RuleForEach(x => x.Lines).ChildRules(line =>\n        {\n            line.RuleFor(l => l.Sku).NotEmpty().MaximumLength(32);\n            line.RuleFor(l => l.Quantity).InclusiveBetween(1, 1000);\n        });\n    }\n}\n\nbuilder.Services.AddValidatorsFromAssemblyContaining<Program>();\n\norders.MapPost("/", CreateOrder)\n      .AddEndpointFilter<ValidationFilter<CreateOrderRequest>>();',
                },
                {
                  type: 'list',
                  items: [
                    '`RuleFor`/`RuleForEach` описывают правило, `When` включает условие, `ChildRules` валидирует вложенные объекты.',
                    '`WithMessage`/`WithErrorCode` задают текст и машинный код; ключ ошибки — имя свойства, поэтому клиент сопоставит его с полем формы.',
                    '`CascadeMode.Stop` прекращает проверку свойства после первой ошибки, если нужно; по умолчанию проверяются все правила.',
                    'Не вызывайте валидатор вручную в каждом handler: фильтр или встроенная валидация делают это один раз.',
                  ],
                },
                {
                  type: 'note',
                  text: 'FluentValidation — сторонняя библиотека, но де-факто стандарт; зафиксируйте версию. Сообщения об ошибках должны иметь ключи, совпадающие с именами полей JSON, иначе клиент не сопоставит их с формой. В .NET 10 появилась встроенная валидация minimal API на DataAnnotations (`AddValidation`), но фильтр с FluentValidation остаётся переносимым и более выразительным решением.',
                },
              ],
            },
            {
              id: 'csharp-backend-l7-s3',
              title: 'Доменные инварианты и value objects',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Инвариант — условие, которое должно быть истинно всегда: сумма строк равна итогу, количество положительно, отменённый заказ нельзя оплатить. Инварианты проверяются в конструкторах, фабриках и доменных методах, а не в контроллерах. Сущность с публичными сеттерами и пустым конструктором позволяет собрать невалидное состояние где угодно; поэтому конструктор делайте приватным, создавайте через `Order.Create(...)`, а свойства — с приватными сеттерами. Value objects (`Money`, `Address`, `OrderNumber`) инкапсулируют правила и сравниваются по значению; EF Core материализует их через конструктор с параметрами или owned/complex-типы.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Сущность с инвариантами и фабрикой',
                  code: 'public sealed class Order\n{\n    private readonly List<OrderLine> _lines = new();\n\n    public Guid Id { get; private set; }\n    public string CustomerId { get; private set; } = string.Empty;\n    public DateTimeOffset CreatedAt { get; private set; }\n    public OrderStatus Status { get; private set; }\n    public IReadOnlyCollection<OrderLine> Lines => _lines;\n\n    private Order() { }   // для EF Core\n\n    public static Order Create(string customerId, IEnumerable<OrderLine> lines, TimeProvider time)\n    {\n        var list = lines.ToList();\n        if (list.Count == 0)\n            throw new DomainException("Заказ не может быть пустым");\n\n        return new Order\n        {\n            Id = Guid.CreateVersion7(),\n            Status = OrderStatus.Draft,\n            CustomerId = customerId,\n            CreatedAt = time.GetUtcNow(),\n            _lines = list\n        };\n    }\n\n    public void Cancel(string actorId)\n    {\n        if (Status is OrderStatus.Shipped or OrderStatus.Delivered)\n            throw new DomainException("Отгруженный заказ отменить нельзя");\n        Status = OrderStatus.Cancelled;\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Конструктор без параметров — только для EF Core; приватный или `protected`, но не публичный фабричный путь.',
                    'Доменные исключения — для нарушения инвариантов; ожидаемые исходы («уже отменён») возвращайте через `Result`.',
                    'Value object проверяет себя в конструкторе: `Money` с отрицательной суммой или `Email` без `@` не должны существовать.',
                    '`Guid.CreateVersion7()` (.NET 9+) даёт упорядоченные по времени идентификаторы — дружелюбнее к индексам, чем случайный `Guid.NewGuid()`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не заводите отдельный тип на каждое поле. Value object полезен, когда есть правила, единицы измерения или риск перепутать значения (деньги, валюта, идентификаторы разных сущностей). Для простых строк-имён достаточно алиасов и валидации на входе. И не ставьте DataAnnotations на доменные типы: это связывает домен с фреймворком.',
                },
              ],
            },
            {
              id: 'csharp-backend-l7-s4',
              title: 'ValidationProblemDetails и согласованность ошибок',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ошибки валидации возвращаются в формате ProblemDetails (RFC 9457) с расширением `errors`: словарь «имя поля → массив сообщений». В minimal API это `Results.ValidationProblem(errors)`, в MVC — `ValidationProblemDetails`. Клиенты ожидают единый контракт: статус 400, `title`, `errors`, а для бизнес-ошибок — `code`. Не смешивайте форматы: одна ручка возвращает `{ "message": "..." }`, другая — `errors`, третья — голую строку. Ключи `errors` должны совпадать с именами полей JSON; для вложенных объектов используйте путь через точку (`lines[0].quantity`).',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Ответ 400 с ошибками по полям',
                  code: '{\n  "type": "urn:problem:validation_failed",\n  "title": "Ошибка валидации",\n  "status": 400,\n  "instance": "/api/orders",\n  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",\n  "errors": {\n    "customerId": ["Поле обязательно"],\n    "lines[0].quantity": ["Количество должно быть от 1 до 1000"]\n  }\n}',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Единое расширение ProblemDetails для всех ответов',
                  code: 'builder.Services.AddProblemDetails(options =>\n{\n    options.CustomizeProblemDetails = ctx =>\n    {\n        ctx.ProblemDetails.Instance ??= ctx.HttpContext.Request.Path;\n        ctx.ProblemDetails.Extensions["traceId"] = Activity.Current?.TraceId.ToString();\n    };\n});',
                },
                {
                  type: 'note',
                  text: 'Выберите одну политику: 400 для ошибок валидации или 422 для семантически некорректного запроса — и зафиксируйте её в документации. Смешение 400 и 422 без правила путает клиентов. `errors` нужен клиенту для подсветки полей, `detail` — для человека, `code` — для программной обработки. Не отдавайте в `errors` сырые сообщения исключений и SQL.',
                },
              ],
            },
            {
              id: 'csharp-backend-l7-s5',
              title: 'Проверка: формат ошибок валидации',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется расширение ProblemDetails, в котором сообщения об ошибках сгруппированы по полям?',
                accepted: ['errors', 'Error', 'Errors', 'поле errors'],
                placeholder: 'одно слово',
                hint: 'Словарь «имя поля → массив сообщений», который заполняет Results.ValidationProblem.',
                explanation:
                  'Расширение называется `errors`: это словарь, где ключ — путь к полю (например, `customerId` или `lines[0].quantity`), а значение — массив сообщений. В minimal API его заполняет `Results.ValidationProblem(errors)`, и весь ответ получает тип `application/problem+json`.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l8',
          title: 'ProblemDetails и контракт ошибок',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l8-s1',
              title: 'RFC 9457: поля и семантика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'RFC 9457 (заменил RFC 7807) описывает Problem Details for HTTP APIs: медиатип `application/problem+json`, поля `type` (URI-идентификатор класса проблемы), `title` (краткое человекочитаемое описание), `status`, `detail` (пояснение для конкретного случая), `instance` (URI конкретного вхождения) и произвольные расширения. Клиент должен уметь обработать любой `application/problem+json`, даже если не знает `type`. Для стабильной идентификации ошибок удобно добавлять расширение `code` и `traceId`. Не помещайте в `detail` stack trace, SQL или имена внутренних сервисов.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Конфликт состояния заказа',
                  code: '{\n  "type": "urn:problem:order-conflict",\n  "title": "Конфликт состояния заказа",\n  "status": 409,\n  "detail": "Заказ уже оплачен другим запросом",\n  "instance": "/api/orders/8c1f5c1e/pay",\n  "code": "order_conflict",\n  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"\n}',
                },
                {
                  type: 'table',
                  head: ['Поле', 'Назначение', 'Пример'],
                  rows: [
                    ['`type`', 'Идентификатор класса проблемы (URI) — стабильный, не обязан быть ссылкой на сайт', '`urn:problem:order-conflict`'],
                    ['`title`', 'Краткое описание класса, не зависит от конкретного случая', '«Конфликт состояния заказа»'],
                    ['`status`', 'HTTP-статус; должен совпадать с фактическим статусом ответа', '409'],
                    ['`detail`', 'Пояснение для человека о конкретном вхождении', '«Заказ уже оплачен другим запросом»'],
                    ['`instance`', 'URI конкретного вхождения', '`/api/orders/8c1f5c1e/pay`'],
                    ['Расширения', 'Машинные коды, идентификатор трассы, ошибки по полям', '`code`, `traceId`, `errors`'],
                  ],
                },
                {
                  type: 'note',
                  text: '`type` — идентификатор класса проблемы, а не ссылка на документацию в интернете, хотя может быть и ей. `title` не меняйте между версиями, если клиенты на него завязаны; `detail` предназначен для человека и может содержать локализованный текст. `status` должен совпадать с HTTP-статусом ответа.',
                },
              ],
            },
            {
              id: 'csharp-backend-l8-s2',
              title: 'AddProblemDetails и IExceptionHandler в ASP.NET Core',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`AddProblemDetails()` регистрирует `IProblemDetailsService` и настраивает стандартные ответы для исключений и кодов статуса без тела. `UseExceptionHandler()` без аргументов в non-Development возвращает ProblemDetails для необработанных исключений; собственные `IExceptionHandler` подключаются через `AddExceptionHandler<T>()` и вызываются по порядку. `UseStatusCodePages()` добавит ProblemDetails к пустым 4xx/5xx, например к 404 от routing или 405. В Development `UseDeveloperExceptionPage()` показывает детали, но не отдаёт ProblemDetails; для согласованности в тестах включайте окружение `Testing` с production-подобными настройками.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Регистрация ProblemDetails, обработчика исключений и статус-страниц',
                  code: 'builder.Services.AddProblemDetails(options =>\n{\n    options.CustomizeProblemDetails = ctx =>\n    {\n        ctx.ProblemDetails.Instance ??= ctx.HttpContext.Request.Path;\n        ctx.ProblemDetails.Extensions["traceId"] = Activity.Current?.TraceId.ToString();\n    };\n});\nbuilder.Services.AddExceptionHandler<GlobalExceptionHandler>();\n\nvar app = builder.Build();\n\nif (!app.Environment.IsDevelopment())\n{\n    app.UseExceptionHandler();\n    app.UseStatusCodePages();\n}',
                },
                {
                  type: 'mermaid',
                  caption: 'Кто формирует ответ на исключение',
                  code: 'flowchart LR\n  A["Исключение в endpoint"] --> B["ExceptionHandlerMiddleware"]\n  B --> C{"IExceptionHandler вернул true?"}\n  C -->|"да"| D["ProblemDetails от хендлера"]\n  C -->|"нет"| E["IProblemDetailsService: 500"]\n  D --> F["Клиент: application/problem+json"]\n  E --> F',
                },
                {
                  type: 'note',
                  text: '`UseExceptionHandler` должен стоять первым в конвейере, иначе исключения из middleware выше по стеку не попадут в него. `IExceptionHandler` не вызывается для ошибок, которые middleware уже превратил в статус без исключения. Не пишите в handler ответ вручную, если используете `IProblemDetailsService`: пусть он выставит content type, статус и сериализует объект.',
                },
              ],
            },
            {
              id: 'csharp-backend-l8-s3',
              title: 'Маппинг доменных ошибок в HTTP-статусы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Маппинг доменных ошибок в HTTP-статусы — часть контракта. Валидация → 400, отсутствие или чужая сущность → 404, конфликт состояния или конкурентности → 409, недостаточно прав → 403, не аутентифицирован → 401, превышен лимит → 429, недоступная зависимость → 502/503, таймаут → 504. Не возвращайте 200 с полем `error` — это ломает клиентов, мониторинг и кэши. Для конкурентных изменений 409 уместнее 412 (Precondition Failed), если использовался `If-Match`; выберите один вариант и применяйте последовательно. Не раскрывайте существование чужого ресурса через 403 — отвечайте 404.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Каталог ошибок и централизованный маппинг в ProblemDetails',
                  code: 'public static class Errors\n{\n    public static readonly Error OrderNotFound =\n        new(404, "order_not_found", "Заказ не найден");\n    public static readonly Error OrderConflict =\n        new(409, "order_conflict", "Конфликт состояния заказа");\n    public static readonly Error InsufficientStock =\n        new(422, "insufficient_stock", "Недостаточно товара");\n    public static readonly Error Forbidden =\n        new(403, "forbidden", "Нет доступа к заказу");\n}\n\npublic static class ErrorExtensions\n{\n    public static IResult ToProblem(this Error error) => Results.Problem(\n        statusCode: error.StatusCode,\n        title: error.Title,\n        detail: error.Detail,\n        extensions: new Dictionary<string, object?> { ["code"] = error.Code });\n}\n\n// endpoint\nvar result = await orders.CancelAsync(id, actorId, ct);\nreturn result.IsSuccess ? Results.NoContent() : result.Error.ToProblem();',
                },
                {
                  type: 'table',
                  head: ['Ситуация', 'HTTP', 'Код в теле'],
                  rows: [
                    ['Поле пустое или неверного формата', '400', '`validation_failed`, `errors`'],
                    ['Заказ не найден или чужой', '404', '`order_not_found`'],
                    ['Заказ уже отменён или оплачен', '409', '`order_conflict`'],
                    ['Товара не хватает при оформлении', '422', '`insufficient_stock`'],
                    ['Конфликт версий при обновлении', '409', '`concurrency_conflict`'],
                    ['Внешний платёжный провайдер недоступен', '503', '`payment_unavailable`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Централизуйте таблицу соответствий в одном месте, иначе через полгода один и тот же конфликт будет отдаваться то 409, то 500. Покрывайте маппинг тестами: это дешёвые unit-тесты, которые защищают контракт. Не отдавайте 500 для ожидаемых ошибок — это ложные алерты и потеря доверия к мониторингу.',
                },
              ],
            },
            {
              id: 'csharp-backend-l8-s4',
              title: 'Клиентский контракт ошибок и наблюдаемость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Клиент должен уметь обработать ошибку без разбора текста: по HTTP-статусу, `code` и `errors`. Для повторных попыток важны `Retry-After` (429/503) и идемпотентность: POST с `Idempotency-Key` можно безопасно повторить, а без ключа — нельзя. Конкурентный конфликт 409 означает, что клиенту нужно перечитать ресурс и повторить действие с новой версией. 400 и 422 не ретраятся. В документации OpenAPI для каждого статуса укажите `ProducesProblem`; в трейсах фиксируйте статус и код ошибки, чтобы алертить по причине, а не только по частоте 5xx.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Интеграционный тест контракта ошибки (подробнее о тестах — в модуле 6)',
                  code: 'var response = await client.PostAsync("/api/orders",\n    JsonContent.Create(new { customerId = "", lines = Array.Empty<object>() }));\n\nAssert.Equal(HttpStatusCode.BadRequest, response.StatusCode);\nAssert.Equal("application/problem+json",\n    response.Content.Headers.ContentType?.MediaType);\n\nvar problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();\nAssert.Equal(400, problem!.Status);\nAssert.True(problem.Extensions.ContainsKey("traceId"));',
                },
                {
                  type: 'list',
                  items: [
                    'Стабильный `code` в теле и корректный HTTP-статус важнее текста сообщения.',
                    '401 и 403 различайте: 401 — «не аутентифицирован», 403 — «аутентифицирован, но нельзя».',
                    'Для 429 и 503 добавляйте `Retry-After`, иначе клиенты продолжат долбить сервис с прежней частотой.',
                    'Не возвращайте 2xx с признаком ошибки в теле: это ломает ретраи, кэши и мониторинг.',
                    'Логируйте ошибку один раз и с `traceId`; клиент получает тот же идентификатор и может сообщить его в поддержку.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ответ 401 обычно сопровождается заголовком `WWW-Authenticate`; ProblemDetails там не обязателен, но если вы его используете, не раскрывайте, существует ли пользователь. Для 5xx клиент не должен показывать пользователю `detail` как есть — только общий текст и идентификатор обращения.',
                },
              ],
            },
            {
              id: 'csharp-backend-l8-s5',
              title: 'Проверка: конфликт версий',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Сервис получил `DbUpdateConcurrencyException` при обновлении заказа. Какой ответ корректен?',
                options: [
                  { id: 'a', text: '500 Internal Server Error: любое исключение EF Core — это баг сервера' },
                  { id: 'b', text: '409 Conflict с ProblemDetails и кодом `concurrency_conflict`, чтобы клиент перечитал ресурс' },
                  { id: 'c', text: '400 Bad Request: клиент прислал неверные данные' },
                  { id: 'd', text: '404 Not Found: запись изменилась, значит её больше нет' },
                ],
                correct: ['b'],
                explanation:
                  'Конфликт конкурентности — ожидаемая ситуация: другой запрос изменил запись между чтением и записью. Клиент должен получить 409 (при использовании `If-Match` допустим 412) и код, по которому поймёт, что нужно перечитать ресурс и повторить действие. 500 скроет причину и создаст ложный алерт, 400 и 404 вводят клиента в заблуждение.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l9',
          title: 'Версионирование API и совместимость контрактов',
          minutes: 35,
          steps: [
            {
              id: 'csharp-backend-l9-s1',
              title: 'Ломающие и совместимые изменения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Контракт API — это пути, методы, параметры, схемы тел, коды ответов, заголовки и правила аутентификации. Совместимые изменения: новый endpoint, новое необязательное поле в ответе, новый необязательный query-параметр, расширение enum, если клиенты игнорируют неизвестные значения. Ломающие: удаление или переименование поля, смена типа, ужесточение валидации, изменение статуса или семантики, новый обязательный заголовок, смена формата даты. Клиент, который падает на неизвестном enum, превращает добавление значения в ломающее изменение — фиксируйте это в контракте и тестах.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Совместимое расширение ответа необязательным полем',
                  code: 'public sealed record CreateOrderRequest(\n    string CustomerId,\n    IReadOnlyList<LineRequest> Lines);\n\n// v1 ответ: Id, Status, Total, CreatedAt\n// v2: добавили необязательное поле Comment — старые клиенты его проигнорируют\npublic sealed record OrderResponse(\n    Guid Id,\n    string Status,\n    decimal Total,\n    DateTimeOffset CreatedAt,\n    string? Comment = null);',
                },
                {
                  type: 'table',
                  head: ['Изменение', 'Ломающее?', 'Как сделать безопасно'],
                  rows: [
                    ['Добавить необязательное поле в ответ', 'Нет', 'Клиенты игнорируют неизвестные поля; проверьте это тестом'],
                    ['Добавить новый endpoint', 'Нет', 'Опубликуйте в документации и версии'],
                    ['Переименовать или удалить поле', 'Да', 'Новое поле рядом, период двойной записи, затем удаление'],
                    ['Сделать параметр обязательным', 'Да', 'Оставьте значение по умолчанию или новую версию'],
                    ['Добавить значение enum', 'Зависит от клиента', 'Документируйте толерантность; иначе новая версия'],
                    ['Ужесточить лимиты или валидацию', 'Да', 'Новая версия либо предупреждение и период совместимости'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Semantic versioning применим к библиотеке, а не автоматически к HTTP API. Версия API — это политика совместимости, а не «мажор в номере». Держите перечень потребителей: без него вы не узнаете, когда можно удалять старую версию. Новые клиенты должны игнорировать неизвестные поля ответа — `System.Text.Json` по умолчанию это делает, но проверьте свой клиентский код.',
                },
              ],
            },
            {
              id: 'csharp-backend-l9-s2',
              title: 'Стратегии: путь, query, заголовок, медиатип',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Основные стратегии: версия в пути (`/api/v2/orders`), в query (`?api-version=2.0`), в заголовке (`api-version: 2.0`) и в медиатипе (`application/vnd.acme.v2+json`). Путь явный, хорошо кэшируется и логируется, но плодит маршруты и документацию. Query легко увидеть в логах и шлюзе, но версия может потеряться при переписывании URL. Заголовок не меняет URL и кэш-ключ, но сложнее для отладки и CDN. Медиатип — самый REST-овый и самый редкий в эксплуатации. Выберите одну основную стратегию, остальные — только для обратной совместимости.',
                },
                {
                  type: 'mermaid',
                  caption: 'Выбор версии и признаки депрекации',
                  code: 'flowchart LR\n  A["GET /api/orders?api-version=2.0"] --> B["Чтение версии из query, header, path"]\n  B --> C{"Версия поддерживается?"}\n  C -->|"нет"| D["400 unsupported_api_version"]\n  C -->|"да"| E["Выбор endpoint версии"]\n  E --> F{"Версия deprecated?"}\n  F -->|"да"| G["Добавить Deprecation и Sunset"]\n  F -->|"нет"| H["Обычный ответ"]\n  G --> H',
                },
                {
                  type: 'code',
                  lang: 'http',
                  caption: 'Один ресурс — разные способы указать версию',
                  code: 'GET /api/v2/orders\nGET /api/orders?api-version=2.0\nGET /api/orders\n  api-version: 2.0\nGET /api/orders\n  Accept: application/vnd.acme.v2+json\n\nHTTP/1.1 200 OK\napi-supported-versions: 2.0, 3.0\napi-deprecated-versions: 1.0',
                },
                {
                  type: 'note',
                  text: 'Версия должна быть явной для клиента: не полагайтесь на «последнюю» по умолчанию для новых интеграций. `AssumeDefaultVersionWhenUnspecified` удобен при миграции, но для новых API лучше требовать версию. Не версионируйте каждый DTO внутри версии — версия относится к API, а не к классу.',
                },
              ],
            },
            {
              id: 'csharp-backend-l9-s3',
              title: 'Asp.Versioning для minimal API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Для ASP.NET Core есть пакет `Asp.Versioning` (семейство `Asp.Versioning.Http`, `Asp.Versioning.Mvc`), поддерживающий minimal API, контроллеры, чтение версии из пути, query, заголовка и медиатипа, отчёт о поддерживаемых версиях и интеграцию с OpenAPI. Регистрация: `AddApiVersioning`, затем `NewApiVersionSet()` и `HasApiVersion`/`HasDeprecatedApiVersion` на эндпоинтах. `ReportApiVersions = true` добавляет заголовки `api-supported-versions` и `api-deprecated-versions`. Проследите, чтобы версия в шаблоне маршрута была ограничением `apiVersion`, а не произвольной строкой.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Версия из URL, query или заголовка и набор версий для группы',
                  code: 'builder.Services.AddApiVersioning(options =>\n{\n    options.DefaultApiVersion = new ApiVersion(2, 0);\n    options.AssumeDefaultVersionWhenUnspecified = true;\n    options.ReportApiVersions = true;\n    options.ApiVersionReader = ApiVersionReader.Combine(\n        new UrlSegmentApiVersionReader(),\n        new QueryStringApiVersionReader("api-version"),\n        new HeaderApiVersionReader("api-version"));\n});\n\nvar apiVersionSet = app.NewApiVersionSet()\n    .HasApiVersion(new ApiVersion(2, 0))\n    .HasApiVersion(new ApiVersion(3, 0))\n    .ReportApiVersions()\n    .Build();\n\nvar orders = app.MapGroup("/api/v{version:apiVersion}/orders")\n    .WithApiVersionSet(apiVersionSet);\n\norders.MapGet("/{id:guid}", GetOrder)\n    .HasApiVersion(new ApiVersion(2, 0))\n    .HasApiVersion(new ApiVersion(3, 0));',
                },
                {
                  type: 'list',
                  items: [
                    '`HasApiVersion` объявляет поддерживаемую версию, `HasDeprecatedApiVersion` — устаревшую, но ещё работающую.',
                    '`ApiVersionReader.Combine` позволяет принимать версию несколькими способами на время миграции; для нового API оставьте один.',
                    '`ReportApiVersions` добавляет заголовки с поддерживаемыми и устаревшими версиями — клиенты и шлюзы могут на них опираться.',
                    'Проверяйте, что OpenAPI-документ содержит все версии и корректные пути; набор версий без документации бесполезен.',
                  ],
                },
                {
                  type: 'note',
                  text: '`Asp.Versioning` — отдельный пакет, не часть shared framework; фиксируйте версию и проверяйте совместимость с .NET. Не путайте `ApiVersion(2, 0)` с версией сборки. Для OpenAPI по версиям группируйте документы по соглашению и проверяйте, что все версии попадают в спецификацию, иначе клиенты получат неполный контракт.',
                },
              ],
            },
            {
              id: 'csharp-backend-l9-s4',
              title: 'Депрекация, документация и governance',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Депрекация — это процесс, а не заголовок. Объявите версию устаревшей в документации и в ответах (`Deprecation`, `Sunset`), дайте окно миграции, следите за использованием версии по метрикам и логам, помогите клиентам перейти. `Sunset` (RFC 8594) содержит дату, после которой endpoint перестанет работать; `Deprecation` (RFC 9745) — дату объявления. Автоматически ломать старую версию по календарю нельзя, пока есть трафик и потребители. Контрактные тесты и сравнение OpenAPI в CI ловят случайные ломающие изменения до релиза.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Заголовки депрекации для старой версии',
                  code: 'app.Use(async (context, next) =>\n{\n    context.Response.OnStarting(() =>\n    {\n        if (context.Request.Path.StartsWithSegments("/api/v1"))\n        {\n            context.Response.Headers.Append("Deprecation", "2026-01-01");\n            context.Response.Headers.Append("Sunset", "2026-07-01");\n        }\n        return Task.CompletedTask;\n    });\n    await next(context);\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Ведите changelog API и фиксируйте каждое ломающее изменение до релиза.',
                    'Сравнивайте OpenAPI-спецификацию с предыдущей версией в CI и блокируйте несовместимые изменения без версии.',
                    'Считайте трафик по версиям и версиям клиентов; без метрик удаление старой версии — гадание.',
                    'Указывайте дату Sunset и напоминайте потребителям заранее; после даты удаляйте только при нулевом трафике.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не удаляйте старую версию, даже если «ей никто не пользуется»: проверьте метрики и access-логи, включая внутренние сервисы и партнёров. Для внутренних API договоритесь, что ломающие изменения синхронизируются с деплоем всех потребителей, — это дешевле версий, но требует владения всеми клиентами.',
                },
              ],
            },
            {
              id: 'csharp-backend-l9-s5',
              title: 'Проверка: стратегии версионирования',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие свойства характерны для каждой стратегии версионирования.',
                columns: ['Путь (`/v2/orders`)', 'Query (`?api-version=2.0`)', 'Заголовок', 'Медиатип (`application/vnd.acme.v2+json`)'],
                rows: [
                  { label: 'Версия видна прямо в адресе и попадает в access-логи', correct: ['Путь (`/v2/orders`)', 'Query (`?api-version=2.0`)'] },
                  { label: 'Документация и маршрутизация по версиям максимально наглядны', correct: ['Путь (`/v2/orders`)'] },
                  { label: 'Версия не меняет URL, поэтому нужно следить за ключом кэша на CDN', correct: ['Заголовок', 'Медиатип (`application/vnd.acme.v2+json`)'] },
                  { label: 'Один URI ресурса, выбор представления через content negotiation', correct: ['Медиатип (`application/vnd.acme.v2+json`)'] },
                ],
                explanation:
                  'Путь и query видны в строке запроса и логах, но путь лучше документируется и маршрутизируется. Заголовок и медиатип оставляют URL неизменным, поэтому кэши и прокси должны учитывать их в ключе или в `Vary`. Медиатип — единственный вариант, где версия выбирает представление ресурса через content negotiation.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l10',
          title: 'OpenAPI, DTO и контракт клиента',
          minutes: 35,
          steps: [
            {
              id: 'csharp-backend-l10-s1',
              title: 'DTO, records и сериализация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'DTO — это публичный контракт, поэтому сериализация должна быть предсказуемой. По умолчанию ASP.NET Core использует camelCase и ISO 8601 для дат, но `DateTime` без Kind и `DateTimeOffset` ведут себя по-разному; для денег используйте `decimal`, для дат — `DateTimeOffset` или `DateOnly`. Перечисления сериализуйте строками (`JsonStringEnumConverter`), иначе перестановка членов enum сломает клиентов. `ConfigureHttpJsonOptions` задаёт настройки для minimal API, для MVC есть `AddJsonOptions`. Не возвращайте сущности EF Core: навигации дают циклы, а лишние поля — утечку данных. Для AOT-сборки рассмотрите source-generated `JsonSerializerContext`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'DTO ответа и настройки JSON для minimal API',
                  code: 'public sealed record OrderResponse(\n    Guid Id,\n    string Status,\n    decimal Total,\n    DateTimeOffset CreatedAt,\n    IReadOnlyList<OrderLineResponse> Lines);\n\nbuilder.Services.ConfigureHttpJsonOptions(options =>\n{\n    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());\n});',
                },
                {
                  type: 'list',
                  items: [
                    '`decimal`, а не `double`, для денег и количеств с дробной частью; округление фиксируйте в домене.',
                    '`DateTimeOffset` для моментов времени, `DateOnly` для дат без времени; не отдавайте локальное время без смещения.',
                    'Различайте `null` и отсутствующее поле: для частичных обновлений используйте отдельный DTO или JSON Patch осознанно.',
                    'Для коллекций возвращайте страницу с курсором или `items` и `nextCursor`, а не весь список.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Смена политики именования или типа поля — ломающее изменение. `JsonIgnore` и `JsonPropertyName` — часть контракта, а не украшение. Не отдавайте `IQueryable`: сериализатор начнёт выполнять запрос неожиданным образом или упадёт. Для больших коллекций используйте пагинацию и DTO, а не «весь список».',
                },
              ],
            },
            {
              id: 'csharp-backend-l10-s2',
              title: 'OpenAPI в ASP.NET Core',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OpenAPI-документ — машиночитаемое описание API. В .NET 9 и новее встроенный генератор включается `builder.Services.AddOpenApi()` и `app.MapOpenApi()`; в .NET 8 и раньше обычно используют Swashbuckle (`AddSwaggerGen`, `UseSwagger`, `UseSwaggerUI`). Документ строится из маршрутов, типов запроса и ответа, DataAnnotations и метаданных (`WithName`, `WithTags`, `WithSummary`, `WithDescription`). Публикуйте спецификацию как артефакт: по ней генерируют клиентов и проверяют контракт. В production отдавайте её только за авторизацией или не отдавайте вовсе — она помогает атакующему.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Встроенный OpenAPI в .NET 9+ и вариант со Swashbuckle',
                  code: 'builder.Services.AddOpenApi();\n\nvar app = builder.Build();\n\nif (app.Environment.IsDevelopment())\n{\n    app.MapOpenApi();          // /openapi/v1.json\n}\n\n// .NET 8 и раньше: Swashbuckle\n// builder.Services.AddEndpointsApiExplorer();\n// builder.Services.AddSwaggerGen();\n// app.UseSwagger();\n// app.UseSwaggerUI();',
                },
                {
                  type: 'table',
                  head: ['Метаданные', 'Что делает', 'Зачем'],
                  rows: [
                    ['`WithName("GetOrder")`', 'Задаёт operationId', 'Стабильные имена методов в сгенерированных клиентах'],
                    ['`WithTags("Orders")`', 'Группирует операции', 'Навигация в UI и логическая структура документа'],
                    ['`WithSummary` / `WithDescription`', 'Краткое и подробное описание', 'Понятность контракта для потребителей'],
                    ['`ProducesProblem(status)`', 'Описывает ответ с ошибкой', 'Клиент знает формат ProblemDetails для этого статуса'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Документация, которая расходится с поведением, хуже отсутствующей. Генерируйте спецификацию в CI и сравнивайте с предыдущей версией. Если используете Swashbuckle на .NET 9+, закрепите версию пакета: встроенный генератор и Swashbuckle не обязаны давать одинаковый результат.',
                },
              ],
            },
            {
              id: 'csharp-backend-l10-s3',
              title: 'Метаданные, примеры и генерация клиентов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Стабильные `operationId` (через `WithName`) — основа генерации клиентов: переименование метода сломает сгенерированный SDK. Union-типы результатов и DTO дают схемы ответов; для ошибок используйте `ProblemDetails` в типах результатов или `ProducesProblem`, чтобы клиент знал формат. Описания и примеры повышают качество документации, но не заменяют тесты. Клиентов генерируйте из спецификации в CI (NSwag, Kiota, OpenAPI Generator и аналоги) и не редактируйте вручную; версию генератора фиксируйте.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Метаданные операции для документации и генерации клиента',
                  code: 'api.MapGet("/{id:guid}", GetOrder)\n   .WithName("GetOrder")\n   .WithTags("Orders")\n   .WithSummary("Возвращает заказ по идентификатору")\n   .WithDescription("Возвращает 404, если заказ не найден или принадлежит другому клиенту.")\n   .ProducesProblem(StatusCodes.Status404NotFound);',
                },
                {
                  type: 'list',
                  items: [
                    'Не привязывайте operationId к порядку регистрации маршрутов или к имени класса — только к явному `WithName`.',
                    'Описывайте все значимые статусы: 200/201, 400, 401, 403, 404, 409, 429, 503.',
                    'Для перечислений и дат проверяйте, что генератор и ваш сериализатор используют одинаковый формат.',
                    'Генерируйте клиент в отдельный пакет и версионируйте его вместе со спецификацией.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если спецификация содержит внутренние админские ручки, отфильтруйте их до публикации: иначе клиентский SDK получит лишние методы, а поверхность атаки расширится. Не публикуйте примеры с реальными персональными данными и токенами. Тесты контракта важнее красивых примеров: они ловят расхождение поведения и документации.',
                },
              ],
            },
            {
              id: 'csharp-backend-l10-s4',
              title: 'Контрактные и сквозные проверки API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Контракт проверяется на нескольких уровнях: unit-тесты валидаторов и маппинга, интеграционные тесты ответов (статус, content-type, JSON-поля, ProblemDetails), сравнение сгенерированной OpenAPI-спецификации с эталоном в CI. Фиксируйте не только happy path, но и 400/401/403/404/409. Для публичных API полезны consumer-driven contract tests: потребитель фиксирует ожидания, провайдер проверяет их в CI. Снимки ответов помогают, но исключайте волатильные поля: время, идентификаторы, traceId.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка формы JSON независимо от DTO',
                  code: '[Fact]\npublic async Task GetOrder_returns_contract_fields()\n{\n    var response = await _client.GetAsync("/api/orders/" + _orderId);\n    response.EnsureSuccessStatusCode();\n\n    using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());\n    var root = json.RootElement;\n    Assert.True(root.TryGetProperty("id", out _));\n    Assert.True(root.TryGetProperty("status", out var status));\n    Assert.Equal(JsonValueKind.String, status.ValueKind);\n    Assert.True(root.TryGetProperty("total", out var total));\n    Assert.Equal(JsonValueKind.Number, total.ValueKind);\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Проверяйте имена и типы полей, на которые опираются клиенты, а не весь JSON целиком.',
                    'Ошибки проверяйте по статусу, `code` и `errors`, а не по тексту сообщения.',
                    'OpenAPI сравнивайте правилами совместимости: удалённые поля и суженные enum — блокирующие, новые необязательные — нет.',
                    'Контрактные тесты запускайте на каждом PR и храните спецификацию как релизный артефакт.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Контрактный тест должен проверять то, на что реально опираются клиенты, а не весь JSON целиком. Иначе любое добавление поля ломает тест и приучает обновлять эталон не глядя. Для сравнения OpenAPI используйте осмысленные правила совместимости, а не побайтовый diff.',
                },
              ],
            },
            {
              id: 'csharp-backend-l10-s5',
              title: 'Проверка: совместимые изменения',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие изменения публичного HTTP API совместимы для существующих клиентов?',
                options: [
                  { id: 'a', text: 'Добавить необязательное поле в ответ' },
                  { id: 'b', text: 'Переименовать поле в ответе' },
                  { id: 'c', text: 'Добавить новый endpoint' },
                  { id: 'd', text: 'Сделать необязательный параметр запроса обязательным' },
                  { id: 'e', text: 'Добавить новый необязательный query-параметр со значением по умолчанию' },
                ],
                correct: ['a', 'c', 'e'],
                explanation:
                  'Новое необязательное поле ответа и новый endpoint — аддитивные изменения; корректный клиент игнорирует неизвестные поля. Новый необязательный query-параметр со значением по умолчанию не ломает старые запросы. Переименование поля и превращение необязательного параметра в обязательный ломают клиентов. Отдельно помните: новое значение enum безопасно только для клиентов, которые толерантны к неизвестным значениям.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csharp-dotnet-backend-m3',
      title: 'Данные: EF Core, транзакции, миграции и производительность',
      lessons: [
        {
          id: 'csharp-backend-l11',
          title: 'EF Core: продвинутое моделирование',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l11-s1',
              title: 'Связи и каскадное удаление',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'EF Core выводит связи по навигациям и внешним ключам, но в production модель лучше описывать явно через Fluent API в `IEntityTypeConfiguration<T>`. Один-ко-многим: `HasMany(o => o.Lines).WithOne().HasForeignKey(l => l.OrderId)`; один-к-одному требует уникального FK у зависимой стороны; многие-ко-многим можно оформить skip-навигациями (EF сам создаст join-таблицу) или явной сущностью связи, если у связи есть полезные поля — количество, цена на момент заказа. Теневое свойство FK удобно, но его нельзя прочитать в LINQ без `EF.Property`. Поведение удаления задаётся `OnDelete`: Cascade, Restrict, SetNull, NoAction — и должно совпадать с политикой БД и требованиями аудита.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Конфигурация агрегата и подключение всех конфигураций',
                  code: 'public sealed class OrderConfiguration : IEntityTypeConfiguration<Order>\n{\n    public void Configure(EntityTypeBuilder<Order> builder)\n    {\n        builder.HasKey(o => o.Id);\n        builder.Property(o => o.Total).HasPrecision(18, 2);\n        builder.Property(o => o.Status).HasConversion<string>().HasMaxLength(32);\n\n        builder.HasMany(o => o.Lines)\n            .WithOne()\n            .HasForeignKey(l => l.OrderId)\n            .OnDelete(DeleteBehavior.Cascade);\n\n        builder.HasIndex(o => new { o.CustomerId, o.CreatedAt });\n    }\n}\n\n// В DbContext\nprotected override void OnModelCreating(ModelBuilder modelBuilder)\n{\n    modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);\n}',
                },
                {
                  type: 'table',
                  head: ['Поведение', 'Что делает БД', 'Когда выбирать'],
                  rows: [
                    ['Cascade', 'Удаляет зависимые строки', 'Композиция: строки заказа без заказа не нужны'],
                    ['Restrict', 'Запрещает удаление родителя при наличии детей', 'Ссылочные данные, финансы, аудит'],
                    ['SetNull', 'Обнуляет FK у зависимых (nullable)', 'Необязательные связи'],
                    ['NoAction', 'Ничего не делает, ошибка целостности', 'Когда удаление выполняет приложение осознанно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Cascade в БД и client-side cascade в EF — не одно и то же: EF может загрузить зависимые сущности и удалить их отдельными командами. Для мягкого удаления (soft delete) каскад не сработает — придётся помечать вручную или через перехватчики. Не забывайте индексы на внешних ключах: многие провайдеры не создают их автоматически, а JOIN и проверка FK без индекса деградируют.',
                },
              ],
            },
            {
              id: 'csharp-backend-l11-s2',
              title: 'Owned-типы, complex types, JSON и конвертеры',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Выбор способа хранить значение зависит от того, является ли оно отдельной сущностью. Owned type (`OwnsOne`, `OwnsMany`) — часть агрегата: EF включает его в запрос по умолчанию, можно хранить в той же таблице или в отдельной, а коллекцию — в JSON (`OwnsMany(...).ToJson()` в EF Core 8+). Complex type (EF Core 8+) — значение без идентичности, хранится в колонках той же таблицы, поддерживает struct/record, но не может быть коллекцией и не отслеживается отдельно. Value converter (`HasConversion`) превращает тип в примитив для хранения: удобен для сильных идентификаторов, enum и Money. JSON-колонка (EF 7+) хороша для документов, которые читаются и пишутся целиком, но не для полей, по которым нужны индексы и частые частичные обновления.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Четыре способа отобразить значение на схему',
                  code: 'builder.OwnsOne(o => o.ShippingAddress, address =>\n{\n    address.Property(a => a.City).HasMaxLength(100);\n    address.Property(a => a.Street).HasMaxLength(200);\n});\n\nbuilder.OwnsMany(o => o.Tags, tags => tags.ToJson());\nbuilder.ComplexProperty(o => o.Money);\nbuilder.Property(o => o.Id)\n    .HasConversion(id => id.Value, value => new OrderId(value))\n    .ValueGeneratedNever();',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Форма в БД', 'Когда использовать'],
                  rows: [
                    ['Owned one', 'Колонки той же таблицы (по умолчанию)', 'Часть агрегата, всегда загружается вместе с ним'],
                    ['Owned many', 'Отдельная таблица или JSON', 'Коллекция значений без собственной жизни'],
                    ['Complex type', 'Колонки той же таблицы', 'Value object без идентичности (EF Core 8+)'],
                    ['Value converter', 'Один примитив или строка', 'Сильный ID, enum, Money'],
                    ['JSON column', '`jsonb`/`text`', 'Документ целиком, без частых частичных обновлений'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Owned-коллекция в JSON обновляется заменой всего документа, а не строки — для больших списков с частыми изменениями это дорого. Value converter может сломать трансляцию запросов (сравнение по полю внутри значения) и null-семантику; проверяйте SQL. Owned-навигация по умолчанию обязательна; если значение может отсутствовать, пометьте её `IsRequired(false)`, иначе EF будет ждать непустой объект.',
                },
              ],
            },
            {
              id: 'csharp-backend-l11-s3',
              title: 'Стратегии наследования: TPH, TPT, TPC',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'EF Core поддерживает три стратегии наследования. TPH (по умолчанию) — все типы иерархии в одной таблице с дискриминатором; быстро читается, но колонки подтипов должны быть nullable, а таблица широкой. TPT (`UseTptMappingStrategy`) — отдельная таблица на каждый тип, чтение требует JOIN, зато схема нормализована. TPC (`UseTpcMappingStrategy`, EF 7+) — таблица на каждый конкретный тип без общей таблицы; чтение иерархии идёт через UNION, ключи генерируются приложением или последовательностью. Выбор зависит от того, как часто вы читаете всю иерархию и насколько важна нормализация. Для бизнес-состояний (Draft, Paid, Shipped) чаще достаточно enum и доменных методов, а не подтипов.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Стратегия и кастомизация дискриминатора',
                  code: 'modelBuilder.Entity<Payment>().UseTptMappingStrategy();\n// или\nmodelBuilder.Entity<Payment>().UseTpcMappingStrategy();\n\nmodelBuilder.Entity<Payment>()\n    .HasDiscriminator<string>("payment_type")\n    .HasValue<CardPayment>("card")\n    .HasValue<BankTransferPayment>("bank_transfer");',
                },
                {
                  type: 'table',
                  head: ['Стратегия', 'Таблицы', 'Плюсы', 'Минусы'],
                  rows: [
                    ['TPH', 'Одна таблица и дискриминатор', 'Быстрые запросы, простые миграции', 'Широкие nullable-колонки, шум в схеме'],
                    ['TPT', 'Таблица на тип плюс базовая', 'Нормализация, строгие NOT NULL', 'JOIN при чтении, сложнее миграции'],
                    ['TPC', 'Таблица на конкретный тип', 'Нет nullable-колонок, быстрые запросы подтипа', 'UNION для иерархии, ключи и миграции сложнее'],
                  ],
                },
                {
                  type: 'note',
                  text: 'TPH с сотнями колонок и редкими подтипами — сигнал пересмотреть модель. Не используйте наследование, чтобы выразить состояние, которое меняется в течение жизни объекта: заказ не «становится» другим классом при оплате. Абстрактная база в TPH не требует отдельной таблицы, но дискриминатор всё равно нужен.',
                },
              ],
            },
            {
              id: 'csharp-backend-l11-s4',
              title: 'Инкапсуляция, сильные идентификаторы и конфигурация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Модель должна защищать инварианты и при этом материализоваться EF Core. Практичный набор: приватные сеттеры, backing field для коллекций (`_lines`), `PropertyAccessMode.Field`, приватный конструктор для EF, фабрика для создания. Strongly typed ID (`OrderId`, `CustomerId`) исключает путаницу идентификаторов разных сущностей; конвертер `HasConversion` хранит `Guid` или `long`, а `ValueGeneratedNever()` не даёт EF генерировать значение. Глобальные настройки (`ConfigureConventions`): точность decimal, максимальные длины строк, `ValueGeneratedNever` для Guid-ключей, если вы генерируете их сами. Query filters (`HasQueryFilter`) удобны для soft delete и multi-tenancy, но требуют осторожности: `IgnoreQueryFilters()` отключает их, а `FromSql` без явного условия фильтр не применяет.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Сильный идентификатор, backing field и query filter',
                  code: 'public readonly record struct OrderId(Guid Value);\n\npublic sealed class Order\n{\n    private readonly List<OrderLine> _lines = new();\n    public OrderId Id { get; private set; }\n    public bool IsDeleted { get; private set; }\n    public IReadOnlyCollection<OrderLine> Lines => _lines;\n\n    private Order() { }\n\n    public static Order Create(string customerId)\n    {\n        var order = new Order { Id = new OrderId(Guid.CreateVersion7()) };\n        order.CustomerId = customerId;\n        return order;\n    }\n}\n\n// Конфигурация\nbuilder.Property(o => o.Id)\n    .HasConversion(id => id.Value, value => new OrderId(value))\n    .ValueGeneratedNever();\nbuilder.Navigation(o => o.Lines)\n    .UsePropertyAccessMode(PropertyAccessMode.Field);\nbuilder.HasQueryFilter(o => !o.IsDeleted);',
                },
                {
                  type: 'list',
                  items: [
                    'Приватные сеттеры и фабрики защищают инварианты; EF Core умеет писать в приватные свойства и поля.',
                    'Для коллекций используйте backing field и `IReadOnlyCollection` наружу; `List<T>` с публичным сеттером позволяет обойти инварианты.',
                    'Точность денег (`HasPrecision(18, 2)`), длины строк и collation задавайте явно — иначе схема будет зависеть от соглашений провайдера.',
                    'Составные индексы стройте под реальные запросы: `(CustomerId, CreatedAt)` для списка заказов клиента, а не «на всякий случай».',
                  ],
                },
                {
                  type: 'note',
                  text: 'Query filter по soft delete конфликтует с unique-индексом: удалённые записи продолжают занимать значение. Решение — filtered unique index (`HasFilter` с синтаксисом провайдера) или вынесение удалённых в архив. Для multi-tenant фильтр по `TenantId` — лишь одна из линий защиты: обязательно проверяйте tenant в запросах и тестами на утечку между арендаторами.',
                },
              ],
            },
            {
              id: 'csharp-backend-l11-s5',
              title: 'Проверка: механизмы моделирования',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм EF Core и задачу, для которой он лучше всего подходит.',
                pairs: [
                  { left: '`OwnsOne` с `ToJson()`', right: 'Адрес доставки как единый JSON-документ в строке заказа' },
                  { left: 'Value converter', right: 'Сильный идентификатор OrderId поверх Guid' },
                  { left: '`ComplexProperty`', right: 'Value object Money без собственной идентичности в той же таблице' },
                  { left: '`HasQueryFilter`', right: 'Автоматическое исключение удалённых и чужих tenant записей' },
                  { left: '`HasConversion<string>()`', right: 'Хранение enum строкой вместо числового значения' },
                ],
                explanation:
                  'Owned-тип — часть агрегата, JSON-хранилище удобно для документа, читаемого целиком. Value converter переводит доменный тип в примитив. Complex type — значение без идентичности, хранимое в колонках той же таблицы. Query filter применяется ко всем запросам контекста. Строковое хранение enum делает данные читаемыми и устойчивыми к перестановке членов.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l12',
          title: 'Транзакции, конкурентность и bulk-операции',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l12-s1',
              title: 'Единица работы и транзакции EF Core',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`SaveChangesAsync` по умолчанию выполняет все изменения в одной транзакции, если провайдер поддерживает транзакции. Несколько вызовов `SaveChanges` — это несколько транзакций; если между ними упадёт процесс, данные останутся в промежуточном состоянии. Для нескольких операций используйте явную транзакцию: `BeginTransactionAsync`, затем изменения и один `SaveChangesAsync`, затем `CommitAsync`. Внимание к execution strategy (retry-on-failure): транзакцию нужно запускать внутри делегата `strategy.ExecuteAsync(...)`, иначе повтор после сбоя не сможет воспроизвести транзакцию. `TransactionScope` с async и распределёнными транзакциями — источник проблем; для согласованности с брокером используйте outbox, а не распределённую транзакцию.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Транзакция внутри execution strategy: изменение и outbox атомарно',
                  code: 'var strategy = db.Database.CreateExecutionStrategy();\nawait strategy.ExecuteAsync(async () =>\n{\n    await using var tx = await db.Database.BeginTransactionAsync(ct);\n    var order = await db.Orders.SingleAsync(o => o.Id == id, ct);\n    order.MarkPaid();\n    db.Outbox.Add(OutboxMessage.From(new OrderPaid(order.Id, order.Total)));\n    await db.SaveChangesAsync(ct);\n    await tx.CommitAsync(ct);\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Один сценарий — одна транзакция и один `SaveChangesAsync`; не сохраняйте изменения в цикле по строкам.',
                    'Транзакция должна быть короткой: не вызывайте внутри внешние HTTP-сервисы и не ждите пользователя.',
                    'При включённом retry-on-failure оборачивайте транзакцию в `ExecuteAsync` стратегии, иначе повтор не сработает.',
                    'Для согласованности БД и брокера используйте outbox (модуль 5), а не двухфазную фиксацию.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не выполняйте `Database.MigrateAsync()` и долгие операции внутри пользовательской транзакции. Помните, что `SaveChangesAsync` сбрасывает трекер только после успешного коммита: при исключении изменения остаются в трекере, и повторный вызов может попытаться применить их снова. В обработчике ошибки очищайте трекер или работайте с новым контекстом.',
                },
              ],
            },
            {
              id: 'csharp-backend-l12-s2',
              title: 'Оптимистичная конкурентность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Потерянное обновление возникает, когда два запроса читают одну запись, оба меняют и оба сохраняют. Оптимистичная конкурентность добавляет к строке токен версии: `UPDATE ... WHERE Id = @id AND Version = @version`; если строк обновлено 0, EF бросает `DbUpdateConcurrencyException`. Токен — `byte[]` с `IsRowVersion()` (SQL Server `rowversion`), `xmin` в PostgreSQL (Npgsql `UseXminAsConcurrencyToken()`), либо явное поле `Version` (`Guid` или `long`) с `IsConcurrencyToken()` и инкрементом в приложении. В обработчике исключения перечитайте актуальные значения, примите решение и верните 409 или 412 с актуальной версией. В HTTP это естественно ложится на `ETag`/`If-Match`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Токен версии и обработка конфликта',
                  code: 'builder.Property(o => o.Version).IsRowVersion();\n\ntry\n{\n    await db.SaveChangesAsync(ct);\n}\ncatch (DbUpdateConcurrencyException ex)\n{\n    var entry = ex.Entries.Single();\n    var current = await entry.GetDatabaseValuesAsync(ct);\n    return current is null\n        ? Errors.OrderNotFound.ToProblem()\n        : Errors.OrderConflict.ToProblem();   // 409, клиент перечитает заказ\n}',
                },
                {
                  type: 'table',
                  head: ['Подход', 'Поведение', 'Когда'],
                  rows: [
                    ['Optimistic token', '`UPDATE` с условием по версии, при нуле строк — исключение', 'Обычный CRUD с редкими конфликтами'],
                    ['Pessimistic lock', '`SELECT ... FOR UPDATE` держит строку до коммита', 'Короткие операции с высокой конкуренцией: списание остатка'],
                    ['Last write wins', 'Перезапись без проверки', 'Только некритичные поля, где потеря изменения допустима'],
                    ['`ETag`/`If-Match`', 'Клиент присылает версию, сервер отвечает 412 при несовпадении', 'Публичный API с явным контрактом версий'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Токен работает, только если все обновления идут через EF или проверяют версию. Raw SQL должен включать условие по версии, иначе конкурентность обходится. `DbUpdateConcurrencyException.Entries` может содержать несколько записей — обрабатывайте все. Для HTTP `ETag`/`If-Match` даёт клиенту явный контракт, но не заменяет серверную проверку.',
                },
              ],
            },
            {
              id: 'csharp-backend-l12-s3',
              title: 'Уровни изоляции, блокировки и deadlock',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Уровень изоляции определяет, какие аномалии чтения возможны: dirty read, non-repeatable read, phantom read, lost update. `READ COMMITTED` — по умолчанию в PostgreSQL и SQL Server; в SQL Server с включённым RCSI читатели не блокируют писателей. `REPEATABLE READ` запрещает неповторяющееся чтение; в PostgreSQL это snapshot-изоляция, а `SERIALIZABLE` дополнительно ловит аномалии сериализации. Блокировки строк: `SELECT ... FOR UPDATE` в PostgreSQL, `UPDLOCK`/`HOLDLOCK` в SQL Server — пессимистичный способ защитить остаток или счётчик. Deadlock возникает при разном порядке захвата блокировок; БД убивает одну транзакцию, и её нужно повторить. Держите транзакции короткими, не вызывайте внешние сервисы внутри, используйте уникальные индексы как последнюю линию защиты.',
                },
                {
                  type: 'table',
                  head: ['Аномалия', 'Что предотвращает'],
                  rows: [
                    ['Dirty read', '`READ COMMITTED` и выше'],
                    ['Non-repeatable read', '`REPEATABLE READ`, `SERIALIZABLE`, snapshot'],
                    ['Phantom read', '`SERIALIZABLE`; snapshot — в зависимости от СУБД'],
                    ['Lost update', 'Оптимистичная версия или блокировка строки'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Пессимистичная блокировка остатка в транзакции',
                  code: 'await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted, ct);\n\nvar stock = await db.StockItems\n    .FromSqlInterpolated($"SELECT * FROM \\"StockItems\\" WHERE \\"Sku\\" = {sku} FOR UPDATE")\n    .SingleAsync(ct);\n\nstock.Reserve(quantity);\nawait db.SaveChangesAsync(ct);\nawait tx.CommitAsync(ct);',
                },
                {
                  type: 'note',
                  text: 'Уровень изоляции задаётся на транзакцию, а не на приложение. Не повышайте его «на всякий случай»: `SERIALIZABLE` увеличивает число откатов, которые нужно уметь повторять. Повторяйте транзакцию только при transient-ошибках (deadlock, serialization failure), а не при любом исключении. В PostgreSQL `SERIALIZABLE` может бросить `40001` при коммите — обработчик должен повторять весь сценарий целиком.',
                },
              ],
            },
            {
              id: 'csharp-backend-l12-s4',
              title: 'Bulk-операции: ExecuteUpdate, ExecuteDelete и raw SQL',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`ExecuteUpdateAsync` и `ExecuteDeleteAsync` (EF Core 7+) транслируют массовое изменение в один SQL-оператор без загрузки сущностей. Это быстро для бэкфиллов и обслуживания, но они обходят change tracker, перехватчики `SaveChanges`, доменные методы и события: аудит, outbox и валидация не сработают. Отслеживаемые сущности после этого устаревают. `ExecuteUpdate` не проверяет concurrency token, если вы не добавите условие в `Where`. Для массовой вставки используйте пакетную загрузку провайдера (`COPY` в PostgreSQL, `SqlBulkCopy` в SQL Server) или специализированную библиотеку, а не `AddRange` на сотни тысяч строк. Пакетная обработка `SaveChanges` сокращает round trip, но не меняет семантику транзакции.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Массовая отмена просроченных заказов и параметризованная команда',
                  code: 'var affected = await db.Orders\n    .Where(o => o.Status == OrderStatus.AwaitingPayment && o.PaymentDeadline < now)\n    .ExecuteUpdateAsync(s => s\n        .SetProperty(o => o.Status, OrderStatus.Cancelled)\n        .SetProperty(o => o.CancelledAt, now), ct);\n\nawait db.Orders\n    .Where(o => o.Status == OrderStatus.Draft && o.CreatedAt < cutoff)\n    .ExecuteDeleteAsync(ct);\n\nawait db.Database.ExecuteSqlInterpolatedAsync(\n    $"UPDATE \\"Orders\\" SET \\"Status\\" = \'Cancelled\' WHERE \\"PaymentDeadline\\" < {now}", ct);',
                },
                {
                  type: 'list',
                  items: [
                    'Bulk-операции не поднимают доменные события: если нужно событие, добавьте outbox-строку в той же транзакции явно.',
                    'После `ExecuteUpdate` перезагрузите затронутые отслеживаемые сущности или работайте в отдельном контексте.',
                    'Для операций, меняющих бизнес-состояние, доменный путь предпочтительнее; bulk — для обслуживания, бэкфиллов и фоновых задач.',
                    'Проверяйте, что SQL-оператор использует индекс: массовый `UPDATE` без индекса по условию заблокирует таблицу.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если после `ExecuteUpdate` в том же DbContext есть отслеживаемые сущности, они не увидят изменений — перезагрузите их (`Entry(...).ReloadAsync`) или используйте проекцию. Для операций, меняющих бизнес-состояние, предпочтительнее доменный путь; bulk оставляйте для обслуживания, миграций данных и фоновых задач, где события не нужны или пишутся явно.',
                },
              ],
            },
            {
              id: 'csharp-backend-l12-s5',
              title: 'Проверка: обработка конфликта версий',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги обработки конфликта оптимистичной конкурентности при обновлении заказа.',
                items: [
                  'Загрузить заказ вместе с токеном версии',
                  'Изменить поля и вызвать SaveChangesAsync',
                  'EF добавляет версию в WHERE и получает 0 обновлённых строк',
                  'Возникает DbUpdateConcurrencyException',
                  'Перечитать актуальные значения и вернуть 409 с кодом конфликта',
                ],
                correct: [
                  'Загрузить заказ вместе с токеном версии',
                  'Изменить поля и вызвать SaveChangesAsync',
                  'EF добавляет версию в WHERE и получает 0 обновлённых строк',
                  'Возникает DbUpdateConcurrencyException',
                  'Перечитать актуальные значения и вернуть 409 с кодом конфликта',
                ],
                explanation:
                  'EF Core включает токен версии в `WHERE` при обновлении. Если другой запрос уже изменил строку, обновляется 0 строк и выбрасывается `DbUpdateConcurrencyException`. Обработчик перечитывает актуальные значения, чтобы принять решение о слиянии, и возвращает клиенту 409 (или 412 при использовании `If-Match`), а не 500.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l13',
          title: 'Миграции и безопасная эволюция схемы',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l13-s1',
              title: 'Как устроены миграции EF Core',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Миграция EF Core — это снимок модели (`ModelSnapshot`) и сгенерированный класс с методами `Up`/`Down`. При `dotnet ef migrations add Name` EF сравнивает текущую модель со снимком и генерирует операции. История применённых миграций хранится в таблице `__EFMigrationsHistory`; `dotnet ef database update` применяет недостающие. Инструмент `dotnet-ef` ставьте локально в tool manifest и фиксируйте версию. Для нескольких DbContext укажите `--context`; для проектов с разделением слоёв — `--project` (где миграции) и `--startup-project` (где DI и конфигурация). `EnsureCreated` с миграциями не совместим: он создаёт схему без истории и ломает последующие обновления.',
                },
                {
                  type: 'terminal',
                  terminal: {
                    task: 'Вы в корне solution. Подключите локальный инструмент EF Core, создайте миграцию AddOrderStatus и примените её к локальной базе.',
                    commands: [
                      {
                        instruction: 'Создайте manifest для локальных инструментов.',
                        acceptedPatterns: ['^dotnet\\s+new\\s+tool-manifest$'],
                        output: 'The tool manifest file was created at .config/dotnet-tools.json',
                      },
                      {
                        instruction: 'Установите dotnet-ef в manifest.',
                        acceptedPatterns: ['^dotnet\\s+tool\\s+install\\s+dotnet-ef$'],
                        output: 'You can invoke the tool using the following command: dotnet-ef\nTool \'dotnet-ef\' was successfully installed.',
                      },
                      {
                        instruction: 'Создайте миграцию с именем AddOrderStatus.',
                        acceptedPatterns: ['^dotnet\\s+ef\\s+migrations\\s+add\\s+AddOrderStatus$'],
                        output: 'Build started...\nBuild succeeded.\nDone. To undo this action, use \'dotnet ef migrations remove\'',
                      },
                      {
                        instruction: 'Примените миграции к базе.',
                        acceptedPatterns: ['^dotnet\\s+ef\\s+database\\s+update$'],
                        output: 'Build started...\nBuild succeeded.\nApplying migration \'20261231000000_AddOrderStatus\'.\nDone.',
                      },
                    ],
                    solution:
                      'dotnet new tool-manifest\ndotnet tool install dotnet-ef\ndotnet ef migrations add AddOrderStatus\ndotnet ef database update',
                    hint: 'В проекте с несколькими слоями добавьте --project и --startup-project.',
                  },
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Design-time фабрика для миграций без запуска приложения',
                  code: 'public sealed class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>\n{\n    public AppDbContext CreateDbContext(string[] args)\n    {\n        var connection = Environment.GetEnvironmentVariable("ORDERS_DB")\n            ?? "Host=localhost;Database=orders;Username=postgres;Password=postgres";\n\n        var options = new DbContextOptionsBuilder<AppDbContext>()\n            .UseNpgsql(connection)\n            .Options;\n\n        return new AppDbContext(options);\n    }\n}',
                },
                {
                  type: 'note',
                  text: 'EF не всегда распознаёт переименование: он может сгенерировать `DropColumn` и `AddColumn`, что уничтожит данные. Проверяйте миграцию глазами и при необходимости заменяйте операции на `RenameColumn`. Уже применённую в общем окружении миграцию не редактируют — создают новую. `Down` не гарантирует сохранность данных; это инструмент для разработки, а не стратегия отката production.',
                },
              ],
            },
            {
              id: 'csharp-backend-l13-s2',
              title: 'Применение миграций в production',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Способов применить миграции несколько: `Database.MigrateAsync()` при старте приложения, `dotnet ef database update`, идемпотентный SQL-скрипт (`dotnet ef migrations script --idempotent`) или self-contained bundle (`dotnet ef migrations bundle`). Автоматический `MigrateAsync` в каждом экземпляре приложения при rolling-деплое создаёт гонку: несколько реплик одновременно пытаются применить одну миграцию. Провайдеры защищают по-разному: SQL Server-мигратор берёт блокировку, для PostgreSQL часто добавляют advisory lock или запускают миграцию отдельным job\'ом. Надёжнее вынести миграцию в отдельный шаг CD или Kubernetes Job, который завершается до выката новой версии приложения. Скрипт и бандл удобны, когда у приложения нет прав DDL или доступ к БД есть только у релизного пайплайна.',
                },
                {
                  type: 'terminal',
                  terminal: {
                    task: 'Соберите self-contained bundle миграций для Linux и примените его к базе, используя строку подключения из переменной окружения ORDERS_DB.',
                    commands: [
                      {
                        instruction: 'Соберите bundle для linux-x64.',
                        acceptedPatterns: ['^dotnet\\s+ef\\s+migrations\\s+bundle\\s+--self-contained\\s+-r\\s+linux-x64\\s+-o\\s+efbundle$'],
                        output: 'Build succeeded.\nSuccessfully generated bundle at efbundle',
                      },
                      {
                        instruction: 'Запустите bundle с connection string из переменной ORDERS_DB.',
                        acceptedPatterns: ['^\\./efbundle\\s+--connection\\s+"?\\$ORDERS_DB"?$'],
                        output: 'Applying migration \'20261231000000_AddOrderStatus\'.\nDone.',
                      },
                    ],
                    solution:
                      'dotnet ef migrations bundle --self-contained -r linux-x64 -o efbundle\n./efbundle --connection "$ORDERS_DB"',
                    hint: 'Bundle самодостаточен: на сервере не нужен dotnet-ef, но строка подключения передаётся в рантайме.',
                  },
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Идемпотентный скрипт для релизного пайплайна',
                  code: 'dotnet ef migrations script --idempotent --output migrate.sql\n# Применение на БД выполняется шагом пайплайна под отдельной учётной записью с правом DDL\npsql "$ORDERS_DB" --set ON_ERROR_STOP=1 --file migrate.sql',
                },
                {
                  type: 'note',
                  text: 'Не запускайте `MigrateAsync` в каждом pod без распределённой блокировки и не делайте это частью health-check. Миграция должна быть отдельным шагом с таймаутом и логами. Перед деплоем проверьте план миграции на копии production-данных: время выполнения, блокировки, размер WAL или журнала. Для destructive-миграций (drop, alter type) требуется явное согласование и бэкап.',
                },
              ],
            },
            {
              id: 'csharp-backend-l13-s3',
              title: 'Expand/contract и zero-downtime изменения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Zero-downtime миграция строится по схеме expand → migrate → contract. На этапе expand добавляете новую структуру, совместимую со старой версией приложения: nullable-колонку, новую таблицу, новый индекс (в PostgreSQL — `CREATE INDEX CONCURRENTLY`, вне транзакции). Затем деплоите приложение, которое пишет и в старую, и в новую структуру или хотя бы в новую, и читает безопасно. Данные переносите батчами, с паузами и контролем отставания, вне одной длинной транзакции. Когда все реплики на новой версии и чтение переключено, удаляете старую структуру — но только после окна совместимости и проверки, что откат приложения не потребует старую колонку. Переименование колонки всегда разбивается на add → dual write → backfill → switch read → drop old.',
                },
                {
                  type: 'mermaid',
                  caption: 'Четыре фазы безопасной эволюции схемы',
                  code: 'flowchart LR\n  A["Expand: добавить nullable-колонку"] --> B["Deploy: приложение пишет в обе колонки"]\n  B --> C["Backfill батчами с чекпоинтом"]\n  C --> D["Switch: чтение из новой колонки"]\n  D --> E["Contract: удалить старую колонку"]',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Expand, backfill и contract для переименования статуса',
                  code: '-- Expand: быстрая операция без перезаписи таблицы\nALTER TABLE "Orders" ADD COLUMN "StatusNew" text NULL;\n\n-- Backfill батчами (повторять, пока не обновлено 0 строк)\nUPDATE "Orders"\nSET "StatusNew" = "Status"\nWHERE "StatusNew" IS NULL\n  AND "Id" IN (\n      SELECT "Id" FROM "Orders" WHERE "StatusNew" IS NULL ORDER BY "Id" LIMIT 1000\n  );\n\n-- Contract: после деплоя новой версии и окна совместимости\nALTER TABLE "Orders" ALTER COLUMN "StatusNew" SET NOT NULL;\nALTER TABLE "Orders" DROP COLUMN "Status";',
                },
                {
                  type: 'note',
                  text: '`NOT NULL` на большой таблице в PostgreSQL требует проверки всех строк и может взять тяжёлую блокировку; используйте `CHECK ... NOT VALID`, затем `VALIDATE CONSTRAINT`, затем `SET NOT NULL`. В MySQL DDL не транзакционен, а `ALGORITHM=INSTANT` доступен не для всех изменений. Проверяйте lock-таймауты и выполняйте DDL в окно низкой нагрузки, даже если оно выглядит безопасным.',
                },
              ],
            },
            {
              id: 'csharp-backend-l13-s4',
              title: 'Данные, seed, снапшоты и командная работа',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Справочные данные (страны, валюты, статусы) можно добавлять через `HasData`: изменения попадут в миграции как Insert/Update/Delete. Не используйте `HasData` для данных с генерируемыми значениями (даты, случайные Guid) — это создаёт шум в миграциях. Для больших или вычисляемых данных лучше отдельный идемпотентный job или `UseSeeding`/`UseAsyncSeeding` (EF Core 9+), который выполняется вне миграций. Длинные data-миграции в C# (`migrationBuilder.Sql`) допустимы для небольших объёмов; для миллионов строк — отдельный процесс с чекпоинтами. В команде договоритесь: одна миграция на PR, осмысленное имя, ревью сгенерированного SQL, запрет редактировать применённые миграции. Конфликты в `ModelSnapshot` решаются пересозданием миграции после merge, а не ручным слиянием.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Справочные данные через HasData и короткая data-миграция',
                  code: 'protected override void OnModelCreating(ModelBuilder modelBuilder)\n{\n    modelBuilder.Entity<Country>().HasData(\n        new Country { Code = "RU", Name = "Россия" },\n        new Country { Code = "KZ", Name = "Казахстан" });\n}\n\n// Небольшая data-миграция в самой миграции\nmigrationBuilder.Sql(\n    "UPDATE \\"Orders\\" SET \\"Currency\\" = \'RUB\' WHERE \\"Currency\\" IS NULL;");',
                },
                {
                  type: 'list',
                  items: [
                    'Одна миграция на PR с осмысленным именем: AddOrderStatus, а не Migration1.',
                    'Ревьюйте сгенерированный SQL и операции: drop, alter type, NOT NULL без default, новые индексы на больших таблицах.',
                    'Не редактируйте применённые миграции; для исправления создавайте новую.',
                    'Проверяйте миграцию «с нуля» и обновление с предыдущего релиза на копии данных.',
                    'Конфликт в `ModelSnapshot` после merge лечится пересозданием миграции, а не ручным слиянием.',
                  ],
                },
                {
                  type: 'note',
                  text: '`HasData` не обновляет данные, если вы меняете их вручную в БД, — миграция сгенерирует Update/Delete и может перезаписать ручные правки. Не сидьте тестовых пользователей в production. Для больших справочников используйте загрузку из файла или фида, а не десятки тысяч `HasData`-строк: миграции станут огромными.',
                },
              ],
            },
            {
              id: 'csharp-backend-l13-s5',
              title: 'Проверка: порядок expand/contract',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги безопасного переименования колонки в rolling-деплое.',
                items: [
                  'Добавить nullable-колонку и задеплоить схему',
                  'Задеплоить приложение, которое пишет и в старую, и в новую колонку',
                  'Бэкфилл существующих строк батчами',
                  'Переключить чтение на новую колонку и проверить',
                  'Удалить старую колонку после окна совместимости',
                ],
                correct: [
                  'Добавить nullable-колонку и задеплоить схему',
                  'Задеплоить приложение, которое пишет и в старую, и в новую колонку',
                  'Бэкфилл существующих строк батчами',
                  'Переключить чтение на новую колонку и проверить',
                  'Удалить старую колонку после окна совместимости',
                ],
                explanation:
                  'Сначала схема становится совместимой со старой версией (expand), затем приложение начинает писать в новую структуру, данные переносятся батчами, чтение переключается и проверяется. Только после того как все реплики работают на новой версии и прошло окно совместимости, старую колонку удаляют (contract).',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l14',
          title: 'Запросы без N+1: загрузка, проекции, пагинация',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l14-s1',
              title: 'Откуда берётся N+1 и как его увидеть',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'N+1 — это один запрос за родителями и по одному запросу на каждого родителя за связанными данными. В EF Core он возникает, если включён lazy loading (прокси) и код обходит навигации в цикле, либо если вы явно запрашиваете связанные данные в цикле. Даже eager loading не гарантирует отсутствие N+1: `Include` с фильтром по коллекции или несколько коллекций могут породить сложные JOIN или несколько запросов. Симптомы: много мелких запросов в логе SQL, высокая latency при низкой загрузке CPU и БД, число запросов растёт линейно с размером результата. Лечение: проекция в DTO, `Include` там, где нужен граф, `AsSplitQuery` для нескольких коллекций, батчинг.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'N+1 в цикле и исправление проекцией',
                  code: '// Плохо: 1 запрос за заказами + N запросов за строками\nvar orders = await db.Orders.ToListAsync(ct);\nforeach (var order in orders)\n    order.Lines = await db.OrderLines.Where(l => l.OrderId == order.Id).ToListAsync(ct);\n\n// Хорошо: один запрос с проекцией в DTO\nvar dtos = await db.Orders.AsNoTracking()\n    .Where(o => o.CustomerId == customerId)\n    .Select(o => new OrderDto(\n        o.Id, o.Status, o.Total,\n        o.Lines.Select(l => new OrderLineDto(l.Sku, l.Quantity, l.UnitPrice)).ToList()))\n    .ToListAsync(ct);',
                },
                {
                  type: 'list',
                  items: [
                    'Симптом: число SQL-запросов на HTTP-запрос растёт вместе с числом строк результата.',
                    'Диагностика: логирование SQL, `DbCommandInterceptor`, метрики EF Core, `dotnet-counters`.',
                    'Исправление: проекция в DTO, `Include`, `AsSplitQuery`, батчинг, отказ от lazy loading в серверном приложении.',
                    'Защита: тест считает команды для ключевого эндпоинта и падает при превышении лимита.',
                  ],
                },
                {
                  type: 'note',
                  text: 'N+1 бывает не только в EF: сериализатор, обращающийся к навигациям, или AutoMapper, маппящий граф, делают то же самое. В тестах считайте SQL-команды через `DbCommandInterceptor` и фиксируйте верхнюю границу для ключевых эндпоинтов — это дешёвая защита от регрессий.',
                },
              ],
            },
            {
              id: 'csharp-backend-l14-s2',
              title: 'Include, split queries и tracking',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`Include` и `ThenInclude` загружают связанные данные. Несколько коллекций в одном `Include` дают декартово произведение: строки множатся, объём ответа растёт. `AsSplitQuery()` разбивает запрос на несколько SQL (по одному на коллекцию), что уменьшает дублирование, но добавляет round trip и без транзакции может дать несогласованный снимок. `AsNoTracking()` отключает трекер и ускоряет чтение; `AsNoTrackingWithIdentityResolution()` сохраняет единство экземпляров в графе. Проекция в DTO часто лучше `Include`: вы выбираете только нужные поля, не поднимаете трекер и избегаете циклов. Для обновлений трекинг нужен; для чтения — почти никогда.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Граф с двумя коллекциями и проекция без трекера',
                  code: '// Граф с двумя коллекциями: split query уменьшает дублирование\nvar order = await db.Orders\n    .AsNoTracking()\n    .AsSplitQuery()\n    .Include(o => o.Lines).ThenInclude(l => l.Product)\n    .Include(o => o.Payments)\n    .SingleAsync(o => o.Id == id, ct);\n\n// Проекция: только нужные поля, без трекера\nvar dto = await db.Orders.AsNoTracking()\n    .Where(o => o.Id == id)\n    .Select(o => new OrderDto(o.Id, o.Status, o.Total,\n        o.Lines.Count, o.Payments.Count))\n    .SingleAsync(ct);',
                },
                {
                  type: 'table',
                  head: ['Потребность', 'Вариант', 'Осторожно'],
                  rows: [
                    ['Граф для записи', '`Include` с tracking', 'Тянет все колонки и дублирует строки'],
                    ['Две коллекции', '`AsSplitQuery`', 'Несколько round trip; снимок без транзакции несогласован'],
                    ['Чтение DTO', '`Select` и `AsNoTracking`', 'Сложнее маппинг, зато минимум данных'],
                    ['Одинаковые экземпляры в графе', '`AsNoTrackingWithIdentityResolution`', 'Дороже обычного no-tracking'],
                  ],
                },
                {
                  type: 'note',
                  text: '`AsSplitQuery` не панацея: для одной коллекции он часто хуже. Согласованность нескольких запросов без транзакции не гарантирована; если она важна, оберните чтение в транзакцию снимка или используйте проекцию в один запрос. `Include` по коллекции не поддерживает лимит «последние N у каждого родителя» — для этого нужны отдельные запросы или оконные функции.',
                },
              ],
            },
            {
              id: 'csharp-backend-l14-s3',
              title: 'Пагинация: offset и keyset',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Offset-пагинация (`Skip`/`Take`) проста, поддерживает переход на произвольную страницу, но на больших смещениях БД вынуждена прочитать и отбросить много строк, а вставки между страницами приводят к дублям и пропускам. Keyset (cursor) пагинация фильтрует по последнему ключу: `WHERE (CreatedAt, Id) < (cursorCreatedAt, cursorId) ORDER BY CreatedAt DESC, Id DESC LIMIT N`. Она стабильна и быстра, если есть индекс по `(CreatedAt, Id)` и порядок детерминирован. Курсор делают непрозрачным (base64 JSON), но это не защита, а контракт: валидируйте его. `COUNT(*)` для общего числа страниц на больших таблицах дорог — либо откажитесь от него, либо считайте приблизительно и кэшируйте.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Keyset-пагинация с курсором и проверкой наличия следующей страницы',
                  code: 'public sealed record OrderCursor(DateTimeOffset CreatedAt, long Id);\n\nvar query = db.Orders.AsNoTracking().AsQueryable();\nif (cursor is not null)\n{\n    var c = cursor;\n    query = query.Where(o => o.CreatedAt < c.CreatedAt\n                          || (o.CreatedAt == c.CreatedAt && o.Id < c.Id));\n}\n\nvar page = await query\n    .OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.Id)\n    .Take(size + 1)\n    .Select(o => new OrderDto(o.Id, o.Status, o.Total, o.CreatedAt))\n    .ToListAsync(ct);\n\nvar hasNext = page.Count > size;\nif (hasNext) page.RemoveAt(page.Count - 1);\nvar nextCursor = hasNext\n    ? Convert.ToBase64String(JsonSerializer.SerializeToUtf8Bytes(\n        new OrderCursor(page[^1].CreatedAt, page[^1].Id)))\n    : null;',
                },
                {
                  type: 'csharp',
                  csharp: {
                    task: 'Дан список идентификаторов заказов 5, 4, 3, 2, 1. Выведите через запятую те, которые попадут на следующую страницу после курсора 3 при сортировке по убыванию и размере страницы 2. Ожидается: 2,1',
                    starterCode: 'int[] ids = { 5, 4, 3, 2, 1 };\nint cursor = 3;\nvar page = new System.Collections.Generic.List<int>();\n// отфильтруйте id < cursor, возьмите первые 2 и напечатайте через запятую\n',
                    solution: 'int[] ids = { 5, 4, 3, 2, 1 };\nint cursor = 3;\nvar page = new System.Collections.Generic.List<int>();\nforeach (var id in ids)\n{\n    if (id < cursor && page.Count < 2) page.Add(id);\n}\nConsole.WriteLine(string.Join(",", page));\n',
                    expectedStdout: '2,1',
                    hint: 'Условие id < cursor и ограничение page.Count < 2; вывод через string.Join(",", page).',
                    forbidden: ['System\\.IO', 'Process'],
                  },
                },
                {
                  type: 'note',
                  text: 'Keyset требует уникального tie-breaker в сортировке: без `Id` в `ORDER BY` строки с одинаковым временем могут дублироваться или теряться. Сравнение кортежей `(a, b) < (x, y)` поддерживается не всеми провайдерами и не всегда транслируется EF — проверяйте SQL. Не используйте `Skip` на глубине десятков тысяч страниц в публичном API.',
                },
              ],
            },
            {
              id: 'csharp-backend-l14-s4',
              title: 'Сырой SQL, компилированные запросы и индексы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сырой SQL в EF: `FromSqlInterpolated` и `FromSql` для чтения (параметризованные, композируемые поверх подзапроса), `ExecuteSqlInterpolatedAsync` для команд, `Database.SqlQuery<T>` для скалярных и произвольных проекций. Никогда не склеивайте SQL строками с пользовательским вводом. `AsAsyncEnumerable()` позволяет стримить большие результаты без загрузки в память. `EF.CompileAsyncQuery` убирает overhead компиляции для горячих фиксированных запросов, но не поддерживает динамическую композицию и плохо сочетается с изменяемыми фильтрами. Индексы — главный рычаг: составной индекс под `WHERE` и `ORDER BY`, покрывающий индекс с `Include`, частичный индекс под фильтр, уникальный индекс как ограничение. Смотрите план через `EXPLAIN (ANALYZE, BUFFERS)` и `ToQueryString()`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Параметризованный raw SQL, проверка SQL и компилированный запрос',
                  code: 'var sql = db.Orders.FromSqlInterpolated(\n    $"SELECT * FROM \\"Orders\\" WHERE \\"CustomerId\\" = {customerId} AND \\"Status\\" = \'Paid\'");\nvar paid = await sql.AsNoTracking().ToListAsync(ct);\nConsole.WriteLine(sql.ToQueryString());   // проверить, что параметр, а не конкатенация\n\nvar orderById = EF.CompileAsyncQuery(\n    (AppDbContext context, Guid id) =>\n        context.Orders.AsNoTracking().FirstOrDefault(o => o.Id == id));\n\nvar order = await orderById(db, id);',
                },
                {
                  type: 'list',
                  items: [
                    'Логирование SQL (`LogTo`, `EnableSensitiveDataLogging`) включайте только в разработке.',
                    'Компилированная модель (`dotnet ef dbcontext optimize`) сокращает время старта и расход памяти на построение модели.',
                    '`AddDbContextPool` переиспользует контексты: не храните состояние в полях и не внедряйте scoped-сервисы в конструктор контекста.',
                    '`EF.Functions` даёт доступ к провайдер-специфичным функциям (например, полнотекстовый поиск); помните о переносимости.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не включайте `EnableSensitiveDataLogging` в production: в логи попадут значения параметров, включая персональные данные. `ToQueryString()` не выполняет запрос и не показывает реальный план — для плана используйте `EXPLAIN ANALYZE`. Компилированные запросы и модели дают выигрыш на старте или горячем пути, но усложняют код: применяйте после измерения.',
                },
              ],
            },
            {
              id: 'csharp-backend-l14-s5',
              title: 'Проверка: подсчёт запросов при N+1',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Эндпоинт загружает 50 заказов одним запросом, затем в цикле для каждого заказа делает отдельный запрос его строк. Сколько всего SQL-запросов уйдёт в базу?',
                correct: 51,
                tolerance: 0,
                placeholder: 'число',
                explanation:
                  'Первый запрос возвращает 50 заказов, затем цикл выполняет ещё 50 запросов — итого 51. Это классический N+1: число запросов растёт линейно с размером результата. Проекция в DTO или `Include` с `AsSplitQuery` сокращают его до одного-двух запросов.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l15',
          title: 'Dapper, сырой SQL и производительность доступа к данным',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l15-s1',
              title: 'Dapper: когда он уместен',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Dapper — микро-ORM: набор extension-методов над `IDbConnection`, который маппит результат SQL на объекты. Он не отслеживает изменения, не генерирует SQL и не знает о вашей модели — вы сами пишете запросы и управляете соединением. Dapper уместен для сложных чтений и отчётов (оконные функции, UNION, CTE, JSON-агрегаты), пакетных операций, вызова хранимых процедур и запросов под конкретный индекс, где LINQ EF Core даёт плохой SQL или лишние JOIN. Для обычного CRUD с агрегатами, трекингом и миграциями EF Core удобнее. Смешивать можно: EF — запись и модель, Dapper — тяжёлые чтения.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Чтение отчёта через Dapper с отменой и таймаутом',
                  code: 'public sealed class OrderReadRepository(IDbConnectionFactory connections)\n{\n    public async Task<IReadOnlyList<OrderSummaryDto>> GetSummaryAsync(\n        Guid customerId, CancellationToken ct)\n    {\n        await using var conn = connections.Create();\n        await conn.OpenAsync(ct);\n\n        const string sql = """\n            SELECT o."Id", o."Status", o."Total", COUNT(l."Id") AS "LineCount"\n            FROM "Orders" o\n            LEFT JOIN "OrderLines" l ON l."OrderId" = o."Id"\n            WHERE o."CustomerId" = @CustomerId\n            GROUP BY o."Id", o."Status", o."Total"\n            ORDER BY o."CreatedAt" DESC\n            LIMIT 100\n            """;\n\n        return (await conn.QueryAsync<OrderSummaryDto>(\n            new CommandDefinition(sql, new { CustomerId = customerId }, cancellationToken: ct))).AsList();\n    }\n}',
                },
                {
                  type: 'table',
                  head: ['Задача', 'Инструмент', 'Почему'],
                  rows: [
                    ['CRUD агрегата, миграции', 'EF Core', 'Трекинг, единица работы, миграции'],
                    ['Отчёт с CTE и оконными функциями', 'Dapper', 'Полный контроль над SQL и планом'],
                    ['Массовая вставка', 'Dapper, `COPY`, `SqlBulkCopy`', 'EF не эффективен на больших объёмах вставки'],
                    ['Хранимая процедура', 'Dapper', 'Прямой вызов и маппинг результата'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Dapper не валидирует модель и не подскажет, что схема изменилась. Тесты с Dapper-запросами должны идти против реальной БД (Testcontainers), а не in-memory. Не заворачивайте каждое чтение в Dapper «для скорости»: разница с EF на простом запросе обычно в пределах погрешности, а цена — дублирование SQL и ручной маппинг.',
                },
              ],
            },
            {
              id: 'csharp-backend-l15-s2',
              title: 'Параметризация и безопасный динамический SQL',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'SQL-инъекция в Dapper возможна, если склеивать значения в строку. Значения передавайте параметрами (`@Id`), Dapper сам создаст `DbParameter`. Нельзя параметризовать имя таблицы, колонки или направление сортировки — для них только allowlist. Списки в `IN` Dapper раскрывает при передаче массива (`IN @Ids`), в PostgreSQL можно `= ANY(@Ids)`. `LIKE` требует экранирования `%` и `_` в пользовательском вводе. `FromSqlInterpolated` в EF параметризует значения, а `FromSqlRaw` с конкатенацией — нет. Ограничивайте `LIMIT`, проверяйте сортировку по allowlist, не логируйте параметры с персональными данными.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Значения — параметрами, сортировка — только из allowlist',
                  code: 'var sortColumn = request.Sort switch\n{\n    "created" => "o.\\"CreatedAt\\"",\n    "total" => "o.\\"Total\\"",\n    _ => "o.\\"Id\\""\n};\n\nvar sql = $"""\n    SELECT o."Id", o."Status", o."Total"\n    FROM "Orders" o\n    WHERE o."CustomerId" = @CustomerId AND o."Status" = ANY(@Statuses)\n    ORDER BY {sortColumn} DESC\n    LIMIT @Limit\n    """;\n\nvar rows = await conn.QueryAsync<OrderRow>(sql, new\n{\n    CustomerId = customerId,\n    Statuses = statuses,\n    Limit = Math.Clamp(pageSize, 1, 200)\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Никогда не подставляйте пользовательские значения в SQL через интерполяцию строки.',
                    'Имена таблиц, колонок и направление сортировки — только из фиксированного allowlist.',
                    'Экранируйте `%` и `_` в `LIKE` и добавляйте `ESCAPE`, иначе пользователь изменит шаблон поиска.',
                    'Ограничивайте `LIMIT` и `CommandTimeout`, передавайте `CancellationToken`.',
                    'Учётная запись приложения должна иметь минимальные права; отчёты выполняйте на реплике.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Параметризация защищает значения, но не имена объектов и не структуру запроса. `ORDER BY @sort` не сработает как сортировка — это будет константа. Если используете динамический SQL, тестируйте его на допустимых и недопустимых значениях сортировки. `CommandTimeout` по умолчанию может быть большим — задавайте разумный таймаут для отчётов и отменяйте по `CancellationToken`.',
                },
              ],
            },
            {
              id: 'csharp-backend-l15-s3',
              title: 'EF Core и Dapper в одной транзакции',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Иногда в одном сценарии нужно и изменение через EF, и сложное чтение или блокировка через Dapper. Они могут работать в одной транзакции: `db.Database.BeginTransactionAsync()` открывает соединение, `db.Database.GetDbConnection()` возвращает его, а `db.Database.CurrentTransaction.GetDbTransaction()` — транзакцию для Dapper. Передавайте её в `CommandDefinition` или `QueryAsync`, не открывайте второе соединение и не вызывайте `SaveChanges` после коммита. После raw-изменений отслеживаемые сущности могут устареть. Если сценарий только читает, отдельное соединение без транзакции проще и безопаснее.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Резервирование остатка через Dapper и создание заказа через EF в одной транзакции',
                  code: 'await using var tx = await db.Database.BeginTransactionAsync(ct);\nvar conn = db.Database.GetDbConnection();\nvar dbTx = tx.GetDbTransaction();\n\nvar reserved = await conn.ExecuteAsync(new CommandDefinition(\n    "UPDATE \\"StockItems\\" SET \\"Reserved\\" = \\"Reserved\\" + @Qty "\n    + "WHERE \\"Sku\\" = @Sku AND \\"Available\\" >= @Qty",\n    new { request.Sku, request.Qty },\n    transaction: dbTx,\n    cancellationToken: ct));\n\nif (reserved == 0)\n{\n    await tx.RollbackAsync(ct);\n    return Errors.InsufficientStock.ToProblem();\n}\n\ndb.Orders.Add(Order.Create(...));\nawait db.SaveChangesAsync(ct);\nawait tx.CommitAsync(ct);',
                },
                {
                  type: 'mermaid',
                  caption: 'Одно соединение и одна транзакция для двух инструментов',
                  code: 'sequenceDiagram\n  participant H as Handler\n  participant E as DbContext\n  participant D as Dapper\n  participant DB as PostgreSQL\n  H->>E: BeginTransactionAsync\n  H->>D: UPDATE StockItems (та же транзакция)\n  D->>DB: UPDATE ... RETURNING count\n  H->>E: Add(order) и SaveChangesAsync\n  E->>DB: INSERT Orders, OrderLines\n  H->>E: CommitAsync\n  E->>DB: COMMIT',
                },
                {
                  type: 'note',
                  text: 'Не оборачивайте соединение EF в `await using`: владеет им DbContext. Не открывайте и не закрывайте его вручную внутри транзакции. Если Dapper-команда падает, EF-транзакция откатится при `Dispose`; явный `RollbackAsync` делает намерение понятнее. Смешивание двух ORM в одном handler повышает когнитивную нагрузку — изолируйте такие места в одном репозитории или сервисе и покрывайте интеграционными тестами.',
                },
              ],
            },
            {
              id: 'csharp-backend-l15-s4',
              title: 'Измерение и тюнинг доступа к данным',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тюнинг доступа к данным начинается с измерения: время запроса (p95 и p99), число запросов на HTTP-запрос, план выполнения, размер читаемых строк и индексов. В PostgreSQL включайте `log_min_duration_statement` и смотрите `EXPLAIN (ANALYZE, BUFFERS)`; в SQL Server — Query Store и execution plans. Проверяйте, используется ли индекс, нет ли Seq Scan на большой таблице, key lookups, сортировок на диск. Пул соединений настраивается в строке подключения (`Maximum Pool Size` в Npgsql, `Max Pool Size` в SqlClient): его размер умножается на число реплик, поэтому суммарное число соединений должно помещаться в `max_connections` БД с запасом. `AddDbContextPool` переиспользует экземпляры DbContext и ускоряет создание контекста, но требует, чтобы DbContext не хранил состояние между операциями.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Пул контекстов, таймаут команды и ретраи на уровне провайдера',
                  code: 'builder.Services.AddDbContextPool<AppDbContext>(options =>\n    options.UseNpgsql(connectionString, npgsql =>\n    {\n        npgsql.CommandTimeout(10);\n        npgsql.EnableRetryOnFailure(maxRetryCount: 3);\n    }));\n// Npgsql: "Maximum Pool Size=50;Minimum Pool Size=5" в строке подключения',
                },
                {
                  type: 'table',
                  head: ['Симптом', 'Что смотреть', 'Что делать'],
                  rows: [
                    ['Эндпоинт делает 100+ запросов', 'Лог SQL, интерцептор', 'N+1, проекция, батчинг'],
                    ['Один запрос медленный', '`EXPLAIN (ANALYZE, BUFFERS)`', 'Индекс, переписанный SQL, меньше данных'],
                    ['Ожидание на получение соединения', 'Пул, метрики БД', 'Увеличить пул или реплики, сократить транзакции'],
                    ['Память растёт', 'Размер результата, трекер', '`AsNoTracking`, проекции, стриминг'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Пул соединений — не бесконечный ресурс: 10 реплик по 100 соединений — это 1000 соединений к БД, что часто больше `max_connections`. Используйте PgBouncer или пул на стороне БД, либо уменьшайте пул. `EnableRetryOnFailure` не заменяет ретраи на уровне HTTP-клиента и не должен применяться к неидемпотентным операциям без ключа идемпотентности.',
                },
              ],
            },
            {
              id: 'csharp-backend-l15-s5',
              title: 'Проверка: выбор инструмента',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Сложный отчётный запрос с CTE и оконными функциями по большой таблице, только чтение и проекция в DTO. Что разумнее выбрать?',
                options: [
                  { id: 'a', text: 'EF Core с `Include` и отслеживанием сущностей' },
                  { id: 'b', text: 'Dapper с параметризованным SQL и маппингом в DTO' },
                  { id: 'c', text: 'Lazy loading навигаций в цикле' },
                  { id: 'd', text: 'Загрузить все строки в память и агрегировать в C#' },
                ],
                correct: ['b'],
                explanation:
                  'Для сложного аналитического SQL с CTE и оконными функциями Dapper даёт полный контроль над запросом и планом, а маппинг в DTO обходится без трекера. EF Core тоже умеет raw SQL, но LINQ здесь не выразит запрос удобно, а `Include` и lazy loading только добавят JOIN и запросов. Агрегация в памяти на большой таблице — худший вариант.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csharp-dotnet-backend-m4',
      title: 'Аутентификация, авторизация и безопасность API',
      lessons: [
        {
          id: 'csharp-backend-l16',
          title: 'Аутентификация и авторизация в ASP.NET Core',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l16-s1',
              title: 'Claims, principal и схемы аутентификации',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Аутентификация отвечает на вопрос «кто это», авторизация — «что ему можно». В ASP.NET Core аутентификация представлена схемами (`AuthenticationScheme`), каждая из которых умеет `Authenticate`, `Challenge`, `Forbid`; результат — `ClaimsPrincipal` с одним или несколькими `ClaimsIdentity` и claims. Авторизация — это политики и требования, которые проверяют `ClaimsPrincipal` и ресурс. `UseAuthentication` заполняет `HttpContext.User`, `UseAuthorization` применяет политики. В minimal API требования задаются `RequireAuthorization("policy")` или `.RequireAuthorization()` на группе, отключаются `.AllowAnonymous()`. Разделяйте 401 (не аутентифицирован) и 403 (аутентифицирован, но нет прав): клиенты и мониторинг на это опираются.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Схема JWT, чтение claims и защита эндпоинта',
                  code: 'builder.Services\n    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)\n    .AddJwtBearer();\n\nbuilder.Services.AddAuthorization();\n\nvar app = builder.Build();\napp.UseAuthentication();\napp.UseAuthorization();\n\napp.MapGet("/me", (ClaimsPrincipal user) => Results.Ok(new\n{\n    Subject = user.FindFirstValue("sub"),\n    Scopes = user.FindAll("scope").Select(c => c.Value)\n}))\n.RequireAuthorization();',
                },
                {
                  type: 'table',
                  head: ['Понятие', 'Класс или механизм', 'Роль'],
                  rows: [
                    ['Аутентификация', '`AuthenticationHandler`', 'Устанавливает identity: кто пришёл'],
                    ['Авторизация', '`IAuthorizationService`, политики', 'Решает, разрешено ли действие'],
                    ['Identity', '`ClaimsPrincipal`, `ClaimsIdentity`', 'Набор claims о субъекте'],
                    ['Challenge', '401 Unauthorized', 'Аутентификация не пройдена или не начата'],
                    ['Forbid', '403 Forbidden', 'Пользователь известен, но действие запрещено'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не разбирайте JWT вручную в контроллере, если токен уже проверил `JwtBearer`: вы потеряете проверку подписи, срока и audience. Не стройте авторизацию на данных, которые пришли в теле запроса (`customerId`), — только на проверенных claims и состоянии ресурса. Fallback policy (`SetFallbackPolicy`) делает новые эндпоинты защищёнными по умолчанию — включите его в API, где забытый атрибут недопустим.',
                },
              ],
            },
            {
              id: 'csharp-backend-l16-s2',
              title: 'Cookie-аутентификация для браузерных приложений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Cookie-аутентификация подходит браузерным приложениям и BFF: после входа сервер выдаёт зашифрованный cookie, который браузер отправляет автоматически. Настройки: `HttpOnly` (недоступен JavaScript), `SecurePolicy = Always`, `SameSite = Lax` или `Strict`, `ExpireTimeSpan`, `SlidingExpiration`, `LoginPath`, `AccessDeniedPath`. Для SPA предпочтительнее BFF: токены не попадают в localStorage, а изменяющие состояние запросы защищены antiforgery-токеном. Cookie — это credential, поэтому нужны CSRF-защита, HTTPS, ограниченный `Path`, ротация ключей Data Protection и серверная ревокация сессии. `ReturnUrl` после логина проверяйте как локальный, иначе получите open redirect.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Cookie с префиксом __Host-, antiforgery и HTTPS',
                  code: 'builder.Services\n    .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)\n    .AddCookie(options =>\n    {\n        options.Cookie.Name = "__Host-orders";\n        options.Cookie.HttpOnly = true;\n        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;\n        options.Cookie.SameSite = SameSiteMode.Lax;\n        options.ExpireTimeSpan = TimeSpan.FromHours(8);\n        options.SlidingExpiration = true;\n        options.LoginPath = "/account/login";\n        options.AccessDeniedPath = "/account/denied";\n    });\n\nbuilder.Services.AddAntiforgery();\napp.UseAuthentication();\napp.UseAuthorization();\napp.UseAntiforgery();',
                },
                {
                  type: 'list',
                  items: [
                    'Префикс `__Host-` требует `Secure`, `Path=/` и отсутствие `Domain` — браузер не даст подменить cookie с поддомена.',
                    '`HttpOnly` защищает от кражи cookie через XSS, но не от CSRF: для изменяющих запросов нужен antiforgery-токен.',
                    '`SameSite=Lax` пропускает top-level GET-переходы; для строгих сценариев выбирайте `Strict` и проверяйте последствия для входа по ссылке.',
                    'Серверная сессия хранится в защищённом cookie; ревокация возможна через security stamp или собственную таблицу сессий.',
                  ],
                },
                {
                  type: 'note',
                  text: '`SameSite=Lax` не заменяет CSRF-токен: он защищает от части cross-site POST, но не от всех сценариев и поддоменов. `SameSite=None` требует `Secure` и увеличивает поверхность CSRF. Data Protection keys в multi-instance должны быть общими (файловый том, Redis, БД или Key Vault), иначе cookie, выданная одной репликой, не расшифруется другой и пользователей будет «выкидывать».',
                },
              ],
            },
            {
              id: 'csharp-backend-l16-s3',
              title: 'Политики, требования и handlers',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Политики собирают требования: `RequireClaim`, `RequireRole`, `RequireAuthenticatedUser`, `RequireAssertion`; сложные требования — через `IAuthorizationRequirement` и `AuthorizationHandler`. Политики применяются на эндпоинт или группу (`RequireAuthorization("orders.write")`), несколько политик объединяются по И. `AddAuthorizationBuilder()` (.NET 7+) даёт fluent-конфигурацию, `SetFallbackPolicy` защищает всё по умолчанию, `SetDefaultPolicy` задаёт политику для `[Authorize]` без имени. Роли и scopes — разные вещи: роль описывает принадлежность (admin, support), scope — делегированное разрешение (orders.write). Внутри приложения лучше переходить от внешних claims к доменным разрешениям (`orders.cancel`), чтобы смена IdP не ломала код.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Fallback-политика, scope и роль',
                  code: 'builder.Services.AddAuthorizationBuilder()\n    .SetFallbackPolicy(new AuthorizationPolicyBuilder()\n        .RequireAuthenticatedUser().Build())\n    .AddPolicy("orders.write", policy => policy\n        .RequireAuthenticatedUser()\n        .RequireAssertion(ctx => ctx.User.FindAll("scope")\n            .SelectMany(c => c.Value.Split(\' \'))\n            .Contains("orders.write")))\n    .AddPolicy("orders.admin", policy => policy\n        .RequireRole("admin"));\n\nvar orders = app.MapGroup("/api/orders");\norders.MapPost("/", CreateOrder).RequireAuthorization("orders.write");\norders.MapPost("/{id:guid}/refund", RefundOrder).RequireAuthorization("orders.admin");',
                },
                {
                  type: 'table',
                  head: ['Строительный блок', 'Назначение'],
                  rows: [
                    ['`RequireAuthenticatedUser`', 'Только аутентифицированный пользователь'],
                    ['`RequireClaim("scope", "orders.write")`', 'Claim с конкретным значением, если scope — одно значение'],
                    ['`RequireRole("admin")`', 'Принадлежность к роли'],
                    ['`RequireAssertion`', 'Произвольная логика по claims'],
                    ['`IAuthorizationRequirement` + handler', 'Переиспользуемое требование с DI и асинхронной проверкой'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не разбрасывайте строки ролей и scopes по коду: вынесите их в константы или политики. Claims из разных IdP выглядят по-разному (Keycloak — `realm_access.roles`, Entra ID — `roles`, Auth0 — custom claims), поэтому маппинг claim во внутреннее разрешение делайте в одном месте (`OnTokenValidated` или слой авторизации). Если в токене нет нужного claim, политика вернёт 403, а не 401.',
                },
              ],
            },
            {
              id: 'csharp-backend-l16-s4',
              title: 'Ресурсная авторизация и multi-tenant',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Проверки «пользователь — владелец ресурса» и «пользователь состоит в tenant» зависят от ресурса, поэтому выполняются после загрузки ресурса: `IAuthorizationService.AuthorizeAsync(user, resource, "OrderOwner")`. Handler получает ресурс и требование, может обращаться к БД и возвращать `Succeeded` или `Failed`. Для списковых запросов проверку на каждую строку не делают — фильтруют данные по tenant и owner в запросе. Multi-tenant изоляция: tenant берётся из проверенного claim, а не из заголовка или тела без проверки; membership пользователя в tenant подтверждается при входе и при смене tenant. Чужой ресурс должен выглядеть как несуществующий (404), чтобы не раскрывать его наличие.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Требование «владелец заказа» и проверка в эндпоинте',
                  code: 'public sealed class OrderOwnerRequirement : IAuthorizationRequirement { }\n\npublic sealed class OrderOwnerHandler\n    : AuthorizationHandler<OrderOwnerRequirement, Order>\n{\n    protected override Task HandleRequirementAsync(\n        AuthorizationHandlerContext context, OrderOwnerRequirement requirement, Order resource)\n    {\n        var subject = context.User.FindFirstValue("sub");\n        if (subject is not null && resource.CustomerId == subject)\n            context.Succeed(requirement);\n\n        return Task.CompletedTask;\n    }\n}\n\nbuilder.Services.AddAuthorizationBuilder()\n    .AddPolicy("OrderOwner", p => p.AddRequirements(new OrderOwnerRequirement()));\nbuilder.Services.AddSingleton<IAuthorizationHandler, OrderOwnerHandler>();\n\n// endpoint\nvar order = await orders.FindAsync(id, ct);\nif (order is null) return Results.NotFound();\nvar authz = await authorizationService.AuthorizeAsync(user, order, "OrderOwner");\nif (!authz.Succeeded) return Results.NotFound();   // не раскрываем существование',
                },
                {
                  type: 'list',
                  items: [
                    'TenantId берите из проверенного токена/сессии; заголовок `X-Tenant-Id` допустим только после проверки membership.',
                    'Фильтруйте списки по tenant и owner в SQL-запросе, а не после загрузки в память.',
                    'Для смены tenant перевыпускайте токен или сессию с новым tenant claim.',
                    'Пишите тесты на межтенантный доступ: пользователь A не видит и не меняет данные B (404/403).',
                    'Логируйте отказы в доступе с субъектом, ресурсом и причиной, но без чувствительных данных.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ресурсную проверку дублируйте на уровне данных: endpoint-проверка защищает один путь, а query-фильтр по tenant — все. `IHttpContextAccessor` в домене и прикладном слое — запах; передавайте `TenantId` и `Subject` явно. Кэшируйте решения авторизации осторожно: при отзыве доступа кэш может продолжать разрешать действия.',
                },
              ],
            },
            {
              id: 'csharp-backend-l16-s5',
              title: 'Проверка: защита браузерного API',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры обязательны для браузерного API с аутентификацией на cookie?',
                options: [
                  { id: 'a', text: 'Antiforgery-токен для изменяющих состояние запросов' },
                  { id: 'b', text: 'Cookie с флагами HttpOnly, Secure и разумным SameSite' },
                  { id: 'c', text: 'Хранить access token в localStorage, чтобы не использовать cookie' },
                  { id: 'd', text: 'Проверять ReturnUrl после логина, чтобы не допустить open redirect' },
                  { id: 'e', text: 'Общие ключи Data Protection для всех реплик приложения' },
                ],
                correct: ['a', 'b', 'd', 'e'],
                explanation:
                  'Cookie отправляется браузером автоматически, поэтому изменяющие запросы защищают antiforgery-токеном, а саму cookie — флагами HttpOnly, Secure и SameSite. ReturnUrl проверяют, иначе возможен open redirect. Ключи Data Protection должны быть общими и персистентными, иначе реплики не расшифруют cookie друг друга. Хранение токена в localStorage — антипаттерн: XSS получит доступ к нему.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l17',
          title: 'OAuth 2.0, OIDC и JWT: проверка токенов',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l17-s1',
              title: 'Потоки OAuth 2.0 и OpenID Connect',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OAuth 2.0 — про делегирование доступа, OpenID Connect добавляет слой идентичности: ID token, discovery и UserInfo. Роли: resource owner (пользователь), client (приложение), authorization server (IdP), resource server (ваш API). Authorization Code + PKCE — основной поток для пользовательских приложений: SPA, native и веб. Клиент получает код и обменивает его на токены, подтверждая владение `code_verifier`. Client Credentials — для машин-машин без пользователя. Device Code — для устройств без браузера. Implicit и Resource Owner Password flows устарели и не должны использоваться. Для SPA предпочтителен BFF: токены хранятся на сервере, браузер получает только cookie. Refresh token ротируется, а при повторном использовании старого отзывается вся цепочка.',
                },
                {
                  type: 'mermaid',
                  caption: 'Authorization Code + PKCE и вызов API',
                  code: 'sequenceDiagram\n  participant U as Браузер пользователя\n  participant C as SPA или BFF\n  participant A as Authorization Server\n  participant R as Orders API\n  U->>C: Открыть приложение\n  C->>A: /authorize и code_challenge (PKCE)\n  A-->>U: Логин и согласие\n  A-->>C: redirect с code\n  C->>A: /token: code и code_verifier\n  A-->>C: access, refresh, id token\n  C->>R: GET /api/orders с Bearer access token\n  R->>R: Проверка подписи, iss, aud, exp, scope\n  R-->>C: 200 OK',
                },
                {
                  type: 'table',
                  head: ['Поток', 'Клиент', 'Пользователь', 'Когда'],
                  rows: [
                    ['Authorization Code + PKCE', 'SPA, BFF, native, веб', 'Да', 'Вход пользователя'],
                    ['Client Credentials', 'Сервис', 'Нет', 'Межсервисные вызовы и фоновые задачи'],
                    ['Device Code', 'ТВ, CLI', 'Да', 'Устройства без браузера'],
                    ['Private Key JWT или mTLS', 'Сервис', 'Нет', 'Когда нельзя надёжно хранить client secret'],
                  ],
                },
                {
                  type: 'note',
                  text: 'ID token предназначен клиенту и описывает аутентификацию пользователя; access token предназначен API и не обязан быть JWT. Не используйте ID token для доступа к API и не пытайтесь валидировать его как access token. Не пишите собственный authorization server, если нет веской причины: используйте проверенный IdP, а свой сервис оставьте resource server\'ом.',
                },
              ],
            },
            {
              id: 'csharp-backend-l17-s2',
              title: 'JWT: структура и проверка',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'JWT — это подписанный набор claims: `header.payload.signature` в base64url. Для API важны claims `iss` (кто выдал), `aud` (для кого), `sub` (кто пользователь), `exp` и `nbf` (срок), `scope` и `roles` (права). Валидация должна проверять подпись доверенным ключом, `iss`, `aud`, срок и допустимые алгоритмы. `JwtBearer` делает это сам: `Authority` включает discovery (`/.well-known/openid-configuration`), откуда берутся ключи JWKS; `Audience` задаёт ожидаемый `aud`. `MapInboundClaims = false` сохраняет исходные имена claims (`sub`, `role`) вместо длинных URI-имён. `ClockSkew` по умолчанию 5 минут — для короткоживущих токенов уменьшите до минуты. JWT подписан, но не зашифрован: не кладите в него секреты и лишние персональные данные.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка JWT: authority, audience, срок и имена claims',
                  code: 'builder.Services\n    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)\n    .AddJwtBearer(options =>\n    {\n        options.Authority = builder.Configuration["Auth:Authority"];\n        options.Audience = builder.Configuration["Auth:Audience"];\n        options.MapInboundClaims = false;\n        options.TokenValidationParameters = new TokenValidationParameters\n        {\n            ValidateIssuer = true,\n            ValidateAudience = true,\n            ValidateLifetime = true,\n            ClockSkew = TimeSpan.FromMinutes(1),\n            NameClaimType = "sub",\n            RoleClaimType = "role"\n        };\n    });',
                },
                {
                  type: 'table',
                  head: ['Claim', 'Смысл', 'Что проверяет API'],
                  rows: [
                    ['`iss`', 'Кто выдал токен', 'Совпадает с доверенным issuer'],
                    ['`aud`', 'Для какого API токен', 'Совпадает с идентификатором API'],
                    ['`exp`, `nbf`', 'Срок действия и начала действия', 'Текущее время в пределах, с малым skew'],
                    ['`sub`', 'Идентификатор пользователя у IdP', 'Используется для поиска и аудита'],
                    ['`scope`, `role`', 'Права и роли', 'Проверяются политиками авторизации'],
                    ['`jti`', 'Идентификатор токена', 'Для логов и денилиста, если он есть'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не отключайте проверку `aud` и `iss`: токен, выданный для другого сервиса или тенанта, станет валидным для вашего. `RequireHttpsMetadata = false` допустим только для локального стенда. Ошибки валидации токена не логируйте вместе с самим токеном: он является credential. Если API стоит за gateway, всё равно проверяйте токен в сервисе — доверие к сети не заменяет проверку.',
                },
              ],
            },
            {
              id: 'csharp-backend-l17-s3',
              title: 'Ключи, ротация и JWKS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Асимметричная подпись (RS256, ES256) — стандарт: authorization server подписывает приватным ключом, API проверяет публичным из JWKS. Ключи ротируются: в JWKS одновременно живут старый и новый ключ, новые токены подписываются новым, старые доживают до `exp`. `JwtBearer` через `ConfigurationManager` кэширует метаданные и ключи и обновляет их при неизвестном `kid`, поэтому вручную скачивать JWKS на каждый запрос не нужно. Симметричный HS256 требует общего секрета у всех проверяющих сторон — для нескольких сервисов это плохо масштабируется и повышает последствия утечки. Для непрозрачных токенов используйте introspection с кэшированием, а для отзыва JWT — короткий TTL access token.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Несколько источников токенов через разные схемы',
                  code: 'builder.Services.AddAuthentication()\n    .AddJwtBearer("internal", options =>\n    {\n        options.Authority = builder.Configuration["Auth:InternalAuthority"];\n        options.Audience = "orders-api";\n        options.MapInboundClaims = false;\n    })\n    .AddJwtBearer("partner", options =>\n    {\n        options.Authority = builder.Configuration["Auth:PartnerAuthority"];\n        options.Audience = "orders-api";\n        options.MapInboundClaims = false;\n    });',
                },
                {
                  type: 'list',
                  items: [
                    'Кэшируйте JWKS и метаданные discovery; обновление при неизвестном `kid` должно происходить автоматически.',
                    'Ротация ключей требует перекрытия: не удаляйте старый ключ, пока живы подписанные им токены.',
                    'Синхронизируйте часы (NTP): рассинхрон ломает проверку `exp`/`nbf`.',
                    'Мониторьте 401 по причинам (истёк, неверная подпись, неверный audience) — это ранний сигнал проблем с ключами.',
                    'Для отзыва access token держите его TTL коротким; денилист по `jti` — крайняя мера с потерей масштабируемости.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не прибивайте публичный ключ к коду или конфигу навсегда: при ротации вы отклоните все новые токены. Не отключайте проверку срока и не увеличивайте `ClockSkew` до часов. Если используете несколько IdP, явно назначайте схему для эндпоинта (`RequireAuthorization` + политика со схемой) или проверяйте токен по нескольким authority; не смешивайте ключи разных источников в одном валидаторе.',
                },
              ],
            },
            {
              id: 'csharp-backend-l17-s4',
              title: 'Scopes, permissions и защита API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Scope в access token — строка, часто несколько значений через пробел, или массив; роли — отдельные claims. API должен проверять, что токен выдан именно ему (`aud`) и содержит нужный scope. Внутри приложения scope превращается в доменное разрешение через политику или сервис авторизации. Для вызовов других сервисов не пересылайте пользовательский токен вслепую: используйте token exchange (RFC 8693) или отдельный client credentials токен с минимальным scope. Секреты клиентов храните в секрет-хранилище, а для машин-машин предпочитайте private_key_jwt или mTLS. Тесты должны проверять отказ при отсутствии scope, чужом audience и истёкшем токене.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Маппинг внешних claims во внутренние разрешения после валидации',
                  code: 'options.Events = new JwtBearerEvents\n{\n    OnTokenValidated = ctx =>\n    {\n        var identity = (ClaimsIdentity)ctx.Principal!.Identity!;\n        var scopes = ctx.Principal.FindAll("scope")\n            .SelectMany(c => c.Value.Split(\' \', StringSplitOptions.RemoveEmptyEntries));\n\n        if (scopes.Contains("orders.write"))\n            identity.AddClaim(new Claim("permission", "orders.write"));\n\n        return Task.CompletedTask;\n    }\n};',
                },
                {
                  type: 'table',
                  head: ['Проверка', 'Где', 'Результат при отказе'],
                  rows: [
                    ['Подпись, `iss`, `aud`, срок', '`JwtBearer`', '401 Unauthorized'],
                    ['Наличие scope или роли', 'Политика авторизации', '403 Forbidden'],
                    ['Принадлежность ресурса', 'Ресурсная авторизация', '404 или 403 по политике'],
                    ['Идемпотентность команды', 'Endpoint filter или сервис', 'Повтор сохранённого ответа или 409'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Scope — не роль: «может писать заказы» и «администратор» — разные измерения. Если scope содержит несколько значений через пробел, `RequireClaim("scope", "orders.write")` не сработает — проверяйте разбором строки или маппингом claims. При отказе в доступе возвращайте 403 с `WWW-Authenticate: Bearer error="insufficient_scope"` — это стандартный способ сообщить клиенту, чего не хватает.',
                },
              ],
            },
            {
              id: 'csharp-backend-l17-s5',
              title: 'Проверка: настройка JwtBearer',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Настройте `JwtBearer` для production API: authority и audience из конфигурации, проверка срока, исходные имена claims (`sub`, `role`). Не отключайте HTTPS для метаданных.',
                starterCode: 'builder.Services\n    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)\n    .AddJwtBearer(options =>\n    {\n        // ваша настройка\n    });',
                placeholder: 'Впишите настройку options...',
                mustInclude: [
                  { pattern: 'AddJwtBearer', message: 'Нужна регистрация схемы AddJwtBearer.' },
                  { pattern: 'Authority', message: 'Укажите Authority (issuer) для discovery и JWKS.' },
                  { pattern: 'Audience', message: 'Укажите ожидаемый Audience.' },
                  { pattern: 'ValidateLifetime\\s*=\\s*true', message: 'Проверка срока должна быть включена.' },
                  { pattern: 'MapInboundClaims\\s*=\\s*false', message: 'Сохраните исходные имена claims через MapInboundClaims = false.' },
                ],
                mustNotInclude: [
                  { pattern: 'RequireHttpsMetadata\\s*=\\s*false', message: 'В production не отключайте HTTPS для метаданных.' },
                ],
                explanation:
                  'Рабочий вариант: `options.Authority = builder.Configuration["Auth:Authority"]; options.Audience = builder.Configuration["Auth:Audience"]; options.MapInboundClaims = false; options.TokenValidationParameters = new TokenValidationParameters { ValidateIssuer = true, ValidateAudience = true, ValidateLifetime = true, ClockSkew = TimeSpan.FromMinutes(1), NameClaimType = "sub", RoleClaimType = "role" };`. Authority включает discovery и JWKS, audience ограничивает токены вашим API, а MapInboundClaims сохраняет исходные имена claims.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l18',
          title: 'ASP.NET Core Identity и управление пользователями',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l18-s1',
              title: 'Identity: модель, хранилища и менеджеры',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'ASP.NET Core Identity — библиотека управления пользователями: `IdentityUser`, `IdentityRole`, EF Core stores (`IdentityDbContext<TUser>`), менеджеры `UserManager<TUser>` и `RoleManager<TRole>`, опционально `SignInManager<TUser>`. Для API-приложения используйте `AddIdentityCore<TUser>()` с `AddEntityFrameworkStores<AppDbContext>()` и `AddDefaultTokenProviders()`; `AddIdentity` добавляет cookie-схемы и редиректы на страницу логина, что для JSON API не нужно. `UserManager` отвечает за создание, пароли, claims, роли, lockout и токены подтверждения; `SignInManager` — за вход и 2FA-поток с cookie. Модель пользователя можно расширить (`ApplicationUser : IdentityUser<Guid>`), а таблицы Identity входят в тот же DbContext и мигрируются вместе с доменом.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'IdentityCore с EF Core stores и настройками безопасности',
                  code: 'public sealed class ApplicationUser : IdentityUser<Guid>\n{\n    public string DisplayName { get; set; } = string.Empty;\n}\n\npublic sealed class AppDbContext(DbContextOptions<AppDbContext> options)\n    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)\n{\n    public DbSet<Order> Orders => Set<Order>();\n}\n\nbuilder.Services.AddIdentityCore<ApplicationUser>(options =>\n{\n    options.User.RequireUniqueEmail = true;\n    options.Password.RequiredLength = 12;\n    options.Password.RequireNonAlphanumeric = false;\n    options.Lockout.MaxFailedAccessAttempts = 5;\n    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);\n    options.SignIn.RequireConfirmedEmail = true;\n})\n.AddEntityFrameworkStores<AppDbContext>()\n.AddDefaultTokenProviders();',
                },
                {
                  type: 'table',
                  head: ['Компонент', 'За что отвечает'],
                  rows: [
                    ['`UserManager<TUser>`', 'Создание, пароли, claims, роли, lockout, токены подтверждения'],
                    ['`RoleManager<TRole>`', 'Роли и их claims'],
                    ['`SignInManager<TUser>`', 'Вход, 2FA и cookie-сессия, если используется'],
                    ['`IPasswordHasher<TUser>`', 'Хеширование и проверка пароля'],
                    ['`IUserStore<TUser>`', 'Персистентность пользователей (EF Core stores)'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Identity — библиотека, а не готовый authorization server: она не реализует OAuth 2.0/OIDC, discovery, consent и социальные входы «из коробки». Если нужен полноценный IdP, используйте отдельный продукт, а Identity оставьте для пользователей внутри приложения. Не публикуйте стандартные Identity-эндпоинты без собственного слоя валидации и rate limiting.',
                },
              ],
            },
            {
              id: 'csharp-backend-l18-s2',
              title: 'Пароли, хеширование и lockout',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Пароли в Identity хешируются `PasswordHasher<T>`: PBKDF2 с HMAC-SHA256, случайной солью и большим числом итераций (в v3 по умолчанию 100 000). Формат хеша содержит версию, соль и итерации, поэтому при повышении параметров старые хеши продолжают проверяться; результат `SuccessRehashNeeded` означает, что после успешного входа хеш нужно пересчитать и сохранить. Пароли никогда не хранят и не пересылают в открытом виде (только TLS), не логируют и не включают в письма. Политики: длина важнее состава символов, проверка утечек по списку скомпрометированных паролей, rate limiting входа и lockout. Lockout по имени пользователя позволяет злоумышленнику блокировать чужие аккаунты, поэтому сочетайте его с лимитами по IP и уведомлениями.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка пароля с пересчётом хеша и учётом неудач',
                  code: 'var user = await _userManager.FindByEmailAsync(email);\nif (user is null)\n{\n    // тот же ответ и примерно то же время, что и при неверном пароле\n    return Results.Unauthorized();\n}\n\nvar verification = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash!, password);\nif (verification == PasswordVerificationResult.Failed)\n{\n    await _userManager.AccessFailedAsync(user);\n    return Results.Unauthorized();\n}\n\nif (verification == PasswordVerificationResult.SuccessRehashNeeded)\n{\n    user.PasswordHash = _passwordHasher.HashPassword(user, password);\n    await _userManager.UpdateAsync(user);\n}\n\nawait _userManager.ResetAccessFailedCountAsync(user);',
                },
                {
                  type: 'list',
                  items: [
                    'Длина пароля важнее обязательных спецсимволов; не требуйте периодическую смену без признаков компрометации.',
                    'Проверяйте пароль по базе утечек (k-anonymity-сервис или офлайн-список) при регистрации и смене.',
                    'Не отвечайте разными сообщениями и заметно разным временем на «нет пользователя» и «неверный пароль».',
                    'После сброса пароля обновляйте security stamp, чтобы отозвать активные сессии и токены.',
                    'Логируйте неудачные попытки входа с IP и субъектом, но не логируйте сам пароль.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не пишите собственную схему хеширования и не используйте SHA-256 или MD5 для паролей: быстрые хеши перебираются на GPU. Если нужен Argon2, реализуйте `IPasswordHasher<T>` через проверенную библиотеку и учтите миграцию хешей. Lockout — не единственная защита: распределённый перебор обходит его по разным аккаунтам, поэтому нужны лимиты по IP, мониторинг и MFA.',
                },
              ],
            },
            {
              id: 'csharp-backend-l18-s3',
              title: 'Подтверждение email, 2FA и внешние провайдеры',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Подтверждение email: `GenerateEmailConfirmationTokenAsync` создаёт токен на основе Data Protection, `ConfirmEmailAsync` проверяет. Токен одноразовый, с коротким сроком жизни; ссылка не должна попадать в логи и Referer. Сброс пароля — `GeneratePasswordResetTokenAsync` и `ResetPasswordAsync`; после сброса обновите security stamp, чтобы отозвать существующие сессии. Двухфакторная аутентификация: TOTP (`GetAuthenticatorKeyAsync`, `VerifyTwoFactorTokenAsync` с `TokenOptions.DefaultAuthenticatorProvider`), резервные коды (`GenerateNewTwoFactorRecoveryCodesAsync`), email-код. Внешние провайдеры (OIDC, Google, Microsoft) подключаются через `AddOpenIdConnect` или `AddGoogle`; пользователь связывается по `LoginProvider` и `ProviderKey`, а не по email без подтверждения. Смена email требует подтверждения нового адреса.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Токены подтверждения, TOTP и сброс пароля',
                  code: '// Подтверждение email\nvar token = await _userManager.GenerateEmailConfirmationTokenAsync(user);\nvar link = $"{_publicBaseUrl}/account/confirm?userId={user.Id}&token={Uri.EscapeDataString(token)}";\nawait _emailSender.SendAsync(user.Email!, "Подтвердите email", link, ct);\n\n// Вход с TOTP\nvar codeValid = await _userManager.VerifyTwoFactorTokenAsync(\n    user, TokenOptions.DefaultAuthenticatorProvider, totpCode);\n\n// Сброс пароля\nvar reset = await _userManager.GeneratePasswordResetTokenAsync(user);\nvar resetResult = await _userManager.ResetPasswordAsync(user, reset, newPassword);',
                },
                {
                  type: 'list',
                  items: [
                    'Токены подтверждения и сброса — временные credentials: ограничьте срок жизни, используйте HTTPS и не логируйте URL целиком.',
                    'После подтверждения email не позволяйте повторно использовать тот же токен; `ConfirmEmailAsync` идемпотентен по смыслу, но ссылка должна жить ограниченно.',
                    'Для 2FA храните резервные коды хешированными и показывайте их пользователю один раз.',
                    'Внешний логин связывайте по паре `LoginProvider` + `ProviderKey`; не автоматически объединяйте аккаунты по совпадению email без подтверждения.',
                    'Смена email или пароля должна уведомлять пользователя и обновлять security stamp.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Токены подтверждения и сброса — это credential: ссылка с токеном в письме равносильна временному паролю. Ограничьте срок жизни, используйте HTTPS, не логируйте URL целиком. `GenerateEmailConfirmationTokenAsync` зависит от Data Protection: при потере ключей старые токены станут недействительными — это ожидаемо, но пользователям придётся запросить новые.',
                },
              ],
            },
            {
              id: 'csharp-backend-l18-s4',
              title: 'Токены и сессии для API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Для API-приложения Identity не выдаёт токены сам: нужно либо делегировать выдачу IdP (рекомендуется), либо реализовать собственный token service. Собственная схема: короткий access token (JWT, 5–15 минут) и refresh token — случайная строка высокой энтропии с ротацией при каждом использовании. Refresh token хранится в БД в виде хеша, с привязкой к пользователю, семейству (family), устройству, сроком и признаком отзыва. Повторное использование уже ротированного токена — признак кражи: отзывайте всё семейство. Logout — отзыв refresh token и, при необходимости, всех сессий пользователя. Access token до истечения не отзывается, поэтому его TTL должен быть коротким. Храните refresh token в `HttpOnly Secure SameSite` cookie (BFF) или в защищённом хранилище мобильного приложения, но не в localStorage SPA.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Ротация refresh token с обнаружением повторного использования',
                  code: 'public sealed class RefreshToken\n{\n    public Guid Id { get; set; }\n    public Guid UserId { get; set; }\n    public Guid FamilyId { get; set; }\n    public string TokenHash { get; set; } = string.Empty;\n    public DateTimeOffset ExpiresAt { get; set; }\n    public DateTimeOffset? RevokedAt { get; set; }\n    public string? ReplacedByHash { get; set; }\n}\n\nvar stored = await db.RefreshTokens.SingleAsync(t => t.TokenHash == Hash(refreshToken), ct);\nif (stored.RevokedAt is not null)\n{\n    await RevokeFamilyAsync(stored.FamilyId, ct);   // токен украли и переиспользовали\n    return Results.Unauthorized();\n}\nif (stored.ExpiresAt <= now) return Results.Unauthorized();\n\nstored.RevokedAt = now;\nvar next = IssueRefreshToken(stored.UserId, stored.FamilyId, now);\ndb.RefreshTokens.Add(next);\nawait db.SaveChangesAsync(ct);',
                },
                {
                  type: 'mermaid',
                  caption: 'Ротация refresh token и обнаружение повтора',
                  code: 'sequenceDiagram\n  participant C as Клиент\n  participant A as Auth API\n  participant DB as БД\n  C->>A: POST /token с refresh token\n  A->>DB: Найти токен по хешу\n  alt токен активен\n    A->>DB: Пометить старым и создать новый в том же семействе\n    A-->>C: Новый access и refresh token\n  else токен уже отозван (повтор)\n    A->>DB: Отозвать всё семейство\n    A-->>C: 401 Unauthorized\n  end',
                },
                {
                  type: 'table',
                  head: ['Подход', 'Плюсы', 'Минусы'],
                  rows: [
                    ['Cookie и antiforgery (BFF)', 'Токены не доступны JavaScript, CSRF защищён', 'Нужен серверный компонент, нюансы SameSite'],
                    ['JWT в памяти SPA', 'Нет cookie-CSRF, простая интеграция', 'XSS может украсть токен; refresh нужно где-то хранить'],
                    ['Refresh token в БД', 'Ротация, отзыв, список сессий', 'Нужна БД и защита от гонок при обновлении'],
                    ['Короткий JWT без refresh', 'Простая схема', 'Частые повторные входы, плохой UX'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Refresh token — это долгоживущий credential, храните только его хеш (SHA-256 достаточно для случайной строки высокой энтропии). Не используйте JWT как refresh token: его нельзя отозвать. Ротация должна быть атомарной (транзакция или условный UPDATE), иначе два параллельных запроса оба обновят токен. Access token в логах и трейсах не логируйте.',
                },
              ],
            },
            {
              id: 'csharp-backend-l18-s5',
              title: 'Проверка: хеширование паролей Identity',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании проверки пароля.',
                text: 'Пароли в Identity хешируются алгоритмом PBKDF2 с HMAC-____ и случайной солью. Если проверка вернула ____, хеш нужно пересчитать и сохранить после успешного входа.',
                blanks: [
                  { accepted: ['SHA-256', 'SHA256', 'SHA-2'], hint: 'Алгоритм хеширования в PBKDF2 по умолчанию' },
                  { accepted: ['SuccessRehashNeeded'], hint: 'Значение PasswordVerificationResult' },
                ],
                explanation:
                  '`PasswordHasher` использует PBKDF2 с HMAC-SHA256, случайной солью и большим числом итераций. Если параметры хеша устарели, проверка возвращает `PasswordVerificationResult.SuccessRehashNeeded`: пароль верный, но хеш нужно пересчитать с актуальными параметрами и сохранить. Это позволяет повышать стойкость без сброса паролей пользователями.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l19',
          title: 'Жёсткая безопасность API: браузер, ввод, злоупотребления',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l19-s1',
              title: 'CORS, CSRF, cookie и заголовки безопасности',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'CORS — механизм браузера, а не аутентификация: он разрешает или запрещает чтение ответа со стороннего origin. Настраивайте явный allowlist origin, методов и заголовков; `AllowAnyOrigin` вместе с `AllowCredentials` недопустим и вообще опасен. Preflight (`OPTIONS`) обрабатывает middleware CORS; порядок — после routing, до auth. CSRF: cookie отправляется браузером автоматически, поэтому изменяющие запросы с cookie-аутентификацией требуют antiforgery-токена и/или проверки Origin. `SameSite` — дополнительная защита, а не замена токену. Заголовки безопасности: HSTS, CSP для HTML-страниц и документации, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`. TLS терминируйте на доверенном прокси и настраивайте forwarded headers.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Явный allowlist CORS и заголовки безопасности',
                  code: 'builder.Services.AddCors(options =>\n{\n    options.AddPolicy("spa", policy => policy\n        .WithOrigins("https://app.example.com")\n        .WithMethods("GET", "POST", "PUT", "DELETE")\n        .WithHeaders("Authorization", "Content-Type", "X-CSRF-TOKEN")\n        .AllowCredentials());\n});\n\napp.UseCors("spa");\napp.Use(async (context, next) =>\n{\n    context.Response.Headers["X-Content-Type-Options"] = "nosniff";\n    context.Response.Headers["Referrer-Policy"] = "no-referrer";\n    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";\n    await next(context);\n});',
                },
                {
                  type: 'list',
                  items: [
                    '`AllowAnyOrigin` с `AllowCredentials` не работает и не должен использоваться; отражать любой Origin с credentials — уязвимость.',
                    'Antiforgery-токен выдавайте в отдельном cookie или endpoint и передавайте в заголовке; SameSite не заменяет его.',
                    'Проверяйте `Origin`/`Referer` у изменяющих запросов как дополнительный барьер, но не как единственную защиту.',
                    'HSTS с `includeSubDomains` и `preload` — долгосрочное обязательство; включайте после проверки всех поддоменов.',
                    'CSP нужен для HTML (Swagger UI, админка, письма), для JSON API он не даёт эффекта.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибка «reflect any origin with credentials» — фактически отключённая CORS-защита. CORS не защищает от прямых запросов с сервера и не заменяет авторизацию. HSTS действует только после первого HTTPS-ответа и запоминается браузером; убедитесь, что HTTPS действительно работает на всех поддоменах, прежде чем включать `includeSubDomains`.',
                },
              ],
            },
            {
              id: 'csharp-backend-l19-s2',
              title: 'Инъекции, mass assignment, SSRF и десериализация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'SQL-инъекции предотвращаются параметризацией (EF LINQ, `FromSqlInterpolated`, Dapper-параметры) и allowlist для имён и сортировок. Mass assignment: не привязывайте сущность к телу запроса; принимайте DTO только с разрешёнными полями и явно переносите их в домен. XSS в API не возникает, но возникает в письмах, HTML-отчётах и админке — экранируйте вывод и не стройте HTML конкатенацией. Path traversal: не используйте пользовательское имя файла как путь; храните файлы по сгенерированному имени вне webroot, проверяйте канонический путь. SSRF: любой пользовательский URL (вебхук, импорт, превью) — потенциальный доступ к внутренней сети и metadata-сервису; разрешайте только https и allowlist доменов, проверяйте IP после DNS-резолва, запрещайте редиректы или проверяйте каждый хоп, ограничивайте таймаут и размер ответа. XXE: не включайте DTD при разборе XML. Десериализация: не используйте `BinaryFormatter` и не включайте `TypeNameHandling` в Newtonsoft; `System.Text.Json` по умолчанию безопаснее.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка исходящего URL: схема, allowlist и адрес после DNS',
                  code: 'private static readonly HashSet<string> AllowedHosts =\n    new(StringComparer.OrdinalIgnoreCase) { "hooks.partner.example", "api.crm.example" };\n\npublic static async Task<Uri> ValidateOutboundUrlAsync(string url, CancellationToken ct)\n{\n    if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)\n        throw new ValidationException("URL должен быть абсолютным https-адресом");\n    if (!AllowedHosts.Contains(uri.Host))\n        throw new ValidationException("Домен не разрешён");\n\n    var addresses = await Dns.GetHostAddressesAsync(uri.Host, ct);\n    if (addresses.Length == 0 || addresses.Any(IsPrivateOrLoopback))\n        throw new ValidationException("Домен указывает на внутренний адрес");\n\n    return uri;\n}',
                },
                {
                  type: 'table',
                  head: ['Атака', 'Защита'],
                  rows: [
                    ['SQL-инъекция', 'Параметры и allowlist идентификаторов'],
                    ['Mass assignment', 'DTO и явный маппинг в домен'],
                    ['XSS', 'Экранирование вывода, CSP, не строить HTML из ввода'],
                    ['Path traversal', 'Сгенерированные имена, канонизация, хранение вне webroot'],
                    ['SSRF', 'Allowlist, проверка IP после DNS, запрет редиректов, таймауты'],
                    ['XXE', 'Отключить DTD при разборе XML'],
                    ['Небезопасная десериализация', '`System.Text.Json`, без полиморфного type'],
                    ['Загрузка файлов', 'Лимит размера, проверка содержимого, антивирус, отдельное хранилище'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Валидация входа и экранирование выхода — разные вещи: можно принять `<script>` в поле имени и безопасно отдать его в JSON, но нельзя вставить в HTML без кодирования. Проверка URL «на глаз» по строке (`StartsWith("https://")`) обходится через `https://allowed.com@evil.com` или DNS rebinding; проверяйте разобранный `Uri` и IP после резолва. Для вебхуков подписывайте и проверяйте подпись до обработки тела.',
                },
              ],
            },
            {
              id: 'csharp-backend-l19-s3',
              title: 'Rate limiting и защита от злоупотреблений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Rate limiting защищает от перебора, случайного шквала и злоупотреблений. В ASP.NET Core есть middleware `AddRateLimiter` с алгоритмами fixed window, sliding window, token bucket и concurrency limiter; политики применяются глобально, на группу или на эндпоинт (`RequireRateLimiting`). Ключ партиционирования — IP, пользователь, API-ключ или комбинация; IP за прокси берите из forwarded headers, которым доверяете. Отказ — 429 с `Retry-After`. Встроенный лимитер хранит состояние в памяти процесса, поэтому при нескольких репликах глобальный лимит нужно считать на gateway или в Redis либо мириться с приблизительностью. Логин, OTP и сброс пароля лимитируйте строже и по IP, и по аккаунту. Дополнительно ограничивайте размер тела, время выполнения запроса и размер ответа.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Лимит на логин по IP с ответом 429 и Retry-After',
                  code: 'builder.Services.AddRateLimiter(options =>\n{\n    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;\n    options.AddPolicy("login", context =>\n        RateLimitPartition.GetFixedWindowLimiter(\n            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",\n            factory: _ => new FixedWindowRateLimiterOptions\n            {\n                PermitLimit = 5,\n                Window = TimeSpan.FromMinutes(1),\n                QueueLimit = 0\n            }));\n\n    options.OnRejected = async (ctx, ct) =>\n    {\n        ctx.HttpContext.Response.Headers.RetryAfter = "60";\n        await ctx.HttpContext.Response.WriteAsJsonAsync(\n            new ProblemDetails { Status = 429, Title = "Слишком много попыток" }, ct);\n    };\n});\n\napp.UseRateLimiter();\naccounts.MapPost("/login", Login).RequireRateLimiting("login");',
                },
                {
                  type: 'list',
                  items: [
                    'Ограничивайте размер тела запроса: `MaxRequestBodySize` в Kestrel и лимит на конкретном эндпоинте.',
                    'Задавайте таймауты на выполнение запроса (`AddRequestTimeouts` и `UseRequestTimeouts`) и на внешние вызовы.',
                    'Ограничивайте размер страницы, глубину JSON и длину строк, иначе один запрос съест память.',
                    'Для загрузки файлов используйте отдельный лимит, потоковую запись и проверку содержимого.',
                    'Перед приложением ставьте WAF/CDN для распределённых атак; встроенный лимитер — не замена edge-защите.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не используйте встроенный лимитер как единственную защиту от распределённого DDoS: он на уровне процесса. Не партиционируйте по имени пользователя без IP: злоумышленник заблокирует чужие аккаунты. Не возвращайте разные ошибки для «нет такого пользователя» и «слишком много попыток» — это помогает перебору. Rate limiting не заменяет CAPTCHA или 2FA для чувствительных операций, а лишь снижает скорость атаки.',
                },
              ],
            },
            {
              id: 'csharp-backend-l19-s4',
              title: 'Секреты, Data Protection, аудит и supply chain',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Секреты не хранятся в репозитории, `appsettings` и образе. В production — переменные окружения от оркестратора или секрет-хранилище (Key Vault, Secrets Manager) с managed identity или workload identity; user secrets — только локально. Data Protection: ключи, которыми шифруются cookie, antiforgery-токены и токены подтверждения, должны быть общими для всех реплик и сохраняться между перезапусками, иначе сессии «слетают». Настройте `SetApplicationName` и персистентное хранилище ключей, а в production — их шифрование. Аудит: кто, что, когда и над каким ресурсом сделал; события неизменяемы, персональные данные минимизированы, срок хранения определён. Supply chain: проверяйте уязвимые пакеты, фиксируйте версии, используйте lock-файл, SAST/DAST и SBOM, обновляйте зависимости по графику.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Персистентные и общие ключи Data Protection',
                  code: 'builder.Services.AddDataProtection()\n    .SetApplicationName("orders-api")\n    .PersistKeysToFileSystem(new DirectoryInfo("/var/keys"))\n    .ProtectKeysWithCertificate(builder.Configuration["DataProtection:Thumbprint"]);',
                },
                {
                  type: 'terminal',
                  terminal: {
                    task: 'Проверьте зависимости проекта на известные уязвимости (включая транзитивные) и устаревшие пакеты.',
                    commands: [
                      {
                        instruction: 'Найдите уязвимые пакеты, включая транзитивные зависимости.',
                        acceptedPatterns: ['^dotnet\\s+list\\s+package\\s+--vulnerable\\s+--include-transitive$'],
                        output: 'The given project `Orders.Api` has the following vulnerable packages\n   [net10.0]:\n   Top-level Package   Requested   Resolved   Severity   Advisory URL\n   > Some.Package      1.2.0       1.2.0      High       https://example.invalid/advisory/1',
                      },
                      {
                        instruction: 'Покажите устаревшие пакеты.',
                        acceptedPatterns: ['^dotnet\\s+list\\s+package\\s+--outdated$'],
                        output: 'The given project `Orders.Api` has the following updates to its packages\n   [net10.0]:\n   Top-level Package   Requested   Resolved   Latest\n   > Some.Package      1.2.0       1.2.0      2.0.0',
                      },
                    ],
                    solution: 'dotnet list package --vulnerable --include-transitive\ndotnet list package --outdated',
                    hint: 'Команды работают в каталоге проекта или solution.',
                  },
                },
                {
                  type: 'note',
                  text: 'Потеря key ring инвалидирует все выданные cookie, antiforgery-токены и ссылки подтверждения — планируйте бэкап и ротацию ключей. Не логируйте секреты и персональные данные; в аудите храните идентификатор пользователя, а не его пароль или токен. `dotnet list package --vulnerable` смотрит по известным advisory-базам; это не заменяет анализ зависимостей и контроль того, что вы вообще подключаете.',
                },
              ],
            },
            {
              id: 'csharp-backend-l19-s5',
              title: 'Проверка: угроза и мера защиты',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какая мера защищает от каждой угрозы.',
                columns: ['CORS с allowlist', 'Antiforgery-токен', 'DTO вместо сущности', 'Rate limiting'],
                rows: [
                  { label: 'Запрос с вредоносного сайта от имени залогиненного пользователя по cookie', correct: ['Antiforgery-токен'] },
                  { label: 'Массовое назначение полей Status и Total из тела запроса', correct: ['DTO вместо сущности'] },
                  { label: 'Перебор паролей и OTP с одного IP', correct: ['Rate limiting'] },
                  { label: 'Чтение ответа API со стороннего origin в браузере', correct: ['CORS с allowlist'] },
                ],
                explanation:
                  'CSRF-запрос с cookie блокируется antiforgery-токеном (и проверкой Origin/SameSite как дополнительными мерами). Mass assignment предотвращается DTO с явным маппингом. Перебор ограничивает rate limiting. CORS с allowlist не даёт стороннему origin прочитать ответ в браузере, но не защищает от прямых серверных запросов.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l20',
          title: 'Криптография, ключи и доверие между сервисами',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l20-s1',
              title: 'Хеш, шифрование и кодирование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Кодирование (Base64, hex) обратимо и не даёт защиты. Хеш (SHA-256) — одностороннее преобразование для целостности и идентификаторов; для паролей нужны медленные KDF (PBKDF2, Argon2, bcrypt) с солью. Шифрование: симметричное (AES-GCM) для данных at rest и внутри системы, асимметричное (RSA, ECDSA) для подписей и обмена ключами. Подпись удостоверяет авторство и целостность и проверяется публичным ключом; MAC (HMAC) делает то же с общим секретом. TLS защищает транспорт, но не заменяет шифрование данных на диске и в БД. Ключи храните в KMS или секрет-хранилище, а не рядом с шифротекстом. Для случайности используйте `RandomNumberGenerator`, а не `Random`.',
                },
                {
                  type: 'table',
                  head: ['Цель', 'Примитив', 'Так делать нельзя'],
                  rows: [
                    ['Конфиденциальность данных в БД', 'AES-GCM с ключом из KMS', 'Base64 или XOR'],
                    ['Целостность сообщения с общим секретом', 'HMAC-SHA256', 'SHA-256 без ключа'],
                    ['Авторство и целостность между сторонами', 'Подпись ECDSA или RSA', 'Общий пароль'],
                    ['Пароли', 'PBKDF2, Argon2 с солью', 'SHA-256 или MD5'],
                    ['Токены и ключи', '`RandomNumberGenerator.GetBytes(32)`', '`Random` или `Guid.NewGuid()` как секрет'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Криптостойкая случайность и хеш целостности',
                  code: 'var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));\nvar digest = SHA256.HashData(Encoding.UTF8.GetBytes(payload));',
                },
                {
                  type: 'note',
                  text: 'Детерминированное шифрование (одинаковый шифротекст для одинакового входа) раскрывает равенство значений; для поиска по зашифрованным данным используйте blind index или отдельную колонку с ключом. Хеширование низкоэнтропийных данных (PIN, короткий пароль) без медленного KDF и соли — фактически отсутствие защиты. Не реализуйте собственные криптоалгоритмы и режимы.',
                },
              ],
            },
            {
              id: 'csharp-backend-l20-s2',
              title: 'AES-GCM и Data Protection API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'AES-GCM — аутентифицированное шифрование (AEAD): ключ 16, 24 или 32 байта, nonce 12 байт, tag 16 байт. Nonce должен быть уникальным для каждого шифрования под одним ключом; повтор nonce ломает и конфиденциальность, и целостность. Храните вместе nonce, tag и шифротекст, а ключ — отдельно (KMS или секрет-хранилище), с идентификатором версии ключа для ротации. Data Protection API — правильный инструмент для короткоживущих токенов, cookie и antiforgery: он управляет ключами, ротацией и purpose-строками (доменным разделением). `IDataProtector.CreateProtector("Orders.ShippingAddress")` не даст расшифровать данные, созданные другим purpose. Для шифрования полей БД на длительный срок Data Protection тоже применим, но ключи должны быть защищены и доступны приложению; для строгих требований используйте KMS и конвертное шифрование.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'AES-GCM: nonce и tag сохраняются вместе с шифротекстом',
                  code: 'public static byte[] Encrypt(ReadOnlySpan<byte> plaintext, ReadOnlySpan<byte> key)\n{\n    var nonce = RandomNumberGenerator.GetBytes(AesGcm.NonceByteSizes.MaxSize);\n    var ciphertext = new byte[plaintext.Length];\n    var tag = new byte[AesGcm.TagByteSizes.MaxSize];\n    using var aes = new AesGcm(key, tag.Length);\n    aes.Encrypt(nonce, plaintext, ciphertext, tag);\n\n    var result = new byte[nonce.Length + tag.Length + ciphertext.Length];\n    nonce.CopyTo(result);\n    tag.CopyTo(result.AsSpan(nonce.Length));\n    ciphertext.CopyTo(result.AsSpan(nonce.Length + tag.Length));\n    return result;\n}',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Data Protection с purpose-строкой и общим key ring',
                  code: 'builder.Services.AddDataProtection()\n    .SetApplicationName("orders-api")\n    .PersistKeysToDbContext<KeyDbContext>();\n\npublic sealed class ShippingAddressProtector(IDataProtectionProvider provider)\n{\n    private readonly IDataProtector _protector =\n        provider.CreateProtector("Orders.ShippingAddress.v1");\n\n    public string Protect(string value) => _protector.Protect(value);\n    public string Unprotect(string value) => _protector.Unprotect(value);\n}',
                },
                {
                  type: 'note',
                  text: 'Никогда не переиспользуйте nonce и не делайте его константой. При смене purpose старые данные перестанут расшифровываться — версионируйте purpose и предусмотрите миграцию. Data Protection не является HSM: ключи доступны приложению в памяти. Если ключи потеряны, зашифрованные данные не восстановить — делайте бэкап key ring и проверяйте восстановление. `PersistKeysToDbContext` требует пакет `Microsoft.AspNetCore.DataProtection.EntityFrameworkCore` и `DbSet<DataProtectionKey>`.',
                },
              ],
            },
            {
              id: 'csharp-backend-l20-s3',
              title: 'Подписанные вебхуки и mTLS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Исходящие вебхуки подписывайте: HMAC-SHA256 по строке «timestamp + "." + сырое тело» с общим секретом; получатель пересчитывает подпись по сырым байтам (не по пересобранному JSON), сравнивает за постоянное время (`CryptographicOperations.FixedTimeEquals`) и проверяет, что timestamp в пределах окна, например 5 минут, — это защищает от replay. Для ротации используйте несколько активных секретов и идентификатор ключа в заголовке. Входящие вебхуки проверяйте до разбора тела. mTLS: аутентификация клиента по сертификату (`AddCertificate`), проверка цепочки, отзыва и разрешённых отпечатков; в Kubernetes TLS часто терминируется на ingress, тогда клиентский сертификат передаётся в заголовке, которому можно доверять только от вашего прокси. Межсервисное доверие строится на mTLS, JWT client credentials или workload identity, а не на «внутренней сети».',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка подписи вебхука по сырому телу и временному окну',
                  code: 'public static bool VerifySignature(\n    string secret, string timestamp, string signatureHex, ReadOnlySpan<byte> rawBody)\n{\n    if (!long.TryParse(timestamp, out var unix)) return false;\n    var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();\n    if (Math.Abs(now - unix) > 300) return false;\n\n    var payload = Encoding.UTF8.GetBytes($"{timestamp}.");\n    var expected = HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret),\n        payload.Concat(rawBody.ToArray()).ToArray());\n    var actual = Convert.FromHexString(signatureHex);\n\n    return CryptographicOperations.FixedTimeEquals(expected, actual);\n}',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Аутентификация по клиентскому сертификату',
                  code: 'builder.Services\n    .AddAuthentication(CertificateAuthenticationDefaults.AuthenticationScheme)\n    .AddCertificate(options =>\n    {\n        options.AllowedCertificateTypes = CertificateTypes.Chained;\n        options.RevocationMode = X509RevocationMode.Online;\n        options.Events = new CertificateAuthenticationEvents\n        {\n            OnCertificateValidated = ctx =>\n            {\n                var claims = new[]\n                {\n                    new Claim(ClaimTypes.NameIdentifier, ctx.ClientCertificate.Subject,\n                        ClaimValueTypes.String, ctx.Options.ClaimsIssuer)\n                };\n                ctx.Principal = new ClaimsPrincipal(\n                    new ClaimsIdentity(claims, ctx.Scheme.Name));\n                ctx.Success();\n                return Task.CompletedTask;\n            }\n        };\n    });',
                },
                {
                  type: 'note',
                  text: 'Сравнивайте подписи только через `FixedTimeEquals`: обычное сравнение массивов уязвимо к timing-атаке. Не разбирайте тело до проверки подписи и не доверяйте `Content-Type`. Для входящих вебхуков проверяйте не только подпись, но и идентификатор события (идемпотентность). Отзыв сертификата (CRL/OCSP) может быть недоступен — заранее решите, как обрабатывать эту ошибку: fail closed для критичных сервисов.',
                },
              ],
            },
            {
              id: 'csharp-backend-l20-s4',
              title: 'Секреты и их ротация в production',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Production-секреты приходят из защищённого хранилища: Azure Key Vault, AWS Secrets Manager, HashiCorp Vault, Kubernetes Secrets с шифрованием etcd и RBAC или переменные окружения от оркестратора. Приложение получает их через провайдер конфигурации или SDK, а аутентифицируется в хранилище через managed identity или workload identity, а не статическим ключом. Ротация: сгенерировать новую версию секрета, положить в хранилище, обеспечить период, когда валидны обе версии (для подписей и ключей), перезапустить или перечитать конфигурацию, затем отозвать старую. Для строк подключения с паролем ротация сложнее из-за пула соединений: лучше использовать passwordless-аутентификацию, если провайдер поддерживает. Секреты не должны попадать в логи, трейсы, сообщения об ошибках и CI-логи; в CI используйте OIDC-федерацию вместо долгоживущих токенов.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Валидация секретов при старте: ошибка конфигурации валит деплой',
                  code: 'builder.Services\n    .AddOptions<JwtOptions>()\n    .BindConfiguration("Jwt")\n    .ValidateDataAnnotations()\n    .ValidateOnStart();\n\npublic sealed class JwtOptions\n{\n    [Required] public string Issuer { get; init; } = string.Empty;\n    [Required, MinLength(32)] public string SigningKey { get; init; } = string.Empty;\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Сгенерируйте новую версию секрета и сохраните её в хранилище.',
                    'Обеспечьте период перекрытия: для ключей подписи — два активных ключа, для паролей — возможность входа со старым и новым.',
                    'Задеплойте или перечитайте конфигурацию; проверьте, что приложение использует новую версию.',
                    'Убедитесь по метрикам и логам, что старые credentials больше не используются.',
                    'Отзовите старую версию и зафиксируйте ротацию в аудите.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Переменные окружения процесса видны в `/proc` и в диагностических дампах — не считайте их идеальным хранилищем. Kubernetes Secret в etcd по умолчанию не зашифрован без дополнительной настройки. Ротация без периода перекрытия ломает работающие сервисы: для JWT это означает, что старые токены перестанут проверяться, для паролей БД — ошибки подключения. Планируйте ротацию как обычный релиз с проверкой.',
                },
              ],
            },
            {
              id: 'csharp-backend-l20-s5',
              title: 'Проверка: nonce в AES-GCM',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какое требование к nonce в AES-GCM верно?',
                options: [
                  { id: 'a', text: 'Достаточно 16 случайных байт, выбранных один раз на приложение' },
                  { id: 'b', text: 'Nonce должен быть уникальным для каждого шифрования под одним и тем же ключом' },
                  { id: 'c', text: 'Nonce может быть константой, выведенной из пароля пользователя' },
                  { id: 'd', text: 'Nonce можно переиспользовать, если ключ имеет длину 256 бит' },
                ],
                correct: ['b'],
                explanation:
                  'В AES-GCM повтор nonce при одном ключе катастрофичен: раскрывается XOR открытых текстов и появляется возможность подделки тега. Nonce генерируют случайно (12 байт) для каждого сообщения; при большом объёме сообщений используют детерминированные счётчики или переключают ключ. Длина ключа не спасает от повтора nonce.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csharp-dotnet-backend-m5',
      title: 'Фоновая работа, сообщения, устойчивость, кэш и HTTP-клиенты',
      lessons: [
        {
          id: 'csharp-backend-l21',
          title: 'Фоновые сервисы и планировщик',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l21-s1',
              title: 'IHostedService и BackgroundService',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Hosted service запускается хостом до того, как Kestrel начнёт принимать запросы, и останавливается при завершении приложения. `IHostedService` даёт `StartAsync` и `StopAsync`; `BackgroundService` добавляет `ExecuteAsync`, который выполняется, пока не отменён токен остановки. `StartAsync` должен быстро возвращать управление: долгую работу делайте в `ExecuteAsync`. Необработанное исключение из `ExecuteAsync` по умолчанию останавливает хост (`BackgroundServiceExceptionBehavior.StopHost`) — это осознанный fail-fast, но чаще фоновый цикл должен ловить ошибки, логировать их и продолжать. При остановке хост ждёт завершения `ExecuteAsync` и `StopAsync` в пределах `HostOptions.ShutdownTimeout`; не игнорируйте токен остановки, иначе pod будет убит по SIGKILL с потерей работы.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Фоновый диспетчер с PeriodicTimer, scope и обработкой ошибок',
                  code: 'public sealed class OutboxDispatcher(\n    IServiceScopeFactory scopes,\n    TimeProvider time,\n    ILogger<OutboxDispatcher> logger) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(5), time);\n        while (await timer.WaitForNextTickAsync(stoppingToken))\n        {\n            try\n            {\n                await using var scope = scopes.CreateAsyncScope();\n                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n                await DispatchBatchAsync(db, stoppingToken);\n            }\n            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)\n            {\n                break;\n            }\n            catch (Exception ex)\n            {\n                logger.LogError(ex, "Outbox dispatch failed; retry on next tick");\n            }\n        }\n    }\n}\n\nbuilder.Services.AddHostedService<OutboxDispatcher>();',
                },
                {
                  type: 'table',
                  head: ['Тип', 'Что даёт', 'Когда'],
                  rows: [
                    ['`IHostedService`', '`StartAsync` и `StopAsync`', 'Разовая инициализация, ручной запуск задач'],
                    ['`BackgroundService`', '`ExecuteAsync` и токен остановки', 'Долгоживущий цикл, очереди, поллеры'],
                    ['`PeriodicTimer`', 'Тики без накопления и перекрытия', 'Периодическая работа внутри `BackgroundService`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не блокируйте `StartAsync` — хост не начнёт обслуживать запросы, пока он не завершится. Не используйте `Task.Run` внутри `ExecuteAsync` для «фонового» цикла без ожидания: вы потеряете контроль над остановкой и исключениями. Логируйте ошибки фоновой работы с контекстом и считайте метрики — иначе сбой останется незамеченным до жалоб.',
                },
              ],
            },
            {
              id: 'csharp-backend-l21-s2',
              title: 'Scopes и DbContext в фоновых сервисах',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Hosted service регистрируется как singleton, поэтому scoped-зависимости (DbContext, репозитории) внедрять в его конструктор нельзя — получите captive dependency. На каждую единицу работы создавайте scope через `IServiceScopeFactory.CreateAsyncScope()` и берите сервисы из него. Альтернатива для коротких операций — `IDbContextFactory<T>` (`AddDbContextFactory` или `AddPooledDbContextFactory`): создаёт контекст на операцию и не требует ручного scope. Внутри одной итерации не запускайте параллельные операции с одним DbContext. Ошибку обработки одного сообщения ловите локально, чтобы цикл продолжал работать; решение «упасть или продолжить» должно быть явным.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'DbContextFactory и TimeProvider в фоновом воркере',
                  code: 'public sealed class OrderExpiryWorker(\n    IDbContextFactory<AppDbContext> dbFactory,\n    TimeProvider time,\n    ILogger<OrderExpiryWorker> logger) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        while (!stoppingToken.IsCancellationRequested)\n        {\n            try\n            {\n                await using var db = await dbFactory.CreateDbContextAsync(stoppingToken);\n                var now = time.GetUtcNow();\n                await db.Orders\n                    .Where(o => o.Status == OrderStatus.AwaitingPayment\n                                && o.PaymentDeadline < now)\n                    .ExecuteUpdateAsync(s =>\n                        s.SetProperty(o => o.Status, OrderStatus.Cancelled), stoppingToken);\n            }\n            catch (Exception ex) when (ex is not OperationCanceledException)\n            {\n                logger.LogError(ex, "Order expiry sweep failed");\n            }\n\n            await Task.Delay(TimeSpan.FromMinutes(1), time, stoppingToken);\n        }\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Hosted service — singleton; все scoped-зависимости получайте внутри scope или через фабрику.',
                    'Создавайте scope на единицу работы (сообщение, пачка, тик), а не на всё время жизни воркера.',
                    'Не используйте один DbContext в параллельных задачах: он не потокобезопасен.',
                    'Ловите ошибку на уровне элемента, чтобы один «ядовитый» элемент не останавливал весь цикл.',
                    'Проверяйте токен остановки в долгих операциях и между итерациями.',
                  ],
                },
                {
                  type: 'note',
                  text: '`BackgroundServiceExceptionBehavior.StopHost` — значение по умолчанию: необработанное исключение из `ExecuteAsync` останавливает всё приложение. Если вам нужен fail-fast, не глотайте исключение; если нет — ловите и логируйте. `Ignore` оставляет хост работать, но цикл при этом завершится, и вы получите «тихо умерший» воркер — поэтому мониторьте признак жизни (метрика времени последней успешной итерации).',
                },
              ],
            },
            {
              id: 'csharp-backend-l21-s3',
              title: 'Расписание: PeriodicTimer, TimeProvider и лидерство',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Для периодических задач используйте `PeriodicTimer`: он не накапливает пропущенные тики и поддерживает `TimeProvider` для тестируемости. Цикл `while (await timer.WaitForNextTickAsync(ct))` ждёт завершения предыдущей итерации — перекрытия не будет. `Task.Delay` в цикле дрейфует, а при долгой итерации даёт смещение. Календарные расписания (cron) требуют библиотеки вроде Quartz.NET или Hangfire с хранилищем задач; для простых интервалов они избыточны. В кластере несколько реплик запустят задачу одновременно: либо сделайте её идемпотентной и распределённой по партициям, либо используйте лидер-элекшн (Lease в Kubernetes, advisory lock в PostgreSQL, распределённая блокировка в Redis). Периодический таймер не переживает рестарт — расписание после перезапуска сдвинется.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Расписание с TimeProvider и точкой для распределённой блокировки',
                  code: 'public sealed class ReportScheduler(\n    TimeProvider time, IServiceScopeFactory scopes) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        using var timer = new PeriodicTimer(TimeSpan.FromHours(1), time);\n        while (await timer.WaitForNextTickAsync(stoppingToken))\n        {\n            // В кластере: сначала попытаться взять distributed lock или lease\n            await using var scope = scopes.CreateAsyncScope();\n            var reports = scope.ServiceProvider.GetRequiredService<ReportService>();\n            await reports.BuildHourlyAsync(stoppingToken);\n        }\n    }\n}',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Поведение', 'Когда'],
                  rows: [
                    ['`PeriodicTimer`', 'Интервал после завершения предыдущей итерации, без перекрытия', 'Большинство периодических задач'],
                    ['`Task.Delay` в цикле', 'Дрейф, легко получить перекрытие', 'Простые прототипы'],
                    ['Cron-библиотека', 'Календарное расписание, хранение задач', '«Каждый день в 03:00», повторы, история запусков'],
                    ['Leader election или lock', 'Задачу выполняет одна реплика', 'Работа, которую нельзя дублировать'],
                  ],
                },
                {
                  type: 'note',
                  text: '`TimeProvider` подменяется в тестах (`FakeTimeProvider`), поэтому не используйте `DateTime.UtcNow` и `Task.Delay` без него в коде, который хотите детерминированно тестировать. Расписание «в полночь по Москве» зависит от часового пояса и перехода на летнее время — храните расписание в явном виде и проверяйте поведение на границах суток. Задача, выполняемая дольше интервала, при `PeriodicTimer` просто отложит следующий тик, а не запустится параллельно.',
                },
              ],
            },
            {
              id: 'csharp-backend-l21-s4',
              title: 'Очереди в процессе: Channel и дренаж',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`System.Threading.Channels` — асинхронная очередь в процессе. Producer пишет (`WriteAsync` или `TryWrite`), consumer читает (`ReadAllAsync`); очередь может быть ограниченной (backpressure: продюсер ждёт или получает отказ) или неограниченной (риск роста памяти). `BoundedChannelOptions` задаёт `Capacity` и `FullMode` (Wait, DropOldest, DropWrite, DropNewest), а `SingleReader` и `SingleWriter` позволяют оптимизации. Типичная связка: HTTP-запрос кладёт задачу в канал и быстро отвечает, а `BackgroundService` разбирает её батчами. In-process очередь не переживает рестарт и не даёт гарантий доставки: для критичных данных нужен outbox или брокер. Дренаж при остановке: перестаньте принимать новое (`Writer.Complete()`), дождитесь обработки или сохраните остаток.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Ограниченный канал и воркер-потребитель',
                  code: 'public sealed class EmailQueue\n{\n    private readonly Channel<EmailMessage> _channel =\n        Channel.CreateBounded<EmailMessage>(new BoundedChannelOptions(1000)\n        {\n            FullMode = BoundedChannelFullMode.Wait,\n            SingleReader = true\n        });\n\n    public ValueTask EnqueueAsync(EmailMessage message, CancellationToken ct) =>\n        _channel.Writer.WriteAsync(message, ct);\n\n    public IAsyncEnumerable<EmailMessage> ReadAllAsync(CancellationToken ct) =>\n        _channel.Reader.ReadAllAsync(ct);\n}\n\npublic sealed class EmailSenderWorker(EmailQueue queue, IEmailSender sender) : BackgroundService\n{\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        await foreach (var message in queue.ReadAllAsync(stoppingToken))\n        {\n            try { await sender.SendAsync(message, stoppingToken); }\n            catch (Exception ex) { /* лог и повтор или запись в outbox */ }\n        }\n    }\n}\n\nbuilder.Services.AddSingleton<EmailQueue>();\nbuilder.Services.AddHostedService<EmailSenderWorker>();',
                },
                {
                  type: 'list',
                  items: [
                    'In-process очередь уместна, когда важна задержка ответа, а потеря задачи при рестарте допустима.',
                    'Брокер или outbox нужны, когда требуется долговечность, ретраи, порядок, межсервисная доставка или replay.',
                    'Ограниченная очередь даёт backpressure; неограниченная без метрик — путь к OOM.',
                    'Следите за длиной очереди и возрастом самого старого элемента; при остановке дренируйте очередь.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не используйте `Channel.CreateUnbounded` без ограничения: медленный consumer приведёт к OutOfMemory. Fire-and-forget через `Task.Run` в обработчике запроса — тот же антипаттерн: задача теряется при рестарте, а исключение никто не увидит. Если работа критична (оплата, письмо с подтверждением), пишите её в outbox в транзакции и обрабатывайте фоновым диспетчером.',
                },
              ],
            },
            {
              id: 'csharp-backend-l21-s5',
              title: 'Проверка: утверждения о BackgroundService',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про `BackgroundService`?',
                options: [
                  { id: 'a', text: 'Регистрируется как singleton и живёт всё время работы приложения' },
                  { id: 'b', text: 'Можно внедрить scoped `DbContext` в его конструктор' },
                  { id: 'c', text: 'Необработанное исключение из `ExecuteAsync` по умолчанию останавливает хост' },
                  { id: 'd', text: '`StopAsync` получает токен остановки, и воркер должен уложиться в `ShutdownTimeout`' },
                  { id: 'e', text: '`ExecuteAsync` гарантированно выполняется на отдельном выделенном потоке ОС' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  '`BackgroundService` — singleton, поэтому scoped-зависимости в конструкторе стали бы captive; их получают через scope или `IDbContextFactory`. По умолчанию необработанное исключение из `ExecuteAsync` останавливает хост (`StopHost`). При остановке хост ждёт завершения `ExecuteAsync`/`StopAsync` в пределах `ShutdownTimeout`. Отдельный выделенный поток ОС не гарантируется: продолжения выполняются на потоках пула.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l22',
          title: 'Надёжная доставка: outbox, inbox и идемпотентность',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l22-s1',
              title: 'Семантика доставки и идемпотентность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'У доставки сообщений три полезные семантики: at-most-once (не повторяем — можно потерять), at-least-once (повторяем — возможны дубли) и «exactly-once», которая на практике означает at-least-once доставку плюс идемпотентную обработку или дедупликацию. Exactly-once delivery в распределённой системе с ненадёжной сетью недостижима; достижимо exactly-once processing: сообщение может прийти дважды, но эффект применяется один раз. Идемпотентность обеспечивается ключом (id сообщения, ключ идемпотентности команды), таблицей обработанных сообщений с уникальным индексом или естественной идемпотентностью операции (`UPDATE ... WHERE status = ...`). Порядок гарантируется только в пределах партиции или ключа; глобального порядка нет. Выбирайте семантику для каждого сообщения: платёж требует идемпотентности, метрика может допустить дубль.',
                },
                {
                  type: 'mermaid',
                  caption: 'Outbox и inbox: сообщение может прийти дважды, эффект — один раз',
                  code: 'flowchart LR\n  A["Транзакция: заказ и строка outbox"] --> B["Диспетчер читает outbox"]\n  B --> C["Публикация в брокер"]\n  C --> D["Брокер доставляет консьюмеру"]\n  D --> E{"MessageId уже в inbox?"}\n  E -->|"да"| F["Подтвердить и выйти"]\n  E -->|"нет"| G["Обработать и записать inbox в той же транзакции"]',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Идемпотентный консьюмер с таблицей обработанных сообщений',
                  code: 'public async Task HandleAsync(OrderPaid message, CancellationToken ct)\n{\n    await using var tx = await db.Database.BeginTransactionAsync(ct);\n\n    if (await db.ProcessedMessages.AnyAsync(m => m.MessageId == message.Id, ct))\n        return;   // уже обработано\n\n    db.ProcessedMessages.Add(new ProcessedMessage\n    {\n        MessageId = message.Id,\n        ProcessedAt = time.GetUtcNow()\n    });\n\n    var order = await db.Orders.SingleAsync(o => o.Id == message.OrderId, ct);\n    order.MarkPaid();\n\n    try\n    {\n        await db.SaveChangesAsync(ct);\n        await tx.CommitAsync(ct);\n    }\n    catch (DbUpdateException ex) when (IsUniqueViolation(ex))\n    {\n        // параллельный дубль уже вставил MessageId — просто игнорируем\n    }\n}',
                },
                {
                  type: 'table',
                  head: ['Гарантия', 'Механизм', 'Цена'],
                  rows: [
                    ['At-most-once', 'Отправить и не повторять', 'Потеря при сбое'],
                    ['At-least-once', 'Повторять до подтверждения', 'Дубли у потребителя'],
                    ['Exactly-once processing', 'At-least-once плюс идемпотентность или дедупликация', 'Таблица или ключ, TTL дедупликации'],
                    ['Порядок по ключу', 'Партиционирование по ключу', 'Глобального порядка нет'],
                  ],
                },
                {
                  type: 'note',
                  text: '«Exactly-once» в документации брокеров обычно означает обработку с транзакциями брокера или дедупликацией, а не магию. Ключ идемпотентности должен быть стабильным при повторе: не генерируйте новый id на каждой попытке. Дедупликация хранит id ограниченное время; выбирайте окно больше максимального времени жизни и числа повторов сообщения.',
                },
              ],
            },
            {
              id: 'csharp-backend-l22-s2',
              title: 'Transactional outbox',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Проблема dual write: сохранить заказ в БД и опубликовать событие в брокер — две системы, и атомарно это сделать нельзя. Transactional outbox решает так: в той же транзакции, что и изменение бизнес-данных, пишется строка outbox (тип, payload, заголовки, `CreatedAt`, `Attempts`, `NextAttemptAt`, `ProcessedAt`). Фоновый диспетчер читает неопубликованные строки, публикует их и помечает опубликованными. Гарантия — at-least-once: если процесс упал после публикации, но до пометки, сообщение уйдёт повторно, и это нормально при идемпотентном потребителе. Несколько диспетчеров требуют блокировки строк (`FOR UPDATE SKIP LOCKED` в PostgreSQL, `UPDLOCK` и `READPAST` в SQL Server) или одного лидера. Outbox не заменяет брокер, а делает запись в БД и постановку в очередь согласованными.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Изменение заказа и outbox в одной транзакции',
                  code: 'await using var tx = await db.Database.BeginTransactionAsync(ct);\norder.Confirm();\ndb.Outbox.Add(OutboxMessage.From(new OrderConfirmed(order.Id, order.Total), now));\nawait db.SaveChangesAsync(ct);\nawait tx.CommitAsync(ct);',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Строка outbox с сериализованным сообщением',
                  code: 'public sealed class OutboxMessage\n{\n    public long Id { get; set; }\n    public string Type { get; set; } = string.Empty;\n    public string Payload { get; set; } = string.Empty;\n    public DateTimeOffset CreatedAt { get; set; }\n    public DateTimeOffset NextAttemptAt { get; set; }\n    public DateTimeOffset? ProcessedAt { get; set; }\n    public int Attempts { get; set; }\n    public string? Error { get; set; }\n\n    public static OutboxMessage From<T>(T message, DateTimeOffset now) => new()\n    {\n        Type = typeof(T).FullName!,\n        Payload = JsonSerializer.Serialize(message),\n        CreatedAt = now,\n        NextAttemptAt = now\n    };\n}',
                },
                {
                  type: 'note',
                  text: 'Outbox нужно класть в ту же БД и ту же транзакцию, что и бизнес-изменение; если вы пишете outbox в отдельный DbContext или после коммита, гарантия исчезает. Не публикуйте сообщение внутри транзакции до коммита: подписчик может увидеть событие о данных, которых ещё нет. Схему payload версионируйте: потребители могут быть старее издателя.',
                },
              ],
            },
            {
              id: 'csharp-backend-l22-s3',
              title: 'Retry, backoff, DLQ и poison messages',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Повторные попытки должны быть ограничены и разделены задержкой: экспоненциальный backoff с джиттером (случайной добавкой) предотвращает синхронные «штормы» повторов. Различайте временные ошибки (таймаут, недоступность, 503) и постоянные (невалидный payload, нарушение бизнес-правила): вторые бессмысленно повторять, их отправляют в dead-letter queue (DLQ) или помечают как poison. После исчерпания попыток сообщение уходит в DLQ с причиной, а метрика и алерт по размеру и возрасту DLQ обязательны — иначе ошибки копятся незаметно. Повторная обработка должна быть идемпотентной. Порядок и ретраи конфликтуют: повтор одного сообщения блокирует следующие в партиции, поэтому используйте per-key очереди или выносите проблемные сообщения.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Экспоненциальная задержка с джиттером и перевод в DLQ',
                  code: 'private static TimeSpan NextDelay(int attempt)\n{\n    var exponential = TimeSpan.FromSeconds(Math.Min(300, Math.Pow(2, attempt)));\n    var jitter = TimeSpan.FromMilliseconds(Random.Shared.Next(0, 1000));\n    return exponential + jitter;\n}\n\ntry\n{\n    await PublishAsync(message, ct);\n}\ncatch (Exception ex)\n{\n    message.Attempts++;\n    message.Error = ex.Message;\n    if (message.Attempts >= 8)\n        await MoveToDeadLetterAsync(message, ct);\n    else\n        message.NextAttemptAt = time.GetUtcNow() + NextDelay(message.Attempts);\n    await db.SaveChangesAsync(ct);\n}',
                },
                {
                  type: 'table',
                  head: ['Тип ошибки', 'Повторять?', 'Действие'],
                  rows: [
                    ['Таймаут, недоступность', 'Да, с backoff', 'Повтор, при необходимости circuit breaker'],
                    ['Невалидный payload', 'Нет', 'DLQ и алерт, исправить издателя'],
                    ['Нарушение бизнес-правила', 'Нет', 'DLQ или лог, ручной разбор'],
                    ['Конфликт версий', 'Да, после перечитывания', 'Повтор с актуальными данными'],
                    ['Ошибка аутентификации', 'Нет', 'Алерт, проверить секреты'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Бесконечные повторы блокируют партицию и скрывают проблему. DLQ должна быть наблюдаемой и иметь процедуру повторного запуска (redrive) после исправления. Джиттер обязателен: без него все потребители повторяют одновременно и усиливают перегрузку. Не логируйте payload целиком, если в нём персональные данные.',
                },
              ],
            },
            {
              id: 'csharp-backend-l22-s4',
              title: 'Реализация диспетчера outbox',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Диспетчер outbox — обычный `BackgroundService`: раз в несколько секунд берёт пачку неопубликованных сообщений с `NextAttemptAt <= now`, сортирует по `Id` и `CreatedAt`, публикует каждое и обновляет строку. Транзакция на пачку и длинная блокировка строк — плохо; лучше короткие операции и блокировка на уровне строки при выборке. После успешной публикации ставьте `ProcessedAt`, при ошибке увеличивайте `Attempts` и откладывайте `NextAttemptAt`; после лимита — dead-letter. Падение между публикацией и сохранением метки даёт дубль — потребитель обязан быть идемпотентным. Метрики: возраст самого старого неопубликованного сообщения (outbox lag), число ошибок публикации, размер DLQ. Альтернатива — CDC (чтение журнала транзакций через инструмент вроде Debezium) или транзакционная публикация, если брокер поддерживает её вместе с БД.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Диспетчер: пачка сообщений, публикация, обновление статусов',
                  code: 'protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n{\n    using var timer = new PeriodicTimer(TimeSpan.FromSeconds(2), time);\n    while (await timer.WaitForNextTickAsync(stoppingToken))\n    {\n        await using var scope = scopes.CreateAsyncScope();\n        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n        var publisher = scope.ServiceProvider.GetRequiredService<IMessagePublisher>();\n        var now = time.GetUtcNow();\n\n        var batch = await db.Outbox\n            .Where(m => m.ProcessedAt == null && m.NextAttemptAt <= now)\n            .OrderBy(m => m.Id)\n            .Take(50)\n            .ToListAsync(stoppingToken);\n\n        foreach (var message in batch)\n        {\n            try\n            {\n                await publisher.PublishAsync(message.Type, message.Payload, stoppingToken);\n                message.ProcessedAt = now;\n            }\n            catch (Exception ex)\n            {\n                message.Attempts++;\n                message.Error = ex.Message;\n                message.NextAttemptAt = now + NextDelay(message.Attempts);\n            }\n        }\n\n        await db.SaveChangesAsync(stoppingToken);\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Публикуйте сообщение и только потом помечайте строку опубликованной; обратный порядок теряет сообщения.',
                    'При нескольких диспетчерах блокируйте строки при выборке или оставляйте одного лидера.',
                    'Чистите опубликованные строки по retention-политике, но храните достаточно для аудита и повторной отправки.',
                    'Следите за outbox lag: рост возраста старейшего сообщения — первый сигнал сбоя публикации.',
                    'Тестируйте сценарий «опубликовано, но не помечено» — потребитель должен выдержать дубль.',
                  ],
                },
                {
                  type: 'note',
                  text: 'В упрощённом варианте несколько реплик могут взять одну пачку и опубликовать дубль — для идемпотентного потребителя это допустимо, но лучше использовать `FOR UPDATE SKIP LOCKED` или одного лидера. Если упадёте после публикации до `SaveChanges`, сообщение уйдёт повторно — это ожидаемая at-least-once. Не удаляйте outbox-строки сразу после публикации: они нужны для аудита и повторной отправки.',
                },
              ],
            },
            {
              id: 'csharp-backend-l22-s5',
              title: 'Проверка: путь сообщения через outbox',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги доставки события через transactional outbox.',
                items: [
                  'В одной транзакции сохранить изменение агрегата и строку outbox',
                  'Закоммитить транзакцию',
                  'Фоновый диспетчер забирает неопубликованные строки',
                  'Публикует сообщение в брокер',
                  'Помечает строку опубликованной',
                  'Консьюмер проверяет inbox и обрабатывает сообщение идемпотентно',
                ],
                correct: [
                  'В одной транзакции сохранить изменение агрегата и строку outbox',
                  'Закоммитить транзакцию',
                  'Фоновый диспетчер забирает неопубликованные строки',
                  'Публикует сообщение в брокер',
                  'Помечает строку опубликованной',
                  'Консьюмер проверяет inbox и обрабатывает сообщение идемпотентно',
                ],
                explanation:
                  'Изменение данных и строка outbox фиксируются атомарно. После коммита диспетчер публикует сообщение и помечает строку. Если сбой произойдёт между публикацией и пометкой, сообщение уйдёт повторно; консьюмер сверяется с inbox (таблицей обработанных id) и применяет эффект один раз.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l23',
          title: 'Устойчивость: таймауты, ретраи и circuit breaker',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l23-s1',
              title: 'Таймауты и отмена операций',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Каждый сетевой вызов должен иметь таймаут и поддерживать отмену. В ASP.NET Core `CancellationToken` из запроса отменяется при обрыве соединения клиентом; для внешних вызовов комбинируйте его с таймаутом через `CancellationTokenSource.CreateLinkedTokenSource` и `CancelAfter`. У `HttpClient` есть `Timeout` (по умолчанию 100 секунд), у `DbCommand` — `CommandTimeout`; для gRPC — deadline. Различайте таймаут и отмену пользователем: `TaskCanceledException` может означать и то и другое, проверяйте, был ли отменён исходный токен. Таймаут должен быть меньше таймаута вызывающей стороны, иначе внешний вызов переживёт запрос и потратит ресурсы впустую. Для записи критичных данных не используйте токен обрыва клиента как единственную защиту: операция должна быть доведена до конца или откачена явно.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Таймаут попытки, связанный с отменой запроса',
                  code: 'using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);\ntimeout.CancelAfter(TimeSpan.FromSeconds(2));\n\ntry\n{\n    var response = await _client.GetAsync(url, timeout.Token);\n    response.EnsureSuccessStatusCode();\n}\ncatch (OperationCanceledException) when (!ct.IsCancellationRequested)\n{\n    // истёк наш таймаут, а не отменил клиент\n    return Results.Problem(statusCode: 504, title: "Внешний сервис не ответил вовремя");\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Таймаут на каждом хопе и общий бюджет времени на сценарий.',
                    '`CommandTimeout` для БД и таймаут для внешнего HTTP-вызова — разные настройки.',
                    'Пробрасывайте оставшийся бюджет вниз по цепочке вызовов, а не назначайте полный таймаут на каждом уровне.',
                    'Не используйте `Task.WhenAny` с `Task.Delay` для таймаута: исходная операция продолжит работать.',
                    'Для потокового чтения тела ответа нужен отдельный таймаут и отмена.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не устанавливайте `HttpClient.Timeout = Timeout.InfiniteTimeSpan` без собственного таймаута: зависший вызов будет висеть бесконечно. В цепочке вызовов пробрасывайте оставшийся бюджет времени, иначе каждый уровень будет ждать свой полный таймаут и суммарная задержка превысит SLO. При отмене клиентом не выполняйте дорогую компенсирующую операцию в том же запросе — поручите её фоновой обработке.',
                },
              ],
            },
            {
              id: 'csharp-backend-l23-s2',
              title: 'Retry с backoff и jitter',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Повторять имеет смысл только временные ошибки и только идемпотентные операции: GET, PUT, DELETE; POST — при наличии ключа идемпотентности или если операция естественно идемпотентна. Повторяйте 408, 429, 500, 502, 503, 504, таймауты и ошибки соединения; не повторяйте 400, 401, 403, 404, 409, 422. Экспоненциальный backoff с джиттером, ограниченное число попыток, уважение `Retry-After`. В синхронном запросе пользователя три повтора по пять секунд — это пятнадцать и более секунд latency; для долгих ретраев используйте фоновую обработку и outbox. В микросервисах ретраи умножаются: если каждый уровень делает три попытки, один сбой превращается в двадцать семь вызовов — нужны retry budget, circuit breaker и лимиты. Polly v8 (пакет `Polly.Core`, интеграция `Microsoft.Extensions.Http.Resilience`) даёт `ResiliencePipeline` и `AddResilienceHandler`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Retry-политика Polly v8 только для временных ответов и ошибок соединения',
                  code: 'builder.Services.AddHttpClient<PaymentsClient>(client =>\n{\n    client.BaseAddress = new Uri(builder.Configuration["Payments:BaseUrl"]!);\n})\n.AddResilienceHandler("payments", pipeline =>\n{\n    pipeline.AddRetry(new RetryStrategyOptions<HttpResponseMessage>\n    {\n        MaxRetryAttempts = 2,\n        Delay = TimeSpan.FromMilliseconds(300),\n        BackoffType = DelayBackoffType.Exponential,\n        UseJitter = true,\n        ShouldHandle = args => ValueTask.FromResult(\n            args.Outcome.Exception is HttpRequestException\n            || args.Outcome.Result?.StatusCode is HttpStatusCode.RequestTimeout\n                or HttpStatusCode.TooManyRequests\n                or HttpStatusCode.InternalServerError\n                or HttpStatusCode.BadGateway\n                or HttpStatusCode.ServiceUnavailable\n                or HttpStatusCode.GatewayTimeout)\n    });\n});',
                },
                {
                  type: 'table',
                  head: ['Ответ или ошибка', 'Повторять?', 'Комментарий'],
                  rows: [
                    ['408, 429, 5xx', 'Да', 'Для 429 и 503 уважайте `Retry-After`, добавляйте jitter'],
                    ['400, 401, 403, 404, 409, 422', 'Нет', 'Ошибка клиента или бизнес-правила'],
                    ['Таймаут, ошибка соединения', 'Да', 'Только если операция идемпотентна'],
                    ['POST без ключа идемпотентности', 'Нет', 'Иначе возможны дубли платежей и заказов'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ретраи без идемпотентности создают дубликаты платежей и заказов. `AddStandardResilienceHandler` включает retry, таймауты и circuit breaker с разумными настройками, но его дефолты (число попыток, таймауты, условия повтора) могут не подходить: настройте `ShouldHandle`, число попыток и таймауты под конкретную зависимость. Логируйте попытки с номером и причиной, но не логируйте тело платежа.',
                },
              ],
            },
            {
              id: 'csharp-backend-l23-s3',
              title: 'Circuit breaker, bulkhead и fallback',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Circuit breaker перестаёт вызывать зависимость после серии ошибок, чтобы не тратить ресурсы и дать ей восстановиться. Состояния: Closed (вызовы идут), Open (вызовы сразу отклоняются), HalfOpen (пробные вызовы). Параметры: доля ошибок, минимальное число вызовов в окне, длительность размыкания. Слишком чувствительный breaker увеличивает число отказов, слишком инертный не защищает. Bulkhead (ограничение параллелизма и очереди) изолирует ресурсы: медленная зависимость не займёт все потоки и соединения. Fallback — осознанная деградация: вернуть кэшированные или устаревшие данные с пометкой, частичный результат; для критичных операций fallback может быть только ошибкой. Circuit breaker работает в памяти процесса, поэтому в кластере состояние у каждого экземпляра своё.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Размыкание breaker и ограничение параллелизма в Polly v8',
                  code: 'pipeline.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>\n{\n    FailureRatio = 0.5,\n    MinimumThroughput = 10,\n    SamplingDuration = TimeSpan.FromSeconds(30),\n    BreakDuration = TimeSpan.FromSeconds(15),\n    ShouldHandle = args => ValueTask.FromResult(\n        args.Outcome.Exception is HttpRequestException\n        || args.Outcome.Result?.StatusCode >= HttpStatusCode.InternalServerError)\n});\n\npipeline.AddConcurrencyLimiter(permitLimit: 10, queueLimit: 0);',
                },
                {
                  type: 'table',
                  head: ['Стратегия', 'Защищает от', 'Риск'],
                  rows: [
                    ['Retry', 'Случайных сбоев', 'Дубли и шторм повторов'],
                    ['Timeout', 'Зависаний', 'Ложные таймауты при пиках'],
                    ['Circuit breaker', 'Каскадной деградации', 'Слишком частые отказы'],
                    ['Bulkhead', 'Исчерпания пула', 'Очередь и рост latency'],
                    ['Fallback', 'Недоступности', 'Устаревшие данные'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не ставьте circuit breaker на каждую зависимость с одинаковыми настройками: у внешнего API и внутренней БД разная допустимая доля ошибок. Не ретрайте вызовы, отклонённые разомкнутым breaker: это бессмысленно и мешает восстановлению. Half-open должен пропускать ограниченное число пробных вызовов, а не весь трафик.',
                },
              ],
            },
            {
              id: 'csharp-backend-l23-s4',
              title: 'Композиция стратегий и тестирование устойчивости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Стратегии компонуются в определённом порядке. В стандартном наборе `Microsoft.Extensions.Http.Resilience` порядок такой: rate limiter (если включён), общий таймаут запроса, retry, circuit breaker, таймаут попытки, hedging (если включён). Внешний общий таймаут должен быть больше суммы возможных попыток, иначе он оборвёт retry раньше. Таймаут попытки меньше общего. Circuit breaker находится между retry и таймаутом попытки: он видит результат попытки и может разомкнуться. Для разных зависимостей делайте разные именованные пайплайны, а не один глобальный. Телеметрия Polly (`Polly` meter) и OpenTelemetry показывают число попыток, срабатывания breaker и отклонённые вызовы. Тесты: подменяйте `HttpMessageHandler` заглушкой, воспроизводящей ошибки; проверяйте, что после N ошибок breaker размыкается, а после `BreakDuration` пропускает пробный вызов.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Стандартный resilience handler с настроенными таймаутами',
                  code: 'builder.Services.AddHttpClient<PaymentsClient>(client =>\n{\n    client.BaseAddress = new Uri(builder.Configuration["Payments:BaseUrl"]!);\n})\n.AddStandardResilienceHandler(options =>\n{\n    options.Retry.MaxRetryAttempts = 2;\n    options.Retry.Delay = TimeSpan.FromMilliseconds(200);\n    options.Retry.UseJitter = true;\n    options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(2);\n    options.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(8);\n    options.CircuitBreaker.SamplingDuration = TimeSpan.FromSeconds(30);\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Общий таймаут должен покрывать все попытки с задержками, иначе последние попытки не состоятся.',
                    'Circuit breaker ставьте снаружи таймаута попытки, чтобы он видел итог каждой попытки.',
                    'Разные зависимости — разные пайплайны и разные пороги.',
                    'Экспортируйте метрики стратегий и стройте алерты на частоту размыканий breaker.',
                    'Тестируйте отказные сценарии с подменённым обработчиком и короткими задержками.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не применяйте один стандартный пайплайн ко всем `HttpClient`: для платежей и для необязательного сервиса аналитики нужны разные таймауты и пороги. Проверяйте конфигурацию суммарных задержек: retry три раза с таймаутом попытки две секунды и backoff может превысить общий таймаут, и тогда последние попытки не случатся. Наблюдаемость стратегий обязательна: без метрик вы не узнаете, что breaker постоянно разомкнут.',
                },
              ],
            },
            {
              id: 'csharp-backend-l23-s5',
              title: 'Проверка: число попыток',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Клиент делает до 3 повторов после первой попытки. Сколько всего попыток вызова внешнего сервиса произойдёт при постоянных 503, если все попытки исчерпаны?',
                correct: 4,
                tolerance: 0,
                placeholder: 'число',
                explanation:
                  'Первая попытка плюс три повтора — итого 4 вызова. Важно помнить, что каждая попытка тратит время и ресурсы, а суммарная задержка растёт с backoff; для синхронного запроса пользователя это может быть неприемлемо, поэтому длительные повторы выносят в фоновую обработку.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l24',
          title: 'Кэширование: память, Redis и output cache',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l24-s1',
              title: 'Cache-aside и жизненный цикл записи',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Cache-aside (lazy loading): приложение сначала читает из кэша, при промахе загружает из БД, кладёт в кэш с TTL и возвращает. TTL ограничивает устаревание; случайный джиттер (например, от нуля до двадцати процентов) не даёт всем ключам истечь одновременно. Отрицательное кэширование (`not found`) уменьшает нагрузку от запросов несуществующих объектов, но требует короткого TTL. Ключи: пространство имён и версия (`orders:v1:{id}`), tenant и пользователь в ключе, если данные приватные. Инвалидация при записи: после коммита удалить ключ (delete-on-write) или обновить (write-through); при гонке «читатель загрузил старое значение и записал после удаления» возможна кратковременная устаревшая запись — её ограничивает короткий TTL или версионирование ключа. Кэшируйте DTO, а не отслеживаемые сущности.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Cache-aside с TTL и джиттером',
                  code: 'public async Task<OrderDto?> GetAsync(Guid id, CancellationToken ct)\n{\n    var key = $"orders:v1:{id}";\n    if (_cache.TryGetValue(key, out OrderDto? cached)) return cached;\n\n    var dto = await _db.Orders.AsNoTracking()\n        .Where(o => o.Id == id)\n        .Select(o => new OrderDto(o.Id, o.Status, o.Total, o.CreatedAt))\n        .SingleOrDefaultAsync(ct);\n\n    if (dto is not null)\n    {\n        _cache.Set(key, dto, TimeSpan.FromSeconds(60\n            + Random.Shared.Next(0, 20)));\n    }\n\n    return dto;\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Кэшируйте горячие чтения, дорогие вычисления и данные, для которых допустимо устаревание.',
                    'Не кэшируйте строго согласованные данные (остаток для списания), секреты и большие бинарные объекты.',
                    'В ключ включайте версию, tenant и пользователя, если данные приватные.',
                    'TTL с джиттером и короткий TTL для отрицательных результатов.',
                    'После записи инвалидируйте ключ после коммита; следите за окном гонки.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Кэш — это копия данных, а не источник истины. Не кэшируйте результат, зависящий от прав пользователя, под общим ключом. `IMemoryCache` не гарантирует наличие значения: запись может быть вытеснена под давлением памяти в любой момент. После инвалидации по записи помните о гонке: читатель, загрузивший старое значение до коммита, может положить его в кэш после удаления; короткий TTL и версия ключа уменьшают окно.',
                },
              ],
            },
            {
              id: 'csharp-backend-l24-s2',
              title: 'IMemoryCache, IDistributedCache и HybridCache',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`IMemoryCache` живёт в процессе: быстрый, но у каждой реплики свой, теряется при рестарте, вытесняется при давлении памяти. `MemoryCacheEntryOptions` задаёт `AbsoluteExpirationRelativeToNow`, `SlidingExpiration`, `Size` и `SizeLimit` (обязательно для ограничения памяти), приоритет и callback вытеснения. `IDistributedCache` — абстракция над общим хранилищем (Redis, SQL Server): значения `byte[]`, поэтому сериализуйте JSON вручную; TTL задаётся `DistributedCacheEntryOptions`. Redis — типичный выбор: `AddStackExchangeRedisCache` с `Configuration` и `InstanceName`. Кэш недоступен — приложение должно деградировать (короткий таймаут, fail-open), а не падать. `HybridCache` (.NET 9, пакет `Microsoft.Extensions.Caching.Hybrid`) объединяет L1 в памяти и L2 в распределённом кэше, даёт защиту от stampede и теги для инвалидации.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Redis как IDistributedCache с ручной сериализацией JSON',
                  code: 'builder.Services.AddStackExchangeRedisCache(options =>\n{\n    options.Configuration = builder.Configuration.GetConnectionString("Redis");\n    options.InstanceName = "orders:";\n});\n\npublic async Task<OrderDto?> GetFromRedisAsync(Guid id, CancellationToken ct)\n{\n    var key = $"orders:v1:{id}";\n    var json = await _cache.GetStringAsync(key, ct);\n    if (json is not null)\n        return JsonSerializer.Deserialize<OrderDto>(json);\n\n    var dto = await LoadFromDbAsync(id, ct);\n    if (dto is not null)\n    {\n        await _cache.SetStringAsync(key, JsonSerializer.Serialize(dto),\n            new DistributedCacheEntryOptions\n            {\n                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)\n            }, ct);\n    }\n    return dto;\n}',
                },
                {
                  type: 'table',
                  head: ['Кэш', 'Область', 'Вытеснение', 'Когда'],
                  rows: [
                    ['`IMemoryCache`', 'Процесс', 'По памяти и времени', 'Горячие неизменяемые данные, настройки'],
                    ['`IDistributedCache`', 'Все реплики', 'По TTL (Redis)', 'Сессии, общие данные, небольшие DTO'],
                    ['`HybridCache`', 'L1 и L2', 'Комбинированно', 'Чтение с защитой от stampede и тегами'],
                    ['Output cache', 'HTTP-ответы', 'По политике', 'Публичные GET-ответы'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Redis с политикой `allkeys-lru` может вытеснить ваши ключи; следите за `maxmemory`. Не храните в распределённом кэше большие объекты и файлы: это память и сеть. Если Redis недоступен, таймаут должен быть коротким, а fallback — чтение из БД; не делайте кэш обязательной зависимостью для старта приложения, если он не критичен.',
                },
              ],
            },
            {
              id: 'csharp-backend-l24-s3',
              title: 'Stampede, инвалидация и согласованность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Cache stampede (thundering herd): популярный ключ истёк, и сотни запросов одновременно перестраивают значение. Способы борьбы: single-flight на ключ (один запрос загружает, остальные ждут результат), вероятностное раннее обновление, TTL с джиттером, фоновое обновление до истечения. В распределённой системе single-flight можно делать через Redis-лок (`SET key value NX PX`), но нужно корректно освобождать его по токену и учитывать падение держателя. Инвалидация между репликами: короткий TTL, публикация события инвалидации, теги (`HybridCache`), версионирование ключей при изменении схемы. Write-through (обновлять кэш после записи) даёт свежесть, но сложнее при ошибках; delete-on-write проще. Не кэшируйте данные, которые должны быть строго согласованы (остаток товара для списания), или используйте блокировку и атомарные операции в БД.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'HybridCache: L1 и L2, защита от stampede и инвалидация по тегу',
                  code: 'builder.Services.AddHybridCache();\n\nvar order = await _hybrid.GetOrCreateAsync(\n    $"orders:v1:{id}",\n    async ct => await LoadOrderAsync(id, ct),\n    new HybridCacheEntryOptions\n    {\n        Expiration = TimeSpan.FromMinutes(5),\n        LocalCacheExpiration = TimeSpan.FromSeconds(30)\n    },\n    tags: [$"order:{id}"],\n    cancellationToken: ct);\n\n// Инвалидация по тегу после изменения\nawait _hybrid.RemoveByTagAsync($"order:{id}", ct);',
                },
                {
                  type: 'list',
                  items: [
                    'Single-flight на ключ или готовый `HybridCache` с защитой от stampede.',
                    'TTL с джиттером, чтобы ключи не истекали синхронно.',
                    'Инвалидация по тегам, событиям или короткому TTL; версия в ключе при смене схемы.',
                    'Метрики hit ratio, latency загрузки и возраста данных.',
                    'Отрицательное кэширование с коротким TTL для несуществующих объектов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Инвалидация кэша — одна из двух сложных задач; не пытайтесь сделать её идеальной. Определите допустимое устаревание для каждого вида данных и выберите TTL и стратегию. При изменении схемы DTO меняйте версию в ключе (`orders:v2:`), иначе после деплоя старые записи не десериализуются. Не используйте распределённый лок без таймаута и токена освобождения: зависший лок заблокирует ключ навсегда.',
                },
              ],
            },
            {
              id: 'csharp-backend-l24-s4',
              title: 'Output caching, HTTP-кэш и ETag',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Output caching (.NET 7+) кэширует готовый HTTP-ответ на сервере: `AddOutputCaching`, `UseOutputCaching`, политики с `Expire`, `SetVaryByQuery`, `SetVaryByHeader`, `VaryByHost`. По умолчанию кэшируются только GET и HEAD с 200, но политики нужно настраивать осознанно: нельзя кэшировать ответы, зависящие от пользователя или авторизации. `UseOutputCaching` должен стоять до endpoint; для авторизованных запросов кэширование обычно отключают. Ответы для клиентов и CDN кэшируются через `Cache-Control`, `ETag` и `If-None-Match` (304) и `Vary`; ETag помогает условными запросами. Внимание: `Cache-Control: public` на персональных данных — утечка через общий кэш. Инвалидация output cache по тегам возможна через `IOutputCacheStore.EvictByTagAsync`; распределённый output cache — `AddStackExchangeRedisOutputCache` (.NET 8+).',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Политика output cache и подключение к публичным GET-эндпоинтам',
                  code: 'builder.Services.AddOutputCache(options =>\n{\n    options.AddPolicy("catalog", policy => policy\n        .Expire(TimeSpan.FromSeconds(30))\n        .SetVaryByQuery("page", "category")\n        .SetVaryByHeader("Accept-Language"));\n});\n\napp.UseOutputCache();\n\ncatalog.MapGet("/", GetCatalog).CacheOutput("catalog");\ncatalog.MapGet("/{id:guid}", GetProduct).CacheOutput("catalog");',
                },
                {
                  type: 'table',
                  head: ['Заголовок или механизм', 'Назначение', 'Осторожно'],
                  rows: [
                    ['`Cache-Control`', 'Политика кэширования для браузера и CDN', '`public` на персональных данных — утечка'],
                    ['`ETag` и `If-None-Match`', 'Условный запрос и ответ 304', 'ETag должен меняться при изменении содержимого'],
                    ['`Vary`', 'Ключ кэша по заголовкам', '`Vary: Authorization` не защищает от утечки'],
                    ['`IOutputCacheStore`', 'Инвалидация по тегам', 'Не кэшируйте ответы, зависящие от пользователя'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Output caching не знает о вашей авторизации: если политика кэширует ответ, он может уйти другому пользователю. Не кэшируйте ответы с зависящим от `Authorization` содержимым и не полагайтесь на `Vary: Authorization` как на защиту. ETag должен меняться при изменении содержимого (версия или хэш), иначе клиенты будут получать 304 со старыми данными.',
                },
              ],
            },
            {
              id: 'csharp-backend-l24-s5',
              title: 'Проверка: термины кэширования',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании кэширования.',
                text: 'Кэш пополняется по схеме cache-____: при промахе данные читаются из БД и записываются в кэш. Чтобы избежать одновременной перестройки популярного ключа, применяют защиту от cache ____. В распределённом кэше в .NET используют интерфейс ____.',
                blanks: [
                  { accepted: ['aside', 'Aside'], hint: 'Название паттерна через дефис' },
                  { accepted: ['stampede', 'Stampede', 'thundering herd'], hint: 'Лавина запросов на один ключ' },
                  { accepted: ['IDistributedCache'], hint: 'Абстракция общего кэша в .NET' },
                ],
                explanation:
                  'Cache-aside загружает данные в кэш по требованию. Cache stampede — одновременная перестройка популярного ключа; её предотвращают single-flight, TTL с джиттером и `HybridCache`. `IDistributedCache` — абстракция над Redis, SQL Server и другими общими хранилищами, значения в ней хранятся как байты, поэтому JSON сериализуют вручную.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l25',
          title: 'HTTP-клиенты: IHttpClientFactory и устойчивость',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l25-s1',
              title: 'Почему не new HttpClient на каждый запрос',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`HttpClient` реализует `IDisposable`, но его жизненный цикл — это жизненный цикл соединений. Создание нового `HttpClient` на каждый запрос исчерпывает сокеты (много соединений в TIME_WAIT), а один статический `HttpClient` не замечает смену DNS и не позволяет менять настройки без рестарта. `IHttpClientFactory` решает это: пул обработчиков, ротация через `HandlerLifetime` (по умолчанию 2 минуты), переиспользование сокетов. `SocketsHttpHandler` дополнительно умеет `PooledConnectionLifetime` (принудительное пересоздание соединений для обновления DNS) и `MaxConnectionsPerServer`. Внедрённый через фабрику `HttpClient` не нужно диспозить вручную; созданный вручную — нужно. `AddHttpClient` регистрирует именованные и типизированные клиенты.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Типизированный клиент с таймаутом в resilience-политике',
                  code: 'builder.Services.AddHttpClient<PaymentsClient>(client =>\n{\n    client.BaseAddress = new Uri(builder.Configuration["Payments:BaseUrl"]!);\n    client.Timeout = Timeout.InfiniteTimeSpan;   // таймауты — в resilience-политике\n    client.DefaultRequestHeaders.Accept.Add(\n        new MediaTypeWithQualityHeaderValue("application/json"));\n});\n\npublic sealed class PaymentsClient(HttpClient http)\n{\n    public async Task<PaymentDto?> GetAsync(Guid id, CancellationToken ct) =>\n        await http.GetFromJsonAsync<PaymentDto>($"/payments/{id}", ct);\n}',
                },
                {
                  type: 'table',
                  head: ['Подход', 'DNS', 'Сокеты', 'Вердикт'],
                  rows: [
                    ['`new HttpClient()` на запрос', 'Свежий резолв', 'Новые соединения', 'Исчерпание сокетов, не использовать'],
                    ['Статический `HttpClient`', 'Кэшируется навсегда', 'Переиспользование', 'Плохо при смене адресов и настроек'],
                    ['`IHttpClientFactory`', 'Ротация обработчиков', 'Пул', 'Стандарт для приложений'],
                    ['`SocketsHttpHandler` с `PooledConnectionLifetime`', 'Обновление по времени жизни соединения', 'Пул', 'Для долгоживущих клиентов'],
                  ],
                },
                {
                  type: 'note',
                  text: '`HandlerLifetime` определяет, как часто фабрика пересоздаёт цепочку обработчиков; для смены DNS на уровне соединения используйте `PooledConnectionLifetime`. Не настраивайте `HttpClient.Timeout` слишком маленьким без учёта retry: таймаут охватывает весь запрос. Не отключайте проверку сертификатов «чтобы работало» — это открывает MITM.',
                },
              ],
            },
            {
              id: 'csharp-backend-l25-s2',
              title: 'Типизированные клиенты и DelegatingHandler',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Типизированный клиент инкапсулирует адрес, заголовки, сериализацию и обработку ошибок внешнего API; класс получает `HttpClient` через конструктор. `DelegatingHandler` — промежуточный слой пайплайна клиента: добавление токена, корреляционных заголовков, логирование, кэширование, преобразование ответа. Порядок регистрации обработчиков — порядок вызова (внешний первым). Обработчики, зарегистрированные через `AddHttpMessageHandler`, живут в пуле фабрики и переиспользуются, поэтому внедрять в них scoped-зависимости из запроса нельзя без `IServiceScopeFactory` или `IHttpContextAccessor`. Используйте `System.Net.Http.Json` (`GetFromJsonAsync`, `PostAsJsonAsync`, `ReadFromJsonAsync`), но проверяйте статус явно: `EnsureSuccessStatusCode` теряет тело ошибки. Для ошибок внешнего API разбирайте ProblemDetails и маппьте в свои ошибки.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'DelegatingHandler для токена и корреляции',
                  code: 'public sealed class AuthMessageHandler(IAccessTokenProvider tokens) : DelegatingHandler\n{\n    protected override async Task<HttpResponseMessage> SendAsync(\n        HttpRequestMessage request, CancellationToken cancellationToken)\n    {\n        var token = await tokens.GetTokenAsync(cancellationToken);\n        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);\n        request.Headers.TryAddWithoutValidation("X-Correlation-Id",\n            Activity.Current?.TraceId.ToString() ?? Guid.NewGuid().ToString("N"));\n        return await base.SendAsync(request, cancellationToken);\n    }\n}\n\nbuilder.Services.AddHttpClient<PaymentsClient>(client =>\n{\n    client.BaseAddress = new Uri(builder.Configuration["Payments:BaseUrl"]!);\n})\n.AddHttpMessageHandler<AuthMessageHandler>();',
                },
                {
                  type: 'list',
                  items: [
                    'Типизированный клиент отвечает за адрес, аутентификацию, сериализацию, маппинг ошибок и отмену.',
                    '`DelegatingHandler` — для сквозных задач: токен, корреляция, логирование, кэширование.',
                    'Не внедряйте scoped-зависимости в переиспользуемый обработчик: он живёт дольше запроса.',
                    'Не переиспользуйте `HttpRequestMessage` для повторной отправки — создавайте новый на каждую попытку.',
                    'Освобождайте `HttpResponseMessage` и читайте тело только при необходимости.',
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Порядок обработчиков в пайплайне типизированного клиента',
                  code: 'flowchart LR\n  A["PaymentsClient.SendAsync"] --> B["AuthMessageHandler"]\n  B --> C["LoggingHandler"]\n  C --> D["SocketsHttpHandler"]\n  D --> E["Внешний сервис"]',
                },
                {
                  type: 'note',
                  text: '`DelegatingHandler` — не место для бизнес-логики; он не должен читать тело запроса без необходимости и ломать потоковую передачу. Не добавляйте `Authorization` в `DefaultRequestHeaders` типизированного клиента, если токен меняется в течение жизни: фабрика переиспользует клиент, и заголовок застынет. Не игнорируйте `HttpResponseMessage` — освобождайте его и читайте тело только когда нужно.',
                },
              ],
            },
            {
              id: 'csharp-backend-l25-s3',
              title: 'Таймауты, ретраи и потоковые ответы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'При использовании resilience-политик общий таймаут задавайте на уровне политики: `HttpClient.Timeout` охватывает весь запрос, включая все попытки, и может оборвать retry раньше. Для retry тело запроса должно быть повторно отправляемым: JSON-контент буферизуется, а потоковую загрузку (`StreamContent`) повторять нельзя. Для больших ответов используйте `HttpCompletionOption.ResponseHeadersRead`, чтобы получить управление до чтения тела, и читайте поток с собственным `CancellationToken`; таймаут на чтение тела настраивайте отдельно. `HttpClient` не потокобезопасен для изменения `DefaultRequestHeaders` после начала запросов, но параллельные `SendAsync` допустимы. Отмена должна пробрасываться из запроса; `TaskCanceledException` при таймауте и при отмене пользователем различайте по исходному токену.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Потоковое чтение NDJSON после получения заголовков',
                  code: 'using var request = new HttpRequestMessage(HttpMethod.Get, "/export/large");\nrequest.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/x-ndjson"));\n\nusing var response = await http.SendAsync(\n    request, HttpCompletionOption.ResponseHeadersRead, ct);\nresponse.EnsureSuccessStatusCode();\n\nawait using var stream = await response.Content.ReadAsStreamAsync(ct);\nusing var reader = new StreamReader(stream);\nwhile (await reader.ReadLineAsync(ct) is { } line)\n{\n    // обработка строки NDJSON по мере поступления\n}',
                },
                {
                  type: 'table',
                  head: ['Потребность', 'Подход'],
                  rows: [
                    ['Большой ответ', '`ResponseHeadersRead` и потоковое чтение'],
                    ['Повтор запроса', 'Буферизуемое тело, идемпотентный метод'],
                    ['Общий лимит времени', 'Total timeout в resilience-политике'],
                    ['Зависшее чтение', 'Таймаут на чтение потока и отмена'],
                    ['Смена DNS', '`PooledConnectionLifetime`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не применяйте retry к потоковым загрузкам и небуферизуемым телам. `HttpClient.Timeout` по умолчанию 100 секунд; для долгих отчётов задавайте политику с общим таймаутом и отдельным таймаутом на чтение. Всегда освобождайте `HttpResponseMessage` и поток: иначе соединение не вернётся в пул.',
                },
              ],
            },
            {
              id: 'csharp-backend-l25-s4',
              title: 'Внешний API как порт: изоляция и тесты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Внешний API изолируйте портом (интерфейсом вашего домена) и адаптером: адаптер знает URL, формат и ошибки провайдера, а приложение — только ваш интерфейс. Это позволяет менять провайдера, тестировать без сети и не тащить чужие типы в домен. Ошибки внешнего API маппьте в свои: таймаут — в 504 или 503, 4xx провайдера — в доменную ошибку или 502, невалидный ответ — в 502 и алерт. Тестируйте адаптер через подменённый `HttpMessageHandler` (без сети) и контрактными тестами против тестового стенда или WireMock. Base URL, ключи и таймауты — из конфигурации. Для service discovery используйте платформенный механизм (DNS, Kubernetes Service, service discovery библиотеки), а не хардкод IP. Прокси и кастомные CA настраивайте через `SocketsHttpHandler` осознанно, не отключая валидацию TLS.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Порт платёжного шлюза и его HTTP-адаптер',
                  code: 'public interface IPaymentGateway\n{\n    Task<Result<PaymentReceipt>> ChargeAsync(Guid orderId, decimal amount, CancellationToken ct);\n}\n\npublic sealed class PaymentsClient(HttpClient http) : IPaymentGateway\n{\n    public async Task<Result<PaymentReceipt>> ChargeAsync(\n        Guid orderId, decimal amount, CancellationToken ct)\n    {\n        using var response = await http.PostAsJsonAsync("/charges",\n            new ChargeRequest(orderId, amount), ct);\n\n        if (response.StatusCode == HttpStatusCode.TooManyRequests)\n            return Result<PaymentReceipt>.Fail(Errors.PaymentThrottled);\n\n        if (!response.IsSuccessStatusCode)\n            return Result<PaymentReceipt>.Fail(Errors.PaymentRejected);\n\n        var receipt = await response.Content.ReadFromJsonAsync<PaymentReceipt>(ct);\n        return receipt is null\n            ? Result<PaymentReceipt>.Fail(Errors.InvalidProviderResponse)\n            : Result<PaymentReceipt>.Ok(receipt);\n    }\n}',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Тест адаптера с подменённым HttpMessageHandler',
                  code: 'var handler = new StubHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)\n{\n    Content = JsonContent.Create(new PaymentReceipt("pay_123", "succeeded"))\n});\nvar client = new HttpClient(handler) { BaseAddress = new Uri("https://payments.test") };\nvar gateway = new PaymentsClient(client);\n\nvar result = await gateway.ChargeAsync(orderId, 100m, CancellationToken.None);\nAssert.True(result.IsSuccess);\nAssert.Equal("pay_123", result.Value.Id);',
                },
                {
                  type: 'note',
                  text: 'Никогда не отключайте валидацию сертификата (`ServerCertificateCustomValidationCallback = (_, _, _, _) => true`) — это открывает MITM. Не передавайте API-ключи в query-строке: они попадут в логи и трейсы. Не ретрайте неидемпотентные вызовы без ключа идемпотентности, который поддерживает провайдер. Ответы внешнего API кэшируйте только если это допускает контракт.',
                },
              ],
            },
            {
              id: 'csharp-backend-l25-s5',
              title: 'Проверка: понятия HTTP-клиента',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм HTTP-клиента и его назначение.',
                pairs: [
                  { left: '`SocketsHttpHandler`', right: 'Пул соединений и переиспользование сокетов' },
                  { left: '`DelegatingHandler`', right: 'Промежуточный слой пайплайна HTTP-клиента' },
                  { left: '`PooledConnectionLifetime`', right: 'Пересоздание соединений для обновления DNS' },
                  { left: '`HttpCompletionOption.ResponseHeadersRead`', right: 'Возврат управления до чтения тела ответа' },
                  { left: '`HandlerLifetime`', right: 'Время жизни цепочки обработчиков в IHttpClientFactory' },
                ],
                explanation:
                  '`SocketsHttpHandler` — нижний уровень с пулом соединений. `DelegatingHandler` оборачивает отправку запроса и подходит для токенов, корреляции и логирования. `PooledConnectionLifetime` ограничивает время жизни соединения, чтобы обновлять DNS. `ResponseHeadersRead` нужен для потоковой обработки больших ответов. `HandlerLifetime` управляет пересозданием цепочки обработчиков фабрикой.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'csharp-dotnet-backend-m6',
      title: 'Тестирование, наблюдаемость и production-эксплуатация',
      lessons: [
        {
          id: 'csharp-backend-l26',
          title: 'Unit-тесты: xUnit, тест-дубли и детерминизм',
          minutes: 40,
          steps: [
            {
              id: 'csharp-backend-l26-s1',
              title: 'xUnit: факты, теории и фикстуры',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'xUnit — распространённый тест-фреймворк для .NET: `[Fact]` для одного случая, `[Theory]` с `[InlineData]`, `[MemberData]` или `[ClassData]` для параметризованных. Каждый тест получает новый экземпляр тестового класса; тестовые классы выполняются параллельно, если не объединены в коллекцию `[Collection]`. Фикстуры: `IClassFixture<T>` — общий экземпляр на класс, `ICollectionFixture<T>` — на коллекцию классов; `IDisposable` и `IAsyncLifetime` управляют временем жизни (в xUnit v2 методы возвращают `Task`, в v3 — `ValueTask`). Паттерн AAA: Arrange, Act, Assert. Названия тестов отражают поведение: `Cancel_WhenShipped_Throws`. Запуск: `dotnet test`, фильтр по имени `--filter`, сбор покрытия `--collect:"XPlat Code Coverage"`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Факт, теория с данными и проверка исключения',
                  code: 'public sealed class OrderTests\n{\n    [Fact]\n    public void Cancel_DraftOrder_SetsCancelledStatus()\n    {\n        var order = Order.Create("customer-1",\n            [OrderLine.Create("SKU-1", 2, 10m)], TimeProvider.System);\n\n        order.Cancel("customer-1");\n\n        Assert.Equal(OrderStatus.Cancelled, order.Status);\n    }\n\n    [Theory]\n    [InlineData(0)]\n    [InlineData(-1)]\n    public void Create_WithNonPositiveQuantity_Throws(int quantity)\n    {\n        var act = () => OrderLine.Create("SKU-1", quantity, 10m);\n        Assert.Throws<DomainException>(act);\n    }\n}',
                },
                {
                  type: 'terminal',
                  terminal: {
                    task: 'Запустите все тесты solution, затем только тесты с именем, содержащим Cancel.',
                    commands: [
                      {
                        instruction: 'Запустите тесты в Release-конфигурации.',
                        acceptedPatterns: ['^dotnet\\s+test\\s+-c\\s+Release$'],
                        output: 'Test run for /src/tests/Orders.Tests/bin/Release/net10.0/Orders.Tests.dll\nPassed!  - Failed: 0, Passed: 42, Skipped: 0',
                      },
                      {
                        instruction: 'Отфильтруйте тесты по имени Cancel.',
                        acceptedPatterns: ['^dotnet\\s+test\\s+--filter\\s+"?FullyQualifiedName~Cancel"?$'],
                        output: 'Passed!  - Failed: 0, Passed: 6, Skipped: 0',
                      },
                    ],
                    solution: 'dotnet test -c Release\ndotnet test --filter "FullyQualifiedName~Cancel"',
                    hint: 'Фильтр принимает выражение по FullyQualifiedName; кавычки нужны, если в нём есть пробелы.',
                  },
                },
                {
                  type: 'note',
                  text: 'xUnit создаёт новый экземпляр класса на каждый тест — не используйте изменяемое статическое состояние и общие поля между тестами. Параллельно выполняющиеся классы не должны делить БД или файлы без изоляции. Тест, зависящий от порядка выполнения или текущего времени, — источник флаков; выносите время и случайность в зависимости.',
                },
              ],
            },
            {
              id: 'csharp-backend-l26-s2',
              title: 'Тест-дубли: стабы, моки, фейки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тест-дубли бывают разные: stub возвращает заданные данные, mock проверяет взаимодействие, fake — упрощённая рабочая реализация (in-memory репозиторий, фейковые часы), spy записывает вызовы. Мокайте только на границах (портах): репозиторий, отправитель писем, платёжный шлюз, HTTP-обработчик, `TimeProvider`. Не мокайте `DbContext` и EF-запросы: это хрупко и не проверяет реальный SQL — используйте Testcontainers. Проверяйте поведение (состояние и результат), а не детали реализации; `Received(1)` уместен для побочных эффектов (письмо отправлено, событие опубликовано). Тесты, которые ломаются при любом рефакторинге, вредны. NSubstitute: `Substitute.For<T>()`, `.Returns(...)`, `Arg.Any<T>()`, `Received()`. Moq — альтернатива с похожей идеей.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Стаб репозитория и проверка отсутствия сохранения',
                  code: 'public sealed class CancelOrderHandlerTests\n{\n    private readonly IOrderRepository _orders = Substitute.For<IOrderRepository>();\n    private readonly IUnitOfWork _uow = Substitute.For<IUnitOfWork>();\n\n    [Fact]\n    public async Task Handle_UnknownOrder_ReturnsNotFound()\n    {\n        _orders.GetAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>())\n            .Returns((Order?)null);\n        var handler = new CancelOrderHandler(_orders, _uow, TimeProvider.System);\n\n        var result = await handler.HandleAsync(\n            Guid.NewGuid(), "customer-1", CancellationToken.None);\n\n        Assert.False(result.IsSuccess);\n        Assert.Equal("order_not_found", result.Error.Code);\n        await _uow.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Мокайте порты, а не инфраструктуру: `DbContext`, `IQueryable` и `HttpClient` целиком — плохие кандидаты.',
                    'Проверяйте состояние и результат; взаимодействие — только когда оно является наблюдаемым эффектом.',
                    'Не настраивайте мок на конкретную последовательность вызовов без необходимости: тест станет хрупким.',
                    'Если тест требует десяти моков, у класса слишком много ответственностей — разделите его.',
                    'Для HTTP используйте подменённый `HttpMessageHandler`, для БД — реальный контейнер.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не мокайте то, что не является вашей границей: `IQueryable`, `DbContext`, `HttpClient` целиком. Для HTTP используйте подменённый `HttpMessageHandler`, для БД — реальный контейнер. Мок, настроенный на конкретный порядок вызовов, ломается при безобидном рефакторинге и не ловит реальные баги.',
                },
              ],
            },
            {
              id: 'csharp-backend-l26-s3',
              title: 'Ассерты, исключения и параметризация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'xUnit предоставляет `Assert.Equal` (для коллекций сравнивает элементы), `Assert.Same` (ссылочное равенство), `Assert.True` и `Assert.False`, `Assert.Contains`, `Assert.Single`, `Assert.Collection`, `Assert.Empty`, `Assert.Null`, `Assert.Equivalent` (структурное сравнение). Исключения: `Assert.Throws<T>` требует точного типа, `Assert.ThrowsAny<T>` принимает производные, асинхронно — `Assert.ThrowsAsync<T>`. Не сравнивайте текст исключения целиком: он локализуется и меняется; проверяйте тип, код ошибки или свойство. Для `Result` проверяйте `IsSuccess` и `Error.Code`. Несколько проверок в одном тесте допустимы, если они относятся к одному поведению. FluentAssertions и Shouldly дают более читаемые сообщения, но проверьте лицензию FluentAssertions для коммерческого использования.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка кода ошибки и асинхронного исключения',
                  code: '[Fact]\npublic async Task Handle_WhenAlreadyShipped_ReturnsConflict()\n{\n    var order = Order.Create("customer-1",\n        [OrderLine.Create("SKU-1", 1, 10m)], TimeProvider.System);\n    order.MarkShipped();\n\n    _orders.GetAsync(order.Id, Arg.Any<CancellationToken>()).Returns(order);\n    var handler = new CancelOrderHandler(_orders, _uow, TimeProvider.System);\n\n    var result = await handler.HandleAsync(order.Id, "customer-1", CancellationToken.None);\n\n    Assert.False(result.IsSuccess);\n    Assert.Equal(409, result.Error.StatusCode);\n    Assert.Equal("order_conflict", result.Error.Code);\n}\n\n[Fact]\npublic async Task Create_WithEmptyLines_Throws()\n{\n    var act = async () => await _service.CreateAsync(\n        new CreateOrderRequest("c1", []), CancellationToken.None);\n\n    await Assert.ThrowsAsync<DomainException>(act);\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Для исключений проверяйте тип через `Assert.ThrowsAsync<T>` или `Assert.ThrowsAnyAsync<T>` для производных.',
                    'Проверяйте значимые поля исключения или ошибки, а не локализованный текст.',
                    '`Assert.Single` возвращает единственный элемент — используйте его вместо `Assert.Equal(1, list.Count)` и индексатора.',
                    '`Assert.Collection` проверяет элементы и их порядок; для множеств без порядка сортируйте или используйте `Assert.Equivalent`.',
                    'Не делайте тест «на всё»: один тест — одно поведение, иначе падение не подскажет причину.',
                  ],
                },
                {
                  type: 'note',
                  text: '`Assert.Throws` требует точного типа исключения: если домен бросает производный тип, тест упадёт — используйте `ThrowsAny`. Не пишите тесты, которые проверяют только, что исключение было: проверяйте его тип и значимые поля. Избегайте ассертов на приватные поля и внутренние вызовы — это делает тесты хрупкими и мешает рефакторингу.',
                },
              ],
            },
            {
              id: 'csharp-backend-l26-s4',
              title: 'Тестируемость и детерминизм',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тестируемость закладывается в дизайн: зависимости времени, случайности и идентификаторов внедряются (`TimeProvider`, генератор id, абстракция над `Random`), а не берутся из статики. Чистые функции и доменные методы тестируются без моков. `TimeProvider` (.NET 8+) подменяется `FakeTimeProvider` из пакета `Microsoft.Extensions.TimeProvider.Testing`: `new FakeTimeProvider(startTime)`, `Advance(TimeSpan)`. Тестовая пирамида: много быстрых unit-тестов, меньше интеграционных с реальной БД, ещё меньше сквозных. Покрытие — диагностика, а не цель: 100% покрытие не гарантирует корректность, а мутационное тестирование (Stryker.NET) показывает, ловят ли тесты изменения. Флаки-тесты чинят или удаляют, а не перезапускают «до зелёного».',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Детерминированный тест времени через FakeTimeProvider',
                  code: 'public sealed class OrderExpiry(TimeProvider time)\n{\n    public bool IsExpired(Order order, TimeSpan ttl) =>\n        order.CreatedAt + ttl < time.GetUtcNow();\n}\n\n[Fact]\npublic void IsExpired_AfterTtl_ReturnsTrue()\n{\n    var start = new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);\n    var fake = new FakeTimeProvider(start);\n    var order = Order.Create("c1", [OrderLine.Create("SKU-1", 1, 10m)], fake);\n    var sut = new OrderExpiry(fake);\n\n    fake.Advance(TimeSpan.FromHours(25));\n\n    Assert.True(sut.IsExpired(order, TimeSpan.FromHours(24)));\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Внедряйте `TimeProvider` и генераторы идентификаторов вместо `DateTime.UtcNow` и `Guid.NewGuid` в домене.',
                    'Используйте Test Data Builder или Object Mother: явно задавайте только значимые для теста поля.',
                    'Пишите быстрые unit-тесты домена и валидаторов; интеграционные — для контрактов и реальных зависимостей.',
                    'Покрытие и мутационное тестирование — инструменты поиска пробелов, а не KPI.',
                    'Флаки-тест — дефект: найдите причину (время, порядок, общий ресурс, сеть) или удалите тест.',
                  ],
                },
                {
                  type: 'note',
                  text: '`TimeProvider` доступен с .NET 8; для более старых версий используют собственный интерфейс часов. Не используйте `DateTime.UtcNow` в домене, если хотите детерминированных тестов и корректной работы с часовыми поясами. Object Mother и Test Data Builder уменьшают шум в тестах: явно указывайте только значимые для теста поля.',
                },
              ],
            },
            {
              id: 'csharp-backend-l26-s5',
              title: 'Проверка: пишем xUnit-тест',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите xUnit-тест для `Order.Cancel()`: после отмены статус равен `OrderStatus.Cancelled`, а повторный вызов выбрасывает `InvalidOperationException`. Используйте `[Fact]`, `Assert.Equal` и `Assert.Throws`.',
                starterCode: 'public sealed class OrderCancelTests\n{\n    [Fact]\n    public void Cancel_ChangesStatus_AndSecondCallThrows()\n    {\n        var order = Order.Create("c1", new[] { OrderLine.Create("SKU-1", 1, 10m) }, TimeProvider.System);\n\n        // ваш тест\n    }\n}',
                placeholder: 'Дополните тест...',
                mustInclude: [
                  { pattern: '\\[Fact\\]', message: 'Нужен атрибут [Fact].' },
                  { pattern: 'order\\.Cancel\\(', message: 'Вызовите order.Cancel(...) в тесте.' },
                  { pattern: 'Assert\\.Equal\\(\\s*OrderStatus\\.Cancelled\\s*,\\s*order\\.Status\\s*\\)', message: 'Проверьте статус через Assert.Equal(OrderStatus.Cancelled, order.Status).' },
                  { pattern: 'Assert\\.Throws<InvalidOperationException>\\(', message: 'Повторный вызов проверьте через Assert.Throws<InvalidOperationException>.' },
                ],
                explanation:
                  'Пример: `order.Cancel("c1"); Assert.Equal(OrderStatus.Cancelled, order.Status); Assert.Throws<InvalidOperationException>(() => order.Cancel("c1"));`. Тест проверяет и успешный исход, и нарушение инварианта при повторной отмене. Не сравнивайте текст исключения: тип и статус — стабильная часть контракта.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l27',
          title: 'Интеграционные тесты API: WebApplicationFactory',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l27-s1',
              title: 'WebApplicationFactory: приложение в памяти',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`WebApplicationFactory<TEntryPoint>` из пакета `Microsoft.AspNetCore.Mvc.Testing` поднимает приложение в памяти на TestServer: HTTP-запросы идут через `HttpClient` без реального сокета. Точка входа — класс `Program`; при top-level statements добавьте `public partial class Program { }` в конец файла, иначе фабрика не найдёт тип. `CreateClient()` возвращает клиент; `WithWebHostBuilder(builder => builder.ConfigureTestServices(services => ...))` позволяет переопределить регистрации (выполняется после регистраций приложения), `UseEnvironment("Testing")` включает тестовую конфигурацию. Через `factory.Services.CreateScope()` можно достать сервисы и проверить состояние БД. Каждый тестовый класс с собственной фабрикой получает свой сервер; для общих ресурсов используйте `IClassFixture`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Точка входа для фабрики и первая интеграционная проверка',
                  code: '// Program.cs (в конце файла)\npublic partial class Program { }\n\n// Тест\npublic sealed class OrdersApiTests : IClassFixture<WebApplicationFactory<Program>>\n{\n    private readonly HttpClient _client;\n\n    public OrdersApiTests(WebApplicationFactory<Program> factory)\n    {\n        _client = factory.WithWebHostBuilder(builder =>\n        {\n            builder.UseEnvironment("Testing");\n        }).CreateClient();\n    }\n\n    [Fact]\n    public async Task PostOrder_ReturnsCreated()\n    {\n        var response = await _client.PostAsJsonAsync("/api/orders",\n            new CreateOrderRequest("c1", [new CreateOrderLine("SKU-1", 1)]));\n\n        Assert.Equal(HttpStatusCode.Created, response.StatusCode);\n    }\n}',
                },
                {
                  type: 'table',
                  head: ['Член фабрики', 'Назначение'],
                  rows: [
                    ['`CreateClient()`', '`HttpClient` поверх TestServer, без реальной сети'],
                    ['`ConfigureTestServices`', 'Переопределение регистраций после регистраций приложения'],
                    ['`UseEnvironment`', 'Окружение и его конфигурация (`appsettings.Testing.json`)'],
                    ['`Services.CreateScope()`', 'Доступ к scoped-сервисам и БД для проверок'],
                    ['`WithWebHostBuilder`', 'Производная фабрика с дополнительными изменениями'],
                  ],
                },
                {
                  type: 'note',
                  text: '`WebApplicationFactory` работает с приложениями на `WebApplication` или `IHost`; для внутреннего `Program` в top-level statements нужен публичный partial-класс или `InternalsVisibleTo`. `ConfigureTestServices` выполняется после `ConfigureServices`, поэтому переопределение работает; `ConfigureServices` в `WithWebHostBuilder` — до, и его могут перезаписать регистрации приложения. Не используйте фабрику для проверки реального TLS, Kestrel или сети — это тесты уровня приложения.',
                },
              ],
            },
            {
              id: 'csharp-backend-l27-s2',
              title: 'База данных в интеграционных тестах',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Для интеграционных тестов нужна реальная БД, максимально близкая к production: PostgreSQL в Testcontainers, а не EF InMemory (он не проверяет SQL, ограничения, транзакции и поведение провайдера) и обычно не SQLite (другой диалект и конкурентность). Изоляция: отдельная база или схема на тестовый класс; миграции применяются при старте фикстуры; данные очищаются между тестами (truncate таблиц, Respawn, откат транзакции). Откат транзакции на каждый тест прост, но ломается, если приложение само управляет транзакциями (outbox, `SaveChanges` с явной транзакцией): вложенность и savepoints работают не всегда. Надёжнее — уникальная БД на класс и очистка таблиц перед тестом. Подключение подменяйте через конфигурацию (`builder.UseSetting("ConnectionStrings:Default", ...)`), а не переписыванием всех регистраций.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Фикстура контейнера, фабрика с подменой connection string и очистка',
                  code: 'public sealed class PostgresFixture : IAsyncLifetime\n{\n    public PostgreSqlContainer Container { get; } = new PostgreSqlBuilder()\n        .WithImage("postgres:16-alpine")\n        .Build();\n\n    public Task InitializeAsync() => Container.StartAsync();\n    public Task DisposeAsync() => Container.DisposeAsync().AsTask();\n}\n\npublic sealed class ApiFactory(PostgresFixture postgres) : WebApplicationFactory<Program>\n{\n    protected override void ConfigureWebHost(IWebHostBuilder builder)\n    {\n        builder.UseEnvironment("Testing");\n        builder.UseSetting("ConnectionStrings:Default", postgres.Container.GetConnectionString());\n    }\n}\n\n// Очистка перед тестом\nawait using var scope = _factory.Services.CreateAsyncScope();\nvar db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\nawait db.Database.ExecuteSqlRawAsync(\n    "TRUNCATE TABLE \\"OrderLines\\", \\"Orders\\", \\"Outbox\\" RESTART IDENTITY CASCADE");',
                },
                {
                  type: 'table',
                  head: ['Подход', 'Точность', 'Скорость', 'Изоляция'],
                  rows: [
                    ['PostgreSQL в Testcontainers', 'Высокая', 'Средняя', 'Своя БД или схема, очистка таблиц'],
                    ['SQLite in-memory', 'Средняя или низкая', 'Высокая', 'Отдельное соединение на тест'],
                    ['EF InMemory', 'Низкая', 'Высокая', 'Нет SQL, транзакций и ограничений'],
                    ['Транзакция с откатом', 'Высокая', 'Высокая', 'Ломается при собственных транзакциях приложения'],
                    ['Respawn и truncate', 'Высокая', 'Средняя', 'Явная очистка перед тестом'],
                  ],
                },
                {
                  type: 'note',
                  text: 'EF InMemory не поддерживает транзакции, ограничения, raw SQL и реляционные операторы — тесты на нём проходят там, где production упадёт. Откат транзакции на тест не работает, если приложение вызывает `BeginTransaction` или `SaveChanges` в собственной транзакции и использует outbox: используйте отдельную БД и очистку. Применяйте миграции в тестах, а не `EnsureCreated`, — это заодно проверяет сами миграции.',
                },
              ],
            },
            {
              id: 'csharp-backend-l27-s3',
              title: 'Аутентификация и внешние зависимости в тестах',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В интеграционных тестах аутентификацию подменяют тестовой схемой: `AddAuthentication("Test").AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", _ => {})`, где handler читает заголовки `X-Test-User`, `X-Test-Role` и создаёт `ClaimsPrincipal`. Это позволяет проверять авторизацию без реального IdP; для проверки самой валидации JWT пишите отдельные тесты с токенами, подписанными тестовым ключом. Внешние HTTP-зависимости заменяйте: типизированный клиент — через `AddHttpClient<T>().ConfigurePrimaryHttpMessageHandler(() => new StubHandler(...))`, именованный — через подмену `HttpMessageHandler`; почту и брокер — фейками. Тестовый handler не должен попадать в production-сборку: держите его в тестовом проекте и подключайте только в `Testing`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Тестовая схема аутентификации по заголовкам',
                  code: 'public sealed class TestAuthHandler(\n    IOptionsMonitor<AuthenticationSchemeOptions> options,\n    ILoggerFactory logger,\n    UrlEncoder encoder)\n    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)\n{\n    protected override Task<AuthenticateResult> HandleAuthenticateAsync()\n    {\n        var subject = Request.Headers["X-Test-User"].ToString();\n        if (string.IsNullOrEmpty(subject))\n            return Task.FromResult(AuthenticateResult.NoResult());\n\n        var claims = new List<Claim> { new("sub", subject) };\n        claims.AddRange(Request.Headers["X-Test-Role"].ToString()\n            .Split(\',\', StringSplitOptions.RemoveEmptyEntries)\n            .Select(role => new Claim("role", role)));\n\n        var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, "Test"));\n        return Task.FromResult(AuthenticateResult.Success(\n            new AuthenticationTicket(principal, "Test")));\n    }\n}\n\n// в ConfigureTestServices\nservices.AddAuthentication("Test")\n    .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", _ => { });\nservices.Configure<AuthenticationOptions>(o =>\n{\n    o.DefaultAuthenticateScheme = "Test";\n    o.DefaultChallengeScheme = "Test";\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Тестируйте и успешные, и отказные сценарии: 401 без пользователя, 403 без роли, 404 для чужого ресурса.',
                    'Не отключайте авторизацию глобально ради удобства тестов — тесты перестанут ловить дыры.',
                    'Реальную валидацию JWT проверяйте отдельно: токен с неверной подписью, истёкший, с чужим audience.',
                    'Внешние HTTP-вызовы подменяйте обработчиком, а не сетью; брокер и почту — фейками или контейнерами.',
                    'Тестовые ключи и handler держите в тестовом проекте, не в production-сборке.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Тестовый handler не должен попадать в production-сборку: он обходит реальную аутентификацию. Проверяйте и позитивные, и негативные сценарии. Если тестовая схема зарегистрирована, но `DefaultAuthenticateScheme` не изменён, приложение продолжит использовать production-схему и тесты получат 401 — настраивайте default-схемы явно.',
                },
              ],
            },
            {
              id: 'csharp-backend-l27-s4',
              title: 'Что проверять интеграционно и как не флакать',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Интеграционно проверяйте то, что нельзя надёжно проверить юнитами: маршрутизацию, привязку и валидацию, коды и контракт ProblemDetails, аутентификацию и авторизацию, маппинг EF Core и реальный SQL, транзакции, outbox, миграции. Не дублируйте unit-тесты домена. Асинхронные побочные эффекты (outbox-диспетчер, письма) проверяйте опросом с таймаутом, а не `Thread.Sleep`; фоновые сервисы в тестах либо отключайте, либо изолируйте. Флаки возникают из-за общей БД, параллельных коллекций, реальных часов, сети и порядка тестов; лечите причину. Запускайте интеграционные тесты в CI с Docker; локально они тоже должны быть воспроизводимы.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Проверка, что заказ и outbox-сообщение сохранены одной транзакцией',
                  code: '[Fact]\npublic async Task PostOrder_PersistsOrderAndOutboxInSameTransaction()\n{\n    using var client = _factory.CreateClient();\n    var response = await client.PostAsJsonAsync("/api/orders",\n        new CreateOrderRequest("customer-1", [new CreateOrderLine("SKU-1", 2)]));\n    Assert.Equal(HttpStatusCode.Created, response.StatusCode);\n\n    await using var scope = _factory.Services.CreateAsyncScope();\n    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n    var order = await db.Orders.Include(o => o.Lines).SingleAsync();\n    var outbox = await db.Outbox.SingleAsync();\n\n    Assert.Equal(2, order.Lines.Single().Quantity);\n    Assert.Equal(nameof(OrderCreated), outbox.Type.Split(\'.\').Last());\n    Assert.Null(outbox.ProcessedAt);\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Проверяйте контракт (статус, content-type, поля, ProblemDetails), а не только 2xx.',
                    'Проверяйте состояние БД после запроса: строки, outbox, транзакционные эффекты.',
                    'Отключайте фоновые диспетчеры в `Testing` или изолируйте их данные, если они мешают другим тестам.',
                    'Ожидайте асинхронные эффекты опросом с таймаутом, а не фиксированной задержкой.',
                    'Давайте каждому тесту свою БД или очищайте таблицы; не полагайтесь на порядок тестов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не используйте `Thread.Sleep` для ожидания фоновых эффектов: время сна зависит от машины и нагрузки. Пишите helper, который опрашивает условие с интервалом и общим таймаутом, и падает с понятным сообщением. Если фоновый диспетчер стартует в тесте и портит данные других тестов, отключайте hosted services в `Testing` или давайте каждому тесту свою БД и очередь.',
                },
              ],
            },
            {
              id: 'csharp-backend-l27-s5',
              title: 'Проверка: класс для тестов в памяти',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется класс из пакета `Microsoft.AspNetCore.Mvc.Testing`, который поднимает приложение в памяти для интеграционных тестов?',
                accepted: ['WebApplicationFactory', 'WebApplicationFactory<Program>', 'WebApplicationFactory<TEntryPoint>', 'WebApplicationFactory<Program> (с partial Program)'],
                placeholder: 'имя класса',
                hint: 'Он параметризуется точкой входа приложения и создаёт HttpClient поверх TestServer.',
                explanation:
                  '`WebApplicationFactory<TEntryPoint>` поднимает приложение на TestServer в памяти, поэтому тесты не занимают реальный порт и не требуют сети. Точкой входа обычно служит `Program`; для top-level statements нужен `public partial class Program { }`, чтобы тип был доступен тестовому проекту.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l28',
          title: 'Testcontainers: настоящие зависимости в тестах',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l28-s1',
              title: 'Зачем Testcontainers и как он устроен',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Testcontainers for .NET запускает реальные зависимости (PostgreSQL, Redis, RabbitMQ, Kafka, SQL Server, LocalStack) в Docker на время тестов: образ поднимается, порт публикуется, connection string возвращается, контейнер удаляется после теста. Это даёт высокую точность: проверяются реальный SQL, ограничения, транзакции, миграции и поведение драйвера. Цена — время старта и требования к среде: нужен Docker-демон, в CI — DinD или runner с Docker. Образы закрепляйте по версии или дайджесту, а не `latest`. Контейнер обычно поднимают один раз на тестовую сборку или коллекцию (fixture), а не на каждый тест. `Ryuk` (resource reaper) удаляет контейнеры после завершения процесса; в ограниченных средах его отключают осознанно и чистят вручную. Для запуска тестов без Docker используйте unit-тесты и явно помеченные интеграционные тесты.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Запуск PostgreSQL в контейнере и получение строки подключения',
                  code: 'await using var postgres = new PostgreSqlBuilder()\n    .WithImage("postgres:16-alpine")\n    .WithDatabase("orders_tests")\n    .WithUsername("app")\n    .WithPassword("app")\n    .Build();\n\nawait postgres.StartAsync();\nvar connectionString = postgres.GetConnectionString();',
                },
                {
                  type: 'table',
                  head: ['Модуль', 'Образ', 'Для чего'],
                  rows: [
                    ['`PostgreSqlBuilder`', '`postgres`', 'Основная БД и её диалект'],
                    ['`MsSqlBuilder`', '`mssql/server`', 'Специфика SQL Server'],
                    ['`RedisBuilder`', '`redis`', 'Кэш, распределённые блокировки'],
                    ['`RabbitMqBuilder`', '`rabbitmq`', 'Брокер, доставка outbox-сообщений'],
                    ['`KafkaBuilder`', '`apache/kafka`', 'Потоки событий'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не запускайте контейнер на каждый тест: старт PostgreSQL занимает секунды, и набор тестов станет невыносимым. Не используйте `latest` и плавающие теги: тесты должны быть воспроизводимы. В CI с ограниченной памятью следите за числом одновременно запущенных контейнеров: xUnit параллелит классы, а значит, и контейнеры.',
                },
              ],
            },
            {
              id: 'csharp-backend-l28-s2',
              title: 'PostgreSQL в WebApplicationFactory',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Правильная связка: фикстура `IAsyncLifetime` поднимает контейнер и держит его на время тестовой коллекции; `WebApplicationFactory<Program>` переопределяет строку подключения через `UseSetting("ConnectionStrings:Default", ...)`; миграции применяются один раз после старта контейнера. Для изоляции тестов используйте отдельную схему или БД на класс либо очистку таблиц перед каждым тестом (`TRUNCATE ... RESTART IDENTITY CASCADE`). Если приложение поддерживает собственные транзакции, откат внешней транзакции на тест не сработает — очищайте данные. `IClassFixture<PostgresFixture>` делит контейнер между тестами класса; `ICollectionFixture` — между классами одной коллекции. В xUnit v2 методы `IAsyncLifetime` возвращают `Task`, в v3 — `ValueTask`.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Фикстура, фабрика и жизненный цикл тестового класса',
                  code: 'public sealed class PostgresFixture : IAsyncLifetime\n{\n    public PostgreSqlContainer Container { get; } = new PostgreSqlBuilder()\n        .WithImage("postgres:16-alpine")\n        .Build();\n\n    public Task InitializeAsync() => Container.StartAsync();\n    public Task DisposeAsync() => Container.DisposeAsync().AsTask();\n}\n\npublic sealed class ApiFactory(PostgresFixture postgres) : WebApplicationFactory<Program>\n{\n    protected override void ConfigureWebHost(IWebHostBuilder builder)\n    {\n        builder.UseEnvironment("Testing");\n        builder.UseSetting("ConnectionStrings:Default", postgres.Container.GetConnectionString());\n    }\n}\n\npublic sealed class OrdersApiTests(PostgresFixture postgres)\n    : IClassFixture<PostgresFixture>, IAsyncLifetime\n{\n    private ApiFactory _factory = null!;\n\n    public async Task InitializeAsync()\n    {\n        _factory = new ApiFactory(postgres);\n        using var scope = _factory.Services.CreateScope();\n        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n        await db.Database.MigrateAsync();\n    }\n\n    public async Task DisposeAsync() => await _factory.DisposeAsync();\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Применяйте миграции один раз на фикстуру, а не `EnsureCreated`.',
                    'Переопределяйте строку подключения через конфигурацию, а не переписывайте регистрации DbContext.',
                    'Изолируйте тесты: отдельная БД/схема или очистка таблиц перед тестом.',
                    'Учитывайте параллелизм xUnit: контейнер на класс или коллекцию, уникальные имена очередей и БД.',
                    'Освобождайте фабрику и контейнер в `DisposeAsync`; не оставляйте процессы Docker после тестов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Переопределение `DbContextOptions` через `RemoveAll` хрупко: в новых версиях EF Core регистраций может быть больше (например, `IDbContextOptionsConfiguration<T>`). Надёжнее переопределить строку подключения в конфигурации и оставить регистрацию приложения как есть — заодно проверяется реальная конфигурация DI. Если без замены сервисов не обойтись, удаляйте все связанные регистрации и проверяйте, что приложение стартует.',
                },
              ],
            },
            {
              id: 'csharp-backend-l28-s3',
              title: 'Redis, RabbitMQ и другие зависимости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Redis: `RedisBuilder` с образом `redis:7-alpine`, `GetConnectionString()` возвращает адрес; подменяйте `ConnectionStrings:Redis` и используйте реальный `IDistributedCache`. RabbitMQ: `RabbitMqBuilder`, дождитесь готовности (`Wait.ForUnixContainer().UntilCommandIsCompleted("rabbitmq-diagnostics", "-q", "ping")` или `UntilPortIsAvailable`), затем создайте тестовый коннектор и канал; между тестами очищайте очереди или используйте уникальные имена очередей на тест. Kafka: `KafkaBuilder` в KRaft-режиме, `GetBootstrapAddress()`. Для HTTP-зависимостей — WireMock-контейнер с заглушками. Не поднимайте всё сразу: добавляйте контейнер, только когда тестируете соответствующую интеграцию, иначе набор тестов станет медленным и хрупким.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Redis и RabbitMQ в контейнерах',
                  code: 'await using var redis = new RedisBuilder()\n    .WithImage("redis:7-alpine")\n    .Build();\nawait redis.StartAsync();\n\nawait using var rabbit = new RabbitMqBuilder()\n    .WithImage("rabbitmq:3.13-management-alpine")\n    .Build();\nawait rabbit.StartAsync();\n\nvar redisConnection = redis.GetConnectionString();\nvar amqp = rabbit.GetConnectionString();',
                },
                {
                  type: 'table',
                  head: ['Зависимость', 'Что проверять', 'Особенность'],
                  rows: [
                    ['Redis', 'Кэш, распределённые блокировки, TTL', 'Очищайте базу между тестами или используйте уникальный префикс'],
                    ['RabbitMQ', 'Публикация, консьюмеры, DLQ, повторы', 'Порт открыт раньше готовности; нужна wait strategy'],
                    ['Kafka', 'Партиции, порядок, консьюмер-группы', 'Тяжёлый старт, запускайте только в нужных тестах'],
                    ['WireMock', 'HTTP-контракт внешнего API, ошибки, таймауты', 'Заглушки задаются на тест, не заменяют контрактные тесты'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Открытый порт не означает готовность сервиса: RabbitMQ отвечает на порт раньше, чем готов принимать AMQP-операции, поэтому используйте wait strategy. Состояние брокера живёт между тестами: уникальные имена очередей или purge в setup. Kafka в контейнере тяжёл для CI — запускайте его только в тестах интеграции с брокером, а не в каждом прогоне.',
                },
              ],
            },
            {
              id: 'csharp-backend-l28-s4',
              title: 'Альтернативы и пирамида тестов backend',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Пирамида тестов backend: много быстрых unit-тестов домена и валидаторов; компонентные и интеграционные тесты с реальной БД для API, маппинга и транзакций; немного сквозных тестов критичных сценариев. Testcontainers — основной инструмент интеграционных тестов, но не единственный: SQLite in-memory быстрее, однако не проверяет диалект и конкурентность PostgreSQL; EF InMemory не проверяет реляционную семантику; Respawn помогает очищать общую БД. Выбирайте по тому, какие риски вы хотите покрыть. Держите тесты быстрыми и стабильными: время прогона — часть developer experience; медленные тесты запускают реже. Не превращайте интеграционные тесты в копию ручного тестирования: каждый должен отвечать на конкретный вопрос.',
                },
                {
                  type: 'table',
                  head: ['Подход', 'Точность', 'Скорость', 'Когда'],
                  rows: [
                    ['PostgreSQL в Testcontainers', 'Высокая', 'Средняя', 'API, EF Core, транзакции, миграции'],
                    ['SQLite in-memory', 'Средняя', 'Высокая', 'Быстрые тесты, не зависящие от диалекта'],
                    ['EF InMemory', 'Низкая', 'Высокая', 'Не рекомендуется'],
                    ['Respawn и общая БД', 'Высокая', 'Высокая', 'Очистка между тестами'],
                    ['WireMock-контейнер', 'Высокая для HTTP-контрактов', 'Средняя', 'Внешние API'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Помощник очистки таблиц между тестами',
                  code: 'public static async Task ResetDatabaseAsync(IServiceProvider services)\n{\n    await using var scope = services.CreateAsyncScope();\n    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();\n    await db.Database.ExecuteSqlRawAsync(\n        "TRUNCATE TABLE \\"OrderLines\\", \\"Orders\\", \\"Outbox\\" RESTART IDENTITY CASCADE");\n}',
                },
                {
                  type: 'note',
                  text: 'EF InMemory не поддерживает транзакции, ограничения, raw SQL и реляционные операторы — тесты на нём проходят там, где production упадёт. Testcontainers не проверяет вашу инфраструктуру (сеть, IAM, прокси, TLS) — для этого нужны стенд и smoke-тесты. Не гонитесь за 100% покрытия интеграционными тестами: они дорогие и медленные, а их ценность — в проверке сквозных контрактов и реальных зависимостей.',
                },
              ],
            },
            {
              id: 'csharp-backend-l28-s5',
              title: 'Проверка: утверждения о Testcontainers',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про Testcontainers for .NET?',
                options: [
                  { id: 'a', text: 'Запускает реальные образы БД или брокера в Docker, обычно один контейнер на тестовый класс или сборку' },
                  { id: 'b', text: 'Полностью заменяет интеграционные тесты unit-тестами' },
                  { id: 'c', text: 'Требует Docker-демон в среде выполнения тестов' },
                  { id: 'd', text: 'Образы нужно закреплять по версии или дайджесту, а не использовать `latest`' },
                  { id: 'e', text: 'EF InMemory даёт ту же точность SQL, что и контейнер PostgreSQL' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Testcontainers поднимает реальные зависимости в Docker и требует Docker-демон; образы закрепляют для воспроизводимости. Контейнер на класс или сборку amortizes время старта. Он не заменяет unit-тесты и не делает EF InMemory точнее: InMemory не проверяет SQL, ограничения и транзакции.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l29',
          title: 'Наблюдаемость: OpenTelemetry, метрики и health checks',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l29-s1',
              title: 'Три столпа и настройка OpenTelemetry',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Наблюдаемость строится на трёх сигналах: логи (что произошло), метрики (агрегаты и тренды), трейсы (путь запроса и время шагов). OpenTelemetry — вендор-нейтральный стандарт сбора: SDK инструментирует ASP.NET Core, `HttpClient`, EF Core, runtime и экспортирует данные по OTLP в коллектор или бэкенд. В .NET: `AddOpenTelemetry().ConfigureResource(...).WithTracing(...).WithMetrics(...).WithLogging(...)`, затем `AddOtlpExporter()`. Нужны пакеты `OpenTelemetry.Extensions.Hosting`, `OpenTelemetry.Instrumentation.AspNetCore`, `OpenTelemetry.Instrumentation.Http`, `OpenTelemetry.Instrumentation.EntityFrameworkCore` (может быть prerelease), `OpenTelemetry.Instrumentation.Runtime`, `OpenTelemetry.Exporter.OpenTelemetryProtocol`. Настройки экспортёра обычно берутся из переменных окружения (`OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_SERVICE_NAME`). Collector собирает, обогащает и маршрутизирует данные; приложению не нужно знать о бэкенде. Инструментация не бесплатна: включайте то, что используете, и настраивайте сэмплирование.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'OpenTelemetry для трейсов и метрик с OTLP-экспортом',
                  code: 'builder.Services.AddOpenTelemetry()\n    .ConfigureResource(resource => resource\n        .AddService("orders-api", serviceVersion: "1.4.0"))\n    .WithTracing(tracing => tracing\n        .AddAspNetCoreInstrumentation()\n        .AddHttpClientInstrumentation()\n        .AddSource("Orders.Application")\n        .AddOtlpExporter())\n    .WithMetrics(metrics => metrics\n        .AddAspNetCoreInstrumentation()\n        .AddHttpClientInstrumentation()\n        .AddRuntimeInstrumentation()\n        .AddMeter("Orders.Api")\n        .AddOtlpExporter());',
                },
                {
                  type: 'mermaid',
                  caption: 'Три сигнала наблюдаемости и коллектор',
                  code: 'flowchart LR\n  A["orders-api"] --> B["Логи"]\n  A --> C["Метрики"]\n  A --> D["Трейсы"]\n  B --> E["OTLP Collector"]\n  C --> E\n  D --> E\n  E --> F["Хранилище, дашборды, алерты"]',
                },
                {
                  type: 'table',
                  head: ['Сигнал', 'На какой вопрос отвечает', 'Пример данных'],
                  rows: [
                    ['Логи', 'Что именно случилось', 'Событие с полями, ошибка, идентификатор трассы'],
                    ['Метрики', 'Насколько всё плохо и как меняется', 'Latency p99, error rate, длина очереди'],
                    ['Трейсы', 'Где именно тормозит', 'Span\'ы по сервисам и БД, время шагов'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не включайте одновременно несколько экспортёров в production без причины: это сеть и CPU. `AddEntityFrameworkCoreInstrumentation` может быть prerelease-пакетом — проверяйте версию; альтернатива — собственный `DbCommandInterceptor` с `ActivitySource`. Не добавляйте в атрибуты span персональные данные, токены и тела запросов. Сэмплирование (head-based или tail-based) снижает объём, но может скрыть редкие ошибки — ошибки сэмплируйте отдельно.',
                },
              ],
            },
            {
              id: 'csharp-backend-l29-s2',
              title: 'Трассировка: Activity, spans и контекст',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Трассировка в .NET строится на `Activity` и `ActivitySource`. ASP.NET Core создаёт Activity на каждый запрос, `HttpClient` и инструментация EF — дочерние span\'ы; контекст распространяется через W3C-заголовок `traceparent` автоматически. Свой span: `using var activity = Source.StartActivity("ReserveStock", ActivityKind.Internal)`; атрибуты — `activity?.SetTag("order.id", orderId)`, статус ошибки — `activity?.SetStatus(ActivityStatusCode.Error, ex.Message)`. `ActivitySource` должен быть зарегистрирован в `WithTracing(t => t.AddSource("Orders.Application"))`. Называйте span по операции, а не по методу; не плодите span на каждую строку кода. Baggage передаёт пары ключ-значение между сервисами, но не используйте его для секретов и больших данных.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Собственный span вокруг бизнес-операции',
                  code: 'private static readonly ActivitySource Source = new("Orders.Application");\n\npublic async Task ReserveAsync(Guid orderId, string sku, int qty, CancellationToken ct)\n{\n    using var activity = Source.StartActivity("ReserveStock", ActivityKind.Internal);\n    activity?.SetTag("order.id", orderId);\n    activity?.SetTag("sku", sku);\n\n    try\n    {\n        await _stock.ReserveAsync(sku, qty, ct);\n    }\n    catch (Exception ex)\n    {\n        activity?.SetStatus(ActivityStatusCode.Error, ex.Message);\n        throw;\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Имя span — операция (`ReserveStock`), а не имя метода или URL с идентификаторами.',
                    'Атрибуты — ограниченный набор значимых полей; не кладите туда тело запроса и PII.',
                    'Ошибку помечайте статусом Error и при необходимости добавляйте событие с исключением.',
                    'Проверяйте, что источник зарегистрирован в `WithTracing`, иначе ваши span\'ы не попадут в экспорт.',
                    'Не сохраняйте `Activity.Current` в статические поля: контекст живёт в рамках асинхронного потока выполнения.',
                  ],
                },
                {
                  type: 'note',
                  text: '`Activity.Current` — ambient-контекст; не сохраняйте его в статические поля и не используйте после завершения запроса. `ActivitySource` без подписчиков почти ничего не стоит, но создание Activity с дорогими атрибутами — стоит. Не заменяйте логи трейсами: в спанах нет места для полного контекста, а в логах — для структуры пути запроса. Ошибки помечайте статусом и записывайте исключение в span-событие, но не дублируйте это в каждом слое.',
                },
              ],
            },
            {
              id: 'csharp-backend-l29-s3',
              title: 'Метрики, дашборды и алерты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Метрики в .NET создаются через `System.Diagnostics.Metrics`: `Meter`, `Counter<T>`, `Histogram<T>`, `UpDownCounter<T>`, `ObservableGauge<T>`. Инструментация ASP.NET Core и `HttpClient` даёт стандартные метрики (длительность запросов, число запросов, ошибки), runtime instrumentation — GC, heap, ThreadPool. Для сервиса важны RED-метрики (Rate, Errors, Duration) по каждому эндпоинту и зависимости, а также бизнес-метрики (заказы в минуту, неуспешные оплаты). Метки должны иметь ограниченную кардинальность: нельзя класть `userId`, `orderId` или URL с id — это взорвёт хранилище. Гистограммы дают p50, p95 и p99; выбирайте границы бакетов под SLO. Алерты стройте на симптомах (доля ошибок, p99 latency, насыщение) и error budget, а не на каждом скачке CPU. `dotnet-counters` и `dotnet-monitor` помогают смотреть метрики локально.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Счётчик и гистограмма бизнес-метрик',
                  code: 'private static readonly Meter Meter = new("Orders.Api");\nprivate static readonly Counter<long> OrdersCreated =\n    Meter.CreateCounter<long>("orders.created");\nprivate static readonly Histogram<double> PaymentDuration =\n    Meter.CreateHistogram<double>("payments.duration", unit: "s");\n\n// Использование\nOrdersCreated.Add(1, new KeyValuePair<string, object?>("status", "confirmed"));\nvar started = Stopwatch.GetTimestamp();\ntry\n{\n    await _payments.ChargeAsync(order, ct);\n}\nfinally\n{\n    PaymentDuration.Record(Stopwatch.GetElapsedTime(started).TotalSeconds,\n        new KeyValuePair<string, object?>("provider", "stripe"));\n}',
                },
                {
                  type: 'table',
                  head: ['Метрика', 'Тип', 'Назначение'],
                  rows: [
                    ['`http.server.request.duration`', 'Histogram', 'Latency и SLO по эндпоинтам'],
                    ['`orders.created`', 'Counter', 'Бизнес-объём'],
                    ['`orders.queue.length`', 'ObservableGauge', 'Насыщение очереди'],
                    ['`runtime.gc.pause.time`', 'Histogram', 'Влияние GC на latency'],
                    ['`payments.failed`', 'Counter', 'Алерты по оплатам'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Метрики — агрегаты: не кладите в метки идентификаторы запросов и пользователей. Не алертите на каждый высокий CPU: он может быть высоким при нормальной latency. Алерт на ошибки и latency по SLO, а причину ищите в трейсах и метриках насыщения. Дашборды должны быть привязаны к алертам: инженер по алерту должен за минуту видеть, что происходит.',
                },
              ],
            },
            {
              id: 'csharp-backend-l29-s4',
              title: 'Логи, корреляция и health checks',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Логи должны быть структурированными и коррелированными: в каждой записи — `traceId`, `spanId`, сервис, окружение, версия. OpenTelemetry logging (или провайдер, обогащающий логи из `Activity.Current`) добавляет корреляцию автоматически. Health checks: liveness отвечает, жив ли процесс (без внешних зависимостей), readiness — готов ли принимать трафик (БД, Redis, брокер, применённые миграции), startup — для медленного старта. В ASP.NET Core: `AddHealthChecks().AddDbContextCheck<AppDbContext>("db")` (пакет `Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore`), `AddRedis`, `AddNpgSql`; `MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false })` и `/health/ready` с тегами. Liveness не должен зависеть от БД: иначе недоступность БД перезапустит все pod\'ы и усугубит сбой. Проверки должны быть быстрыми и с таймаутом.',
                },
                {
                  type: 'code',
                  lang: 'csharp',
                  caption: 'Liveness без зависимостей и readiness с проверками',
                  code: 'builder.Services.AddHealthChecks()\n    .AddDbContextCheck<AppDbContext>("db", tags: ["ready"])\n    .AddRedis(builder.Configuration.GetConnectionString("Redis")!, "redis", tags: ["ready"]);\n\napp.MapHealthChecks("/health/live", new HealthCheckOptions\n{\n    Predicate = _ => false\n});\napp.MapHealthChecks("/health/ready", new HealthCheckOptions\n{\n    Predicate = check => check.Tags.Contains("ready")\n});',
                },
                {
                  type: 'list',
                  items: [
                    'Liveness проверяет только процесс; readiness — готовность принимать трафик.',
                    'Readiness не должна проходить во время остановки: приложение дренирует запросы.',
                    'Проверки — быстрые, с таймаутом и без тяжёлых запросов к БД.',
                    'Эндпоинты health — на внутреннем порту/сети или за авторизацией.',
                    'Проверяйте, что health-check не создаёт шум в логах и метриках.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Liveness, зависящий от БД, — классическая причина каскадного отказа: БД недоступна, все pod\'ы перезапускаются, приложение не успевает восстановиться. Readiness при остановке должен становиться false, чтобы балансировщик перестал слать трафик до завершения активных запросов. Health check не заменяет метрики и алерты: он отвечает только на вопрос «можно ли слать трафик сейчас».',
                },
              ],
            },
            {
              id: 'csharp-backend-l29-s5',
              title: 'Проверка: инструмент и назначение',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент наблюдаемости и его назначение.',
                pairs: [
                  { left: '`ActivitySource`', right: 'Создание собственных трейсов и span\'ов' },
                  { left: '`Meter`', right: 'Создание счётчиков и гистограмм' },
                  { left: 'OTLP exporter', right: 'Отправка телеметрии в коллектор или бэкенд' },
                  { left: '`AddDbContextCheck`', right: 'Health check доступности базы данных' },
                  { left: '`traceparent`', right: 'W3C-заголовок распространения контекста трассировки' },
                ],
                explanation:
                  '`ActivitySource` — источник пользовательских span\'ов, `Meter` — источник метрик. OTLP exporter отправляет данные в коллектор или бэкенд. `AddDbContextCheck` регистрирует health check БД. `traceparent` — стандартный заголовок W3C Trace Context, который связывает span\'ы между сервисами.',
              },
            },
          ],
        },
        {
          id: 'csharp-backend-l30',
          title: 'Производительность, контейнеры и production-деплой',
          minutes: 45,
          steps: [
            {
              id: 'csharp-backend-l30-s1',
              title: 'Методика: измеряй, потом оптимизируй',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Производительность начинается с цели: SLO по latency (например, p99 меньше 300 мс), throughput и error rate. Нагрузочный тест должен воспроизводить реалистичный профиль запросов и данные, близкие к production; инструменты — k6, NBomber, Crank и другие. Закон Литтла `L = λ × W` (число запросов в системе равно интенсивности, умноженной на время ответа) помогает понять предел. Оптимизируйте измеренное: профилируйте Release-сборку, смотрите CPU-профиль (`dotnet-trace`), метрики (`dotnet-counters`), дампы (`dotnet-dump`), планы SQL и GC. Типичные горячие точки backend: N+1, синхронные вызовы, лишняя сериализация, большие аллокации, regex без таймаута, избыточное логирование, отсутствие индексов. Микробенчмарки BenchmarkDotNet полезны для локальных сравнений, но не заменяют нагрузочный тест сервиса.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Мониторинг счётчиков и сбор CPU-профиля процесса',
                  code: 'dotnet-counters monitor --process-id 1234 --counters System.Runtime,Microsoft.AspNetCore.Hosting\ndotnet-trace collect --process-id 1234 --profile cpu-sampling',
                },
                {
                  type: 'table',
                  head: ['Симптом', 'Инструмент', 'Вероятная причина'],
                  rows: [
                    ['Высокая latency при низком CPU', 'Трейсы, `dotnet-counters`', 'Блокировки, синхронные ожидания, N+1'],
                    ['Высокий CPU', '`dotnet-trace`, профиль', 'Аллокации, сериализация, циклы, GC'],
                    ['Пики latency и паузы', 'GC-метрики, `dotnet-trace`', 'LOH, большие аллокации, режим GC'],
                    ['Рост памяти', 'Дамп, метрики', 'Утечки, кэши без границ'],
                    ['Медленные запросы к БД', 'Планы, логи SQL', 'Индексы, N+1, устаревшая статистика'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Микробенчмарк не равен production: JIT, прогрев, конкуренция, сеть и БД меняют картину. Запускайте BenchmarkDotNet в Release с прогревом и не делайте вывод по одному запуску. Нагрузочный тест без реалистичных данных и сценариев обманывает: кэш прогревается, индексы работают не так, как на «грязных» данных.',
                },
              ],
            },
            {
              id: 'csharp-backend-l30-s2',
              title: 'Контейнер: многостадийная сборка и безопасный образ',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Production-образ собирайте многостадийно: на стадии сборки — SDK-образ, restore по копии csproj для кэширования слоёв, `dotnet publish -c Release`; в финальный образ — только `aspnet` runtime и опубликованные файлы. Запускайте от непривилегированного пользователя (`USER $APP_UID` или chiseled-образы, которые уже non-root), не тащите SDK и исходники в runtime-образ, не кладите секреты в слои и `.dockerignore` лишнее. Kestrel в контейнере по умолчанию слушает 8080 (`ASPNETCORE_HTTP_PORTS`). Терминация TLS — на ingress или прокси; внутри можно HTTP. `DOTNET_EnableDiagnostics=0` отключает диагностические порты ценой потери `dotnet-monitor`, `PublishReadyToRun` ускоряет старт, `PublishTrimmed` и AOT требуют проверки reflection и EF. Тег образа — неизменяемый (версия или digest), а не `latest`.',
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Многостадийный Dockerfile: SDK для сборки, aspnet для запуска',
                  code: 'FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build\nWORKDIR /src\nCOPY *.sln ./\nCOPY src/Api/Api.csproj src/Api/\nRUN dotnet restore src/Api/Api.csproj\nCOPY . .\nRUN dotnet publish src/Api/Api.csproj -c Release -o /app/publish /p:UseAppHost=false\n\nFROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final\nWORKDIR /app\nENV ASPNETCORE_HTTP_PORTS=8080\nUSER $APP_UID\nCOPY --from=build /app/publish .\nEXPOSE 8080\nENTRYPOINT ["dotnet", "Api.dll"]',
                },
                {
                  type: 'terminal',
                  terminal: {
                    task: 'Соберите образ с неизменяемым тегом и опубликуйте его в registry.',
                    commands: [
                      {
                        instruction: 'Соберите образ из текущего каталога.',
                        acceptedPatterns: ['^docker\\s+build\\s+-t\\s+registry\\.example\\.com/orders:1\\.4\\.0\\s+\\.$'],
                        output: 'Successfully built 7f3c2a1b9d10\nSuccessfully tagged registry.example.com/orders:1.4.0',
                      },
                      {
                        instruction: 'Отправьте образ в registry.',
                        acceptedPatterns: ['^docker\\s+push\\s+registry\\.example\\.com/orders:1\\.4\\.0$'],
                        output: '1.4.0: digest: sha256:9c1f... size: 1789',
                      },
                    ],
                    solution:
                      'docker build -t registry.example.com/orders:1.4.0 .\ndocker push registry.example.com/orders:1.4.0',
                    hint: 'Тег фиксируйте версией или digest; latest в production не используйте.',
                  },
                },
                {
                  type: 'note',
                  text: 'SDK в runtime-образе — лишняя поверхность атаки и лишние сотни мегабайт. Запуск от root в контейнере опасен: компрометация процесса даёт больше прав. Chiseled-образы не содержат shell, поэтому healthcheck-команду в Dockerfile не добавить — используйте HTTP-проверки оркестратора. `InvariantGlobalization=true` уменьшает образ, но ломает культуры, форматы и сравнение строк — проверяйте, нужен ли он.',
                },
              ],
            },
            {
              id: 'csharp-backend-l30-s3',
              title: 'Оркестрация: probes, rolling update и graceful shutdown',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В Kubernetes и других оркестраторах задайте три пробы: startup для медленного старта, readiness для готовности принимать трафик и liveness для проверки, жив ли процесс. Liveness не должен проверять БД. `terminationGracePeriodSeconds` должен быть больше `HostOptions.ShutdownTimeout` плюс запас: при SIGTERM приложение перестаёт принимать новые запросы, дренирует активные и завершает фоновые задачи. Readiness во время остановки должен стать false, чтобы балансировщик перестал слать трафик. `preStop`-хук с небольшой задержкой помогает, если балансировщик не успевает заметить. Rolling update с `maxUnavailable: 0` и `maxSurge: 1`, минимум две реплики, PodDisruptionBudget. Приложение должно быть stateless: сессии в Redis или БД, общие ключи Data Protection, локальный кэш допустим только как ускоритель. Ресурсы: requests и limits по CPU и памяти; помните про троттлинг CPU и лимит памяти, который учитывает GC.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Deployment с пробами, ресурсами и запасом на остановку',
                  code: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: orders-api\nspec:\n  replicas: 2\n  strategy:\n    rollingUpdate:\n      maxUnavailable: 0\n      maxSurge: 1\n  template:\n    spec:\n      terminationGracePeriodSeconds: 40\n      containers:\n        - name: api\n          image: registry.example.com/orders:1.4.0\n          ports:\n            - containerPort: 8080\n          env:\n            - name: ConnectionStrings__Default\n              valueFrom:\n                secretKeyRef:\n                  name: orders-db\n                  key: connection-string\n          readinessProbe:\n            httpGet:\n              path: /health/ready\n              port: 8080\n            periodSeconds: 5\n          livenessProbe:\n            httpGet:\n              path: /health/live\n              port: 8080\n            periodSeconds: 10\n          resources:\n            requests:\n              cpu: 250m\n              memory: 256Mi\n            limits:\n              memory: 512Mi',
                },
                {
                  type: 'mermaid',
                  caption: 'Rolling update и дренаж запросов',
                  code: 'flowchart LR\n  A["Новый pod запущен"] --> B["startup и readiness: false"]\n  B --> C["readiness: true, трафик пошёл"]\n  C --> D["Старый pod получает SIGTERM"]\n  D --> E["readiness: false, балансировщик убирает трафик"]\n  E --> F["Kestrel дренирует активные запросы"]\n  F --> G["Hosted services завершаются, процесс выходит"]',
                },
                {
                  type: 'note',
                  text: 'Liveness с проверкой БД перезапускает pod\'ы при недоступности БД и усугубляет сбой. `terminationGracePeriodSeconds` меньше времени завершения работы приведёт к SIGKILL и оборванным запросам. Sticky sessions не должны быть обязательны для корректности: иначе rolling update и масштабирование ломаются. Локальный кэш при нескольких репликах — источник расхождений, если его не инвалидировать.',
                },
              ],
            },
            {
              id: 'csharp-backend-l30-s4',
              title: 'Релизный процесс и эксплуатационная готовность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Релизный процесс: CI собирает, тестирует, анализирует и сканирует образ, публикует его с неизменяемым тегом или дайджестом; CD выкатывает в staging, применяет совместимые миграции отдельным шагом, затем canary или rolling в production с проверкой health, метрик и ошибок. Миграции БД отделены от деплоя приложения и следуют expand/contract. Rollback приложения прост, если схема обратно совместима; откат destructive-миграции — нет, поэтому destructive-шаги откладывают. Feature flags отделяют выкат кода от включения функции. Секреты — из хранилища, конфигурация — из окружения; версия сборки видна в метриках и логах. Эксплуатационная готовность: дашборды, алерты по SLO, runbook, on-call, бэкапы и проверенное восстановление, лимиты, graceful shutdown, документация инцидентов и постмортемы.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Фрагмент CI: сборка, тесты, образ с тегом коммита',
                  code: 'name: orders-api\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    env:\n      IMAGE_TAG: registry.example.com/orders:$GIT_SHA\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-dotnet@v4\n        with:\n          dotnet-version: 10.0.x\n      - run: dotnet restore\n      - run: dotnet build -c Release --no-restore\n      - run: dotnet test -c Release --no-build\n      - run: docker build -t $IMAGE_TAG .\n      - run: docker push $IMAGE_TAG',
                },
                {
                  type: 'list',
                  items: [
                    'Health, readiness и метрики проверяются автоматически после выката; при регрессии — откат приложения.',
                    'Миграции — отдельный шаг с логированием, таймаутом и правами DDL; не в старте каждого pod.',
                    'Feature flags отделяют деплой от включения функции; удаляйте флаги после раскатки.',
                    'Дашборды и алерты по SLO, runbook для типовых инцидентов, on-call и разбор постмортемов.',
                    'Бэкапы и восстановление проверяются регулярно; бэкап без проверки восстановления — не бэкап.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Release и deploy — разные вещи: код можно выкатить, но не включить функцию через feature flag. Откат приложения не откатит схему БД; destructive-миграции делайте только после окна совместимости. После инцидента проводите постмортем без поиска виноватых и исправляйте системные причины. Версия приложения должна быть видна в телеметрии, иначе вы не отличите новую сборку от старой.',
                },
              ],
            },
            {
              id: 'csharp-backend-l30-s5',
              title: 'Проверка: порядок безопасного релиза',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги безопасного rolling-деплоя с обратно совместимой миграцией.',
                items: [
                  'CI: сборка, тесты, сканирование образа',
                  'Запуск миграции expand (nullable-колонка или новая таблица)',
                  'Деплой новой версии с canary или rolling update',
                  'Проверка health, readiness и метрик',
                  'Бэкфилл данных и переключение чтения',
                  'Удаление старой колонки после окна совместимости',
                ],
                correct: [
                  'CI: сборка, тесты, сканирование образа',
                  'Запуск миграции expand (nullable-колонка или новая таблица)',
                  'Деплой новой версии с canary или rolling update',
                  'Проверка health, readiness и метрик',
                  'Бэкфилл данных и переключение чтения',
                  'Удаление старой колонки после окна совместимости',
                ],
                explanation:
                  'Сначала образ проходит CI. Схема расширяется обратно совместимо (expand), затем выкатывается новая версия и проверяется по health и метрикам. После этого переносятся данные и переключается чтение, и только после окна совместимости выполняется destructive-шаг contract — удаление старой колонки. Такой порядок позволяет откатить приложение на любом шаге, кроме последнего.',
              },
            },
          ],
        },
      ],
    },
  ],
};
