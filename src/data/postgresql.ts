import type { Course } from './types';

export const postgresqlDeepCourse: Course = {
  slug: 'postgresql-deep',
  title: 'PostgreSQL: глубоко',
  subtitle: 'MVCC, WAL, VACUUM, EXPLAIN, индексы, партиционирование, репликация, PITR и pgvector',
  description:
    'Третий курс по SQL — теперь про сам PostgreSQL. Разберём внутренности (MVCC, WAL, VACUUM, autovacuum), производительность (EXPLAIN с BUFFERS, индексы GiST/GIN/BRIN, партиционирование), JSONB и полнотекстовый поиск, расширения (pg_stat_statements, pg_trgm, pgvector), репликацию и бэкапы (PITR, pgBackRest), PgBouncer, Row-Level Security и PL/pgSQL. Практикум — комплексный экзамен.',
  level: 'Продвинутый',
  tags: ['PostgreSQL', 'SQL', 'Performance', 'Backend', 'DevOps'],
  accent: '#336791',
  icon: 'sql-advanced',
  outcomes: [
    'Объяснять MVCC и читать xmin/xmax в строках',
    'Настраивать postgresql.conf: shared_buffers, work_mem, effective_cache_size',
    'Читать EXPLAIN ANALYZE с BUFFERS и находить узкие места',
    'Выбирать правильный индекс: B-tree, GIN, GiST, BRIN, partial, covering',
    'Партиционировать большие таблицы (RANGE, LIST, HASH)',
    'Использовать JSONB с jsonpath и полнотекстовый поиск',
    'Подключать расширения: pg_stat_statements, pg_trgm, pgvector',
    'Настраивать streaming replication и PITR-бэкапы',
    'Внедрять PgBouncer и Row-Level Security',
    'Писать PL/pgSQL-функции и триггеры',
  ],
  requirements: [
    'Пройден курс «SQL: продвинуто» (или уверенный опыт с PostgreSQL)',
    'Установленный PostgreSQL 15+ локально или в Docker',
    'Понимание индексов и транзакций на базовом уровне',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Архитектура и MVCC
    // ─────────────────────────────────────────────
    {
      id: 'pg-m1',
      title: 'Архитектура и MVCC',
      lessons: [
        {
          id: 'pg-l1',
          title: 'Процессы и память PostgreSQL',
          minutes: 25,
          steps: [
            {
              id: 'pg-l1-s1',
              title: 'Архитектура процессов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'PostgreSQL использует модель «процесс на соединение» (не потоки). Один главный процесс — postmaster — принимает соединения и порождает по одному backend-процессу на каждое подключение. Плюс фоновые процессы: WAL writer, checkpointer, autovacuum launcher, background writer, stats collector.',
                },
                {
                  type: 'mermaid',
                  caption: 'Процессы PostgreSQL',
                  code: 'graph TD\n  Client1["Клиент 1"] --> Postmaster["postmaster<br/>(слушает порт 5432)"]\n  Client2["Клиент 2"] --> Postmaster\n  Postmaster -->|"fork"| B1["backend 1"]\n  Postmaster -->|"fork"| B2["backend 2"]\n  Postmaster --> BG["Фоновые процессы"]\n  BG --> WAL["WAL writer"]\n  BG --> CP["checkpointer"]\n  BG --> AV["autovacuum launcher"]\n  BG --> BW["background writer"]\n  BG --> ST["stats collector"]',
                },
                {
                  type: 'list',
                  items: [
                    'postmaster — родитель, слушает порт, fork новых backend',
                    'backend — обслуживает одно клиентское соединение, 1 процесс = 10 MB RAM',
                    'WAL writer — сбрасывает WAL на диск (fsync)',
                    'checkpointer — периодически применяет грязные страницы из shared_buffers на диск',
                    'background writer — сбрасывает грязные страницы постепенно, чтобы checkpointer не «залипал»',
                    'autovacuum launcher — запускает autovacuum на таблицах',
                  ],
                },
                {
                  type: 'note',
                  text: 'Почему это важно: max_connections в PostgreSQL — дорогое удовольствие. 1000 соединений = 1000 процессов × ~10 MB = 10 GB RAM только на бэкенды. Отсюда — PgBouncer (модуль 6) как обязательный компонент в проде.',
                },
                {
                  type: 'h3',
                  text: 'Разделяемая память и ProcArray: что видит каждый backend',
                },
                {
                  type: 'p',
                  text: 'При старте postmaster создаёт сегмент разделяемой памяти и только затем начинает принимать соединения. Каждый backend получает его через fork, поэтому страницы shared_buffers, WAL-буферы, таблица блокировок и ProcArray физически одни на весь кластер. ProcArray — массив PGPROC размером в число слотов соединений: в нём лежат xid транзакции и её snapshot horizon. Именно по ProcArray VACUUM вычисляет глобальный xmin: пока хотя бы один backend держит старый снимок, мёртвые версии моложе него удалить нельзя. Таблица блокировок (max_locks_per_transaction × max_connections записей) тоже живёт в разделяемой памяти, поэтому «тысяча соединений» увеличивает не только RSS процессов, но и общий сегмент. Падение одного backend postmaster трактует как аварию всего кластера: рассылает сигналы остальным и запускает crash recovery по WAL. Цена ошибки в одном соединении — кратковременная недоступность всей базы.',
                },
                {
                  type: 'table',
                  caption: 'Разделяемые структуры и их зона ответственности',
                  head: ['Область', 'Что хранит', 'На что влияет'],
                  rows: [
                    ['shared_buffers', 'Страницы heap и индексов по 8 KB', 'Кэш чтения и буфер грязных страниц'],
                    ['WAL buffers', 'Ещё не сброшенные записи журнала', 'Скорость commit и group commit'],
                    ['ProcArray', 'PGPROC: xid, snapshot horizon', 'Горизонт VACUUM, видимость'],
                    ['Lock table', 'Блокировки строк, таблиц, транзакций', 'max_locks_per_transaction'],
                    ['pg_xact / pg_subtrans', 'Статусы транзакций (committed/aborted)', 'CLOG-страницы, freeze'],
                    ['Predicate lock pool', 'Предикатные блокировки SSI', 'Serializable, max_pred_locks_per_transaction'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Кто сейчас живёт в кластере',
                  lang: 'sql',
                  code: 'SELECT backend_type, count(*) AS n,\n       count(*) FILTER (WHERE state = \'active\') AS active\nFROM pg_stat_activity\nGROUP BY 1 ORDER BY 2 DESC;\n\nSELECT pid, backend_type, state, wait_event_type, wait_event\nFROM pg_stat_activity\nWHERE backend_type <> \'client backend\';',
                },
              ],
            },
            {
              id: 'pg-l1-s2',
              title: 'Память: shared_buffers и work_mem',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Главные области памяти',
                  head: ['Параметр', 'Что это', 'Стартовое значение'],
                  rows: [
                    ['shared_buffers', 'Кэш страниц (8 KB каждая), общий для всех процессов', '25% RAM'],
                    ['work_mem', 'Память на одну операцию сортировки/хэша в одном backend', '4–16 MB'],
                    ['maintenance_work_mem', 'Память на VACUUM, CREATE INDEX', '64–256 MB'],
                    ['effective_cache_size', 'Оценка кэша ОС (для планировщика, не выделяется)', '50–75% RAM'],
                    ['wal_buffers', 'Буфер WAL, редко меняют', '16 MB'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Проверить текущие значения',
                  code: 'SHOW shared_buffers;           -- 128MB (по умолчанию)\nSHOW work_mem;                -- 4MB\nSHOW max_connections;         -- 100\nSHOW effective_cache_size;    -- 4GB\n\n-- Все настройки\nSELECT name, setting, unit\nFROM pg_settings\nWHERE name IN (\'shared_buffers\', \'work_mem\', \'effective_cache_size\');',
                },
                {
                  type: 'note',
                  text: 'work_mem — самый коварный параметр. Это память на ОДНУ операцию в ОДНОМ соединении. Один запрос с 3 сортировками × 100 соединений × 64 MB work_mem = 19 GB. Отсюда OOM и падения. Ставьте 4–16 MB по умолчанию, поднимайте точечно через SET LOCAL в тяжёлых отчётах.',
                },
                {
                  type: 'h3',
                  text: 'Clock sweep, pin и dirty: как работает buffer manager',
                },
                {
                  type: 'p',
                  text: 'Страница в shared_buffers описывается дескриптором с тегом (relfilenode, fork, block) и счётчиком usage_count. При обращении backend ищет страницу в хэш-таблице; при промахе читает 8 KB с диска (или из page cache ОС) и пиннит её на время работы. Пин защищает от вытеснения, но не является блокировкой. Вытеснение выполняет clock sweep: страница с usage_count = 0 — кандидат, грязная перед вытеснением сначала пишется. Поэтому shared_buffers — не только кэш чтения, но и буфер записи: грязные страницы копятся и сбрасываются background writer и checkpointer. Двойное кэширование (shared_buffers плюс page cache ОС) нормально: PostgreSQL не открывает файлы с O_DIRECT, а effective_cache_size лишь сообщает планировщику, что ОС тоже держит данные в памяти. shared_buffers = 25% RAM — стартовая точка, а не закон. Выше 8–16 GB выигрыш часто небольшой: данные всё равно лежат в page cache ОС, а PostgreSQL платит за двойные структуры и долгий старт. Для аналитики важнее work_mem и effective_cache_size, для OLTP — маленькие транзакции и PgBouncer.',
                },
                {
                  type: 'table',
                  caption: 'Счётчики, которые объясняют поведение кэша',
                  head: ['Счётчик / событие', 'Смысл', 'На что смотреть'],
                  rows: [
                    ['usagecount (0–5)', 'Сколько раз страницу трогали с момента последнего сброса', 'Низкий у горячих таблиц — кэш мал'],
                    ['isdirty', 'Страница изменена и ещё не сброшена', 'Рост при checkpoint'],
                    ['pin', 'Страница занята backend, вытеснять нельзя', 'Долгие пины — I/O-задержки'],
                    ['buffer hit / read', 'Взяли из shared_buffers / прочитали снаружи', 'read = 0 при горячем наборе'],
                    ['eviction', 'Страница вытеснена', 'Много eviction при малом кэше'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Что лежит в кэше и что грязно',
                  lang: 'sql',
                  code: 'CREATE EXTENSION IF NOT EXISTS pg_buffercache;\n\nSELECT c.relname,\n       count(*) AS buffers,\n       round(avg(b.usagecount), 1) AS avg_usage,\n       count(*) FILTER (WHERE b.isdirty) AS dirty\nFROM pg_buffercache b\nJOIN pg_class c ON c.relfilenode = b.relfilenode\nGROUP BY 1\nORDER BY buffers DESC\nLIMIT 10;',
                },
              ],
            },
            {
              id: 'pg-l1-s3',
              title: 'Проверь себя: почему max_connections — дорого',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему в PostgreSQL max_connections = 1000 — плохая идея без PgBouncer?',
                options: [
                  { id: 'a', text: 'PostgreSQL не поддерживает больше 100 соединений' },
                  { id: 'b', text: 'Каждое соединение — отдельный процесс ~10 MB RAM, 1000 соединений = ~10 GB только на процессы' },
                  { id: 'c', text: 'max_connections нельзя менять' },
                  { id: 'd', text: 'Это замедляет только SELECT' },
                ],
                correct: ['b'],
                explanation:
                  'PostgreSQL — процесс-на-соединение. 1000 соединений = 1000 процессов × ~10 MB = 10+ GB RAM. Плюс каждый работает в своём адресном пространстве. PgBouncer переиспользует соединения — держит сотни клиентских, а к PG — десятки реальных.',
              },
            },
            {
              id: 'pg-l1-s4',
              title: 'pg_stat_activity: смотровое окно в процессы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`pg_stat_activity` — «ps aux для PostgreSQL». Одна строка на каждый backend-процесс. Ключевые колонки: `pid`, `usename`, `state`, `query_start`, `xact_start`, `wait_event`, `query`. Это первое место, куда смотрят при инциденте.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Активные запросы прямо сейчас',
                  code: 'SELECT pid, usename, state, query_start,\n       now() - query_start AS duration,\n       wait_event_type, wait_event,\n       left(query, 60) AS query_preview\nFROM pg_stat_activity\nWHERE state <> \'idle\'\n  AND pid <> pg_backend_pid()\nORDER BY query_start;',
                },
                {
                  type: 'table',
                  caption: 'Состояния backend-процесса',
                  head: ['state', 'Что значит', 'Проблема?'],
                  rows: [
                    ['active', 'Выполняет запрос', 'Норма, если недолго'],
                    ['idle', 'Соединение открыто, ничего не делает', 'Норма'],
                    ['idle in transaction', 'Открыл BEGIN и не закрыл', 'ДА: держит snapshot, блокирует VACUUM'],
                    ['idle in transaction (aborted)', 'Был BEGIN, потом ошибка, не откатился', 'ДА: то же самое'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Классический инцидент: приложение открыло BEGIN, что-то упало, а ROLLBACK не вызвался. Транзакция «висит» часами. Это блокирует VACUUM — мёртвые версии не удаляются, таблицы растут. Лечится через `pg_terminate_backend(pid)` + фикс в коде (try/finally).',
                },
                {
                  type: 'h3',
                  text: 'state, wait_event и горизонт xmin',
                },
                {
                  type: 'p',
                  text: 'state описывает, чем занят backend: active, idle, idle in transaction, idle in transaction (aborted), fastpath function call. wait_event_type говорит, чего процесс ждёт: Lock (блокировка), LWLock (внутренняя защёлка), IO (чтение/запись), Client (клиент не забирает результат), IPC (параллельные workers), Timeout, BufferPin. Отдельно смотрите backend_xmin: это горизонт снимка, который держит сеанс. «idle in transaction» опасен не простоем, а тем, что держит снимок, блокировки и может остановить VACUUM; длинный active-запрос — тем, что занимает CPU и ждёт I/O. xact_start показывает возраст транзакции, query_start — возраст текущего запроса, state_change — когда состояние изменилось последний раз.',
                },
                {
                  type: 'table',
                  caption: 'wait_event_type: как читать ожидания',
                  head: ['Тип', 'Типичные события', 'Что делать'],
                  rows: [
                    ['Lock', 'relation, tuple, transactionid', 'Искать блокирующий pid через pg_blocking_pids'],
                    ['LWLock', 'WALWriteLock, BufferContent', 'Проверить fsync, checkpoint, горячие страницы'],
                    ['IO', 'DataFileRead, WALWrite', 'Диск, кэш, размер shared_buffers'],
                    ['Client', 'ClientRead, ClientWrite', 'Клиент медленно читает/пишет, сеть'],
                    ['IPC', 'ParallelBitmapScan', 'Параллельные планы, workers'],
                    ['Timeout', 'PgSleep', 'Приложение само спит в запросе'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Транзакции-долгожители и их блокировщики',
                  lang: 'sql',
                  code: 'SELECT pid, state, wait_event_type, wait_event,\n       now() - xact_start  AS xact_age,\n       now() - query_start AS query_age,\n       pg_blocking_pids(pid) AS blockers,\n       left(query, 80) AS q\nFROM pg_stat_activity\nWHERE state <> \'idle\'\n  AND now() - xact_start > interval \'5 minutes\'\nORDER BY xact_age DESC;',
                },
              ],
            },
            {
              id: 'pg-l1-s5',
              title: 'Практика: посчитай RAM для соединений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Прежде чем поднимать `max_connections` — прикиньте, влезет ли это в RAM. Каждый backend — это отдельный процесс, ~10 MB плюс work_mem на активные сортировки. Сделаем простой расчёт в Python.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'connections = 500\nper_conn_mb = 10          # ~10 MB на процесс backend\n\n# Задача: посчитать, сколько RAM (в GB) займут все backend-процессы.\n# Формула: connections * per_conn_mb / 1024\n# Формат: два знака после точки + " GB"\n\ntotal_gb = None  # TODO\nprint(f"{total_gb:.2f} GB")\n',
                    task: 'Посчитайте, сколько RAM (в GB) займут 500 backend-процессов по 10 MB каждый. Выведите результат в формате `X.XX GB`.',
                    solution:
                      'connections = 500\nper_conn_mb = 10\n\ntotal_gb = connections * per_conn_mb / 1024\nprint(f"{total_gb:.2f} GB")',
                    expected: { type: 'stdout', value: '4.88 GB' },
                    hint: 'total_gb = connections * per_conn_mb / 1024; print(f"{total_gb:.2f} GB")',
                  },
                },
                {
                  type: 'note',
                  text: 'Плюс к этой цифре: shared_buffers (25% RAM), work_mem на активные сортировки, ОС. При 500 соединениях на сервере 8 GB RAM PostgreSQL «съест» всю память и уйдёт в swap. Отсюда — PgBouncer и max_connections=100–300 в проде.',
                },
                {
                  type: 'h3',
                  text: 'Формула памяти и запас на пик',
                },
                {
                  type: 'p',
                  text: 'Считать нужно не средний расход, а пик: shared_buffers + wal_buffers + max_connections × (backend и его кэши) + work_mem × число узлов сортировки/хэша × одновременно активных запросов + maintenance_work_mem × autovacuum workers + 1–2 GB ОС. Backend после fork наследует несколько мегабайт, но при первом запросе подгружает relcache, plancache и каталоги и вырастает до 15–20 MB. Худший случай — не 200 соединений, а 200 соединений, каждое из которых выполняет HashJoin и Sort, плюс autovacuum и CREATE INDEX, забирающие maintenance_work_mem. Параметр max_connections резервирует слоты заранее, поэтому память на ProcArray и таблицу блокировок тратится даже на простаивающие соединения. Если сумма не влезает — уменьшайте max_connections и ставьте PgBouncer, а не work_mem. work_mem снижать ниже 4 MB опасно: сортировки начнут уходить в temp-файлы (Buffers: temp read/written), и время вырастет на порядок. И наоборот: SET LOCAL work_mem = \'256MB\' в аналитическом запросе безопаснее, чем глобальные 256 MB для всех.',
                },
                {
                  type: 'table',
                  caption: 'Бюджет памяти сервера 16 GB',
                  head: ['Компонент', 'Формула', 'Оценка'],
                  rows: [
                    ['shared_buffers', '25% RAM', '4 GB'],
                    ['Backend-процессы', '200 × ~10 MB', '2 GB'],
                    ['Пик work_mem', '200 × 8 MB × 2 узла', '3,2 GB'],
                    ['maintenance_work_mem', '2 воркера × 1 GB', '2 GB'],
                    ['wal_buffers', 'фиксировано', '64 MB'],
                    ['ОС и прочее', 'минимум 1–2 GB', '2 GB'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Конфиг под 16 GB с запасом',
                  lang: 'ini',
                  code: 'shared_buffers = 4GB\neffective_cache_size = 12GB\nwork_mem = 8MB\nhash_mem_multiplier = 2.0\nmaintenance_work_mem = 1GB\nmax_connections = 200\nwal_buffers = 64MB',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l2',
          title: 'MVCC: как PostgreSQL изолирует транзакции',
          minutes: 30,
          steps: [
            {
              id: 'pg-l2-s1',
              title: 'xmin и xmax в каждой строке',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'PostgreSQL использует MVCC (Multi-Version Concurrency Control): каждая строка таблицы содержит служебные поля — xmin (ID транзакции, создавшей версию строки) и xmax (ID транзакции, удалившей или обновившей её). При UPDATE создаётся новая версия строки, старая помечается xmax.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Посмотреть xmin/xmax',
                  code: '-- Скрытые системные столбцы видны через ctid, xmin, xmax\nSELECT id, name, xmin, xmax, ctid\nFROM users\nLIMIT 5;\n\n-- id | name  | xmin | xmax | ctid\n-- 1  | Анна  | 745  | 0    | (0,1)   -- живая версия\n-- 2  | Борис | 746  | 0    | (0,2)\n-- 3  | Вера  | 747  | 748  | (0,3)   -- удалена транзакцией 748',
                },
                {
                  type: 'mermaid',
                  caption: 'UPDATE создаёт новую версию строки',
                  code: 'graph LR\n  Row1["Строка v1<br/>xmin=745 xmax=749<br/>(старая версия)"] -.->|"xmax=749<br/>«удалена»"| Dead["Мёртвая версия<br/>(очистит VACUUM)"]\n  Row2["Строка v2<br/>xmin=749 xmax=0<br/>(новая версия)"] --> Live["Живая версия<br/>(её видит SELECT)"]',
                },
                {
                  type: 'note',
                  text: 'Из этого следует: UPDATE в PostgreSQL — это INSERT + DELETE (новая версия + пометка старой). Поэтому после массовых UPDATE таблицы растут — старые версии нужно очищать VACUUM (следующий модуль).',
                },
                {
                  type: 'h3',
                  text: 'Заголовок кортежа: 23 байта, которые решают всё',
                },
                {
                  type: 'p',
                  text: 'Страница heap — 8 KB: заголовок (pd_lsn, checksum, флаги, указатели lower/upper/special), массив line pointer-ов и сами кортежи, растущие от конца страницы к началу. Каждый кортеж начинается с заголовка в 23 байта (выровнен до 24): t_xmin, t_xmax, t_field3 (cmin/cmax — номера команд внутри транзакции), t_ctid (физический адрес версии: block, offset), t_infomask2/t_infomask (число атрибутов, флаги NULL, committed/aborted, HOT) и t_hoff. При UPDATE создаётся новая версия, а старая получает t_xmax и t_ctid, указывающий на новую: образуется цепочка версий. Если ни один индексируемый столбец не изменился и на странице есть место, PostgreSQL делает HOT-update: новая версия кладётся на ту же страницу, индекс не трогается, а переход по цепочке выполняет executor. ctid — не идентификатор строки. UPDATE меняет ctid, VACUUM может его переписать, а HOT-цепочка делает старый ctid ссылкой на новую версию. Поэтому хранить ctid в приложении (например, для пагинации «по курсору») можно только как подсказку, а не как стабильный ключ.',
                },
                {
                  type: 'table',
                  caption: 'Поля заголовка кортежа',
                  head: ['Поле', 'Размер', 'Смысл'],
                  rows: [
                    ['t_xmin', '4 байта', 'Транзакция, создавшая версию'],
                    ['t_xmax', '4 байта', 'Транзакция, удалившая/обновившая версию (0 — жива)'],
                    ['t_field3', '4 байта', 'cmin/cmax — порядок команд в транзакции'],
                    ['t_ctid', '6 байт', 'Адрес этой или следующей версии (block, offset)'],
                    ['t_infomask', '2 байта', 'Флаги: committed, aborted, has nulls, HOT'],
                    ['t_hoff', '1 байт', 'Смещение до данных пользователя'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Посмотреть версии своими глазами',
                  lang: 'sql',
                  code: 'CREATE EXTENSION IF NOT EXISTS pageinspect;\n\n-- ctid, xmin, xmax — системные колонки, доступны без pageinspect\nSELECT ctid, xmin, xmax, id FROM orders LIMIT 5;\n\n-- Сырые кортежи страницы 0: видно цепочку версий\nSELECT lp, t_xmin, t_xmax, t_ctid, t_infomask2\nFROM heap_page_items(get_raw_page(\'orders\', 0))\nLIMIT 10;',
                },
              ],
            },
            {
              id: 'pg-l2-s2',
              title: 'Снимок (snapshot) и уровни изоляции',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Каждая транзакция видит «снимок» (snapshot): набор транзакций, завершённых до её начала. Живые версии строки — те, чей xmin меньше «сейчас» и чей xmax не завершён. Это даёт изоляцию без блокировок чтения.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Уровни изоляции в PostgreSQL',
                  code: 'BEGIN;\nSHOW transaction_isolation;\n-- read committed (по умолчанию)\nROLLBACK;\n\nBEGIN ISOLATION LEVEL REPEATABLE READ;\n-- snapshot фиксируется на момент первого SELECT\nCOMMIT;\n\nBEGIN ISOLATION LEVEL SERIALIZABLE;\n-- + проверка конфликтов, может выбросить serialization_failure\nCOMMIT;',
                },
                {
                  type: 'table',
                  caption: 'Уровни изоляции (PostgreSQL)',
                  head: ['Уровень', 'Dirty read', 'Non-repeatable read', 'Phantom read'],
                  rows: [
                    ['Read Committed (дефолт)', 'нет', 'да', 'да'],
                    ['Repeatable Read', 'нет', 'нет', 'нет (в PG!)'],
                    ['Serializable', 'нет', 'нет', 'нет + retry при конфликте'],
                  ],
                },
                {
                  type: 'note',
                  text: 'PostgreSQL в Repeatable Read защищает и от phantom read — через MVCC-snapshot, а не блокировки диапазонов, как в MySQL/InnoDB. Это важное отличие. На собеседовании junior/middle по PG это любят спрашивать.',
                },
                {
                  type: 'h3',
                  text: 'Snapshot, горизонт и SSI',
                },
                {
                  type: 'p',
                  text: 'Снимок (snapshot) — это три числа: xmin (самый старый активный xid), xmax (первый ещё не выданный xid) и xip_list (все активные xid между ними). Версия видима, если её xmin завершён и не входит в xip_list, а xmax либо 0, либо не завершён/прерван. В READ COMMITTED снимок берётся на каждый оператор, поэтому два SELECT в одной транзакции могут увидеть разные данные. В REPEATABLE READ снимок фиксируется на первом содержательном запросе транзакции — отсюда стабильность чтения и защита от фантомов без блокировок диапазонов. SERIALIZABLE добавляет SSI: ядро отслеживает rw-антизависимости между транзакциями и абортит одну с ошибкой 40001, даже если аномалия проявилась бы только при определённом порядке коммитов. Ложные срабатывания возможны — приложение обязано уметь повторять транзакцию. Горизонт xmin — самый старый снимок в кластере. Он виден как backend_xmin в pg_stat_activity и как pg_stat_activity.xact_start у долгих транзакций. Пока горизонт стоит на месте, VACUUM не может удалить версии новее него: таблица пухнет, а freeze откладывается. Поэтому «долгая транзакция» — это не только про блокировки, но и про bloat.',
                },
                {
                  type: 'table',
                  caption: 'Уровни изоляции в PostgreSQL',
                  head: ['Уровень', 'Когда снимок', 'Аномалии'],
                  rows: [
                    ['READ COMMITTED', 'На каждый оператор', 'Non-repeatable read, phantom read'],
                    ['REPEATABLE READ', 'Первый запрос транзакции', 'Только serialization anomaly'],
                    ['SERIALIZABLE', 'Первый запрос + SSI', 'Нет; возможен 40001 и retry'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Снимок и serialization failure',
                  lang: 'sql',
                  code: 'BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT pg_current_snapshot();          -- xmin:xmax:xip\nSELECT pg_snapshot_xmin(pg_current_snapshot());\nCOMMIT;\n\nBEGIN ISOLATION LEVEL SERIALIZABLE;\n-- ... логика ...\n-- ERROR: could not serialize access due to read/write dependencies\n-- SQLSTATE 40001 — транзакцию нужно повторить целиком\nCOMMIT;',
                },
              ],
            },
            {
              id: 'pg-l2-s3',
              title: 'Проверь себя: xmax',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое xmax в строке PostgreSQL?',
                options: [
                  { id: 'a', text: 'Максимальный ID транзакции в кластере' },
                  { id: 'b', text: 'ID транзакции, которая удалила или обновила эту версию строки (0 — живая)' },
                  { id: 'c', text: 'Максимальный размер строки' },
                  { id: 'd', text: 'Счётчик обновлений строки' },
                ],
                correct: ['b'],
                explanation:
                  'xmin — транзакция, создавшая версию. xmax — транзакция, удалившая/обновившая. xmax=0 — версия живая. После UPDATE старая версия получает xmax=актуальная транзакция, а новая — xmin=актуальная, xmax=0.',
              },
            },
            {
              id: 'pg-l2-s4',
              title: 'Проверь себя: MVCC',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие следствия MVCC в PostgreSQL?',
                options: [
                  { id: 'a', text: 'UPDATE создаёт новую версию строки, старая помечается xmax' },
                  { id: 'b', text: 'Без VACUUM таблицы растут — старые версии занимают место' },
                  { id: 'c', text: 'SELECT блокирует UPDATE на тех же строках' },
                  { id: 'd', text: 'Repeatable Read защищает от phantom read через snapshot' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'MVCC: UPDATE = INSERT + DELETE (новая версия). Без VACUUM мёртвые версии копятся. SELECT не блокирует UPDATE (чтение идёт по snapshot). Phantom read в PG под RR нет.',
              },
            },
            {
              id: 'pg-l2-s5',
              title: 'Проверь себя: долгие транзакции',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Транзакция A: `BEGIN; SELECT * FROM orders;` и ушла на обед, висит 2 часа. Что произойдёт с VACUUM?',
                options: [
                  { id: 'a', text: 'VACUUM работает нормально' },
                  { id: 'b', text: 'VACUUM не может удалить версии, которые видит транзакция A → таблица растёт (bloat)' },
                  { id: 'c', text: 'VACUUM откатит транзакцию A автоматически' },
                  { id: 'd', text: 'PostgreSQL убьёт транзакцию через 5 минут' },
                ],
                correct: ['b'],
                explanation:
                  'VACUUM не может удалить версии, которые ещё видны хотя бы одной активной транзакции. Открытая транзакция (даже idle in transaction) держит snapshot — мёртвые версии копятся, таблица раздувается. Лечится: idle_in_transaction_session_timeout + pg_terminate_backend для зависших.',
              },
            },
          ],
        },
        {
          id: 'pg-l3',
          title: 'Настройка: postgresql.conf',
          minutes: 25,
          steps: [
            {
              id: 'pg-l3-s1',
              title: 'Где лежит конфиг',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Найти конфиг',
                  code: 'SHOW config_file;\n-- /etc/postgresql/16/main/postgresql.conf\n\nSHOW hba_file;\n-- /etc/postgresql/16/main/pg_hba.conf (аутентификация)\n\n-- Текущие настройки\nSELECT name, setting, unit, source\nFROM pg_settings\nWHERE name LIKE \'%work_mem%\';',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'ALTER SYSTEM — правка без редактирования файла',
                  code: '-- Рекомендуемый способ (пишет в postgresql.auto.conf)\nALTER SYSTEM SET work_mem = \'16MB\';\nALTER SYSTEM SET shared_buffers = \'2GB\';\n\n-- Требуется перечитать конфиг\nSELECT pg_reload_conf();    -- для большинства параметров\n\n-- Для shared_buffers нужен РЕСТАРТ PostgreSQL\n-- (shared_buffers — «postmaster context» параметр)\n\n-- Сбросить\nALTER SYSTEM RESET work_mem;\nSELECT pg_reload_conf();',
                },
                {
                  type: 'table',
                  caption: 'Ключевые параметры',
                  head: ['Параметр', 'Стартовое значение', 'Нужен рестарт?'],
                  rows: [
                    ['shared_buffers', '25% RAM', 'Да'],
                    ['effective_cache_size', '50–75% RAM', 'Нет (reload)'],
                    ['work_mem', '4–16 MB', 'Нет (per-session)'],
                    ['maintenance_work_mem', '64–256 MB', 'Нет'],
                    ['max_connections', '100–300 + PgBouncer', 'Да'],
                    ['random_page_cost', '1.1 (SSD), 4 (HDD)', 'Нет'],
                    ['checkpoint_timeout', '15 min', 'Нет'],
                    ['wal_level', 'replica (для репликации)', 'Да'],
                  ],
                },
                {
                  type: 'h3',
                  text: 'Контекст параметра: почему часть настроек не применяется',
                },
                {
                  type: 'p',
                  text: 'Порядок чтения конфигурации: postgresql.conf в PGDATA, затем include_dir (обычно conf.d), затем postgresql.auto.conf, который пишет ALTER SYSTEM и который читается последним. У параметра есть context: internal (нельзя менять), postmaster (только рестарт), sighup (pg_reload_conf), backend и superuser-backend (новое соединение), user (SET в сессии). Если изменить postmaster-параметр через ALTER SYSTEM, значение попадёт в auto.conf, но применится лишь после перезапуска; pg_settings.pending_restart покажет, что рестарт нужен. Ошибки в файлах видны в pg_file_settings: строка с error не применяется, но сервер может стартовать с прежним значением — молчаливая причина «настройка не работает». В Docker и Kubernetes конфиг часто монтируют read-only, а PGDATA лежит на volume. ALTER SYSTEM пишет в postgresql.auto.conf внутри PGDATA и переживает рестарт контейнера, а правка смонтированного postgresql.conf — нет. Отсюда правило: инфраструктурные параметры — через ConfigMap/шаблон, оперативные — через ALTER SYSTEM и миграции.',
                },
                {
                  type: 'table',
                  caption: 'Контексты параметров',
                  head: ['context', 'Как применить', 'Примеры'],
                  rows: [
                    ['postmaster', 'Рестарт кластера', 'shared_buffers, max_connections, wal_level'],
                    ['sighup', 'pg_reload_conf()', 'work_mem (default), checkpoint_timeout'],
                    ['backend', 'Новое соединение', 'temp_buffers, session_preload_libraries'],
                    ['superuser-backend', 'Новое соединение суперпользователя', 'log_statement'],
                    ['user', 'SET в сессии', 'work_mem, statement_timeout, search_path'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Источник значения и ошибки конфига',
                  lang: 'sql',
                  code: 'SELECT name, setting, unit, context, source, pending_restart\nFROM pg_settings\nWHERE name IN (\'shared_buffers\', \'work_mem\', \'wal_level\', \'max_connections\');\n\n-- Строки, которые не применились\nSELECT sourcefile, sourceline, name, error\nFROM pg_file_settings\nWHERE error IS NOT NULL;',
                },
              ],
            },
            {
              id: 'pg-l3-s2',
              title: 'SET vs ALTER SYSTEM',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Три уровня настройки',
                  code: '-- 1. Только для текущей сессии (не сохраняется)\nSET work_mem = \'256MB\';\n-- или локально до конца транзакции:\nBEGIN;\nSET LOCAL work_mem = \'256MB\';\n-- тяжёлый отчёт\nCOMMIT;   -- work_mem вернулся к исходному',
                },
                {
                  type: 'note',
                  text: 'Правило: work_mem поднимайте локально через SET LOCAL только для тяжёлых запросов (отчёты, аналитика). Глобально — не выше 16–32 MB. Иначе OOM при пиковой нагрузке. shared_buffers меняйте через ALTER SYSTEM + рестарт.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Проверить, что применилось',
                  code: 'SELECT name, setting, unit, source\nFROM pg_settings\nWHERE name = \'work_mem\';\n-- source: \'default\' | \'configuration file\' | \'session\' | \'database\'',
                },
                {
                  type: 'h3',
                  text: 'Каскад приоритетов и SET LOCAL',
                },
                {
                  type: 'p',
                  text: 'Приоритет значений: SET в сессии перекрывает ALTER ROLE ... SET и ALTER DATABASE ... SET (они хранятся в pg_db_role_setting), те перекрывают postgresql.auto.conf, затем postgresql.conf, затем встроенный default. SET LOCAL действует до конца транзакции и откатывается вместе с ней; SET внутри функции с предложением SET действует на время вызова. Изменение параметра, влияющего на планирование (search_path, enable_seqscan, work_mem), может привести к пересборке prepared-плана. Для приложения важнее всего: session-level SET в transaction-pooling PgBouncer утекает к следующему клиенту — используйте set_config(..., true) или SET LOCAL внутри явной транзакции. SET LOCAL требует явной транзакции. В autocommit каждый оператор — своя транзакция, поэтому SET LOCAL исчезнет сразу после запроса, и тяжёлый отчёт его не увидит. Правильно: BEGIN; SET LOCAL work_mem; запрос; COMMIT — либо set_config с is_local = true в той же транзакции.',
                },
                {
                  type: 'table',
                  caption: 'Способы задать параметр',
                  head: ['Способ', 'Область', 'Сохраняется', 'Применение'],
                  rows: [
                    ['SET / SET LOCAL', 'Сессия / транзакция', 'Нет', 'Сразу'],
                    ['ALTER ROLE ... SET', 'Роль', 'Да', 'Новое соединение'],
                    ['ALTER DATABASE ... SET', 'База', 'Да', 'Новое соединение'],
                    ['ALTER SYSTEM', 'Кластер', 'Да (auto.conf)', 'reload или рестарт'],
                    ['postgresql.conf', 'Кластер', 'Да', 'reload или рестарт'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Три уровня на практике',
                  lang: 'sql',
                  code: 'ALTER DATABASE app SET work_mem = \'32MB\';\nALTER ROLE reporting SET statement_timeout = \'5min\';\n\nBEGIN;\nSET LOCAL work_mem = \'256MB\';        -- только до COMMIT\nSELECT ...;\nCOMMIT;\n\nSELECT set_config(\'app.tenant_id\', \'42\', true);  -- true = до конца транзакции\nRESET ALL;',
                },
              ],
            },
            {
              id: 'pg-l3-s3',
              title: 'Проверь себя: какой параметр требует рестарт',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой параметр требует перезапуска PostgreSQL (а не просто pg_reload_conf)?',
                options: [
                  { id: 'a', text: 'work_mem' },
                  { id: 'b', text: 'shared_buffers' },
                  { id: 'c', text: 'effective_cache_size' },
                  { id: 'd', text: 'random_page_cost' },
                ],
                correct: ['b'],
                explanation:
                  'shared_buffers — «postmaster context»: память выделяется при старте, изменить размер без рестарта нельзя. Остальные (work_mem, effective_cache_size, random_page_cost) — через reload.',
              },
            },
            {
              id: 'pg-l3-s4',
              title: 'Проверь себя: work_mem глобально',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему нельзя ставить work_mem = 1GB глобально?',
                options: [
                  { id: 'a', text: 'PostgreSQL не поддерживает такие значения' },
                  { id: 'b', text: 'work_mem × число одновременных сортировок × число соединений = OOM' },
                  { id: 'c', text: 'Это замедляет только INSERT' },
                  { id: 'd', text: 'Нужен рестарт' },
                ],
                correct: ['b'],
                explanation:
                  'work_mem — на одну операцию в одном соединении. 1 GB × 3 сортировки × 100 соединений = 300 GB. Мгновенный OOM. Ставьте 4–16 MB глобально, а для тяжёлых отчётов — SET LOCAL work_mem = \'256MB\' в рамках транзакции.',
              },
            },
            {
              id: 'pg-l3-s5',
              title: 'Практика: пик памяти под сортировки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Реальная задача при настройке: прикинуть, влезет ли `work_mem` при пиковой нагрузке. Формула: `work_mem × соединения × сортировок_на_запрос`. Посчитаем на «плохом» сценарии — work_mem=1GB.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'work_mem_mb = 1024        # 1 GB (плохая настройка)\nconnections = 100\nsorts_per_query = 3\n\n# Задача: посчитать пиковую RAM в GB.\n# Формула: work_mem_mb * connections * sorts_per_query / 1024\npeak_gb = None  # TODO\nprint(peak_gb)\n',
                    task: 'Посчитайте пиковую RAM (в GB) для work_mem=1024 MB, 100 соединений, 3 сортировки на запрос. Формула: `work_mem_mb * connections * sorts_per_query / 1024`.',
                    solution:
                      'work_mem_mb = 1024\nconnections = 100\nsorts_per_query = 3\n\npeak_gb = work_mem_mb * connections * sorts_per_query / 1024\nprint(peak_gb)',
                    expected: { type: 'stdout', value: '300.0' },
                    hint: 'peak_gb = work_mem_mb * connections * sorts_per_query / 1024',
                  },
                },
                {
                  type: 'note',
                  text: 'Именно поэтому work_mem=1GB глобально — рецепт OOM. 300 GB не будет ни на одном сервере. Ставьте 4–16 MB, а для тяжёлых запросов — `SET LOCAL work_mem = \'256MB\'` внутри транзакции. Меньше соединений + меньше сортировок = меньше пик.',
                },
                {
                  type: 'h3',
                  text: 'Пик памяти: узлы плана и parallel workers',
                },
                {
                  type: 'p',
                  text: 'work_mem — это лимит на один узел плана, а не на запрос. Sort, HashAggregate, Hash Join, Materialize и CTE Scan могут одновременно держать собственные буферы; параллельные workers получают по work_mem каждый. С PostgreSQL 13 у хэш-узлов множитель hash_mem_multiplier (по умолчанию 2.0), то есть HashAggregate получает 2 × work_mem. Один запрос с Sort + HashJoin + HashAggregate под нагрузкой 100 соединений легко превращает 8 MB в 2,4 GB. Когда лимит превышен, узел сбрасывает данные в temp-файлы: EXPLAIN (BUFFERS) покажет temp read/written, а pg_stat_database.temp_bytes — суммарный объём. Считайте не work_mem × соединения, а work_mem × узлы × соединения × workers. При 200 соединениях, 8 MB и двух хэш-узлах пик = 200 × 8 MB × 2 × 2 = 6,4 GB. Если это не влезает — сначала уменьшайте число одновременных тяжёлых запросов (очередь, PgBouncer, отдельная реплика для аналитики), потом уже work_mem.',
                },
                {
                  type: 'table',
                  caption: 'Кто и сколько берёт',
                  head: ['Узел плана', 'Память', 'Множитель'],
                  rows: [
                    ['Sort', 'work_mem на узел', '1×'],
                    ['HashAggregate', 'work_mem', 'hash_mem_multiplier (2×)'],
                    ['Hash Join', 'work_mem на хэш-таблицу', 'hash_mem_multiplier (2×)'],
                    ['Parallel workers', 'work_mem на каждого worker', '1× каждый'],
                    ['maintenance', 'maintenance_work_mem на операцию', 'VACUUM, CREATE INDEX'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Проверить, уходит ли сортировка на диск',
                  lang: 'sql',
                  code: 'BEGIN;\nSET LOCAL work_mem = \'64MB\';\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT customer_id, count(*)\nFROM orders\nGROUP BY customer_id\nORDER BY 2 DESC\nLIMIT 20;\nCOMMIT;\n\nSELECT datname, temp_files, pg_size_pretty(temp_bytes)\nFROM pg_stat_database\nWHERE datname = current_database();',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l4',
          title: 'WAL: write-ahead log',
          minutes: 25,
          steps: [
            {
              id: 'pg-l4-s1',
              title: 'Что такое WAL и зачем',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'WAL (Write-Ahead Log) — журнал изменений, который PostgreSQL пишет ДО того, как изменить страницу на диске. Принцип WAL: сначала запись в журнал (append-only, быстро), потом — в «настоящий» файл таблицы. Если сервер упадёт — при старте WAL «переиграет» незакоммиченные изменения.',
                },
                {
                  type: 'mermaid',
                  caption: 'WAL: сначала журнал, потом страницы',
                  code: 'sequenceDiagram\n  participant C as Клиент\n  participant PG as Backend\n  participant WAL as WAL buffer\n  participant Disk as WAL (диск)\n  participant Heap as Таблица (heap)\n\n  C->>PG: INSERT\n  PG->>WAL: запись изменения\n  Note over PG: commit → fsync WAL\n  PG->>Disk: fsync\n  Disk-->>C: OK (commit)\n  Note over PG,Heap: страница таблицы<br/>обновится позже<br/>(background/checkpointer)',
                },
                {
                  type: 'list',
                  items: [
                    'WAL обеспечивает durability: commit → fsync в WAL → OK клиенту',
                    'Страницы таблиц (heap) пишутся на диск позже — асинхронно',
                    'WAL нужен для: крэш-восстановления, репликации, PITR-бэкапов',
                    'WAL сегменты — файлы по 16 MB в pg_wal/',
                  ],
                },
                {
                  type: 'h3',
                  text: 'LSN, сегменты и что на самом деле означает fsync',
                },
                {
                  type: 'p',
                  text: 'Каждая запись WAL адресуется LSN (log sequence number) вида 0/1A2B3C4 — это смещение в журнале, а не время и не номер транзакции. По LSN сравнивают состояния: pg_current_wal_lsn() на primary, pg_last_wal_replay_lsn() на реплике, restart_lsn у слота. Журнал нарезан на сегменты по 16 MB; размер задаётся при initdb (--wal-segsize) и потом не меняется без переинициализации кластера. Backend пишет запись в wal_buffers (по умолчанию 1/32 shared_buffers, но не больше 16 MB), а на COMMIT вызывает XLogFlush: журнал уходит на диск до того, как клиент получит подтверждение. Отсюда два практических следствия. Стоимость коммита определяется задержкой fsync, а не объёмом изменённых строк: на локальном NVMe это доли миллисекунды, на сетевом EBS — единицы миллисекунд, и в профиле это выглядит как «время COMMIT», а не как медленный UPDATE. При высокой конкурентности работает group commit: несколько бэкендов, ожидающих сброса, обслуживает один лидер, который сбрасывает накопленное разом, поэтому пропускная способность по коммитам не падает линейно с числом клиентов. Обратная сторона — один долгий fsync задерживает всех, кто ждёт на WALWriteLock, и именно там появляются пики latency при «внезапно медленной» записи.',
                },
                {
                  type: 'table',
                  caption: 'Ручки WAL, которые реально влияют на latency',
                  head: ['Параметр', 'Что делает', 'Практический эффект'],
                  rows: [
                    ['wal_buffers', 'Буфер WAL перед записью в файл', 'Больше 16 MB смысла нет: сброс всё равно на каждом коммите'],
                    ['wal_sync_method', 'Способ синхронизации файла WAL', 'fdatasync дешевле fsync: метаданные не меняются на каждый коммит'],
                    ['commit_delay, commit_siblings', 'Пауза ради объединения коммитов', 'Помогает при сотнях коммитов в секунду, вредит одиночным'],
                    ['full_page_writes', 'После checkpoint пишет страницу целиком', 'Защита от torn pages ценой до 8 KB WAL на первое изменение страницы'],
                    ['wal_compression', 'Сжатие полных образов страниц (pglz/zstd/lz4)', 'Меньше WAL и трафика репликации, немного больше CPU'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка на живом кластере: SELECT pg_current_wal_lsn(), pg_walfile_name(pg_current_wal_lsn()); отставание реплики — pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) в pg_stat_replication. Один и тот же поток WAL кормит crash recovery, реплики и архив, поэтому «почистить pg_wal руками» ломает все три сценария сразу. Если журнал растёт быстрее диска, виноват не WAL как механизм, а слот, сломанный архивный процесс или завышенный wal_keep_size.',
                },
              ],
            },
            {
              id: 'pg-l4-s2',
              title: 'wal_level и checkpoint',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'wal_level',
                  head: ['Уровень', 'Что пишет', 'Для чего'],
                  rows: [
                    ['minimal', 'Минимум (только для крэша)', 'Dev, без репликации'],
                    ['replica (дефолт)', 'Всё для репликации и PITR', 'Прод, streaming replication'],
                    ['logical', 'replica + logical decoding', 'Logical replication, CDC, Debezium'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Checkpoint и статистика WAL',
                  code: '-- Когда был последний checkpoint?\nSELECT * FROM pg_control_checkpoint();\n\n-- Сколько WAL сгенерировано?\nSELECT pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), \'0/0\')) AS total_wal;\n\n-- Сколько WAL за последний час (примерно)\nSELECT pg_size_pretty(\n  pg_wal_lsn_diff(pg_current_wal_lsn(), checkpoint_lsn)\n) FROM pg_control_checkpoint();',
                },
                {
                  type: 'note',
                  text: 'Checkpoint — момент, когда все грязные страницы из shared_buffers сброшены на диск. После checkpoint WAL до этой точки можно удалить (если не архивируется). checkpoint_timeout = 15 min — стандарт. Уменьшать — больше I/O на диск; увеличивать — дольше восстановление после крэша.',
                },
                {
                  type: 'h3',
                  text: 'wal_level, redo point и полный цикл checkpoint',
                },
                {
                  type: 'p',
                  text: 'wal_level задаёт объём журналирования: minimal — только для crash recovery (нельзя ни реплику, ни PITR), replica — по умолчанию, хватает для streaming и base backup, logical — добавляет информацию для логического декодирования и требует рестарта. Checkpoint устроен так: checkpointer фиксирует redo point (текущий LSN), сбрасывает все грязные страницы, чьи изменения старше этой точки, пишет checkpoint-запись и только после этого разрешает переработку WAL до redo. На диске остаётся restart point — последний корректный checkpoint; с него начнётся восстановление после краха. Момент запуска определяют checkpoint_timeout и накопление max_wal_size, а checkpoint_completion_target растягивает запись на долю интервала, чтобы не устраивать I/O-шторм. full_page_writes при первой модификации страницы после checkpoint пишет в WAL всю страницу целиком — защита от torn page при сбое питания. Уменьшение checkpoint_timeout до минуты не ускоряет восстановление «бесплатно»: каждый checkpoint — это синхронный сброс грязных страниц и полные образы страниц в WAL, то есть больше записи. Слишком большой интервал даёт длинный хвост WAL и долгий crash recovery. Ориентир: 10–15 минут и max_wal_size, при котором WAL не превышает 10–20% диска.',
                },
                {
                  type: 'table',
                  caption: 'Уровни WAL и что они включают',
                  head: ['wal_level', 'Что попадает в WAL', 'Для чего хватает'],
                  rows: [
                    ['minimal', 'Только изменения heap/индексов', 'Crash recovery'],
                    ['replica', 'Плюс full page images и всё для standby', 'Streaming, base backup, PITR'],
                    ['logical', 'Плюс logical decoding, replica identity', 'Logical replication, CDC'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Сбалансированный checkpoint',
                  lang: 'ini',
                  code: 'wal_level = replica\nmax_wal_size = 4GB\nmin_wal_size = 1GB\ncheckpoint_timeout = 15min\ncheckpoint_completion_target = 0.9\nfull_page_writes = on\nwal_compression = on',
                },
              ],
            },
            {
              id: 'pg-l4-s3',
              title: 'Проверь себя: почему WAL до страниц',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему PostgreSQL пишет в WAL до изменения страницы таблицы?',
                options: [
                  { id: 'a', text: 'WAL-файлы быстрее читаются' },
                  { id: 'b', text: 'Append-only запись в WAL быстрее случайной записи в страницы; durability через fsync WAL' },
                  { id: 'c', text: 'Это требование SQL-стандарта' },
                  { id: 'd', text: 'Так работает MVCC' },
                ],
                correct: ['b'],
                explanation:
                  'WAL — append-only: пишем последовательно, без seek. Страницы таблиц — random write (медленно). Commit подтверждается после fsync WAL, а не страниц. Если крэш — WAL «переиграет» изменения при старте. Принцип из 1980-х, работает до сих пор.',
              },
            },
            {
              id: 'pg-l4-s4',
              title: 'Проверь себя: wal_level',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой wal_level нужен для logical replication?',
                options: [
                  { id: 'a', text: 'minimal' },
                  { id: 'b', text: 'replica' },
                  { id: 'c', text: 'logical' },
                  { id: 'd', text: 'archive' },
                ],
                correct: ['c'],
                explanation:
                  'logical — включает logical decoding: можно подписаться на поток изменений (Debezium, CDC, logical replication). replica — только для streaming replication (физическая копия страниц). minimal — без репликации вообще.',
              },
            },
            {
              id: 'pg-l4-s5',
              title: 'Проверь себя: pg_wal заполнил диск',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'pg_wal/ разросся и занял весь диск. Что произойдёт с PostgreSQL?',
                options: [
                  { id: 'a', text: 'Ничего, WAL автоматически удаляется' },
                  { id: 'b', text: 'PostgreSQL остановится — не может писать WAL без места' },
                  { id: 'c', text: 'PostgreSQL переключится в read-only' },
                  { id: 'd', text: 'WAL сожмётся автоматически' },
                ],
                correct: ['b'],
                explanation:
                  'Без места под WAL PostgreSQL не может подтверждать транзакции и штатно останавливается. Классический инцидент: забыли включить archiving (архивные WAL-файлы копятся бесконечно) или завысили wal_keep_size. Мониторинг размера pg_wal — обязательный алерт в проде. Решения: archive_mode + archive_command (или pgBackRest), wal_keep_size, max_wal_size.',
              },
            },
          ],
        },
        {
          id: 'pg-l5',
          title: 'VACUUM, autovacuum и bloat',
          minutes: 30,
          steps: [
            {
              id: 'pg-l5-s1',
              title: 'Зачем VACUUM',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'MVCC оставляет «мёртвые версии» строк (старые xmin/xmax). VACUUM очищает их и освобождает место для переиспользования. Без VACUUM таблицы растут (bloat), индексы пухнут, а транзакции могут «зависнуть» — PostgreSQL не может удалить версии, которые ещё видит хоть одна старая транзакция.',
                },
                {
                  type: 'mermaid',
                  caption: 'VACUUM: мёртвые версии → свободное место',
                  code: 'graph LR\n  A["Таблица<br/>с мёртвыми версиями"] -->|"VACUUM"| B["Мёртвые версии удалены<br/>место помечено как free"]\n  B -->|"INSERT/UPDATE"| C["Новые строки<br/>занимают free-места"]\n  B -.->|"VACUUM FULL"| D["Файл сжат<br/>(блокирует таблицу!)"]',
                },
                {
                  type: 'list',
                  items: [
                    'VACUUM — очищает мёртвые версии, не блокирует чтение/запись',
                    'VACUUM FULL — переписывает файл целиком, блокирует таблицу (только для крайних случаев)',
                    'VACUUM ANALYZE — + обновляет статистику для планировщика',
                    'autovacuum — фоновый процесс, запускается автоматически',
                    'VACUUM не освобождает место ОС — только помечает внутри файла',
                  ],
                },
                {
                  type: 'note',
                  text: 'VACUUM не уменьшает файл таблицы на диске (это делает VACUUM FULL, но блокирует). Он лишь делает место доступным для новых строк. Если таблица распухла до 10 GB при реальных 1 GB — поможет pg_repack (онлайн) или VACUUM FULL (с блокировкой).',
                },
                {
                  type: 'h3',
                  text: 'Фазы VACUUM и visibility map',
                },
                {
                  type: 'p',
                  text: 'VACUUM не «удаляет строки», а проходит несколько фаз. Сначала сканирует heap и собирает TID мёртвых версий: те, чей xmax завершён и не виден ни одному снимку старше горизонта. Затем удаляет ссылки на эти TID из индексов, после чего повторно проходит heap: помечает line pointer-ы свободными, уплотняет страницу, обновляет FSM и выставляет в visibility map биты all-visible и all-frozen. На диск освобождённое место не возвращается: файл таблицы остаётся прежнего размера, а страницы переиспользуются новыми версиями. Вернуть место ОС может только VACUUM FULL (ACCESS EXCLUSIVE, перезапись файла, нужно до 2× диска) или pg_repack. Прогресс виден в pg_stat_progress_vacuum по фазам. VACUUM ANALYZE запускайте после массовых изменений: без свежей статистики планировщик выбирает Seq Scan там, где индекс очевиден. Если VACUUM «не успевает», сначала ищите долгую транзакцию (backend_xmin), а не увеличивайте maintenance_work_mem.',
                },
                {
                  type: 'table',
                  caption: 'Фазы и что они делают',
                  head: ['Фаза', 'Действие', 'Риск'],
                  rows: [
                    ['scanning heap', 'Сбор мёртвых TID', 'Долго при большом cache miss'],
                    ['vacuuming indexes', 'Удаление ссылок из индексов', 'Много индексов — много I/O'],
                    ['vacuuming heap', 'Очистка line pointer, FSM, VM', 'FSM не успевает — рост'],
                    ['truncating heap', 'Отрезает пустые страницы в конце файла', 'Редко срабатывает'],
                    ['performing final cleanup', 'Финализация, обновление статистики', '—'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'VACUUM с отчётом',
                  lang: 'sql',
                  code: 'VACUUM (VERBOSE, ANALYZE) orders;\n\nSELECT phase, heap_blks_total, heap_blks_scanned,\n       heap_blks_vacuumed, index_vacuum_count\nFROM pg_stat_progress_vacuum;\n\n-- Насколько близко заморозка\nSELECT relname, age(relfrozenxid) AS xid_age,\n       pg_size_pretty(pg_total_relation_size(oid)) AS size\nFROM pg_class\nWHERE relkind = \'r\'\nORDER BY xid_age DESC\nLIMIT 10;',
                },
              ],
            },
            {
              id: 'pg-l5-s2',
              title: 'autovacuum: настройка и проблемы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Проверить autovacuum',
                  code: 'SHOW autovacuum;                    -- on\nSHOW autovacuum_naptime;            -- 1min (как часто проверяет)\nSHOW autovacuum_vacuum_threshold;   -- 50\nSHOW autovacuum_vacuum_scale_factor; -- 0.2 (20%)\n\n-- Когда запустится: threshold + scale_factor * rows\n-- Для таблицы 1M строк: 50 + 0.2*1M = 200_050 мёртвых строк',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Кто давно не vacuum-ился',
                  code: 'SELECT\n  schemaname,\n  relname,\n  n_live_tup,\n  n_dead_tup,\n  ROUND(100.0 * n_dead_tup / GREATEST(n_live_tup + n_dead_tup, 1), 1) AS dead_pct,\n  last_vacuum,\n  last_autovacuum\nFROM pg_stat_user_tables\nWHERE n_dead_tup > 1000\nORDER BY n_dead_tup DESC\nLIMIT 10;',
                },
                {
                  type: 'note',
                  text: 'Проблема больших таблиц: при 100M строк порог autovacuum = 20M мёртвых. Это слишком много. Решение — per-table настройка: ALTER TABLE big_table SET (autovacuum_vacuum_scale_factor = 0.01, autovacuum_vacuum_threshold = 1000).',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Ручной VACUUM',
                  code: '-- Обычный VACUUM (не блокирует)\nVACUUM (VERBOSE, ANALYZE) users;\n\n-- Без блокировки таблицы\nVACUUM users;\n\n-- С блокировкой, сжимает файл\nVACUUM FULL users;   -- ОСТОРОЖНО: эксклюзивная блокировка',
                },
                {
                  type: 'h3',
                  text: 'Порог, naptime и cost limits',
                },
                {
                  type: 'p',
                  text: 'Autovacuum launcher просыпается раз в autovacuum_naptime (по умолчанию 60 с) и для каждой таблицы сравнивает число мёртвых версий с порогом autovacuum_vacuum_threshold + autovacuum_vacuum_scale_factor × reltuples. При значениях по умолчанию 50 и 0,2 для миллиона строк нужно 200 050 мёртвых версий — для большой таблицы это часы и гигабайты bloat. Поэтому на крупных таблицах scale_factor снижают до 0,01–0,02 или задают фиксированный порог. Воркеров не больше autovacuum_max_workers, и каждый тормозит себя cost-лимитами, чтобы не забить диск. Отдельно работает защита от wraparound: при приближении возраста к 2^31 включается aggressive vacuum, а failsafe игнорирует cost-задержки, иначе кластер остановится. Autovacuum не трогает таблицу, если её держит долгая транзакция: он не может подтвердить, что версии мёртвые. Проверяйте pg_stat_activity.backend_xmin и idle_in_transaction_session_timeout. Второй убийца — массовая загрузка: после COPY/INSERT ... SELECT сразу делайте VACUUM ANALYZE, иначе статистика и FSM отстанут.',
                },
                {
                  type: 'table',
                  caption: 'Что крутить в autovacuum',
                  head: ['Параметр', 'По умолчанию', 'Когда менять'],
                  rows: [
                    ['autovacuum_naptime', '60 s', '20–30 s на активной базе'],
                    ['autovacuum_max_workers', '3', 'Больше таблиц — 5–8'],
                    ['vacuum_cost_limit', '200', 'Выше на быстрых SSD'],
                    ['autovacuum_vacuum_cost_delay', '2 ms', '0 при мощном I/O'],
                    ['autovacuum_freeze_max_age', '200 млн', 'Только осознанно'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Настройка под большую таблицу',
                  lang: 'sql',
                  code: 'ALTER TABLE big_table SET (\n  autovacuum_vacuum_scale_factor = 0.01,\n  autovacuum_vacuum_threshold = 1000,\n  autovacuum_vacuum_cost_delay = 0\n);\n\nSELECT relname, n_live_tup, n_dead_tup,\n       last_autovacuum, last_autoanalyze\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC\nLIMIT 10;',
                },
              ],
            },
            {
              id: 'pg-l5-s3',
              title: 'Проверь себя: VACUUM',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему таблица растёт, если её часто UPDATE-ят и не VACUUM-ят?',
                options: [
                  { id: 'a', text: 'PostgreSQL плохо работает с UPDATE' },
                  { id: 'b', text: 'UPDATE = INSERT + DELETE (новая версия + мёртвая), без VACUUM мёртвые копятся' },
                  { id: 'c', text: 'Нужно пересоздавать таблицу каждый месяц' },
                  { id: 'd', text: 'Это баг, исправляется в новой версии' },
                ],
                correct: ['b'],
                explanation:
                  'MVCC: UPDATE создаёт новую версию, старая помечается xmax. Без VACUUM мёртвые версии копятся и занимают место. VACUUM очищает их и помечает место для переиспользования — таблица перестаёт расти (но не сжимается — это VACUUM FULL).',
              },
            },
            {
              id: 'pg-l5-s4',
              title: 'Проверь себя: autovacuum',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Для таблицы 1M строк со scale_factor=0.2 и threshold=50 — при каком числе мёртвых строк запустится autovacuum?',
                correct: 200050,
                explanation:
                  'Порог = threshold + scale_factor * rows = 50 + 0.2 * 1_000_000 = 200_050. Для больших таблиц это слишком много — настраивайте per-table через ALTER TABLE ... SET (autovacuum_vacuum_scale_factor = 0.01).',
              },
            },
            {
              id: 'pg-l5-s5',
              title: 'Практика: найди таблицы с bloat',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Главный навык по VACUUM — увидеть таблицу, где накопилось много мёртвых версий. В реальном PostgreSQL это делается через `pg_stat_user_tables` (n_live_tup, n_dead_tup). В песочнице — та же логика на mock-таблице `stats`.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE stats (table_name TEXT, live_tup INTEGER, dead_tup INTEGER);\nINSERT INTO stats VALUES\n  (\'orders\', 100000, 50000),\n  (\'users\', 10000, 100),\n  (\'logs\', 5000000, 4000000),\n  (\'products\', 500, 0);',
                    task: 'Найдите таблицы, где доля мёртвых строк больше 30%. Колонка: table_name. Отсортируйте по table_name.',
                    solution:
                      'SELECT table_name\nFROM stats\nWHERE dead_tup * 100.0 / (live_tup + dead_tup) > 30\nORDER BY table_name;',
                    expected: {
                      columns: ['table_name'],
                      rows: [['logs'], ['orders']],
                      order: 'order',
                    },
                    hint: 'dead_tup * 100.0 / (live_tup + dead_tup) > 30 — не забудьте 100.0, иначе целочисленное деление',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном PostgreSQL: `SELECT relname, n_dead_tup, ROUND(100.0*n_dead_tup/NULLIF(n_live_tup+n_dead_tup,0),1) AS dead_pct FROM pg_stat_user_tables WHERE n_dead_tup > 1000 ORDER BY dead_pct DESC`. Всё, что > 20–30% — кандидат на ручной VACUUM ANALYZE (или pg_repack, если совсем плохо).',
                },
                {
                  type: 'h3',
                  text: 'Отличить мёртвые версии от физического bloat',
                },
                {
                  type: 'p',
                  text: 'n_dead_tup — оценка, которую обновляет VACUUM/ANALYZE, а не точное число: между ними счётчик врёт. Высокий dead_pct означает, что таблице нужен VACUUM. Физический bloat — другое: свободное место внутри файла, которое появилось после vacuum и не используется из-за фрагментации, либо пустые страницы, которые не попали в truncate. Его измеряют pgstattuple (точно, читает всё) или pgstattuple_approx (по visibility map, быстрее). Отдельно считается bloat индексов: B-tree с плохим fillfactor после массовых вставок. Возраст age(relfrozenxid), приближающийся к 2 млрд, — уже аварийный сигнал, а не «оптимизация»: там вступает wraparound-защита. pg_repack переписывает таблицу онлайн (короткая блокировка в конце), VACUUM FULL — под ACCESS EXCLUSIVE и требует места под копию. Для индексов есть REINDEX CONCURRENTLY. Но прежде чем «лечить» bloat, убедитесь, что он есть: pg_stat_user_tables после свежего VACUUM может показать совсем другую картину.',
                },
                {
                  type: 'table',
                  caption: 'Метрики и пороги',
                  head: ['Метрика', 'Источник', 'Порог внимания'],
                  rows: [
                    ['dead_pct', 'pg_stat_user_tables', '> 10–20%'],
                    ['free_percent', 'pgstattuple', '> 30–50%'],
                    ['age(relfrozenxid)', 'pg_class', '> 1 млрд'],
                    ['idx_scan = 0', 'pg_stat_user_indexes', 'Кандидат на удаление'],
                    ['last_autovacuum', 'pg_stat_user_tables', 'Давно при активной записи'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Точная оценка и возраст',
                  lang: 'sql',
                  code: 'CREATE EXTENSION IF NOT EXISTS pgstattuple;\n\nSELECT * FROM pgstattuple_approx(\'orders\');\n-- table_len, dead_tuple_percent, free_percent\n\nSELECT relname, n_dead_tup, n_live_tup,\n       round(100.0 * n_dead_tup / NULLIF(n_live_tup + n_dead_tup, 0), 1) AS dead_pct\nFROM pg_stat_user_tables\nWHERE n_dead_tup > 1000\nORDER BY dead_pct DESC;',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l6',
          title: 'Мониторинг: pg_stat_* и pg_stat_statements',
          minutes: 30,
          steps: [
            {
              id: 'pg-l6-s1',
              title: 'pg_stat_activity: что происходит сейчас',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Активные запросы',
                  code: 'SELECT\n  pid,\n  usename,\n  state,\n  query_start,\n  EXTRACT(EPOCH FROM (NOW() - query_start))::int AS seconds,\n  LEFT(query, 60) AS query_preview\nFROM pg_stat_activity\nWHERE state != \'idle\'\n  AND pid != pg_backend_pid()\nORDER BY query_start\nLIMIT 10;',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Найти и убить зависший запрос',
                  code: '-- Найти запрос, работающий > 5 мин\nSELECT pid, now() - query_start AS duration, query\nFROM pg_stat_activity\nWHERE state = \'active\'\n  AND now() - query_start > interval \'5 minutes\';\n\n-- Мягко (SIGINT, как Ctrl+C)\nSELECT pg_cancel_backend(pid);\n\n-- Жёстко (SIGTERM, рвёт соединение)\nSELECT pg_terminate_backend(pid);',
                },
                {
                  type: 'note',
                  text: 'pg_stat_activity показывает всё: активные запросы, IDLE-соединения, ожидания (wait_event). Если видите много IDLE с old xact_start — кто-то открыл транзакцию и «забыл» закрыть. Это блокирует VACUUM и раздувает таблицы.',
                },
                {
                  type: 'h3',
                  text: 'Ожидания, блокировки и query_id',
                },
                {
                  type: 'p',
                  text: 'pg_stat_activity — срез «сейчас»: одна строка на backend, с state, wait_event_type/wait_event, backend_xmin, query_start и xact_start. В PostgreSQL 14+ появился query_id: тот же хэш, что в pg_stat_statements, поэтому срез можно соединить с историей и понять, какой именно нормализованный запрос сейчас висит. Lock-ожидания отличаются от IO тем, что процесс не потребляет ресурсы, а ждёт освобождения блокировки; там помогает pg_blocking_pids, возвращающий массив pid (включая «мягких» блокировщиков, ждущих в очереди). Детали блокировки — в pg_locks: locktype, relation, mode, granted. Для длинных операций смотрите pg_stat_progress_*: они показывают процент выполнения VACUUM, CREATE INDEX, ANALYZE, COPY. Wait event — не всегда проблема: ClientRead означает, что PostgreSQL ждёт клиента, а не наоборот. Ищите корреляцию: много Lock + долгие транзакции → блокировки; много IO + высокий shared read → кэш или диск; много LWLock WALWriteLock → упёрлись в fsync. Oдин срез ничего не доказывает, нужна серия.',
                },
                {
                  type: 'table',
                  caption: 'Срезы для дежурного',
                  head: ['Источник', 'Гранулярность', 'Что отвечает'],
                  rows: [
                    ['pg_stat_activity', 'Сейчас, по backend', 'Кто ждёт и чего'],
                    ['pg_locks', 'Сейчас, по блокировке', 'Кто кого держит'],
                    ['pg_stat_progress_*', 'Сейчас, по операции', 'Сколько осталось'],
                    ['pg_stat_statements', 'История, по queryid', 'Что суммарно дорого'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Кто кого блокирует',
                  lang: 'sql',
                  code: 'SELECT pid,\n       state,\n       wait_event_type,\n       wait_event,\n       pg_blocking_pids(pid) AS blockers,\n       now() - xact_start AS xact_age,\n       left(query, 70) AS q\nFROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0;\n\nSELECT wait_event_type, wait_event, count(*)\nFROM pg_stat_activity\nWHERE state = \'active\'\nGROUP BY 1, 2 ORDER BY 3 DESC;',
                },
              ],
            },
            {
              id: 'pg-l6-s2',
              title: 'pg_stat_statements: топ тяжёлых запросов',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Включить расширение',
                  code: '-- postgresql.conf\nshared_preload_libraries = \'pg_stat_statements\'\n\n-- После рестарта — в БД:\nCREATE EXTENSION pg_stat_statements;\n\n-- Топ-10 по общему времени\nSELECT\n  substring(query, 1, 80) AS query,\n  calls,\n  ROUND(total_exec_time::numeric, 1) AS total_ms,\n  ROUND(mean_exec_time::numeric, 2) AS mean_ms,\n  rows\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 10;',
                },
                {
                  type: 'list',
                  items: [
                    'calls — сколько раз вызывался',
                    'total_exec_time — суммарное время (мс)',
                    'mean_exec_time — среднее время',
                    'rows — суммарно обработано строк',
                    'shared_blks_hit / read — попадания/промахи кэша',
                  ],
                },
                {
                  type: 'note',
                  text: 'Это главный инструмент поиска «что тормозит прод». Не «все запросы медленные», а «этот запрос вызван 1М раз, среднее 200 мс, суммарно 2 дня CPU». pg_stat_statements должен быть на каждом проде.',
                },
                {
                  type: 'h3',
                  text: 'Нормализация, queryid и стоимость',
                },
                {
                  type: 'p',
                  text: 'pg_stat_statements группирует запросы по queryid, заменяя константы на $1, $2: два запроса с разными id клиента попадают в одну строку. calls — число вызовов, total_exec_time — суммарное время выполнения без планирования (total_plan_time появляется при track_planning), mean_exec_time — среднее, rows — суммарно обработанные строки. Блоки shared_blks_hit/read и temp_blks показывают, работал ли запрос из кэша и уходил ли на диск; wal_records и wal_bytes (PG 13+) — сколько журнала породил запрос. Смотреть надо на произведение calls × mean: запрос с 1 мс и миллионом вызовов дороже редкого запроса на 10 секунд. Отношение shared_blks_hit / (hit + read) — доля попаданий в shared_buffers; низкая при больших чтениях говорит о холодном кэше или плохом индексе. track = top хранит только запросы, попавшие в top по суммарному времени; track = all пишет все, но накладные расходы выше. max = 5000 по умолчанию: при большом разнообразии запросов старые вытесняются, и «пропавший» запрос не значит, что его не было. После изменений в приложении делайте reset, иначе средние смешаются со старой версией кода.',
                },
                {
                  type: 'table',
                  caption: 'Поля, по которым принимают решения',
                  head: ['Поле', 'Смысл', 'Диагноз'],
                  rows: [
                    ['calls', 'Сколько раз выполнялся', 'N+1, высокая частота'],
                    ['total_exec_time', 'Суммарное время', 'Главный приоритет оптимизации'],
                    ['mean_exec_time', 'Среднее', 'Тяжёлый единичный запрос'],
                    ['shared_blks_read', 'Страницы вне кэша', 'Мало shared_buffers или плохой план'],
                    ['temp_blks_written', 'Сброс в temp', 'Мало work_mem'],
                    ['wal_bytes', 'Объём WAL', 'Тяжёлая запись, репликация'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Топ по суммарному времени',
                  lang: 'sql',
                  code: 'SELECT queryid, calls,\n       round(total_exec_time::numeric, 1) AS total_ms,\n       round(mean_exec_time::numeric, 2) AS mean_ms,\n       round(100.0 * shared_blks_hit /\n             NULLIF(shared_blks_hit + shared_blks_read, 0), 1) AS hit_pct,\n       temp_blks_written,\n       left(query, 60) AS q\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 10;\n\nSELECT pg_stat_statements_reset();',
                },
              ],
            },
            {
              id: 'pg-l6-s3',
              title: 'Проверь себя: мониторинг',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какое расширение показывает топ самых тяжёлых запросов по суммарному времени?',
                options: [
                  { id: 'a', text: 'pg_stat_activity' },
                  { id: 'b', text: 'pg_stat_statements' },
                  { id: 'c', text: 'pg_stat_user_tables' },
                  { id: 'd', text: 'pg_stat_replication' },
                ],
                correct: ['b'],
                explanation:
                  'pg_stat_statements агрегирует все запросы: calls, total_exec_time, mean_exec_time. Именно по нему ищут «что тормозит прод». pg_stat_activity — текущий момент, pg_stat_user_tables — статистика таблиц (seq scans, dead rows).',
              },
            },
            {
              id: 'pg-l6-s4',
              title: 'Проверь себя: команды',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте view/команду и назначение',
                pairs: [
                  { left: 'pg_stat_activity', right: 'Что выполняется прямо сейчас' },
                  { left: 'pg_stat_statements', right: 'Топ запросов по времени/вызовам' },
                  { left: 'pg_stat_user_tables', right: 'Seq scans, dead rows, last vacuum' },
                  { left: 'pg_cancel_backend', right: 'Мягко отменить запрос (SIGINT)' },
                ],
                explanation:
                  'activity — «сейчас», statements — «агрегат по времени», user_tables — «статистика по таблицам». cancel — мягкая отмена, terminate — жёсткая (SIGTERM).',
              },
            },
            {
              id: 'pg-l6-s5',
              title: 'Практика: найди долгие запросы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Первое действие при инциденте — найти активные запросы, которые висят слишком долго. В реальном PostgreSQL это `pg_stat_activity`. В песочнице — та же логика на mock-таблице `activity` со столбцами как у настоящего view.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE activity (pid INTEGER, usename TEXT, state TEXT, duration_sec INTEGER, query TEXT);\nINSERT INTO activity VALUES\n  (100, \'app\',   \'active\',              2,    \'SELECT * FROM users\'),\n  (101, \'app\',   \'idle\',                300,  \'\'),\n  (102, \'app\',   \'active\',              900,  \'SELECT * FROM orders\'),\n  (103, \'batch\', \'active\',              30,   \'UPDATE stock\'),\n  (104, \'app\',   \'idle in transaction\', 7200, \'BEGIN\');',
                    task: 'Найдите активные запросы (state = \'active\'), которые выполняются дольше 5 минут (> 300 секунд). Колонки: pid, query. Отсортируйте по pid.',
                    solution:
                      'SELECT pid, query\nFROM activity\nWHERE state = \'active\' AND duration_sec > 300\nORDER BY pid;',
                    expected: {
                      columns: ['pid', 'query'],
                      rows: [[102, 'SELECT * FROM orders']],
                      order: 'order',
                    },
                    hint: 'state = \'active\' AND duration_sec > 300. Осторожно: idle in transaction — это НЕ active, хоть и опаснее.',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном `pg_stat_activity` вместо `duration_sec` — `now() - query_start AS duration` (interval). Тот же запрос: `WHERE state = \'active\' AND now() - query_start > interval \'5 minutes\'`. Дальше — `pg_terminate_backend(pid)` для зависших или `pg_cancel_backend(pid)` для мягкой отмены. А `idle in transaction` (pid 104) — отдельная категория: не active, но держит snapshot и блокирует VACUUM. Отдельный алерт в мониторинге.',
                },
                {
                  type: 'h3',
                  text: 'Три источника: activity, statements, progress',
                },
                {
                  type: 'p',
                  text: 'Разбор инцидента идёт слоями. pg_stat_activity отвечает, что происходит прямо сейчас; pg_stat_statements — что было дорогим за период; pg_stat_progress_* — сколько осталось от долгой операции. Если запрос уже завершился, остаются логи: log_min_duration_statement логирует всё медленнее порога, auto_explain добавляет план, pg_wait_sampling даёт гистограммы ожиданий. Для управления сеансом есть pg_cancel_backend (отменить запрос, соединение живо) и pg_terminate_backend (убить сеанс). Профилактика — statement_timeout, lock_timeout и idle_in_transaction_session_timeout на уровне роли: они превращают «забытую транзакцию» в предсказуемую ошибку, а не в блокировку VACUUM на часы. Не начинайте с pg_terminate_backend: убийство сеанса откатывает транзакцию и может занять столько же времени, сколько она работала. Сначала pg_cancel_backend и проверка, не ждёт ли запрос блокировку. И настройте алерты на idle in transaction > 5 минут и на xact_age > 30 минут.',
                },
                {
                  type: 'table',
                  caption: 'Инструмент под задачу',
                  head: ['Инструмент', 'Отвечает на вопрос'],
                  rows: [
                    ['pg_stat_activity', 'Кто активен и чего ждёт сейчас'],
                    ['pg_stat_statements', 'Что суммарно дорого за период'],
                    ['pg_stat_progress_*', 'Насколько далеко VACUUM/CREATE INDEX'],
                    ['log_min_duration_statement', 'Что было медленным в прошлом'],
                    ['auto_explain', 'Какой план был у медленного запроса'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Найти и обезвредить',
                  lang: 'sql',
                  code: 'SELECT pid, now() - query_start AS dur, state, wait_event_type,\n       left(query, 60) AS q\nFROM pg_stat_activity\nWHERE state = \'active\'\n  AND now() - query_start > interval \'5 minutes\'\nORDER BY dur DESC;\n\n-- Мягко отменить запрос / принудительно закрыть сеанс\nSELECT pg_cancel_backend(12345);\nSELECT pg_terminate_backend(12345);',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l7',
          title: 'EXPLAIN глубоко: BUFFERS, JSON, auto_explain',
          minutes: 30,
          steps: [
            {
              id: 'pg-l7-s1',
              title: 'EXPLAIN ANALYZE + BUFFERS',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Глубокий EXPLAIN',
                  code: 'EXPLAIN (ANALYZE, BUFFERS, VERBOSE, FORMAT TEXT)\nSELECT * FROM orders WHERE user_id = 42;\n\n-- Seq Scan on orders  (cost=0.00..25478.00 rows=3 width=200)\n--                     (actual time=45.123..45.456 rows=3 loops=1)\n--   Filter: (user_id = 42)\n--   Rows Removed by Filter: 999997\n--   Buffers: shared hit=50 read=4950 dirtied=0   ← ГЛАВНОЕ\n-- Planning Time: 0.2 ms\n-- Execution Time: 45.2 ms',
                },
                {
                  type: 'list',
                  items: [
                    'shared hit — страниц взято из shared_buffers (быстро)',
                    'shared read — страниц прочитано с диска (медленно)',
                    'shared dirtied — страниц изменено',
                    'temp read/written — временные файлы на диске (сортировка не влезла в work_mem)',
                    'Высокий read = мало shared_buffers или плохой индекс',
                  ],
                },
                {
                  type: 'note',
                  text: 'BUFFERS — главное дополнение к EXPLAIN ANALYZE. Без него видно «45 мс», с ним — «4500 страниц прочитано с диска». Первое лечится индексом, второе — увеличением кэша или другим планом.',
                },
                {
                  type: 'h3',
                  text: 'Стоимость, loops и страницы',
                },
                {
                  type: 'p',
                  text: 'В плане cost — условные единицы, где seq_page_cost = 1, random_page_cost = 4 (для SSD часто 1,1), cpu_tuple_cost = 0,01. actual time и rows выводятся на один цикл (loops), поэтому для узла с loops = 1000 реальное время — actual time × loops. Buffers: shared hit/read/dirtied/written и temp read/written; local — временные таблицы. Важная тонкость: shared read значит «страницы не было в shared_buffers», но она могла быть в page cache ОС, так что read не всегда равен физическому диску. Переведите блоки в мегабайты умножением на 8 KB: 50 000 read — это ~390 MB. Большой temp read/written — сортировка или хэш не влезли в work_mem; batches > 1 у Hash Join означает то же самое. Диагноз ставится по совокупности: время, rows, buffers и тип узла. EXPLAIN без ANALYZE показывает только оценку и не выполняет запрос — полезно для проверки плана до запуска. EXPLAIN ANALYZE выполняет запрос по-настоящему, включая запись; на проде оборачивайте в BEGIN ... ROLLBACK, если запрос что-то меняет. Для планов с параллельными workers время и строки суммируются по всем процессам, а loops относятся к каждому worker.',
                },
                {
                  type: 'table',
                  caption: 'Что означает каждая цифра',
                  head: ['Метрика', 'Смысл', 'Типичная причина'],
                  rows: [
                    ['actual time × loops', 'Реальное время узла', 'Сравнивать с total cost'],
                    ['rows × loops', 'Реально обработано строк', 'Оценка planner ошиблась'],
                    ['shared read', 'Не было в shared_buffers', 'Холодный кэш, большой скан'],
                    ['shared dirtied', 'Страницы изменены', 'UPDATE/INSERT, грязный кэш'],
                    ['temp read/written', 'Сброс во временные файлы', 'Мало work_mem'],
                    ['Heap Fetches', 'Обращения к heap при index-only', 'Устаревшая visibility map'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'План с буферами и I/O-таймингом',
                  lang: 'sql',
                  code: 'SET track_io_timing = on;\n\nEXPLAIN (ANALYZE, BUFFERS, VERBOSE)\nSELECT o.id, c.name\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE o.created_at >= \'2025-01-01\'\nORDER BY o.created_at\nLIMIT 100;',
                },
              ],
            },
            {
              id: 'pg-l7-s2',
              title: 'FORMAT JSON и auto_explain',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'JSON — для программного анализа',
                  code: 'EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)\nSELECT * FROM orders WHERE status = \'paid\';\n\n-- Удобно парсить в Python/Go/JS для автоанализа и дашбордов',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'auto_explain — логирование медленных планов',
                  code: '# postgresql.conf\nshared_preload_libraries = \'auto_explain\'\nauto_explain.log_min_duration = \'1s\'       # логировать планы запросов > 1 сек\nauto_explain.log_analyze = on               # + ANALYZE (actual time)\nauto_explain.log_buffers = on               # + BUFFERS\nauto_explain.log_nested_statements = on',
                },
                {
                  type: 'note',
                  text: 'auto_explain — «чёрный ящик» для прода. Каждый запрос медленнее 1 сек автоматически логируется с полным планом и BUFFERS. Незаменимо для разбора инцидентов «в 3 часа ночи что-то тормозило». Включайте в проде.',
                },
                {
                  type: 'h3',
                  text: 'JSON-план и auto_explain без оверхеда',
                },
                {
                  type: 'p',
                  text: 'FORMAT JSON отдаёт дерево Plan с полями Node Type, Total Cost, Actual Rows, Actual Total Time и Buffers на каждом узле. Это удобно для автоматики: план можно сохранить, сравнить до и после индекса, загрузить в визуализатор (pev2, explain.dalibo.com) и искать узлы, где оценка rows расходится с фактом на порядки. auto_explain перехватывает запросы медленнее log_min_duration и пишет план в лог; log_analyze добавляет actual time, log_buffers — страницы, log_nested_statements — планы вложенных вызовов. Включать его надо через session_preload_libraries (не shared_preload_libraries, если не нужен глобально), а sample_rate позволяет логировать долю медленных запросов, чтобы не утопить диск. auto_explain.log_analyze = on заставляет каждый подходящий запрос реально выполняться с таймингом — это заметный оверхед на очень горячих системах. Компромисс: log_analyze = off (план без actual) плюс выборочный sample_rate, а полный ANALYZE включайте на время разбора инцидента. Логи планов быстро растут — настройте ротацию и ретеншн.',
                },
                {
                  type: 'table',
                  caption: 'Параметры auto_explain',
                  head: ['Параметр', 'Эффект', 'Стоимость'],
                  rows: [
                    ['log_min_duration', 'Порог логирования', 'Нет'],
                    ['log_analyze', 'Добавляет actual time/rows', 'Выполняет инструментацию'],
                    ['log_buffers', 'Добавляет BUFFERS', 'Низкая'],
                    ['log_nested_statements', 'Планы вложенных функций', 'Может быть много'],
                    ['sample_rate', 'Доля логируемых запросов', 'Снижает объём'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Включение на сессию',
                  lang: 'ini',
                  code: 'session_preload_libraries = \'auto_explain\'\nauto_explain.log_min_duration = \'1s\'\nauto_explain.log_analyze = on\nauto_explain.log_buffers = on\nauto_explain.log_verbose = off\nauto_explain.sample_rate = 0.1',
                },
              ],
            },
            {
              id: 'pg-l7-s3',
              title: 'Проверь себя: BUFFERS',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В EXPLAIN ANALYZE BUFFERS видите `shared read=50000`. Что это значит?',
                options: [
                  { id: 'a', text: '50 000 строк прочитано' },
                  { id: 'b', text: '50 000 страниц (× 8 KB = 400 MB) прочитано с диска — данные не в кэше' },
                  { id: 'c', text: 'Ошибка в плане' },
                  { id: 'd', text: '50 000 транзакций' },
                ],
                correct: ['b'],
                explanation:
                  'shared read — страницы, которых не было в shared_buffers, читались с диска. 1 страница = 8 KB. 50000 read = 400 MB I/O. Это дорого. Причины: мало shared_buffers, плохой индекс, или запрос реально читает много данных.',
              },
            },
            {
              id: 'pg-l7-s4',
              title: 'Проверь себя: auto_explain',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем включать auto_explain в проде?',
                options: [
                  { id: 'a', text: 'Ускоряет запросы' },
                  { id: 'b', text: 'Автоматически логирует планы запросов медленнее заданного порога' },
                  { id: 'c', text: 'Заменяет pg_stat_statements' },
                  { id: 'd', text: 'Блокирует опасные запросы' },
                ],
                correct: ['b'],
                explanation:
                  'auto_explain пишет в лог полный план (с BUFFERS) для запросов медленнее log_min_duration. Это «чёрный ящик» для разбора инцидентов. Заменяет ручной EXPLAIN ANALYZE на проде (который бывает опасен на UPDATE).',
              },
            },
            {
              id: 'pg-l7-s5',
              title: 'Практика: во сколько раз индекс ускорил запрос',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'EXPLAIN ANALYZE показывает `Execution Time` в миллисекундах. Самое наглядное — сравнить до и после индекса. Классический пример: Seq Scan на 1M строк с фильтром vs Index Scan. Разница — не «в 2 раза», а на порядки.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'before_us = 45000   # Execution Time до индекса (45 мс = 45000 μs)\nafter_us  = 50      # Execution Time после индекса (0.05 мс = 50 μs)\n\n# Задача: посчитать, во сколько раз индекс ускорил запрос.\n# speedup = before_us / after_us\n# Формат: округлить до целого, добавить "x" в конце\n\nspeedup = None  # TODO\nprint(f"{speedup:.0f}x")\n',
                    task: 'Посчитайте, во сколько раз индекс ускорил запрос: `before_us / after_us`, округлить до целого, вывести с суффиксом `x`. Пример: `900x`.',
                    solution:
                      'before_us = 45000\nafter_us  = 50\n\nspeedup = before_us / after_us\nprint(f"{speedup:.0f}x")',
                    expected: { type: 'stdout', value: '900x' },
                    hint: 'speedup = before_us / after_us; print(f"{speedup:.0f}x")',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном EXPLAIN такие цифры — норма: 45 секунд Seq Scan превращаются в 0.05 мс Index Scan, когда колонка в WHERE получает индекс. Не «в 2 раза быстрее», а «в 900 раз». Поэтому индекс в PostgreSQL — не «оптимизация», а часто «разница между работает и не работает».',
                },
                {
                  type: 'h3',
                  text: 'Почему разница на порядки: стоимость Seq Scan',
                },
                {
                  type: 'p',
                  text: 'Seq Scan читает все страницы таблицы последовательно: стоимость ≈ relpages × seq_page_cost + reltuples × cpu_tuple_cost. Для миллиона строк и 10 000 страниц это ~10 000 + 10 000 = 20 000 условных единиц. Index Scan по селективному условию читает несколько страниц индекса и единицы страниц heap: ~10 страниц индекса × random_page_cost + 10 heap-страниц, то есть сотни единиц — разница в десятки раз по стоимости и на порядки по времени, когда данные не в кэше. Но индекс перестаёт помогать, если условие выбирает больше ~5–10% строк: тогда последовательное чтение дешевле случайных обращений. Поэтому «индекс ускорил в 900 раз» — это про селективный запрос на холодных данных, а не универсальное свойство индекса. Проверяйте селективность и корреляцию (pg_stats.correlation) до создания индекса. Сравнивать «до и после» надо на одинаковых данных и прогретом кэше, иначе получите разницу из-за page cache, а не индекса. Для честного теста: ANALYZE, затем EXPLAIN (ANALYZE, BUFFERS) три раза, и смотрите на устойчивое время и shared read, а не на первый запуск.',
                },
                {
                  type: 'table',
                  caption: 'Два пути чтения',
                  head: ['Скан', 'Страницы', 'Когда выбирается'],
                  rows: [
                    ['Seq Scan', 'Все страницы heap', 'Низкая селективность, маленькая таблица'],
                    ['Index Scan', 'Индекс + heap по TID', 'Высокая селективность, ORDER BY'],
                    ['Index Only Scan', 'Только индекс', 'Покрывающий индекс + visibility map'],
                    ['Bitmap Heap Scan', 'Битмап + heap', 'Средняя селективность, много TID'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Оценить размер таблицы и строк на страницу',
                  lang: 'sql',
                  code: 'SELECT relname, relpages, reltuples,\n       round(reltuples / NULLIF(relpages, 0)) AS rows_per_page,\n       pg_size_pretty(relpages::bigint * 8192) AS heap_size\nFROM pg_class\nWHERE relname = \'orders\';\n\nSELECT attname, n_distinct, correlation\nFROM pg_stats\nWHERE tablename = \'orders\' AND attname IN (\'status\', \'created_at\');',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l8',
          title: 'Индексы PG: GiST, GIN, BRIN, partial, covering',
          minutes: 30,
          steps: [
            {
              id: 'pg-l8-s1',
              title: 'Типы индексов',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Типы индексов PostgreSQL',
                  head: ['Тип', 'Для чего', 'Пример'],
                  rows: [
                    ['B-tree (дефолт)', '=, <, >, BETWEEN, ORDER BY', 'id, created_at, email'],
                    ['Hash', 'Только =', 'Редко (B-tree почти всегда лучше)'],
                    ['GIN', 'jsonb, массивы, полнотекст, pg_trgm', 'metadata @> \'{"a": 1}\''],
                    ['GiST', 'Геометрия, диапазоны, pg_trgm', 'Полигоны, tsrange'],
                    ['BRIN', 'Огромные таблицы с сортированными данными', 'Логи по времени'],
                    ['SP-GiST', 'Точечные данные, quadtree', 'IP-адреса'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Специальные виды B-tree',
                  code: '-- Partial — только для подмножества строк (меньше и быстрее)\nCREATE INDEX idx_orders_active ON orders(created_at)\nWHERE status = \'paid\';\n\n-- Covering (INCLUDE) — индекс хранит доп. колонку, чтобы не читать таблицу\nCREATE INDEX idx_orders_user_covering\nON orders(user_id) INCLUDE (total, created_at);\n\n-- Expression — по выражению\nCREATE INDEX idx_users_lower_email ON users(LOWER(email));\n-- SELECT * FROM users WHERE LOWER(email) = \'a@b.com\';  -- использует индекс\n\n-- Concurrently — не блокирует таблицу (важно для прода!)\nCREATE INDEX CONCURRENTLY idx_big ON big_table(col);',
                },
                {
                  type: 'note',
                  text: 'CREATE INDEX CONCURRENTLY — единственный способ создать индекс на большой прод-таблице без блокировки записи. Обычный CREATE INDEX берёт SHARE-блокировку: запись (INSERT/UPDATE/DELETE) ждёт, пока индекс строится. Это может быть часы.',
                },
                {
                  type: 'h3',
                  text: 'Внутри B-tree, GIN и BRIN',
                },
                {
                  type: 'p',
                  text: 'B-tree — сбалансированное дерево: metapage, корень, внутренние страницы с high key и листья, связанные в список для range-сканов. С PostgreSQL 13 включена дедупликация повторяющихся ключей в листьях, поэтому индекс на колонку с малым числом значений стал компактнее. GIN — инвертированный индекс «ключ → список TID»: он создан для массивов, jsonb, tsvector и trigram-поиска, где одному значению соответствует много строк; вставки сначала идут в pending list (fastupdate), который потом сливается vacuum-ом, поэтому GIN дороже на запись. GiST — дерево предикатов для геометрии, диапазонов и kNN-поиска. BRIN хранит min/max для диапазона страниц (pages_per_range, по умолчанию 128): индекс в сотни раз меньше B-tree и полезен только при физической корреляции данных со временем. Hash умеет только равенство, SP-GiST — пространственное разбиение (quadtree, префиксы строк). INCLUDE (PG 11+) добавляет столбцы только в листья B-tree: их нельзя использовать в поиске, но можно отдать из индекса без чтения heap. Это работает лишь при Index Only Scan, а он требует свежей visibility map — иначе в плане появится Heap Fetches и выгода исчезнет.',
                },
                {
                  type: 'table',
                  caption: 'Тип индекса и его ниша',
                  head: ['Тип', 'Структура', 'Типичный запрос'],
                  rows: [
                    ['B-tree', 'Сбалансированное дерево, листья в списке', '=, <, >, BETWEEN, ORDER BY'],
                    ['GIN', 'Инвертированный список ключей', 'jsonb @>, массив, tsvector, trgm'],
                    ['GiST', 'Дерево предикатов', 'Геометрия, диапазоны, kNN'],
                    ['BRIN', 'Min/max по диапазонам страниц', 'Время в time-series'],
                    ['Hash', 'Хэш-бакеты', 'Только равенство'],
                    ['SP-GiST', 'Пространственное разбиение', 'Префиксы, quadtree'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Индексы под разные задачи',
                  lang: 'sql',
                  code: 'CREATE INDEX orders_created_brin\n  ON orders USING brin (created_at) WITH (pages_per_range = 64);\n\nCREATE INDEX events_payload_gin\n  ON events USING gin (payload jsonb_path_ops);\n\nCREATE INDEX users_email_lower\n  ON users (lower(email));\n\nCREATE INDEX orders_covering\n  ON orders (customer_id, created_at) INCLUDE (total);',
                },
              ],
            },
            {
              id: 'pg-l8-s2',
              title: 'Когда индекс не используется',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Функция над колонкой ломает индекс',
                  code: '-- Плохо: индекс на created_at НЕ работает\nSELECT * FROM orders WHERE DATE(created_at) = \'2025-01-01\';\n\n-- Хорошо: диапазон — использует индекс\nSELECT * FROM orders\nWHERE created_at >= \'2025-01-01\'\n  AND created_at < \'2025-01-02\';\n\n-- Или: expression-индекс\nCREATE INDEX idx_orders_date ON orders(DATE(created_at));',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'LIKE с % в начале',
                  code: '-- Плохо: LIKE \'%текст%\' — не использует B-tree\nSELECT * FROM products WHERE name LIKE \'%iphone%\';\n\n-- Решение 1: pg_trgm + GIN\nCREATE EXTENSION pg_trgm;\nCREATE INDEX idx_products_name_trgm ON products USING GIN(name gin_trgm_ops);\n-- Теперь LIKE \'%iphone%\' использует индекс\n\n-- Решение 2: полнотекстовый поиск (tsvector)',
                },
                {
                  type: 'list',
                  items: [
                    'Функция над колонкой (DATE(), LOWER()) — нужен expression-индекс',
                    'LIKE \'%...%\' — не использует B-tree, нужен pg_trgm/GIN',
                    'Несовпадение типов (int = text) — индекс не применится',
                    'Маленькая таблица (< 1000 строк) — seq scan дешевле',
                    'Низкая селективность (пол/статус на 2 значения) — индекс не поможет',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка: EXPLAIN покажет «Index Scan» или «Seq Scan». Если Seq Scan на большой таблице при точечном WHERE — индекса нет или он не подходит. Индекс — не «серебряная пуля»: на низкой селективности он только замедляет.',
                },
                {
                  type: 'h3',
                  text: 'Селективность, корреляция и формы запроса',
                },
                {
                  type: 'p',
                  text: 'Планировщик сравнивает стоимость Seq Scan и Index Scan по статистике: n_distinct, гистограмма, correlation из pg_stats. Если условие выбирает 30% строк, индекс проигрывает: случайные чтения heap дороже последовательного скана. Функция над колонкой (lower(email), date(created_at)) ломает обычный индекс — нужен expression-индекс с тем же выражением. Неявное приведение типов (int = text) может отключить индекс. LIKE \'%...%\' B-tree не поддерживает — нужен pg_trgm/GIN. OR по разным колонкам часто даёт BitmapOr, но иногда Seq Scan. Устаревшая статистика (не было ANALYZE после массовой загрузки) — самая частая причина «индекс есть, а не используется». enable_seqscan = off не «включает индекс», а завышает стоимость Seq Scan до 1e10: план становится искусственным и на проде может навредить. Используйте только для диагностики «а если индекс». Если после этого появляется Index Scan с огромным cost — значит, индекс действительно невыгоден на этих данных.',
                },
                {
                  type: 'table',
                  caption: 'Почему индекс не применился',
                  head: ['Причина', 'Пример', 'Что делать'],
                  rows: [
                    ['Низкая селективность', 'status = \'active\' (90%)', 'Partial index или Seq Scan'],
                    ['Функция над колонкой', 'WHERE lower(email) = ...', 'Expression index'],
                    ['LIKE с % в начале', 'name LIKE \'%ivan%\'', 'pg_trgm + GIN'],
                    ['Несовпадение типов', 'id = \'42\'', 'Привести константу'],
                    ['Устаревшая статистика', 'После COPY', 'ANALYZE'],
                    ['Не покрыт предикат', 'Partial index WHERE x, запрос без x', 'Согласовать предикат'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Проверка и правильные индексы',
                  lang: 'sql',
                  code: '-- Предикат частичного индекса должен следовать из запроса\nCREATE INDEX orders_paid_created\n  ON orders (created_at)\n  WHERE status = \'paid\';\n\nSELECT indexrelname, idx_scan, idx_tup_read\nFROM pg_stat_user_indexes\nWHERE relname = \'orders\'\nORDER BY idx_scan;\n\nSELECT attname, n_distinct, correlation\nFROM pg_stats WHERE tablename = \'orders\';',
                },
              ],
            },
            {
              id: 'pg-l8-s3',
              title: 'Проверь себя: CONCURRENTLY',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем CREATE INDEX CONCURRENTLY на проде?',
                options: [
                  { id: 'a', text: 'Индекс получается быстрее' },
                  { id: 'b', text: 'Не блокирует INSERT/UPDATE/DELETE на время построения индекса' },
                  { id: 'c', text: 'Создаёт индекс в оперативной памяти' },
                  { id: 'd', text: 'Работает только в партиционированных таблицах' },
                ],
                correct: ['b'],
                explanation:
                  'Обычный CREATE INDEX берёт SHARE-блокировку: запись (INSERT/UPDATE/DELETE) ждёт, пока строится индекс. На большой таблице это часы простоя. CONCURRENTLY строит индекс в фоне, не блокируя запись (медленнее, но безопаснее).',
              },
            },
            {
              id: 'pg-l8-s4',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип индекса и типичный use case',
                pairs: [
                  { left: 'B-tree', right: '=, <, >, BETWEEN, ORDER BY' },
                  { left: 'GIN', right: 'jsonb @>, полнотекст, pg_trgm' },
                  { left: 'GiST', right: 'Геометрия, диапазоны' },
                  { left: 'BRIN', right: 'Огромные таблицы с сортированными данными (логи)' },
                ],
                explanation:
                  'B-tree — универсал. GIN — jsonb/массивы/поиск. GiST — геометрия и диапазоны. BRIN — для логов и метрик (мегабайты вместо гигабайт). SP-GiST и Hash — редко.',
              },
            },
            {
              id: 'pg-l8-s5',
              title: 'Проверь себя: порядок столбцов в составном индексе',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Нужно ускорить два запроса: (A) `WHERE user_id = 5 AND created_at > \'2025-01-01\'` и (B) `WHERE user_id = 5`. Какой составной индекс покроет оба?',
                options: [
                  { id: 'a', text: 'CREATE INDEX ON orders(created_at, user_id) — сначала created_at' },
                  { id: 'b', text: 'CREATE INDEX ON orders(user_id, created_at) — сначала user_id' },
                  { id: 'c', text: 'Только два отдельных индекса' },
                  { id: 'd', text: 'Порядок столбцов в индексе не важен' },
                ],
                correct: ['b'],
                explanation:
                  'Индекс (user_id, created_at) покрывает оба запроса: для (A) — поиск по user_id, потом диапазон по created_at; для (B) — по первому столбцу (user_id). Индекс (created_at, user_id) НЕ подойдёт для (B), так как user_id — не первый столбец. Правило: «сначала равенство, потом диапазон», а не «как удобно».',
              },
            },
          ],
        },
        {
          id: 'pg-l9',
          title: 'Партиционирование',
          minutes: 30,
          steps: [
            {
              id: 'pg-l9-s1',
              title: 'Зачем партиционировать',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Партиционирование разбивает одну логическую таблицу на несколько физических (партиций) по ключу. Зачем: (1) запросы читают только нужные партиции (partition pruning), (2) VACUUM и индексы работают с маленькими таблицами, (3) старые партиции удаляются DROP-ом (мгновенно), а не DELETE (медленно).',
                },
                {
                  type: 'mermaid',
                  caption: 'Declarative partitioning: RANGE по дате',
                  code: `graph TD
                    Orders["orders (логическая таблица)"] --> P1["orders_2025_01<br/>2025-01-01 .. 2025-02-01"]
                    Orders --> P2["orders_2025_02<br/>2025-02-01 .. 2025-03-01"]
                    Orders --> P3["orders_2025_03<br/>..."]
                    Query["SELECT * WHERE created_at >= '2025-02-15'"] -.->|"partition pruning"| P2
                    Query -.-> P3`,
                },
                {
                  type: 'note',
                  text: 'Declarative partitioning (с PG 10) — встроенное, прозрачное. Раньше делали через наследование + триггеры, это было больно. Сейчас — один DDL, и всё работает. Pruning (отсечение партиций) — автоматический по WHERE.',
                },
                {
                  type: 'h3',
                  text: 'Партиции — это routing плюс pruning',
                },
                {
                  type: 'p',
                  text: 'Declarative partitioning хранит родителя как логическую таблицу без строк, а границы партиций — в pg_class.relpartbound и pg_partitioned_table. INSERT маршрутизируется по ключу: PostgreSQL находит подходящую партицию и вставляет туда; если ни одна не подходит и нет DEFAULT — ошибка. SELECT с константой в ключе отсекает лишние партиции ещё на этапе планирования (plan-time pruning), а с параметром — во время выполнения (run-time pruning, PG 11+): это важно для prepared statements. Partition-wise join и aggregate позволяют соединять и агрегировать партиции по отдельности. Ограничения: уникальный индекс и PRIMARY KEY обязаны включать ключ партиционирования, внешние ключи поддерживаются с оговорками, а UPDATE, меняющий ключ, физически переносит строку в другую партицию. Pruning не сработает, если ключ обёрнут в функцию: WHERE date_trunc(\'day\', created_at) = ... отключит отсечение. Пишите сравнения диапазоном по самой колонке. И проверяйте план: в EXPLAIN должно быть меньше партиций, чем всего, иначе partition pruning не включился.',
                },
                {
                  type: 'table',
                  caption: 'Что даёт и чего стоит',
                  head: ['Свойство', 'Плюс', 'Минус'],
                  rows: [
                    ['Pruning', 'Читаем только нужные партиции', 'Нужен ключ в WHERE'],
                    ['DROP партиции', 'Мгновенное удаление архива', 'Только по границе'],
                    ['VACUUM', 'Маленькие таблицы', 'Много партиций — много работы'],
                    ['Индексы', 'Локальные, компактные', 'Уникальность только с ключом'],
                    ['Planning', 'Меньше строк на партицию', 'Тысячи партиций замедляют план'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Партиционирование по времени',
                  lang: 'sql',
                  code: 'CREATE TABLE orders (\n  id bigint GENERATED ALWAYS AS IDENTITY,\n  created_at timestamptz NOT NULL,\n  customer_id bigint NOT NULL,\n  total numeric(12,2)\n) PARTITION BY RANGE (created_at);\n\nCREATE TABLE orders_2025_01 PARTITION OF orders\n  FOR VALUES FROM (\'2025-01-01\') TO (\'2025-02-01\');\nCREATE TABLE orders_2025_02 PARTITION OF orders\n  FOR VALUES FROM (\'2025-02-01\') TO (\'2025-03-01\');\n\nEXPLAIN SELECT * FROM orders\nWHERE created_at >= \'2025-02-10\' AND created_at < \'2025-02-20\';',
                },
              ],
            },
            {
              id: 'pg-l9-s2',
              title: 'RANGE, LIST, HASH',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'RANGE по дате',
                  code: `CREATE TABLE orders (\n  id          bigint,\n  created_at  timestamptz NOT NULL,\n  user_id     int,\n  total       numeric\n) PARTITION BY RANGE (created_at);\n\nCREATE TABLE orders_2025_01 PARTITION OF orders\n  FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');\nCREATE TABLE orders_2025_02 PARTITION OF orders\n  FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');\n\n-- DEFAULT-партиция (для «всего остального»)\nCREATE TABLE orders_default PARTITION OF orders DEFAULT;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'LIST и HASH',
                  code: `-- LIST: по значению\nCREATE TABLE events (region text NOT NULL, ...)\nPARTITION BY LIST (region);\nCREATE TABLE events_eu PARTITION OF events FOR VALUES IN ('eu');\nCREATE TABLE events_us PARTITION OF events FOR VALUES IN ('us');\n\n-- HASH: равномерное распределение\nCREATE TABLE metrics (id bigint NOT NULL, ...)\nPARTITION BY HASH (id);\nCREATE TABLE metrics_0 PARTITION OF metrics FOR VALUES WITH (MODULUS 4, REMAINDER 0);\nCREATE TABLE metrics_1 PARTITION OF metrics FOR VALUES WITH (MODULUS 4, REMAINDER 1);\n-- ... 2, 3`,
                },
                {
                  type: 'list',
                  items: [
                    'RANGE — по диапазону (даты, числа): самый частый случай',
                    'LIST — по значению (регион, тип): когда значений мало',
                    'HASH — равномерно по хэшу (id): когда нет «естественного» ключа',
                    'DEFAULT-партиция — для строк, не попавших ни в одну (иначе ошибка)',
                    'Pruning — автоматическое отсечение: WHERE created_at >= \'2025-02-01\' читает только orders_2025_02+',
                  ],
                },
                {
                  type: 'h3',
                  text: 'RANGE, LIST, HASH: синтаксис и границы',
                },
                {
                  type: 'p',
                  text: 'RANGE задаёт полуинтервал FROM (нижняя граница включительно) TO (верхняя исключительно) — классика для времени. LIST перечисляет конкретные значения, удобен для регионов и типов. HASH распределяет по MODULUS и REMAINDER: подходит для tenant_id или id, когда нет естественного диапазона, но pruning работает только по равенству. DEFAULT-партиция ловит всё, что не попало в другие, и одновременно мешает добавлять новые партиции: при ATTACH PostgreSQL проверяет, что в default нет конфликтующих строк. Партиции можно вкладывать (subpartitioning): например, RANGE по месяцам, внутри LIST по региону. Индексы, созданные на родителе, автоматически создаются на каждой партиции. Ключ партиционирования должен быть IMMUTABLE. hash-партиционирование не поможет запросам с WHERE tenant_id > 100: останется прочитать все партиции. И не делайте default-партицию «на всякий случай»: она усложняет ATTACH и скрывает ошибки маршрутизации, которые лучше ловить сразу.',
                },
                {
                  type: 'table',
                  caption: 'Стратегии и их предикаты',
                  head: ['Стратегия', 'Ключ', 'Когда pruning работает'],
                  rows: [
                    ['RANGE', 'Даты, числа', '=, <, >, BETWEEN, диапазон'],
                    ['LIST', 'Регион, тип, статус', '=, IN'],
                    ['HASH', 'id, tenant_id', 'Только ='],
                    ['DEFAULT', 'Любой', 'Не участвует в pruning'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'LIST, HASH и DEFAULT',
                  lang: 'sql',
                  code: 'CREATE TABLE tenants (\n  id bigint NOT NULL,\n  region text NOT NULL,\n  payload jsonb\n) PARTITION BY LIST (region);\n\nCREATE TABLE tenants_eu PARTITION OF tenants FOR VALUES IN (\'eu\');\nCREATE TABLE tenants_us PARTITION OF tenants FOR VALUES IN (\'us\');\nCREATE TABLE tenants_other PARTITION OF tenants DEFAULT;\n\nCREATE TABLE events (id bigint, tenant_id bigint)\n  PARTITION BY HASH (tenant_id);\nCREATE TABLE events_p0 PARTITION OF events\n  FOR VALUES WITH (MODULUS 4, REMAINDER 0);\nCREATE TABLE events_p1 PARTITION OF events\n  FOR VALUES WITH (MODULUS 4, REMAINDER 1);',
                },
              ],
            },
            {
              id: 'pg-l9-s3',
              title: 'Обслуживание партиций',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Как удалить старые данные',
                  code: `-- Вместо DELETE (медленно, оставляет bloat)\n-- DROP партиции (мгновенно!)\nDROP TABLE orders_2024_01;\n\n-- Автоматическое создание партиций — pg_partman\n-- или cron-задача:\nCREATE TABLE orders_2025_04 PARTITION OF orders\n  FOR VALUES FROM ('2025-04-01') TO ('2025-05-01');`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Проверить pruning',
                  code: `EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM orders WHERE created_at >= '2025-02-15';\n\n-- Append\n--   Subplans Removed: 2          ← pruning: 2 партиции отсечены\n--   ->  Seq Scan on orders_2025_02\n--   ->  Seq Scan on orders_2025_03`,
                },
                {
                  type: 'note',
                  text: 'Партиционирование — стандарт для больших time-series таблиц (логи, метрики, заказы). Обязательные условия: ключ партиционирования в WHERE (иначе pruning не сработает), уникальные индексы включают ключ партиционирования, и автоматическое создание партиций (pg_partman).',
                },
                {
                  type: 'h3',
                  text: 'DETACH CONCURRENTLY и pg_partman',
                },
                {
                  type: 'p',
                  text: 'Ротация партиций — это регулярные CREATE новых и DROP старых. DROP PARTITION — операция каталога, почти мгновенная, но берёт ACCESS EXCLUSIVE на родителя; DETACH CONCURRENTLY (PG 14+) отцепляет партицию, не блокируя чтение и запись родителя, хотя и не может выполняться в транзакции. После DETACH партиция становится обычной таблицей: её можно архивировать, а затем удалить. ATTACH PARTITION проверяет ограничение и сканирует таблицу; если заранее добавить CHECK, доказывающий попадание в границы, проверка будет быстрой. Рутину автоматизирует pg_partman: создаёт партиции заранее, удаляет по retention, запускается через pg_cron. Autovacuum и ANALYZE работают по каждой партиции отдельно, поэтому партиции-«холодильники» надо вакуумировать реже или замораживать. Партиции не освобождают от VACUUM: каждая партиция — обычная таблица со своим bloat и своим relfrozenxid. Глобальный мониторинг возраста xid смотрите по максимуму среди партиций. И держите число партиций разумным: сотни ещё терпимо, десятки тысяч уже бьют по памяти каталога и времени планирования.',
                },
                {
                  type: 'table',
                  caption: 'Операции с партициями',
                  head: ['Операция', 'Блокировка', 'Когда применять'],
                  rows: [
                    ['CREATE TABLE ... PARTITION OF', 'На родителя кратко', 'Плановая ротация'],
                    ['DROP TABLE partition', 'ACCESS EXCLUSIVE на родителя', 'Удаление старого архива'],
                    ['DETACH PARTITION CONCURRENTLY', 'Без блокировки DML', 'Онлайн-архив'],
                    ['ATTACH PARTITION', 'Проверка constraint', 'Возврат архива'],
                    ['pg_partman run_maintenance', 'Зависит от операции', 'Автоматизация'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Онлайн-архив партиции',
                  lang: 'sql',
                  code: 'ALTER TABLE orders DETACH PARTITION orders_2024_01 CONCURRENTLY;\n\n-- После DETACH это самостоятельная таблица\nALTER TABLE orders_2024_01 SET SCHEMA archive;\n\n-- Возврат: CHECK позволяет избежать полного сканирования\nALTER TABLE orders_2024_01\n  ADD CONSTRAINT orders_2024_01_check\n  CHECK (created_at >= \'2024-01-01\' AND created_at < \'2024-02-01\');\nALTER TABLE orders ATTACH PARTITION orders_2024_01\n  FOR VALUES FROM (\'2024-01-01\') TO (\'2024-02-01\');',
                },
              ],
            },
            {
              id: 'pg-l9-s4',
              title: 'Проверь себя: партиционирование',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое partition pruning?',
                options: [
                  { id: 'a', text: 'Удаление старых партиций' },
                  { id: 'b', text: 'Автоматическое отсечение партиций, которые не нужны для запроса (по WHERE)' },
                  { id: 'c', text: 'Сжатие партиций' },
                  { id: 'd', text: 'Репликация партиций' },
                ],
                correct: ['b'],
                explanation:
                  'Pruning — планировщик смотрит на WHERE и читает только партиции, которые могут содержать подходящие строки. WHERE created_at >= \'2025-02-15\' читает orders_2025_02 и orders_2025_03, но не orders_2025_01. Это главный смысл партиционирования по дате.',
              },
            },
            {
              id: 'pg-l9-s5',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте стратегию и типичный use case',
                pairs: [
                  { left: 'RANGE', right: 'Даты, числа (time-series)' },
                  { left: 'LIST', right: 'Регион, тип (мало значений)' },
                  { left: 'HASH', right: 'Равномерное распределение по id' },
                ],
                explanation:
                  'RANGE — 90% случаев (логи, метрики, заказы). LIST — когда значений мало (регион, тип события). HASH — когда нужно равномерно распределить нагрузку по партициям, и нет естественного ключа.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m4 — JSONB, полнотекст, pg_trgm
    // ─────────────────────────────────────────────
    {
      id: 'pg-m4',
      title: 'JSONB, полнотекст, pg_trgm',
      lessons: [
        {
          id: 'pg-l10',
          title: 'JSONB глубоко: jsonpath',
          minutes: 30,
          steps: [
            {
              id: 'pg-l10-s1',
              title: 'jsonpath: SQL-подобный доступ',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'jsonpath — синтаксис запросов к JSON, как XPath для XML. В PostgreSQL 12+ работает в операторах `@?` (существует ли путь) и `@@` (предикат). Позволяет писать запросы к JSONB почти как к SQL-таблице.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'jsonpath',
                  code: '-- metadata: {"user": {"age": 25, "tags": ["a","b"]}}\n\n-- @? — существует ли путь\nSELECT * FROM events WHERE metadata @? \'$.user.age\';\n\n-- @@ — предикат\nSELECT * FROM events\nWHERE metadata @@ \'$.user.age > 18\';\n\n-- Сравнение массивов\nSELECT * FROM events\nWHERE metadata @? \'$.user.tags[*] ? (@ == "vip")\';\n\n-- jsonb_path_query — выполнить jsonpath и вернуть результат\nSELECT jsonb_path_query(metadata, \'$.user.tags[*]\')\nFROM events;',
                },
                {
                  type: 'note',
                  text: 'jsonpath мощнее, чем `->` и `@>`. Если у вас сложные запросы к JSONB (`age > 18 AND has tag "vip"`), jsonpath читается лучше, чем набор `->>` + сравнений. Но `@>` (содержит) всё ещё быстрее для простых случаев.',
                },
                {
                  type: 'h3',
                  text: 'jsonpath: предикаты, переменные и индексы',
                },
                {
                  type: 'p',
                  text: 'jsonpath — язык путей к JSON: $ — корень, .key — поле, [*] — все элементы массива, .** — рекурсивный спуск, ?(условие) — фильтр. Оператор @? возвращает true, если путь существует, @@ — если предикат истинен. В фильтрах доступны ==, !=, <, >, like_regex, starts with, exists. Переменные передаются вторым аргументом как jsonb: jsonb_path_query(data, \'$.items[*] ? (@.price > $min)\', \'{"min": 100}\'). Режим strict падает на несоответствии типов, lax (по умолчанию) автоматически разворачивает массивы и молча пропускает несоответствия. Для простых проверок вложенности @> дешевле, но он не умеет условий; @? и @@ поддерживаются GIN-индексом с jsonb_path_ops (PG 12+). Не склеивайте значение в текст jsonpath: WHERE payload @@ (\'$ ? (@.id == \' || id || \')\') — это инъекция и запрет на использование плана. Передавайте значение переменной или используйте @>. jsonb_path_ops поддерживает только @>, @? и @@; если нужны -> / ->>, стройте expression-индекс.',
                },
                {
                  type: 'table',
                  caption: 'Операторы JSONB',
                  head: ['Оператор', 'Возвращает', 'Индекс'],
                  rows: [
                    ['@>', 'Содержит ли документ фрагмент', 'GIN jsonb_ops / jsonb_path_ops'],
                    ['@?', 'Существует ли путь', 'GIN jsonb_path_ops'],
                    ['@@', 'Истинен ли предикат пути', 'GIN jsonb_path_ops'],
                    ['-> / ->>', 'Поле как jsonb / text', 'Expression index'],
                    ['#> / #>>', 'Путь как jsonb / text', 'Expression index'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'jsonpath с переменными',
                  lang: 'sql',
                  code: 'SELECT jsonb_path_query(payload, \'$.items[*] ? (@.qty > $min)\',\n                         \'{"min": 2}\')\nFROM orders;\n\nSELECT id\nFROM orders\nWHERE payload @@ \'$.items[*] ? (@.qty > 2 && @.sku like_regex "^A")\';\n\nCREATE INDEX orders_payload_path\n  ON orders USING gin (payload jsonb_path_ops);',
                },
              ],
            },
            {
              id: 'pg-l10-s2',
              title: 'Трансформация JSONB в таблицу',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'jsonb_each, jsonb_array_elements',
                  code: '-- Развернуть объект в пары ключ-значение\nSELECT * FROM jsonb_each(\'{"a": 1, "b": 2}\'::jsonb);\n-- key | value\n-- a   | 1\n-- b   | 2\n\n-- Развернуть массив в строки\nSELECT * FROM jsonb_array_elements(\'[1,2,3]\'::jsonb);\n-- value\n-- 1\n-- 2\n-- 3\n\n-- Реальный кейс: посчитать, сколько раз каждый тег встречается\nSELECT tag, COUNT(*)\nFROM events,\n     jsonb_array_elements_text(metadata->\'tags\') AS tag\nGROUP BY tag\nORDER BY COUNT(*) DESC;',
                },
                {
                  type: 'note',
                  text: 'jsonb_array_elements_text — «нормализовать» JSONB в строки для JOIN и GROUP BY. Это классический способ «достать данные из JSONB и работать с ними как с таблицей». На больших объёмах — медленно, но для отчётов — часто единственный путь.',
                },
                {
                  type: 'h3',
                  text: 'Развернуть JSONB в реляционные строки',
                },
                {
                  type: 'p',
                  text: 'jsonb_array_elements разворачивает массив в набор jsonb, jsonb_array_elements_text — в текст, jsonb_each — в пары ключ/значение. jsonb_to_recordset превращает массив объектов в таблицу с объявленными колонками, jsonb_populate_record — один объект в строку. Всё это ставится в FROM или LATERAL, чтобы разворачивать JSON каждой строки отдельно. Обратная операция — jsonb_agg и jsonb_object_agg. Разворачивание удобно для отчётов и миграций, но на больших объёмах оно читает и парсит весь JSON: если поле нужно в WHERE постоянно, лучше вынести его в обычную колонку или generated column с индексом. LATERAL нужен, когда функция ссылается на колонку другой таблицы в том же FROM. Без LATERAL PostgreSQL не увидит o.payload. Для больших документов помните: jsonb_array_elements материализует массив в памяти, поэтому документы на мегабайты лучше хранить нормализованно.',
                },
                {
                  type: 'table',
                  caption: 'Функции разворачивания',
                  head: ['Функция', 'Результат', 'Применение'],
                  rows: [
                    ['jsonb_array_elements', 'Строки jsonb', 'Вложенные массивы'],
                    ['jsonb_array_elements_text', 'Строки text', 'JOIN и GROUP BY'],
                    ['jsonb_each', 'key, value', 'Обход объекта'],
                    ['jsonb_to_recordset', 'Таблица колонок', 'Импорт структуры'],
                    ['jsonb_agg', 'Массив из строк', 'Обратная сборка'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'JSON → строки → JSON',
                  lang: 'sql',
                  code: 'SELECT o.id, item.sku, item.qty\nFROM orders o,\n     jsonb_to_recordset(o.payload -> \'items\')\n       AS item(sku text, qty int, price numeric)\nWHERE item.qty > 1;\n\nSELECT o.id, jsonb_agg(item.sku ORDER BY item.sku) AS skus\nFROM orders o,\n     jsonb_array_elements(o.payload -> \'items\') AS item\nGROUP BY o.id;',
                },
              ],
            },
            {
              id: 'pg-l10-s3',
              title: 'Проверь себя: jsonpath',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем оператор `@?` отличается от `@>` для JSONB?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: '`@?` проверяет существование jsonpath-выражения, `@>` — содержит ли JSONB указанный JSONB-фрагмент' },
                  { id: 'c', text: '`@?` работает только с массивами' },
                  { id: 'd', text: '`@>` медленнее всегда' },
                ],
                correct: ['b'],
                explanation:
                  '`@?` — «существует ли путь, удовлетворяющий jsonpath». `@>` — «содержит ли документ указанный фрагмент». Для простых случаев (`metadata @> \'{"a": 1}\'`) `@>` проще и быстрее. Для сложных (`age > 18 AND tags contains vip`) — jsonpath.',
              },
            },
            {
              id: 'pg-l10-s4',
              title: 'Практика: фильтр по JSON',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В реальном PostgreSQL фильтр по JSONB — через `->>` или `@>`. В песочнице (SQLite) — `json_extract(metadata, \'$.path\')`, эквивалент `->>`. Смысл тот же: достать значение по пути и сравнить.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE orders (id INTEGER, metadata TEXT);\nINSERT INTO orders VALUES\n  (1, \'{"promo": "SAVE10", "source": "web"}\'),\n  (2, \'{"source": "mobile"}\'),\n  (3, \'{"promo": "SAVE10", "source": "mobile"}\'),\n  (4, \'{"promo": "WELCOME"}\');',
                    task: 'Найдите id заказов, где metadata.promo = \'SAVE10\'. Используйте `json_extract(metadata, \'$.promo\')`. Отсортируйте по id.',
                    solution:
                      'SELECT id\nFROM orders\nWHERE json_extract(metadata, \'$.promo\') = \'SAVE10\'\nORDER BY id;',
                    expected: {
                      columns: ['id'],
                      rows: [[1], [3]],
                      order: 'order',
                    },
                    hint: 'json_extract(metadata, \'$.promo\') = \'SAVE10\' — обратите внимание на $. перед именем поля',
                  },
                },
                {
                  type: 'note',
                  text: 'В PostgreSQL тот же запрос: `SELECT id FROM orders WHERE metadata ->> \'promo\' = \'SAVE10\'`. Или через «содержит»: `metadata @> \'{"promo": "SAVE10"}\'` — с GIN-индексом работает на много быстрее. Разница: `->>` возвращает text (не использует GIN), `@>` проверяет вложенность (использует GIN).',
                },
                {
                  type: 'h3',
                  text: 'Оператор, индекс и ловушки сравнения',
                },
                {
                  type: 'p',
                  text: '@> проверяет вложенность: metadata @> \'{"promo": "SAVE10"}\' — и это единственный вариант, который напрямую использует GIN с jsonb_ops. ->> извлекает текст и сравнивает как text: metadata ->> \'promo\' = \'SAVE10\'; GIN тут не поможет, нужен expression-индекс ((metadata ->> \'promo\')). Числа: ->> возвращает text, поэтому (metadata ->> \'amount\')::numeric > 100 — с приведением, иначе сравнение строковое. В @> типы важны: {"qty": 5} и {"qty": "5"} — разные значения, и второй не найдётся первым. Отсутствующий ключ даёт NULL, а NULL в WHERE не проходит: запрос молча вернёт пусто. jsonb_path_ops компактнее jsonb_ops, но поддерживает только @>, @? и @@. Проверяйте план, а не наличие индекса: Bitmap Index Scan по GIN и Seq Scan по expression-индексу одинаково возможны. Если документ маленький и таблица небольшая, Seq Scan честно быстрее. И не храните в JSONB поля, по которым строится большинство фильтров, — это признак того, что схема просит колонку.',
                },
                {
                  type: 'table',
                  caption: 'Что чем искать',
                  head: ['Условие', 'Оператор', 'Индекс'],
                  rows: [
                    ['Точное вхождение', '@>', 'GIN jsonb_ops'],
                    ['Сложный предикат', '@@ / @?', 'GIN jsonb_path_ops'],
                    ['Одно поле = значение', '->>', 'Expression B-tree'],
                    ['Числовое сравнение', '(->>)::numeric', 'Expression B-tree'],
                    ['Вхождение по массиву', '@>', 'GIN jsonb_ops'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Два индекса под два класса запросов',
                  lang: 'sql',
                  code: 'CREATE INDEX orders_meta_gin ON orders USING gin (metadata);\nCREATE INDEX orders_meta_promo ON orders ((metadata ->> \'promo\'));\n\n-- Использует GIN\nSELECT id FROM orders WHERE metadata @> \'{"promo": "SAVE10"}\';\n\n-- Использует expression-индекс\nSELECT id FROM orders WHERE metadata ->> \'promo\' = \'SAVE10\';\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id FROM orders WHERE (metadata ->> \'amount\')::numeric > 100;',
                },
              ],
            },
            {
              id: 'pg-l10-s5',
              title: 'Проверь себя: когда JSONB, а когда колонка',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'В каких случаях JSONB оправдан, а в каких — лучше обычная колонка?',
                options: [
                  { id: 'a', text: 'Поле `status` (3 значения: new/paid/cancelled), участвует в WHERE и JOIN — лучше обычная колонка' },
                  { id: 'b', text: 'Метаданные вебхука, разные для разных клиентов — JSONB' },
                  { id: 'c', text: 'Настройки пользователя (гибкая схема, 50 разных полей) — JSONB' },
                  { id: 'd', text: 'Поле `total`, по которому строятся отчёты и индексы — лучше JSONB' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'JSONB — для «необязательных, разнообразных, редких» данных: метаданные вебхуков (b), гибкие настройки (c). Обычная колонка — для фиксированных полей, участвующих в WHERE/JOIN/агрегатах (a, d): типизация, индексы работают лучше, понятнее схема. Правило: если поле всегда есть и по нему ищут — колонка; если поле редкое и разное — JSONB.',
              },
            },
          ],
        },
        {
          id: 'pg-l11',
          title: 'Полнотекстовый поиск',
          minutes: 30,
          steps: [
            {
              id: 'pg-l11-s1',
              title: 'tsvector и tsquery',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Полнотекстовый поиск (Full-Text Search) — поиск по словам с учётом морфологии, стоп-слов и ранжирования. В PostgreSQL: `tsvector` (документ, разбитый на лексемы) и `tsquery` (поисковый запрос).',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Базовый FTS',
                  code: '-- to_tsvector: документ → лексемы\nSELECT to_tsvector(\'english\', \'The quick brown fox jumps over the lazy dog\');\n-- \'brown\':3 \'dog\':9 \'fox\':4 \'jump\':5 \'lazi\':8 \'quick\':2\n\n-- to_tsquery: запрос\nSELECT to_tsquery(\'english\', \'quick & fox\');\n-- \'quick\' & \'fox\'\n\n-- Поиск: @@ — «соответствует»\nSELECT title FROM articles\nWHERE to_tsvector(\'english\', body) @@ to_tsquery(\'english\', \'quick & fox\');',
                },
                {
                  type: 'list',
                  items: [
                    'to_tsvector — нормализует: убирает стоп-слова, стеммит (jumps → jump), приводит к нижнему регистру',
                    'to_tsquery — из строки делает запрос: `quick & fox`, `quick | fox`, `!quick`',
                    'plainto_tsquery — из «обычной» строки без операторов',
                    'phraseto_tsquery — фразовый поиск',
                    'websearch_to_tsquery — «как Google» (кавычки, OR, -)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Для русского — конфиг `russian`: `to_tsvector(\'russian\', text)`. Стемминг работает (книга → книг), но словарь беднее английского. Для сложных случаев — расширения (hunspell, rumorphology).',
                },
                {
                  type: 'h3',
                  text: 'Лексемы, веса и словари',
                },
                {
                  type: 'p',
                  text: 'tsvector — отсортированный набор лексем с позициями и весами A–D: to_tsvector(\'russian\', \'Книги о PostgreSQL\') даёт что-то вроде \'книг\':1 \'postgresql\':3. Позиции нужны для фразового поиска (<->), веса — для ранжирования. В цепочку нормализации входят парсер (разбивает на токены), словари (стоп-слова, стеммер, thesaurus) и шаблон конфигурации. tsquery поддерживает &, |, !, <-> и <N>; websearch_to_tsquery переводит «книга -фантастика» в книга & !фантастика. GIN — стандартный индекс для tsvector: он хранит лексемы и быстро отсеивает документы. Веса задаются setweight и учитываются ts_rank: заголовку можно дать A, тексту — D. Конфигурация задаётся на колонку и на запрос и должна совпадать: to_tsvector(\'russian\', ...) и plainto_tsquery(\'russian\', ...). Если проиндексировать английским стеммером, русские слова не найдутся. Для смешанных языков используют simple или отдельные колонки/индексы.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты FTS',
                  head: ['Функция / оператор', 'Назначение'],
                  rows: [
                    ['to_tsvector', 'Текст → лексемы'],
                    ['to_tsquery', 'Строка с операторами → запрос'],
                    ['plainto_tsquery', 'Обычная строка, все слова через AND'],
                    ['websearch_to_tsquery', 'Синтаксис поисковика'],
                    ['setweight', 'Присвоить вес A–D'],
                    ['ts_debug', 'Показать работу парсера и словарей'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Взвешенный документ и запрос',
                  lang: 'sql',
                  code: 'SELECT setweight(to_tsvector(\'russian\', coalesce(title, \'\')), \'A\') ||\n       setweight(to_tsvector(\'russian\', coalesce(body, \'\')),  \'D\') AS document\nFROM articles;\n\nSELECT title\nFROM articles\nWHERE document @@ websearch_to_tsquery(\'russian\', \'postgresql -mysql\');\n\nSELECT * FROM ts_debug(\'russian\', \'Книги о PostgreSQL\');',
                },
              ],
            },
            {
              id: 'pg-l11-s2',
              title: 'GIN-индекс и ранжирование',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Индекс и поиск с рангом',
                  code: '-- Вычисляемый столбец + GIN-индекс\nALTER TABLE articles\nADD COLUMN search_vec tsvector\nGENERATED ALWAYS AS (to_tsvector(\'russian\', coalesce(title,\'\') || \' \' || coalesce(body,\'\'))) STORED;\n\nCREATE INDEX idx_articles_search ON articles USING GIN(search_vec);\n\n-- Поиск с ранжированием\nSELECT\n  title,\n  ts_rank(search_vec, query) AS rank\nFROM articles, websearch_to_tsquery(\'russian\', \'книга -фантастика\') AS query\nWHERE search_vec @@ query\nORDER BY rank DESC\nLIMIT 10;',
                },
                {
                  type: 'list',
                  items: [
                    'GENERATED ALWAYS AS ... STORED — автоматически поддерживает tsvector при INSERT/UPDATE',
                    'GIN — единственный индекс для tsvector',
                    'ts_rank — релевантность (частота, позиция, вес)',
                    'websearch_to_tsquery — «книга -фантастика» → книга & !фантастика',
                    'pg_trgm лучше для «опечаток» и подстрок, FTS — для слов и морфологии',
                  ],
                },
                {
                  type: 'note',
                  text: 'FTS vs pg_trgm. FTS — «поиск по словам с морфологией»: «книги» найдёт «книга». pg_trgm — «поиск по подстроке с опечатками»: «книг» найдёт «книга», «книги», «книжный». В реальном поиске часто комбинируют: FTS для точного, trgm для опечаток.',
                },
                {
                  type: 'h3',
                  text: 'Ранжирование и цена GIN',
                },
                {
                  type: 'p',
                  text: 'ts_rank считает частоту и веса, ts_rank_cd — плотность покрытия (насколько близко слова стоят друг к другу), что лучше для длинных текстов. Нормализация — битовая маска: 1 делит на log(length), 2 — на log(unique words), 4 — на 1+rank, 8 — на 1+rank, 16 — на 1+unique, 32 — на 1+rank/unique; комбинируется суммой. GIN получает записи через pending list: при fastupdate = on вставки не сразу попадают в основное дерево, а поиск обязан просканировать и pending list. Это ускоряет запись, но замедляет чтение, пока список не сольётся; размер pending list ограничен gin_pending_list_limit (4 MB). ts_headline подсвечивает фрагменты, но стоит дорого — применяйте к уже отобранным строкам после LIMIT. Ранжирование по всему набору — это сортировка всех совпавших строк. На миллионах документов сначала отсекайте кандидатов по индексу и дате, затем считайте rank. Храните tsvector в generated column, чтобы не пересчитывать to_tsvector в каждом запросе и не рассинхронизировать индекс с данными.',
                },
                {
                  type: 'table',
                  caption: 'Ранжирование и GIN',
                  head: ['Инструмент', 'Смысл', 'Стоимость'],
                  rows: [
                    ['ts_rank', 'Частота и веса', 'Дешёвый'],
                    ['ts_rank_cd', 'Плотность покрытия', 'Средняя'],
                    ['ts_headline', 'Подсветка фрагмента', 'Дорогая'],
                    ['gin_pending_list_limit', 'Буфер вставок GIN', 'Больше — быстрее запись'],
                    ['fastupdate', 'Отложенная вставка', 'Замедляет чтение до merge'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Поиск с ранжированием',
                  lang: 'sql',
                  code: 'SELECT id, title,\n       ts_rank_cd(document, q) AS rank\nFROM articles, websearch_to_tsquery(\'russian\', \'postgresql индекс\') AS q\nWHERE document @@ q\nORDER BY rank DESC\nLIMIT 20;\n\nSELECT ts_headline(\'russian\', body,\n         websearch_to_tsquery(\'russian\', \'postgresql\'),\n         \'StartSel=<b>, StopSel=</b>, MaxWords=30\')\nFROM articles\nWHERE document @@ websearch_to_tsquery(\'russian\', \'postgresql\')\nLIMIT 5;',
                },
              ],
            },
            {
              id: 'pg-l11-s3',
              title: 'Проверь себя: FTS',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой индекс нужен для `tsvector`-колонки?',
                options: [
                  { id: 'a', text: 'B-tree' },
                  { id: 'b', text: 'GIN' },
                  { id: 'c', text: 'BRIN' },
                  { id: 'd', text: 'Hash' },
                ],
                correct: ['b'],
                explanation:
                  'tsvector — множество лексем. GIN (Generalized Inverted Index) идеально подходит: хранит «лексема → список строк». B-tree бесполезен (это не одно значение). BRIN — для сортированных данных. Для FTS — только GIN.',
              },
            },
            {
              id: 'pg-l11-s4',
              title: 'Проверь себя: операторы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте функцию и её назначение',
                pairs: [
                  { left: 'to_tsvector', right: 'Документ → лексемы (нормализация)' },
                  { left: 'to_tsquery', right: 'Строка → запрос с операторами (&, |, !)' },
                  { left: 'websearch_to_tsquery', right: 'Строка «как Google» (кавычки, OR, -)' },
                  { left: 'ts_rank', right: 'Релевантность результата' },
                ],
                explanation:
                  'tsvector — нормализованный документ. to_tsquery — запрос с &/|/!. websearch — «человеческий» ввод. ts_rank — вес для сортировки. Всё вместе — рабочий поиск.',
              },
            },
            {
              id: 'pg-l11-s5',
              title: 'Практика: как работает стемминг',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Под капотом `to_tsvector(\'english\', ...)` — стеммер Портера: он отрезает окончания, чтобы «jumps», «jumping», «jumped» → одна лексема «jump». Реализуем простую имитацию: для списка слов вернуть их основу (без хвоста `s`, `ing`, `ed`).',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'words = ["jumps", "jumping", "jumped", "quick", "foxes"]\n\n# Задача: реализовать stem(word) — отрезать суффикс в порядке приоритета:\n#   -ing, -ed, -s (самый длинный сначала)\n# Если после отрезания слово стало короче 3 символов — оставить как было.\n# Вернуть список основ.\ndef stem(word):\n    pass\n\nresult = ",".join(stem(w) for w in words)\nprint(result)\n',
                    task: 'Реализуйте `stem(word)` — отрезать суффикс `ing`, `ed` или `s` (в этом порядке). Если результат короче 3 символов — вернуть исходное слово. Выведите список основ через запятую.',
                    solution:
                      'words = ["jumps", "jumping", "jumped", "quick", "foxes"]\n\ndef stem(word):\n    for suffix in ("ing", "ed", "s"):\n        if word.endswith(suffix):\n            candidate = word[:-len(suffix)]\n            if len(candidate) >= 3:\n                return candidate\n    return word\n\nresult = ",".join(stem(w) for w in words)\nprint(result)',
                    expected: { type: 'stdout', value: 'jump,jump,jump,quick,foxe' },
                    hint: 'for suffix in ("ing", "ed", "s"): if word.endswith(suffix): candidate = word[:-len(suffix)]; if len(candidate) >= 3: return candidate; return word',
                  },
                },
                {
                  type: 'note',
                  text: 'Реальный стеммер Портера сложнее (работает с шагами, окончаниями `-ational`, `-fulness`, `-ization`), но принцип — «отрезать хвост и проверить, что осталось осмысленное» — тот же. Именно поэтому `to_tsvector(\'книги\')` → `книг`, и поиск по «книга» находит «книги».',
                },
                {
                  type: 'h3',
                  text: 'Как парсер и стеммер превращают текст в лексемы',
                },
                {
                  type: 'p',
                  text: 'Нормализация в PostgreSQL — конвейер. Парсер разбивает строку на токены и присваивает им типы: asciiword, word, numword, blank, punctuation. Для каждого типа конфигурация выбирает словари: сначала проверяются стоп-слова, затем стеммер. Английский использует стеммер Портера (снежный шар), русский — snowball-стеммер, который отрезает окончания и приводит слово к основе: «книги» → «книг», «книгой» → «книг». Поэтому запрос «книга» находит «книги», «книге», «книгой»: и документ, и запрос проходят одну и ту же нормализацию. Но стеммер не связывает однокоренные слова разных частей речи: «книжный» даст другую лексему, и запрос «книга» его не найдёт. Для морфологии, которую snowball не покрывает, подключают hunspell-словари и синонимы. Стеммер агрессивен и иногда ошибается: «москва» и «москвы» сойдутся, а «московский» — нет. Для точного поиска по именам и артикулам используйте simple-конфигурацию, а морфологию добавляйте синонимами. Проверять результат удобно через ts_debug прямо в psql — это быстрее, чем гадать, почему запрос не находит документ.',
                },
                {
                  type: 'table',
                  caption: 'Токен → словарь → лексема',
                  head: ['Токен', 'Что делает словарь', 'Результат'],
                  rows: [
                    ['Книги', 'russian stemmer', 'книг'],
                    ['и', 'stop words', 'отбрасывается'],
                    ['PostgreSQL', 'lowercase, simple', 'postgresql'],
                    ['123', 'numword', '123'],
                    ['книжный', 'russian stemmer', 'книжн (не «книг»)'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Посмотреть конвейер',
                  lang: 'sql',
                  code: 'SELECT * FROM ts_debug(\'russian\', \'Книги о PostgreSQL\');\n\nSELECT ts_lexize(\'russian\', \'книги\');\n-- {книг}\n\nSELECT to_tsvector(\'russian\', \'Книги о PostgreSQL\');\n-- \'postgresql\':3 \'книг\':1',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l12',
          title: 'pg_trgm: нечёткий поиск',
          minutes: 30,
          steps: [
            {
              id: 'pg-l12-s1',
              title: 'Триграммы и похожесть',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'pg_trgm разбивает строку на триграммы (последовательности из 3 символов): `книга` → `  к`, ` кн`, `кни`, `ниг`, `ига`, `га `. По пересечению триграмм вычисляется похожесть (0..1). Работает для опечаток, поиска по подстроке, «похожих» названий.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Похожесть',
                  code: 'CREATE EXTENSION pg_trgm;\n\nSELECT similarity(\'книга\', \'книги\');     -- 0.5\nSELECT similarity(\'книга\', \'книжный\');   -- 0.4\nSELECT similarity(\'книга\', \'автомобиль\'); -- 0.0\n\nSELECT \'книга\' % \'книги\';                -- true (порог по умолчанию 0.3)\nSELECT word_similarity(\'книга\', \'новая книга\'); -- 1.0 (подстрока)',
                },
                {
                  type: 'note',
                  text: 'similarity — общая похожесть. word_similarity — «входит ли одно в другое». Для поиска по подстроке в длинном тексте — word_similarity. Для «опечатка в коротком слове» — similarity.',
                },
                {
                  type: 'h3',
                  text: 'Триграммы: padding, Жаккар и границы слов',
                },
                {
                  type: 'p',
                  text: 'pg_trgm дополняет слово пробелами и режет на трёхсимвольные куски: «книга» → «  к», « кн», «кни», «ниг», «ига», «га ». По пересечению множеств считается коэффициент Жаккара: similarity = |A ∩ B| / |A ∪ B|, значение от 0 до 1. word_similarity ищет лучший фрагмент одной строки внутри другой, strict_word_similarity требует совпадения границ слов. Оператор % сравнивает similarity с порогом pg_trgm.similarity_threshold (0,3 по умолчанию). GIN-индекс по gin_trgm_ops ускоряет LIKE/ILIKE и %, но он крупнее B-tree: триграмм много, и запись дороже. Для строк короче трёх символов триграмм почти нет, поэтому индекс бесполезен — PostgreSQL честно пойдёт Seq Scan. similarity чувствительна к регистру и раскладке: iPhone и iphone дадут разные триграммы. Для регистронезависимого поиска храните lower(name) и стройте индекс по lower(name) gin_trgm_ops. Порог 0,3 — компромисс: ниже — больше шума, выше — пропускаете опечатки.',
                },
                {
                  type: 'table',
                  caption: 'Функции pg_trgm',
                  head: ['Функция', 'Что сравнивает', 'Порог'],
                  rows: [
                    ['similarity', 'Всю строку целиком', 'pg_trgm.similarity_threshold'],
                    ['word_similarity', 'Лучший фрагмент внутри', 'pg_trgm.word_similarity_threshold'],
                    ['strict_word_similarity', 'Фрагмент по границам слов', 'strict_word_similarity_threshold'],
                    ['show_trgm', 'Разбиение на триграммы', '—'],
                    ['%', 'similarity >= threshold', 'similarity_threshold'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Триграммы и похожесть',
                  lang: 'sql',
                  code: 'SELECT show_trgm(\'книга\');\n\nSELECT similarity(\'книга\', \'книги\');        -- 0.5\nSELECT word_similarity(\'книг\', \'книжный\');  -- выше, чем similarity\n\nSELECT name\nFROM products\nWHERE name % \'iphone 15\'\nORDER BY similarity(name, \'iphone 15\') DESC\nLIMIT 10;',
                },
              ],
            },
            {
              id: 'pg-l12-s2',
              title: 'GIN + pg_trgm для LIKE и поиска',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Индекс, ускоряющий LIKE',
                  code: '-- Без индекса LIKE \'%iphone%\' — seq scan на миллионах строк\nCREATE INDEX idx_products_name_trgm\nON products USING GIN (name gin_trgm_ops);\n\n-- Теперь LIKE \'%iphone%\' использует индекс\nSELECT * FROM products WHERE name LIKE \'%iphone%\';\n\n-- И нечёткий поиск:\nSELECT name, similarity(name, \'айфон\') AS sim\nFROM products\nWHERE name % \'айфон\'\nORDER BY sim DESC\nLIMIT 10;',
                },
                {
                  type: 'list',
                  items: [
                    'gin_trgm_ops — операторный класс для GIN',
                    'Ускоряет LIKE \'%...%\' (в отличие от B-tree)',
                    'Ускоряет % (похожесть) и similarity()',
                    'Индекс больше и медленнее в записи, чем B-tree — только для текстовых полей',
                    'Альтернатива: GiST (gist_trgm_ops) — медленнее в поиске, быстрее в записи',
                  ],
                },
                {
                  type: 'note',
                  text: 'pg_trgm — must-have для любого поиска по имени/названию/email с опечатками. В отличие от FTS, не требует морфологии и работает «по буквам». В реальных проектах FTS + trgm часто вместе: FTS для «слов», trgm для «опечаток и подстрок».',
                },
                {
                  type: 'h3',
                  text: 'gin_trgm_ops: когда индекс включается',
                },
                {
                  type: 'p',
                  text: 'gin_trgm_ops — операторный класс GIN, который индексирует триграммы текста и поддерживает LIKE, ILIKE, ~, ~* и %. Планировщик использует его, когда шаблон содержит достаточно символов: LIKE \'%iphone%\' ускоряется, а LIKE \'%a%\' — нет, потому что триграмм слишком мало и индекс не селективен. GIN с триграммами большой и медленный на вставке: на текстовой колонке в миллионы строк он может занимать больше места, чем B-tree, а массовая загрузка требует больше maintenance_work_mem и времени на merge pending list. В multi-tenant базе GIN не объединяется с B-tree в один индекс, поэтому фильтр по tenant_id делают partial-индексом: WHERE tenant_id = 42. Префиксный поиск LIKE \'iphone%\' дешевле и точнее закрывается B-tree с text_pattern_ops, чем триграммами. Триграммы нужны именно для «%...%», опечаток и похожести. Если нужен и префикс, и подстрока — держите два индекса или один GIN, но проверяйте размер.',
                },
                {
                  type: 'table',
                  caption: 'Операторные классы',
                  head: ['Класс', 'Индекс', 'Особенность'],
                  rows: [
                    ['gin_trgm_ops', 'GIN', 'Быстрый поиск, дорогая запись'],
                    ['gist_trgm_ops', 'GiST', 'Компактнее, медленнее в поиске'],
                    ['text_pattern_ops', 'B-tree', 'Только префикс LIKE \'abc%\''],
                    ['lower(name)', 'Expression B-tree', 'Регистронезависимое равенство'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Индекс и проверка плана',
                  lang: 'sql',
                  code: 'CREATE INDEX products_name_trgm\n  ON products USING gin (name gin_trgm_ops);\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id, name FROM products\nWHERE name ILIKE \'%iphone%\'\nLIMIT 20;\n\n-- Partial-индекс для одного tenant\nCREATE INDEX products_name_trgm_t42\n  ON products USING gin (name gin_trgm_ops)\n  WHERE tenant_id = 42;',
                },
              ],
            },
            {
              id: 'pg-l12-s3',
              title: 'Проверь себя: pg_trgm',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой индекс ускоряет `LIKE \'%iphone%\'`?',
                options: [
                  { id: 'a', text: 'B-tree на name' },
                  { id: 'b', text: 'GIN с gin_trgm_ops (pg_trgm)' },
                  { id: 'c', text: 'BRIN' },
                  { id: 'd', text: 'Hash' },
                ],
                correct: ['b'],
                explanation:
                  'LIKE \'%...%\' не использует B-tree (нет префикса). GIN с gin_trgm_ops разбивает строку на триграммы и находит по ним — работает для подстроки в любом месте. Это главный use case pg_trgm.',
              },
            },
            {
              id: 'pg-l12-s4',
              title: 'Практика: similarity через триграммы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`similarity(a, b)` в pg_trgm = `|trigrams(a) ∩ trigrams(b)| / |trigrams(a) ∪ trigrams(b)|`. Реализуйте формулу вручную: разница между «просто одинаковыми триграммами» и «пересечением / объединением» — это и есть коэффициент Жаккара.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'def trigrams(s):\n    padded = "  " + s.lower() + " "\n    return {padded[i:i+3] for i in range(len(padded) - 2)}\n\ndef similarity(a, b):\n    # Задача: |trigrams(a) & trigrams(b)| / |trigrams(a) | trigrams(b)|\n    pass\n\nresult = round(similarity("книга", "книги"), 2)\nprint(result)\n',
                    task: 'Реализуйте `similarity(a, b)` через триграммы: пересечение / объединение. Округлите результат до 2 знаков.',
                    solution:
                      'def trigrams(s):\n    padded = "  " + s.lower() + " "\n    return {padded[i:i+3] for i in range(len(padded) - 2)}\n\ndef similarity(a, b):\n    ta, tb = trigrams(a), trigrams(b)\n    union = ta | tb\n    if not union:\n        return 0.0\n    return len(ta & tb) / len(union)\n\nresult = round(similarity("книга", "книги"), 2)\nprint(result)',
                    expected: { type: 'stdout', value: '0.5' },
                    hint: 'ta = trigrams(a); tb = trigrams(b); return len(ta & tb) / len(ta | tb)',
                  },
                },
                {
                  type: 'note',
                  text: 'Для «книга» / «книги»: 3 общие триграммы (`  к`, ` кн`, `кни`), объединение — 6 → 0.5. Это и есть порог «похожести», с которым работает `SELECT \'книга\' % \'книги\'` (по умолчанию threshold 0.3). Если поднять — больше точности, меньше находок. Если опустить — наоборот.',
                },
                {
                  type: 'h3',
                  text: 'Считать Жаккар вручную и настроить порог',
                },
                {
                  type: 'p',
                  text: 'Формула pg_trgm — коэффициент Жаккара по множествам триграмм: |A ∩ B| / |A ∪ B|. У «книга» и «книги» по шесть триграмм (плюс пробелы по краям), четыре общие, объединение — восемь, значит similarity = 0,5. Оператор % вернёт true, потому что 0,5 больше порога 0,3. Поднимая порог, вы уменьшаете ложные срабатывания, но теряете опечатки; опуская — получаете больше кандидатов и больше работы. Индекс даёт только фильтрацию: ORDER BY similarity(...) всё равно сортирует найденные строки, поэтому сначала % и LIMIT по индексу, затем ранжирование небольшого набора. Для «расстояния правок» есть альтернатива — levenshtein из fuzzystrmatch, но он не индексируется и работает медленнее. Оператор <-> (расстояние) умеет использовать GiST-индекс для kNN-порядка: ORDER BY name <-> \'книга\' LIMIT 10 может идти по gist_trgm_ops без полной сортировки. GIN так не умеет. Если нужен именно «топ похожих» на больших данных — GiST, если фильтр по подстроке — GIN.',
                },
                {
                  type: 'table',
                  caption: 'Настройка похожести',
                  head: ['Сценарий', 'Инструмент', 'Порог'],
                  rows: [
                    ['Опечатка в коротком слове', 'similarity', '0,3–0,4'],
                    ['Поиск подстроки', 'word_similarity', '0,5–0,7'],
                    ['Точные границы слов', 'strict_word_similarity', '0,6–0,8'],
                    ['Расстояние правок', 'levenshtein', '1–2 правки'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Фильтр индексом, порядок — по похожести',
                  lang: 'sql',
                  code: 'SET pg_trgm.similarity_threshold = 0.4;\n\nSELECT name, similarity(name, \'книга\') AS sim\nFROM products\nWHERE name % \'книга\'\nORDER BY name <-> \'книга\'\nLIMIT 10;\n\nSELECT similarity(\'книга\', \'книги\') AS sim,\n       cardinality(show_trgm(\'книга\')) AS a,\n       cardinality(show_trgm(\'книги\')) AS b;',
                },
              ],
            },
            {
              id: 'pg-l12-s5',
              title: 'Проверь себя: порог похожести',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: '`SELECT \'книга\' % \'книги\'` — что вернёт и почему?',
                options: [
                  { id: 'a', text: 'false — строки разные' },
                  { id: 'b', text: 'true — similarity ≈ 0.5 > порога по умолчанию 0.3' },
                  { id: 'c', text: 'Ошибку — % требует явного числа' },
                  { id: 'd', text: 'NULL' },
                ],
                correct: ['b'],
                explanation:
                  'Оператор `%` возвращает true, если similarity >= pg_trgm.similarity_threshold (по умолчанию 0.3). Для «книга» и «книги» — 3 общие триграммы из 6, similarity ≈ 0.5 > 0.3. Порог настраивается: SET pg_trgm.similarity_threshold = 0.5. Поднять — меньше false positives, больше false negatives.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m5 — Расширения и pgvector
    // ─────────────────────────────────────────────
    {
      id: 'pg-m5',
      title: 'Расширения и pgvector',
      lessons: [
        {
          id: 'pg-l13',
          title: 'Extensions: pg_stat_statements, uuid-ossp, hstore',
          minutes: 25,
          steps: [
            {
              id: 'pg-l13-s1',
              title: 'CREATE EXTENSION',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Управление расширениями',
                  code: '-- Посмотреть доступные\nSELECT * FROM pg_available_extensions ORDER BY name;\n\n-- Установленные\nSELECT extname, extversion FROM pg_extension;\n\n-- Установить\nCREATE EXTENSION IF NOT EXISTS "uuid-ossp";\nCREATE EXTENSION IF NOT EXISTS pg_stat_statements;\nCREATE EXTENSION IF NOT EXISTS pg_trgm;\nCREATE EXTENSION IF NOT EXISTS pgcrypto;\n\n-- Обновить\nALTER EXTENSION pg_trgm UPDATE;',
                },
                {
                  type: 'note',
                  text: 'Расширения — «плагины» PostgreSQL. Устанавливаются в БД (не в кластер), хранятся в pg_extension. pg_stat_statements требует shared_preload_libraries + рестарт. Остальные — просто CREATE EXTENSION.',
                },
                {
                  type: 'h3',
                  text: 'Пакет расширения: control, SQL и версии',
                },
                {
                  type: 'p',
                  text: 'Расширение — это пакет из control-файла, SQL-скриптов и, при необходимости, разделяемой библиотеки. В control заданы default_version, relocatable, schema, requires и trusted. CREATE EXTENSION выполняет скрипт, создаёт объекты и записывает зависимости в pg_extension и pg_depend; ALTER EXTENSION ... UPDATE проходит по цепочке upgrade-скриптов от текущей версии к новой. relocatable позволяет SET SCHEMA, но многие расширения (например, PostGIS) не relocatable. trusted-расширения (PG 13+) может ставить не суперпользователь, если у него есть CREATE на базу, — это снижает риск выдачи суперправа. Модули, которым нужны хуки ядра (pg_stat_statements, auto_explain, pg_prewarm), прописываются в shared_preload_libraries и требуют рестарта. Ставьте расширения в отдельную схему (CREATE EXTENSION ... SCHEMA extensions) и держите её в search_path после pg_catalog. Иначе функции расширения могут перекрыть встроенные или стать вектором атаки через подмену search_path. Обновление расширения — это DDL: проверяйте на staging и фиксируйте версии в миграциях.',
                },
                {
                  type: 'table',
                  caption: 'Что лежит в пакете',
                  head: ['Часть', 'Назначение', 'Пример'],
                  rows: [
                    ['control', 'Метаданные версии и прав', 'pg_trgm.control'],
                    ['SQL-скрипт', 'Создание функций и типов', 'pg_trgm--1.6.sql'],
                    ['upgrade-скрипты', 'Миграция между версиями', 'pg_trgm--1.5--1.6.sql'],
                    ['so-библиотека', 'Код на C', 'pg_stat_statements.so'],
                    ['shared_preload', 'Хуки ядра', 'pg_stat_statements'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Установка, обновление, зависимости',
                  lang: 'sql',
                  code: 'CREATE EXTENSION pg_trgm;\nCREATE EXTENSION pg_stat_statements;\n\nSELECT extname, extversion, extrelocatable, nspname\nFROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace;\n\nALTER EXTENSION pg_trgm UPDATE TO \'1.6\';\n\nSELECT * FROM pg_available_extension_versions\nWHERE name = \'pg_trgm\';',
                },
              ],
            },
            {
              id: 'pg-l13-s2',
              title: 'Полезные расширения',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Топ-10 расширений',
                  head: ['Расширение', 'Что даёт'],
                  rows: [
                    ['pg_stat_statements', 'Топ запросов по времени'],
                    ['pg_trgm', 'Нечёткий поиск, LIKE \'%...%\''],
                    ['uuid-ossp / pgcrypto', 'UUID (v1, v4), шифрование'],
                    ['hstore', 'Key-value хранилище (до JSONB)'],
                    ['citext', 'Case-insensitive text'],
                    ['postgis', 'Геометрия, GIS'],
                    ['pgvector', 'Векторный поиск для LLM/RAG'],
                    ['pg_partman', 'Автоматическое управление партициями'],
                    ['pg_repack', 'Онлайн-сжатие таблиц (без VACUUM FULL)'],
                    ['pg_cron', 'Cron внутри PostgreSQL'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Практика: uuid, citext, hstore',
                  code: '-- UUID\nCREATE EXTENSION "uuid-ossp";\nSELECT uuid_generate_v4();\n\n-- Или встроенный gen_random_uuid() (PG 13+, без расширения!)\nSELECT gen_random_uuid();\n\n-- citext — регистронезависимый email\nCREATE EXTENSION citext;\nCREATE TABLE users (email citext UNIQUE);\nINSERT INTO users VALUES (\'A@B.com\');\nSELECT * FROM users WHERE email = \'a@b.com\';   -- найдёт',
                },
                {
                  type: 'h3',
                  text: 'Что реально даёт каждое расширение',
                },
                {
                  type: 'p',
                  text: 'pg_stat_statements подключается хуками к планировщику и исполнителю и требует preload. pgcrypto даёт digest/hmac, gen_salt и crypt для паролей, pgp_sym_encrypt для симметричного шифрования данных; ключ хранится отдельно от БД, иначе шифрование бессмысленно. gen_random_uuid() встроен с PG 13 и генерирует UUID v4; uuid-ossp нужен для v1/v3/v5, а для v7 обычно ставят отдельное расширение. citext — регистронезависимый текст, но он не решает проблему collation и Unicode-нормализации; часто проще expression-индекс по lower(). hstore — key-value до JSONB, сейчас интересен только для GIN-поиска по парам. PostGIS — geometry/geography, GiST-индексы, ST_DWithin и SRID; это отдельный мир с собственными функциями. bcrypt в pgcrypto имеет ограничение: пароли длиннее 72 байт обрезаются. Для проверки используйте crypt(введённый, сохранённый_хэш) = сохранённый_хэш. И не храните ключ шифрования в той же базе: pgp_sym_encrypt защищает от утечки дампа, но не от администратора БД.',
                },
                {
                  type: 'table',
                  caption: 'Расширение и его цена',
                  head: ['Расширение', 'Что даёт', 'Цена'],
                  rows: [
                    ['pg_stat_statements', 'Топ запросов', 'Preload, память на запросы'],
                    ['pgcrypto', 'Хэши, пароли, PGP', 'Ключи вне БД, CPU'],
                    ['citext', 'Регистронезависимый текст', 'Свои операторы, collation'],
                    ['hstore', 'Key-value', 'JSONB обычно лучше'],
                    ['postgis', 'Геометрия и GIS', 'Тяжёлый, сложные индексы'],
                    ['pg_cron', 'Джобы внутри БД', 'Preload, один на кластер'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'pgcrypto на практике',
                  lang: 'sql',
                  code: 'CREATE EXTENSION IF NOT EXISTS pgcrypto;\n\nSELECT digest(\'secret\', \'sha256\');\n\n-- Пароль: соль + медленный хэш\nSELECT crypt(\'password\', gen_salt(\'bf\', 12));\n\n-- Симметричное шифрование данных\nSELECT pgp_sym_encrypt(\'{"card": "1234"}\', \'ключ-из-секрета\');\nSELECT pgp_sym_decrypt(encrypted, \'ключ-из-секрета\') FROM vault;',
                },
              ],
            },
            {
              id: 'pg-l13-s3',
              title: 'Проверь себя: расширения',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте расширение и его назначение',
                pairs: [
                  { left: 'pg_stat_statements', right: 'Статистика запросов' },
                  { left: 'pg_trgm', right: 'Нечёткий поиск, LIKE \'%...%\'' },
                  { left: 'citext', right: 'Регистронезависимый текст' },
                  { left: 'pg_partman', right: 'Автоуправление партициями' },
                ],
                explanation:
                  'stat_statements — мониторинг. trgm — поиск. citext — email/логины без lower(). partman — создание/удаление партиций по расписанию.',
              },
            },
            {
              id: 'pg-l13-s4',
              title: 'Проверь себя: UUID',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В PostgreSQL 13+ можно генерировать UUID без расширения. Какая функция?',
                options: [
                  { id: 'a', text: 'uuid_generate_v4()' },
                  { id: 'b', text: 'gen_random_uuid()' },
                  { id: 'c', text: 'uuid()' },
                  { id: 'd', text: 'random_uuid()' },
                ],
                correct: ['b'],
                explanation:
                  'gen_random_uuid() — встроена с PG 13. uuid_generate_v4() — из расширения uuid-ossp (нужна установка). В новых проектах — gen_random_uuid(), без расширения.',
              },
            },
            {
              id: 'pg-l13-s5',
              title: 'Проверь себя: shared_preload_libraries',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какое из расширений ТРЕБУЕТ правки `shared_preload_libraries` и рестарта PostgreSQL?',
                options: [
                  { id: 'a', text: 'pg_trgm' },
                  { id: 'b', text: 'pg_stat_statements' },
                  { id: 'c', text: 'uuid-ossp' },
                  { id: 'd', text: 'citext' },
                ],
                correct: ['b'],
                explanation:
                  'pg_stat_statements перехватывает все запросы на уровне postmaster — поэтому его библиотека должна загружаться ДО старта PostgreSQL. Порядок: (1) добавить в shared_preload_libraries, (2) рестарт, (3) CREATE EXTENSION. Остальные расширения (trgm, uuid-ossp, citext) — просто CREATE EXTENSION без рестарта.',
              },
            },
          ],
        },
        {
          id: 'pg-l14',
          title: 'pgvector: векторный поиск для RAG',
          minutes: 30,
          steps: [
            {
              id: 'pg-l14-s1',
              title: 'Зачем pgvector',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'pgvector — расширение для хранения и поиска по векторам (embeddings). Главный use case — RAG (Retrieval-Augmented Generation): вы храните эмбеддинги документов в PostgreSQL и ищете ближайшие к эмбеддингу запроса. Альтернатива отдельной векторной БД (Qdrant, Pinecone) — часто избыточна, если у вас уже есть PostgreSQL.',
                },
                {
                  type: 'mermaid',
                  caption: 'RAG на pgvector',
                  code: 'graph LR\n  Doc["Документ"] -->|"embed()"| V1["vector(1536)"]\n  V1 --> PG[("PostgreSQL<br/>+ pgvector<br/>+ HNSW")]\n  Q["Вопрос"] -->|"embed()"| V2["vector(1536)"]\n  V2 -->|"ORDER BY embedding <=> V2<br/>LIMIT 5"| PG\n  PG -->|"5 ближайших чанков"| LLM["LLM + контекст"]\n  LLM --> Ans["Ответ"]',
                },
                {
                  type: 'note',
                  text: 'Правило: «начинайте с pgvector, если уже есть PostgreSQL». До 1–10M векторов работает отлично. Для миллиардов — Qdrant/Milvus. Экономит инфраструктуру, транзакции, бэкапы — всё в одной БД.',
                },
                {
                  type: 'h3',
                  text: 'Вектор как тип: размерность, операторы, хранение',
                },
                {
                  type: 'p',
                  text: 'pgvector добавляет типы vector(n), halfvec(n), sparsevec и bit. vector хранит float4, halfvec — float2 (вдвое меньше памяти), sparsevec — только ненулевые координаты, bit — бинарные эмбеддинги. Операторы расстояния: <-> евклидово, <#> отрицательное скалярное произведение (чтобы ORDER BY по возрастанию давал максимум похожести), <=> косинусное расстояние, <+> манхэттенское. Индексировать HNSW/ivfflat можно vector до 2000 измерений и halfvec до 4000; для большей размерности — уменьшение размерности или точный поиск. Хранение vector(1536) — примерно 6 KB на строку, поэтому миллион эмбеддингов — это гигабайты, и индекс HNSW добавляет ещё столько же. Прелесть pgvector — транзакции, бэкапы и JOIN с обычными таблицами в одной БД. Точный поиск по seq scan отлично работает до сотен тысяч векторов; индекс нужен, когда latency перестаёт устраивать. Фильтры по обычным колонкам (tenant_id, дата) применяйте до или вместе с векторным поиском: HNSW может вернуть меньше строк, чем нужно, если фильтр отсекает кандидатов, — тогда помогает iterative scan (pgvector 0.8+).',
                },
                {
                  type: 'table',
                  caption: 'Типы и операторы',
                  head: ['Тип / оператор', 'Смысл', 'Индекс'],
                  rows: [
                    ['vector(n)', 'float4, n измерений', 'HNSW/ivfflat до 2000'],
                    ['halfvec(n)', 'float2, вдвое компактнее', 'До 4000 измерений'],
                    ['<=>', 'Косинусное расстояние', 'vector_cosine_ops'],
                    ['<->', 'Евклидово расстояние', 'vector_l2_ops'],
                    ['<#>', 'Минус скалярное произведение', 'vector_ip_ops'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Таблица эмбеддингов и поиск',
                  lang: 'sql',
                  code: 'CREATE TABLE documents (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  body text NOT NULL,\n  embedding vector(1536) NOT NULL\n);\n\nINSERT INTO documents (body, embedding)\nVALUES (\'...\', \'[0.01, -0.02, ...]\');\n\nSELECT id, body, embedding <=> $1 AS distance\nFROM documents\nORDER BY embedding <=> $1\nLIMIT 10;',
                },
              ],
            },
            {
              id: 'pg-l14-s2',
              title: 'HNSW и ivfflat',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Установка и простой поиск',
                  code: 'CREATE EXTENSION vector;\n\nCREATE TABLE documents (\n  id        bigserial PRIMARY KEY,\n  content   text,\n  embedding vector(1536)       -- размерность = модель embedding\n);\n\n-- Простой поиск (без индекса — seq scan, медленно)\nSELECT id, content\nFROM documents\nORDER BY embedding <=> \'[0.1, 0.2, ...]\'::vector\nLIMIT 5;\n-- <=> — косинусное расстояние',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Индексы: HNSW vs ivfflat',
                  code: '-- HNSW — быстрее поиск, дольше построение, больше RAM\nCREATE INDEX idx_documents_embedding_hnsw\nON documents USING hnsw (embedding vector_cosine_ops)\nWITH (m = 16, ef_construction = 64);\n\n-- ivfflat — быстрее построение, требует данные заранее\nCREATE INDEX idx_documents_embedding_ivf\nON documents USING ivfflat (embedding vector_cosine_ops)\nWITH (lists = 100);\n\n-- После создания ivfflat — настроить probes (точность/скорость)\nSET ivfflat.probes = 10;   -- больше — точнее, но медленнее',
                },
                {
                  type: 'table',
                  caption: 'HNSW vs ivfflat',
                  head: ['Критерий', 'HNSW', 'ivfflat'],
                  rows: [
                    ['Скорость поиска', 'Быстрее', 'Медленнее'],
                    ['Построение', 'Долго', 'Быстро'],
                    ['RAM', 'Много', 'Меньше'],
                    ['Когда строить', 'Можно на пустой таблице', 'Нужны данные (кластеризация)'],
                    ['Точность', 'Высокая', 'Зависит от probes'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Стандарт 2025 — HNSW. Требует памяти (индекс в RAM), но даёт лучший recall. ivfflat — когда данных мало или нет ресурсов на HNSW. После создания HNSW можно настроить `SET hnsw.ef_search = 40` (больше — точнее, медленнее).',
                },
                {
                  type: 'h3',
                  text: 'Параметры HNSW и ivfflat',
                },
                {
                  type: 'p',
                  text: 'HNSW строит многослойный граф: m задаёт число связей на узел (16 по умолчанию), ef_construction — ширину поиска при построении (64), ef_search — ширину при запросе (40). Больше m и ef_construction — лучше recall и больше памяти/времени на сборку; больше ef_search — точнее и медленнее запрос. Индекс строится в памяти: для миллионов векторов нужен maintenance_work_mem и запас RAM, а сборка может идти часами. ivfflat делит пространство на lists кластеров и при запросе смотрит probes из них; его можно строить только по данным (пустая таблица даст плохие центроиды), lists ≈ rows/1000, probes настраивается. HNSW по умолчанию точнее и не требует переобучения при росте данных, ivfflat дешевле по памяти. Стройте индекс после загрузки данных: HNSW на пустой таблице не наполнится, а ivfflat зафиксирует плохие центроиды. Сравнивайте recall на своём наборе: возьмите 100 запросов, посчитайте точный топ-10 seq scan-ом и сравните с индексным. Если расхождение велико — повышайте ef_search/probes, а не надейтесь на «магические» значения.',
                },
                {
                  type: 'table',
                  caption: 'Параметры и компромиссы',
                  head: ['Параметр', 'По умолчанию', 'Влияние'],
                  rows: [
                    ['hnsw.m', '16', 'Память и recall'],
                    ['hnsw.ef_construction', '64', 'Качество графа, время сборки'],
                    ['hnsw.ef_search', '40', 'Recall и latency запроса'],
                    ['ivfflat.lists', 'зависит', 'Крупность кластеров'],
                    ['ivfflat.probes', '1', 'Сколько кластеров смотреть'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'HNSW и ivfflat',
                  lang: 'sql',
                  code: 'CREATE INDEX docs_hnsw\n  ON documents USING hnsw (embedding vector_cosine_ops)\n  WITH (m = 16, ef_construction = 64);\n\nSET hnsw.ef_search = 100;\n\nCREATE INDEX docs_ivf\n  ON documents USING ivfflat (embedding vector_cosine_ops)\n  WITH (lists = 100);\nSET ivfflat.probes = 10;',
                },
              ],
            },
            {
              id: 'pg-l14-s3',
              title: 'Проверь себя: pgvector',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой оператор в pgvector вычисляет косинусное расстояние?',
                options: [
                  { id: 'a', text: '<->' },
                  { id: 'b', text: '<=>' },
                  { id: 'c', text: '<#>' },
                  { id: 'd', text: '@>' },
                ],
                correct: ['b'],
                explanation:
                  '<=> — косинусное расстояние. <-> — L2 (евклидово). <#> — скалярное произведение (отрицательное). @> — не про векторы (это JSONB «содержит»). Для текстовых эмбеддингов — косинусное.',
              },
            },
            {
              id: 'pg-l14-s4',
              title: 'Проверь себя: индексы',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой индекс pgvector выбрать по умолчанию в 2025?',
                options: [
                  { id: 'a', text: 'B-tree' },
                  { id: 'b', text: 'ivfflat' },
                  { id: 'c', text: 'HNSW' },
                  { id: 'd', text: 'GIN' },
                ],
                correct: ['c'],
                explanation:
                  'HNSW — стандарт: быстрее поиск, лучше recall, можно строить на пустой таблице. Требует RAM (индекс в памяти). ivfflat — быстрее строится, но требует данных и настройки probes. B-tree/GIN не работают с векторами.',
              },
            },
            {
              id: 'pg-l14-s5',
              title: 'Практика: cosine similarity',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Под капотом `<=>` в pgvector — косинусное расстояние: `1 - cos(a, b)`. Cosine similarity = скалярное произведение / (|a| × |b|). Чем ближе к 1 — тем «похожее» векторы. Реализуем вручную — это база для понимания RAG.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'import math\n\n# Задача: реализовать cosine(a, b) — косинусное сходство двух векторов.\n# Формула: dot(a, b) / (|a| * |b|)\n# |v| = sqrt(sum(x*x for x in v))\n\ndef cosine(a, b):\n    pass\n\na = [1.0, 2.0, 3.0]\nb = [4.0, 5.0, 6.0]\nresult = cosine(a, b)\nprint(f"{result:.4f}")\n',
                    task: 'Реализуйте `cosine(a, b)` — косинусное сходство двух векторов. Формула: `dot(a, b) / (|a| * |b|)`, где `|v| = sqrt(sum(x²))`. Для примера выведите результат с точностью 4 знака.',
                    solution:
                      'import math\n\ndef cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    mag_a = math.sqrt(sum(x * x for x in a))\n    mag_b = math.sqrt(sum(y * y for y in b))\n    return dot / (mag_a * mag_b)\n\na = [1.0, 2.0, 3.0]\nb = [4.0, 5.0, 6.0]\nresult = cosine(a, b)\nprint(f"{result:.4f}")',
                    expected: { type: 'stdout', value: '0.9746' },
                    hint: 'dot = sum(x*y for x,y in zip(a,b)); mag = math.sqrt(sum(x*x for x in v)); dot/(mag_a*mag_b)',
                  },
                },
                {
                  type: 'note',
                  text: 'Для [1,2,3] и [4,5,6] cosine = 32 / (√14 × √77) ≈ 0.9746. Оба вектора «смотрят в одном направлении» (координаты растут пропорционально) — поэтому близко к 1. В RAG: cosine ≈ 1 означает «эмбеддинг документа почти совпадает с эмбеддингом вопроса» — это и есть кандидат на ответ.',
                },
                {
                  type: 'h3',
                  text: 'Косинус: расстояние, сходство и нормализация',
                },
                {
                  type: 'p',
                  text: 'pgvector возвращает расстояние, а не сходство: <=> = 1 − cos(a,b), диапазон от 0 (сонаправленные) до 2 (противоположные). Сходство получается как 1 − distance, и его удобно показывать пользователю. Скалярное произведение <#> возвращает отрицательное значение, чтобы ORDER BY по возрастанию соответствовал максимуму похожести; для нормализованных векторов скалярное произведение равно косинусу, и <#> работает быстрее. Косинус игнорирует длину вектора: [1,2] и [100,200] дадут сходство 1, хотя масштаб разный. Нулевой вектор делает норму нулевой, и косинус не определён — такие эмбеддинги нельзя индексировать и сравнивать. Для косинуса индекс должен быть создан с vector_cosine_ops, для L2 — с vector_l2_ops: оператор и операторный класс обязаны совпадать, иначе индекс не используется. Смешивать метрики в одном индексе нельзя — под каждую метрику нужен свой.',
                },
                {
                  type: 'table',
                  caption: 'Три метрики',
                  head: ['Оператор', 'Формула', 'Диапазон'],
                  rows: [
                    ['<=>', '1 − (a·b)/(|a||b|)', '0..2'],
                    ['<->', 'sqrt(sum((a-b)^2))', '0..∞'],
                    ['<#>', '−(a·b)', '−∞..∞'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Сходство и нормализация',
                  lang: 'sql',
                  code: 'SELECT 1 - (embedding <=> $1) AS cosine_similarity\nFROM documents\nORDER BY embedding <=> $1\nLIMIT 5;\n\n-- Нормализованный вектор: косинус = скалярное произведение\nSELECT embedding / sqrt(embedding <#> embedding) AS unit\nFROM documents LIMIT 1;',
                },
              ],
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m6 — Репликация, бэкапы, пулинг
    // ─────────────────────────────────────────────
    {
      id: 'pg-m6',
      title: 'Репликация, бэкапы, пулинг',
      lessons: [
        {
          id: 'pg-l15',
          title: 'Репликация: streaming и logical',
          minutes: 30,
          steps: [
            {
              id: 'pg-l15-s1',
              title: 'Streaming replication',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Streaming replication — физическая репликация: standby-сервер получает поток WAL от primary и применяет его. Standby — точная копия (байт-в-байт). Используется для отказоустойчивости (failover) и чтения (read replicas).',
                },
                {
                  type: 'mermaid',
                  caption: 'Primary → standby через WAL',
                  code: `graph LR
                    Client["Клиент (write)"] --> Primary[("Primary<br/>wal_level=replica")]
                    Primary -->|"WAL stream"| Standby1[("Standby 1<br/>(read-only)")]
                    Primary -->|"WAL stream"| Standby2[("Standby 2<br/>(read-only)")]
                    ReadClient["Клиент (read)"] -.-> Standby1
                    ReadClient -.-> Standby2`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Настройка primary',
                  code: `# postgresql.conf\nwal_level = replica\nmax_wal_senders = 10\nwal_keep_size = '1GB'\n\n# pg_hba.conf — разрешить standby\nhost replication replicator 10.0.0.0/24 md5\n\n# Создать пользователя\nCREATE USER replicator WITH REPLICATION ENCRYPTED PASSWORD 'secret';`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Настройка standby (pg_basebackup)',
                  code: `# На standby: скопировать базу с primary\npg_basebackup -h primary-ip -D /var/lib/postgresql/data \\\n  -U replicator -P -Xs -R\n\n# -R создаёт standby.signal и прописывает primary_conninfo\n# Standby автоматически начнёт применять WAL`,
                },
                {
                  type: 'h3',
                  text: 'walsender, walreceiver и слоты',
                },
                {
                  type: 'p',
                  text: 'На primary walsender читает WAL и отправляет его standby; на standby walreceiver пишет поток в pg_wal, а startup-процесс применяет записи. Hot standby разрешает читать с реплики, но не писать. pg_stat_replication показывает state, sent_lsn, write_lsn, flush_lsn, replay_lsn и лаги в секундах; разница между sent и replay — это отставание применения. Физический слот (pg_create_physical_replication_slot) не даёт primary удалить WAL, который ещё нужен реплике; без слота primary может переработать журнал и сломать реплику. Обратная сторона — слот удерживает WAL на диске: если standby умер, pg_wal растёт, пока не сработает max_slot_wal_keep_size. При промоушене timeline увеличивается, а старые реплики нужно перенаправлять на нового primary. Реплика — не бэкап: она повторяет ошибки (DELETE без WHERE) и не защищает от порчи данных. Для HA нужен менеджер отказоустойчивости (Patroni и т.п.), который промоутит реплику и перенастроит остальных. Без него failover делают руками, и split-brain почти гарантирован.',
                },
                {
                  type: 'table',
                  caption: 'Позиции и лаги',
                  head: ['Колонка', 'Смысл'],
                  rows: [
                    ['sent_lsn', 'Отправлено по сети'],
                    ['write_lsn', 'Записано в pg_wal реплики'],
                    ['flush_lsn', 'Сброшено на диск реплики'],
                    ['replay_lsn', 'Применено к данным'],
                    ['replay_lag', 'Отставание применения'],
                    ['sync_state', 'async / potential / sync'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Проверка репликации',
                  lang: 'sql',
                  code: 'SELECT pid, usename, application_name, state,\n       sent_lsn, replay_lsn,\n       pg_wal_lsn_diff(sent_lsn, replay_lsn) AS lag_bytes,\n       replay_lag\nFROM pg_stat_replication;\n\nSELECT slot_name, slot_type, active,\n       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained\nFROM pg_replication_slots;',
                },
              ],
            },
            {
              id: 'pg-l15-s2',
              title: 'Синхронная vs асинхронная',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Sync vs async',
                  head: ['Режим', 'Commit ждёт', 'Риск'],
                  rows: [
                    ['Async (дефолт)', 'Только локальный WAL', 'При падении primary — потеря последних транзакций'],
                    ['Sync', 'Подтверждения от standby', 'Медленнее (ждёт сеть), но 0 потерь данных'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Синхронная репликация',
                  code: `-- На primary:\nALTER SYSTEM SET synchronous_standby_names = 'standby1';\nSELECT pg_reload_conf();\n\n-- Commit ждёт, пока standby1 применит WAL\n-- Если standby1 недоступен — primary ЗАВИСНЕТ\n\n-- Компромисс: FIRST 1 (standby1, standby2) — ждать хотя бы один\nALTER SYSTEM SET synchronous_standby_names = 'FIRST 1 (standby1, standby2)';`,
                },
                {
                  type: 'note',
                  text: 'Синхронная репликация — «0 потерь при failover», но primary может зависнуть, если standby недоступен. Стандарт для финансов. Для остальных — async + PITR-бэкапы. На собеседовании: «sync vs async replication» — частый вопрос.',
                },
                {
                  type: 'h3',
                  text: 'Что именно ждёт COMMIT: synchronous_commit и кворум',
                },
                {
                  type: 'p',
                  text: 'synchronous_standby_names задаёт, кого primary считает синхронным, а synchronous_commit — на каком этапе репликации коммит можно подтверждать. Это две независимые ручки, и путают их чаще всего. При synchronous_standby_names = \'FIRST 1 (s1, s2)\' primary ждёт первый доступный standby по списку: если s1 жив, коммит подтверждается только после его ответа, даже когда s2 уже всё применил. Форма \'ANY 1 (s1, s2)\' (PostgreSQL 10+) ждёт любого из списка — отказоустойчивее по составу, но при двух узлах и потере сети коммит зависает так же, как FIRST. Число в ANY — кворум: при ANY 2 из трёх коммит переживёт отказ одного узла без остановки записи. Дальше synchronous_commit решает, чего ждать: remote_write — WAL записан в pg_wal реплики, но не обязательно сброшен на диск; on (он же remote_flush) — сброшен на диск реплики; remote_apply — применён к данным, то есть запрос на реплике уже видит изменения; local — только локальный fsync, без ожидания реплики; off — без ожидания fsync вообще. Чем строже уровень, тем больше лаг коммита: на кросс-региональной репликации remote_apply легко добавляет 50–100 мс к каждой записи, и это видно как рост времени COMMIT при неизменном времени самого UPDATE.',
                },
                {
                  type: 'code',
                  caption: 'Кворум и уровень ожидания',
                  lang: 'sql',
                  code: '-- кто сейчас считается синхронным\nSELECT application_name, state, sync_state, sync_priority,\n       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS replay_lag_bytes\nFROM pg_stat_replication\nORDER BY sync_priority;\n\n-- ждать подтверждения от любого из двух: переживаем отказ одного\nALTER SYSTEM SET synchronous_standby_names = \'ANY 1 (standby1, standby2)\';\nALTER SYSTEM SET synchronous_commit = \'remote_write\';\nSELECT pg_reload_conf();\n\n-- точечно на сессию: аналитической вставке реплика не нужна\nSET LOCAL synchronous_commit = local;',
                },
                {
                  type: 'table',
                  caption: 'sync_state в pg_stat_replication',
                  head: ['Значение', 'Что значит', 'Влияние на коммит'],
                  rows: [
                    ['sync', 'primary ждёт подтверждения именно от него', 'Коммит не завершится без его ответа'],
                    ['quorum', 'участник кворума ANY', 'Учитывается в счёте ANY N, но не поимённо'],
                    ['potential', 'синхронный кандидат', 'Станет sync, если текущий sync отвалится'],
                    ['async', 'вне кворума', 'Коммит не задерживает, только отчитывается о лаге'],
                  ],
                },
              ],
            },
            {
              id: 'pg-l15-s3',
              title: 'Logical replication',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Logical replication',
                  code: `-- На primary: wal_level = logical\nCREATE PUBLICATION my_pub FOR TABLE users, orders;\n\n-- На standby:\nCREATE SUBSCRIPTION my_sub\nCONNECTION 'host=primary-ip dbname=app user=replicator password=secret'\nPUBLICATION my_pub;\n\n-- Standby получает изменения таблиц users и orders`,
                },
                {
                  type: 'list',
                  items: [
                    'Logical — на уровне таблиц, а не всего кластера',
                    'Standby может быть другой версии PG (например, 16 → 17)',
                    'Standby может принимать запись (не read-only)',
                    'Используется для: миграции между версиями, CDC (Debezium), шардирования, аналитики',
                    'Slower, чем streaming — не для high-load HA',
                  ],
                },
                {
                  type: 'note',
                  text: 'Выбор: streaming — для HA и read replicas. Logical — для миграций, CDC, разных схем. Оба — через WAL, но с разным уровнем детализации. В 2025 logical replication стала стабильной и широко используется.',
                },
                {
                  type: 'h3',
                  text: 'Публикации, replica identity и то, что logical не переносит',
                },
                {
                  type: 'p',
                  text: 'Публикация — это не «вся база», а список таблиц (или FOR ALL TABLES). Внутри таблицы можно ограничить строки фильтром WHERE и колонки списком (PostgreSQL 15+). Перед CREATE PUBLICATION нужен wal_level = logical: параметр требует рестарта, поэтому его включают заранее, вместе с запасом max_replication_slots и max_wal_senders. Ключевая тонкость — replica identity: по умолчанию в WAL для UPDATE и DELETE попадает только первичный ключ, и таблица без PK просто не даст обновлять и удалять строки через подписку; REPLICA IDENTITY FULL пишет в WAL всю старую строку (дороже по объёму), NOTHING не пишет ничего. Начальная синхронизация — это COPY таблицы в снимке, и всё это время слот уже удерживает WAL: для таблицы на сотни гигабайт это часы, в течение которых подписчик отстаёт, а издатель копит журнал. Что не реплицируется: DDL (ALTER TABLE применяют руками с обеих сторон), последовательности (nextval на подписчике свой, при переключении на него будут коллизии), большие объекты. TRUNCATE реплицируется. Конфликт, например duplicate key на подписчике, останавливает apply-воркер: в свежих версиях есть disable_on_error, иначе подписку чинят вручную — выключают, находят строку, включают. Слот подписки так же удерживает WAL на издателе: если подписчик умер, pg_wal растёт, пока не сработает max_slot_wal_keep_size.',
                },
                {
                  type: 'code',
                  caption: 'Публикация с фильтром строк и списком колонок',
                  lang: 'sql',
                  code: '-- публикация: только оплаченные заказы, только нужные колонки\nCREATE PUBLICATION paid_orders\n  FOR TABLE orders (id, user_id, total, status) WHERE (status = \'paid\');\n\n-- у events нет PK: без replica identity UPDATE/DELETE через подписку упадут\nALTER TABLE events REPLICA IDENTITY USING INDEX events_id_key;\n\n-- на подписчике\nCREATE SUBSCRIPTION paid_orders_sub\n  CONNECTION \'host=pg-primary dbname=app user=replicator\'\n  PUBLICATION paid_orders\n  WITH (copy_data = true, create_slot = true);\n\n-- где отстал apply-воркер\nSELECT subname, pid, received_lsn, latest_end_lsn,\n       now() - last_msg_receipt_time AS apply_lag\nFROM pg_stat_subscription;',
                },
                {
                  type: 'note',
                  text: 'Проверка перед миграцией: SELECT * FROM pg_publication_tables; SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained FROM pg_replication_slots WHERE slot_type = \'logical\'; Если active = false, а restart_lsn старый, WAL копится, а подписка не работает. И помните: logical не заменяет HA-реплику — у него нет автоматического failover, он отстаёт сильнее и не переносит DDL.',
                },
              ],
            },
            {
              id: 'pg-l15-s4',
              title: 'Проверь себя: репликация',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о logical replication верны?',
                options: [
                  { id: 'a', text: 'Реплицирует отдельные таблицы, а не весь кластер' },
                  { id: 'b', text: 'Требует wal_level = logical' },
                  { id: 'c', text: 'Standby в logical replication всегда read-only' },
                  { id: 'd', text: 'Standby может быть другой версии PostgreSQL' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Logical — по таблицам, требует wal_level=logical, позволяет standby другой версии (и даже запись). Streaming — весь кластер, standby read-only, та же версия. Для HA — streaming, для миграций/CDC — logical.',
              },
            },
            {
              id: 'pg-l15-s5',
              title: 'Проверь себя: sync',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт, если synchronous_standby_names задан, а standby недоступен?',
                options: [
                  { id: 'a', text: 'Репликация автоматически переключится на async' },
                  { id: 'b', text: 'Commit на primary будет ждать (primary «зависнет»)' },
                  { id: 'c', text: 'Standby автоматически перезапустится' },
                  { id: 'd', text: 'Ничего' },
                ],
                correct: ['b'],
                explanation:
                  'Синхронная репликация ждёт подтверждения от standby. Если standby упал — commit не может завершиться, primary «зависает» на записи. Решение: FIRST 1 (a,b) — ждать хотя бы один, или переключиться в async при инциденте.',
              },
            },
          ],
        },
        {
          id: 'pg-l16',
          title: 'Бэкапы: pg_dump, PITR, pgBackRest',
          minutes: 30,
          steps: [
            {
              id: 'pg-l16-s1',
              title: 'Логический бэкап: pg_dump',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'pg_dump',
                  code: '# Одна база\npg_dump -h localhost -U postgres -d mydb -Fc -f mydb.dump\n\n# -Fc — custom format (сжатый, восстанавливается параллельно)\n# -Fd — directory format (параллельный дамп)\n\n# Восстановление\npg_restore -h localhost -U postgres -d mydb_new -Fc mydb.dump -j 4\n\n# SQL-дамп (текстовый)\npg_dump -h localhost -U postgres mydb > mydb.sql\npsql -h localhost -U postgres mydb_new < mydb.sql',
                },
                {
                  type: 'list',
                  items: [
                    'pg_dump — логический бэкап (SQL-команды, а не файлы)',
                    'Восстанавливается на другую версию PG, другую ОС',
                    'Не даёт point-in-time recovery',
                    'Медленный для больших БД (>100 GB)',
                    'Для регулярных бэкапов — cron + pg_dump в S3',
                  ],
                },
                {
                  type: 'note',
                  text: 'pg_dump — не для HA и не для PITR. Это «снимок» на момент дампа. Если нужно «откатиться на 3 часа назад» — нужен PITR (следующий шаг). pg_dump хорош для небольших БД и миграций между версиями.',
                },
                {
                  type: 'h3',
                  text: 'Снимок, блокировки и цена долгого дампа',
                },
                {
                  type: 'p',
                  text: 'pg_dump не копирует файлы, а выполняет SELECT-ы в одном снимке (repeatable read, экспортированный snapshot), поэтому дамп консистентен, даже когда writers продолжают работать. Блокировка мягкая — ACCESS SHARE: она не мешает INSERT/UPDATE/DELETE, но конфликтует с ACCESS EXCLUSIVE, то есть ALTER TABLE или DROP в момент дампа подождут, а DDL, взятый раньше, задержит старт дампа. Главная опасность — не блокировка, а длинный снимок: пока pg_dump жив, держится xmin, autovacuum не может убрать мёртвые версии, и таблицы пухнут. На большой OLTP-базе дамп в час пик — это часы удержания старого снимка, риск wraparound и раздувание, а не «просто бэкап». Практика: снимать дамп с реплики (версия pg_dump должна быть не старше версии сервера), ограничивать объём через --schema или --table, а для параллельности использовать -Fd с -j: custom-формат -Fc пишется одним потоком, directory — несколькими. Восстановление кастомного или directory-архива идёт через pg_restore, и только эти форматы умеют -j.',
                },
                {
                  type: 'table',
                  caption: 'Форматы вывода pg_dump',
                  head: ['Формат', 'Что получается', 'Параллельность', 'Когда использовать'],
                  rows: [
                    ['plain (по умолчанию)', 'SQL-текст, подаётся в psql', 'Нет', 'Малые БД, миграции, просмотр глазами'],
                    ['custom (-Fc)', 'Сжатый архив для pg_restore', 'Только восстановление -j', 'Стандарт для регулярных логических бэкапов'],
                    ['directory (-Fd)', 'Каталог с отдельными файлами', 'И дамп -j, и restore -j', 'Большие БД, когда важна скорость'],
                    ['tar (-Ft)', 'Один tar-файл', 'Нет', 'Совместимость со старыми скриптами'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Параллельный дамп и восстановление',
                  lang: 'bash',
                  code: '# параллельный дамп каталога\npg_dump -Fd -j 8 -f /backup/mydb.dir mydb\n\n# роли и tablespace в дамп базы не входят\npg_dumpall --globals-only -f /backup/globals.sql\n\n# что внутри архива и выборочное восстановление\npg_restore -l /backup/mydb.dir | head -40\npg_restore -d mydb_stage -j 4 --no-owner /backup/mydb.dir\n\n# статистика обязательна: без неё первые запросы получат плохие планы\npsql -d mydb_stage -c \'ANALYZE;\'',
                },
              ],
            },
            {
              id: 'pg-l16-s2',
              title: 'PITR: point-in-time recovery',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'PITR: base backup + WAL → откат на момент',
                  code: 'graph LR\n  BB["pg_basebackup<br/>(воскресенье 00:00)"] --> Restore["Восстановление"]\n  WAL["WAL-архив<br/>(каждые 16 MB)"] --> Restore\n  Restore -->|"replay до 14:35"| Point["Состояние<br/>на 14:35"]\n  Point -.->|"откат"| Before["До ошибочного<br/>DELETE в 14:30"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Настройка WAL archiving',
                  code: '# postgresql.conf\nwal_level = replica\narchive_mode = on\narchive_command = \'aws s3 cp %p s3://my-pg-wal/%f\'\n\n# pg_basebackup — раз в день\npg_basebackup -h localhost -D /backup/base-$(date +%F) -Ft -z -P\n\n# WAL-файлы автоматически уходят в S3',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Восстановление на момент',
                  code: '# 1. Восстановить base backup\n# 2. В postgresql.conf:\nrestore_command = \'aws s3 cp s3://my-pg-wal/%f %p\'\nrecovery_target_time = \'2025-01-15 14:30:00\'\n\n# 3. Создать recovery.signal\ntouch $PGDATA/recovery.signal\n\n# 4. Стартовать PostgreSQL — он применит WAL до 14:30 и остановится\npg_ctl start',
                },
                {
                  type: 'note',
                  text: 'PITR — единственный способ «откатиться на 5 минут назад». Основа — base backup + WAL-архив. В продакшене — pgBackRest или Barman: автоматизируют всё (base, WAL, retention, проверка восстановления). Ручной PITR — только в учебных целях.',
                },
                {
                  type: 'h3',
                  text: 'recovery_target, timeline и что делать после восстановления',
                },
                {
                  type: 'p',
                  text: 'PITR — это base backup, развёрнутый в пустой каталог, плюс WAL из архива, применённый до выбранной точки. Точку задают recovery_target_time (по времени коммита), recovery_target_lsn (точное смещение — самый воспроизводимый вариант для runbook), recovery_target_xid, recovery_target_name (имя, созданное заранее через pg_create_restore_point) или recovery_target_immediate (первый консистентный момент). recovery_target_inclusive = on включает саму точку, recovery_target_action решает, что будет по достижении: pause (по умолчанию с PostgreSQL 12 — можно посмотреть данные, вызвать pg_wal_replay_resume(), затем pg_promote()), promote (сразу открыть на запись) или shutdown. Восстановление всегда идёт по истории timeline: каждый восстановленный кластер открывается на новой линии, а файл истории <tli>.history связывает её с предыдущей. Если восстанавливаетесь с копии, снятой на старом timeline, а архив уже содержит более новые, нужен recovery_target_timeline = \'latest\', иначе PostgreSQL остановится на конце своей линии. И ещё: WAL должен быть именно из архива — файлы, оставшиеся в pg_wal после краха, могут быть неполными. Для архивации со standby нужен archive_mode = always.',
                },
                {
                  type: 'table',
                  caption: 'Чем задать точку восстановления',
                  head: ['Параметр', 'Точка', 'Когда выбирать'],
                  rows: [
                    ['recovery_target_time', 'Момент коммита', '«Откат на 14:30», требует синхронизированных часов'],
                    ['recovery_target_lsn', 'Точное смещение в WAL', 'Runbook и повторяемые учения: не зависит от часов'],
                    ['recovery_target_xid', 'Номер транзакции', 'Известен виновник, но неизвестен LSN'],
                    ['recovery_target_name', 'Именованная точка', 'Маркер перед релизом или миграцией'],
                    ['recovery_target_immediate', 'Первый консистентный момент', 'Проверка, что бэкап вообще разворачивается'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'postgresql.conf и старт восстановления',
                  lang: 'text',
                  code: 'restore_command = \'pgbackrest --stanza=main archive-get %f %p\'\nrecovery_target_time = \'2026-11-02 14:30:00+03\'\nrecovery_target_inclusive = on\nrecovery_target_action = \'promote\'\nrecovery_target_timeline = \'latest\'\n\n# recovery.signal создаётся в PGDATA, после старта следим за прогрессом\ntouch $PGDATA/recovery.signal\npg_ctl -D $PGDATA start\npsql -c \'SELECT pg_is_in_recovery(), pg_last_wal_replay_lsn();\'',
                },
              ],
            },
            {
              id: 'pg-l16-s3',
              title: 'pgBackRest и Barman',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Инструменты бэкапов',
                  head: ['Инструмент', 'Плюсы', 'Минусы'],
                  rows: [
                    ['pg_dump', 'Простой, переносимый', 'Нет PITR, медленный на больших'],
                    ['pgBackRest', 'PITR, инкременты, параллельность, проверка', 'Кривая обучения'],
                    ['Barman', 'PITR, retention, облака', 'Свой сервис'],
                    ['WAL-G', 'Простой, S3-нативный', 'Меньше фич, чем pgBackRest'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'pgBackRest: типичный workflow',
                  code: '# pgbackrest.conf\n[global]\nrepo1-path=/var/lib/pgbackrest\nrepo1-retention-full=4\n\n[mycluster]\npg1-path=/var/lib/postgresql/data\n\n# Full backup раз в неделю\npgbackrest --stanza=mycluster --type=full backup\n\n# Инкремент каждый день\npgbackrest --stanza=mycluster --type=incr backup\n\n# Проверить восстановление (обязательно!)\npgbackrest --stanza=mycluster --type=time \\\n  --target=\'2025-01-15 14:30:00\' restore',
                },
                {
                  type: 'note',
                  text: 'Правило: «бэкап не существует, пока вы не восстановили его». Раз в месяц — тестовое восстановление на отдельный сервер. Иначе в момент инцидента выяснится, что бэкап битый, а WAL не архивировался 3 дня.',
                },
                {
                  type: 'h3',
                  text: 'Дифференциальные бэкапы, репозиторий и проверка вместо надежды',
                },
                {
                  type: 'p',
                  text: 'pgBackRest строит цепочку: full (вся база), differential (всё, что изменилось с последнего full), incremental (с последнего бэкапа любого типа). Восстановление всегда разворачивает full, а затем нужные diff и incr по порядку — поэтому «инкремент каждый час» дешевле по диску, но цепочка длиннее, и потеря любого звена ломает восстановление. Целостность держится на блочных контрольных суммах: при restore страницы сверяются, и битый бэкап падает сразу, а не через полгода. Архив WAL уходит через archive_command = \'pgbackrest --stanza=main archive-push %p\', а archive-get используется как restore_command; для нагрузки есть асинхронный режим archive-async. Ключевые операции: stanza-create после инициализации кластера, check перед каждым бэкапом (конфиг и работа архива), verify (перечитывает репозиторий и сверяет checksums), info (размеры, сроки хранения, статус архива). Retention задаётся числом full-бэкапов и отдельно глубиной архива WAL; для S3 указываются repo1-type = s3 и bucket, шифрование — repo1-cipher-type. Бэкап можно снимать со standby (backup-standby), чтобы не грузить primary, но тогда standby обязан получать WAL и иметь доступ к репозиторию. Железное правило: раз в месяц restore на отдельный инстанс и сверка контрольных сумм таблиц, иначе «успешный backup» остаётся обещанием.',
                },
                {
                  type: 'mermaid',
                  caption: 'Цепочка бэкапов и точка восстановления',
                  code: 'graph LR\n  F["full: воскресенье"] --> D1["diff: среда"]\n  F --> I1["incr: понедельник"]\n  I1 --> I2["incr: вторник"]\n  D1 --> I3["incr: четверг"]\n  F --> R["restore --type=time"]\n  I3 --> R\n  W["архив WAL"] -.-> R\n  R --> P["новый timeline"]',
                },
                {
                  type: 'code',
                  caption: 'pgBackRest: цикл обслуживания',
                  lang: 'bash',
                  code: 'pgbackrest --stanza=main stanza-create\npgbackrest --stanza=main check\npgbackrest --stanza=main --type=full --process-max=4 backup\npgbackrest --stanza=main --type=incr backup\npgbackrest --stanza=main verify\npgbackrest --stanza=main info --output=json\n\n# восстановление на момент в отдельный каталог\npgbackrest --stanza=main --type=time --target=\'2026-11-02 14:30:00+03\' --target-action=promote --pg1-path=/var/lib/postgresql/restore restore',
                },
              ],
            },
            {
              id: 'pg-l16-s4',
              title: 'Проверь себя: бэкапы',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что нужно для point-in-time recovery (PITR)?',
                options: [
                  { id: 'a', text: 'Только pg_dump' },
                  { id: 'b', text: 'Base backup + архив WAL + recovery_target_time' },
                  { id: 'c', text: 'Только streaming replication' },
                  { id: 'd', text: 'VACUUM FULL' },
                ],
                correct: ['b'],
                explanation:
                  'PITR = base backup + WAL archive. Восстанавливаем базу, потом применяем WAL до нужного момента. Без WAL-архива — только состояние на момент base backup (потеря часов/дней). pgBackRest/Barman автоматизируют это.',
              },
            },
            {
              id: 'pg-l16-s5',
              title: 'Практика: сколько WAL накопится за сутки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'PITR работает, только если WAL-файлы успевают архивироваться в S3/на диск. Если объём WAL больше пропускной способности архива или свободного места — PITR невозможен (PostgreSQL остановится, когда pg_wal заполнит диск). Реальная задача: прикинуть объём WAL за сутки.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'wal_mb_per_min = 120   # средний объём WAL\nhours = 24\n\n# Задача: посчитать, сколько GB WAL накопится за сутки.\n# Формула: wal_mb_per_min * 60 * hours / 1024\n# Формат: два знака после точки\n\ntotal_gb = None  # TODO\nprint(f"{total_gb:.2f} GB")\n',
                    task: 'Посчитайте, сколько GB WAL накопится за сутки: 120 MB/min × 60 × 24 / 1024. Выведите с точностью до 2 знаков.',
                    solution:
                      'wal_mb_per_min = 120\nhours = 24\n\ntotal_gb = wal_mb_per_min * 60 * hours / 1024\nprint(f"{total_gb:.2f} GB")',
                    expected: { type: 'stdout', value: '168.75 GB' },
                    hint: 'total_gb = wal_mb_per_min * 60 * hours / 1024; print(f"{total_gb:.2f} GB")',
                  },
                },
                {
                  type: 'note',
                  text: '168 GB/сутки — это 5 TB/месяц. Если бэкап-бакет на 1 TB — PITR поедет через неделю. Именно поэтому на проде: retention (сколько хранить), сжатие WAL (wal_compression), инкрементальные base backup (pgBackRest), мониторинг размера pg_wal. «Бэкап настроен» — это не «pg_dump раз в день», это «PITR с проверкой восстановления».',
                },
                {
                  type: 'h3',
                  text: 'Из чего складывается суточный WAL',
                },
                {
                  type: 'p',
                  text: 'Цифра «120 MB/мин» из практики — не константа, а сумма четырёх слагаемых. Первое — сами изменения строк: UPDATE, меняющий одну колонку, пишет новую версию целиком плюс записи во все индексы. Второе — full_page_writes: после каждого checkpoint первое изменение страницы пишет её полностью (до 8 KB), поэтому слишком частый checkpoint увеличивает WAL иногда вдвое, а wal_compression = pglz, zstd или lz4 сжимает эти образы. Третье — служебная работа: VACUUM, сборка индексов, COPY, массовые DELETE. Четвёртое — WAL, удерживаемый слотом или wal_keep_size: он не «новый», но занимает диск и обязан уезжать в архив. Точные цифры даёт pg_stat_wal: wal_records, wal_fpws, wal_bytes — сбросьте статистику в начале окна измерений и смотрите накопленное за сутки. Дальше проверяется пропускная способность архива: pg_stat_archiver показывает archived_count, failed_count и отставание pg_wal_lsn_diff(pg_current_wal_lsn(), last_archived_wal). Если архив не успевает, pg_wal растёт независимо от max_wal_size, потому что max_wal_size ограничивает только момент checkpoint, а не удержание журнала слотом или архивом.',
                },
                {
                  type: 'table',
                  caption: 'Слагаемые объёма и способы их уменьшить',
                  head: ['Источник объёма', 'Что делать'],
                  rows: [
                    ['Массовые UPDATE', 'Батчи по 10–50 тыс. строк, fillfactor под HOT-обновления'],
                    ['Полные образы страниц', 'Checkpoint раз в 15–30 минут вместо минуты, wal_compression = zstd'],
                    ['Сборка индексов и COPY', 'maintenance_work_mem, загрузка до создания индексов, unlogged для промежуточных таблиц'],
                    ['Слоты репликации', 'max_slot_wal_keep_size, алерт на restart_lsn старше N ГБ'],
                    ['Архив WAL', 'pgBackRest archive-async, сжатие, параллельные процессы'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Арифметика ёмкости: 168 GB в сутки — это около 5 TB в месяц только WAL. При хранении 14 дней нужно 2.4 TB под архив, плюс запас на pg_wal (10–20% диска) и на стенд для проверки восстановления. Считайте не средний, а пиковый час: bulk-загрузка, REINDEX или первичная синхронизация подписки дают всплеск в разы, и именно он переполняет бакет в три часа ночи.',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l17',
          title: 'PgBouncer и пулинг соединений',
          minutes: 25,
          steps: [
            {
              id: 'pg-l17-s1',
              title: 'Зачем PgBouncer',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'PostgreSQL — процесс-на-соединение. 500 соединений = 500 процессов × 10 MB = 5 GB RAM + конкуренция за CPU. PgBouncer — лёгкий прокси: держит сотни клиентских соединений и десятки реальных к PostgreSQL, переиспользуя их.',
                },
                {
                  type: 'mermaid',
                  caption: 'PgBouncer: 500 клиентов → 20 соединений к PG',
                  code: 'graph LR\n  C1["Клиент 1"] --> PB["PgBouncer<br/>(порт 6432)"]\n  C2["Клиент 2"] --> PB\n  C3["..."] --> PB\n  C500["Клиент 500"] --> PB\n  PB -->|"20 соединений"| PG[("PostgreSQL<br/>max_connections=100")]',
                },
                {
                  type: 'table',
                  caption: 'Режимы пулинга',
                  head: ['Режим', 'Что переиспользует', 'Когда'],
                  rows: [
                    ['session', 'Соединение на всю сессию клиента', 'Осторожно: почти не экономит'],
                    ['transaction', 'Соединение на транзакцию', 'Стандарт для веба/API'],
                    ['statement', 'Соединение на запрос', 'Редко (multi-statement не работает)'],
                  ],
                },
                {
                  type: 'note',
                  text: 'transaction — стандарт. Клиент взял соединение → начал транзакцию → закоммитил → вернул в пул. Между транзакциями соединение свободно. Но: prepared statements (с PG 14+ работают), advisory locks, LISTEN — не дружат с transaction. Учитывайте.',
                },
                {
                  type: 'h3',
                  text: 'Почему соединение дороже, чем кажется',
                },
                {
                  type: 'p',
                  text: 'PostgreSQL обслуживает каждое соединение отдельным процессом: fork на подключение, своя память (несколько мегабайт плюс кэши каталога), свой snapshot. Проблема не только в RAM: сотни бэкендов конкурируют за ProcArrayLock и менеджер блокировок, чаще переключают контекст и вымывают кэши CPU. На 32 ядрах max_connections = 500 — это не запас, а деградация throughput при том, что реально работают десятки процессов. Плюс connection storm: после деплоя сотня pod-ов одновременно открывает по десять соединений, каждое проходит TCP, TLS и аутентификацию (SCRAM — несколько итераций хеширования), и база получает пик fork-ов вместо полезной работы. PgBouncer решает это мультиплексированием на уровне протокола: один процесс в epoll-цикле держит тысячи клиентских сокетов, разбирает только границы сообщений (кроме prepared statements) и выдаёт клиенту серверное соединение из пула на время транзакции. Цена — лишний сетевой хоп в десятые доли миллисекунды и новая точка отказа, которую ставят в HA-пару. Второй эффект важнее первого: при пуле в 20–30 серверных соединений PostgreSQL перестаёт тратить время на переключение между сотнями процессов и лучше использует кэш, поэтому p99 часто падает, а не растёт.',
                },
                {
                  type: 'table',
                  caption: 'Где держать пул',
                  head: ['Слой', 'Что даёт', 'Ограничение'],
                  rows: [
                    ['Пул в приложении (HikariCP, pgxpool)', 'Дешёвое переиспользование внутри процесса', 'Свой лимит на каждый pod, суммарно всё равно много'],
                    ['PgBouncer, transaction mode', '20–50 серверных соединений на тысячи клиентов', 'Не работают сессионные фичи'],
                    ['PgBouncer, session mode', 'Прозрачно для любых фич', 'Почти не экономит соединения'],
                    ['Pgpool-II', 'Балансировка чтения, failover', 'Тяжелее и сложнее в эксплуатации'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Две типичные ошибки: оставить max_connections = 500 «на всякий случай» — это обесценивает PgBouncer, и включить transaction mode, не проверив, что приложение не использует SET, advisory locks и LISTEN. Проверять надо нагрузочным тестом на staging, а не чтением кода: ORM и драйверы любят неочевидные сессионные вызовы вроде SET TIME ZONE или подготовки statement-ов на старте.',
                },
              ],
            },
            {
              id: 'pg-l17-s2',
              title: 'Настройка и мониторинг',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'ini',
                  caption: 'pgbouncer.ini',
                  code: '[databases]\nmyapp = host=postgres port=5432 dbname=myapp\n\n[pgbouncer]\nlisten_port = 6432\npool_mode = transaction\nmax_client_conn = 1000\n\ndefault_pool_size = 20          ; соединений к PG на пару (user, db)\nmin_pool_size = 5\nreserve_pool_size = 5\nreserve_pool_timeout = 3\n\nserver_idle_timeout = 600\nquery_wait_timeout = 120',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Мониторинг через admin-консоль PgBouncer',
                  code: '-- Подключиться: psql -p 6432 -U pgbouncer pgbouncer\nSHOW POOLS;       -- клиенты, серверы, ожидания\nSHOW STATS;       -- запросы, время\nSHOW CLIENTS;     -- кто подключён\nSHOW SERVERS;     -- соединения к PG\nSHOW CONFIG;      -- текущий конфиг',
                },
                {
                  type: 'note',
                  text: 'Ошибка новичков: поставить PgBouncer в transaction mode, а приложение использует advisory locks или LISTEN/NOTIFY — сломается. В session mode они работают, но пулинг почти не экономит. Тестируйте режим на staging.',
                },
                {
                  type: 'h3',
                  text: 'SHOW POOLS: читаем цифры, а не гадаем',
                },
                {
                  type: 'p',
                  text: 'Конфиг PgBouncer делится на [databases] (куда проксировать) и [pgbouncer] (как). Аутентификация: userlist.txt с верификаторами или открытыми паролями, либо auth_query — запрос к PostgreSQL за хешем роли; второй вариант удобнее, когда ролей много и пароли не хочется дублировать. admin_users и stats_users дают доступ к консоли, stats_period задаёт окно агрегации для SHOW STATS. Главный экран — SHOW POOLS: cl_active (клиенты с выделенным соединением), cl_waiting (очередь — здесь и болит), sv_active (серверные соединения в работе), sv_idle (свободные), maxwait и maxwait_us (сколько ждёт самый старый клиент). Если cl_waiting > 0 и maxwait растёт, причина одна из двух: пул меньше конкурентности либо пул занят долгими транзакциями — один медленный запрос держит соединение, и остальные стоят. SHOW STATS добавляет avg_query_time и avg_wait_time: рост wait при стабильном query — нехватка пула, рост query — проблема уже в самой БД. query_wait_timeout обрывает клиента, не дождавшегося слота (лучше явная ошибка, чем зависший HTTP-запрос); server_idle_timeout закрывает лишние серверные соединения; reserve_pool_size выдаёт дополнительные соединения, если очередь держится дольше reserve_pool_timeout. Для prepared statements в transaction mode нужен max_prepared_statements > 0, иначе PgBouncer не сможет их отслеживать и клиент получит ошибку.',
                },
                {
                  type: 'table',
                  caption: 'Что означает каждая колонка SHOW POOLS',
                  head: ['Поле', 'Смысл', 'Как читать'],
                  rows: [
                    ['cl_waiting', 'Клиенты в очереди за соединением', 'Стабильно больше нуля — пул мал или транзакции долгие'],
                    ['maxwait, maxwait_us', 'Ожидание самого старого клиента', 'Секунды ожидания напрямую становятся latency API'],
                    ['sv_active', 'Серверные соединения в работе', 'Близко к pool_size — очередь неизбежна'],
                    ['sv_idle', 'Свободные серверные соединения', 'Много idle при очереди — смотрите разбивку по парам user/db'],
                    ['avg_wait_time', 'Среднее ожидание слота (SHOW STATS)', 'Растёт — увеличивайте пул или ускоряйте запросы'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Админ-консоль PgBouncer',
                  lang: 'bash',
                  code: 'psql -h 127.0.0.1 -p 6432 -U admin pgbouncer\nSHOW POOLS;\nSHOW STATS;\nSHOW SERVERS;\nSHOW CLIENTS;\nSHOW CONFIG;\nRELOAD;                 -- перечитать конфиг без разрыва соединений\nPAUSE myapp;            -- перестать выдавать новые соединения\nRESUME myapp;',
                },
              ],
            },
            {
              id: 'pg-l17-s3',
              title: 'Проверь себя: PgBouncer',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой режим пулинга PgBouncer стандартен для веб/API?',
                options: [
                  { id: 'a', text: 'session' },
                  { id: 'b', text: 'transaction' },
                  { id: 'c', text: 'statement' },
                  { id: 'd', text: 'connection' },
                ],
                correct: ['b'],
                explanation:
                  'transaction — «соединение на транзакцию»: клиент взял, закоммитил, вернул. Максимальная экономия. session почти не экономит. statement ломает multi-statement. Стандарт — transaction.',
              },
            },
            {
              id: 'pg-l17-s4',
              title: 'Проверь себя: ограничения',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что НЕ работает (или работает плохо) в transaction mode PgBouncer?',
                options: [
                  { id: 'a', text: 'LISTEN/NOTIFY' },
                  { id: 'b', text: 'Advisory locks через сессии' },
                  { id: 'c', text: 'Обычные SELECT/INSERT/UPDATE' },
                  { id: 'd', text: 'Временные таблицы (если живут между транзакциями)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'В transaction mode клиентские транзакции могут попадать на разные серверные соединения. LISTEN/NOTIFY, session-level advisory locks, временные таблицы между транзакциями — не работают. Обычные запросы — работают отлично. Prepared statements — с PG 14+ работают.',
              },
            },
            {
              id: 'pg-l17-s5',
              title: 'Практика: сколько реальных соединений к PG',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Главная формула PgBouncer: `default_pool_size` — сколько реальных соединений к PostgreSQL на каждую пару (user, db). При 1000 клиентах и default_pool_size=20 — к PG пойдёт максимум 20, а не 1000. Реальная задача: посчитать, влезет ли это в `max_connections`.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'clients = 1000           # клиентов в PgBouncer\npool_size = 20           # default_pool_size (соединений к PG)\nadmin_conns = 10         # админские + репликация + мониторинг\nmax_connections = 100    # настройка PostgreSQL\n\n# Задача: посчитать, сколько реальных соединений к PG нужно.\n# Формула: pool_size + admin_conns\n# Вывести: "<нужно> соединений, max_connections=<лимит>, влезает: <да/нет>"\n# да — если нужно <= max_connections, иначе "нет"\n\nneeded = None  # TODO\nfits = None    # TODO (bool)\nprint(f"{needed} соединений, max_connections={max_connections}, влезает: {\'да\' if fits else \'нет\'}")\n',
                    task: 'Посчитайте `needed = pool_size + admin_conns` и `fits = needed <= max_connections`. Выведите в указанном формате.',
                    solution:
                      'clients = 1000\npool_size = 20\nadmin_conns = 10\nmax_connections = 100\n\nneeded = pool_size + admin_conns\nfits = needed <= max_connections\nprint(f"{needed} соединений, max_connections={max_connections}, влезает: {\'да\' if fits else \'нет\'}")',
                    expected: { type: 'stdout', value: '30 соединений, max_connections=100, влезает: да' },
                    hint: 'needed = pool_size + admin_conns; fits = needed <= max_connections',
                  },
                },
                {
                  type: 'note',
                  text: '30 реальных соединений вместо 1000 — вот главная ценность PgBouncer. 30 × 10 MB = 300 MB RAM вместо 10 GB. `max_connections=100` хватает с запасом. Правило: держите `default_pool_size` маленьким (20–30) и измеряйте latency — если запросы стоят в `SHOW POOLS` (cl_waiting > 0), увеличивайте пул. Не «на всякий случай 200».',
                },
                {
                  type: 'h3',
                  text: 'Пул-сайзинг: считаем пары, а не клиентов',
                },
                {
                  type: 'p',
                  text: 'default_pool_size — это лимит на каждую пару (user, database), а не на весь PgBouncer. Поэтому итоговая нагрузка на PostgreSQL считается так: число пар умножить на размер пула плюс резерв. Десять сервисов, каждый со своей ролью и базой, при default_pool_size = 20 дают 200 серверных соединений, даже если клиентов миллион. Второе число — конкурентность, а не пропускная способность: по закону Литтла L = λ × W, то есть при 500 RPS и p95 запроса 5 мс одновременно в работе около 2.5 запросов, и пул в 10–15 закрывает это с запасом. Увеличение пула сверх числа ядер не ускоряет базу: PostgreSQL выполняет запросы параллельно только в пределах max_worker_processes и параллельных планов, а лишние активные сессии конкурируют за CPU и блокировки. Когда пул меньше конкурентности, время ожидания растёт нелинейно (как в любой системе массового обслуживания): сначала cl_waiting незаметен, потом latency API взлетает в разы при том же throughput.',
                },
                {
                  type: 'table',
                  caption: 'Бюджет max_connections',
                  head: ['Потребитель', 'Сколько', 'Зачем'],
                  rows: [
                    ['Пулы приложения', 'sum(default_pool_size по парам)', 'Основная рабочая нагрузка'],
                    ['Резервные пулы', 'reserve_pool_size', 'Пики, когда очередь держится дольше таймаута'],
                    ['autovacuum', '3 (по умолчанию)', 'Фоновые рабочие процессы обязаны подключаться'],
                    ['walsender', 'по числу реплик + 1', 'Физическая и логическая репликация'],
                    ['superuser_reserved_connections', '3', 'Аварийный вход, когда пул занят целиком'],
                    ['Мониторинг и миграции', '2–3', 'Экспортёры метрик, DDL-джобы'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Формула на салфетке: pool_size ≈ пиковый RPS × p95 запроса в секундах × 1.5. Для 500 RPS и 5 мс это 4–6, а не 100. Если после увеличения пула avg_wait_time не падает, а latency БД растёт, вы упёрлись в CPU или диск — дальше помогают индексы, кэш и реплики для чтения, а не новые соединения.',
                },
              ],
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m7 — Безопасность и PL/pgSQL
    // ─────────────────────────────────────────────
    {
      id: 'pg-m7',
      title: 'Безопасность и PL/pgSQL',
      lessons: [
        {
          id: 'pg-l18',
          title: 'Роли, GRANT, Row-Level Security',
          minutes: 30,
          steps: [
            {
              id: 'pg-l18-s1',
              title: 'Роли и привилегии',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Создание ролей',
                  code: '-- Роль-пользователь (с логином)\nCREATE ROLE app_user LOGIN PASSWORD \'secret\';\n\n-- Роль-группа (без логина, для прав)\nCREATE ROLE app_read;\nCREATE ROLE app_write;\n\n-- Выдать права\nGRANT CONNECT ON DATABASE myapp TO app_user;\nGRANT USAGE ON SCHEMA public TO app_read, app_write;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO app_read;\nGRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_write;\nGRANT app_read, app_write TO app_user;\n\n-- Права на будущие таблицы\nALTER DEFAULT PRIVILEGES IN SCHEMA public\nGRANT SELECT ON TABLES TO app_read;',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'pg_hba.conf: кто откуда и как',
                  code: '# TYPE  DATABASE  USER      ADDRESS        METHOD\nlocal   all       postgres                 peer\nhost    all       app_user  10.0.0.0/24    scram-sha-256\nhost    replication replicator 10.0.0.0/24 md5\nhost    all       all       0.0.0.0/0      reject',
                },
                {
                  type: 'note',
                  text: 'Принцип наименьших привилегий: app_user получает ровно то, что нужно. Не «всё и superuser». Отдельные роли для миграций (DDL), для приложения (DML), для аналитики (только SELECT). Никогда не используйте postgres/superuser в приложении.',
                },
                {
                  type: 'h3',
                  text: 'Наследование, владение и права на будущее',
                },
                {
                  type: 'p',
                  text: 'Роль в PostgreSQL — одновременно и пользователь, и группа: отличаются только атрибутом LOGIN. По умолчанию членство наследуется (INHERIT), и выданные группе права работают без SET ROLE; NOINHERIT заставляет переключаться явно, что удобно для привилегированных ролей, которые не должны действовать «по умолчанию». Владелец объекта имеет все права неявно, и его нельзя ограничить через GRANT — поэтому приложение не должно владеть таблицами: владеет миграционная роль, а приложению выдаются права. ALTER DEFAULT PRIVILEGES действует на объекты, которые создаст конкретная роль (FOR ROLE), и это частая причина «на staging права есть, на проде нет». Ещё ловушки: sequence требует USAGE или SELECT для INSERT в serial/identity; EXECUTE на функциях по умолчанию выдан PUBLIC, поэтому REVOKE EXECUTE — обязательный шаг; для чтения таблиц нужен USAGE на схему, а не только SELECT на таблицу. pg_hba.conf читается сверху вниз до первого совпадения, так что строка reject в конце имеет смысл только при отсутствии широких разрешающих строк выше. При удалении роли сначала REASSIGN OWNED, затем DROP OWNED — иначе останутся объекты, которыми некому владеть.',
                },
                {
                  type: 'table',
                  caption: 'Права, которые забывают выдать',
                  head: ['Объект', 'Право', 'Симптом'],
                  rows: [
                    ['DATABASE', 'CONNECT, TEMP', 'Подключились, но не видят таблиц'],
                    ['SCHEMA', 'USAGE, CREATE', 'SELECT по таблице падает с permission denied'],
                    ['TABLE', 'SELECT, INSERT, UPDATE, DELETE, REFERENCES, TRIGGER', 'FK или триггер не создаётся'],
                    ['SEQUENCE', 'USAGE, SELECT', 'INSERT в таблицу с identity падает'],
                    ['FUNCTION', 'EXECUTE', 'По умолчанию у PUBLIC — наоборот, лишний доступ'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Роли, группы и права на будущие объекты',
                  lang: 'sql',
                  code: '-- роль-группа для чтения: PG 14+ умеет отдавать чтение всего сразу\nCREATE ROLE app_ro NOLOGIN;\nGRANT pg_read_all_data TO app_ro;\n\nCREATE ROLE app_rw NOLOGIN INHERIT;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_rw;\nGRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_rw;\n\n-- права на таблицы, которые создаст миграционная роль\nALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA public\n  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_rw;\n\n-- приложение не владеет таблицами и не наследует лишнего\nCREATE ROLE app LOGIN PASSWORD \'secret\' IN ROLE app_rw;\nREVOKE EXECUTE ON FUNCTION public.calc_bonus(numeric) FROM PUBLIC;',
                },
              ],
            },
            {
              id: 'pg-l18-s2',
              title: 'Row-Level Security (RLS)',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'RLS — политики на уровне строк: пользователь видит только «свои» строки. Классика для multi-tenant SaaS: каждый tenant видит только свои данные. Без RLS — фильтровать в каждом запросе (`WHERE tenant_id = ?`), легко забыть и утечь данные.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'RLS для multi-tenant',
                  code: '-- Таблица с tenant_id\nCREATE TABLE documents (\n  id        bigserial PRIMARY KEY,\n  tenant_id int NOT NULL,\n  content   text\n);\n\n-- Включить RLS\nALTER TABLE documents ENABLE ROW LEVEL SECURITY;\n\n-- Политика: видеть только строки своего tenant\nCREATE POLICY tenant_isolation ON documents\nUSING (tenant_id = current_setting(\'app.tenant_id\')::int);\n\n-- Приложение при подключении:\nSET app.tenant_id = \'42\';\nSELECT * FROM documents;   -- вернёт только tenant_id = 42',
                },
                {
                  type: 'list',
                  items: [
                    'ENABLE ROW LEVEL SECURITY — включает политики',
                    'CREATE POLICY — «USING» фильтрует SELECT/UPDATE/DELETE, «WITH CHECK» — INSERT/UPDATE',
                    'current_setting — читает переменную сессии, которую ставит приложение',
                    'По умолчанию — «ничего не видно», нужно явно разрешать',
                    'superuser и BYPASSRLS обходят политику — не давайте приложению',
                  ],
                },
                {
                  type: 'note',
                  text: 'RLS — главный инструмент multi-tenant SaaS на PostgreSQL. Каждый запрос автоматически фильтруется, приложение не может «забыть WHERE». Минус: сложнее отладка, требует передачи tenant_id через SET в каждом соединении (PgBouncer + transaction mode — аккуратно).',
                },
                {
                  type: 'h3',
                  text: 'FORCE, WITH CHECK и цена политики',
                },
                {
                  type: 'p',
                  text: 'Политики одного типа объединяются через OR (permissive), а AS RESTRICTIVE меняет логику на AND — так добавляют общее ограничение, которое нельзя обойти отдельной политикой. USING отвечает за видимость существующих строк (SELECT, а также какие строки можно UPDATE и DELETE), WITH CHECK — за допустимость новых (INSERT и результат UPDATE). Политика без WITH CHECK для INSERT означает запрет, политика без USING — «ничего не видно». Пока политик нет, включённый RLS не показывает ни одной строки — это безопасное поведение по умолчанию, но и частая причина «пустых таблиц» после миграции. Владелец таблицы обходит политики, пока не выполнен FORCE ROW LEVEL SECURITY; superuser и роли с BYPASSRLS обходят всегда. current_setting(\'app.tenant_id\', true) при отсутствии настройки возвращает NULL, и предикат становится NULL — строки не видны, то есть приложение «падает в пустоту», а не отдаёт чужие данные; без второго аргумента вызов бросит ошибку. Значение надо ставить через set_config(..., true) или SET LOCAL внутри транзакции: в transaction mode PgBouncer соединение возвращается в пул между транзакциями, и глобальный SET протечёт в чужой запрос. Стоимость политики — обычный фильтр, и он дешёвый, только если под предикат есть индекс; без индекса по tenant_id каждый запрос превращается в Seq Scan по всем тенантам.',
                },
                {
                  type: 'table',
                  caption: 'Политики и их эффект',
                  head: ['Конструкция', 'Смысл'],
                  rows: [
                    ['ENABLE ROW LEVEL SECURITY', 'Включает механизм; без политик не видно ничего'],
                    ['FORCE ROW LEVEL SECURITY', 'Политики применяются и к владельцу таблицы'],
                    ['CREATE POLICY ... USING', 'Какие строки видны и доступны для UPDATE/DELETE'],
                    ['CREATE POLICY ... WITH CHECK', 'Какие строки разрешено записывать'],
                    ['AS RESTRICTIVE', 'Объединяется с другими через AND, а не OR'],
                    ['Набор политик на команду', 'Отдельные правила для SELECT, INSERT, UPDATE, DELETE'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Изоляция тенантов на уровне строк',
                  lang: 'sql',
                  code: 'ALTER TABLE documents ENABLE ROW LEVEL SECURITY;\nALTER TABLE documents FORCE ROW LEVEL SECURITY;  -- владелец тоже под политикой\n\nCREATE POLICY docs_select ON documents FOR SELECT\n  USING (tenant_id = current_setting(\'app.tenant_id\', true)::int);\n\nCREATE POLICY docs_insert ON documents FOR INSERT\n  WITH CHECK (tenant_id = current_setting(\'app.tenant_id\', true)::int);\n\nCREATE POLICY docs_update ON documents FOR UPDATE\n  USING (tenant_id = current_setting(\'app.tenant_id\', true)::int)\n  WITH CHECK (tenant_id = current_setting(\'app.tenant_id\', true)::int);\n\n-- без индекса политика превращается в Seq Scan по всем тенантам\nCREATE INDEX docs_tenant_id_idx ON documents (tenant_id, id);\n\n-- значение живёт только в транзакции: пул PgBouncer его не разнесёт\nSELECT set_config(\'app.tenant_id\', \'42\', true);',
                },
              ],
            },
            {
              id: 'pg-l18-s3',
              title: 'Проверь себя: RLS',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `ALTER TABLE documents ENABLE ROW LEVEL SECURITY`?',
                options: [
                  { id: 'a', text: 'Шифрует таблицу' },
                  { id: 'b', text: 'Включает политики на уровне строк (без политик — никто ничего не видит)' },
                  { id: 'c', text: 'Создаёт резервную копию' },
                  { id: 'd', text: 'Запрещает DELETE' },
                ],
                correct: ['b'],
                explanation:
                  'ENABLE RLS включает механизм. Пока нет ни одной CREATE POLICY — никто (кроме superuser/BYPASSRLS) не видит ни одной строки. Дальше вы разрешаете через политики: «tenant_id = current_setting(...)».',
              },
            },
            {
              id: 'pg-l18-s4',
              title: 'Проверь себя: наименьшие привилегии',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Приложению нужно только читать данные. Какой набор прав выдать?',
                options: [
                  { id: 'a', text: 'GRANT ALL ON DATABASE + SUPERUSER' },
                  { id: 'b', text: 'GRANT SELECT ON ALL TABLES IN SCHEMA public' },
                  { id: 'c', text: 'Пароль от postgres в конфиге' },
                  { id: 'd', text: 'Роль с BYPASSRLS' },
                ],
                correct: ['b'],
                explanation:
                  'Принцип наименьших привилегий: только SELECT. SUPERUSER (a) — полный доступ, любая уязвимость = полный compromise. Пароль от postgres (c) — то же. BYPASSRLS (d) обходит политики, которые могут защищать от утечки между tenant-ами. Приложение никогда не должно подключаться как superuser.',
              },
            },
            {
              id: 'pg-l18-s5',
              title: 'Практика: отфильтровать по tenant_id',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`CREATE POLICY ... USING (tenant_id = current_setting(\'app.tenant_id\')::int)` — под капотом это автодобавление `WHERE tenant_id = <текущий>`. В песочнице (SQLite) `current_setting` нет, но идея та же: фильтр по конкретному tenant. Реализуем через подстановку значения.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE documents (id INTEGER, tenant_id INTEGER, content TEXT);\nINSERT INTO documents VALUES\n  (1, 42, \'документ A\'),\n  (2, 42, \'документ B\'),\n  (3, 99, \'секрет конкурента\'),\n  (4, 42, \'документ C\'),\n  (5, 7,  \'чужой\');',
                    task: 'Сымитируйте RLS: выберите id и content только для tenant_id = 42 (как будто current_setting вернул 42). Отсортируйте по id.',
                    solution:
                      'SELECT id, content\nFROM documents\nWHERE tenant_id = 42\nORDER BY id;',
                    expected: {
                      columns: ['id', 'content'],
                      rows: [
                        [1, 'документ A'],
                        [2, 'документ B'],
                        [4, 'документ C'],
                      ],
                      order: 'order',
                    },
                    hint: 'WHERE tenant_id = 42 ORDER BY id — без WHERE увидите «секрет конкурента»',
                  },
                },
                {
                  type: 'note',
                  text: 'Реальный RLS делает то же самое, но на уровне ядра: `USING (tenant_id = current_setting(\'app.tenant_id\')::int)`. Приложение не пишет `WHERE tenant_id = ?` — PostgreSQL добавляет его автоматически ко всем SELECT/UPDATE/DELETE. Даже если разработчик забудет WHERE в коде — утечки не будет. Именно поэтому RLS — стандарт для multi-tenant на PostgreSQL.',
                },
                {
                  type: 'h3',
                  text: 'Как RLS виден в EXPLAIN и где он протекает',
                },
                {
                  type: 'p',
                  text: 'В плане RLS не появляется отдельным узлом: предикат политики просто добавляется к фильтру и к Index Cond. Поэтому EXPLAIN (ANALYZE, BUFFERS) для запроса без WHERE показывает Filter: tenant_id = current_setting(...)::integer, и это лучший способ убедиться, что политика применилась и что она не убила индекс. Если по tenant_id есть индекс, план остаётся Index Scan с дополнительным условием; если индекса нет — Seq Scan по всей таблице, а фильтр лишь отбрасывает строки после чтения, то есть RLS не ухудшает план, но и не спасает от плохого. Смотреть сами политики удобно через pg_policy и pg_policies: pg_get_expr(polqual, polrelid) показывает USING, pg_get_expr(polwithcheck, polrelid) — WITH CHECK, polcmd говорит, к какой команде относится правило. Утечки почти всегда не в самих политиках, а вокруг них: приложение подключается владельцем таблицы и обходит RLS; у роли есть BYPASSRLS; SECURITY DEFINER-функция читает таблицу с правами владельца и возвращает всё; представление создано владельцем и по умолчанию выполняется с его правами (в PG 15+ спасает WITH (security_invoker = true)); pg_dump и COPY работают от владельца и политик не соблюдают. Проверять надо ролью приложения, а не суперпользователем: SET ROLE app и только потом запросы.',
                },
                {
                  type: 'code',
                  caption: 'Проверка политики в плане и в каталоге',
                  lang: 'sql',
                  code: 'SET ROLE app;\nSET LOCAL app.tenant_id = \'42\';\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id, title FROM documents ORDER BY id;\n-- в плане: Filter: (tenant_id = (current_setting(\'app.tenant_id\'::text, true))::integer)\n\nSELECT polname, polcmd,\n       pg_get_expr(polqual, polrelid)      AS using_expr,\n       pg_get_expr(polwithcheck, polrelid) AS check_expr\nFROM pg_policy;\n\n-- сколько строк реально видно этой роли\nSELECT count(*) FROM documents;',
                },
                {
                  type: 'note',
                  text: 'Тест на утечку — обязательная часть ревью RLS: подключитесь ролью приложения, а не владельцем; попробуйте INSERT с чужим tenant_id (должен упасть на WITH CHECK); попробуйте UPDATE ... SET tenant_id = 99; пройдите те же запросы через представления и функции, которые использует API; проверьте, что table owner не совпадает с ролью приложения и что FORCE включён. Если приложение ходит владельцем таблицы, RLS не защищает вообще — это самая частая ошибка внедрения.',
                },
              ],
            },
          ],
        },
        {
          id: 'pg-l19',
          title: 'PL/pgSQL: функции и триггеры',
          minutes: 30,
          steps: [
            {
              id: 'pg-l19-s1',
              title: 'Функции на PL/pgSQL',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Функция',
                  code: 'CREATE OR REPLACE FUNCTION calculate_discount(amount numeric, customer_type text)\nRETURNS numeric\nLANGUAGE plpgsql\nAS $$\nDECLARE\n  discount numeric := 0;\nBEGIN\n  CASE customer_type\n    WHEN \'vip\' THEN discount := 0.10;\n    WHEN \'regular\' THEN discount := 0.05;\n    ELSE discount := 0;\n  END CASE;\n\n  RETURN amount * (1 - discount);\nEND;\n$$;\n\n-- Использование\nSELECT calculate_discount(1000, \'vip\');   -- 900.00',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Функция, возвращающая таблицу',
                  code: 'CREATE OR REPLACE FUNCTION top_customers(min_total numeric)\nRETURNS TABLE(user_id int, total_spent numeric)\nLANGUAGE sql\nAS $$\n  SELECT user_id, SUM(total) AS total_spent\n  FROM orders\n  GROUP BY user_id\n  HAVING SUM(total) >= min_total\n  ORDER BY total_spent DESC;\n$$;\n\nSELECT * FROM top_customers(10000);',
                },
                {
                  type: 'note',
                  text: 'Написание функции на SQL (`LANGUAGE sql`) — быстрее и понятнее, чем PL/pgSQL. Планировщик может инлайнить её в вызывающий запрос. PL/pgSQL — когда нужны циклы, переменные, обработка исключений, триггеры.',
                },
                {
                  type: 'h3',
                  text: 'VOLATILE, инлайнинг и почему цикл в функции дорог',
                },
                {
                  type: 'p',
                  text: 'Функция по умолчанию VOLATILE, и это самый дорогой вариант: планировщик не может ни свернуть вызов с константными аргументами, ни перенести его, ни использовать в Index Cond, а вызов выполняется на каждую строку. STABLE обещает, что результат не меняется в пределах одного запроса — это разрешает вызов в WHERE при одном значении на запрос и безопасно для now() и current_setting; IMMUTABLE обещает независимость от состояния базы вообще, и именно IMMUTABLE можно ставить в индексное выражение, но ошибка с ним ломает индексы: функция, зависящая от настройки или времени, даст разные результаты при перестройке индекса. Функция на LANGUAGE sql может быть инлайнена в вызывающий запрос, если она простая, не содержит SET и не помечена как volatile; PL/pgSQL не инлайнится никогда и всегда даёт свою точку выполнения. COST и ROWS по умолчанию равны 100 и 1000 и влияют на выбор плана: дорогая функция в WHERE легко переключит план на Seq Scan, даже если индекс есть. В PL/pgSQL план кэшируется на сессию, и при неудачном выборе generic plan помогает SET plan_cache_mode = force_custom_plan. Блок EXCEPTION создаёт подтранзакцию (savepoint), тратит subxid и при частых срабатываниях приводит к их переполнению, поэтому им не обрабатывают ожидаемые ошибки в цикле.',
                },
                {
                  type: 'table',
                  caption: 'Атрибуты функции и их последствия',
                  head: ['Атрибут', 'По умолчанию', 'Что делать'],
                  rows: [
                    ['VOLATILE / STABLE / IMMUTABLE', 'VOLATILE', 'Читает только таблицы — STABLE; чистая арифметика — IMMUTABLE'],
                    ['COST', '100', 'Дорогая функция: поднять, чтобы планировщик не звал её на каждую строку'],
                    ['ROWS', '1000', 'Для RETURNS SETOF давать реальную оценку, иначе плохой join'],
                    ['PARALLEL', 'UNSAFE', 'PARALLEL SAFE для чтения без побочных эффектов, иначе воркеры не подключатся'],
                    ['SECURITY DEFINER', 'выключен', 'Всегда вместе с SET search_path = public, pg_temp'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Функция, которая не мешает планировщику',
                  lang: 'sql',
                  code: 'CREATE OR REPLACE FUNCTION orders_total(p_user_id int)\nRETURNS numeric\nLANGUAGE sql\nSTABLE                        -- можно кэшировать в пределах запроса\nPARALLEL SAFE\nSET search_path = public, pg_temp\nAS $$\n  SELECT coalesce(sum(total), 0) FROM orders WHERE user_id = p_user_id;\n$$;\n\n-- COST подсказывает планировщику, что вызов не бесплатный\nCREATE OR REPLACE FUNCTION discount(p_amount numeric)\nRETURNS numeric\nLANGUAGE sql IMMUTABLE STRICT COST 100\nAS $$ SELECT p_amount * 0.95 $$;\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT discount(total) FROM orders WHERE id < 100;',
                },
              ],
            },
            {
              id: 'pg-l19-s2',
              title: 'Триггеры',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Триггер на updated_at',
                  code: '-- Функция (то, что выполнит триггер)\nCREATE OR REPLACE FUNCTION set_updated_at()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  NEW.updated_at := NOW();\n  RETURN NEW;\nEND;\n$$;\n\n-- Триггер\nCREATE TRIGGER trg_users_updated\nBEFORE UPDATE ON users\nFOR EACH ROW\nEXECUTE FUNCTION set_updated_at();',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Аудит-триггер',
                  code: 'CREATE TABLE audit_log (\n  id         bigserial PRIMARY KEY,\n  table_name text,\n  action     text,\n  row_data   jsonb,\n  changed_at timestamptz DEFAULT NOW()\n);\n\nCREATE OR REPLACE FUNCTION audit_changes()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  INSERT INTO audit_log(table_name, action, row_data)\n  VALUES (TG_TABLE_NAME, TG_OP, to_jsonb(NEW));\n  RETURN COALESCE(NEW, OLD);\nEND;\n$$;\n\nCREATE TRIGGER trg_orders_audit\nAFTER INSERT OR UPDATE OR DELETE ON orders\nFOR EACH ROW\nEXECUTE FUNCTION audit_changes();',
                },
                {
                  type: 'note',
                  text: 'Триггеры — мощные, но опасные: сложно отлаживать, легко словить рекурсию, каждый INSERT/UPDATE замедляется. Правило: триггеры для аудита и updated_at — ок. Для бизнес-логики — лучше в коде приложения (явнее).',
                },
                {
                  type: 'h3',
                  text: 'Порядок срабатывания, WHEN и переходные таблицы',
                },
                {
                  type: 'p',
                  text: 'У триггера три измерения: момент (BEFORE, AFTER, INSTEAD OF для представлений), уровень (FOR EACH ROW или FOR EACH STATEMENT) и событие. Несколько триггеров на одно событие срабатывают в алфавитном порядке имён — на этом иногда строят цепочки, но лучше не полагаться. WHEN проверяется до вызова функции: условие отсекает строки дешевле, чем вход в PL/pgSQL, и это единственный способ не платить за триггер на массовых операциях, где изменения неинтересны. BEFORE ROW может изменить NEW и вернуть NULL, чтобы пропустить операцию; AFTER ROW видит уже записанную строку и возвращаемое значение игнорирует. С PostgreSQL 10 у AFTER-триггера уровня STATEMENT есть переходные таблицы REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows: можно одним INSERT ... SELECT записать в аудит весь батч, что на массовой загрузке дешевле в разы. Ограничения переходных таблиц: только AFTER, только обычная таблица (не представление и не foreign table), нельзя указывать список колонок в UPDATE OF и нельзя совмещать несколько событий через OR — на каждое событие нужен свой триггер, поэтому INSERT, UPDATE и DELETE оформляют тремя разными триггерами с общей функцией. Для рекурсии есть pg_trigger_depth(), для проверок, которые можно отложить до COMMIT, — constraint-триггеры. Опасность производительности: каждый row-триггер выполняется в контексте транзакции и держит блокировки строк, поэтому два триггера, обновляющих общие строки в разном порядке, дают классический deadlock. При pg_restore флаг --disable-triggers (через session_replication_role = replica, только superuser) отключает обычные триггеры на время восстановления.',
                },
                {
                  type: 'code',
                  caption: 'Аудит пачкой: переходные таблицы вместо триггера на строку',
                  lang: 'sql',
                  code: 'CREATE OR REPLACE FUNCTION audit_bulk() RETURNS trigger\nLANGUAGE plpgsql\nSET search_path = public, pg_temp\nAS $$\nBEGIN\n  IF TG_OP = \'DELETE\' THEN\n    INSERT INTO audit_log(table_name, action, row_data)\n    SELECT TG_TABLE_NAME, \'DELETE\', to_jsonb(o) FROM old_rows o;\n  ELSE\n    INSERT INTO audit_log(table_name, action, row_data)\n    SELECT TG_TABLE_NAME, TG_OP, to_jsonb(n) FROM new_rows n;\n  END IF;\n\n  RETURN NULL;   -- AFTER STATEMENT: значение игнорируется\nEND;\n$$;\n\n-- переходные таблицы несовместимы с OR: по триггеру на событие\nCREATE TRIGGER trg_orders_ins\nAFTER INSERT ON orders\nREFERENCING NEW TABLE AS new_rows\nFOR EACH STATEMENT\nEXECUTE FUNCTION audit_bulk();\n\nCREATE TRIGGER trg_orders_del\nAFTER DELETE ON orders\nREFERENCING OLD TABLE AS old_rows\nFOR EACH STATEMENT\nEXECUTE FUNCTION audit_bulk();',
                },
                {
                  type: 'note',
                  text: 'Практическое правило: триггер должен быть коротким и предсказуемым. Если в нём есть запрос к другой таблице, он выполняется под теми же блокировками, и время удержания растёт; если он обновляет ту же таблицу, легко получить рекурсию (спасает WHEN или pg_trigger_depth()). Проверка перед релизом: EXPLAIN (ANALYZE) на массовом UPDATE показывает накладные расходы, а pg_stat_user_functions — сколько времени уходит внутрь функций. Функции на C и триггеры на SQL-функциях не ускоряют запись: узкое место — не язык, а количество вызовов.',
                },
              ],
            },
            {
              id: 'pg-l19-s3',
              title: 'Проверь себя: PL/pgSQL',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое NEW в триггере `BEFORE UPDATE ON users FOR EACH ROW`?',
                options: [
                  { id: 'a', text: 'Новый пользователь, созданный триггером' },
                  { id: 'b', text: 'Новая версия строки, которую можно изменить и вернуть' },
                  { id: 'c', text: 'Время создания триггера' },
                  { id: 'd', text: 'Следующая строка таблицы' },
                ],
                correct: ['b'],
                explanation:
                  'В триггере NEW — строка после UPDATE (или INSERT), OLD — до. В BEFORE-триггере можно изменить NEW (например, NEW.updated_at := NOW()) и вернуть его — эта версия запишется. В AFTER — NEW только для чтения.',
              },
            },
            {
              id: 'pg-l19-s4',
              title: 'Проверь себя: LANGUAGE sql',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Когда лучше `LANGUAGE sql`, а не `LANGUAGE plpgsql`?',
                options: [
                  { id: 'a', text: 'Когда нужны циклы и обработка исключений' },
                  { id: 'b', text: 'Когда функция — это просто SELECT/INSERT, без переменных и условий' },
                  { id: 'c', text: 'Когда нужен триггер' },
                  { id: 'd', text: 'Когда функция возвращает void' },
                ],
                correct: ['b'],
                explanation:
                  'LANGUAGE sql — для простых запросов: быстрее, понятнее, планировщик может инлайнить. PL/pgSQL — для циклов, переменных, CASE, EXCEPTION, триггеров. Правило: «начни с SQL, перейди на PL/pgSQL, только если не хватает выразительности».',
              },
            },
            {
              id: 'pg-l19-s5',
              title: 'Практика: аудит-триггер в песочнице',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Аудит-триггер на PL/pgSQL — «при INSERT/UPDATE/DELETE записать строку в audit_log». SQLite (наша песочница) поддерживает `CREATE TRIGGER ... AFTER INSERT`. Сымитируем логику: после вставки заказа — запись в лог.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      "CREATE TABLE orders (id INTEGER, total INTEGER);\nCREATE TABLE audit_log (order_id INTEGER, action TEXT);\nCREATE TRIGGER trg_orders_insert\nAFTER INSERT ON orders\nBEGIN\n  INSERT INTO audit_log (order_id, action) VALUES (NEW.id, 'INSERT');\nEND;\nINSERT INTO orders VALUES (1, 1000), (2, 500);",
                    task: 'Триггер уже сработал на INSERT. Выведите order_id и action из audit_log, отсортируйте по order_id.',
                    solution: 'SELECT order_id, action FROM audit_log ORDER BY order_id;',
                    expected: {
                      columns: ['order_id', 'action'],
                      rows: [
                        [1, 'INSERT'],
                        [2, 'INSERT'],
                      ],
                      order: 'order',
                    },
                    hint: 'SELECT order_id, action FROM audit_log ORDER BY order_id',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном PostgreSQL логика та же, но на PL/pgSQL: `INSERT INTO audit_log VALUES (NEW.id, TG_OP)`. `TG_OP` — встроенная переменная триггера («INSERT», «UPDATE», «DELETE»). `NEW` — вставляемая строка. На собеседовании middle: «как сделать аудит изменений в PG?» — «AFTER INSERT/UPDATE/DELETE триггер → audit_log с row_data jsonb».',
                },
                {
                  type: 'h3',
                  text: 'Аудит в реальном PostgreSQL: дёшево и без потери строк',
                },
                {
                  type: 'p',
                  text: 'Рабочий аудит почти всегда строится на AFTER-триггере с row_data jsonb: to_jsonb(NEW) или to_jsonb(OLD) даёт снимок строки, TG_OP — операцию, TG_TABLE_NAME — таблицу, TG_WHEN и TG_LEVEL — момент и уровень, TG_ARGV — аргументы из CREATE TRIGGER, TG_NARGS — их число. Для UPDATE полезно хранить только изменившиеся поля: to_jsonb(NEW) - to_jsonb(OLD) даёт ключи, значения которых изменились, и это дешевле, чем хранить две полные версии. Дороговизна аудита — не в jsonb, а в количестве вызовов: массовая загрузка на 100 тысяч строк даёт 100 тысяч INSERT-ов в audit_log, удвоение WAL и раздувание индексов. Лечится переходными таблицами (один INSERT ... SELECT на батч), батчированием загрузки и тем, что audit_log партиционируется по месяцам: старые партиции отцепляются через DETACH PARTITION и удаляются без VACUUM, а свежие остаются маленькими. Индексы под аудит — btree по (table_name, changed_at) для точечных запросов «что менялось с объектом» и BRIN по changed_at для диапазонов; GIN по row_data нужен только если правда ищут по содержимому. При восстановлении дампа аудит-триггеры надо отключать, иначе восстановление перезапишет историю событиями восстановления.',
                },
                {
                  type: 'code',
                  caption: 'Универсальный аудит-триггер с jsonb',
                  lang: 'sql',
                  code: 'CREATE TABLE audit_log (\n  id         bigserial,\n  table_name text        NOT NULL,\n  op         text        NOT NULL,\n  row_pk     jsonb,\n  row_data   jsonb,\n  changed_at timestamptz NOT NULL DEFAULT now()\n) PARTITION BY RANGE (changed_at);\n\nCREATE OR REPLACE FUNCTION audit_row() RETURNS trigger\nLANGUAGE plpgsql\nSET search_path = public, pg_temp\nAS $$\nDECLARE\n  rec jsonb;\nBEGIN\n  rec := CASE TG_OP WHEN \'DELETE\' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;\n\n  INSERT INTO audit_log (table_name, op, row_pk, row_data)\n  VALUES (TG_TABLE_NAME, TG_OP, jsonb_build_object(\'id\', rec -> \'id\'), rec);\n\n  RETURN NULL;   -- AFTER-триггер: возвращаемое значение игнорируется\nEND;\n$$;\n\nCREATE TRIGGER trg_users_audit\nAFTER INSERT OR UPDATE OR DELETE ON users\nFOR EACH ROW EXECUTE FUNCTION audit_row();',
                },
                {
                  type: 'note',
                  text: 'Отключение на время восстановления: pg_restore --disable-triggers (или SET session_replication_role = replica под superuser) выключает обычные триггеры, и дамп не порождает ложных записей аудита. Проверка после внедрения: EXPLAIN (ANALYZE, BUFFERS) на массовом UPDATE показывает реальную цену триггера, pg_stat_user_functions — время внутри функции, а pg_stat_all_tables.n_tup_ins по audit_log — сколько строк вы реально пишете. Если аудит нужен только для истории, а не для расследования, дешевле вынести его через логическое декодирование в отдельное хранилище.',
                },
              ],
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m8 — Практикум
    // ─────────────────────────────────────────────
    {
      id: 'pg-m8',
      title: 'Практикум',
      lessons: [
        {
          id: 'pg-l20',
          title: 'Практика: MVCC, EXPLAIN, индексы, бэкапы',
          minutes: 35,
          steps: [
            {
              id: 'pg-l20-s1',
              title: 'MVCC и раздувание таблиц (bloat)',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему после массовых UPDATE таблица в PostgreSQL растёт на диске?',
                options: [
                  { id: 'a', text: 'UPDATE всегда полностью перезаписывает файл таблицы' },
                  { id: 'b', text: 'UPDATE создаёт новую версию строки (новый xmin), а старую помечает xmax; без VACUUM мёртвые версии копятся' },
                  { id: 'c', text: 'PostgreSQL не умеет переиспользовать дисковое пространство' },
                  { id: 'd', text: 'Это происходит только при уровне изоляции Serializable' },
                ],
                correct: ['b'],
                explanation:
                  'В MVCC UPDATE физически равен INSERT новой версии + пометка старой версии через xmax. Мёртвые версии занимают место до тех пор, пока их не очистит VACUUM.',
              },
            },
            {
              id: 'pg-l20-s2',
              title: 'Порядок работы WAL и Checkpoint',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы фиксации транзакции (COMMIT) и сброса данных на диск в правильном порядке',
                items: [
                  'Backend записывает изменение в WAL buffer и меняет страницу в shared_buffers',
                  'При COMMIT процесс сбрасывает (fsync) запись из WAL buffer в файл pg_wal на диске',
                  'Клиент получает подтверждение успешного COMMIT',
                  'Фоновый checkpointer / bgwriter асинхронно сбрасывает грязные страницы из shared_buffers в файлы таблицы',
                ],
                correct: [
                  'Backend записывает изменение в WAL buffer и меняет страницу в shared_buffers',
                  'При COMMIT процесс сбрасывает (fsync) запись из WAL buffer в файл pg_wal на диске',
                  'Клиент получает подтверждение успешного COMMIT',
                  'Фоновый checkpointer / bgwriter асинхронно сбрасывает грязные страницы из shared_buffers в файлы таблицы',
                ],
                explanation:
                  'Суть Write-Ahead Logging: на момент COMMIT на диск гарантированно сбрасывается только последовательный лог WAL, а сами страницы таблиц (heap) доезжают на диск позже в фоне.',
              },
            },
            {
              id: 'pg-l20-s3',
              title: 'Расчёт объёма чтения из BUFFERS',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'В выводе `EXPLAIN (ANALYZE, BUFFERS)` указано: `Buffers: shared hit=100 read=1000`. Сколько мегабайт (MB) PostgreSQL прочитал с диска в этом запросе? (Стандартный размер страницы — 8 KB, считайте 1 MB = 1000 KB для простоты: 1000 * 8 / 1000)',
                correct: 8,
                explanation:
                  'Каждая страница (блок) в PostgreSQL весит 8 KB. 1000 прочитанных с диска блоков (shared read) × 8 KB = 8000 KB ≈ 8 MB.',
              },
            },
            {
              id: 'pg-l20-s4',
              title: 'CREATE INDEX на проде без блокировок',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какое ключевое слово нужно добавить после `CREATE INDEX`, чтобы построение индекса на большой таблице не блокировало `INSERT/UPDATE/DELETE`?',
                accepted: ['CONCURRENTLY', 'concurrently'],
                placeholder: 'KEYWORD',
                hint: 'Одно слово на английском («параллельно/конкурентно»)',
                explanation:
                  'CREATE INDEX CONCURRENTLY строит индекс за два прохода в фоне, не блокируя пишущие транзакции.',
              },
            },
            {
              id: 'pg-l20-s5',
              title: 'Типы индексов PostgreSQL',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте задачу и оптимальный тип индекса',
                pairs: [
                  { left: 'jsonb @>, массивы и полнотекстовый поиск (tsvector @@)', right: 'GIN' },
                  { left: 'Геометрия (PostGIS) и пересечение диапазонов', right: 'GiST' },
                  { left: 'Огромная таблица логов, растущая строго по created_at', right: 'BRIN' },
                  { left: 'Векторный поиск эмбеддингов для RAG (pgvector)', right: 'HNSW' },
                ],
                explanation:
                  'GIN — инвертированный индекс для составных значений. GiST — геометрия и диапазоны. BRIN — минимакс-индекс по блокам для логов. HNSW — графовый индекс для векторов в pgvector.',
              },
            },
            {
              id: 'pg-l20-s6',
              title: 'Покрывающий и частичный индекс',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Допишите DDL для создания покрывающего (covering) и частичного (partial) индекса, который включает дополнительную колонку `total` и индексирует только оплаченные заказы:',
                text: 'CREATE INDEX idx_orders_paid ON orders (user_id) ____ (total) ____ status = \'paid\';',
                blanks: [
                  { accepted: ['INCLUDE', 'include'], hint: 'ключевое слово для включения неключевых колонок' },
                  { accepted: ['WHERE', 'where'], hint: 'условие фильтрации частичного индекса' },
                ],
                explanation:
                  'INCLUDE (total) добавляет колонку в листовые узлы индекса ради Index-Only Scan, а WHERE status = \'paid\' делает индекс частичным (partial).',
              },
            },
            {
              id: 'pg-l20-s7',
              title: 'Сравнение физической и логической репликации',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие свойства характерны для Streaming (физической) репликации, а какие — для Logical репликации',
                columns: ['Streaming', 'Logical'],
                rows: [
                  { label: 'Точная побайтовая копия всего кластера целиком', correct: ['Streaming'] },
                  { label: 'Позволяет реплицировать только выбранные таблицы', correct: ['Logical'] },
                  { label: 'Позволяет реплицировать между мажорными версиями (например, PG 15 → PG 17)', correct: ['Logical'] },
                  { label: 'Требует уровень wal_level = logical', correct: ['Logical'] },
                ],
                explanation:
                  'Streaming реплицирует блоки диска целиком (standby той же мажорной версии и только read-only). Logical декодирует изменения строк и работает по выбранным таблицам и между разными версиями.',
              },
            },
            {
              id: 'pg-l20-s8',
              title: 'Что нужно для PITR',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие компоненты необходимы для восстановления базы на конкретную секунду в прошлом (Point-in-Time Recovery)?',
                options: [
                  { id: 'a', text: 'Физический базовый бэкап (pg_basebackup / pgBackRest)' },
                  { id: 'b', text: 'Непрерывный архив WAL-сегментов с момента базового бэкапа' },
                  { id: 'c', text: 'Настройка recovery_target_time и файл recovery.signal' },
                  { id: 'd', text: 'Предварительный запуск VACUUM FULL' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'Для PITR разворачивается базовый физический бэкап, после чего PostgreSQL накатывает архивные WAL-сегменты вплоть до указанного recovery_target_time.',
              },
            },
            {
              id: 'pg-l20-s9',
              title: 'VACUUM без блокировки таблицы',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите SQL-команду, которая выполняет обычный неблокирующий `VACUUM` вместе со сбором статистики (`ANALYZE`) для таблицы `users` (не используйте `FULL`!).',
                starterCode: 'VACUUM ',
                mustInclude: [
                  { pattern: 'VACUUM', message: 'Нужно ключевое слово VACUUM' },
                  { pattern: 'ANALYZE', message: 'Добавьте ANALYZE для обновления статистики планировщика' },
                  { pattern: 'users', message: 'Укажите таблицу users' },
                ],
                mustNotInclude: [
                  { pattern: 'FULL', message: 'Не используйте VACUUM FULL — он берёт эксклюзивную блокировку таблицы!' },
                ],
                explanation:
                  'VACUUM (ANALYZE) users; или VACUUM ANALYZE users; очищает мёртвые туплы и обновляет статистику для планировщика без блокировки чтения и записи.',
              },
            },
            {
              id: 'pg-l20-s10',
              title: 'Песочница SQL: диагностика раздутых таблиц и Seq Scan',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Представьте, что вы подключились к проблемной БД и выгрузили срез системного представления `pg_stat_user_tables` в таблицу `table_stats`. Найдите таблицы, которым срочно нужны индекс и вакуум.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE table_stats (\n  relname TEXT,\n  seq_scan INTEGER,\n  idx_scan INTEGER,\n  n_live_tup INTEGER,\n  n_dead_tup INTEGER\n);\nINSERT INTO table_stats VALUES\n  (\'users\', 15, 95000, 50000, 200),\n  (\'orders\', 4500, 120, 200000, 85000),\n  (\'audit_logs\', 8200, 0, 500000, 190000),\n  (\'countries\', 50, 500, 200, 0);',
                    task: 'Выберите имя таблицы (`relname`) и количество мёртвых строк (`n_dead_tup`) для таблиц, где число последовательных сканирований (`seq_scan`) больше 1000 И число мёртвых строк (`n_dead_tup`) больше 50000. Отсортируйте по убыванию `n_dead_tup`.',
                    solution:
                      'SELECT relname, n_dead_tup\nFROM table_stats\nWHERE seq_scan > 1000 AND n_dead_tup > 50000\nORDER BY n_dead_tup DESC;',
                    expected: {
                      columns: ['relname', 'n_dead_tup'],
                      rows: [
                        ['audit_logs', 190000],
                        ['orders', 85000],
                      ],
                      order: 'order',
                    },
                    hint: 'Используйте WHERE seq_scan > 1000 AND n_dead_tup > 50000 и ORDER BY n_dead_tup DESC.',
                  },
                },
                {
                  type: 'h3',
                  text: 'pg_stat_user_tables как детектив: что читать после Seq Scan',
                },
                {
                  type: 'p',
                  text: 'В pg_stat_user_tables seq_scan считает, сколько раз таблицу читали последовательно, а seq_tup_read — сколько строк при этом прочитали; idx_scan — сколько раз использовали индексы. Отношение n_dead_tup к n_live_tup показывает раздувание: больше 20% — пора вмешиваться в autovacuum, потому что дефолт (порог 50 строк плюс 20% живой таблицы) для большой таблицы наступает поздно, а для очень большой — слишком поздно, и мёртвые версии успевают занять диск. last_autovacuum и last_autoanalyze отвечают на вопрос «почему статистика старая»: если n_mod_since_analyze растёт, а last_autoanalyze давно, планировщик строит планы по устаревшим оценкам, и это выглядит как «индекс есть, а не используется». Причина часто не в настройках, а в старом снимке: долгая транзакция или забытый pg_dump держит xmin, и vacuum физически не может убрать мёртвые версии — ищите в pg_stat_activity строки с backend_xmin. Для индексов смотрите pg_stat_user_indexes: idx_scan = 0 на большом индексе — это чистая нагрузка на запись, такой индекс удаляют через DROP INDEX CONCURRENTLY. Для запросов — pg_stat_statements с mean_exec_time, shared_blks_read и temp_blks_written: BUFFERS в EXPLAIN (ANALYZE) показывает, какой запрос читает с диска, а не из кэша. Счётчики сбрасываются pg_stat_reset_single_table_counters, и после сброса сутки данных ничего не значат — учитывайте окно наблюдения.',
                },
                {
                  type: 'table',
                  caption: 'Метрика, порог и действие',
                  head: ['Сигнал', 'Порог', 'Действие'],
                  rows: [
                    ['n_dead_tup / n_live_tup', 'Больше 20%', 'autovacuum_vacuum_scale_factor = 0.02 на крупной таблице'],
                    ['seq_scan растёт, seq_tup_read ≈ n_live_tup', 'Постоянно', 'EXPLAIN (ANALYZE), индекс под предикат'],
                    ['idx_scan = 0', 'Ноль за окно наблюдения', 'DROP INDEX CONCURRENTLY'],
                    ['n_mod_since_analyze', 'Больше 10% строк', 'Снизить autovacuum_analyze_scale_factor, ANALYZE вручную'],
                    ['last_autovacuum давно, dead_tup высок', 'Часы и дни', 'Искать старый xmin в pg_stat_activity'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Диагностика раздувания, индексов и старых снимков',
                  lang: 'sql',
                  code: 'SELECT relname, seq_scan, idx_scan, n_live_tup, n_dead_tup,\n       round(100.0 * n_dead_tup / greatest(n_live_tup, 1), 1) AS dead_pct,\n       last_autovacuum, last_autoanalyze\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC\nLIMIT 10;\n\nSELECT relname, indexrelname, idx_scan,\n       pg_size_pretty(pg_relation_size(indexrelid)) AS size\nFROM pg_stat_user_indexes\nWHERE idx_scan = 0 AND pg_relation_size(indexrelid) > 1024 * 1024;\n\n-- кто держит старый снимок и мешает VACUUM\nSELECT pid, state, xact_start, now() - xact_start AS age, left(query, 60) AS query\nFROM pg_stat_activity\nWHERE backend_xmin IS NOT NULL\nORDER BY age DESC\nLIMIT 5;',
                },
              ],
            },
            {
              id: 'pg-l20-s11',
              title: 'Тренажёр: снятие дампа и проверка готовности PostgreSQL',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'dba@pg-primary:~$',
                    task: 'Проверьте готовность сервера PostgreSQL на localhost утилитой pg_isready, снимите сжатый логический бэкап базы mydb в custom-формате (-Fc) в файл mydb.dump, а затем восстановите его в базу mydb_stage в 4 потока (-j 4) через pg_restore.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Проверьте доступность PostgreSQL командой pg_isready',
                        acceptedPatterns: ['^pg_isready(\\s+-h\\s+localhost)?$'],
                        output: '/var/run/postgresql:5432 - accepting connections',
                      },
                      {
                        instruction: 'Шаг 2: Создайте дамп базы mydb в custom-формате (-Fc) в файл mydb.dump с помощью pg_dump',
                        acceptedPatterns: [
                          '^pg_dump\\s+(?=.*-Fc)(?=.*-f\\s+mydb\\.dump)(?=.*mydb).*$',
                        ],
                        commonMistakes: [
                          {
                            pattern: '^pg_dump\\s+(?!.*-Fc).*mydb',
                            output: 'Подсказка: укажите флаг -Fc (custom format) и выходной файл -f mydb.dump.',
                          },
                        ],
                        output: 'Дамп базы mydb успешно сохранён в файл mydb.dump (custom compressed format).',
                      },
                      {
                        instruction: 'Шаг 3: Восстановите mydb.dump в базу -d mydb_stage в 4 потока (-j 4) через pg_restore',
                        acceptedPatterns: [
                          '^pg_restore\\s+(?=.*-d\\s+mydb_stage)(?=.*-j\\s+4).*mydb\\.dump$',
                        ],
                        output: 'pg_restore: restored 42 tables and 88 indexes in 4 parallel jobs.',
                      },
                    ],
                    solution: 'pg_isready\npg_dump -Fc -f mydb.dump mydb\npg_restore -d mydb_stage -j 4 mydb.dump',
                    hint: 'Последовательность: pg_isready → pg_dump -Fc -f mydb.dump mydb → pg_restore -d mydb_stage -j 4 mydb.dump.',
                  },
                },
                {
                  type: 'h3',
                  text: 'Проверка дампа: код возврата, формат и сверка',
                },
                {
                  type: 'p',
                  text: 'pg_isready — не «красивая команда», а проверка с кодом возврата: 0 — сервер принимает соединения, 1 — отвергает (запущен, но не готов или не пускает), 2 — не отвечает, 3 — попытка не сделана (например, из-за неверных параметров). В скриптах ориентируются именно на код, а не на текст. Дальше формат: custom -Fc — один сжатый архив, который умеет параллельное восстановление -j и выборочное восстановление по -l/-L; сам дамп всегда пишется одним потоком, поэтому «pg_dump -Fc -j 8» бессмысленен. pg_restore с -j несовместим с --single-transaction, поэтому параллельное восстановление не бывает атомарным: при ошибке база останется частично заполненной, и её надо пересоздать (чистый путь — createdb + pg_restore в пустую базу). Коды возврата важны: pg_restore может завершиться с 1 и предупреждением «errors ignored on restore», и в CI такой шаг нельзя считать успешным. После восстановления обязательны ANALYZE (иначе первые планы строятся по пустой статистике), проверка числа строк по ключевым таблицам, проверка значений последовательностей (иначе следующий nextval выдаст уже существующий id) и проверка расширений: CREATE EXTENSION требует суперпользователя и доступного пакета, поэтому на новом сервере дамп без расширения упадёт на первом же вызове функции. Для физической проверки целостности есть pg_verifybackup (для base backup) и amcheck: bt_index_check ищет логические ошибки B-tree.',
                },
                {
                  type: 'table',
                  caption: 'Что и чем проверять',
                  head: ['Проверка', 'Команда', 'Что ловит'],
                  rows: [
                    ['Доступность', 'pg_isready -h localhost -p 5432', 'Коды 0/1/2: принимает, отвергает, не отвечает'],
                    ['Целостность архива', 'pg_restore -l mydb.dump', 'Битый custom-архив падает до восстановления'],
                    ['Полнота данных', 'Сверка count(*) по таблицам', 'Потерянные таблицы и ошибки --table'],
                    ['Последовательности', 'SELECT last_value FROM orders_id_seq', 'nextval выдаст существующий id'],
                    ['Индексы', 'CREATE EXTENSION amcheck; bt_index_check(...)', 'Логические ошибки B-tree после сбоя'],
                    ['Статистика', 'ANALYZE в восстановленной базе', 'Плохие планы на пустой статистике'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Дамп, восстановление и сверка в одном сценарии',
                  lang: 'bash',
                  code: 'pg_isready -h localhost -p 5432 -t 5; echo "exit=$?"\n\npg_dump -Fc -f mydb.dump mydb\npg_restore -l mydb.dump | wc -l\n\ncreatedb -h localhost -U postgres mydb_stage\npg_restore -d mydb_stage -j 4 --no-owner mydb.dump || echo "restore failed"\n\npsql -d mydb_stage -c \'ANALYZE;\'\npsql -d mydb_stage -Atc \'SELECT count(*) FROM orders;\'\npsql -d mydb_stage -Atc \'SELECT last_value FROM orders_id_seq;\'',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};