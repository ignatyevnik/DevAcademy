import type { Course } from './types';

export const goCourse: Course = {
  slug: 'go',
  title: 'Go для DevOps и backend',
  subtitle: 'Синтаксис, concurrency, HTTP-сервисы, тесты и production',
  description: 'Go с нуля до production-сервиса: типы и интерфейсы, ошибки, срезы и мапы, горутины и каналы, context и sync, HTTP и middleware, JSON и БД, тесты и бенчмарки, pprof, structured logging, Docker и graceful shutdown, CLI и client-go.',
  level: 'Средний',
  tags: [
    'Go',
    'Backend',
    'DevOps',
    'Concurrency',
    'API',
  ],
  accent: '#00ADD8',
  icon: 'go',
  outcomes: [
    'Писать идиоматичный Go: типы, интерфейсы, ошибки, модули',
    'Понимать планировщик горутин и безопасно работать с конкурентностью',
    'Использовать каналы, select, context и примитивы sync',
    'Строить HTTP-сервисы с middleware, JSON и БД',
    'Писать тесты, табличные тесты, бенчмарки и fuzz',
    'Профилировать сервис через pprof и наблюдать через slog/OTel',
    'Собирать статические бинарники, Docker-образы и graceful shutdown',
    'Писать CLI-утилиты и понимать client-go/операторы',
  ],
  requirements: [
    'Базовое программирование (переменные, циклы, функции)',
    'Понимание HTTP и JSON',
    'Опыт работы в терминале',
    'Желательно: знание Linux и Git',
  ],
  modules: [
    {
      id: 'go-m1',
      title: 'Основы Go',
      lessons: [
        {
          id: 'go-l1',
          title: 'Инструменты и первый проект',
          minutes: 25,
          steps: [
            {
              id: 'go-l1-s1',
              title: 'Toolchain, GOPATH и модули',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`go` — единственный бинарник, через который работает вся экосистема: `go build`, `run`, `test`, `mod`, `vet`. С Go 1.16 модули включены по умолчанию, поэтому `GOPATH` больше не место для исходников: это каталог для `bin` после `go install` и часть кэша. Исходники лежат там, где вы их создали, зависимости — в `GOMODCACHE` (`go env GOMODCACHE`), артефакты сборки — в `GOCACHE`. Версия инструментария фиксируется в `go.mod` директивой `go`, а `toolchain` и `GOTOOLCHAIN` управляют автозагрузкой нужной версии: `auto` разрешает скачать, `local` запрещает и падает с понятной ошибкой. В CI это критично: «локально собралось» ничего не значит, если на раннере другой Go. `GO111MODULE` сегодня трогать не нужно: `on` — норма, `off` остался для legacy-проектов.',
                },
                {
                  type: 'table',
                  head: [
                    'Переменная',
                    'Что хранит',
                    'Частая ошибка',
                  ],
                  rows: [
                    [
                      '`GOPATH`',
                      'Кэш модулей, `bin` для `go install`; исторически — workspace',
                      'Ждать, что код проекта лежит в `GOPATH/src`',
                    ],
                    [
                      '`GOMODCACHE`',
                      'Распакованные версии зависимостей',
                      'Чистить вручную вместо `go clean -modcache`',
                    ],
                    [
                      '`GOCACHE`',
                      'Артефакты сборки и результаты тестов',
                      'Считать кэш секретом или коммитить его',
                    ],
                    [
                      '`GOTOOLCHAIN`',
                      'Политику выбора версии Go',
                      'Полагаться на «какая установлена»',
                    ],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Диагностика окружения',
                  code: 'go version\ngo env GOPATH GOMODCACHE GOCACHE GOTOOLCHAIN\n# в CI запрещаем молча править go.mod\ngo env -w GOFLAGS=-mod=readonly\n# локально снимаем ограничение\ngo env -u GOFLAGS',
                },
                {
                  type: 'note',
                  text: 'Production-правило: версия Go — часть контракта сборки. Зафиксируйте её в `go.mod`, а в CI используйте тот же образ или установку версии из файла. `go env -w` пишет в пользовательский конфиг, а не в репозиторий, поэтому не рассчитывайте, что настройка «уедет» вместе с кодом. Проверить `GOTOOLCHAIN` до сборки дешевле, чем разбирать несовместимость на выкатке. Отдельно сверьте, что `go` в PATH — тот же бинарник, что в IDE: расхождение версий даёт разные результаты `vet` и сборки.',
                },
              ],
            },
            {
              id: 'go-l1-s2',
              title: 'go.mod, go.sum и зависимости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Модуль — набор пакетов с общим путём и версией. `go mod init example.com/checkout` создаёт `go.mod`; путь модуля — идентификатор для импорта, а не URL для скачивания. Директива `go 1.27.0` задаёт языковую версию и минимальные требования к компилятору, `require` перечисляет зависимости, `replace` подменяет модуль локальным путём и почти всегда временный. `go.sum` — не lock-файл в смысле npm: там хеши содержимого модулей и их `go.mod`, и он защищает от подмены. Версии выбираются по Minimal Version Selection: побеждает максимальная запрошенная версия, поэтому `go get` меняет граф целиком, а не одну строку.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Минимальный go.mod и фрагмент go.sum',
                  code: 'module example.com/checkout\n\ngo 1.27.0\n\nrequire (\n\tgithub.com/redis/go-redis/v9 v9.7.0\n)\n\n// go.sum (иллюстративно):\n// github.com/redis/go-redis/v9 v9.7.0 h1:...\n// github.com/redis/go-redis/v9 v9.7.0/go.mod h1:...',
                },
                {
                  type: 'list',
                  items: [
                    '`go mod tidy` добавляет недостающие и удаляет неиспользуемые зависимости; запускайте после изменения импортов',
                    '`go.sum` коммитится: удалить его и пересоздать — значит потерять проверку целостности',
                    '`go mod download` прогревает кэш в CI, `go mod verify` сверяет хеши',
                    '`go get pkg@version` меняет `go.mod`; `go get -u ./...` обновляет всё — только осознанно',
                    '`-mod=readonly` не даёт сборке молча править `go.mod`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Типичные ошибки: `missing go.sum entry` лечится `go mod tidy`, а не удалением `go.sum`; `updates to go.mod needed` в CI значит, что кто-то забыл закоммитить tidy; `module found, but does not contain package` — опечатка в import path. `replace` на локальный путь ломает сборку у коллег и в Docker: для локальной разработки используйте `go work`. В Docker копируйте `go.mod` и `go.sum` отдельно и запускайте `go mod download` до копирования исходников — кэш слоёв ускорит сборку. `go list -m all` показывает итоговый граф, `go mod graph` — кто кого тянет, а `go mod edit -go=1.23` меняет версию без ручной правки.',
                },
              ],
            },
            {
              id: 'go-l1-s3',
              title: 'Проверка: порядок команд модуля',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Упорядочьте команды от пустого каталога до собранного бинарника.',
                items: [
                  '`go build -trimpath -o bin/checkout ./cmd/checkout`',
                  '`go mod tidy`',
                  '`go test ./...`',
                  '`go mod init example.com/checkout`',
                  '`go get github.com/redis/go-redis/v9`',
                ],
                correct: [
                  '`go mod init example.com/checkout`',
                  '`go get github.com/redis/go-redis/v9`',
                  '`go mod tidy`',
                  '`go test ./...`',
                  '`go build -trimpath -o bin/checkout ./cmd/checkout`',
                ],
                explanation: 'Сначала создаём модуль, затем добавляем зависимость и приводим граф в порядок через tidy. Тесты идут до сборки артефакта, а `-trimpath` убирает абсолютные пути из бинарника: сборка становится воспроизводимой и не выдаёт структуру файловой системы.',
              },
            },
            {
              id: 'go-l1-s4',
              title: 'Структура проекта, сборка и zero values',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Рабочая раскладка не обязательна, но снижает трение: `cmd/<service>/main.go` — тонкий вход, `internal/` — код, который нельзя импортировать извне модуля, `pkg/` — только если пакет действительно публичный. `main` — обычный пакет с функцией `main`, поэтому бизнес-логику в него не кладут: её тестируют в `internal/...`, а `main` только собирает зависимости. Запуск — `go run ./cmd/checkout`, сборка — `go build -o bin/checkout ./cmd/checkout`, тесты — `go test ./...`; флаги `-race` и `-count=1` обязательны в CI, чтобы поймать гонки и не получить закэшированный зелёный результат. `go vet` и `gofmt -l .` — дешёвая проверка перед коммитом. Держите `internal/` действительно внутренним: если пакет импортируют из другого модуля, это уже публичный контракт.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Раскладка, которая переживает рост сервиса',
                  code: 'checkout/\n├── go.mod\n├── go.sum\n├── cmd/checkout/main.go       # package main, только wiring\n├── internal/order/service.go  # бизнес-логика, тесты рядом\n├── internal/order/service_test.go\n└── deploy/Dockerfile',
                },
                {
                  type: 'table',
                  head: [
                    'Тип',
                    'Zero value',
                    'Подвох',
                  ],
                  rows: [
                    [
                      '`int`, `float64`',
                      '`0`',
                      'Ноль не отличить от «не задано»',
                    ],
                    [
                      '`string`',
                      '`""`',
                      'Пустая строка и отсутствие значения неразличимы',
                    ],
                    [
                      '`bool`',
                      '`false`',
                      'Забытый флаг выглядит как «выключено»',
                    ],
                    [
                      'указатель, map, slice, interface',
                      '`nil`',
                      'Запись в nil map паникует; nil slice можно `append`',
                    ],
                    [
                      'struct',
                      'Поля по своим zero values',
                      'Вложенный указатель остаётся nil',
                    ],
                    [
                      '`error`',
                      '`nil`',
                      'Это «ошибки нет», а не «пустая ошибка»',
                    ],
                  ],
                },
                {
                  type: 'p',
                  text: '`fmt` — не только печать: `%v` для значения, `%+v` для полей структуры, `%#v` для Go-синтаксиса, `%T` для типа, `%q` для строки в кавычках. В логах используйте `log/slog` и структурированные поля, а `fmt.Printf` оставьте для CLI и отладки; `fmt.Errorf("...: %w", err)` оборачивает ошибку, `%v` теряет цепочку. Перед коммитом: `gofmt -l .`, `go vet ./...`; форматирование — условие читаемости диффа, а не вопрос вкуса. `fmt` не заменяет structured logging: в проде поля должны быть парами ключ-значение.',
                },
              ],
            },
            {
              id: 'go-l1-s5',
              title: 'Практика: zero values и fmt',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите программу: объявите без инициализации переменные типов `int`, `string` и `bool`, напечатайте их через `fmt.Println` и выведите тип одной из них через `%T`.',
                starterCode: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t// объявите переменные и напечатайте их\n}\n',
                mustInclude: [
                  {
                    pattern: 'package\\s+main',
                    message: 'Нужен пакет main',
                  },
                  {
                    pattern: 'var\\s+\\w+\\s+int',
                    message: 'Объявите переменную int без инициализации',
                  },
                  {
                    pattern: 'var\\s+\\w+\\s+string',
                    message: 'Объявите переменную string без инициализации',
                  },
                  {
                    pattern: 'var\\s+\\w+\\s+bool',
                    message: 'Объявите переменную bool без инициализации',
                  },
                  {
                    pattern: 'fmt\\.Println',
                    message: 'Напечатайте значения через fmt.Println',
                  },
                  {
                    pattern: '%T',
                    message: 'Покажите тип через %T',
                  },
                ],
                explanation: 'Zero values: `var n int` → 0, `var s string` → "", `var ok bool` → false. `fmt.Println(n, s, ok)` печатает `0  false` с пробелами между операндами. `fmt.Printf("%T\\n", n)` выводит `int`. Для проверки типов в отладке удобен `%T`, а для структур — `%+v`; не путайте `%v` и `%q` для строк: второй показывает кавычки и экранирование.',
              },
            },
          ],
        },
        {
          id: 'go-l2',
          title: 'Функции, структуры, интерфейсы, ошибки',
          minutes: 25,
          steps: [
            {
              id: 'go-l2-s1',
              title: 'Функции, структуры и методы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Функция в Go возвращает несколько значений, и главный идиоматический паттерн — `(T, error)`: результат и ошибка, ошибка всегда последняя. Исключений нет, поэтому ошибку проверяют сразу после вызова, а не через десять строк. Именованные результаты (`func f() (n int, err error)`) полезны для документации и `defer`, но «голый» `return` в длинной функции прячет, что возвращается; в code review это справедливо режут. Функции стоит держать маленькими: если тело не помещается на экран, чаще всего оно смешивает валидацию, бизнес-логику и I/O.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Конструктор с ошибкой и метод с указательным получателем',
                  code: 'type Order struct {\n\tID     string\n\tTotal  int64\n\tStatus string\n}\n\nfunc NewOrder(id string, total int64) (*Order, error) {\n\tif id == "" {\n\t\treturn nil, fmt.Errorf("new order: empty id")\n\t}\n\treturn &Order{ID: id, Total: total, Status: "new"}, nil\n}\n\nfunc (o *Order) Pay(amount int64) error {\n\tif amount != o.Total {\n\t\treturn fmt.Errorf("pay %s: got %d, want %d", o.ID, amount, o.Total)\n\t}\n\to.Status = "paid"\n\treturn nil\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Указательный получатель (`*Order`) меняет состояние, value-получатель работает с копией',
                    'Экспортируемые имена начинаются с заглавной; `NewOrder` возвращает ошибку, а не паникует',
                    'В Go нет перегрузки и параметров по умолчанию: используйте опции-функции или отдельные конструкторы',
                    'Возвращайте конкретный тип, принимайте интерфейс; конструктор не должен возвращать интерфейс без причины',
                    '`String() string` реализует `fmt.Stringer`; для JSON нужен `MarshalJSON`, а не `String`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Production-деталь: ошибка `new order: empty id` приходит без контекста вызывающего; добавьте `%w`, если вышестоящий код должен различать причину. Валидацию лучше вынести в `Validate() error`, а не размазывать по конструктору. Помните про zero value: `var o Order` — валидное значение с пустыми полями, а метод на nil-указателе возможен, но обращение к полям запаникует. Если nil допустим, проверяйте `if o == nil` в начале метода.',
                },
              ],
            },
            {
              id: 'go-l2-s2',
              title: 'Интерфейсы и встраивание',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Интерфейс в Go — набор методов, и реализация неявная: достаточно, чтобы тип имел все методы, объявлять `implements` не нужно. Поэтому интерфейсы описывают поведение на стороне потребителя: `io.Reader`, `io.Writer`, `fmt.Stringer`. Чем меньше методов, тем шире применимость: интерфейс с одним `Read([]byte) (int, error)` подходит и файлу, и сети, и буферу. Классическая ловушка — nil-интерфейс: переменная интерфейса равна nil, только если nil и тип, и значение; `var p *MyErr = nil; var err error = p` даёт `err != nil`. Вторая ловушка — «интерфейс ради интерфейса»: если реализация одна и тестов не планируется, конкретный тип проще.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Неявная реализация и встраивание интерфейса в структуру',
                  code: 'type Notifier interface {\n\tNotify(ctx context.Context, msg string) error\n}\n\ntype LogNotifier struct{ log *slog.Logger }\n\nfunc (n LogNotifier) Notify(ctx context.Context, msg string) error {\n\tn.log.InfoContext(ctx, msg)\n\treturn nil\n}\n\ntype Service struct {\n\tNotifier // embedding: метод Notify продвигается\n\tName     string\n}\n\nfunc NewService(n Notifier, name string) *Service {\n\treturn &Service{Notifier: n, Name: name}\n}',
                },
                {
                  type: 'table',
                  head: [
                    'Интерфейс',
                    'Метод',
                    'Где нужен',
                  ],
                  rows: [
                    [
                      '`io.Reader`',
                      '`Read(p []byte) (int, error)`',
                      'Поток данных: HTTP body, файлы',
                    ],
                    [
                      '`io.Writer`',
                      '`Write(p []byte) (int, error)`',
                      'Ответ, лог, буфер',
                    ],
                    [
                      '`fmt.Stringer`',
                      '`String() string`',
                      'Человекочитаемый вывод',
                    ],
                    [
                      '`error`',
                      '`Error() string`',
                      'Любая ошибка',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'Встраивание — не наследование: `Service` не «является» `Notifier`, он получает продвинутый метод и поле с тем же именем. Если два встроенных типа имеют одинаковый метод, вызов становится неоднозначным и требует явного `s.A.Method()`. Встраивайте интерфейс в структуру, чтобы подменить реализацию в тесте, но не встраивайте указатель на интерфейс. Для проверки контракта на этапе компиляции используйте `var _ Notifier = (*Service)(nil)` — дешёвая страховка в production-коде.',
                },
              ],
            },
            {
              id: 'go-l2-s3',
              title: 'Проверка: конструкции и их роли',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте конструкцию Go и её роль.',
                pairs: [
                  {
                    left: '`func Load() (Order, error)`',
                    right: 'Ошибку проверяет вызывающий сразу после вызова',
                  },
                  {
                    left: '`errors.Is(err, ErrNotFound)`',
                    right: 'Сравнение с sentinel через цепочку обёрток',
                  },
                  {
                    left: '`errors.As(err, &target)`',
                    right: 'Извлечение конкретного типа ошибки из цепочки',
                  },
                  {
                    left: '`defer f()`',
                    right: 'Вызов при выходе из функции, порядок LIFO',
                  },
                  {
                    left: '`recover()`',
                    right: 'Перехват panic только в отложенной функции',
                  },
                ],
                explanation: 'Возврат `(T, error)` заставляет обработать ошибку на месте. `errors.Is` проходит по цепочке `Unwrap` и сравнивает с sentinel, `errors.As` ищет конкретный тип. `defer` выполняет вызов при выходе, последний зарегистрированный — первым. `recover` работает только внутри `defer` и только в той же горутине.',
              },
            },
            {
              id: 'go-l2-s4',
              title: 'Ошибки, defer, panic и recover',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ошибка в Go — значение, реализующее `error`. Sentinel-ошибки (`var ErrNotFound = errors.New("not found")`) сравнивают через `errors.Is`, потому что прямое `err == ErrNotFound` ломается после обёртки `fmt.Errorf("...: %w", ErrNotFound)`. `errors.As` извлекает типизированную ошибку из цепочки, `errors.Unwrap` делает один шаг, `errors.Join` склеивает несколько ошибок. Оборачивайте ровно один раз на слой: `%w` сохраняет цепочку, `%v` — нет; два `%w` в одном `Errorf` допустимы, но проверять такую цепочку неудобно.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Sentinel, типизированная ошибка и разбор цепочки',
                  code: 'var ErrNotFound = errors.New("not found")\n\ntype ValidationError struct{ Field string }\n\nfunc (e *ValidationError) Error() string {\n\treturn "invalid field: " + e.Field\n}\n\nfunc Load(id string) (string, error) {\n\tif id == "missing" {\n\t\treturn "", fmt.Errorf("load: %w", ErrNotFound)\n\t}\n\tif id == "" {\n\t\treturn "", fmt.Errorf("load: %w", &ValidationError{Field: "id"})\n\t}\n\treturn "value-" + id, nil\n}\n\nfunc handle(id string) error {\n\t_, err := Load(id)\n\tif errors.Is(err, ErrNotFound) {\n\t\treturn fmt.Errorf("handle %q: %w", id, err)\n\t}\n\tvar ve *ValidationError\n\tif errors.As(err, &ve) {\n\t\treturn fmt.Errorf("handle %q: %w", id, err)\n\t}\n\treturn err\n}',
                },
                {
                  type: 'list',
                  items: [
                    '`defer` выполняет вызов при выходе, порядок LIFO; аргументы вычисляются в момент `defer`',
                    '`defer` в цикле копит вызовы до конца функции — выносите тело цикла в отдельную функцию',
                    '`panic` — для программных ошибок (индекс, nil), не для «файл не найден»',
                    '`recover` работает только в отложенной функции и только в той же горутине',
                    '`errors.Is`/`As` — единственный надёжный способ разбирать цепочку; сравнение строк хрупко',
                  ],
                },
                {
                  type: 'note',
                  text: 'На границе сервиса (HTTP-handler, consumer, CLI) полезен один `recover`-middleware: он логирует стек (`debug.Stack()`), отдаёт 500 и не роняет процесс. Но `recover` не заменяет обработку ошибок: если функция вернула `error`, её надо проверить. В production избегайте `panic` в библиотеках и `log.Fatal` в глубине кода — только в `main` после старта. `defer` с `recover` не сработает, если паника возникла в другой горутине: для воркеров ставьте свой `recover` в каждую горутину.',
                },
              ],
            },
            {
              id: 'go-l2-s5',
              title: 'Практика: обёртка ошибки',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `loadConfig(path string) (string, error)`, которая при пустом пути возвращает ошибку, обёрнутую через `fmt.Errorf` с `%w`, а в `main` проверяет её через `errors.Is(err, ErrNotFound)`.',
                starterCode: 'package main\n\nimport (\n\t"errors"\n\t"fmt"\n)\n\nvar ErrNotFound = errors.New("not found")\n\nfunc loadConfig(path string) (string, error) {\n\t// верните ошибку, обёрнутую через %w\n\treturn "", nil\n}\n\nfunc main() {\n\t_, err := loadConfig("")\n\t// проверьте ошибку через errors.Is\n}\n',
                mustInclude: [
                  {
                    pattern: 'func\\s+loadConfig\\s*\\([^)]*\\)\\s*\\([^)]*error[^)]*\\)',
                    message: 'Нужна функция loadConfig, возвращающая error',
                  },
                  {
                    pattern: 'fmt\\.Errorf',
                    message: 'Оберните ошибку через fmt.Errorf',
                  },
                  {
                    pattern: '%w',
                    message: 'Сохраните цепочку через %w',
                  },
                  {
                    pattern: 'errors\\.Is',
                    message: 'Проверьте ошибку через errors.Is',
                  },
                ],
                explanation: 'Рабочий вариант: `return "", fmt.Errorf("load config %q: %w", path, ErrNotFound)` для пустого пути, а в `main` — `if errors.Is(err, ErrNotFound) { fmt.Println("config not found") }`. `%w` сохраняет цепочку, поэтому `errors.Is` видит sentinel. `%v` разрушает цепочку: `errors.Is` вернёт false.',
              },
            },
          ],
        },
        {
          id: 'go-l3',
          title: 'Срезы, мапы, строки',
          minutes: 25,
          steps: [
            {
              id: 'go-l3-s1',
              title: 'Массив, срез и заголовок: что копируется',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Массив в Go — значение фиксированной длины: `[4]int` и `[5]int` — разные типы, а `b := a` копирует все элементы. Срез — не массив, а дескриптор из трёх слов: указатель на backing array, длина и ёмкость. `s2 := s1` копирует дескриптор, поэтому обе переменные смотрят в одну память: запись `s2[0] = 10` видна в `s1[0]`, а `len` и `cap` у них независимы. Срез — это view, а не владелец данных. `make([]T, len, cap)` создаёт массив и срез, `make([]T, 0, n)` — пустой срез с запасом. Nil-срез допустим в `len`, `range`, `append`, но nil и `[]T{}` различаются в JSON (null против []) и в `reflect.DeepEqual`. `copy(dst, src)` копирует min(len) элементов и не меняет длины, а `slices.Clone` (Go 1.21) делает независимую копию.',
                },
                {
                  type: 'p',
                  text: '`append` возвращает новый заголовок: если len < cap, элемент пишется в существующий массив; если len == cap, runtime выделяет массив больше, копирует элементы и только потом пишет. Точная формула роста — деталь реализации: небольшие срезы обычно удваиваются, большие растут примерно на 25%, а аллокатор округляет до size class. Старые ссылки остаются на прежнем массиве — отсюда «потерянные» обновления и баги, которые не видны на маленьких данных. Полное срез-выражение `a[i:j:k]` задаёт cap = k-i: append вынужден скопировать, и алиасинг прекращается. В `for _, v := range s` переменная v — копия элемента, поэтому `v.Field = ...` не меняет срез; меняйте через индекс.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'a := make([]int, 3, 5) // len 3, cap 5\nb := a[:2]             // len 2, cap 5: тот же массив\nb = append(b, 99)      // пишет в a[2], len(b) = 3\nb = append(b, 100)     // len 4, cap 5 — всё ещё общий массив\nc := a[0:2:2]          // len 2, cap 2: полное срез-выражение\nc = append(c, 7)       // cap исчерпан — новый массив, a не меняется\n\nfmt.Println(a, b, c)   // [0 0 99] [0 0 99 100] [0 0 7]',
                  caption: 'Алиасинг, рост и полное срез-выражение',
                },
                {
                  type: 'note',
                  text: 'Проверяйте cap, а не только len: append в цикле без `make([]T, 0, n)` даёт серию переаллокаций и копий. Маленький подсрез огромного массива (`huge[:16]`) удерживает весь backing array живым, пока жива ссылка; для долгоживущих данных копируйте (`slices.Clone`, `append([]byte(nil), ...)`) или ограничивайте ёмкость. Не сохраняйте `&s[i]` надолго: после append массив может переехать, и указатель останется в старом. Nil-срез и пустой срез ведут себя одинаково в len, но по-разному в JSON и DeepEqual — выбирайте осознанно.',
                },
              ],
            },
            {
              id: 'go-l3-s2',
              title: 'Мапы: устройство, конкурентность и цена роста',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`map[K]V` — хеш-таблица с рандомизированным seed. Ключ должен быть comparable: числа, строки, указатели, каналы, struct из comparable полей; срезы, мапы и функции — нельзя. Чтение `m[k]` возвращает zero value и ok=false, если ключа нет; запись в nil-мапу паникует, а чтение, `len`, `range` и `delete` на nil безопасны. Порядок итерации не определён и рандомизируется на каждом проходе; для детерминированного вывода сортируйте ключи (`slices.Sorted(maps.Keys(m))`, Go 1.23). Внутри до Go 1.24 были бакеты по 8 ячеек с tophash, overflow-цепочками и инкрементальной эвакуацией при load factor 6.5; с 1.24 — Swiss tables (группы по 8 слотов, control word, load factor 7/8). Прикладной контракт один: O(1) в среднем, O(n) в худшем, память после delete не возвращается сразу.',
                },
                {
                  type: 'p',
                  text: 'Мапа не потокобезопасна. Одновременная запись из двух горутин — не «иногда теряется ключ», а `fatal error: concurrent map writes`, который нельзя перехватить recover; одновременное чтение и запись ловит race detector или падение runtime. Варианты: `sync.RWMutex` вокруг мапы (просто и предсказуемо), `sync.Map` (read-mostly или непересекающиеся ключи; API на any, дороже по памяти), шардирование по хешу ключа или copy-on-write снапшот через `atomic.Pointer[map[K]V]` для конфигурации, которая меняется редко. Для счётчиков с высокой конкуренцией sync.Map обычно не лучший выбор: шардированная мапа с мьютексами масштабируется лучше.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'type Counter struct {\n\tmu sync.RWMutex\n\tm  map[string]int\n}\n\nfunc NewCounter() *Counter { return &Counter{m: make(map[string]int)} }\n\nfunc (c *Counter) Inc(key string) {\n\tc.mu.Lock()\n\tc.m[key]++\n\tc.mu.Unlock()\n}\n\nfunc (c *Counter) Get(key string) int {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn c.m[key]\n}',
                  caption: 'Один мьютекс на мапу: запись под Lock, чтение под RLock',
                },
                {
                  type: 'note',
                  text: 'Память мапы не сжимается: после удаления миллионов ключей бакеты остаются выделенными. Если пик был разовым, пересоздайте мапу и скопируйте живые ключи. `make(map[string]int, n)` убирает серию grow-операций на старте. Не используйте мапу как очередь или упорядоченное множество: порядок итерации не определён. `delete` во время `range` безопасен: удалённый ключ, до которого ещё не дошли, не будет выдан, а добавленный может быть выдан или пропущен — поэтому не мутируйте мапу в цикле без необходимости. `clear(m)` (Go 1.21) очищает мапу, но память не возвращает — для этого её нужно пересоздать.',
                },
              ],
            },
            {
              id: 'go-l3-s3',
              title: 'Проверка: алиасинг среза и cap',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что напечатает `fmt.Println(s, t)`, если выполнить `s := []int{1, 2, 3}; t := s[1:]; t[0] = 20; t = append(t, 4)`?',
                options: [
                  {
                    id: 'a',
                    text: 's = [1 20 3], t = [20 3 4]',
                  },
                  {
                    id: 'b',
                    text: 's = [1 20 3 4], t = [20 3 4]',
                  },
                  {
                    id: 'c',
                    text: 's = [1 2 3], t = [20 3 4]',
                  },
                  {
                    id: 'd',
                    text: 's = [1 20 3], t = [20 3]',
                  },
                ],
                correct: [
                  'a',
                ],
                explanation: '`t := s[1:]` даёт len(t) = 2 и cap(t) = 2: дескриптор смотрит в тот же массив, что и s. Запись t[0] = 20 меняет s[1], поэтому s становится [1 20 3]. При append, когда len == cap, runtime выделяет новый массив, копирует [20 3] и добавляет 4 — старый массив и s не меняются: s остаётся длиной 3. Поэтому b неверен: s не удлиняется; c неверен, потому что запись через t видна в s; d неверен, потому что append не теряется, а возвращает новый срез.',
              },
            },
            {
              id: 'go-l3-s4',
              title: 'Строки, руны и байты: UTF-8 без иллюзий',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Строка в Go — неизменяемая последовательность байт (заголовок: указатель + длина), а не массив символов. `len("Привет")` вернёт 12, а не 6: кириллица в UTF-8 занимает 2 байта, эмодзи — 4. Индексация `s[i]` даёт byte, `s[i:j]` режет по байтам и может разрезать руну пополам — получится невалидный UTF-8. `for i, r := range s` декодирует UTF-8: i — байтовый индекс начала руны, r — rune (int32); битый байт даёт U+FFFD шириной 1. `utf8.RuneCountInString` считает символы, `utf8.ValidString` проверяет корректность, `[]rune(s)` материализует руны с аллокацией. Регистр в Unicode не всегда взаимно-однозначен, поэтому для сравнения без регистра берите `strings.EqualFold`, а для нормализации — x/text/unicode/norm.',
                },
                {
                  type: 'p',
                  text: 'Конкатенация в цикле через `+=` квадратична: каждая операция создаёт новую строку и копирует всё, что было. Для сборки используйте `strings.Builder` (нулевое значение готово, Grow резервирует, после String() копировать нельзя), для байтов — `bytes.Buffer`, для фиксированного числа частей — `strings.Join`. `[]byte(s)` и `string(b)` копируют, поэтому в горячем пути считайте аллокации. `strings.Clone` копирует подстроку, чтобы не удерживать родительскую строку: `s[:10]` от многомегабайтного JSON держит весь буфер живым. `strings.Cut`, `CutPrefix`, `CutSuffix` (Go 1.20) заменяют Index+slice, а `strings.Trim` удаляет любой символ из набора, а не префикс.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 's := "Привет, 世界!"\nfmt.Println(len(s), utf8.RuneCountInString(s)) // 21 11\n\nfor i, r := range s {\n\tfmt.Printf("%d:%c ", i, r) // байтовый индекс и руна\n}\n\nvar b strings.Builder\nb.Grow(64)\nfor _, part := range []string{"a", "b", "c"} {\n\tb.WriteString(part)\n\tb.WriteByte(\',\')\n}\nfmt.Println(strings.TrimSuffix(b.String(), ",")) // a,b,c',
                  caption: 'Байты, руны и сборка строки',
                },
                {
                  type: 'note',
                  text: 'Чек-лист: длину для человека — `utf8.RuneCountInString`; обрезку по границе — по индексам из range или `utf8.DecodeLastRuneInString`; сборку — Builder с Grow; сравнение без регистра — EqualFold; сортировку — slices.Sort для байтового порядка. Для `[]string` берите `slices.Sort` (Go 1.21): он быстрее `sort.Strings` и не использует reflect; `sort.Slice` с компаратором требует строгого слабого порядка, иначе результат непредсказуем, а для стабильности есть `slices.SortStableFunc`. Строка неизменяема, `s[0] = \'x\'` не компилируется: работайте с `[]byte`, а обратную конвертацию делайте осознанно — она копирует.',
                },
              ],
            },
            {
              id: 'go-l3-s5',
              title: 'Проверка: порядок роста среза при append',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Упорядочьте шаги, которые выполняет append, когда len(s) == cap(s).',
                items: [
                  'выделяется новый backing array нужной ёмкости',
                  'возвращается заголовок с новым указателем, len+1 и новой ёмкостью',
                  'runtime вычисляет новую ёмкость (обычно ×2 для небольших срезов, ~×1.25 для больших)',
                  'новый элемент записывается по индексу len(s)',
                  'копируются len(s) элементов из старого массива',
                ],
                correct: [
                  'runtime вычисляет новую ёмкость (обычно ×2 для небольших срезов, ~×1.25 для больших)',
                  'выделяется новый backing array нужной ёмкости',
                  'копируются len(s) элементов из старого массива',
                  'новый элемент записывается по индексу len(s)',
                  'возвращается заголовок с новым указателем, len+1 и новой ёмкостью',
                ],
                explanation: 'append не меняет переданный заголовок: он возвращает новый, поэтому `s = append(s, x)` обязателен. Пока len < cap, запись идёт в существующий массив, и старые ссылки видят изменение. При len == cap сначала считается новая ёмкость, затем выделяется новый массив, копируются старые элементы, пишется новый и только потом возвращается заголовок. Точная формула роста — деталь реализации (порог 256, size classes), поэтому полагаться на конкретную cap нельзя; для предсказуемости задавайте ёмкость через make или полное срез-выражение.',
              },
            },
          ],
        },
        {
          id: 'go-l4',
          title: 'Указатели, value semantics, embedding и generics',
          minutes: 30,
          steps: [
            {
              id: 'go-l4-s1',
              title: 'Указатели и value semantics: что на самом деле копируется',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В Go нет ссылочных переменных в смысле C++: `&x` даёт `*T`, `*p` разыменовывает, арифметики указателей нет (кроме unsafe). Присваивание, аргумент функции и возврат копируют значение. Для структуры это копия всех полей; для среза, мапы, канала, функции и интерфейса копируется дескриптор, внутри которого есть указатель, поэтому изменения «через» него видны обоим. Это value semantics с разделяемым состоянием: `u2 := u1` для структуры независимы, а `s2 := s1` для среза — нет. Указатель нужен, когда важна идентичность (мутация, разделяемое состояние, большое значение), и не нужен «на всякий случай»: маленькие структуры дешевле передавать по значению.',
                },
                {
                  type: 'p',
                  text: 'Stack или heap решает escape analysis компилятора, а не наличие `&`. `func New() *T { return &T{} }` почти наверняка аллоцирует в heap: указатель переживает кадр. Но `&x`, не уходящий из функции, может остаться на стеке после инлайнинга; смотреть — `go build -gcflags=\'-m\'`. Интерфейс и замыкание тоже могут заставить значение «убежать». Nil-указатель разыменовывать нельзя — паника; при этом метод с указательным получателем можно вызвать на nil, если он сам проверяет `if r == nil`. Указатель на элемент среза живёт до переаллокации: после append он может указывать на старый массив. Адрес элемента мапы взять нельзя (`&m[k]` — ошибка компиляции).',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'type Counter struct {\n\tn int\n}\n\nfunc (c *Counter) Inc()      { c.n++ }      // меняет оригинал\nfunc (c Counter) Value() int { return c.n } // получает копию\n\nfunc main() {\n\tc := Counter{}\n\tc.Inc()                 // компилятор сам берёт &c\n\tfmt.Println(c.Value()) // 1\n\n\tp := &c\n\tp.Inc()\n\tfmt.Println(p.n) // 2\n}',
                  caption: 'Value и pointer receiver: что меняется',
                },
                {
                  type: 'note',
                  text: 'Не копируйте структуру с `sync.Mutex`, `sync.WaitGroup` или буфером после первого использования — `go vet` ловит copylocks. Не возвращайте указатель на локальную переменную «для оптимизации»: это heap-аллокация. Не сравнивайте указатели, если нужна семантика значения. Для optional-полей API берите `*T` и проверяйте nil, для «нет элементов» — nil-срез. `new(T)` и `&T{}` дают одно и то же — указатель на zero value.',
                },
              ],
            },
            {
              id: 'go-l4-s2',
              title: 'Методы, method set и embedding',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Получатель метода — обычный параметр, только с особым синтаксисом. `func (c Counter) Inc()` получает копию: изменить оригинал нельзя. `func (c *Counter) Inc()` получает указатель: изменения видны, но метод требует адресуемого значения — `m[k].Inc()` для элемента мапы не скомпилируется, а `v.Inc()` для переменной компилятор перепишет в `(&v).Inc()`. Method set: у `T` только методы с получателем `T`; у `*T` — и `T`, и `*T`. Поэтому `var i Interface = T{}` требует, чтобы все методы интерфейса были в наборе `T`; если хоть один метод указательный, значение `T` интерфейс не удовлетворяет, а `*T` — да. Если хотя бы один метод меняет состояние, делайте указательными все методы типа, чтобы не расщеплять API.',
                },
                {
                  type: 'p',
                  text: 'Embedding — это поле без имени: `type Server struct { *log.Logger }`. Методы и поля встроенного типа продвигаются: `s.Print(...)` работает как `s.Logger.Print(...)`. Встраивание не создаёт подтип и не меняет динамический тип: это композиция с удобным синтаксисом. Метод внешнего типа с тем же именем затеняет продвинутый; два встроенных типа с одинаковым методом на одном уровне дают ошибку выбора — обращайтесь явно. Встраивайте интерфейсы для композиции (`type ReadCloser struct { Reader; Closer }`), но не встраивайте `sync.Mutex`: Lock/Unlock станут частью публичного API. JSON тоже замечает встраивание: поля встроенной структуры «поднимаются» в верхний уровень, если не задан тег. Встраивайте только то поведение, которое действительно должно быть частью API: мьютекс и служебные поля держите именованными, а нулевой встроенный указатель инициализируйте в конструкторе.',
                },
                {
                  type: 'table',
                  head: [
                    'Объявление',
                    'Method set T',
                    'Method set *T',
                  ],
                  rows: [
                    [
                      'func (t T) M()',
                      'M',
                      'M',
                    ],
                    [
                      'func (t *T) M()',
                      '—',
                      'M',
                    ],
                    [
                      'type U struct { T }',
                      'методы T',
                      'методы T и *T',
                    ],
                    [
                      'type U struct { *T }',
                      'методы T и *T',
                      'методы T и *T',
                    ],
                  ],
                  caption: 'Что реализует интерфейс: значение или указатель',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'type Logger struct{ prefix string }\n\nfunc (l *Logger) Log(msg string) { fmt.Println(l.prefix + msg) }\n\ntype Service struct {\n\t*Logger // продвижение: s.Log(...) доступен\n\tname    string\n}\n\nfunc main() {\n\ts := &Service{Logger: &Logger{prefix: "[api] "}, name: "billing"}\n\ts.Log("start")           // [api] start\n\ts.Logger.Log("explicit") // то же самое явно\n\tfmt.Println(s.name)\n}',
                  caption: 'Встраивание указателя и promotion',
                },
              ],
            },
            {
              id: 'go-l4-s3',
              title: 'Проверка: методы, встраивание и интерфейсы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте объявление и его следствие для method set, встраивания и интерфейсов.',
                pairs: [
                  {
                    left: 'func (c *Counter) Inc()',
                    right: 'входит в method set *Counter, но не Counter',
                  },
                  {
                    left: 'func (c Counter) Value() int',
                    right: 'входит и в Counter, и в *Counter',
                  },
                  {
                    left: 'type Service struct { *Logger }',
                    right: 'методы Logger продвигаются в Service',
                  },
                  {
                    left: 'var i I = Counter{}; I требует Inc с *Counter',
                    right: 'ошибка компиляции: Counter не реализует I',
                  },
                  {
                    left: 'type Service struct { mu sync.Mutex }',
                    right: 'Lock/Unlock остаются внутренними',
                  },
                ],
                explanation: 'Указательный получатель входит только в method set *Counter, поэтому Counter{} не удовлетворяет интерфейс с таким методом, а &Counter{} — да; value-получатель входит в оба набора. Встроенный *Logger продвигает методы Logger в Service, а именованное поле mu не продвигает Lock/Unlock наружу — это правильный способ спрятать мьютекс. Ошибка в паре 4 — не про «значение нельзя изменить», а про несоответствие method set: интерфейс требует Inc, которого у Counter нет.',
              },
            },
            {
              id: 'go-l4-s4',
              title: 'Интерфейсы, nil и generics: где обобщать',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Интерфейс в Go — пара (динамический тип, значение); nil-интерфейс не имеет ни того, ни другого. Ошибка новичка: `var e *MyError; var err error = e` — err не nil, потому что динамический тип *MyError есть, а значение nil; `err != nil` истинно, хотя значения нет, а вызов метода может паниковать. Возвращайте явный nil: `return nil`, а не типизированный nil-указатель. Сравнение интерфейсов паникует, если динамический тип несравним (срез, мапа, функция). Интерфейс объявляйте на стороне потребителя и делайте маленьким (`io.Reader`, `io.Writer`, `fmt.Stringer`); `any` уместен на границах (JSON, логи), но не в бизнес-сигнатурах, где он стирает типы.',
                },
                {
                  type: 'p',
                  text: 'Generics (Go 1.18) добавляют параметры типа: `func Max[T cmp.Ordered](a, b T) T`, `type Stack[T any] struct{ items []T }`. Constraint — интерфейс, описывающий допустимые типы: `any`, `comparable`, объединение `~int | ~int64 | ~float64`, `cmp.Ordered` для < и >. `~` означает «любой тип с этим underlying type» (например, `type Celsius float64`). Тип выводится из аргументов; явная инстанциация `Max[int](1, 2)` нужна редко. Generics не дают динамического полиморфизма и не заменяют интерфейсы: они специализируют код на этапе компиляции; методов с собственными параметрами типа в Go нет — только generic-типы и функции. Для срезов и мап сначала смотрите на пакеты `slices` и `maps`.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func Sum[T ~int | ~int64 | ~float64](xs []T) T {\n\tvar total T\n\tfor _, x := range xs {\n\t\ttotal += x\n\t}\n\treturn total\n}\n\nfunc Map[T, U any](xs []T, f func(T) U) []U {\n\tout := make([]U, 0, len(xs))\n\tfor _, x := range xs {\n\t\tout = append(out, f(x))\n\t}\n\treturn out\n}',
                  caption: 'Type parameters и constraints',
                },
                {
                  type: 'note',
                  text: 'Правило выбора: интерфейс — для «многих реализаций во время выполнения», generic — для «одного алгоритма над разными типами во время компиляции», дублирование — для двух-трёх конкретных типов, где важна простота. Не вводите generic, если тип один, и не обобщайте поведение: если внутри нужен type switch по всем типам, generics не помогут. Интерфейс лучше generic, когда реализации выбираются во время выполнения или значения разнородны. Методы не могут добавлять свои type parameters — параметры задаются на типе-контейнере. И `comparable` не спасает от паники при сравнении интерфейсов с несравнимым динамическим типом.',
                },
              ],
            },
            {
              id: 'go-l4-s5',
              title: 'Проверка: generic-функция Dedupe',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите generic-функцию `Dedupe[T comparable](in []T) []T`, которая возвращает новый срез без повторов, сохраняя порядок первого появления. Используйте множество на map и предаллокацию.',
                starterCode: 'package main\n\n// Dedupe возвращает элементы in без повторов в порядке первого появления.\nfunc Dedupe[T comparable](in []T) []T {\n\t// ваш код\n\tpanic("not implemented")\n}',
                mustInclude: [
                  {
                    pattern: 'func\\s+Dedupe\\s*\\[\\s*T\\s+comparable\\s*\\]\\s*\\(\\s*in\\s+\\[\\]T\\s*\\)\\s*\\[\\]T',
                    message: 'Нужна сигнатура func Dedupe[T comparable](in []T) []T: параметр типа и constraint comparable.',
                  },
                  {
                    pattern: 'make\\s*\\(\\s*map\\s*\\[\\s*T\\s*\\]\\s*struct\\s*\\{\\s*\\}\\s*,\\s*len\\s*\\(\\s*in\\s*\\)\\s*\\)',
                    message: 'Сделайте set через make(map[T]struct{}, len(in)) — O(1) проверка и предаллокация.',
                  },
                  {
                    pattern: 'range\\s+in',
                    message: 'Пройдите по in через range, чтобы сохранить порядок первого появления.',
                  },
                  {
                    pattern: 'append\\s*\\(\\s*out\\s*,',
                    message: 'Собирайте результат через append в out.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\[\\s*\\]\\s*interface\\s*\\{\\s*\\}',
                    message: 'Не стирайте тип до []interface{}: constraint comparable даёт типобезопасность.',
                  },
                  {
                    pattern: 'reflect\\.',
                    message: 'Reflect здесь не нужен: сравнение ключей делает map.',
                  },
                ],
                explanation: 'Рабочее решение: seen := make(map[T]struct{}, len(in)); out := make([]T, 0, len(in)); в цикле for _, v := range in проверяйте `if _, ok := seen[v]; ok { continue }`, затем `seen[v] = struct{}{}` и `out = append(out, v)`. map[T]struct{} хранит нулевой размер значения, capacity убирает рост, порядок сохраняется, сложность O(n). Constraint comparable отсекает срезы и мапы на этапе компиляции. Если порядок не важен, можно фильтровать in на месте; если нужно сравнение без учёта регистра или по нескольким полям, comparable недостаточно — нужна функция ключа.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'go-m2',
      title: 'Concurrency',
      lessons: [
        {
          id: 'go-l5',
          title: 'Горутины и планировщик',
          minutes: 30,
          steps: [
            {
              id: 'go-l5-s1',
              title: 'Горутина: цена, стек и завершение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Горутина — это функция, запущенная через `go`, но не поток ОС и не «лёгкий процесс»: рантайм мультиплексирует тысячи горутин на несколько потоков. Новая горутина получает стек около 2 КБ, который растёт и сжимается по мере необходимости, поэтому её создание стоит микросекунды и килобайты, а не мегабайты, как поток. `go f(a, b)` сначала вычисляет аргументы в текущей горутине, а затем ставит вызов в очередь: к моменту старта `f` вызывающая функция может уже завершиться. Возврат завершает горутину, `runtime.Goexit` — завершает без возврата значений, но выполняет отложенные вызовы. Паника, не перехваченная через `recover` внутри самой горутины, роняет весь процесс: родитель её не поймает, даже если обернул запуск в `defer recover`.',
                },
                {
                  type: 'p',
                  text: 'Стек не бесконечен: на 64-битной платформе по умолчанию максимум около 1 ГБ, и бесконечная рекурсия всё равно убьёт процесс. При росте стек копируется, поэтому адреса локальных переменных могут меняться: хранить `unsafe.Pointer` на локальную переменную дольше её жизни нельзя. Горутины дешёвые, но не бесплатные — каждая держит стек, служебную структуру `g` и ссылки на захваченные объекты; утечка десятков тысяч горутин превращается в гигабайты и рост пауз GC. Планировщик переключает горутины на точках кооперации: вызовах функций (проверка стека), операциях с каналами и `select`, блокировках `sync`, системных вызовах и `runtime.Gosched`. С Go 1.14 добавлено асинхронное вытеснение по сигналу, поэтому плотный цикл без вызовов уже не захватывает P навсегда, но задержать соседей на миллисекунды всё ещё может.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Контекст, WaitGroup и recover внутри горутины',
                  code: 'func process(ctx context.Context, id int) {\n    defer func() {\n        if r := recover(); r != nil {\n            slog.Error("worker panic", "id", id, "panic", r)\n        }\n    }()\n    select {\n    case <-ctx.Done():\n        return\n    default:\n    }\n    // полезная работа\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)\n    defer cancel()\n\n    var wg sync.WaitGroup\n    for _, id := range []int{1, 2, 3} {\n        wg.Add(1)\n        go func(id int) {\n            defer wg.Done()\n            process(ctx, id)\n        }(id)\n    }\n    wg.Wait()\n}',
                },
                {
                  type: 'note',
                  text: '`go` не возвращает ошибку и не ждёт результата: итог передавайте через канал, `errgroup` или общую структуру под мьютексом. Не запускайте горутину, пока не знаете, кто и при каком условии её остановит, — это главное правило против утечек.',
                },
              ],
            },
            {
              id: 'go-l5-s2',
              title: 'GMP-планировщик и GOMAXPROCS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Планировщик Go описывают моделью GMP. `G` — горутина: стек и состояние. `M` — поток ОС, который выполняет код. `P` — контекст планирования: локальная очередь готовых `G` до 256 элементов, кэш аллокатора и указатель на текущую `G`. Выполнять Go-код может только `M`, захвативший `P`; число `P` задаёт `GOMAXPROCS`, по умолчанию равное числу доступных CPU. Это не лимит на горутины и не лимит на потоки: горутин могут быть миллионы, а `M` создаётся под блокирующие вызовы. Готовая горутина попадает в локальную очередь своего `P` или в глобальную, а простаивающий `P` крадёт работу у других — work stealing. Блокирующий системный вызов не занимает `P`: `M` уходит в ядро, а `P` передаётся другому потоку (handoff). Сетевой I/O не блокирует поток вовсе — его ждёт netpoller, а горутина паркуется. Для диагностики используйте `GODEBUG=schedtrace=1000` (строка состояния планировщика раз в секунду) и goroutine-профиль: в нём видно, какие горутины ждут, а не только сколько CPU они сожгли.',
                },
                {
                  type: 'p',
                  text: '`GOMAXPROCS` управляет параллелизмом CPU-bound кода. В контейнере со старым Go `runtime.NumCPU()` видел ядра хоста, а не cgroup-квоту: под с лимитом 2 CPU мог получить `GOMAXPROCS=64`, и throttling превращался в рваные задержки. В Go 1.25+ значение по умолчанию учитывает CPU-лимит cgroup; для старых версий ставьте `automaxprocs` или задавайте окружение явно. Слишком маленькое значение оставляет ядра простаивать, слишком большое — добавляет переключения и хвостовые задержки. Менять `GOMAXPROCS` на ходу можно, но это останавливает мир; в проде задавайте его один раз на старте.',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  G["G: горутины"] --> P1["P1: локальная очередь"]\n  G --> P2["P2: локальная очередь"]\n  P1 --> M1["M1: поток ОС"]\n  P2 --> M2["M2: поток ОС"]\n  GQ["глобальная очередь"] --> P1\n  P2 -.->|work stealing| P1',
                  caption: 'P — единица параллелизма; M исполняет, G ждёт в очередях',
                },
                {
                  type: 'table',
                  head: [
                    'Сущность',
                    'Роль',
                    'Что держит',
                  ],
                  rows: [
                    [
                      'G',
                      'Горутина: стек и состояние выполнения',
                      'Стек, статус, ссылки на захваченные объекты',
                    ],
                    [
                      'M',
                      'Поток ОС, который исполняет Go-код',
                      'Стек потока и текущую G',
                    ],
                    [
                      'P',
                      'Контекст планирования, их ровно GOMAXPROCS',
                      'Локальную очередь G, кэш аллокатора, текущую G',
                    ],
                  ],
                  caption: 'GMP: потоки ОС не равны горутинам',
                },
              ],
            },
            {
              id: 'go-l5-s3',
              title: 'Проверь себя: горутины и планировщик',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о горутинах и планировщике Go верны? Выберите все подходящие.',
                options: [
                  {
                    id: 'a',
                    text: '`GOMAXPROCS` задаёт максимальное число горутин в процессе',
                  },
                  {
                    id: 'b',
                    text: 'Горутина начинает со стека около 2 КБ, который растёт и сжимается',
                  },
                  {
                    id: 'c',
                    text: 'Блокирующий системный вызов освобождает P, чтобы другие горутины выполнялись',
                  },
                  {
                    id: 'd',
                    text: 'Сетевой I/O обслуживает netpoller, поэтому отдельный поток ОС на соединение не нужен',
                  },
                  {
                    id: 'e',
                    text: 'Плотный цикл без вызовов навсегда блокирует P и в современных версиях Go',
                  },
                  {
                    id: 'f',
                    text: 'Простаивающий P может забрать горутины из локальной очереди другого P',
                  },
                  {
                    id: 'g',
                    text: '`runtime.Gosched()` завершает текущую горутину',
                  },
                ],
                correct: [
                  'b',
                  'c',
                  'd',
                  'f',
                ],
                explanation: '`GOMAXPROCS` — число `P`, а не лимит горутин. Горутина стартует с маленького растущего стека. Блокирующий syscall передаёт `P` другому `M` (handoff), а сеть ждёт netpoller. Work stealing позволяет простаивающему `P` забрать работу из очереди другого `P`. Асинхронное вытеснение с Go 1.14 снимает вечный захват `P`, хотя плотный цикл всё ещё может задерживать соседей. `runtime.Gosched()` лишь уступает процессор, но не завершает горутину.',
              },
            },
            {
              id: 'go-l5-s4',
              title: 'Утечки, pprof и go test -race',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Утечка горутины — это горутина, которая никогда не завершится, но продолжает удерживать стек и ссылки на объекты. Типичные причины: отправка в канал, который больше никто не читает; ожидание `WaitGroup`, которую забыли разблокировать; `select` без ветки `ctx.Done()`; `time.Ticker`, который не остановили; HTTP-запрос без `resp.Body.Close()`; цикл без выхода по контексту. В отличие от утечки памяти, такую горутину не соберёт GC: рантайм считает её живой. Симптомы — рост `runtime.NumGoroutine`, памяти и числа файловых дескрипторов, затем OOM.',
                },
                {
                  type: 'p',
                  text: 'Диагностика начинается с метрики числа горутин и профиля: `/debug/pprof/goroutine?debug=2` показывает стеки всех горутин, а diff снимков под нагрузкой находит тех, кто не исчезает. В тестах используйте `goleak.VerifyTestMain` или `goleak.VerifyNone(t)`, в коде — `context` как единственный способ отмены, `defer cancel()`, закрытие каналов отправителем и `defer ticker.Stop()`. `errgroup.WithContext` отменяет остальных при первой ошибке, но не заменяет проверку `ctx.Done()` в каждом цикле.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Воркеры, которые завершаются по отмене и возвращают первую ошибку',
                  code: 'func run(ctx context.Context, jobs <-chan Job) error {\n    g, ctx := errgroup.WithContext(ctx)\n    for i := 0; i < 4; i++ {\n        g.Go(func() error {\n            for {\n                select {\n                case <-ctx.Done():\n                    return ctx.Err()\n                case job, ok := <-jobs:\n                    if !ok {\n                        return nil\n                    }\n                    if err := handle(ctx, job); err != nil {\n                        return fmt.Errorf("job %s: %w", job.ID, err)\n                    }\n                }\n            }\n        })\n    }\n    return g.Wait()\n}',
                },
                {
                  type: 'note',
                  text: '`go test -race` включает race detector: он находит гонки только в реально исполненных ветках, замедляет тесты в 5–20 раз и требует CGO-тулчейн. Запускайте его отдельным job в CI с `-count=10 -shuffle=on`; успешно прошедший прогон не доказывает отсутствие гонки. Детектор не видит логические гонки (два воркера пишут в БД без транзакции) и утечки горутин — для них нужны goleak, стресс-тесты и профили.',
                },
              ],
            },
            {
              id: 'go-l5-s5',
              title: 'Проверь себя: воркеры без утечек',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Допишите функцию `run`, которая запускает `n` воркеров через `errgroup.WithContext`, читает задачи из `jobs` до закрытия канала и прекращает работу при отмене контекста. Функция должна дождаться всех воркеров и вернуть первую ошибку.',
                starterCode: 'func run(ctx context.Context, jobs <-chan Job, n int) error {\n    // создайте errgroup.WithContext и n воркеров\n    // в каждом воркере: select { case <-ctx.Done(): ...; case job, ok := <-jobs: ... }\n    return nil\n}',
                mustInclude: [
                  {
                    pattern: 'errgroup\\.WithContext\\s*\\(',
                    message: 'Создайте группу через `errgroup.WithContext(ctx)`',
                  },
                  {
                    pattern: 'g\\.Go\\s*\\(',
                    message: 'Запустите воркеры через `g.Go(...)`',
                  },
                  {
                    pattern: 'ctx\\.Done\\s*\\(\\s*\\)',
                    message: 'Добавьте ветку `<-ctx.Done()` в `select`',
                  },
                  {
                    pattern: 'g\\.Wait\\s*\\(\\s*\\)',
                    message: 'Верните `g.Wait()`',
                  },
                ],
                explanation: 'Рабочий вариант: `g, ctx := errgroup.WithContext(ctx)`, затем в цикле `g.Go(func() error { ... })`, внутри — бесконечный цикл с `select` по `ctx.Done()` и `jobs`. При закрытом канале (`ok == false`) воркер возвращает `nil`, при ошибке обработки — обёрнутую ошибку, при отмене — `ctx.Err()`. Возврат `g.Wait()` дожидается всех воркеров и отдаёт первую ошибку.',
              },
            },
          ],
        },
        {
          id: 'go-l6',
          title: 'Каналы и select',
          minutes: 30,
          steps: [
            {
              id: 'go-l6-s1',
              title: 'Небуферизованные, буферизованные и close',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Канал — типизированная очередь с синхронизацией. Отправка в небуферизованный канал блокируется, пока получатель не будет готов принять значение; успешная передача создаёт отношение happens-before, поэтому небуферизованный канал — ещё и примитив синхронизации. Буферизованный канал принимает до `cap` значений без получателя; отправка блокируется при заполнении, чтение — при пустоте. `len(ch)` и `cap(ch)` возвращают снимок и не заменяют синхронизацию: между проверкой `len(ch) < cap(ch)` и отправкой другая горутина может заполнить буфер. Буфер сглаживает всплески, но не лечит медленного потребителя: если producer быстрее consumer, очередь заполнится, и отправитель заблокируется — это и есть backpressure.',
                },
                {
                  type: 'p',
                  text: '`close(ch)` сообщает, что значений больше не будет. После опустошения буфера чтение из закрытого канала возвращает zero value и `false` во втором значении: `v, ok := <-ch`; `for v := range ch` завершается автоматически. Отправка в закрытый канал паникует, повторное закрытие — тоже, закрытие `nil`-канала паникует, а чтение из `nil`-канала блокируется навсегда. Закрывать канал должен отправитель — тот, кто знает, что работа закончена; если отправителей несколько, сначала дождитесь их через `WaitGroup` или `errgroup`, потом закройте один раз. Направленные типы `chan<- T` и `<-chan T` не дают получателю закрыть канал по ошибке.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Producer закрывает канал; consumer читает через range',
                  code: 'func produce(ctx context.Context, n int) <-chan int {\n    out := make(chan int, n)\n    go func() {\n        defer close(out)\n        for i := 0; i < n; i++ {\n            select {\n            case out <- i:\n            case <-ctx.Done():\n                return\n            }\n        }\n    }()\n    return out\n}\n\nfunc main() {\n    ctx, cancel := context.WithTimeout(context.Background(), time.Second)\n    defer cancel()\n    for v := range produce(ctx, 5) {\n        fmt.Println(v)\n    }\n}',
                },
                {
                  type: 'note',
                  text: 'Правило владения: канал закрывает тот, кто в него пишет. Получатель не должен закрывать канал, даже если он «первый закончил»: отправитель получит панику. И не используйте `close` как сигнал «стоп» для нескольких отправителей — для отмены есть `context`, а `close` лишь сообщает, что поток значений исчерпан.',
                },
              ],
            },
            {
              id: 'go-l6-s2',
              title: 'select, таймауты и отмена',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`select` ждёт несколько операций с каналами и выполняет первую готовую. Если готовы несколько — выбирает случайную, поэтому нельзя полагаться на порядок и «приоритет» веток. `default` делает `select` неблокирующим: если ничего не готово, выполняется он. `nil`-канал в `case` отключён навсегда, что позволяет динамически включать и выключать ветки. `select {}` без кейсов блокирует горутину навсегда и обычно означает дедлок. Важно: `select` не отменяет уже начатую операцию и не делает отправку атомарной с проверкой контекста — если отмена и запись готовы одновременно, выбирается случайный кейс.',
                },
                {
                  type: 'p',
                  text: 'Таймаут через `time.After` в цикле создаёт новый таймер и аллокацию на каждой итерации. До Go 1.23 такой таймер не собирался GC до срабатывания и при тысячах запросов в секунду становился утечкой; современный рантайм собирает недостижимые таймеры, но аллокации и нагрузку на таймер-колесо это не отменяет. В горячем цикле используйте один `time.NewTimer` с `defer timer.Stop()` или `context.WithTimeout` на весь запрос. Для периодических задач — `time.NewTicker` и `defer ticker.Stop()`. В старых версиях после `Stop()` канал таймера иногда приходилось опустошать; в Go 1.23+ каналы таймеров небуферизованы, и `Stop` не оставляет устаревших значений. После отмены контекста проверяйте `ctx.Err()`, чтобы вернуть осмысленную ошибку, а не проглотить отмену.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Один таймер на вызов и три причины выхода',
                  code: 'func waitJob(ctx context.Context, ch <-chan Job) (Job, error) {\n    timer := time.NewTimer(500 * time.Millisecond)\n    defer timer.Stop()\n\n    select {\n    case job, ok := <-ch:\n        if !ok {\n            return Job{}, errors.New("channel closed")\n        }\n        return job, nil\n    case <-timer.C:\n        return Job{}, context.DeadlineExceeded\n    case <-ctx.Done():\n        return Job{}, ctx.Err()\n    }\n}',
                },
                {
                  type: 'note',
                  text: 'Ветку `ctx.Done()` добавляйте в каждый `select`, который может ждать дольше запроса. Если `select` стоит внутри `for`, не забывайте `return` или `break` с меткой: `break` внутри `select` выходит только из `select`, а не из цикла — классическая причина зацикливания после отмены.',
                },
              ],
            },
            {
              id: 'go-l6-s3',
              title: 'Сопоставьте операции с каналами',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте операцию с каналом и её поведение.',
                pairs: [
                  {
                    left: 'Отправка в небуферизованный канал без готового получателя',
                    right: 'Блокируется до появления получателя',
                  },
                  {
                    left: 'Чтение из пустого закрытого канала',
                    right: 'Возвращает zero value и ok=false',
                  },
                  {
                    left: 'Отправка в закрытый канал',
                    right: 'Паника',
                  },
                  {
                    left: 'Отправка в nil-канал',
                    right: 'Блокируется навсегда',
                  },
                  {
                    left: 'select с default, когда нет готовых кейсов',
                    right: 'Выполняет ветку default',
                  },
                  {
                    left: 'Закрытие канала получателем',
                    right: 'Риск паники у отправителя и гонка владения',
                  },
                ],
                explanation: 'Небуферизованная отправка ждёт получателя, а не просто «кладёт в очередь». Закрытый канал после опустошения буфера отдаёт zero value и `ok=false` — именно это проверяют перед выходом из цикла. Отправка и повторное закрытие паникуют; `nil`-канал не имеет буфера и никогда не станет готовым. `default` — единственный неблокирующий путь. Закрывать канал должен отправитель: если это делает получатель, следующий отправитель получит панику, а смысл владения теряется.',
              },
            },
            {
              id: 'go-l6-s4',
              title: 'fan-in, fan-out, worker pool и pipeline',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Fan-out — несколько воркеров читают из одного канала, распределяя работу; fan-in — несколько producer\'ов пишут в один канал, который закрывается после `WaitGroup.Wait()`. Worker pool ограничивает параллелизм: фиксированное число воркеров и буферизованная очередь задач дают backpressure и защищают БД или внешний API от лавины. Не запускайте горутину на каждый запрос без лимита: при всплеске получите тысячи одновременных соединений и OOM. Ограничители есть в `errgroup.SetLimit(n)` и `semaphore.Weighted`; для тяжёлых задач — отдельный пул с таймаутом на задачу.',
                },
                {
                  type: 'list',
                  items: [
                    'Закрывать канал со стороны получателя — отправитель получит панику.',
                    'Писать в канал после отмены без `select` — горутина зависнет навсегда.',
                    'Использовать `len(ch)` как условие готовности — между проверкой и операцией состояние меняется.',
                    'Крутить `default` в цикле — busy loop сжигает CPU.',
                    '`time.After` в горячем цикле — лишние таймеры и аллокации на каждой итерации.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Fan-in: закрываем выход только после всех отправителей',
                  code: 'func fanIn(ctx context.Context, chs ...<-chan int) <-chan int {\n    out := make(chan int)\n    var wg sync.WaitGroup\n    for _, ch := range chs {\n        wg.Add(1)\n        go func(ch <-chan int) {\n            defer wg.Done()\n            for {\n                select {\n                case v, ok := <-ch:\n                    if !ok {\n                        return\n                    }\n                    select {\n                    case out <- v:\n                    case <-ctx.Done():\n                        return\n                    }\n                case <-ctx.Done():\n                    return\n                }\n            }\n        }(ch)\n    }\n    go func() {\n        wg.Wait()\n        close(out)\n    }()\n    return out\n}',
                },
                {
                  type: 'note',
                  text: 'Pipeline — цепочка стадий: каждая читает вход, делает работу и пишет в выход, а по исчерпании входа закрывает свой выход. При ошибке или отмене отмените контекст, дождитесь всех стадий и только потом возвращайтесь: иначе producer продолжит писать в канал, который никто не читает, и останется висеть. В ревью задавайте два вопроса: кто закрывает канал и что произойдёт с горутинами при отмене или ошибке.',
                },
              ],
            },
            {
              id: 'go-l6-s5',
              title: 'Проверь себя: семантика каналов',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, как ведёт себя каждая операция с каналом. В строке может быть несколько верных столбцов.',
                columns: [
                  'Блокируется',
                  'Паника',
                  'Не блокируется',
                  'Zero-значение',
                ],
                rows: [
                  {
                    label: '`ch <- v` в небуферизованный канал без получателя',
                    correct: [
                      'Блокируется',
                    ],
                  },
                  {
                    label: '`ch <- v` в закрытый канал',
                    correct: [
                      'Паника',
                    ],
                  },
                  {
                    label: '`v, ok := <-ch` из пустого закрытого канала',
                    correct: [
                      'Не блокируется',
                      'Zero-значение',
                    ],
                  },
                  {
                    label: '`<-ch` из nil-канала',
                    correct: [
                      'Блокируется',
                    ],
                  },
                  {
                    label: '`close(ch)` для nil-канала',
                    correct: [
                      'Паника',
                    ],
                  },
                  {
                    label: '`ch <- v` в буфер, где есть свободное место',
                    correct: [
                      'Не блокируется',
                    ],
                  },
                  {
                    label: '`select` с `default`, когда ни один канал не готов',
                    correct: [
                      'Не блокируется',
                    ],
                  },
                ],
                explanation: 'Из пустого закрытого канала чтение не блокируется: оно сразу отдаёт zero value и `ok=false`. Если в закрытом буферизованном канале остались значения, они сначала вычитываются, и только потом возвращается zero value. Отправка в закрытый канал и закрытие `nil`-канала паникуют, а чтение из `nil` и отправка в `nil` ждут вечно. `default` выполняется сразу, когда готовых кейсов нет, — это основа неблокирующих попыток и опроса.',
              },
            },
          ],
        },
        {
          id: 'go-l7',
          title: 'Context: отмена и таймауты',
          minutes: 30,
          steps: [
            {
              id: 'go-l7-s1',
              title: 'Зачем context и что внутри',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`context.Context` — стандартный интерфейс Go для дедлайнов, отмены и request-scoped данных. Он появился в Go 1.7 и переехал из `golang.org/x/net/context`; с тех пор это идиоматичный способ передать сигнал «работа больше не нужна» через границы пакетов. Контекст передают явно первым аргументом (`ctx context.Context`), а не хранят в структуре сервиса: время жизни контекста — время жизни одного запроса, операции или фоновой задачи, и он должен умирать вместе с ними. Дерево контекстов неизменно: `context.Background()` — корень, `WithCancel`, `WithTimeout` и `WithDeadline` создают дочерние узлы, а отмена всегда идёт от родителя к детям. Дочерний контекст не может отменить родительский, зато может истечь раньше.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Проверка отмены до дорогой операции и передача контекста в репозиторий',
                  code: 'func (s *Service) User(ctx context.Context, id int64) (*User, error) {\n\tif err := ctx.Err(); err != nil {\n\t\treturn nil, fmt.Errorf("user %d: %w", id, err)\n\t}\n\treturn s.repo.FindUser(ctx, id)\n}',
                },
                {
                  type: 'p',
                  text: 'Интерфейс маленький: `Deadline() (time.Time, bool)`, `Done() <-chan struct{}`, `Err() error` и `Value(key any) any`. У `Background` и `TODO` канал `Done()` равен `nil`, то есть ожидание на нём заблокируется навсегда — это нормально для корня, но опасно, если такой контекст попал в операцию, которую нужно прерывать. Пока отмены нет, `Err()` возвращает `nil`; после отмены — `context.Canceled` или `context.DeadlineExceeded`. Проверять `Done()` вручную почти не нужно: его слушают `select`, HTTP-клиент, `database/sql` и другие библиотеки. `Background` используют в `main`, тестах и на самом верхнем уровне; `TODO` — маркер «источник контекста ещё не решён», его не должно быть в production-пути. `nil` вместо контекста — ошибка: библиотеки паникуют на `ctx.Done()`. `Value` предназначен для request-scoped метаданных (trace id, пользователь, tenant), а не для необязательных параметров функции: такие параметры лучше делать явными.',
                },
                {
                  type: 'note',
                  text: 'Контекст сам ничего не отменяет: он лишь закрывает канал `Done()`. Горутина продолжит работать, пока не проверит `ctx.Err()` или не начнёт операцию, которая слушает `Done`. Отсюда правило: перед дорогой работой и в длинных циклах проверяйте отмену, а блокирующие вызовы делайте контекстно-зависимыми. `Background()` в горутине «чтобы не зависеть от запроса» теряет отмену и даёт утечку; для фоновой работы есть `context.WithoutCancel` и собственный таймаут.',
                },
              ],
            },
            {
              id: 'go-l7-s2',
              title: 'WithCancel, WithTimeout и WithDeadline',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`context.WithCancel(parent)` возвращает дочерний контекст и функцию `cancel`. Вызов `cancel` закрывает `Done`, освобождает таймер и отвязывает дочерний узел от родителя; если не вызвать её, ресурсы живут до отмены родителя — а родитель может быть `Background`, то есть вечно. Поэтому `defer cancel()` пишут сразу после создания, даже если отмена уже произошла: повторный вызов безопасен и идемпотентен. `WithTimeout(parent, d)` — это `WithDeadline(parent, time.Now().Add(d))`, а не независимый таймер: эффективный дедлайн — минимум из родительского и нового. Если у родителя осталось 100 мс, а вы просите 2 секунды, операция получит 100 мс. `WithDeadline` удобен, когда срок задан абсолютным временем (дедлайн всего HTTP-запроса), `WithTimeout` — когда бюджет относительный.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Бюджет на операцию: defer cancel сразу и проверка причины ошибки',
                  code: 'func (s *Service) Report(ctx context.Context, userID int64) (Report, error) {\n\tctx, cancel := context.WithTimeout(ctx, 1500*time.Millisecond)\n\tdefer cancel()\n\n\trows, err := s.db.QueryContext(ctx,\n\t\t`SELECT id, total FROM orders WHERE user_id = $1`, userID)\n\tif err != nil {\n\t\tif errors.Is(err, context.DeadlineExceeded) {\n\t\t\treturn Report{}, fmt.Errorf("report timeout: %w", err)\n\t\t}\n\t\treturn Report{}, err\n\t}\n\tdefer rows.Close()\n\treturn buildReport(rows)\n}',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart TD\n  BG[Background] --> H[HTTP request: 800 ms]\n  H --> DB[DB query: 300 ms]\n  H --> API[upstream: 200 ms]\n  H --> CPU[цикл: проверяет ctx.Err]\n  DB -. отмена или таймаут .-> H\n  CPU -. Done .-> H',
                  caption: 'Дерево контекстов: дедлайн родителя ограничивает всех детей',
                },
                {
                  type: 'note',
                  text: 'Каскад отмены: родитель закрыл `Done` — дети видят `Canceled` (или `DeadlineExceeded`, если истёк их дедлайн). В Go 1.20+ причину отдаёт `context.Cause(ctx)`, а `WithCancelCause` сохраняет доменную ошибку; в Go 1.21 есть `WithTimeoutCause` и `WithDeadlineCause`. Это помогает отличить «клиент ушёл», «таймаут» и «отменил вышестоящий сервис»; ошибки проверяйте через `errors.Is`. Правила: `defer cancel()` сразу; не создавать контекст в цикле без cancel, иначе таймеры копятся; не передавать `Background()` в горутину, рождённую из запроса; не хранить контекст в структуре; не ставить таймаут больше, чем у вызывающего. Для пачки вызовов берите `errgroup.WithContext`.',
                },
              ],
            },
            {
              id: 'go-l7-s3',
              title: 'Проверь себя: вложенные таймауты',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Родительский контекст истекает через 100 мс. В обработчике создают `ctx, cancel := context.WithTimeout(parent, 2*time.Second)` и вызывают БД. Что произойдёт?',
                options: [
                  {
                    id: 'a',
                    text: 'Вызов прервётся через ~100 мс по дедлайну родителя, `ctx.Err()` вернёт `DeadlineExceeded`',
                  },
                  {
                    id: 'b',
                    text: 'Вызов получит полные 2 секунды: дочерний таймаут важнее родительского',
                  },
                  {
                    id: 'c',
                    text: 'Вызов прервётся через 100 мс, но `Err()` вернёт `Canceled`, потому что отменил родитель',
                  },
                  {
                    id: 'd',
                    text: '`WithTimeout` вернёт ошибку при создании: дочерний дедлайн позже родительского',
                  },
                ],
                correct: [
                  'a',
                ],
                explanation: 'Эффективный дедлайн — минимум из родительского и собственного. Родитель истекает раньше, поэтому БД получит отмену через ~100 мс, а `Err()` вернёт `DeadlineExceeded` — ошибку родителя, а не `Canceled`. Дочерний таймаут не продлевает жизнь: он лишь добавляет более поздний ограничитель, который не успеет сработать. `defer cancel()` обязателен в любом случае, иначе таймер проживёт до срабатывания.',
              },
            },
            {
              id: 'go-l7-s4',
              title: 'Context в HTTP, БД и фоновых задачах',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'На сервере точка входа — `r.Context()`: он отменяется, когда клиент закрыл соединение или обработчик завершился. Middleware с `context.WithTimeout` задаёт бюджет на весь запрос и передаёт контекст дальше через `r.WithContext(ctx)`; `defer cancel()` обязателен. Клиентские вызовы — только `http.NewRequestWithContext`: `http.Get` и `client.Get` контекст не принимают и не отменятся. `http.Client.Timeout` ограничивает весь вызов, но контекст точнее — он отменяет ожидание заголовков, чтение тела и редиректы. Тело ответа закрывайте через `defer resp.Body.Close()`.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'Сквозная отмена: HTTP-запрос и чтение ответа под одним бюджетом',
                  code: 'func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {\n\tctx, cancel := context.WithTimeout(r.Context(), 800*time.Millisecond)\n\tdefer cancel()\n\n\treq, err := http.NewRequestWithContext(ctx, http.MethodGet, h.upstream, nil)\n\tif err != nil {\n\t\thttp.Error(w, err.Error(), http.StatusInternalServerError)\n\t\treturn\n\t}\n\tresp, err := h.client.Do(req)\n\tif err != nil {\n\t\thttp.Error(w, err.Error(), http.StatusBadGateway)\n\t\treturn\n\t}\n\tdefer resp.Body.Close()\n\n\tvar out Order\n\tif err := json.NewDecoder(resp.Body).Decode(&out); err != nil {\n\t\thttp.Error(w, err.Error(), http.StatusBadGateway)\n\t\treturn\n\t}\n\t_ = json.NewEncoder(w).Encode(out)\n}',
                },
                {
                  type: 'table',
                  head: [
                    'Слой',
                    'Как привязать контекст',
                    'Что отменяет',
                  ],
                  rows: [
                    [
                      'HTTP-сервер',
                      '`r.Context()` и middleware',
                      'обрыв клиента, завершение обработчика, дедлайн middleware',
                    ],
                    [
                      'HTTP-клиент',
                      '`NewRequestWithContext`',
                      'бюджет ctx; `Client.Timeout` — страховка',
                    ],
                    [
                      'database/sql',
                      '`QueryContext`, `ExecContext`, `BeginTx`',
                      'дедлайн запроса, закрытие `rows`',
                    ],
                    [
                      'pgx',
                      '`Query(ctx, ...)`, `Exec(ctx, ...)`',
                      'отмена запроса на сервере PostgreSQL',
                    ],
                    [
                      'fan-out',
                      '`errgroup.WithContext`',
                      'первая ошибка или отмена родителя',
                    ],
                    [
                      'фоновая задача',
                      '`context.WithoutCancel` + `WithTimeout`',
                      'только собственный таймаут и остановка',
                    ],
                  ],
                },
                {
                  type: 'note',
                  text: 'В `database/sql` методы без контекста (`db.Query`, `db.Exec`) не отменятся; после отмены `rows.Next()` вернёт `false`, а причину даст `rows.Err()`. Контекст передавайте и в `BeginTx`, и в каждый `tx.QueryContext`, а `Rollback` вызывайте через `defer`. Утечки, которые видно в pprof: горутина пишет в канал без `select` с `ctx.Done()`; контекст сохранён в поле структуры; retry-цикл игнорирует `ctx.Err()`; HTTP-клиент без `Timeout` ждёт вечно; `rows` не закрыт. Не переиспользуйте контекст запроса после ответа — он уже отменён; берите `context.WithoutCancel` и свой таймаут.',
                },
              ],
            },
            {
              id: 'go-l7-s5',
              title: 'Напишите fetch с контекстом',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `fetch(ctx context.Context, url string) ([]byte, error)`: GET с привязкой к контексту, проверка статуса, чтение тела и закрытие.',
                starterCode: 'func fetch(ctx context.Context, url string) ([]byte, error) {\n\t// создайте запрос с контекстом, выполните его, проверьте статус,\n\t// прочитайте тело и закройте его\n\treturn nil, nil\n}',
                mustInclude: [
                  {
                    pattern: 'http\\.NewRequestWithContext',
                    message: 'Создайте запрос через `http.NewRequestWithContext`',
                  },
                  {
                    pattern: 'client\\.Do|http\\.DefaultClient\\.Do',
                    message: 'Выполните запрос через `Do`',
                  },
                  {
                    pattern: 'StatusCode',
                    message: 'Проверьте `resp.StatusCode`',
                  },
                  {
                    pattern: 'io\\.ReadAll',
                    message: 'Прочитайте тело через `io.ReadAll`',
                  },
                  {
                    pattern: 'defer\\s+resp\\.Body\\.Close\\(\\)|resp\\.Body\\.Close\\(\\)',
                    message: 'Закройте `resp.Body`',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'http\\.Get\\(',
                    message: '`http.Get` не принимает контекст',
                  },
                ],
                explanation: 'Каркас: `req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)`; `resp, err := client.Do(req)`; `defer resp.Body.Close()`; проверка `resp.StatusCode` (2xx, иначе ошибка с кодом); `body, err := io.ReadAll(resp.Body)`. Контекст прерывает ожидание заголовков и чтение тела при обрыве клиента или дедлайне. `http.Get` использует `DefaultClient` без контекста и для production не подходит. Ограничьте размер тела через `io.LimitReader`, чтобы большой ответ не съел память.',
              },
            },
          ],
        },
        {
          id: 'go-l8',
          title: 'sync и атомарность',
          minutes: 30,
          steps: [
            {
              id: 'go-l8-s1',
              title: 'Mutex и RWMutex: защищаем инвариант',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`sync.Mutex` защищает инвариант, который нельзя выразить атомиком: например, согласованность карты и счётчика или «сумма балансов равна нулю». Нулевое значение мьютекса готово к использованию. После первого использования мьютекс нельзя копировать: копия получит независимое состояние и не защитит данные; `go vet` с анализатором `copylocks` ловит такие места, поэтому структуры с `sync.Mutex` передают по указателю. Критическая секция должна быть маленькой: под локом нельзя делать сетевые вызовы, читать файлы, ждать канал или вызывать чужой код, который может взять этот же лок. Если два метода берут `mu1` и `mu2` в разном порядке, рано или поздно получится дедлок.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'RWMutex: чтение под RLock, запись под Lock, карта меняется только писателем',
                  code: 'type Store struct {\n\tmu sync.RWMutex\n\tm  map[string]Item\n}\n\nfunc (s *Store) Get(key string) (Item, bool) {\n\ts.mu.RLock()\n\tdefer s.mu.RUnlock()\n\tit, ok := s.m[key]\n\treturn it, ok\n}\n\nfunc (s *Store) Set(key string, it Item) {\n\ts.mu.Lock()\n\tdefer s.mu.Unlock()\n\ts.m[key] = it\n}',
                },
                {
                  type: 'p',
                  text: '`sync.RWMutex` даёт несколько одновременных читателей (`RLock`) и одного писателя (`Lock`). Он выигрывает на read-heavy данных: конфигурация, кэш, справочник, который обновляется редко. Но `RWMutex` не бесплатный: учёт читателей дороже обычного мьютекса, а при частых записях очередь читателей может стоять. С Go 1.9 писатель, ожидающий `Lock`, блокирует новых читателей — это защита от голодания, но она же превращает длинную цепочку `RLock` в задержку. `RLock` нельзя «повысить» до `Lock`: попытка взять `Lock`, уже держа `RLock`, гарантированно даёт дедлок. Не используйте `RWMutex` там, где запись идёт чаще чтения, и не защищайте им отдельные поля — защищайте инвариант целиком.',
                },
                {
                  type: 'list',
                  items: [
                    '`Lock()` без `defer`: ранний `return` оставит мьютекс заблокированным.',
                    'Копирование структуры с мьютексом: `go vet` предупредит, но синхронизация уже сломана.',
                    'Повторный `Lock` в той же горутине: мьютекс не реентерабелен.',
                    '`RLock`, затем `Lock`: повышение читателя до писателя гарантированно даёт дедлок.',
                    'Сетевой вызов, чтение файла или отправка в канал под локом.',
                    'Защита отдельных полей вместо инварианта: читатель видит несогласованный срез.',
                    'Снимок нескольких полей копируйте под одним локом; счётчики отдайте `atomic`.',
                  ],
                },
              ],
            },
            {
              id: 'go-l8-s2',
              title: 'WaitGroup, Once, atomic и Pool',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`sync.WaitGroup` ждёт завершения набора горутин. `Add(n)` вызывайте до запуска горутин: иначе `Wait` может проскочить раньше, чем счётчик увеличится. В каждой горутине — `defer wg.Done()`, тогда паника не оставит счётчик висеть. `Wait` можно вызывать из нескольких горутин одновременно; переиспользовать `WaitGroup` до возврата из предыдущего `Wait` нельзя. В Go 1.25 появился `wg.Go(f)`, который делает `Add(1)` до запуска и `Done` через defer — это убирает классическую ошибку с порядком. Если нужен результат, а не только факт завершения, берите канал или `errgroup`. `sync.Once` выполняет функцию ровно один раз, даже если её вызвали из многих горутин: остальные блокируются до завершения первого вызова. Это удобно для ленивой инициализации клиента, чтения конфига, закрытия ресурса. Если функция запаниковала, `Once` считает работу выполненной и больше не вызовет её; ошибку инициализации нужно сохранять и отдавать всем ожидающим.',
                },
                {
                  type: 'p',
                  text: '`sync.Pool` — не пул соединений и не кэш: это способ переиспользовать временные объекты (буферы, `bytes.Buffer`, структуры для encode), чтобы снизить давление на GC. Объекты из пула могут быть удалены в любой момент, поэтому в пул нельзя класть данные, которые обязаны сохраниться, соединения и объекты с финализаторами. Перед использованием объект из `Get` нужно очистить (`Reset`), а `Put` не должен получать `nil`. `sync/atomic` даёт неделимые операции без блокировки: счётчики, флаги, указатели, `atomic.Int64`, `atomic.Bool`, `atomic.Pointer[T]`. Типизированные атомики (Go 1.19+) читаются проще и не требуют ручного выравнивания на 32-битных платформах. CAS-цикл (`CompareAndSwap`) нужен для обновления «прочитал — посчитал — записал», но под нагрузкой он может голодать; для инварианта из нескольких полей нужен мьютекс. Атомик не заменяет синхронизацию доступа к срезу или карте: `atomic.Value` хранит один неизменяемый снимок, а не делает map потокобезопасной.',
                },
                {
                  type: 'h3',
                  text: 'Выбор примитива',
                },
                {
                  type: 'table',
                  head: [
                    'Примитив',
                    'Когда брать',
                    'Типичная ошибка',
                  ],
                  rows: [
                    [
                      '`sync.Mutex`',
                      'составной инвариант, редкая запись',
                      'I/O под локом, копирование',
                    ],
                    [
                      '`sync.RWMutex`',
                      'много читателей, редкая запись',
                      'upgrade `RLock` → `Lock`, частые записи',
                    ],
                    [
                      '`sync.WaitGroup`',
                      'дождаться N горутин',
                      '`Add` внутри горутины',
                    ],
                    [
                      '`sync.Once`',
                      'ленивая инициализация и закрытие',
                      'ждать повтора после паники',
                    ],
                    [
                      '`sync/atomic`',
                      'счётчики, флаги, неизменяемые снимки',
                      'защита нескольких полей',
                    ],
                    [
                      '`sync.Pool`',
                      'временные буферы',
                      'хранить соединения и ценные данные',
                    ],
                  ],
                },
              ],
            },
            {
              id: 'go-l8-s3',
              title: 'Проверь себя: что правда о синхронизации',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о примитивах синхронизации Go верны? Выберите все подходящие.',
                options: [
                  {
                    id: 'a',
                    text: '`RWMutex` позволяет нескольким горутинам одновременно держать `RLock`',
                  },
                  {
                    id: 'b',
                    text: '`sync.Once` вызовет функцию повторно, если первый вызов запаниковал',
                  },
                  {
                    id: 'c',
                    text: '`go test -race` видит гонки только на исполненных путях',
                  },
                  {
                    id: 'd',
                    text: '`atomic.Int64` защищает группу из нескольких полей так же, как мьютекс',
                  },
                  {
                    id: 'e',
                    text: '`WaitGroup.Add` нужно вызывать до `Wait`, а не после',
                  },
                  {
                    id: 'f',
                    text: 'Копировать `sync.Mutex` после первого использования безопасно, если делать это под локом',
                  },
                ],
                correct: [
                  'a',
                  'c',
                  'e',
                ],
                explanation: '`RWMutex` разрешает параллельное чтение; `Add` должен произойти раньше, чем `Wait` начнёт проверять счётчик. Race detector видит только исполненные пути, поэтому зелёный прогон не доказывает отсутствие гонок — нужны тесты, задевающие конкурентные сценарии. `Once` после паники считает функцию выполненной и не повторяет её. Атомик защищает одну ячейку, а не группу полей: для инварианта из нескольких значений нужен мьютекс. Копирование мьютекса ломает синхронизацию независимо от лока.',
              },
            },
            {
              id: 'go-l8-s4',
              title: 'errgroup, race detector и дедлоки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`errgroup.Group` — обёртка над `WaitGroup`, которая собирает первую ошибку и (в версии `WithContext`) отменяет общий контекст, как только одна из горутин вернула ошибку. Это стандартный способ fan-out в Go: параллельные запросы к трём сервисам, обход страниц API, прогрев кэша. `g.Go(func() error {...})`, затем `g.Wait()` возвращает первую не-nil ошибку, остальные теряются — если нужны все, собирайте их в защищённый мьютексом срез или `errors.Join`. `SetLimit(n)` ограничивает параллелизм (Go 1.20+), `TryGo` позволяет пропустить запуск при переполнении. Отмена контекста не останавливает горутину сама: каждая ветка должна проверять `ctx.Err()` и передавать контекст в сетевые вызовы. Гонка данных — это два обращения к одной памяти, хотя бы одно из них запись, без синхронизации. Race detector (`go test -race`, `go run -race`, `go build -race`) находит такие обращения во время исполнения: он инструментирует код и смотрит на Happens-Before.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  caption: 'errgroup с ограничением параллелизма и отменой соседей',
                  code: 'func (s *Service) Warm(ctx context.Context, ids []int64) error {\n\tg, ctx := errgroup.WithContext(ctx)\n\tg.SetLimit(8)\n\tfor _, id := range ids {\n\t\tg.Go(func() error {\n\t\t\treturn s.warmOne(ctx, id)\n\t\t})\n\t}\n\treturn g.Wait()\n}',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  A[Горутина A] -->|держит| M1[(mu1)]\n  A -->|ждёт| M2[(mu2)]\n  B[Горутина B] -->|держит| M2\n  B -->|ждёт| M1',
                  caption: 'Циклическое ожидание: A держит mu1 и ждёт mu2, B — наоборот',
                },
                {
                  type: 'note',
                  text: 'Детектор не доказывает отсутствие гонок: он видит только те пути, которые реально выполнились, поэтому зелёный прогон на слабом тесте ничего не гарантирует. Запускайте `-race` в CI отдельной job, с `GORACE=halt_on_error=1`, и добавляйте тесты, которые действительно ходят в конкурентные пути; оверхед — несколько раз по CPU и памяти, для бенчмарков такое искажение недопустимо. Дедлоки: разный порядок захвата локов; отправка в канал под локом, когда получатель сам хочет этот лок; `RLock`, затем `Lock`; `WaitGroup.Add` внутри горутины, которую ждёт `Wait`; `errgroup.Wait` без вызова `cancel`; чтение из канала, который никто не пишет. Диагностика: SIGQUIT печатает дампы всех горутин с локами, в тестах помогает `go test -timeout 30s`, в проде — pprof `goroutine` и метрика числа горутин. Профилактика — единый порядок захвата, минимум работы под локом, `-race` в CI и код-ревью на каждый `go func`.',
                },
              ],
            },
            {
              id: 'go-l8-s5',
              title: 'Сопоставьте примитив и задачу',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте примитив синхронизации с типовой production-задачей.',
                pairs: [
                  {
                    left: 'Защитить инвариант из двух полей',
                    right: '`sync.Mutex`',
                  },
                  {
                    left: 'Много читателей, редкая запись',
                    right: '`sync.RWMutex`',
                  },
                  {
                    left: 'Дождаться завершения N горутин',
                    right: '`sync.WaitGroup`',
                  },
                  {
                    left: 'Однократная инициализация клиента',
                    right: '`sync.Once`',
                  },
                  {
                    left: 'Счётчик запросов без блокировки',
                    right: '`sync/atomic`',
                  },
                  {
                    left: 'Переиспользовать буферы для JSON',
                    right: '`sync.Pool`',
                  },
                  {
                    left: 'Параллельные вызовы с первой ошибкой и отменой',
                    right: '`errgroup.Group`',
                  },
                ],
                explanation: 'Мьютекс защищает составной инвариант; `RWMutex` выигрывает при перекосе в чтение; `WaitGroup` нужен только для ожидания, без результата и ошибки; `Once` гарантирует единственный запуск инициализации; типизированный атомик удобен для счётчика, но не для группы полей; `Pool` снижает нагрузку на GC временными буферами, а не хранит соединения; `errgroup` добавляет к ожиданию сбор ошибки и отмену контекста. Выбор примитива определяется не модой, а тем, что именно вы защищаете и какая цена у блокировки.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'go-m3',
      title: 'HTTP и данные',
      lessons: [
        {
          id: 'go-l9',
          title: 'net/http: сервер и клиент',
          minutes: 30,
          steps: [
            {
              id: 'go-l9-s1',
              title: 'ServeMux и шаблоны маршрутов в Go 1.22+',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'До Go 1.22 `ServeMux` умел только префиксы путей, поэтому метод, параметры и ответ 405 разбирали вручную или брали сторонний роутер. С 1.22 шаблон маршрута — `[METHOD ][HOST]/[PATH]`: `GET /users/{id}`, `POST /api/v1/orders`. Метод проверяется при маршрутизации: если путь совпал, а метод нет, mux вернёт 405 и заголовок `Allow`. `{id}` захватывает ровно один сегмент и доступен через `r.PathValue("id")`, `{path...}` — остаток пути и обязан быть последним, `{$}` фиксирует конец: `/` совпадает с любым поддеревом, а `/{$}` — только с корнем. Побеждает не порядок регистрации, а специфичность: `/users/me` выигрывает у `/users/{id}`, тот — у `/users/`; неоднозначные шаблоны паникуют при регистрации, поэтому сервис не стартует с противоречивой таблицей.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func newRouter(api *API) http.Handler {\n\tmux := http.NewServeMux()\n\tmux.HandleFunc("GET /healthz", api.health)        // только /healthz\n\tmux.HandleFunc("GET /users/{id}", api.getUser)    // {id} — один сегмент\n\tmux.HandleFunc("GET /users/me", api.me)           // литерал важнее {id}\n\tmux.HandleFunc("GET /files/{path...}", api.file)  // остаток, только в конце\n\tmux.HandleFunc("POST /users", api.createUser)     // метод — часть шаблона\n\treturn mux\n}\n\nfunc (a *API) getUser(w http.ResponseWriter, r *http.Request) {\n\tid := r.PathValue("id") // для GET /users/42 вернёт "42"\n\tif !validID(id) {\n\t\thttp.Error(w, "bad id", http.StatusBadRequest)\n\t\treturn\n\t}\n\t// ...\n}',
                  caption: 'Регистрация маршрутов и захват параметров',
                },
                {
                  type: 'list',
                  items: [
                    'Маршруты регистрируйте один раз при старте: `ServeMux` безопасен для параллельного обслуживания, но не для регистрации во время работы.',
                    'Старый `/users/` — поддерево с редиректом с `/users`; новый `/users/{id}` — ровно один сегмент. Не смешивайте оба стиля в одном mux.',
                    'Запускайте сервер с собственным mux: `http.ListenAndServe(addr, nil)` подхватит `DefaultServeMux`, куда любой импорт мог добавить `/debug/pprof`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Конфликт шаблонов — ошибка старта, а не 500 в рантайме: `panic: pattern ... conflicts with pattern ...`. Это желаемое поведение: под не пройдёт readiness и не начнёт принимать трафик с неоднозначной таблицей. Логируйте такую панику как баг в коде, а не как проблему окружения.',
                },
              ],
            },
            {
              id: 'go-l9-s2',
              title: 'Таймауты сервера и graceful shutdown',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`http.Server` без явных таймаутов наследует нули — «никогда». Одно медленное соединение (slowloris) держит горутину и дескриптор, пока клиент шлёт заголовки по байту; сотня таких соединений кладёт сервис без нагрузки. Четыре таймаута с разными ролями: `ReadHeaderTimeout` ограничивает только заголовки и снимает slowloris; `ReadTimeout` покрывает заголовки и тело (осторожно с большими загрузками); `WriteTimeout` отсчитывается от конца чтения заголовков и включает обработчик и запись ответа; `IdleTimeout` держит keep-alive между запросами и по умолчанию равен `ReadTimeout`. Ориентир для API — 5/10/15/60 секунд, но дедлайн обработчика задавайте ещё и через `context.WithTimeout`: серверный `WriteTimeout` обрывает ответ без внятного JSON.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'srv := &http.Server{\n\tAddr:              ":8080",\n\tHandler:           newRouter(api),\n\tReadHeaderTimeout: 5 * time.Second,\n\tReadTimeout:       10 * time.Second,\n\tWriteTimeout:      15 * time.Second,\n\tIdleTimeout:       60 * time.Second,\n}\n\nfunc run(srv *http.Server) error {\n\tctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)\n\tdefer stop()\n\n\terrCh := make(chan error, 1)\n\tgo func() {\n\t\tif err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {\n\t\t\terrCh <- err\n\t\t}\n\t}()\n\n\tselect {\n\tcase err := <-errCh:\n\t\treturn err\n\tcase <-ctx.Done():\n\t}\n\n\tstop() // вернуть обработку сигналов по умолчанию\n\tshutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)\n\tdefer cancel()\n\tif err := srv.Shutdown(shutdownCtx); err != nil {\n\t\t_ = srv.Close() // дедлайн вышел: рвём оставшиеся соединения\n\t\treturn err\n\t}\n\treturn nil\n}',
                  caption: 'Конфигурация сервера и остановка по сигналу',
                },
                {
                  type: 'list',
                  items: [
                    '`Shutdown` закрывает слушатель: новые соединения не принимаются, активные запросы ждут до дедлайна.',
                    'Захваченные соединения (WebSocket) не учитываются и не закрываются автоматически — ведите их отдельно.',
                    'Дедлайн shutdown меньше `terminationGracePeriodSeconds` пода, иначе SIGKILL оборвёт работу на середине.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверить остановку юнит-тестом нельзя: `httptest` не воспроизводит SIGTERM. В staging держите нагрузочный прогон (k6) с сигналом в середине: обрывы у клиентов означают, что вы не дождались активных запросов или не согласовали дедлайн с оркестратором.',
                },
              ],
            },
            {
              id: 'go-l9-s3',
              title: 'Проверка: какой таймаут за что отвечает',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте поле и его реальный эффект.',
                pairs: [
                  {
                    left: 'ReadHeaderTimeout',
                    right: 'ограничивает чтение заголовков и защищает от slowloris',
                  },
                  {
                    left: 'ReadTimeout',
                    right: 'ограничивает заголовки и тело запроса целиком',
                  },
                  {
                    left: 'WriteTimeout',
                    right: 'покрывает обработчик и запись ответа после чтения заголовков',
                  },
                  {
                    left: 'IdleTimeout',
                    right: 'держит keep-alive соединение открытым между запросами',
                  },
                  {
                    left: 'http.Client.Timeout',
                    right: 'дедлайн на весь исходящий вызов, включая чтение тела',
                  },
                  {
                    left: 'srv.Shutdown(ctx)',
                    right: 'перестаёт принимать соединения и ждёт активные до дедлайна',
                  },
                ],
                explanation: '`ReadHeaderTimeout` защищает от slowloris: он действует до чтения тела. `ReadTimeout` включает заголовки и тело, поэтому не может быть короче времени загрузки файла. `WriteTimeout` начинает отсчёт после чтения заголовков и покрывает обработку и запись ответа — он обрывает долгий ответ. `IdleTimeout` относится к keep-alive: если не задан, Go использует `ReadTimeout`. `http.Client.Timeout` — дедлайн на весь вызов, включая тело ответа, а `srv.Shutdown(ctx)` перестаёт принимать соединения и ждёт активные до дедлайна; захваченные соединения он не закрывает.',
              },
            },
            {
              id: 'go-l9-s4',
              title: 'http.Client, context и переиспользование соединений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`http.Client` — долгоживущий объект: создавайте его один раз на процесс, потому что за ним стоит `Transport` с пулом keep-alive соединений. Клиент на каждый вызов означает новый пул, новые TCP и TLS handshake и исчерпание эфемерных портов. У `http.DefaultTransport` по умолчанию 2 idle-соединения на хост (`MaxIdleConnsPerHost`), поэтому 50 параллельных запросов к одному API постоянно переоткрывают соединения: клонируйте транспорт и поднимайте лимит до пиковой конкурентности. Каждый ответ обязан быть закрыт, а тело прочитано или вычерпано: `defer resp.Body.Close()` без чтения не возвращает соединение в пул. Дедлайн задавайте контекстом (`http.NewRequestWithContext`) и дополнительно `Client.Timeout`: контекст отменяет ожидание и отпускает слот пула, а таймаут клиента закрывает тело ответа.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'var client = &http.Client{\n\tTimeout:   10 * time.Second, // дедлайн на весь вызов, включая тело\n\tTransport: newTransport(),\n}\n\nfunc newTransport() *http.Transport {\n\tt := http.DefaultTransport.(*http.Transport).Clone()\n\tt.MaxIdleConnsPerHost = 50 // ≥ пиковой конкурентности на хост\n\tt.IdleConnTimeout = 90 * time.Second\n\tt.ResponseHeaderTimeout = 5 * time.Second\n\treturn t\n}\n\nfunc (a *API) fetchUser(ctx context.Context, id string) (*User, error) {\n\tctx, cancel := context.WithTimeout(ctx, 3*time.Second)\n\tdefer cancel()\n\n\treq, err := http.NewRequestWithContext(ctx, http.MethodGet, a.baseURL+"/users/"+id, nil)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\tresp, err := client.Do(req)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf("get user %s: %w", id, err)\n\t}\n\tdefer resp.Body.Close()\n\n\tif resp.StatusCode != http.StatusOK {\n\t\tbody, _ := io.ReadAll(io.LimitReader(resp.Body, 4<<10))\n\t\treturn nil, fmt.Errorf("get user %s: %d: %s", id, resp.StatusCode, body)\n\t}\n\tvar u User\n\tif err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&u); err != nil {\n\t\treturn nil, fmt.Errorf("decode user %s: %w", id, err)\n\t}\n\tio.Copy(io.Discard, resp.Body) // дочитать остаток, иначе соединение не переиспользуется\n\treturn &u, nil\n}',
                  caption: 'Транспорт с пулом и вызов с контекстом',
                },
                {
                  type: 'list',
                  items: [
                    'Ретраи — только для идемпотентных запросов и с `req.GetBody`: повтор с уже прочитанным телом отправит пустой запрос.',
                    'Проверяйте статус до разбора тела: 200 с HTML от прокси — это ошибка, а не пользователь.',
                    '`ResponseHeaderTimeout` ловит зависший сервер, который принял соединение и молчит.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Для исходящих вызовов из обработчика всегда передавайте `r.Context()`: когда клиент отключился, веер запросов к внутренним сервисам должен отмениться. Иначе дедлайн внешнего клиента уже истёк, а вы продолжаете держать горутины и соединения — классическая причина каскадного отказа.',
                },
              ],
            },
            {
              id: 'go-l9-s5',
              title: 'Проверка: пишем корректный shutdown',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите функцию `run(srv *http.Server) error`, которая корректно останавливает сервер по SIGTERM/SIGINT: дождитесь сигнала через `signal.NotifyContext`, вызовите `srv.Shutdown` с дедлайном и не считайте `http.ErrServerClosed` ошибкой.',
                starterCode: 'func run(srv *http.Server) error {\n\t// ваш код\n}',
                placeholder: 'Вставьте реализацию run',
                mustInclude: [
                  {
                    pattern: 'signal\\.NotifyContext\\s*\\(',
                    message: 'Нужен signal.NotifyContext: он даёт context, отменяемый по сигналу.',
                  },
                  {
                    pattern: 'syscall\\.SIGTERM',
                    message: 'Обработайте SIGTERM: именно его присылает Kubernetes при остановке пода.',
                  },
                  {
                    pattern: 'srv\\.Shutdown\\s*\\(',
                    message: 'Остановка должна идти через srv.Shutdown, а не через Close.',
                  },
                  {
                    pattern: 'context\\.WithTimeout\\s*\\(',
                    message: 'Нужен дедлайн на shutdown: без него остановка может ждать вечно.',
                  },
                  {
                    pattern: 'errors\\.Is\\s*\\([^)]*ErrServerClosed',
                    message: 'Сравнивайте ошибку ListenAndServe с http.ErrServerClosed через errors.Is.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'time\\.Sleep',
                    message: 'Фиксированная пауза вместо ожидания активных запросов не гарантирует дренаж.',
                  },
                  {
                    pattern: 'os\\.Exit',
                    message: 'Не завершайте процесс из середины функции: дайте отработать defer.',
                  },
                ],
                explanation: 'Опорная реализация: `ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)`, затем `go func() { if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) { errCh <- err } }()`, ожидание `ctx.Done()` и `srv.Shutdown` с `context.WithTimeout(..., 20*time.Second)`. `http.ErrServerClosed` возвращает сам `ListenAndServe` после начала остановки — это не сбой. `time.Sleep` и `os.Exit` — антипаттерны: пауза не дожидается in-flight запросов, а выход пропускает defer и логирование. После дедлайна вызывайте `srv.Close()`, чтобы не висеть до SIGKILL.',
              },
            },
          ],
        },
        {
          id: 'go-l10',
          title: 'Middleware, JSON и ошибки API',
          minutes: 35,
          steps: [
            {
              id: 'go-l10-s1',
              title: 'Middleware как цепочка обёрток',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Middleware — это обычная функция `func(http.Handler) http.Handler`, которая оборачивает следующий обработчик и может выполнить код до и после `next.ServeHTTP`. Цепочка собирается снаружи внутрь: первый слой видит запрос первым, а ответ — последним, поэтому recover ставят самым внешним, request ID — до логирования (чтобы идентификатор попал в строку лога), авторизацию — внутри логирования (иначе 401 не виден в метриках), бизнес-обработчик — в самом конце. Сквозные слои (recover, request ID, access log) навешивайте на весь mux: так они покрывают и 404, и 405. Точечные (auth, rate limit, adminOnly) — на конкретный маршрут через `mux.Handle(pattern, auth(handler))`, чтобы `/healthz` не платил за проверку токена. Один слой — одна ответственность: middleware, который логирует, восстанавливает паники и правит заголовки сразу, невозможно переставить или переиспользовать.',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n\tClient[Клиент] --> R[recoverer]\n\tR --> ID[requestID]\n\tID --> L[accessLog]\n\tL --> A[auth]\n\tA --> M[ServeMux]\n\tM --> H[Обработчик]',
                  caption: 'Запрос идёт слева направо, ответ разворачивается в обратном порядке',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'type Middleware func(http.Handler) http.Handler\n\n// chain: первый аргумент — самый внешний слой\nfunc chain(h http.Handler, mws ...Middleware) http.Handler {\n\tfor i := len(mws) - 1; i >= 0; i-- {\n\t\th = mws[i](h)\n\t}\n\treturn h\n}\n\ntype recorder struct {\n\thttp.ResponseWriter\n\tstatus int\n}\n\nfunc (r *recorder) WriteHeader(c int) { r.status = c; r.ResponseWriter.WriteHeader(c) }\nfunc (r *recorder) Unwrap() http.ResponseWriter { return r.ResponseWriter }\n\nfunc accessLog(next http.Handler) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tstart := time.Now()\n\t\trec := &recorder{ResponseWriter: w, status: http.StatusOK}\n\t\tnext.ServeHTTP(rec, r)\n\t\tslog.Info("http", "method", r.Method, "path", r.URL.Path,\n\t\t\t"status", rec.status, "dur", time.Since(start))\n\t})\n}\n\nfunc newServer(api *API) http.Handler {\n\tmux := newRouter(api)\n\tmux.Handle("DELETE /users/{id}",\n\t\tchain(http.HandlerFunc(api.deleteUser), auth, adminOnly))\n\treturn chain(mux, recoverer, withRequestID, accessLog)\n}',
                  caption: 'Сборка цепочки и точечные middleware',
                },
                {
                  type: 'note',
                  text: 'Собирайте цепочку один раз при старте, а не в каждом обработчике: замыкания и аллокации на запрос заметны на десятках тысяч RPS. Если middleware нужны параметры (лимит, таймаут), передавайте их аргументами фабрики — `rateLimit(100)` возвращает `Middleware`, а не читает глобальную переменную.',
                },
              ],
            },
            {
              id: 'go-l10-s2',
              title: 'context: значения и отмена в обработчике',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`http.Request` уже несёт контекст: `r.Context()` отменяется, когда клиент отключился, сервер останавливается или сработал дедлайн. Передавайте его вниз — в БД, HTTP-клиенты, любые блокирующие вызовы, иначе горутина продолжит работу после ухода клиента и сожжёт соединение из пула. `context.WithValue` предназначен только для request-scoped метаданных, пересекающих границы API: request ID, аутентифицированный субъект, логгер. Ключ — не строка, а неэкспортируемый тип пакета (`type ctxKey int`), иначе возможна коллизия с чужим ключом. Значение должно быть неизменяемым и потокобезопасным. Не кладите в контекст зависимости (БД, конфиг) и обязательные параметры: сигнатура функции должна требовать их явно. Не сохраняйте контекст в структуру и не подменяйте его на `context.Background()` внутри обработчика — вы теряете отмену и дедлайн клиента.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'type ctxKey int\n\nconst ctxKeyRequestID ctxKey = 0\n\nfunc withRequestID(next http.Handler) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tid := r.Header.Get("X-Request-ID")\n\t\tif id == "" {\n\t\t\tid = newID()\n\t\t}\n\t\tw.Header().Set("X-Request-ID", id)\n\t\tctx := context.WithValue(r.Context(), ctxKeyRequestID, id)\n\t\tnext.ServeHTTP(w, r.WithContext(ctx))\n\t})\n}\n\nfunc requestID(ctx context.Context) string {\n\tid, _ := ctx.Value(ctxKeyRequestID).(string)\n\treturn id\n}\n\nfunc (a *API) getOrder(w http.ResponseWriter, r *http.Request) {\n\tctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)\n\tdefer cancel()\n\n\tord, err := a.store.Order(ctx, r.PathValue("id"))\n\tswitch {\n\tcase errors.Is(err, context.Canceled):\n\t\treturn // клиент ушёл, отвечать некому\n\tcase errors.Is(err, context.DeadlineExceeded):\n\t\twriteJSON(w, http.StatusGatewayTimeout, APIError{Code: "timeout"})\n\t\treturn\n\tcase err != nil:\n\t\ta.log.Error("get order", "err", err, "request_id", requestID(ctx))\n\t\twriteJSON(w, http.StatusInternalServerError, APIError{Code: "internal"})\n\t\treturn\n\t}\n\twriteJSON(w, http.StatusOK, ord)\n}',
                  caption: 'Request ID в контексте и дедлайн на хранилище',
                },
                {
                  type: 'list',
                  items: [
                    '`r.WithContext(ctx)` возвращает копию запроса — не пытайтесь «изменить» контекст исходного `r`.',
                    'Таймаут обработчика отсчитывайте от `r.Context()`, а не от `context.Background()`: клиентская отмена придёт раньше.',
                    'Проверяйте `ctx.Err()` перед записью ответа: после отмены писать в соединение бессмысленно.',
                  ],
                },
                {
                  type: 'note',
                  text: '`context.Value` — транспорт, а не DI-контейнер. Значение в контексте должно быть необязательным: если без него функция не работает, передайте его параметром. Иначе через год придётся искать, откуда в контексте взялся ключ и почему тесты падают с nil.',
                },
              ],
            },
            {
              id: 'go-l10-s3',
              title: 'Проверка: порядок слоёв',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте слои цепочки от самого внешнего к самому внутреннему для API с авторизацией и метриками.',
                items: [
                  'recoverer: ловит паники и отвечает 500',
                  'withRequestID: присваивает X-Request-ID и кладёт его в контекст',
                  'accessLog: логирует метод, путь, статус и длительность',
                  'auth: проверяет токен и кладёт пользователя в контекст',
                  'обработчик: бизнес-логика и запись ответа',
                ],
                correct: [
                  'recoverer: ловит паники и отвечает 500',
                  'withRequestID: присваивает X-Request-ID и кладёт его в контекст',
                  'accessLog: логирует метод, путь, статус и длительность',
                  'auth: проверяет токен и кладёт пользователя в контекст',
                  'обработчик: бизнес-логика и запись ответа',
                ],
                explanation: 'Recover должен быть снаружи: паника в любом внутреннем слое, включая логирование, всё равно превратится в 500 с внятным телом. Request ID идёт до accessLog, чтобы строка лога содержала идентификатор, а auth — внутри accessLog, иначе 401 и 403 не попадут в метрики и логи (они не доходят до бизнес-обработчика, но логируются на выходе из цепочки). Порядок ответа обратный: заголовки, поставленные inner-слоем, могут быть перезаписаны внешним. Логируйте через defer в accessLog, иначе паника пропустит запись о запросе.',
              },
            },
            {
              id: 'go-l10-s4',
              title: 'JSON, валидация и единый формат ошибок',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Разбор JSON — самая опасная часть API: `json.Unmarshal` на тело без лимита позволяет клиенту прислать гигабайт и убить под по памяти. Всегда оборачивайте тело в `http.MaxBytesReader(w, r.Body, 1<<20)` и разбирайте потоковым `json.NewDecoder`. `dec.DisallowUnknownFields()` ловит опечатки в полях (`emial` вместо `email`): для публичного API это спорно, для внутреннего — обязательно. После первого `Decode` проверьте, что в теле больше ничего нет: второй вызов должен вернуть `io.EOF`. Ошибки разбора различайте по типу: `io.EOF` — пустое тело, `*http.MaxBytesError` — превышен лимит, `*json.SyntaxError` и `*json.UnmarshalTypeError` — синтаксис и типы. При кодировании сначала маршалируйте в буфер и только потом пишите заголовок и тело: `json.NewEncoder(w).Encode` после `WriteHeader(200)` оставит клиенту половину объекта вместо честной 500.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'type APIError struct {\n\tCode    string            `json:"code"`\n\tMessage string            `json:"message"`\n\tDetails map[string]string `json:"details,omitempty"`\n}\n\nfunc writeJSON(w http.ResponseWriter, status int, v any) {\n\tbuf, err := json.Marshal(v) // сначала в память: ошибка не оставит половину ответа\n\tif err != nil {\n\t\thttp.Error(w, `{"code":"internal"}`, http.StatusInternalServerError)\n\t\treturn\n\t}\n\tw.Header().Set("Content-Type", "application/json; charset=utf-8")\n\tw.WriteHeader(status)\n\tw.Write(buf)\n}\n\nfunc (a *API) createUser(w http.ResponseWriter, r *http.Request) {\n\tr.Body = http.MaxBytesReader(w, r.Body, 1<<20)\n\tdec := json.NewDecoder(r.Body)\n\tdec.DisallowUnknownFields()\n\n\tvar req CreateUserRequest\n\tif err := dec.Decode(&req); err != nil {\n\t\tvar maxErr *http.MaxBytesError\n\t\tswitch {\n\t\tcase errors.As(err, &maxErr):\n\t\t\twriteJSON(w, http.StatusRequestEntityTooLarge, APIError{Code: "body_too_large"})\n\t\tcase errors.Is(err, io.EOF):\n\t\t\twriteJSON(w, http.StatusBadRequest, APIError{Code: "empty_body"})\n\t\tdefault:\n\t\t\twriteJSON(w, http.StatusBadRequest, APIError{Code: "invalid_json"})\n\t\t}\n\t\treturn\n\t}\n\tif err := dec.Decode(&struct{}{}); err != io.EOF {\n\t\twriteJSON(w, http.StatusBadRequest, APIError{Code: "trailing_data"})\n\t\treturn\n\t}\n\tif fields := req.Validate(); len(fields) > 0 {\n\t\twriteJSON(w, http.StatusUnprocessableEntity,\n\t\t\tAPIError{Code: "validation_failed", Details: fields})\n\t\treturn\n\t}\n\tuser, err := a.store.Create(r.Context(), req)\n\tif err != nil {\n\t\ta.log.Error("create user", "err", err, "request_id", requestID(r.Context()))\n\t\twriteJSON(w, http.StatusInternalServerError, APIError{Code: "internal"})\n\t\treturn\n\t}\n\twriteJSON(w, http.StatusCreated, user)\n}',
                  caption: 'Лимит тела, строгий разбор и единый формат ошибок',
                },
                {
                  type: 'list',
                  items: [
                    '400 — сломанный запрос (синтаксис, лишние поля), 422 — данные не прошли валидацию, 409 — конфликт состояния.',
                    'Единый конверт: машинный `code`, человекочитаемый `message`, `details` по полям и `request_id` для поддержки.',
                    'Не отдавайте `err.Error()` наружу: там имена таблиц и SQL; клиенту — стабильный код, в лог — детали.',
                    '`SetEscapeHTML(false)` нужен, если в ответе URL: иначе `&` уедет как `\\u0026`.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Валидация — часть контракта: возвращайте сразу все ошибки полей, а не первую, и держите формулировки стабильными — их читают клиенты, документация и тесты. Помните, что `MaxBytesReader` после превышения лимита помечает соединение к закрытию и тело может остаться недочитанным.',
                },
              ],
            },
            {
              id: 'go-l10-s5',
              title: 'Проверка: какой статус вернуть',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Для каждой ситуации выберите корректный HTTP-статус.',
                columns: [
                  '400 Bad Request',
                  '401 Unauthorized',
                  '403 Forbidden',
                  '404 Not Found',
                  '409 Conflict',
                  '422 Unprocessable Entity',
                  '500 Internal Server Error',
                ],
                rows: [
                  {
                    label: 'Тело запроса — невалидный JSON',
                    correct: [
                      '400 Bad Request',
                    ],
                  },
                  {
                    label: 'В запросе нет заголовка Authorization с токеном',
                    correct: [
                      '401 Unauthorized',
                    ],
                  },
                  {
                    label: 'Токен валиден, но роли admin у пользователя нет',
                    correct: [
                      '403 Forbidden',
                    ],
                  },
                  {
                    label: 'PATCH /users/42, пользователя 42 не существует',
                    correct: [
                      '404 Not Found',
                    ],
                  },
                  {
                    label: 'Создание пользователя с уже занятым email',
                    correct: [
                      '409 Conflict',
                    ],
                  },
                  {
                    label: 'JSON корректен, но email пустой и name длиннее 100 символов',
                    correct: [
                      '422 Unprocessable Entity',
                    ],
                  },
                  {
                    label: 'Хранилище вернуло ошибку соединения, обработчик не смог её обработать',
                    correct: [
                      '500 Internal Server Error',
                    ],
                  },
                ],
                explanation: '400 означает, что запрос не удалось разобрать: битый JSON, неверный Content-Type, лишние поля при `DisallowUnknownFields`. 401 — клиент не аутентифицирован (нет или протух токен), 403 — аутентифицирован, но прав нет; путать их — значит ломать клиентскую логику повторного логина. 404 — ресурса нет; 409 — состояние конфликтует (уникальный email, версия для оптимистичной блокировки). 422 — синтаксис верный, но данные не прошли валидацию; часть команд использует для этого 400, главное — единообразие во всём API. 500 — только для неожиданных ошибок, которые обработчик не смог классифицировать; таймаут или отказ downstream честнее отдавать как 504/502, если такие статусы есть в контракте. Никогда не возвращайте 200 с телом ошибки.',
              },
            },
          ],
        },
        {
          id: 'go-l11',
          title: 'Базы данных: database/sql и pgx',
          minutes: 35,
          steps: [
            {
              id: 'go-l11-s1',
              title: 'Пул соединений и context',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`sql.DB` — не одно соединение, а пул: `sql.Open` только разбирает DSN, первое соединение появляется при первом запросе или `PingContext`. Пул переиспользует соединения, поэтому `*sql.DB` создают один раз на процесс и закрывают при остановке. Размер задают `SetMaxOpenConns`, `SetMaxIdleConns`, `SetConnMaxLifetime` и `SetConnMaxIdleTime`. Дефолты опасны: без лимита пул откроет столько соединений, сколько пришло параллельных запросов, и упрётся в `max_connections`; idle=2 заставляет их переоткрываться. Production-настройка — 20–50 открытых, столько же idle, lifetime 30 минут: это переживает failover и не копит мёртвые сокеты.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'db, err := sql.Open("pgx", dsn)\nif err != nil {\n    return nil, fmt.Errorf("open: %w", err)\n}\ndb.SetMaxOpenConns(25)\ndb.SetMaxIdleConns(25)\ndb.SetConnMaxLifetime(30 * time.Minute)\ndb.SetConnMaxIdleTime(5 * time.Minute)\n\nctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)\ndefer cancel()\nif err := db.PingContext(ctx); err != nil {\n    return nil, fmt.Errorf("ping: %w", err)\n}',
                  caption: 'Один пул на процесс: лимиты и проверка соединения',
                },
                {
                  type: 'p',
                  text: 'Каждый `QueryContext`/`ExecContext` должен получать context: при отмене HTTP-запроса драйвер отправит cancel в Postgres, и соединение освободится, а не будет занято до конца запроса. Без context таймаут задают только на клиенте, и зависший SQL продолжает жечь соединение. Prepared statements — следующий уровень: `PrepareContext` возвращает `*sql.Stmt`, который переиспользуют, а database/sql при необходимости готовит его заново на другом соединении. Но серверные statements живут в сессии Postgres, а PgBouncer в transaction mode переиспользует сессии: именованные statements требуют его поддержки (`max_prepared_statements`). Для такого профиля в pgx v5 отключают кэш: `default_query_exec_mode=exec` в DSN или `DefaultQueryExecMode: pgx.QueryExecModeExec`. Без PgBouncer кэш ускоряет повторяющиеся запросы, но тысячи уникальных SQL-текстов раздувают память сессий.',
                },
                {
                  type: 'note',
                  text: '`db.Stats()` — дешёвая телеметрия пула: `WaitCount` и `WaitDuration` растут, когда все соединения заняты, а `MaxLifetimeClosed` показывает плановую ротацию. Алерт на рост `WaitDuration` полезнее, чем «увеличим MaxOpenConns»: сначала проверьте, не держите ли соединение на время HTTP-вызова. И помните про множитель: 25 соединений × 20 подов = 500 сессий, а `max_connections` у Postgres часто 100–200.',
                },
              ],
            },
            {
              id: 'go-l11-s2',
              title: 'Транзакции, rows.Close и NULL',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Транзакцию начинают `BeginTx(ctx, opts)` и завершают `Commit` или `Rollback`; `defer tx.Rollback()` после Begin — обязательный шаблон: после успешного Commit он вернёт `sql.ErrTxDone` и ничего не сломает. Ошибку `Commit` игнорировать нельзя: соединение могло умереть после отправки COMMIT, и состояние транзакции неизвестно. `sql.TxOptions` задаёт изоляцию и read-only; в Postgres `Serializable` может вернуть `40001`, и операцию повторяют целиком. Транзакция удерживает блокировки и снимок, поэтому внутри не должно быть HTTP-вызовов и долгих вычислений: autovacuum не уберёт мусор, а другие writers ждут. Для таймаута используйте `SET LOCAL statement_timeout`; context отменит всю транзакцию.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func (r *Repo) CreateOrder(ctx context.Context, o Order) (int64, error) {\n    tx, err := r.db.BeginTx(ctx, nil)\n    if err != nil {\n        return 0, fmt.Errorf("begin: %w", err)\n    }\n    defer tx.Rollback()\n\n    var id int64\n    err = tx.QueryRowContext(ctx,\n        `INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING id`,\n        o.UserID, o.Total).Scan(&id)\n    if err != nil {\n        return 0, fmt.Errorf("insert order: %w", err)\n    }\n\n    _, err = tx.ExecContext(ctx,\n        `INSERT INTO outbox (topic, payload) VALUES ($1, $2)`,\n        "orders.created", o.JSON())\n    if err != nil {\n        return 0, fmt.Errorf("outbox: %w", err)\n    }\n    return id, tx.Commit()\n}',
                  caption: 'Транзакция с заказом и outbox-событием',
                },
                {
                  type: 'p',
                  text: '`QueryContext` возвращает `*sql.Rows`; `defer rows.Close()` ставят сразу, до цикла. `Next` закрывает rows только в конце, поэтому ранний `return` или `break` без Close оставляет соединение занятым до сборки мусора — под нагрузкой это исчерпывает пул. После цикла обязателен `rows.Err()`: ошибка сети или контекста приходит туда, а не в `Scan`. `Scan` проверяют на каждой строке; `[]byte` валиден только до следующего `Next`, если данные нужны дольше — копируйте. `QueryRowContext(...).Scan` при отсутствии строки возвращает `sql.ErrNoRows` — отдельный случай, часто превращаемый в 404. NULL в `string` или `int` даёт ошибку, поэтому выбирайте `sql.NullString`, `pgtype.Text` или `COALESCE`.',
                },
                {
                  type: 'table',
                  head: [
                    'Тип в БД',
                    'Куда сканировать',
                    'Подводный камень',
                  ],
                  rows: [
                    [
                      '`text NULL`',
                      '`sql.NullString` / `pgtype.Text`',
                      'NULL в `string` даёт ошибку, а не пустую строку',
                    ],
                    [
                      '`jsonb`',
                      '`[]byte` + `json.Unmarshal`',
                      'проверяйте ошибку и валидируйте JSON',
                    ],
                    [
                      '`numeric`',
                      '`pgtype.Numeric` / `shopspring/decimal`',
                      'float64 теряет точность на деньгах',
                    ],
                    [
                      '`timestamptz`',
                      '`time.Time` / `pgtype.Timestamptz`',
                      'таймзона и `infinity` — отдельные случаи',
                    ],
                    [
                      'нет строк',
                      '`sql.ErrNoRows`',
                      '`Scan` вернёт ошибку, а не нули',
                    ],
                  ],
                  caption: 'NULL и типы: что во что сканировать',
                },
              ],
            },
            {
              id: 'go-l11-s3',
              title: 'Проверьте себя: пул и транзакции',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Сервис на `database/sql` + pgx под нагрузкой начал ждать в пуле, а в логах появились `context deadline exceeded`. Какие утверждения корректны?',
                options: [
                  {
                    id: 'a',
                    text: '`sql.DB` — пул, а `SetMaxOpenConns` ограничивает число соединений к Postgres',
                  },
                  {
                    id: 'b',
                    text: '`defer rows.Close()` сразу после `QueryContext` освобождает соединение при раннем выходе из цикла',
                  },
                  {
                    id: 'c',
                    text: 'Поднять `MaxOpenConns` до 500 в каждом поде — универсальное решение',
                  },
                  {
                    id: 'd',
                    text: '`context` в `QueryContext`/`ExecContext` отменяет запрос и возвращает соединение в пул',
                  },
                  {
                    id: 'e',
                    text: '`sql.Open` сразу проверяет соединение, поэтому `PingContext` не нужен',
                  },
                  {
                    id: 'f',
                    text: '`SetConnMaxLifetime` помогает пережить failover и ротацию за балансировщиком',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'd',
                  'f',
                ],
                partial: true,
                explanation: '`sql.DB` — пул, и его лимиты согласуют с `max_connections` и PgBouncer: 500 соединений в каждом поде быстро упираются в сервер. `rows.Close()` освобождает соединение при досрочном выходе, а `rows.Err()` после цикла ловит ошибку, не попавшую в `Scan`. Context отменяет запрос и не даёт зависшему SQL держать соединение. `ConnMaxLifetime` избавляет от соединений, переживших failover. `sql.Open` ленив и не проверяет доступность, поэтому `PingContext` при старте полезен; вариант e неверен.',
              },
            },
            {
              id: 'go-l11-s4',
              title: 'Миграции, sqlc и N+1',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Миграции — версионированные SQL-файлы в репозитории (`0001_init.up.sql`), а не `CREATE TABLE IF NOT EXISTS` в коде старта. Инструменты (golang-migrate, goose, atlas) ведут таблицу версий и берут advisory lock, но запускать миграции из каждого пода нельзя: один ждёт, другой падает, третий применяет половину. В production миграции — отдельный job с правами DDL, приложение работает под ролью без `CREATE`/`ALTER`. Изменения делают expand/contract: добавить nullable-колонку, писать в обе, бэкфиллить батчами, переключить чтение, удалить старую — так релиз переживает откат приложения. `ALTER TABLE` берёт `ACCESS EXCLUSIVE`, поэтому ставьте `lock_timeout` и не делайте тяжёлых миграций в час пик. `CREATE INDEX CONCURRENTLY` нельзя выполнять в транзакции: goose помечает файл `-- +goose NO TRANSACTION`, а для golang-migrate проверьте поддержку. Откат в проде — новая миграция вперёд; down-файлы нужны для dev.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: '# новая миграция\nmigrate create -ext sql -dir migrations -seq add_orders_index\n\n# применить в отдельном job, с блокировкой и таймаутом\nmigrate -path migrations -database "$DATABASE_URL" up\n\n# индекс без блокировки таблицы (goose: NO TRANSACTION)\ncat > migrations/0007_orders_user_idx.sql <<\'SQL\'\n-- +goose NO TRANSACTION\nCREATE INDEX CONCURRENTLY IF NOT EXISTS orders_user_id_idx ON orders (user_id);\nSQL\n\n# проверка плана запроса\npsql "$DATABASE_URL" -c "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE user_id = 42"',
                  caption: 'Миграция, конкурентный индекс и проверка плана',
                },
                {
                  type: 'p',
                  text: 'sqlc компилирует аннотированные SQL-запросы в типизированный Go: вы пишете `-- name: ListOrders :many`, генерируете код и получаете структуры параметров и результата без reflection и «магии» ORM. Схему sqlc берёт из миграций, поэтому запросы проверяются на этапе генерации; для динамических фильтров есть `sqlc.narg`, для массивов — `ANY($1::bigint[])`. pgx без sqlc тоже удобен: `pgx.CollectRows(rows, pgx.RowToStructByName[Order])` убирает ручной Scan. Главное, что ищут на ревью, — N+1: цикл по заказам с запросом пользователя на каждой итерации даёт 1 + N round-trip. Лечится JOIN-ом, выборкой `WHERE id = ANY($1)` с мапой в памяти, `pgx.Batch` или data loader-ом. Проверяйте не число ORM-вызовов, а `pg_stat_statements` и число запросов на HTTP-запрос: N+1 виден как тысяча одинаковых запросов с разными $1.',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n  A[ListOrders] --> B{цикл по заказам}\n  B -->|запрос user на каждый| C[1 + N запросов]\n  B -->|"JOIN или ANY(ids)"| D[2 запроса]\n  C --> E[latency растёт линейно]\n  D --> F[предсказуемый p95]',
                  caption: 'N+1 против пакетной выборки',
                },
              ],
            },
            {
              id: 'go-l11-s5',
              title: 'Проверьте себя: запрос с context',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите `LastOrders`: вернуть заказы пользователя (новые сверху), используя `QueryContext` с `$1`, `defer rows.Close()` и проверку `rows.Err()`.',
                starterCode: 'func LastOrders(ctx context.Context, db *sql.DB, userID int64) ([]Order, error) {\n    // ваш код\n}\n',
                placeholder: 'rows, err := db.QueryContext(...)\n...',
                mustInclude: [
                  {
                    pattern: 'QueryContext\\(',
                    message: 'используйте QueryContext: запрос должен отменяться вместе с context',
                  },
                  {
                    pattern: 'defer\\s+rows\\.Close\\(\\)',
                    message: 'закройте rows через defer сразу после успешного запроса',
                  },
                  {
                    pattern: 'rows\\.Next\\(\\)',
                    message: 'пройдите по строкам через rows.Next()',
                  },
                  {
                    pattern: 'Scan\\(',
                    message: 'считайте поля строки через Scan',
                  },
                  {
                    pattern: 'rows\\.Err\\(\\)',
                    message: 'после цикла проверьте rows.Err(): ошибка приходит именно туда',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'db\\.Query\\(',
                    message: 'Query без context не отменится при уходе клиента — нужен QueryContext',
                  },
                ],
                explanation: 'Эталон: `rows, err := db.QueryContext(ctx, `SELECT id, user_id, total FROM orders WHERE user_id = $1 ORDER BY id DESC`, userID)`; при ошибке `return nil, err`; `defer rows.Close()`; цикл `for rows.Next()` со `Scan(&o.ID, &o.UserID, &o.Total)`; в конце `return out, rows.Err()`. Close до цикла освобождает соединение при раннем return, а Err после цикла ловит ошибку чтения, которая не всегда проявляется в Scan. Параметр $1 защищает от инъекции и позволяет переиспользовать план.',
              },
            },
          ],
        },
        {
          id: 'go-l12',
          title: 'Тестирование сервисов',
          minutes: 35,
          steps: [
            {
              id: 'go-l12-s1',
              title: 'Unit-тесты и table-driven подход',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тест в Go — функция `TestXxx(t *testing.T)` в файле `_test.go` рядом с кодом; пакет `foo_test` проверяет только экспортированный API, пакет `foo` — внутренности, и злоупотреблять вторым не стоит. Table-driven — стандарт: срез структур `{name, input, want, wantErr}`, цикл с `t.Run(tt.name, ...)`; так один тест покрывает границы, ошибки и норму, а падение показывает конкретное имя. Внутри подтеста используйте `t.Parallel()`, если тест не делит глобальное состояние и не вызывает `t.Setenv`. `t.Helper()` убирает обёртки из трассировки, `t.Cleanup` регистрирует уборку даже при `t.Fatal`, `t.TempDir` даёт уникальный каталог. Проверяйте поведение и ошибки (`errors.Is`, `errors.As`), а не строки логов; для структур удобен `cmp.Diff`.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func TestParseLimit(t *testing.T) {\n    t.Parallel()\n    tests := []struct {\n        name    string\n        in      string\n        want    int\n        wantErr error\n    }{\n        {"число", "42", 42, nil},\n        {"ноль", "0", 0, nil},\n        {"отрицательное", "-1", 0, ErrLimit},\n        {"не число", "abc", 0, ErrLimit},\n    }\n    for _, tt := range tests {\n        t.Run(tt.name, func(t *testing.T) {\n            t.Parallel()\n            got, err := ParseLimit(tt.in)\n            if !errors.Is(err, tt.wantErr) {\n                t.Fatalf("err = %v, want %v", err, tt.wantErr)\n            }\n            if got != tt.want {\n                t.Errorf("got %d, want %d", got, tt.want)\n            }\n        })\n    }\n}',
                  caption: 'Table-driven тест с подтестами и параллельным запуском',
                },
                {
                  type: 'p',
                  text: 'Тестируйте через интерфейсы, которые объявляет потребитель, а не через большой интерфейс библиотеки. Если сервису нужен один метод `GetUser(ctx, id)`, ему не нужен весь репозиторий: маленький интерфейс проще подменить и он не тянет за собой pgx. Тестовые двойники бывают разные: fake — рабочая in-memory реализация, stub — заранее заданный ответ, spy — записывает вызовы. Начинайте с fake: он проверяет поведение и переживает рефакторинг. Моки с ожиданием каждого вызова (`gomock`, `mockery`) уместны на границе с внешним сервисом, где важно, что вызов вообще был; внутри своего кода они превращают тест в слепок реализации. Не мокайте `database/sql` и не подменяйте SQL-строки: такой тест ломается от любого изменения запроса и не проверяет, что запрос корректен для Postgres.',
                },
                {
                  type: 'note',
                  text: 'Быстрый цикл: `go test ./... -race -count=1`; `-count=1` отключает кэш результатов, `-race` ловит гонки в тестах и коде. `-run TestParse -v` — точечный прогон, `-shuffle=on` перемешивает порядок тестов и вскрывает зависимость от общего состояния. Держите unit-тесты без сети и Docker: они должны идти секунды. Всё, что требует Postgres, помечайте `testing.Short()` или build tag `integration`, иначе разработчик перестанет запускать тесты локально.',
                },
              ],
            },
            {
              id: 'go-l12-s2',
              title: 'httptest и моки интерфейсов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`httptest` позволяет тестировать HTTP без реального порта. `httptest.NewRequest(method, target, body)` создаёт запрос, `httptest.NewRecorder()` — `ResponseWriter`, который пишет статус, заголовки и тело в память; `handler.ServeHTTP(rec, req)` прогоняет весь роутер с middleware. Это быстрый тест контракта: код ответа, `Content-Type`, JSON, заголовки, ошибки валидации. Проверяйте именно тот обработчик, который собирается в `main`, а не отдельную копию цепочки. `httptest.NewServer(handler)` поднимает реальный сервер на случайном порту — он нужен, когда тестируете клиент, ретраи, таймауты, TLS или поведение прокси; закрывайте его через `t.Cleanup(srv.Close)` и не занимайте фиксированный порт. Тело ответа всегда закрывайте: `defer resp.Body.Close()`.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func TestCreateOrder(t *testing.T) {\n    h := NewRouter(&fakeStore{})\n    body := strings.NewReader(`{"user_id":42,"total":1990}`)\n    req := httptest.NewRequest(http.MethodPost, "/orders", body)\n    req.Header.Set("Content-Type", "application/json")\n    rec := httptest.NewRecorder()\n\n    h.ServeHTTP(rec, req)\n\n    if rec.Code != http.StatusCreated {\n        t.Fatalf("status = %d, want %d; body=%s", rec.Code, http.StatusCreated, rec.Body)\n    }\n    var got orderResponse\n    if err := json.NewDecoder(rec.Body).Decode(&got); err != nil {\n        t.Fatalf("decode: %v", err)\n    }\n    if got.ID == 0 {\n        t.Error("id не заполнен")\n    }\n}',
                  caption: 'Тест хендлера через httptest без сети',
                },
                {
                  type: 'p',
                  text: 'Моки интерфейсов: объявите `type OrderStore interface { Create(ctx context.Context, o Order) (int64, error) }` рядом с сервисом, а не в пакете store. В тесте сделайте структуру с полями-функциями: `createFn func(context.Context, Order) (int64, error)` — так один тип покрывает успех, ошибку и проверку аргументов без генераторов. Для ожиданий вызовов подойдут `gomock`/`mockery`, но помните: чем больше мок знает о внутренних вызовах, тем чаще тест падает при рефакторинге. Внешние HTTP-зависимости подменяйте `httptest.NewServer`, а не моком клиента: так проверяются сериализация, коды и таймауты. Для БД предпочитайте реальный Postgres в контейнере; `sqlmock` оставьте для случаев, где проверить запрос иначе нельзя.',
                },
                {
                  type: 'list',
                  items: [
                    'fake — рабочая in-memory реализация, проверяет поведение',
                    'stub — заданный ответ для конкретной ветки',
                    'spy — записывает аргументы и число вызовов',
                    'mock — ожидает конкретные вызовы и хрупок к рефакторингу',
                  ],
                },
              ],
            },
            {
              id: 'go-l12-s3',
              title: 'Проверьте себя: инструменты тестирования',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент или тестовый двойник с его назначением.',
                pairs: [
                  {
                    left: '`httptest.NewRecorder`',
                    right: 'записывает ответ хендлера в память без сети',
                  },
                  {
                    left: '`httptest.NewServer`',
                    right: 'поднимает реальный сервер на случайном порту для тестов клиента',
                  },
                  {
                    left: '`t.Cleanup`',
                    right: 'регистрирует уборку после теста или подтеста, в том числе при падении',
                  },
                  {
                    left: 'fake',
                    right: 'рабочая in-memory реализация зависимости для проверки поведения',
                  },
                  {
                    left: '`sqlmock`',
                    right: 'проверяет ожидаемые SQL-вызовы и потому хрупок при рефакторинге запросов',
                  },
                ],
                explanation: '`NewRecorder` даёт `ResponseWriter` в памяти и подходит для большинства тестов хендлера: быстро, без портов и сети. `NewServer` нужен, когда проверяется клиентская сторона — реальные сокеты, таймауты, редиректы, TLS. `t.Cleanup` вызывается после теста даже при `t.Fatal`, поэтому сервер и контейнер закрываются всегда. Fake реализует поведение зависимости, а mock ожидает конкретные вызовы и потому сильнее связан с реализацией. `sqlmock` полезен точечно, но проверка точного текста SQL делает тест хрупким: настоящий Postgres в контейнере проверяет и синтаксис, и типы, и ограничения.',
              },
            },
            {
              id: 'go-l12-s4',
              title: 'Тестовая БД, покрытие и flaky-тесты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Интеграционный тест с настоящим Postgres ловит то, что не ловит мок: синтаксис SQL, типы, ограничения, транзакции, поведение NULL и план запроса. Самый переносимый способ — testcontainers-go: тест поднимает `postgres:16-alpine`, ждёт готовности, применяет миграции и удаляет контейнер в `t.Cleanup` или `TestMain`. DSN берите из контейнера, а не из локального `.env`; в CI Docker уже есть, локально тест можно пропустить при `-short`, но не молча — с `t.Skip`. Изоляция важнее скорости: отдельная схема на тест (`CREATE SCHEMA test_<random>; SET search_path`) или транзакция с откатом; `TRUNCATE` дешевле, но ломает параллельность. Один общий контейнер на пакет экономит минуты, если каждый тест убирает за собой. Не запускайте миграции на каждом тесте — только один раз на контейнер.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func TestMain(m *testing.M) {\n    ctx := context.Background()\n    pg, err := postgres.Run(ctx, "postgres:16-alpine",\n        postgres.WithDatabase("app"),\n        postgres.WithUsername("app"),\n        postgres.WithPassword("secret"),\n        testcontainers.WithWaitStrategy(\n            wait.ForLog("database system is ready to accept connections").WithOccurrence(2),\n        ),\n    )\n    if err != nil {\n        log.Fatal(err)\n    }\n    dsn, err := pg.ConnectionString(ctx, "sslmode=disable")\n    if err != nil {\n        log.Fatal(err)\n    }\n    if err := migrateUp(dsn); err != nil {\n        log.Fatal(err)\n    }\n    testDB, _ = sql.Open("pgx", dsn)\n\n    code := m.Run()\n    _ = pg.Terminate(ctx)\n    os.Exit(code)\n}',
                  caption: 'Postgres в контейнере на весь пакет: подъём, миграции, уборка',
                },
                {
                  type: 'p',
                  text: 'Покрытие считают `go test ./... -coverprofile=cover.out`, смотрят `go tool cover -func=cover.out` и HTML-отчёт `go tool cover -html=cover.out`. Метрика считает строки, а не ветки и не сценарии: 100% легко получить тестами без единого `if` и без проверки ошибок. Ориентируйтесь на критичные пакеты и обработку ошибок, а не на общий процент; падение покрытия на новом коде полезнее абсолютного порога. Для интеграционных тестов `-coverpkg=./...` собирает покрытие по всем пакетам, но цифры становятся грубее. Покрытие не заменяет `-race`, `-shuffle=on` и тесты на реальной БД: оно отвечает на вопрос «исполнялась ли строка», а не «правильно ли поведение».',
                },
                {
                  type: 'note',
                  text: 'Flaky-тест падает без изменения кода: гонка, `time.Sleep`, зависимость от порядка, общего состояния, фиксированного порта или внешней сети. Лечите причину, а не ретраем: подменяйте часы интерфейсом `Clock`, передавайте seed, изолируйте схему БД, используйте `t.Cleanup`, ждите событие с дедлайном (цикл с `time.After`), а не спите. Проверяйте гипотезу `go test -run TestX -count=100 -race`; в CI включайте `-shuffle=on` и сохраняйте логи упавшего теста. Ретрай в пайплайне маскирует баг; нестабильный тест — в карантин с тикетом и сроком.',
                },
              ],
            },
            {
              id: 'go-l12-s5',
              title: 'Проверьте себя: тестовая инфраструктура',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании интеграционного теста сервиса с PostgreSQL.',
                text: 'Интеграционный тест поднимает PostgreSQL в ____, применяет к нему ____ из репозитория и изолирует тесты через отдельную ____ или откат ____. Покрытие строк измеряют командой `go test -____`, но сама метрика не заменяет проверку ошибок и границ.',
                blanks: [
                  {
                    accepted: [
                      'контейнере',
                      'докер-контейнере',
                      'docker-контейнере',
                      'контейнере docker',
                    ],
                    hint: 'изолированная среда',
                  },
                  {
                    accepted: [
                      'миграции',
                      'миграции схемы',
                      'migrate',
                      'sql-миграции',
                    ],
                    hint: 'версионированные SQL-файлы',
                  },
                  {
                    accepted: [
                      'схему',
                      'схеме',
                      'schema',
                      'схему бд',
                    ],
                    hint: 'namespace внутри базы',
                  },
                  {
                    accepted: [
                      'транзакции',
                      'транзакцию',
                      'транзакций',
                    ],
                    hint: 'начать и откатить',
                  },
                  {
                    accepted: [
                      'cover',
                      '-cover',
                      'coverprofile',
                    ],
                    hint: 'флаг покрытия в go test',
                  },
                ],
                explanation: 'Контейнер даёт чистый Postgres нужной версии и не зависит от локальной установки. Миграции применяются один раз на контейнер, иначе DDL съест время тестов. Изоляция через отдельную схему (или транзакцию с откатом) позволяет запускать тесты параллельно и не чистить общую базу вручную. `go test -cover` считает покрытие строк, `-coverprofile` сохраняет профиль для `go tool cover`. Высокий процент не гарантирует корректность: тесты должны проверять ошибки, NULL, ограничения и границы, а не просто исполнять строки.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'go-m4',
      title: 'Production Go',
      lessons: [
        {
          id: 'go-l13',
          title: 'Тесты, бенчмарки, fuzzing',
          minutes: 30,
          steps: [
            {
              id: 'go-l13-s1',
              title: 'Бенчмарки: testing.B, ResetTimer и аллокации',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Бенчмарк в Go — функция BenchmarkXxx(b *testing.B), которую запускает go test -bench. Фреймворк подбирает b.N: увеличивает число итераций, пока серия не проработает около секунды (-benchtime), и печатает ns/op. Ловушка в том, что в измерение попадает всё, включая подготовку: открыли соединение или распарсили JSON перед циклом — эти затраты уже в результате. После дорогой подготовки вызывайте b.ResetTimer(): он обнуляет время и счётчики аллокаций. Дорогую операцию на каждой итерации выносят из цикла или оборачивают в b.StopTimer()/b.StartTimer(). Включайте b.ReportAllocs() или -benchmem: часто выигрывает не самый быстрый, а самый экономный по памяти вариант, потому что аллокации оплачивает GC.',
                },
                {
                  type: 'list',
                  items: [
                    'Запускайте только бенчмарки: go test -bench . -run \'^$\'; иначе к измерению добавляются обычные тесты.',
                    'Не давайте компилятору выбросить вызов: сохраняйте результат в пакетную переменную var Sink []byte.',
                    'Для сравнения версий используйте -count=10 и benchstat: одна серия врёт из-за шума CPU, GC и соседей.',
                    'Саббенчмарки b.Run("size=1KiB", ...) показывают масштабирование, b.SetBytes(n) добавляет MB/s.',
                    'Бенчмарки с -race измеряют не производительность, а корректность: детектор замедляет код в разы.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'var Sink []byte // глобальный приёмник: результат переживает итерацию\n\nfunc BenchmarkParseConfig(b *testing.B) {\n    raw, err := os.ReadFile("testdata/config.json") // подготовка\n    if err != nil {\n        b.Fatal(err)\n    }\n    b.ReportAllocs()\n    b.ResetTimer() // подготовка не входит в ns/op и allocs/op\n\n    for i := 0; i < b.N; i++ {\n        cfg, err := Parse(raw)\n        if err != nil {\n            b.Fatal(err)\n        }\n        Sink = cfg.Bytes\n    }\n}',
                  caption: 'Подготовка вынесена из цикла, таймер сброшен, результат сохраняется: три ошибки, которые чаще всего портят цифры.',
                },
                {
                  type: 'note',
                  text: 'Бенчмарк отвечает «сколько», но не «почему». Как только цифры выросли, добавьте -cpuprofile и -memprofile, затем откройте go tool pprof. Держите бенчмарк похожим на реальную нагрузку: синтетический JSON на 1 KiB ничего не говорит о payload на 2 MiB из продакшена.',
                },
              ],
            },
            {
              id: 'go-l13-s2',
              title: 'Фаззинг: f.Fuzz, corpus и регрессия',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Фаззинг — автоматический поиск входов, на которых код падает или нарушает инвариант. Цель пишется как FuzzXxx(f *testing.F): f.Add добавляет seed-входы, f.Fuzz принимает callback с типизированными аргументами — string, []byte, bool или числа. Движок мутирует входы, руководствуясь покрытием, и сохраняет минимальный «крэшер» в testdata/fuzz/FuzzName; обычный go test потом воспроизводит его как регрессию. Фаззить имеет смысл чистые, быстрые и детерминированные функции: парсеры, нормализаторы, валидаторы, кодеки. Сеть, БД, time.Now и rand без seed делают падения невоспроизводимыми. Фаззинг не заменяет юнит-тесты: он проверяет «не падает и не ломает инвариант», а бизнес-смысл проверяют табличные тесты. В CI запускайте короткое окно на каждый PR и длинное ночью, сохраняя corpus.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func FuzzParseSize(f *testing.F) {\n    f.Add("10MiB")\n    f.Add("0")\n    f.Add("  512Kb ")\n\n    f.Fuzz(func(t *testing.T, in string) {\n        if len(in) > 64 {\n            t.Skip() // не раздуваем вход: границы фаззер найдёт и сам\n        }\n        n, err := ParseSize(in)\n        if err != nil {\n            return // ошибка парсинга — допустимый исход\n        }\n        if n < 0 {\n            t.Fatalf("ParseSize(%q) = %d: отрицательный размер", in, n)\n        }\n    })\n}',
                  caption: 'Seed-входы становятся первыми регрессионными тестами; инвариант проверяется только для успешно разобранных значений.',
                },
                {
                  type: 'list',
                  items: [
                    'f.Add вызывается до f.Fuzz; seed-входы должны быть минимальными и осмысленными, а не случайным мусором.',
                    'Callback принимает string, []byte, bool, целые и дробные числа; размер входа ограничивайте вручную.',
                    'Паника, выход за границы и сработавший t.Fatalf сохраняются в testdata/fuzz/FuzzName и воспроизводятся обычным go test.',
                    'Фаззер не знает бизнес-правил: инварианты round-trip, отсутствие паники и границы нужно проверять явно.',
                    'Фаззинг любит детерминизм: без сети, файлов, time.Now и глобального состояния, иначе падение не повторить.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Фаззинг — это не «нажали кнопку и забыли»: corpus храните в репозитории или кэше CI, найденный крэшер превращайте в обычный подтест, а цель прогоняйте на каждом изменении парсера. Иначе баг вернётся через месяц вместе с рефакторингом.',
                },
              ],
            },
            {
              id: 'go-l13-s3',
              title: 'Проверка: ловушки измерений и фаззинга',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о бенчмарках и фаззинге верны? Выберите все подходящие варианты.',
                options: [
                  {
                    id: 'a',
                    text: 'b.ResetTimer() после дорогой подготовки исключает её из ns/op и allocs/op.',
                  },
                  {
                    id: 'b',
                    text: 'Если результат бенчмарка нигде не используется, компилятор вправе выбросить вызов; результат сохраняют в пакетную переменную.',
                  },
                  {
                    id: 'c',
                    text: 'Fuzz-target может свободно ходить в сеть и БД: движок сам изолирует вызовы.',
                  },
                  {
                    id: 'd',
                    text: 'go test -fuzz=FuzzParse -fuzztime=30s мутирует входы и сохраняет падения в testdata/fuzz.',
                  },
                  {
                    id: 'e',
                    text: 'b.N задаётся вручную в коде бенчмарка, поэтому цикл всегда выполняется миллион раз.',
                  },
                  {
                    id: 'f',
                    text: 'Одного запуска бенчмарка достаточно, чтобы сравнить две реализации.',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'd',
                ],
                explanation: 'ResetTimer обнуляет таймер и счётчики аллокаций, поэтому подготовка не попадает в ns/op. Компилятор вправе удалить неиспользуемый результат, поэтому его складывают в пакетную переменную. Fuzz-движок сохраняет крэшеры в testdata/fuzz и воспроизводит их обычным go test. Сеть не изолируется, недетерминизм ломает воспроизводимость, b.N подбирает testing, а для сравнения нужны -count и benchstat.',
              },
            },
            {
              id: 'go-l13-s4',
              title: 'Testcontainers, -race, CI-матрица, покрытие и мутации',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Интеграционный тест с настоящей инфраструктурой ловит то, что мок прощает: неверный SQL, несовместимость драйвера, поведение транзакций и таймаутов. testcontainers-go поднимает контейнер из образа, ждёт готовности порта или лога, отдаёт host:port и убирает контейнер через Ryuk даже при падении теста. Контейнер поднимают один раз в TestMain, данные изолируют схемой на каждый тест, в -short тест пропускают, а в CI запускают отдельной job. Детектор гонок -race обязателен хотя бы в одной job, но он видит только реально случившиеся гонки, замедляет код в 5–20 раз и требует cgo. CI-матрица не должна быть бесконечной: две последние версии Go, linux как основная платформа, отдельные job для -race и интеграции, а windows/darwin — только при реальной поддержке. Покрытие строк показывает, какой код выполнился, но не какой результат проверен: тест без assert даёт 100%, а баг в условии остаётся. Мутационное тестирование меняет операторы, константы и условия и смотрит, упадут ли тесты; mutation score честнее покрытия, но дороже, поэтому его гоняют на критичных пакетах или ночью.',
                },
                {
                  type: 'table',
                  head: [
                    'Сигнал',
                    'Что показывает',
                    'Где врёт',
                  ],
                  rows: [
                    [
                      'Покрытие строк',
                      'Долю выполненных инструкций',
                      'Выполнение без проверки результата; моки и сгенерированный код',
                    ],
                    [
                      '-race',
                      'Реально произошедшие гонки данных',
                      'Непройденные пути и редкие расписания',
                    ],
                    [
                      'Мутационный score',
                      'Долю мутантов, убитых тестами',
                      'Время прогона; эквивалентные мутанты',
                    ],
                    [
                      'Интеграция в контейнере',
                      'Совместимость с реальной БД или брокером',
                      'Медленно; флаки при плохих wait-стратегиях',
                    ],
                  ],
                  caption: 'Разные сигналы отвечают на разные вопросы: не подменяйте один другим.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  code: 'jobs:\n  test:\n    strategy:\n      fail-fast: false\n      matrix:\n        go: ["1.26", "1.27"]\n        os: [ubuntu-latest, windows-latest]\n    runs-on: ${{ matrix.os }}\n    steps:\n      - uses: actions/setup-go@v5\n        with:\n          go-version: ${{ matrix.go }}\n      - run: go test -race -covermode=atomic -coverprofile=cover.out ./...\n  integration:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: go test -tags=integration -count=1 ./internal/...',
                  caption: 'Матрица проверяет версии Go и ОС, а гонки и интеграция идут отдельными job, чтобы не удлинять каждый прогон.',
                },
                {
                  type: 'note',
                  text: 'Не гонитесь за 100% покрытия: 70–80% на бизнес-логике с мутациями полезнее 100% на геттерах. Порог в CI считайте по -coverpkg и падайте только на регрессии, а мутационный прогон запускайте по расписанию.',
                },
              ],
            },
            {
              id: 'go-l13-s5',
              title: 'Код: напишите фаззинг-тест',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите фаззинг-тест FuzzParseSize для ParseSize(s string) (int64, error): seed-входы, callback со строкой и проверка, что успешно разобранный размер неотрицателен. Только стандартный testing.',
                starterCode: 'func FuzzParseSize(f *testing.F) {\n    // добавьте seed-вход\n}',
                mustInclude: [
                  {
                    pattern: 'func\\s+FuzzParseSize\\s*\\(\\s*f\\s+\\*testing\\.F\\s*\\)',
                    message: 'Сигнатура func FuzzParseSize(f *testing.F)',
                  },
                  {
                    pattern: 'f\\.Add\\(',
                    message: 'seed через f.Add(...)',
                  },
                  {
                    pattern: 'f\\.Fuzz\\(',
                    message: 'мутации через f.Fuzz(...)',
                  },
                  {
                    pattern: 'func\\s*\\(\\s*t\\s+\\*testing\\.T\\s*,\\s*\\w+\\s+string\\s*\\)',
                    message: 'callback: *testing.T и string',
                  },
                  {
                    pattern: 'ParseSize\\(',
                    message: 'вызовите тестируемую функцию ParseSize',
                  },
                  {
                    pattern: '(n|size|v)\\s*<\\s*0',
                    message: 'проверьте инвариант n < 0',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: 'testing\\.B',
                    message: 'Это фаззинг-тест, а не бенчмарк: testing.B здесь не нужен',
                  },
                ],
                explanation: 'Эталон: func FuzzParseSize(f *testing.F) { f.Add("10MiB"); f.Fuzz(func(t *testing.T, in string) { n, err := ParseSize(in); if err != nil { return }; if n < 0 { t.Fatalf("negative size: %d", n) } }) }. Seed задаёт стартовый corpus, f.Fuzz получает мутированные строки, ошибка парсинга — допустимый исход, инвариант проверяется только для успешных разборов.',
              },
            },
          ],
        },
        {
          id: 'go-l14',
          title: 'Наблюдаемость',
          minutes: 30,
          steps: [
            {
              id: 'go-l14-s1',
              title: 'log/slog: JSON, уровни и контекст',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Лог в production — не текст для человека, а поток событий, который парсит система: по нему строят алерты, ищут корреляцию с трейсами и считают ошибки. log/slog (Go 1.21) даёт уровни, сообщение и атрибуты; JSON-хендлер пишет одну строку на событие с постоянными ключами. Типичная настройка: slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: levelVar, ReplaceAttr: redact})), затем slog.SetDefault. LevelVar меняет уровень на лету, ReplaceAttr вырезает пароли, токены и PII и приводит time к RFC3339. InfoContext/ErrorContext передают ctx в хендлер, и обёртка добавляет trace_id/span_id из OpenTelemetry. Уровни — бюджет внимания: Debug выключен в prod, Info — жизненный цикл и бизнес-события, Warn — деградация, Error — запрос упал или нужно действие; ожидаемый 4xx — не Error. Логи стоят денег и IO: не логируйте каждый шаг и не дублируйте ошибку на каждом слое.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'var level = new(slog.LevelVar) // уровень меняется на лету\n\nfunc newLogger() *slog.Logger {\n    h := slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{\n        Level: level,\n        ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {\n            switch a.Key {\n            case "password", "token", "authorization":\n                return slog.String(a.Key, "[REDACTED]")\n            }\n            return a\n        },\n    })\n    return slog.New(h).With("service", "checkout", "env", "prod")\n}\n\n// в обработчике: slog.Default().InfoContext(ctx, "payment started", "amount_rub", 1990)',
                  caption: 'JSON-хендлер, редактирование секретов, динамический уровень и контекстные методы — минимальный production-набор slog.',
                },
                {
                  type: 'list',
                  items: [
                    'Сообщение — короткое имя события, данные — в атрибутах, а не в fmt.Sprintf: иначе по логам не фильтровать.',
                    'Один лог на границе (HTTP/gRPC/consumer) с request_id и route; внутри — только ошибки.',
                    'Не логируйте и не возвращайте ошибку одновременно: за запись отвечает один слой.',
                    'JSON в stdout, ротацию и сбор делает платформа: файлы внутри контейнера — антипаттерн.',
                    'На горячих путях сэмплируйте и не пишите тело запроса или ответа целиком.',
                    'Ключи должны быть стабильными: разные имена полей ломают дашборды.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Секреты не попадают в лог «случайно»: их туда кладут явно. Заведите allowlist полей, редактируйте заголовки на входе и добавьте тест, который проверяет, что Authorization и пароль не появляются в выводе хендлера.',
                },
              ],
            },
            {
              id: 'go-l14-s2',
              title: 'OpenTelemetry: трейсы, метрики и кардинальность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OpenTelemetry — открытый стандарт и SDK для трёх сигналов: трейсов, метрик и логов. Трейс — дерево span\'ов: каждый описывает операцию, длительность, атрибуты и статус, а контекст передаётся заголовком traceparent (W3C), поэтому запрос виден целиком. В production экспортёры шлют данные по OTLP в Collector, который батчит, ретраит и разводит их по бэкендам; приложение не должно блокироваться на отправке. Сэмплирование обязательно: ParentBased(TraceIDRatioBased(0.1)) — «10% корневых запросов, остальные наследуют решение», а tail-based сэмплирование делают в Collector, чтобы сохранять ошибки и медленные запросы. Метрики: Counter (только растёт), UpDownCounter (растёт и падает), Histogram (распределение) и Gauge (мгновенное значение). Главная ошибка — кардинальность: user_id или сырой URL с ID создают миллионы серий и убивают бэкенд; используйте route-шаблоны и ограниченные наборы значений.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func setupTelemetry(ctx context.Context) (func(context.Context) error, error) {\n    exp, err := otlptracehttp.New(ctx)\n    if err != nil {\n        return nil, err\n    }\n    tp := sdktrace.NewTracerProvider(\n        sdktrace.WithBatcher(exp),\n        sdktrace.WithSampler(sdktrace.ParentBased(sdktrace.TraceIDRatioBased(0.1))),\n        sdktrace.WithResource(resource.NewWithAttributes("",\n            attribute.String("service.name", "checkout"),\n            attribute.String("deployment.environment", "prod"),\n        )),\n    )\n    otel.SetTracerProvider(tp)\n    return tp.Shutdown, nil\n}\n\nfunc pay(w http.ResponseWriter, r *http.Request) {\n    ctx, span := otel.Tracer("checkout").Start(r.Context(), "pay")\n    defer span.End()\n\n    if err := charge(ctx); err != nil {\n        span.RecordError(err)\n        span.SetStatus(codes.Error, "charge failed")\n        http.Error(w, "payment failed", http.StatusBadGateway)\n        return\n    }\n}',
                  caption: 'Провайдер с батчевым экспортёром и сэмплером, статус span\'а при ошибке: метрики инструментируются тем же MeterProvider.',
                },
                {
                  type: 'table',
                  head: [
                    'Сигнал',
                    'На какой вопрос отвечает',
                    'Риск',
                  ],
                  rows: [
                    [
                      'Трейсы',
                      'Где тормозит запрос и какие сервисы участвуют',
                      'Объём span\'ов, хранение, сэмплирование',
                    ],
                    [
                      'Метрики',
                      'Сколько запросов, ошибок и какова задержка',
                      'Кардинальность, агрегация, retention',
                    ],
                    [
                      'Логи',
                      'Почему упало и что было в контексте',
                      'Объём, PII и стоимость',
                    ],
                  ],
                  caption: 'Трейсы показывают путь, метрики — масштаб, логи — причину: сигналы дополняют друг друга.',
                },
                {
                  type: 'note',
                  text: 'Не создавайте span на каждую функцию: инструментируйте границы (HTTP, gRPC, БД, очередь) и ключевые бизнес-шаги. Вызывайте Shutdown у провайдеров при остановке — иначе последние батчи телеметрии потеряются, а в них чаще всего и лежит причина падения.',
                },
              ],
            },
            {
              id: 'go-l14-s3',
              title: 'Проверка: какой профиль на какой вопрос',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте эндпоинт pprof с вопросом, на который он отвечает.',
                pairs: [
                  {
                    left: 'GET /debug/pprof/profile?seconds=30',
                    right: 'Где CPU проводит время: горячие функции и флеймграф',
                  },
                  {
                    left: 'GET /debug/pprof/heap',
                    right: 'Какие объекты живы или чаще аллоцируются: утечки и давление на GC',
                  },
                  {
                    left: 'GET /debug/pprof/goroutine?debug=2',
                    right: 'Стеки всех горутин: утечки, зависшие воркеры и дедлоки',
                  },
                  {
                    left: 'GET /debug/pprof/mutex',
                    right: 'Конкуренция за sync.Mutex: кто держит блокировку дольше всех',
                  },
                  {
                    left: 'GET /debug/pprof/block',
                    right: 'Блокировки на каналах, select и сетевом IO',
                  },
                ],
                explanation: 'CPU-профиль собирается выборкой за окно (30 секунд по умолчанию) и отвечает, где сгорает процессор. Heap показывает inuse_space — что живо сейчас, и alloc_space — что создаётся и давит на GC. goroutine с debug=2 отдаёт полные стеки и помогает найти утечки и дедлоки. mutex и block по умолчанию выключены: их включают SetMutexProfileFraction(1) и SetBlockProfileRate(1), они дороги и снимаются на время. CPU и heap выборочны, а не точный учёт.',
              },
            },
            {
              id: 'go-l14-s4',
              title: 'pprof в production: CPU, heap, goroutine, mutex',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Профилировщик нужен не только локально: в production он отвечает «почему», когда метрики уже показали «что». net/http/pprof регистрирует /debug/pprof на DefaultServeMux; в сервисе его выносят на отдельный admin-порт (127.0.0.1:6060), закрывают сетевой политикой, basic-auth или mTLS и не публикуют через ingress. CPU-профиль снимают окном 30 секунд и смотрят go tool pprof: top, list, флеймграф. Heap показывает inuse_space (что живо) и alloc_space (что создаётся), goroutine — стеки всех горутин, mutex и block — конкуренцию и ожидания; последние выключены и включаются SetMutexProfileFraction/SetBlockProfileRate. Для непрерывного наблюдения используют eBPF-профилировщики (Pyroscope, Parca). Рядом живут expvar (счётчики в /debug/vars) и Prometheus-клиент с promhttp.Handler(): для бизнес-метрик, RED/USE и SLO нужен формат Prometheus с контролируемой кардинальностью, а не ad-hoc JSON. Профиль снимайте до оптимизации: «стало быстрее» без pprof и бенчмарка — вера, а не инженерия.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: '# CPU: 30 секунд с admin-порта, закрытого снаружи\ncurl -s -o cpu.pprof "http://127.0.0.1:6060/debug/pprof/profile?seconds=30"\ngo tool pprof -http=:8080 cpu.pprof\n\n# Память: живые объекты и аллокации\ncurl -s -o heap.pprof "http://127.0.0.1:6060/debug/pprof/heap?seconds=10"\ngo tool pprof -top -inuse_space heap.pprof\n\n# Горутины: полные стеки, ищем зависшие воркеры\ncurl -s "http://127.0.0.1:6060/debug/pprof/goroutine?debug=2" | head -n 60',
                  caption: 'Снимаем профиль с пода, анализируем локально: admin-порт не должен быть доступен из интернета.',
                },
                {
                  type: 'table',
                  head: [
                    'Профиль',
                    'Что ищем',
                    'Цена и настройка',
                  ],
                  rows: [
                    [
                      'CPU',
                      'Горячие функции: где сгорает процессор',
                      'Выборка ~100 Гц, окно 30 с; кратковременная нагрузка',
                    ],
                    [
                      'heap',
                      'Утечки и объекты, давящие на GC',
                      'Выборка аллокаций; inuse_space и alloc_space',
                    ],
                    [
                      'goroutine',
                      'Зависшие горутины и дедлоки',
                      'Доступен всегда; debug=2 даёт полные стеки',
                    ],
                    [
                      'mutex',
                      'Конкуренция за мьютексы',
                      'SetMutexProfileFraction(1); дорого, на время',
                    ],
                    [
                      'block',
                      'Ожидание на каналах и IO',
                      'SetBlockProfileRate(1); дорого, на время',
                    ],
                  ],
                  caption: 'Профили отвечают на разные вопросы: не включайте дорогие mutex/block «на всякий случай».',
                },
                {
                  type: 'note',
                  text: 'Правила production-профилирования: отдельный порт и аутентификация, короткие окна, один-два пода за раз, сравнение с базовой линией и профиль под реальной нагрузкой. Не включайте mutex и block навсегда: их цена — лишние сэмплы на каждом событии. Метрики говорят «когда и насколько», pprof — «где именно».',
                },
              ],
            },
            {
              id: 'go-l14-s5',
              title: 'Проверка: инструменты метрик OpenTelemetry',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Сопоставьте задачу с инструментом OpenTelemetry. Для каждой строки выберите один инструмент.',
                columns: [
                  'Counter',
                  'Histogram',
                  'Gauge',
                  'UpDownCounter',
                ],
                rows: [
                  {
                    label: 'Число успешно обработанных заказов с момента старта процесса',
                    correct: [
                      'Counter',
                    ],
                  },
                  {
                    label: 'Распределение латентности HTTP-запросов по корзинам для p95/p99',
                    correct: [
                      'Histogram',
                    ],
                  },
                  {
                    label: 'Текущее количество горутин в процессе',
                    correct: [
                      'Gauge',
                    ],
                  },
                  {
                    label: 'Количество активных WebSocket-соединений, которое растёт и падает',
                    correct: [
                      'UpDownCounter',
                    ],
                  },
                ],
                explanation: 'Counter монотонен, его считают через rate()/increase(); Histogram хранит корзины, count и sum, из которых считают квантили; Gauge — мгновенное значение, его нельзя суммировать по времени как счётчик; UpDownCounter отражает величину, меняющуюся в обе стороны. Ошибки: Gauge для счётчика запросов теряет инкременты между репликами, Counter для активных соединений не даёт уменьшать значение.',
              },
            },
          ],
        },
        {
          id: 'go-l15',
          title: 'Сборка и деплой: статический бинарник, Docker и graceful shutdown',
          minutes: 40,
          steps: [
            {
              id: 'go-l15-s1',
              title: 'Статическая сборка и ldflags',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Go собирается в один бинарник, но не каждый бинарник живёт в контейнере без сюрпризов. Если сборка задействовала CGO (драйвер SQLite, пакеты для eBPF или libpcap), бинарник линкуется с libc хоста сборки и требует её же в рантайме: на scratch или distroless процесс упадёт с `no such file or directory` ещё до `main`. `CGO_ENABLED=0` отключает C-зависимости и даёт статически слинкованный ELF — его можно положить в пустой образ. Плата: чистый Go-резолвер DNS вместо системного, `os/user` без cgo читает `/etc/passwd` из образа, а база таймзон не встраивается автоматически. Поэтому статическая сборка — не флаг «на всякий случай», а часть контракта образа: либо бинарник самодостаточен, либо в финальной стадии обязаны быть libc и данные. Версия, прошитая в бинарник, — не украшение: по ней дежурный за минуту сопоставляет инцидент с коммитом, а эндпоинт версии превращает это в автоматическую проверку при деплое.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  code: '# версия, коммит и время сборки прошиваются в package main\nCGO_ENABLED=0 GOOS=linux GOARCH=amd64 \\\n  go build -trimpath -buildvcs=false \\\n  -ldflags "-s -w \\\n    -X main.version=1.4.2 \\\n    -X main.commit=$(git rev-parse --short HEAD) \\\n    -X main.buildTime=$(date -u +%Y-%m-%dT%H:%M:%SZ)" \\\n  -o bin/api ./cmd/api\n\nfile bin/api   # ELF 64-bit LSB ... statically linked\nldd bin/api    # not a dynamic executable',
                  caption: 'Сборка с версией и проверка статичности',
                },
                {
                  type: 'list',
                  items: [
                    '`-trimpath` убирает абсолютные пути из бинарника: сборка воспроизводима, а в стектрейсах нет `/home/ci/...`.',
                    '`-s -w` выкидывает таблицу символов и DWARF: минус 25–30% размера, но `dlv` и `go tool nm` по бинарнику работать перестанут.',
                    '`-buildvcs=false` не прошивает VCS-информацию и не падает, когда сборка идёт из tar-архива без `.git`.',
                    '`-X` работает только со `string`-переменными в `package main`: `version` должен быть `var`, а не `const`.',
                    '`GOOS`/`GOARCH` фиксируют платформу: бинарник, собранный на macOS, в linux-контейнер не годится.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверяйте статичность до пуша: `file bin/api` должен показать «statically linked», `ldd` — «not a dynamic executable». Если в `ldd` есть libc, в distroless сервис не стартует. Для полностью пустого образа добавляйте теги `-tags osusergo,netgo`, но помните, что tzdata не подтянется: нужен `import _ "time/tzdata"` или копирование `/usr/share/zoneinfo`. `$(git rev-parse ...)` внутри Dockerfile не сработает без git — передавайте версию аргументом сборки. И не путайте `-ldflags` со `-gcflags`: второй управляет компилятором и в проде нужен гораздо реже.',
                },
              ],
            },
            {
              id: 'go-l15-s2',
              title: 'Multi-stage Dockerfile и distroless',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Многоступенчатая сборка разделяет окружение компиляции и рантайма: в первом образе живут тулчейн Go, git и кэш модулей, во второй попадает только бинарник. Главный приём — копировать `go.mod` и `go.sum` отдельным слоем и делать `go mod download` до `COPY . .`: пока lock-файл не изменился, Docker переиспользует слой с зависимостями, и правка одной строки в коде не тянет модули заново. Второй приём — сборка с `--platform=$BUILDPLATFORM` и явными `TARGETOS`/`TARGETARCH`: так buildx собирает мультиарх-образ без эмуляции компилятора под каждую архитектуру. Финальная стадия должна быть максимально тупой: один бинарник, nonroot-пользователь, никаких shell и пакетных менеджеров.',
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  code: '# ---- стадия сборки ----\nFROM --platform=$BUILDPLATFORM golang:1.27-bookworm AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN --mount=type=cache,target=/go/pkg/mod go mod download\nCOPY . .\nARG VERSION=dev\nRUN --mount=type=cache,target=/root/.cache/go-build \\\n    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\\n    go build -trimpath -buildvcs=false \\\n      -ldflags "-s -w -X main.version=$VERSION" -o /out/api ./cmd/api\n\n# ---- рантайм ----\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/api /api\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT ["/api"]',
                  caption: 'Сборка на BUILDPLATFORM, рантайм на distroless',
                },
                {
                  type: 'table',
                  head: [
                    'База',
                    'Размер',
                    'Что внутри',
                    'Когда брать',
                  ],
                  rows: [
                    [
                      'scratch',
                      '0 байт',
                      'ничего: ни CA-сертификатов, ни пользователей',
                      'исходящего TLS нет, нужен максимально пустой образ',
                    ],
                    [
                      'distroless/static',
                      '~2 МБ',
                      'CA-сертификаты, passwd, nonroot',
                      'дефолт для Go-сервиса',
                    ],
                    [
                      'alpine',
                      '~7 МБ',
                      'apk, sh, musl libc',
                      'нужен shell или сторонние утилиты',
                    ],
                    [
                      'debian-slim',
                      '~30 МБ',
                      'полный набор пакетов и bash',
                      'миграции, entrypoint-скрипты, curl',
                    ],
                  ],
                  caption: 'База финальной стадии',
                },
                {
                  type: 'note',
                  text: '`distroless/static:nonroot` уже содержит корневые сертификаты и пользователя 65532 — не добавляйте `USER root` «чтобы заработало». В `scratch` HTTPS-клиент падает с `x509: certificate signed by unknown authority`, а `time.LoadLocation` без tzdata молча отдаёт UTC. Не используйте тег `latest`: фиксируйте и версию ОС (debian12), и мажорно-минорную версию Go. Слой с зависимостями перестаёт работать, если `go.sum` пересоздаётся при каждом билде, — не запускайте `go mod tidy` в Dockerfile. Для разбора инцидента берите `:debug`-тег с busybox, но только локально: в прод он не едет. Разница между образом на 2 МБ и на 300 МБ — это время pull на каждой ноде при выкатке: в автоскейлящемся кластере она напрямую превращается в минуты до готовности пода.',
                },
              ],
            },
            {
              id: 'go-l15-s3',
              title: 'Проверка: сборка и образы',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о production-сборке Go-сервиса верны?',
                options: [
                  {
                    id: 'a',
                    text: '`CGO_ENABLED=0` даёт статический бинарник, который запускается на `scratch`',
                  },
                  {
                    id: 'b',
                    text: '`-ldflags "-s -w"` уменьшает бинарник, но затрудняет отладку по символам',
                  },
                  {
                    id: 'c',
                    text: 'Multi-stage сборка уменьшает итоговый образ, потому что тулчейн и кэш модулей остаются в build-стадии',
                  },
                  {
                    id: 'd',
                    text: '`distroless/static:nonroot` содержит shell, поэтому в нём можно выполнять entrypoint-скрипты',
                  },
                  {
                    id: 'e',
                    text: '`-X` прошивает значение в `const`-переменную версии',
                  },
                  {
                    id: 'f',
                    text: 'Копирование `go.mod`/`go.sum` отдельным слоем ускоряет пересборку при неизменных зависимостях',
                  },
                ],
                correct: [
                  'a',
                  'b',
                  'c',
                  'f',
                ],
                explanation: 'CGO выключают, чтобы не тащить libc в рантайм; иначе scratch/distroless не вариант. `-s -w` убирает отладочную информацию — размер падает, stacktrace остаётся, но без номеров строк и символов. Multi-stage не «сжимает» бинарник, а не кладёт в финальный слой компилятор и модули. Distroless намеренно без shell: entrypoint-скрипт там просто нечем выполнить. `-X` работает только с `string`-переменными, а не с константами. Раздельные слои для `go.mod`/`go.sum` дают кэш `go mod download`.',
              },
            },
            {
              id: 'go-l15-s4',
              title: 'Graceful shutdown, пробы и ресурсы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'При выкатке под получает SIGTERM, и одновременно kube-proxy убирает его из Endpoints — порядок событий не гарантирован. Если закрыть слушающий сокет сразу, часть запросов, уже отправленных балансировщиком, получит `connection reset`. Graceful shutdown — это последовательность: перестать принимать новые соединения, дождаться активных запросов, закрыть БД и очередь, выйти с кодом 0. `signal.NotifyContext` связывает SIGTERM с `context.Context`, `http.Server.Shutdown` закрывает слушатель и ждёт активные запросы до дедлайна, а `BaseContext` прокидывает отмену в хендлеры, чтобы долгие запросы могли прерваться сами. `os.Exit(0)` раньше завершения `Shutdown` обнуляет всю эту работу: активные запросы обрываются, метрики и трейсы не флашатся.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func main() {\n    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)\n    defer stop()\n\n    srv := &http.Server{\n        Addr:              ":8080",\n        Handler:           mux(),\n        ReadHeaderTimeout: 5 * time.Second,\n        IdleTimeout:       60 * time.Second,\n        BaseContext:       func(net.Listener) context.Context { return ctx },\n    }\n    go func() {\n        if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {\n            log.Printf("listen: %v", err)\n        }\n    }()\n\n    <-ctx.Done()\n    shutdownCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)\n    defer cancel()\n    if err := srv.Shutdown(shutdownCtx); err != nil {\n        log.Printf("shutdown: %v", err)\n    }\n}',
                  caption: 'Shutdown по SIGTERM',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  code: 'spec:\n  terminationGracePeriodSeconds: 40\n  containers:\n    - name: api\n      ports: [{ containerPort: 8080 }]\n      readinessProbe:\n        httpGet: { path: /readyz, port: 8080 }\n        periodSeconds: 5\n        failureThreshold: 2\n      livenessProbe:\n        httpGet: { path: /healthz, port: 8080 }\n        periodSeconds: 10\n        failureThreshold: 3\n      resources:\n        requests: { cpu: 100m, memory: 128Mi }\n        limits:   { memory: 256Mi }\n      lifecycle:\n        preStop:\n          exec: { command: ["sleep", "5"] }',
                  caption: 'Deployment: пробы, лимиты и preStop',
                },
                {
                  type: 'note',
                  text: 'Пробы разделяют роли: liveness отвечает на вопрос «процесс завис», readiness — «можно ли слать трафик». Проверка БД в liveness превращает деградацию зависимости в рестарт всех подов; та же проверка в readiness снимает под с балансировки без потери данных и без каскада. `preStop: sleep 5` даёт kube-proxy время обновить правила, а `terminationGracePeriodSeconds` должен быть больше суммы preStop и таймаута `Shutdown`, иначе SIGKILL придёт в середине дренажа. Лимит памяти ставьте всегда: без него OOM-killer сработает на уровне узла и заденет соседей. Жёсткий CPU-лимит вызывает throttling даже при свободном узле, поэтому просите больше, чем лимит, только осознанно.',
                },
              ],
            },
            {
              id: 'go-l15-s5',
              title: 'Проверка: команда сборки',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите команду, которая собирает статический linux/amd64 бинарник `./cmd/api` с версией `1.4.2` в `main.version`, без отладочной информации и без абсолютных путей в бинарнике. Результат — `bin/api`.',
                starterCode: 'CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build \\\n    -o bin/api ./cmd/api\n',
                placeholder: 'CGO_ENABLED=0 GOOS=linux ... go build ...',
                mustInclude: [
                  {
                    pattern: 'CGO_ENABLED=0',
                    message: 'Без CGO_ENABLED=0 бинарник останется динамическим.',
                  },
                  {
                    pattern: 'GOOS=linux',
                    message: 'Нужна целевая ОС linux.',
                  },
                  {
                    pattern: 'GOARCH=amd64',
                    message: 'Нужна целевая архитектура amd64.',
                  },
                  {
                    pattern: '-trimpath',
                    message: 'Флаг -trimpath убирает абсолютные пути сборки.',
                  },
                  {
                    pattern: '-ldflags',
                    message: 'Версия прошивается через -ldflags.',
                  },
                  {
                    pattern: '-(s|w)\\b',
                    message: 'Отладочная информация убирается флагами -s и/или -w.',
                  },
                  {
                    pattern: '-X\\s+main\\.version=1\\.4\\.2',
                    message: 'Значение версии должно попасть в main.version через -X.',
                  },
                  {
                    pattern: '-o\\s+bin/api',
                    message: 'Укажите выходной файл bin/api.',
                  },
                ],
                mustNotInclude: [
                  {
                    pattern: '\\b[Gg][Cc][Cc]\\b',
                    message: 'gcc не нужен: cgo выключен.',
                  },
                  {
                    pattern: 'go run',
                    message: 'Нужна сборка (go build), а не запуск (go run).',
                  },
                ],
                explanation: 'Рабочий вариант: `CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -buildvcs=false -ldflags "-s -w -X main.version=1.4.2" -o bin/api ./cmd/api`. `CGO_ENABLED=0` делает ELF статическим, `-trimpath` убирает пути CI-хоста, `-s -w` режет символы и DWARF, `-X` подставляет строку в переменную пакета main. `-buildvcs=false` полезен в CI, где `.git` может отсутствовать.',
              },
            },
          ],
        },
        {
          id: 'go-l16',
          title: 'CLI и Kubernetes: cobra, client-go и операторы',
          minutes: 40,
          steps: [
            {
              id: 'go-l16-s1',
              title: 'flag, cobra и приоритет конфигурации',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`flag` из стандартной библиотеки хорош для одной команды с десятком флагов, но не умеет подкоманд: `flag.Parse` вызывается один раз, а глобальный `flag.CommandLine` протекает между тестами. `cobra` даёт дерево команд, `PersistentFlags` (наследуются детьми), локальные флаги, валидаторы `Args`, генерацию completion и справку. Конфигурация обычно складывается по приоритету: флаг > переменная окружения > файл > дефолт. Читайте env явно через `os.LookupEnv`, чтобы отличать пустую переменную от отсутствующей, и валидируйте значения до запуска — в `PersistentPreRunE`. Секреты берите из env или файлов, но не из флагов: аргументы видны в `ps` и в истории shell. И держите `RunE`, а не `Run`: только ошибка, возвращённая наверх, даёт ненулевой код возврата и позволяет обернуть причину через `%w`.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'var (\n    rootCmd = &cobra.Command{\n        Use:           "opsctl",\n        Short:         "Утилита эксплуатации",\n        SilenceUsage:  true,\n        SilenceErrors: true,\n    }\n    namespace string\n)\n\nfunc init() {\n    rootCmd.PersistentFlags().StringVarP(&namespace, "namespace", "n", "default", "целевой namespace")\n    rootCmd.AddCommand(versionCmd, deployCmd)\n}\n\nvar deployCmd = &cobra.Command{\n    Use:   "deploy <app>",\n    Args:  cobra.ExactArgs(1),\n    RunE: func(cmd *cobra.Command, args []string) error {\n        if _, err := os.Stat(args[0]); err != nil {\n            return fmt.Errorf("app %q: %w", args[0], err)\n        }\n        fmt.Fprintf(cmd.OutOrStdout(), "deploy %s to %s\\n", args[0], namespace)\n        return nil\n    },\n}\n\nfunc main() {\n    if err := rootCmd.Execute(); err != nil {\n        fmt.Fprintln(os.Stderr, err)\n        os.Exit(1)\n    }\n}',
                  caption: 'Минимальный CLI на cobra',
                },
                {
                  type: 'list',
                  items: [
                    'Флаги — высший приоритет и лучший UX для разового запуска, но для секретов не годятся: их видно в `ps`.',
                    'Env — стандарт для контейнеров: значения приходят из ConfigMap и Secret, обязательные проверяйте на старте и падайте с понятной ошибкой.',
                    'Файл (`-c config.yaml`) удобен для вложенных настроек; декодируйте с `KnownFields(true)`, чтобы опечатка в ключе не игнорировалась.',
                    '`--dry-run` и `--output=json` делают CLI проверяемым в CI без реального кластера.',
                    '`PersistentPreRunE` — единственное место, где стоит собирать конфиг и валидировать его один раз для всех подкоманд.',
                  ],
                },
                {
                  type: 'note',
                  text: '`cobra` печатает ошибку и usage сам; при `SilenceUsage: true` вы управляете выводом, но тогда возвращайте обёрнутую ошибку `%w`, а `os.Exit(1)` делайте только в `main` — иначе defer\'ы и flush логов в `RunE` не сработают. Не смешивайте библиотечные флаги: `pflag.CommandLine.AddGoFlagSet(flag.CommandLine)` добавит в вашу справку всё, что зарегистрировали `klog` и клиенты Kubernetes, включая `-v` и `-logtostderr`. И не меняйте глобальные переменные в `RunE`: прогон подкоманды в одном процессе с тестами поймает это сразу.',
                },
              ],
            },
            {
              id: 'go-l16-s2',
              title: 'client-go: informers вместо polling',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Клиент, который на каждый тик делает `List`, быстро упирается в API-сервер: пагинация, тысячи объектов, а при сотнях подов ещё и client-side throttling. `client-go` даёт informer: один `List`, затем долгий `Watch`, согласованный кэш в памяти и события `Add/Update/Delete` через `SharedInformerFactory`. Все подписчики делят один кэш и один watch на тип объекта, поэтому в процессе нужен один informer на ресурс, а не по одному на контроллер. Обработчики событий обязаны быть быстрыми: складывайте ключ в `workqueue` и обрабатывайте в воркерах, иначе reflector отстаёт и watch отваливается по таймауту.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'factory := informers.NewSharedInformerFactory(clientset, 30*time.Second)\ninformer := factory.Core().V1().Pods().Informer()\nqueue := workqueue.NewRateLimitingQueue(workqueue.DefaultControllerRateLimiter())\n\nenqueue := func(obj any) {\n    if key, err := cache.MetaNamespaceKeyFunc(obj); err == nil {\n        queue.Add(key)\n    }\n}\ninformer.AddEventHandler(cache.ResourceEventHandlerFuncs{\n    AddFunc:    enqueue,\n    UpdateFunc: func(_, obj any) { enqueue(obj) },\n    DeleteFunc: enqueue,\n})\n\nfactory.Start(ctx.Done())\nif !cache.WaitForCacheSync(ctx.Done(), informer.HasSynced) {\n    return errors.New("informer cache не синхронизировался")\n}\n\nlister := factory.Core().V1().Pods().Lister()\npod, err := lister.Pods("payments").Get("api-7f9c")\nif err != nil {\n    return fmt.Errorf("pod: %w", err)\n}\nlog.Printf("phase=%s", pod.Status.Phase)',
                  caption: 'Shared informer и workqueue',
                },
                {
                  type: 'list',
                  items: [
                    '`WaitForCacheSync` вызывайте до старта воркеров: иначе reconcile увидит пустой кэш и создаст дубли ресурсов.',
                    'Кэш informer\'а только для чтения: после `Update` через API дождитесь события, а не правьте объект из кэша.',
                    '`resyncPeriod` не делает запросов к API — он лишь заново рассылает Update по объектам из кэша, чтобы контроллер пересмотрел состояние.',
                    'RBAC: informer\'у нужны `list` и `watch`; `watch` без `list` не работает, а точечное чтение требует `get`.',
                  ],
                },
                {
                  type: 'note',
                  text: '`QPS`/`Burst` в `rest.Config` по умолчанию 5/10: при старте informer\'ов на два десятка CRD это мгновенный throttling. Ставьте `QPS: 50, Burst: 100` и следите за `rest_client_requests_total` с кодом 429. Если объект нужен раз в минуту — `Get` по имени дешевле informer\'а. И не запускайте informer ради одного события: разовый `watch` с `resourceVersion` разумнее, но тогда обрабатывайте `410 Gone` и повторный `List`. Кэш informer\'а живёт в памяти: для больших кластеров считайте его в лимит пода — десятки тысяч Pod\'ов с аннотациями легко дают сотни мегабайт RSS у менеджера.',
                },
              ],
            },
            {
              id: 'go-l16-s3',
              title: 'Проверка: informer и очередь',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему обработчик события informer\'а не должен сам вызывать API и выполнять долгую работу?',
                options: [
                  {
                    id: 'a',
                    text: 'Он блокирует доставку остальных событий и отставание reflector\'а; ключ надо класть в workqueue и обрабатывать в воркерах',
                  },
                  {
                    id: 'b',
                    text: 'client-go запрещает HTTP-запросы внутри AddFunc на уровне типов',
                  },
                  {
                    id: 'c',
                    text: 'После запроса из обработчика кэш informer\'а сбрасывается и требуется повторный List',
                  },
                  {
                    id: 'd',
                    text: 'Обработчик выполняется в отдельном процессе и не имеет доступа к clientset',
                  },
                ],
                correct: [
                  'a',
                ],
                explanation: 'Informer вызывает обработчики в цикле доставки событий. Долгий вызов API останавливает этот цикл, reflector отстаёт от потока watch-событий, очередь переполняется и watch закрывается. Идиома controller-runtime: обработчик только извлекает ключ и кладёт его в rate-limiting workqueue, а вся работа с API идёт в воркерах с повторами и backoff. Кэш при этом не сбрасывается, а типы не запрещают запросы — это вопрос дисциплины и производительности.',
              },
            },
            {
              id: 'go-l16-s4',
              title: 'CRD, оператор и структура проекта',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Оператор — это контроллер, который смотрит на CRD и приводит реальные объекты к желаемому состоянию. Главный цикл — reconcile: получить объект, сравнить `spec` с фактом, сделать один шаг, обновить `status`, вернуть `ctrl.Result{}`. Reconcile вызывается на любое изменение и должен быть идемпотентным: повторный вызов на том же состоянии не создаёт дублей. Логика level-triggered, а не edge-triggered: не «создай Deployment по событию Add», а «убедись, что Deployment с нужными полями существует». Ошибку возвращайте наверх — controller-runtime сам сделает exponential backoff; `RequeueAfter` нужен для периодической сверки, когда внешний ресурс меняется без событий.',
                },
                {
                  type: 'code',
                  lang: 'go',
                  code: 'func (r *AppReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {\n    var app appv1.App\n    if err := r.Get(ctx, req.NamespacedName, &app); err != nil {\n        return ctrl.Result{}, client.IgnoreNotFound(err)\n    }\n    if !app.DeletionTimestamp.IsZero() {\n        return ctrl.Result{}, r.finalize(ctx, &app)\n    }\n    if err := r.ensureDeployment(ctx, &app); err != nil {\n        return ctrl.Result{}, err\n    }\n    app.Status.ReadyReplicas = r.countReady(ctx, &app)\n    return ctrl.Result{RequeueAfter: 30 * time.Second}, r.Status().Update(ctx, &app)\n}',
                  caption: 'Идемпотентный Reconcile',
                },
                {
                  type: 'mermaid',
                  code: 'flowchart LR\n    W[Watch CRD] --> R[Reconcile]\n    R --> G[Прочитать объект]\n    G --> D[Сравнить spec и факт]\n    D --> A[Создать / обновить / удалить]\n    A --> S[Обновить status]\n    S --> R',
                  caption: 'Цикл сверки состояния',
                },
                {
                  type: 'note',
                  text: 'Когда оператор не нужен: если задача — один раз развернуть чарт или поменять ConfigMap, хватит Helm и CI. Оператор оправдан, когда есть внешний ресурс (БД, балансировщик, сертификат), который надо создавать, чинить и удалять вместе с CR, либо когда состояние надо непрерывно сверять. Kubernetes API — не база конфигурации: держать в CRD быстро меняющиеся данные (метрики, очереди) дорого и хрупко. Каркас: `kubebuilder init --domain example.com --repo github.com/org/ops`, затем `create api`, `make manifests generate`, тесты на envtest. В `spec` — только желаемое, в `status` — наблюдаемое; `status` обновляйте через subresource, иначе конфликты версий будут на каждом шаге. И не храните в CRD секреты открытым текстом: ссылайтесь на Secret по имени, как это делают Ingress и ServiceMonitor.',
                },
              ],
            },
            {
              id: 'go-l16-s5',
              title: 'Проверка: kubebuilder',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команды из проекта на kubebuilder с их назначением',
                pairs: [
                  {
                    left: 'kubebuilder init',
                    right: 'Создать каркас модуля: main.go, Makefile и config/',
                  },
                  {
                    left: 'kubebuilder create api',
                    right: 'Добавить тип CRD и заготовку Reconcile',
                  },
                  {
                    left: 'make manifests',
                    right: 'Перегенерировать CRD YAML и RBAC-роли',
                  },
                  {
                    left: 'make generate',
                    right: 'Обновить сгенерированные deepcopy-методы',
                  },
                  {
                    left: 'make test',
                    right: 'Прогнать envtest-тесты контроллера на локальном API-сервере',
                  },
                  {
                    left: 'make docker-build',
                    right: 'Собрать образ менеджера оператора',
                  },
                ],
                explanation: '`init` создаёт скелет проекта, `create api` — новый API-тип с Reconciler. `manifests` рендерит CRD и RBAC из маркеров в коде, `generate` — deepcopy и другие сгенерированные файлы; оба шага обязательны после изменения типов. `test` поднимает envtest с настоящим apiserver и etcd, поэтому ловит ошибки схемы CRD, которые мок-клиент пропустит. `docker-build` собирает образ менеджера — его же использует `make deploy`.',
              },
            },
          ],
        },
      ],
    },
  ],
};
