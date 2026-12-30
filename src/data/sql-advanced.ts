import type { Course } from './types';

export const sqlAdvancedCourse: Course = {
  slug: 'sql-advanced',
  title: 'SQL: продвинуто',
  subtitle: 'Подзапросы, индексы, транзакции, EXPLAIN, оконные функции, JSONB и миграции',
  description:
    'Продвинутый курс по SQL для тех, кто уже уверенно пишет SELECT и JOIN. Разберём подзапросы и CTE, индексы (B-tree, GIN, составные), транзакции и уровни изоляции, EXPLAIN и оптимизацию, оконные функции, рекурсивные CTE, JSONB, представления и миграции схемы. Практикум — комплексный экзамен.',
  level: 'Средний',
  tags: ['SQL', 'PostgreSQL', 'Оптимизация', 'Backend'],
  accent: '#e38c00',
  icon: 'sql-advanced',
  outcomes: [
    'Писать подзапросы: скалярные, IN, EXISTS, коррелированные',
    'Использовать CTE и рекурсивные CTE для иерархий',
    'Проектировать индексы: B-tree, GIN, составные, покрывающие',
    'Понимать транзакции, уровни изоляции и аномалии',
    'Читать EXPLAIN и находить медленные места',
    'Применять оконные функции для аналитики',
    'Хранить и запрашивать JSONB с GIN-индексом',
    'Безопасно проводить миграции схемы (expand-contract)',
  ],
  requirements: [
    'Пройден курс «SQL: основы»',
    'Опыт написания SELECT и JOIN',
    'Любая СУБД (примеры — PostgreSQL)',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Подзапросы и DML (было sql-m3)
    // ─────────────────────────────────────────────
    {
      id: 'sql-a-m1',
      title: 'Подзапросы и DML',
      lessons: [
        {
          id: 'sql-l9',
          title: 'Подзапросы: IN, EXISTS, скалярные',
          minutes: 35,
          steps: [
            {
              id: 'sql-l9-s1',
              title: 'Три вида подзапросов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Подзапрос — это SELECT внутри другого запроса. Три вида: скалярный (возвращает одно значение), IN (проверка «есть ли во множестве»), EXISTS (проверка «есть ли хоть одна строка»).' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Скалярный подзапрос (одно значение)',
                  code: `-- Заказы выше среднего чека
SELECT id, total
FROM orders
WHERE total > (SELECT AVG(total) FROM orders)
ORDER BY total DESC;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'IN: значение в множестве',
                  code: `-- Пользователи с хотя бы одним оплаченным заказом
SELECT id, email
FROM users
WHERE id IN (
    SELECT user_id FROM orders WHERE status = 'paid'
);`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'EXISTS: проверка существования',
                  code: `-- Пользователи без заказов (безопаснее NOT IN)
SELECT u.id, u.email
FROM users u
WHERE NOT EXISTS (
    SELECT 1 FROM orders o WHERE o.user_id = u.id
);`,
                },
                { type: 'note', text: 'NOT IN с NULL — ловушка. Если в подзапросе есть хотя бы один NULL, NOT IN вернёт пустой результат (NULL ≠ NULL → NULL, весь AND → false). NOT EXISTS надёжнее. Или WHERE user_id IS NOT NULL в подзапросе.' },
                {
                  type: 'h3',
                  text: 'Подзапрос — это отношение, а не «вложенный SELECT»',
                },
                {
                  type: 'p',
                  text: 'Подзапрос возвращает отношение — набор строк и колонок, — а его вид определяется не синтаксисом, а местом, куда его поставили: справа от сравнения, после `IN`, после `EXISTS`, в `FROM` или в списке выборки. От этого зависят и требования к форме, и поведение с NULL. Скалярный подзапрос обязан вернуть одну колонку и не более одной строки: ноль строк даёт NULL, а две строки — ошибку `more than one row returned by a subquery used as an expression`. Поэтому скалярный подзапрос почти всегда агрегирует (`MAX`, `AVG`, `COUNT`) или ограничен `LIMIT 1`.',
                },
                {
                  type: 'code',
                  caption: 'Скалярный подзапрос: одно значение на весь запрос',
                  lang: 'sql',
                  code: '-- Значение можно использовать в выражении, а не только в WHERE\nSELECT id, total,\n       round(total * 100.0 / (SELECT sum(total) FROM orders), 2) AS share_pct\nFROM orders;\n\n-- Ошибка времени выполнения, если подзапрос вернул 2+ строки:\nSELECT (SELECT id FROM orders);\n-- ERROR: more than one row returned by a subquery used as an expression\n\n-- Защита: агрегат или LIMIT 1\nSELECT (SELECT total FROM orders ORDER BY total DESC, id LIMIT 1) AS top_order;',
                },
                {
                  type: 'p',
                  text: '`IN` — сокращение для `= ANY`: выражение истинно, если во множестве нашлось равное значение. `NOT IN` — это `<> ALL`, и здесь начинается трёхзначная логика. Если подзапрос вернул NULL, то `x <> NULL` даёт UNKNOWN, конъюнкция с UNKNOWN не может стать TRUE, и `NOT IN` возвращает пусто при любом `x`. `EXISTS` устроен иначе: он не сравнивает значения, а проверяет, вернул ли подзапрос хотя бы одну строку, поэтому NULL внутри него безвреден. Именно поэтому анти-джойн пишут через `NOT EXISTS`.',
                },
                {
                  type: 'code',
                  caption: 'Ловушка NOT IN с NULL',
                  lang: 'sql',
                  code: '-- В orders.user_id есть NULL (заказ без привязки к пользователю)\nSELECT count(*) FROM users\nWHERE id NOT IN (SELECT user_id FROM orders);   -- 0, хотя пользователи есть\n\n-- Логика: NOT IN (1, 2, NULL) = id <> 1 AND id <> 2 AND id <> NULL\n-- id <> NULL → UNKNOWN, значит TRUE не получится ни для одного id\n\n-- Корректный анти-джойн\nSELECT count(*) FROM users u\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);\n\n-- Или явное исключение NULL, если нужен именно IN\nSELECT count(*) FROM users\nWHERE id NOT IN (SELECT user_id FROM orders WHERE user_id IS NOT NULL);',
                },
                {
                  type: 'table',
                  caption: 'Форма подзапроса и её последствия',
                  head: ['Форма', 'Что проверяет', 'NULL', 'Во что превращается в плане'],
                  rows: [
                    ['Скалярный `(SELECT ...)`', 'значение из одной строки', 'NULL при 0 строк, ошибка при 2+', '`InitPlan` (один раз) или `SubPlan` (на строку)'],
                    ['`IN` / `= ANY`', 'равенство хотя бы одному', 'NULL ломает `NOT IN`', '`Hash Semi Join` / `Semi Join`'],
                    ['`EXISTS`', 'существование строки', 'безопасен', '`Semi Join`, с `NOT` — `Anti Join`'],
                    ['`FROM (SELECT ...)`', 'таблицу-источник', 'как обычное отношение', 'инлайнится в основной план'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Как это видит планировщик. Некоррелированный `IN` обычно превращается в `Hash Semi Join`: подзапрос выполняется один раз, результат хешируется, внешние строки проверяются по хешу — это O(N+M) вместо N×M. `EXISTS` с корреляцией даёт `Semi Join` (часто `Nested Loop Semi Join`), `NOT EXISTS` — `Anti Join`. Полу-соединение принципиально не размножает строки: если у пользователя пять оплаченных заказов, `EXISTS` вернёт его один раз, тогда как обычный `JOIN` вернёт пять, и `DISTINCT` будет лишь маскировать проблему. Если переписывание невозможно (`LIMIT` внутри, волатильная функция, `LATERAL`), остаётся узел `SubPlan`, который честно выполняется для каждой внешней строки.',
                },
                {
                  type: 'note',
                  text: 'Практическое правило: скалярный подзапрос — когда нужен ровно один агрегат по всей таблице; `IN` — когда множество маленькое, гарантированно без NULL и читаемость важнее; `EXISTS`/`NOT EXISTS` — когда важна семантика существования: анти-джойн, проверки целостности, «есть ли связанные строки». `NOT IN` по nullable-колонке — почти всегда баг, даже если сегодня данные без NULL: схема этого не гарантирует, а `NOT NULL` появится в ней не сразу.',
                },
              ],
            },
            {
              id: 'sql-l9-s2',
              title: 'Проверь себя: подзапрос',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что вернёт `SELECT id FROM orders WHERE total > (SELECT AVG(total) FROM orders)`?',
                options: [
                  { id: 'a', text: 'Все заказы' },
                  { id: 'b', text: 'Заказы, у которых total больше среднего по всем заказам' },
                  { id: 'c', text: 'Средний чек' },
                  { id: 'd', text: 'Ошибку' },
                ],
                correct: ['b'],
                explanation: 'Скалярный подзапрос `(SELECT AVG(total) FROM orders)` возвращает одно число — средний чек. WHERE total > среднее — оставляет заказы выше среднего.',
              },
            },
            {
              id: 'sql-l9-s3',
              title: 'Проверь себя: EXISTS vs IN',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему NOT EXISTS предпочтительнее NOT IN?',
                options: [
                  { id: 'a', text: 'NOT EXISTS быстрее' },
                  { id: 'b', text: 'NOT IN с NULL в подзапросе вернёт пустой результат — NOT EXISTS работает корректно' },
                  { id: 'c', text: 'NOT IN не поддерживается в PostgreSQL' },
                  { id: 'd', text: 'Это одно и то же' },
                ],
                correct: ['b'],
                explanation: 'NOT IN (1, 2, NULL) = «x ≠ 1 AND x ≠ 2 AND x ≠ NULL». Последнее всегда NULL (не true), значит всё условие false → 0 строк. NOT EXISTS такой проблемы не имеет.',
              },
            },
            {
              id: 'sql-l9-s4',
              title: 'Коррелированные подзапросы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Коррелированный подзапрос ссылается на строку внешнего запроса. Он выполняется для каждой строки внешнего запроса (или оптимизируется планировщиком в JOIN). Классика: «найти заказы, у которых сумма выше средней по этому пользователю».' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Коррелированный подзапрос',
                  code: `-- Заказы выше среднего чека КАЖДОГО пользователя
SELECT o.id, o.user_id, o.total
FROM orders o
WHERE o.total > (
    SELECT AVG(o2.total)
    FROM orders o2
    WHERE o2.user_id = o.user_id   -- корреляция: o.user_id
);`,
                },
                {
                  type: 'list',
                  items: [
                    'Коррелированный: ссылается на внешний запрос (o.user_id)',
                    'Некоррелированный: независимый (AVG(total) по всей таблице)',
                    'Коррелированный может быть медленным: выполняется для каждой строки',
                    'Планировщик часто переписывает в JOIN/LATERAL',
                    'Для «топ-1 по группе» обычно лучше ROW_NUMBER (см. оконные функции)',
                  ],
                },
                { type: 'note', text: 'На собеседовании: «чем коррелированный подзапрос отличается от обычного?» — «коррелированный ссылается на внешний запрос и выполняется для каждой строки (или переписывается в JOIN)». Это база для понимания оконных функций.' },
                {
                  type: 'h3',
                  text: 'Корреляция: подзапрос как функция от строки',
                },
                {
                  type: 'p',
                  text: 'Коррелированный подзапрос ссылается на колонки внешнего запроса, поэтому логически он вычисляется для каждой строки внешнего набора. При этом PostgreSQL умеет декореллировать: `EXISTS` и `IN` с корреляцией переписываются в semi/anti join, и подзапрос фактически выполняется один раз. Узел `SubPlan` остаётся там, где переписывание невозможно: `LIMIT`/`OFFSET` внутри, агрегат с `ORDER BY`, изменяющие данные операторы, явный `LATERAL`.',
                },
                {
                  type: 'code',
                  caption: 'Корреляция двух направлений: LATERAL и EXISTS',
                  lang: 'sql',
                  code: '-- LATERAL: единственная форма, где подзапрос в FROM видит строку users\nSELECT u.id, t.id AS order_id, t.total\nFROM users u\nLEFT JOIN LATERAL (\n    SELECT o.id, o.total\n    FROM orders o\n    WHERE o.user_id = u.id\n    ORDER BY o.total DESC\n    LIMIT 3\n) t ON true;\n\n-- Тот же результат одним проходом через оконную функцию\nWITH ranked AS (\n    SELECT user_id, id, total,\n           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) AS rn\n    FROM orders\n)\nSELECT u.id, r.id, r.total\nFROM users u\nLEFT JOIN ranked r ON r.user_id = u.id AND r.rn <= 3;',
                },
                {
                  type: 'p',
                  text: 'Семантика и цена. `EXISTS` останавливается на первой подходящей строке — это важно, когда подзапрос мог бы вернуть тысячи строк: движку нужен факт существования, а не набор. `IN` обязан собрать и, как правило, захэшировать весь набор, зато потом проверка идёт за O(1). Коррелированный агрегат (`WHERE total > (SELECT AVG(total) FROM orders o2 WHERE o2.user_id = o.user_id)`) заставляет пройти все заказы пользователя для каждой строки внешнего запроса: при 10 000 заказов у клиента и 10 000 проверяемых строк это 10^8 сравнений, тогда как оконная функция делает то же за один проход с сортировкой.',
                },
                {
                  type: 'table',
                  caption: 'Во что переписывается коррелированный подзапрос',
                  head: ['Форма', 'Что делает планировщик', 'Когда остаётся SubPlan'],
                  rows: [
                    ['`EXISTS (SELECT 1 ... WHERE o.user_id = u.id)`', '`Semi Join` (hash / merge / nested loop)', '`LIMIT`, `OFFSET` или волатильная функция внутри'],
                    ['`NOT EXISTS (...)`', '`Anti Join`', 'если нужна именно `NOT IN`-семантика с NULL'],
                    ['`x > (SELECT ... WHERE corr)`', '`InitPlan` без корреляции, `SubPlan` с корреляцией', 'ссылка на внешнюю таблицу'],
                    ['`FROM LATERAL (...)`', '`Nested Loop` с параметризованным внутренним планом', 'всегда выполняется на строку'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    '`SubPlan` в плане — сигнал: подзапрос выполняется на каждую внешнюю строку; смотрите `loops` в `EXPLAIN ANALYZE`',
                    '`Semi Join` не размножает строки: одна внешняя строка возвращается максимум один раз',
                    '`JOIN` вместо `EXISTS` размножает строки — отсюда `DISTINCT`, который маскирует проблему и стоит сортировки',
                    '`LATERAL` + `LIMIT` — правильный способ «топ-N на группу», когда нужен именно индексный доступ, а не полная сортировка',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: «чем коррелированный подзапрос отличается от обычного?» — «он ссылается на внешний запрос и логически вычисляется для каждой строки; оптимизатор часто переписывает его в semi/anti join, но не всегда». Практический вывод: если в плане `SubPlan` с большим `loops` — переписывайте в оконную функцию или `LATERAL`, а не пытайтесь «оптимизировать» сам подзапрос.',
                },
              ],
            },
            {
              id: 'sql-l9-s5',
              title: 'Практика: подзапросы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Разница между IN и EXISTS на практике: результат один, но семантика разная. EXISTS останавливается на первой найденной строке — быстрее, если строк много.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE users (id INTEGER, email TEXT);
CREATE TABLE orders (id INTEGER, user_id INTEGER, total INTEGER, status TEXT);
INSERT INTO users VALUES (1, 'a@x.com'), (2, 'b@x.com'), (3, 'c@x.com');
INSERT INTO orders VALUES
  (10, 1, 1000, 'paid'),
  (11, 1, 500, 'paid'),
  (12, 2, 2000, 'cancelled'),
  (13, 3, 300, 'new');`,
                    task: 'Через подзапрос найдите email пользователей, у которых есть хотя бы один оплаченный заказ. Колонка: email. Отсортируйте по email.',
                    solution: `SELECT email FROM users
WHERE id IN (
    SELECT user_id FROM orders WHERE status = 'paid'
)
ORDER BY email;`,
                    expected: {
                      columns: ['email'],
                      rows: [['a@x.com']],
                      order: 'order',
                    },
                    hint: 'SELECT email FROM users WHERE id IN (SELECT user_id FROM orders WHERE status = ...)',
                  },
                },
                {
                  type: 'h3',
                  text: 'Semi join и anti join без магии',
                },
                {
                  type: 'p',
                  text: 'Проверка «есть ли связанная строка» — это semi join, «нет ли связанной строки» — anti join. Отдельного синтаксиса у них нет, поэтому их пишут тремя способами, и способы не эквивалентны ни по поведению с NULL, ни по плану. `EXISTS` — самый прямой: он не размножает строки, поэтому не нужен `DISTINCT`, и корректно работает с NULL. `LEFT JOIN ... WHERE right.id IS NULL` — тот же anti join, но требует не забыть `IS NULL` и корректен только при непустом ключе справа. `NOT IN` — самый опасный: при NULL в подзапросе результат пуст.',
                },
                {
                  type: 'code',
                  caption: 'Три формы анти-джойна',
                  lang: 'sql',
                  code: '-- 1. NOT EXISTS — предпочтительно\nSELECT u.id, u.email\nFROM users u\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);\n\n-- 2. LEFT JOIN + IS NULL — то же, но зависит от NOT NULL на orders.id\nSELECT u.id, u.email\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nWHERE o.id IS NULL;\n\n-- 3. EXCEPT — множественная разность целых строк\nSELECT id FROM users\nEXCEPT\nSELECT user_id FROM orders;   -- NULL-ы считаются равными, дубликаты схлопываются',
                },
                {
                  type: 'p',
                  text: 'Что происходит на больших объёмах: `IN` должен материализовать и захэшировать весь результат подзапроса — это память и время, — а `EXISTS` может остановиться на первой строке. Разница видна, когда подзапрос большой и совпадения частые; когда множество маленькое, планировщик всё равно построит hash semi join, и формы дадут одинаковый план. Решает не запись, а план: проверьте, есть ли `Hash Semi Join`, сколько строк прошло через `loops` и сколько страниц прочитано.',
                },
                {
                  type: 'list',
                  items: [
                    '«есть ли» → `EXISTS`; «нет ли» → `NOT EXISTS`',
                    '`NOT IN` допустим, только если колонка объявлена `NOT NULL` — и это зафиксировано в схеме, а не в голове автора',
                    '`LEFT JOIN ... IS NULL` — только при `NOT NULL` на ключе справа, иначе строки с NULL не попадут в анти-джойн',
                    '`EXCEPT` сравнивает полные строки: для разных наборов колонок он не подходит',
                    '`DISTINCT` после `JOIN` — почти всегда признак того, что нужен semi join',
                  ],
                },
                {
                  type: 'note',
                  text: 'В песочнице (SQLite) `EXISTS`, `NOT EXISTS` и `IN` работают так же, а `EXCEPT` поддерживается во всех современных версиях. Ловушка с NULL в `NOT IN` воспроизводится один в один: это свойство трёхзначной логики, а не особенность PostgreSQL, поэтому проверять такие запросы можно и на локальной базе.',
                },
              ],
            },
          ],
        },
        {
          id: 'sql-l10',
          title: 'CTE: WITH для читаемости',
          minutes: 30,
          steps: [
            {
              id: 'sql-l10-s1',
              title: 'Именованные подзапросы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда подзапросов 2–3, запрос превращается в матрёшку. CTE (Common Table Expression) выносит каждый подзапрос в именованный блок WITH — читается сверху вниз, как обычный код.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Топ-3 клиента по выручке',
                  code: `WITH paid_totals AS (
    SELECT user_id, SUM(total) AS revenue
    FROM orders
    WHERE status = 'paid'
    GROUP BY user_id
),
top_users AS (
    SELECT user_id, revenue
    FROM paid_totals
    ORDER BY revenue DESC
    LIMIT 3
)
SELECT
    u.email,
    tu.revenue
FROM top_users tu
JOIN users u ON u.id = tu.user_id
ORDER BY tu.revenue DESC;`,
                },
                {
                  type: 'list',
                  items: [
                    'WITH name AS (...) — именованный подзапрос',
                    'Несколько CTE разделяются запятыми',
                    'CTE видит предыдущие CTE: top_users использует paid_totals',
                    'CTE можно использовать в JOIN, в подзапросах, в других CTE',
                    'Рекурсивные CTE (WITH RECURSIVE) — для иерархий (дерево категорий)',
                  ],
                },
                { type: 'note', text: 'Читается как рецепт: «сначала посчитали выручку по клиентам (paid_totals), потом взяли топ-3 (top_users), потом соединили с users». Такой запрос проще отлаживать: каждый CTE можно запустить отдельно.' },
                {
                  type: 'h3',
                  text: 'CTE — именованный подзапрос, а не временная таблица',
                },
                {
                  type: 'p',
                  text: '`WITH name AS (SELECT ...)` подставляет именованное отношение в основной запрос. У CTE нет собственного хранилища и статистики: это не `CREATE TEMP TABLE`, и данные не материализуются, пока планировщик сам так не решит. С PostgreSQL 12 CTE по умолчанию инлайнится, если на него ссылаются один раз и он не рекурсивный: предикаты внешнего запроса «проваливаются» внутрь, и план получается таким же, как у эквивалентного подзапроса. До 12 CTE был оптимизационным забором (optimization fence) и материализовался всегда — этим иногда пользовались как подсказкой планировщику.',
                },
                {
                  type: 'code',
                  caption: 'Когда CTE материализуется',
                  lang: 'sql',
                  code: '-- Ссылка одна: инлайнится, внешний фильтр уходит внутрь\nWITH paid AS (\n    SELECT user_id, SUM(total) AS revenue\n    FROM orders WHERE status = \'paid\'\n    GROUP BY user_id\n)\nSELECT * FROM paid WHERE revenue > 1000;\n\n-- Две ссылки: материализуется один раз и переиспользуется\nWITH paid AS (\n    SELECT user_id, SUM(total) AS revenue\n    FROM orders WHERE status = \'paid\' GROUP BY user_id\n)\nSELECT (SELECT max(revenue) FROM paid) AS best,\n       (SELECT avg(revenue) FROM paid) AS avg_rev;\n\n-- Явные указания (PostgreSQL 12+)\nWITH paid AS MATERIALIZED     (SELECT ...) SELECT ...;\nWITH paid AS NOT MATERIALIZED (SELECT ...) SELECT ...;',
                },
                {
                  type: 'p',
                  text: 'Правила материализации: CTE материализуется, если он рекурсивный, содержит изменяющие данные операторы с `RETURNING`, помечен `MATERIALIZED` или на него ссылаются больше одного раза. Во всех остальных случаях он инлайнится. Это влияет в обе стороны: инлайнинг позволяет применить индекс к отфильтрованным строкам, а материализация избавляет от повторного выполнения тяжёлого блока, но теряет статистику — планировщик не знает распределения значений внутри материализованного CTE и оценивает его строки грубо, что может испортить выбор метода соединения снаружи.',
                },
                {
                  type: 'p',
                  text: 'CTE с DML — отдельная возможность: `WITH moved AS (DELETE FROM sessions WHERE expires_at < now() RETURNING *) INSERT INTO sessions_log SELECT * FROM moved`. Один запрос, одна транзакция, без промежуточной таблицы. Важно: модифицирующий CTE выполняется до конца независимо от того, прочитал ли его основной запрос, — побочный эффект не отменяется оптимизацией.',
                },
                {
                  type: 'table',
                  caption: 'Четыре способа вынести шаг',
                  head: ['Способ', 'Где существует', 'Статистика', 'Когда выбирать'],
                  rows: [
                    ['CTE', 'внутри одного запроса', 'нет (или теряется при материализации)', 'читаемость, повторное использование внутри запроса'],
                    ['TEMP TABLE', 'объект сессии', 'есть после `ANALYZE`', 'многошаговая обработка, промежуточные результаты'],
                    ['VIEW', 'объект схемы', 'нет', 'переиспользование между запросами, права доступа'],
                    ['Подзапрос', 'выражение в запросе', 'нет, но план прозрачен', 'один короткий шаг'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Диагностика: если в `EXPLAIN` появился узел `CTE Scan`, CTE материализован; если его нет — CTE растворён в плане. Отлаживать CTE удобно по частям: скопируйте блок и выполните отдельно, заменив запятую между CTE на точку с запятой.',
                },
              ],
            },
            {
              id: 'sql-l10-s2',
              title: 'Проверь себя: CTE',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что даёт CTE (WITH) по сравнению с обычными подзапросами?',
                options: [
                  { id: 'a', text: 'Ускоряет запрос' },
                  { id: 'b', text: 'Делает запрос читаемее: каждый шаг — именованный блок, можно отладить отдельно' },
                  { id: 'c', text: 'Позволяет использовать JOIN без ON' },
                  { id: 'd', text: 'Это единственный способ сделать подзапрос' },
                ],
                correct: ['b'],
                explanation: 'CTE — про читаемость и отладку, не про скорость. Каждый блок можно запустить отдельно и проверить результат.',
              },
            },
            {
              id: 'sql-l10-s3',
              title: 'Проверь себя: синтаксис',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какое ключевое слово начинает CTE (Common Table Expression)?',
                accepted: ['with', 'WITH', 'With'],
                placeholder: 'одно слово',
                hint: 'Английское «с»',
                explanation: 'WITH name AS (SELECT ...) SELECT ... FROM name. WITH — «с этим подзапросом, сделай основной».',
              },
            },
            {
              id: 'sql-l10-s4',
              title: 'CTE vs подзапрос: когда что',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'CTE — не «всегда лучше». Иногда подзапрос читается проще. Правило: если подзапрос один и короткий — можно и подзапрос. Если 2+ или длинный — CTE.' },
                {
                  type: 'table',
                  caption: 'CTE vs подзапрос',
                  head: ['Ситуация', 'Лучше'],
                  rows: [
                    ['Один простой подзапрос', 'Подзапрос (короче)'],
                    ['2+ подзапросов', 'CTE (читается сверху вниз)'],
                    ['Подзапрос используется 2+ раз', 'CTE (один раз определили)'],
                    ['Нужна рекурсия (иерархия)', 'CTE (WITH RECURSIVE)'],
                    ['Нужно отладить по шагам', 'CTE (каждый блок отдельно)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'CTE в PostgreSQL: MATERIALIZED и NOT MATERIALIZED',
                  code: `-- По умолчанию CTE в PostgreSQL 12+ может инлайниться
WITH paid AS (
    SELECT user_id, SUM(total) AS revenue
    FROM orders WHERE status = 'paid'
    GROUP BY user_id
)
SELECT * FROM paid WHERE revenue > 1000;

-- Принудительно материализовать (полезно, если CTE тяжёлый и используется 2+ раз)
WITH paid AS MATERIALIZED (
    SELECT ...
)
SELECT ...

-- Принудительно инлайнить (как обычный подзапрос)
WITH paid AS NOT MATERIALIZED (...)
SELECT ...`,
                },
                { type: 'note', text: 'На собеседовании middle: «CTE — это временная таблица?» — «нет, это именованный подзапрос; в PostgreSQL 12+ может инлайниться, если не используется дважды или не помечен MATERIALIZED». MATERIALIZED — когда хотите «посчитать один раз и переиспользовать».' },
                {
                  type: 'h3',
                  text: 'Materialization — это про план, а не про стиль',
                },
                {
                  type: 'p',
                  text: 'Выбор между CTE и подзапросом влияет на план только через материализацию. Инлайнинг даёт планировщику полную свободу: он видит предикаты, может протолкнуть фильтр внутрь, использовать индекс и точнее оценить кардинальность. Материализация фиксирует результат: предикаты снаружи уже не попадут внутрь, зато тяжёлый блок не будет выполнен дважды. Отсюда типичная ошибка: CTE «для читаемости» обернул `SELECT *` по миллиону строк, а снаружи стоит `WHERE id = 5` — при материализации это полный скан, при инлайнинге — Index Scan.',
                },
                {
                  type: 'code',
                  caption: 'Материализация в обе стороны',
                  lang: 'sql',
                  code: '-- Плохо: материализация мешает предикату\nWITH all_orders AS MATERIALIZED (SELECT * FROM orders)\nSELECT * FROM all_orders WHERE id = 5;        -- Seq Scan по 1M строк\n\n-- Хорошо: тот же смысл, но без забора\nWITH all_orders AS NOT MATERIALIZED (SELECT * FROM orders)\nSELECT * FROM all_orders WHERE id = 5;        -- Index Scan\n\n-- Обратный случай: блок тяжёлый и нужен дважды\nWITH stats AS MATERIALIZED (\n    SELECT user_id, count(*) AS cnt, sum(total) AS revenue\n    FROM orders GROUP BY user_id\n)\nSELECT s1.user_id\nFROM stats s1\nJOIN stats s2 ON s1.user_id = s2.user_id\nWHERE s1.cnt > s2.cnt;',
                },
                {
                  type: 'p',
                  text: 'Ограничения инлайнинга: рекурсивный CTE инлайнить нельзя, `MATERIALIZED` запрещает инлайнинг принудительно, а две и более ссылки включают материализацию автоматически. Есть и обратный эффект: материализованный CTE не имеет статистики, поэтому планировщик оценивает его строки по эвристике (часто по числу страниц результата), и внешний `JOIN` может выбрать неудачный метод. Лечится отказом от материализации или переносом шага в `TEMP TABLE` с последующим `ANALYZE`.',
                },
                {
                  type: 'list',
                  items: [
                    'Один короткий подзапрос — подзапрос: текста меньше, план идентичен',
                    'Два и более шагов или повторное использование — CTE',
                    'Нужна рекурсия — `WITH RECURSIVE`, альтернативы в одном запросе нет',
                    'Тяжёлый блок нужен дважды — `AS MATERIALIZED`, иначе получите двойное выполнение',
                    'Нужен барьер, чтобы планировщик не протолкнул фильтр внутрь, — `MATERIALIZED`, но осознанно',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании middle: «CTE — это временная таблица?» — «нет, это именованный подзапрос; в PostgreSQL 12+ он инлайнится при единственной ссылке и материализуется при двух и более ссылках или по указанию `MATERIALIZED`». «Влияет ли CTE на скорость?» — «Может, и в обе стороны: инлайнинг даёт предикаты и статистику, материализация — однократное выполнение».',
                },
              ],
            },
            {
              id: 'sql-l10-s5',
              title: 'Практика: CTE для фильтра по агрегату',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'CTE удобен, когда нужно сначала посчитать агрегат, а потом отфильтровать по нему. HAVING тоже умеет, но CTE читается лучше, когда агрегатов несколько.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE orders (id INTEGER, user_id INTEGER, total INTEGER, status TEXT);
INSERT INTO orders VALUES
  (1, 1, 1000, 'paid'),
  (2, 1, 500, 'paid'),
  (3, 2, 2000, 'paid'),
  (4, 2, 500, 'cancelled'),
  (5, 3, 300, 'new');`,
                    task: 'Через CTE найдите пользователей, у которых сумма оплаченных заказов больше 1000. Колонки: user_id, revenue. Отсортируйте по user_id.',
                    solution: `WITH paid AS (
    SELECT user_id, SUM(total) AS revenue
    FROM orders
    WHERE status = 'paid'
    GROUP BY user_id
)
SELECT user_id, revenue
FROM paid
WHERE revenue > 1000
ORDER BY user_id;`,
                    expected: {
                      columns: ['user_id', 'revenue'],
                      rows: [
                        [1, 1500],
                        [2, 2000],
                      ],
                      order: 'order',
                    },
                    hint: 'WITH paid AS (SELECT user_id, SUM(total) FROM orders WHERE status = ...) SELECT ... WHERE revenue > ...',
                  },
                },
                {
                  type: 'h3',
                  text: 'Сначала агрегат, потом фильтр',
                },
                {
                  type: 'p',
                  text: 'Фильтр по результату агрегата пишется либо в `HAVING`, либо через CTE — логически это одно и то же, но возможности разные. `HAVING` видит только агрегаты того же `GROUP BY`. CTE позволяет переиспользовать агрегированный набор: соединить его с `users`, отсортировать, отфильтровать по оконной функции, передать в несколько ветвей `UNION`. Порядок логической обработки запроса: `FROM → WHERE → GROUP BY → HAVING → оконные функции → SELECT → DISTINCT → ORDER BY → LIMIT`. Из него следует, что оконную функцию нельзя использовать в `WHERE` и `HAVING` — только в CTE или подзапросе.',
                },
                {
                  type: 'code',
                  caption: 'CTE вместо HAVING, когда агрегат нужен дальше',
                  lang: 'sql',
                  code: '-- Эквивалент через HAVING (один агрегат, ничего больше не нужно)\nSELECT user_id, SUM(total) AS revenue\nFROM orders WHERE status = \'paid\'\nGROUP BY user_id\nHAVING SUM(total) > 1000;\n\n-- CTE: агрегат переиспользуется — соединение с users и ранжирование\nWITH paid AS (\n    SELECT user_id, SUM(total) AS revenue, COUNT(*) AS orders_cnt\n    FROM orders WHERE status = \'paid\'\n    GROUP BY user_id\n)\nSELECT u.email, p.revenue, p.orders_cnt,\n       RANK() OVER (ORDER BY p.revenue DESC) AS place\nFROM paid p\nJOIN users u ON u.id = p.user_id\nWHERE p.revenue > 1000\nORDER BY p.revenue DESC;',
                },
                {
                  type: 'p',
                  text: 'Тонкость с `WHERE` внутри CTE: фильтр `status = \'paid\'` обязан стоять до `GROUP BY`. Если вынести его наружу, вы отфильтруете уже просуммированные строки и получите неверные суммы — ошибка, которая не падает, а тихо искажает отчёт. Правило разделения: условие на исходную строку — внутри CTE, условие на агрегат — снаружи, условие на оконную функцию — во втором CTE. Проверка сходимости: сумма `revenue` по всем строкам CTE должна равняться `SELECT SUM(total) FROM orders WHERE status = \'paid\'`.',
                },
                {
                  type: 'list',
                  items: [
                    'Условие на строку — `WHERE` внутри CTE',
                    'Условие на агрегат — `HAVING` или внешний `WHERE`',
                    'Условие на оконную функцию — только снаружи, вторым CTE',
                    '`COUNT(*)` и `COUNT(col)` считают по-разному: второй игнорирует NULL',
                    '`SUM` по пустому набору даёт NULL, а не 0, — при отчётах нужен `COALESCE`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Песочница использует SQLite: `WITH`, `HAVING` и оконные функции (с 3.25) поддерживаются, синтаксис совпадает. Отличие только в типах: SQLite динамически типизирован, поэтому `SUM(total)` вернёт целое или REAL, а не `numeric`, и делить нацело нужно явно.',
                },
              ],
            },
          ],
        },
        {
          id: 'sql-l11',
          title: 'INSERT, UPDATE, DELETE',
          minutes: 30,
          steps: [
            {
              id: 'sql-l11-s1',
              title: 'Изменение данных',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'DML: три команды',
                  code: `-- INSERT: добавить строку
INSERT INTO users (email, name)
VALUES ('anna@example.com', 'Анна');

-- Несколько строк одной командой
INSERT INTO users (email, name) VALUES
    ('a@example.com', 'Алиса'),
    ('b@example.com', 'Боб');

-- UPDATE: изменить
UPDATE orders
SET status = 'shipped'
WHERE id = 42;

-- ОПАСНО: UPDATE без WHERE обновит ВСЕ строки!
UPDATE orders SET status = 'cancelled';

-- DELETE: удалить
DELETE FROM orders WHERE id = 42 AND status = 'new';

-- ОПАСНО: DELETE без WHERE удалит ВСЁ
DELETE FROM orders;`,
                },
                { type: 'note', text: 'Правило: перед UPDATE/DELETE всегда сначала SELECT с тем же WHERE. Проверьте, что это те строки. Это спасает от «обновил всю таблицу».' },
                {
                  type: 'h3',
                  text: 'UPDATE не перезаписывает строку, а создаёт новую версию',
                },
                {
                  type: 'p',
                  text: 'В PostgreSQL `UPDATE` физически не меняет существующий кортеж: он записывает новую версию строки, а старую помечает мёртвой. Индексные записи на старую версию остаются до очистки, поэтому массовое обновление порождает столько же новых версий и WAL-записей, сколько строк затронуто. Если обновляемая колонка не входит ни в один индекс и на странице есть свободное место (за это отвечает `fillfactor`), PostgreSQL делает HOT-обновление: новая версия кладётся на ту же страницу, а все индексы продолжают указывать на неё. Во всех остальных случаях к каждому индексу добавляется новая запись, и таблица с индексами раздувается (bloat), пока `autovacuum` не уберёт мёртвые версии.',
                },
                {
                  type: 'code',
                  caption: 'Безопасный UPDATE и пакетная обработка',
                  lang: 'sql',
                  code: '-- 1. Всегда сначала SELECT с тем же WHERE\nBEGIN;\nSELECT count(*) FROM orders\nWHERE status = \'new\' AND created_at < \'2025-01-01\';\n-- цифра совпала с ожиданием — только теперь меняем\nUPDATE orders SET status = \'cancelled\'\nWHERE status = \'new\' AND created_at < \'2025-01-01\';\nCOMMIT;   -- или ROLLBACK, если count не тот\n\n-- 2. UPDATE не умеет LIMIT: пакет ограничивают через ctid\nUPDATE orders o\nSET status = \'archived\'\nFROM (SELECT ctid FROM orders\n      WHERE status = \'cancelled\'\n      LIMIT 1000) batch\nWHERE o.ctid = batch.ctid;\n\n-- 3. Изменение с данными другой таблицы\nUPDATE orders o\nSET total = o.total * 2\nFROM users u\nWHERE u.id = o.user_id AND u.vip;\n\nDELETE FROM sessions s\nUSING users u\nWHERE s.user_id = u.id AND u.deleted_at IS NOT NULL;',
                },
                {
                  type: 'table',
                  caption: 'DELETE, TRUNCATE, DROP',
                  head: ['Команда', 'Что делает', 'Цена', 'Когда'],
                  rows: [
                    ['`DELETE`', 'построчно, с `WHERE`, триггеры, `RETURNING`', 'MVCC-версии, WAL, медленно на миллионах строк', 'выборочное удаление'],
                    ['`TRUNCATE`', 'очищает таблицу целиком, `ACCESS EXCLUSIVE`, `RESTART IDENTITY` опционально', 'мгновенно, но блокирует таблицу', 'очистка таблицы целиком'],
                    ['`DROP`', 'удаляет объект схемы', 'необратимо, зависит от зависимостей', 'вывод таблицы из эксплуатации'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Блокировки и «потерянное обновление». `UPDATE` берёт `ROW EXCLUSIVE` на таблицу и блокировку на изменяемую строку до конца транзакции: конкурентный `UPDATE` той же строки ждёт коммита. В `Read Committed` после ожидания PostgreSQL перечитывает новую версию строки и заново проверяет `WHERE` (механизм EvalPlanQual), поэтому `SET balance = balance - 100` безопасен, а `SET balance = 500`, вычисленный в приложении, — нет: второй писатель затрёт результат первого. Арифметика должна жить в самом `SET`.',
                },
                {
                  type: 'note',
                  text: 'Прод-гигиена: `statement_timeout` и `lock_timeout` на сессии, обновления батчами по 1000–10 000 строк с паузами, для больших чисток — `DROP PARTITION` вместо `DELETE`. И правило, которое не устареет: перед `UPDATE`/`DELETE` выполните `SELECT` с тем же `WHERE` в той же транзакции.',
                },
              ],
            },
            {
              id: 'sql-l11-s2',
              title: 'Проверь себя: безопасность',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт, если выполнить `UPDATE orders SET status = \'cancelled\'` без WHERE?',
                options: [
                  { id: 'a', text: 'Ошибка — UPDATE требует WHERE' },
                  { id: 'b', text: 'Все заказы в таблице получат статус cancelled' },
                  { id: 'c', text: 'Изменится только первый заказ' },
                  { id: 'd', text: 'Ничего не произойдёт' },
                ],
                correct: ['b'],
                explanation: 'UPDATE без WHERE — «применить ко всем строкам». Все заказы станут cancelled. Всегда SELECT с WHERE перед UPDATE.',
              },
            },
            {
              id: 'sql-l11-s3',
              title: 'Проверь себя: DML',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и что она делает',
                pairs: [
                  { left: 'INSERT INTO', right: 'Добавить новую строку' },
                  { left: 'UPDATE ... SET', right: 'Изменить существующие строки' },
                  { left: 'DELETE FROM', right: 'Удалить строки' },
                  { left: 'SELECT', right: 'Прочитать данные' },
                ],
                explanation: 'INSERT — создать, UPDATE — изменить, DELETE — удалить, SELECT — прочитать.',
              },
            },
            {
              id: 'sql-l11-s4',
              title: 'UPSERT и RETURNING',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'UPSERT (INSERT ... ON CONFLICT) — «вставь или обнови, если уже есть». Классика: идемпотентный consumer — повторная обработка события не создаёт дубликат. RETURNING — вернуть значения из изменённых строк за один запрос (без второго SELECT).' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'UPSERT + RETURNING (PostgreSQL)',
                  code: `-- UPSERT: вставить, если нет; обновить, если есть
INSERT INTO users (email, name)
VALUES ('anna@example.com', 'Анна')
ON CONFLICT (email)
DO UPDATE SET name = EXCLUDED.name
RETURNING id, email, name;
-- Вернёт: id=1, email=anna@example.com, name=Анна

-- RETURNING при INSERT
INSERT INTO orders (user_id, total)
VALUES (1, 1000)
RETURNING id, created_at;

-- RETURNING при UPDATE
UPDATE orders SET status = 'paid'
WHERE id = 42
RETURNING id, status, updated_at;

-- RETURNING при DELETE
DELETE FROM sessions
WHERE expires_at < NOW()
RETURNING user_id;   -- кто разлогинен`,
                },
                {
                  type: 'list',
                  items: [
                    'ON CONFLICT (col) — по какому constraint ловить дубликат',
                    'EXCLUDED — «строка, которую пытались вставить»',
                    'RETURNING — «вернуть значения из изменённых строк»',
                    'В MySQL — INSERT ... ON DUPLICATE KEY UPDATE (без RETURNING)',
                    'RETURNING есть в PostgreSQL, SQLite, MariaDB; в MySQL — нет',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle backend: «как сделать UPSERT в PostgreSQL?» — «INSERT ... ON CONFLICT (col) DO UPDATE SET ... RETURNING». «Зачем RETURNING?» — «получить id/значения без второго SELECT». Без UPSERT идемпотентность consumer-а не сделать.' },
                {
                  type: 'h3',
                  text: 'ON CONFLICT: арбитр, спекулятивная вставка, RETURNING',
                },
                {
                  type: 'p',
                  text: '`INSERT ... ON CONFLICT` требует арбитра — уникальный индекс или уникальное ограничение по тем колонкам, конфликт с которыми нужно поймать. Внутри PostgreSQL пытается вставить строку «спекулятивно»: при конфликте вставка отменяется, и выполняется альтернативная ветка. `DO NOTHING` при конфликте не возвращает строку — `RETURNING` будет пустым. `DO UPDATE` видит существующую строку как обычную таблицу, а предлагаемую к вставке — как псевдотаблицу `EXCLUDED`.',
                },
                {
                  type: 'code',
                  caption: 'Идемпотентный UPSERT с защитой от лишних записей',
                  lang: 'sql',
                  code: '-- Повторный вебхук обновляет подписку, а не создаёт вторую\nINSERT INTO subscriptions (user_id, plan, period_end)\nVALUES (42, \'pro\', now() + interval \'1 month\')\nON CONFLICT (user_id) DO UPDATE\nSET plan       = EXCLUDED.plan,\n    period_end = GREATEST(subscriptions.period_end, EXCLUDED.period_end),\n    updated_at = now()\nWHERE subscriptions.plan IS DISTINCT FROM EXCLUDED.plan\n   OR subscriptions.period_end < EXCLUDED.period_end\nRETURNING user_id, plan, period_end, (xmax = 0) AS inserted;\n\n-- xmax = 0 → строка вставлена, иначе обновлена (эвристика, не гарантия)\n\n-- Массовый UPSERT из staging-таблицы\nINSERT INTO users (email, name)\nSELECT email, name FROM staging_users\nON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;\n\n-- DO NOTHING: при конфликте RETURNING пуст\nINSERT INTO users (email) VALUES (\'a@x.com\')\nON CONFLICT DO NOTHING\nRETURNING id;',
                },
                {
                  type: 'p',
                  text: 'Подводные камни. Арбитр обязан быть уникальным, иначе ошибка `there is no unique or exclusion constraint matching the ON CONFLICT specification`; отложенные (`DEFERRABLE`) уникальные ограничения арбитрами не работают. Один оператор не может дважды изменить одну строку: если во входном наборе есть дубли по ключу, PostgreSQL вернёт `ON CONFLICT DO UPDATE command cannot affect row a second time` — вход нужно дедуплицировать (`DISTINCT ON (email)`). Конкурентные UPSERT по нескольким ключам в разном порядке дают взаимную блокировку, поэтому ключи сортируют перед вставкой.',
                },
                {
                  type: 'table',
                  caption: 'Ветки UPSERT',
                  head: ['Ветка', 'Поведение', 'Когда'],
                  rows: [
                    ['`DO NOTHING`', 'конфликт игнорируется, строка не возвращается', 'идемпотентная вставка «если нет», без нужды в id'],
                    ['`DO UPDATE`', 'обновляет существующую строку, `RETURNING` вернёт её', 'нужен id/состояние строки в ответе'],
                    ['`DO UPDATE ... WHERE`', 'обновляет только при выполнении условия', 'не перезаписывать неизменённые данные, не плодить версии'],
                    ['`ON CONFLICT ON CONSTRAINT`', 'арбитр — именованное ограничение', 'когда имя ограничения стабильно и известно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Синтаксис в других СУБД: MySQL — `INSERT ... ON DUPLICATE KEY UPDATE` (без `RETURNING`), SQLite — `ON CONFLICT (col) DO UPDATE` с `RETURNING` с версии 3.35. В песочницах на SQLite поддержка `RETURNING` зависит от версии движка, поэтому учебные примеры с UPSERT лучше проверять на PostgreSQL.',
                },
              ],
            },
            {
              id: 'sql-l11-s5',
              title: 'Проверь себя: UPSERT',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `INSERT ... ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name`?',
                options: [
                  { id: 'a', text: 'Всегда вставляет новую строку' },
                  { id: 'b', text: 'Вставляет; если email уже есть — обновляет name' },
                  { id: 'c', text: 'Всегда обновляет существующую строку' },
                  { id: 'd', text: 'Удаляет дубликат по email' },
                ],
                correct: ['b'],
                explanation: 'UPSERT: «вставь, но если конфликт по email — обнови name значением из EXCLUDED (то, что пытались вставить)». Классика для идемпотентной обработки: повторный INSERT не создаёт дубликат, а обновляет.',
              },
            },
          ],
        },
        {
          id: 'sql-l12',
          title: 'Практика: реальные задачи',
          minutes: 40,
          steps: [
            {
              id: 'sql-l12-s1',
              title: 'Поиск аномалий в данных',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Самая частая практическая задача — найти данные, которые не должны существовать. Дубли, отрицательные суммы, «висячие» связи.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Четыре шаблона',
                  code: `-- Дубли по email
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;

-- Заказы с отрицательной суммой или NULL
SELECT id, total, status FROM orders
WHERE total < 0 OR total IS NULL OR status IS NULL;

-- Заказы без позиций
SELECT o.id, o.status, o.total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
WHERE oi.id IS NULL;

-- Заказы с несуществующим пользователем
SELECT o.id, o.user_id
FROM orders o
LEFT JOIN users u ON u.id = o.user_id
WHERE u.id IS NULL;`,
                },
                { type: 'note', text: 'Первый и четвёртый запросы стоит держать в чек-листе «проверка данных после миграции». Если после миграции они возвращают строки — что-то сломалось.' },
                {
                  type: 'h3',
                  text: 'Anti-join как инструмент аудита',
                },
                {
                  type: 'p',
                  text: 'Самая частая практическая задача — найти строки, которых не должно быть, или связи, которых не должно существовать. Для этого есть четыре шаблона: группировка с `HAVING` (дубли), `NOT EXISTS` (сироты), оконная нумерация (какая именно из дублирующихся строк лишняя) и `EXCEPT` (сравнение двух источников целиком). `NOT IN` в таких проверках опасен: одна NULL-строка в подзапросе делает результат пустым, и вы решите, что данных нет, хотя они есть.',
                },
                {
                  type: 'code',
                  caption: 'Четыре проверки, которые ловят почти всё',
                  lang: 'sql',
                  code: '-- 1. Дубли по естественному ключу\nSELECT email, count(*) AS cnt\nFROM users GROUP BY email HAVING count(*) > 1;\n\n-- 2. Сироты: заказы без существующего пользователя\nSELECT o.id, o.user_id\nFROM orders o\nWHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = o.user_id);\n\n-- 3. Какая именно строка лишняя (нужен id для удаления)\nSELECT id, email, rn FROM (\n    SELECT id, email,\n           ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn\n    FROM users\n) t WHERE rn > 1;\n\n-- 4. Сравнение источников: что есть в staging, но нет в основной таблице\nSELECT id FROM staging_orders\nEXCEPT\nSELECT id FROM orders;',
                },
                {
                  type: 'p',
                  text: '`EXCEPT` сравнивает целые строки и трактует NULL как равные — это удобно для сверки «один в один», но требует одинакового набора и типов колонок. Симметричная разность — два `EXCEPT` (в одну и другую сторону) или `FULL OUTER JOIN` с условием `IS NULL` по обеим сторонам. Для больших таблиц дешевле anti-join по индексу, чем сортировка/хеширование всего набора, которую делает `EXCEPT`.',
                },
                {
                  type: 'list',
                  items: [
                    'Проверка сирот: `NOT EXISTS`, а не `NOT IN`',
                    'Внешние ключи не создают индексы автоматически — anti-join по FK часто идёт Seq Scan по дочерней таблице',
                    'Дубли ищут по естественному ключу, а не по суррогатному `id`: он уникален по построению',
                    'Для аудита сохраняйте проверки отдельным SQL-файлом и запускайте после каждой миграции',
                    'Результат всех проверок должен быть пустым — это и есть критерий успеха',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если проверка сирот внезапно вернула миллионы строк, сначала посмотрите на типы: сравнение `integer` с `text` или разные collation могут дать ложные несовпадения. И проверьте, не появился ли в данных NULL — `NOT EXISTS` его переживёт, а наивный `JOIN ... WHERE` может исказить картину.',
                },
              ],
            },
            {
              id: 'sql-l12-s2',
              title: 'Сверка: UI vs БД',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Сумма заказа vs сумма позиций',
                  code: `SELECT
    o.id,
    o.total                     AS stored_total,
    SUM(oi.quantity * oi.price) AS computed_total,
    o.total - SUM(oi.quantity * oi.price) AS diff
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.total
HAVING o.total != SUM(oi.quantity * oi.price);
-- Если есть строки — сумма в заказе не совпадает с суммой позиций. Это баг.`,
                },
                { type: 'p', text: 'Классическая проверка: сумма из UI = сумма из API = сумма из БД. SQL-запрос должен восстановить то, что видит пользователь.' },
                {
                  type: 'h3',
                  text: 'Fan-out: почему JOIN размножает строки',
                },
                {
                  type: 'p',
                  text: 'Соединение «один-ко-многим» возвращает по строке на каждую дочернюю запись. Для сумм это не проблема, если суммируется аддитивная величина из дочерней таблицы: `SUM(quantity * price)` не зависит от того, сколько раз строка позиции попала в выборку. Но `SUM(o.total)` в таком соединении завышает результат в число позиций, а `COUNT(*)` считает позиции, а не заказы. Ошибка не падает — цифра просто становится неверной, и именно поэтому сверку надо писать через предварительную агрегацию.',
                },
                {
                  type: 'code',
                  caption: 'Сверка без fan-out',
                  lang: 'sql',
                  code: '-- Плохо: o.total умножается на число позиций\nSELECT o.id, SUM(o.total) AS wrong_total,\n       SUM(oi.quantity * oi.price) AS computed\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id;\n\n-- Хорошо: сначала агрегируем дочернюю таблицу, потом соединяем\nWITH items AS (\n    SELECT order_id, SUM(quantity * price) AS computed\n    FROM order_items\n    GROUP BY order_id\n)\nSELECT o.id, o.total, i.computed,\n       o.total - COALESCE(i.computed, 0) AS diff\nFROM orders o\nLEFT JOIN items i ON i.order_id = o.id\nWHERE o.total IS DISTINCT FROM COALESCE(i.computed, 0)\nORDER BY o.id;',
                },
                {
                  type: 'p',
                  text: '`IS DISTINCT FROM` — NULL-безопасный вариант `<>`: он считает NULL отличным от любого значения, тогда как обычное сравнение даёт UNKNOWN и строка выпадает из результата. Для заказа без позиций `SUM` в CTE вернёт NULL, поэтому нужен `COALESCE(..., 0)` — иначе расхождение «заказ есть, позиций нет» останется незамеченным. Вторая тонкость — типы: деньги считают в `numeric(12,2)`, а не в `float`, иначе копейки разъедутся; для сравнения вещественных нужен допуск.',
                },
                {
                  type: 'list',
                  items: [
                    'Сверяйте три уровня: что показывает UI, что отдаёт API, что лежит в БД',
                    'Сначала агрегируйте каждую 1:N-таблицу отдельно, только потом соединяйте',
                    '`IS DISTINCT FROM` вместо `<>`, когда сравниваемые колонки nullable',
                    'Отрицательные суммы, NULL в обязательных полях и дубли проверяйте до сверки сумм',
                    'Сверка должна быть детерминированной: `ORDER BY` и явный `LIMIT` для отчёта',
                  ],
                },
                {
                  type: 'note',
                  text: 'Практический пример: заказ 300 в песочнице имеет позицию на 100, разница 200 — это либо баг кода, который пишет `total`, либо недописанная миграция. Настоящая находка формулируется так: «заказ 300, сохранено 300, посчитано 100, расхождение 200», а не «есть расхождения».',
                },
              ],
            },
            {
              id: 'sql-l12-s3',
              title: 'Проверь себя: дубли',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Напишите запрос: найти email, которые встречаются в users больше одного раза.',
                accepted: [
                  'SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1',
                  'SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;',
                  'SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1',
                  'SELECT email FROM users GROUP BY email HAVING COUNT(*) > 1;',
                ],
                placeholder: 'SELECT ...',
                hint: 'GROUP BY email + HAVING COUNT(*) > 1',
                explanation: 'SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;',
              },
            },
            {
              id: 'sql-l12-s4',
              title: 'Проверь себя: итог',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой запрос найдёт заказы, у которых total не совпадает с суммой позиций?',
                options: [
                  { id: 'a', text: 'SELECT * FROM orders WHERE total != order_items.price' },
                  { id: 'b', text: 'SELECT o.id FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id, o.total HAVING o.total != SUM(oi.quantity * oi.price)' },
                  { id: 'c', text: 'SELECT * FROM orders WHERE total IS NULL' },
                  { id: 'd', text: 'SELECT COUNT(*) FROM orders' },
                ],
                correct: ['b'],
                explanation: 'Нужно соединить orders и order_items, сгруппировать по заказу, посчитать SUM(quantity * price) и сравнить с сохранённым total через HAVING.',
              },
            },
            {
              id: 'sql-l12-s5',
              title: 'Практика: сверка данных',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Задача из реальной жизни: после миграции проверить, что сумма заказа совпадает с суммой позиций. Если нет — баг в коде, который пишет в БД, или в миграции.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE orders (id INTEGER, total INTEGER);
CREATE TABLE order_items (id INTEGER, order_id INTEGER, quantity INTEGER, price INTEGER);
INSERT INTO orders VALUES (1, 1000), (2, 500), (3, 300);
INSERT INTO order_items VALUES
  (10, 1, 2, 500),
  (11, 2, 1, 500),
  (12, 3, 1, 100);`,
                    task: 'Найдите заказы, у которых orders.total не совпадает с SUM(order_items.quantity * order_items.price). Колонки: id, total, computed. Отсортируйте по id.',
                    solution: `SELECT o.id, o.total, SUM(oi.quantity * oi.price) AS computed
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.total
HAVING o.total != SUM(oi.quantity * oi.price)
ORDER BY o.id;`,
                    expected: {
                      columns: ['id', 'total', 'computed'],
                      rows: [
                        [3, 300, 100],
                      ],
                      order: 'order',
                    },
                    hint: 'JOIN orders и order_items, GROUP BY o.id, HAVING o.total != SUM(oi.quantity * oi.price)',
                  },
                },
                {
                  type: 'h3',
                  text: 'Сверка как регулярная процедура',
                },
                {
                  type: 'p',
                  text: 'Разовая проверка не имеет ценности: ценность имеет инвариант, который проверяется после каждой миграции и после каждого релиза. Инвариант формулируется как пустое множество нарушителей: «нет заказов, у которых `total` не равен сумме позиций», «нет позиций, ссылающихся на удалённые заказы». Такой запрос можно положить в CI и гонять на копии прод-данных.',
                },
                {
                  type: 'code',
                  caption: 'Полная сверка в обе стороны',
                  lang: 'sql',
                  code: 'WITH items AS (\n    SELECT order_id, SUM(quantity * price) AS computed\n    FROM order_items\n    GROUP BY order_id\n)\nSELECT COALESCE(o.id, i.order_id) AS order_id,\n       o.total,\n       i.computed\nFROM orders o\nFULL OUTER JOIN items i ON i.order_id = o.id\nWHERE o.total IS DISTINCT FROM i.computed\nORDER BY order_id;',
                },
                {
                  type: 'p',
                  text: 'Зачем `FULL OUTER JOIN`: `LEFT JOIN` ловит только заказы без позиций и расхождения, но пропускает позиции, ссылающиеся на несуществующий заказ, — а это как раз следствие удаления заказа без каскада. `COALESCE` выбирает id с той стороны, где он есть. Для отчёта полезно добавить классификацию: `CASE WHEN o.id IS NULL THEN \'нет заказа\' WHEN i.order_id IS NULL THEN \'нет позиций\' ELSE \'расхождение суммы\' END`.',
                },
                {
                  type: 'list',
                  items: [
                    'SQLite: `FULL OUTER JOIN` поддержан с 3.39; в старых средах — `LEFT JOIN` + `UNION ALL` встречного `LEFT JOIN`',
                    'Нарушителей удобно складывать в отдельную таблицу аудита, а не читать глазами',
                    'Запускайте сверку в период низкой нагрузки: полный скан двух таблиц — тяжёлая операция',
                    'Расхождение — симптом: причина либо в коде записи, либо в миграции, которая перенесла данные частично',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверку стоит превратить в инструмент: параметризовать по диапазону `created_at`, выводить `order_id`, сохранённое значение, вычисленное значение и разницу. Тогда по результату сразу видно, это массовый сдвиг (ошибка формулы) или единичные строки (ручные правки в базе).',
                },
              ],
            },

            {
              id: 'sql-l12-s6',
              title: 'Проверьте уровень изоляции',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой уровень изоляции PostgreSQL по умолчанию для обычной транзакции?',
                options: [
                  {
                    id: 'a',
                    text: 'READ COMMITTED'
                  },
                  {
                    id: 'b',
                    text: 'READ UNCOMMITTED'
                  },
                  {
                    id: 'c',
                    text: 'REPEATABLE READ'
                  },
                  {
                    id: 'd',
                    text: 'SERIALIZABLE'
                  }
                ],
                correct: [
                  'a'
                ],
                explanation: 'В PostgreSQL READ UNCOMMITTED фактически работает как READ COMMITTED. По умолчанию каждый statement видит снимок на начало этого statement.'
              }
            },
            {
              id: 'sql-l12-s7',
              title: 'Сопоставьте аномалии транзакций',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте аномалию и описание.',
                pairs: [
                  {
                    left: 'Dirty read',
                    right: 'Чтение незакоммиченных данных другой транзакции'
                  },
                  {
                    left: 'Non-repeatable read',
                    right: 'Повторное чтение строки даёт другое значение'
                  },
                  {
                    left: 'Phantom read',
                    right: 'Повторный предикатный запрос видит новые/исчезнувшие строки'
                  },
                  {
                    left: 'Lost update',
                    right: 'Конкурирующая запись перетирает чужое изменение'
                  }
                ],
                explanation: 'Аномалии отличаются тем, что именно меняется между чтениями или записями. Уровень изоляции и явные блокировки определяют, какие из них предотвращаются.'
              }
            },
            {
              id: 'sql-l12-s8',
              title: 'Код: безопасный UPSERT',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Сделайте UPSERT по уникальному email: при конфликте обновляйте display_name.',
                starterCode: 'INSERT INTO users (email, display_name) VALUES (\'a@b.test\', \'Ada\');',
                placeholder: 'INSERT INTO users (email, display_name) VALUES (\'a@b.test\', \'Ada\') ON CONFLICT (email) DO UPDATE SET display_name = EXCLUDED.display_name;',
                mustInclude: [
                  {
                    pattern: 'ON\\s+CONFLICT\\s*\\(\\s*email\\s*\\)',
                    message: 'Обработайте конфликт по email'
                  },
                  {
                    pattern: 'DO\\s+UPDATE',
                    message: 'Обновляйте существующую запись'
                  },
                  {
                    pattern: 'EXCLUDED\\.display_name',
                    message: 'Используйте значение из входящей строки'
                  }
                ],
                explanation: 'ON CONFLICT требует уникального ограничения или индекса по указанному ключу. EXCLUDED содержит значения строки, которую пытались вставить.'
              }
            },
            {
              id: 'sql-l12-s9',
              title: 'Проверьте индекс по плану',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения об EXPLAIN ANALYZE верны?',
                options: [
                  {
                    id: 'a',
                    text: 'Запрос реально выполняется'
                  },
                  {
                    id: 'b',
                    text: 'Можно сравнить estimated и actual rows'
                  },
                  {
                    id: 'c',
                    text: 'ANALYZE безопасен для любого DML без транзакции'
                  },
                  {
                    id: 'd',
                    text: 'BUFFERS помогает увидеть чтение из shared/local/temp buffers'
                  }
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'EXPLAIN ANALYZE действительно выполняет запрос, поэтому для DML используйте транзакцию с ROLLBACK. Actual rows и buffers помогают понять расхождения и I/O.'
              }
            },
            {
              id: 'sql-l12-s10',
              title: 'Проверьте блокировки',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой SQL-оператор блокирует выбранные строки для последующего конкурентного обновления?',
                accepted: [
                  'FOR UPDATE'
                ],
                placeholder: 'SELECT ... FOR UPDATE',
                hint: 'Укажите locking clause в SELECT.',
                explanation: '`SELECT ... FOR UPDATE` берёт row-level lock до завершения транзакции и защищает критическую последовательность чтение-изменение-запись.'
              }
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — Индексы, транзакции, оптимизация (новый)
    // ─────────────────────────────────────────────
    {
      id: 'sql-a-m2',
      title: 'Индексы, транзакции, оптимизация',
      lessons: [
        {
          id: 'sql-l13',
          title: 'Индексы: B-tree, GIN, составные',
          minutes: 35,
          steps: [
            {
              id: 'sql-l13-s1',
              title: 'Зачем индексы и как устроен B-tree',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Индекс — структура данных, которая ускоряет поиск. Без индекса СУБД делает Seq Scan (полный перебор). С индексом — Index Scan (логарифмический поиск).' },
                {
                  type: 'mermaid',
                  caption: 'B-tree: корень → ветви → листья',
                  code: `graph TD
                    Root["Root<br/>(50, 100)"]
                    Root --> N1["Ветвь<br/>(10, 30)"]
                    Root --> N2["Ветвь<br/>(70, 90)"]
                    Root --> N3["Ветвь<br/>(110, 130)"]
                    N1 --> L1["Лист: 5, 10"]
                    N1 --> L2["Лист: 30, 45"]
                    N2 --> L3["Лист: 70, 90"]
                    N3 --> L4["Лист: 110, 130"]`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Создание индексов',
                  code: `-- Обычный B-tree: для =, <, >, ORDER BY, BETWEEN
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

-- Составной: для WHERE user_id = X AND status = Y
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
-- Работает: (user_id), (user_id, status)
-- НЕ работает: (status) — только второй столбец

-- Уникальный: гарантирует уникальность + ускоряет поиск
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Частичный: только для подмножества (активные заказы)
CREATE INDEX idx_orders_active ON orders(created_at)
WHERE status = 'paid';`,
                },
                {
                  type: 'list',
                  items: [
                    'B-tree (по умолчанию) — для сравнений и сортировки: =, <, >, BETWEEN, IN, LIKE с префиксом',
                    'Составной — порядок столбцов важен: (a, b) работает для a и (a, b), но не для b',
                    'Уникальный — гарантирует уникальность значений + ускоряет поиск',
                    'Частичный — индекс только для подмножества строк (WHERE status = paid) — меньше и быстрее',
                    'Индекс пишется медленнее: каждый INSERT/UPDATE обновляет индексы',
                  ],
                },
                {
                  type: 'h3',
                  text: 'B-tree: страницы, fanout и листья',
                },
                {
                  type: 'p',
                  text: 'B-tree хранится страницами по 8 КБ. Внутренние страницы содержат ключи и указатели на дочерние, листья — ключ и TID (номер страницы таблицы и слота). Ветвление (fanout) измеряется сотнями: на страницу помещается несколько сотен пар «ключ + указатель», поэтому три уровня покрывают миллионы строк, четыре — десятки миллионов. Листья связаны двусторонним списком, поэтому диапазонный запрос идёт последовательным чтением листьев, а не возвращается к корню на каждой строке. С PostgreSQL 13 повторяющиеся ключи дедуплицируются: ключ хранится один раз, за ним — список TID, что резко уменьшает размер индексов с низкой кардинальностью.',
                },
                {
                  type: 'p',
                  text: 'Стоимость и выбор скана. По умолчанию `seq_page_cost = 1.0`, `random_page_cost = 4.0`, `cpu_tuple_cost = 0.01`. Индексный доступ по одной строке — это 3–4 страницы индекса плюс страница таблицы; при выборке 10–20 % строк такие случайные чтения становятся дороже последовательного сканирования, и планировщик выбирает `Seq Scan` или `Bitmap Heap Scan`. Если данные физически упорядочены по индексируемой колонке (`pg_stats.correlation` близка к 1), индексный скан дешевле: страницы читаются подряд.',
                },
                {
                  type: 'code',
                  caption: 'Как читать выбор метода доступа',
                  lang: 'sql',
                  code: 'EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM orders WHERE user_id = 5;        -- точечно: Index Scan\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM orders WHERE status = \'paid\';    -- 40% строк: Seq Scan\n\n-- Используется ли индекс на самом деле\nSELECT indexrelname, idx_scan, idx_tup_read, idx_tup_fetch\nFROM pg_stat_user_indexes\nWHERE relname = \'orders\';\n\n-- Порядок колонок в составном индексе: сначала равенства, потом диапазон\nCREATE INDEX idx_orders_user_status_created\n    ON orders(user_id, status, created_at);',
                },
                {
                  type: 'table',
                  caption: 'Методы доступа',
                  head: ['Узел плана', 'Что делает', 'Сильная сторона'],
                  rows: [
                    ['`Seq Scan`', 'читает все страницы таблицы', 'широкие выборки, маленькие таблицы'],
                    ['`Index Scan`', 'спуск по дереву + чтение строк из таблицы', 'точечные запросы, `ORDER BY ... LIMIT`'],
                    ['`Index Only Scan`', 'читает только индекс', 'покрывающий индекс и актуальная visibility map'],
                    ['`Bitmap Heap Scan`', 'строит битмап страниц, потом читает их пакетно', 'средняя селективность, много совпадений'],
                    ['`Bitmap Index Scan`', 'вспомогательный узел, строит битмап', 'в паре с предыдущим'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Селективность — не свойство колонки, а свойство запроса: `status = \'paid\'` может быть 1 % строк в одном приложении и 80 % в другом, поэтому индекс на статус имеет смысл только вместе со статистикой `ANALYZE`. Проверяйте не «есть ли индекс», а «выбрал ли его планировщик и сколько страниц он прочитал».',
                },
              ],
            },
            {
              id: 'sql-l13-s2',
              title: 'GIN, BRIN и когда НЕ нужен индекс',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Другие типы индексов',
                  code: `-- GIN: для jsonb, массивов, полнотекстового поиска
CREATE INDEX idx_docs_tags ON documents USING GIN(tags);
CREATE INDEX idx_events_data ON events USING GIN(data);   -- jsonb

-- BRIN: для очень больших таблиц с сортированными данными (логи, метрики)
CREATE INDEX idx_logs_time ON logs USING BRIN(created_at);
-- Занимает мегабайты вместо гигабайт. Но работает только для «физически упорядоченных» данных.

-- Посмотреть все индексы таблицы
SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'orders';`,
                },
                { type: 'note', text: 'Когда индекс НЕ нужен: маленькая таблица (< 1000 строк), колонка с низкой кардинальностью (пол/статус на 2–3 значения — B-tree не поможет), таблица с перевесом записи над чтением (каждый INSERT обновляет индексы).' },
                {
                  type: 'h3',
                  text: 'GIN: инвертированный индекс',
                },
                {
                  type: 'p',
                  text: 'GIN устроен наоборот по сравнению с B-tree: он хранит отображение «ключ → список строк», где ключами служат элементы массива, лексемы полнотекстового поиска или пары «путь/значение» внутри `jsonb`. Поэтому `@>` и `?` превращаются в пересечение списков, а не в перебор документов. Плата — запись: документ нужно разложить на ключи, и каждый `INSERT` дороже, чем для B-tree. По умолчанию включён `fastupdate`: новые записи попадают в pending list (до `gin_pending_list_limit`, обычно 4 МБ) и разбираются позже; при массовой загрузке это даёт заметный «горб» задержки, а `gin_clean_pending_list()` позволяет разобрать список вручную.',
                },
                {
                  type: 'p',
                  text: 'BRIN — противоположность по философии: вместо всех значений он хранит минимум и максимум для диапазона страниц (по умолчанию 128 страниц, то есть 1 МБ данных). Индекс на сотни гигабайт занимает мегабайты. Работает это только при физической корреляции значений с порядком строк — логи, метрики, append-only таблицы. Если данные вставлены вразнобой, диапазоны min/max перекрываются, и BRIN отсеивает почти ничего: запрос читает те же страницы, что и `Seq Scan`, плюс тратит время на индекс.',
                },
                {
                  type: 'code',
                  caption: 'GIN, BRIN и hash',
                  lang: 'sql',
                  code: '-- GIN для jsonb и массивов\nCREATE INDEX idx_events_payload ON events USING GIN (payload);\nCREATE INDEX idx_events_payload_po ON events USING GIN (payload jsonb_path_ops);\n\n-- BRIN для логов, растущих по времени\nCREATE INDEX idx_logs_ts ON logs\n    USING BRIN (created_at) WITH (pages_per_range = 64);\n\n-- Hash: только равенство, диапазоны не поддерживает\nCREATE INDEX idx_sessions_token ON sessions USING HASH (token);\n\n-- Размер индекса и его «нагрузка» на запись\nSELECT pg_size_pretty(pg_relation_size(\'idx_events_payload\')) AS idx_size;',
                },
                {
                  type: 'table',
                  caption: 'Типы индексов PostgreSQL',
                  head: ['Тип', 'Операторы', 'Когда применять'],
                  rows: [
                    ['B-tree', '`=`, `<`, `>`, `BETWEEN`, `ORDER BY`, `LIKE \'prefix%\'`', 'универсальный выбор по умолчанию'],
                    ['GIN', '`@>`, `?`, `?|`, `?&`, полнотекстовый `@@`', 'jsonb, массивы, tsvector; редкие обновления'],
                    ['GiST', 'геометрия, диапазоны, KNN', 'пространственные и диапазонные типы'],
                    ['BRIN', 'сравнения по коррелированной колонке', 'очень большие таблицы, растущие по времени'],
                    ['Hash', 'только `=`', 'точечные проверки равенства, если B-tree слишком велик'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Таблица меньше ~1000 строк: `Seq Scan` дешевле любого индекса',
                    'Колонка с двумя-тремя значениями без фильтра по другим полям: B-tree почти не поможет',
                    'Таблица с перевесом записи: каждый индекс — это дополнительный WAL и I/O на `INSERT`',
                    'Индекс с `idx_scan = 0` за месяц — кандидат на удаление, но сверяйтесь с датой сброса статистики',
                    'Каждый лишний индекс замедляет `VACUUM` и увеличивает bloat',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка «нужен ли индекс» начинается не с `CREATE INDEX`, а с `EXPLAIN ANALYZE` и `pg_stat_user_indexes`. Если запрос уже быстрый, индекс добавит стоимость записи и риск раздувания. Если запрос медленный, но индекс есть — смотрите `idx_scan` и `Rows Removed by Filter`: возможно, индекс не подходит по порядку колонок или по типу оператора.',
                },
              ],
            },
            {
              id: 'sql-l13-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Есть индекс `CREATE INDEX ON orders(user_id, status)`. Какой запрос НЕ воспользуется индексом?',
                options: [
                  { id: 'a', text: 'WHERE user_id = 5' },
                  { id: 'b', text: 'WHERE user_id = 5 AND status = \'paid\'' },
                  { id: 'c', text: 'WHERE status = \'paid\'' },
                  { id: 'd', text: 'WHERE user_id = 5 AND status IN (\'paid\', \'shipped\')' },
                ],
                correct: ['c'],
                explanation: 'Составной индекс (user_id, status) работает для запросов, где есть первый столбец. WHERE status без user_id — не использует индекс. Для такого запроса нужен отдельный индекс на (status).',
              },
            },
            {
              id: 'sql-l13-s4',
              title: 'Покрывающий индекс и INCLUDE',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Покрывающий индекс (covering index) — индекс, который содержит все столбцы, нужные запросу. Тогда СУБД читает только индекс, не заглядывая в таблицу. В PostgreSQL — через INCLUDE: «в индексе есть ключ, но дополнительные столбцы только для чтения».' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'INCLUDE и покрывающий индекс',
                  code: `-- Запрос: SELECT total, created_at FROM orders WHERE user_id = 5;
-- Обычный индекс: Index Scan + Heap Fetch (читает таблицу)
CREATE INDEX idx_orders_user ON orders(user_id);

-- Покрывающий индекс: только Index Scan (без таблицы)
CREATE INDEX idx_orders_user_include ON orders(user_id) INCLUDE (total, created_at);
-- Index Only Scan — быстрее, если visibility map актуален (после VACUUM)

-- Покрывающий составной (альтернатива, но ключ весит больше)
CREATE INDEX idx_orders_user_total ON orders(user_id, total, created_at);`,
                },
                {
                  type: 'list',
                  items: [
                    'INCLUDE — «в индексе есть, но не для поиска»',
                    'Index Only Scan — не читает таблицу, только индекс',
                    'Покрывающий индекс больше по размеру, но быстрее для SELECT',
                    'INCLUDE лучше, чем составной ключ: ключ меньше, поиск по (user_id) не страдает',
                    'Index Only Scan требует актуальной visibility map (VACUUM)',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «что такое покрывающий индекс?» — «индекс, содержащий все нужные столбцы, так что СУБД не читает таблицу (Index Only Scan)». «Чем INCLUDE лучше составного ключа?» — «ключ меньше, поиск по первому столбцу не страдает, но при этом все нужные данные в индексе».' },
                {
                  type: 'h3',
                  text: 'Index Only Scan: что ему мешает',
                },
                {
                  type: 'p',
                  text: 'Index Only Scan возможен при двух условиях: все колонки, которые нужны запросу, присутствуют в индексе, и страницы таблицы помечены в visibility map как all-visible. Второе условие — причина, по которой «покрывающий» индекс иногда не даёт выигрыша: после массовой вставки или обновления visibility map отстаёт, и PostgreSQL вынужден проверять видимость каждой строки в таблице. В плане это видно как `Heap Fetches`: ноль — индекс реально покрывает запрос, тысячи — вы всё ещё читаете таблицу, просто через индекс.',
                },
                {
                  type: 'code',
                  caption: 'INCLUDE и проверка покрытия',
                  lang: 'sql',
                  code: 'CREATE INDEX idx_orders_created_inc\n    ON orders(created_at DESC) INCLUDE (id, total);\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id, total FROM orders\nWHERE created_at >= now() - interval \'7 days\'\nORDER BY created_at DESC;\n-- Index Only Scan using idx_orders_created_inc on orders\n--   Index Cond: (created_at >= (now() - \'7 days\'::interval))\n--   Heap Fetches: 0\n--   Buffers: shared hit=4\n\n-- После массовой загрузки без VACUUM:\n--   Heap Fetches: 12345      → индекс не спасает, читается таблица\n\nVACUUM (ANALYZE) orders;     -- обновляет visibility map и статистику',
                },
                {
                  type: 'p',
                  text: '`INCLUDE` (PostgreSQL 11+) отделяет «ключ» от «полезной нагрузки». Колонки из `INCLUDE` хранятся только в листьях и не участвуют в поиске и сортировке, поэтому ключ остаётся компактным, а поиск по `(user_id)` не деградирует. Уникальность в `CREATE UNIQUE INDEX ... INCLUDE (...)` по-прежнему действует только на ключевые колонки. Обратная сторона: `INCLUDE`-колонки всё равно занимают место в каждой записи индекса — если payload широкий (`text`, `jsonb`), выигрыш от index-only scan может быть съеден размером индекса и кэш-промахами.',
                },
                {
                  type: 'list',
                  items: [
                    'Index Only Scan требует актуальной visibility map: `VACUUM`, а не только `ANALYZE`',
                    '`Heap Fetches` в плане — главный индикатор: если он большой, индекс не покрывает запрос',
                    '`INCLUDE` лучше составного ключа, когда payload нужен только для чтения',
                    'Ключ индекса должен быть селективным; `INCLUDE` этого не исправляет',
                    '`fillfactor` ниже 100 и HOT-обновления уменьшают bloat и сохраняют index-only scan рабочим',
                  ],
                },
                {
                  type: 'note',
                  text: 'Практический тест: возьмите реальный запрос, сделайте `EXPLAIN (ANALYZE, BUFFERS)` до и после `VACUUM`. Если `Heap Fetches` упал до нуля и `shared hit` уменьшился — индекс действительно покрывающий. Если нет — либо не все колонки в индексе, либо таблица слишком часто обновляется, и покрывающий индекс будет полезен только для read-mostly данных.',
                },
              ],
            },
            {
              id: 'sql-l13-s5',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип индекса и его назначение',
                pairs: [
                  { left: 'B-tree', right: '=, <, >, BETWEEN, ORDER BY' },
                  { left: 'GIN', right: 'jsonb, массивы, полнотекст' },
                  { left: 'BRIN', right: 'Огромные таблицы с сортированными данными' },
                  { left: 'INCLUDE', right: 'Покрывающий: все столбцы в индексе' },
                ],
                explanation: 'B-tree — универсал. GIN — jsonb/массивы/поиск. BRIN — логи/метрики. INCLUDE — покрывающий (Index Only Scan). На собеседовании middle: «какой индекс для jsonb?» — GIN.',
              },
            },
          ],
        },
        {
          id: 'sql-l14',
          title: 'Транзакции и уровни изоляции',
          minutes: 35,
          steps: [
            {
              id: 'sql-l14-s1',
              title: 'ACID и BEGIN/COMMIT/ROLLBACK',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Транзакция — группа операций, которая либо применяется целиком, либо откатывается целиком. Четыре свойства — ACID: Atomicity, Consistency, Isolation, Durability.' },
                {
                  type: 'mermaid',
                  caption: 'Перевод денег: атомарная транзакция',
                  code: `sequenceDiagram
                    participant C as Клиент
                    participant DB as БД
                    C->>DB: BEGIN
                    C->>DB: UPDATE accounts SET balance = balance - 100 WHERE id = 1
                    C->>DB: UPDATE accounts SET balance = balance + 100 WHERE id = 2
                    alt обе операции успешны
                        C->>DB: COMMIT
                        DB-->>C: OK (деньги переведены)
                    else ошибка (например, constraint)
                        C->>DB: ROLLBACK
                        DB-->>C: откат (балансы как были)
                    end`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Явная транзакция + SAVEPOINT',
                  code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
-- Если всё ок:
COMMIT;

-- SAVEPOINT — точка отката внутри транзакции
BEGIN;
UPDATE orders SET status = 'paid' WHERE id = 42;
SAVEPOINT after_payment;
UPDATE inventory SET stock = stock - 1 WHERE product_id = 7;
-- Если склад упал — откатим только до savepoint
ROLLBACK TO SAVEPOINT after_payment;
COMMIT;`,
                },
                {
                  type: 'h3',
                  text: 'Что происходит на COMMIT',
                },
                {
                  type: 'p',
                  text: 'Изменения сначала попадают в WAL-буфер в памяти. `COMMIT` инициирует запись и `fsync` журнала — именно это делает транзакцию долговечной; страницы самих таблиц (heap) записываются позже, при checkpoint или background writer. Отсюда параметр `synchronous_commit`: при `off` сервер отвечает клиенту, не дожидаясь fsync, — быстрее, но при падении ОС теряются последние транзакции (данные при этом остаются согласованными). При нескольких одновременных коммитах работает group commit: один fsync обслуживает пачку.',
                },
                {
                  type: 'p',
                  text: 'Изоляция построена на MVCC: читатель видит снимок данных и не блокирует писателя, писатель не блокирует читателя. Блокировки строк нужны только при конфликте записи. Побочный эффект: долгая транзакция удерживает свой `xmin`, и `VACUUM` не может удалить версии, которые ей ещё видны, — таблица раздувается. Транзакция в состоянии `idle in transaction` делает то же самое, даже если ничего не выполняет: соединение держит снимок и блокировки.',
                },
                {
                  type: 'code',
                  caption: 'Ошибка в транзакции, savepoint и локальные таймауты',
                  lang: 'sql',
                  code: '-- Ошибка переводит транзакцию в состояние aborted\nBEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nSELECT 1/0;                      -- ERROR: division by zero\nSELECT * FROM accounts;          -- ERROR: current transaction is aborted\nROLLBACK;                        -- только так: COMMIT уже невозможен\n\n-- SAVEPOINT как «попытка» внутри большой транзакции\nBEGIN;\nINSERT INTO orders (id, total) VALUES (1, 1000);\nSAVEPOINT sp;\nINSERT INTO orders (id, total) VALUES (2, -5);   -- нарушит CHECK (total > 0)\nROLLBACK TO SAVEPOINT sp;                       -- откатили только вторую вставку\nCOMMIT;                                         -- первая осталась\n\n-- Таймауты действуют на транзакцию, а не на всю сессию\nBEGIN;\nSET LOCAL lock_timeout = \'2s\';\nSET LOCAL statement_timeout = \'5s\';\nUPDATE inventory SET stock = stock - 1 WHERE product_id = 7;\nCOMMIT;',
                },
                {
                  type: 'table',
                  caption: 'ACID и механизмы',
                  head: ['Свойство', 'Чем обеспечивается'],
                  rows: [
                    ['Atomicity', 'WAL + откат незавершённых транзакций при восстановлении'],
                    ['Consistency', 'ограничения (`CHECK`, `UNIQUE`, `FK`), триггеры, типы'],
                    ['Isolation', 'MVCC-снимки, блокировки строк, SSI для `Serializable`'],
                    ['Durability', '`fsync` WAL на `COMMIT`, `synchronous_commit`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Практика: транзакция не должна жить дольше одного бизнес-действия. Не держите её открытой во время HTTP-запроса к внешнему сервису, ставьте `lock_timeout` и `statement_timeout`, а в мониторинге смотрите `pg_stat_activity` на `state = \'idle in transaction\'` и `xact_start`. Блокировка, взятая «на время разговора с пользователем», — самая дорогая ошибка в продакшене.',
                },
              ],
            },
            {
              id: 'sql-l14-s2',
              title: 'Уровни изоляции и аномалии',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Уровни изоляции (SQL-стандарт)',
                  head: ['Уровень', 'Dirty read', 'Non-repeatable read', 'Phantom read', 'Когда'],
                  rows: [
                    ['Read Uncommitted', 'Да', 'Да', 'Да', 'Почти никогда'],
                    ['Read Committed', 'Нет', 'Да', 'Да', 'Дефолт в PostgreSQL'],
                    ['Repeatable Read', 'Нет', 'Нет', 'Да (в стандарте; в PG — нет)', 'Дефолт в MySQL InnoDB'],
                    ['Serializable', 'Нет', 'Нет', 'Нет', 'Финансы, критичные операции'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Установка уровня',
                  code: `BEGIN ISOLATION LEVEL SERIALIZABLE;
-- ... операции ...
COMMIT;

-- Или для всей сессии:
SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL REPEATABLE READ;`,
                },
                { type: 'note', text: 'PostgreSQL: дефолт Read Committed. Repeatable Read в PG защищает и от phantom read (через MVCC snapshot). Serializable — самый строгий, но и самый медленный (сериализует конфликты).' },
                {
                  type: 'h3',
                  text: 'Стандарт и PostgreSQL: где расходится таблица',
                },
                {
                  type: 'p',
                  text: 'В стандарте четыре уровня, в PostgreSQL реально работают три. `Read Uncommitted` принимается синтаксически, но ведёт себя как `Read Committed`: грязного чтения в MVCC-движке нет вообще. `Read Committed` берёт снимок на каждый оператор — два `SELECT` в одной транзакции могут увидеть разные данные. `Repeatable Read` берёт снимок на всю транзакцию и, в отличие от стандарта, защищает и от фантомного чтения, потому что снимок фиксирует весь видимый набор страниц. `Serializable` добавляет SSI: сервер отслеживает зависимости чтения/записи между транзакциями и отменяет одну из них с ошибкой сериализации, чтобы результат был эквивалентен какому-то последовательному порядку.',
                },
                {
                  type: 'code',
                  caption: 'Уровни в действии',
                  lang: 'sql',
                  code: '-- Повторное чтение в Repeatable Read: снимок стабилен\nBEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT balance FROM accounts WHERE id = 1;   -- 1000\n-- другая сессия: UPDATE accounts SET balance = 500 WHERE id = 1; COMMIT;\nSELECT balance FROM accounts WHERE id = 1;   -- 1000 (снимок транзакции)\nCOMMIT;\n\n-- Serializable: конфликт обнаруживается и одна транзакция отменяется\nBEGIN ISOLATION LEVEL SERIALIZABLE;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\n-- ERROR: could not serialize access due to read/write dependencies\n-- между транзакциями; приложение обязано повторить транзакцию целиком\nROLLBACK;\n\nSET default_transaction_isolation = \'repeatable read\';',
                },
                {
                  type: 'table',
                  caption: 'Аномалии по уровням в PostgreSQL',
                  head: ['Уровень', 'Грязное чтение', 'Неповторяющееся', 'Фантомы', 'Цена'],
                  rows: [
                    ['Read Committed', 'нет', 'да', 'да', 'дефолт, минимум блокировок'],
                    ['Repeatable Read', 'нет', 'нет', 'нет (снимок)', 'возможны ошибки сериализации при записи'],
                    ['Serializable', 'нет', 'нет', 'нет', 'SSI-проверки, больше отмен и повторов'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Дефолт `Read Committed` подходит для типичного CRUD: каждая операция видит свежие данные',
                    '`Repeatable Read` — для отчётов в несколько запросов, где важна согласованность внутри транзакции',
                    '`Serializable` — когда инвариант охватывает несколько строк или таблиц (балансы, лимиты, бронирования)',
                    'Ошибки `40001` — штатный механизм, а не сбой: транзакцию нужно повторить целиком, с тем же результатом',
                    'Повтор должен быть безопасным: без внешних побочных эффектов внутри транзакции',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании middle: «какой уровень изоляции по умолчанию в PostgreSQL и почему?» — «`Read Committed`, снимок на оператор: это компромисс между согласованностью и стоимостью блокировок». «Что делать с `could not serialize access`?» — «Повторить транзакцию: это не баг, а цена строгой изоляции».',
                },
              ],
            },
            {
              id: 'sql-l14-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `ROLLBACK TO SAVEPOINT after_payment`?',
                options: [
                  { id: 'a', text: 'Откатывает всю транзакцию' },
                  { id: 'b', text: 'Откатывает только операции после savepoint, не закрывая транзакцию' },
                  { id: 'c', text: 'Коммитит транзакцию' },
                  { id: 'd', text: 'Создаёт новый savepoint' },
                ],
                correct: ['b'],
                explanation: 'SAVEPOINT — точка внутри транзакции. ROLLBACK TO откатывает только операции после неё, транзакция остаётся открытой. Позволяет «частично откатить» внутри одной большой транзакции.',
              },
            },
            {
              id: 'sql-l14-s4',
              title: 'Аномалии на практике',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Три классические аномалии, от которых защищают уровни изоляции. Понимание — ключ к выбору правильного уровня.' },
                {
                  type: 'table',
                  caption: 'Три аномалии',
                  head: ['Аномалия', 'Сценарий', 'Защита'],
                  rows: [
                    ['Dirty read', 'Транзакция A видит незакоммиченные изменения B', 'Read Committed и выше'],
                    ['Non-repeatable read', 'A читает X дважды, между ними B изменил X', 'Repeatable Read и выше'],
                    ['Phantom read', 'A читает диапазон дважды, между ними B добавил строку', 'Serializable (в PG — Repeatable Read)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Пример non-repeatable read',
                  code: `-- Транзакция A (Read Committed)
BEGIN;
SELECT balance FROM accounts WHERE id = 1;  -- 1000
-- Транзакция B: UPDATE accounts SET balance = 500 WHERE id = 1; COMMIT;
SELECT balance FROM accounts WHERE id = 1;  -- 500 (изменилось!)
COMMIT;

-- При Repeatable Read: оба SELECT вернут 1000 (snapshot)`,
                },
                { type: 'note', text: 'На собеседовании middle: «что такое phantom read?» — «A читает диапазон дважды, B добавил строку, второй SELECT возвращает больше строк». «Как защититься?» — «Serializable; в PostgreSQL Repeatable Read тоже защищает (через snapshot)». Это отличает middle от junior.' },
                {
                  type: 'h3',
                  text: 'Потерянное обновление, write skew и дедлоки',
                },
                {
                  type: 'p',
                  text: 'Три аномалии, которые встречаются в реальном коде чаще, чем фантомы. Потерянное обновление: два процесса читают значение, оба вычисляют новое в приложении и оба пишут — второй затирает первого. Лечится арифметикой в `SET` или `SELECT ... FOR UPDATE`. Write skew: каждая транзакция по отдельности соблюдает инвариант, но вместе они его нарушают, потому что читают один и тот же набор и пишут в разные строки; `Repeatable Read` это не ловит, ловит `Serializable` или явная блокировка. Read skew: транзакция видит часть данных до чужого коммита, часть после.',
                },
                {
                  type: 'code',
                  caption: 'Write skew и advisory lock',
                  lang: 'sql',
                  code: '-- Правило: на смене должен остаться хотя бы один врач\n-- T1: SELECT count(*) FROM doctors WHERE on_call;  → 2\n-- T2: SELECT count(*) FROM doctors WHERE on_call;  → 2\n-- T1: UPDATE doctors SET on_call = false WHERE id = 1; COMMIT\n-- T2: UPDATE doctors SET on_call = false WHERE id = 2; COMMIT\n-- Итог: 0 врачей на смене, обе транзакции «корректны» под Repeatable Read\n\n-- Вариант 1: SERIALIZABLE — одна из транзакций получит 40001\n-- Вариант 2: явная блокировка общего ресурса\nBEGIN;\nSELECT pg_advisory_xact_lock(42);            -- ждём, затем проверяем инвариант\nSELECT count(*) FROM doctors WHERE on_call;  -- уже под блокировкой\nUPDATE doctors SET on_call = false WHERE id = 1;\nCOMMIT;                                       -- блокировка снята автоматически\n\n-- Неблокирующая попытка: удобно для фоновых задач\nSELECT pg_try_advisory_xact_lock(hashtext(\'nightly-report\'));  -- false → уже выполняется',
                },
                {
                  type: 'p',
                  text: 'Дедлок — циклическое ожидание блокировок. PostgreSQL обнаруживает его через `deadlock_timeout` (по умолчанию 1 с), отменяет одну транзакцию с кодом `40P01` и пишет в лог подробности. Профилактика проще лечения: захватывайте блокировки в одном и том же порядке (например, всегда сортируйте id перед `UPDATE`), держите транзакции короткими и не смешивайте в одной транзакции обращения к разным таблицам в разном порядке из разных сервисов. Advisory-локи не связаны с таблицами и строками: это именованные мьютексы на уровне кластера, удобные для «одна миграция за раз», «одна фоновая задача на ключ».',
                },
                {
                  type: 'table',
                  caption: 'Аномалия → минимальный уровень в PostgreSQL',
                  head: ['Аномалия', 'Ловится на', 'Симптом'],
                  rows: [
                    ['Грязное чтение', 'невозможно (MVCC)', '—'],
                    ['Неповторяющееся чтение', 'Repeatable Read', 'два `SELECT` дают разное'],
                    ['Фантомное чтение', 'Repeatable Read', 'второй `SELECT` вернул новые строки'],
                    ['Потерянное обновление', 'Read Committed + арифметика в `SET`', 'значение меньше ожидаемого'],
                    ['Write skew', 'Serializable', 'нарушен инвариант при «корректных» транзакциях'],
                    ['Дедлок', '—', '`40P01`, одна транзакция отменена'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правила для кода: ловить `40001` и `40P01` и повторять транзакцию с экспоненциальной паузой; не выполнять внешние вызовы внутри транзакции; для фоновых задач — `pg_try_advisory_xact_lock`, чтобы второй экземпляр не дублировал работу; для «прочитать-изменить-записать» — `SELECT ... FOR UPDATE` или арифметика в `UPDATE`.',
                },
              ],
            },
            {
              id: 'sql-l14-s5',
              title: 'Проверь себя: аномалии',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте аномалию и её суть',
                pairs: [
                  { left: 'Dirty read', right: 'Видим незакоммиченные изменения другой транзакции' },
                  { left: 'Non-repeatable read', right: 'Дважды читаем строку — значение изменилось' },
                  { left: 'Phantom read', right: 'Дважды читаем диапазон — появились новые строки' },
                  { left: 'Serializable', right: 'Уровень изоляции, защищающий от всех трёх' },
                ],
                explanation: 'Dirty — «грязные» данные. Non-repeatable — «строка изменилась». Phantom — «строки появились». Serializable — уровень, защищающий от всех трёх. На собеседовании middle: «какие аномалии знаете?» — три из этого списка.',
              },
            },
          ],
        },
        {
          id: 'sql-l15',
          title: 'EXPLAIN и оптимизация запросов',
          minutes: 35,
          steps: [
            {
              id: 'sql-l15-s1',
              title: 'EXPLAIN vs EXPLAIN ANALYZE',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'EXPLAIN показывает план запроса (как СУБД собирается его выполнять). EXPLAIN ANALYZE — реально выполняет запрос и показывает фактическое время и количество строк. Второй — точнее, но выполняет запрос (осторожно на UPDATE/DELETE).' },
                {
                  type: 'mermaid',
                  caption: 'Два плана: Seq Scan vs Index Scan',
                  code: `graph TD
                    subgraph Bad["Плохо: Seq Scan"]
                        B1["Seq Scan<br/>cost=0..25000<br/>rows=1000000"] --> B2["Filter: user_id = 5<br/>rows=3"]
                    end
                    subgraph Good["Хорошо: Index Scan"]
                        G1["Index Scan on idx_orders_user_id<br/>cost=0..12<br/>rows=3"] --> G2["rows=3 (без перебора)"]
                    end`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Чтение плана',
                  code: `EXPLAIN ANALYZE
SELECT * FROM orders WHERE user_id = 5;

-- Seq Scan on orders  (cost=0.00..25478.00 rows=3 width=...)
--                     (actual time=45.123..45.123 rows=3 loops=1)
--   Filter: (user_id = 5)
--   Rows Removed by Filter: 999997
-- Planning Time: 0.1 ms
-- Execution Time: 45.2 ms   ← 45 мс на поиск 3 строк из 1M

-- После CREATE INDEX idx_orders_user_id ON orders(user_id):
-- Index Scan using idx_orders_user_id on orders
--   (cost=0.42..12.45 rows=3) (actual time=0.02..0.03 rows=3 loops=1)
-- Execution Time: 0.05 ms   ← в 900 раз быстрее`,
                },
                {
                  type: 'h3',
                  text: 'Дерево плана читается изнутри наружу',
                },
                {
                  type: 'p',
                  text: 'План — это дерево узлов, где листья читают данные, а родители их соединяют, сортируют и агрегируют. У каждого узла есть `cost=старт..итог` в условных единицах: последовательное чтение одной страницы стоит 1.0, случайное — 4.0, обработка строки — сотые доли. `rows` — оценка числа строк на выходе узла, `width` — средняя ширина строки в байтах. В `EXPLAIN ANALYZE` добавляются `actual time` (время получения первой и последней строки) и `loops` — сколько раз узел выполнялся. Ключевая тонкость: `actual time` и `actual rows` даны на один цикл, поэтому при `loops = 200000` реальное время узла — это указанное время, умноженное на число циклов.',
                },
                {
                  type: 'code',
                  caption: 'План с циклами и настройками',
                  lang: 'sql',
                  code: 'EXPLAIN (ANALYZE, BUFFERS, SETTINGS, TIMING OFF)\nSELECT u.email, count(*) AS orders_cnt\nFROM users u\nJOIN orders o ON o.user_id = u.id\nWHERE o.created_at >= now() - interval \'30 days\'\nGROUP BY u.email;\n\n-- Nested Loop  (cost=0.42..1234.56 rows=100 width=40)\n--              (actual time=0.05..12.34 rows=98 loops=1)\n--   ->  Index Scan using idx_orders_created on orders o\n--         (actual time=0.02..0.40 rows=98 loops=1)\n--   ->  Index Scan using users_pkey on users u\n--         (actual time=0.01..0.01 rows=1 loops=98)   ← 98 выполнений',
                },
                {
                  type: 'p',
                  text: '`EXPLAIN` без `ANALYZE` не выполняет запрос: он показывает только оценку, но именно оценка определяет план. `EXPLAIN ANALYZE` выполняет запрос целиком, поэтому для `UPDATE`/`DELETE` его оборачивают в `BEGIN; ... ROLLBACK;`. Полезные опции: `BUFFERS` (страницы), `SETTINGS` (какие параметры отличались от дефолта — часто объясняет, почему на проде план другой), `FORMAT JSON` (для визуализаторов), `TIMING OFF` (снимает накладные расходы на замер каждого узла), `WAL` (объём журнала для DML).',
                },
                {
                  type: 'table',
                  caption: 'Стоимостные константы по умолчанию',
                  head: ['Параметр', 'Значение', 'Смысл'],
                  rows: [
                    ['`seq_page_cost`', '1.0', 'чтение страницы последовательно'],
                    ['`random_page_cost`', '4.0', 'чтение страницы случайно; для SSD часто снижают до 1.1–2.0'],
                    ['`cpu_tuple_cost`', '0.01', 'обработка одной строки'],
                    ['`cpu_index_tuple_cost`', '0.005', 'обработка одной индексной записи'],
                    ['`effective_cache_size`', '4 GB (зависит)', 'подсказка, сколько данных держит ОС в кэше'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Если план «плохой», сначала сравните `rows` и `actual rows`: расхождение в 10 раз и больше означает проблему статистики, а не индексов. `Planning Time` больше `Execution Time` — сигнал, что запрос состоит из сотен `UNION`/CTE или в нём огромный `IN`-список; это лечится формой запроса, а не индексом.',
                },
              ],
            },
            {
              id: 'sql-l15-s2',
              title: 'Что искать в плане',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Seq Scan на большой таблице с WHERE — кандидат на индекс',
                    'Rows Removed by Filter: миллионы — индекс не используется или неэффективен',
                    'Cost — оценка СУБД; actual time — реальное время',
                    'Nested Loop vs Hash Join: nested loop хорош для маленьких выборок, hash join — для больших',
                    'Sort с external merge disk — не хватает work_mem, сортировка идёт на диск',
                    'Bitmap Heap Scan — компромисс: индекс + пакетное чтение страниц',
                    'Buffers: shared hit=N read=M — сколько страниц из кэша, сколько с диска',
                  ],
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Типичный медленный запрос',
                  code: `-- Плохо: LIKE '%текст%' не использует B-tree (нет префикса)
SELECT * FROM products WHERE name LIKE '%iphone%';
-- → Seq Scan. Решение: GIN с pg_trgm:
CREATE EXTENSION pg_trgm;
CREATE INDEX idx_products_name_trgm ON products USING GIN(name gin_trgm_ops);

-- Плохо: функция над колонкой
SELECT * FROM orders WHERE DATE(created_at) = '2025-01-01';
-- → Seq Scan (функция ломает индекс). Решение:
SELECT * FROM orders WHERE created_at >= '2025-01-01' AND created_at < '2025-01-02';`,
                },
                {
                  type: 'h3',
                  text: 'Оценка против факта',
                },
                {
                  type: 'p',
                  text: 'Главный сигнал в плане — не тип узла, а расхождение оценки и факта. Планировщик выбирает метод соединения по ожидаемому числу строк; если он ждёт 1 строку, а получает 200 000, `Nested Loop` с индексом превращается в 200 000 отдельных поисков. Причины расхождения: устаревшая статистика (нужен `ANALYZE`), корреляция между колонками (`status` и `user_id` связаны, а планировщик считает их независимыми — лечится `CREATE STATISTICS`), выражения и функции (статистики по ним нет), параметризованные запросы с обобщённым планом (`plan_cache_mode`).',
                },
                {
                  type: 'code',
                  caption: 'Плохой план и его лечение',
                  lang: 'sql',
                  code: '-- Оценка 1 строка, реально 200 000 → Nested Loop на 200k итераций\n-- Nested Loop  (cost=0.42..85.30 rows=1) (actual time=0.03..15234.1 rows=200000 loops=1)\n--   ->  Seq Scan on orders  (actual rows=200000)\n--   ->  Index Scan on users (actual rows=1 loops=200000)\n\nANALYZE orders;                        -- обновить статистику\n\nCREATE STATISTICS st_orders_dep (dependencies, ndistinct)\n    ON status, user_id FROM orders;    -- корреляция колонок\nANALYZE orders;',
                },
                {
                  type: 'p',
                  text: 'Узлы, которые надо узнавать в лицо: `Nested Loop` хорош для маленьких внешних наборов и индексного доступа; `Hash Join` — для больших наборов, но требует `work_mem`; `Merge Join` — для уже отсортированных входов; `Sort Method: external merge Disk: 24MB` означает, что сортировка ушла на диск, и лечится повышением `work_mem` или индексом под `ORDER BY`; `Gather`/`Gather Merge` — параллельное выполнение; `Memoize` (PostgreSQL 14+) кэширует результаты внутренней стороны вложенного цикла.',
                },
                {
                  type: 'list',
                  items: [
                    '`Seq Scan` большой таблицы при селективном `WHERE` — кандидат на индекс',
                    '`Rows Removed by Filter` в миллионах — индекс не используется или не подходит по порядку колонок',
                    '`actual rows` в 10+ раз больше оценки — обновите статистику и проверьте корреляции',
                    '`Nested Loop` с большим `loops` — почти всегда следствие заниженной оценки',
                    '`Sort ... external merge Disk` — не хватает `work_mem`',
                    '`Buffers: shared read` >> `shared hit` — данные не в кэше, вопрос к I/O, а не к CPU',
                    '`JIT` с большим временем компиляции при маленьком результате — отключите для коротких запросов',
                  ],
                },
                {
                  type: 'note',
                  text: 'Порядок действий при медленном запросе: 1) `EXPLAIN (ANALYZE, BUFFERS)`; 2) найти узел с максимальным вкладом по времени (а не первый подозрительный); 3) сравнить оценку и факт; 4) если врёт оценка — статистика/переписывание; если оценка верна — индекс или `work_mem`. Переписывать запрос «на всякий случай» до измерений бессмысленно.',
                },
              ],
            },
            {
              id: 'sql-l15-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Запрос `WHERE DATE(created_at) = \'2025-01-01\'` не использует индекс на created_at. Почему?',
                options: [
                  { id: 'a', text: 'DATE() не поддерживается в PostgreSQL' },
                  { id: 'b', text: 'Функция над колонкой ломает индекс: СУБД не может применить B-tree к результату DATE()' },
                  { id: 'c', text: 'Индекс на created_at не работает с датами' },
                  { id: 'd', text: 'Нужно использовать DATE_TRUNC' },
                ],
                correct: ['b'],
                explanation: 'Индекс B-tree построен по значениям created_at. DATE(created_at) — новое значение на каждую строку, индекс к нему не применим. Решение: переписать как диапазон created_at >= X AND < Y.',
              },
            },
            {
              id: 'sql-l15-s4',
              title: 'BUFFERS и auto_explain',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'EXPLAIN ANALYZE показывает время, но не говорит, откуда оно берётся: CPU или диск. BUFFERS добавляет информацию о страницах: сколько из кэша (shared hit) и сколько с диска (shared read).' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'EXPLAIN с BUFFERS',
                  code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE user_id = 5;

-- Index Scan using idx_orders_user_id on orders
--   (actual time=0.02..0.03 rows=3 loops=1)
--   Index Cond: (user_id = 5)
--   Buffers: shared hit=4 read=2
-- Planning Time: 0.1 ms
-- Execution Time: 0.05 ms
--
-- shared hit=4   → 4 страницы из кэша (быстро)
-- read=2        → 2 страницы с диска (медленно)`,
                },
                {
                  type: 'list',
                  items: [
                    'shared hit — страницы из shared_buffers (быстро)',
                    'shared read — страницы с диска (медленно)',
                    'temp read/written — временные файлы (сортировка не влезла в work_mem)',
                    'Много read → либо мало shared_buffers, либо плохой индекс',
                    'auto_explain (shared_preload_libraries) — логирует планы медленных запросов автоматически',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «как понять, что запрос тормозит из-за диска, а не CPU?» — «EXPLAIN (ANALYZE, BUFFERS): высокий shared read = много чтения с диска; shared hit = из кэша». Без BUFFERS видно только «45 мс», но непонятно — это CPU или I/O.' },
                {
                  type: 'h3',
                  text: 'Страницы, а не строки',
                },
                {
                  type: 'p',
                  text: '`BUFFERS` считает страницы по 8 КБ. `shared hit` — страница нашлась в `shared_buffers`, `shared read` — её там не было и пришлось читать из ОС или с диска, `dirtied`/`written` — изменённые и сброшенные страницы. `temp read/written` — временные файлы сортировки и хеширования, то есть нехватка `work_mem`. Пятьдесят тысяч `shared read` — это 400 МБ ввода-вывода; при этом число строк в результате может быть маленьким. Именно это разделение отвечает на вопрос «запрос тормозит из-за CPU или из-за диска».',
                },
                {
                  type: 'p',
                  text: 'Саргабельность (sargability) — применимость условия к индексу. Функция над колонкой (`DATE(created_at)`), неявное приведение типа (`varchar` с `integer`), `LIKE \'%текст%\'`, арифметика над колонкой (`total * 1.2 > 100`) ломают индексный доступ: PostgreSQL должен вычислить выражение для каждой строки. Лечение — переписать условие в терминах колонки (диапазон дат), вынести выражение в индекс или сменить тип.',
                },
                {
                  type: 'code',
                  caption: 'Саргабельность, keyset-пагинация и статистика',
                  lang: 'sql',
                  code: '-- Было: функция над колонкой — Seq Scan\nSELECT * FROM orders WHERE DATE(created_at) = \'2025-01-01\';\n-- Стало: диапазон — Index Scan\nSELECT * FROM orders\nWHERE created_at >= \'2025-01-01\' AND created_at < \'2025-01-02\';\n\n-- OFFSET читает и выбрасывает строки; keyset — сразу к нужному месту\nSELECT id, created_at, total\nFROM orders\nWHERE (created_at, id) < (\'2025-01-01 12:00\', 12345)\nORDER BY created_at DESC, id DESC\nLIMIT 20;                     -- нужен индекс (created_at DESC, id DESC)\n\n-- Где сосредоточено время и I/O\nSELECT calls, mean_exec_time, rows, shared_blks_read, temp_blks_written,\n       left(query, 60) AS q\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 10;',
                },
                {
                  type: 'table',
                  caption: 'Поля BUFFERS',
                  head: ['Поле', 'Значение', 'Типичная причина роста'],
                  rows: [
                    ['`shared hit`', 'страница из `shared_buffers`', 'нормальный режим'],
                    ['`shared read`', 'страница прочитана с диска', 'мало кэша, плохой индекс, скан'],
                    ['`temp read/written`', 'временные файлы', '`work_mem` не хватает сортировке/хешу'],
                    ['`dirtied`/`written`', 'изменённые и сброшенные страницы', 'массовые `UPDATE`/`INSERT`'],
                  ],
                },
                {
                  type: 'note',
                  text: '`auto_explain` (в `shared_preload_libraries`) логирует планы запросов, дольше `auto_explain.log_min_duration`, вместе с `log_analyze` и `log_buffers`. Это единственный способ увидеть план «того самого» запроса из инцидента, не воспроизводя его вручную. Дополнительно `log_lock_waits` и `log_temp_files` показывают ожидания блокировок и уход сортировок на диск.',
                },
              ],
            },
            {
              id: 'sql-l15-s5',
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
                explanation: 'shared read — страницы, которых не было в shared_buffers, читались с диска. 1 страница = 8 KB. 50000 read = 400 MB I/O. Это дорого. Причины: мало shared_buffers, плохой индекс, или запрос реально читает много данных.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — Оконные функции и миграции (новый)
    // ─────────────────────────────────────────────
    {
      id: 'sql-a-m3',
      title: 'Оконные функции и миграции',
      lessons: [
        {
          id: 'sql-l16',
          title: 'Оконные функции: OVER, PARTITION BY',
          minutes: 35,
          steps: [
            {
              id: 'sql-l16-s1',
              title: 'Как работает окно',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Оконная функция считает что-то по «окну» строк вокруг текущей — но не схлопывает результат, как GROUP BY, а добавляет колонку к каждой строке. Это позволяет видеть «и значение, и контекст».' },
                {
                  type: 'mermaid',
                  caption: 'Окно: агрегат по группе без схлопывания',
                  code: `graph LR
                    Rows["Все строки<br/>orders"] --> Partition["PARTITION BY user_id<br/>(группы по юзеру)"]
                    Partition --> Calc["SUM(total) OVER<br/>(сумма в группе)"]
                    Calc --> Result["Каждая строка<br/>+ колонка суммы<br/>в её группе"]`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Агрегат по группе без схлопывания',
                  code: `-- GROUP BY: 1 строка на юзера
SELECT user_id, SUM(total) AS revenue
FROM orders GROUP BY user_id;
-- user_id | revenue
-- 1       | 15000
-- 2       | 8000

-- OVER: ВСЕ строки + сумма по группе
SELECT
    id,
    user_id,
    total,
    SUM(total) OVER (PARTITION BY user_id) AS user_total
FROM orders;
-- id | user_id | total | user_total
-- 1  | 1       | 5000  | 15000
-- 2  | 1       | 10000 | 15000
-- 3  | 2       | 8000  | 8000`,
                },
                {
                  type: 'list',
                  items: [
                    'OVER () — окно = все строки результата',
                    'PARTITION BY — разбить на группы (как GROUP BY, но без схлопывания)',
                    'ORDER BY внутри OVER — определяет порядок для ROW_NUMBER, RANK, SUM OVER (накопительно)',
                    'ROWS BETWEEN ... AND ... — границы окна (например, «последние 7 дней»)',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Окно выполняется после GROUP BY',
                },
                {
                  type: 'p',
                  text: 'Логический порядок обработки: `FROM → WHERE → GROUP BY → HAVING → оконные функции → SELECT → DISTINCT → ORDER BY → LIMIT`. Из него следуют два важных факта. Во-первых, оконная функция видит результат агрегации, поэтому допустима запись `SUM(SUM(total)) OVER (ORDER BY day)`: внутренний `SUM` — агрегат, внешний — окно. Во-вторых, оконная функция вычисляется после `HAVING`, но до `ORDER BY` и `LIMIT`, поэтому её нельзя использовать в `WHERE`/`HAVING` и нельзя отфильтровать окно через `LIMIT`. Фильтр по окну — только через подзапрос или CTE.',
                },
                {
                  type: 'p',
                  text: 'Исполнение. Узел `WindowAgg` требует входных строк, упорядоченных по `PARTITION BY` и `ORDER BY` окна. Если план уже читает данные в этом порядке (подходящий индекс), сортировка не нужна; иначе появляется `Sort`, который при нехватке `work_mem` уходит на диск. Партиции обрабатываются последовательно, строки не буферизуются целиком, но для окон с `RANGE` и `GROUPS` движку нужен доступ ко всей группе «пиров», что влияет на память.',
                },
                {
                  type: 'code',
                  caption: 'Окна: одно определение на несколько функций',
                  lang: 'sql',
                  code: 'SELECT user_id, id, total,\n       SUM(total) OVER w                  AS user_total,\n       ROW_NUMBER() OVER w                AS rn,\n       round(total::numeric / SUM(total) OVER w, 3) AS share\nFROM orders\nWINDOW w AS (PARTITION BY user_id ORDER BY total DESC);\n\n-- Оконная функция от агрегата: допустимая композиция\nSELECT date_trunc(\'month\', created_at) AS month,\n       SUM(total) AS revenue,\n       SUM(SUM(total)) OVER (ORDER BY date_trunc(\'month\', created_at)) AS running\nFROM orders\nGROUP BY 1\nORDER BY 1;',
                },
                {
                  type: 'table',
                  caption: 'Компоненты окна',
                  head: ['Элемент', 'Роль', 'По умолчанию'],
                  rows: [
                    ['`PARTITION BY`', 'разбивает строки на независимые группы', 'одна партиция — весь результат'],
                    ['`ORDER BY`', 'задаёт порядок внутри партиции', 'нет порядка'],
                    ['frame (`ROWS`/`RANGE`/`GROUPS`)', 'границы окна вокруг текущей строки', 'с `ORDER BY` — `RANGE UNBOUNDED PRECEDING`'],
                    ['`EXCLUDE`', 'исключает текущую строку или группу из frame', '`NO OTHERS`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Практическая оптимизация: если оконная функция сортирует миллионы строк, а нужны лишь несколько, сначала отфильтруйте данные в CTE — окно считается по всем строкам, дошедшим до `WindowAgg`. И помните, что `OVER ()` без `PARTITION BY` и `ORDER BY` — это одна партиция на весь результат: агрегат по ней считается один раз, но требует полного набора строк.',
                },
              ],
            },
            {
              id: 'sql-l16-s2',
              title: 'ROW_NUMBER, RANK, LAG/LEAD',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Четыре главные функции',
                  code: `-- ROW_NUMBER: 1, 2, 3... (уникальный номер в группе)
SELECT
    user_id,
    id,
    total,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) AS rn
FROM orders;
-- rn=1 — самый дорогой заказ каждого юзера

-- Топ-1 заказ на юзера (через CTE)
WITH ranked AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) AS rn
    FROM orders
)
SELECT * FROM ranked WHERE rn = 1;

-- RANK: 1, 1, 3, 4 (при равенстве — одинаковый ранг, следующий пропускается)
-- DENSE_RANK: 1, 1, 2, 3 (без пропусков)
SELECT
    id, total,
    RANK() OVER (ORDER BY total DESC) AS rank,
    DENSE_RANK() OVER (ORDER BY total DESC) AS dense_rank
FROM orders;

-- LAG / LEAD: предыдущая / следующая строка
SELECT
    id,
    total,
    LAG(total) OVER (ORDER BY id) AS prev_total,
    LEAD(total) OVER (ORDER BY id) AS next_total
FROM orders;

-- Накопительная сумма по дням
SELECT
    DATE(created_at) AS day,
    SUM(total) AS daily,
    SUM(SUM(total)) OVER (ORDER BY DATE(created_at)) AS running_total
FROM orders
GROUP BY DATE(created_at);`,
                },
                {
                  type: 'h3',
                  text: 'Порядок внутри окна решает всё',
                },
                {
                  type: 'p',
                  text: '`ROW_NUMBER` даёт уникальные номера, но при равных значениях в `ORDER BY` порядок строк недетерминирован: два выполнения могут дать разные номера. Если номер влияет на бизнес-результат, добавьте tiebreaker (`ORDER BY total DESC, id`). `RANK` при равенстве ставит одинаковый номер и пропускает следующие (1, 2, 2, 4), `DENSE_RANK` не пропускает (1, 2, 2, 3). `LAG`/`LEAD` сдвигают окно на `offset` строк и принимают третий аргумент — значение по умолчанию вместо NULL на краях.',
                },
                {
                  type: 'p',
                  text: 'Frame по умолчанию — источник неожиданных результатов. Без `ORDER BY` окно включает все строки партиции. С `ORDER BY` умолчание — `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, то есть в кадр попадают все строки с таким же значением ключа сортировки («пиры»). Поэтому накопительная сумма по дням, где в одном дне несколько строк, даст одинаковое значение для всех строк этого дня. Нужна построчная кумулята — задайте явно `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.',
                },
                {
                  type: 'code',
                  caption: 'Ранги, сдвиги и разница frame по умолчанию',
                  lang: 'sql',
                  code: '-- Суммы 5000, 3000, 3000, 1000\nSELECT id, total,\n       RANK()       OVER (ORDER BY total DESC)     AS rnk,   -- 1, 2, 2, 4\n       DENSE_RANK() OVER (ORDER BY total DESC)     AS drnk,  -- 1, 2, 2, 3\n       ROW_NUMBER() OVER (ORDER BY total DESC, id) AS rn     -- 1, 2, 3, 4\nFROM orders;\n\n-- Сдвиг с умолчанием на краях\nSELECT day, revenue,\n       revenue - LAG(revenue, 1, 0) OVER (ORDER BY day) AS delta\nFROM daily_revenue;\n\n-- Одинаковые дни: RANGE включает всех «пиров», ROWS — только предыдущие строки\nSELECT day, revenue,\n       SUM(revenue) OVER (ORDER BY day)                          AS range_sum,\n       SUM(revenue) OVER (ORDER BY day ROWS UNBOUNDED PRECEDING)  AS rows_sum\nFROM daily_revenue;',
                },
                {
                  type: 'table',
                  caption: 'Функции окна',
                  head: ['Функция', 'Что делает', 'Тонкость'],
                  rows: [
                    ['`ROW_NUMBER`', 'уникальный номер строки', 'недетерминирован при равных ключах'],
                    ['`RANK`', 'номер с пропусками после равенства', 'удобно для «топ-N с ничьими»'],
                    ['`DENSE_RANK`', 'номер без пропусков', 'удобно для «сколько различных уровней»'],
                    ['`LAG`/`LEAD`', 'значение из предыдущей/следующей строки', 'нужен стабильный `ORDER BY`'],
                    ['`FIRST_VALUE`/`LAST_VALUE`', 'первое/последнее значение в frame', '`LAST_VALUE` зависит от frame'],
                    ['`NTILE`', 'разбивает на N бакетов', 'размеры бакетов отличаются на 1'],
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: «чем `RANK` отличается от `DENSE_RANK`?» — «`RANK` пропускает номера после ничьей, `DENSE_RANK` нет». «Почему `ROW_NUMBER` может дать разные результаты?» — «при равных значениях в `ORDER BY` порядок не определён, нужен уникальный tiebreaker». «Топ-1 против топ-N с ничьими» — `rn = 1` против `RANK() <= N`.',
                },
              ],
            },
            {
              id: 'sql-l16-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как найти самый дорогой заказ каждого пользователя?',
                options: [
                  { id: 'a', text: 'SELECT MAX(total) FROM orders GROUP BY user_id' },
                  { id: 'b', text: 'ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) = 1' },
                  { id: 'c', text: 'ORDER BY total DESC LIMIT 1' },
                  { id: 'd', text: 'DISTINCT ON user_id total' },
                ],
                correct: ['b'],
                explanation: 'ROW_NUMBER с PARTITION BY user_id и ORDER BY total DESC даёт rn=1 для самого дорогого заказа каждого юзера. Затем фильтр WHERE rn = 1 (через CTE).',
              },
            },
            {
              id: 'sql-l16-s4',
              title: 'ROWS BETWEEN: скользящее окно',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'По умолчанию OVER (ORDER BY ...) — накопительное окно (от начала до текущей строки). ROWS BETWEEN позволяет задать произвольные границы: «последние 7 строк», «от текущей до +3», «всё окно».' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'ROWS BETWEEN',
                  code: `-- Скользящее среднее за последние 7 дней
SELECT
    day,
    revenue,
    AVG(revenue) OVER (
        ORDER BY day
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS avg_7d
FROM daily_revenue;

-- Накопительная сумма (от начала до текущей)
SUM(revenue) OVER (
    ORDER BY day
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
) AS running_total

-- Итог по всему окну (без порядка)
SUM(revenue) OVER (
    PARTITION BY month
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
) AS month_total

-- Разница с предыдущей строкой
revenue - LAG(revenue) OVER (ORDER BY day) AS diff_prev_day`,
                },
                {
                  type: 'list',
                  items: [
                    'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW — 7 строк (6 до + текущая)',
                    'UNBOUNDED PRECEDING — от начала окна',
                    'UNBOUNDED FOLLOWING — до конца окна',
                    'Без ORDER BY — всё окно целиком (не накопительно)',
                    'ROWS vs RANGE: ROWS — по строкам, RANGE — по значениям (для дат, чисел)',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «как посчитать скользящее среднее за 7 дней?» — «AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)». «Чем ROWS отличается от RANGE?» — «ROWS — по строкам; RANGE — по значениям (для дат — календарные дни)».' },
                {
                  type: 'h3',
                  text: 'ROWS, RANGE и GROUPS — три разных окна',
                },
                {
                  type: 'p',
                  text: 'Frame задаётся тремя способами, и они отвечают на разные вопросы. `ROWS` считает физические строки: «шесть предыдущих строк и текущая». `RANGE` считает по значениям ключа сортировки: «все строки, чьё значение не меньше текущего минус интервал». `GROUPS` считает группы «пиров» — строк с одинаковым значением ключа. Для ежедневной выручки без пропусков все три дадут близкий результат, но как только появляются пропущенные дни или несколько событий в один день, ответы расходятся.',
                },
                {
                  type: 'code',
                  caption: 'Окна с разной семантикой',
                  lang: 'sql',
                  code: '-- Календарные 7 дней: RANGE учитывает и пропущенные даты\nSELECT day, revenue,\n       round(AVG(revenue) OVER (\n           ORDER BY day\n           RANGE BETWEEN INTERVAL \'6 days\' PRECEDING AND CURRENT ROW), 2) AS avg_7d_cal\nFROM daily_revenue;\n\n-- Последние 7 наблюдений: ROWS не знает про календарь\nSELECT day, revenue,\n       AVG(revenue) OVER (ORDER BY day\n           ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS avg_7_rows\nFROM daily_revenue;\n\n-- GROUPS: две группы «пиров», включая текущую\nSELECT day, revenue,\n       SUM(revenue) OVER (ORDER BY day\n           GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW) AS sum_2_groups\nFROM daily_revenue;\n\n-- EXCLUDE: среднее по соседям без самой строки\nSELECT day, revenue,\n       AVG(revenue) OVER (ORDER BY day\n           ROWS BETWEEN 3 PRECEDING AND 3 FOLLOWING\n           EXCLUDE CURRENT ROW) AS avg_neighbors\nFROM daily_revenue;',
                },
                {
                  type: 'p',
                  text: 'Технические ограничения. `RANGE` с числовым или интервальным смещением требует ровно одной колонки в `ORDER BY` и типа, для которого определены сложение и вычитание (числа, `date`, `timestamp`, `interval`). `ROWS` таких ограничений не имеет. `LAST_VALUE` почти всегда требует явного `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`: при frame по умолчанию он вернёт значение текущей строки, а не последней в партиции, — классическая ловушка на собеседовании.',
                },
                {
                  type: 'table',
                  caption: 'Frame: что выбирать',
                  head: ['Frame', 'Считает', 'Когда'],
                  rows: [
                    ['`ROWS`', 'физические строки', '«последние N записей», данные без пропусков'],
                    ['`RANGE`', 'диапазон значений ключа', 'календарные окна, суммы за период'],
                    ['`GROUPS`', 'группы равных значений', 'данные с дублями ключа, «последние N уровней»'],
                    ['`EXCLUDE`', 'исключение из frame', 'сравнение с соседями без текущей строки'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: «как посчитать среднее за последние 7 дней?» — и `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`, и `RANGE BETWEEN INTERVAL \'6 days\' PRECEDING AND CURRENT ROW` звучат правильно, но первое считает наблюдения, а второе — календарь. Уточняющий вопрос «в данных есть пропущенные дни?» показывает, что вы понимаете разницу, а не помните формулу.',
                },
              ],
            },
            {
              id: 'sql-l16-s5',
              title: 'Практика: ROW_NUMBER',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Оконные функции позволяют пронумеровать строки внутри группы, не схлопывая их. Классика — «топ-N по каждому пользователю».' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE orders (id INTEGER, user_id INTEGER, total INTEGER);
INSERT INTO orders VALUES
  (1, 1, 1000),
  (2, 1, 500),
  (3, 1, 200),
  (4, 2, 3000),
  (5, 2, 100);`,
                    task: 'Пронумеруйте заказы внутри каждого пользователя по убыванию суммы (колонка rn). Выведите user_id, id, total, rn. Отсортируйте по user_id и rn.',
                    solution: `SELECT user_id, id, total,
  ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) AS rn
FROM orders
ORDER BY user_id, rn;`,
                    expected: {
                      columns: ['user_id', 'id', 'total', 'rn'],
                      rows: [
                        [1, 1, 1000, 1],
                        [1, 2, 500, 2],
                        [1, 3, 200, 3],
                        [2, 4, 3000, 1],
                        [2, 5, 100, 2],
                      ],
                      order: 'order',
                    },
                    hint: 'ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC)',
                  },
                },
                {
                  type: 'h3',
                  text: 'Топ-N на группу: три способа и их цена',
                },
                {
                  type: 'p',
                  text: 'Задача «самый дорогой заказ каждого пользователя» решается тремя способами, и выбор зависит от данных. `ROW_NUMBER` в CTE — один проход с сортировкой всего набора, читаемый и переносимый вариант. `DISTINCT ON` — идиома PostgreSQL: сортировка и выбор первой строки в каждой группе; требует, чтобы `ORDER BY` начинался с колонок `DISTINCT ON`. `LATERAL` с `LIMIT 1` — по индексному поиску на группу: при малом N и индексе `(user_id, total DESC)` он читает ровно N строк на пользователя.',
                },
                {
                  type: 'code',
                  caption: 'Три решения одной задачи',
                  lang: 'sql',
                  code: '-- 1. ROW_NUMBER: один проход, сортировка всего набора\nWITH ranked AS (\n    SELECT user_id, id, total,\n           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC, id) AS rn\n    FROM orders\n)\nSELECT user_id, id, total FROM ranked WHERE rn = 1;\n\n-- 2. DISTINCT ON (PostgreSQL)\nSELECT DISTINCT ON (user_id) user_id, id, total\nFROM orders\nORDER BY user_id, total DESC, id;\n\n-- 3. LATERAL + индекс (user_id, total DESC)\nSELECT u.id AS user_id, t.id, t.total\nFROM users u\nLEFT JOIN LATERAL (\n    SELECT o.id, o.total FROM orders o\n    WHERE o.user_id = u.id\n    ORDER BY o.total DESC, o.id\n    LIMIT 1\n) t ON true;\n\n-- Топ-N с ничьими: RANK вместо ROW_NUMBER\nWITH r AS (\n    SELECT user_id, id, total,\n           RANK() OVER (PARTITION BY user_id ORDER BY total DESC) AS rnk\n    FROM orders\n)\nSELECT * FROM r WHERE rnk <= 3;',
                },
                {
                  type: 'list',
                  items: [
                    '`ROW_NUMBER` при равных суммах недетерминирован — добавляйте `id` в `ORDER BY`',
                    '`DISTINCT ON` требует, чтобы `ORDER BY` начинался с выражений из `DISTINCT ON`',
                    '`LATERAL` выигрывает, когда групп много, N мало и есть индекс под сортировку',
                    'Оконная функция не может использовать индекс для фильтра: сначала `WindowAgg`, потом `WHERE rn = 1`',
                    'Для «топ-N с ничьими» нужен `RANK`/`DENSE_RANK`, иначе ничьи обрежутся произвольно',
                  ],
                },
                {
                  type: 'note',
                  text: 'В песочнице на SQLite оконные функции доступны с 3.25: `ROW_NUMBER() OVER (PARTITION BY ...)` работает так же. `DISTINCT ON` — только PostgreSQL, `LATERAL` в SQLite отсутствует; для учебной задачи используйте `ROW_NUMBER` в CTE, это самый переносимый вариант.',
                },
              ],
            },
          ],
        },
        {
          id: 'sql-l17',
          title: 'Миграции и версионирование схемы',
          minutes: 30,
          steps: [
            {
              id: 'sql-l17-s1',
              title: 'Зачем миграции',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Схема БД меняется: новые колонки, индексы, таблицы. Если менять вручную через psql — на проде забудется, на dev/staging разойдётся, откатить нельзя. Миграции — это файлы изменений схемы, применяемые по порядку и версионируемые в Git.' },
                {
                  type: 'table',
                  caption: 'Инструменты',
                  head: ['Инструмент', 'Язык', 'Плюсы'],
                  rows: [
                    ['Alembic', 'Python (SQLAlchemy)', 'Стандарт для Python/SQLAlchemy'],
                    ['Flyway', 'Java', 'Простой, SQL-файлы, работает с любой БД'],
                    ['Liquibase', 'Java', 'XML/YAML/SQL, много возможностей'],
                    ['Django migrations', 'Python (Django)', 'Встроено в Django'],
                    ['golang-migrate', 'Go', 'Для Go-проектов'],
                    ['dbmate', 'Go', 'Лёгкий, standalone, SQL-файлы'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Alembic: базовый workflow',
                  code: `# 1. Инициализация (один раз)
alembic init migrations

# 2. Автогенерация миграции по моделям SQLAlchemy
alembic revision --autogenerate -m "add status to orders"

# 3. Проверить сгенерированный файл! Автогенерация не всегда точна
# 4. Применить
alembic upgrade head

# 5. Откатить на одну миграцию
alembic downgrade -1

# 6. История
alembic history`,
                },
                {
                  type: 'h3',
                  text: 'Миграция — это файл, версия и контрольная сумма',
                },
                {
                  type: 'p',
                  text: 'Инструмент миграций хранит в служебной таблице (`schema_migrations`, `flyway_schema_history`, `alembic_version`) список применённых версий, а Flyway и Liquibase — ещё и контрольные суммы файлов. Отсюда три правила. Миграция после применения неизменяема: правка файла ломает checksum-проверку и расхождение dev/prod. Порядок задаётся версией, а не именем файла: параллельные ветки дают конфликт версий, который решают перебазированием. И каждая миграция должна быть идемпотентной настолько, насколько это возможно, — повторный запуск после частичного сбоя не должен ломать схему.',
                },
                {
                  type: 'p',
                  text: 'В PostgreSQL DDL транзакционен: `ALTER TABLE`, `CREATE INDEX` (без `CONCURRENTLY`), `CREATE TABLE` можно завернуть в `BEGIN ... COMMIT`, и при ошибке схема откатится целиком. Это отличает PostgreSQL от MySQL, где DDL неявно коммитит. Исключения — `CREATE INDEX CONCURRENTLY`, `DROP INDEX CONCURRENTLY`, `REINDEX CONCURRENTLY`, `VACUUM`, `CREATE DATABASE`: они не могут выполняться внутри транзакционного блока.',
                },
                {
                  type: 'code',
                  caption: 'Файл миграции с защитными таймаутами',
                  lang: 'sql',
                  code: '-- migrations/20250115_add_orders_status.sql\nBEGIN;\nSET lock_timeout = \'3s\';         -- не ждать блокировку бесконечно\nSET statement_timeout = \'30s\';\n\nALTER TABLE orders ADD COLUMN IF NOT EXISTS status text;\nCOMMENT ON COLUMN orders.status IS \'new | paid | shipped | cancelled\';\n\nCOMMIT;\n\n-- Проверка расхождений схемы dev и prod\n-- pg_dump --schema-only db_dev  > dev.sql\n-- pg_dump --schema-only db_prod > prod.sql\n-- diff dev.sql prod.sql',
                },
                {
                  type: 'table',
                  caption: 'Хорошая миграция',
                  head: ['Свойство', 'Почему'],
                  rows: [
                    ['Одно логическое изменение', 'проще откатить и найти причину сбоя'],
                    ['Ограниченные таймауты', 'ожидание блокировки не должно вешать очередь запросов'],
                    ['Обратная совместимость', 'старый код работает во время деплоя'],
                    ['Проверка на копии прода', 'объём данных определяет длительность блокировок'],
                    ['Без зависимости от данных приложения', 'миграция не должна знать о версии кода'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    '`alembic revision --autogenerate` — черновик, а не готовый файл: проверяйте вручную',
                    'Down-миграция не всегда возможна: `DROP COLUMN` необратим без резервной копии',
                    'Миграции данных (backfill) выносите отдельно от миграций схемы',
                    'В CI прогоняйте миграции на пустой БД и на копии прода — это два разных сценария',
                    'Baseline нужен, когда БД уже существует и история миграций начинается «с нуля»',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка «схема соответствует ожиданиям»: `pg_dump --schema-only` на двух базах и `diff`. Это ловит забытые ручные `ALTER` на проде — самую частую причину того, что «на стейджинге работает, а на проде нет».',
                },
              ],
            },
            {
              id: 'sql-l17-s2',
              title: 'Expand-contract и опасные миграции',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Опасная миграция — та, что ломает приложение во время деплоя. Пример: переименовать колонку. Пока идёт деплой (30 сек), старый код читает name, а новый — full_name. В этот момент что-то падает. Решение — expand-contract (3 деплоя).' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Переименование name → full_name через expand-contract',
                  code: `-- Деплой 1 (expand): добавляем новую колонку, пишем в обе
ALTER TABLE users ADD COLUMN full_name TEXT;
UPDATE users SET full_name = name;
-- Код читает name, пишет в name И full_name

-- Деплой 2 (migrate): код читает full_name, пишет в обе
-- Данные уже синхронизированы

-- Деплой 3 (contract): удаляем старую колонку
ALTER TABLE users DROP COLUMN name;
-- Код читает и пишет только full_name`,
                },
                {
                  type: 'list',
                  items: [
                    'Опасные операции на большой таблице: ADD COLUMN с DEFAULT (переписывает всю таблицу до PG 11), ALTER TYPE, RENAME COLUMN',
                    'Безопасные: ADD COLUMN без DEFAULT, CREATE INDEX CONCURRENTLY, ADD CONSTRAINT NOT VALID',
                    'CREATE INDEX CONCURRENTLY — не блокирует таблицу (обычный CREATE INDEX блокирует запись)',
                    'DROP INDEX CONCURRENTLY — аналогично',
                    'Всегда тестировать миграцию на копии прода с реальным объёмом данных',
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Как переименовать колонку без даунтайма?» — правильный ответ «expand-contract, 3 деплоя». Плохой — «ALTER TABLE RENAME COLUMN» (сломает приложение во время деплоя).' },
                {
                  type: 'h3',
                  text: 'Блокировки схемы и очередь блокировок',
                },
                {
                  type: 'p',
                  text: '`ALTER TABLE` берёт `ACCESS EXCLUSIVE` — блокировку, которая конфликтует со всем, включая `SELECT`. Держится она до конца транзакции, поэтому «быстрый» `ALTER` в транзакции с другими операциями блокирует таблицу надолго. Хуже того, ожидающий `ALTER` встаёт в очередь блокировок: за ним выстраиваются все последующие запросы, даже те, что совместимы с текущими читателями. Лечение — `lock_timeout` (например, 3 с) и повтор с паузой: миграция либо получает блокировку быстро, либо сдаётся и не мешает продакшену.',
                },
                {
                  type: 'p',
                  text: 'Не все операции одинаково дороги. `ADD COLUMN` без `DEFAULT` или с неволатильным `DEFAULT` (PostgreSQL 11+) — мгновенная операция: значение по умолчанию хранится в каталоге, строки не переписываются. Смена типа переписывает всю таблицу, кроме расширения `varchar(n)`. `SET NOT NULL` требует проверки всех строк; с PostgreSQL 12 он использует уже валидированное ограничение `CHECK (col IS NOT NULL)` и не сканирует таблицу повторно. `ADD CONSTRAINT ... NOT VALID` добавляет ограничение без проверки, а `VALIDATE CONSTRAINT` проверяет его под `SHARE UPDATE EXCLUSIVE`, не блокируя запись.',
                },
                {
                  type: 'code',
                  caption: 'Безопасные ALTER-паттерны',
                  lang: 'sql',
                  code: '-- 1. NOT NULL без долгой блокировки\nALTER TABLE users ADD CONSTRAINT users_full_name_nn\n    CHECK (full_name IS NOT NULL) NOT VALID;\nALTER TABLE users VALIDATE CONSTRAINT users_full_name_nn;\nALTER TABLE users ALTER COLUMN full_name SET NOT NULL;   -- PG12+ переиспользует CHECK\nALTER TABLE users DROP CONSTRAINT users_full_name_nn;\n\n-- 2. Внешний ключ без проверки всей таблицы под блокировкой\nALTER TABLE orders ADD CONSTRAINT orders_user_fk\n    FOREIGN KEY (user_id) REFERENCES users(id) NOT VALID;\nALTER TABLE orders VALIDATE CONSTRAINT orders_user_fk;\n\n-- 3. Backfill пакетами: транзакция на диапазон, пауза между пакетами\nUPDATE orders SET status = \'new\'\nWHERE status IS NULL AND id BETWEEN 1 AND 1000;\n-- повторить для следующих диапазонов, следя за lag и bloat',
                },
                {
                  type: 'table',
                  caption: 'Опасность операций',
                  head: ['Операция', 'Блокировка', 'Переписывает таблицу'],
                  rows: [
                    ['`ADD COLUMN` без `DEFAULT`', '`ACCESS EXCLUSIVE`, мгновенно', 'нет'],
                    ['`ADD COLUMN ... DEFAULT` (PG11+)', '`ACCESS EXCLUSIVE`, мгновенно', 'нет'],
                    ['`ALTER TYPE` (кроме расширения `varchar`)', '`ACCESS EXCLUSIVE`', 'да'],
                    ['`SET NOT NULL`', '`ACCESS EXCLUSIVE` + скан', 'нет, но читает все строки'],
                    ['`ADD CONSTRAINT ... NOT VALID`', '`SHARE ROW EXCLUSIVE`', 'нет'],
                    ['`VALIDATE CONSTRAINT`', '`SHARE UPDATE EXCLUSIVE`', 'нет, запись не блокируется'],
                    ['`CREATE INDEX`', '`SHARE` — блокирует запись', 'нет, но долго'],
                    ['`DROP COLUMN`', '`ACCESS EXCLUSIVE`, мгновенно', 'нет, место освобождается позже'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Expand-contract — про совместимость, а не про блокировки: пока старый и новый код работают одновременно, схема обязана поддерживать обе версии. Отсюда три деплоя: expand (добавить и писать в обе), migrate (переключить чтение), contract (удалить старое). Откат на любом шаге не требует восстанавливать данные, потому что старые колонки ещё на месте.',
                },
              ],
            },
            {
              id: 'sql-l17-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен подход expand-contract при переименовании колонки?',
                options: [
                  { id: 'a', text: 'Он быстрее' },
                  { id: 'b', text: 'Он позволяет деплоить без даунтайма: старая и новая колонки сосуществуют, код постепенно переключается' },
                  { id: 'c', text: 'Он автоматически генерирует миграции' },
                  { id: 'd', text: 'Он работает только в PostgreSQL' },
                ],
                correct: ['b'],
                explanation: 'При обычном RENAME COLUMN старый код (читающий старое имя) сломается во время деплоя. Expand-contract: expand (добавить новую) → migrate (код пишет в обе) → contract (удалить старую). Никакого даунтайма.',
              },
            },
            {
              id: 'sql-l17-s4',
              title: 'CREATE INDEX CONCURRENTLY',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Обычный CREATE INDEX блокирует запись в таблицу на всё время построения. На большой таблице (10M строк) — это минуты простоя. CONCURRENTLY строит индекс без блокировки: таблица доступна для чтения и записи.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'CONCURRENTLY vs обычный',
                  code: `-- Плохо: блокирует запись на всё время построения
CREATE INDEX idx_orders_user_id ON orders(user_id);
-- На 10M строк — 30+ секунд блокировки записи

-- Хорошо: не блокирует
CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders(user_id);
-- Дольше по времени, но запись работает

-- Если CONCURRENTLY упал (например, из-за ограничения):
-- останется «invalid» индекс, его нужно удалить и повторить
SELECT indexrelid::regclass, indisvalid FROM pg_index WHERE NOT indisvalid;
DROP INDEX CONCURRENTLY idx_orders_user_id;
CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders(user_id);`,
                },
                {
                  type: 'list',
                  items: [
                    'Обычный CREATE INDEX — блокирует запись (SHARE lock)',
                    'CONCURRENTLY — не блокирует, но дольше (2 прохода по таблице)',
                    'CONCURRENTLY нельзя внутри транзакции (ошибка)',
                    'Если упал — остаётся invalid индекс, надо DROP и повторить',
                    'Проверка: SELECT * FROM pg_index WHERE NOT indisvalid',
                  ],
                },
                { type: 'note', text: 'На собеседовании middle: «как создать индекс на большой прод-таблице без простоя?» — «CREATE INDEX CONCURRENTLY». «Что если упал?» — «останется invalid индекс, удалить и повторить». «Можно в транзакции?» — «нет, ошибка». Это классический вопрос по продакшн-миграциям.' },
                {
                  type: 'h3',
                  text: 'Фазы построения индекса без блокировки',
                },
                {
                  type: 'p',
                  text: '`CREATE INDEX CONCURRENTLY` не берёт блокировку, запрещающую запись, и работает в несколько фаз. Сначала — короткая блокировка и регистрация индекса в состоянии «невалидный». Затем первый проход по таблице для снятия снапшота. Потом ожидание завершения всех транзакций, которые могли бы видеть таблицу без индекса. Затем второй проход — дособираются изменения, сделанные во время первого. И наконец валидация: индекс становится `indisvalid` и начинает использоваться планировщиком. Отсюда цена: два чтения таблицы, замедление записи на время построения и чувствительность к ошибкам.',
                },
                {
                  type: 'code',
                  caption: 'Построение, мониторинг, уборка',
                  lang: 'sql',
                  code: 'CREATE INDEX CONCURRENTLY idx_orders_user_status\n    ON orders(user_id, status);\n\n-- Прогресс (PostgreSQL 12+)\nSELECT phase, blocks_done, blocks_total, tuples_done, tuples_total\nFROM pg_stat_progress_create_index;\n\n-- Если построение упало, индекс остался invalid: пересоздаём\nDROP INDEX CONCURRENTLY idx_orders_user_status;\nCREATE INDEX CONCURRENTLY idx_orders_user_status\n    ON orders(user_id, status);',
                },
                {
                  type: 'p',
                  text: 'Ограничения и риски. Внутри транзакционного блока команда не работает: инструмент миграций должен выполнять её в режиме autocommit отдельным шагом. При ошибке (нарушение уникальности, отмена, дедлок) остаётся невалидный индекс: он не используется планировщиком, но занимает место и замедляет запись, поэтому его надо удалить и повторить. На партиционированной таблице индекс строится отдельно для каждой партиции. `CREATE UNIQUE INDEX CONCURRENTLY` может упасть на дублях, которые появились до создания индекса, — данные надо проверить заранее.',
                },
                {
                  type: 'list',
                  items: [
                    'Запускайте по одному индексу за раз: параллельные построения конкурируют за I/O',
                    'Не ставьте маленький `statement_timeout`: построение большого индекса — долгая операция',
                    'Проверяйте `indisvalid` после завершения — это часть процедуры, а не отладка',
                    '`REINDEX CONCURRENTLY` (PG12+) перестраивает индекс без блокировки, но требует места под копию',
                    'Не удаляйте старый индекс до того, как новый подтверждён как валидный и используемый',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классический вопрос: «почему `CREATE INDEX CONCURRENTLY` нельзя в транзакции?» — потому что операция неатомарна: она выполняется в несколько фаз с ожиданиями, и при сбое посередине откат оставил бы невалидный индекс, который нельзя удалить откатом. Поэтому PostgreSQL требует autocommit и перекладывает уборку на администратора.',
                },
              ],
            },
            {
              id: 'sql-l17-s5',
              title: 'Проверь себя: CONCURRENTLY',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему CREATE INDEX CONCURRENTLY нельзя запускать внутри транзакции?',
                options: [
                  { id: 'a', text: 'Он не поддерживается в PostgreSQL' },
                  { id: 'b', text: 'Он работает в несколько фаз и не может быть атомарным: если упадёт посередине — оставит invalid индекс' },
                  { id: 'c', text: 'Он блокирует таблицу' },
                  { id: 'd', text: 'Он работает только с UNIQUE' },
                ],
                correct: ['b'],
                explanation:
                  'CONCURRENTLY строит индекс в фоне (2+ прохода по таблице). Если упадёт посередине, транзакция откатить его не может — индекс останется в состоянии invalid. Поэтому CONCURRENTLY требует autocommit (вне транзакции). Проверка: SELECT * FROM pg_index WHERE NOT indisvalid.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m4 — Продвинутые возможности PostgreSQL
    // ─────────────────────────────────────────────
    {
      id: 'sql-a-m4',
      title: 'Продвинутые возможности PostgreSQL',
      lessons: [
        {
          id: 'sql-l18',
          title: 'Рекурсивные CTE: иерархии и деревья',
          minutes: 35,
          steps: [
            {
              id: 'sql-l18-s1',
              title: 'WITH RECURSIVE: как строится дерево',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Обычный CTE выполняется один раз. Рекурсивный (WITH RECURSIVE) — повторяется, пока не перестанет возвращать новые строки. Это единственный способ обойти иерархию в SQL: дерево категорий, оргструктуру, цепочку комментариев, граф зависимостей.' },
                {
                  type: 'mermaid',
                  caption: 'Рекурсивный CTE обходит дерево категорий итерация за итерацией',
                  code: `graph TD
                    subgraph Anchor["1. Anchor (стартовый набор)"]
                        A["Electronics<br/>parent_id IS NULL"]
                    end
                    subgraph Step1["2. Первая итерация: дети корня"]
                        B["Phones<br/>parent=Electronics"]
                        C["Laptops<br/>parent=Electronics"]
                    end
                    subgraph Step2["3. Вторая итерация: дети детей"]
                        D["iPhone<br/>parent=Phones"]
                        E["Android<br/>parent=Phones"]
                        F["MacBook<br/>parent=Laptops"]
                    end
                    A --> B
                    A --> C
                    B --> D
                    B --> E
                    C --> F`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Обход всего дерева с уровнем вложенности',
                  code: `WITH RECURSIVE tree AS (
    -- Anchor: корневые категории
    SELECT id, name, parent_id, 1 AS level
    FROM categories
    WHERE parent_id IS NULL

    UNION ALL

    -- Recursive: дети текущего уровня
    SELECT c.id, c.name, c.parent_id, t.level + 1
    FROM categories c
    JOIN tree t ON c.parent_id = t.id
)
SELECT id, name, level
FROM tree
ORDER BY level, id;`,
                },
                {
                  type: 'list',
                  items: [
                    'Anchor member — стартовый запрос (до UNION ALL), выполняется один раз',
                    'Recursive member — ссылается на сам CTE (tree) и добавляет новые строки',
                    'UNION ALL — обязателен (UNION отбрасывает дубли и работает медленнее)',
                    'Рекурсия останавливается, когда recursive member возвращает 0 строк',
                    'level — вычисляемый столбец, показывает глубину',
                  ],
                },
                { type: 'note', text: 'WITH RECURSIVE — не «рекурсивная функция», а цикл: PostgreSQL выполняет anchor, потом снова recursive с новым набором, пока результат не станет пустым. Глубокие деревья (>1000 уровней) ограничены `max_recursion_depth` в конфиге.' },
                {
                  type: 'h3',
                  text: 'Модель исполнения: рабочий стол и итерации',
                },
                {
                  type: 'p',
                  text: '`WITH RECURSIVE` выполняется как цикл, а не как рекурсивный вызов. Сначала один раз считается anchor member — стартовый набор строк. Он кладётся в рабочий стол (working table) и в результат. Затем начинается итерация: recursive member выполняется с рабочим столом в качестве содержимого CTE, его результат заменяет рабочий стол и добавляется в общий вывод. Цикл останавливается, когда recursive member вернул ноль строк. Отсюда практическое следствие: глубина дерева равна числу итераций, а стоимость каждой итерации — это стоимость соединения рабочего стола с таблицей; без индекса на `parent_id` каждая итерация будет полным сканом.',
                },
                {
                  type: 'p',
                  text: '`UNION ALL` просто добавляет строки, `UNION` удаляет дубликаты на каждой итерации (сортировкой или хешированием). Иногда `UNION` используют как защиту от циклов: если строка уже была, она не попадёт в рабочий стол и рекурсия остановится. Это работает, только когда повторяется вся строка целиком, и стоит дорого. Рекурсивный член не может содержать агрегаты, оконные функции, `GROUP BY`, `ORDER BY` и `LIMIT`; CTE в нём можно использовать только один раз, и нельзя ставить его на nullable-сторону внешнего соединения.',
                },
                {
                  type: 'code',
                  caption: 'Рекурсия с защитой от циклов (PostgreSQL 14+)',
                  lang: 'sql',
                  code: 'WITH RECURSIVE tree AS (\n    SELECT id, name, parent_id, 1 AS depth\n    FROM categories\n    WHERE parent_id IS NULL\n\n    UNION ALL\n\n    SELECT c.id, c.name, c.parent_id, t.depth + 1\n    FROM categories c\n    JOIN tree t ON c.parent_id = t.id\n)\nSEARCH DEPTH FIRST BY id SET ordercol\nCYCLE id SET is_cycle USING path\nSELECT id, name, depth, is_cycle, path\nFROM tree\nORDER BY ordercol;',
                },
                {
                  type: 'p',
                  text: 'Клауза `SEARCH` вычисляет порядок обхода (в глубину или в ширину) и складывает его в указанную колонку, чтобы потом отсортировать результат без ручной сборки пути. Клауза `CYCLE` помечает повторно встреченную строку и прекращает ветку: колонка `is_cycle` показывает факт цикла, `path` содержит пройденные значения. До PostgreSQL 14 то же самое делали вручную: массив посещённых `id` и условие `NOT (c.id = ANY(t.path))`.',
                },
                {
                  type: 'table',
                  caption: 'Итерации рекурсивного CTE',
                  head: ['Шаг', 'Что выполняется', 'Содержимое рабочего стола'],
                  rows: [
                    ['0 (anchor)', 'стартовый `SELECT`', 'корневые строки'],
                    ['1', 'recursive member + рабочий стол', 'дети корней'],
                    ['2', 'recursive member + рабочий стол', 'дети детей'],
                    ['...', 'повтор, пока есть строки', 'следующий уровень'],
                    ['стоп', 'recursive member вернул 0 строк', 'пусто'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Отдельного параметра «максимальная глубина рекурсии» в PostgreSQL нет: рекурсия ограничена памятью, временем и вашим `statement_timeout`. Поэтому защиту от циклов делают явно — через `CYCLE`, массив пути или счётчик `depth < N`. Оценка кардинальности рекурсивного CTE у планировщика грубая: он предполагает, что каждая итерация даёт столько же строк, сколько предыдущая, и ошибка в разы — обычное дело.',
                },
              ],
            },
            {
              id: 'sql-l18-s2',
              title: 'Практические паттерны: путь до корня и поддерево',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Два главных паттерна: «все потомки категории» (top-down, для навигации) и «путь до корня» (bottom-up, для хлебных крошек). Один и тот же RECURSIVE, но направление разное — смотря куда смотрит JOIN.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Top-down: все потомки «Phones»',
                  code: `WITH RECURSIVE subtree AS (
    -- Anchor: стартовая категория
    SELECT id, name, parent_id
    FROM categories
    WHERE id = 2    -- Phones

    UNION ALL

    -- Recursive: дети текущей ветки
    SELECT c.id, c.name, c.parent_id
    FROM categories c
    JOIN subtree s ON c.parent_id = s.id
)
SELECT * FROM subtree;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Bottom-up: путь от «iPhone» до корня',
                  code: `WITH RECURSIVE path AS (
    -- Anchor: стартовая категория
    SELECT id, name, parent_id, name::text AS full_path, 1 AS depth
    FROM categories
    WHERE id = 4    -- iPhone

    UNION ALL

    -- Recursive: идём к родителю (JOIN наоборот)
    SELECT c.id, c.name, c.parent_id,
           c.name || ' > ' || p.full_path,
           p.depth + 1
    FROM categories c
    JOIN path p ON p.parent_id = c.id
)
SELECT full_path FROM path
ORDER BY depth DESC
LIMIT 1;
-- "Electronics > Phones > iPhone"`,
                },
                { type: 'note', text: 'Если в данных возможен цикл (A → B → A), рекурсивный CTE уйдёт в бесконечность. Защита: добавить в SELECT `depth` и в WHERE — `depth < 50`, либо хранить посещённые id в массиве и проверять `NOT (c.id = ANY(visited))`.' },
                {
                  type: 'h3',
                  text: 'Два направления и материализованный путь',
                },
                {
                  type: 'p',
                  text: 'Обход «вниз» (top-down) отвечает на вопрос «все потомки категории»: anchor — конкретная строка, рекурсивный член соединяет `c.parent_id = t.id`. Обход «вверх» (bottom-up) отвечает на вопрос «путь до корня»: anchor — лист, рекурсивный член соединяет `u.parent_id = c.id`, поднимаясь по родителям. Разница только в направлении соединения, но именно она определяет и результат, и стоимость. Ниже — обход сверху вниз, который попутно собирает путь: он же даёт сортировку в порядке дерева и фильтр по конкретному поддереву.',
                },
                {
                  type: 'code',
                  caption: 'Материализованный путь: дерево в порядке обхода',
                  lang: 'sql',
                  code: 'WITH RECURSIVE tree AS (\n    SELECT id, name, parent_id,\n           ARRAY[id] AS path, 1 AS depth\n    FROM categories\n    WHERE parent_id IS NULL\n\n    UNION ALL\n\n    SELECT c.id, c.name, c.parent_id,\n           t.path || c.id, t.depth + 1\n    FROM categories c\n    JOIN tree t ON c.parent_id = t.id\n    WHERE NOT (c.id = ANY (t.path))        -- страховка от циклов\n)\nSELECT id, name, depth, path\nFROM tree\nWHERE path @> ARRAY[2]                     -- только поддерево категории 2\nORDER BY path;                             -- порядок обхода в глубину\n\n-- Порядок без фильтра: ORDER BY path по всему дереву\n-- даёт тот же порядок, что обход в глубину в приложении',
                },
                {
                  type: 'p',
                  text: 'Производительность. Индекс на `parent_id` обязателен: каждая итерация — это поиск детей по родителю. `LIMIT` не останавливает рекурсию: он применяется к готовому результату, поэтому «взять первые 10 потомков» дешевле через `BFS`-обход с ограничением глубины, а не через `LIMIT`. Для деревьев, которые читаются чаще, чем пишутся, альтернатива — closure table (таблица всех пар «предок-потомок») или материализованный путь в `ltree`: они превращают запрос поддерева в один индексный диапазон, но требуют поддержки при каждой вставке.',
                },
                {
                  type: 'table',
                  caption: 'Способы хранить иерархию',
                  head: ['Подход', 'Чтение поддерева', 'Запись'],
                  rows: [
                    ['Adjacency list + recursive CTE', 'рекурсивный обход, O(размер поддерева)', 'простая: один `UPDATE`/`INSERT`'],
                    ['Materialized path (`ltree`)', 'один индексный диапазон', 'нужно переписать пути у потомков при переносе'],
                    ['Closure table', 'один `JOIN` без рекурсии', 'дорогая: строка на каждую пару предок-потомок'],
                    ['Nested sets', 'диапазон `left/right`', 'дорогая: перенумерация при вставке'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Практический критерий: дерево читается редко и меняется часто — adjacency list и рекурсивный CTE. Дерево читается постоянно (каталог, меню) — материализованный путь или closure table, обновляемые в той же транзакции, что и изменение иерархии. Смешивать нельзя: кэш пути, обновляемый «когда-нибудь», даёт битые ссылки в навигации.',
                },
              ],
            },
            {
              id: 'sql-l18-s3',
              title: 'Проверь себя: компоненты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте компонент рекурсивного CTE и его роль',
                pairs: [
                  { left: 'Anchor member', right: 'Стартовый запрос (до UNION ALL)' },
                  { left: 'Recursive member', right: 'Ссылается на сам CTE, добавляет строки' },
                  { left: 'UNION ALL', right: 'Обязателен между anchor и recursive' },
                  { left: 'WITH RECURSIVE', right: 'Ключевые слова для рекурсивного CTE' },
                ],
                explanation: 'Anchor — старт. Recursive — шаг. UNION ALL — между ними. WITH RECURSIVE — ключевые слова. Не UNION: UNION отбрасывает дубли и работает медленнее.',
              },
            },
            {
              id: 'sql-l18-s4',
              title: 'Проверь себя: остановка рекурсии',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что останавливает рекурсию в WITH RECURSIVE?',
                options: [
                  { id: 'a', text: 'Явное ключевое слово STOP' },
                  { id: 'b', text: 'Recursive member возвращает 0 новых строк' },
                  { id: 'c', text: 'Автоматический таймаут 1 сек' },
                  { id: 'd', text: 'Ограничение max_recursion_depth по умолчанию' },
                ],
                correct: ['b'],
                explanation: 'Рекурсия останавливается естественно, когда recursive member возвращает пустой набор. Если данные содержат цикл — уйдёт в бесконечность, нужна защита (depth + NOT IN visited).',
              },
            },
            {
              id: 'sql-l18-s5',
              title: 'Практика: recursive CTE',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Обойдём дерево категорий и посчитаем уровень вложенности. Sandbox использует SQLite — `WITH RECURSIVE` поддерживается.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE categories (id INTEGER, name TEXT, parent_id INTEGER);
INSERT INTO categories VALUES
  (1, 'Electronics', NULL),
  (2, 'Phones', 1),
  (3, 'Laptops', 1),
  (4, 'iPhone', 2),
  (5, 'Android', 2);`,
                    task: 'Через WITH RECURSIVE обойдите дерево от корня (parent_id IS NULL) и выведите id, name, level. Отсортируйте по level, id.',
                    solution: `WITH RECURSIVE tree AS (
    SELECT id, name, parent_id, 1 AS level
    FROM categories
    WHERE parent_id IS NULL
    UNION ALL
    SELECT c.id, c.name, c.parent_id, t.level + 1
    FROM categories c
    JOIN tree t ON c.parent_id = t.id
)
SELECT id, name, level FROM tree
ORDER BY level, id;`,
                    expected: {
                      columns: ['id', 'name', 'level'],
                      rows: [
                        [1, 'Electronics', 1],
                        [2, 'Phones', 2],
                        [3, 'Laptops', 2],
                        [4, 'iPhone', 3],
                        [5, 'Android', 3],
                      ],
                      order: 'order',
                    },
                    hint: 'WITH RECURSIVE tree AS (SELECT ... WHERE parent_id IS NULL UNION ALL SELECT ... JOIN tree) SELECT ...',
                  },
                },
                {
                  type: 'h3',
                  text: 'Рекурсия в песочнице: SQLite и переносимые приёмы',
                },
                {
                  type: 'p',
                  text: 'SQLite поддерживает `WITH RECURSIVE` с версии 3.8.3, и синтаксис совпадает с PostgreSQL для базовых случаев: anchor, `UNION ALL`, recursive member с `JOIN` на CTE. Отличия: нет массивов (путь собирают строкой через `||` или через `json`), нет клауз `SEARCH`/`CYCLE`, нет `ltree`. Уровень вложенности считают вручную, добавляя `level + 1` в рекурсивный член — ровно так, как в задании песочницы.',
                },
                {
                  type: 'code',
                  caption: 'Дерево с уровнем и путём (SQLite-совместимо)',
                  lang: 'sql',
                  code: 'WITH RECURSIVE tree AS (\n    SELECT id, name, parent_id,\n           1 AS level,\n           name AS path\n    FROM categories\n    WHERE parent_id IS NULL\n\n    UNION ALL\n\n    SELECT c.id, c.name, c.parent_id,\n           t.level + 1,\n           t.path || \'/\' || c.name\n    FROM categories c\n    JOIN tree t ON c.parent_id = t.id\n    WHERE t.level < 20                 -- защита от циклов и от опечаток в данных\n)\nSELECT id, name, level, path\nFROM tree\nORDER BY path;',
                },
                {
                  type: 'list',
                  items: [
                    'Добавляйте `WHERE level < N` в рекурсивный член: это одновременно защита от циклов и ограничитель стоимости',
                    'Отлаживайте по шагам: выполните anchor отдельно, затем добавьте один уровень рекурсии',
                    'Проверяйте `parent_id IS NULL` — если корней нет, результат будет пустым без ошибки',
                    'Для сортировки «как в дереве» собирайте путь строкой или массивом и сортируйте по нему',
                    'В MySQL 8 синтаксис тот же, но нет `SEARCH`/`CYCLE` и массивов',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка на цикл до запуска: `SELECT id FROM categories c WHERE parent_id = c.id` ловит самоссылку, а пара взаимных ссылок обнаруживается только обходом. Если в задаче есть подозрение на цикл, ставьте лимит глубины всегда — цена одной строки в `WHERE` нулевая, цена зависшего запроса на проде высока.',
                },
              ],
            },
          ],
        },
        {
          id: 'sql-l19',
          title: 'JSONB: полуструктурированные данные',
          minutes: 35,
          steps: [
            {
              id: 'sql-l19-s1',
              title: 'JSON vs JSONB и когда это нужно',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'PostgreSQL имеет два типа для JSON: `json` (текст, как пришёл) и `jsonb` (бинарный, разобранный). В 99% случаев нужен JSONB: он быстрее в поиске, поддерживает индексы, канонизирует порядок ключей. `json` — только если нужно сохранить исходный текст байт-в-байт (редко).' },
                {
                  type: 'mermaid',
                  caption: 'Реляционная модель vs JSONB',
                  code: `graph LR
                    subgraph Rel["Реляционная: фиксированные колонки"]
                        R1["orders<br/>id, user_id, total,<br/>source, promo,<br/>utm_source, utm_medium"]
                    end
                    subgraph Doc["JSONB: гибкая схема"]
                        D1["orders<br/>id, user_id, total,<br/>metadata jsonb<br/>{ source, promo,<br/>utm: { source, medium } }"]
                    end`,
                },
                {
                  type: 'table',
                  caption: 'Когда JSONB, когда обычные колонки',
                  head: ['Ситуация', 'Выбор'],
                  rows: [
                    ['Поля всегда есть и одинаковые', 'Обычные колонки (быстрее, типизация)'],
                    ['Схема часто меняется, разные клиенты шлют разное', 'JSONB'],
                    ['Нужны индексы на поле и фильтры', 'Колонка (или JSONB + GIN, если поле редкое)'],
                    ['Метаданные, вебхуки, настройки, «разное»', 'JSONB'],
                    ['Связи 1:N (много атрибутов)', 'Отдельная таблица (а не JSONB)'],
                  ],
                },
                { type: 'note', text: 'JSONB — не «серебряная пуля». Если поле участвует в JOIN, его лучше вынести в колонку. JSONB хорош для «необязательных, разнообразных, редких» данных. Классика: `orders.metadata` с UTM-метками, `events.payload` с параметрами события, `users.preferences` с настройками.' },
                {
                  type: 'h3',
                  text: 'json против jsonb: хранение и равенство',
                },
                {
                  type: 'p',
                  text: '`json` хранит исходный текст: пробелы, порядок ключей и даже повторяющиеся ключи сохраняются, а при каждом обращении значение разбирается заново. `jsonb` разбирает документ при вставке в двоичное представление: дубликаты ключей схлопываются (остаётся последний), порядок ключей нормализуется (сначала короткие, затем по байтам), поэтому `jsonb` сравнивается на равенство и индексируется. Обратная сторона: `jsonb` не сохраняет форматирование, а значит, не годится для подписи или точной передачи исходного документа.',
                },
                {
                  type: 'p',
                  text: 'Когда нормализовать. Поле, которое участвует в `JOIN`, входит в `UNIQUE`/`FOREIGN KEY`, часто фильтруется или обновляется отдельно, должно быть колонкой: типы, ограничения, статистика и индексы работают предсказуемо. JSONB уместен для разреженных, разнородных, редко используемых данных: метаданные события, payload вебхука, пользовательские настройки. Промежуточный вариант — гибрид: горячие поля выносятся в генерируемые колонки (`GENERATED ALWAYS AS ... STORED`, PostgreSQL 12+) и индексируются как обычные, а «хвост» остаётся в `jsonb`.',
                },
                {
                  type: 'code',
                  caption: 'Гибридная схема и валидация формы',
                  lang: 'sql',
                  code: '-- Горячее поле — генерируемая колонка с индексом\nALTER TABLE orders\n    ADD COLUMN source text\n    GENERATED ALWAYS AS (metadata ->> \'source\') STORED;\n\nCREATE INDEX idx_orders_source ON orders (source);\n\n-- Форма документа проверяется ограничением\nALTER TABLE events\n    ADD CONSTRAINT events_payload_object\n    CHECK (jsonb_typeof(payload) = \'object\');\n\n-- Разница в представлении\nSELECT \'{"b": 1, "a": 2}\'::json;    -- {"b": 1, "a": 2}\nSELECT \'{"b": 1, "a": 2}\'::jsonb;   -- {"a": 2, "b": 1}\n\n-- Размер и распаковка\nSELECT pg_column_size(metadata),\n       jsonb_strip_nulls(metadata)\nFROM orders LIMIT 1;',
                },
                {
                  type: 'table',
                  caption: 'json и jsonb',
                  head: ['Свойство', 'json', 'jsonb'],
                  rows: [
                    ['Хранение', 'текст как есть', 'разобранное двоичное дерево'],
                    ['Порядок ключей', 'сохраняется', 'нормализуется'],
                    ['Дубли ключей', 'сохраняются', 'остаётся последний'],
                    ['Индексы', 'нет', 'GIN, B-tree по выражению'],
                    ['Скорость чтения', 'медленнее: разбор каждый раз', 'быстрее'],
                    ['Скорость записи', 'быстрее', 'медленнее: разбор и нормализация'],
                  ],
                },
                {
                  type: 'note',
                  text: 'JSONB не отменяет схему. Документ без ограничений превращается в «базу в базе»: нельзя поставить `FOREIGN KEY`, трудно считать статистику, а `UPDATE` одной ветки перезаписывает весь документ. Если поле нужно для связей и целостности — это колонка. Если поле нужно только для отображения и полнотекстового поиска — JSONB.',
                },
              ],
            },
            {
              id: 'sql-l19-s2',
              title: 'Операторы и индексы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Операторы извлечения: -> и ->>',
                  code: `-- -> возвращает JSONB (с кавычками для строк)
SELECT metadata -> 'source' FROM orders;
-- "web"

-- ->> возвращает TEXT (без кавычек)
SELECT metadata ->> 'source' FROM orders;
-- web

-- Вложенное: сначала -> (получить объект), потом ->> (получить строку)
SELECT metadata -> 'utm' ->> 'source' FROM orders;
-- google

-- Или через #>> с путём-массивом
SELECT metadata #>> '{utm,medium}' FROM orders;
-- cpc`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Операторы фильтрации и индексы',
                  code: `-- @> : содержит (JSONB слева включает JSONB справа)
SELECT * FROM orders WHERE metadata @> '{"promo": "SAVE10"}';

-- ? : ключ существует на верхнем уровне
SELECT * FROM orders WHERE metadata ? 'promo';

-- ?| : хотя бы один из ключей существует
SELECT * FROM orders WHERE metadata ?| array['promo', 'coupon'];

-- GIN по всему JSONB: для @>, ?, ?|, ?&
CREATE INDEX idx_orders_metadata ON orders USING gin (metadata);

-- B-tree по конкретному полю: если часто фильтруете по нему
CREATE INDEX idx_orders_source ON orders ((metadata ->> 'source'));`,
                },
                {
                  type: 'list',
                  items: [
                    '-> и #> — возвращают JSONB (с кавычками для строк)',
                    '->> и #>> — возвращают TEXT (без кавычек, можно сравнивать с обычными строками)',
                    '@> — «содержит»: главный инструмент для фильтра по JSONB',
                    'GIN-индекс нужен для @>, ?, ?|, ?&',
                    'B-tree по `(metadata ->> \'field\')` — если фильтруете по одному конкретному полю',
                    'jsonb_path_ops компактнее, но работает только с @>',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Операторы извлечения и семантика containment',
                },
                {
                  type: 'p',
                  text: '`->` и `#>` возвращают `jsonb` (строка остаётся в кавычках), `->>` и `#>>` — `text` без кавычек, пригодный для сравнения с обычными строками. С PostgreSQL 14 работает подписка: `metadata[\'utm\'][\'source\']`. Оператор `@>` проверяет вложенность: объект слева содержит объект справа рекурсивно, массив содержит элементы справа, скаляр равен скаляру. Именно `@>` — основной инструмент фильтрации, потому что под него строится GIN.',
                },
                {
                  type: 'code',
                  caption: 'Фильтры и индексы',
                  lang: 'sql',
                  code: '-- Компактный GIN: только @> (и @?, @@), но меньше и быстрее\nCREATE INDEX idx_orders_meta_po ON orders USING GIN (metadata jsonb_path_ops);\n\n-- Вложенный containment проверяет всю ветку, а не только верхний уровень\nSELECT * FROM orders\nWHERE metadata @> \'{"utm": {"source": "google"}}\';\n\n-- B-tree по конкретному полю, если фильтруете всегда по нему\nCREATE INDEX idx_orders_source ON orders ((metadata ->> \'source\'));\nSELECT * FROM orders WHERE metadata ->> \'source\' = \'web\';\n\n-- Частичный индекс для редкого ключа\nCREATE INDEX idx_orders_promo ON orders ((metadata ->> \'promo\'))\n    WHERE metadata ? \'promo\';\n\n-- Массив внутри jsonb: containment работает и на элементах\nSELECT * FROM events\nWHERE payload -> \'tags\' @> \'["retry"]\';',
                },
                {
                  type: 'p',
                  text: 'Согласование индекса и запроса — главная ловушка. Индекс по выражению работает, только если выражение в запросе совпадает с индексным выражением символ в символ: `metadata ->> \'source\'` в индексе и `(metadata ->> \'source\')::text` в запросе — уже разные выражения. Приведение типа внутри условия (`(metadata ->> \'total\')::int > 100`) ломает индекс; решение — индекс по тому же приведению или сравнение в `jsonb`-пространстве. `jsonb_path_ops` поддерживает только `@>`, `@?` и `@@`, зато занимает в несколько раз меньше места.',
                },
                {
                  type: 'table',
                  caption: 'Оператор → подходящий индекс',
                  head: ['Оператор', 'Смысл', 'Индекс'],
                  rows: [
                    ['`@>`', 'содержит фрагмент', 'GIN (`jsonb_ops` или `jsonb_path_ops`)'],
                    ['`?`, `?|`, `?&`', 'ключ существует', 'GIN (`jsonb_ops`), не `jsonb_path_ops`'],
                    ['`@?`, `@@`', 'JSONPath-предикат', 'GIN (`jsonb_path_ops`, PG12+)'],
                    ['`->> =`', 'значение как текст', 'B-tree по выражению'],
                    ['`->> IS NOT NULL`', 'ключ присутствует', 'частичный индекс по выражению'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ловушки: `?` конфликтует с плейсхолдерами драйверов — используйте функцию `jsonb_exists(metadata, \'promo\')`; отсутствующий ключ даёт NULL, а не ошибку, поэтому `WHERE metadata ->> \'x\' <> \'y\'` не вернёт строки без ключа; `@>` сравнивает числа как числа (`1` и `1.0` совпадут), а строка `"1"` и число `1` — разные значения, поэтому тип в документе и в запросе должен совпадать.',
                },
              ],
            },
            {
              id: 'sql-l19-s3',
              title: 'Проверь себя: извлечение',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В чём разница между `metadata -> \'source\'` и `metadata ->> \'source\'`?',
                options: [
                  { id: 'a', text: 'Никакой, это синонимы' },
                  { id: 'b', text: '`->` возвращает JSONB (с кавычками для строк), `->>` возвращает TEXT (без кавычек)' },
                  { id: 'c', text: '`->` быстрее, `->>` медленнее' },
                  { id: 'd', text: '`->>` работает только с числами' },
                ],
                correct: ['b'],
                explanation: '-> возвращает jsonb: для строки "web" вы получите `"web"` (с кавычками). ->> возвращает text: `web` (без кавычек). Для сравнения с обычной строкой (`= \'web\'`) нужен ->>.',
              },
            },
            {
              id: 'sql-l19-s4',
              title: 'Проверь себя: когда JSONB',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'В каких случаях стоит использовать JSONB, а не обычные колонки?',
                options: [
                  { id: 'a', text: 'Метаданные события (разные для разных типов)' },
                  { id: 'b', text: 'Поле, которое часто участвует в JOIN' },
                  { id: 'c', text: 'Настройки пользователя (гибкая схема)' },
                  { id: 'd', text: 'Вебхуки, payload которых меняется между клиентами' },
                ],
                correct: ['a', 'c', 'd'],
                explanation: 'JSONB — для «необязательных, разнообразных, редких» данных: метаданные (a), настройки (c), вебхуки (d). Для JOIN (b) — обычные колонки: JSONB усложнит запрос и план, индексы на JSONB-поля работают хуже.',
              },
            },
            {
              id: 'sql-l19-s5',
              title: 'Проверь себя: операторы фильтрации',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте оператор JSONB и его действие',
                pairs: [
                  { left: '@>', right: 'Содержит указанный JSONB-фрагмент' },
                  { left: '?', right: 'Ключ существует на верхнем уровне' },
                  { left: '->>', right: 'Извлечь значение как TEXT' },
                  { left: '#>>', right: 'Извлечь по пути как TEXT' },
                ],
                explanation: '@> — «содержит». ? — «ключ есть». ->> — «значение как TEXT». #>> — «значение по пути как TEXT». Ещё: ?| (хотя бы один ключ), ?& (все ключи). На собеседовании middle: «какой оператор для JSONB-фильтра?» — @>.',
              },
            },
          ],
        },
        {
          id: 'sql-l20',
          title: 'Представления и материализованные представления',
          minutes: 35,
          steps: [
            {
              id: 'sql-l20-s1',
              title: 'VIEW vs MATERIALIZED VIEW',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'VIEW — сохранённый SQL-запрос. Каждый раз при обращении к view PostgreSQL пересчитывает его заново. MATERIALIZED VIEW — тот же запрос, но результат сохранён на диске: данные не пересчитываются, пока не сделаете REFRESH.' },
                {
                  type: 'mermaid',
                  caption: 'Как работает MATERIALIZED VIEW',
                  code: `graph LR
                    Q["Запрос: SELECT *<br/>FROM daily_revenue"] --> MV[("MATERIALIZED VIEW<br/>~1000 строк на диске")]
                    MV -.->|"REFRESH<br/>пересчёт (медленно)"| Base[("Базовые таблицы<br/>orders, ~1M строк")]
                    Base -.->|"раз в час"| MV`,
                },
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Критерий', 'VIEW', 'MATERIALIZED VIEW'],
                  rows: [
                    ['Свежесть данных', 'Всегда актуальные', 'С момента последнего REFRESH'],
                    ['Скорость SELECT', 'Как обычный запрос', 'Мгновенная (данные уже посчитаны)'],
                    ['Стоимость чтения', 'Каждый раз пересчёт', 'Один раз при REFRESH'],
                    ['Когда', 'Простая инкапсуляция логики', 'Тяжёлые агрегаты, отчёты, денормализация'],
                  ],
                },
                { type: 'note', text: 'Не путайте с «обычным представлением» в 1С или MySQL — там VIEW тоже вычисляется на лету. MATERIALIZED — это фишка PostgreSQL (и Oracle, но с нюансами). В MySQL материализованных view нет из коробки.' },
                {
                  type: 'h3',
                  text: 'VIEW — правило переписывания, а не объект хранения',
                },
                {
                  type: 'p',
                  text: 'Представление хранится как правило: на этапе переписывания запроса PostgreSQL подставляет определение view вместо ссылки на него, и планировщик работает с объединённым запросом. Поэтому view не «кэширует» и не ускоряет: индексы базовых таблиц используются, предикаты снаружи могут проталкиваться внутрь, но каждый вызов — это полноценный запрос. Права на view проверяются от имени владельца представления, что позволяет дать аналитику доступ к узкому срезу данных, не открывая таблицу. С PostgreSQL 15 опция `security_invoker = true` переключает проверку прав на вызывающего.',
                },
                {
                  type: 'p',
                  text: 'Обновляемые представления. Простое view (одна базовая таблица, без агрегатов, `DISTINCT`, `GROUP BY`, оконных функций, `LIMIT` и `UNION`) автоматически обновляемо: `INSERT`/`UPDATE`/`DELETE` через него транслируются в базовую таблицу. `WITH CHECK OPTION` запрещает вставлять и обновлять строки, которые перестанут быть видны через это же представление, — защита от «пропавших» записей. Для сложных view обновляемость реализуется триггерами `INSTEAD OF`.',
                },
                {
                  type: 'code',
                  caption: 'VIEW: безопасность и обновляемость',
                  lang: 'sql',
                  code: 'CREATE VIEW active_users WITH (security_barrier = true) AS\nSELECT id, email FROM users WHERE deleted_at IS NULL;\n\n-- Простое view обновляемо; CHECK OPTION не даст «спрятать» строку\nCREATE VIEW new_orders AS\nSELECT id, user_id, total, status\nFROM orders\nWHERE status = \'new\'\nWITH CHECK OPTION;\n\nINSERT INTO new_orders (id, user_id, total, status)\nVALUES (100, 1, 500, \'paid\');       -- ошибка: строка не видна через view\n\n-- PostgreSQL 15+: права проверяются от имени вызывающего\nCREATE VIEW v_orders WITH (security_invoker = true) AS\nSELECT * FROM orders;',
                },
                {
                  type: 'table',
                  caption: 'View и matview в каталоге',
                  head: ['Признак', 'VIEW', 'MATERIALIZED VIEW'],
                  rows: [
                    ['`pg_class.relkind`', '`v`', '`m`'],
                    ['Физическое хранение', 'нет', 'есть, обычная heap-таблица'],
                    ['Индексы', 'нельзя', 'можно, как на таблице'],
                    ['`INSERT`/`UPDATE`', 'только простое view', 'нет'],
                    ['`VACUUM`/`ANALYZE`', 'нечего обрабатывать', 'нужны, как таблице'],
                    ['Актуальность', 'всегда', 'на момент последнего `REFRESH`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Типичное заблуждение: «view ускоряет сложный запрос». Нет — он лишь даёт имя. Ускорение появляется только у материализованного представления, и ценой устаревания данных. Второе заблуждение: «view всегда безопасно скрывает колонки» — при `security_barrier = false` предикаты снаружи могут просочиться внутрь и раскрыть информацию через побочные каналы; для разграничения доступа ставьте `security_barrier = true` или используйте отдельную схему с правами.',
                },
              ],
            },
            {
              id: 'sql-l20-s2',
              title: 'Создание, обновление, индексы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'MATERIALIZED VIEW с агрегатом',
                  code: `CREATE MATERIALIZED VIEW daily_revenue AS
SELECT
    date_trunc('day', created_at) AS day,
    COUNT(*)                      AS orders_count,
    SUM(total)                    AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY 1;

-- Первый SELECT — мгновенно (данные уже на диске)
SELECT * FROM daily_revenue ORDER BY day DESC LIMIT 7;

-- Обновление (пересчёт всего заново, блокирует чтение на время пересчёта)
REFRESH MATERIALIZED VIEW daily_revenue;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'REFRESH CONCURRENTLY — без блокировки',
                  code: `-- CONCURRENTLY работает только если на matview есть UNIQUE INDEX
CREATE UNIQUE INDEX ON daily_revenue (day);

-- Теперь чтение не блокируется во время refresh
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_revenue;

-- Плата: refresh идёт медленнее (сравнивает старые и новые строки)
-- Но пользователи видят данные всё время`,
                },
                {
                  type: 'list',
                  items: [
                    'VIEW — «алиас для запроса», всегда актуален',
                    'MATERIALIZED VIEW — «кэш результата», ускоряет тяжёлые запросы',
                    'REFRESH — пересчёт (обычно по расписанию: cron, pg_cron)',
                    'REFRESH CONCURRENTLY — без блокировки, но нужен UNIQUE INDEX и работает медленнее',
                    'На matview можно создавать свои индексы — как на обычную таблицу',
                    'Обновление matview не автоматическое — нужен REFRESH (или pg_cron, или триггер)',
                  ],
                },
                {
                  type: 'h3',
                  text: 'REFRESH: блокировка, CONCURRENTLY и расписание',
                },
                {
                  type: 'p',
                  text: 'Обычный `REFRESH MATERIALIZED VIEW` берёт `ACCESS EXCLUSIVE`: на время пересчёта представление недоступно даже на чтение. Для отчёта, который открывают сто раз в день, это неприемлемо. `REFRESH ... CONCURRENTLY` строит временную копию, сравнивает её с текущим содержимым и применяет разницу, не блокируя чтение. Условия: на представлении должен быть уникальный индекс, построенный только по колонкам, без `WHERE` и без выражений, и покрывающий все строки. Цена — медленнее обычного refresh и требование свободного места под копию.',
                },
                {
                  type: 'code',
                  caption: 'Материализованное представление с расписанием',
                  lang: 'sql',
                  code: 'CREATE MATERIALIZED VIEW user_revenue AS\nSELECT user_id,\n       count(*)   AS orders_count,\n       sum(total) AS revenue\nFROM orders\nWHERE status = \'paid\'\nGROUP BY user_id\nWITH NO DATA;\n\nCREATE UNIQUE INDEX user_revenue_user_key ON user_revenue (user_id);\n\nREFRESH MATERIALIZED VIEW CONCURRENTLY user_revenue;\n\n-- Расписание через pg_cron\nSELECT cron.schedule(\n    \'refresh-user-revenue\',\n    \'*/15 * * * *\',\n    \'REFRESH MATERIALIZED VIEW CONCURRENTLY user_revenue\'\n);\n\n-- Свежесть данных: служебная таблица, которую обновляет тот же job\nCREATE TABLE matview_refresh_log (\n    view_name    text PRIMARY KEY,\n    refreshed_at timestamptz NOT NULL\n);\n\nCREATE FUNCTION refresh_user_revenue() RETURNS void AS $$\nBEGIN\n    REFRESH MATERIALIZED VIEW CONCURRENTLY user_revenue;\n    INSERT INTO matview_refresh_log (view_name, refreshed_at)\n    VALUES (\'user_revenue\', now())\n    ON CONFLICT (view_name) DO UPDATE SET refreshed_at = now();\nEND;\n$$ LANGUAGE plpgsql;',
                },
                {
                  type: 'p',
                  text: 'Индексы и статистика. На материализованном представлении индексы создаются как на обычной таблице — это главный способ ускорить выборку по нему. Но `ANALYZE` автоматически не запускается после `REFRESH` (если не настроен autovacuum на matview), поэтому планировщик может работать со старой статистикой: после первого наполнения и после существенных изменений выполняйте `ANALYZE`. `WITH NO DATA` создаёт пустое представление и требует явного `REFRESH ... WITH DATA`, прежде чем его можно читать.',
                },
                {
                  type: 'table',
                  caption: 'Обычный и CONCURRENTLY',
                  head: ['Свойство', '`REFRESH`', '`REFRESH CONCURRENTLY`'],
                  rows: [
                    ['Блокировка чтения', 'да, `ACCESS EXCLUSIVE`', 'нет'],
                    ['Требования', 'нет', 'уникальный индекс по колонкам, все строки'],
                    ['Скорость', 'быстрее', 'медленнее: сравнение старого и нового'],
                    ['Транзакция', 'можно', 'нельзя'],
                    ['Когда', 'ночной пересчёт, данные не читаются', 'отчёт на проде'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Свежесть нужно измерять, а не предполагать: добавьте в отчёт колонку «данные на …» из служебной таблицы, которую обновляет тот же job. Если `REFRESH` упал, пользователи увидят старые цифры и не узнают об этом — а «тихо устаревший отчёт» хуже явной ошибки.',
                },
              ],
            },
            {
              id: 'sql-l20-s3',
              title: 'Проверь себя: что выбрать',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'В каких случаях лучше использовать MATERIALIZED VIEW, а не обычное VIEW?',
                options: [
                  { id: 'a', text: 'Тяжёлый агрегат (GROUP BY по миллиону строк), данные обновляются раз в час' },
                  { id: 'b', text: 'Нужны всегда актуальные данные в реальном времени' },
                  { id: 'c', text: 'Аналитический отчёт, который открывают 100 раз в день, а данные меняются ночью' },
                  { id: 'd', text: 'Таблица на 100 строк, запрос простой' },
                ],
                correct: ['a', 'c'],
                explanation: 'MATERIALIZED VIEW оправдан, когда запрос тяжёлый, а данные меняются редко (a, c). Если нужна мгновенная свежесть (b) или таблица маленькая (d) — обычный VIEW или вообще без view.',
              },
            },
            {
              id: 'sql-l20-s4',
              title: 'Проверь себя: VIEW vs MATERIALIZED',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте объект и его поведение',
                pairs: [
                  { left: 'VIEW', right: 'Вычисляется при каждом запросе' },
                  { left: 'MATERIALIZED VIEW', right: 'Результат сохранён на диске' },
                  { left: 'REFRESH', right: 'Пересчитать MATERIALIZED VIEW' },
                  { left: 'REFRESH CONCURRENTLY', right: 'Пересчёт без блокировки чтения' },
                ],
                explanation: 'VIEW — на лету. MATERIALIZED — на диске. REFRESH — пересчёт. CONCURRENTLY — без блокировки (нужен UNIQUE INDEX). На собеседовании middle: «как обновить matview без даунтайма?» — REFRESH CONCURRENTLY.',
              },
            },
            {
              id: 'sql-l20-s5',
              title: 'Практика: VIEW',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Создадим VIEW для «активных пользователей» — тех, у кого есть хотя бы один оплаченный заказ. Sandbox — SQLite, поддерживает CREATE VIEW.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE users (id INTEGER, email TEXT);
CREATE TABLE orders (id INTEGER, user_id INTEGER, total INTEGER, status TEXT);
INSERT INTO users VALUES (1, 'a@x.com'), (2, 'b@x.com'), (3, 'c@x.com');
INSERT INTO orders VALUES
  (10, 1, 1000, 'paid'),
  (11, 1, 500, 'paid'),
  (12, 2, 2000, 'cancelled'),
  (13, 3, 300, 'new');
CREATE VIEW active_users AS
SELECT DISTINCT u.id, u.email
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE o.status = 'paid';`,
                    task: 'Через созданный VIEW active_users выведите email пользователей с оплаченными заказами. Колонка: email. Отсортируйте по email.',
                    solution: `SELECT email FROM active_users ORDER BY email;`,
                    expected: {
                      columns: ['email'],
                      rows: [['a@x.com']],
                      order: 'order',
                    },
                    hint: 'SELECT email FROM active_users ORDER BY email',
                  },
                },
                {
                  type: 'h3',
                  text: 'VIEW как контракт, а не как оптимизация',
                },
                {
                  type: 'p',
                  text: 'Практическая польза view — стабильный интерфейс. Схема может меняться (переименование колонок, разделение таблиц), а отчёт и аналитик работают с представлением, которое поддерживается миграциями. Второй сценарий — разграничение доступа: выдаём `GRANT SELECT` на view и не выдаём права на таблицы, тем самым ограничивая и строки, и колонки. Третий — инкапсуляция тяжёлого соединения, чтобы не дублировать его в пяти местах кода.',
                },
                {
                  type: 'code',
                  caption: 'Интерфейс для аналитика',
                  lang: 'sql',
                  code: 'CREATE VIEW order_summary AS\nSELECT o.id,\n       u.email,\n       o.total,\n       count(oi.id) AS items_cnt\nFROM orders o\nJOIN users u ON u.id = o.user_id\nLEFT JOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id, u.email, o.total;\n\nGRANT SELECT ON order_summary TO analyst;\n-- На orders, users, order_items прав у analyst нет',
                },
                {
                  type: 'p',
                  text: 'Песочница на SQLite: `CREATE VIEW` поддерживается, но представления только для чтения — `INSERT`/`UPDATE` через view требуют триггеров `INSTEAD OF`. Синтаксис `WITH CHECK OPTION` в SQLite есть, а `security_invoker` и `security_barrier` — только в PostgreSQL. Схема песочницы уже создаёт `active_users`, поэтому задача сводится к обычному `SELECT` по представлению.',
                },
                {
                  type: 'list',
                  items: [
                    'Не делайте `SELECT *` в определении view: добавленная в таблицу колонка изменит состав представления',
                    'Цепочки view из пяти уровней планировщик раскрывает, но читаемость плана падает — держите один-два уровня',
                    'View не заменяет ограничения: `UNIQUE`, `FOREIGN KEY`, `CHECK` живут только на таблицах',
                    'Для скрытия строк (multi-tenant) view полезен, но надёжнее Row Level Security',
                    'Меняете базовую таблицу — проверьте зависимые view через `pg_depend`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка «view не тормозит»: `EXPLAIN` по запросу к view показывает уже раскрытый план — если внутри `Seq Scan` по большой таблице, view просто маскирует проблему. И наоборот: если запрос к view использует индекс, значит предикат снаружи протолкнулся внутрь, и представление не стало барьером.',
                },
              ],
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m5 — Практикум
    // ─────────────────────────────────────────────
    {
      id: 'sql-a-m5',
      title: 'Практикум',
      lessons: [
        {
          id: 'sql-l21',
          title: 'Практика: CTE, окна, индексы, транзакции и JSONB',
          minutes: 35,
          steps: [
            {
              id: 'sql-l21-s1',
              title: 'Шаги recursive CTE',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги рекурсивного CTE в правильном порядке',
                items: [
                  'Anchor: выбрать корни (parent_id IS NULL)',
                  'UNION ALL',
                  'Recursive: присоединить детей к текущему уровню',
                  'SELECT * FROM tree',
                ],
                correct: [
                  'Anchor: выбрать корни (parent_id IS NULL)',
                  'UNION ALL',
                  'Recursive: присоединить детей к текущему уровню',
                  'SELECT * FROM tree',
                ],
                explanation: 'Anchor → UNION ALL → Recursive (в цикле) → финальный SELECT. Recursive выполняется, пока не вернёт 0 строк.',
              },
            },
            {
              id: 'sql-l21-s2',
              title: 'NOT IN vs NOT EXISTS с NULL',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему запрос `WHERE id NOT IN (SELECT user_id FROM orders)` вернёт 0 строк, если в `orders.user_id` встретится хотя бы один `NULL`?',
                options: [
                  { id: 'a', text: 'Подзапросы не поддерживают NULL' },
                  { id: 'b', text: 'Условие id != NULL даёт UNKNOWN (NULL), что обнуляет весь цепочечный AND; поэтому безопаснее использовать NOT EXISTS' },
                  { id: 'c', text: 'NOT IN работает только со строками' },
                  { id: 'd', text: 'Возникнет синтаксическая ошибка' },
                ],
                correct: ['b'],
                explanation: 'x NOT IN (1, NULL) раскрывается как x != 1 AND x != NULL. Так как x != NULL всегда возвращает NULL (не true), всё выражение становится ложным.',
              },
            },
            {
              id: 'sql-l21-s3',
              title: 'Операторы и индексы в продвинутом SQL',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте конструкцию PostgreSQL и её назначение',
                pairs: [
                  { left: 'metadata ->> \'source\'', right: 'Извлечь поле из JSONB как обычный TEXT (без кавычек)' },
                  { left: 'metadata @> \'{"promo": "VIP"}\'', right: 'Проверить вхождение JSONB-фрагмента (ускоряется GIN-индексом)' },
                  { left: 'CREATE INDEX CONCURRENTLY', right: 'Построить индекс без блокировки INSERT/UPDATE/DELETE на таблице' },
                  { left: 'REFRESH MATERIALIZED VIEW CONCURRENTLY', right: 'Обновить материализованное представление без блокировки чтения (требует UNIQUE INDEX)' },
                ],
                explanation: '->> возвращает text, @> проверяет вхождение по GIN-индексу, а ключевое слово CONCURRENTLY позволяет строить индексы и обновлять matview на живом проде без даунтайма.',
              },
            },
            {
              id: 'sql-l21-s4',
              title: 'UPSERT в PostgreSQL',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Допишите идемпотентный UPSERT-запрос, который при конфликте по уникальному `email` обновляет имя пользователя и сразу возвращает `id` строки:',
                text: 'INSERT INTO users (email, name) VALUES (\'a@x.com\', \'Анна\')\nON ____ (email) DO UPDATE SET name = EXCLUDED.name\n____ id;',
                blanks: [
                  { accepted: ['CONFLICT', 'conflict'], hint: 'ключевое слово при дубликате ключа' },
                  { accepted: ['RETURNING', 'returning'], hint: 'вернуть значение без второго SELECT' },
                ],
                explanation: 'ON CONFLICT (email) DO UPDATE выполняет обновление при дубликате, а RETURNING id сразу отдаёт первичный ключ.',
              },
            },
            {
              id: 'sql-l21-s5',
              title: 'JSONB: тип индекса',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой тип индекса используется для быстрого поиска по JSONB через операторы @>, ?, ?|, ?&? (три буквы)',
                accepted: ['gin', 'GIN'],
                placeholder: 'три буквы',
                hint: 'Generalized Inverted Index',
                explanation: 'GIN (Generalized Inverted Index) — стандарт для JSONB, массивов, полнотекстового поиска. Создание: CREATE INDEX ... USING gin (metadata).',
              },
            },
            {
              id: 'sql-l21-s6',
              title: 'Ранжирование с одинаковыми значениями (RANK)',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'У четырёх заказов суммы равны: `5000`, `3000`, `3000`, `1000`. Какой номер ранга получит четвёртый заказ (`1000`) при использовании функции `RANK() OVER (ORDER BY total DESC)`?',
                correct: 4,
                explanation: 'Функция RANK() присваивает одинаковый ранг равным значениям и пропускает следующий номер (олимпийская система): 1, 2, 2, 4. А функция DENSE_RANK() не пропускает номера и дала бы 3.',
              },
            },
            {
              id: 'sql-l21-s7',
              title: 'VIEW vs MATERIALIZED VIEW',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие свойства относятся к обычному `VIEW`, а какие — к `MATERIALIZED VIEW`',
                columns: ['VIEW', 'MATERIALIZED VIEW'],
                rows: [
                  { label: 'Не хранит данные на диске, выполняет базовый запрос при каждом обращении', correct: ['VIEW'] },
                  { label: 'Физически сохраняет результат на диске и читается мгновенно', correct: ['MATERIALIZED VIEW'] },
                  { label: 'Позволяет создавать собственные индексы поверх результата', correct: ['MATERIALIZED VIEW'] },
                  { label: 'Всегда возвращает актуальные данные в реальном времени без REFRESH', correct: ['VIEW'] },
                ],
                explanation: 'VIEW — это виртуальный алиас запроса (всегда свежий, но считает заново). MATERIALIZED VIEW — физическая таблица-кэш результата, обновляемая по команде REFRESH.',
              },
            },
            {
              id: 'sql-l21-s8',
              title: 'Безопасные миграции схемы без даунтайма',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие правила позволяют проводить миграции БД в продакшене без простоя приложения (Zero-Downtime Migrations)?',
                options: [
                  { id: 'a', text: 'Переименовывать колонки и менять их формат через паттерн Expand-Contract (в 3 этапа деплоя)' },
                  { id: 'b', text: 'Создавать индексы на больших таблицах только с флагом CONCURRENTLY вне транзакции' },
                  { id: 'c', text: 'Делать ALTER TABLE RENAME COLUMN в пятницу вечером напрямую на проде' },
                  { id: 'd', text: 'Проверять план запросов через EXPLAIN (ANALYZE, BUFFERS) на копии прод-данных' },
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Прямой RENAME COLUMN (c) мгновенно сломает запущенные инстансы приложения, которые ещё обращаются к старому имени колонки. Используют Expand-Contract и CONCURRENTLY.',
              },
            },
            {
              id: 'sql-l21-s9',
              title: 'Напишите recursive CTE',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите WITH RECURSIVE, который обходит дерево категорий (id, name, parent_id) от корней и добавляет столбец `level` (корень = 1).',
                starterCode: 'WITH RECURSIVE tree AS (\n    ',
                mustInclude: [
                  { pattern: 'WITH RECURSIVE', message: 'Нужен WITH RECURSIVE' },
                  { pattern: 'UNION ALL', message: 'Нужен UNION ALL между anchor и recursive' },
                  { pattern: 'parent_id IS NULL', message: 'Anchor: корневые строки (parent_id IS NULL)' },
                  { pattern: 'JOIN tree', message: 'Recursive member должен JOIN на сам CTE (tree)' },
                  { pattern: 'level', message: 'Нужен столбец level' },
                ],
                explanation: 'WITH RECURSIVE tree AS (\n    SELECT id, name, parent_id, 1 AS level\n    FROM categories\n    WHERE parent_id IS NULL\n    UNION ALL\n    SELECT c.id, c.name, c.parent_id, t.level + 1\n    FROM categories c\n    JOIN tree t ON c.parent_id = t.id\n)\nSELECT * FROM tree ORDER BY level, id;',
              },
            },
            {
              id: 'sql-l21-s10',
              title: 'Песочница SQL: топ-1 заказ каждого пользователя через CTE и ROW_NUMBER()',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Классическая задача собеседований на Middle QA / Backend: с помощью `WITH` и оконной функции `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC)` найдите самый дорогой заказ для каждого пользователя.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE orders (id INTEGER, user_id INTEGER, total INTEGER);\nINSERT INTO orders VALUES\n  (101, 1, 1500),\n  (102, 1, 4200),\n  (103, 1, 800),\n  (104, 2, 3100),\n  (105, 2, 900);',
                    task: 'Выведите `user_id`, `id` и `total` самого дорогого заказа каждого пользователя (`rn = 1`), отсортировав результат по `user_id`.',
                    solution:
                      'WITH ranked AS (\n  SELECT user_id, id, total,\n         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) AS rn\n  FROM orders\n)\nSELECT user_id, id, total\nFROM ranked\nWHERE rn = 1\nORDER BY user_id;',
                    expected: {
                      columns: ['user_id', 'id', 'total'],
                      rows: [
                        [1, 102, 4200],
                        [2, 104, 3100],
                      ],
                      order: 'order',
                    },
                    hint: 'Оберните ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC) AS rn в CTE WITH ranked AS (...), а снаружи отфильтруйте WHERE rn = 1.',
                  },
                },
                {
                  type: 'h3',
                  text: 'Итоговая задача: топ-1 на группу',
                },
                {
                  type: 'p',
                  text: 'Финальная задача объединяет три темы: CTE как именованный шаг, оконную функцию как способ нумерации внутри группы и фильтр по вычисленному номеру. Ключевая идея: `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC)` даёт 1 самому дорогому заказу каждого пользователя, но фильтровать по `rn` можно только снаружи — оконная функция вычисляется после `WHERE`, поэтому нужен CTE или подзапрос. Ответ `MAX(total)` не годится: он возвращает только сумму, а чтобы получить `id`, нужен обратный `JOIN`, который при равных суммах даст несколько строк.',
                },
                {
                  type: 'code',
                  caption: 'Четыре способа и один правильный ответ',
                  lang: 'sql',
                  code: '-- 1. CTE + ROW_NUMBER (переносимый вариант)\nWITH ranked AS (\n    SELECT user_id, id, total,\n           ROW_NUMBER() OVER (PARTITION BY user_id\n                              ORDER BY total DESC, id) AS rn\n    FROM orders\n)\nSELECT user_id, id, total\nFROM ranked\nWHERE rn = 1\nORDER BY user_id;\n\n-- 2. DISTINCT ON (PostgreSQL): короче, но не переносимо\nSELECT DISTINCT ON (user_id) user_id, id, total\nFROM orders\nORDER BY user_id, total DESC, id;\n\n-- 3. LATERAL + индекс (user_id, total DESC): дешевле при малом N\nSELECT u.id, t.id, t.total\nFROM users u\nLEFT JOIN LATERAL (\n    SELECT o.id, o.total FROM orders o\n    WHERE o.user_id = u.id\n    ORDER BY o.total DESC, o.id\n    LIMIT 1\n) t ON true;\n\n-- 4. Анти-джойн: «нет заказа дороже»\nSELECT o.user_id, o.id, o.total\nFROM orders o\nWHERE NOT EXISTS (\n    SELECT 1 FROM orders o2\n    WHERE o2.user_id = o.user_id\n      AND (o2.total, o2.id) > (o.total, o.id)\n);',
                },
                {
                  type: 'p',
                  text: 'Производительность. Оконный вариант требует сортировки по `(user_id, total DESC)`; если есть индекс `(user_id, total DESC)`, планировщик может читать данные уже в нужном порядке и обойтись без `Sort`, иначе сортировка уйдёт в `work_mem` или на диск. `LATERAL` с индексом делает по одному индексному спуску на пользователя — выигрывает, когда пользователей много, а заказов на пользователя мало. Анти-джойн читается хуже всех и на больших таблицах почти всегда проигрывает: это коррелированный `NOT EXISTS` без ограничения по глубине.',
                },
                {
                  type: 'list',
                  items: [
                    '`ORDER BY total DESC` в PostgreSQL ставит NULL первыми; для «самого дорогого» добавьте `NULLS LAST`',
                    'Без tiebreaker (`id`) при равных суммах результат недетерминирован',
                    'Оконная функция не может фильтроваться в `WHERE` — нужен CTE или подзапрос',
                    'Для «топ-N с ничьими» используйте `RANK() <= N`, для строгого «ровно N строк» — `ROW_NUMBER`',
                    'Проверяйте план: `WindowAgg` + `Sort` на миллионах строк — кандидат на индекс или `LATERAL`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Как отвечать на собеседовании: назовите базовый вариант через CTE и `ROW_NUMBER`, затем упомяните `DISTINCT ON` и `LATERAL` как альтернативы с их условиями применимости, и отдельно проговорите проблему ничьих и NULL. Такой ответ показывает не заученный запрос, а понимание, что оконная функция — это сортировка плюс нумерация, и что выбор варианта зависит от индексов и объёма данных.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
