import type { Course } from './types';

export const javaSpringCourse: Course = {
  slug: 'java-spring',
  title: 'Java и Spring Boot: backend-разработка',
  subtitle: 'JVM, современный Java, Spring Boot 4, REST, JPA, безопасность и production',
  description: 'Углублённый практический маршрут по Java backend-разработке: байткод и память JVM, система типов и современный Java 25, ООП и generics, коллекции и Stream API, исключения, I/O и виртуальные потоки, затем Spring Boot 4.x — DI, конфигурация, REST и Bean Validation, Spring Data JPA и транзакции, Spring Security, тестирование с Testcontainers, Actuator и zero-downtime доставка в production.',
  level: 'Средний',
  tags: ['Java', 'Spring Boot', 'JVM', 'Backend', 'REST', 'JPA', 'PostgreSQL'],
  accent: '#E76F00',
  icon: 'java',
  outcomes: [
    'Объяснять путь от исходника до машинного кода и диагностировать JVM в контейнере',
    'Уверенно применять современный Java: records, sealed-типы, pattern matching и null-safety',
    'Проектировать инварианты, generic-контракты и коллекции без потери типобезопасности',
    'Писать предсказуемые Stream-конвейеры и осознанно выбирать конкурентные структуры данных',
    'Обрабатывать исключения и ресурсы, работать с I/O, сериализацией и HTTP-клиентами',
    'Строить REST API на Spring Boot 4 с DI, внешней конфигурацией и Bean Validation',
    'Проектировать слой данных на JPA: N+1, блокировки, транзакции, миграции и outbox',
    'Защищать API через Spring Security, OAuth2 resource server и проверять доступы тестами',
    'Писать unit, slice и integration-тесты с Testcontainers и реальной PostgreSQL',
    'Эксплуатировать сервис: Actuator, метрики, трассировка, graceful shutdown и zero-downtime деплой',
  ],
  requirements: [
    'Основы программирования: переменные, условия, циклы, функции и классы',
    'Базовое понимание HTTP и SQL: методы запросов, SELECT/INSERT/UPDATE',
    'Умение работать в терминале и с Git на уровне повседневных команд',
    'Желание разбираться в механизмах, а не только в синтаксисе фреймворка',
  ],
  modules: [
    {
      id: 'java-m1',
      title: 'JVM, современный Java и система типов',
      lessons: [
        {
          id: 'java-l1',
          title: 'JDK, JVM и путь от исходника до процесса',
          minutes: 30,
          steps: [
            {
              id: 'java-l1-s1',
              title: 'Компиляция, байткод и загрузка классов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Java — это не только язык, но и контракт между компилятором, форматом class-файла и виртуальной машиной. `javac` проверяет типы и выпускает `.class` с байткодом и метаданными: именами классов, методов, полей, сигнатурами и аннотациями. Байткод не привязан к конкретному процессору, поэтому один артефакт запускается на разных ОС, если там есть совместимая JVM. Цена переносимости — дополнительный слой исполнения: JVM загружает и проверяет классы, связывает ссылки, интерпретирует методы и затем компилирует горячие участки JIT-компилятором в машинный код. Поэтому производительность зависит не только от исходников, но и от версии JVM, флагов, доступной памяти, профиля нагрузки и поведения JIT.' },
                { type: 'code', lang: 'bash', caption: 'Компиляция и запуск без сборщика', code: 'java --version\njavac --version\nmkdir -p out\njavac -d out src/com/example/Main.java\njava -cp out com.example.Main\njar --create --file app.jar --main-class com.example.Main -C out .' },
                { type: 'p', text: 'В повседневной работе полезно различать JDK, runtime и JVM. JDK содержит компилятор, инструменты диагностики (`jcmd`, `jfr`, `javadoc`, `jshell`) и сам runtime. Отдельный JRE в современных дистрибутивах встречается реже: runtime можно получить из JDK или собрать минимальный образ через `jlink`. В production обычно запускают JRE-образ или собственный runtime image, а не полный JDK, но оставляют возможность снять heap dump, thread dump и JFR-запись. Урезание образа не должно лишать вас средств расследования инцидента.' },
                { type: 'note', text: 'Не путайте `java --version` и `javac --version`: первое показывает runtime, второе — компилятор. Ситуация «локально запускается, а в CI не собирается» часто означает, что на агенте стоит только runtime или выбран другой JDK.' },
                { type: 'p', text: 'Способ поиска классов тоже часть платформы. Classpath — традиционный механизм: порядок элементов в нём влияет на то, какая версия класса будет найдена первой. JPMS добавляет явные модули с `module-info.java`, границами `requires`/`exports` и более строгой инкапсуляцией. Обычное Spring Boot приложение чаще собирается как executable JAR и использует classpath, но понимание модулей помогает при диагностике конфликтов библиотек и при сборке компактного runtime. Воспроизводимость требует зафиксировать версию JDK (toolchain), версии зависимостей и версию Maven/Gradle wrapper: сборка на машине разработчика и в CI должна использовать один и тот же инструментарий.' },
              ],
            },
            {
              id: 'java-l1-s2',
              title: 'Загрузка классов, память и сборка мусора',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Работа с классом в JVM проходит несколько фаз. Loading находит байткод и создаёт представление класса, linking включает verification (проверка корректности инструкций), preparation (выделение статических полей со значениями по умолчанию) и resolution (связывание символьных ссылок). Initialization выполняет статический инициализатор при первом активном использовании класса. Класс идентифицируется не только полным именем, но и парой «имя + загрузчик», поэтому два плагина могут загрузить одноимённые классы и получить несовместимые типы. Обычно загрузчики делегируют поиск родителю, но контейнеры приложений и платформы могут сознательно менять порядок, чтобы изолировать версии библиотек.' },
                { type: 'mermaid', caption: 'Путь от исходника до исполняемого метода', code: `flowchart TD
  SRC["Main.java"] --> JAVAC["javac"]
  JAVAC --> CLASS["Main.class: байткод и метаданные"]
  CLASS --> LOAD["ClassLoader: loading"]
  LOAD --> LINK["Linking: verify, prepare, resolve"]
  LINK --> INIT["Initialization: static init"]
  INIT --> INTERP["Интерпретация"]
  INTERP --> JIT["JIT: C1/C2 и машинный код"]
  INTERP --> GC["Heap и сборка мусора"]` },
                { type: 'p', text: 'Память JVM не сводится к одной куче. Heap хранит объекты и управляется сборщиком мусора. Stack каждого потока содержит кадры вызовов и локальные переменные; у виртуальных потоков стек хранится в heap и растёт по мере необходимости. Metaspace хранит метаданные классов, code cache — скомпилированный JIT-код, direct buffers и нативные библиотеки живут вне heap. GC ищет достижимые объекты от корней (локальные переменные активных потоков, статические поля, JNI-ссылки), а не «удаляет старые объекты». Объект, удерживаемый статическим кэшем, listener-ом или незакрытым ресурсом, остаётся достижимым, и `OutOfMemoryError: Java heap space` требует поиска удерживающей ссылки, а не просто увеличения `-Xmx`.' },
                { type: 'table', head: ['Область', 'Что хранит', 'Типичный симптом проблемы'], rows: [['Heap', 'Объекты, массивы, стеки виртуальных потоков', 'OutOfMemoryError: Java heap space, рост пауз GC'], ['Metaspace', 'Метаданные загруженных классов', 'OutOfMemoryError: Metaspace после динамической генерации классов'], ['Stack потока', 'Кадры вызовов платформенных потоков', 'StackOverflowError, нехватка нативных потоков'], ['Code cache', 'Машинный код JIT', 'Деградация после исчерпания, редко OOM'], ['Direct/native', 'Прямые буферы, библиотеки, JNI', 'OOM в контейнере при формально свободном heap']] },
                { type: 'code', lang: 'bash', caption: 'Базовые команды диагностики процесса 12345', code: 'jcmd 12345 VM.version\njcmd 12345 GC.heap_info\njcmd 12345 Thread.print\njcmd 12345 GC.class_histogram\njcmd 12345 GC.heap_dump /tmp/app.hprof' },
                { type: 'note', text: 'В контейнере учитывайте лимит cgroup, а не память хоста. Heap — только часть потребления процесса: оставьте запас на Metaspace, code cache, direct buffers, стеки потоков и нативные библиотеки. Начинайте расследование с вопроса «какая область растёт», а не с увеличения `-Xmx`.' },
              ],
            },
            {
              id: 'java-l1-s3',
              title: 'JIT, профилирование и сборка мусора',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Современная HotSpot JVM использует tiered compilation: сначала метод интерпретируется и собирает профиль, затем C1 компилирует его быстро и с простыми оптимизациями, а C2 — с агрессивными инлайнами и оптимизациями по профилю. Если предположения JIT перестают выполняться (например, появился новый тип в мономорфном вызове), происходит деоптимизация и возврат к менее оптимизированной версии. Из этого следуют практические выводы: короткий микробенчмарк без прогрева измеряет интерпретатор и C1, а не установившийся режим; «медленно на старте» и «медленно под нагрузкой» — разные проблемы; JIT не устраняет плохой алгоритм или лишние запросы к БД.' },
                { type: 'p', text: 'Сборщик мусора выбирает компромисс между пропускной способностью, задержкой и потреблением памяти. SerialGC прост и подходит для маленьких heap и короткоживущих процессов. ParallelGC ориентирован на throughput. G1 — выбор по умолчанию в типичном серверном сценарии: регионы, молодое и старое поколение, предсказуемые целевые паузы. ZGC (в поколенческом режиме) и Shenandoah рассчитаны на низкие паузы при больших heap. Настройка GC без измерений обычно вредна: сначала нужна базовая линия — occupancy heap, allocation rate, частота и длительность пауз, число потоков, потребление контейнера и время ответа сервиса.' },
                { type: 'table', head: ['Симптом', 'С чего начать', 'Что проверить'], rows: [['Высокая задержка запросов', 'JFR и метрики latency, GC-логи', 'Паузы GC, блокировки, пул соединений, внешние вызовы'], ['Высокий CPU', 'JFR (CPU), thread dump', 'Горячие методы, busy-loop, избыточная сериализация, N+1'], ['Heap растёт и не возвращается', 'Heap dump + class histogram', 'Кто удерживает объекты, кэши без границ, listeners'], ['Процесс убит в контейнере', 'Лимиты, RSS, NMT, метрики', 'Heap + native + Metaspace против лимита; OOMKilled'], ['Сервис «завис»', 'Thread dump, JFR', 'Deadlock, pinned carrier, исчерпание пула, долгие блокировки']] },
                { type: 'code', lang: 'bash', caption: 'Запись JFR на 60 секунд и её краткий обзор', code: 'java -XX:StartFlightRecording=filename=app.jfr,settings=profile -jar app.jar\njcmd 12345 JFR.start name=incident settings=profile duration=60s filename=/tmp/incident.jfr\njcmd 12345 JFR.dump name=incident filename=/tmp/incident.jfr\njfr summary /tmp/incident.jfr' },
                { type: 'note', text: 'JFR и профилировщик дают наблюдаемость, но не заменяют гипотезу. Не оптимизируйте по одному «горячему» кадру: сначала свяжите его с пользовательским сценарием, SLO и стоимостью. Для микробенчмарков используйте JMH, а для сервиса — нагрузочный тест с реалистичным профилем запросов.' },
              ],
            },
            {
              id: 'java-l1-s4',
              title: 'Сборка, запуск и упаковка приложения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Boot приложение обычно собирается Maven или Gradle. Wrapper фиксирует версию сборщика, toolchain — версию JDK, а BOM (в Boot — родительский POM или `spring-boot-dependencies`) выравнивает версии библиотек. Maven при конфликте транзитивных зависимостей выбирает ближайшую к корню версию, Gradle — более новую; в обоих случаях итог нужно проверять через `dependency:tree` или `dependencies`, а не догадываться. `spring-boot-maven-plugin` создаёт executable JAR: классы приложения лежат в `BOOT-INF/classes`, зависимости — во вложенных JAR в `BOOT-INF/lib`. Layered JAR и образы Buildpacks позволяют переиспользовать слой зависимостей между сборками и ускорить доставку.' },
                { type: 'mermaid', caption: 'Конвейер сборки и доставки', code: `flowchart LR
  A["Исходники и wrapper"] --> B["Компиляция и тесты"]
  B --> C["Executable JAR"]
  C --> D["Layered image / Buildpacks"]
  D --> E["Registry"]
  E --> F["Staging: smoke и миграции"]
  F --> G["Production: rolling update"]` },
                { type: 'p', text: 'Spring Boot 4 развивает модульность: стартеры стали более узкими, часть функций вынесена в отдельные модули, а тестовые срезы получили собственные стартеры (например, `spring-boot-starter-webmvc-test` и `spring-boot-starter-data-jpa-test`). Для Web MVC используется `spring-boot-starter-webmvc`, для JSON по умолчанию — Jackson 3 (`tools.jackson.*`), для валидации — `spring-boot-starter-validation`. Проверяйте, какой стартер приносит нужную функцию, и не тащите в приложение лишние зависимости «на всякий случай»: это влияет на время старта, поверхность атаки и размер образа. Версия Spring Boot 4.x требует Java 17+, но для нового проекта разумно брать LTS-версию JDK 25.' },
                { type: 'terminal', terminal: { task: 'Вы в корне Maven-проекта. Проверьте версию JDK и соберите executable JAR, пропустив тесты.', commands: [{ instruction: 'Покажите версию runtime.', acceptedPatterns: ['^java\\s+--version$'], output: 'openjdk version "25.0.1" 2025-10-21\nOpenJDK Runtime Environment Temurin-25.0.1+8 (build 25.0.1+8-LTS)' }, { instruction: 'Соберите артефакт без запуска тестов.', acceptedPatterns: ['^(\\./mvnw|mvn)\\s+(-q\\s+)?(-DskipTests\\s+)?package$'], output: '[INFO] BUILD SUCCESS\n[INFO] Total time: 6.421 s' }], solution: 'java --version\n./mvnw -q -DskipTests package', hint: 'Используйте Maven Wrapper из корня проекта.' } },
                { type: 'p', text: 'В контейнере запускайте приложение от непривилегированного пользователя, с явными лимитами памяти и флагами, которые делают поведение предсказуемым: `-XX:MaxRAMPercentage=75`, `-XX:+ExitOnOutOfMemoryError`, при необходимости `-XX:HeapDumpPath` на смонтированный том. JDK 25 принёс Compact Object Headers как продуктовую функцию (JEP 519), уменьшающую размер объектов на heap, а AOT-кэш классов (Project Leyden) остаётся в статусе preview — не стройте на нём обязательный production-процесс без проверки на своей версии JDK. GraalVM native image даёт быстрый старт и меньше памяти, но усложняет сборку, reflection-конфигурацию и профилирование; выбирайте его под конкретные требования, а не по умолчанию.' },
                { type: 'note', text: 'Тег `latest` у runtime-образа и нефиксированная версия JDK делают сборку невоспроизводимой. Закрепляйте версии, обновляйте образы по графику и проверяйте, что инструменты диагностики доступны в образе или могут быть подключены на время инцидента.' },
              ],
            },
            {
              id: 'java-l1-s5',
              title: 'Проверьте путь от исходника до JIT',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы в порядке, в котором они происходят при обычном запуске Java-приложения.',
                items: ['Исходный файл Main.java', 'javac создаёт Main.class', 'ClassLoader загружает класс', 'Verifier проверяет байткод', 'JIT компилирует горячий метод'],
                correct: ['Исходный файл Main.java', 'javac создаёт Main.class', 'ClassLoader загружает класс', 'Verifier проверяет байткод', 'JIT компилирует горячий метод'],
                explanation: '`javac` создаёт class-файл ещё до запуска. При запуске загрузчик находит класс, verifier проверяет байткод в фазе linking, а JIT подключается позже, когда метод становится горячим по профилю выполнения.',
              },
            },
          ],
        },
        {
          id: 'java-l2',
          title: 'Система типов: примитивы, String и BigDecimal',
          minutes: 35,
          steps: [
            {
              id: 'java-l2-s1',
              title: 'Примитивы, обёртки и ловушки сравнения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В Java восемь примитивных типов: `byte`, `short`, `int`, `long`, `float`, `double`, `char` и `boolean`. Они хранят значение напрямую и не могут быть `null`. Целочисленная арифметика переполняется по модулю без исключения: `Integer.MAX_VALUE + 1` даёт отрицательное число, поэтому вычисления с потенциальным выходом за диапазон требуют `Math.addExact` или более широкого типа. `char` — беззнаковое 16-битное значение UTF-16; один Unicode-символ может занимать два `char` (суррогатная пара), поэтому `String.length()` считает кодовые единицы, а не пользовательские символы. Для работы с текстом на уровне символов используйте `codePointCount`, `codePoints()` и нормализацию, если сравниваете пользовательский ввод.' },
                { type: 'code', lang: 'java', caption: 'Сравнение обёрток и переполнение', code: 'Integer a = 127;\nInteger b = 127;\nSystem.out.println(a == b);      // true: обе ссылки из кэша Integer\nInteger c = 128;\nInteger d = 128;\nSystem.out.println(c == d);      // false: разные объекты\nSystem.out.println(c.equals(d)); // true: сравнение значений\nSystem.out.println(Integer.MAX_VALUE + 1); // -2147483648\nSystem.out.println(Math.addExact(Integer.MAX_VALUE, 1)); // ArithmeticException' },
                { type: 'p', text: 'Обёртки (`Integer`, `Long`, `Boolean` и другие) — объекты. Автобоксинг превращает `int` в `Integer` при помещении в коллекцию или параметр generic-типа, а анбоксинг — обратно; `null` при анбоксинге даёт `NullPointerException`. Кэш `Integer.valueOf` по умолчанию покрывает диапазон −128…127 (верхняя граница настраивается `java.lang.Integer.IntegerCache.high`), поэтому сравнение `==` для небольших чисел случайно работает, а для больших — нет. Для значений всегда используйте `equals` или сравнивайте примитивы, а для отсутствия значения — `OptionalInt`/`OptionalLong` или явную проверку, но не `null`-обёртку без необходимости.' },
                { type: 'table', head: ['Тип', 'Размер', 'Значение по умолчанию в поле', 'Особенность'], rows: [['byte/short/int/long', '1/2/4/8 байт', '0', 'Переполнение по модулю; для денег и id учитывайте диапазон'], ['float/double', '4/8 байт', '0.0', 'Двоичная плавающая точка: 0.1 не представимо точно'], ['char', '2 байта', '\\u0000', 'UTF-16 code unit, не всегда целый символ'], ['boolean', 'в JVM зависит от реализации', 'false', 'Не число; не используйте для флагов API без смысла'], ['Integer/Long/...', 'ссылка + объект', 'null', 'Кэш −128…127; == сравнивает ссылки']] },
                { type: 'note', text: 'Для API и коллекций используйте обёртки, для горячих вычислений — примитивы. Если поле может отсутствовать, подумайте, что означает отсутствие: это часть домена (`Optional` в возвращаемом типе) или допустимое состояние? Не превращайте `null` в универсальный ответ.' },
              ],
            },
            {
              id: 'java-l2-s2',
              title: 'String, неизменяемость и кодировки',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`String` неизменяем: методы `trim`, `replace`, `substring` возвращают новый объект, а исходный остаётся прежним. Это делает строки безопасными для использования в качестве ключей `Map`, разделяемых между потоками и полей `record`. Внутри с Java 9 строки хранятся компактно: Latin-1 как массив байтов или UTF-16 для остальных символов. Конкатенация в цикле через `+` создаёт промежуточные строки и копирует данные, поэтому для сборки большого текста применяйте `StringBuilder` (или `String.join`, если части уже известны). Компилятор умеет оптимизировать простые конкатенации и `+` с константами, но не превращает цикл в `StringBuilder` магическим образом.' },
                { type: 'code', lang: 'java', caption: 'StringBuilder, text block и форматирование', code: 'StringBuilder sql = new StringBuilder("select id, email from customers where status = ?");\nfor (String filter : filters) {\n    sql.append(" and ").append(filter).append(" = ?");\n}\n\nString payload = """\n    {"orderId": "%s", "status": "%s"}\n    """.formatted(orderId, status);\n\nString normalized = email.strip().toLowerCase(Locale.ROOT);\nString joined = String.join(", ", names);' },
                { type: 'p', text: 'Границы ввода-вывода — место, где кодировки становятся источником багов. Явно указывайте `StandardCharsets.UTF_8` при чтении и записи файлов, в HTTP-заголовках и при преобразовании байтов; не полагайтесь на `Charset.defaultCharset()`, даже если с Java 18 UTF-8 стал значением по умолчанию (JEP 400). Текстовые блоки (`"""`) удобны для JSON, SQL и многострочных сообщений, но не делают SQL безопасным: значения всё равно передаются через параметры `PreparedStatement`/JPA, а не подстановкой. Для сравнения пользовательских строк без учёта регистра используйте `equalsIgnoreCase` или `Collator`, для нормализации — `Normalizer`, а для форматирования чисел и дат — `Locale`, чтобы не получить неожиданный разделитель.' },
                { type: 'note', text: '`String.intern()` и пул строк — инструмент для интернированных констант и отдельных сценариев экономии памяти, а не способ «оптимизировать всё». Не интернируйте пользовательский ввод: это глобальная структура с ограниченным освобождением и потенциальный вектор исчерпания памяти.' },
              ],
            },
            {
              id: 'java-l2-s3',
              title: 'BigDecimal, деньги и java.time',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`double` и `float` хранят числа в двоичной плавающей точке, поэтому `0.1 + 0.2 != 0.3`, а накопление ошибок округления в финансовых расчётах недопустимо. `BigDecimal` хранит десятичное число как несокращённую мантиссу и масштаб (scale), поэтому точно представляет `0.10` и позволяет управлять округлением. Но и у него есть ловушки: `new BigDecimal(0.1)` берёт уже испорченное двоичное значение и даёт длинную дробь, поэтому используйте `BigDecimal.valueOf(0.1)` или строковый конструктор. Деление без указания масштаба и `RoundingMode` может бросить `ArithmeticException`; `equals` учитывает масштаб (`1.0` не равно `1.00`), а `compareTo` сравнивает значение. Для денег зафиксируйте правило: сумма в минимальных единицах (копейках) как `long` или `BigDecimal` с валютой и явным округлением при операциях.' },
                { type: 'code', lang: 'java', caption: 'Деньги как value object', code: 'public record Money(BigDecimal amount, Currency currency) {\n    public Money {\n        Objects.requireNonNull(amount, "amount");\n        Objects.requireNonNull(currency, "currency");\n        if (amount.scale() > currency.getDefaultFractionDigits()) {\n            throw new IllegalArgumentException("Слишком много знаков после запятой");\n        }\n    }\n\n    public Money multiply(int quantity) {\n        return new Money(amount.multiply(BigDecimal.valueOf(quantity)), currency);\n    }\n\n    public Money plus(Money other) {\n        if (!currency.equals(other.currency)) {\n            throw new IllegalArgumentException("Разные валюты");\n        }\n        return new Money(amount.add(other.amount), currency);\n    }\n}' },
                { type: 'p', text: 'Для времени используйте `java.time`: `Instant` — момент на временной шкале UTC, `LocalDate` — дата без времени и зоны, `LocalDateTime` — дата и время без зоны, `ZonedDateTime` — с правилами зоны и смещением, `OffsetDateTime` — с фиксированным смещением. Момент события (создание заказа, платёж) храните как `Instant` или `OffsetDateTime` в UTC и показывайте пользователю в его зоне; `LocalDateTime` подходит для «бизнес-времени» без привязки к моменту (например, время открытия), но не для аудита. Не используйте `Date` и `Calendar` в новом коде. Для тестируемости передавайте `Clock` в сервис и берите `Instant.now(clock)`, а не вызывайте `Instant.now()` в глубине логики.' },
                { type: 'table', head: ['Тип', 'Что означает', 'Где применять'], rows: [['Instant', 'Момент времени в UTC', 'Аудит, события, сроки действия токенов'], ['LocalDate', 'Дата без времени и зоны', 'Дата рождения, день доставки'], ['LocalDateTime', 'Дата и время без зоны', 'Бизнес-расписание, не для сравнения между зонами'], ['ZonedDateTime', 'Дата, время, зона и правила перехода', 'Отображение пользователю, планирование с учётом DST'], ['OffsetDateTime', 'Дата, время и фиксированное смещение', 'Хранение момента с исходным смещением'], ['Duration / Period', 'Длительность во времени / в календарных единицах', 'Таймауты, сроки, интервалы']] },
                { type: 'note', text: 'Не используйте `double` для денег и не храните момент события в `LocalDateTime`. Ошибка в единицах измерения или зоне обычно обнаруживается слишком поздно — на сверке или в инциденте.' },
              ],
            },
            {
              id: 'java-l2-s4',
              title: 'equals, hashCode и контракты объектов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Контракт `equals` требует рефлексивности, симметричности, транзитивности, согласованности и `false` для `null`. `hashCode` обязан возвращать одинаковое значение для равных объектов и оставаться стабильным, пока объект используется как ключ. Если нарушить это, `HashMap`, `HashSet` и `contains` начнут «терять» элементы. Классическая ошибка — переопределить `equals` через `instanceof` и не обеспечить симметричность с подклассом; ещё одна — включать в `hashCode` изменяемое поле, после изменения которого ключ перестаёт находиться в своей корзине. Для value objects и DTO используйте `record`: он генерирует `equals`, `hashCode` и `toString` по компонентам и делает намерение явным. Для JPA-сущностей с генерируемым id контракт сложнее: до сохранения id равен `null`, а после — меняется; не используйте такие сущности как ключи `HashSet`/`HashMap` и не полагайтесь на сгенерированный `equals`.' },
                { type: 'code', lang: 'java', caption: 'Мутабельный ключ ломает HashMap', code: 'record CustomerId(long value) {}\n\nMap<CustomerId, BigDecimal> balances = new HashMap<>();\nCustomerId id = new CustomerId(42);\nbalances.put(id, new BigDecimal("100.00"));\n\n// Для record ключ неизменяем, и поиск предсказуем.\nSystem.out.println(balances.get(new CustomerId(42))); // 100.00\n\n// Антипаттерн: изменяемое поле в hashCode.\nclass MutableKey {\n    String value;\n    MutableKey(String value) { this.value = value; }\n    public int hashCode() { return value.hashCode(); }\n    public boolean equals(Object o) {\n        return o instanceof MutableKey other && value.equals(other.value);\n    }\n}\nMutableKey key = new MutableKey("a");\nMap<MutableKey, String> map = new HashMap<>();\nmap.put(key, "data");\nkey.value = "b";\nSystem.out.println(map.get(key)); // null: ключ остался в старой корзине' },
                { type: 'p', text: '`toString` должен быть полезен в логах, но не раскрывать пароли, токены, полные номера карт и персональные данные. Для `record` сгенерированный `toString` печатает все компоненты, поэтому для чувствительных полей переопределите его или не передавайте такие значения в `toString`. `Objects.hash(...)` удобен, но создаёт массив и бокс для примитивов; в горячем коде это может быть заметно. Если поле `final` и вычисление дорогое, `hashCode` можно закэшировать. Для сравнения по бизнес-ключу (например, `OrderNumber`) создавайте отдельный value object, а не переопределяйте равенство сущности по номеру, если у неё есть собственный id.' },
                { type: 'note', text: 'На собеседовании часто просят объяснить, почему `equals` и `hashCode` нужно переопределять вместе. Ответ: коллекции сначала выбирают корзину по `hashCode`, а затем сравнивают элементы через `equals`; нарушение любого из контрактов ломает поиск, даже если «обычно работает».' },
              ],
            },
            {
              id: 'java-l2-s5',
              title: 'Проверьте контракты типов',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите все верные утверждения о типах и значениях Java.',
                options: [{ id: 'a', text: '`Integer.valueOf(127) == Integer.valueOf(127)` обычно истинно благодаря кэшу, но для 128 это уже не гарантировано' }, { id: 'b', text: '`BigDecimal.valueOf(0.1)` безопаснее, чем `new BigDecimal(0.1)`, потому что использует десятичное представление' }, { id: 'c', text: '`String` можно изменить через метод `replace`, не создавая новый объект' }, { id: 'd', text: '`LocalDateTime` хранит момент времени с учётом правил часового пояса' }, { id: 'e', text: '`equals` и `hashCode` должны быть согласованы: равные объекты обязаны иметь одинаковый hashCode' }],
                correct: ['a', 'b', 'e'],
                explanation: '`String` неизменяем, `replace` возвращает новую строку. `LocalDateTime` не содержит зоны и не задаёт момент на временной шкале; для момента используйте `Instant`, `OffsetDateTime` или `ZonedDateTime`. Сравнение обёрток через `==` сравнивает ссылки, и кэш −128…127 — деталь реализации, на которую нельзя опираться в бизнес-логике.',
              },
            },
          ],
        },
        {
          id: 'java-l3',
          title: 'Records, sealed-типы и pattern matching',
          minutes: 35,
          steps: [
            {
              id: 'java-l3-s1',
              title: 'Records: данные без церемоний',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`record` — это компактный способ объявить неизменяемый носитель данных. Компилятор создаёт `final`-класс, приватные `final`-поля, канонический конструктор, методы-аксессоры, `equals`, `hashCode` и `toString`. Компактный конструктор позволяет проверить инварианты и нормализовать компоненты до присваивания: `public CreateOrder { lines = List.copyOf(lines); }`. Record не наследуется от других классов и не может быть расширен, зато может реализовывать интерфейсы. Он идеально подходит для DTO, команд, событий, value objects и результатов операций, но не для JPA-сущностей: Hibernate требует изменяемый класс с конструктором без аргументов и доступом к состоянию через поля/проперти, а record — `final` с финальными компонентами.' },
                { type: 'code', lang: 'java', caption: 'Record с валидацией и защитной копией', code: 'public record CreateOrderCommand(String customerId, List<OrderLine> lines) {\n    public CreateOrderCommand {\n        if (customerId == null || customerId.isBlank()) {\n            throw new IllegalArgumentException("customerId обязателен");\n        }\n        lines = List.copyOf(lines);\n        if (lines.isEmpty()) {\n            throw new IllegalArgumentException("Заказ без позиций");\n        }\n    }\n}\n\nrecord OrderLine(String sku, int quantity) {\n    OrderLine {\n        if (quantity <= 0) throw new IllegalArgumentException("quantity > 0");\n    }\n}' },
                { type: 'p', text: 'Неизменяемость record поверхностная: если компонент — `List`, `Date` или изменяемый объект, его содержимое всё ещё можно изменить. Делайте защитную копию в компактном конструкторе и возвращайте неизменяемое представление. Не добавляйте в record сеттеры и не используйте его для сущностей с жизненным циклом. Record хорошо работает с Jackson: компоненты сериализуются по именам, а канонический конструктор используется при десериализации. Для Jackson 3 в Spring Boot 4 DTO на record поддерживаются из коробки; аннотации валидации можно ставить на компоненты (`@NotBlank String customerId`), но проверка всё равно должна срабатывать на границе через `@Valid`.' },
                { type: 'list', items: ['Record — для неизменяемых данных и контрактов: DTO, команды, события, value objects.', 'Обычный класс — для сущностей JPA, объектов с жизненным циклом и изменяемым состоянием.', 'Компактный конструктор — для валидации и нормализации, а не для бизнес-логики с побочными эффектами.', 'Не кладите в record чувствительные поля, если сгенерированный `toString` попадёт в лог.', 'Для коллекций в компонентах делайте `List.copyOf`/`Map.copyOf`, иначе неизменяемость только на уровне ссылки.'] },
                { type: 'note', text: 'Record не заменяет доменную модель. Если у объекта есть переходы состояний, инварианты между полями и поведение, возможно, нужен класс с методами, а record оставить для границы API.' },
              ],
            },
            {
              id: 'java-l3-s2',
              title: 'Sealed-иерархии и исчерпывающий switch',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`sealed` позволяет автору типа явно перечислить допустимых наследников через `permits`. Наследники должны быть `final`, `sealed` или `non-sealed` и находиться в том же модуле (или, для classpath-режима, в том же пакете). Компилятор знает полный набор вариантов, поэтому `switch` по sealed-типу может быть исчерпывающим без `default`. Это превращает добавление нового варианта в ошибку компиляции во всех местах обработки — гораздо безопаснее, чем молчаливый `default`, который скрывает забытую ветку. Sealed-иерархии уместны для замкнутых доменных множеств: результатов операций, событий, способов оплаты, состояний заказа.' },
                { type: 'mermaid', caption: 'Замкнутая иерархия платежей', code: `flowchart TD
  P["sealed interface Payment"] --> C["record CardPayment"]
  P --> T["record BankTransfer"]
  P --> B["record CashPayment"]
  C --> C1["cardToken, amount"]
  T --> T1["iban, amount"]
  B --> B1["amount"]` },
                { type: 'code', lang: 'java', caption: 'Исчерпывающий расчёт комиссии', code: 'sealed interface Payment permits CardPayment, BankTransfer, CashPayment {}\nrecord CardPayment(String token, Money amount) implements Payment {}\nrecord BankTransfer(String iban, Money amount) implements Payment {}\nrecord CashPayment(Money amount) implements Payment {}\n\nstatic Money fee(Payment payment) {\n    return switch (payment) {\n        case CardPayment c -> c.amount().multiply(new BigDecimal("0.02"));\n        case BankTransfer b -> b.amount().multiply(new BigDecimal("0.005"));\n        case CashPayment c -> Money.zero(c.amount().currency());\n    };\n}' },
                { type: 'p', text: 'Sealed-типы не стоит применять к любым иерархиям «для строгости». Если набор реализаций открыт для расширения другими командами или плагинами, sealed заблокирует эволюцию. Если вариантов много и они несут разное поведение, лучше классические интерфейсы и полиморфизм. Ограничения `permits` также влияют на бинарную совместимость: новый вариант ломает исчерпывающие `switch` у потребителей (это осознанный контракт). В Spring-приложении sealed-типы хорошо сочетаются с DTO и доменными событиями, но не с проксируемыми сущностями и бинами, которые фреймворк может наследовать.' },
                { type: 'note', text: 'Исчерпывающий `switch` по sealed-типу не требует `default`. Если компилятор требует `default`, скорее всего, вы потеряли `sealed`/`permits` или используете тип, который не является sealed. Не добавляйте `default` «чтобы собралось»: это отключает проверку полноты.' },
              ],
            },
            {
              id: 'java-l3-s3',
              title: 'Pattern matching, null и null-safety',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Pattern matching для `instanceof` (Java 16) избавляет от явного приведения: `if (obj instanceof Order o && o.isPaid())`. Область видимости переменной ограничена потоком управления: она доступна там, где компилятор доказал успешную проверку. `switch` (Java 21) поддерживает паттерны типов, записей и guard-условия `when`; `case null` позволяет обработать `null` явно, не смешивая его с `default`. Record patterns раскладывают компоненты: `case CardPayment(var token, var amount) -> ...`. Не используйте preview-возможности в production без осознанного решения: синтаксис и семантика могут измениться, а сборка потребует `--enable-preview`. В Java 25 финальными являются, в частности, records, sealed, pattern matching для switch, record patterns, unnamed patterns/variables, а primitive patterns остаются preview.' },
                { type: 'code', lang: 'java', caption: 'Pattern matching с null, guard и record pattern', code: 'static String describe(Object value) {\n    return switch (value) {\n        case null -> "null";\n        case String s when s.isBlank() -> "пустая строка";\n        case String s -> "строка длиной " + s.length();\n        case Integer i when i > 0 -> "положительное " + i;\n        case CardPayment(var token, var amount) -> "карта " + token + " на " + amount;\n        default -> "другое: " + value.getClass().getSimpleName();\n    };\n}' },
                { type: 'p', text: 'Null-safety — отдельная тема. В Spring Framework 7 и Spring Boot 4 используется JSpecify: пакет или класс помечают `@NullMarked`, а конкретные nullable-значения — `@Nullable`. Это контракт для статического анализа и инструментов, а не автоматическая проверка во время выполнения: аннотация не бросит исключение, если вы передали `null`. На границах API валидируйте вход через Bean Validation, в домене используйте `Objects.requireNonNull` в конструкторах, а для «отсутствия результата» возвращайте `Optional<T>` только там, где это семантически уместно. Не используйте `Optional` как тип поля сущности или параметр метода: это усложняет сериализацию и JPA-маппинг, а вызывающий код всё равно вынужден с ним возиться.' },
                { type: 'list', items: ['`Optional` — для возвращаемого значения, когда результата может не быть; не для полей и не для коллекций (пустая коллекция уже выражает отсутствие).', 'Не возвращайте `null` вместо пустой коллекции или пустого `Optional`.', '`@Nullable`/`@NullMarked` помогают анализатору, но не заменяют валидацию входа.', '`case null` в switch — явный способ обработать отсутствие значения; не прячьте его в `default`.', '`var` — локальный вывод типа, а не динамическая типизация: тип фиксируется компилятором.'] },
                { type: 'note', text: 'Смешивать `@Nullable` из разных пакетов (`org.jspecify`, `org.springframework.lang`, `jakarta.annotation`) — плохая идея: инструменты могут не понять контракт. В новом коде Spring Boot 4 ориентируйтесь на JSpecify и проверяйте, какие аннотации уже использует ваша кодовая база.' },
              ],
            },
            {
              id: 'java-l3-s4',
              title: 'Современный Java в проекте: var, switch, Sequenced Collections',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`var` сокращает объявление локальной переменной, когда тип очевиден из правой части: `var order = repository.findById(id).orElseThrow();`. Он не работает для полей, параметров и возвращаемых типов, не делает язык динамическим и не должен скрывать важный тип (`var result = service.process(...)` без понимания, что вернулось, ухудшает читаемость). Switch-выражения возвращают значение, используют стрелки `->` и не проваливаются; если ветка содержит несколько операторов, результат задаётся через `yield`. Text blocks удобны для JSON/SQL, а `formatted` подставляет значения. Неизменяемые фабрики `List.of`, `Set.of`, `Map.of` создают коллекции, которые нельзя изменять; для копии изменяемой коллекции используйте `List.copyOf`.' },
                { type: 'code', lang: 'java', caption: 'Switch-выражение и Sequenced Collection', code: 'int days = switch (month) {\n    case JANUARY, MARCH, MAY, JULY, AUGUST, OCTOBER, DECEMBER -> 31;\n    case FEBRUARY -> 28;\n    case APRIL, JUNE, SEPTEMBER, NOVEMBER -> 30;\n};\n\nList<String> names = new ArrayList<>(List.of("Анна", "Борис", "Вера"));\nSystem.out.println(names.getFirst()); // Анна\nSystem.out.println(names.getLast());  // Вера\nnames.addFirst("Глеб");\nfor (String name : names.reversed()) {\n    System.out.println(name);\n}' },
                { type: 'p', text: 'Java 21 добавила `SequencedCollection`/`SequencedSet`/`SequencedMap`: у `List`, `Deque`, `LinkedHashSet` и `LinkedHashMap` появились единые операции с началом и концом (`getFirst`, `addFirst`, `reversed`, `firstEntry`, `pollLastEntry`). Это уменьшает зоопарк обходных путей и делает намерение явным. Unnamed variables `_` (Java 22) позволяют игнорировать ненужный параметр в лямбдах и паттернах, а compact source files и instance main methods (Java 25) упрощают короткие скрипты и обучение, но Spring Boot приложение по-прежнему стартует из обычного класса с `main`. Не тащите preview-синтаксис в командный проект: это усложняет сборку, IDE и совместимость с библиотеками.' },
                { type: 'table', head: ['Возможность', 'Статус', 'Практический совет'], rows: [['Records, sealed, switch-patterns, record patterns', 'Final с Java 21', 'Базовый современный стиль для DTO и доменных алгебраических типов'], ['Unnamed variables `_`', 'Final с Java 22', 'Удобно для неиспользуемых параметров; не злоупотребляйте'], ['Sequenced Collections', 'Final с Java 21', 'Единый API для порядка элементов; проверьте поддержку в библиотеках'], ['Compact source files, instance main', 'Final с Java 25', 'Скрипты и обучение; не основной стиль Spring-приложения'], ['Primitive patterns, AOT-кэш классов', 'Preview в Java 25', 'Не использовать в production без отдельной стратегии'], ['Virtual threads', 'Final с Java 21', 'Основной инструмент для блокирующего I/O; подробности в модуле 4']] },
                { type: 'note', text: 'Выбирайте LTS-версию JDK (21 или 25) и фиксируйте её toolchain. Spring Boot 4.x поддерживает Java 17+, но библиотеки и ваши собственные решения могут иметь разные минимальные версии — проверяйте матрицу совместимости, а не только версию фреймворка.' },
              ],
            },
            {
              id: 'java-l3-s5',
              title: 'Перепишите расчёт через sealed и switch',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Дан sealed-интерфейс `Shape` с record-вариантами `Circle` и `Rect`. Перепишите метод `area` через pattern matching в `switch`, без `instanceof` и без явных приведений типов.',
                starterCode: 'sealed interface Shape permits Circle, Rect {}\nrecord Circle(double radius) implements Shape {}\nrecord Rect(double width, double height) implements Shape {}\n\ndouble area(Shape shape) {\n    if (shape instanceof Circle c) return Math.PI * c.radius() * c.radius();\n    if (shape instanceof Rect r) return r.width() * r.height();\n    throw new IllegalArgumentException("Неизвестная фигура");\n}',
                placeholder: 'return switch (shape) {\n    case Circle(double radius) -> Math.PI * radius * radius;\n    case Rect(double width, double height) -> width * height;\n};',
                mustInclude: [{ pattern: 'switch\\s*\\(\\s*shape\\s*\\)', message: 'Нужен switch по параметру shape.' }, { pattern: 'case\\s+Circle\\s*\\(', message: 'Распакуйте Circle через record pattern.' }, { pattern: 'case\\s+Rect\\s*\\(', message: 'Распакуйте Rect через record pattern.' }],
                mustNotInclude: [{ pattern: 'instanceof', message: 'В решении не должно быть instanceof: используйте pattern matching в switch.' }, { pattern: 'throw\\s+new\\s+IllegalArgumentException', message: 'Для sealed-иерархии switch должен быть исчерпывающим и не требовать default/throw.' }],
                explanation: 'Компилятор знает, что у `Shape` только два разрешённых варианта, поэтому `switch` без `default` исчерпывающий. Record patterns сразу дают доступ к компонентам. Если позже добавить третий вариант, этот метод перестанет компилироваться — вы не забудете обновить обработку.',
              },
            },
          ],
        },
        {
          id: 'java-l4',
          title: 'Сборка, JVM-флаги и диагностика в production',
          minutes: 35,
          steps: [
            {
              id: 'java-l4-s1',
              title: 'Maven, Gradle и воспроизводимая сборка',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Сборка — часть production-контракта. Зафиксируйте Maven Wrapper или Gradle Wrapper в репозитории, укажите toolchain JDK в `pom.xml`/`build.gradle`, не полагайтесь на JDK, выбранный в IDE. Зависимости объявляйте через BOM Spring Boot, а не с произвольными версиями: BOM выравнивает совместимые версии Jackson, Hibernate, Spring Framework и тестовых библиотек. Транзитивные зависимости могут конфликтовать: Maven разрешает конфликт по принципу «ближайшая к корню», Gradle — по принципу «более новая». Поэтому после изменения зависимостей смотрите `dependency:tree`/`dependencies`, а для поиска неиспользуемых зависимостей — `dependency:analyze`. Плагин `spring-boot-maven-plugin` переупаковывает JAR в executable и добавляет launcher.' },
                { type: 'code', lang: 'bash', caption: 'Проверка дерева зависимостей и сборка', code: './mvnw -q dependency:tree -Dincludes=org.springframework.boot\n./mvnw -q -DskipTests package\n./mvnw -q verify\njava -jar target/orders-1.0.0.jar' },
                { type: 'p', text: 'Spring Boot 4 сделал модульность заметнее: основные функции разнесены по отдельным модулям и стартерам, а тестовые срезы получили собственные стартеры. Для MVC-приложения базовый набор — `spring-boot-starter-webmvc`, при необходимости `spring-boot-starter-validation`, `spring-boot-starter-data-jpa`, `spring-boot-starter-security`, `spring-boot-starter-actuator`. Для тестов контроллеров может понадобиться `spring-boot-starter-webmvc-test`, для тестов JPA — `spring-boot-starter-data-jpa-test`; общий `spring-boot-starter-test` даёт JUnit, AssertJ, Mockito и Spring Test. Проверяйте актуальные имена стартеров для своей версии 4.x: модульность — не косметика, а способ не тянуть в runtime тестовые и необязательные зависимости.' },
                { type: 'note', text: 'Не коммитьте локальный Maven/Gradle-репозиторий и не собирайте production-артефакт «руками из IDE». Если сборка зависит от машины разработчика, инцидент в CI или на стенде станет вопросом «а у кого как»; артефакт должен воспроизводимо получаться из чистого checkout одной командой.' },
              ],
            },
            {
              id: 'java-l4-s2',
              title: 'JVM-флаги и лимиты контейнера',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Современная JVM умеет читать лимиты cgroup, поэтому `Runtime.availableProcessors()` и размер heap по умолчанию учитывают контейнер, а не физический хост. `-XX:MaxRAMPercentage=75` задаёт верхнюю границу heap как долю доступной памяти, но эта граница не равна фактическому потреблению процесса: остаются Metaspace, code cache, direct buffers, стеки потоков, нативные библиотеки. Если задан `-Xmx`, процентные флаги для heap уже не применяются. Для контейнера с лимитом 1 GiB не стоит выделять 90% под heap: риск OOMKilled из-за нативной памяти выше, чем польза от лишних объектов. Для приложения с большим Metaspace или JNI-библиотеками запас должен быть больше.' },
                { type: 'code', lang: 'bash', caption: 'Запуск с лимитом памяти и диагностикой OOM', code: 'docker run --rm --memory=2g -p 8080:8080 \\\n  -e JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError -XX:HeapDumpPath=/dumps" \\\n  -v /var/dumps:/dumps \\\n  registry.example/orders:1.4.0\n\njava -XX:+PrintFlagsFinal -version | grep -E "MaxHeapSize|UseG1GC|UseZGC"' },
                { type: 'p', text: '`-XX:+ExitOnOutOfMemoryError` заставляет процесс завершиться при `OutOfMemoryError` heap, чтобы оркестратор перезапустил его и не оставил «полуживой» сервис. Heap dump полезен для расследования, но может содержать персональные данные и секреты, поэтому том для дампов должен быть защищён, а сам дамп — удаляться по политике. GC выбирайте по профилю нагрузки: G1 — разумная отправная точка для большинства сервисов; ZGC (поколенческий) — если критичны длинные паузы и heap большой; Serial/Parallel — для небольших короткоживущих процессов. `-Xlog:gc*` включайте с ротацией и не в `stdout` на постоянной основе без необходимости. В JDK 25 Compact Object Headers (JEP 519) может заметно снизить потребление heap; проверьте выигрыш на своём профиле и совместимость с инструментами.' },
                { type: 'table', head: ['Флаг', 'Назначение', 'Осторожность'], rows: [['-XX:MaxRAMPercentage=75', 'Верхняя граница heap от доступной памяти', 'Оставьте запас на Metaspace, native и code cache'], ['-XX:+ExitOnOutOfMemoryError', 'Завершение при OOM heap', 'Оркестратор должен перезапускать под; иначе сервис останется недоступен'], ['-XX:HeapDumpPath=/dumps', 'Куда сохранить heap dump', 'Дампы содержат чувствительные данные; ограничьте доступ'], ['-Xlog:gc*:file=/var/log/gc.log:time,uptime:filecount=5,filesize=20M', 'Ротация GC-логов', 'Не забивайте диск и не пишите в read-only filesystem'], ['-XX:+UseZGC -XX:+ZGenerational', 'Низкие паузы для больших heap', 'Проверьте throughput и потребление памяти на нагрузке'], ['-XX:ActiveProcessorCount=N', 'Явно задать число CPU для JVM', 'Нужен редко; может скрыть неверные лимиты']] },
                { type: 'note', text: 'Лимит памяти в Kubernetes и `-Xmx` — разные вещи. Если под убит по OOMKilled, а в логах нет `OutOfMemoryError`, ищите нативную память, потоки, direct buffers и Metaspace, а не только heap. Снимайте RSS и NMT, прежде чем менять флаги.' },
              ],
            },
            {
              id: 'java-l4-s3',
              title: 'Диагностика: JFR, heap dump, thread dump',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Расследование начинается с симптома и гипотезы, а не с «давайте попробуем флаг». Высокая задержка при низком CPU часто означает ожидание: БД, внешний HTTP, пул соединений, блокировку или остановку GC. Высокий CPU при низкой задержке может быть нормальной утилизацией, а может — busy-loop или избыточной сериализацией. OOM heap требует heap dump и dominator tree; OOM Metaspace — анализа загрузки классов и генерации прокси; OOM в контейнере без Java-OOM — анализа нативной памяти и лимитов. JFR даёт низконакладную запись событий (CPU, allocation, GC, блокировки, virtual thread pinning), thread dump показывает стеки на момент снимка, heap dump — кто удерживает объекты.' },
                { type: 'code', lang: 'bash', caption: 'Снимки для расследования', code: 'jcmd 12345 JFR.start name=incident settings=profile duration=120s filename=/tmp/incident.jfr\njcmd 12345 Thread.print -l > /tmp/threads.txt\njcmd 12345 GC.class_histogram > /tmp/histogram.txt\njcmd 12345 GC.heap_dump /tmp/heap.hprof\njcmd 12345 Thread.dump_to_file -format=json /tmp/threads.json\njfr view gc-pauses /tmp/incident.jfr' },
                { type: 'p', text: 'Для heap dump используйте анализ dominator tree и пути от GC roots: ищите не «много объектов», а удерживающую ссылку. Типичные причины утечки — статический кэш без границ и TTL, слушатели, которые не отписываются, `ThreadLocal` в пуле потоков, незакрытые соединения/потоки, растущие очереди. Thread dump полезен для deadlock (JVM покажет его в `Thread.print`), исчерпания пула и зависших вызовов. Для виртуальных потоков обычный thread dump менее нагляден: используйте `jcmd Thread.dump_to_file` и JFR-события, а для pinning — событие `jdk.VirtualThreadPinned`; начиная с Java 24 (JEP 491) блокировки `synchronized` больше не привязывают виртуальные потоки, но нативные вызовы могут.' },
                { type: 'list', items: ['Сначала определите, растёт ли потребление после прогрева и что именно растёт.', 'Для CPU-профиля снимите JFR под реалистичной нагрузкой, а не в простое.', 'Для утечки heap делайте dump после роста, но до OOMKilled, если возможно.', 'Для зависаний снимите thread dump несколько раз с интервалом и сравните стеки.', 'Проверяйте внешние зависимости: медленный SQL или HTTP-вызов выглядит как «тормозит Java».', 'Фиксируйте версию JVM и флаги в отчёте об инциденте: поведение JIT и GC зависит от них.'] },
                { type: 'note', text: 'Инструменты диагностики тоже потребляют ресурсы: heap dump может остановить мир на секунды, JFR с профилем — добавить накладные расходы. В production включайте запись на время, а не «навсегда», и предупреждайте о влиянии на latency.' },
              ],
            },
            {
              id: 'java-l4-s4',
              title: 'От JAR до контейнера: надёжный запуск',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Executable JAR запускается командой `java -jar`, читает конфигурацию из `application.yml`, переменных окружения и аргументов командной строки. В контейнере приложение должно быть stateless: не хранить сессии и файлы на локальном диске пода, писать логи в stdout/stderr, получать конфигурацию извне. Образ собирайте многоступенчато или через Buildpacks: на этапе сборки нужен JDK и зависимости, в runtime — только JRE и артефакт. Запускайте от непривилегированного пользователя, не копируйте `.git`, тесты и секреты в образ, фиксируйте базовый образ и обновляйте его по графику. Для Spring Boot layered JAR можно извлекать слои в Dockerfile и кэшировать слой зависимостей отдельно от кода.' },
                { type: 'code', lang: 'dockerfile', caption: 'Минимальный runtime-образ', code: 'FROM eclipse-temurin:25-jre AS runtime\nWORKDIR /app\nRUN useradd --system --uid 10001 --create-home app\nCOPY --chown=app:app build/libs/orders.jar app.jar\nUSER app\nEXPOSE 8080\nENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:+ExitOnOutOfMemoryError", "-jar", "app.jar"]' },
                { type: 'p', text: 'Проверка здоровья контейнера должна использовать Actuator, а не TCP-порт: приложение может слушать порт, но не быть готовым обслуживать запросы (не завершены миграции, не поднялся пул). Readiness определяет, пускать ли трафик, liveness — нужно ли перезапускать процесс; liveness не должен зависеть от БД, иначе её временная недоступность вызовет лавину перезапусков. Graceful shutdown даёт время завершить in-flight запросы: `server.shutdown=graceful` и достаточный `spring.lifecycle.timeout-per-shutdown-phase`; в Kubernetes добавьте `preStop` и `terminationGracePeriodSeconds` с запасом. Для native image проверьте отражение, ресурсы, сериализацию и реальный профиль нагрузки: быстрый старт не гарантирует низкий p99.' },
                { type: 'note', text: 'Не публикуйте Actuator целиком в интернет. `heapdump`, `env`, `configprops`, `threaddump` содержат чувствительные данные; выносите management-порт во внутреннюю сеть и защищайте его аутентификацией. Внешний healthcheck должен проверять именно readiness/liveness, а не корень приложения.' },
              ],
            },
            {
              id: 'java-l4-s5',
              title: 'Рассчитайте heap для контейнера',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Контейнеру выделено 2 GiB памяти. JVM запущена с `-XX:MaxRAMPercentage=75.0` и без `-Xmx`. Какой примерно верхний предел heap в MiB она установит?',
                correct: 1536,
                tolerance: 1,
                placeholder: 'Число в MiB',
                explanation: '2 GiB = 2048 MiB; 75% от 2048 = 1536 MiB. Это верхняя граница heap, а не фактическое потребление процесса: Metaspace, code cache, direct buffers, стеки потоков и нативные библиотеки требуют отдельного запаса. Поэтому 75% — разумная отправная точка, а не универсальная формула.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'java-m2',
      title: 'ООП, интерфейсы и generics',
      lessons: [
        {
          id: 'java-l5',
          title: 'Инварианты, композиция и неизменяемые объекты',
          minutes: 30,
          steps: [
            {
              id: 'java-l5-s1',
              title: 'Инкапсуляция и инварианты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Инкапсуляция — это не только приватные поля и геттеры, а прежде всего защита инвариантов: правил, которые должны быть истинны для любого корректного состояния объекта. Если заказ можно подтвердить только из состояния `NEW`, это правило должно жить в самом заказе или в доменном сервисе, а не в контроллере и не в надежде, что клиент вызовет методы в правильном порядке. Методы меняют состояние осмысленными переходами (`confirm`, `ship`, `cancel`), проверяют предусловия и бросают исключение при нарушении. Такой объект труднее привести в некорректное состояние, а ошибки обнаруживаются рядом с причиной, а не через несколько слоёв и запросов.' },
                { type: 'code', lang: 'java', caption: 'Заказ защищает переход состояния', code: 'public final class Order {\n    private final OrderId id;\n    private final List<OrderLine> lines;\n    private OrderStatus status = OrderStatus.NEW;\n\n    public Order(OrderId id, List<OrderLine> lines) {\n        this.id = Objects.requireNonNull(id, "id");\n        Objects.requireNonNull(lines, "lines");\n        this.lines = List.copyOf(lines);\n        if (this.lines.isEmpty()) {\n            throw new IllegalArgumentException("Заказ не может быть пустым");\n        }\n    }\n\n    public void confirm() {\n        if (status != OrderStatus.NEW) {\n            throw new IllegalStateException("Подтвердить можно только новый заказ");\n        }\n        status = OrderStatus.CONFIRMED;\n    }\n\n    public void cancel() {\n        if (status == OrderStatus.SHIPPED) {\n            throw new IllegalStateException("Отгруженный заказ нельзя отменить");\n        }\n        status = OrderStatus.CANCELLED;\n    }\n\n    public List<OrderLine> lines() { return lines; }\n    public OrderStatus status() { return status; }\n}' },
                { type: 'mermaid', caption: 'Разрешённые переходы состояния заказа', code: `stateDiagram-v2
  [*] --> NEW
  NEW --> CONFIRMED: confirm()
  NEW --> CANCELLED: cancel()
  CONFIRMED --> SHIPPED: ship()
  CONFIRMED --> CANCELLED: cancel()
  SHIPPED --> [*]
  CANCELLED --> [*]` },
                { type: 'p', text: 'Для нарушения предусловия аргумента используйте `IllegalArgumentException`, для недопустимого состояния — `IllegalStateException`; не бросайте общий `RuntimeException` без смысла. Не отдавайте изменяемые внутренние коллекции: `List.copyOf` в конструкторе и возврат уже неизменяемого списка защищают от внешней мутации. Если объект должен изменяться, делайте это через методы, которые поддерживают инвариант, а не через публичные сеттеры «на все поля». JPA-сущности — исключение: Hibernate требует изменяемый класс с конструктором без аргументов, поэтому доменные правила в них часто живут в методах, а не в `final`-полях; не смешивайте entity и неизменяемый value object в одном типе.' },
                { type: 'note', text: 'Инвариант, который проверяется только в контроллере, перестаёт существовать, как только появляется второй вход: очередь, scheduled job, миграция, внутренний вызов. Проверяйте правило в домене и дублируйте ограничением БД там, где это критично для целостности.' },
              ],
            },
            {
              id: 'java-l5-s2',
              title: 'Композиция против наследования',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Наследование жёстко связывает подкласс с реализацией базового класса. Изменение базового метода может сломать подкласс, даже если его код не менялся (fragile base class problem). Классический пример нарушения принципа подстановки Лисков: `Square extends Rectangle`, где `setWidth` у квадрата меняет и высоту, ломая ожидания кода, работающего с прямоугольником. Композиция вместо наследования означает: объект получает зависимость через конструктор и делегирует ей работу, а его поведение можно заменить в тесте и конфигурации. Наследование оставляйте для случаев, когда есть настоящая связь «является» с гарантированной подстановкой, базовый класс спроектирован для расширения и имеет осмысленные защищённые точки расширения. В современном Java чаще выбирают `final`-классы, интерфейсы и композицию.' },
                { type: 'code', lang: 'java', caption: 'Композиция зависимостей вместо наследования', code: 'public interface DiscountPolicy {\n    Money discountFor(Order order);\n}\n\npublic final class CheckoutService {\n    private final DiscountPolicy discountPolicy;\n\n    public CheckoutService(DiscountPolicy discountPolicy) {\n        this.discountPolicy = Objects.requireNonNull(discountPolicy);\n    }\n\n    public Money total(Order order) {\n        return order.subtotal().minus(discountPolicy.discountFor(order));\n    }\n}\n\n// В тесте подставляем предсказуемую реализацию.\nCheckoutService service = new CheckoutService(order -> Money.zero(order.currency()));' },
                { type: 'table', head: ['Критерий', 'Наследование', 'Композиция'], rows: [['Связь', 'Сильная, на уровне реализации', 'Слабая, через контракт зависимости'], ['Повторное использование', 'Через базовый класс и защищённые методы', 'Через делегирование и внедрение'], ['Тестируемость', 'Нужно учитывать поведение базового класса', 'Легко подменить зависимость'], ['Эволюция', 'Изменение базового класса может сломать потомков', 'Меняется только контракт зависимости'], ['Когда уместно', 'Стабильная иерархия с реальным «is-a» и точками расширения', 'По умолчанию для бизнес-логики и интеграций'], ['Опасность', 'Хрупкий базовый класс, нарушение LSP', 'Слишком много мелких обёрток без пользы']] },
                { type: 'p', text: 'Проверка на LSP проста: если клиентский код работает с базовым типом, любой подтип должен принимать те же входы, не ужесточать предусловия, не ослаблять постусловия и не бросать неожиданные исключения. Подтип не должен игнорировать вызовы или бросать `UnsupportedOperationException` для методов, которые обещает базовый контракт. На практике это ещё один аргумент против наследования от конкретных классов с частичной реализацией: интерфейс с явным контрактом и композиция оставляют меньше места для сюрпризов. Если базовый класс содержит изменяемое состояние, подкласс легко нарушает инварианты — ещё одна причина предпочитать `final` и делегирование.' },
                { type: 'note', text: '«Наследование — не способ переиспользовать код». Если вам нужны только несколько методов родителя, вынесите их в отдельный компонент или утилиту и используйте композицию. Переиспользование через наследование почти всегда дороже сопровождения.' },
              ],
            },
            {
              id: 'java-l5-s3',
              title: 'Value objects и защита состояния',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Value object — небольшой неизменяемый тип, равенство которого определяется значением, а не идентификатором. `Email`, `OrderId`, `Money`, `CustomerNumber` выражают предметную область лучше, чем `String` или `long`: компилятор не перепутает `CustomerId` и `OrderId`, а конструктор может гарантировать формат и нормализацию. Валидация в компактном конструкторе record означает, что некорректный объект просто нельзя создать. Фабричные методы с говорящими именами (`Email.of`, `OrderId.next`) делают намерение явным и позволяют позже изменить способ создания, не ломая вызывающий код. Не превращайте value object в «ещё один слой DTO»: он полезен, когда действительно несёт правило или защищает от путаницы типов.' },
                { type: 'code', lang: 'java', caption: 'Email нормализуется и проверяется при создании', code: 'public record Email(String value) {\n    private static final Pattern FORMAT =\n        Pattern.compile("^[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+$");\n\n    public Email {\n        value = Objects.requireNonNull(value, "email").strip().toLowerCase(Locale.ROOT);\n        if (!FORMAT.matcher(value).matches()) {\n            throw new IllegalArgumentException("Некорректный email");\n        }\n    }\n}\n\npublic record OrderId(long value) {\n    public OrderId {\n        if (value <= 0) throw new IllegalArgumentException("OrderId должен быть положительным");\n    }\n}' },
                { type: 'p', text: 'Неизменяемость должна быть настоящей. Если компонент record — `ArrayList`, защитная копия в конструкторе защищает только от внешней ссылки, но не от изменений через полученный аксессор; поэтому возвращайте неизменяемое представление и не храните ссылку на изменяемый объект, переданный снаружи. Для массивов копируйте их при создании и при возврате (`clone`), для дат используйте `java.time`, для коллекций — `List.copyOf`/`Map.copyOf`. Если значение приходит из БД или внешнего API, нормализуйте его один раз на границе, а дальше работайте с уже валидным объектом. Исключения из конструктора должны быть понятными: сообщение содержит имя поля и причину, но не чувствительное значение.' },
                { type: 'note', text: 'Валидация в конструкторе не заменяет проверку прав и валидацию API-входа: она защищает инвариант типа, но не отвечает на вопрос «можно ли этому пользователю создавать такой заказ». Не смешивайте эти ответственности.' },
              ],
            },
            {
              id: 'java-l5-s4',
              title: 'Builder, фабрики и читаемые API',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда у объекта много необязательных параметров, конструктор превращается в последовательность непонятных аргументов одного типа. Builder решает эту проблему: вызовы `customer(...).line(...).coupon(...)` читаются как описание намерения, а `build()` собирает и валидирует результат. Но builder не должен становиться вторым способом хранить изменяемое состояние домена: после `build()` результат неизменяем, а сам builder используется только при создании. Если параметров два-три, обычно достаточно record с компактным конструктором и фабричных методов; builder для каждого класса — лишний код и лишние точки отказа. В Lombok `@Builder` на сущностях и записях может скрывать обязательность полей и создавать объекты в обход инвариантов, поэтому проверяйте итоговый контракт.' },
                { type: 'code', lang: 'java', caption: 'Builder для команды с необязательными полями', code: 'public record CreateOrderCommand(String customerId, List<OrderLine> lines,\n                                 String couponCode, String comment) {\n    public CreateOrderCommand {\n        if (customerId == null || customerId.isBlank()) {\n            throw new IllegalArgumentException("customerId обязателен");\n        }\n        lines = List.copyOf(lines);\n        if (lines.isEmpty()) throw new IllegalArgumentException("Нужна хотя бы одна позиция");\n    }\n\n    public static Builder builder() { return new Builder(); }\n\n    public static final class Builder {\n        private String customerId;\n        private final List<OrderLine> lines = new ArrayList<>();\n        private String couponCode;\n        private String comment;\n\n        public Builder customer(String id) { this.customerId = id; return this; }\n        public Builder line(OrderLine line) { this.lines.add(line); return this; }\n        public Builder coupon(String code) { this.couponCode = code; return this; }\n        public Builder comment(String text) { this.comment = text; return this; }\n        public CreateOrderCommand build() {\n            return new CreateOrderCommand(customerId, lines, couponCode, comment);\n        }\n    }\n}' },
                { type: 'p', text: 'Читаемость API повышают и другие приёмы: enum вместо `boolean`-флагов, отдельные типы для единиц измерения, именованные фабрики, отсутствие «магических» строк, маленькие параметры-объекты. Публичный API проектируйте с оглядкой на эволюцию: добавление необязательного поля в record ломает канонический конструктор, поэтому для внешних контрактов используйте DTO с явной версией или builder, а для внутренних — осознанно обновляйте все вызовы. Не делайте методы «универсальными» с десятком параметров и булевых флагов: такой вызов невозможно прочитать без документации, а изменение поведения легко пропустить. Если метод принимает `null` как «значение по умолчанию», замените это перегрузкой или `Optional`/явным enum.' },
                { type: 'list', items: ['Builder — когда параметров много и часть необязательна; иначе record/конструктор.', 'Валидируйте в `build()` и в компактном конструкторе, а не только в сеттерах builder-а.', 'Не переиспользуйте builder после `build()`: это приведёт к неожиданному разделяемому состоянию.', 'Именованные фабрики и enum вместо boolean-флагов делают вызов самодокументируемым.', 'Публичные DTO и команды не должны требовать знания внутренних сущностей JPA.'] },
                { type: 'note', text: 'Builder не является обязательным атрибутом «хорошего кода». Если он добавляет 60 строк ради трёх полей, читаемость не улучшилась, а стоимость сопровождения выросла.' },
              ],
            },
            {
              id: 'java-l5-s5',
              title: 'Защита инварианта заказа',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой вариант лучше всего защищает инвариант «подтвердить заказ можно только из состояния NEW»?',
                options: [{ id: 'a', text: 'Публичный `setStatus(OrderStatus)` и проверка перехода в контроллере' }, { id: 'b', text: 'Приватное поле статуса, методы `confirm()`/`cancel()` с проверкой перехода, неизменяемый список позиций' }, { id: 'c', text: 'Аннотация `@NotNull` над полем статуса' }, { id: 'd', text: 'Проверка статуса только в `@Valid` DTO запроса' }],
                correct: ['b'],
                explanation: 'Инвариант должен быть внутри объекта, который им владеет. Сеттер и проверка в контроллере обходятся любым другим входом; `@NotNull` гарантирует лишь наличие значения, а не допустимость перехода. Методы перехода и неизменяемая коллекция не дают привести заказ в некорректное состояние.',
              },
            },
          ],
        },
        {
          id: 'java-l6',
          title: 'Интерфейсы, полиморфизм и функциональные контракты',
          minutes: 30,
          steps: [
            {
              id: 'java-l6-s1',
              title: 'Интерфейсы как порты и контракты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Интерфейс описывает возможность или контракт, не привязываясь к реализации. В backend-коде интерфейсы особенно полезны на границах: `PaymentGateway` отделяет домен от внешнего провайдера, `OrderRepository` — от способа хранения, `Clock` — от системного времени. Это одновременно граница зависимости (домен не знает о деталях инфраструктуры) и шов для тестирования: в unit-тесте можно подставить предсказуемую реализацию без Spring и сети. Интерфейс не стоит создавать автоматически для каждого класса: если реализация одна, не имеет внешних границ и вряд ли будет заменена, интерфейс добавляет косвенность без пользы. Правило простое: интерфейс оправдан, когда есть реальная граница, несколько реализаций или потребность изолировать зависимость в тестах.' },
                { type: 'code', lang: 'java', caption: 'Порт платёжного шлюза и явный результат', code: 'public interface PaymentGateway {\n    PaymentResult charge(PaymentRequest request);\n}\n\npublic record PaymentRequest(OrderId orderId, Money amount, CardToken token) {}\n\npublic sealed interface PaymentResult permits Approved, Declined {}\npublic record Approved(String providerId) implements PaymentResult {}\npublic record Declined(String code, String message) implements PaymentResult {}' },
                { type: 'p', text: 'Java позволяет добавлять в интерфейс `default`-методы, статические методы и приватные методы-помощники. `default`-метод помогает эволюционировать контракт, не ломая существующих реализаций, но не должен превращаться в скрытую бизнес-логику, о которой не знают реализации. Если два интерфейса дают одинаковый `default`-метод, класс обязан переопределить его, иначе компилятор сообщит о конфликте. Статические методы интерфейса — хорошее место для фабрик и утилит, приватные — для общей логики `default`-методов. `@FunctionalInterface` гарантирует, что у интерфейса ровно один абстрактный метод, и позволяет использовать лямбды. Маркерные интерфейсы без методов (кроме `Serializable`) сегодня чаще заменяют аннотациями или sealed-иерархиями.' },
                { type: 'p', text: 'Интерфейс и абстрактный класс решают разные задачи. Абстрактный класс может хранить состояние и давать частичную реализацию, но допускает только одно наследование; интерфейс — множественная реализация контракта без состояния (кроме статических полей-констант). В Spring бины часто внедряются по интерфейсу, а прокси для AOP создаётся либо через JDK dynamic proxy (для интерфейсов), либо через CGLIB (для классов). Это важно для `@Transactional`, `@Cacheable`, `@Async` и безопасности: прокси работает только при вызове через бин извне, а не через `this`. Интерфейс не спасёт от self-invocation — прокси не участвует во внутреннем вызове.' },
                { type: 'note', text: 'Не плодите интерфейсы «на будущее». Если у вас один класс и нет границы, начните с конкретного типа и `final`; выделите интерфейс, когда появится вторая реализация, внешняя зависимость или реальная потребность в тестовом шве. Это не догма, а способ не усложнять код заранее.' },
              ],
            },
            {
              id: 'java-l6-s2',
              title: 'Strategy и enum-диспетчеризация',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Паттерн Strategy выносит взаимозаменяемый алгоритм за общий интерфейс и позволяет выбирать реализацию в конфигурации или в зависимости от контекста. В Spring это обычно интерфейс с несколькими бинами и выбор по `@Qualifier`, по имени или по коллекции `List<DiscountPolicy>`. Strategy уместен, когда алгоритм действительно меняется и его нужно тестировать отдельно. Если же набор вариантов закрыт и известен компилятору (типы скидок, каналы уведомлений, состояния заказа), enum с абстрактным методом или sealed-иерархия с `switch` дают более компактный и проверяемый код: компилятор напомнит добавить обработку нового варианта.' },
                { type: 'mermaid', caption: 'Выбор стратегии через порт', code: `flowchart LR
  C["CheckoutService"] --> P["DiscountPolicy: порт"]
  P --> V["VipDiscountPolicy"]
  P --> N["NoDiscountPolicy"]
  C --> O["Order: домен"]
  P --> M["Money: value object"]` },
                { type: 'code', lang: 'java', caption: 'Enum с разным поведением для закрытого набора', code: 'public enum DiscountType {\n    PERCENT {\n        @Override\n        public BigDecimal apply(BigDecimal price, BigDecimal value) {\n            return price.multiply(value)\n                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);\n        }\n    },\n    FIXED {\n        @Override\n        public BigDecimal apply(BigDecimal price, BigDecimal value) {\n            return price.subtract(value).max(BigDecimal.ZERO);\n        }\n    };\n\n    public abstract BigDecimal apply(BigDecimal price, BigDecimal value);\n}' },
                { type: 'p', text: 'Выбор между полиморфизмом и `switch` зависит от того, что чаще меняется. Если добавляются новые типы, а операции стабильны, классический полиморфизм (Strategy, переопределение методов) удобнее: новый класс не требует правок существующих. Если типы закрыты, а операций много, sealed-иерархия с исчерпывающим `switch` даёт компактность и проверку полноты. Enum-диспетчеризация — частный случай закрытого набора с фиксированным поведением; она хороша для простых правил, но не стоит запихивать в enum зависимости от БД или HTTP. Для открытого набора каналов уведомлений лучше Strategy с внедрением зависимостей и реестром по ключу, для закрытого набора типов скидок — enum. Не смешивайте оба подхода в одном месте без причины.' },
                { type: 'note', text: 'Enum с абстрактным методом не может быть заменён новым значением из конфигурации. Если бизнес требует добавлять типы скидок без релиза, это уже не enum, а данные/стратегии, загружаемые извне; продумайте валидацию и версионирование таких правил.' },
              ],
            },
            {
              id: 'java-l6-s3',
              title: 'Функциональные интерфейсы и композиция',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Функциональный интерфейс — интерфейс с одним абстрактным методом. В `java.util.function` есть базовые формы: `Function<T,R>` преобразует значение, `Predicate<T>` возвращает `boolean`, `Supplier<T>` поставляет значение, `Consumer<T>` потребляет его, `BiFunction<T,U,R>` принимает два аргумента, `UnaryOperator<T>` — частный случай `Function<T,T>`. Для примитивов есть специализации (`IntFunction`, `ToLongFunction`, `IntPredicate`), которые избегают боксинга. Метод-ссылки (`Order::isPaid`, `this::send`, `ArrayList::new`) делают код короче, но не всегда читаемее: если ссылка ведёт в неочевидный метод, лучше лямбда или именованный метод. `Function.andThen`/`compose` и `Predicate.and/or/negate` позволяют собирать поведение из маленьких функций, но глубокая цепочка без имён превращается в нечитаемую «функциональную лапшу».' },
                { type: 'code', lang: 'java', caption: 'Композиция предикатов и преобразований', code: 'Predicate<Order> paid = Order::isPaid;\nPredicate<Order> large = order ->\n    order.total().compareTo(new BigDecimal("1000")) >= 0;\nPredicate<Order> expressEligible = paid.and(large);\n\nFunction<Order, String> number = Order::number;\nFunction<String, String> normalize = value -> value.strip().toUpperCase(Locale.ROOT);\nFunction<Order, String> displayNumber = number.andThen(normalize);' },
                { type: 'table', head: ['Интерфейс', 'Абстрактный метод', 'Типичное применение'], rows: [['Function<T,R>', 'R apply(T)', 'Преобразование DTO, маппинг, вычисление'], ['Predicate<T>', 'boolean test(T)', 'Фильтры, проверки правил'], ['Supplier<T>', 'T get()', 'Ленивое создание, фабрики, `orElseGet`'], ['Consumer<T>', 'void accept(T)', 'Побочные эффекты на границе: логирование, отправка'], ['BiFunction<T,U,R>', 'R apply(T,U)', 'Слияние двух значений, merge-функции'], ['UnaryOperator<T>', 'T apply(T)', 'Нормализация, преобразование того же типа']] },
                { type: 'p', text: 'Функциональные интерфейсы не поддерживают checked-исключения «из коробки»: лямбда для `Function` не может бросить проверяемое исключение. Не оборачивайте всё в `RuntimeException` вслепую — подумайте, является ли ошибка ожидаемой частью контракта. Если операция может бросить checked-исключение, определите собственный интерфейс (`@FunctionalInterface interface CheckedFunction<T,R> { R apply(T value) throws IOException; }`) и обработайте его на границе, либо используйте существующий тип, который уже объявляет исключение. Лямбды захватывают effectively final переменные; изменяемое состояние внутри лямбды — сигнал о побочном эффекте, который трудно тестировать и параллелить. В доменном API избегайте `Function<Order, Money>` без имени: именованный интерфейс `PriceCalculator` подскажет смысл и позволит добавить документацию/дефолтные методы.' },
                { type: 'note', text: '`Supplier` в `Optional.orElseGet` и в кэшах вычисляется лениво, а `orElse(expensive())` — всегда. Это классическая разница между eager и lazy API; проверяйте, когда вычисление дорогое или имеет побочный эффект.' },
              ],
            },
            {
              id: 'java-l6-s4',
              title: 'SOLID и границы backend-кода',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'SOLID — эвристика, а не цель. Single Responsibility означает, что у класса одна причина для изменения: `OrderController` не должен считать скидки и писать в БД. Open/Closed — поведение расширяется добавлением реализации, а не правкой коммутатора условий. Liskov Substitution — реализации контракта взаимозаменяемы. Interface Segregation — не заставляйте клиента зависеть от методов, которые он не использует. Dependency Inversion — домен зависит от абстракций (портов), а инфраструктура реализует их. В Spring это выражается в направлении зависимостей: контроллер → application service → домен/порты, а JPA-репозитории и HTTP-клиенты живут в инфраструктурном слое и подключаются через реализации портов.' },
                { type: 'mermaid', caption: 'Направление зависимостей в hexagonal-архитектуре', code: `flowchart LR
  HTTP["REST-контроллер"] --> APP["Application service"]
  APP --> DOMAIN["Домен и порты"]
  APP --> PORTS["Порты репозиториев и шлюзов"]
  JPA["JPA-репозиторий"] --> PORTS
  HTTPCLIENT["HTTP-клиент"] --> PORTS
  DB[("PostgreSQL")] --> JPA
  EXT["Внешний сервис"] --> HTTPCLIENT` },
                { type: 'code', lang: 'java', caption: 'Сервис зависит от портов, а не от деталей', code: '@Service\npublic final class OrderApplicationService {\n    private final OrderRepository orders;\n    private final PaymentGateway payments;\n\n    public OrderApplicationService(OrderRepository orders, PaymentGateway payments) {\n        this.orders = orders;\n        this.payments = payments;\n    }\n\n    @Transactional\n    public OrderId place(CreateOrderCommand command) {\n        Order order = Order.create(command);\n        orders.save(order);\n        return order.id();\n    }\n}' },
                { type: 'p', text: 'Границы полезно проверять автоматически. ArchUnit позволяет описать правила вида «контроллеры не зависят от JPA-репозиториев», «домен не зависит от Spring», «инфраструктурные классы не вызываются из домена» и запускать их в тестах. Это дешевле, чем надеяться на code review. Но не превращайте архитектуру в самоцель: для небольшого CRUD-сервиса из пяти классов полноценные порты и адаптеры могут быть избыточны. Выбирайте уровень абстракции по сложности домена и числу интеграций. Главное — не смешивать транспортные DTO, JPA-сущности и доменные объекты в одном классе: это создаёт связность, из-за которой любое изменение API или схемы БД тянет за собой всё.' },
                { type: 'note', text: 'На собеседовании недостаточно перечислить буквы SOLID. Приготовьте конкретный пример нарушения из своего опыта: что сломалось, как вы перестроили зависимости и как измерили результат. Абстрактные определения без примера звучат как заученный текст.' },
              ],
            },
            {
              id: 'java-l6-s5',
              title: 'Сопоставьте паттерн и его роль',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте паттерн и задачу, которую он решает в backend-коде.',
                pairs: [{ left: 'Strategy', right: 'Инкапсулирует взаимозаменяемый алгоритм, который выбирается через внедрение зависимости' }, { left: 'Adapter', right: 'Переводит внешний API в интерфейс, понятный домену' }, { left: 'Decorator', right: 'Добавляет поведение, оборачивая объект с тем же интерфейсом' }, { left: 'Facade', right: 'Даёт простой вход к сложной подсистеме' }, { left: 'Proxy', right: 'Контролирует доступ к объекту и может добавить ленивую загрузку или проверку прав' }],
                explanation: 'Все пять паттернов часто встречаются в Spring: Strategy — внедряемые политики, Adapter — обёртки внешних клиентов, Decorator — явные обёртки для метрик/ретраев, Facade — сервисный слой над подсистемой, Proxy — AOP-прокси для транзакций, кэша и безопасности.',
              },
            },
          ],
        },
        {
          id: 'java-l7',
          title: 'Generics: wildcards, стирание типов и типобезопасность',
          minutes: 35,
          steps: [
            {
              id: 'java-l7-s1',
              title: 'Параметры типов и ограничения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Generics позволяют описать класс или метод, работающий с разными типами, сохраняя проверку типов во время компиляции. Параметр типа можно ограничить: `<T extends Number>` разрешает только числа, `<T extends Comparable<T>>` — типы, сравнимые сами с собой. Множественное ограничение `<T extends Number & Comparable<T>>` требует, чтобы первым был класс (или интерфейс, если классов нет), а остальные — интерфейсами. Рекурсивные границы вроде `Enum<E extends Enum<E>>` и `Builder<T extends Builder<T>>` выглядят пугающе, но обеспечивают типобезопасные fluent-API. Статические поля и методы не могут использовать параметры типа класса, потому что параметр относится к конкретному экземпляру; для статических методов объявляйте свои параметры. Массивы generic-типов создавать нельзя (`new List<String>[10]`), так как это нарушило бы проверку типов из-за стирания.' },
                { type: 'code', lang: 'java', caption: 'Generic-страница и ограниченный метод', code: 'public record Page<T>(List<T> content, int page, int size, long totalElements) {\n    public Page {\n        content = List.copyOf(content);\n        if (page < 0 || size < 1 || size > 200) {\n            throw new IllegalArgumentException("Некорректные параметры страницы");\n        }\n    }\n\n    public int totalPages() {\n        return (int) Math.ceil((double) totalElements / size);\n    }\n\n    public <R> Page<R> map(Function<? super T, ? extends R> mapper) {\n        return new Page<>(content.stream().map(mapper).toList(), page, size, totalElements);\n    }\n}\n\nstatic <T extends Comparable<? super T>> T max(Collection<? extends T> values) {\n    return values.stream().max(Comparator.naturalOrder())\n                 .orElseThrow(() -> new IllegalArgumentException("Пустая коллекция"));\n}' },
                { type: 'p', text: 'Алмазный оператор `<>` выводит параметры из контекста: `List<Order> orders = new ArrayList<>()`. Сырой тип (`List` без параметра) отключает проверку типов и порождает unchecked-предупреждения; он остался для совместимости с legacy-кодом, но в новом коде недопустим. Аннотация `@SafeVarargs` на `final`/`static`/`private` методе с generic-varargs сообщает компилятору, что метод не сохраняет массив в коде, который мог бы увидеть его с другим типом, и подавляет предупреждение. `@SuppressWarnings("unchecked")` допустим только в узком месте, где вы доказали безопасность приведения (например, после проверки типа), и должен сопровождаться комментарием или тестом. Подавлять предупреждения по всему классу — значит потерять помощь компилятора там, где она особенно нужна.' },
                { type: 'note', text: 'Параметр типа — не шаблон C++ и не reified-тип: во время выполнения `List<String>` и `List<Integer>` — один класс. Все проверки generic-типов происходят во время компиляции, а вставленные компилятором `checkcast` могут бросить `ClassCastException` позже, если вы обошли систему типов сырым кодом.' },
              ],
            },
            {
              id: 'java-l7-s2',
              title: 'Wildcards и правило PECS',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Generic-типы инвариантны: `List<Integer>` не является подтипом `List<Number>`, хотя `Integer` — подтип `Number`. Это сделано ради типобезопасности: если бы `List<Integer>` можно было присвоить `List<Number>`, через вторую ссылку в список попал бы `Double`. Wildcards ослабляют инвариантность в контролируемом направлении. `List<? extends Number>` — производитель (producer): из него можно читать `Number`, но нельзя добавлять произвольный `Number` (кроме `null`), потому что реальный тип может быть `List<Integer>`. `List<? super Integer>` — потребитель (consumer): в него можно добавлять `Integer` (и его подтипы), но при чтении вы получите только `Object`. Отсюда правило PECS: Producer Extends, Consumer Super.' },
                { type: 'table', head: ['Запись', 'Можно читать', 'Можно добавлять', 'Типичный пример'], rows: [['List<? extends Number>', 'Number (и Object)', 'Только null', 'Источник, сумма, `sum(List<? extends Number>)`'], ['List<? super Integer>', 'Object', 'Integer и его подтипы', 'Получатель, `copy(dst, src)`'], ['List<?>', 'Object', 'Только null', 'Чтение без знания типа'], ['List<T>', 'T', 'T', 'Внутренний код, где тип известен'], ['Comparator<? super T>', '—', '—', 'Сортировка: компаратор должен уметь сравнивать T или его предка']] },
                { type: 'code', lang: 'java', caption: 'PECS в копировании и суммировании', code: 'static <T> void copy(List<? super T> target, List<? extends T> source) {\n    target.addAll(source);\n}\n\nstatic double sum(List<? extends Number> values) {\n    return values.stream().mapToDouble(Number::doubleValue).sum();\n}\n\nList<Integer> integers = new ArrayList<>(List.of(1, 2, 3));\nList<Number> numbers = new ArrayList<>();\ncopy(numbers, integers); // читаем Integer, пишем в List<Number>\nSystem.out.println(sum(integers));\n\nintegers.sort(Comparator.naturalOrder()); // Comparator<? super Integer>' },
                { type: 'p', text: 'Wildcards обычно ставят в параметрах методов, а не в возвращаемых типах. Возврат `List<? extends Number>` заставляет вызывающего мучиться с wildcard-ом; если метод возвращает конкретный `List<Number>`, это проще. Wildcard нельзя использовать как параметр типа класса (`class Box<? extends Number>` — недопустимо); для этого есть границы `<T extends Number>`. В параметрах `Comparator<? super T>` и `Function<? super T, ? extends R>` wildcard-ы дают гибкость: компаратор для `Number` можно применить к `Integer`, а функция, принимающая `Object`, — к `String`. Не пытайтесь «угадать» wildcard наугад: сформулируйте, читает метод из параметра или пишет в него, и примените PECS. Если параметр одновременно читается и пишется, обычно нужен точный `T`.' },
                { type: 'note', text: 'Любимый вопрос на собеседовании: почему `List<Integer>` нельзя передать в `List<Number>`? Ответ — из-за инвариантности и возможности записать `Double` через ссылку на `List<Number>`. А `List<Integer>` в `List<? extends Number>` передать можно, потому что запись через такую ссылку запрещена.' },
              ],
            },
            {
              id: 'java-l7-s3',
              title: 'Стирание типов, мосты и реальные ограничения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Компилятор реализует generics через стирание (type erasure): после проверки типов параметры заменяются на их границы (или `Object`), а в местах чтения вставляются `checkcast`. Поэтому в байткоде нет `List<String>` — есть `List`. Следствия: нельзя выполнить `instanceof List<String>` (только `instanceof List<?>` с предупреждением), нельзя создать `new T()`, нельзя создать массив `new T[]`, нельзя перегрузить методы, различающиеся только generic-параметрами (`m(List<String>)` и `m(List<Integer>)` имеют одинаковую erasure и не скомпилируются), generic-исключения запрещены. Для ковариантного возврата компилятор может сгенерировать bridge-метод, который вызывает переопределённый метод и приводит тип; это объясняет, почему в рефлексии иногда видны синтетические методы.' },
                { type: 'mermaid', caption: 'Стирание и проверка во время выполнения', code: `flowchart LR
  S["List<String> в исходнике"] --> E["Стирание: List"]
  E --> B["Байткод: List.add(Object)"]
  B --> R["Чтение: checkcast String"]
  R --> X["ClassCastException, если в список попал Integer"]` },
                { type: 'code', lang: 'java', caption: 'Сырой тип обходит проверку, а токен типа помогает прочитать generic', code: 'List<String> strings = new ArrayList<>();\nList raw = strings;\nraw.add(42);\nString value = strings.get(0); // ClassCastException во время выполнения\n\n// Проверяемая передача generic-типа через токен.\nstatic <T> T parse(String json, Class<T> type) {\n    return JsonSupport.read(json, type);\n}\n\n// Для коллекций нужен TypeReference/ParameterizedTypeReference.\nList<OrderDto> orders = JsonSupport.readList(json, new TypeReference<List<OrderDto>>() {});' },
                { type: 'p', text: 'На практике стирание обходится явными токенами типа: `Class<T>` для одного типа, `TypeReference` (Jackson) или `ParameterizedTypeReference` (Spring) для параметризованных коллекций, `ResolvableType` в инфраструктурном коде Spring, `GenericTypeResolver`. Аннотации на generic-параметрах (`List<@NotBlank String>`) сохраняются в метаданных и используются Bean Validation/Hibernate Validator для проверки элементов; это не то же самое, что runtime-тип элемента. Сериализация полиморфных типов требует явной информации о типе (например, `@JsonTypeInfo`), потому что после стирания `List<Shape>` не подскажет Jackson, какой конкретный класс создавать. Не включайте default typing для недоверенного JSON — это открывает путь к десериализационным атакам.' },
                { type: 'note', text: 'Сырой тип — это не «просто без предупреждения». Он отключает проверку на всём пути, и `ClassCastException` может возникнуть далеко от места ошибки. Если приходится работать с legacy-API, изолируйте сырой код в одном методе, проверяйте элементы и покрывайте тестом.' },
              ],
            },
            {
              id: 'java-l7-s4',
              title: 'Generics в Spring, JPA и HTTP-клиентах',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring активно использует generics в API. `JpaRepository<Order, Long>` даёт типизированные методы сохранения и поиска; `Page<Order>` и `Page.map` позволяют преобразовывать страницы в DTO; `ResponseEntity<List<OrderDto>>` фиксирует контракт ответа; `Specification<Order>` описывает критерии; `Converter<S, T>` и `GenericConverter` работают с типами. Внедрение `JpaRepository<Order, Long>` корректно, потому что Spring разрешает generic-типы бинов по метаданным; но сырой `JpaRepository` без параметров — путь к ошибкам. Для HTTP-клиентов `RestClient.exchange` принимает `ParameterizedTypeReference<List<OrderDto>>`, чтобы сохранить тип элементов после стирания; `body(List.class)` вернёт `List` без информации об элементах и потребует ручного приведения.' },
                { type: 'code', lang: 'java', caption: 'Типизированный HTTP-вызов и маппинг страницы', code: 'List<OrderDto> orders = restClient.get()\n    .uri("/orders?status={status}", status)\n    .retrieve()\n    .body(new ParameterizedTypeReference<List<OrderDto>>() {});\n\nPage<OrderDto> dtoPage = repository.findAll(pageable).map(OrderDto::from);\nResponseEntity<Page<OrderDto>> response = ResponseEntity.ok(dtoPage);' },
                { type: 'p', text: 'В DTO и контроллерах generics помогают не терять тип вложенных коллекций. `record PageResponse<T>(List<T> content, int page, int size, long totalElements)` — хороший контракт; но Bean Validation не проверяет элементы автоматически, если нет каскада. Для `List<@Valid OrderLineDto>` нужны аннотация `@Valid` на элементе и корректная поддержка container element constraints; для вложенных объектов — `@Valid` на поле/компоненте. Не используйте `Map<String, Object>` как «универсальный» DTO: он теряет контракт, плохо документируется и легко ломается при изменении. Если нужен динамический набор полей, выделите явную структуру или версионируемый JSON-объект с валидацией. Для generic-бинов с несколькими реализациями используйте `@Qualifier` или типизированные обёртки, а не приведение по имени.' },
                { type: 'note', text: '`Class<T>` не хранит параметры типа: `List<String>.class` не существует. Для коллекций используйте `TypeReference`/`ParameterizedTypeReference`, а для собственных generic-контейнеров — `Type`/`ResolvableType`. Это особенно важно в конфигурации и интеграциях, где тип известен только в рантайме.' },
              ],
            },
            {
              id: 'java-l7-s5',
              title: 'Напишите copy по PECS',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите generic-метод `copy` с параметрами `source` и `target`, который копирует элементы из источника в получатель. Используйте wildcards по правилу PECS и одну строку `target.addAll(source)` без циклов.',
                starterCode: 'static <T> void copy(List<T> source, List<T> target) {\n    target.addAll(source);\n}',
                placeholder: 'static <T> void copy(List<? extends T> source, List<? super T> target) {\n    target.addAll(source);\n}',
                mustInclude: [{ pattern: 'static\\s+<T>\\s+void\\s+copy\\s*\\(', message: 'Сохраните generic-метод с параметром типа T.' }, { pattern: 'List\\?\\s+extends\\s+T\\s*>\\s+source', message: 'Источник — producer, поэтому List<? extends T> source.' }, { pattern: 'List\\?\\s+super\\s+T\\s*>\\s+target', message: 'Получатель — consumer, поэтому List<? super T> target.' }, { pattern: 'target\\.addAll\\s*\\(\\s*source\\s*\\)', message: 'Скопируйте элементы через target.addAll(source).' }],
                mustNotInclude: [{ pattern: 'List<T>\\s+source', message: 'Источник с точным List<T> слишком узок: используйте extends.' }, { pattern: 'List<T>\\s+target', message: 'Получатель с точным List<T> слишком узок: используйте super.' }],
                explanation: 'Источник только читается, значит `? extends T`; получатель только принимает элементы, значит `? super T`. Тогда можно скопировать `List<Integer>` в `List<Number>` и `List<Object>`. Метод не создаёт новый список, поэтому wildcard-ы не мешают операции `addAll`, которая читает T из source и пишет T в target.',
              },
            },
          ],
        },
        {
          id: 'java-l8',
          title: 'Паттерны проектирования в backend',
          minutes: 30,
          steps: [
            {
              id: 'java-l8-s1',
              title: 'Паттерны как словарь, а не цель',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Паттерн — это имя для повторяющегося решения и способ обсуждать архитектуру с коллегами. Он не является обязательным элементом «правильного» кода: если задача решается простым методом, паттерн только добавит классов и косвенности. Полезно уметь узнавать паттерны в том, что уже есть: Spring реализует Factory (`BeanFactory`, `@Bean`), Singleton (bean scope), Proxy (AOP), Template Method (`JdbcTemplate`, `RestTemplate`/`RestClient`-колбэки), Chain of Responsibility (фильтры сервлетов и Spring Security), Observer (`ApplicationEventPublisher`), Adapter (конвертеры, HTTP-клиенты). Понимание этих механизмов помогает предсказывать поведение фреймворка, а не писать свои реализации поверх него.' },
                { type: 'table', head: ['Паттерн', 'Задача', 'Где встречается в Spring и Java'], rows: [['Factory Method / Abstract Factory', 'Создание объекта, когда конкретный тип выбирается по условию или конфигурации', '`BeanFactory`, `@Bean`, `FactoryBean`, `WebClient.Builder`'], ['Singleton', 'Один экземпляр на контекст', 'Bean scope `singleton` (не глобальный singleton в смысле GoF)'], ['Proxy', 'Перехват вызовов: транзакции, кэш, безопасность', 'Spring AOP, `@Transactional`, `@Cacheable`'], ['Adapter', 'Приведение внешнего API к доменному интерфейсу', 'Реализации портов над HTTP/JPA, конвертеры'], ['Template Method', 'Общий алгоритм с изменяемыми шагами', '`JdbcTemplate`, HTTP message converters'], ['Chain of Responsibility', 'Последовательная обработка запроса', 'Servlet filters, `SecurityFilterChain`'], ['Observer', 'Реакция на событие без прямой связи', '`ApplicationEventPublisher`, `@EventListener`'], ['Strategy', 'Взаимозаменяемый алгоритм', 'Внедряемые политики, `Comparator`']] },
                { type: 'p', text: 'Главный критерий пользы паттерна — он делает изменение дешевле или понимание проще. Если после введения фабрики, декоратора и стратегии у вас стало больше классов, но не появилось ни одной новой точки расширения или тестового шва, вероятно, вы применили паттерн ради паттерна. На собеседовании ценится не список названий, а история: какая проблема была, какие варианты вы рассмотрели, почему выбрали этот, что измерили и как решение повело себя при изменении требований. Умение сказать «здесь хватит простого метода» — тоже признак зрелости.' },
                { type: 'note', text: 'Паттерны проектирования не отменяют принципов SOLID, но и SOLID не требует максимальной абстракции. Простое решение с явными зависимостями и тестами часто лучше «паттернового» леса, в котором страшно менять одну строку.' },
              ],
            },
            {
              id: 'java-l8-s2',
              title: 'Порождающие паттерны: Factory, Builder, DI',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Порождающие паттерны отвечают на вопрос «кто и как создаёт объект». Static factory method (`OrderId.next()`, `Money.of(...)`) даёт говорящее имя и может вернуть кэшированный экземпляр или подтип. Factory Method/Abstract Factory полезны, когда конкретный тип выбирается по конфигурации, входным данным или окружению, а создание содержит несколько шагов и проверок. В Spring большую часть этой работы берёт на себя контейнер: `@Bean`-метод — это фабрика, `@Qualifier`/`@Primary` выбирают реализацию, `FactoryBean` позволяет создать сложный объект с собственным жизненным циклом. Писать собственный «фабричный фабричный» слой поверх DI обычно не нужно.' },
                { type: 'code', lang: 'java', caption: 'Sealed-фабрика для закрытого набора уведомлений', code: 'public sealed interface Notification permits EmailNotification, SmsNotification {}\npublic record EmailNotification(Email recipient, String subject, String body) implements Notification {}\npublic record SmsNotification(Phone recipient, String text) implements Notification {}\n\npublic final class NotificationFactory {\n    public Notification create(Channel channel, Recipient recipient, String message) {\n        return switch (channel) {\n            case EMAIL -> new EmailNotification(recipient.email(), "Уведомление", message);\n            case SMS -> new SmsNotification(recipient.phone(), message);\n        };\n    }\n}' },
                { type: 'p', text: 'Builder уместен для пошаговой сборки сложного объекта с необязательными параметрами; Prototype — когда нужно клонировать объект с дорогой инициализацией, но в Spring-мире прототипный bean обычно означает scope `prototype`, а не паттерн клонирования. Пул объектов (Object Pool) в Java-приложениях нужен редко: аллокация в TLAB дешева, а пул добавляет синхронизацию, утечки и сложность сброса состояния. Пул соединений с БД — другое дело: это ограниченный внешний ресурс, и HikariCP управляет именно им. Не путайте эти ситуации. Если фабрика зависит от конфигурации, передавайте в неё типизированные свойства, а не `Map<String,Object>`; если выбор реализации зависит от пользователя, проверяйте допустимые значения и возвращайте явную ошибку.' },
                { type: 'note', text: 'Порождающий паттерн не должен прятать зависимости. Фабрика, которая внутри сама создаёт `new JdbcTemplate(...)` и читает файлы, хуже, чем явная конфигурация в `@Bean`: её трудно тестировать и невозможно переиспользовать с другим окружением.' },
              ],
            },
            {
              id: 'java-l8-s3',
              title: 'Структурные паттерны: Adapter, Decorator, Proxy, Facade',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Adapter переводит один интерфейс в другой: внешний платёжный API с его DTO, кодами ошибок и ретраями превращается в доменный `PaymentGateway`. Adapter изолирует «грязь» интеграции и даёт единый контракт для тестов. Decorator оборачивает объект с тем же интерфейсом и добавляет поведение: метрики, логирование, кэширование, повторные попытки, ограничение частоты. В отличие от наследования, декораторы можно комбинировать и включать по конфигурации. Facade упрощает доступ к подсистеме: сервис приложения скрывает последовательность вызовов репозиториев, доменных сервисов и внешних клиентов. Proxy контролирует доступ к объекту (ленивая загрузка, права, аудит) и является основой Spring AOP; в прикладном коде явный декоратор часто понятнее, чем невидимый прокси.' },
                { type: 'code', lang: 'java', caption: 'Явный декоратор для метрик и таймаута', code: 'public final class TimedPaymentGateway implements PaymentGateway {\n    private final PaymentGateway delegate;\n    private final MeterRegistry meters;\n\n    public TimedPaymentGateway(PaymentGateway delegate, MeterRegistry meters) {\n        this.delegate = delegate;\n        this.meters = meters;\n    }\n\n    @Override\n    public PaymentResult charge(PaymentRequest request) {\n        long started = System.nanoTime();\n        String outcome = "error";\n        try {\n            PaymentResult result = delegate.charge(request);\n            outcome = result instanceof Approved ? "approved" : "declined";\n            return result;\n        } finally {\n            meters.timer("payments.charge", "outcome", outcome)\n                  .record(System.nanoTime() - started, TimeUnit.NANOSECONDS);\n        }\n    }\n}' },
                { type: 'p', text: 'Spring AOP создаёт прокси вокруг бинов для `@Transactional`, `@Cacheable`, `@Async`, `@PreAuthorize` и других аннотаций. JDK-прокси работает через интерфейс, CGLIB — через наследование класса; `final`-классы и `final`/`private`/`static` методы не могут быть перехвачены CGLIB. Вызов метода через `this` внутри того же бина обходит прокси, поэтому аннотация не сработает: это одна из самых частых ошибок с транзакциями, кэшем и безопасностью. Порядок аспектов тоже важен: `@Transactional` и `@Cacheable` могут взаимодействовать неочевидно, а проверка прав должна происходить до побочных эффектов. Если поведение должно быть явным и тестируемым, рассмотрите декоратор, зарегистрированный вручную; если нужна единая инфраструктурная политика — используйте AOP, но понимайте его границы.' },
                { type: 'note', text: 'Декоратор и прокси не должны менять семантику контракта. Если обёртка проглатывает исключения, меняет тип результата или нарушает идемпотентность, это уже не прозрачное добавление поведения, а новая логика, которую нужно документировать и тестировать.' },
              ],
            },
            {
              id: 'java-l8-s4',
              title: 'Поведенческие паттерны: Strategy, Template, Chain, Observer, State',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Поведенческие паттерны распределяют обязанности между объектами. Strategy выносит алгоритм, Template Method фиксирует скелет алгоритма и оставляет шаги подклассам (классический пример — `JdbcTemplate`: вы даёте SQL и маппер, а открытие соединения, обработка исключений и закрытие ресурсов — на шаблоне). Chain of Responsibility передаёт запрос по цепочке обработчиков, пока один не обработает его; так устроены сервлетные фильтры и `SecurityFilterChain`. State моделирует переходы объекта в отдельные классы, но для простых конечных автоматов часто достаточно enum + методов перехода. Observer публикует событие и уведомляет подписчиков без прямой зависимости; в Spring это `ApplicationEventPublisher` и `@EventListener`. Command инкапсулирует операцию как объект (удобно для очередей, отмены, аудита).' },
                { type: 'code', lang: 'java', caption: 'Событие и слушатель после подтверждения заказа', code: 'public record OrderConfirmed(OrderId orderId, Instant confirmedAt) {}\n\n@Service\npublic final class OrderConfirmationService {\n    private final OrderRepository repository;\n    private final ApplicationEventPublisher events;\n\n    public OrderConfirmationService(OrderRepository repository, ApplicationEventPublisher events) {\n        this.repository = repository;\n        this.events = events;\n    }\n\n    @Transactional\n    public void confirm(OrderId id) {\n        Order order = repository.findById(id).orElseThrow();\n        order.confirm();\n        events.publishEvent(new OrderConfirmed(id, Instant.now()));\n    }\n}\n\n@Component\npublic final class AuditListener {\n    private final AuditRepository audit;\n\n    public AuditListener(AuditRepository audit) {\n        this.audit = audit;\n    }\n\n    @EventListener\n    public void on(OrderConfirmed event) {\n        audit.record(event.orderId(), event.confirmedAt());\n    }\n}' },
                { type: 'mermaid', caption: 'Публикация события и подписчики', code: `flowchart LR
  S["OrderConfirmationService"] -->|"publishEvent"| E["ApplicationEventPublisher"]
  E --> A["AuditListener"]
  E --> N["NotificationListener"]
  E --> M["MetricsListener"]
  A --> DB[("audit")]` },
                { type: 'p', text: 'События уменьшают связность, но усложняют понимание потока управления: обработчик может быть в другом модуле, а исключение в синхронном слушателе повлияет на публикацию. По умолчанию `@EventListener` синхронный и выполняется в транзакции публикатора; `@TransactionalEventListener(phase = AFTER_COMMIT)` позволяет выполнить побочный эффект только после коммита. Это удобно для уведомлений, но не даёт атомарности с БД: если после коммита упадёт отправка письма, событие уже не откатится. Для надёжной доставки используйте outbox и идемпотентных потребителей. Не заменяйте событиями основной бизнес-поток: если следующий шаг обязателен для результата, лучше явный вызов с понятной ошибкой, а не «когда-нибудь обработается».' },
                { type: 'note', text: 'Синхронный слушатель, который ходит в сеть или долго считает, увеличивает latency запроса и держит транзакцию. Для тяжёлых побочных эффектов используйте `AFTER_COMMIT` + асинхронный исполнитель/очередь, но помните о потере событий и необходимости повторов.' },
              ],
            },
            {
              id: 'java-l8-s5',
              title: 'Определите паттерн по ситуации',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Для каждой ситуации выберите паттерн, который лучше всего её описывает.',
                columns: ['Фабричный метод', 'Адаптер', 'Декоратор', 'Наблюдатель', 'Стратегия'],
                rows: [{ label: 'Внешний платёжный API не совпадает с доменным интерфейсом', correct: ['Адаптер'] }, { label: 'Нужно добавить метрики и повторные попытки вокруг существующего клиента, не меняя его код', correct: ['Декоратор'] }, { label: 'Алгоритм расчёта скидки выбирается конфигурацией и должен заменяться в тестах', correct: ['Стратегия'] }, { label: 'После подтверждения заказа нужно уведомить аудит, склад и email, не связывая их напрямую', correct: ['Наблюдатель'] }, { label: 'Тип уведомления зависит от канала, а создание объекта содержит валидацию и выбор реализации', correct: ['Фабричный метод'] }],
                explanation: 'Адаптер переводит интерфейс, декоратор добавляет поведение вокруг того же интерфейса, стратегия инкапсулирует взаимозаменяемый алгоритм, наблюдатель уведомляет подписчиков, фабричный метод инкапсулирует создание. В реальном коде границы между паттернами размыты, важно уметь объяснить, какую проблему решает выбранная структура.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'java-m3',
      title: 'Коллекции, Stream API и функциональный стиль',
      lessons: [
        {
          id: 'java-l9',
          title: 'Коллекции: выбор структуры и контракты',
          minutes: 30,
          steps: [
            {
              id: 'java-l9-s1',
              title: 'List, Set, Map: реализации и сложность',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Выбор коллекции — это выбор контракта: нужен ли порядок, допустимы ли дубликаты, какой доступ по ключу и какие операции выполняются чаще. `ArrayList` — динамический массив с доступом по индексу за O(1), добавлением в конец за амортизированное O(1) и вставкой в середину за O(n) из-за сдвига. `LinkedList` даёт O(1) для операций с концами, но доступ по индексу и поиск — O(n), а каждый узел — отдельный объект; на практике её редко выбирают вместо `ArrayList` или `ArrayDeque`. `ArrayDeque` — лучший выбор для очереди и стека. `HashSet` проверяет уникальность по `equals`/`hashCode` и не гарантирует порядок; `LinkedHashSet` сохраняет порядок вставки; `TreeSet` поддерживает сортировку и диапазонные операции за O(log n).' },
                { type: 'mermaid', caption: 'Дерево выбора коллекции', code: `flowchart TD
  A["Нужны ключи и значения?"] -->|"да"| B["Нужен порядок ключей?"]
  B -->|"нет"| C["HashMap или ConcurrentHashMap"]
  B -->|"вставки"| D["LinkedHashMap"]
  B -->|"сортировка"| E["TreeMap"]
  A -->|"нет"| F["Нужны уникальные элементы?"]
  F -->|"да"| G["HashSet, LinkedHashSet или TreeSet"]
  F -->|"нет"| H["Нужны операции с концами?"]
  H -->|"да"| I["ArrayDeque"]
  H -->|"нет"| J["ArrayList"]` },
                { type: 'table', head: ['Структура', 'Порядок', 'Дубликаты', 'Ключевые операции', 'Когда выбирать'], rows: [['ArrayList', 'Индексация', 'Да', 'get O(1), add в конец O(1)*, вставка O(n)', 'Список по умолчанию'], ['ArrayDeque', 'От головы к хвосту', 'Да', 'addFirst/addLast, poll O(1)', 'Очередь, стек, буфер'], ['HashSet', 'Не гарантируется', 'Нет', 'add/contains O(1) в среднем', 'Быстрая проверка уникальности'], ['LinkedHashSet', 'Вставка', 'Нет', 'add/contains O(1)', 'Детерминированный обход'], ['TreeSet', 'Сортировка', 'Нет', 'add/contains O(log n)', 'Диапазоны, порядок'], ['HashMap', 'Не гарантируется', 'Ключи уникальны', 'get/put O(1) в среднем', 'Таблица соответствий'], ['LinkedHashMap', 'Вставка или access-order', 'Ключи уникальны', 'get/put O(1)', 'Упорядоченный обход, LRU'], ['TreeMap', 'Сортировка ключей', 'Ключи уникальны', 'get/put O(log n)', 'Диапазоны, первый/последний'], ['EnumMap', 'Порядок enum', 'Ключи — enum', 'get/put O(1)', 'Компактная карта по enum'], ['PriorityQueue', 'По приоритету', 'Да', 'peek O(1), offer/poll O(log n)', 'Планировщик, top-N']] },
                { type: 'code', lang: 'java', caption: 'EnumMap и неизменяемая копия результата', code: 'Map<OrderStatus, List<Order>> byStatus = new EnumMap<>(OrderStatus.class);\nfor (Order order : orders) {\n    byStatus.computeIfAbsent(order.status(), status -> new ArrayList<>()).add(order);\n}\nList<Order> newOrders = List.copyOf(\n    byStatus.getOrDefault(OrderStatus.NEW, List.of()));' },
                { type: 'p', text: 'Не забывайте о начальной ёмкости: `ArrayList` и `HashMap` растут с копированием, поэтому для заранее известного большого размера задайте capacity (для `HashMap` — с учётом load factor или через `HashMap.newHashMap(expected)`). `EnumSet` и `EnumMap` компактнее и быстрее `HashSet`/`HashMap` для enum-ключей, потому что используют битовые маски/массивы. `PriorityQueue` не сортирует весь список при вставке — она поддерживает кучу и отдаёт минимальный элемент; обход `PriorityQueue` не даёт отсортированного порядка, для этого используйте `poll()` или `TreeSet`. Помните, что `List.of`, `Set.of`, `Map.of` возвращают неизменяемые коллекции, а `Collectors.toMap`/`groupingBy` — изменяемые; это различие важно на границах API.' },
                { type: 'note', text: 'Не выбирайте `LinkedList` «потому что вставка O(1)»: в реальном коде поиск места вставки всё равно O(n), а кэш-локальность хуже. Для очереди берите `ArrayDeque`, для списка — `ArrayList`, а решение о `TreeSet`/`TreeMap` принимайте, только если действительно нужен порядок или диапазоны.' },
              ],
            },
            {
              id: 'java-l9-s2',
              title: 'equals/hashCode и сортировка',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Коллекции с хешированием и сортировкой опираются на контракты элементов. `HashSet` и `HashMap` сначала используют `hashCode`, затем `equals`; если объект изменился после вставки, его корзина и/или сравнение перестанут совпадать, и элемент «потеряется». Поэтому ключи должны быть неизменяемыми или хотя бы не менять участвующие в `equals`/`hashCode` поля. `record` — хороший ключ: его компоненты финальны, а контракты сгенерированы. JPA-сущность с генерируемым id — плохой ключ до сохранения и ненадёжный после, если id меняется или сущность находится в разных состояниях; используйте стабильный бизнес-ключ или DTO. `TreeSet`/`TreeMap` вообще не используют `equals`: они полагаются на `compareTo`/`Comparator`. Если `compareTo` возвращает 0 для двух разных по `equals` объектов, множество молча удалит один из них.' },
                { type: 'code', lang: 'java', caption: 'Компараторы и сортировка списка', code: 'record Version(int major, int minor) implements Comparable<Version> {\n    @Override\n    public int compareTo(Version other) {\n        int result = Integer.compare(major, other.major);\n        return result != 0 ? result : Integer.compare(minor, other.minor);\n    }\n}\n\nList<Order> sorted = new ArrayList<>(orders);\nsorted.sort(Comparator.comparing(Order::createdAt)\n                      .thenComparingLong(Order::id));\n\n// Не используйте вычитание: оно переполняется на больших значениях.\nComparator<Order> safe = Comparator.comparingLong(Order::id);\n\nSet<Version> versions = new TreeSet<>();\nversions.add(new Version(1, 2));\nversions.add(new Version(1, 2)); // дубликат по compareTo\nSystem.out.println(versions.size()); // 1' },
                { type: 'p', text: 'Компаратор должен быть согласован: антисимметричным, транзитивным и совместимым с равенством в том смысле, что `compare(a,b) == 0` не должно неожиданно ломать логику. `Comparator.comparing(...).thenComparing(...).reversed()` читается лучше ручной лямбды; для null-значений используйте `Comparator.nullsFirst`/`nullsLast`, а для чисел — `comparingInt`/`comparingLong`, чтобы не создавать бокс. Сортировка в Java стабильна (TimSort), но для `TreeMap`/`TreeSet` стабильность не гарантирует уникальность: порядок определяется компаратором. Для `List.sort` исходный список должен быть изменяемым: `List.of(...).sort(...)` бросит `UnsupportedOperationException`. Если коллекция пришла из API и может быть неизменяемой, сделайте копию перед сортировкой.' },
                { type: 'note', text: 'Контракт `Comparable` говорит «естественный порядок», `Comparator` — «внешний порядок». Не реализуйте `Comparable` у DTO только ради одной сортировки: это фиксирует порядок в типе и может удивить других потребителей. Лучше явный компаратор в месте использования.' },
              ],
            },
            {
              id: 'java-l9-s3',
              title: 'Итераторы, fail-fast и удаление элементов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Цикл `for-each` компилируется в использование `Iterator`. Если во время обхода изменить коллекцию структурно (добавить/удалить элемент), не через `Iterator.remove`, большинство стандартных коллекций бросают `ConcurrentModificationException` — даже в одном потоке. Это fail-fast поведение: оно помогает обнаружить ошибку рано, но не является механизмом синхронизации. Для удаления используйте `iterator.remove()` или `Collection.removeIf(predicate)`, для замены — `replaceAll` или `ListIterator.set`. Если нужно изменить коллекцию во время обхода по другой причине, сначала соберите изменения в отдельный список и примените после цикла. `ConcurrentModificationException` может возникнуть и при вложенном обходе, если внутренний цикл модифицирует ту же коллекцию.' },
                { type: 'code', lang: 'java', caption: 'Безопасное удаление и копирование перед сортировкой', code: 'List<Order> orders = new ArrayList<>(List.of(new Order(1), new Order(2)));\norders.removeIf(order -> order.status() == OrderStatus.CANCELLED);\n\nIterator<Order> iterator = orders.iterator();\nwhile (iterator.hasNext()) {\n    Order order = iterator.next();\n    if (order.isExpired(now)) {\n        iterator.remove();\n    }\n}\n\n// List.of неизменяем: сортировка копии безопасна.\nList<String> names = new ArrayList<>(List.of("Борис", "Анна"));\nnames.sort(Comparator.naturalOrder());' },
                { type: 'p', text: 'Важно различать view и копию. `subList` возвращает представление, изменения в котором отражаются в исходном списке; `Arrays.asList` возвращает список фиксированного размера, поддерживающий `set`, но не `add`/`remove`; `List.of` неизменяем; `Collections.unmodifiableList` — представление, которое запрещает изменения через себя, но не защищает от изменений через исходную ссылку. `Collections.synchronizedList` делает отдельные операции потокобезопасными, но итерация всё равно требует внешней синхронизации; для конкурентных сценариев чаще подходят `CopyOnWriteArrayList` (read-mostly) или `ConcurrentLinkedQueue`/`BlockingQueue`. `Stream.toList()` возвращает неизменяемый список, но, в отличие от `List.copyOf`, допускает null-элементы.' },
                { type: 'table', head: ['Операция/фабрика', 'Изменяемость', 'Null-элементы', 'Особенность'], rows: [['`new ArrayList<>(list)`', 'Изменяемая копия', 'Да', 'Независимый список; исходный не меняется'], ['`List.copyOf(list)`', 'Неизменяемая копия', 'Нет (NPE)', 'Отклоняет null, возвращает неизменяемый список'], ['`Collections.unmodifiableList(list)`', 'View, не копия', 'Да', 'Изменения через исходную ссылку видны'], ['`Arrays.asList(array)`', 'Фиксированный размер', 'Да', 'set меняет исходный массив, add/remove запрещены'], ['`List.of(...)`', 'Неизменяемая', 'Нет', 'Удобна для констант и небольших наборов'], ['`Stream.toList()`', 'Неизменяемая', 'Да', 'Не гарантирует конкретный класс реализации']] },
                { type: 'note', text: 'Если метод возвращает коллекцию, подумайте, должен ли вызывающий её менять. Возвращайте `List.copyOf`/`Map.copyOf` или неизменяемое представление и документируйте это. Внутри домена удобно хранить копию, а наружу отдавать read-only view — но не наоборот.' },
              ],
            },
            {
              id: 'java-l9-s4',
              title: 'Неизменяемые коллекции и границы API',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Неизменяемость — дефолт для безопасного API. `List.copyOf`, `Set.copyOf`, `Map.copyOf` создают независимую неизменяемую копию, отклоняют null-элементы и не пропускают последующие изменения исходной коллекции. `List.of`/`Set.of`/`Map.of` удобны для литералов, но `Map.of` имеет перегрузки до 10 пар; для большего числа используйте `Map.ofEntries(Map.entry(...), ...)`. Неизменяемая коллекция не делает неизменяемыми объекты внутри: если элементы изменяемы, их состояние всё ещё может меняться. Для record и DTO это означает, что нужно копировать и вложенные коллекции, и, при необходимости, вложенные объекты. Неизменяемые коллекции безопасны для публикации между потоками (при неизменяемых элементах) и упрощают рассуждения о коде.' },
                { type: 'code', lang: 'java', caption: 'Record защищает коллекцию от внешней мутации', code: 'public record OrderSnapshot(OrderId id, List<OrderLine> lines) {\n    public OrderSnapshot {\n        Objects.requireNonNull(id, "id");\n        lines = List.copyOf(lines);\n    }\n\n    public Money total() {\n        return lines.stream()\n                    .map(OrderLine::total)\n                    .reduce(Money.zero(Currency.EUR), Money::plus);\n    }\n}' },
                { type: 'p', text: 'На границах API избегайте null-элементов и null-коллекций: пустой список — это нормальное «ничего нет», а null заставляет каждого вызывающего писать проверки. `List.copyOf` и `Map.copyOf` помогают обеспечить это на входе, но помните, что `Map.copyOf` отклоняет null-ключи и null-значения. `Stream.toList()` допускает null, поэтому если контракт требует отсутствие null, добавьте проверку или используйте `Collectors.collectingAndThen(Collectors.toList(), List::copyOf)`. Для DTO, которые десериализует Jackson, отсутствующее поле может прийти как null — валидируйте его через Bean Validation или нормализуйте в конструкторе. Не используйте `Collections.emptyList()` как изменяемую заглушку: это неизменяемый singleton.' },
                { type: 'list', items: ['По умолчанию возвращайте неизменяемые коллекции; изменяемую копию — только если вызывающий действительно должен менять.', 'Для защиты вложенного состояния копируйте коллекции при создании и при возврате, если не отдаёте неизменяемое представление.', 'Не допускайте null-элементов в новых API; для «пусто» используйте пустую коллекцию.', 'Помните о разнице между view (`unmodifiableList`, `subList`) и копией (`copyOf`, `new ArrayList<>`).', '`List.copyOf`/`Map.copyOf` не делают глубокую копию: вложенные объекты должны быть неизменяемыми или копироваться отдельно.'] },
                { type: 'note', text: 'Неизменяемость коллекции не равна потокобезопасности её элементов. Если вы публикуете `List<MutableOrder>` между потоками, читатели всё равно могут увидеть гонку при изменении `MutableOrder`. Для безопасной публикации нужны неизменяемые элементы или внешняя синхронизация.' },
              ],
            },
            {
              id: 'java-l9-s5',
              title: 'Заполните пропуски о сложности',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски о сложности операций и устройстве коллекций.',
                text: '`ArrayList` хранит элементы в динамическом массиве, поэтому доступ по индексу стоит O(____), а вставка в середину — O(____). `HashMap` в среднем ищет ключ за O(____), а `TreeMap` — за O(____).',
                blanks: [{ accepted: ['1', 'O(1)'], hint: 'Константное время' }, { accepted: ['n', 'O(n)'], hint: 'Линейное время из-за сдвига элементов' }, { accepted: ['1', 'O(1)'], hint: 'При хорошем распределении хешей' }, { accepted: ['log n', 'O(log n)', 'log(n)', 'O(log(n))'], hint: 'Сбалансированное дерево' }],
                explanation: 'ArrayList — массив: доступ по индексу O(1), вставка/удаление в середине O(n). HashMap даёт O(1) в среднем (при коллизиях — хуже, вплоть до O(log n) на дереве корзины), TreeMap — O(log n), потому что это сбалансированное красно-чёрное дерево.',
              },
            },
          ],
        },
        {
          id: 'java-l10',
          title: 'HashMap изнутри и конкурентные коллекции',
          minutes: 35,
          steps: [
            {
              id: 'java-l10-s1',
              title: 'HashMap: хеширование, корзины и resize',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`HashMap` хранит пары в массиве корзин (buckets). Индекс выбирается не по «сырому» хешу, а после перемешивания старших битов: `h ^ (h >>> 16)`, затем `(n - 1) & hash`, где `n` — степень двойки. Это позволяет использовать младшие биты, которые чаще различаются у хешей, и снижает число коллизий. При коллизии элементы складываются в связный список; если в корзине становится больше 8 узлов и таблица имеет размер не меньше 64, список превращается в красно-чёрное дерево, и поиск в корзине становится O(log n) вместо O(n). При уменьшении до 6 узлов дерево может снова стать списком. Load factor по умолчанию 0,75: когда `size > capacity * loadFactor`, таблица удваивается, а все элементы перераспределяются (rehash). Поэтому `HashMap` не гарантирует порядок обхода: после resize он может измениться.' },
                { type: 'mermaid', caption: 'Поиск и вставка в HashMap', code: `flowchart TD
  K["key.hashCode()"] --> S["Перемешивание: h ^ (h >>> 16)"]
  S --> I["Индекс: (n - 1) & hash"]
  I --> B["Корзина"]
  B -->|"пусто"| N["Вставить узел"]
  B -->|"цепочка"| E["Сравнить hash и equals"]
  E -->|"совпало"| U["Заменить значение"]
  E -->|"нет"| C["Добавить в цепочку или дерево"]
  C --> T{"Длина >= 8 и n >= 64?"}
  T -->|"да"| R["Превратить в красно-чёрное дерево"]
  T -->|"нет"| L["Проверить load factor"]
  L -->|"size > 0.75 * n"| G["Resize x2 и перераспределение"]` },
                { type: 'code', lang: 'java', caption: 'Ёмкость и LRU на LinkedHashMap', code: 'Map<String, BigDecimal> balances = HashMap.newHashMap(1_000);\n\nMap<String, String> lru = new LinkedHashMap<>(16, 0.75f, true) {\n    @Override\n    protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {\n        return size() > 100;\n    }\n};\nlru.put("a", "1");\nlru.get("a"); // access-order: "a" становится самым свежим' },
                { type: 'p', text: 'Знание внутренностей помогает выбирать параметры, но не стоит переоптимизировать каждую карту. Если вы знаете ожидаемое число элементов, задайте начальную ёмкость, чтобы избежать нескольких resize: `new HashMap<>(expected * 4 / 3 + 1)` или `HashMap.newHashMap(expected)` (Java 19+). Для `LinkedHashMap` с `accessOrder = true` можно переопределить `removeEldestEntry` и получить простой LRU-кэш, но он не потокобезопасен и не подходит для распределённого кэша; для production-кэша используйте Caffeine/Redis с TTL, ограничением размера и метриками. Дерево в корзине защищает от деградации при плохом распределении хешей, но не делает `HashMap` потокобезопасным и не спасает от злонамеренных коллизий полностью — для недоверенных ключей используйте ограничения на размер и время обработки.' },
                { type: 'note', text: '`HashMap` допускает один null-ключ (он попадает в корзину с индексом 0) и null-значения. Это удобно в некоторых сценариях, но `ConcurrentHashMap` так не умеет: null-ключи и null-значения запрещены. Не используйте `containsKey` и `get` как атомарную проверку в конкурентном коде — между вызовами состояние может измениться.' },
              ],
            },
            {
              id: 'java-l10-s2',
              title: 'ConcurrentHashMap и атомарные операции',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`ConcurrentHashMap` (CHM) не блокирует всю таблицу: чтения обычно без блокировок, а изменения синхронизируются на уровне корзин (с CAS для пустых). Итераторы weakly consistent: они не бросают `ConcurrentModificationException` и могут видеть часть изменений, произошедших во время обхода, но не обязаны видеть все. `size()` — приблизительная оценка под конкурентной нагрузкой; для точного подсчёта используйте `mappingCount()` или атомарные счётчики. CHM запрещает null-ключи и null-значения. Атомарные методы `compute`, `computeIfAbsent`, `computeIfPresent`, `merge`, `putIfAbsent`, `replace` выполняют чтение-изменение-запись как единую операцию для ключа, что избавляет от гонок check-then-act.' },
                { type: 'code', lang: 'java', caption: 'Атомарное обновление и merge', code: 'ConcurrentHashMap<String, LongAdder> counts = new ConcurrentHashMap<>();\nfor (String key : events) {\n    counts.computeIfAbsent(key, ignored -> new LongAdder()).increment();\n}\n\nConcurrentHashMap<String, BigDecimal> balances = new ConcurrentHashMap<>();\nbalances.merge(sku, amount, BigDecimal::add);\n\nLongAdder total = new LongAdder();\ntotal.increment();\nSystem.out.println(total.sum());' },
                { type: 'p', text: '`computeIfAbsent` выполняет mapping-функцию под блокировкой корзины. Это значит, что функция должна быть короткой, не делать сетевых вызовов, не обращаться к той же карте рекурсивно и не блокироваться надолго — иначе другие потоки, работающие с ключами в той же корзине, будут ждать, а рекурсивное обновление может привести к `IllegalStateException` или взаимной блокировке. Для дорогой загрузки используйте паттерн cache-aside: `get`, при отсутствии — загрузка вне блокировки, затем `putIfAbsent`; при проигрыше гонки используйте уже вставленное значение. `LongAdder` лучше `AtomicLong` при высокой конкуренции на запись: он распределяет счётчики по ячейкам и суммирует их при чтении. `AtomicInteger`/`AtomicReference` хороши для одиночных счётчиков и ссылок, но не для составных инвариантов из нескольких полей.' },
                { type: 'note', text: '`Collections.synchronizedMap` делает каждую отдельную операцию потокобезопасной, но не делает атомарной последовательность `get` + `put`. Если между чтением и записью есть бизнес-правило, используйте `ConcurrentHashMap.compute`/`merge` или внешнюю блокировку с документированным контрактом. Итерация по synchronized-карте требует синхронизации на самой карте.' },
              ],
            },
            {
              id: 'java-l10-s3',
              title: 'Очереди, синхронизаторы и producer-consumer',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`BlockingQueue` — основа producer-consumer: producer кладёт задачи, consumer забирает, а очередь обеспечивает ожидание и обратное давление. `ArrayBlockingQueue` — ограниченная очередь на массиве; `LinkedBlockingQueue` по умолчанию неограниченная (осторожно с OOM), но может быть ограничена; `SynchronousQueue` не хранит элементы и передаёт их напрямую; `PriorityBlockingQueue` — неограниченная очередь с приоритетом; `DelayQueue` отдаёт элементы по истечении задержки; `LinkedTransferQueue` подходит для передачи между потоками. Ограниченная очередь — обязательный элемент backpressure: если producer быстрее consumer, без границы память будет расти до OOM. Выбор `put`/`take` (блокируются) или `offer`/`poll` с таймаутом зависит от того, допустимо ли ждать и как обрабатывать переполнение.' },
                { type: 'mermaid', caption: 'Producer-consumer с ограниченной очередью', code: `flowchart LR
  P["Producer"] -->|"put: ждёт, если очередь заполнена"| Q["ArrayBlockingQueue: 100 слотов"]
  Q -->|"take: ждёт, если пусто"| C["Consumer"]
  C --> W["Обработка задачи"]
  W --> A["acknowledge / commit"]` },
                { type: 'code', lang: 'java', caption: 'Ограниченная очередь и таймаут', code: 'BlockingQueue<Job> queue = new ArrayBlockingQueue<>(100);\n\n// Producer: не ждём бесконечно, если потребитель отстаёт.\nboolean accepted = queue.offer(job, 200, TimeUnit.MILLISECONDS);\nif (!accepted) {\n    metrics.increment("queue.rejected");\n    throw new ServiceBusyException();\n}\n\n// Consumer:\nJob next = queue.take();\ntry {\n    handler.handle(next);\n} catch (Exception e) {\n    deadLetter.add(next, e);\n}' },
                { type: 'p', text: 'Синхронизаторы помогают координировать потоки без ручных `wait/notify`. `CountDownLatch` — одноразовый счётчик: потоки ждут, пока он не станет 0. `CyclicBarrier` — многоразовая точка встречи фиксированного числа участников. `Semaphore` ограничивает число одновременно выполняемых операций (полезно для внешних API и пулов). `Phaser` — гибкая многофазная координация. Не используйте busy-wait (`while (!flag) {}`) и `Thread.sleep` как синхронизацию: они сжигают CPU и дают гонки. Внимательно обрабатывайте `InterruptedException`: восстанавливайте флаг прерывания (`Thread.currentThread().interrupt()`) и завершайте работу, если операция была отменена. Для очередей задач в Spring/Java чаще используют `ExecutorService` с `ThreadPoolExecutor`, а не самописный consumer, но понимание очереди помогает выбрать размер и политику отказа.' },
                { type: 'note', text: 'Очередь без границы и без мониторинга — это отложенный OOM. Следите за длиной очереди, временем ожидания и числом отказов; для фоновых задач задайте предел и политику при переполнении (блокировать producer, отклонять, сбрасывать старые).' },
              ],
            },
            {
              id: 'java-l10-s4',
              title: 'Fail-fast, fail-safe и выбор конкурентной коллекции',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Стандартные `ArrayList`, `HashMap`, `HashSet` — fail-fast: при структурном изменении во время итерации они бросают `ConcurrentModificationException`. Конкурентные коллекции — weakly consistent (fail-safe): итератор не бросает CME, но может не увидеть часть изменений, сделанных после его создания. `CopyOnWriteArrayList` создаёт новую копию массива при каждой записи, поэтому итератор работает со снимком и никогда не видит последующих изменений; чтения дешёвы, записи дороги. Это хороший выбор для списка слушателей или конфигурации, которая меняется редко, но читается часто. `ConcurrentHashMap` — для общей карты с частыми чтениями и обновлениями; `ConcurrentSkipListMap` — для отсортированной конкурентной карты; `ConcurrentLinkedQueue` — для неблокирующей очереди.' },
                { type: 'table', head: ['Коллекция', 'Потокобезопасность', 'Итерация', 'Когда выбирать'], rows: [['`ArrayList`/`HashMap`', 'Нет', 'Fail-fast', 'Локальное использование в одном потоке'], ['`Collections.synchronizedList/map`', 'Отдельные операции', 'Требует внешней синхронизации', 'Редкие простые случаи, legacy-код'], ['`ConcurrentHashMap`', 'Да', 'Weakly consistent', 'Общая карта, кэш, счётчики по ключам'], ['`CopyOnWriteArrayList`', 'Да', 'Snapshot', 'Read-mostly: слушатели, редко меняемая конфигурация'], ['`ConcurrentLinkedQueue`', 'Да', 'Weakly consistent', 'Неблокирующая очередь задач'], ['`ArrayBlockingQueue`', 'Да', 'Weakly consistent', 'Ограниченный буфер producer-consumer'], ['`List.of`/`Map.of`', 'Неизменяемые', 'Безопасны для чтения', 'Константы и публикация между потоками']] },
                { type: 'code', lang: 'java', caption: 'Условное удаление и снимок ключей', code: 'ConcurrentHashMap<String, ConfigValue> cache = new ConcurrentHashMap<>();\n\n// Удалить только если значение всё ещё старое.\ncache.remove(key, staleValue);\n\n// Атомарно заменить, если ключ присутствует.\ncache.computeIfPresent(key, (k, old) -> old.refresh());\n\n// Итерация не бросает CME, но size() — приблизительный.\nfor (String key : cache.keySet()) {\n    log.debug("cache key {}", key);\n}' },
                { type: 'p', text: 'Потокобезопасная коллекция не делает потокобезопасной вашу бизнес-логику. Если правило звучит как «проверить, что сумма не превышает лимит, и добавить позицию», нужна атомарная операция на уровне домена или блокировка, а не просто `ConcurrentHashMap`. Для составных инвариантов используйте `compute` с чистой функцией, `ReentrantLock`/`StampedLock` или транзакцию БД. Неизменяемые коллекции (`List.of`, `Map.of`, `List.copyOf`) безопасны для чтения из разных потоков при условии неизменяемых элементов. Если вы сомневаетесь в выборе, начните с самого простого локального варианта и добавьте конкурентность только там, где есть измеряемая потребность.' },
                { type: 'note', text: 'Не используйте `Hashtable` и `Vector` в новом коде: они синхронизируют каждую операцию на одном мониторе и проигрывают современным коллекциям. `Stack` тоже устарел — для стека берите `ArrayDeque`.' },
              ],
            },
            {
              id: 'java-l10-s5',
              title: 'Проверьте знания о конкурентных коллекциях',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите все верные утверждения о `HashMap` и `ConcurrentHashMap`.',
                options: [{ id: 'a', text: '`HashMap` допускает null-ключ, а `ConcurrentHashMap` — нет' }, { id: 'b', text: 'Итератор `ConcurrentHashMap` при конкурентной записи обязан бросить `ConcurrentModificationException`' }, { id: 'c', text: '`computeIfAbsent` в `ConcurrentHashMap` атомарен для ключа, но его функция не должна надолго блокироваться' }, { id: 'd', text: '`size()` у `ConcurrentHashMap` всегда точно отражает число элементов при конкурентных изменениях' }, { id: 'e', text: 'При конкурентной записи в обычный `HashMap` возможны потерянные обновления и повреждение структуры' }],
                correct: ['a', 'c', 'e'],
                explanation: 'Итераторы CHM weakly consistent и не бросают CME; `size()` приблизителен под конкурентной нагрузкой. `computeIfAbsent` выполняется атомарно для ключа, но долгая функция блокирует корзину и может привести к взаимной блокировке. Обычный `HashMap` не потокобезопасен: нужна внешняя синхронизация или конкурентная коллекция.',
              },
            },
          ],
        },
        {
          id: 'java-l11',
          title: 'Stream API: ленивый конвейер и Optional',
          minutes: 30,
          steps: [
            {
              id: 'java-l11-s1',
              title: 'Источник, промежуточные и терминальные операции',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Stream — это не коллекция и не структура данных, а конвейер вычислений над источником. Промежуточные операции (`filter`, `map`, `sorted`, `limit`, `flatMap`) ленивы: они не выполняются, пока не вызвана терминальная операция (`toList`, `collect`, `reduce`, `forEach`, `count`, `findFirst`). Это позволяет оптимизировать конвейер: например, `limit` может остановить обработку раньше, а несколько `map`/`filter` объединяются в один проход. Stream одноразовый: после терминальной операции его нельзя использовать повторно. Источник не копируется, поэтому структурное изменение коллекции во время выполнения конвейера может привести к `ConcurrentModificationException`. Если результат нужен несколько раз, сначала соберите его в коллекцию или используйте `Supplier<Stream<T>>`.' },
                { type: 'mermaid', caption: 'Ленивый конвейер Stream', code: `flowchart LR
  S["Источник: collection / array / generator"] --> F["filter: промежуточная"]
  F --> M["map: промежуточная"]
  M --> O["sorted: промежуточная, stateful"]
  O --> L["limit: промежуточная, short-circuit"]
  L --> T["toList / collect / reduce: терминальная"]` },
                { type: 'code', lang: 'java', caption: 'Типичный конвейер', code: 'List<String> emails = customers.stream()\n    .filter(Customer::isActive)\n    .map(Customer::email)\n    .map(Email::value)\n    .distinct()\n    .sorted()\n    .limit(100)\n    .toList();' },
                { type: 'p', text: 'Источники бывают конечными и бесконечными: `Stream.iterate(seed, next)` и `Stream.generate(supplier)` бесконечны, поэтому с ними обязательны короткозамыкающие операции (`limit`, `findFirst`, `anyMatch`). `Stream.iterate(seed, predicate, next)` (Java 9) добавляет условие остановки. Промежуточные операции не должны иметь побочных эффектов: `peek` существует для отладки, а не для изменения состояния или записи в БД. Порядок элементов сохраняется, если источник упорядочен и операции его не разрушают; `sorted`, `distinct`, `limit`, `skip` зависят от порядка, а `findAny` в параллельном потоке — нет. `map` преобразует один элемент в один, `flatMap` — один в ноль, один или много, поэтому он незаменим для вложенных коллекций и `Optional.stream()`.' },
                { type: 'note', text: 'Stream не делает код автоматически быстрее. На маленьких коллекциях цикл может быть быстрее и понятнее; на больших важнее алгоритмическая сложность и отсутствие лишних проходов. Пишите конвейер ради читаемости преобразования, а не ради слова «функциональный».' },
              ],
            },
            {
              id: 'java-l11-s2',
              title: 'Терминальные операции: reduce, collect, match, find',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Терминальные операции запускают конвейер и возвращают результат или побочный эффект. `reduce` сворачивает элементы: с identity (`reduce(identity, accumulator)`) или без него (`reduce(accumulator)` → `Optional<T>`). Аккумулятор должен быть ассоциативным, а identity — нейтральным элементом, иначе результат будет зависеть от порядка и разбиения на части (особенно в параллельном потоке). `collect` — более общая mutable reduction: `collect(Collectors.toList())`, `collect(Collectors.groupingBy(...))`, `collect(Collectors.joining(", "))`. `count`, `min`, `max`, `sum` (у примитивных потоков) дают агрегаты. `anyMatch`, `allMatch`, `noneMatch` короткозамыкают: они могут остановиться на первом подходящем/неподходящем элементе, что важно для бесконечных потоков и производительности.' },
                { type: 'table', head: ['Терминальная операция', 'Результат', 'Короткое замыкание', 'Замечание'], rows: [['`toList()`', '`List<T>`', 'Нет', 'Неизменяемый список, допускает null'], ['`collect(...)`', 'Зависит от коллектора', 'Нет', 'Самый гибкий вариант'], ['`reduce(...)`', '`T` или `Optional<T>`', 'Нет', 'Ассоциативная операция; identity — нейтральный'], ['`count()`', '`long`', 'Нет', 'Может быть оптимизирован для size-источников'], ['`anyMatch/allMatch/noneMatch`', '`boolean`', 'Да', 'Останавливается на первом решающем элементе'], ['`findFirst/findAny`', '`Optional<T>`', 'Да', '`findAny` в параллельном потоке недетерминирован'], ['`min/max`', '`Optional<T>`', 'Нет', 'Нужен `Comparator`'], ['`forEach/forEachOrdered`', '`void`', 'Нет', 'Побочные эффекты; `forEachOrdered` сохраняет порядок']] },
                { type: 'code', lang: 'java', caption: 'reduce, anyMatch и findFirst', code: 'BigDecimal total = orders.stream()\n    .map(Order::total)\n    .reduce(BigDecimal.ZERO, BigDecimal::add);\n\nboolean hasUnpaid = orders.stream().anyMatch(order -> !order.isPaid());\nOptional<Order> firstLarge = orders.stream()\n    .filter(order -> order.total().compareTo(limit) > 0)\n    .findFirst();\nlong count = orders.stream().filter(Order::isPaid).count();' },
                { type: 'p', text: 'Не злоупотребляйте `forEach` для накопления результата: это побочный эффект, который ломает ленивость и параллелизм. Если нужен список — используйте `collect`/`toList`, если сумма — `reduce` или `summing...`, если нужна проверка — `anyMatch`. `count()` в некоторых случаях может быть выполнен без прохода по элементам (например, для `List`-источника), поэтому не полагайтесь на побочные эффекты внутри конвейера перед `count()`. `findFirst` на упорядоченном потоке детерминирован, `findAny` — нет; в последовательном потоке `findAny` обычно ведёт себя как `findFirst`, но контракт этого не гарантирует. `forEachOrdered` сохраняет порядок ценой параллелизма; используйте его только когда порядок действительно важен для побочного эффекта.' },
                { type: 'note', text: 'Не используйте `reduce` с изменяемой identity (например, `new ArrayList<>()`), потому что один и тот же объект может разделяться между потоками и накапливать мусор. Для изменяемых контейнеров применяйте `collect`, который создаёт отдельные контейнеры и объединяет их.' },
              ],
            },
            {
              id: 'java-l11-s3',
              title: 'map, flatMap, примитивные потоки и короткие замыкания',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`map` меняет каждый элемент, `flatMap` разворачивает вложенные потоки. Для вложенных коллекций `orders.stream().flatMap(order -> order.lines().stream())` даёт единый поток позиций. `mapMulti` (Java 16) — более экономная альтернатива, когда на один элемент нужно породить 0..n значений без создания промежуточного потока: `stream.mapMulti((order, sink) -> { ... sink.accept(...); })`. Примитивные потоки `IntStream`, `LongStream`, `DoubleStream` избавляют от боксинга и дают `sum`, `average`, `summaryStatistics`; для перехода обратно используйте `boxed()`, а для создания — `IntStream.range`, `IntStream.rangeClosed`, `mapToInt`. Не превращайте всё в `Stream<Integer>` без причины: на больших объёмах бокс заметен.' },
                { type: 'code', lang: 'java', caption: 'flatMap, mapToInt и Optional.stream', code: 'List<OrderLine> lines = orders.stream()\n    .flatMap(order -> order.lines().stream())\n    .toList();\n\nint units = orders.stream()\n    .flatMap(order -> order.lines().stream())\n    .mapToInt(OrderLine::quantity)\n    .sum();\n\nList<String> notes = orders.stream()\n    .map(Order::note)\n    .flatMap(Optional::stream)\n    .toList();' },
                { type: 'p', text: 'Операции `distinct`, `sorted`, `limit`, `skip`, `takeWhile`, `dropWhile` зависят от порядка и/или состояния. `distinct` использует `equals`/`hashCode` и хранит уже встреченные элементы; `sorted` буферизует весь поток; `limit`/`skip` могут остановиться раньше, но после `sorted` всё равно придётся отсортировать весь поток. `takeWhile`/`dropWhile` работают осмысленно на упорядоченном потоке и останавливаются на первом несоответствии; на неупорядоченном результате не определены. `peek` — только для отладки: он не должен менять элементы или внешнее состояние. Если нужен побочный эффект на каждый элемент, подумайте, не лучше ли `forEach` на границе или явный цикл; смешивать побочные эффекты с ленивым конвейером — источник трудноуловимых багов.' },
                { type: 'note', text: '`Stream.ofNullable` и `Optional.stream` избавляют от ручных проверок null внутри `flatMap`. Но не превращайте `Optional` в элемент коллекции только ради этого: лучше отфильтровать отсутствующие значения на границе.' },
              ],
            },
            {
              id: 'java-l11-s4',
              title: 'Optional: отсутствие значения без null',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`Optional<T>` явно выражает, что результата может не быть. Основное применение — возвращаемый тип метода поиска (`findById`, `findByEmail`). Он не предназначен для полей сущностей (JPA не умеет его маппить из коробки), параметров методов и элементов коллекций: пустая коллекция уже означает отсутствие элементов, а параметр `Optional` заставляет вызывающего оборачивать значение. `Optional` нельзя сериализовать как DTO-поле без дополнительной настройки; для API используйте null или отсутствие поля, а для внутреннего кода — `Optional` в возврате. `OptionalInt`/`OptionalLong`/`OptionalDouble` избегают боксинга в примитивных случаях.' },
                { type: 'code', lang: 'java', caption: 'Optional в сервисе и репозитории', code: 'public Optional<Customer> findByEmail(Email email) {\n    return repository.findByEmail(email.value());\n}\n\nString displayName = customers.findByEmail(email)\n    .map(Customer::name)\n    .filter(name -> !name.isBlank())\n    .orElse("Гость");\n\nCustomer customer = customers.findById(id)\n    .orElseThrow(() -> new CustomerNotFoundException(id));\n\ncustomers.findById(id).ifPresentOrElse(\n    customer -> log.info("Найден {}", customer.id()),\n    () -> log.warn("Клиент {} не найден", id));' },
                { type: 'p', text: 'Избегайте антипаттерна `if (optional.isPresent()) { optional.get() ... }`: используйте `map`, `flatMap`, `filter`, `orElseThrow`, `ifPresentOrElse`. Разница между `orElse` и `orElseGet` важна: `orElse(expensive())` вычисляет аргумент всегда, `orElseGet(() -> expensive())` — только при отсутствии значения. `Optional.of(null)` бросает NPE; для nullable-значений используйте `ofNullable`. `map` на пустом Optional не вызывает функцию; `flatMap` нужен, когда функция сама возвращает Optional. Не используйте Optional как «модный null» для каждого поля: это усложняет API и сериализацию. Если метод может вернуть «ничего» в исключительной ситуации, лучше исключение; если отсутствие — нормальный бизнес-случай, Optional уместен.' },
                { type: 'note', text: '`Optional.get()` без проверки — это замаскированный NPE. В новом коде используйте `orElseThrow()` с осмысленным исключением или функциональные методы. `Optional.isEmpty()` и `isPresent()` полезны для условий, но если вы всё время пишете `if (isPresent)`, возможно, API спроектирован неудобно.' },
              ],
            },
            {
              id: 'java-l11-s5',
              title: 'Когда выполняется filter',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Дан последовательный конвейер: `orders.stream().filter(this::isValid).findFirst()`. Первый элемент списка проходит проверку. Сколько раз будет вызван `isValid`?',
                options: [{ id: 'a', text: 'Столько, сколько элементов в списке' }, { id: 'b', text: 'Ровно один раз' }, { id: 'c', text: 'Ни разу, пока не будет вызван `collect`' }, { id: 'd', text: 'Два раза: при создании потока и при `findFirst`' }],
                correct: ['b'],
                explanation: 'Промежуточные операции ленивы, но `findFirst` — короткозамыкающая терминальная операция. Она запрашивает элементы по одному, пока не найдёт первый подходящий; после этого конвейер останавливается. Поэтому `isValid` вызывается один раз для первого элемента, а остальные не обрабатываются. Если бы терминальной операции не было, не выполнилось бы ничего.',
              },
            },
          ],
        },
        {
          id: 'java-l12',
          title: 'Collectors, параллельные потоки и функциональная композиция',
          minutes: 35,
          steps: [
            {
              id: 'java-l12-s1',
              title: 'Collectors: группировка и многокомпонентные агрегаты',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`Collectors` — набор готовых стратегий свёртки. `toList`, `toSet`, `toMap` создают коллекции; `joining` склеивает строки; `counting`, `summingInt`, `averagingDouble`, `summarizingInt` считают агрегаты; `groupingBy` группирует по классификатору; `partitioningBy` делит на две группы по предикату. Ключевая идея — downstream-коллектор: `groupingBy(Order::status, counting())` считает количество в каждой группе, `groupingBy(Order::status, mapping(Order::id, toList()))` собирает идентификаторы, `groupingBy(Order::status, filtering(Order::isPaid, toList()))` фильтрует внутри группы. Комбинируя downstream, можно получить сложную агрегацию без ручных циклов и промежуточных коллекций.' },
                { type: 'code', lang: 'java', caption: 'groupingBy, toMap с merge и partitioningBy', code: 'Map<OrderStatus, Long> counts = orders.stream()\n    .collect(Collectors.groupingBy(Order::status, Collectors.counting()));\n\nMap<String, BigDecimal> totalsBySku = lines.stream()\n    .collect(Collectors.toMap(\n        OrderLine::sku,\n        OrderLine::total,\n        BigDecimal::add));\n\nMap<Boolean, List<Order>> bySize = orders.stream()\n    .collect(Collectors.partitioningBy(\n        order -> order.total().compareTo(limit) > 0));' },
                { type: 'p', text: '`toMap` без merge-функции бросает `IllegalStateException` при дубликате ключа, а с null-значением — `NullPointerException`; если данные могут содержать дубликаты или null, задайте merge и заранее отфильтруйте/нормализуйте значения. `groupingBy` с null-классификатором бросает NPE, поэтому отсутствующие значения нужно заменять явным `UNKNOWN` или отфильтровывать. `partitioningBy` всегда возвращает две записи — для `true` и `false`, даже если группа пуста; это удобно для отчётов. `teeing` (Java 12) объединяет два коллектора и функцию-слиятель, например, считает сумму и количество для среднего за один проход. `collectingAndThen` позволяет применить финальное преобразование, например, обернуть результат в неизменяемую коллекцию.' },
                { type: 'table', head: ['Коллектор', 'Что делает', 'Подводный камень'], rows: [['`toList()`', 'Собирает в список', 'Не гарантирует изменяемость и тип; для API используйте `toList` или `collectingAndThen`'], ['`toSet()`', 'Собирает в множество', 'Удаляет дубликаты; порядок не гарантирован'], ['`toMap(k, v)`', 'Собирает карту', 'Дубликат ключа — исключение; null-значение — NPE'], ['`toMap(k, v, merge)`', 'Собирает карту с объединением', 'merge должна обрабатывать null корректно'], ['`groupingBy(f)`', 'Группирует по ключу', 'null-ключ — NPE; возвращает изменяемую карту'], ['`groupingBy(f, downstream)`', 'Группирует и агрегирует', 'downstream определяет тип значений'], ['`partitioningBy(p)`', 'Делит на true/false', 'Обе группы всегда присутствуют'], ['`joining(delimiter)`', 'Склеивает строки', 'Требует `CharSequence`; не добавляет разделитель в конец'], ['`teeing(c1, c2, merger)`', 'Два агрегата за проход', 'Нужна ассоциативная функция слияния']] },
                { type: 'note', text: '`Collectors.toMap` — частый источник production-ошибок: данные оказались неуникальными, и запрос падает с `IllegalStateException`. Если дубликаты возможны по бизнесу, всегда указывайте merge-функцию и тест на этот случай; если невозможны — проверяйте уникальность в БД и обрабатывайте нарушение.' },
              ],
            },
            {
              id: 'java-l12-s2',
              title: 'Параллельные потоки: когда и почему',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`stream.parallel()` делит работу на части и выполняет их в общем `ForkJoinPool.commonPool()`, который по умолчанию использует `availableProcessors() - 1` поток. Параллелизм помогает только при достаточном объёме данных, независимых вычислениях и хорошем разбиении источника. Лучшие источники — массивы, `ArrayList`, `IntStream.range`; `LinkedList`, `HashSet` и поток из итератора разбиваются плохо. Операции должны быть stateless и ассоциативными, без общих изменяемых структур. `forEach` с записью в общий список в параллельном потоке — гонка; используйте `collect`/`reduce` с корректными коллекторами. `findAny` в параллельном потоке не гарантирует первый элемент, `forEachOrdered` сохраняет порядок, но ограничивает параллелизм.' },
                { type: 'p', text: 'Параллельные потоки плохо подходят для блокирующего I/O: потоки commonPool заняты ожиданием, другие задачи приложения (в том числе `CompletableFuture.supplyAsync` без явного executor) голодают. Для I/O используйте виртуальные потоки или отдельный пул, а не `.parallel()`. Не создавайте собственный `ForkJoinPool` для каждого запроса и не пытайтесь «ускорить» так базу данных — параллельные запросы могут перегрузить БД и пул соединений. Измеряйте результат: JMH для микробенчмарков, нагрузочный тест для сервиса; на маленьких данных параллельный поток часто медленнее из-за накладных расходов на разбиение и слияние.' },
                { type: 'code', lang: 'java', caption: 'Параллельный поток без общего изменяемого состояния', code: 'long count = IntStream.range(0, 1_000_000)\n    .parallel()\n    .filter(value -> value % 3 == 0)\n    .count();\n\nMap<Boolean, List<Integer>> groups = IntStream.range(0, 1_000_000)\n    .parallel()\n    .boxed()\n    .collect(Collectors.partitioningBy(value -> value % 2 == 0));' },
                { type: 'table', head: ['Ситуация', 'Параллельный поток', 'Лучший инструмент'], rows: [['Большой массив, CPU-bound вычисления', 'Подходит после замера', '`parallelStream` или явный `ForkJoinPool`'], ['Блокирующий HTTP/JDBC в цикле', 'Не подходит', 'Виртуальные потоки, `ExecutorService`, асинхронный клиент'], ['Маленькая коллекция (< 10 000)', 'Обычно медленнее', 'Последовательный stream или цикл'], ['Общий изменяемый список', 'Гонка/потеря данных', '`collect`, `reduce`, синхронизированная структура'], ['Запрос к БД внутри stream', 'Перегрузка БД и пула', 'Батчинг, JOIN, явные границы конкурентности'], ['Нужен детерминированный первый элемент', '`findAny` не подходит', '`findFirst` в последовательном потоке']] },
                { type: 'note', text: '`parallelStream()` использует общий пул на всё приложение. Одна тяжёлая параллельная операция может замедлить другие задачи, которые тоже используют commonPool. Если параллелизм действительно нужен, изолируйте его и ограничьте число одновременных задач.' },
              ],
            },
            {
              id: 'java-l12-s3',
              title: 'Функциональная композиция и method references',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Композиция функций позволяет строить поведение из маленьких частей. `Function.andThen(g)` применяет `f`, затем `g`; `compose(g)` — сначала `g`, затем `f`. `Predicate.and/or/negate` комбинируют условия; `Consumer.andThen` выполняет два потребителя по порядку. `Comparator.comparing(...).thenComparing(...)` — тоже композиция, только для сравнения. Method reference бывает четырёх видов: статический (`Integer::parseInt`), связанный с экземпляром (`this::send`), несвязанный (`String::length`, где первый аргумент становится получателем) и конструктор (`ArrayList::new`). Ссылка короче лямбды, но только если она очевидна: `Order::isPaid` читается лучше, чем `o -> o.isPaid()`, а ссылка на перегруженный метод может потребовать контекста.' },
                { type: 'code', lang: 'java', caption: 'Композиция функций и именованный функциональный интерфейс', code: 'Function<Order, BigDecimal> total = Order::total;\nFunction<BigDecimal, String> format =\n    value -> value.setScale(2, RoundingMode.HALF_UP).toPlainString();\nFunction<Order, String> displayTotal = total.andThen(format);\n\n@FunctionalInterface\ninterface PriceRule {\n    Money apply(Order order);\n}\n\nPriceRule vipRule = order -> order.total().multiply(new BigDecimal("0.9"));\nMoney result = vipRule.apply(order);' },
                { type: 'p', text: 'Не превращайте композицию в головоломку. Цепочка из пяти `andThen` с лямбдами без имён плохо читается и плохо отлаживается; выделите промежуточные функции в методы с говорящими именами. Лямбда захватывает effectively final переменные и `this`; если внутри неё изменяется внешнее состояние, это побочный эффект, который усложняет тестирование и параллелизм. Для checked-исключений определите собственный функциональный интерфейс с `throws` и обрабатывайте на границе; не оборачивайте всё в `RuntimeException` без стратегии. В доменном API предпочитайте именованные интерфейсы (`PriceRule`, `DiscountPolicy`) обобщённым `Function<...>`: они документируют смысл и позволяют эволюционировать контракт.' },
                { type: 'note', text: '`Function.identity()` возвращает переданный аргумент — полезно в `Collectors.toMap(Order::id, Function.identity())`. Но если значение — это сам ключ, подумайте, не проще ли `Set` или `Map<Key, Value>` с явной семантикой; читаемость важнее краткости.' },
              ],
            },
            {
              id: 'java-l12-s4',
              title: 'Stream или цикл: критерии выбора',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Stream — инструмент для декларативного преобразования данных, а не замена всем циклам. Конвейер выигрывает, когда логика — это последовательность `filter`/`map`/`flatMap`/агрегация и когда важно выразить намерение. Обычный цикл выигрывает, когда есть сложное управление потоком (несколько выходов, `break`/`continue`, изменение нескольких коллекций), ранний выход по нескольким условиям, тяжёлая отладка или критичная производительность на маленьких данных. Не собирайте stream в список только чтобы сразу пройти по нему `forEach`; не пишите stream с побочными эффектами и не используйте `peek` для бизнес-логики. Читаемость важнее «функциональности»: код должны понимать коллеги, а не только компилятор.' },
                { type: 'list', items: ['Используйте stream для преобразований, фильтрации и агрегатов с понятной целью.', 'Оставляйте цикл для сложного ветвления, изменения нескольких структур и ранних выходов.', 'Не добавляйте `.parallel()` без нагрузочного теста и понимания источника/операций.', 'Не используйте `peek` и `forEach` для изменения внешнего состояния внутри конвейера.', 'Для отладки разбивайте длинный конвейер на именованные методы или промежуточные переменные.', 'Проверяйте, что коллекция не изменяется во время выполнения stream, иначе получите CME или неопределённый результат.', 'Помните о боксинге примитивов: `IntStream`/`LongStream` экономят память и CPU.', 'Пишите тесты на пустой поток, один элемент, дубликаты и null-значения — это частые границы.'] },
                { type: 'p', text: 'Производительность stream редко является главной причиной медленного сервиса. Сначала ищите N+1 запросы, лишние сетевые вызовы, отсутствие индексов, сериализацию больших объектов и неограниченные коллекции. Если вы подозреваете конкретный конвейер, измерьте его в изоляции (JMH) и в реальном приложении (JFR/профайлер), а не делайте вывод по синтаксису. Преждевременная оптимизация циклами часто ухудшает читаемость без выигрыша. И наоборот: декларативный конвейер с `groupingBy` может быть понятнее ручного цикла с `Map.computeIfAbsent` и меньше ошибаться на границах.' },
                { type: 'note', text: 'Код-ревью конвейера: проверьте ленивость, отсутствие побочных эффектов, обработку пустого результата, дубликаты ключей, null-элементы, порядок и параллелизм. Если на вопрос «что делает этот stream» нет ответа за 30 секунд, разбейте его на методы с именами.' },
              ],
            },
            {
              id: 'java-l12-s5',
              title: 'Перепишите подсчёт через groupingBy',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Дан список заказов. Исправьте конвейер: соберите `Map<OrderStatus, Long>` с количеством заказов для каждого статуса. Используйте `Collectors.groupingBy` и `Collectors.counting`, без явных циклов и без `toMap`.',
                starterCode: 'Map<OrderStatus, Long> counts = orders.stream()\n    .collect(Collectors.toMap(Order::status, order -> 1L));',
                placeholder: 'Map<OrderStatus, Long> counts = orders.stream()\n    .collect(Collectors.groupingBy(Order::status, Collectors.counting()));',
                mustInclude: [{ pattern: 'Collectors\\.groupingBy\\s*\\(', message: 'Сгруппируйте заказы через Collectors.groupingBy.' }, { pattern: 'Collectors\\.counting\\s*\\(', message: 'В качестве downstream используйте Collectors.counting.' }, { pattern: 'orders\\.stream\\s*\\(\\s*\\)', message: 'Источником должен быть поток заказов.' }, { pattern: '\\.collect\\s*\\(', message: 'Завершите конвейер операцией collect.' }],
                mustNotInclude: [{ pattern: '\\bfor\\s*\\(', message: 'Решение должно быть без явного цикла for.' }, { pattern: 'Collectors\\.toMap', message: 'toMap без merge-функции упадёт на дубликатах статуса; используйте groupingBy + counting.' }],
                explanation: '`groupingBy(Order::status, counting())` группирует элементы по статусу и применяет downstream-коллектор подсчёта к каждой группе. Результат — `Map<OrderStatus, Long>`. Исходный `toMap` пытался создать по записи на заказ и упал бы при втором заказе с тем же статусом, а не посчитал количество.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'java-m4',
      title: 'Исключения, I/O, конкурентность и виртуальные потоки',
      lessons: [
        {
          id: 'java-l13',
          title: 'Исключения и обработка ошибок',
          minutes: 30,
          steps: [
            {
              id: 'java-l13-s1',
              title: 'Иерархия Throwable и выбор типа',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В Java все ошибки и исключения наследуются от `Throwable`. Ветка `Error` (`OutOfMemoryError`, `StackOverflowError`, `LinkageError`) означает проблему JVM или окружения; перехватывать её в прикладном коде обычно не нужно, а иногда вредно — процесс может быть в неконсистентном состоянии. Ветка `Exception` делится на checked (наследники `Exception`, но не `RuntimeException`) и unchecked (`RuntimeException` и его наследники). Checked-исключение компилятор требует объявить или обработать; unchecked — нет. В современном backend-коде доменные ошибки чаще делают unchecked: их не нужно объявлять на каждом уровне, а граница API преобразует их в HTTP-ответ. Checked-исключения уместны там, где ошибка является ожидаемой частью контракта и вызывающий обязан её обработать (например, чтение файла), но не стоит превращать их в универсальный способ управления потоком.' },
                { type: 'code', lang: 'java', caption: 'Доменные исключения с контекстом и cause', code: 'public final class OrderNotFoundException extends RuntimeException {\n    private final OrderId orderId;\n\n    public OrderNotFoundException(OrderId orderId) {\n        super("Заказ " + orderId + " не найден");\n        this.orderId = orderId;\n    }\n\n    public OrderId orderId() { return orderId; }\n}\n\npublic final class OrderPersistenceException extends RuntimeException {\n    public OrderPersistenceException(String message, Throwable cause) {\n        super(message, cause);\n    }\n}\n\n// При трансляции сохраняем cause, чтобы не потерять стек и код ошибки.\ntry {\n    repository.save(order);\n} catch (SQLException e) {\n    throw new OrderPersistenceException("Не удалось сохранить заказ " + order.id(), e);\n}' },
                { type: 'table', head: ['Категория', 'Примеры', 'Как обрабатывать'], rows: [['Error', 'OutOfMemoryError, StackOverflowError, LinkageError', 'Не перехватывать в бизнес-коде; диагностировать и перезапускать'], ['Checked Exception', 'IOException, SQLException, InterruptedException', 'Обработать рядом с источником или транслировать на границе'], ['Unchecked (RuntimeException)', 'IllegalArgumentException, IllegalStateException, доменные исключения', 'Не объявлять; обрабатывать централизованно в API'], ['InterruptedException', 'Отмена/остановка потока', 'Восстановить флаг прерывания и завершить работу']] },
                { type: 'p', text: 'Перехватывайте только те исключения, которые действительно можете обработать или преобразовать. `catch (Exception e)` внизу бизнес-метода скрывает `NullPointerException`, ошибки программирования и баги библиотек, превращая их в «неизвестную ошибку». Если нужно добавить контекст, используйте `throw new DomainException("...", e)`, а не `e.printStackTrace()` и не пустой `catch`. Не используйте исключения для обычного ветвления (например, поиск в списке через исключение) — это дорого, запутывает поток управления и усложняет профилирование. Исключение должно быть исключительным событием или явной ошибкой контракта; для «не найдено» в API лучше `Optional`, для нарушения бизнес-правила — доменное исключение.' },
                { type: 'note', text: 'На собеседовании спросят, чем checked отличается от unchecked. Практический ответ: checked — часть сигнатуры и компилятор заставляет его обработать; unchecked — обычно ошибка программирования или доменная ошибка, которая всплывает до границы. В Spring транзакции по умолчанию откатываются на unchecked, а checked — нет (если не указан `rollbackFor`).' },
              ],
            },
            {
              id: 'java-l13-s2',
              title: 'try-with-resources и подавленные исключения',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`try-with-resources` гарантирует закрытие ресурсов, реализующих `AutoCloseable`, в порядке, обратном порядку объявления. Если тело try и `close()` бросают исключения, основное исключение из тела остаётся, а исключение из `close()` добавляется к нему как suppressed — его можно получить через `getSuppressed()`. Это лучше, чем `finally`, где исключение из `close()` может затереть основное. Ресурсы должны быть effectively final; их можно объявлять в заголовке try. `AutoCloseable.close()` может бросать checked-исключение, `Closeable` — более узкий вариант. Не используйте try-with-resources для того, что не является ресурсом (например, для транзакции): транзакция управляется через Spring, а не через `close()`.' },
                { type: 'code', lang: 'java', caption: 'Копирование потока и закрытие ресурсов', code: 'Path source = Path.of("input", "orders.csv");\nPath target = Path.of("processed", "orders.csv");\n\ntry (var in = Files.newInputStream(source);\n     var out = Files.newOutputStream(target)) {\n    in.transferTo(out);\n}\n\n// Для блокировок try/finally, а не try-with-resources.\nReentrantLock lock = new ReentrantLock();\nlock.lock();\ntry {\n    // критическая секция\n} finally {\n    lock.unlock();\n}' },
                { type: 'p', text: 'Трансляция исключений — важная часть архитектуры. JDBC бросает checked `SQLException`, Spring переводит его в unchecked `DataAccessException`; сервис может перевести инфраструктурную ошибку в доменную (`OrderPersistenceException`), сохранив `cause`; граница API — в `ProblemDetail` с понятным кодом и сообщением. При трансляции не теряйте причину и не дублируйте логирование на каждом уровне: если вы логируете и пробрасываете, в логах появится несколько записей одной ошибки. Логируйте один раз там, где ошибка обработана или где нужен контекст для расследования (обычно на границе или в фоновом обработчике), а в API возвращайте безопасное сообщение без стека, SQL и внутренних классов.' },
                { type: 'mermaid', caption: 'Путь ошибки от репозитория до ответа API', code: `flowchart LR
  R["Repository: SQLException"] --> T["Spring: DataAccessException"]
  T --> S["Service: доменное исключение с cause"]
  S --> L["Лог с контекстом и traceId"]
  S --> A["RestControllerAdvice"]
  A --> P["ProblemDetail: статус, код, детали"]` },
                { type: 'p', text: 'При закрытии нескольких ресурсов один сбой не должен мешать закрыть остальные; try-with-resources делает это за вас. Если вы пишете собственный `AutoCloseable`, сделайте `close()` идемпотентным и не бросайте исключение, если ресурс уже закрыт. Для сетевых клиентов и потоков проверяйте, кто владеет ресурсом: метод, который создал `InputStream`, должен его закрыть, если не передал владение явно. Возврат `Stream<Path>` из `Files.walk`/`Files.lines` требует закрытия потока (try-with-resources), иначе файловые дескрипторы останутся открытыми. Это частая причина «слишком много открытых файлов» в долгоживущем сервисе.' },
                { type: 'note', text: '`return` внутри `finally` подавляет исключение и меняет результат метода — не делайте так. `System.exit` в `finally` тоже недопустим. Если нужно гарантировать освобождение ресурса, используйте try-with-resources или явный `finally` без управления потоком.' },
              ],
            },
            {
              id: 'java-l13-s3',
              title: 'Ошибки API: ProblemDetail и границы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Клиенту нужен стабильный контракт ошибки, а не стектрейс. RFC 9457 задаёт формат Problem Details: поля `type`, `title`, `status`, `detail`, `instance` и расширения. Spring MVC поддерживает `ProblemDetail` и `ErrorResponse`; удобно возвращать его из `@RestControllerAdvice`. Статус должен соответствовать причине: 400 — синтаксически некорректный запрос, 401 — не аутентифицирован, 403 — нет прав, 404 — ресурс не найден, 409 — конфликт состояния (например, заказ уже подтверждён), 422 — семантически некорректные данные (если вы используете этот код), 429 — превышен лимит, 5xx — ошибка сервера. Не возвращайте 200 с полем `error` и не превращайте любую ошибку в 500.' },
                { type: 'code', lang: 'java', caption: 'Централизованный обработчик ошибок', code: '@RestControllerAdvice\nclass ApiExceptionHandler {\n    @ExceptionHandler(OrderNotFoundException.class)\n    ProblemDetail notFound(OrderNotFoundException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(\n            HttpStatus.NOT_FOUND, ex.getMessage());\n        problem.setTitle("Заказ не найден");\n        problem.setProperty("code", "ORDER_NOT_FOUND");\n        problem.setProperty("orderId", ex.orderId().value());\n        return problem;\n    }\n\n    @ExceptionHandler(OrderAlreadyConfirmedException.class)\n    ProblemDetail conflict(OrderAlreadyConfirmedException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(\n            HttpStatus.CONFLICT, "Заказ уже подтверждён");\n        problem.setTitle("Конфликт состояния");\n        problem.setProperty("code", "ORDER_ALREADY_CONFIRMED");\n        return problem;\n    }\n}' },
                { type: 'p', text: 'Для ошибок валидации добавьте в ProblemDetail список полей и сообщений, но не раскрывайте внутренние имена классов и SQL. Для 500 верните общий `code` и `traceId`, а подробности оставьте в логах. Сообщения об ошибках могут быть локализованы через `MessageSource`; код ошибки (`ORDER_NOT_FOUND`) должен быть стабильным, а текст — понятным пользователю. Если вы используете стандартные ошибки Spring MVC, включите `spring.mvc.problemdetails.enabled=true`, чтобы они тоже приходили в формате ProblemDetail; для собственных исключений это не обязательно, если вы возвращаете `ProblemDetail` явно. Помните: ошибки, выброшенные в фильтрах безопасности до входа в DispatcherServlet, не попадут в `@RestControllerAdvice` — для них настраивают `AuthenticationEntryPoint` и `AccessDeniedHandler`.' },
                { type: 'note', text: 'Не логируйте пароли, токены, номера карт и тела запросов целиком. В сообщении об ошибке для клиента не должно быть названий таблиц, SQL-запросов и стектрейсов: это и утечка информации, и плохой UX. Для 4xx логируйте на уровне WARN/INFO без стектрейса, для 5xx — ERROR со стектрейсом и контекстом.' },
              ],
            },
            {
              id: 'java-l13-s4',
              title: 'Логирование, повторы и надёжность',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Логируйте события, а не каждую строку кода. Используйте параметризованные сообщения SLF4J (`log.warn("Заказ {} не оплачен: {}", id, reason)`), чтобы не тратить ресурсы на конкатенацию, когда уровень логирования выключен. Исключение передавайте последним аргументом: `log.error("Не удалось сохранить заказ {}", id, e)` — тогда логгер напечатает стектрейс. Уровни: ERROR — сбой, требующий внимания; WARN — деградация или подозрительная ситуация; INFO — значимые бизнес-события; DEBUG/TRACE — диагностика, включаемая точечно. Добавляйте корреляционный идентификатор (`traceId`/`requestId`) через MDC или структурированные поля, но не логируйте персональные данные и секреты.' },
                { type: 'code', lang: 'java', caption: 'Логирование с контекстом и без дублирования', code: 'private static final Logger log = LoggerFactory.getLogger(PaymentService.class);\n\npublic PaymentResult charge(PaymentRequest request, int attempt) {\n    try {\n        return gateway.charge(request);\n    } catch (TransientPaymentException e) {\n        log.warn("Платёж для заказа {} не прошёл, попытка {}",\n                 request.orderId(), attempt, e);\n        throw e;\n    }\n}' },
                { type: 'p', text: 'Повторять операцию имеет смысл только при временной ошибке и только если операция идемпотентна или защищена ключом идемпотентности. Повтор с фиксированной паузой без ограничения попыток и без jitter создаёт синхронизированные волны нагрузки и добивает уже перегруженный сервис. Используйте экспоненциальную задержку с jitter, общий дедлайн на всю операцию, классификацию ошибок (4xx обычно не повторяют, кроме 408/429; 5xx и таймауты — можно), предохранитель (circuit breaker) и отдельный лимит параллельных вызовов. Для асинхронных побочных эффектов применяйте outbox: событие записывается в ту же транзакцию, что и изменение данных, а публикатор доставляет его с повторами и идемпотентной обработкой на стороне потребителя. Это гарантирует at-least-once, а не «ровно один раз» — проектируйте потребителя идемпотентным.' },
                { type: 'p', text: 'Ошибки нужно наблюдать: считайте количество 4xx/5xx по эндпоинтам, ошибки внешних вызовов, размеры очередей, число повторных попыток и срабатываний предохранителя. Алерты стройте на симптомах (рост ошибок, задержки, saturation), а не на каждом исключении. Для фоновых задач заведите dead-letter очередь или таблицу и регламент разбора: сообщение, которое не удалось обработать после N попыток, должно быть видимо и не теряться. В инциденте сначала остановите источник проблемы (нагрузка, ретраи, неверный релиз), затем восстановите сервис, и только потом разбирайте причину. Постмортем без поиска виновных, но с конкретными действиями, предотвращающими повтор, — часть production-культуры.' },
                { type: 'note', text: 'Повтор без идемпотентности — это дубликаты платежей, писем и заказов. Если операция меняет состояние, введите ключ идемпотентности (заголовок `Idempotency-Key`), храните результат по ключу и возвращайте тот же ответ на повтор. TTL ключа и область действия (пользователь + эндпоинт) должны быть явно определены.' },
              ],
            },
            {
              id: 'java-l13-s5',
              title: 'Закрытие ресурсов',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется конструкция, которая автоматически закрывает ресурсы, объявленные в её заголовке, в обратном порядке и сохраняет исключения из `close()` как suppressed? Напишите её название через дефис: `try-____`.',
                accepted: ['with-resources', 'with resources', 'try-with-resources', 'try with resources'],
                placeholder: 'with-resources',
                hint: 'Она появилась в Java 7 и работает с `AutoCloseable`.',
                explanation: 'Это `try-with-resources`. Ресурсы закрываются в обратном порядке; если тело try бросило исключение, а `close()` — ещё одно, основное исключение остаётся, а второе доступно через `getSuppressed()`. Для блокировок и других ресурсов без `AutoCloseable` используйте `try/finally`.',
              },
            },
          ],
        },
        {
          id: 'java-l14',
          title: 'I/O, файлы, сериализация и HTTP-клиент',
          minutes: 30,
          steps: [
            {
              id: 'java-l14-s1',
              title: 'Байты, символы и буферизация',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В Java есть два мира ввода-вывода: байтовые потоки (`InputStream`/`OutputStream`) и символьные (`Reader`/`Writer`). Байты — для бинарных данных, символы — для текста с определённой кодировкой. Соединяют их через `InputStreamReader`/`OutputStreamWriter` с явным `Charset`. С Java 18 кодировка по умолчанию — UTF-8 (JEP 400), но полагаться на неё в библиотечном коде всё равно не стоит: на границе файла, сети или БД указывайте `StandardCharsets.UTF_8` явно. Буферизация уменьшает число системных вызовов: `BufferedReader`/`BufferedWriter` или `Files.newBufferedReader`/`newBufferedWriter`. `InputStream.readAllBytes()` и `Files.readAllBytes()` загружают всё в память — для больших файлов это OOM; используйте потоковую обработку и `transferTo`.' },
                { type: 'code', lang: 'java', caption: 'Чтение строк и атомарная запись', code: 'try (var reader = Files.newBufferedReader(path, StandardCharsets.UTF_8)) {\n    String line;\n    while ((line = reader.readLine()) != null) {\n        process(line);\n    }\n}\n\nPath temp = Files.createTempFile(directory, "orders-", ".tmp");\nFiles.writeString(temp, json, StandardCharsets.UTF_8);\nFiles.move(temp, target,\n    StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);' },
                { type: 'p', text: 'Для работы с файлами используйте `java.nio.file.Path` и `Files`, а не устаревший `java.io.File`. `Files.walk`/`Files.list`/`Files.lines` возвращают потоки, которые нужно закрывать (try-with-resources), иначе дескрипторы утекают. При обходе директорий учитывайте символические ссылки (по умолчанию `walk` их не разыменовывает, но `FOLLOW_LINKS` может привести к циклам), права доступа и большие каталоги. При записи файла по пути, пришедшему от пользователя, нормализуйте путь (`toAbsolutePath().normalize()`) и проверяйте, что он остаётся внутри разрешённого каталога (`startsWith(base)`); иначе возможна path traversal-атака. Временные файлы создавайте через `Files.createTempFile`, а не вручную в предсказуемом месте.' },
                { type: 'note', text: 'Не используйте `FileReader`/`FileWriter` без явной кодировки в новом коде: они берут charset по умолчанию, который может отличаться на другой машине. Для текста всегда указывайте `StandardCharsets.UTF_8`, а для бинарных данных не пропускайте их через `Reader`/`Writer`.' },
              ],
            },
            {
              id: 'java-l14-s2',
              title: 'Файлы, сериализация и контракты JSON',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Java-сериализация (`ObjectInputStream`/`ObjectOutputStream`, `Serializable`) — небезопасный формат для внешних данных. Десериализация может создавать объекты произвольных классов и запускать код в цепочках gadget-ов; история уязвимостей Java-десериализации насчитывает десятки критических случаев. Не принимайте `Serializable`-потоки от недоверенных источников; для обмена используйте JSON (Jackson), Protobuf или другой формат с явной схемой. В Spring Boot 4 по умолчанию используется Jackson 3 (`tools.jackson.*`), Jackson 2 остаётся доступен для совместимости. Настройте `ObjectMapper` централизованно и не включайте `default typing` для входящих JSON: это открывает путь к полиморфной десериализации неожиданных классов.' },
                { type: 'code', lang: 'java', caption: 'Так делать нельзя для недоверенного входа', code: '// Опасно: поток может создать произвольный граф объектов.\ntry (var in = new ObjectInputStream(untrustedInput)) {\n    Object value = in.readObject();\n    process(value);\n}\n\n// Безопаснее: DTO с явными полями и JSON через настроенный Jackson.\nrecord CreateOrderRequest(String customerId, List<OrderLineDto> lines) {}\nCreateOrderRequest request = mapper.readValue(json, CreateOrderRequest.class);' },
                { type: 'p', text: 'Контракт JSON должен быть явным: имена полей, типы, обязательность, формат дат (ISO-8601), представление денег (строка/число с фиксированной точностью), поведение при неизвестных полях. DTO на record хорошо документируют контракт и защищают домен от случайного раскрытия полей. Не отдавайте JPA-сущности напрямую: ленивые связи могут упасть при сериализации, циклические ссылки — зациклить JSON, а служебные поля — утечь наружу. Для полиморфных данных используйте явный дискриминатор (`@JsonTypeInfo` с именем свойства) и ограниченный набор подтипов; валидируйте результат. Принимаемые файлы загружайте потоково, ограничивайте размер и тип, не храните их в webroot и не доверяйте имени файла. Для больших объёмов используйте объектное хранилище и presigned URL, а не передачу файла через сервис.' },
                { type: 'note', text: 'Spring Boot по умолчанию игнорирует неизвестные JSON-поля, что удобно для эволюции API, но может скрыть опечатку в имени поля. Для критичных контрактов включайте строгую проверку или контрактные тесты. Не включайте `FAIL_ON_UNKNOWN_PROPERTIES` глобально, если клиенты могут присылать новые поля в рамках версионирования.' },
              ],
            },
            {
              id: 'java-l14-s3',
              title: 'HTTP-клиент: таймауты, ошибки и повторы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Любой исходящий HTTP-вызов может зависнуть, поэтому таймауты обязательны на каждом уровне: connect timeout (установка соединения), read/response timeout (ожидание ответа) и общий дедлайн операции. Без них поток и соединение заняты бесконечно, пул исчерпывается, а сервис деградирует каскадно. В Spring используйте `RestClient` (синхронный, потокобезопасный после настройки) для MVC-приложений и `WebClient` для реактивных; не блокируйте event loop WebFlux обычным HTTP-клиентом. `RestClient` можно создать через автоконфигурируемый `RestClient.Builder`, задать базовый URL, фабрику запросов с таймаутами, интерцепторы для аутентификации и корреляции. Для Java API без Spring подойдёт `java.net.http.HttpClient` с явными `connectTimeout` и таймаутом запроса.' },
                { type: 'code', lang: 'java', caption: 'RestClient с таймаутами и базовым URL', code: '@Bean\nRestClient inventoryClient(RestClient.Builder builder) {\n    var factory = new SimpleClientHttpRequestFactory();\n    factory.setConnectTimeout(2_000);\n    factory.setReadTimeout(5_000);\n    return builder\n        .baseUrl("http://inventory:8080")\n        .requestFactory(factory)\n        .build();\n}' },
                { type: 'p', text: 'Ошибки HTTP нужно классифицировать: 4xx — обычно ошибка запроса или прав, повторять бессмысленно (кроме 408/429 с учётом `Retry-After`); 5xx и сетевые таймауты — временные, но повторять можно только идемпотентные операции или операции с ключом идемпотентности. Используйте экспоненциальную задержку с jitter, ограничение числа попыток, общий дедлайн и предохранитель, чтобы не усиливать перегрузку. `RestClient.retrieve()` преобразует 4xx/5xx в исключения; `exchange()` даёт доступ к статусу и заголовкам для тонкой обработки. Ошибки внешнего вызова переводите в доменные/инфраструктурные исключения с понятным сообщением, но не теряйте исходный статус и тело (без чувствительных данных) для диагностики. Для тестов используйте WireMock или MockWebServer: подменяйте таймауты, 5xx, медленные ответы и проверяйте, что повторы и предохранитель работают.' },
                { type: 'note', text: 'Таймаут клиента должен быть меньше таймаута вызывающего сервиса, а общий бюджет запроса — учитывать все последовательные вызовы. Иначе внешний вызов «съест» весь бюджет, и пользователь получит 504 вместо быстрого отказа. Наблюдайте latency, error rate и число повторов по каждому внешнему зависимому сервису.' },
              ],
            },
            {
              id: 'java-l14-s4',
              title: 'Загрузка файлов и потоковая обработка',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Загрузка файла — это недоверенный ввод большого размера. Ограничьте размер на уровне Spring (`spring.servlet.multipart.max-file-size` и `max-request-size`) и на уровне прокси/шлюза; проверяйте, что файл не пустой; не доверяйте расширению и `Content-Type`, а проверяйте сигнатуру (magic bytes) и при необходимости содержимое. Храните файлы вне webroot или в объектном хранилище, генерируйте собственное имя (UUID), не используйте исходное имя в пути. Для больших файлов не вызывайте `getBytes()` и не читайте всё в память: работайте с `InputStream` и потоково копируйте во временный файл/хранилище. После сохранения запускайте обработку асинхронно и возвращайте 202 Accepted, если пользователю не нужен немедленный результат.' },
                { type: 'code', lang: 'java', caption: 'Потоковое сохранение загруженного файла', code: '@PostMapping(value = "/imports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)\nResponseEntity<Void> importCsv(@RequestPart("file") MultipartFile file) {\n    if (file.isEmpty() || file.getSize() > MAX_BYTES) {\n        throw new InvalidUploadException("Недопустимый размер файла");\n    }\n    Path target = storageDir.resolve(UUID.randomUUID() + ".csv");\n    try (var in = file.getInputStream()) {\n        Files.copy(in, target);\n    } catch (IOException e) {\n        throw new UncheckedIOException("Не удалось сохранить файл", e);\n    }\n    importer.enqueue(target);\n    return ResponseEntity.accepted().build();\n}' },
                { type: 'p', text: 'Обработка большого CSV/JSON-потока тоже должна быть потоковой: читайте построчно или через `Files.lines`/Jackson streaming API, валидируйте каждую запись, накапливайте ошибки с номерами строк и ограничивайте размер батча. Вставку в БД делайте батчами в транзакциях разумного размера, а не одной гигантской транзакцией: иначе растут блокировки, WAL и потребление памяти, а ошибка в конце откатывает всё. Для импорта полезно хранить статус задания, прогресс и отчёт об ошибках. Не запускайте обработку файла в потоке HTTP-запроса, если она может занять минуты; используйте очередь и отдельный воркер. Следите за дисковым пространством и очищайте временные файлы, в том числе при ошибках.' },
                { type: 'list', items: ['Ограничьте размер файла на всех уровнях: приложение, прокси, шлюз.', 'Проверяйте содержимое и сигнатуру, а не только расширение.', 'Не используйте исходное имя файла в пути; генерируйте UUID и проверяйте `normalize().startsWith(base)`.', 'Читайте потоково; `getBytes()` и `readAllBytes()` допустимы только для небольших файлов с известным лимитом.', 'Храните файлы вне webroot/в объектном хранилище; выдавайте доступ по подписанным URL.', 'Обрабатывайте большие импорты асинхронно, батчами, с отчётом об ошибках и очисткой временных файлов.', 'Настраивайте обработку `MaxUploadSizeExceededException` как 413 ProblemDetail, а не 500.'] },
                { type: 'note', text: 'Загрузка файлов — частая точка атак: path traversal, zip bombs, XXE в XML, исполняемые файлы, переполнение диска. Не открывайте загруженный XML с включёнными внешними сущностями и не распаковывайте архивы без ограничений на размер и число файлов.' },
              ],
            },
            {
              id: 'java-l14-s5',
              title: 'Проверьте знания о I/O',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите все верные утверждения о вводе-выводе и сериализации в Java.',
                options: [{ id: 'a', text: '`Files.walk` и `Files.lines` возвращают потоки, которые нужно закрывать' }, { id: 'b', text: 'Нативная Java-десериализация безопасна для недоверенного входа, если классы реализуют `Serializable`' }, { id: 'c', text: 'Для текстовых файлов надёжнее явно указывать `StandardCharsets.UTF_8`, а не полагаться на кодировку по умолчанию' }, { id: 'd', text: '`InputStream.readAllBytes()` — правильный способ читать файл произвольного размера' }, { id: 'e', text: '`Files.move` с `ATOMIC_MOVE` позволяет атомарно заменить файл в пределах одной файловой системы' }],
                correct: ['a', 'c', 'e'],
                explanation: 'Нативная десериализация недоверенных данных опасна независимо от `Serializable`: возможны gadget-цепочки. `readAllBytes()` загружает весь файл в память и не подходит для больших данных. `Files.walk`/`lines` нужно закрывать, кодировку лучше задавать явно, а `ATOMIC_MOVE` даёт атомарную замену в пределах файловой системы (межфайловые системы могут не поддерживать атомарность).',
              },
            },
          ],
        },
        {
          id: 'java-l15',
          title: 'Потоки, память и ExecutorService',
          minutes: 35,
          steps: [
            {
              id: 'java-l15-s1',
              title: 'Модель памяти Java и happens-before',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Модель памяти Java (JMM) определяет, когда запись в переменную, сделанная одним потоком, гарантированно видна другому. Отношение happens-before задаётся, в частности, порядком выполнения в одном потоке, освобождением и захватом монитора, записью и чтением `volatile`, стартом и join потока, а также публикацией через final-поля корректно сконструированного объекта. Без такого отношения компилятор и процессор могут переупорядочить операции, а другой поток — увидеть устаревшее значение. Гонка данных (data race) — это одновременный доступ к переменной, где хотя бы одна операция запись, без синхронизации; результат не определён. `volatile` обеспечивает видимость и запрещает некоторые переупорядочивания, но не делает составные операции (`count++`) атомарными.' },
                { type: 'code', lang: 'java', caption: 'volatile для флага и AtomicInteger для счётчика', code: 'final class Worker implements Runnable {\n    private volatile boolean running = true;\n\n    @Override\n    public void run() {\n        while (running) {\n            // полезная работа\n        }\n    }\n\n    void stop() { running = false; }\n}\n\nAtomicInteger processed = new AtomicInteger();\nprocessed.incrementAndGet(); // атомарно\n// processed.get() + 1 и затем set() — уже не атомарно.' },
                { type: 'p', text: 'Для составных инвариантов используйте `synchronized`, `ReentrantLock` или атомарные классы с подходящей операцией (`compareAndSet`, `updateAndGet`, `compute`). `synchronized` обеспечивает и взаимное исключение, и видимость: выход из блока happens-before входа в блок с тем же монитором. Не используйте `Thread.stop`, `Thread.suspend`/`resume` — они оставляют объекты в неконсистентном состоянии и удалены/устарели. Прерывание потока кооперативно: `interrupt()` выставляет флаг, а блокирующие операции (`sleep`, `wait`, `take`, `join`) бросают `InterruptedException`. Если вы поймали `InterruptedException` и не можете завершиться, восстановите флаг `Thread.currentThread().interrupt()` и верните управление; не проглатывайте его молча. Для условного ожидания используйте `wait/notifyAll` или `Condition` с циклом проверки условия, а не `if`.' },
                { type: 'note', text: '`volatile` не гарантирует атомарность `i++` и не защищает несколько связанных полей. Если инвариант включает два поля, нужна блокировка или неизменяемый объект, публикуемый атомарно через `AtomicReference`. Не используйте `ThreadLocalRandom` как общий генератор для всех потоков — он хранит генератор в ThreadLocal.' },
              ],
            },
            {
              id: 'java-l15-s2',
              title: 'ExecutorService и размер пула',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`Executors.newFixedThreadPool` использует неограниченную `LinkedBlockingQueue`, `newCachedThreadPool` — неограниченное число потоков, а `newSingleThreadExecutor` — неограниченную очередь. Под нагрузкой это приводит к росту очереди или числа потоков и OOM. Для production-кода лучше явно создать `ThreadPoolExecutor` с ограниченной очередью, осмысленными core/max size, именованными потоками и политикой отказа. `ThreadPoolExecutor` принимает corePoolSize, maximumPoolSize, keepAlive, очередь, `ThreadFactory` и `RejectedExecutionHandler`. Политики: `AbortPolicy` (исключение), `CallerRunsPolicy` (задача выполняется в потоке вызывающего — естественное backpressure, но может блокировать HTTP-поток), `DiscardPolicy`/`DiscardOldestPolicy` (молча теряют задачи — обычно плохо).' },
                { type: 'mermaid', caption: 'Путь задачи через пул и БД', code: `flowchart LR
  R["HTTP-запросы"] --> Q["Очередь задач: 200"]
  Q --> W1["Worker 1"]
  Q --> W2["Worker 2"]
  Q --> WN["Worker N"]
  W1 --> H["HikariCP: 20 соединений"]
  W2 --> H
  WN --> H
  H --> DB[("PostgreSQL")]` },
                { type: 'code', lang: 'java', caption: 'Ограниченный пул с именованными потоками', code: 'ThreadPoolExecutor pool = new ThreadPoolExecutor(\n    8, 8, 0L, TimeUnit.MILLISECONDS,\n    new ArrayBlockingQueue<>(200),\n    Thread.ofPlatform().name("orders-worker-", 0).factory(),\n    new ThreadPoolExecutor.AbortPolicy());\n\ntry {\n    pool.submit(() -> processNextBatch());\n} finally {\n    pool.shutdown();\n    pool.awaitTermination(10, TimeUnit.SECONDS);\n}' },
                { type: 'p', text: 'Размер пула для блокирующих задач оценивают по формуле `N = cores × U × (1 + W/C)`, где `U` — целевая загрузка CPU (0..1), `W` — время ожидания (I/O), `C` — время вычислений. Для CPU-bound задач пул примерно равен числу ядер (или ядер + 1), для I/O-bound — больше. Но это только отправная точка: очередь, пул потоков и пул соединений с БД должны быть согласованы. Если 200 потоков одновременно захотят соединение из HikariCP с размером 20, 180 будут ждать; при таймауте соединения запросы начнут падать. Ограничивайте параллелизм на каждом уровне, задавайте таймауты и наблюдайте очередь, активные потоки, ожидание соединений. `ExecutorService` с Java 19 реализует `AutoCloseable`: `close()` инициирует orderly shutdown и ждёт завершения задач; это удобно в try-with-resources, но может блокироваться, если задачи не завершаются, поэтому добавляйте таймауты и отмену.' },
                { type: 'note', text: 'Не создавайте новый пул на каждый запрос и не используйте `Executors.newFixedThreadPool` в сервисе без ограничения очереди. Потоки — дорогой ресурс; их количество должно быть ограничено и наблюдаемо. Для коротких задач с блокирующим I/O в Java 21+ рассматривайте виртуальные потоки (следующий урок), но помните, что пул соединений всё равно ограничивает конкурентность.' },
              ],
            },
            {
              id: 'java-l15-s3',
              title: 'CompletableFuture и асинхронные композиции',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`CompletableFuture` позволяет запускать асинхронные операции и комбинировать их результаты без блокировки на каждом шаге. `supplyAsync`/`runAsync` запускают задачу, `thenApply` преобразует результат, `thenCompose` разворачивает вложенный future, `thenCombine` объединяет два независимых результата, `allOf`/`anyOf` ждут все/первый из набора. По умолчанию используется `ForkJoinPool.commonPool()`, но для блокирующих задач лучше передавать собственный executor (например, пул с ограниченным размером или executor виртуальных потоков). Без явного executor блокирующие задачи могут занять commonPool и замедлить другие части приложения, включая параллельные потоки.' },
                { type: 'code', lang: 'java', caption: 'Параллельные вызовы с общим таймаутом и fallback', code: 'CompletableFuture<Quote> first =\n    CompletableFuture.supplyAsync(() -> quotesA.fetch(id), executor);\nCompletableFuture<Quote> second =\n    CompletableFuture.supplyAsync(() -> quotesB.fetch(id), executor);\n\nQuote best = first.thenCombine(second, Quote::best)\n    .orTimeout(2, TimeUnit.SECONDS)\n    .exceptionally(ex -> Quote.fallback(id))\n    .join();' },
                { type: 'p', text: 'Обработка ошибок в `CompletableFuture` отличается от синхронного кода: исключение внутри этапа оборачивается в `CompletionException` и пробрасывается по цепочке; `join()` бросает unchecked `CompletionException`, `get()` — checked `ExecutionException`/`InterruptedException`. Методы `exceptionally`, `handle`, `whenComplete` позволяют обработать ошибку или побочный эффект; `orTimeout`/`completeOnTimeout` ограничивают ожидание. Отмена future не гарантирует остановку уже выполняющейся задачи, если она не проверяет прерывание. Не используйте fire-and-forget без обработки ошибок и наблюдаемости: исключение в таком future может потеряться. Контекст (MDC, SecurityContext, tenant) не переходит в другой поток автоматически; передавайте его явно или используйте инфраструктуру пропагации, иначе логи и проверки прав в асинхронной части будут некорректны.' },
                { type: 'note', text: 'Для простых блокирующих сценариев виртуальные потоки часто дают более читаемый код, чем цепочки `CompletableFuture`: пишите последовательный код, а масштабируемость получайте от планировщика. Future-композиции уместны, когда нужны параллельные независимые вызовы, таймауты и объединение результатов. Не смешивайте reactive-стек и блокирующие вызовы в одном потоке event loop.' },
              ],
            },
            {
              id: 'java-l15-s4',
              title: 'Блокировки, взаимные блокировки и ThreadLocal',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Взаимная блокировка (deadlock) возникает, когда потоки удерживают ресурсы и ждут ресурсы, удерживаемые друг другом. Классический пример — перевод между счетами: поток A блокирует счёт 1 и ждёт счёт 2, поток B — наоборот. Решения: единый порядок захвата блокировок, `tryLock` с таймаутом, уменьшение времени удержания, отказ от вложенных блокировок и запрет выполнения I/O/HTTP под блокировкой. `synchronized` проще и автоматически освобождается при выходе из блока/исключении; `ReentrantLock` даёт `tryLock`, прерываемое ожидание, fairness и несколько `Condition`. `ReadWriteLock` полезен при частых чтениях и редких записях, но не всегда быстрее `synchronized`; `StampedLock` даёт оптимистичные чтения, но не реентерабелен и требует аккуратности. Для одиночных счётчиков и ссылок используйте атомики, а не блокировки.' },
                { type: 'code', lang: 'java', caption: 'Единый порядок захвата счетов', code: 'void transfer(Account from, Account to, long amount) {\n    if (from.id() == to.id()) return;\n    Account first = from.id() < to.id() ? from : to;\n    Account second = first == from ? to : from;\n    synchronized (first) {\n        synchronized (second) {\n            from.debit(amount);\n            to.credit(amount);\n        }\n    }\n}' },
                { type: 'p', text: '`ThreadLocal` хранит значение, привязанное к потоку: удобно для контекста запроса, но опасно в пулах. Если не вызвать `remove()` в `finally`, значение переживёт задачу и достанется следующему запросу (утечка данных и памяти). В виртуальных потоках каждый поток создаётся на задачу, поэтому утечка между запросами меньше, но большое число одновременных потоков с тяжёлыми ThreadLocal-кэшами может съесть память. `InheritableThreadLocal` копирует значение в дочерние потоки при создании, но пулы создают потоки заранее, поэтому контекст может быть неверным. В Java 25 финальным стал `ScopedValue` — неизменяемое значение с ограниченной областью видимости, которое передаётся в дочерние задачи; он лучше подходит для контекста запроса/пользователя, чем ThreadLocal. Для MDC логирования используйте штатную интеграцию Micrometer/Logback и очищайте контекст.' },
                { type: 'note', text: 'Thread dump (`jcmd Thread.print -l`) показывает deadlock с участием мониторов; для `ReentrantLock` ищите ожидание в стеке. Не пытайтесь «починить» deadlock увеличением таймаута или повтором: найдите порядок захвата и устраните цикл. В распределённой системе локальная блокировка не защищает от конкурентных изменений в другом экземпляре — нужны транзакции, версионирование или распределённые механизмы.' },
              ],
            },
            {
              id: 'java-l15-s5',
              title: 'Рассчитайте размер пула',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'У сервиса 4 ядра. Задачи тратят 20 мс на вычисления и 180 мс ждут ответа внешнего API. Целевая загрузка CPU — 100%. Какой размер пула даст формула `N = cores × U × (1 + W/C)`?',
                correct: 40,
                tolerance: 0,
                placeholder: 'Число потоков',
                explanation: 'W/C = 180/20 = 9; N = 4 × 1 × (1 + 9) = 40. Это оценка для блокирующих задач, а не догма: учитывайте память, пул соединений с БД, лимиты внешнего API и реальную нагрузку. Для CPU-bound задач пул был бы около 4–5 потоков.',
              },
            },
          ],
        },
        {
          id: 'java-l16',
          title: 'Виртуальные потоки и Spring Boot 4',
          minutes: 35,
          steps: [
            {
              id: 'java-l16-s1',
              title: 'Как работают виртуальные потоки',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Платформенный поток — это обёртка над потоком ОС с большим стеком (обычно 1 МБ) и дорогим созданием. Виртуальный поток (JEP 444, финальный в Java 21) — лёгкая задача, которую JVM планирует на небольшое число carrier-потоков из ForkJoinPool. Стек виртуального потока хранится в heap и растёт по мере вызовов; при блокирующей операции (сеть, файл, `Thread.sleep`, ожидание монитора) виртуальный поток размонтируется (unmount) с carrier-потока, освобождая его для других задач. Когда операция завершается, поток монтируется обратно. Виртуальные потоки не ускоряют CPU-вычисления; они повышают пропускную способность при большом числе блокирующих ожиданий и позволяют писать простой последовательный код вместо асинхронных цепочек.' },
                { type: 'mermaid', caption: 'Виртуальные потоки на carrier-потоках', code: `flowchart LR
  V1["virtual thread 1: ждёт HTTP"] -->|"unmount"| C1["carrier 1"]
  V2["virtual thread 2: считает"] --> C1
  V3["virtual thread 3: ждёт JDBC"] --> C2["carrier 2"]
  V4["virtual thread 4"] --> C2
  C1 --> OS1["OS thread"]
  C2 --> OS2["OS thread"]` },
                { type: 'code', lang: 'java', caption: 'Executor на виртуальных потоках', code: 'try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (OrderId id : orderIds) {\n        executor.submit(() -> orderService.process(id));\n    }\n}' },
                { type: 'p', text: 'Виртуальные потоки не нужно пулировать: создание дешёвое, а пул лишает смысла масштабирование. Используйте `Executors.newVirtualThreadPerTaskExecutor()` или `Thread.ofVirtual().start(...)`, но ограничивайте количество одновременных обращений к внешним ресурсам семафором или пулом соединений. Виртуальный поток не отменяет backpressure: если 100 000 потоков одновременно пойдут в БД, пул соединений (например, 20) станет узким местом, а очереди и таймауты — источником ошибок. Виртуальные потоки не стоит использовать для долгих CPU-bound задач: они занимают carrier-потоки и не дают выигрыша. Большие `ThreadLocal`-кэши на каждый виртуальный поток тоже опасны: число одновременных потоков может быть огромным.' },
                { type: 'note', text: 'До Java 24 блокировка `synchronized` могла «прибивать» (pin) виртуальный поток к carrier-потоку: если внутри synchronized был долгий I/O, carrier не освобождался. JEP 491 (Java 24) устранил это для synchronized. Нативные вызовы (JNI, некоторые файловые операции) всё ещё могут привязывать поток — проверяйте JFR-событие `jdk.VirtualThreadPinned` и обновляйте зависимости.' },
              ],
            },
            {
              id: 'java-l16-s2',
              title: 'Pinning, ThreadLocal и ScopedValue',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Pinning — ситуация, когда виртуальный поток не может размонтироваться с carrier-потока и блокирует его. В Java 21–23 основная причина — `synchronized` вокруг блокирующей операции; в Java 24+ это исправлено (JEP 491). Остаются нативные вызовы и некоторые операции, которые JVM не умеет размонтировать. Диагностика: включите JFR и ищите события `jdk.VirtualThreadPinned`, либо снимите thread dump в формате JSON и посмотрите carrier-потоки. Если pinning вызван библиотекой, обновите её или замените блокировку на `ReentrantLock` (он не привязывает поток) вокруг I/O. Не отключайте виртуальные потоки из-за единичного случая, не разобравшись, где именно происходит pinning.' },
                { type: 'code', lang: 'java', caption: 'ScopedValue для контекста запроса', code: 'private static final ScopedValue<User> CURRENT_USER = ScopedValue.newInstance();\n\nvoid handle(User user) {\n    ScopedValue.where(CURRENT_USER, user).run(() -> service.process());\n}\n\nUser currentUser() {\n    return CURRENT_USER.get();\n}' },
                { type: 'p', text: '`ThreadLocal` и `ScopedValue` решают разные задачи. `ThreadLocal` — изменяемое значение, привязанное к потоку, которое нужно очищать; в пулах это источник утечек между задачами. `ScopedValue` (финальный в Java 25) — неизменяемое значение, доступное только внутри ограниченной области выполнения; оно автоматически «исчезает» при выходе из неё и наследуется дочерними задачами, что делает его удобным для пользователя, tenant, traceId. При этом не передавайте через ScopedValue изменяемые объекты, которые будут мутировать: это снова создаёт гонки. Для логов MDC по-прежнему часто использует ThreadLocal под капотом; библиотеки Micrometer/Logback умеют переносить контекст, но проверяйте это в асинхронных сценариях. Явная передача параметров остаётся самым простым и надёжным способом, если контекст нужен только нескольким методам.' },
                { type: 'note', text: 'Правило для ThreadLocal: всегда `remove()` в `finally`, особенно в пулах и на виртуальных потоках с долгоживущими задачами. Не используйте `InheritableThreadLocal` для контекста запроса в пулах: потоки создаются заранее, и значение может быть от другого запроса. Проверяйте, что SecurityContext и MDC не «протекают» между запросами в тестах.' },
              ],
            },
            {
              id: 'java-l16-s3',
              title: 'Виртуальные потоки в Spring Boot 4',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Boot поддерживает виртуальные потоки для встроенного Tomcat (и других контейнеров), а также для `@Async`-исполнения: свойство `spring.threads.virtual.enabled=true` включает виртуальные потоки для обработки запросов и автоконфигурируемых executor-ов. Это не меняет модель программирования: контроллеры и сервисы остаются блокирующими, но каждый запрос получает виртуальный поток. База данных, HTTP-клиенты и пулы соединений при этом не становятся безлимитными: HikariCP всё равно ограничивает число соединений, а внешние API — число одновременных запросов. Настраивайте пул соединений, таймауты и лимиты параллелизма осознанно, иначе виртуальные потоки просто переместят очередь из Tomcat в HikariCP или в память.' },
                { type: 'code', lang: 'yaml', caption: 'Включение виртуальных потоков и границы пула БД', code: 'spring:\n  threads:\n    virtual:\n      enabled: true\n  datasource:\n    hikari:\n      maximum-pool-size: 20\n      connection-timeout: 2000' },
                { type: 'code', lang: 'java', caption: 'Ограничение параллельных внешних вызовов семафором', code: 'private final Semaphore externalCalls = new Semaphore(50);\n\ntry (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (String sku : skus) {\n        executor.submit(() -> {\n            externalCalls.acquire();\n            try {\n                return inventoryClient.stock(sku);\n            } finally {\n                externalCalls.release();\n            }\n        });\n    }\n}' },
                { type: 'p', text: 'В Spring `@Async` работает через прокси, поэтому вызов из того же класса (self-invocation) не приведёт к асинхронному выполнению. Исключение из `void`-метода `@Async` не пробрасывается вызывающему; настройте `AsyncUncaughtExceptionHandler` и наблюдаемость. Возвращайте `CompletableFuture`/`Future`, если результат нужен, и помните о контексте (SecurityContext, MDC, tenant): он не всегда переносится автоматически. `@Scheduled` по умолчанию использует один поток планировщика; если задачи блокирующие и долгие, настройте пул планировщика или вынесите работу в отдельный executor. Виртуальные потоки не помогают `@Scheduled` автоматически, если планировщик не настроен на них. Для CPU-bound задач оставьте платформенные потоки с ограниченным пулом.' },
                { type: 'note', text: 'Включая виртуальные потоки, проверьте все библиотеки на pinning и на корректность с ThreadLocal. Проведите нагрузочный тест с реальной БД и внешними зависимостями: пропускная способность может вырасти, но p99 и ошибки зависят от пулов, таймаутов и блокировок. Не делайте вывод по синтетическому тесту с `Thread.sleep`.' },
              ],
            },
            {
              id: 'java-l16-s4',
              title: 'Structured concurrency и выбор модели',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Structured concurrency — подход, при котором дочерние задачи живут в ограниченной области родителя: родитель не завершается, пока дети не завершены (или отменены), а ошибка ребёнка отменяет остальных. В Java 25 API структурированной конкурентности (`StructuredTaskScope`) всё ещё является preview (JEP 505), поэтому не закладывайте его в production-код без готовности менять API при обновлении JDK. В финальном API можно использовать `ExecutorService.invokeAll(tasks, timeout, unit)` с виртуальными потоками: он запускает задачи, ждёт с таймаутом и отменяет незавершённые. Для простых сценариев «сделать N вызовов параллельно и дождаться всех» этого достаточно; для сложных деревьев задач и отмены следите за версией Java и статусом API.' },
                { type: 'code', lang: 'java', caption: 'Параллельные вызовы с общим таймаутом через invokeAll', code: 'List<Callable<Quote>> tasks = List.of(\n    () -> quotesA.fetch(id),\n    () -> quotesB.fetch(id));\n\ntry (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    List<Future<Quote>> futures = executor.invokeAll(tasks, 2, TimeUnit.SECONDS);\n    List<Quote> results = new ArrayList<>();\n    for (Future<Quote> future : futures) {\n        if (!future.isCancelled()) {\n            results.add(future.get());\n        }\n    }\n}' },
                { type: 'p', text: 'Выбор модели зависит от задачи и команды. Spring MVC + виртуальные потоки — хороший выбор для типичного CRUD/интеграционного сервиса с блокирующими JDBC и HTTP-клиентами: код остаётся последовательным, а масштабирование по ожиданиям даёт JVM. WebFlux/Reactive имеет смысл для потоковой обработки, SSE/WebSocket, очень большого числа одновременных соединений с неблокирующими драйверами и когда вся цепочка реактивна; смешивать блокирующий JDBC в event loop нельзя. Платформенный пул с ограничением — для CPU-bound задач и для библиотек, которые не дружат с виртуальными потоками. `CompletableFuture` — для параллельных независимых вызовов с явными таймаутами, когда нужен fan-out/fan-in. Не выбирайте модель «по моде»: измеряйте, учитывайте экосистему и сопровождаемость.' },
                { type: 'table', head: ['Модель', 'Когда подходит', 'Ограничения'], rows: [['MVC + виртуальные потоки', 'Блокирующие JDBC/HTTP, обычный CRUD, много ожиданий', 'Нужны лимиты на пулы и внешние вызовы; pinning в нативных библиотеках'], ['MVC + платформенный пул', 'CPU-bound, библиотеки без поддержки virtual threads', 'Число потоков ограничено; блокирующий I/O дорог'], ['WebFlux / Reactive', 'Потоки данных, SSE/WebSocket, неблокирующая цепочка', 'Сложнее отладка и стек; нельзя блокировать event loop'], ['CompletableFuture', 'Параллельные независимые вызовы, fan-out/fan-in', 'Нужны явные executor, таймауты и обработка ошибок'], ['@Async в Spring', 'Побочные эффекты, не влияющие на ответ', 'Прокси/self-invocation, потеря контекста, ошибки в void-методах']] },
                { type: 'note', text: 'Structured concurrency в Java 25 — preview. Если вы используете preview-функции, фиксируйте версию JDK, включайте `--enable-preview` в сборке и тестах и планируйте миграцию. Для production-кода на LTS лучше опираться на финальные API: виртуальные потоки, `ExecutorService`, `CompletableFuture`.' },
              ],
            },
            {
              id: 'java-l16-s5',
              title: 'Выберите тип потока',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Для каждой ситуации выберите тип потока, который лучше подходит.',
                columns: ['Виртуальный поток', 'Платформенный поток'],
                rows: [{ label: 'Блокирующий JDBC-запрос на 200 мс в обработке HTTP-запроса', correct: ['Виртуальный поток'] }, { label: 'Долгий CPU-bound расчёт: сжатие, шифрование, парсинг', correct: ['Платформенный поток'] }, { label: 'Сотни тысяч одновременных ожиданий ответа внешнего API', correct: ['Виртуальный поток'] }, { label: 'Пул из фиксированного числа рабочих потоков для CPU-задач', correct: ['Платформенный поток'] }, { label: 'Задача, удерживающая большой ThreadLocal-кэш на всё время жизни', correct: ['Платформенный поток'] }, { label: 'Много коротких задач с блокирующим сетевым вызовом', correct: ['Виртуальный поток'] }],
                explanation: 'Виртуальные потоки выигрывают там, где много блокирующих ожиданий и мало CPU-работы. Для CPU-bound задач и больших ThreadLocal-кэшей они не дают преимуществ и могут ухудшить ситуацию. Платформенный пул с фиксированным размером — правильный инструмент для CPU-нагрузки.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'java-m5',
      title: 'Spring Boot 4: DI, конфигурация, REST и валидация',
      lessons: [
        {
          id: 'java-l17',
          title: 'Spring Boot 4: контейнер, DI и жизненный цикл бинов',
          minutes: 35,
          steps: [
            {
              id: 'java-l17-s1',
              title: 'IoC-контейнер и определение бинов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring-приложение строится вокруг `ApplicationContext` — контейнера инверсии управления (IoC). Контейнер читает определения бинов (из компонентного сканирования, `@Configuration`/`@Bean`, импортов и автоконфигурации), создаёт экземпляры, внедряет зависимости, вызывает хуки жизненного цикла и управляет областью видимости. `@SpringBootApplication` объединяет `@SpringBootConfiguration`, `@EnableAutoConfiguration` и `@ComponentScan`: сканируется пакет главного класса и подпакеты, поэтому главный класс должен лежать в корне вашего пакета. `@Component`, `@Service`, `@Repository`, `@Controller`, `@RestController` — стереотипы, которые регистрируют класс как бин; `@Configuration` с `@Bean`-методами позволяет явно описать создание объектов, которые вы не хотите или не можете аннотировать. Автоконфигурация добавляет бины, только если вы не определили свои, и это ключевой механизм расширения Spring Boot.' },
                { type: 'mermaid', caption: 'Запуск контекста Spring Boot', code: `flowchart TD
  A["@SpringBootApplication"] --> B["Component scan"]
  A --> C["Auto-configuration imports"]
  A --> D["@Configuration / @Bean"]
  B --> E["Bean definitions"]
  C --> E
  D --> E
  E --> F["Instantiate + inject dependencies"]
  F --> G["BeanPostProcessor: before init"]
  G --> H["@PostConstruct / InitializingBean"]
  H --> I["BeanPostProcessor: after init, proxies"]
  I --> J["Application ready"]` },
                { type: 'code', lang: 'java', caption: 'Явная конфигурация и конструкторное внедрение', code: '@Configuration\nclass ClientConfiguration {\n    @Bean\n    RestClient inventoryClient(RestClient.Builder builder) {\n        return builder.baseUrl("http://inventory:8080").build();\n    }\n}\n\n@Service\nclass OrderService {\n    private final OrderRepository orders;\n    private final PaymentGateway payments;\n\n    OrderService(OrderRepository orders, PaymentGateway payments) {\n        this.orders = orders;\n        this.payments = payments;\n    }\n}' },
                { type: 'p', text: 'Жизненный цикл бина включает создание экземпляра, заполнение свойств, вызовы Aware-интерфейсов, `BeanPostProcessor` до инициализации, `@PostConstruct`/`InitializingBean`/init-method, `BeanPostProcessor` после инициализации (здесь часто создаются прокси для AOP), использование и разрушение (`@PreDestroy`/`DisposableBean`/destroy-method). Для singleton-бинов разрушение происходит при закрытии контекста; для prototype Spring не управляет разрушением после выдачи — ответственность на вызывающем. `BeanPostProcessor` — мощный механизм, но его бины создаются очень рано; не внедряйте в них обычные зависимости без понимания порядка. `@Lazy` откладывает создание, но не решает циклические зависимости по сути: это временная мера, которая может перенести ошибку на момент первого использования.' },
                { type: 'note', text: 'Singleton-бин в Spring — один на контекст, а не глобальный singleton на JVM. Он должен быть потокобезопасным: не храните в нём изменяемое состояние запроса в полях. Если нужен отдельный экземпляр на запрос, используйте scope `request` с прокси или передавайте состояние через параметры методов. Stateless-сервисы с финальными зависимостями — самый безопасный вариант.' },
              ],
            },
            {
              id: 'java-l17-s2',
              title: 'DI без магии: конструктор, границы и тестируемость',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Внедрение через конструктор делает зависимости явными, позволяет объявить поля `final` и не требует `@Autowired`, если конструктор один. Это облегчает чтение и unit-тесты: сервис можно создать вручную с фейковыми зависимостями без Spring-контекста. Внедрение через поле (`@Autowired private ...`) скрывает зависимости, мешает `final`, требует рефлексии в тестах и провоцирует циклические связи; оно оправдано только в legacy-коде или инфраструктурных классах, которые вы не контролируете. Внедрение через сеттер оставьте для действительно опциональных зависимостей или конфигурации фреймворка. Если у бина слишком много зависимостей, это сигнал, что он делает слишком много: разделите ответственность или выделите фасад/прикладной сервис.' },
                { type: 'code', lang: 'java', caption: 'Конструктор с явными зависимостями', code: '@Service\npublic final class OrderApplicationService {\n    private final OrderRepository orders;\n    private final PaymentGateway payments;\n    private final Clock clock;\n\n    public OrderApplicationService(OrderRepository orders,\n                                   PaymentGateway payments,\n                                   Clock clock) {\n        this.orders = Objects.requireNonNull(orders);\n        this.payments = Objects.requireNonNull(payments);\n        this.clock = Objects.requireNonNull(clock);\n    }\n}' },
                { type: 'table', head: ['Способ внедрения', 'Плюсы', 'Минусы'], rows: [['Конструктор', 'Явные зависимости, `final`, легко тестировать, ошибка на старте', 'Много параметров — сигнал о большой ответственности'], ['Сеттер', 'Опциональная зависимость, можно переконфигурировать', 'Зависимость не гарантирована при создании; изменяемое состояние'], ['Поле', 'Кратко', 'Скрытые зависимости, рефлексия в тестах, нельзя `final`'], ['`ObjectProvider`', 'Ленивое/опциональное получение, несколько кандидатов', 'Усложняет код; не злоупотребляйте'], ['`@Lookup`', 'Новый prototype-бин на каждый вызов', 'Магия прокси, труднее тестировать']] },
                { type: 'p', text: 'Если у зависимости несколько реализаций, используйте `@Primary` для реализации по умолчанию и `@Qualifier("name")` для выбора. Имена бинов по умолчанию — decapitalized имя класса, но лучше задавать явные имена (`@Service("stripePayments")`), если выбор по имени является частью конфигурации. `@ConditionalOnProperty` и профили помогают включать реализации в зависимости от окружения, но не превращайте конфигурацию в лабиринт условий. Проверяйте, что в контексте ровно один кандидат на роль: `NoUniqueBeanDefinitionException` лучше, чем случайный выбор. Bean overriding в Spring Boot отключён по умолчанию (`spring.main.allow-bean-definition-overriding=false`); включать его ради «чтобы запустилось» опасно — вы можете незаметно заменить бин фреймворка.' },
                { type: 'note', text: 'Циклическая зависимость — почти всегда сигнал о неправильной границе: A зависит от B, а B от A. Разорвите цикл, выделив третий компонент, применив события или инвертировав зависимость. `@Lazy` и `allow-circular-references=true` маскируют проблему, но оставляют тесную связность и усложняют тесты.' },
              ],
            },
            {
              id: 'java-l17-s3',
              title: 'Профили, условные бины и автоконфигурация',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Профили (`@Profile`, `spring.profiles.active`) включают набор бинов в зависимости от окружения. По умолчанию активен профиль `default`; профили можно группировать (`spring.profiles.group.dev=local,debug`). Используйте профили для различий в составе бинов (например, `LocalMailSender` vs `SmtpMailSender`), а для значений конфигурации (URL, таймауты, лимиты) — свойства и переменные окружения. Это уменьшает число комбинаций профилей и делает поведение предсказуемым. `@ConditionalOnProperty`, `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnBean` используются в автоконфигурации и собственных стартерах. Условия вычисляются при старте; если бин не создан, проверяйте отчёт об условиях (`--debug` или `debug=true`), а не гадайте.' },
                { type: 'code', lang: 'java', caption: 'Условная реализация по свойству', code: '@Configuration\nclass PaymentConfiguration {\n    @Bean\n    @ConditionalOnProperty(name = "payments.provider", havingValue = "sandbox")\n    PaymentGateway sandboxGateway() {\n        return new SandboxPaymentGateway();\n    }\n\n    @Bean\n    @ConditionalOnMissingBean(PaymentGateway.class)\n    @ConditionalOnProperty(name = "payments.provider", havingValue = "live", matchIfMissing = true)\n    PaymentGateway liveGateway(PaymentClient client) {\n        return new LivePaymentGateway(client);\n    }\n}' },
                { type: 'p', text: 'Автоконфигурация — это обычные `@Configuration`-классы, которые подключаются через файл `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (в Spring Boot 2.7+ и 4.x). В собственном стартере разделяйте модуль автоконфигурации и модуль-стартер: стартер — пустая зависимость, которая тянет нужные библиотеки и автоконфигурацию. Аннотируйте класс `@AutoConfiguration`, при необходимости используйте `@AutoConfigureBefore`/`@AutoConfigureAfter`, а бины делайте условными через `@ConditionalOnMissingBean`, чтобы пользователь мог переопределить поведение. Не сканируйте компоненты библиотеки через `@ComponentScan` — это ломает контроль пользователя и может конфликтовать с его бинами. Для тестирования автоконфигурации используйте `ApplicationContextRunner`: он позволяет задать классы, свойства и проверить, какие бины созданы, без запуска всего приложения.' },
                { type: 'p', text: 'Spring Boot 4 усилил модульность: автоконфигурации и стартеры разделены на более узкие модули, поэтому при обновлении проверяйте, какой стартер отвечает за нужную функцию. `spring-boot-starter-webmvc` подключает Spring MVC, `spring-boot-starter-webflux` — WebFlux, `spring-boot-starter-data-jpa` — JPA, `spring-boot-starter-security` — Spring Security, `spring-boot-starter-actuator` — Actuator. Для тестовых срезов есть отдельные стартеры (`spring-boot-starter-webmvc-test`, `spring-boot-starter-data-jpa-test`). Не подключайте одновременно MVC и WebFlux без понимания, какой стек будет выбран (Spring Boot выбирает MVC, если он есть, и WebFlux-бины могут не активироваться); для реактивного приложения исключите MVC-стартер. Исключать автоконфигурацию (`spring.autoconfigure.exclude`) стоит только с явной причиной и комментарием.' },
                { type: 'note', text: 'Профили — не замена конфигурации. Если у вас `application-dev.yml`, `application-test.yml`, `application-prod.yml` с десятками различий, высока вероятность, что какое-то окружение разъедется. Храните значения в переменных окружения/секретах, а профилями включайте только те бины, которые действительно различаются.' },
              ],
            },
            {
              id: 'java-l17-s4',
              title: 'Ошибки старта и отладка контекста',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Типичные ошибки старта: `NoSuchBeanDefinitionException` (нет бина или не подключён компонент/скан), `NoUniqueBeanDefinitionException` (несколько кандидатов), `BeanCurrentlyInCreationException` (циклическая зависимость), ошибка привязки/валидации `@ConfigurationProperties`, занятый порт, недоступная БД, упавшая миграция Flyway/Liquibase. Читайте не только верхнее сообщение, но и цепочку `Caused by`: часто корень — в `UnsatisfiedDependencyException` или `BeanCreationException`. Проверьте, что главный класс лежит в корневом пакете, что нужный стартер подключён, что `@ConfigurationProperties` зарегистрирован через `@ConfigurationPropertiesScan` или `@EnableConfigurationProperties`, а профиль/свойство действительно заданы. Не начинайте с `@Lazy` или отключения автоконфигурации: сначала поймите, какой бин и почему не создан.' },
                { type: 'code', lang: 'bash', caption: 'Отчёт об условиях и профиль при запуске', code: 'java -jar orders.jar --debug\njava -jar orders.jar --spring.profiles.active=local\njava -jar orders.jar --logging.level.org.springframework.boot.autoconfigure=DEBUG' },
                { type: 'p', text: 'Отчёт об условиях (`--debug`) показывает, какие автоконфигурации применились, какие не применились и почему (ConditionEvaluationReport). Это быстрее, чем читать исходники. Для тестов контекста используйте `ApplicationContextRunner` и `@SpringBootTest(properties = ...)`, а для проверки конкретного бина — `@SpringBootTest` с `@Autowired`/`ApplicationContext`. Помните о кэшировании контекстов: одинаковые конфигурации переиспользуются, разные профили/свойства/моки создают новые контексты и замедляют тесты. `@DirtiesContext` — крайняя мера, а не способ изолировать каждый тест.' },
                { type: 'p', text: 'Скорость старта важна для автоскейлинга и времени восстановления. `spring.main.lazy-initialization=true` ускоряет старт, но ошибки конфигурации всплывают позже, а первый запрос может быть медленным; используйте осознанно. AOT-обработка Spring и GraalVM native image уменьшают время старта и память, но требуют проверки reflection-конфигурации, сериализации и сторонних библиотек. CDS/AOT-кэш классов JDK может ускорить запуск без native image. Измеряйте старт на реальном образе и в целевой среде: локальный `mvn spring-boot:run` не показывает эффект контейнера и прогрева JIT. Если контекст не поднимается в CI, приложите полный лог и версию JDK/зависимостей — это сэкономит часы.' },
                { type: 'note', text: 'Не отключайте проверку циклических зависимостей и не включайте bean overriding «чтобы запустилось». Эти настройки скрывают архитектурные ошибки и могут привести к тому, что в production будет работать не тот бин, который вы ожидали. Исправляйте причину: разделите ответственность, введите интерфейс/событие, уберите лишнюю зависимость.' },
              ],
            },
            {
              id: 'java-l17-s5',
              title: 'Области видимости бинов',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски об областях видимости (scope) бинов Spring.',
                text: 'По умолчанию бин создаётся один раз на контекст — scope ____. Чтобы получить новый экземпляр на каждый HTTP-запрос, нужен scope ____, а новый экземпляр на каждое внедрение — scope ____.',
                blanks: [{ accepted: ['singleton'], hint: 'Один экземпляр на ApplicationContext' }, { accepted: ['request'], hint: 'Область HTTP-запроса' }, { accepted: ['prototype'], hint: 'Новый экземпляр при каждом получении бина' }],
                explanation: '`singleton` — один экземпляр на контекст (и он должен быть потокобезопасным), `request` — на HTTP-запрос (обычно с scoped proxy), `prototype` — новый экземпляр при каждом внедрении/получении. Prototype-бин, внедрённый в singleton, создаётся один раз при создании singleton; для нового экземпляра на каждый вызов нужен `ObjectProvider`/`@Lookup`.',
              },
            },
          ],
        },
        {
          id: 'java-l18',
          title: 'Конфигурация, профили и секреты',
          minutes: 30,
          steps: [
            {
              id: 'java-l18-s1',
              title: 'Внешняя конфигурация и приоритеты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Boot собирает конфигурацию из многих источников. Чем выше источник в порядке приоритета, тем сильнее он перекрывает нижние: аргументы командной строки, `SPRING_APPLICATION_JSON`, Java system properties, переменные окружения ОС, профильные файлы `application-{profile}` вне и внутри JAR, `application.yml` внутри JAR, `@PropertySource` и значения по умолчанию. Переменные окружения часто используют в контейнерах: `SPRING_DATASOURCE_URL` перекрывает `spring.datasource.url`. Relaxed binding позволяет задавать свойства в kebab-case, camelCase или через переменные окружения; для переменных окружения точки заменяются подчёркиваниями, а дефисы могут опускаться. Для собственных плейсхолдеров (`${DB_URL}`) имя переменной должно совпадать точно. Проверяйте фактическое значение через `/actuator/env` (защищённый) или тест, а не догадывайтесь.' },
                { type: 'mermaid', caption: 'Приоритет источников конфигурации сверху вниз', code: `flowchart TD
  A["Аргументы командной строки"] --> B["SPRING_APPLICATION_JSON / system properties"]
  B --> C["Переменные окружения ОС"]
  C --> D["application-{profile}.yml вне JAR"]
  D --> E["application-{profile}.yml внутри JAR"]
  E --> F["application.yml внутри JAR"]
  F --> G["@PropertySource и defaults"]` },
                { type: 'code', lang: 'yaml', caption: 'Внешние значения через переменные окружения', code: 'spring:\n  application:\n    name: orders\n  datasource:\n    url: ${DB_URL:jdbc:postgresql://localhost:5432/orders}\n    username: ${DB_USER}\n    password: ${DB_PASSWORD}\n  jpa:\n    hibernate:\n      ddl-auto: validate' },
                { type: 'p', text: 'Не храните секреты в `application.yml` и не коммитьте их в Git. Для разных окружений используйте внешние источники: переменные окружения, Kubernetes Secrets, Vault, AWS Secrets Manager, `spring.config.import=configtree:/etc/orders/secrets/` (файлы монтируются как свойства). `spring.config.import` умеет подключать дополнительные файлы и config tree; `optional:` позволяет не падать, если источник отсутствует, но для обязательных секретов лучше падать на старте, чем работать с пустым паролем. Значения по умолчанию вроде `${DB_PASSWORD:}` опасны: приложение может запуститься с пустым паролем и упасть позже; лучше явно требовать переменную. `spring.config.location`/`additional-location` используйте для внешних файлов в контейнере, но помните, что они меняют порядок поиска и могут неожиданно перекрыть встроенные значения.' },
                { type: 'note', text: 'Порядок приоритетов — источник частых сюрпризов: переменная окружения перекрывает `application.yml`, а профильный файл — базовый. Если значение «не применяется», проверьте, не задано ли оно выше по приоритету (например, в `JAVA_TOOL_OPTIONS` или в манифесте Kubernetes). Документируйте обязательные переменные и их значения по умолчанию в README/чарте.' },
              ],
            },
            {
              id: 'java-l18-s2',
              title: '@ConfigurationProperties: типизированная конфигурация',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`@ConfigurationProperties(prefix = "orders")` связывает группу свойств с типизированным объектом. Конструкторная привязка (constructor binding) с `record` даёт неизменяемую конфигурацию, которую нельзя случайно изменить во время работы. `@Validated` включает проверку Jakarta Bean Validation при старте: `@NotBlank`, `@Min`, `@NotNull` на компонентах record-а заставят приложение упасть, если конфигурация некорректна. Значения по умолчанию задаются через `@DefaultValue` на компоненте или в компактном конструкторе. Spring Boot поддерживает типы `Duration` (`5s`, `PT5S`), `DataSize` (`10MB`), enum, вложенные record-ы и списки. Регистрация: `@ConfigurationPropertiesScan` на главном классе или `@EnableConfigurationProperties(OrderProperties.class)` на конфигурации. `@Value("${orders.timeout}")` оставьте для одиночных значений, а группы свойств описывайте типизированно.' },
                { type: 'code', lang: 'java', caption: 'Record-конфигурация с валидацией и значениями по умолчанию', code: '@Validated\n@ConfigurationProperties(prefix = "orders")\npublic record OrderProperties(\n    @NotBlank String baseUrl,\n    @Min(1) @Max(10) int maxRetries,\n    @NotNull Duration timeout,\n    @DefaultValue("true") boolean auditEnabled) {\n}\n\n// На главном классе или конфигурации:\n@ConfigurationPropertiesScan\n@SpringBootApplication\nclass OrdersApplication {}' },
                { type: 'p', text: 'Преимущества типизированной конфигурации: IDE-подсказки и метаданные, единая точка валидации, отсутствие «магических» строк по всему коду, возможность передать объект в сервис и легко подменить его в тесте. Вложенные свойства (`orders.payment.timeout`) описывайте вложенными record-ами; списки и map-ы поддержаны, но для них проверка элементов требует аннотаций на элементе (`List<@NotBlank String>`) и понимания, что binding создаёт изменяемые коллекции. Неизменяемость record-а не делает неизменяемыми вложенные коллекции: делайте копию в компактном конструкторе, если конфигурация может быть переопределена. Не логируйте объект конфигурации целиком, если в нём есть секреты; для паролей и токенов используйте отдельные свойства/Secret и не добавляйте их в `toString`. Тестируйте привязку через `ApplicationContextRunner` с `withUserConfiguration` и `withPropertyValues`, а валидацию — тестом, что контекст не поднимается при неверных значениях.' },
                { type: 'note', text: '`@ConfigurationProperties` по умолчанию игнорирует неизвестные свойства, что удобно для эволюции, но может скрыть опечатку (`orders.max-reties`). Для критичных настроек включайте строгую привязку или проверяйте метаданные; как минимум покрывайте тестом ключевые свойства. Не используйте `@ConfigurationProperties` для чтения секретов из файлов, которые попадают в образ: секреты должны приходить из внешнего хранилища.' },
              ],
            },
            {
              id: 'java-l18-s3',
              title: 'Секреты, окружения и безопасность конфигурации',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Секреты (пароли БД, API-ключи, приватные ключи JWT, сертификаты) не должны попадать в Git, образ, логи или `/actuator/env`. В Kubernetes используйте `Secret` и монтируйте как переменные или файлы (`configtree`), в облаке — управляемый секрет-менеджер с ротацией и аудитом. Не передавайте секреты через `ARG`/`ENV` в Dockerfile: они остаются в слоях и истории образа. В приложении требуйте обязательные секреты на старте и не задавайте пустые значения по умолчанию. Ограничьте доступ к Actuator: `env`, `configprops`, `heapdump`, `threaddump` не должны быть публичными; значения свойств по умолчанию маскируются, но не полагайтесь только на это. Разделяйте учётные записи по сервисам и средам, выдавайте минимальные права, включайте аудит и ротацию. Для проверки конфигурации в CI используйте секреты CI-системы, а не файлы в репозитории.' },
                { type: 'code', lang: 'yaml', caption: 'Секрет как файл и как переменная в Kubernetes', code: '# Файлы секрета монтируются в /etc/orders/secrets,\n# имя файла становится именем свойства (db.password).\nspring:\n  config:\n    import: "configtree:/etc/orders/secrets/"\n---\nenv:\n  - name: DB_PASSWORD\n    valueFrom:\n      secretKeyRef:\n        name: orders-db\n        key: password' },
                { type: 'p', text: 'Профили и окружения: используйте `application-local.yml`, `application-test.yml` для локальных и тестовых значений по умолчанию, но production-конфигурацию передавайте внешне. Не включайте production-профиль по умолчанию. Проверяйте, что тестовый профиль не может случайно подключиться к production-БД: разные секреты, разные сети, разные учётные записи. В Docker Compose и Kubernetes передавайте параметры через environment/secret, а не копируйте `.env` в образ. Для JWT resource server issuer-uri и аудитория — тоже конфигурация; не хардкодьте их в коде. При ротации ключей предусмотрите период, когда принимаются и старый, и новый ключ (JWKS с несколькими ключами), иначе пользователи получат массовые 401.' },
                { type: 'note', text: 'Секреты могут попасть в логи через исключения, дампы, `toString` конфигурации, трассировки HTTP-клиентов и Actuator. Настройте фильтрацию/маскирование и проверяйте логи на наличие токенов. Ротация секрета без перезапуска требует механизма обновления (Spring Cloud Config/Vault/собственный), но для многих сервисов достаточно перезапуска с новым секретом — важно, чтобы он не был вшит в образ.' },
              ],
            },
            {
              id: 'java-l18-s4',
              title: 'Логирование и наблюдаемость конфигурации',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Boot по умолчанию использует Logback и настраивает уровни через `logging.level.*`. В production логи должны быть структурированными (JSON) и содержать корреляционные идентификаторы, чтобы их можно было сопоставить с трассами и метриками. Spring Boot поддерживает структурированное логирование через `logging.structured.format.console=ecs` (Elastic Common Schema) или `logstash`; для файлов — `logging.structured.format.file`. Не дублируйте логи в файл и stdout одновременно без причины: в контейнере логи собираются из stdout/stderr, файлы на локальном диске пода теряются. Уровни в production: INFO для значимых событий, WARN для деградации, ERROR для сбоев; DEBUG включайте точечно через Actuator `loggers` или переменную окружения, а не глобально.' },
                { type: 'code', lang: 'yaml', caption: 'Уровни и структурированный вывод', code: 'logging:\n  level:\n    root: INFO\n    com.example.orders: INFO\n  structured:\n    format:\n      console: ecs' },
                { type: 'p', text: 'Наблюдаемость — это метрики, логи и трассировки, связанные между собой. Actuator даёт health, info, metrics и Prometheus-эндпоинт; Micrometer собирает метрики JVM, HTTP, пулов соединений, кэшей и ваших счетчиков. Распределённая трассировка (Micrometer Tracing с OpenTelemetry или Brave) позволяет увидеть путь запроса через сервисы; в production семплируйте трассы (например, 5–10%), а в dev/staging можно 100%. Пробрасывайте `traceId`/`spanId` в логи и ответы об ошибках, чтобы поддержка могла найти запрос. Не логируйте тела запросов/ответов с персональными данными и токенами; для отладки используйте фильтры и семплирование. Настройте алерты на SLO (доля ошибок, latency p95/p99, saturation), а не на каждый Exception. Для конфигурации логируйте только безопасные параметры (профиль, версия, URL без кредов) на старте.' },
                { type: 'p', text: 'Проверьте, что приложение стартует с корректной конфигурацией: упадите на старте, если обязательное свойство отсутствует или невалидно. Это лучше, чем обнаружить проблему при первом запросе. `ApplicationAvailability` и события готовности помогают оркестратору понять, когда сервис готов; Actuator health с индикаторами БД, диска, внешних зависимостей должен иметь таймауты и не быть слишком тяжёлым. Если health-индикатор БД делает сложный запрос, он может увеличить нагрузку; используйте лёгкий `SELECT 1` с таймаутом. Для liveness не включайте внешние зависимости, иначе временная недоступность БД приведёт к перезапуску всех подов.' },
                { type: 'note', text: 'Не выставляйте `management.endpoints.web.exposure.include=*` в production. Открывайте только нужные эндпоинты (health, info, prometheus, metrics), выносите management-порт во внутреннюю сеть и защищайте его. `heapdump` и `threaddump` могут содержать секреты и персональные данные.' },
              ],
            },
            {
              id: 'java-l18-s5',
              title: 'Аннотация типизированной конфигурации',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой аннотацией помечают класс или record, чтобы связать его с префиксом внешней конфигурации (`orders.*`)? Напишите имя аннотации без пакета.',
                accepted: ['@ConfigurationProperties', 'ConfigurationProperties', '@configurationproperties', 'configurationproperties'],
                placeholder: '@...',
                hint: 'Она принимает атрибут `prefix` и часто используется вместе с `@Validated`.',
                explanation: '`@ConfigurationProperties(prefix = "orders")` включает релаксированную привязку свойств к компонентам класса/record. Для регистрации используйте `@ConfigurationPropertiesScan` или `@EnableConfigurationProperties`. `@Value` подходит для одиночных значений, но не для групп свойств с валидацией и метаданными.',
              },
            },
          ],
        },
        {
          id: 'java-l19',
          title: 'REST API на Spring MVC: контракт и клиенты',
          minutes: 35,
          steps: [
            {
              id: 'java-l19-s1',
              title: 'HTTP-контракт и контроллеры',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'REST-контракт начинается с семантики HTTP. GET безопасен и идемпотентен, PUT и DELETE идемпотентны, POST обычно создаёт ресурс и не обязан быть идемпотентным, PATCH может быть идемпотентным или нет в зависимости от операции. Ресурсы именуются существительными (`/orders`, `/orders/{id}`), а действия — методами и состоянием. Статусы: 200/201/202/204 для успеха, 400/401/403/404/409/422 для клиентских ошибок, 429 для лимитов, 5xx для ошибок сервера. `@RestController` объединяет `@Controller` и `@ResponseBody`; `@RequestMapping` на классе задаёт префикс, `@GetMapping`/`@PostMapping`/`@PutMapping`/`@PatchMapping`/`@DeleteMapping` — методы. `ResponseEntity` позволяет управлять статусом и заголовками, например `201 Created` с `Location` на созданный ресурс. Не возвращайте 200 для создания и не используйте 500 для ошибок валидации.' },
                { type: 'mermaid', caption: 'Путь HTTP-запроса через Spring MVC', code: `flowchart LR
  C["Клиент"] --> F["Фильтры сервлета / SecurityFilterChain"]
  F --> D["DispatcherServlet"]
  D --> M["HandlerMapping"]
  M --> CT["Контроллер: @Valid, @RequestBody"]
  CT --> S["Сервис приложения"]
  S --> R["Репозиторий / JPA"]
  S --> H["HTTP-клиент"]
  CT --> E["@RestControllerAdvice"]
  E --> C` },
                { type: 'code', lang: 'java', caption: 'Контроллер создания и чтения заказа', code: '@RestController\n@RequestMapping("/api/v1/orders")\nclass OrderController {\n    private final OrderService orders;\n\n    OrderController(OrderService orders) {\n        this.orders = orders;\n    }\n\n    @PostMapping\n    ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest request) {\n        OrderId id = orders.create(request);\n        OrderDto body = orders.get(id);\n        return ResponseEntity\n            .created(URI.create("/api/v1/orders/" + id.value()))\n            .body(body);\n    }\n\n    @GetMapping("/{id}")\n    OrderDto get(@PathVariable long id) {\n        return orders.get(new OrderId(id));\n    }\n}' },
                { type: 'p', text: 'Версионируйте API осознанно: URI (`/api/v1/...`) прост и заметен, заголовок или media type дают более чистые URL, но сложнее в отладке и кэшировании. Spring Framework 7 добавил встроенную поддержку версионирования API; выбирайте стратегию и фиксируйте её в контракте. Обратная совместимость важнее «красоты»: добавляйте поля, не удаляйте и не меняйте их смысл без мажорной версии, документируйте deprecation и срок поддержки. Для документации используйте OpenAPI-контракт (например, через springdoc) и контрактные тесты; клиентские SDK генерируйте из спецификации. Не допускайте, чтобы DTO контроллера напрямую был JPA-сущностью: это связывает API со схемой БД и раскрывает служебные поля.' },
                { type: 'note', text: 'Не используйте `@RequestMapping` без HTTP-метода на публичном эндпоинте: он принимает все методы и может открыть неожиданные операции. Явно указывайте `@GetMapping`, `@PostMapping` и т. д. Для `PUT`/`DELETE` проверяйте идемпотентность и повторяемость; для `POST` с созданием ресурса продумайте ключ идемпотентности.' },
              ],
            },
            {
              id: 'java-l19-s2',
              title: 'DTO, маппинг и пагинация',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'DTO отделяет API от домена и БД. Request-DTO валидируется на границе, response-DTO содержит только то, что нужно клиенту, и не раскрывает пароли, внутренние id, аудит и ленивые связи. Records хорошо подходят для DTO: контракт явный, поля финальны, а Jackson 3 в Spring Boot 4 умеет их сериализовать/десериализовать. Маппинг можно делать вручную (для простых случаев это часто лучший вариант) или через MapStruct; главное — не смешивать маппинг с бизнес-логикой и не сериализовать сущности. Для вложенных коллекций используйте `List<OrderLineDto>` и валидируйте элементы. Если API должно возвращать страницу, используйте единый контракт: `content`, `page`, `size`, `totalElements`, `totalPages`; не отдавайте `Page` Spring Data напрямую, если его JSON-формат может измениться или содержит лишние поля.' },
                { type: 'code', lang: 'java', caption: 'DTO и маппинг страницы', code: 'public record OrderDto(long id, String number, String status,\n                       BigDecimal total, Instant createdAt) {\n    static OrderDto from(Order order) {\n        return new OrderDto(order.id().value(), order.number(),\n            order.status().name(), order.total().amount(), order.createdAt());\n    }\n}\n\nPage<OrderDto> page = repository.findAll(pageable).map(OrderDto::from);' },
                { type: 'p', text: 'Пагинация: ограничьте максимальный размер страницы, сортировку — белым списком полей, а для больших таблиц используйте cursor-пагинацию (по `(created_at, id)`), потому что `OFFSET` на больших смещениях дорог. Сортировка должна иметь стабильный tie-breaker (`createdAt`, затем `id`), иначе записи могут дублироваться или пропадать между страницами. `Page` выполняет дополнительный `count`-запрос; если он не нужен, используйте `Slice` (есть ли следующая страница) или отдельный счётчик. Не позволяйте клиенту задавать произвольный `sort` по полям, которых нет в индексе или которые не должны быть видны. Для DTO-проекций используйте конструкторные выражения/интерфейсные проекции, чтобы не тянуть из БД лишние колонки; но помните, что проекции могут усложнить запросы и не заменяют нормальное проектирование индексов.' },
                { type: 'note', text: 'Сериализация JPA-сущности в JSON — распространённая ошибка: ленивые связи приводят к `LazyInitializationException` или N+1, двунаправленные связи — к бесконечной рекурсии, а служебные поля — к утечке. Используйте DTO и маппинг внутри транзакции; не включайте `spring.jpa.open-in-view=true` как «лекарство».' },
              ],
            },
            {
              id: 'java-l19-s3',
              title: 'HTTP-клиенты и интеграции',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Для исходящих вызовов в Spring Boot 4 используйте `RestClient` (синхронный) или `WebClient` (реактивный). `RestClient` потокобезопасен после настройки, поддерживает базовый URL, таймауты, интерцепторы и декларативные HTTP-интерфейсы через `@HttpExchange`. Spring Boot 4 умеет автоматически регистрировать такие интерфейсы; при ручной настройке используется `HttpServiceProxyFactory` с `RestClientAdapter`. Декларативный клиент удобен, но не скрывает необходимость таймаутов, обработки ошибок и наблюдаемости. Не создавайте новый `RestClient` на каждый запрос: настройте бин и переиспользуйте соединения. Для реактивного стека не блокируйте event loop синхронным JDBC/RestClient.' },
                { type: 'code', lang: 'java', caption: 'Декларативный HTTP-интерфейс', code: '@HttpExchange("/inventory")\ninterface InventoryClient {\n    @GetExchange("/{sku}")\n    StockLevel stock(@PathVariable String sku);\n\n    @PostExchange("/reservations")\n    Reservation reserve(@RequestBody ReserveRequest request);\n}' },
                { type: 'p', text: 'Обработка ошибок: `RestClient.retrieve()` преобразует 4xx/5xx в `HttpClientErrorException`/`HttpServerErrorException` (или их подклассы); `exchange()` даёт доступ к `ResponseEntity` для разбора тела и заголовков. Маппьте внешние ошибки в доменные/инфраструктурные исключения с кодом и корреляционным id, но не пробрасывайте стек и сырое тело клиенту. Таймауты задавайте на connect и read; общий дедлайн операции должен учитывать все последовательные вызовы. Повторы — только для временных ошибок и идемпотентных операций, с backoff/jitter и ограничением; для неидемпотентных POST используйте ключ идемпотентности. Предохранитель (Resilience4j или собственный) защищает от каскадных сбоев, но должен иметь понятную политику и метрики. Тестируйте клиент с WireMock/MockWebServer: проверяйте таймауты, 5xx, 429, корректность заголовков и идемпотентность повторов.' },
                { type: 'p', text: 'Наблюдаемость исходящих вызовов: метрики latency/error rate по каждому зависимому сервису, трассировка (W3C `traceparent`), логи с `traceId` и именем операции. Не логируйте токены и тела с персональными данными; для отладки используйте заголовок корреляции. Если внешний сервис деградировал, приложение должно деградировать предсказуемо: вернуть кэшированный/упрощённый ответ, поставить задачу в очередь или вернуть понятную ошибку 503, а не висеть до таймаута. Circuit breaker и bulkhead (ограничение параллельных вызовов) помогают локализовать сбой. Не превращайте синхронный вызов внешнего сервиса в обязательный шаг транзакции БД: держите транзакцию короткой, используйте outbox/события для побочных эффектов.' },
                { type: 'note', text: 'У HTTP-клиента по умолчанию может не быть таймаута или он очень большой. Всегда задавайте connect/read timeout и проверяйте, что они меньше бюджета запроса пользователя. Для цепочки из трёх вызовов по 2 секунды общий таймаут 3 секунды не спасёт: один медленный вызов уже превысит бюджет.' },
              ],
            },
            {
              id: 'java-l19-s4',
              title: 'Надёжность и эксплуатация API',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Идемпотентность создания: клиент присылает `Idempotency-Key`, сервер сохраняет результат первой обработки и на повтор возвращает тот же ответ, не создавая дубль. Ключ должен быть привязан к пользователю и эндпоинту, иметь TTL и храниться в БД/Redis с атомарной проверкой. Для обновлений используйте оптимистичную блокировку (`@Version`) и `ETag`/`If-Match`: клиент получает версию ресурса, при конфликте — 409/412, а не молчаливое перезаписывание чужих изменений. Не используйте `PUT` для частичного обновления и не смешивайте семантику `PATCH` с полной заменой. Ограничивайте размер запроса, число элементов в batch-операциях и частоту вызовов (rate limiting на шлюзе или в приложении).' },
                { type: 'code', lang: 'java', caption: 'Идемпотентное создание заказа', code: '@PostMapping("/orders")\nResponseEntity<OrderDto> create(\n    @RequestHeader("Idempotency-Key") String idempotencyKey,\n    @Valid @RequestBody CreateOrderRequest request) {\n    return orders.createIdempotent(idempotencyKey, request);\n}' },
                { type: 'p', text: 'Кэширование ответов: `Cache-Control`, `ETag`, `Last-Modified` уместны для GET-ресурсов, но не для персонализированных данных без правильного `Vary`/приватности. Инвалидация кэша должна быть частью контракта; TTL — компромисс, а не замена инвалидации. CORS настраивайте явно для браузерных клиентов: разрешённые origins, методы, заголовки, credentials; не используйте `*` вместе с credentials. CSRF защищает cookie/session-аутентифицированные запросы; для stateless bearer-API он обычно отключается, но не отключайте его «на всякий случай» в браузерном приложении. Заголовки безопасности (HSTS, `X-Content-Type-Options`, CSP, frame-ancestors) настраивайте на шлюзе или в Spring Security. Защищайте Actuator и внутренние эндпоинты; не выставляйте `heapdump` наружу.' },
                { type: 'p', text: 'Эксплуатация: метрики по эндпоинтам (RED: rate, errors, duration), трассировка, структурированные логи с correlation id, health/readiness. Ошибки 5xx должны быть редкими и алертить; 4xx — сигнал о проблемах клиента/контракта, но рост 429/401 тоже важен. Нагрузочное тестирование (k6/Gatling) помогает найти узкие места до production; проверяйте p95/p99, а не только среднее. Для API с внешними зависимостями важны таймауты, retry budget, circuit breaker и деградация. Документируйте коды ошибок, лимиты, политику версионирования и deprecation. Контракт API — это обязательство перед клиентами; меняйте его с версией и миграционным периодом.' },
                { type: 'note', text: 'Идемпотентность — не только про POST. Повторные сообщения из очереди, ретраи HTTP-клиента и повторные нажатия пользователя могут вызвать одну и ту же операцию. Делайте обработчики идемпотентными на уровне бизнес-ключа (номер заказа, ключ платежа), а не только на уровне HTTP-заголовка.' },
              ],
            },
            {
              id: 'java-l19-s5',
              title: 'Напишите POST-эндпоинт с валидацией',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите метод контроллера для создания заказа: `POST /orders`, тело `CreateOrderRequest` с валидацией, ответ `201 Created` с телом `OrderDto`. Используйте `ResponseEntity`, `@Valid` и `@RequestBody`. Не используйте внедрение зависимостей через поле.',
                starterCode: '@PostMapping("/orders")\nOrderDto create(@RequestBody CreateOrderRequest request) {\n    return service.create(request);\n}',
                placeholder: '@PostMapping("/orders")\nResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest request) {\n    OrderDto created = service.create(request);\n    return ResponseEntity.status(HttpStatus.CREATED).body(created);\n}',
                mustInclude: [{ pattern: '@PostMapping\\s*\\(', message: 'Укажите HTTP-метод POST через @PostMapping.' }, { pattern: '@Valid\\s+@RequestBody|@RequestBody\\s+@Valid', message: 'Включите валидацию тела через @Valid.' }, { pattern: '@RequestBody', message: 'Примите тело запроса через @RequestBody.' }, { pattern: 'ResponseEntity\\s*<\\s*OrderDto\\s*>', message: 'Верните ResponseEntity<OrderDto>.' }, { pattern: 'CREATED|created\\s*\\(', message: 'Установите статус 201 Created.' }],
                mustNotInclude: [{ pattern: '@Autowired', message: 'Не используйте field injection через @Autowired в этом решении.' }],
                explanation: '`@Valid` запускает Bean Validation для тела запроса, `@RequestBody` связывает JSON с DTO. `ResponseEntity.status(HttpStatus.CREATED).body(created)` или `ResponseEntity.created(uri).body(created)` возвращает 201 и тело. В реальном API добавьте `Location` на созданный ресурс; внедрение зависимостей делайте через конструктор.',
              },
            },
          ],
        },
        {
          id: 'java-l20',
          title: 'Bean Validation и контракт ошибок API',
          minutes: 30,
          steps: [
            {
              id: 'java-l20-s1',
              title: 'Bean Validation в Spring MVC',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Bean Validation (Jakarta Validation 3.1 в Spring Boot 4) описывает ограничения декларативно. Основные аннотации: `@NotNull`, `@NotBlank`, `@NotEmpty`, `@Size`, `@Min`, `@Max`, `@Positive`, `@Email`, `@Pattern`, `@Past`, `@Future`, `@DecimalMin`, `@Digits`. В MVC `@Valid` на `@RequestBody` запускает валидацию и каскад для вложенных объектов; без `@Valid` ограничения на DTO не выполняются, даже если они объявлены. Для коллекций используйте `List<@Valid OrderLineDto>` или `List<@NotBlank String>`, чтобы ограничения применялись к элементам. Для групп валидации (create/update) можно использовать `@Validated(Create.class)` на параметре/классе и `@GroupSequence`. Ограничения на `@RequestParam`/`@PathVariable` в Spring MVC проверяются встроенной валидацией методов (Spring Framework 6.1+); на сервисах для этого нужен `@Validated` на классе. Не дублируйте `@Validated` на контроллере без необходимости — возможна двойная валидация и другой тип исключения.' },
                { type: 'code', lang: 'java', caption: 'Request-DTO с валидацией и вложенными элементами', code: 'public record CreateOrderRequest(\n    @NotBlank @Size(max = 100) String customerId,\n    @NotEmpty List<@Valid OrderLineRequest> lines,\n    @Size(max = 64) String couponCode) {\n}\n\npublic record OrderLineRequest(\n    @NotBlank String sku,\n    @Min(1) @Max(1000) int quantity) {\n}' },
                { type: 'p', text: 'Сообщения об ошибках должны быть понятны пользователю и не раскрывать внутренние детали. Для интернационализации используйте `MessageSource` и ключи сообщений, а не длинные русские строки в аннотациях, если API многоязычный. Валидация DTO — это проверка формы и базовых ограничений; бизнес-правила (например, «нельзя заказать больше, чем на складе») лучше проверять в домене/сервисе, потому что они требуют состояния. Не используйте валидацию как замену авторизации: проверка прав должна быть отдельно. Ошибка валидации должна давать 400 (или 422, если вы так договорились) с перечнем полей, а не 500. Для больших списков ошибок ограничьте их количество в ответе, но логируйте все.' },
                { type: 'note', text: 'Ограничения на JPA-сущностях не заменяют валидацию входящего DTO: сущность может не проходить через `@Valid` на контроллере, а проверка при flush БД происходит поздно и даёт другой тип исключения. Валидируйте на границе, а ограничения БД (`NOT NULL`, `CHECK`, `UNIQUE`) используйте как последнюю линию защиты.' },
              ],
            },
            {
              id: 'java-l20-s2',
              title: 'Кастомные валидаторы и кросс-полевые правила',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Кастомная аннотация-ограничение создаётся через `@Constraint(validatedBy = ...)` и реализацию `ConstraintValidator<A, T>`. Аннотация должна иметь `message`, `groups` и `payload`; `@Target` и `@Retention(RUNTIME)` обязательны. В `isValid` принято возвращать `true` для `null`, чтобы отсутствие значения проверялось отдельным `@NotNull`/`@NotBlank`; иначе вы получите неожиданную ошибку формата вместо ошибки обязательности. Валидатор может использовать зависимости, если он зарегистрирован как Spring-бин (LocalValidatorFactoryBean умеет создавать валидаторы через SpringConstraintValidatorFactory); но не делайте в валидаторе запросы в БД, если это можно проверить в сервисе. Для кросс-полевых правил (дата окончания позже даты начала, пароль и подтверждение) используйте аннотацию на уровне класса или метод `@AssertTrue`; не пытайтесь выразить это одной аннотацией на поле.' },
                { type: 'code', lang: 'java', caption: 'Кросс-полевая проверка дат', code: '@Target(ElementType.TYPE)\n@Retention(RetentionPolicy.RUNTIME)\n@Constraint(validatedBy = DateRangeValidator.class)\n@interface ValidDateRange {\n    String message() default "Дата окончания должна быть позже даты начала";\n    Class<?>[] groups() default {};\n    Class<? extends Payload>[] payload() default {};\n}\n\nclass DateRangeValidator implements ConstraintValidator<ValidDateRange, ReservationRequest> {\n    @Override\n    public boolean isValid(ReservationRequest value, ConstraintValidatorContext context) {\n        if (value == null || value.start() == null || value.end() == null) return true;\n        return !value.end().isBefore(value.start());\n    }\n}' },
                { type: 'p', text: 'Не увлекайтесь кастомными валидаторами: если правило требует обращения к БД или внешнему сервису, это уже бизнес-проверка, и её место в сервисе/домене с явным исключением. Валидатор должен быть быстрым, детерминированным и не иметь побочных эффектов. Сообщения об ошибках для кросс-полевых правил должны указывать, что именно не так, и, по возможности, путь к полю. Тестируйте валидаторы отдельно: пустые значения, границы, часовые пояса, null-поля. Для групп валидации помните, что `@Valid` без группы проверяет только `Default`; если ограничение входит в другую группу, оно не сработает, пока группа не активирована. Не смешивайте группы create/update с бизнес-состояниями — для этого лучше отдельные команды.' },
                { type: 'note', text: 'ConstraintValidator по умолчанию считается потокобезопасным и может переиспользоваться; не храните в нём состояние запроса. Если нужен доступ к Spring-бинам, убедитесь, что валидатор создаётся контейнером, а не через `new`. Не вызывайте `context.disableDefaultConstraintViolation()` без добавления собственного сообщения — иначе ошибка может пропасть.' },
              ],
            },
            {
              id: 'java-l20-s3',
              title: 'Единый контракт ошибок: ProblemDetail',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Все ошибки API должны иметь предсказуемую структуру. RFC 9457 Problem Details (`type`, `title`, `status`, `detail`, `instance` + расширения) — стандарт, который поддерживает Spring через `ProblemDetail`. В расширениях удобно передавать стабильный `code` (например, `VALIDATION_FAILED`, `ORDER_NOT_FOUND`), список ошибок по полям, `traceId`. Не смешивайте разные форматы: если один эндпоинт возвращает `{error: ...}`, другой — ProblemDetail, клиенту придётся писать ветвления. Централизуйте обработку в `@RestControllerAdvice`: методы `@ExceptionHandler` для доменных исключений, валидации, ошибок чтения JSON, конфликтов БД и оптимистичных блокировок. Не обрабатывайте всё как 500: классифицируйте причину.' },
                { type: 'mermaid', caption: 'Обработка исключений и формирование ответа', code: `flowchart LR
  C["Контроллер / сервис"] -->|"исключение"| A["@RestControllerAdvice"]
  A --> V["MethodArgumentNotValidException: 400"]
  A --> N["OrderNotFoundException: 404"]
  A --> K["Конфликт версии / уникальности: 409"]
  A --> U["Необработанное: 500 + traceId"]
  V --> P["ProblemDetail с errors[]"]
  N --> P
  K --> P
  U --> P` },
                { type: 'code', lang: 'java', caption: 'Обработчик ошибок валидации', code: '@RestControllerAdvice\nclass ValidationExceptionHandler {\n    @ExceptionHandler(MethodArgumentNotValidException.class)\n    ProblemDetail validation(MethodArgumentNotValidException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(\n            HttpStatus.BAD_REQUEST, "Запрос не прошёл валидацию");\n        problem.setTitle("Ошибка валидации");\n        problem.setProperty("code", "VALIDATION_FAILED");\n        problem.setProperty("errors",\n            ex.getBindingResult().getFieldErrors().stream()\n                .map(error -> Map.of(\n                    "field", error.getField(),\n                    "message", String.valueOf(error.getDefaultMessage())))\n                .toList());\n        return problem;\n    }\n}' },
                { type: 'p', text: 'Другие частые исключения: `HandlerMethodValidationException` (ошибки ограничений на параметрах методов, Spring 6.1+), `ConstraintViolationException` (method validation на сервисе), `HttpMessageNotReadableException` (некорректный JSON — 400), `MethodArgumentTypeMismatchException` (неверный тип path/query — 400), `MaxUploadSizeExceededException` (413), `DataIntegrityViolationException` (например, уникальность — 409), `ObjectOptimisticLockingFailureException` (конфликт версии — 409). Для 500 возвращайте общий код и `traceId`, а детали пишите в лог. Ошибки безопасности (401/403), возникшие в фильтрах, не попадают в `@RestControllerAdvice`: настройте `AuthenticationEntryPoint` и `AccessDeniedHandler`, чтобы они тоже возвращали ProblemDetail/JSON. Локализацию сообщений делайте через `MessageSource`, но код ошибки оставляйте стабильным и нелокализуемым.' },
                { type: 'note', text: 'Не включайте в ответ стектрейс, имя SQL-таблицы, текст SQL или внутренние классы. Это утечка информации и плохой контракт. Для отладки используйте `traceId`, по которому поддержка найдёт запись в логах/трассировке. Логируйте 4xx на INFO/WARN без стектрейса, 5xx — на ERROR со стектрейсом и контекстом.' },
              ],
            },
            {
              id: 'java-l20-s4',
              title: 'Валидация за пределами контроллера',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Валидация не заканчивается на DTO. Сервисные методы могут принимать команды и проверять их через method validation: `@Validated` на классе и `@Valid` на параметре включают проверку ограничений; без `@Validated` аннотации на параметрах сервиса не сработают. Помните, что method validation в Spring реализована через AOP-прокси: внутренний вызов метода того же класса (self-invocation) её обходит, как и `@Transactional`. Для сложных бизнес-правил используйте доменные методы и явные исключения, а не только аннотации. Проверяйте конфигурацию (`@ConfigurationProperties` + `@Validated`), query-параметры, размер страницы, допустимые поля сортировки, размер и тип загружаемых файлов. Валидация должна быть быстрой и не делать дорогих запросов; проверки, требующие состояния, переносите в сервис с явной обработкой конкурентных изменений.' },
                { type: 'code', lang: 'java', caption: 'Method validation в сервисе', code: '@Service\n@Validated\nclass OrderService {\n    public OrderId create(@Valid CreateOrderCommand command) {\n        // доменные инварианты и работа с репозиторием\n        return order.id();\n    }\n}' },
                { type: 'p', text: 'Ограничения БД — последняя линия защиты: `NOT NULL`, `CHECK`, `UNIQUE`, внешние ключи. При нарушении уникальности перехватывайте `DataIntegrityViolationException` на границе и возвращайте 409 с понятным кодом, а не 500. Учтите, что ошибка может проявиться только на commit/flush, поэтому тестируйте реальную БД (Testcontainers), а не только H2. Валидация не заменяет авторизацию: даже идеально валидный запрос может быть запрещён пользователю. Для асинхронных сообщений/событий валидируйте payload на входе consumer-а и при необходимости в домене; не доверяйте данным из очереди больше, чем HTTP-запросу. Документируйте правила и коды ошибок в OpenAPI, чтобы клиенты могли их обрабатывать.' },
                { type: 'list', items: ['Валидируйте DTO на границе через `@Valid`; без этого аннотации не работают.', 'Для вложенных коллекций используйте `@Valid` на элементах и проверяйте, что каскад действительно срабатывает.', 'Бизнес-правила, требующие состояния, проверяйте в сервисе/домене, а не в кастомном валидаторе с запросом в БД.', '`@Validated` на сервисе включает method validation через прокси; self-invocation её обходит.', 'Ограничения БД дублируют критичные инварианты и дают 409 при нарушении уникальности.', 'Валидация не заменяет аутентификацию и авторизацию.', 'Проверяйте границы: пустые списки, null, максимальные размеры, часовые пояса, специальные символы.', 'Пишите тесты на 400/409/413 и на то, что 5xx не возникает из-за пользовательского ввода.'] },
                { type: 'note', text: 'Если валидация падает с `ConstraintViolationException` в сервисе, это не должно превращаться в 500. Добавьте обработчик в `@RestControllerAdvice` и верните 400/422 с деталями. Но не выполняйте method validation на каждом внутреннем вызове без необходимости — это дополнительный прокси-слой и накладные расходы.' },
              ],
            },
            {
              id: 'java-l20-s5',
              title: 'Проверьте знания о валидации',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите все верные утверждения о Bean Validation в Spring.',
                options: [{ id: 'a', text: '`@Valid` на `@RequestBody` запускает валидацию DTO; без него ограничения на полях не сработают' }, { id: 'b', text: 'Кастомный `ConstraintValidator.isValid` должен возвращать `false` для `null`, чтобы `@NotNull` тоже сработал' }, { id: 'c', text: 'Для каскадной проверки элементов коллекции можно использовать `List<@Valid OrderLineDto>`' }, { id: 'd', text: '`@Validated` на сервисе включает method validation, но внутренний вызов метода того же класса её обходит' }, { id: 'e', text: 'Ограничения БД можно полностью заменить Bean Validation, если аннотации стоят на JPA-сущностях' }, { id: 'f', text: 'Ошибки ограничений на `@RequestParam` в Spring MVC могут обрабатываться встроенной валидацией методов' }],
                correct: ['a', 'c', 'd', 'f'],
                explanation: 'По конвенции `isValid` возвращает `true` для `null`, а обязательность проверяет `@NotNull`/`@NotBlank`. Ограничения БД нужны как последняя линия защиты и для целостности при обходе приложения; валидация DTO и JPA-сущностей не заменяет друг друга. `@Validated` на сервисе работает через AOP-прокси, поэтому self-invocation обходит проверку.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'java-m6',
      title: 'JPA, транзакции, безопасность и production-доставка',
      lessons: [
        {
          id: 'java-l21',
          title: 'JPA и Spring Data: сущности, запросы и N+1',
          minutes: 40,
          steps: [
            {
              id: 'java-l21-s1',
              title: 'Entity, persistence context и жизненный цикл',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'JPA — спецификация, Hibernate — её реализация в Spring Boot. `EntityManager` управляет persistence context — набором управляемых сущностей и их изменений. Сущность проходит состояния: transient (новый объект без id), managed (в контексте, изменения отслеживаются), detached (контекст закрыт/очищен, изменения не отслеживаются) и removed (помечена на удаление). `@Entity` требует конструктор без аргументов (можно `protected`), не-`final` класс и поля (Hibernate создаёт прокси и перехватывает доступ), а также `@Id`. Records как сущности не подходят. `GenerationType.IDENTITY` полагается на автоинкремент БД и не даёт Hibernate батчить вставки; `SEQUENCE` с `allocationSize` позволяет использовать sequence-пул и batching. Для enum используйте `@Enumerated(EnumType.STRING)`, для времени — `java.time`, для денег — `BigDecimal`, для версионирования — `@Version`.' },
                { type: 'mermaid', caption: 'Жизненный цикл JPA-сущности', code: `stateDiagram-v2
  [*] --> TRANSIENT: new OrderEntity()
  TRANSIENT --> MANAGED: persist() / save()
  MANAGED --> DETACHED: clear() / close()
  DETACHED --> MANAGED: merge()
  MANAGED --> REMOVED: remove()
  REMOVED --> [*]: flush / commit
  MANAGED --> DETACHED: transaction commits` },
                { type: 'code', lang: 'java', caption: 'Сущность с версией и отложенным списком', code: '@Entity\n@Table(name = "orders")\nclass OrderEntity {\n    @Id\n    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "order_seq")\n    @SequenceGenerator(name = "order_seq", sequenceName = "order_seq", allocationSize = 50)\n    private Long id;\n\n    @Version\n    private long version;\n\n    @Enumerated(EnumType.STRING)\n    @Column(nullable = false)\n    private OrderStatus status;\n\n    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)\n    private List<OrderLineEntity> lines = new ArrayList<>();\n\n    protected OrderEntity() {}\n\n    void confirm() {\n        if (status != OrderStatus.NEW) throw new IllegalStateException("Неверный статус");\n        status = OrderStatus.CONFIRMED;\n    }\n}' },
                { type: 'p', text: 'Fetch-стратегии по умолчанию — источник неожиданных запросов: `@ManyToOne` и `@OneToOne` по умолчанию EAGER, `@OneToMany`/`@ManyToMany` — LAZY, базовые поля — EAGER. Явно ставьте `fetch = FetchType.LAZY` для связей и загружайте нужное осознанно. `CascadeType.ALL` + `orphanRemoval` удобны для агрегата, но могут удалить данные при неаккуратном удалении из коллекции; не используйте каскады для независимых сущностей. `save()` в Spring Data для нового объекта вызывает `persist`, для существующего (id != null) может вызвать `merge`, который копирует состояние в управляемую копию и возвращает её; не игнорируйте возвращённый объект и не считайте исходный detached-объект managed. `saveAndFlush` нужен редко; обычно достаточно flush на commit или перед запросом. `spring.jpa.open-in-view=true` (по умолчанию) держит сессию открытой на время рендеринга и скрывает проблемы ленивой загрузки; в production отключайте его (`spring.jpa.open-in-view=false`) и маппьте DTO внутри транзакции.' },
                { type: 'note', text: 'Не делайте JPA-сущность DTO: она изменяема, содержит ленивые связи и служебные поля, а сериализация вне транзакции приводит к `LazyInitializationException`. Маппинг в DTO должен происходить в сервисе, где открыта сессия, или через проекцию запроса.' },
              ],
            },
            {
              id: 'java-l21-s2',
              title: 'N+1, fetch join и проекции',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Проблема N+1 возникает, когда приложение загружает N сущностей одним запросом, а затем для каждой обращается к ленивой связи отдельным запросом: 1 + N запросов вместо 1–2. Это классический симптом в логах SQL и главный источник деградации JPA-приложений. Типичные решения: `JOIN FETCH` в JPQL для to-one и небольших to-many коллекций, `@EntityGraph` для декларативной загрузки, `hibernate.default_batch_fetch_size`/`@BatchSize` для пакетной загрузки связей, DTO-проекции, если нужны только несколько полей. Нельзя бездумно добавлять `JOIN FETCH` коллекции к запросу с `Pageable`: Hibernate может загрузить всё в память и применить пагинацию на клиенте (предупреждение `HHH000104`), что опасно для больших таблиц. Для пагинации с to-many используйте двухэтапный запрос (сначала id/страница, затем связи) или batch fetch.' },
                { type: 'mermaid', caption: 'N+1 при загрузке заказов и позиций', code: `sequenceDiagram
  participant S as OrderService
  participant R as OrderRepository
  participant DB as PostgreSQL
  S->>R: findAll()
  R->>DB: select * from orders
  DB-->>R: 100 заказов
  loop для каждого заказа
    S->>R: order.getLines()
    R->>DB: select * from order_lines where order_id = ?
    DB-->>R: позиции
  end` },
                { type: 'code', lang: 'java', caption: 'EntityGraph и DTO-проекция', code: 'public interface OrderRepository extends JpaRepository<OrderEntity, Long> {\n    @EntityGraph(attributePaths = "lines")\n    Optional<OrderEntity> findWithLinesById(Long id);\n\n    @Query("""\n        select new com.example.orders.OrderSummary(\n            o.id, o.number, o.status, o.total)\n        from OrderEntity o\n        where o.status = :status\n        """)\n    List<OrderSummary> summaries(OrderStatus status);\n}' },
                { type: 'p', text: 'Обнаруживайте N+1 измерениями: включите `hibernate.generate_statistics` в тестах или на стенде, смотрите число запросов в интеграционном тесте, используйте datasource-proxy/p6spy на время расследования. Не ориентируйтесь только на `show-sql`: он не показывает, сколько запросов и сколько времени они заняли. Для сложных выборок используйте `@Query` с JPQL, `Specification`/Criteria API или native SQL с маппингом на DTO; следите за планом запроса (`EXPLAIN ANALYZE`) и индексами. `Page` выполняет count-запрос; для больших таблиц рассмотрите `Slice` или курсорную пагинацию. Не возвращайте `findAll()` на большие таблицы и не сортируйте по неиндексированным полям без необходимости.' },
                { type: 'note', text: '`@EntityGraph` с `attributePaths` по умолчанию использует fetch graph и может перезаписать LAZY-настройки; проверяйте, какие связи реально загружаются. Для вложенных коллекций и пагинации тестируйте число запросов и размер выборки, а не только результат.' },
              ],
            },
            {
              id: 'java-l21-s3',
              title: 'Spring Data JPA: репозитории и батчи',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Data JPA генерирует реализацию репозитория по интерфейсу. `JpaRepository<T, ID>` добавляет к `CrudRepository` методы пагинации, сортировки и `flush`; `PagingAndSortingRepository` — базовые методы сортировки/пагинации. Derived queries (`findByStatusAndCustomerId`, `existsByNumber`, `findTop10ByOrderByCreatedAtDesc`) читаются как DSL, но длинные имена лучше заменять `@Query`. Для обновлений используйте `@Modifying` с `@Query`; помните, что bulk-обновление обходит persistence context, поэтому нужны `clearAutomatically`/`flushAutomatically` и понимание последствий. `deleteBy...` также может быть bulk-операцией; каскады и доменные события не сработают так же, как при удалении сущности. Для динамических фильтров используйте `Specification`/Criteria, для сложных отчётов — DTO-проекции и native SQL.' },
                { type: 'code', lang: 'java', caption: 'Интерфейсная проекция и сервисный маппинг', code: 'public interface OrderNumberView {\n    Long getId();\n    String getNumber();\n}\n\nList<OrderNumberView> findByStatusOrderByCreatedAtDesc(OrderStatus status);\n\nPage<OrderDto> page = repository.findAll(pageable).map(OrderDto::from);' },
                { type: 'p', text: 'Батчинг вставок: `hibernate.jdbc.batch_size` (например, 50), `hibernate.order_inserts=true`, `hibernate.order_updates=true`. `GenerationType.IDENTITY` отключает batching, поэтому для массовых вставок используйте sequence с `allocationSize`, `saveAll` в разумных порциях и периодический `flush`/`clear`, чтобы не держать в памяти миллион сущностей и не раздувать persistence context. Слишком большая транзакция держит блокировки, раздувает WAL и журнал отката; разбивайте импорт на батчи с идемпотентной обработкой. Для действительно массовых операций `JdbcTemplate.batchUpdate` или `COPY` в PostgreSQL могут быть быстрее JPA; выбирайте инструмент по объёму и требованиям к доменным событиям/валидации. `readOnly=true` на транзакции/репозитории — подсказка Hibernate (не выполнять flush, оптимизировать загрузку); она не отменяет явные изменения, но помогает избежать случайных обновлений.' },
                { type: 'p', text: 'Не вызывайте репозиторий в цикле для каждой записи — это N+1 на уровне сервиса. Собирайте идентификаторы, используйте `findAllById`, `@Query` с `IN`, проекции или batch-операции. Для `Stream`-результатов запроса нужна открытая транзакция и закрытие потока; не возвращайте `Stream` из репозитория в контроллер. Для кэширования и read-only реплик помните о задержке репликации: чтение после записи может вернуть старые данные. Тестируйте репозитории на реальной БД (Testcontainers) с реальными ограничениями и типами, потому что H2 не воспроизводит поведение PostgreSQL полностью.' },
                { type: 'note', text: 'Derived query `findByOrderStatus` с enum в имени может не сработать, если поле называется иначе; при сложных условиях явно пишите `@Query`. Не используйте `findAll()` и `count()` для отчётов на горячем пути без индексов и лимитов.' },
              ],
            },
            {
              id: 'java-l21-s4',
              title: 'Блокировки, версии и конкурентные изменения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Потерянное обновление (lost update) возникает, когда два клиента читают одну строку, независимо меняют её и сохраняют: последняя запись затирает первую. Оптимистичная блокировка (`@Version`) не блокирует строку, а при update проверяет версию: если она изменилась, Hibernate бросает `OptimisticLockException`/`ObjectOptimisticLockingFailureException`. В API это обычно 409 Conflict или 412 Precondition Failed; клиент может перечитать ресурс и повторить. Показывайте версию клиенту через `ETag`/поле DTO и принимайте `If-Match`, если хотите явный контроль. Повтор операции с оптимистичной блокировкой должен быть ограничен по числу попыток и выполняться на уровне сервиса с перечитыванием состояния. Не делайте автоматический бесконечный retry: при высокой конкуренции это создаёт шторм запросов.' },
                { type: 'code', lang: 'java', caption: 'Версия и пессимистичная блокировка в репозитории', code: '@Entity\nclass AccountEntity {\n    @Id\n    private Long id;\n\n    @Version\n    private long version;\n\n    private BigDecimal balance;\n}\n\npublic interface AccountRepository extends JpaRepository<AccountEntity, Long> {\n    @Lock(LockModeType.PESSIMISTIC_WRITE)\n    @Query("select a from AccountEntity a where a.id = :id")\n    Optional<AccountEntity> findForUpdate(@Param("id") Long id);\n}' },
                { type: 'p', text: 'Пессимистичная блокировка (`PESSIMISTIC_WRITE`/`SELECT FOR UPDATE`) заставляет другие транзакции ждать; она нужна для коротких критических секций, где конфликт частый и retry дорог. Всегда задавайте таймаут/ожидание и не держите блокировку во время HTTP-вызова или долгой операции. Захватывайте блокировки в едином порядке, иначе получите deadlock; PostgreSQL обнаружит его и откатит одну из транзакций — приложение должно корректно повторить операцию, если это безопасно. Уровень изоляции влияет на аномалии: PostgreSQL по умолчанию READ COMMITTED, REPEATABLE READ и SERIALIZABLE дают более строгие гарантии, но увеличивают вероятность serialization failure, которые нужно повторять. Оптимистичная и пессимистичная блокировки решают разные задачи: первая — редкие конфликты и высокая пропускная способность, вторая — гарантированное ожидание и короткая критическая секция.' },
                { type: 'p', text: 'Bulk-операции (`@Modifying` JPQL update/delete) не идут через persistence context и могут не обновить `@Version`/не вызвать каскады; после них очищайте контекст и не полагайтесь на автоматическую инвалидацию. В распределённой системе локальная блокировка JVM не защищает от другого экземпляра: нужны транзакции БД, версионирование, уникальные ограничения или распределённые блокировки (например, для scheduled-задач). Для идемпотентности используйте бизнес-ключи и уникальные индексы, а не только проверку «существует ли» (check-then-act с гонкой). Тестируйте конкурентные сценарии с реальной БД и несколькими потоками: H2 и моки не покажут поведение блокировок и MVCC.' },
                { type: 'note', text: 'Не используйте `synchronized` или `ReentrantLock` в сервисе как замену транзакционной блокировке: при нескольких экземплярах приложения это не работает, а при одном — снижает пропускную способность. Блокировка БД должна быть короткой; HTTP-вызовы, отправка писем и ожидание очередей — вне транзакции.' },
              ],
            },
            {
              id: 'java-l21-s5',
              title: 'Диагностика N+1',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В логах: один запрос возвращает 200 заказов, затем выполняются 200 запросов за позициями каждого заказа. Что это и какое исправление наиболее уместно?',
                options: [{ id: 'a', text: 'Это N+1; для списка заказов стоит использовать `JOIN FETCH`/`@EntityGraph` или пакетную загрузку связей' }, { id: 'b', text: 'Это нормальная ленивая загрузка; увеличить пул соединений' }, { id: 'c', text: 'Это ошибка кэша второго уровня; отключить Hibernate' }, { id: 'd', text: 'Это проблема сериализации JSON; добавить `@JsonIgnore`' }],
                correct: ['a'],
                explanation: 'Один запрос на корневые сущности плюс по запросу на связь для каждой — классический N+1. Исправляют fetch join/`@EntityGraph` для нужного сценария, `@BatchSize`/`default_batch_fetch_size`, DTO-проекциями или изменением стратегии загрузки. Увеличение пула лишь позволит чаще выполнять лишние запросы и может усугубить нагрузку на БД.',
              },
            },
          ],
        },
        {
          id: 'java-l22',
          title: 'Транзакции, миграции и надёжная доставка',
          minutes: 40,
          steps: [
            {
              id: 'java-l22-s1',
              title: '@Transactional: прокси, границы и rollback',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`@Transactional` реализован через AOP-прокси: Spring начинает транзакцию перед вызовом метода бина и коммитит/откатывает после. Прокси работает только при вызове через бин извне; вызов `this.method()` или приватного метода аннотацию игнорирует. `private`, `final` и `static` методы CGLIB-прокси перехватить не может (final-класс тоже). Класс-level аннотация действует на все публичные методы, method-level перекрывает её. По умолчанию транзакция откатывается на `RuntimeException` и `Error`, а checked-исключения коммитятся; если нужен откат на checked, укажите `rollbackFor`, если наоборот — `noRollbackFor`. Будьте осторожны с `readOnly=true`: это подсказка, а не запрет записи; она влияет на flush и оптимизации. Границы транзакции — на уровне сервиса/прикладного слоя, не контроллера и не репозитория.' },
                { type: 'mermaid', caption: 'Внешний вызов и self-invocation', code: `sequenceDiagram
  participant C as Controller
  participant P as Proxy OrderService
  participant S as OrderService
  participant T as TransactionManager
  C->>P: createOrder()
  P->>T: begin
  P->>S: createOrder()
  S->>S: this.audit() без прокси
  S-->>P: return
  P->>T: commit
  C-->>C: 200 OK` },
                { type: 'code', lang: 'java', caption: 'Почему self-invocation обходит @Transactional', code: '@Service\nclass OrderService {\n    @Transactional\n    public void createOrder() {\n        this.audit(); // вызов внутри того же класса минует прокси\n        // сохранение заказа\n    }\n\n    @Transactional(propagation = Propagation.REQUIRES_NEW)\n    public void audit() {\n        // отдельная транзакция не откроется при вызове через this\n    }\n}' },
                { type: 'p', text: 'Транзакция должна быть короткой: не делайте HTTP-вызовы, отправку писем, ожидание внешних сервисов и тяжёлые вычисления внутри транзакции. Долгая транзакция держит блокировки и соединение, увеличивает вероятность deadlock и раздувает undo/WAL. Побочные эффекты (уведомления, события) выполняйте после коммита через `@TransactionalEventListener(phase = AFTER_COMMIT)` или, надёжнее, через outbox. Не глотайте исключения внутри транзакции: если внутренний метод пометил транзакцию rollback-only, внешний commit упадёт с `UnexpectedRollbackException`, даже если вы поймали исключение. Если ошибка ожидаема и не должна откатывать всё, выделите её в отдельную транзакцию (`REQUIRES_NEW`) или обработайте после завершения текущей. Тесты с `@Transactional` на тестовом методе откатывают изменения и могут скрывать ошибки commit-времени (например, отложенные ограничения БД); для критичных сценариев пишите тесты без отката или с реальным коммитом.' },
                { type: 'note', text: 'Проверяйте, что аннотация стоит на публичном методе бина и вызов идёт через прокси (например, из другого бина или контроллера). Если транзакция «не работает», первым делом ищите self-invocation, private/final метод или создание объекта через `new` вместо внедрения.' },
              ],
            },
            {
              id: 'java-l22-s2',
              title: 'Propagation, изоляция и конкурентные аномалии',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Propagation определяет, что делать с транзакцией при вызове метода. `REQUIRED` (по умолчанию) присоединяется к существующей или создаёт новую; `REQUIRES_NEW` всегда создаёт новую и приостанавливает внешнюю; `NESTED` использует savepoint внутри существующей (откат к точке сохранения); `SUPPORTS` присоединяется, если транзакция есть, иначе работает без неё; `NOT_SUPPORTED` приостанавливает текущую; `MANDATORY` требует существующую; `NEVER` запрещает. `REQUIRES_NEW` полезен для аудита, который должен сохраниться даже при откате основного сценария, но требует второго соединения из пула и может привести к исчерпанию соединений при массовых вызовах. `NESTED` не поддерживается всеми менеджерами транзакций и базами; проверяйте поведение на PostgreSQL. Не используйте пропагацию для «магического» решения бизнес-ошибок.' },
                { type: 'code', lang: 'java', caption: 'Независимая транзакция аудита', code: '@Service\nclass AuditService {\n    @Transactional(propagation = Propagation.REQUIRES_NEW)\n    public void record(OrderId orderId, String event) {\n        auditRepository.save(new AuditEntity(orderId, event));\n    }\n}\n\n@Service\nclass OrderService {\n    @Transactional\n    public void create(CreateOrderCommand command) {\n        Order order = Order.create(command);\n        repository.save(order);\n        auditService.record(order.id(), "CREATED");\n    }\n}' },
                { type: 'p', text: 'Уровни изоляции: READ UNCOMMITTED (грязное чтение; PostgreSQL фактически ведёт себя как READ COMMITTED), READ COMMITTED (по умолчанию в PostgreSQL; неповторяющееся чтение возможно), REPEATABLE READ (снимок на транзакцию; в PostgreSQL защищает от многих аномалий, но возможны serialization failures), SERIALIZABLE (строгая сериализация; требует retry при serialization failure). Чем строже уровень, тем больше конфликтов и откатов; выбирайте минимально достаточный. Оптимистичная блокировка (`@Version`) и уникальные ограничения часто лучше, чем SERIALIZABLE для точечных конфликтов. При `REQUIRES_NEW` внутренняя транзакция может не видеть незакоммиченные изменения внешней (зависит от изоляции) — не стройте на этом бизнес-логику. `TransactionSynchronizationManager` и `@TransactionalEventListener` позволяют выполнить действие после commit/rollback; используйте их для метрик и уведомлений, но помните, что после commit ошибка уже не откатит данные.' },
                { type: 'note', text: '`UnexpectedRollbackException` обычно означает, что внутренний `REQUIRED`-метод бросил исключение и пометил общую транзакцию rollback-only, а внешний код его перехватил и попытался закоммитить. Не перехватывайте такие исключения без анализа; если нужен независимый откат, используйте `REQUIRES_NEW` или `NESTED` осознанно.' },
              ],
            },
            {
              id: 'java-l22-s3',
              title: 'Миграции, батчи и outbox',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Схема БД должна управляться миграциями (Flyway или Liquibase), а не `hibernate.hbm2ddl.auto`. В production используйте `spring.jpa.hibernate.ddl-auto=validate` (или `none`), чтобы приложение не меняло схему неожиданно. Миграции неизменяемы: после применения в production не редактируйте файл, а добавляйте новый. Для нулевого простоя используйте expand/contract: сначала добавляете nullable-колонку/новую таблицу и код, который пишет в оба места и читает с fallback; затем backfill батчами; затем переключаете чтение; затем удаляете старое. Не добавляйте `NOT NULL` и не удаляйте колонку в одном релизе с изменением кода, который ещё использует старую схему. Тяжёлые операции (индексы, backfill) делайте с учётом блокировок: в PostgreSQL `CREATE INDEX CONCURRENTLY`, батчи с паузами, мониторинг replication lag.' },
                { type: 'code', lang: 'sql', caption: 'Expand-миграция и выборка outbox', code: '-- V5__orders_add_currency.sql\nALTER TABLE orders ADD COLUMN currency varchar(3);\n-- Backfill и перевод чтения выполняются отдельными шагами.\n-- Позже, когда старый код выведен:\n-- ALTER TABLE orders ALTER COLUMN currency SET NOT NULL;\n\n-- Публикатор outbox: строки блокируются, но не мешают другим воркерам.\nSELECT id, payload\nFROM outbox_events\nWHERE published_at IS NULL\nORDER BY id\nLIMIT 100\nFOR UPDATE SKIP LOCKED;' },
                { type: 'p', text: 'Батчи: `hibernate.jdbc.batch_size`, `order_inserts`, `order_updates`, sequence с `allocationSize`; для больших импортов используйте `JdbcTemplate.batchUpdate` или `COPY`, если доменные события и валидация не требуют JPA. Разбивайте работу на транзакции разумного размера (например, 500–1000 строк), сохраняйте идемпотентность (повторный запуск не должен дублировать данные) и не держите гигантскую транзакцию. Outbox: в одной транзакции с изменением бизнес-данных вставьте событие в таблицу outbox; фоновый публикатор выбирает неопубликованные строки, отправляет их в брокер и помечает опубликованными. Это даёт at-least-once доставку без распределённой транзакции. Потребитель должен быть идемпотентным (ключ события/бизнес-ключ), а публикатор — обрабатывать повторы, ошибки и dead-letter. `AFTER_COMMIT`-слушатель проще, но не гарантирует доставку при падении процесса между commit и отправкой; outbox надёжнее для критичных событий.' },
                { type: 'note', text: 'Не публикуйте событие в брокер до commit транзакции: при откате потребитель получит событие о несуществующем изменении. После commit тоже не гарантируется доставка при сбое — используйте outbox для критичных сценариев. И наоборот, не делайте бизнес-операцию зависимой от синхронной доставки события, если можно использовать outbox и асинхронную обработку.' },
              ],
            },
            {
              id: 'java-l22-s4',
              title: 'Пул соединений, кэширование и производительность данных',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'HikariCP — пул соединений по умолчанию. `maximum-pool-size` должен быть согласован с числом экземпляров приложения и `max_connections` БД: если 5 подов × 20 соединений = 100, а БД держит 100, остальные клиенты (миграции, админка, аналитика) не получат соединений. Часто небольшой пул (10–20 на экземпляр) работает лучше большого: меньше конкуренции за CPU БД и памяти. `connectionTimeout` ограничивает ожидание соединения (клиент должен получить быстрый отказ, а не висеть), `maxLifetime` должен быть меньше таймаута простоя на стороне БД/прокси, `leakDetectionThreshold` помогает диагностировать незакрытые соединения (но добавляет накладные расходы). `validationTimeout`, `idleTimeout` и метрики active/idle/pending/acquire-time обязательны для наблюдаемости. При использовании PgBouncer в режиме transaction pooling помните об ограничениях prepared statements и session state; проверяйте совместимость драйвера и пула.' },
                { type: 'code', lang: 'yaml', caption: 'Настройки пула и батчинга Hibernate', code: 'spring:\n  datasource:\n    hikari:\n      maximum-pool-size: 20\n      connection-timeout: 2000\n      max-lifetime: 1800000\n  jpa:\n    open-in-view: false\n    hibernate:\n      ddl-auto: validate\n    properties:\n      hibernate.jdbc.batch_size: 50\n      hibernate.order_inserts: true\n      hibernate.order_updates: true' },
                { type: 'p', text: 'Кэширование: Spring Cache abstraction (`@Cacheable`, `@CacheEvict`, `@CachePut`, `@Caching`) с Caffeine (локальный) или Redis (распределённый). Кэшируйте DTO/неизменяемые данные, а не JPA-сущности; ключ должен включать все параметры, влияющие на результат, включая tenant/пользователя, если данные персонализированы. TTL и инвалидация обязательны; `@CacheEvict(allEntries=true)` на каждом изменении может свести пользу к нулю, а отсутствие инвалидации — к устаревшим данным. Для защиты от cache stampede используйте `sync=true` у Caffeine или распределённую блокировку/early expiration; для отрицательного кэширования — отдельную политику. Hibernate second-level cache добавляет сложность и требует распределённого кэша; не включайте его без понимания инвалидации. Кэш — оптимизация после измерения, а не замена индексам, правильным запросам и пулу.' },
                { type: 'p', text: 'Рабочий процесс оптимизации: измерьте latency и число запросов, найдите медленные SQL (`pg_stat_statements`, логи, трассировка), проверьте план `EXPLAIN ANALYZE` и индексы, устраните N+1 и лишние выборки, ограничьте размеры страниц, затем смотрите на пул и БД (CPU, IOPS, блокировки, replication lag). Не добавляйте кэш или индекс «на всякий случай»: каждый индекс замедляет запись и занимает место. Нагрузочное тестирование с реалистичным распределением запросов и данными покажет, где предел; синтетический тест на пустой БД обманет. Наблюдайте за медленными запросами и ошибками таймаутов после релиза.' },
                { type: 'note', text: 'Ошибка инвалидации кэша — это ошибка корректности данных, а не только производительности. Если не можете надёжно инвалидировать, уменьшите TTL и добавьте версию ключа; для критичных данных лучше читать из БД. Тестируйте сценарии «изменил → прочитал» с реальным кэшем.' },
              ],
            },
            {
              id: 'java-l22-s5',
              title: 'Расставьте уровни изоляции',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте уровни изоляции транзакций от самого слабого к самому строгому.',
                items: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
                correct: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
                explanation: 'READ UNCOMMITTED допускает грязное чтение; READ COMMITTED (по умолчанию в PostgreSQL) — неповторяющееся чтение; REPEATABLE READ фиксирует снимок на транзакцию; SERIALIZABLE даёт строгую сериализацию и может завершаться serialization failure, требующим retry. Чем строже уровень, тем выше риск конфликтов и ниже пропускная способность.',
              },
            },
          ],
        },
        {
          id: 'java-l23',
          title: 'Spring Security: аутентификация и авторизация',
          minutes: 40,
          steps: [
            {
              id: 'java-l23-s1',
              title: 'Фильтр-цепочка и аутентификация',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Security встраивается в сервлет-приложение как цепочка фильтров (`springSecurityFilterChain`). Каждый фильтр отвечает за свою часть: чтение SecurityContext, аутентификацию, проверку CSRF, обработку исключений, авторизацию запроса. `AuthenticationManager` проверяет учётные данные через провайдеров; результат — объект `Authentication` с principal, authorities и признаком аутентификации. `SecurityContextHolder` хранит контекст текущего потока; по умолчанию это ThreadLocal, поэтому контекст нужно явно передавать в асинхронные задачи. `UserDetailsService` загружает пользователя для form/login-аутентификации; пароли храните только в виде хеша (`BCryptPasswordEncoder` или `Argon2PasswordEncoder`) и используйте `PasswordEncoderFactories.createDelegatingPasswordEncoder()` для префиксов алгоритмов. Никогда не храните пароли в открытом виде и не логируйте их.' },
                { type: 'mermaid', caption: 'Порядок обработки запроса Spring Security', code: `flowchart TD
  A["HTTP-запрос"] --> B["SecurityContextHolderFilter"]
  B --> C["CorsFilter / CsrfFilter"]
  C --> D["Аутентификация: session / bearer token"]
  D --> E["AuthorizationFilter"]
  E -->|"нет аутентификации"| F["401 AuthenticationEntryPoint"]
  E -->|"нет прав"| G["403 AccessDeniedHandler"]
  E -->|"разрешено"| H["DispatcherServlet / контроллер"]
  H --> I["SecurityContext очищается"]` },
                { type: 'code', lang: 'java', caption: 'Stateless API с JWT resource server', code: '@Configuration\n@EnableWebSecurity\nclass SecurityConfig {\n    @Bean\n    SecurityFilterChain api(HttpSecurity http) throws Exception {\n        http\n            .csrf(AbstractHttpConfigurer::disable)\n            .sessionManagement(session ->\n                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n            .authorizeHttpRequests(auth -> auth\n                .requestMatchers("/actuator/health").permitAll()\n                .requestMatchers("/api/**").authenticated()\n                .anyRequest().denyAll())\n            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));\n        return http.build();\n    }\n}' },
                { type: 'p', text: 'Spring Security 7 (в Spring Boot 4) использует только lambda DSL: устаревшие `and()` удалены, поэтому конфигурацию пишите через `http.authorizeHttpRequests(...).csrf(...).build()`. Порядок правил `requestMatchers` важен: первое совпадение выигрывает, поэтому более специфичные правила ставьте раньше, а `anyRequest()` — в конец. `hasRole("ADMIN")` проверяет authority `ROLE_ADMIN`, а `hasAuthority("ADMIN")` — точное значение; не путайте. Если вы отключаете CSRF, делайте это только для stateless API с bearer-токенами, а не для браузерного приложения с cookie-сессией. Сессии для stateless API отключайте, но помните, что тогда нельзя использовать `JSESSIONID`; для браузерного приложения сессия и CSRF — норма. 401 и 403 должны возвращаться в JSON-формате вашего API; настройте `AuthenticationEntryPoint` и `AccessDeniedHandler`.' },
                { type: 'note', text: 'Встроенный пользователь `spring.security.user.*` удобен для локального запуска, но не для production. Уберите его или переопределите `UserDetailsService`, а пароли задавайте через секреты. Хешируйте пароли медленным адаптивным алгоритмом (BCrypt/Argon2), а не MD5/SHA; не изобретайте собственную схему хеширования.' },
              ],
            },
            {
              id: 'java-l23-s2',
              title: 'Авторизация: URL, методы, роли и владение',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Аутентификация отвечает «кто вы», авторизация — «что вам разрешено». URL-правила (`authorizeHttpRequests`) удобны как грубая граница, но основная бизнес-авторизация должна быть ближе к операции: `@EnableMethodSecurity` включает `@PreAuthorize`, `@PostAuthorize`, `@PreFilter`, `@PostFilter`. `@PreAuthorize("hasAuthority(\'order:write\')")` проверяет право до выполнения метода; `@PreAuthorize("@orderAccess.canRead(#id, authentication)")` позволяет вынести сложную проверку в бин. Не используйте SpEL с пользовательским вводом: это инъекция выражений. Проверяйте не только роль, но и владение ресурсом (IDOR): пользователь с правом `order:read` не должен читать чужой заказ. Такие проверки делайте в сервисе/домене с явным `AccessDeniedException`, а не только в UI и не только через скрытие кнопок.' },
                { type: 'code', lang: 'java', caption: 'Проверка права и владения заказом', code: '@Service\nclass OrderQueryService {\n    @PreAuthorize("hasAuthority(\'order:read\')")\n    public OrderDto get(OrderId id, Jwt jwt) {\n        Order order = orders.findById(id)\n            .orElseThrow(() -> new OrderNotFoundException(id));\n        if (!order.customerId().equals(jwt.getSubject())) {\n            throw new AccessDeniedException("Заказ принадлежит другому клиенту");\n        }\n        return OrderDto.from(order);\n    }\n}' },
                { type: 'p', text: 'Роли и права: роли — это группы прав, а не бизнес-логика. Для API удобно использовать стабильные authorities (`order:read`, `order:write`, `admin:orders`), а роли маппить в них. Не выдавайте `ROLE_ADMIN` всем, кому «нужно посмотреть отчёт»; принцип наименьших привилегий. Иерархия ролей (`RoleHierarchy`) может упростить конфигурацию, но не должна скрывать реальные права. Проверки владения и арендатора (tenant) должны быть частью каждого запроса к данным; фильтрация на уровне репозитория (`where tenant_id = :tenant`) надёжнее, чем проверка после загрузки. Для асинхронных задач и событий контекст безопасности не переносится автоматически: передавайте субъект явно или используйте инфраструктуру пропагации. Method security работает через прокси, поэтому self-invocation её обходит — как и транзакции.' },
                { type: 'note', text: 'Тестируйте не только «разрешено», но и «запрещено»: 401 без токена, 403 при недостатке прав, 403/404 при попытке доступа к чужому объекту. Тесты с `@WithMockUser` проверяют конфигурацию, но не реальный JWT-конвертер; комбинируйте `jwt()` post-processor и интеграционные тесты с настоящим декодером/тестовым issuer.' },
              ],
            },
            {
              id: 'java-l23-s3',
              title: 'JWT, OAuth2 resource server и сессии',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'OAuth2/OIDC разделяет роли: authorization server выпускает токены, resource server (ваш API) проверяет access token, client инициирует вход. Не пишите собственный authorization server с самодельными JWT, если можно использовать проверенное решение; для API достаточно resource server. Access token JWT содержит header/payload/signature; ресурсный сервер обязан проверить подпись, срок (`exp`/`nbf`), issuer (`iss`), audience (`aud`) и при необходимости scopes/claims. В Spring Security подключите `spring-boot-starter-oauth2-resource-server` и настройте `spring.security.oauth2.resourceserver.jwt.issuer-uri` (или jwk-set-uri); при старте приложение загрузит JWK и будет проверять подпись. Ключи ротируются; JWKS должен обновляться, а при недоступности identity provider возможны ошибки проверки — предусмотрите таймауты и алерты.' },
                { type: 'code', lang: 'yaml', caption: 'Настройка resource server', code: 'spring:\n  security:\n    oauth2:\n      resourceserver:\n        jwt:\n          issuer-uri: https://id.example.com/realms/orders' },
                { type: 'p', text: 'Маппинг claims в authorities: по умолчанию Spring Security преобразует scope в `SCOPE_...`. Если ваши роли лежат в другом claim (например, `roles`), настройте `JwtAuthenticationConverter` с `JwtGrantedAuthoritiesConverter` и явной конвертацией. Не доверяйте произвольным claims для повышения прав без проверки; учитывайте multi-tenant issuer/audience. Access token — не место для секретов и избыточных персональных данных: он подписан, но не зашифрован и читается клиентом. Храните токены на клиенте безопасно: для браузерного SPA предпочтительны httpOnly-cookie с CSRF-защитой или BFF-паттерн, а не `localStorage` (XSS). Для server-to-server используйте client credentials, а не пользовательские токены. Отзыв токенов: access token короткоживущий (минуты), refresh token хранится безопасно и отзывается; для немедленного отзыва можно использовать introspection/blacklist, но это усложняет архитектуру. Всегда HTTPS.' },
                { type: 'p', text: 'Сессии: `JSESSIONID` в cookie, сервер хранит состояние. Для браузерного приложения с form login это нормально; включите защиту от session fixation (Spring Security делает это по умолчанию), `SameSite`, `Secure`, `HttpOnly` cookie, ротацию id после логина, ограничение времени жизни и logout. Stateless API с bearer-токенами обычно не использует сессии, но тогда и CSRF для него не нужен (при условии, что токен не передаётся автоматически браузером). Не смешивайте в одном приложении cookie-сессии и «наполовину stateless» API без понимания, какие правила CSRF применяются. CORS и CSRF — разные механизмы: CORS разрешает браузеру читать ответы с другого origin, CSRF защищает от подделки запросов с cookie; CORS не является авторизацией.' },
                { type: 'note', text: 'JWT не шифрует payload: любой, кто получил токен, может прочитать claims (base64url). Не кладите туда пароли, номера карт, секретные ключи и лишние персональные данные. Проверяйте `aud` и `iss`: токен, выпущенный для другого сервиса/аудитории, не должен приниматься вашим API.' },
              ],
            },
            {
              id: 'java-l23-s4',
              title: 'CSRF, CORS, заголовки и тестирование безопасности',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'CSRF — атака, при которой сторонний сайт заставляет браузер пользователя отправить запрос с его cookie на ваш сайт. Защита включается по умолчанию для браузерных приложений с cookie/session-аутентификацией: synchronizer token, SameSite cookies, проверка Origin/Referer. Для stateless API с `Authorization: Bearer` CSRF обычно не применим, потому что браузер не прикладывает токен автоматически; отключение CSRF допустимо только для таких API. Для SPA с cookie-сессией используйте `CookieCsrfTokenRepository.withHttpOnlyFalse()` или BFF и передавайте токен в заголовке. CORS настраивайте явно: разрешённые origins, методы, заголовки, `allowCredentials`; не ставьте `*` вместе с credentials. CORS — политика браузера, а не серверная авторизация: curl её не соблюдает, поэтому проверки прав всё равно нужны на сервере.' },
                { type: 'code', lang: 'java', caption: 'Тест безопасности через MockMvc и jwt()', code: 'mockMvc.perform(get("/api/orders/42")\n        .with(jwt().authorities(new SimpleGrantedAuthority("order:read"))))\n    .andExpect(status().isOk());\n\nmockMvc.perform(get("/api/orders/42"))\n    .andExpect(status().isUnauthorized());\n\nmockMvc.perform(get("/api/orders/42")\n        .with(jwt().authorities(new SimpleGrantedAuthority("order:read"))))\n    .andExpect(status().isForbidden()); // если заказ принадлежит другому' },
                { type: 'p', text: 'Заголовки безопасности: HSTS (только HTTPS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`/`Content-Security-Policy: frame-ancestors`, `Referrer-Policy`, CSP для браузерных приложений. Spring Security добавляет часть заголовков по умолчанию; CSP настраивайте осторожно, чтобы не сломать фронтенд. Actuator и служебные эндпоинты защищайте отдельно: health можно открыть для проб, но `env`, `configprops`, `heapdump`, `threaddump` — нет. Ограничивайте размеры запросов и загрузок, включайте rate limiting на шлюзе/в приложении, следите за зависимостями (SCA/SBOM), не логируйте токены и пароли. Для проверки прав пишите тесты на 401/403 и на владение; отдельно тестируйте, что method security включена и self-invocation не используется для защищённых операций. Проводите ревью по OWASP-рискам: broken access control, injection, SSRF, insecure design, security misconfiguration, vulnerable components.' },
                { type: 'note', text: 'Не полагайтесь на скрытие UI и не думайте, что CORS защищает API. Любой клиент может отправить запрос напрямую; сервер должен проверить аутентификацию, права и владение. Для SSRF не выполняйте запросы по URL, которые полностью контролирует пользователь, без allowlist и проверки внутренних адресов.' },
              ],
            },
            {
              id: 'java-l23-s5',
              title: 'Сопоставьте понятия безопасности',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте понятие и его определение.',
                pairs: [{ left: 'Authentication', right: 'Устанавливает, кто перед нами: проверяет учётные данные или токен' }, { left: 'Authorization', right: 'Определяет, что аутентифицированному субъекту разрешено делать' }, { left: '401 Unauthorized', right: 'Аутентификация отсутствует или недействительна' }, { left: '403 Forbidden', right: 'Пользователь аутентифицирован, но доступ запрещён' }, { left: 'CSRF', right: 'Защита от подделки межсайтовых запросов при cookie/session-аутентификации' }, { left: 'CORS', right: 'Разрешает браузеру читать ответы с другого origin; не заменяет авторизацию' }, { left: 'JWT', right: 'Подписанный токен с claims; проверяются подпись, срок, issuer и audience' }],
                explanation: '401 означает проблему аутентификации, 403 — нехватку прав при успешной аутентификации. CSRF и CORS решают разные задачи: первая защищает от подделки запросов, вторая регулирует кросс-доменный доступ браузера. JWT — формат токена, который нужно валидировать, а не готовая система авторизации.',
              },
            },
          ],
        },
        {
          id: 'java-l24',
          title: 'Тестирование, Testcontainers и production-доставка',
          minutes: 45,
          steps: [
            {
              id: 'java-l24-s1',
              title: 'Стратегия тестирования Spring-приложения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Тестовая пирамида: много быстрых unit-тестов (чистая логика, без Spring), меньше slice-тестов (`@WebMvcTest` для контроллеров/валидации/ошибок, `@DataJpaTest` для репозиториев и маппинга, `@JsonTest` для сериализации) и немного интеграционных `@SpringBootTest`, которые поднимают контекст и проверяют сценарий целиком. Slice-тесты быстрее и точнее показывают, что сломалось; `@SpringBootTest` нужен для сквозных сценариев, транзакций и конфигурации. В Spring Boot 4 для срезов есть отдельные тестовые стартеры (`spring-boot-starter-webmvc-test`, `spring-boot-starter-data-jpa-test`), а общий `spring-boot-starter-test` даёт JUnit, AssertJ, Mockito и Spring Test. Не поднимайте полный контекст для каждого unit-теста: это медленно и скрывает связность.' },
                { type: 'code', lang: 'java', caption: 'Slice-тест контроллера с MockMvc', code: '@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n    @Autowired MockMvc mvc;\n    @MockitoBean OrderService orders;\n\n    @Test\n    void rejectsInvalidBody() throws Exception {\n        mvc.perform(post("/api/v1/orders")\n                .contentType(MediaType.APPLICATION_JSON)\n                .content("{}"))\n            .andExpect(status().isBadRequest());\n    }\n}' },
                { type: 'p', text: 'Моки: `@MockitoBean` и `@MockitoSpyBean` заменили удалённые в Spring Boot 4 `@MockBean`/`@SpyBean`; для unit-тестов используйте обычный Mockito без Spring. Не мокайте типы данных и value objects; мокайте границы (HTTP-клиенты, репозитории, внешние сервисы) и проверяйте поведение, а не реализацию. Контексты кэшируются по конфигурации: одинаковые тестовые классы переиспользуют контекст, разные `@MockitoBean`/`properties`/профили создают новый. `@DirtiesContext` дорог и обычно не нужен; изолируйте данные, а не контекст. `@Transactional` на тесте откатывает изменения, но скрывает ошибки commit/flush и поведение блокировок; для таких сценариев используйте реальные коммиты и очистку. Внешние HTTP-сервисы подменяйте WireMock/MockWebServer, проверяя таймауты, 5xx, 429 и заголовки. Покрытие — метрика, а не цель: тестируйте риски, границы и регрессии, а не каждую строку.' },
                { type: 'note', text: '`@MockBean` в Spring Boot 4 удалён: если пример из интернета не компилируется, замените на `@MockitoBean` (пакет `org.springframework.test.context.bean.override.mockito`). Для шпиона — `@MockitoSpyBean`. Это частая причина ошибок при миграции.' },
              ],
            },
            {
              id: 'java-l24-s2',
              title: 'Testcontainers и интеграционные тесты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Интеграционный тест должен проверять приложение с реальной PostgreSQL, а не с H2: различаются типы (JSONB, arrays, timestamps), блокировки, изоляция, ограничения и SQL-диалект. Testcontainers поднимает контейнеры в Docker и управляет их жизненным циклом. В Testcontainers 2.x модуль PostgreSQL называется `org.testcontainers:testcontainers-postgresql`, класс — `org.testcontainers.postgresql.PostgreSQLContainer`, а JUnit Jupiter-интеграция подключается отдельным модулем (`testcontainers-junit-jupiter`). Spring Boot предоставляет `spring-boot-testcontainers` и `@ServiceConnection`: достаточно объявить контейнер бином с `@Container`, и Boot автоматически создаст `ConnectionDetails` для DataSource, не нужно писать `@DynamicPropertySource` вручную. Контейнер объявляйте `static`, чтобы он стартовал один раз на класс и переиспользовался между тестами; образ фиксируйте с тегом (например, `postgres:17-alpine`), а не `latest`.' },
                { type: 'code', lang: 'java', caption: 'Интеграционный тест с PostgreSQL через Testcontainers', code: '@SpringBootTest\n@Testcontainers\nclass OrderIntegrationTest {\n    @Container\n    @ServiceConnection\n    static PostgreSQLContainer<?> postgres =\n        new PostgreSQLContainer<>("postgres:17-alpine");\n\n    @Autowired OrderService orders;\n\n    @Test\n    void createsAndReadsOrder() {\n        OrderId id = orders.create(sampleCommand());\n        assertThat(orders.get(id)).isNotNull();\n    }\n}' },
                { type: 'p', text: 'Схему создавайте миграциями Flyway/Liquibase в тесте так же, как в production; не полагайтесь на `ddl-auto=create-drop`. Данные между тестами очищайте осознанно: `@Sql` для подготовки, транзакционный откат для простых случаев, truncate/очистка после теста для сценариев с commit. При параллельном запуске тестов нужна изоляция данных (уникальные ключи, схемы, отдельные БД) или последовательный запуск; Testcontainers JUnit-расширение не гарантирует безопасность при параллельных тестах. Проверяйте N+1 по числу запросов (Hibernate statistics), поведение блокировок, уникальные ограничения, JSONB и временные зоны. Для внешних HTTP-сервисов используйте WireMock; для очередей/кэша — соответствующие контейнеры. Подъём контейнеров требует Docker в CI; кэшируйте образы и используйте singleton-паттерн, чтобы не тратить минуты на каждый класс. Тесты, требующие Docker, помечайте/запускайте в CI отдельно, если локально Docker недоступен.' },
                { type: 'note', text: 'H2 не является PostgreSQL: тест на H2 может пройти, а production-запрос упасть из-за типа, блокировки или синтаксиса. Если интеграционный тест не может использовать реальную БД, явно документируйте это ограничение и покрывайте критические запросы контрактными тестами на реальной БД в CI.' },
              ],
            },
            {
              id: 'java-l24-s3',
              title: 'Actuator, health и наблюдаемость',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Spring Boot Actuator добавляет production-эндпоинты: `health`, `info`, `metrics`, `prometheus`, `loggers`, `threaddump`, `heapdump`, `env`, `configprops`. Открывайте только необходимые и защищайте их: вынесите management-порт во внутреннюю сеть, ограничьте доступ, не публикуйте `heapdump`/`env`/`configprops` наружу. `management.endpoints.web.exposure.include=health,info,metrics,prometheus` — типичный минимум; `health` показывайте детали только доверенным лицам. Micrometer собирает метрики JVM, HTTP-сервера, HikariCP, Tomcat, кэшей и ваши счётчики; Prometheus-эндпоинт отдаёт их в формате scrape. Для Kubernetes включите probes: `management.endpoint.health.probes.enabled=true` и используйте `/actuator/health/liveness` и `/actuator/health/readiness`. Liveness должен проверять только процесс (не БД!), readiness — готовность принимать трафик, включая критические зависимости; временная недоступность БД не должна перезапускать все поды.' },
                { type: 'code', lang: 'yaml', caption: 'Actuator, probes и graceful shutdown', code: 'management:\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics,prometheus\n  endpoint:\n    health:\n      probes:\n        enabled: true\n\nserver:\n  shutdown: graceful\nspring:\n  lifecycle:\n    timeout-per-shutdown-phase: 30s' },
                { type: 'p', text: 'Трассировка: Micrometer Tracing связывает HTTP-запросы, SQL и исходящие вызовы; W3C `traceparent` передаётся между сервисами. В production семплируйте трассы (не 100%, если объём большой), но сохраняйте ошибки и медленные запросы. Структурированные логи в JSON с `traceId`/`spanId` позволяют искать по инциденту; не логируйте секреты и персональные данные. Метрики должны быть с низкой кардинальностью: не используйте user id, request id или полный URL с параметрами в тегах. Алерты стройте на SLO: доля 5xx, p95/p99 latency, насыщение пула, глубина очередей, ошибки внешних вызовов. Дашборд без алертов и runbook — не наблюдаемость, а декорация. Проверяйте, что health-индикаторы имеют таймауты и не создают нагрузку; кастомные индикаторы для БД, очередей и внешних сервисов должны быть дешёвыми.' },
                { type: 'note', text: 'Graceful shutdown работает вместе с readiness и Kubernetes: под перестаёт быть ready, получает SIGTERM, приложение перестаёт принимать новые запросы и завершает текущие в пределах `timeout-per-shutdown-phase`. Убедитесь, что `preStop`/`terminationGracePeriodSeconds` дают достаточно времени и что фоновые задачи корректно завершаются, а не теряют сообщения.' },
              ],
            },
            {
              id: 'java-l24-s4',
              title: 'Production delivery: Docker, Kubernetes и zero-downtime',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Сборка образа: Spring Boot Maven/Gradle plugin умеет `build-image` через Buildpacks, либо используйте многоступенчатый Dockerfile. В runtime-образ кладите только JRE и артефакт, запускайте от непривилегированного пользователя, не храните секреты в слоях, фиксируйте версии базовых образов, обновляйте их по CVE. JVM-флаги в контейнере: `-XX:MaxRAMPercentage=75`, `-XX:+ExitOnOutOfMemoryError`, при необходимости `-XX:HeapDumpPath` на защищённый том, `-Xlog:gc*` с ротацией. Ресурсы Kubernetes: memory request/limit и CPU request (CPU limit может троттлить JIT/GC; подбирайте по профилю). Не задавайте `Xmx` больше лимита памяти пода; помните о Metaspace, code cache, direct buffers, стеках и нативной памяти. Native image (GraalVM) даёт быстрый старт и меньше памяти, но требует настройки reflection/сериализации и проверки библиотек; виртуальные потоки и native image поддерживаются, но тестируйте реальный профиль.' },
                { type: 'mermaid', caption: 'Конвейер доставки с проверками', code: `flowchart LR
  A["Commit / tag"] --> B["CI: unit + slice + integration"]
  B --> C["Сборка образа"]
  C --> D["Сканирование CVE / SBOM"]
  D --> E["Staging: миграции + smoke"]
  E --> F["Production: canary / rolling"]
  F --> G["Метрики, логи, трассы"]
  G -->|"SLO нарушен"| H["Rollback / feature flag off"]` },
                { type: 'code', lang: 'yaml', caption: 'Probes и ресурсы пода', code: 'containers:\n  - name: orders\n    image: registry.example/orders:1.4.0\n    resources:\n      requests: { cpu: "500m", memory: "768Mi" }\n      limits: { memory: "1Gi" }\n    readinessProbe:\n      httpGet: { path: /actuator/health/readiness, port: 8080 }\n    livenessProbe:\n      httpGet: { path: /actuator/health/liveness, port: 8080 }\n    lifecycle:\n      preStop:\n        exec: { command: ["sh", "-c", "sleep 5"] }' },
                { type: 'p', text: 'Zero-downtime: readiness учитывает готовность, graceful shutdown завершает in-flight запросы, Kubernetes rolling update с `maxUnavailable: 0`, PodDisruptionBudget, корректный `terminationGracePeriodSeconds` и `preStop`. Миграции БД — expand/contract и обратная совместимость: сначала выкатываете код, который умеет работать со старой и новой схемой, затем миграцию/переключение, затем удаление старого. Нельзя удалять колонку или менять тип в том же релизе, где старый под ещё работает. Фоновые задачи и scheduled jobs должны быть идемпотентными и защищены от параллельного запуска на нескольких подах (лидер-лок/БД-блокировка); иначе при rolling update задача выполнится дважды. Сессии храните вне пода (Redis/БД) или используйте stateless-токены, чтобы запрос не терялся при рестарте. Кэш при необходимости прогревайте, но не делайте его обязательным для старта.' },
                { type: 'p', text: 'Перед релизом: нагрузочный тест (k6/Gatling) с реалистичными данными и сценариями, проверка p95/p99, ошибок, пула соединений, CPU/памяти, времени старта и поведения при отказе зависимостей. После релиза: смотреть SLO, ошибки, логи, трассы, насыщение ресурсов; иметь план отката (предыдущий образ, feature flag, обратная миграция не всегда возможна — поэтому expand/contract). SBOM и сканирование зависимостей/образов, подпись образов, least privilege для service account, secrets не в env-файлах репозитория. Runbook: что делать при 5xx, росте latency, OOMKilled, недоступности БД, переполнении очереди. Постмортемы и регулярные учения (chaos/отключение зависимости на стенде) повышают готовность. Наблюдаемость и безопасность — часть Definition of Done, а не отдельный этап.' },
                { type: 'note', text: 'Деплой не считайте завершённым, пока не проверили readiness, метрики, логи и не убедились в отсутствии роста ошибок. Для критичных сервисов используйте canary/blue-green и feature flags, но помните о цене сложности: начинайте с rolling update + хороших probes и обратной совместимости миграций.' },
              ],
            },
            {
              id: 'java-l24-s5',
              title: 'Напишите интеграционный тест с Testcontainers',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Добавьте в тест PostgreSQL через Testcontainers: `@SpringBootTest`, `@Testcontainers`, `@Container`, `@ServiceConnection` и static-поле `PostgreSQLContainer`. Не используйте `@MockBean` и ручной `@DynamicPropertySource`.',
                starterCode: '@SpringBootTest\nclass OrderIntegrationTest {\n    @Autowired OrderService orders;\n\n    @Test\n    void createsAndReadsOrder() {\n        OrderId id = orders.create(sampleCommand());\n        assertThat(orders.get(id)).isNotNull();\n    }\n}',
                placeholder: '@SpringBootTest\n@Testcontainers\nclass OrderIntegrationTest {\n    @Container\n    @ServiceConnection\n    static PostgreSQLContainer<?> postgres =\n        new PostgreSQLContainer<>("postgres:17-alpine");\n\n    @Autowired OrderService orders;\n}',
                mustInclude: [{ pattern: '@SpringBootTest', message: 'Оставьте @SpringBootTest: тест должен поднимать контекст.' }, { pattern: '@Testcontainers', message: 'Включите JUnit-расширение Testcontainers через @Testcontainers.' }, { pattern: '@Container', message: 'Пометьте контейнер аннотацией @Container.' }, { pattern: '@ServiceConnection', message: 'Свяжите контейнер с приложением через @ServiceConnection.' }, { pattern: 'static\\s+PostgreSQLContainer\\s*<\\s*\\?\\s*>', message: 'Объявите static PostgreSQLContainer<?>.' }],
                mustNotInclude: [{ pattern: '@MockBean', message: '@MockBean удалён в Spring Boot 4; в тесте с реальной БД он не нужен.' }, { pattern: '@DynamicPropertySource', message: 'Используйте @ServiceConnection вместо ручного @DynamicPropertySource.' }],
                explanation: 'В Testcontainers 2.x используйте класс `org.testcontainers.postgresql.PostgreSQLContainer` и артефакт `org.testcontainers:testcontainers-postgresql`. `static`-контейнер стартует один раз на класс; `@ServiceConnection` автоматически создаёт ConnectionDetails для DataSource, поэтому приложение подключается к контейнеру без ручных свойств. Схема должна создаваться миграциями, как в production.',
              },
            },
          ],
        },
      ],
    },
  ],
};
