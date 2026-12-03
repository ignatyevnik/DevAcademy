import type { Course } from './types';

export const nginxEnvoyCourse: Course = {
    slug: 'nginx-envoy',
    title: 'Nginx, Envoy и балансировка трафика',
    subtitle:
        'Reverse proxy, TLS-терминация, HTTP/2 и HTTP/3, кэширование, сжатие, rate limiting, load balancing и современные прокси для продакшена',
    description:
        'Курс для DevOps, SRE и backend-разработчиков: как устроен Nginx, как настраивать TLS и современные протоколы, как кэшировать и сжимать ответы, защищаться от нагрузки и строить отказоустойчивую балансировку. Отдельный блок — Envoy и xDS: динамическая конфигурация, фильтры, retries, circuit breaker, service mesh.',
    level: 'Средний',
    tags: ['Nginx', 'Envoy', 'Proxy', 'TLS', 'HTTP/2', 'HTTP/3', 'Load Balancing', 'DevOps'],
    accent: '#009639',
    icon: 'proxy',
    outcomes: [
        'Понимать, зачем нужен reverse proxy и чем Nginx отличается от Envoy и Apache',
        'Писать корректный nginx.conf: server, location, upstream, try_files, rewrite',
        'Настраивать TLS 1.2/1.3, HSTS, OCSP stapling и HTTP/2 & HTTP/3',
        'Кэшировать ответы с учётом cache key, Vary и инвалидации',
        'Защищать backend rate limiting и connection limits без потери UX',
        'Балансировать трафик между upstream-серверами с health checks',
        'Читать и писать конфиги Envoy: listeners, filters, clusters, xDS',
        'Понимать, когда Nginx, когда Envoy, а когда service mesh',
    ],
    requirements: [
        'Базовое понимание HTTP и DNS',
        'Опыт работы с Linux-командной строкой',
        'Представление о том, что такое TLS-сертификат (на уровне пользователя)',
    ],
    modules: [
        // ═════════════════════════════════════════════════════════════════════
        // Модуль 1. Основы reverse proxy и Nginx
        // ═════════════════════════════════════════════════════════════════════
        {
            id: 'proxy-m1',
            title: 'Основы reverse proxy и Nginx',
            lessons: [
                {
                    id: 'proxy-l1',
                    title: 'Что такое reverse proxy и зачем он нужен',
                    minutes: 15,
                    steps: [
                        {
                            id: 'proxy-l1-s1',
                            title: 'Reverse proxy vs forward proxy',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '**Reverse proxy** — сервер, который стоит между клиентом и backend и отвечает клиенту от имени backend. Клиент не знает, что за прокси стоит пул приложений: он видит один адрес, получает ответ, а прокси сам решает, куда направить запрос и что вернуть.',
                                },
                                {
                                    type: 'p',
                                    text: '**Forward proxy** — наоборот, стоит на стороне клиента и прячет клиента от серверов (корпоративный прокси, VPN-шлюз). Reverse proxy прячет серверы от клиента. Разница простая: кто кого «прячет» от кого.',
                                },
                                {
                                    type: 'mermaid',
                                    caption: 'Reverse proxy: одна точка входа, много backend',
                                    code: 'graph LR\n    C["Client<br/>(browser)"] -->|"HTTPS"| RP["Reverse Proxy<br/>(Nginx / Envoy)"]\n    RP -->|"HTTP"| B1["Backend 1"]\n    RP -->|"HTTP"| B2["Backend 2"]\n    RP -->|"HTTP"| B3["Backend 3"]\n    RP -.->|"cache"| Cache[("Cache")]\n    RP -.->|"metrics"| Mon["Observability"]',
                                },
                                {
                                    type: 'table',
                                    caption: 'Reverse vs forward proxy',
                                    head: ['Характеристика', 'Reverse proxy', 'Forward proxy'],
                                    rows: [
                                        ['Кто настраивает', 'Владелец сервиса', 'Владелец клиента / сетевой админ'],
                                        ['Кого скрывает', 'Backend-серверы', 'Клиентов'],
                                        ['Типичные примеры', 'Nginx, Envoy, HAProxy, Traefik, Cloudflare', 'Squid, корпоративный прокси, VPN-шлюз'],
                                        ['Зачем', 'TLS-терминация, кэш, балансировка, WAF, rate limit', 'Контроль доступа в интернет, обход ограничений, кэш'],
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Cloudflare, Fastly, Akamai — это глобальные reverse proxy (CDN). Браузер клиента общается с edge-сервером CDN, а тот — с вашим origin-сервером. Промежуточный слой решает задачи: защита, кэш, сжатие, TLS, маршрутизация.',
                                },
                              {
                                type: 'p',
                                text: 'На транспортном уровне клиент открывает TCP-соединение не с приложением, а с прокси: Nginx принимает его, разбирает HTTP-запрос, открывает **отдельное** соединение к выбранному backend и транслирует данные между ними. Это два независимых соединения с независимыми таймаутами, буферами и keepalive, поэтому «прокси» — это не туннель, а полноценный HTTP-посредник, который видит и может менять каждый запрос.',
                              },
                              {
                                type: 'table',
                                caption: 'Заголовки, которыми прокси передаёт контекст клиента',
                                head: ['Заголовок', 'Значение в Nginx', 'Зачем', 'Подводный камень'],
                                rows: [
                                  ['Host', '$host', 'Виртуальный хост backend', 'Без proxy_set_header backend получит имя upstream-блока, а не домен'],
                                  ['X-Real-IP', '$remote_addr', 'Одиночный IP клиента', 'Только один хоп, теряется за CDN'],
                                  ['X-Forwarded-For', '$proxy_add_x_forwarded_for', 'Цепочка IP через все прокси', 'Первый элемент клиент может подделать'],
                                  ['X-Forwarded-Proto', '$scheme', 'Абсолютные ссылки и redirect в приложении', 'За HTTPS-терминацией без него будет http'],
                                  ['Forwarded (RFC 7239)', 'собирается вручную', 'Стандартизованная замена XFF', 'Поддержка в приложениях неполная'],
                                  ['Via', '—', 'Диагностика петель проксирования', 'Почти не используется в прикладном коде'],
                                ],
                              },
                              {
                                type: 'code',
                                caption: 'Минимальный набор заголовков для проксирования',
                                lang: 'nginx',
                                code: 'location / {\n    proxy_pass http://backend;\n    proxy_set_header Host              $host;\n    proxy_set_header X-Real-IP         $remote_addr;\n    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n}',
                              },
                              {
                                type: 'note',
                                text: 'Доверие к X-Forwarded-For должно быть явным. Директивы `set_real_ip_from 10.0.0.0/8; real_ip_header X-Forwarded-For; real_ip_recursive on;` заменяют `$remote_addr` на реальный IP клиента — но только для запросов, пришедших с доверенных адресов. Если включить real_ip без whitelist, любой клиент подставит чужой IP и обойдёт и rate limiting, и блокировки. Для L4-балансировщика, который не умеет HTTP, используйте PROXY protocol: `listen 80 proxy_protocol;`.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l1-s2',
                            title: 'Задачи, которые решает reverse proxy',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Backend-приложения занимаются бизнес-логикой: обрабатывают заказы, считают отчёты, пишут в БД. Всё, что связано с сетью, TLS и трафиком, дешевле и надёжнее вынести на прокси — он спроектирован именно для этого.',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**TLS-терминация**: расшифровка HTTPS, работа с сертификатами, обновление Let\'s Encrypt — одна точка для всех backend',
                                        '**Маршрутизация**: /api → backend-1, /admin → backend-2, /static → S3',
                                        '**Балансировка**: распределение запросов между пулом одинаковых backend',
                                        '**Кэширование**: отдача закэшированных ответов без обращения к backend',
                                        '**Сжатие**: gzip / brotli для ответов, чтобы экономить трафик',
                                        '**Rate limiting**: ограничение запросов на IP, токен или пользователя',
                                        '**WAF и защита**: блокировка ботов, OWASP-правила, ограничение размера body',
                                        '**Логирование и метрики**: единая точка для access log и observability',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Каждая из этих задач может быть реализована и в самом приложении — но это плохая идея. Приложение на Python/Node.js тратит CPU на TLS-хендшейки, кэширование и сжатие, а могло бы тратить его на бизнес-логику. Прокси на C/C++ с event-loop справляется с этим в разы эффективнее.',
                                },
                              {
                                type: 'p',
                                text: 'Задачи прокси удобно раскладывать по уровням. **L4** (TCP/UDP) работает с байтами: не видит URL, не может кэшировать или сжимать, зато быстр и протокол-агностичен. **L7** (HTTP) разбирает запрос и потому умеет маршрутизацию, заголовки, кэш, ретраи и WAF. Nginx и Envoy закрывают оба уровня: Nginx — через `stream {}` и `http {}`, Envoy — через TCP-прокси и HCM-фильтры.',
                              },
                              {
                                type: 'table',
                                caption: 'Функция, уровень и цена',
                                head: ['Функция', 'Уровень', 'Что даёт', 'Ограничение'],
                                rows: [
                                  ['TLS-терминация', 'L4/L7', 'Один сертификат на все сервисы, разгрузка CPU', 'Приложение должно доверять X-Forwarded-Proto'],
                                  ['Маршрутизация', 'L7', 'path/host → разные пулы', 'Нужен разбор HTTP'],
                                  ['Кэш', 'L7', 'Ответ без backend, −90% запросов', 'Инвалидация и корректность ключа'],
                                  ['Сжатие', 'L7', '−60…80% для текста', 'CPU и риск BREACH'],
                                  ['Rate limit', 'L7', 'Защита от флуда и брутфорса', 'Ключ по IP ломается за NAT'],
                                  ['Балансировка', 'L4/L7', 'Отказоустойчивость и масштаб', 'Нужны health checks'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Порядок величин, который объясняет, почему это выносят на прокси: TLS-хендшейк с RSA-2048 — порядка миллисекунды CPU, AES-GCM шифрование — гигабайты в секунду на ядро, gzip уровня 6 — десятки мегабайт в секунду. Для приложения на Python это дороже в разы, а event-loop Nginx делает всё это без выделения потока на соединение.',
                              },
                              {
                                type: 'p',
                                text: 'Отдельно стоит различать роли: **reverse proxy** заканчивает соединение, **load balancer** распределяет его между пулами, **API gateway** добавляет аутентификацию и квоты, **CDN** кэширует контент географически. Один Nginx часто играет сразу несколько ролей, и это нормально — до того момента, пока конфиг не стал нечитаемым.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l1-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Чем reverse proxy отличается от forward proxy?',
                                options: [
                                    { id: 'a', text: 'Reverse proxy работает только с HTTPS, forward — с HTTP' },
                                    { id: 'b', text: 'Reverse proxy стоит на стороне сервера и скрывает backend от клиентов, forward — на стороне клиента и скрывает клиентов' },
                                    { id: 'c', text: 'Это одно и то же, разница только в терминологии' },
                                    { id: 'd', text: 'Forward proxy быстрее, потому что ближе к клиенту' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'Reverse proxy настраивает владелец сервиса, он скрывает backend и решает задачи трафика. Forward proxy настраивает владелец клиента, он скрывает клиентов от серверов.',
                            },
                        },
                        {
                            id: 'proxy-l1-s4',
                            title: 'Nginx vs Apache vs Envoy',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Nginx появился в 2004 году как решение проблемы C10K (десять тысяч одновременных соединений) — Apache с моделью process-per-connection на это не был рассчитан. Nginx построен на **event loop** и асинхронном I/O: одно соединение — небольшой кусок памяти, а не процесс. Это даёт десятки тысяч соединений на одном сервере.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Три прокси — три ниши',
                                    head: ['Свойство', 'Nginx', 'Apache HTTP Server', 'Envoy'],
                                    rows: [
                                        ['Архитектура', 'Event loop, async I/O', 'Process/thread per connection', 'Event loop, C++, Lyft'],
                                        ['Основная ниша', 'Reverse proxy, web server, статика', 'Классический web server с .htaccess', 'Service mesh, edge proxy, API gateway'],
                                        ['Конфигурация', 'Статический nginx.conf', 'httpd.conf / .htaccess', 'Динамическая через xDS API'],
                                        ['Hot reload', 'Да, через SIGHUP', 'Да, graceful restart', 'Полностью динамическая, без restart'],
                                        ['Экосистема', 'Огромная, миллионы статей', 'Огромная, но исторически', 'Быстро растёт, CNCF graduated'],
                                        ['Идеален для', 'Один сервер с понятным конфигом', 'PHP-хостинг, legacy', 'Микросервисы, Kubernetes, mesh'],
                                    ],
                                },
                                {
                                    type: 'p',
                                    text: 'Выбор между Nginx и Envoy — не «кто лучше», а «что нужно». Если у вас один edge-сервер с ручным конфигом — Nginx проще и быстрее в разработке. Если у вас сотни сервисов и конфигурация должна меняться без рестарта — Envoy создан именно для этого.',
                                },
                              {
                                type: 'p',
                                text: 'Внутри Nginx работает модель **master/worker**. Master читает конфиг, биндит слушающие сокеты, создаёт shared memory зоны и порождает worker-процессы. Каждый worker — однопоточный event loop на epoll (Linux), kqueue (BSD) или eventport (Solaris): один процесс обслуживает тысячи соединений, переключаясь между ними по готовности дескрипторов. Память на соединение — структура connection плюс буферы, то есть килобайты, а не десятки мегабайт.',
                              },
                              {
                                type: 'p',
                                text: 'Apache исторически строился вокруг процесса или потока на соединение: prefork держит процесс на каждого клиента, worker — поток. Event MPM частично решает проблему keepalive, но модель остаётся «поток на соединение», а вместе с ней — переключения контекста и большой RSS. Envoy пошёл третьим путём: несколько worker-потоков, у каждого свой event loop и свой набор соединений; общими между потоками остаются только статистика и часть состояния.',
                              },
                              {
                                type: 'table',
                                caption: 'Модели конкурентности',
                                head: ['Свойство', 'Nginx', 'Apache prefork/worker', 'Envoy'],
                                rows: [
                                  ['Единица конкурентности', 'Соединение в event loop', 'Процесс или поток', 'Соединение в потоке-event loop'],
                                  ['Память на соединение', 'Килобайты', 'Мегабайты на процесс', 'Килобайты на stream'],
                                  ['Переключения контекста', 'Нет на запрос', 'Есть', 'Нет на запрос'],
                                  ['Изменение конфига', 'SIGHUP, graceful drain', 'Graceful restart', 'xDS без рестарта'],
                                  ['Отказ worker-а', 'Master поднимает новый', 'Зависит от MPM', 'Поток перезапускается'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Reload не рвёт активные соединения: master запускает новые worker-ы, старые получают сигнал gracefully shutdown и дорабатывают текущие запросы. Если бэкенд завис, старые worker-ы могут жить долго — их ограничивает `worker_shutdown_timeout`. Планируя деплой конфига, помните: reload — это не атомарная замена, а сосуществование двух поколений worker-ов.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l1-s5',
                            title: 'Главное',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'list',
                                    items: [
                                        'Reverse proxy прячет backend, forward — клиентов.',
                                        'Прокси берёт на себя TLS, маршрутизацию, кэш, сжатие, rate limiting, балансировку.',
                                        'Nginx — статический конфиг, event loop, миллионы деплоев.',
                                        'Envoy — динамическая конфигурация через xDS, service mesh.',
                                        'Выбор — по задаче, а не по хайпу.',
                                    ],
                                },
                              {
                                type: 'table',
                                caption: 'Что выбрать под задачу',
                                head: ['Ситуация', 'Инструмент', 'Аргумент'],
                                rows: [
                                  ['1–3 сервера, статика и API, конфиг руками', 'Nginx', 'Проще, предсказуемее, меньше движущихся частей'],
                                  ['Kubernetes, десятки сервисов, частые деплои', 'Envoy + control plane', 'Динамика без reload, mTLS, ретраи из коробки'],
                                  ['Нужен WAF на своём железе', 'Nginx + ModSecurity', 'Зрелые CRS-правила, полный контроль'],
                                  ['Глобальная аудитория', 'CDN перед Nginx', 'Кэш и TLS ближе к клиенту'],
                                  ['TCP/UDP не-HTTP трафик', 'Nginx stream / L4 LB', 'HTTP-функции не нужны'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Выбор определяется тремя вопросами: **как часто меняется конфигурация** (руками раз в месяц или сотни раз в день), **сколько сервисов** (один монолит или 300 pod-ов) и **какие протоколы** (только HTTP/1.1 или gRPC и HTTP/3). Если ответы «редко, один, HTTP» — Nginx. Если «постоянно, много, gRPC» — Envoy. Смешанный вариант тоже рабочий: Nginx на edge, Envoy внутри.',
                              },
                              {
                                type: 'note',
                                text: 'Антипаттерн — два прокси с пересекающимися обязанностями: Nginx терминирует TLS, за ним Envoy тоже терминирует TLS, оба добавляют rate limit и оба кэшируют. Такая схема удваивает задержку, ломает X-Forwarded-* и затрудняет поиск виновника 502. Разделяйте роли явно и документируйте, кто за что отвечает.',
                              },
                              {
                                type: 'p',
                                text: 'Проверять выбор стоит на своём трафике: снимите профиль (RPS, размер ответов, доля статики, версии TLS), прогоните нагрузочный тест на пилотном контуре и сравните p95 и стоимость ресурсов. Часто оказывается, что «современный» прокси не даёт выигрыша, потому что узкое место — база данных, а не слой доставки.',
                              },
                            ],
                        },
                    ],
                },
                {
                    id: 'proxy-l2',
                    title: 'Конфигурация nginx.conf: структура и иерархия',
                    minutes: 18,
                    steps: [
                        {
                            id: 'proxy-l2-s1',
                            title: 'Иерархия контекстов',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Конфиг Nginx — это дерево контекстов. Каждая директива живёт в своём контексте и наследуется вложенными. Понимание дерева — половина работы с Nginx.',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**main** — корень: user, worker_processes, pid, error_log',
                                        '**events** — параметры сетевого слоя: worker_connections, use epoll',
                                        '**http** — глобальные настройки HTTP: mime types, log_format, gzip, upstreams',
                                        '**server** — виртуальный хост: listen, server_name, SSL',
                                        '**location** — маршрут внутри server: как обрабатывать конкретный префикс URL',
                                    ],
                                },
                                {
                                    type: 'mermaid',
                                    caption: 'Дерево контекстов nginx.conf',
                                    code: 'graph TD\n    Main["main<br/>(user, worker_processes)"] --> Events["events<br/>(worker_connections)"]\n    Main --> Http["http<br/>(gzip, mime, upstream)"]\n    Http --> Upstream["upstream<br/>(backend pool)"]\n    Http --> Server1["server<br/>(listen :80)"]\n    Http --> Server2["server<br/>(listen :443 ssl)"]\n    Server1 --> Loc1["location /"]\n    Server1 --> Loc2["location /api/"]\n    Server2 --> Loc3["location /"]',
                                },
                                {
                                    type: 'p',
                                    text: 'Директивы из внешних контекстов **наследуются** во внутренние. Если в http включён gzip, он работает во всех server и location, пока не переопределён. Это удобно, но иногда приводит к сюрпризам: `add_header` в location перезаписывает `add_header` из server, а не дополняет.',
                                },
                                {
                                    type: 'note',
                                    text: 'Классическая ловушка: `add_header X-Frame-Options DENY` в server и `add_header Cache-Control "no-store"` в location — второй **заменит** первый. Наследование add_header работает «всё или ничего». Используйте `add_header ... always` и дублируйте заголовки там, где нужно.',
                                },
                              {
                                type: 'p',
                                text: 'Наследование в Nginx — это не копирование значений, а разрешение директивы в ближайшем контексте, где она определена. Если `gzip on` задан в `http`, все `server` и `location` его видят; если в `location` есть свой `gzip`, он переопределяет родительский. Но для директив-массивов действует правило «всё или ничего»: `add_header` и `proxy_set_header`, определённые на уровне location, **заменяют** весь массив родителя, а не дополняют его.',
                              },
                              {
                                type: 'table',
                                caption: 'Типы директив и правила наследования',
                                head: ['Тип', 'Поведение', 'Примеры'],
                                rows: [
                                  ['Скаляр', 'Наследуется, переопределяется целиком', 'worker_processes, gzip, client_max_body_size'],
                                  ['Массив', 'На уровне заменяет весь массив родителя', 'add_header, proxy_set_header, proxy_set_header'],
                                  ['Накопительный', 'Несколько директив складываются', 'limit_req (несколько зон), error_page по кодам'],
                                  ['Список rewrite', 'Наследуется, только если на уровне нет своих rewrite', 'rewrite, return, set'],
                                  ['Только в http', 'В server/location недопустим', 'map, geo, upstream, log_format'],
                                  ['Только в location', 'В server бессмыслен', 'try_files, internal, alias'],
                                ],
                              },
                              {
                                type: 'code',
                                caption: 'Лечение «пропавших» заголовков через include',
                                lang: 'nginx',
                                code: '# snippets/security.conf\nadd_header X-Frame-Options "DENY" always;\nadd_header X-Content-Type-Options "nosniff" always;\n\nserver {\n    include snippets/security.conf;          # базовый набор\n\n    location /assets/ {\n        include snippets/security.conf;      # продублировали,\n        add_header Cache-Control "public";   # иначе X-Frame-Options исчезнет\n    }\n}',
                              },
                              {
                                type: 'note',
                                text: 'Проверить итоговый конфиг после раскрытия всех include и наследования можно командой `nginx -T`: она печатает конфиг в том виде, в котором его видит парсер. При отладке выбора location помогает `error_log ... debug` — в логе появляются строки вида «test location» и «using configuration», показывающие, какой блок сработал.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l2-s2',
                            title: 'Минимальный рабочий nginx.conf',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Начнём с базового конфига — reverse proxy для одного backend на :8080. Этот конфиг — отправная точка для всего курса.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: '/etc/nginx/nginx.conf — минимальный reverse proxy',
                                    code: 'user  nginx;\nworker_processes  auto;\nerror_log  /var/log/nginx/error.log warn;\npid        /run/nginx.pid;\n\nevents {\n    worker_connections  4096;\n    use epoll;\n}\n\nhttp {\n    include       /etc/nginx/mime.types;\n    default_type  application/octet-stream;\n    sendfile      on;\n    keepalive_timeout  65;\n\n    upstream backend {\n        server 127.0.0.1:8080;\n        keepalive 32;\n    }\n\n    server {\n        listen 80;\n        server_name example.com;\n\n        location / {\n            proxy_pass http://backend;\n            proxy_set_header Host $host;\n            proxy_set_header X-Real-IP $remote_addr;\n            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n            proxy_set_header X-Forwarded-Proto $scheme;\n        }\n    }\n}',
                                },
                                {
                                    type: 'p',
                                    text: 'Разберём ключевые директивы. `worker_processes auto` — Nginx запустит по одному worker на ядро CPU. `worker_connections 4096` — до 4096 соединений на worker. `keepalive 32` в upstream — держать 32 idle-соединения к backend, чтобы не открывать TCP+TLS каждый раз. Без keepalive каждый запрос — новый handshake, что заметно тормозит.',
                                },
                                {
                                    type: 'note',
                                    text: '`proxy_set_header Host $host` — обязателен. Без него backend получит Host с адресом прокси, и виртуальные хосты бэкенда сломаются. `X-Forwarded-For` — чтобы backend видел реальный IP клиента. `X-Forwarded-Proto` — чтобы знал, был ли исходный запрос http или https.',
                                },
                              {
                                type: 'p',
                                text: 'При старте master делает больше, чем кажется: читает конфиг, проверяет его синтаксис (`nginx -t` делает то же без запуска), открывает слушающие сокеты с заданным backlog и только потом порождает worker-ы — они наследуют дескрипторы и принимают соединения из общей очереди. Отсюда два важных следствия: лимит файловых дескрипторов задаётся на процесс (`worker_rlimit_nofile`), а `worker_connections` считает соединения **одного** worker-а, включая соединения к upstream.',
                              },
                              {
                                type: 'code',
                                caption: 'Настройки, которые чаще всего меняют в проде',
                                lang: 'nginx',
                                code: 'worker_rlimit_nofile 65535;\n\nevents {\n    worker_connections 16384;\n    multi_accept on;\n    use epoll;\n}\n\nhttp {\n    sendfile        on;\n    tcp_nopush      on;\n    tcp_nodelay     on;\n    keepalive_timeout 65s;\n    keepalive_requests 1000;\n\n    server {\n        listen 80 backlog=4096 reuseport;\n        # ...\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Директивы стартового конфига',
                                head: ['Директива', 'Дефолт', 'Смысл', 'Когда трогать'],
                                rows: [
                                  ['worker_processes', '1', 'Число worker-ов', 'auto — по числу ядер'],
                                  ['worker_connections', '512', 'Соединений на worker', 'Проксирование ест 2 слота на запрос'],
                                  ['multi_accept', 'off', 'Забирать все готовые соединения сразу', 'Включать вместе с reuseport'],
                                  ['sendfile', 'off', 'Zero-copy отдача файлов', 'Всегда on для статики'],
                                  ['tcp_nopush', 'off', 'Склеивать заголовки с телом файла', 'Включать при sendfile on'],
                                  ['keepalive_timeout', '75s', 'Сколько держать idle-соединение', '65s — компромисс с клиентами'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Формула пропускной способности: максимум одновременных клиентов ≈ `worker_processes × worker_connections / 2` при активном проксировании, потому что каждый проксируемый запрос занимает слот и на клиентской, и на upstream-стороне. Для 8 ядер и 16 384 соединений это порядка 65 тысяч клиентов — но только если хватает file descriptor-ов и памяти под буферы.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l2-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'В каком контексте живёт директива worker_connections?',
                                options: [
                                    { id: 'a', text: 'main' },
                                    { id: 'b', text: 'events' },
                                    { id: 'c', text: 'http' },
                                    { id: 'd', text: 'server' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'worker_connections задаёт число соединений на worker и живёт в блоке events. worker_processes — в main, upstream — в http, listen — в server.',
                            },
                        },
                        {
                            id: 'proxy-l2-s4',
                            title: 'Include и организация конфигов',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Держать всё в одном nginx.conf удобно только для примеров. В продакшене конфиг разбивают на файлы: глобальные настройки отдельно, сайты отдельно, upstreams отдельно. Это упрощает git-диффы, code review и откат.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Типичная структура /etc/nginx',
                                    code: '/etc/nginx/\n├── nginx.conf              # main + events + include conf.d\n├── mime.types\n├── conf.d/                 # глобальные куски\n│   ├── gzip.conf\n│   ├── security-headers.conf\n│   └── upstreams.conf\n├── sites-available/        # «выключенные» сайты\n│   └── example.com.conf\n└── sites-enabled/          # symlinks на sites-available\n    └── example.com.conf -> ../sites-available/example.com.conf',
                                },
                                {
                                    type: 'p',
                                    text: 'В `nginx.conf` внутри http-блока: `include /etc/nginx/conf.d/*.conf;` и `include /etc/nginx/sites-enabled/*;`. Так глобальные настройки (gzip, security headers, upstreams) живут в conf.d, а сайты — в sites-enabled. Включается сайт через symlink — легко и обратимо.',
                                },
                                {
                                    type: 'note',
                                    text: 'Правило: `sites-enabled/` — только symlinks, никогда не файлы. Реальные конфиги — в `sites-available/`. Это классический Debian/Ubuntu-паттерн и он удобен для отладки: `ls -la sites-enabled/` сразу показывает, что включено.',
                                },
                              {
                                type: 'p',
                                text: '`include` — это текстовая вставка на этапе разбора конфига: никакого рантайма, никакой рекурсии по смыслу, просто подстановка файлов в том месте, где стоит директива. Поэтому include можно вкладывать друг в друга, а ошибка в любом файле валит `nginx -t` целиком. Порядок файлов, попавших под glob, не стоит считать стабильным — если важна последовательность, задавайте её префиксами `00-`, `10-`, `20-`.',
                              },
                              {
                                type: 'code',
                                caption: 'Организация конфига с точками расширения',
                                lang: 'nginx',
                                code: 'http {\n    include       /etc/nginx/mime.types;\n    include       /etc/nginx/conf.d/*.conf;      # gzip, headers, upstreams\n    include       /etc/nginx/sites-enabled/*;    # виртуальные хосты\n\n    # в site-файле:\n    server {\n        listen 443 ssl;\n        include snippets/tls-example.com.conf;\n        include snippets/security-headers.conf;\n\n        location /api/ {\n            include snippets/proxy-common.conf;\n            proxy_pass http://api_backend;\n        }\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Каталоги и их назначение',
                                head: ['Путь', 'Что кладут', 'Кто подключает'],
                                rows: [
                                  ['conf.d/*.conf', 'Глобальные настройки: gzip, log_format, upstream', 'http-блок nginx.conf'],
                                  ['sites-available/', 'Полные конфиги сайтов, выключенные', 'Никто напрямую'],
                                  ['sites-enabled/', 'Symlink-и на включённые сайты', 'http-блок через include'],
                                  ['snippets/', 'Переиспользуемые фрагменты', 'server/location через include'],
                                  ['stream.d/*.conf', 'TCP/UDP-прокси', 'stream-блок'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'В контейнерах и Kubernetes конфиг часто генерируется шаблонизатором (envsubst, Helm, confd). Два правила безопасности: не подставляйте секреты в файлы, которые попадают в образ, и проверяйте результат `nginx -t` в CI до выкатки. `nginx -T` в логе деплоя даёт точную картину того, что реально загрузилось.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l2-s5',
                            title: 'Проверь себя: директивы',
                            type: 'quiz',
                            quiz: {
                                kind: 'multiple',
                                question: 'Какие директивы обязательны в минимальном reverse proxy? (Выберите все подходящие.)',
                                options: [
                                    { id: 'a', text: 'proxy_pass — куда проксировать' },
                                    { id: 'b', text: 'proxy_set_header Host $host — передать оригинальный Host' },
                                    { id: 'c', text: 'root /var/www — для статики' },
                                    { id: 'd', text: 'worker_processes auto — по числу ядер' },
                                ],
                                correct: ['a', 'b', 'd'],
                                explanation:
                                    'proxy_pass и proxy_set_header Host — основа любого reverse proxy. worker_processes auto — базовая оптимизация. root — только если прокси отдаёт статику; для чистого reverse proxy он не нужен.',
                            },
                        },
                    ],
                },
                {
                    id: 'proxy-l3',
                    title: 'location, rewrite, try_files',
                    minutes: 20,
                    steps: [
                        {
                            id: 'proxy-l3-s1',
                            title: 'Типы location',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Блок `location` — сердце Nginx-конфига. Именно здесь решается, что делать с конкретным URL: проксировать, отдать файл, вернуть редирект. Тип location определяет, как сопоставляется URL и в каком порядке проверяются конкурирующие блоки.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Типы location',
                                    head: ['Синтаксис', 'Тип', 'Пример', 'Как работает'],
                                    rows: [
                                        ['= /path', 'Точное совпадение', 'location = /health', 'Только ровно /health, приоритет выше всех'],
                                        ['^~ /prefix', 'Prefix с приоритетом', 'location ^~ /static/', 'Префикс, останавливает поиск regex'],
                                        ['/prefix', 'Prefix', 'location /api/', 'Самый длинный префикс, если нет regex'],
                                        ['~ pattern', 'Regex, чувствительный', 'location ~ \\.php$', 'Regex, проверяются по порядку'],
                                        ['~* pattern', 'Regex, без учёта регистра', 'location ~* \\.(jpg|png)$', 'То же, но case-insensitive'],
                                        ['@name', 'Named', 'location @fallback', 'Только для try_files / error_page'],
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Порядок приоритета — источник 90% багов в Nginx. Не «сверху вниз, как в коде», а по строгим правилам. Если не уверены — используйте `= /path` для точных URL и `^~ /prefix` для префиксов, где regex не должен вмешиваться.',
                                },
                              {
                                type: 'p',
                                text: 'Location сопоставляется с **нормализованным** URI, а не с сырой строкой запроса. Nginx декодирует %XX, схлопывает повторные слэши (если `merge_slashes on`, а это дефолт), убирает `./` и `../`, и только потом ищет совпадение. Поэтому `$request_uri` (сырой путь с query string) и `$uri` (нормализованный путь) могут отличаться — и логи, и ключи кэша нужно строить осознанно.',
                              },
                              {
                                type: 'table',
                                caption: 'Модификаторы location и тонкости',
                                head: ['Синтаксис', 'Сопоставление', 'Тонкость'],
                                rows: [
                                  ['= /path', 'Точное', 'Побеждает всё; query string не учитывается'],
                                  ['^~ /prefix', 'Префикс с приоритетом', 'Останавливает поиск regex, но не отменяет его для вложенных location'],
                                  ['/prefix', 'Префикс', 'Самый длинный; используется, если regex не совпал'],
                                  ['~ pattern', 'Regex, с учётом регистра', 'Порядок в конфиге = приоритет'],
                                  ['~* pattern', 'Regex, без регистра', 'Дороже, чем префикс'],
                                  ['@name', 'Именованный', 'Только internal redirect из try_files/error_page'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Вложенные location наследуют правила: префиксный location может содержать свои префиксные и regex-блоки, regex-блок может содержать только regex-блоки. Именно вложенность объясняет, почему `location ^~ /static/` не всегда спасает от regex: если regex объявлен **внутри** этого префикса, он всё равно будет проверяться.',
                              },
                              {
                                type: 'note',
                                text: 'URI нормализуется, но `$request_uri` остаётся сырым — это важно для подписи запросов и для кэша: два URL, различающиеся кодировкой `%2F`, могут дать один `$uri`, но разные `$request_uri`. Если прокси стоит перед приложением, которое само чувствительно к кодировке, используйте сырой путь в ключе кэша и в логах.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l3-s2',
                            title: 'Порядок приоритета',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Nginx выбирает location в строгом порядке. Понимание этого порядка избавляет от «почему мой regex не сработал».',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '1. **Точное совпадение** `= /path` — побеждает всё, если совпало',
                                        '2. **`^~ /prefix`** — самый длинный префикс с `^~`, останавливает поиск regex',
                                        '3. **Regex `~` и `~*`** — по порядку в конфиге, первый совпавший побеждает',
                                        '4. **Обычный префикс `/prefix`** — самый длинный из совпавших',
                                    ],
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Типичный конфликт',
                                    code: 'location / { proxy_pass http://backend; }\nlocation /api/ { proxy_pass http://api; }\nlocation ~ \\.php$ { return 404; }\nlocation ^~ /static/ { root /var/www; }',
                                },
                                {
                                    type: 'p',
                                    text: 'Запрос `/api/users.php` попадёт в regex `\\.php$` — вернёт 404. Запрос `/api/users` попадёт в префикс `/api/` — проксируется в `api`. Запрос `/static/logo.png` попадёт в `^~ /static/` — regex не будет проверяться вовсе. Знание порядка делает конфиг предсказуемым.',
                                },
                              {
                                type: 'p',
                                text: 'Алгоритм выбора location можно записать как конечный автомат. Сначала проверяется точное совпадение `=`; если его нет — ищется самый длинный префикс, и он запоминается. Если у этого префикса стоит `^~`, поиск заканчивается немедленно. Иначе перебираются regex-блоки в порядке объявления: первый совпавший выигрывает. Если ни один regex не совпал — используется запомненный самый длинный префикс.',
                              },
                              {
                                type: 'code',
                                caption: 'Вложенность меняет результат',
                                lang: 'nginx',
                                code: 'location /api/ {\n    # префикс /api/\n    location ^~ /api/internal/ { return 403; }   # проверяется первым\n    location ~ \\.json$        { add_header X-Json 1; }\n    proxy_pass http://api;\n}\n\nlocation / { proxy_pass http://web; }\nlocation = /health { return 200 "ok"; }',
                              },
                              {
                                type: 'table',
                                caption: 'Разбор конкретных запросов',
                                head: ['Запрос', 'Location', 'Почему'],
                                rows: [
                                  ['/health', '= /health', 'Точное совпадение побеждает всё'],
                                  ['/api/internal/x.json', '^~ /api/internal/', 'Вложенный ^~ останавливает regex'],
                                  ['/api/users.json', '~ \\.json$', 'Regex внутри /api/ сработал раньше выхода'],
                                  ['/api/users', '/api/', 'Regex не совпал, остался префикс'],
                                  ['/unknown', '/', 'Единственный подходящий префикс'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Самый быстрый способ понять, почему сработал не тот блок, — `error_log /var/log/nginx/debug.log debug;` на время отладки. В debug-логе видно, какие location тестировались и какой был выбран. Не оставляйте debug включённым в проде: на высоком RPS лог быстро съедает диск и добавляет задержку.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l3-s3',
                            title: 'try_files для SPA и статики',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '`try_files` — директива, которая пробует файлы по порядку и на первом найденном останавливается. Идеальна для SPA (React, Vue, Angular): все URL, которых нет в файловой системе, должны вернуть index.html, а маршрутизацией займётся фронтенд.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'SPA: fallback на index.html',
                                    code: 'server {\n    listen 80;\n    root /var/www/app;\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ /index.html;\n    }\n\n    location ~* \\.(js|css|png|jpg|svg|woff2?)$ {\n        expires 1y;\n        add_header Cache-Control "public, immutable";\n        try_files $uri =404;\n    }\n}',
                                },
                                {
                                    type: 'p',
                                    text: 'Логика: сначала пробуем `$uri` (точный файл), потом `$uri/` (директория), потом `index.html`. Статика с хэшами в имени кэшируется на год (`immutable`), потому что при изменении меняется имя файла. Всё остальное отдаётся как index.html — фронтенд-роутер сам разберётся.',
                                },
                                {
                                    type: 'note',
                                    text: '`try_files $uri =404` — важный паттерн для статики. Если файл не найден, вернуть 404, а не fallback на index.html. Иначе браузер может получить HTML вместо отсутствующего .js, и вы потратите час на отладку «почему JS парсится как HTML».',
                                },
                              {
                                type: 'p',
                                text: '`try_files` последовательно проверяет существование путей через `stat`, подставляя переменные. Последний аргумент — это не файл, а **действие**: URI, начинающийся с `/` (внутренний redirect), код вида `=404`, именованный location `@name` или `=code` с телом. Внутренний redirect заново запускает поиск location — и здесь легко получить цикл, который Nginx оборвёт ошибкой «rewrite or internal redirection cycle» после 10 итераций.',
                              },
                              {
                                type: 'code',
                                caption: 'try_files с именованным fallback',
                                lang: 'nginx',
                                code: 'server {\n    root /var/www/app;\n\n    location / {\n        try_files $uri $uri/ @spa;\n    }\n\n    location @spa {\n        add_header Cache-Control "no-cache";\n        try_files /index.html =404;\n    }\n\n    location ~* \\.(?:js|css|woff2)$ {\n        try_files $uri =404;\n        expires 1y;\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Варианты последнего аргумента',
                                head: ['Аргумент', 'Поведение', 'Когда использовать'],
                                rows: [
                                  ['/index.html', 'Внутренний redirect, заново выбирается location', 'SPA fallback'],
                                  ['=404', 'Вернуть код без тела', 'Статика, где fallback недопустим'],
                                  ['=200', 'Вернуть код', 'Health-заглушки'],
                                  ['@name', 'Переход в именованный location', 'Сложная логика fallback'],
                                  ['/fallback$uri', 'Redirect с подстановкой', 'Мультиязычные сайты'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Классическая ловушка — `alias` вместе с `try_files`: при alias путь собирается иначе, и проверка файлов может уходить не туда. Если нужен нестандартный маппинг, используйте `root` с отдельным location или явный `rewrite`. И помните, что `try_files` проверяет файлы на диске: для проксируемых приложений он бесполезен, там решение принимает backend.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l3-s4',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Какой location выиграет для запроса /api/users, если есть все четыре варианта?',
                                options: [
                                    { id: 'a', text: 'location / { }' },
                                    { id: 'b', text: 'location /api/ { }' },
                                    { id: 'c', text: 'location ~ ^/api/ { }' },
                                    { id: 'd', text: 'location = /api/users { }' },
                                ],
                                correct: ['d'],
                                explanation:
                                    'Точное совпадение `= /api/users` побеждает все остальные — это высший приоритет в Nginx. Regex и префиксы проверяются только если точного совпадения нет.',
                            },
                        },
                        {
                            id: 'proxy-l3-s5',
                            title: 'Расставьте приоритеты',
                            type: 'quiz',
                            quiz: {
                                kind: 'sorting',
                                question: 'Расставьте типы location в порядке приоритета (от высшего к низшему).',
                                items: [
                                    '= /exact',
                                    '^~ /prefix',
                                    '~ regex',
                                    '/prefix',
                                ],
                                correct: [
                                    '= /exact',
                                    '^~ /prefix',
                                    '~ regex',
                                    '/prefix',
                                ],
                                explanation:
                                    'Порядок: точное совпадение → ^~ префикс → regex → обычный префикс. Regex проверяется только если не сработал ^~ и нет точного совпадения.',
                            },
                        },
                    ],
                },
            ],
        },

        // ═════════════════════════════════════════════════════════════════════
        // Модуль 2. TLS и современные протоколы
        // ═════════════════════════════════════════════════════════════════════
        {
            id: 'proxy-m2',
            title: 'TLS и современные протоколы',
            lessons: [
                {
                    id: 'proxy-l4',
                    title: 'TLS-терминация: TLS 1.2, TLS 1.3, HSTS, OCSP',
                    minutes: 20,
                    steps: [
                        {
                            id: 'proxy-l4-s1',
                            title: 'Что такое TLS-терминация',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '**TLS-терминация** — это когда HTTPS-соединение расшифровывается на прокси, а до backend запрос идёт по HTTP (внутри доверенной сети) или по новому TLS. Прокси берёт на себя всю тяжёлую работу: TLS-хендшейк, шифрование, ротация сертификатов.',
                                },
                                {
                                    type: 'mermaid',
                                    caption: 'TLS-терминация: клиент ↔ прокси — TLS, прокси ↔ backend — HTTP',
                                    code: 'sequenceDiagram\n    participant C as Client\n    participant N as Nginx (edge)\n    participant B as Backend\n    C->>N: TLS handshake (HTTPS)\n    N->>N: Decrypt request\n    N->>B: HTTP (plain, internal)\n    B-->>N: HTTP response\n    N-->>C: Encrypted response (HTTPS)',
                                },
                                {
                                    type: 'p',
                                    text: 'Зачем это нужно. Сертификаты Let\'s Encrypt обновляются каждые 60–90 дней. Держать их в каждом из 20 backend-сервисов — это 20 мест, где что-то может сломаться. Один прокси — одно место. Плюс TLS-хендшейк на C-коде Nginx в разы дешевле, чем на Python/Node/PHP.',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**Плюсы**: одна точка для сертификатов, единая политика TLS, разгрузка backend, единый OCSP stapling',
                                        '**Минусы**: TLS-трафик между прокси и backend нужно защищать отдельно (mTLS или сеть), иначе внутри сети трафик идёт открытым',
                                        '**Kubernetes**: ingress-контроллер делает TLS-терминацию на edge; между сервисами — mTLS через service mesh',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Если backend не доверенный (shared-хостинг, публичная сеть), используйте TLS re-encryption: прокси расшифровывает и **снова шифрует** до backend. Это стандарт для zero-trust архитектур.',
                                },
                              {
                                type: 'p',
                                text: 'Стоимость TLS — это в первую очередь стоимость хендшейка, а не шифрования данных. В TLS 1.2 полный хендшейк занимает два RTT: клиент и сервер обмениваются ClientHello/ServerHello, сертификатом и параметрами ключевого обмена. В TLS 1.3 — один RTT, а при повторном подключении с PSK возможен 0-RTT. Асимметричная криптография (ECDHE, подпись сертификата) используется только на этапе установки сессии, дальше работает симметричный AEAD-шифр, который на современном CPU стоит гигабайты в секунду.\n\nПри терминации сертификат живёт в одном месте: продление, ротация ключа и выбор шифров централизованы. Обратная сторона — трафик между прокси и backend идёт открытым текстом, и любой, кто оказался в той же сети (соседний pod, VLAN), может его прочитать. Именно поэтому в Kubernetes и service mesh почти всегда включают mTLS: прокси проверяет клиентский сертификат через `ssl_verify_client`, а исходящее соединение шифруется заново.',
                              },
                              {
                                type: 'mermaid',
                                caption: 'TLS 1.3: один RTT вместо двух',
                                code: 'sequenceDiagram\n    participant C as Client\n    participant S as Nginx\n    C->>S: ClientHello + key_share + ALPN\n    S->>C: ServerHello + key_share + Certificate + Finished\n    C->>S: Finished\n    Note over C,S: С этого момента — только симметричное шифрование\n    C->>S: HTTP request (зашифрован)\n    S-->>C: HTTP response (зашифрован)',
                              },
                              {
                                type: 'table',
                                caption: 'Три режима работы с TLS на прокси',
                                head: ['Режим', 'Кто расшифровывает', 'Что видит прокси', 'Когда применять'],
                                rows: [
                                  ['Терминация', 'Прокси', 'Весь HTTP, может менять', 'Доверенная сеть до backend'],
                                  ['Passthrough (SNI)', 'Backend', 'Только SNI и байты', 'End-to-end шифрование, нельзя ставить сертификат'],
                                  ['Re-encryption', 'Прокси, затем новый TLS', 'Весь HTTP и оба сертификата', 'Zero-trust, недоверенная сеть'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Сертификат в `ssl_certificate` — это **fullchain**: лист + промежуточные CA, в правильном порядке, без корневого. Если отдать только лист, часть клиентов (особенно старые Android и Java) не сможет построить цепочку. Проверка: `openssl s_client -connect example.com:443 -servername example.com -showcerts` должен показать всю цепочку, а `openssl verify` — подтвердить её.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l4-s2',
                            title: 'Современный TLS-конфиг (2025)',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Минимально допустимый конфиг в 2025 — TLS 1.2 + TLS 1.3 с современными шифрами. TLS 1.0 и 1.1 отключены, слабые шифры (RC4, 3DES, CBC) отключены. Всё это уже дефолт в большинстве дистрибутивов, но явный конфиг — гарантия.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'TLS server-блок с HSTS и OCSP',
                                    code: 'server {\n    listen 443 ssl;\n    listen [::]:443 ssl;\n    http2 on;\n    server_name example.com;\n\n    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;\n    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;\n\n    ssl_protocols TLSv1.2 TLSv1.3;\n    ssl_prefer_server_ciphers off;\n    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;\n\n    ssl_session_cache shared:SSL:10m;\n    ssl_session_timeout 1d;\n    ssl_session_tickets off;\n\n    ssl_stapling on;\n    ssl_stapling_verify on;\n    resolver 1.1.1.1 8.8.8.8 valid=300s;\n\n    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;\n\n    location / {\n        proxy_pass http://backend;\n    }\n}\n\nserver {\n    listen 80;\n    server_name example.com;\n    return 301 https://$host$request_uri;\n}',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`ssl_protocols TLSv1.2 TLSv1.3` — только современные версии',
                                        '`ssl_prefer_server_ciphers off` — клиент выбирает (правильно для TLS 1.3 и AEAD-шифров)',
                                        '`ssl_session_cache shared:SSL:10m` — 10 МБ кэша сессий, ускоряет повторные подключения',
                                        '`ssl_stapling on` — OCSP stapling, отдаём клиенту ответ OCSP без отдельного запроса',
                                        '`Strict-Transport-Security` — HSTS: браузер 2 года ходит только по HTTPS',
                                        '`return 301` с HTTP на HTTPS — единственное, что должно быть на :80',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: '`preload` в HSTS — это заявка в браузерный preload-list. После добавления сайта в список, откатиться **очень** сложно: браузеры будут месяцами требовать HTTPS даже если вы отключили сертификат. Не включайте `preload`, пока не уверены на 100%.',
                                },
                              {
                                type: 'p',
                                text: 'Строка `ssl_ciphers` управляет только TLS 1.2 и ниже; для TLS 1.3 шифры заданы протоколом (AES-GCM, CHACHA20) и через `ssl_ciphers` не меняются. ECDHE в каждом имени — это forward secrecy: компрометация ключа сервера не расшифрует записанный ранее трафик. Если поставить два сертификата, ECDSA и RSA, Nginx выберет подходящий по возможностям клиента; ECDSA-сертификаты короче и быстрее на хендшейке. Отдельно проверьте, что старые клиенты не отваливаются: TLS 1.2 всё ещё нужен части корпоративных сетей и Android ниже 5, поэтому отключать его можно только по метрикам `$ssl_protocol` в логах, а не по желанию «быть современными».',
                              },
                              {
                                type: 'code',
                                caption: 'OCSP stapling, сессии и доверенная цепочка',
                                lang: 'nginx',
                                code: 'ssl_certificate           /etc/letsencrypt/live/example.com/fullchain.pem;\nssl_certificate_key       /etc/letsencrypt/live/example.com/privkey.pem;\nssl_trusted_certificate   /etc/letsencrypt/live/example.com/chain.pem;\n\nssl_protocols               TLSv1.2 TLSv1.3;\nssl_prefer_server_ciphers   off;\nssl_ecdh_curve              X25519:secp256r1;\n\nssl_stapling          on;\nssl_stapling_verify   on;\nresolver              1.1.1.1 8.8.8.8 valid=300s;\nresolver_timeout      5s;\n\nssl_session_cache     shared:SSL:10m;\nssl_session_timeout   1d;\nssl_session_tickets   off;',
                              },
                              {
                                type: 'table',
                                caption: 'Параметры HSTS и их последствия',
                                head: ['Директива', 'Что делает', 'Риск'],
                                rows: [
                                  ['max-age=31536000', 'Год браузер помнит «только HTTPS»', 'Откат на HTTP невозможен в течение года'],
                                  ['includeSubDomains', 'Правило действует и на поддомены', 'Забытый http-поддомен станет недоступен'],
                                  ['preload', 'Домен попадает в список браузеров', 'Выход из списка занимает месяцы'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'OCSP stapling требует, чтобы Nginx сам сходил к OCSP-респондеру CA: без `resolver` он не сможет разрешить его имя, а без `ssl_trusted_certificate` — проверить подпись ответа. Проверка: `openssl s_client -connect example.com:443 -status` должен показать «OCSP Response Status: successful». Если stapling не работает, браузер сам пойдёт к CA — это медленнее и раскрывает историю посещений.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l4-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'multiple',
                                question: 'Какие директивы обязательны для современного TLS-конфига? (Выберите все подходящие.)',
                                options: [
                                    { id: 'a', text: 'ssl_protocols TLSv1.2 TLSv1.3' },
                                    { id: 'b', text: 'ssl_certificate и ssl_certificate_key' },
                                    { id: 'c', text: 'ssl_protocols SSLv3 TLSv1' },
                                    { id: 'd', text: 'add_header Strict-Transport-Security' },
                                ],
                                correct: ['a', 'b', 'd'],
                                explanation:
                                    'SSLv3 и TLS 1.0/1.1 давно отключены (vulnerable: POODLE, BEAST). TLS 1.2+1.3, сертификаты и HSTS — обязательный минимум для современного сайта.',
                            },
                        },
                        {
                            id: 'proxy-l4-s4',
                            title: 'Let\'s Encrypt и certbot',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Let\'s Encrypt выдаёт бесплатные сертификаты на 90 дней. Certbot — стандартный клиент, который автоматизирует выдачу и продление. Продление — по cron или systemd timer, за 30 дней до истечения.',
                                },
                                {
                                    type: 'code',
                                    lang: 'bash',
                                    caption: 'Выдача и автопродление',
                                    code: '# Первичная выдача (webroot — на :80 должен быть живой nginx)\ncertbot certonly --webroot -w /var/www/html -d example.com -d www.example.com\n\n# Проверить автопродление (dry-run)\ncertbot renew --dry-run\n\n# Продление — в cron (systemd timer обычно уже настроен пакетом)\n# /etc/cron.d/certbot:\n# 0 3 * * * root certbot renew --quiet --deploy-hook "systemctl reload nginx"',
                                },
                                {
                                    type: 'p',
                                    text: '`--deploy-hook` — критично. Без него после успешного продления Nginx продолжит отдавать старый сертификат до ручного reload. С hook — nginx перечитывает конфиг и сразу подхватывает новый сертификат.',
                                },
                                {
                                    type: 'note',
                                    text: 'Мониторинг: ставьте проверку `echo | openssl s_client -connect example.com:443 2>/dev/null | openssl x509 -noout -dates` в мониторинг. Если сертификат перестал продлеваться (например, webroot сломался) — узнаете за 30 дней, а не когда сайт упадёт.',
                                },
                              {
                                type: 'p',
                                text: 'Certbot реализует протокол ACME: регистрирует аккаунт с ключом, создаёт «ордер» на домены, получает авторизации и проходит challenge, затем отправляет CSR и скачивает цепочку. Для домена без wildcard проще всего **http-01**: CA приходит на `/.well-known/acme-challenge/<token>` по порту 80. Для wildcard-сертификата нужен **dns-01** — TXT-запись в DNS, которую certbot создаёт через API провайдера (плагины route53, cloudflare, digitalocean).\n\nПродление запускается systemd-таймером `certbot.timer` дважды в сутки; certbot сам решает, пора ли обновлять (за 30 дней до истечения). `--deploy-hook` вызывается только при успешном продлении — это правильное место для `reload`, а не `restart`: reload не рвёт активные соединения. Если хук не сработал, Nginx продолжит отдавать старый сертификат до ручного вмешательства.',
                              },
                              {
                                type: 'code',
                                caption: 'Выдача ECDSA-сертификата и проверка продления',
                                lang: 'bash',
                                code: 'certbot certonly --webroot -w /var/www/html \\\n  -d example.com -d www.example.com \\\n  --key-type ecdsa --elliptic-curve secp256r1 \\\n  --deploy-hook "systemctl reload nginx"\n\n# Проверить, что ACME-цепочка проходит целиком\ncertbot renew --dry-run\n\n# Диагностика: что именно certbot видит в /etc/letsencrypt\ncertbot certificates',
                              },
                              {
                                type: 'table',
                                caption: 'Типы ACME-challenge',
                                head: ['Тип', 'Как проходит', 'Плюсы', 'Минусы'],
                                rows: [
                                  ['http-01', 'GET по порту 80', 'Просто, работает за любым прокси', 'Нет wildcard, нужен открытый 80'],
                                  ['dns-01', 'TXT-запись _acme-challenge', 'Wildcard, не нужен входящий порт', 'Нужен API DNS-провайдера'],
                                  ['tls-alpn-01', 'Специальный TLS на 443', 'Не нужен 80', 'Поддержка не везде'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'У Let\'s Encrypt жёсткие лимиты: 50 сертификатов на домен в неделю и 5 одинаковых сертификатов в неделю. Отлаживайте на `--server https://acme-staging-v02.api.letsencrypt.org/directory`: staging-сертификаты невалидны для браузера, но полностью проходят весь ACME-путь. Мониторьте дату истечения отдельно — по `openssl x509 -enddate` с внешней точки, а не только по логам certbot.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l4-s5',
                            title: 'Сопоставьте директиву и назначение',
                            type: 'quiz',
                            quiz: {
                                kind: 'matching',
                                question: 'Сопоставьте директиву TLS и её назначение.',
                                pairs: [
                                    { left: 'ssl_protocols', right: 'Разрешённые версии TLS' },
                                    { left: 'ssl_certificate', right: 'Файл сертификата (цепочка)' },
                                    { left: 'ssl_stapling', right: 'OCSP stapling для ускорения проверки' },
                                    { left: 'Strict-Transport-Security', right: 'HSTS: браузер только HTTPS' },
                                ],
                                explanation:
                                    'ssl_protocols — версии. ssl_certificate — сертификат. ssl_stapling — OCSP. HSTS — политика для браузера. Все четыре — базовый набор TLS-конфига.',
                            },
                        },
                    ],
                },
                {
                    id: 'proxy-l5',
                    title: 'HTTP/2 и HTTP/3 (QUIC)',
                    minutes: 18,
                    steps: [
                        {
                            id: 'proxy-l5-s1',
                            title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'За 25 лет HTTP прошёл три большие итерации. Каждая решает проблему предыдущей: HTTP/1.1 — «голова линии» (head-of-line blocking), HTTP/2 — мультиплексирование поверх TCP, HTTP/3 — уход от TCP к QUIC поверх UDP.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Три версии HTTP',
                                    head: ['Характеристика', 'HTTP/1.1', 'HTTP/2', 'HTTP/3 (QUIC)'],
                                    rows: [
                                        ['Транспорт', 'TCP', 'TCP', 'UDP (QUIC)'],
                                        ['Мультиплексирование', 'Нет (один запрос за раз на соединение)', 'Да (streams)', 'Да (streams)'],
                                        ['Head-of-line blocking', 'На уровне HTTP', 'На уровне TCP', 'Устранён (streams независимы)'],
                                        ['Сжатие заголовков', 'Нет', 'HPACK', 'QPACK'],
                                        ['Server Push', 'Нет', 'Есть (устарел, Chrome убрал)', 'Есть, но редко используется'],
                                        ['0-RTT handshake', 'Нет', 'Нет', 'Да, после первого подключения'],
                                        ['Браузеры', 'Все', 'Все', 'Chrome, Firefox, Safari, Edge'],
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'HTTP/2 всё ещё страдает от TCP head-of-line blocking: если один пакет потерян, все streams в соединении ждут его повторной доставки. QUIC решает это на уровне протокола: streams независимы, потеря пакета в одном не блокирует другие.',
                                },
                              {
                                type: 'p',
                                text: 'HTTP/1.1 — текстовый протокол с keep-alive, но один запрос на соединение в единицу времени. Pipelining (отправка нескольких запросов без ожидания ответов) формально есть, но на практике не работает: ответы обязаны вернуться в том же порядке, и медленный первый ответ блокирует все следующие. Браузеры обходили это шестью соединениями на хост, а разработчики — шардингом доменов и спрайтами.',
                              },
                              {
                                type: 'p',
                                text: 'HTTP/2 превратил соединение в набор **stream-ов**: запросы и ответы режутся на фреймы, каждый stream имеет свой ID (клиентские — нечётные), а HPACK сжимает заголовки с общим динамическим словарём. Один TCP-пакет с потерей блокирует все stream-ы — это TCP head-of-line blocking, и именно его убирает QUIC. Приоритизация stream-ов в RFC 9113 объявлена устаревшей, Server Push удалён из Chrome и из Nginx 1.25.1.',
                              },
                              {
                                type: 'table',
                                caption: 'Ключевые фреймы HTTP/2',
                                head: ['Фрейм', 'Назначение'],
                                rows: [
                                  ['HEADERS', 'Заголовки запроса или ответа, открывает stream'],
                                  ['DATA', 'Тело; flow control на уровне stream и соединения'],
                                  ['SETTINGS', 'Параметры соединения: размер окна, MAX_CONCURRENT_STREAMS'],
                                  ['WINDOW_UPDATE', 'Расширение окна flow control'],
                                  ['RST_STREAM', 'Отмена конкретного stream без разрыва соединения'],
                                  ['GOAWAY', 'Плавное закрытие соединения с указанием последнего stream'],
                                  ['PING', 'Проверка живости и RTT'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'gRPC работает только поверх HTTP/2 и требует trailers — поэтому обычный `proxy_pass` его не проксирует. Для gRPC в Nginx есть отдельный `grpc_pass`, а в Envoy — нативная поддержка HTTP/2 на upstream. Это одна из причин, почему в микросервисной среде Envoy вытесняет Nginx на east-west трафике.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l5-s2',
                            title: 'HTTP/2 в Nginx',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'В современных версиях Nginx (1.25.1+) HTTP/2 включается отдельной директивой `http2 on;`, а не параметром в `listen`. Это связано с поддержкой HTTP/3, где по одному listen может быть несколько протоколов.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'HTTP/2 + HTTP/1.1 на одном порту',
                                    code: 'server {\n    listen 443 ssl;\n    listen [::]:443 ssl;\n    http2 on;\n\n    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;\n    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;\n\n    server_name example.com;\n\n    location / {\n        proxy_pass http://backend;\n        proxy_http_version 1.1;\n        proxy_set_header Connection "";\n    }\n}',
                                },
                                {
                                    type: 'p',
                                    text: 'Клиент и сервер согласуют протокол через ALPN в TLS-хендшейке: если клиент поддерживает HTTP/2, будет HTTP/2; иначе HTTP/1.1. `proxy_http_version 1.1` и пустой `Connection` — чтобы Nginx ходил в backend по keepalive, а не открывал новое TCP-соединение каждый раз.',
                                },
                                {
                                    type: 'note',
                                    text: 'Server Push в HTTP/2 признан неудачным и удалён из Chrome в 2022. Не включайте его — вместо него используйте `<link rel="preload">` в HTML. Nginx всё ещё поддерживает `http2_push`, но смысла в этом нет.',
                                },
                              {
                                type: 'p',
                                text: 'Директива `http2 on` включает HTTP/2 для server-блока; протокол выбирается через ALPN на этапе TLS-хендшейка, а при отсутствии TLS — через Upgrade: h2c (для этого нужен `listen 80 http2`). Число одновременных stream-ов ограничивает `http2_max_concurrent_streams` (по умолчанию 128); слишком большое значение даёт всплеск памяти на буферы, слишком маленькое — заставляет клиента открывать новые соединения.\n\nКлиентский HTTP/2 Nginx **не пробрасывает** до backend: он разбирает stream-ы и ходит в upstream по HTTP/1.1 (кроме `grpc_pass`). Поэтому `proxy_http_version 1.1` и `proxy_set_header Connection ""` — обязательная пара для keepalive к backend: без них каждый запрос открывает новое TCP-соединение, и выигрыш от мультиплексирования на клиенте съедается на upstream.',
                              },
                              {
                                type: 'code',
                                caption: 'gRPC через Nginx',
                                lang: 'nginx',
                                code: 'server {\n    listen 443 ssl;\n    http2 on;\n    server_name grpc.example.com;\n\n    ssl_certificate     /etc/letsencrypt/live/grpc.example.com/fullchain.pem;\n    ssl_certificate_key /etc/letsencrypt/live/grpc.example.com/privkey.pem;\n\n    location / {\n        grpc_pass grpc://grpc_backend;\n        grpc_set_header X-Real-IP $remote_addr;\n        grpc_read_timeout  300s;   # стримы живут дольше обычного запроса\n        grpc_send_timeout  300s;\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Директивы HTTP/2 в Nginx',
                                head: ['Директива', 'Дефолт', 'Смысл'],
                                rows: [
                                  ['http2', 'off', 'Включает HTTP/2 для server'],
                                  ['http2_max_concurrent_streams', '128', 'Лимит одновременных stream-ов'],
                                  ['http2_recv_buffer_size', '256k', 'Буфер приёма на соединение'],
                                  ['http2_chunk_size', '8k', 'Размер DATA-фрейма при отдаче'],
                                  ['keepalive_requests', '1000', 'Запросов на одно соединение'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'HTTP/2 к backend нужен редко, но если нужен (gRPC, h2-совместимый сервис) — используйте `grpc_pass`, а не `proxy_pass`. Для проверки, что клиент реально пришёл по HTTP/2, добавьте `$server_protocol` в `log_format`: значение `HTTP/2.0` подтвердит ALPN, а `HTTP/1.1` покажет, что клиент откатился.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l5-s3',
                            title: 'HTTP/3 (QUIC)',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'HTTP/3 — это HTTP поверх QUIC (UDP). Основные преимущества: устранён TCP head-of-line blocking, 0-RTT handshake для повторных подключений, встроенное шифрование (TLS 1.3 обязателен). Особенно хорошо работает на мобильных сетях с потерями пакетов.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'HTTP/3 на том же порту 443',
                                    code: 'server {\n    listen 443 ssl;\n    listen 443 quic reuseport;\n    http2 on;\n    http3 on;\n\n    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;\n    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;\n\n    add_header Alt-Svc \'h3=":443"; ma=86400\' always;\n    add_header QUIC-Status $http3 always;\n\n    server_name example.com;\n}',
                                },
                                {
                                    type: 'p',
                                    text: '`Alt-Svc` — это заголовок, который говорит браузеру «на этом же хосте по UDP :443 работает HTTP/3, попробуй». После первого HTTP/2-ответа браузер запоминает и следующие запросы идёт по HTTP/3. Если QUIC заблокирован (некоторые корпоративные сети) — браузер откатывается на HTTP/2.',
                                },
                                {
                                    type: 'note',
                                    text: 'HTTP/3 требует UDP :443 в firewall. Если у вас жёсткий файрвол или балансировщик без QUIC (например, AWS NLB до недавнего времени) — HTTP/3 не заработает. Всегда оставляйте HTTP/2 как fallback и мониторьте, какой процент трафика реально идёт по HTTP/3.',
                                },
                              {
                                type: 'p',
                                text: 'QUIC — это транспорт поверх UDP, который решает три задачи TCP: устранение head-of-line blocking (каждый stream доставляется независимо), быстрый хендшейк (TLS 1.3 встроен в транспорт, 1-RTT, а при повторном подключении — 0-RTT) и миграция соединения при смене IP (идентификатор соединения, а не пара адресов). Именно поэтому HTTP/3 заметно выигрывает на мобильных сетях с потерями.',
                              },
                              {
                                type: 'code',
                                caption: 'HTTP/3 и настройка UDP-буферов',
                                lang: 'nginx',
                                code: '# /etc/sysctl.d/99-quic.conf\nnet.core.rmem_max = 8388608\nnet.core.wmem_max = 8388608\n\nserver {\n    listen 443 ssl;\n    listen 443 quic reuseport;\n    http2 on;\n    http3 on;\n\n    ssl_protocols TLSv1.2 TLSv1.3;   # QUIC использует только 1.3\n    ssl_early_data on;\n\n    add_header Alt-Svc \'h3=":443"; ma=86400\' always;\n    add_header QUIC-Status $http3 always;\n\n    location / {\n        proxy_pass http://backend;\n        proxy_set_header Early-Data $ssl_early_data;\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Диагностика HTTP/3',
                                head: ['Проверка', 'Команда', 'Что должно быть'],
                                rows: [
                                  ['Порт слушается', 'ss -lunp | grep 443', 'UDP-сокет на nginx'],
                                  ['Клиент умеет', 'curl --http3 -I https://example.com', 'HTTP/3 200'],
                                  ['Alt-Svc отдаётся', 'curl -sI https://example.com | grep -i alt-svc', 'h3=":443"'],
                                  ['Firewall', 'nft list ruleset / ufw status', 'UDP 443 разрешён'],
                                ],
                              },
                              {
                                type: 'note',
                                text: '0-RTT несёт риск replay-атак: ранние данные можно перехватить и отправить повторно. Nginx помечает такие запросы заголовком `Early-Data: 1`, а приложение должно отклонять неидемпотентные операции (POST, оплата) до завершения хендшейка. Включайте `ssl_early_data` только осознанно и вместе с проверкой `$ssl_early_data` на бэкенде.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l5-s4',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Что решает HTTP/3, чего не может решить HTTP/2?',
                                options: [
                                    { id: 'a', text: 'Сжатие заголовков' },
                                    { id: 'b', text: 'Мультиплексирование запросов' },
                                    { id: 'c', text: 'TCP head-of-line blocking' },
                                    { id: 'd', text: 'Keep-alive соединения' },
                                ],
                                correct: ['c'],
                                explanation:
                                    'HTTP/2 мультиплексирует streams, но они все идут по одному TCP-соединению. Потеря пакета блокирует все streams. HTTP/3 идёт по QUIC (UDP), где streams независимы — потеря пакета в одном не блокирует другие.',
                            },
                        },
                        {
                            id: 'proxy-l5-s5',
                            title: 'Главное',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'list',
                                    items: [
                                        'HTTP/2 — мультиплексирование поверх TCP, требует TLS + ALPN.',
                                        'HTTP/3 — QUIC поверх UDP, решает head-of-line blocking и даёт 0-RTT.',
                                        'В Nginx: `http2 on;` и `http3 on;` — отдельные директивы.',
                                        'HTTP/3 требует UDP :443 и заголовок Alt-Svc для обнаружения.',
                                        'Server Push в HTTP/2 мёртв — не включайте.',
                                    ],
                                },
                              {
                                type: 'table',
                                caption: 'Что включать и когда',
                                head: ['Протокол', 'Готовность в 2025', 'Директивы', 'Главный риск'],
                                rows: [
                                  ['HTTP/1.1', 'Fallback навсегда', 'Ничего', 'HOL и 6 соединений на хост'],
                                  ['HTTP/2', 'Включать всем', 'http2 on; ssl_protocols TLSv1.2 TLSv1.3;', 'TCP HOL на потерях'],
                                  ['HTTP/3', 'Включать точечно', 'listen 443 quic reuseport; http3 on;', 'UDP на firewall и в LB'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Порядок внедрения: сначала HTTP/2 на всех TLS-виртуалхостах (это уже бесплатный выигрыш), затем HTTP/3 на одном канале с метрикой `$http3` в логах и долей трафика, потом — на всех. Не отключайте HTTP/1.1: старые клиенты, health-check-и и часть ботов останутся на нём. И не включайте HTTP/3 через прокси-слой, который не умеет UDP: пакеты просто не дойдут.',
                              },
                              {
                                type: 'note',
                                text: 'Проверять протокол удобно в access-логе: `$server_protocol` покажет HTTP/2.0/HTTP/3.0, `$ssl_protocol` — версию TLS, `$http3` — был ли запрос по QUIC. Если в логах 100% HTTP/1.1, а клиенты современные — ищите балансировщик, который терминирует TLS и не поддерживает ALPN.',
                              },
                              {
                                type: 'p',
                                text: 'Отдельно про health-checks: балансировщики и внешние мониторы часто ходят по HTTP/1.1 и не умеют ALPN — это нормально, HTTP/2 и HTTP/3 для них не обязательны. Если `http2 on` включён только на 443, а проверка идёт на 80, она останется на HTTP/1.1 и продолжит работать. Единственное требование — проверка должна укладываться в таймауты балансировщика, иначе он будет считать хост мёртвым.',
                              },
                            ],
                        },
                    ],
                },
            ],
        },

        // ═════════════════════════════════════════════════════════════════════
        // Модуль 3. Производительность и защита
        // ═════════════════════════════════════════════════════════════════════
        {
            id: 'proxy-m3',
            title: 'Производительность и защита',
            lessons: [
                {
                    id: 'proxy-l6',
                    title: 'Кэширование ответов',
                    minutes: 20,
                    steps: [
                        {
                            id: 'proxy-l6-s1',
                            title: 'Как устроен proxy_cache',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Nginx умеет кэшировать ответы upstream и отдавать их повторно без обращения к backend. Это снимает нагрузку с backend и ускоряет ответ в 10–100 раз. Кэш хранится на диске в отдельной директории, управляется через shared memory zone.',
                                },
                                {
                                    type: 'mermaid',
                                    caption: 'Как proxy_cache обрабатывает запрос',
                                    code: 'graph TD\n    R["Request"] --> K{"Cache key<br/>in cache?"}\n    K -->|"HIT"| H["Return from cache<br/>(backend не трогаем)"]\n    K -->|"MISS"| B["Forward to backend"]\n    K -->|"EXPIRED"| B\n    B --> S["Store in cache<br/>(TTL)"]\n    S --> H2["Return response"]',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Базовый proxy_cache',
                                    code: 'http {\n    proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m use_temp_path=off;\n\n    server {\n        listen 80;\n        server_name example.com;\n\n        location /api/ {\n            proxy_cache api_cache;\n            proxy_cache_valid 200 5m;\n            proxy_cache_valid 404 1m;\n            proxy_cache_key "$scheme://$host$request_uri";\n            proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;\n            proxy_cache_lock on;\n\n            add_header X-Cache-Status $upstream_cache_status;\n\n            proxy_pass http://backend;\n        }\n    }\n}',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`proxy_cache_path` — где хранить, размер, TTL неактивных (`inactive`)',
                                        '`keys_zone=api_cache:10m` — 10 МБ на метаданные (~80k ключей)',
                                        '`levels=1:2` — двухуровневая директория, чтобы не было миллионов файлов в одной папке',
                                        '`use_temp_path=off` — писать сразу в кэш, без временного файла',
                                        '`proxy_cache_use_stale` — отдавать старый кэш, если backend лежит',
                                        '`proxy_cache_lock on` — при cache miss только один запрос идёт в backend, остальные ждут',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: '`X-Cache-Status` — обязательный заголовок для отладки. Значения: MISS, HIT, EXPIRED, STALE, UPDATING, REVALIDATED, BYPASS. Без него вы не узнаете, работает ли кэш. С ним — видите в DevTools, что реально происходит.',
                                },
                              {
                                type: 'p',
                                text: 'Внутри `proxy_cache` — два уровня хранения. В shared memory зоне (`keys_zone`) лежат ключи и метаданные: срок годности, размер, код ответа, путь к файлу. Само тело ответа пишется на диск в каталог из `proxy_cache_path`, причём имя файла — MD5 ключа, а `levels=1:2` задаёт вложенность подкаталогов, чтобы в одной директории не оказались сотни тысяч файлов. Два фоновых процесса обслуживают кэш: cache loader при старте читает метаданные с диска, cache manager периодически удаляет просроченное и вытесняет самое старое при достижении `max_size`.\n\nПуть запроса: Nginx считает ключ, ищет его в зоне. HIT — отдаёт файл с диска, не трогая backend. MISS — идёт в upstream, попутно записывая ответ во временный файл и переименовывая его при успехе, чтобы читатели никогда не увидели недописанный файл. `proxy_cache_lock` решает проблему «cache stampede»: при промахе только один запрос уходит в backend, остальные ждут результат, а не дублируют его.',
                              },
                              {
                                type: 'code',
                                caption: 'Кэш с блокировкой, фоновым обновлением и stale',
                                lang: 'nginx',
                                code: 'proxy_cache_path /var/cache/nginx/api\n                 levels=1:2\n                 keys_zone=api_cache:10m\n                 max_size=10g\n                 inactive=60m\n                 use_temp_path=off;\n\nserver {\n    location /api/ {\n        proxy_cache            api_cache;\n        proxy_cache_key        "$scheme$request_method$host$request_uri";\n        proxy_cache_valid      200 5m;\n        proxy_cache_valid      404 1m;\n        proxy_cache_lock       on;\n        proxy_cache_lock_timeout 5s;\n        proxy_cache_background_update on;\n        proxy_cache_use_stale  error timeout updating http_500 http_502 http_503 http_504;\n        add_header X-Cache-Status $upstream_cache_status always;\n        proxy_pass http://api_backend;\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Значения $upstream_cache_status',
                                head: ['Значение', 'Что произошло', 'Что делать'],
                                rows: [
                                  ['MISS', 'Ключа не было, ответ сохранён', 'Норма для первого запроса'],
                                  ['HIT', 'Отдано из кэша', 'Следить за долей HIT'],
                                  ['EXPIRED', 'Запись была, но истекла', 'Проверить TTL'],
                                  ['STALE', 'Отдана устаревшая запись из-за ошибки upstream', 'Сигнал, что backend болеет'],
                                  ['UPDATING', 'Отдана старая запись, идёт фоновое обновление', 'Норма при background_update'],
                                  ['REVALIDATED', 'Backend подтвердил 304 Not Modified', 'Экономия трафика'],
                                  ['BYPASS', 'Кэш пропущен по условию', 'Проверить proxy_cache_bypass'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Доля HIT — главная метрика кэша. Считайте её из логов: `awk` по `$upstream_cache_status` или гистограмма в Prometheus. Если HIT низкий при высоком RPS, чаще всего виноваты три вещи: в ключ попали cookies или случайные заголовки, TTL слишком мал, либо backend отдаёт `Set-Cookie`/ `Cache-Control: no-store`, которые Nginx уважает по умолчанию.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l6-s2',
                            title: 'Cache key и Vary',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Cache key — это «отпечаток» запроса: два запроса с одинаковым ключом получат один закэшированный ответ. По умолчанию Nginx использует `$scheme$proxy_host$request_uri`. Если backend отдаёт разный контент в зависимости от cookie, языка или Accept-Encoding — ключ нужно расширить.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Кэш с учётом языка и авторизации',
                                    code: 'proxy_cache_key "$scheme://$host$request_uri|$http_accept_language|$cookie_session";\n\n# Не кэшировать запросы с авторизацией\nproxy_cache_bypass $http_authorization;\nproxy_no_cache $http_authorization;\n\n# Учесть Vary от backend\nproxy_ignore_headers Cache-Control Expires Set-Cookie;\nproxy_hide_header Set-Cookie;',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`proxy_cache_key` — расширьте, если ответ зависит от Cookie, языка или заголовков',
                                        '`proxy_cache_bypass` — не читать кэш (запрос всегда идёт в backend)',
                                        '`proxy_no_cache` — не писать в кэш (но чтение остаётся)',
                                        '`proxy_ignore_headers Set-Cookie` — игнорировать Set-Cookie от backend (иначе кэш не работает)',
                                        '`proxy_hide_header Set-Cookie` — скрыть заголовок от клиента (кэшированный Set-Cookie — плохо)',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Главная ловушка: backend ставит `Set-Cookie` на каждый ответ. Nginx по умолчанию не кэширует ответы с Set-Cookie. Если вы уверены, что cookie можно кэшировать (например, статичный session ID) — используйте `proxy_ignore_headers Set-Cookie` и `proxy_hide_header Set-Cookie`. Но лучше — не кэшировать авторизованные ответы вообще.',
                                },
                              {
                                type: 'p',
                                text: 'Ключ — это строка, из которой считается MD5; всё, что в неё не входит, не влияет на попадание. Отсюда два следствия. Первое: **Vary** от backend Nginx сам по себе не учитывает — если ответ зависит от `Accept-Language`, язык нужно добавить в ключ вручную. Второе: любой неучтённый заголовок, который меняет ответ, — это потенциальная отдача чужого контента. Классический пример: ключ без `Host` при нескольких доменах на одном кэше.',
                              },
                              {
                                type: 'code',
                                caption: 'Нормализованный ключ через map',
                                lang: 'nginx',
                                code: 'map $http_accept_language $cache_lang {\n    default          en;\n    ~*^ru            ru;\n    ~*^de            de;\n}\n\nmap $http_authorization $cache_bypass {\n    default          0;\n    "~.+"            1;      # любой Authorization — мимо кэша\n}\n\nproxy_cache_key "$scheme://$host$request_uri|$cache_lang";\nproxy_cache_bypass $cache_bypass;\nproxy_no_cache     $cache_bypass;',
                              },
                              {
                                type: 'table',
                                caption: 'Что включать в ключ',
                                head: ['Компонент', 'Включать?', 'Почему'],
                                rows: [
                                  ['$scheme', 'Да', 'http и https могут отдавать разное'],
                                  ['$host', 'Да', 'Один кэш на несколько доменов'],
                                  ['$request_uri', 'Да', 'Путь и query string'],
                                  ['$http_accept_language', 'Через map', 'Иначе все языки получат один ответ'],
                                  ['$cookie_*', 'Только осознанно', 'Ломает кэширование; лучше bypass'],
                                  ['$http_authorization', 'Через bypass', 'Приватные ответы не должны кэшироваться'],
                                  ['$request_method', 'Для POST', 'Если кэшируете не только GET'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Кэш-пойзонинг — реальная атака: если в ключ не входит заголовок, который backend отражает в ответе, злоумышленник «прогревает» кэш своим значением и отдаёт его другим. Защита: не кэшировать ответы, где отражаются произвольные заголовки; нормализовать ключ; запрещать подмену `Host` на уровне `server_name`; проверять, что backend не строит ссылки из `X-Forwarded-Host` без валидации.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l6-s3',
                            title: 'Инвалидация кэша',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Кэш устаревает: контент изменился, а кэш отдаёт старое. Три стратегии: TTL (просто и грубо), purge (точечно), версионирование URL (правильно, но требует изменений в приложении).',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'TTL и purge',
                                    code: '# TTL по кодам ответа\nproxy_cache_valid 200 5m;\nproxy_cache_valid 301 1h;\nproxy_cache_valid 404 1m;\n\n# Purge (нужен модуль ngx_cache_purge, обычно собран в nginx-extras)\nlocation ~ /purge(/.*) {\n    allow 127.0.0.1;\n    deny all;\n    proxy_cache_purge api_cache "$scheme://$host$1";\n}',
                                },
                                {
                                    type: 'p',
                                    text: 'Версионирование URL — самый надёжный подход. Вместо `example.com/app.js` — `example.com/app.abc123.js`, где `abc123` — хэш содержимого. Кэш на год (`immutable`), инвалидация — через смену URL. Это стандарт для фронтенда и для API: `GET /users/42?v=5`.',
                                },
                                {
                                    type: 'note',
                                    text: 'Purge — точечная инвалидация, но требует модуля и часто становится вектором атаки (не оставьте /purge открытым). Версионирование URL + длинный TTL — безопаснее и проще. Используйте purge только когда нельзя менять URL.',
                                },
                              {
                                type: 'p',
                                text: 'Инвалидация бывает трёх видов, и выбирать нужно по цене ошибки. **TTL** — самый простой: запись живёт N секунд, потом перечитывается. **Purge** — точечное удаление по ключу, требует модуля `ngx_cache_purge` и закрытого эндпоинта. **Версионирование** — самый надёжный: контент меняет URL (хэш в имени файла, версия в query), старый URL просто перестаёт запрашиваться. Для API компромисс — короткий TTL плюс `proxy_cache_background_update`, чтобы клиент не ждал пересборки.',
                              },
                              {
                                type: 'code',
                                caption: 'Stale-while-revalidate по-nginx-овски',
                                lang: 'nginx',
                                code: 'proxy_cache_valid 200 10m;\nproxy_cache_valid 404 1m;\n\n# Отдаём устаревшее, пока обновляем в фоне\nproxy_cache_background_update on;\nproxy_cache_use_stale updating error timeout http_502 http_503;\nproxy_cache_lock on;\nproxy_cache_lock_age 10s;\nproxy_cache_lock_timeout 10s;\n\n# 304 от backend продлевает жизнь записи\nproxy_cache_revalidate on;',
                              },
                              {
                                type: 'table',
                                caption: 'Стратегии инвалидации',
                                head: ['Стратегия', 'Свежесть', 'Сложность', 'Когда'],
                                rows: [
                                  ['TTL', 'До N секунд устаревших данных', 'Низкая', 'Новости, каталоги, публичные API'],
                                  ['Purge', 'Точная', 'Средняя: модуль + защищённый endpoint', 'Редкие изменения, важная точность'],
                                  ['Версионирование URL', 'Немедленная', 'Требует изменений в приложении', 'Статика, фронтенд, API-версии'],
                                  ['CDN-теги (Surrogate-Key)', 'Точная', 'Зависит от CDN', 'Много объектов, связанных группой'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Purge-эндпоинт — это удалённое управление кэшем, поэтому он должен быть доступен только из localhost или из доверенной сети: `allow 127.0.0.1; deny all;`. Если оставить `/purge/...` открытым, любой сможет обнулять кэш и устраивать cache stampede — тысячи одновременных промахов положат backend быстрее, чем атака на сам сервис.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l6-s4',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Что делает proxy_cache_lock on?',
                                options: [
                                    { id: 'a', text: 'Блокирует доступ к кэшу из админки' },
                                    { id: 'b', text: 'При cache miss только один запрос идёт в backend, остальные ждут результата' },
                                    { id: 'c', text: 'Блокирует запись в кэш на время обновления' },
                                    { id: 'd', text: 'Защищает от cache poisoning' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'Без proxy_cache_lock при cache miss 100 одновременных запросов пойдут в backend — это thundering herd. С lock — первый запрос идёт в backend, остальные ждут его ответа и получают закэшированный результат.',
                            },
                        },
                        {
                            id: 'proxy-l6-s5',
                            title: 'Расставьте порядок обработки запроса с кэшем',
                            type: 'quiz',
                            quiz: {
                                kind: 'sorting',
                                question: 'Расставьте шаги обработки запроса с proxy_cache в правильном порядке.',
                                items: [
                                    'Проверить, есть ли ответ в кэше по ключу',
                                    'При HIT — отдать из кэша, backend не трогать',
                                    'При MISS — пойти в backend',
                                    'Сохранить ответ backend в кэш',
                                    'Отдать ответ клиенту',
                                ],
                                correct: [
                                    'Проверить, есть ли ответ в кэше по ключу',
                                    'При HIT — отдать из кэша, backend не трогать',
                                    'При MISS — пойти в backend',
                                    'Сохранить ответ backend в кэш',
                                    'Отдать ответ клиенту',
                                ],
                                explanation:
                                    'Сначала lookup по cache key. HIT — сразу отдать. MISS — запрос в backend, запись в кэш, отдача клиенту. При proxy_cache_lock на MISS остальные запросы ждут, а не идут в backend параллельно.',
                            },
                        },
                    ],
                },
                {
                    id: 'proxy-l7',
                    title: 'Сжатие: gzip, brotli, zstd',
                    minutes: 15,
                    steps: [
                        {
                            id: 'proxy-l7-s1',
                            title: 'Сравнение алгоритмов',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Сжатие экономит трафик и ускоряет загрузку. Но выбор алгоритма — компромисс между степенью сжатия, скоростью CPU и поддержкой браузеров. В 2025 три реальных кандидата: gzip, brotli, zstd.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Сравнение',
                                    head: ['Алгоритм', 'Сжатие', 'Скорость', 'Поддержка браузеров'],
                                    rows: [
                                        ['gzip', 'Среднее (×3–4 на HTML)', 'Быстрый', 'Все, 100%'],
                                        ['brotli', 'Лучшее (×4–5 на HTML)', 'Медленнее gzip', 'Все современные, ~97%'],
                                        ['zstd', 'Сопоставимо с brotli', 'Быстрее brotli', 'Ограниченная (Chrome 123+)'],
                                    ],
                                },
                                {
                                    type: 'p',
                                    text: 'Практический вывод: **brotli для статики** (сжатие заранее, на этапе сборки — нулевая нагрузка на CPU в рантайме), **gzip для динамики** (быстро, поддержка 100%). zstd пока нишевый, но в 2025 браузеры уже поддерживают — если хотите быть на переднем крае, включайте его третьим.',
                                },
                                {
                                    type: 'note',
                                    text: 'Сжимайте только текстовые типы: HTML, CSS, JS, JSON, SVG, XML. Не сжимайте JPEG, PNG, WebP, MP4, ZIP — они уже сжаты, повторное сжатие **увеличивает** размер и жжёт CPU впустую.',
                                },
                              {
                                type: 'p',
                                text: 'Все три алгоритма — это варианты LZ-сжатия с энтропийным кодированием, но с разными ставками. **gzip (DEFLATE)** ищет повторы в окне 32 КБ и кодирует литералы и длины кодом Хаффмана: быстро, предсказуемо, поддержка 100%. **brotli** использует встроенный статический словарь HTML/CSS/JS-конструкций, большее окно и контекстное моделирование: на тексте даёт на 15–25% меньше байт при том же уровне, но заметно дороже по CPU. **zstd** оптимизирован под скорость: уровень 3 близок к gzip -6 по степени и быстрее при распаковке.',
                              },
                              {
                                type: 'table',
                                caption: 'Порядок величин для 100 КБ HTML (зависит от CPU)',
                                head: ['Алгоритм', 'Уровень', 'Сжатие', 'Время сжатия'],
                                rows: [
                                  ['gzip', '6', '≈ 3.5×', '≈ 2–4 мс'],
                                  ['gzip', '9', '≈ 3.7×', '≈ 8–12 мс'],
                                  ['brotli', '5', '≈ 4.3×', '≈ 5–8 мс'],
                                  ['brotli', '11', '≈ 4.8×', '≈ 80–150 мс'],
                                  ['zstd', '3', '≈ 4.0×', '≈ 1–2 мс'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Отсюда практическая стратегия: brotli -11 и gzip -9 — только для статики на этапе сборки (сжали один раз — отдаём годами), brotli -5 и gzip -6 — для динамики, zstd -3 — если нужна скорость распаковки на слабых клиентах. Степень сжатия влияет и на задержку: сжатие происходит до отправки первого байта тела, поэтому для больших ответов разница в 100 мс реальна.',
                              },
                              {
                                type: 'note',
                                text: 'Клиент сообщает предпочтения через `Accept-Encoding` с q-весами: `br;q=1.0, gzip;q=0.8`. Nginx выбирает по своим правилам (brotli, если модуль включён и клиент его принимает, иначе gzip), но не обязан соблюдать q-веса идеально. Проверяйте реальный ответ: `curl -sI -H "Accept-Encoding: br,gzip" https://example.com | grep -i content-encoding`.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l7-s2',
                            title: 'Настройка gzip и brotli',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'gzip + brotli',
                                    code: 'http {\n    # gzip — динамическое сжатие\n    gzip on;\n    gzip_vary on;\n    gzip_comp_level 6;\n    gzip_min_length 256;\n    gzip_proxied any;\n    gzip_types\n        text/plain\n        text/css\n        text/xml\n        text/javascript\n        application/javascript\n        application/json\n        application/xml\n        application/rss+xml\n        image/svg+xml;\n\n    # brotli — если модуль установлен (nginx-module-brotli, nginx-extras)\n    brotli on;\n    brotli_comp_level 6;\n    brotli_static on;   # отдавать заранее собранные .br файлы\n    brotli_types text/plain text/css application/javascript application/json image/svg+xml;\n}',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`gzip_comp_level 6` — баланс: 1 быстрый, 9 максимальный, но 5–6 — разумный выбор',
                                        '`gzip_min_length 256` — не сжимать мелкие ответы (сжатие 50 байт даёт оверхед)',
                                        '`gzip_vary on` — добавить `Vary: Accept-Encoding` (обязательно для CDN)',
                                        '`brotli_static on` — если есть файлы `.br` рядом с `.js`, отдать сразу их, без сжатия в рантайме',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Brotli в Nginx — не модуль из коробки. Нужен `nginx-module-brotli` (Debian/Ubuntu) или собранный вручную. Проверка: `nginx -V 2>&1 | grep -o with-http_brotli_static`. Если пусто — brotli недоступен, оставьте только gzip.',
                                },
                              {
                                type: 'p',
                                text: '`gzip on` сжимает ответ **на лету**: модуль ставит фильтр, который сжимает тело по мере отдачи и добавляет `Content-Encoding: gzip`. `gzip_static on` работает иначе — ищет рядом с файлом готовый `file.gz` и отдаёт его без сжатия в рантайме. Для статики это идеальный вариант: CPU не тратится, а степень сжатия можно сделать максимальной. Brotli-модуль добавляет `brotli_static` и динамическое `brotli on`; zstd-модуль — аналогично.',
                              },
                              {
                                type: 'code',
                                caption: 'Статика — заранее, динамика — на лету',
                                lang: 'nginx',
                                code: 'http {\n    gzip on;\n    gzip_vary on;\n    gzip_comp_level 6;\n    gzip_min_length 256;\n    gzip_proxied any;\n    gzip_types text/plain text/css application/javascript\n               application/json application/xml image/svg+xml;\n\n    gzip_static on;            # отдавать .gz, если он есть\n    brotli on;                 # если модуль собран\n    brotli_comp_level 5;\n    brotli_static on;          # отдавать .br\n    brotli_types text/css application/javascript application/json\n                 image/svg+xml;\n\n    # В сборке: brotli -q 11 -o app.js.br app.js\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Директивы и их эффект',
                                head: ['Директива', 'Дефолт', 'Эффект'],
                                rows: [
                                  ['gzip_comp_level', '1', '1 — быстро, 9 — мелко и дорого; 6 — баланс'],
                                  ['gzip_min_length', '20', 'Короче — не сжимать (оверхед больше выигрыша)'],
                                  ['gzip_vary', 'off', 'Добавляет Vary: Accept-Encoding — обязательно для CDN'],
                                  ['gzip_proxied', 'off', 'Сжимать ли ответы для проксированных клиентов'],
                                  ['gzip_static', 'off', 'Отдавать предсобранные .gz'],
                                  ['brotli_static', 'off', 'Отдавать предсобранные .br'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Проверить, что модуль вообще есть: `nginx -V 2>&1 | tr \' \' \'\\n\' | grep -E \'brotli|http_v2|http_v3\'`. Если brotli не собран, директивы в конфиге вызовут ошибку «unknown directive» и не дадут Nginx запуститься. Для Ubuntu/Debian обычно нужен пакет `libnginx-mod-http-brotli`, для сборки из исходников — `--add-module=.../ngx_brotli`.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l7-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Стоит ли сжимать JPEG-изображения через gzip?',
                                options: [
                                    { id: 'a', text: 'Да, это сэкономит 30–40% трафика' },
                                    { id: 'b', text: 'Нет, JPEG уже сжат — повторное сжатие увеличит размер и потратит CPU' },
                                    { id: 'c', text: 'Да, но только при gzip_comp_level 9' },
                                    { id: 'd', text: 'Зависит от размера файла' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'JPEG, PNG, WebP, MP4, ZIP — уже сжатые форматы. Повторное gzip-сжатие ничего не уменьшит, а иногда и увеличит размер. Сжимайте только текстовые типы (HTML, CSS, JS, JSON, SVG).',
                            },
                        },
                        {
                            id: 'proxy-l7-s4',
                            title: 'Когда сжатие вредит',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Сжатие — не всегда хорошо. Три типичных случая, когда оно вредит: маленькие ответы, уже сжатые форматы, и высокий comp_level на динамике при высокой нагрузке.',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**Маленькие ответы** (< 256 байт) — overhead заголовков и CPU больше выигрыша',
                                        '**Уже сжатые форматы** (JPEG, PNG, WebP, MP4, ZIP) — сжатие увеличивает размер',
                                        '**Высокий comp_level на динамике** — CPU-bound при пиковой нагрузке',
                                        '**HTTPS + сжатие** — риск BREACH-атаки, если в ответе есть секреты (CSRF-токен)',
                                    ],
                                },
                                {
                                    type: 'p',
                                    text: 'BREACH — атака, при которой злоумышленник угадывает секрет (например, CSRF-токен) по размеру сжатого ответа. Защита: не сжимать ответы с секретами, использовать `gzip_disable` для запросов с куками или разделять статику и API на разные location.',
                                },
                                {
                                    type: 'note',
                                    text: 'Правило: статику сжимайте заранее (на этапе сборки — brotli/gzip pre-compression), динамику — gzip comp_level 6. Не сжимайте API-ответы с Set-Cookie или CSRF-токенами. Мониторьте CPU: если Nginx упирается в CPU — снизьте comp_level.',
                                },
                              {
                                type: 'p',
                                text: 'У сжатия есть цена, и на высоком RPS она становится заметной. gzip -6 перерабатывает порядка десятков мегабайт в секунду на ядро: при 10 Гбит/с трафика это уже несколько ядер, занятых только сжатием. Плюс задержка: тело нельзя отправить, пока не сжата хотя бы часть, поэтому для больших JSON-ответов сжатие добавляет единицы миллисекунд к TTFB. На маленьких ответах оверхед заголовков и самого DEFLATE превышает экономию.',
                              },
                              {
                                type: 'p',
                                text: '**BREACH** — атака на сжатие с секретом в теле. Злоумышленник заставляет жертву отправить запрос с угадываемым параметром, который отражается в ответе рядом с CSRF-токеном; по изменению размера сжатого ответа угадывается секрет. Защита: не сжимать страницы с секретами, рандомизировать токены, разделять статику и аутентифицированные ответы по разным location, отключать сжатие при наличии cookies (`gzip_disable` не для этого, нужен `map` + `gzip off`).',
                              },
                              {
                                type: 'table',
                                caption: 'Когда сжатие не нужно',
                                head: ['Ситуация', 'Решение'],
                                rows: [
                                  ['Ответ < 256 байт', 'gzip_min_length 256'],
                                  ['JPEG/PNG/WebP/MP4/ZIP', 'Не включать эти типы в gzip_types'],
                                  ['Уже сжатый ответ от backend', 'Не сжимать повторно, проверить Content-Encoding'],
                                  ['Ответ с CSRF-токеном и отражением ввода', 'gzip off для этого location'],
                                  ['Пиковая нагрузка, CPU в потолок', 'Снизить comp_level, статику — precompress'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Проверяйте не «включён ли gzip», а «что реально отдаётся». `curl -sI -H "Accept-Encoding: gzip" URL` покажет `Content-Encoding` и `Vary`, а `curl -s -H "Accept-Encoding: gzip" URL | wc -c` — реальный размер. Если `Content-Encoding` есть, но размер не изменился, скорее всего вы сжимаете уже сжатое или backend отдаёт `Content-Encoding` сам.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l7-s5',
                            title: 'Главное',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'list',
                                    items: [
                                        'brotli для статики (сжатие заранее), gzip для динамики.',
                                        'Сжимайте только текстовые типы. Не сжимайте JPEG/PNG/MP4/ZIP.',
                                        'gzip_comp_level 6 — баланс CPU и размера.',
                                        'gzip_vary on — обязательно для корректной работы CDN.',
                                        'BREACH-защита: не сжимайте ответы с секретами.',
                                    ],
                                },
                              {
                                type: 'code',
                                caption: 'Рабочий компромисс для большинства проектов',
                                lang: 'nginx',
                                code: 'http {\n    gzip on;\n    gzip_vary on;\n    gzip_comp_level 6;\n    gzip_min_length 256;\n    gzip_proxied any;\n    gzip_types text/plain text/css text/xml application/javascript\n               application/json application/xml image/svg+xml;\n\n    gzip_static on;\n    brotli_static on;   # если модуль есть и файлы .br собраны\n\n    # динамика с секретами — без сжатия\n    map $sent_http_content_type $no_compress {\n        default 0;\n        ~*text/html 1;\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Проверка после деплоя',
                                head: ['Что проверить', 'Команда', 'Ожидание'],
                                rows: [
                                  ['gzip для HTML', 'curl -sI -H "Accept-Encoding: gzip" URL', 'Content-Encoding: gzip'],
                                  ['brotli для JS', 'curl -sI -H "Accept-Encoding: br" URL', 'Content-Encoding: br'],
                                  ['Vary на месте', 'curl -sI URL | grep -i vary', 'Vary: Accept-Encoding'],
                                  ['Нет сжатия картинок', 'curl -sI -H "Accept-Encoding: gzip" /img.jpg', 'Без Content-Encoding'],
                                  ['Размер до/после', 'curl -s -o /dev/null -w "%{size_download}"', 'Сравнить с несжатым'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Если перед Nginx стоит CDN, `Vary: Accept-Encoding` обязателен: без него CDN может отдать gzip-вариант клиенту, который его не понимает. И наоборот, если CDN уже сжимает, двойное сжатие в Nginx бессмысленно — отключите gzip для ответов с `Via` от CDN или доверьте сжатие одному слою.',
                              },
                              {
                                type: 'note',
                                text: 'Сжатие стоит пересматривать при смене профиля: переход на brotli без precompress может уронить p95, а включение gzip для API с большими JSON — упереть CPU в потолок. Держите `gzip_comp_level` в конфиге явно и меняйте его по метрикам, а не «на глаз».',
                              },
                            ],
                        },
                    ],
                },
                {
                    id: 'proxy-l8',
                    title: 'Rate limiting и защита от нагрузки',
                    minutes: 20,
                    steps: [
                        {
                            id: 'proxy-l8-s1',
                            title: 'limit_req: ограничение скорости запросов',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '`limit_req` ограничивает **скорость** запросов: N запросов в секунду на ключ (IP, пользователь, токен). Работает по алгоритму leaky bucket: запросы «просачиваются» с заданной скоростью, избыточные либо ставятся в очередь (burst), либо отбрасываются (503).',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Rate limit по IP',
                                    code: 'http {\n    # Зона на 10 МБ (~160 000 IP)\n    limit_req_zone $binary_remote_addr zone=perip:10m rate=10r/s;\n\n    server {\n        listen 80;\n        server_name api.example.com;\n\n        location /api/ {\n            limit_req zone=perip burst=20 nodelay;\n            limit_req_status 429;\n            proxy_pass http://backend;\n        }\n    }\n}',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`rate=10r/s` — 10 запросов в секунду на IP',
                                        '`burst=20` — до 20 «лишних» запросов буферизируются',
                                        '`nodelay` — burst-запросы обслуживаются сразу, а не с задержкой',
                                        '`limit_req_status 429` — отдавать 429 (Too Many Requests), а не дефолтный 503',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Без `nodelay` burst-запросы **задерживаются** (throttling), а не отбрасываются: клиент получает ответ медленнее, но не 429. Это правильно для API, которые не хотят резких обрывов. С `nodelay` — резче, но пики не тормозят. Выбор зависит от UX.',
                                },
                              {
                                type: 'p',
                                text: '`limit_req` реализует leaky bucket: у каждого ключа есть счётчик, который «протекает» со скоростью `rate`, а `burst` задаёт размер очереди. При `rate=10r/s` и `burst=20` устойчиво проходит 10 запросов в секунду, а всплеск до 20 сверх этого либо ставится в очередь, либо (с `nodelay`) обслуживается сразу. Запросы сверх `rate + burst` получают `limit_req_status` — по умолчанию 503, для API принято ставить 429.',
                              },
                              {
                                type: 'code',
                                caption: 'Две зоны и безопасный режим проверки',
                                lang: 'nginx',
                                code: 'http {\n    limit_req_zone $binary_remote_addr zone=perip:10m rate=10r/s;\n    limit_req_zone $server_name        zone=perserver:1m rate=1000r/s;\n\n    limit_req_status 429;\n    limit_req_log_level warn;\n\n    server {\n        location /api/ {\n            limit_req zone=perip burst=20 nodelay;\n            limit_req zone=perserver burst=100;\n            limit_req_dry_run on;      # только считать, не блокировать\n            proxy_pass http://api;\n        }\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Параметры limit_req',
                                head: ['Параметр', 'Смысл', 'Типичное значение'],
                                rows: [
                                  ['rate', 'Скорость утечки: r/s или r/m', '10r/s для API, 5r/m для логина'],
                                  ['burst', 'Размер очереди сверх rate', '10–20% от пикового RPS'],
                                  ['nodelay', 'Не задерживать burst, сразу отдавать', 'Для API без интерактива'],
                                  ['delay=N', 'Задерживать только часть burst', 'Компромисс для UX'],
                                  ['limit_req_status', 'Код отказа', '429'],
                                  ['limit_req_dry_run', 'Считать, но не блокировать', 'Первый этап внедрения'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Память зоны считается просто: на 64-битной системе одно состояние — 64 байта, поэтому 10 МБ ≈ 160 тысяч ключей. Если ключ — `$binary_remote_addr` и клиентов больше, зона переполнится и старые записи начнут вытесняться, а лимиты — «мигать». Для больших сетей ключом лучше брать подсеть (`geo` + `map`) или токен API, а не IP.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l8-s2',
                            title: 'limit_conn: ограничение соединений',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '`limit_req` ограничивает **скорость** запросов, а `limit_conn` — **количество одновременных соединений**. Это разные оси. Rate limit защищает от брутфорса и флуда запросами. Connection limit — от «медленных» клиентов, которые держат открытые соединения и не отдают данные (slow loris).',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'limit_conn + таймауты',
                                    code: 'http {\n    limit_conn_zone $binary_remote_addr zone=conn_perip:10m;\n\n    server {\n        listen 80;\n\n        location /download/ {\n            limit_conn conn_perip 10;\n            limit_conn_status 429;\n\n            client_body_timeout 10s;\n            client_header_timeout 10s;\n            send_timeout 10s;\n\n            proxy_pass http://files_backend;\n        }\n    }\n}',
                                },
                                {
                                    type: 'p',
                                    text: 'Таймауты критичны. Дефолтный `client_header_timeout` в Nginx — 60 секунд. Slow loris-атака: открыть 10 000 соединений и отправлять по байту в минуту. Nginx держит 10 000 worker-слотов занятыми. Решение: `client_header_timeout 10s`, `client_body_timeout 10s`, `send_timeout 10s` — все медленные клиенты отваливаются за 10 секунд.',
                                },
                                {
                                    type: 'note',
                                    text: 'Правило: rate limit для скорости запросов, connection limit для одновременных соединений. Оба нужны. Плюс таймауты 10s — базовая защита от slow loris и медленных клиентов.',
                                },
                              {
                                type: 'p',
                                text: '`limit_conn` считает не скорость, а одновременные соединения: у каждого ключа — счётчик активных соединений, и при превышении лимита новые получают отказ. Это защита от slow loris, от скачиваний в сотню потоков и от клиентов, которые открыли соединение и молчат. Rate limit такое не ловит: один запрос в минуту, но десять тысяч открытых сокетов — это `limit_conn`, а не `limit_req`.',
                              },
                              {
                                type: 'code',
                                caption: 'Лимит соединений плюс жёсткие таймауты',
                                lang: 'nginx',
                                code: 'http {\n    limit_conn_zone $binary_remote_addr zone=conn_perip:10m;\n    limit_conn_status 429;\n    limit_conn_log_level warn;\n\n    server {\n        client_header_timeout 10s;\n        client_body_timeout   10s;\n        send_timeout          10s;\n        keepalive_timeout     30s;\n        reset_timedout_connection on;\n\n        location /download/ {\n            limit_conn conn_perip 10;\n            limit_conn_dry_run on;\n            proxy_pass http://files_backend;\n        }\n    }\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Таймауты, которые закрывают медленных клиентов',
                                head: ['Директива', 'Дефолт', 'Что ограничивает'],
                                rows: [
                                  ['client_header_timeout', '60s', 'Время на присылку заголовков'],
                                  ['client_body_timeout', '60s', 'Пауза между чтениями тела'],
                                  ['send_timeout', '60s', 'Пауза при отправке ответа клиенту'],
                                  ['keepalive_timeout', '75s', 'Idle-соединение после ответа'],
                                  ['lingering_close', 'on', 'Дочитывание остатка перед закрытием'],
                                ],
                              },
                              {
                                type: 'note',
                                text: '`limit_conn` не спасёт от распределённого L4-флуда: если соединения открывают тысячи разных IP, лимит на IP не срабатывает. Здесь нужны сетевые средства (SYN cookies, anti-DDoS у провайдера) и лимит на уровне `worker_connections`. И помните: `limit_conn` учитывает соединения, а HTTP/2 мультиплексирует сотни запросов в одном — для HTTP/2 важнее `limit_req` и `http2_max_concurrent_streams`.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l8-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Чем limit_req отличается от limit_conn?',
                                options: [
                                    { id: 'a', text: 'limit_req медленнее, limit_conn быстрее' },
                                    { id: 'b', text: 'limit_req ограничивает скорость запросов, limit_conn — количество одновременных соединений' },
                                    { id: 'c', text: 'Это одно и то же, разные названия' },
                                    { id: 'd', text: 'limit_conn работает только с HTTPS' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'Это разные оси. limit_req — про частоту запросов (rate), защищает от брутфорса и флуда. limit_conn — про одновременные соединения, защищает от slow loris и удержания ресурсов.',
                            },
                        },
                        {
                            id: 'proxy-l8-s4',
                            title: 'Практика: защита логина от брутфорса',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Типичный сценарий — страница логина. Бот пробует 10 000 паролей в минуту. Rate limit здесь должен быть **жёстче**, чем на обычных API: 5 попыток в минуту на IP + отдельно на username (чтобы не сломать офис за NAT).',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Многоуровневая защита',
                                    code: 'http {\n    limit_req_zone $binary_remote_addr zone=login_ip:10m rate=5r/m;\n    limit_req_zone $http_x_forwarded_for zone=login_xff:10m rate=20r/m;\n\n    server {\n        location = /api/login {\n            # 5 попыток в минуту на IP\n            limit_req zone=login_ip burst=3 nodelay;\n            # 20 в минуту на X-Forwarded-For (учитывая CDN)\n            limit_req zone=login_xff burst=5 nodelay;\n            limit_req_status 429;\n\n            # Медленные клиенты — не более 10 секунд\n            client_body_timeout 10s;\n\n            proxy_pass http://auth_backend;\n        }\n    }\n}',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        'Rate 5r/m на IP — 5 попыток в минуту, брутфорс становится неэффективным',
                                        'burst=3 — разрешить небольшой всплеск (человек ошибся 2–3 раза)',
                                        'Отдельная зона по X-Forwarded-For — учитывать CDN (за прокси все IP одинаковые)',
                                        'Таймаут body — медленные попытки отваливаются',
                                        'Мониторинг: алерт на 429 с /api/login — попытка брутфорса',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Rate limit — первая линия, но не единственная. Дополнительно: CAPTCHA после N неудач, account lockout на бэкенде, мониторинг 429, 2FA. Rate limit защищает от простого брутфорса, но не от распределённой атаки с ботнета — там нужна CAPTCHA или WAF с поведенческим анализом.',
                                },
                              {
                                type: 'p',
                                text: 'Защита логина строится слоями, и Nginx — только первый. Сам по себе rate limit по IP обходится ботнетом, а слишком жёсткий ломает офис за одним NAT. Поэтому лимит на IP делают щедрым (10–20 в минуту), отдельный жёсткий — на пару «IP + логин» (если логин доступен в query, его можно взять через `map`/`$arg_*`; тело POST Nginx без Lua не разбирает), а окончательное решение принимает приложение: блокировка аккаунта после N неудач, CAPTCHA, уведомление пользователю.',
                              },
                              {
                                type: 'code',
                                caption: 'Whitelist, geo и отдельный лимит для логина',
                                lang: 'nginx',
                                code: 'geo $limited {\n    default        1;\n    10.0.0.0/8     0;      # внутренние сервисы\n    192.168.0.0/16 0;\n}\n\nmap $limited $login_key {\n    1 $binary_remote_addr;\n    0 "";                  # пустой ключ = не лимитировать\n}\n\nlimit_req_zone $login_key zone=login:10m rate=5r/m;\n\nlocation = /api/login {\n    limit_req zone=login burst=3 nodelay;\n    limit_req_status 429;\n    add_header Retry-After 60 always;\n    proxy_pass http://auth_backend;\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Угроза → контроль',
                                head: ['Атака', 'Контроль в Nginx', 'Что добавить в приложении'],
                                rows: [
                                  ['Перебор с одного IP', 'limit_req 5r/m', 'Lockout после 10 неудач'],
                                  ['Распределённый перебор', 'limit_req + WAF', 'CAPTCHA, device fingerprint'],
                                  ['Credential stuffing', 'rate limit + 429', 'Проверка утечек паролей, 2FA'],
                                  ['Медленный POST логина', 'client_body_timeout 10s', '—'],
                                  ['Спам регистраций', 'limit_req + geo', 'Email-верификация'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Возвращайте 429, а не 503: это семантически верный код «слишком много запросов», и клиенты/библиотеки умеют его ретраить с задержкой. Добавьте `Retry-After` — честный сигнал, через сколько повторить. И обязательно логируйте отказы отдельным `log_format` с `$limit_req_status`: без этого вы не отличите атаку от собственного бага, который шлёт запросы в цикле.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l8-s5',
                            title: 'Сопоставьте директиву и защиту',
                            type: 'quiz',
                            quiz: {
                                kind: 'matching',
                                question: 'Сопоставьте директиву и от чего она защищает.',
                                pairs: [
                                    { left: 'limit_req', right: 'Слишком частые запросы (брутфорс, флуд)' },
                                    { left: 'limit_conn', right: 'Слишком много одновременных соединений' },
                                    { left: 'client_header_timeout', right: 'Slow loris и медленные клиенты' },
                                    { left: 'client_max_body_size', right: 'Слишком большие тела запросов' },
                                ],
                                explanation:
                                    'limit_req — скорость. limit_conn — соединения. Таймауты — медленные клиенты. client_max_body_size — размер body (защита от переполнения диска или памяти). Все четыре — базовый набор защиты Nginx.',
                            },
                        },
                    ],
                },
                {
                    id: 'proxy-l13',
                    title: 'WAF и ModSecurity: защита от OWASP Top 10',
                    minutes: 20,
                    steps: [
                        {
                            id: 'proxy-l13-s1',
                            title: 'Что такое WAF и зачем он нужен',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '**WAF** (Web Application Firewall) — это фильтр HTTP-трафика на уровне приложения. Он смотрит не на IP и порты (как сетевой firewall), а на **содержимое запросов**: SQL в параметрах, XSS-скрипты в формах, path traversal в URL, подозрительные User-Agent. Задача WAF — заблокировать атаку до того, как она дойдёт до backend.',
                                },
                                {
                                    type: 'p',
                                    text: 'Зачем это нужно, если backend сам умеет валидировать вход? Потому что валидация — это **распределённая ответственность**: 20 микросервисов, каждый со своими правилами, и где-то обязательно забудут экранировать кавычку. WAF — единая точка проверки: одно правило защищает все сервисы сразу. Плюс WAF ловит атаки, которые вообще не должны доходить до кода: сканеры уязвимостей, эксплойты известных CVE, автоматические боты.',
                                },
                                {
                                    type: 'p',
                                    text: '**OWASP Top 10** — список самых критичных рисков веб-приложений. WAF с правилами OWASP Core Rule Set (CRS) закрывает большую их часть: SQL Injection, XSS, Path Traversal, Remote Code Execution, Local File Inclusion. Это не «серебряная пуля» — CRS не заменит исправление кода, но как дополнительный слой защиты работает.',
                                },
                                {
                                    type: 'note',
                                    text: 'WAF — это **не** замена валидации в коде, а дополнительный слой. Классическая метафора: кодовые проверки — это замок на двери, WAF — охранник на входе. Если замок сломан, охранник может не успеть. Но без охранника дверь совсем беззащитна от автоматических атак.',
                                },
                              {
                                type: 'p',
                                text: 'WAF бывают двух моделей. **Негативная** (blacklist) — сигнатуры известных атак: CRS, коммерческие наборы, облачные правила. Она ловит то, что уже описано, и почти не мешает легитимному трафику, но пропускает новые техники. **Позитивная** (whitelist) — разрешён только заранее описанный формат запросов: схема API, допустимые параметры, типы. Она строже, но требует описания контракта и болезненна для legacy. На практике используют гибрид: CRS как базовый слой плюс схемы для критичных эндпоинтов.',
                              },
                              {
                                type: 'table',
                                caption: 'OWASP Top 10 2021 и покрытие WAF',
                                head: ['Категория', 'Ловит ли WAF', 'Комментарий'],
                                rows: [
                                  ['A01 Broken Access Control', 'Нет', 'IDOR и обход прав — только в коде'],
                                  ['A02 Cryptographic Failures', 'Частично', 'Проверка TLS-заголовков, не логики'],
                                  ['A03 Injection (SQLi, XSS)', 'Да', 'Сигнатуры CRS 942xxx/941xxx'],
                                  ['A04 Insecure Design', 'Нет', 'Архитектурная проблема'],
                                  ['A05 Security Misconfiguration', 'Частично', 'Заголовки, методы, листинг'],
                                  ['A07 Auth Failures', 'Частично', 'Брутфорс — rate limit, не логика'],
                                  ['A10 SSRF', 'Частично', 'Сигнатуры URL, но не все сценарии'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Место WAF в архитектуре тоже влияет на результат. На edge (перед всеми сервисами) он видит весь трафик и защищает всё сразу, но добавляет задержку и требует ресурсов. В sidecar (рядом с каждым pod-ом) — ближе к приложению, но дороже по памяти и сложнее в эксплуатации. Облачный WAF снимает эксплуатацию, но вы теряете контроль над правилами и отдаёте трафик третьей стороне. По задержке ориентируйтесь на 1–5 мс на запрос при включённых правилах CRS: если больше, проверьте, не включена ли проверка тел ответов и не поднят ли лимит тела до мегабайт.',
                              },
                              {
                                type: 'note',
                                text: 'WAF не должен быть единственной защитой и не должен быть «включён и забыт». Правила устаревают, ложные срабатывания накапливаются, а обходы появляются быстрее, чем обновления. Рабочая схема: WAF в режиме DetectionOnly на старте, еженедельный разбор аудит-лога, точечные исключения, регулярное обновление CRS и отдельный мониторинг доли блокировок.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l13-s2',
                            title: 'ModSecurity: как это работает',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '**ModSecurity** — самый популярный open-source WAF-движок. Изначально модуль Apache, теперь работает и с Nginx (через `libmodsecurity`). Правила пишутся на собственном языке SecLang: проверка переменной (например, `ARGS:username`), регулярное выражение, действие (deny, allow, log).',
                                },
                                {
                                    type: 'p',
                                    text: 'Модуль работает в **фазах** обработки запроса. Фаза 1 — заголовки запроса, фаза 2 — тело запроса, фаза 3 — заголовки ответа, фаза 4 — тело ответа, фаза 5 — логирование. Правила привязываются к фазам: например, проверка тела POST — в фазе 2, проверка ответа на утечку данных — в фазе 4.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Базовая конфигурация ModSecurity в Nginx',
                                    code: 'server {\n    listen 443 ssl;\n    server_name example.com;\n\n    modsecurity on;\n    modsecurity_rules_file /etc/nginx/modsec/main.conf;\n\n    location / {\n        proxy_pass http://backend;\n    }\n}\n\n# /etc/nginx/modsec/main.conf\n# Include the ModSecurity configuration\nInclude /etc/nginx/modsec/modsecurity.conf\n\n# Include the OWASP Core Rule Set\nInclude /etc/nginx/modsec/coreruleset/crs-setup.conf\nInclude /etc/nginx/modsec/coreruleset/rules/*.conf',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`modsecurity on` — включить модуль в server/location',
                                        '`modsecurity_rules_file` — путь к конфигу',
                                        '`SecRuleEngine On` в `modsecurity.conf` — режим блокировки',
                                        '`SecRuleEngine DetectionOnly` — только логировать, не блокировать (для отладки)',
                                        'OWASP CRS — набор из 200+ правил, покрывает OWASP Top 10',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Начинайте с `DetectionOnly`. CRS агрессивен и на реальном трафике часто даёт false positives. Первые 1–2 недели — только логи, без блокировок. Потом смотрите логи и точечно отключаете правила, которые ломают ваши легитимные запросы.',
                                },
                              {
                                type: 'p',
                                text: 'Архитектурно ModSecurity для Nginx — это связка «модуль-коннектор + libmodsecurity». Коннектор перехватывает фазы обработки запроса и передаёт данные движку, движок применяет правила и возвращает решение. Правило SecRule состоит из трёх частей: **переменная** (что проверяем), **оператор** (как проверяем) и **действия** (что делаем). Преобразования `t:` применяются до оператора и позволяют ловить обходы через кодирование.\n\nТело запроса — самая дорогая часть: чтобы проверить POST, его нужно прочитать и разобрать, а для загрузок — не съесть память. Поэтому в конфиге задают `SecRequestBodyLimit` (жёсткий предел), `SecRequestBodyInMemoryLimit` (сколько держать в RAM, остальное — на диск) и `SecRequestBodyNoFilesLimit` (лимит без файлов). Если лимит превышен, ModSecurity вернёт 413 ещё до backend.',
                              },
                              {
                                type: 'code',
                                caption: 'Анатомия правила SecRule',
                                lang: 'nginx',
                                code: '# Переменная  Оператор        Действия\nSecRule ARGS:username "@rx ^[a-z0-9_]{3,32}$" \\\n  "id:1001,phase:2,deny,status:403,log,\\\n   msg:\'Invalid username format\',\\\n   t:urlDecodeUni,t:lowercase"\n\n# Проверка заголовка ответа\nSecRule RESPONSE_HEADERS:Server "@rx nginx/[0-9]" \\\n  "id:1002,phase:3,pass,log,msg:\'Server version leak\'"',
                              },
                              {
                                type: 'table',
                                caption: 'Коллекции и фазы ModSecurity',
                                head: ['Коллекция / фаза', 'Что содержит'],
                                rows: [
                                  ['ARGS, ARGS_GET, ARGS_POST', 'Параметры запроса'],
                                  ['REQUEST_HEADERS, REQUEST_COOKIES', 'Заголовки и cookies'],
                                  ['REQUEST_BODY, FILES', 'Тело и загруженные файлы'],
                                  ['RESPONSE_HEADERS, RESPONSE_BODY', 'Ответ backend'],
                                  ['TX, IP, GEO', 'Переменные транзакции и контекст'],
                                  ['Фаза 1 / 2', 'Заголовки / тело запроса'],
                                  ['Фаза 3 / 4', 'Заголовки / тело ответа'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Для Nginx модуль собирается отдельно: `libmodsecurity3` плюс `nginx-module-modsecurity` (в Debian/Ubuntu — `libnginx-mod-http-modsecurity`). Проверка: `nginx -V 2>&1 | grep modsecurity`. Без модуля директивы `modsecurity` в конфиге вызовут ошибку и Nginx не запустится — это частая проблема при переходе на новый образ.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l13-s3',
                            title: 'DetectionOnly vs On',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'С какого режима ModSecurity безопасно начинать в продакшене?',
                                options: [
                                    { id: 'a', text: 'Сразу On — защиты много не бывает' },
                                    { id: 'b', text: 'DetectionOnly — только логировать, чтобы собрать ложные срабатывания' },
                                    { id: 'c', text: 'Off — чтобы не тормозило' },
                                    { id: 'd', text: 'DetectionOnly на 5 минут, потом сразу On' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'CRS на реальном трафике почти всегда даёт false positives — например, на легитимных SQL-запросах в админке или на поле «комментарий», где есть что-то похожее на атаку. Сразу On = сломанные бизнес-процессы. DetectionOnly позволяет собрать реальные срабатывания за 1–2 недели и потом точечно отключить лишние правила.',
                            },
                        },
                        {
                            id: 'proxy-l13-s4',
                            title: 'False positives и тюнинг CRS',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Главная боль ModSecurity — **ложные срабатывания**. CRS использует **anomaly scoring**: каждое правило даёт запросу «очки», если сумма превышает порог — запрос блокируется. Одно правило редко блокирует — обычно это комбинация нескольких подозрительных признаков. Поэтому «отключить правило X» часто правильнее, чем «отключить всю проверку».',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Полезные настройки для тюнинга',
                                    code: '# /etc/nginx/modsec/modsecurity.conf\n\nSecRuleEngine DetectionOnly\n\n# Порог аномалии (по умолчанию 5 для запроса, 4 для ответа)\nSecAction "id:900110,phase:1,pass,t:none,nolog,setvar:tx.inbound_anomaly_score_threshold=5"\n\n# Отключить конкретное правило для конкретного URL\nSecRule REQUEST_URI "@beginsWith /api/admin" \\\n    "id:1001,phase:1,pass,nolog,ctl:ruleRemoveById=942100"\n\n# Белый список IP (внутренние сервисы, мониторинг)\nSecRule REMOTE_ADDR "@ipMatch 10.0.0.0/8,192.168.0.0/16" \\\n    "id:1002,phase:1,pass,nolog,ctl:ruleEngine=Off"',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`ctl:ruleRemoveById=NNNN` — отключить одно правило для конкретного URL',
                                        '`ctl:ruleEngine=Off` — полностью отключить WAF для IP из белого списка',
                                        '`inbound_anomaly_score_threshold` — порог блокировки (осторожно: снижение = больше false positives)',
                                        '`SecAuditLog` — включить аудит-лог: там видно, какие правила сработали',
                                        '`SecDebugLog` — временно, для отладки конкретного запроса',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Не отключайте CRS полностью «потому что мешает». Правильный путь: DetectionOnly → собираем срабатывания → смотрим аудит-лог → точечно отключаем проблемные правила для конкретных URL/IP. Каждое отключение — задокументировано и обосновано.',
                                },
                              {
                                type: 'p',
                                text: 'CRS считает не «правило сработало — блокируй», а сумму очков. Критичное срабатывание даёт 5, ошибка — 4, предупреждение — 3, замечание — 2. Запрос блокируется, когда сумма превышает порог (`inbound_anomaly_score_threshold`, по умолчанию 5). Порог можно поднять — но это ослабит защиту; правильнее убирать ложные срабатывания точечно. Уровень паранойи (`paranoia_level`) от 1 до 4 добавляет правила: PL1 — минимум ложных, PL4 — максимум защиты и шума.',
                              },
                              {
                                type: 'code',
                                caption: 'Исключения по правилу, параметру и URL',
                                lang: 'nginx',
                                code: '# Не проверять конкретный параметр конкретным правилом\nSecRuleUpdateTargetById 942100 "!ARGS:xml_payload"\n\n# Отключить правило для целого URL\nSecRule REQUEST_URI "@beginsWith /api/legacy" \\\n  "id:2001,phase:1,pass,nolog,ctl:ruleRemoveById=942100"\n\n# Поднять порог для API с богатым JSON\nSecAction "id:2002,phase:1,pass,nolog,\\\n  setvar:tx.inbound_anomaly_score_threshold=10"\n\n# Временно: только логирование\nSecRuleEngine DetectionOnly',
                              },
                              {
                                type: 'table',
                                caption: 'Приёмы тюнинга и их риск',
                                head: ['Приём', 'Что делает', 'Риск'],
                                rows: [
                                  ['ruleRemoveById', 'Отключает правило целиком', 'Дыра во всей защите'],
                                  ['ruleRemoveTargetById', 'Убирает один параметр из проверки', 'Локально и точно'],
                                  ['Поднять threshold', 'Меньше блокировок', 'Пропускает комбинации атак'],
                                  ['Понизить paranoia_level', 'Меньше правил', 'Теряет часть детекта'],
                                  ['Whitelist IP', 'Внутренние сервисы вне проверки', 'Компрометация внутри сети'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Аудит-лог — основной инструмент. Включите `SecAuditLogFormat JSON` и `SecAuditLogParts ABIJDEFHZ`, чтобы видеть тело запроса и сработавшие правила с ID. Разбирайте не «все блокировки», а топ-10 правил по частоте: обычно 2–3 правила дают 90% ложных срабатываний, и точечная настройка этих правил решает почти всё.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l13-s5',
                            title: 'Сопоставьте режим и когда его использовать',
                            type: 'quiz',
                            quiz: {
                                kind: 'matching',
                                question: 'Сопоставьте режим/настройку и типичный сценарий использования.',
                                pairs: [
                                    { left: 'SecRuleEngine DetectionOnly', right: 'Первые 1–2 недели в проде, сбор ложных срабатываний' },
                                    { left: 'SecRuleEngine On', right: 'После тюнинга, боевой режим блокировки' },
                                    { left: 'ctl:ruleRemoveById', right: 'Точечно отключить одно правило для конкретного URL' },
                                    { left: 'ctl:ruleEngine=Off', right: 'Полный обход WAF для IP из белого списка (внутренние сервисы)' },
                                ],
                                explanation:
                                    'DetectionOnly → сбор данных. On → боевой режим. ruleRemoveById → точечное отключение. ruleEngine=Off → обход для IP из белого списка. Классический путь: DetectionOnly на 1–2 недели, тюнинг, потом On.',
                            },
                        },
                        {
                            id: 'proxy-l13-s6',
                            title: 'Главное',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'list',
                                    items: [
                                        'WAF — дополнительный слой, не замена валидации в коде.',
                                        'ModSecurity + OWASP CRS — стандартный набор.',
                                        'Начинайте с DetectionOnly, потом On.',
                                        'Аудит-лог — ваш главный инструмент тюнинга.',
                                        'Точечно отключайте правила, не выключайте CRS целиком.',
                                        'Whitelist внутренних IP — обязательная практика.',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'WAF не защищает от бизнес-логических атак (например, IDOR — когда подставляют чужой order_id). Это не его задача. WAF ловит инъекции, XSS, сканеры. От логических дыр — только ревью кода и тесты.',
                                },
                              {
                                type: 'table',
                                caption: 'План внедрения WAF',
                                head: ['Этап', 'Длительность', 'Действия', 'Критерий перехода'],
                                rows: [
                                  ['1. Наблюдение', '1–2 недели', 'SecRuleEngine DetectionOnly, сбор аудит-лога', 'Понятен топ ложных срабатываний'],
                                  ['2. Тюнинг', '1 неделя', 'Исключения по правилам и параметрам', 'Ложные < 0.1% запросов'],
                                  ['3. Блокировка', 'Постепенно', 'On для критичных URL, затем для всех', 'Нет роста 403 на легитимном трафике'],
                                  ['4. Эксплуатация', 'Постоянно', 'Обновление CRS, ревью исключений, алерты', 'Правила актуальны, инцидентов нет'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Метрики, за которыми стоит следить: доля заблокированных запросов, топ правил по срабатываниям, задержка на запрос (обычно +1–5 мс), количество 403 на легитимных пользователях. Резкий рост блокировок после обновления CRS — нормальная ситуация: новые правила ловят то, что раньше проходило, и часть этого — ваши же интеграции.',
                              },
                              {
                                type: 'note',
                                text: 'WAF не отменяет безопасную разработку: параметризованные запросы, экранирование вывода, проверку прав на каждом объекте. Он снижает ущерб от ошибок и выигрывает время на исправление, но не заменяет ни ревью кода, ни тесты на безопасность, ни управление зависимостями.',
                              },
                              {
                                type: 'p',
                                text: 'Если своих ресурсов на эксплуатацию нет, облачный WAF (Cloudflare, AWS WAF, Imperva) снимет обновление правил и ёмкость, но потребует доверия к провайдеру и аккуратной настройки исключений. Для небольшого проекта это часто разумнее, чем держать ModSecurity с CRS и дежурить по ложным срабатываниям.',
                              },
                            ],
                        },
                    ],
                },
            ],
        },

        // ═════════════════════════════════════════════════════════════════════
        // Модуль 4. Балансировка и Envoy
        // ═════════════════════════════════════════════════════════════════════
        {
            id: 'proxy-m4',
            title: 'Балансировка и Envoy',
            lessons: [
                {
                    id: 'proxy-l9',
                    title: 'Балансировка в Nginx',
                    minutes: 20,
                    steps: [
                        {
                            id: 'proxy-l9-s1',
                            title: 'upstream и методы балансировки',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: '`upstream` — блок, описывающий пул backend-серверов. Nginx распределяет запросы между ними по выбранному алгоритму. По умолчанию — round-robin (по кругу).',
                                },
                                {
                                    type: 'table',
                                    caption: 'Методы балансировки',
                                    head: ['Метод', 'Алгоритм', 'Когда'],
                                    rows: [
                                        ['round-robin', 'По кругу, с учётом weight', 'Одинаковые backend, stateless API'],
                                        ['least_conn', 'Туда, где меньше соединений', 'Разная длительность запросов'],
                                        ['ip_hash', 'По хэшу IP клиента', 'Sticky-сессии без cookie'],
                                        ['hash $key', 'По произвольному ключу', 'Консистентность по пользователю'],
                                        ['random two', 'Два случайных, потом лучший из двух', 'Большие пулы, power-of-two-choices'],
                                    ],
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'upstream с разными методами',
                                    code: 'upstream api_backend {\n    least_conn;\n    server 10.0.1.10:8080 weight=3 max_fails=3 fail_timeout=30s;\n    server 10.0.1.11:8080 weight=1;\n    server 10.0.1.12:8080 backup;\n    keepalive 32;\n}',
                                },
                                {
                                    type: 'note',
                                    text: '`weight=3` — сервер получит в 3 раза больше запросов (если железо в 3 раза мощнее). `backup` — включается, только если основные упали. `keepalive 32` — держать 32 idle-соединения к каждому backend, чтобы не открывать TCP каждый раз.',
                                },
                              {
                                type: 'p',
                                text: 'Round robin в Nginx — не наивный «по кругу», а smooth weighted round-robin: при весах 3:1:1 запросы распределяются как A, A, B, A, C, а не A, A, A, B, C. Такой алгоритм не создаёт всплесков на «тяжёлый» сервер и используется по умолчанию. `least_conn` выбирает сервер с минимумом активных соединений (с учётом веса), что лучше при разной длительности запросов. `ip_hash` даёт привязку по IP, `hash $key consistent` — по произвольному ключу на кольце.',
                              },
                              {
                                type: 'code',
                                caption: 'Upstream с зоной, лимитами и keepalive',
                                lang: 'nginx',
                                code: 'upstream api {\n    zone api_zone 64k;            # состояние в shared memory\n    least_conn;\n\n    server 10.0.1.10:8080 weight=3 max_conns=200 max_fails=3 fail_timeout=30s;\n    server 10.0.1.11:8080 weight=2 max_conns=200;\n    server 10.0.1.12:8080 backup;\n\n    keepalive 64;                 # idle-соединений на worker\n    keepalive_requests 1000;\n    keepalive_timeout 60s;\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Методы и их особенности',
                                head: ['Метод', 'Сложность', 'Когда выбирать', 'Подвох'],
                                rows: [
                                  ['round-robin', 'O(1)', 'Одинаковые stateless-сервисы', 'Не учитывает загрузку'],
                                  ['least_conn', 'O(n) на пул', 'Разная длительность запросов', 'Не видит «медленных», но живых'],
                                  ['ip_hash', 'O(1)', 'Sticky без cookie', 'Ломается за NAT и на мобильных IP'],
                                  ['hash consistent', 'O(log n)', 'Кэш-локальность, sticky', 'При падении узла ключи переезжают'],
                                  ['random two', 'O(1)', 'Большие пулы', 'Нужно понимать power-of-two-choices'],
                                ],
                              },
                              {
                                type: 'note',
                                text: '`keepalive` в upstream — одна из самых недооценённых директив. Без неё каждый запрос к backend открывает новое TCP-соединение (а с TLS — ещё и хендшейк), и p95 latency растёт на единицы миллисекунд. Обязательные спутники: `proxy_http_version 1.1` и `proxy_set_header Connection ""`. Число в `keepalive` — это idle-соединения на worker, а не общий лимит.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l9-s2',
                            title: 'Health checks',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Nginx OSS умеет **пассивные** health checks: если backend вернул ошибку N раз подряд — Nginx временно перестаёт в него ходить (`max_fails`, `fail_timeout`). **Активные** health checks (регулярный GET /health) — только в Nginx Plus (коммерческий).',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Пассивный health check',
                                    code: 'upstream api_backend {\n    server 10.0.1.10:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.1.11:8080 max_fails=3 fail_timeout=30s;\n}\n\nserver {\n    location /api/ {\n        proxy_pass http://api_backend;\n        proxy_next_upstream error timeout http_502 http_503 http_504;\n        proxy_next_upstream_tries 2;\n        proxy_next_upstream_timeout 5s;\n    }\n}',
                                },
                                {
                                    type: 'p',
                                    text: '`max_fails=3 fail_timeout=30s` — если 3 раза подряд ошибка, 30 секунд не ходить. `proxy_next_upstream` — при ошибке попробовать другой сервер в upstream. `proxy_next_upstream_tries 2` — не более 2 попыток (защита от бесконечного retry по всем серверам).',
                                },
                                {
                                    type: 'note',
                                    text: 'Активные health checks — только в Nginx Plus. В OSS используйте `proxy_next_upstream` + мониторинг: если backend стабильно падает, passive check быстро его выведет из пула. Для активных проверок — Envoy (там они из коробки) или HAProxy.',
                                },
                              {
                                type: 'p',
                                text: 'Пассивный health check в Nginx считает не «неудачные запросы вообще», а только те, что перечислены в `proxy_next_upstream`. По умолчанию это `error` и `timeout`: соединение не открылось или истекло время. Ответ 502/503/504 **не** считается отказом, пока вы явно не добавите их в список. `max_fails` задаёт число отказов в пределах `fail_timeout`, после чего сервер исключается на это же время. Тонкость: `fail_timeout` — это одновременно окно подсчёта отказов и время исключения; после его истечения сервер получает один пробный запрос, и только успех возвращает его в ротацию.',
                              },
                              {
                                type: 'code',
                                caption: 'Корректная настройка пассивных проверок',
                                lang: 'nginx',
                                code: 'upstream api {\n    server 10.0.1.10:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.1.11:8080 max_fails=3 fail_timeout=30s;\n}\n\nlocation /api/ {\n    proxy_pass http://api;\n\n    # что считать отказом\n    proxy_next_upstream error timeout http_502 http_503 http_504;\n    proxy_next_upstream_tries   2;\n    proxy_next_upstream_timeout 5s;\n\n    # POST не повторяем, если тело уже ушло\n    proxy_next_upstream non_idempotent off;\n}',
                              },
                              {
                                type: 'table',
                                caption: 'Возможности health checks',
                                head: ['Возможность', 'Nginx OSS', 'Nginx Plus', 'Envoy'],
                                rows: [
                                  ['Пассивная проверка', 'Да', 'Да', 'Да (outlier detection)'],
                                  ['Активный HTTP-пробинг', 'Нет', 'Да (health_check)', 'Да'],
                                  ['Проверка gRPC', 'Нет', 'Да', 'Да'],
                                  ['Взвешенный slow start', 'Нет', 'Да', 'Частично'],
                                  ['Вывод по latency', 'Нет', 'Нет', 'Да (success_rate)'],
                                ],
                              },
                              {
                                type: 'note',
                                text: '`max_fails=0` отключает пассивную проверку для сервера — иногда это нужно для `backup`, чтобы он не выводился из пула. И помните: пассивный чек узнаёт о проблеме только когда реальный пользователь получил ошибку. Для критичных сервисов держите внешний активный монитор (blackbox-exporter, synthetic checks), который дёргает health-эндпоинт каждые 5–10 секунд.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l9-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'matching',
                                question: 'Сопоставьте метод балансировки и типичный сценарий.',
                                pairs: [
                                    { left: 'round-robin', right: 'Одинаковые stateless backend' },
                                    { left: 'least_conn', right: 'Разная длительность запросов' },
                                    { left: 'ip_hash', right: 'Sticky-сессии без cookie' },
                                    { left: 'random two', right: 'Большой пул, power-of-two-choices' },
                                ],
                                explanation:
                                    'round-robin — простой цикл, для одинаковых. least_conn — для разной нагрузки. ip_hash — sticky по IP. random two — для больших пулов: из двух случайных выбрать менее загруженный.',
                            },
                        },
                        {
                            id: 'proxy-l9-s4',
                            title: 'Сессии: sticky и stateless',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Если backend хранит сессию в памяти — пользователь должен всегда попадать на тот же сервер. Это «sticky sessions». Проблема: сервер упал — пользователь потерял сессию. Альтернатива: **stateless backend** с сессией в Redis или JWT — тогда любой сервер подходит и балансировка свободная.',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**Sticky (ip_hash или cookie)**: сессия в памяти сервера, лояльность пользователя к серверу',
                                        '**Stateless (Redis/JWT)**: любая нода, более надёжно, но +1 hop к Redis',
                                        '**Sticky через cookie** (`sticky cookie`) — Nginx Plus, в OSS вручную через hash $cookie_session',
                                    ],
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'Sticky через cookie без Nginx Plus',
                                    code: 'upstream backend {\n    hash $cookie_sessionid consistent;\n    server 10.0.1.10:8080;\n    server 10.0.1.11:8080;\n}',
                                },
                                {
                                    type: 'p',
                                    text: '`hash $cookie_sessionid consistent` — стабильный хэш от cookie. `consistent` — при добавлении/удалении сервера перераспределяется минимум ключей (consistent hashing), а не всё сразу.',
                                },
                                {
                                    type: 'note',
                                    text: 'Sticky-сессии — компромисс. Идеально — stateless backend. Но если приложение legacy и сессии в памяти, `hash $cookie` работает надёжнее `ip_hash`: не зависит от мобильных сетей, где IP меняется между запросами.',
                                },
                              {
                                type: 'p',
                                text: '`ip_hash` хэширует не весь IP: для IPv4 берутся первые три октета, чтобы клиенты одной /24 попадали на один сервер. Это дешёвая привязка, но у неё две беды: за NAT и корпоративным прокси все пользователи выглядят одним IP (перекос), а мобильные клиенты меняют IP между запросами (потеря сессии). `hash $cookie_sessionid consistent` надёжнее: ключ — сама сессия, а кольцо перераспределяет минимум ключей при изменении числа серверов.',
                              },
                              {
                                type: 'table',
                                caption: 'Способы привязки сессии',
                                head: ['Способ', 'Стабильность', 'Цена', 'Когда'],
                                rows: [
                                  ['ip_hash', 'Средняя', 'Перекос за NAT', 'Legacy без cookie'],
                                  ['hash $cookie_* consistent', 'Высокая', 'Нужна cookie до балансировки', 'Сессия в памяти, cookie есть'],
                                  ['sticky cookie (Plus)', 'Высокая', 'Коммерческая лицензия', 'Нужен контролируемый cookie'],
                                  ['Redis/JWT (stateless)', 'Максимальная', 'Внешний store или криптография', 'Современный дизайн'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'У привязки есть скрытая цена: она мешает балансировке. Если один сервер получил больше «тяжёлых» пользователей, снять нагрузку без потери сессий нельзя. Отсюда правило: приложение должно уметь пережить переезд пользователя — сессия в Redis с TTL, идемпотентные операции, JWT с коротким сроком. Тогда привязка нужна только как оптимизация кэша, а не как условие корректности.',
                              },
                              {
                                type: 'note',
                                text: 'При sticky-балансировке отключите ретраи на другой сервер для неидемпотентных запросов: `proxy_next_upstream_tries 1` или явный `non_idempotent off`. Иначе POST, попавший на упавший сервер, будет повторён на другом — с точки зрения приложения это дубль операции, и без ключа идемпотентности получится двойное списание.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l9-s5',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Почему ip_hash может быть плохим выбором для мобильных пользователей?',
                                options: [
                                    { id: 'a', text: 'ip_hash медленнее других методов' },
                                    { id: 'b', text: 'Мобильные IP меняются между запросами — пользователь попадает на разные backend и теряет сессию' },
                                    { id: 'c', text: 'ip_hash не работает с IPv6' },
                                    { id: 'd', text: 'ip_hash требует Nginx Plus' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'Мобильные сети (4G/5G) часто меняют публичный IP — при переключении между вышками, Wi-Fi ↔ мобильный интернет. Пользователь попадает на разные backend, сессия теряется. Cookie-based sticky надёжнее.',
                            },
                        },
                    ],
                },
                {
                    id: 'proxy-l10',
                    title: 'Envoy: архитектура и xDS',
                    minutes: 22,
                    steps: [
                        {
                            id: 'proxy-l10-s1',
                            title: 'Зачем Envoy, если есть Nginx',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Nginx — статический конфиг. Изменение = правка файла + `nginx -s reload`. Для одного edge-сервера это нормально. Для 500 микросервисов, где pods постоянно создаются и умирают — не масштабируется. Envoy создан Lyft в 2016 именно для этой задачи.',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**Динамическая конфигурация** через xDS API — без restart',
                                        '**Первоклассная поддержка HTTP/2 и gRPC** (не просто как downstream, а нативно)',
                                        '**Продвинутые фильтры**: JWT, ext_authz, RBAC, rate limit, fault injection',
                                        '**Наблюдаемость**: детальные метрики Prometheus из коробки, distributed tracing',
                                        '**Service mesh**: Envoy — data plane в Istio, Linkerd (частично), Consul Connect',
                                    ],
                                },
                                {
                                    type: 'p',
                                    text: 'Envoy не заменяет Nginx везде. Если у вас один сервер с ручным конфигом — Nginx проще. Если сотни сервисов, Kubernetes, mesh — Envoy создан для этого. В 2025 оба живут рядом: Nginx на edge (TLS, статика, WAF), Envoy внутри (mesh, east-west трафик).',
                                },
                                {
                                    type: 'note',
                                    text: 'Envoy — CNCF graduated (2023). Крупные пользователи: Lyft, Airbnb, Google (через Istio), Microsoft, AWS (App Mesh). Если вы работаете с Kubernetes и service mesh — Envoy неизбежен.',
                                },
                              {
                                type: 'p',
                                text: 'Envoy создавался не как «ещё один nginx», а как **универсальный data plane** для сервисной сетки: один бинарник, который одинаково работает на edge, в sidecar и в качестве шлюза, а конфигурацию получает по сети. Отсюда его ключевое отличие — конфиг не файл, а набор API-ресурсов, которые control plane обновляет непрерывно. Для 500 pod-ов, каждый из которых живёт минуты, это принципиально: перезагрузка файла и reload не успевают за жизненным циклом сервисов.',
                              },
                              {
                                type: 'p',
                                text: 'Внутри Envoy — несколько worker-потоков, у каждого свой event loop и свой набор соединений; главный поток занимается конфигурацией и статистикой. Общение между потоками идёт через очереди и shared memory для метрик, поэтому горячий путь не блокируется на блокировках. Hot restart позволяет заменить бинарник, не теряя слушающие сокеты: новый процесс наследует дескрипторы у старого. Для наблюдаемости Envoy отдаёт сотни счётчиков по каждому listener, cluster и фильтру; их имена (`upstream_rq_time`, `downstream_cx_total`) — фактически документация о том, что происходит с трафиком.',
                              },
                              {
                                type: 'table',
                                caption: 'Nginx и Envoy: что важно на практике',
                                head: ['Аспект', 'Nginx', 'Envoy'],
                                rows: [
                                  ['Источник конфига', 'Файл на диске', 'Файл или xDS API'],
                                  ['Изменение', 'reload, два поколения worker', 'Динамически, без разрыва соединений'],
                                  ['Протоколы', 'HTTP/1.1, h2 (клиент), h3, gRPC', 'HTTP/1.1, h2 end-to-end, h3, gRPC, TCP/UDP'],
                                  ['Расширяемость', 'Модули C, Lua (OpenResty)', 'HTTP-фильтры, Wasm, ext_authz'],
                                  ['Наблюдаемость', 'stub_status, логи, exporter', 'Богатая статистика, tracing, admin API'],
                                  ['Порог входа', 'Низкий', 'Выше: YAML и концепции'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Envoy не «лучше» Nginx — у них разные точки оптимизации. Nginx сильнее в статике, кэше и простых edge-сценариях, Envoy — в динамике, mTLS между сервисами и единообразии политик. Типичная продакшн-схема: Nginx или облачный LB на входе, Envoy внутри mesh, приложения вообще не знают о прокси.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l10-s2',
                            title: 'Три уровня: listener, filter, cluster',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Конфиг Envoy — это три вложенных уровня. **Listener** слушает порт. **Filter chain** обрабатывает входящий трафик (TLS, HTTP-фильтры). **Cluster** — это пул upstream-серверов, куда уходит запрос. Между filter и cluster — router, который решает, в какой cluster направить.',
                                },
                                {
                                    type: 'mermaid',
                                    caption: 'Envoy: listener → filter chain → cluster → endpoints',
                                    code: 'graph LR\n    L["Listener<br/>:8080"] --> FC["Filter Chain<br/>(HTTP Connection Manager)"]\n    FC --> R["Router"]\n    R -->|"route /api"| C1["Cluster: api"]\n    R -->|"route /web"| C2["Cluster: web"]\n    C1 --> E1["Endpoint 1"]\n    C1 --> E2["Endpoint 2"]\n    C2 --> E3["Endpoint 3"]',
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'Минимальный envoy.yaml',
                                    code: 'static_resources:\n  listeners:\n    - name: main\n      address:\n        socket_address:\n          address: 0.0.0.0\n          port_value: 8080\n      filter_chains:\n        - filters:\n            - name: envoy.filters.network.http_connection_manager\n              typed_config:\n                "@type": type.googleapis.com/envoy.extensions.filters.network.http_connection_manager.v3.HttpConnectionManager\n                stat_prefix: ingress_http\n                route_config:\n                  name: local_route\n                  virtual_hosts:\n                    - name: backend\n                      domains: ["*"]\n                      routes:\n                        - match: { prefix: "/" }\n                          route: { cluster: backend_cluster }\n                http_filters:\n                  - name: envoy.filters.http.router\n                    typed_config:\n                      "@type": type.googleapis.com/envoy.extensions.filters.http.router.v3.Router\n\n  clusters:\n    - name: backend_cluster\n      connect_timeout: 1s\n      type: STRICT_DNS\n      lb_policy: ROUND_ROBIN\n      load_assignment:\n        cluster_name: backend_cluster\n        endpoints:\n          - lb_endpoints:\n              - endpoint:\n                  address:\n                    socket_address:\n                      address: backend\n                      port_value: 8080',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**listener** — порт :8080, filter_chains',
                                        '**http_connection_manager** — HTTP-фильтр верхнего уровня',
                                        '**virtual_hosts + routes** — маршрутизация: `/` → cluster `backend_cluster`',
                                        '**envoy.filters.http.router** — обязательный финальный фильтр',
                                        '**cluster** — пул upstream с `lb_policy: ROUND_ROBIN`',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: '`@type: type.googleapis.com/...` — обязательный синтаксис для typed_config. Это Any-поле из protobuf: имя типа + его содержимое. Без `@type` Envoy не сможет распарсить конфиг.',
                                },
                              {
                                type: 'p',
                                text: 'Любой конфиг Envoy начинается с **bootstrap**: узел (`node`), административный интерфейс, статические или динамические ресурсы. Listener описывает адрес и цепочку фильтров; для HTTP-трафика в цепочке стоит `http_connection_manager`, который внутри содержит route_config и список HTTP-фильтров. Cluster — пул upstream-хостов с настройками балансировки, таймаутов и health checks; endpoints задаются либо статически, либо через EDS.',
                              },
                              {
                                type: 'code',
                                caption: 'Статический конфиг с кластером и маршрутом',
                                lang: 'yaml',
                                code: 'static_resources:\n  listeners:\n    - name: ingress\n      address: { socket_address: { address: 0.0.0.0, port_value: 8080 } }\n      filter_chains:\n        - filters:\n            - name: envoy.filters.network.http_connection_manager\n              typed_config:\n                "@type": type.googleapis.com/envoy.extensions.filters.network.http_connection_manager.v3.HttpConnectionManager\n                stat_prefix: ingress\n                route_config:\n                  name: local\n                  virtual_hosts:\n                    - name: api\n                      domains: ["*"]\n                      routes:\n                        - match: { prefix: "/api" }\n                          route: { cluster: api_cluster }\n                http_filters:\n                  - name: envoy.filters.http.router\n                    typed_config:\n                      "@type": type.googleapis.com/envoy.extensions.filters.http.router.v3.Router\n  clusters:\n    - name: api_cluster\n      connect_timeout: 1s\n      type: STRICT_DNS\n      load_assignment:\n        cluster_name: api_cluster\n        endpoints:\n          - lb_endpoints:\n              - endpoint: { address: { socket_address: { address: api, port_value: 8080 } } }',
                              },
                              {
                                type: 'table',
                                caption: 'Понятия Envoy и их аналоги в Nginx',
                                head: ['Envoy', 'Nginx', 'Смысл'],
                                rows: [
                                  ['Listener', 'listen + server', 'Точка приёма трафика'],
                                  ['Filter chain', 'server/location + модули', 'Обработка соединения'],
                                  ['Route', 'location', 'Выбор кластера по host/path/header'],
                                  ['Cluster', 'upstream', 'Пул upstream-серверов'],
                                  ['Endpoint', 'server в upstream', 'Конкретный адрес'],
                                  ['Virtual host', 'server_name', 'Группа маршрутов по домену'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Административный интерфейс (`admin`) — главный инструмент отладки Envoy: `/config_dump` показывает текущий конфиг, `/clusters` — состояние хостов и circuit breaker-ов, `/stats?filter=upstream` — счётчики, `/ready` — готовность. Слушайте его только на localhost или отдельном внутреннем порту: это не аутентифицированный API, и снаружи он превращается в утечку конфигурации.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l10-s3',
                            title: 'xDS: динамическая конфигурация',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Главная сила Envoy — xDS API. Вместо статического YAML, Envoy может получать конфигурацию от **control plane** по gRPC или REST. Control plane знает о всех сервисах и рассылает обновления. Pod создался — Envoy узнал о новом endpoint за миллисекунды. Pod умер — Envoy убрал его из пула.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Пять xDS API',
                                    head: ['API', 'Что конфигурирует', 'Уровень'],
                                    rows: [
                                        ['LDS', 'Listeners', 'Сетевой'],
                                        ['RDS', 'Routes', 'HTTP'],
                                        ['CDS', 'Clusters', 'Upstream'],
                                        ['EDS', 'Endpoints (серверы в cluster)', 'Upstream'],
                                        ['SDS', 'Secrets (TLS-сертификаты)', 'Безопасность'],
                                    ],
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'Динамический конфиг через xDS',
                                    code: 'dynamic_resources:\n  lds_config:\n    resource_api_version: V3\n    api_config_source:\n      api_type: GRPC\n      transport_api_version: V3\n      grpc_services:\n        - envoy_grpc:\n            cluster_name: xds_cluster\n  cds_config:\n    resource_api_version: V3\n    api_config_source:\n      api_type: GRPC\n      transport_api_version: V3\n      grpc_services:\n        - envoy_grpc:\n            cluster_name: xds_cluster',
                                },
                                {
                                    type: 'note',
                                    text: 'Control plane для Envoy: Istio (istiod), Envoy Gateway, Consul, Gloo, Ambassador, Cilium. Все они говорят на xDS. Вам не нужно писать xDS-сервер — берите готовый control plane и работайте с его API (Kubernetes CRD, Consul services).',
                                },
                              {
                                type: 'p',
                                text: 'xDS — это семейство gRPC/REST API, по которым Envoy получает ресурсы. Работают два режима: **SotW** (State of the World) — control plane присылает полный набор ресурсов, Envoy отвечает ACK или NACK с версией и nonce; **Delta xDS** — присылаются только изменения, что экономнее для больших кластеров. **ADS** (Aggregated Discovery Service) объединяет все ресурсы в один поток, чтобы listener и cluster не оказались на мгновение в несогласованном состоянии.',
                              },
                              {
                                type: 'code',
                                caption: 'Bootstrap с единым ADS-потоком',
                                lang: 'yaml',
                                code: 'node:\n  id: edge-1\n  cluster: edge\n\ndynamic_resources:\n  ads_config:\n    api_type: GRPC\n    transport_api_version: V3\n    grpc_services:\n      - envoy_grpc: { cluster_name: xds_cluster }\n  lds_config: { ads: {} }\n  cds_config: { ads: {} }\n\nstatic_resources:\n  clusters:\n    - name: xds_cluster\n      type: STRICT_DNS\n      connect_timeout: 1s\n      http2_protocol_options: {}\n      load_assignment:\n        cluster_name: xds_cluster\n        endpoints:\n          - lb_endpoints:\n              - endpoint: { address: { socket_address: { address: control-plane, port_value: 18000 } } }',
                              },
                              {
                                type: 'table',
                                caption: 'Пять API и что они заменяют',
                                head: ['API', 'Ресурс', 'Аналог в Nginx'],
                                rows: [
                                  ['LDS', 'Listener', 'listen/server'],
                                  ['RDS', 'RouteConfiguration', 'location/rewrite'],
                                  ['CDS', 'Cluster', 'upstream'],
                                  ['EDS', 'ClusterLoadAssignment', 'server ... в upstream'],
                                  ['SDS', 'Secret (сертификаты, ключи)', 'ssl_certificate + reload'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'При обновлении ресурса Envoy проверяет консистентность: если новый маршрут ссылается на несуществующий кластер, ресурс будет отвергнут (NACK), а старая конфигурация продолжит работать. Это защищает от «конфиг пришёл — трафик встал». Полезно смотреть `/config_dump` и счётчики `*_update_rejected`, `*_update_failure` — они показывают, что control plane присылает невалидные данные.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l10-s4',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'matching',
                                question: 'Сопоставьте xDS API и что он конфигурирует.',
                                pairs: [
                                    { left: 'LDS', right: 'Listeners (порты и filter chains)' },
                                    { left: 'RDS', right: 'Routes (правила маршрутизации)' },
                                    { left: 'CDS', right: 'Clusters (пулы upstream)' },
                                    { left: 'EDS', right: 'Endpoints (серверы внутри cluster)' },
                                ],
                                explanation:
                                    'LDS — listeners. RDS — routes. CDS — clusters. EDS — endpoints. SDS — secrets (TLS). Пять API — полный контроль над конфигом без restart.',
                            },
                        },
                        {
                            id: 'proxy-l10-s5',
                            title: 'Главное',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'list',
                                    items: [
                                        'Envoy — C++ proxy для микросервисов и service mesh.',
                                        'Три уровня: listener → filter chain → cluster.',
                                        'xDS — динамическая конфигурация через gRPC/REST.',
                                        'Пять API: LDS, RDS, CDS, EDS, SDS.',
                                        'Control plane: Istio, Consul, Envoy Gateway, Gloo, Cilium.',
                                        'Envoy не заменяет Nginx — они живут в разных нишах.',
                                    ],
                                },
                              {
                                type: 'table',
                                caption: 'Когда Envoy действительно нужен',
                                head: ['Признак', 'Nginx достаточно', 'Нужен Envoy'],
                                rows: [
                                  ['Сервисов', '1–10', '50+'],
                                  ['Частота изменений', 'Ручная, редкая', 'Непрерывная, из control plane'],
                                  ['gRPC', 'Через grpc_pass', 'Нативно end-to-end'],
                                  ['mTLS между сервисами', 'Вручную на каждом', 'Автоматически через SDS'],
                                  ['Ретраи и circuit breaker', 'Базовые', 'Политики на route/cluster'],
                                  ['Wasm-расширения', 'Нет', 'Да'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Практический путь миграции: не переписывать всё сразу, а выделить east-west трафик (сервис-сервис) и поставить туда Envoy через готовый control plane — Istio, Consul, Envoy Gateway или Cilium. Edge остаётся на Nginx, пока не появится причина его менять. Такой гибрид — не компромисс, а нормальная архитектура: у каждого слоя своя задача и свои требования к динамике.',
                              },
                              {
                                type: 'note',
                                text: 'Типичная ошибка при старте с Envoy — писать xDS-сервер самостоятельно. Готовые control plane уже решают версионирование, консистентность, ACL и наблюдаемость. Ваша задача — описать сервисы и политики в их модели (CRD, Consul services), а не изобретать протокол.',
                              },
                              {
                                type: 'p',
                                text: 'Выбор control plane важнее выбора прокси: Istio даёт максимум политик и сложность, Consul — минимальный порог входа и service discovery, Envoy Gateway — чистый Kubernetes-подход без mesh. Оценивайте не «какой прокси», а «какой control plane команда сможет эксплуатировать».',
                              },
                            ],
                        },
                    ],
                },
                {
                    id: 'proxy-l11',
                    title: 'Envoy: фильтры, retries, circuit breaker',
                    minutes: 22,
                    steps: [
                        {
                            id: 'proxy-l11-s1',
                            title: 'HTTP-фильтры',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Фильтры Envoy — это middleware, которые обрабатывают запрос/ответ до/после router. Каждый фильтр может изменить заголовки, тело, прервать запрос, добавить логирование. Порядок фильтров в списке имеет значение — они вызываются по цепочке.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Ключевые HTTP-фильтры',
                                    head: ['Фильтр', 'Что делает'],
                                    rows: [
                                        ['router', 'Обязательный финальный — передаёт в cluster'],
                                        ['cors', 'CORS-заголовки и preflight'],
                                        ['jwt_authn', 'Проверка JWT, извлечение claims'],
                                        ['ext_authz', 'Внешний авторизатор (например, OPA, Auth0)'],
                                        ['rbac', 'Role-based access control по IP, header, claim'],
                                        ['local_ratelimit', 'Rate limit на инстансе'],
                                        ['fault', 'Fault injection (delay, abort) для chaos-тестов'],
                                        ['compressor', 'gzip/brotli/zstd'],
                                    ],
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'JWT + CORS + RBAC',
                                    code: 'http_filters:\n  - name: envoy.filters.http.cors\n  - name: envoy.filters.http.jwt_authn\n    typed_config:\n      "@type": type.googleapis.com/envoy.extensions.filters.http.jwt_authn.v3.JwtAuthentication\n      providers:\n        auth0:\n          issuer: https://example.auth0.com/\n          remote_jwks:\n            http_uri:\n              uri: https://example.auth0.com/.well-known/jwks.json\n              cluster: auth0_jwks\n              timeout: 5s\n      rules:\n        - match: { prefix: "/api/" }\n          requires: { provider_name: auth0 }\n  - name: envoy.filters.http.rbac\n  - name: envoy.filters.http.router',
                                },
                                {
                                    type: 'note',
                                    text: 'ext_authz — мощный паттерн: каждый запрос идёт в отдельный сервис-авторизатор (OPA, кастомный Go/Python), тот возвращает allow/deny. Позволяет вынести бизнес-логику авторизации из Envoy, менять её без передеплоя прокси. Используется в Istio, Ambassador, Gloo.',
                                },
                              {
                                type: 'p',
                                text: 'HTTP-фильтр Envoy — это обработчик, который получает события decode (запрос) и encode (ответ), может менять заголовки, читать и модифицировать тело, останавливать цепочку и возвращать локальный ответ. Цепочка вызывается в порядке объявления на каждом этапе; последним обязателен `router`, иначе запрос никуда не уйдёт. Часть фильтров можно включать на конкретном маршруте через `typed_per_filter_config`, а не глобально.',
                              },
                              {
                                type: 'code',
                                caption: 'Wasm-фильтр и внешняя авторизация',
                                lang: 'yaml',
                                code: 'http_filters:\n  - name: envoy.filters.http.ext_authz\n    typed_config:\n      "@type": type.googleapis.com/envoy.extensions.filters.http.ext_authz.v3.ExtAuthz\n      grpc_service:\n        envoy_grpc: { cluster_name: authz }\n        timeout: 200ms\n      failure_mode_allow: false\n\n  - name: envoy.filters.http.wasm\n    typed_config:\n      "@type": type.googleapis.com/envoy.extensions.filters.http.wasm.v3.Wasm\n      config:\n        name: header_rewrite\n        root_id: my_root\n        vm_config:\n          runtime: envoy.wasm.runtime.v8\n          code: { local: { filename: /etc/envoy/plugin.wasm } }\n\n  - name: envoy.filters.http.router\n    typed_config:\n      "@type": type.googleapis.com/envoy.extensions.filters.http.router.v3.Router',
                              },
                              {
                                type: 'table',
                                caption: 'Фильтры и их место в обработке',
                                head: ['Фильтр', 'Что делает', 'Замечание'],
                                rows: [
                                  ['jwt_authn', 'Проверяет подпись и claims', 'JWKS кэшируется, нужен cluster'],
                                  ['ext_authz', 'Внешний allow/deny', 'Сетевой хоп — считайте таймаут'],
                                  ['rbac', 'Политики по IP/заголовку/claim', 'Работает после аутентификации'],
                                  ['local_ratelimit', 'Лимит на инстанс', 'Не глобальный, для этого — rate limit service'],
                                  ['fault', 'Задержки и abort', 'Только для тестов, не в проде'],
                                  ['compressor', 'gzip/brotli/zstd', 'Аналог gzip в Nginx'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Порядок фильтров — часть контракта. Аутентификация должна идти до авторизации, RBAC — после jwt_authn, а rate limit — до тяжёлых фильтров, чтобы не тратить ресурсы на отклонённые запросы. Если фильтр возвращает локальный ответ, остальные фильтры и router не вызываются — это удобно для 401/403, но легко случайно «съесть» CORS-заголовки.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l11-s2',
                            title: 'Retries, timeouts, circuit breaker',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Сетевые вызовы падают: таймауты, 502, обрывы. Envoy умеет ретраить, ограничивать время ожидания и «размыкать цепь» при массовых отказах. Всё это — на уровне cluster или route.',
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'Retry + timeout + circuit breaker',
                                    code: 'clusters:\n  - name: backend_cluster\n    connect_timeout: 1s\n    circuit_breakers:\n      thresholds:\n        - priority: DEFAULT\n          max_connections: 1024\n          max_pending_requests: 1024\n          max_requests: 1024\n          max_retries: 3\n    common_lb_config:\n      healthy_panic_threshold: { value: 10 }\n\nroute_config:\n  virtual_hosts:\n    - name: backend\n      domains: ["*"]\n      routes:\n        - match: { prefix: "/api/" }\n          route:\n            cluster: backend_cluster\n            timeout: 5s\n            retry_policy:\n              retry_on: "5xx,reset,connect-failure"\n              num_retries: 2\n              per_try_timeout: 1s\n              retriable_status_codes: [502, 503, 504]',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`connect_timeout` — таймаут на TCP-соединение',
                                        '`timeout` в route — общий таймаут на запрос',
                                        '`retry_on: 5xx,reset,connect-failure` — при каких ошибках повторять',
                                        '`num_retries: 2` — не более 2 повторов',
                                        '`per_try_timeout: 1s` — таймаут на каждую попытку',
                                        '`circuit_breakers` — сколько соединений/запросов/ретраев держать одновременно',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Circuit breaker в Envoy — не «полное размыкание цепи» как в Hystrix, а ограничение одновременных запросов/соединений. `max_requests: 1024` — если в cluster уже 1024 активных запроса, новые будут отклонены. Это защищает backend от перегрузки.',
                                },
                              {
                                type: 'p',
                                text: 'Таймауты в Envoy задаются на нескольких уровнях и действуют одновременно: `connect_timeout` у кластера, `timeout` у маршрута (по умолчанию 15 секунд), `per_try_timeout` у попытки ретрая, `stream_idle_timeout` у соединения. Срабатывает тот, что истечёт первым. Для стриминговых API маршрутный таймаут отключают (`timeout: 0s`), иначе долгий stream оборвётся через 15 секунд. Envoy не ретраит запрос, если ответ уже начал уходить клиенту: в этот момент остаётся только вернуть ошибку. Поэтому таймаут маршрута делайте меньше таймаута клиента, иначе клиент уйдёт раньше, чем прокси поймёт, что запрос провалился.',
                              },
                              {
                                type: 'code',
                                caption: 'Ретраи с бюджетом и circuit breaker',
                                lang: 'yaml',
                                code: 'route:\n  cluster: api\n  timeout: 5s\n  retry_policy:\n    retry_on: "5xx,reset,connect-failure,retriable-4xx"\n    num_retries: 2\n    per_try_timeout: 1s\n    retriable_status_codes: [502, 503, 504]\n    retry_back_off:\n      base_interval: 25ms\n      max_interval: 250ms\n\nclusters:\n  - name: api\n    connect_timeout: 1s\n    circuit_breakers:\n      thresholds:\n        - priority: DEFAULT\n          max_connections: 512\n          max_pending_requests: 512\n          max_requests: 1024\n          max_retries: 3',
                              },
                              {
                                type: 'table',
                                caption: 'Параметры и значения по умолчанию',
                                head: ['Параметр', 'Дефолт', 'Смысл'],
                                rows: [
                                  ['route timeout', '15s', 'Общий таймаут запроса'],
                                  ['connect_timeout', 'обязателен', 'TCP-соединение до upstream'],
                                  ['num_retries', '1', 'Число повторов'],
                                  ['max_requests', '1024', 'Активных запросов на кластер'],
                                  ['max_retries', '3', 'Одновременных ретраев'],
                                  ['max_pending_requests', '1024', 'Ожидающих соединения'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Ретраи усиливают нагрузку: при 10% ошибок и двух повторах трафик к больному сервису вырастает почти втрое. Защита — `max_retries` в circuit breaker, `retry_budget` (если используете) и ретраи только для идемпотентных методов. Circuit breaker в Envoy не «размыкает цепь» по ошибкам, а ограничивает параллелизм: при переполнении возвращается 503 с флагом `UO` (upstream overflow).',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l11-s3',
                            title: 'Проверь себя',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Что делает circuit_breakers в Envoy?',
                                options: [
                                    { id: 'a', text: 'Размыкает цепь и полностью отключает cluster при N ошибках' },
                                    { id: 'b', text: 'Ограничивает количество одновременных соединений и запросов в cluster' },
                                    { id: 'c', text: 'Блокирует IP после N ошибок' },
                                    { id: 'd', text: 'Заменяет health checks' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'В отличие от Hystrix, circuit breaker в Envoy — это лимиты (max_connections, max_pending_requests, max_requests). Когда лимит достигнут, новые запросы отклоняются, защищая backend от перегрузки. Полное отключение cluster — задача outlier detection и health checks.',
                            },
                        },
                        {
                            id: 'proxy-l11-s4',
                            title: 'Outlier detection: активные health checks',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'В отличие от Nginx OSS, в Envoy есть встроенные **активные** health checks: Envoy сам периодически дёргает `/health` у каждого endpoint. Плюс **outlier detection**: если endpoint отвечает хуже других, Envoy временно выводит его из пула — даже без полного падения.',
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'Активный health check + outlier detection',
                                    code: 'clusters:\n  - name: backend_cluster\n    connect_timeout: 1s\n    health_checks:\n      - timeout: 1s\n        interval: 5s\n        unhealthy_threshold: 3\n        healthy_threshold: 2\n        http_health_check:\n          path: /health\n    outlier_detection:\n      consecutive_5xx: 5\n      interval: 10s\n      base_ejection_time: 30s\n      max_ejection_percent: 50',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`health_checks` — активные HTTP-проверки каждые 5 секунд',
                                        '`unhealthy_threshold: 3` — 3 неудачи подряд → endpoint выведен',
                                        '`outlier_detection.consecutive_5xx: 5` — 5 подряд 5xx → временный вывод',
                                        '`base_ejection_time: 30s` — минимум 30 секунд вне пула',
                                        '`max_ejection_percent: 50` — не выводить больше 50% пула одновременно',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Outlier detection — killer feature Envoy. Представьте: 5 серверов, один начал отвечать на 3 секунды медленнее (перегрелся CPU, тормозит GC). Nginx всё равно шлёт на него запросы (health check проходит). Envoy замечает аномалию и временно выводит из пула — пользователи не страдают.',
                                },
                              {
                                type: 'p',
                                text: 'Outlier detection — это пассивная статистика по каждому endpoint. Envoy считает подряд идущие 5xx, ошибки соединения и долю успешных ответов; при превышении порога хост временно исключается из балансировки. Время исключения растёт экспоненциально с числом последовательных выбросов, но ограничено `max_ejection_percent` — иначе при массовом сбое можно выкинуть весь кластер.',
                              },
                              {
                                type: 'code',
                                caption: 'Outlier detection с проверкой success rate',
                                lang: 'yaml',
                                code: 'clusters:\n  - name: api\n    connect_timeout: 1s\n    outlier_detection:\n      consecutive_5xx: 5\n      consecutive_gateway_failure: 5\n      interval: 10s\n      base_ejection_time: 30s\n      max_ejection_percent: 30\n      enforcing_consecutive_5xx: 100\n      success_rate_minimum_hosts: 5\n      success_rate_request_volume: 100\n      success_rate_stdev_factor: 1900   # порог = среднее − 1.9σ\n    health_checks:\n      - timeout: 1s\n        interval: 5s\n        unhealthy_threshold: 3\n        healthy_threshold: 2\n        http_health_check: { path: /health }',
                              },
                              {
                                type: 'table',
                                caption: 'Механизмы и что они ловят',
                                head: ['Механизм', 'Сигнал', 'Когда срабатывает'],
                                rows: [
                                  ['consecutive_5xx', 'Серия 5xx', 'Быстрое падение endpoint'],
                                  ['consecutive_gateway_failure', '502/503/504', 'Проблемы на пути к сервису'],
                                  ['success_rate', 'Доля успеха ниже среднего', 'Деградация без полного падения'],
                                  ['health_checks', 'Активный HTTP-пробинг', 'Хост не отвечает на /health'],
                                  ['max_ejection_percent', 'Предел исключений', 'Защита от выкидывания всех'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Активные health checks и outlier detection дополняют друг друга: первые ловят «мёртвые» хосты, вторые — «живые, но плохие». Важно не сделать порог слишком чувствительным: при малом трафике `success_rate` шумит, и Envoy начнёт выкидывать здоровые хосты. Настраивайте `success_rate_request_volume`, чтобы статистика набиралась, и следите за счётчиком `ejections_total`.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l11-s5',
                            title: 'Главное',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'list',
                                    items: [
                                        'Фильтры: cors, jwt_authn, ext_authz, rbac, local_ratelimit, fault.',
                                        'Порядок фильтров имеет значение, router — всегда последний.',
                                        'Retries: retry_on, num_retries, per_try_timeout.',
                                        'Circuit breaker — лимиты на соединения и запросы.',
                                        'Outlier detection — выводит аномальные endpoint даже без падения.',
                                        'Health checks — активные, каждые N секунд.',
                                    ],
                                },
                              {
                                type: 'table',
                                caption: 'Шпаргалка по умолчаниям Envoy',
                                head: ['Настройка', 'Дефолт', 'Где менять'],
                                rows: [
                                  ['Route timeout', '15s', 'route.timeout'],
                                  ['Retry count', '1', 'retry_policy.num_retries'],
                                  ['Max connections', '1024', 'circuit_breakers'],
                                  ['Max pending requests', '1024', 'circuit_breakers'],
                                  ['Max requests', '1024', 'circuit_breakers'],
                                  ['Outlier base ejection', '30s', 'outlier_detection.base_ejection_time'],
                                  ['Outlier max percent', '10%', 'max_ejection_percent'],
                                  ['Health check interval', '—', 'health_checks.interval'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Отлаживать эти механизмы удобно через admin API: `/clusters?cluster=api` показывает состояние хостов (healthy/degraded), circuit breaker-ы и счётчики переполнений; `/stats?filter=cluster.api` — `upstream_rq_5xx`, `upstream_cx_overflow`, `upstream_rq_pending_overflow`, `ejections_total`. Если видите `upstream_rq_pending_overflow`, значит очередь circuit breaker-а переполнена и запросы отклоняются ещё до backend.',
                              },
                              {
                                type: 'note',
                                text: 'Не включайте всё сразу. Начните с `connect_timeout`, разумного `route.timeout` и `max_requests`; ретраи добавьте после того, как убедитесь в идемпотентности методов; outlier detection — когда есть стабильные health checks. Каждый механизм меняет профиль нагрузки, и включать их «пакетом» без метрик — верный способ сделать инцидент сложнее.',
                              },
                              {
                                type: 'p',
                                text: 'Порядок разбора инцидента: сначала `/clusters` (живы ли хосты, не переполнены ли breaker-ы), потом `/stats` по нужному кластеру (5xx, overflow, ejections), затем логи приложения. Если breaker переполнен, а хосты живы — проблема в latency backend-а, а не в Envoy.',
                              },
                            ],
                        },
                    ],
                },
                {
                    id: 'proxy-l14',
                    title: 'Nginx в Kubernetes: ingress-nginx и аннотации',
                    minutes: 22,
                    steps: [
                        {
                            id: 'proxy-l14-s1',
                            title: 'Зачем нужен ingress-контроллер',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'В Kubernetes сервис с типом `LoadBalancer` создаёт **свой** облачный балансировщик для каждого приложения. Три приложения — три ELB, три публичных IP, три счёта от облака. Дорого и неудобно. **Ingress** — это единая точка входа: один балансировщик, один IP, маршрутизация по hostname и pathname к разным сервисам.',
                                },
                                {
                                    type: 'p',
                                    text: 'Ingress — это абстракция Kubernetes (ресурс), а не сам прокси. Чтобы она работала, нужен **ingress-контроллер** — конкретная реализация, которая читает Ingress-объекты и настраивает реальный прокси. Самые популярные: **ingress-nginx** (Nginx-based, де-факто стандарт), **Traefik**, **Contour** (Envoy), **HAProxy Ingress**.',
                                },
                                {
                                    type: 'mermaid',
                                    caption: 'Один ingress-контроллер — много сервисов',
                                    code: 'graph LR\n    Internet["Internet"] -->|":443"| Cloud["Cloud LoadBalancer"]\n    Cloud --> ICNG["ingress-nginx<br/>controller pod"]\n    ICNG -->|"host: shop.*"| S1["Service: shop"]\n    ICNG -->|"host: api.*"| S2["Service: api"]\n    ICNG -->|"host: admin.*"| S3["Service: admin"]\n    S1 --> P1["Pods: shop"]\n    S2 --> P2["Pods: api"]\n    S3 --> P3["Pods: admin"]',
                                },
                                {
                                    type: 'note',
                                    text: 'В 2025 ingress-nginx — самый популярный контроллер (по статистике CNCF, ~60% кластеров). Не путайте с **Nginx Ingress Controller** от Nginx Inc (коммерческий, платный) — `ingress-nginx` это community-проект под эгидой Kubernetes SIG Network, полностью open-source.',
                                },
                              {
                                type: 'p',
                                text: 'Ingress-nginx — это оператор внутри кластера. Controller pod подписывается на события Kubernetes API (Ingress, Service, Endpoints, Secret, ConfigMap), держит их в локальном кэше (informer) и на каждое изменение пересобирает конфиг Nginx. Чтобы не делать reload на каждый новый pod, endpoints обновляются через Lua-балансировщик в shared memory: список upstream-адресов меняется без перечитывания конфига, а reload происходит только при изменении правил маршрутизации.',
                              },
                              {
                                type: 'mermaid',
                                caption: 'Цикл управления ingress-nginx',
                                code: 'flowchart LR\n    API["Kubernetes API<br/>(Ingress, Service, Endpoints)"] --> INF["Informer cache"]\n    INF --> SYNC["Sync loop<br/>(шаблон nginx.conf)"]\n    SYNC -->|"изменились правила"| RELOAD["nginx -s reload"]\n    SYNC -->|"изменились endpoints"| LUA["Lua balancer<br/>shared dict"]\n    RELOAD --> PROXY["Nginx worker-ы"]\n    LUA --> PROXY\n    PROXY --> PODS["Pods backend"]',
                              },
                              {
                                type: 'table',
                                caption: 'Ingress, Gateway API и LoadBalancer',
                                head: ['Подход', 'Что даёт', 'Ограничение'],
                                rows: [
                                  ['Service type=LoadBalancer', 'Свой облачный LB на сервис', 'Дорого, много IP'],
                                  ['Ingress', 'Один вход, host/path-маршрутизация', 'Слабая модель для L4 и сложных политик'],
                                  ['Gateway API', 'Роли, TCP/UDP, более богатая модель', 'Моложе, поддержка зависит от контроллера'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Не путайте три вещи: ресурс **Ingress** (декларация), **ingress-контроллер** (реализация, которая её читает) и **IngressClass** (какой контроллер обслуживает объект). Если в кластере два контроллера и в манифесте не указан `ingressClassName`, объект может достаться не тому — или не достаться никому, и вы получите 404 от default backend.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l14-s2',
                            title: 'Установка ingress-nginx',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Установка — через Helm (самый распространённый способ) или через манифесты. Helm даёт больше гибкости в настройке values. Для локальных кластеров (kind, minikube, k3s) обычно достаточно дефолтных values.',
                                },
                                {
                                    type: 'code',
                                    lang: 'bash',
                                    caption: 'Установка через Helm',
                                    code: 'helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx\nhelm repo update\n\nhelm install ingress-nginx ingress-nginx/ingress-nginx \\\n  --namespace ingress-nginx \\\n  --create-namespace \\\n  --set controller.replicaCount=2 \\\n  --set controller.metrics.enabled=true \\\n  --set controller.podAnnotations."prometheus\\.io/scrape"="true"\n\n# Проверить, что pod запустился и получил external IP\nkubectl get pods -n ingress-nginx\nkubectl get svc -n ingress-nginx',
                                },
                                {
                                    type: 'p',
                                    text: '`controller.replicaCount=2` — два пода контроллера для отказоустойчивости. `metrics.enabled=true` — включает Prometheus-метрики. После установки проверьте, что сервис `ingress-nginx-controller` получил `EXTERNAL-IP` (в облаке) или `NodePort` (в локальном кластере).',
                                },
                                {
                                    type: 'note',
                                    text: 'В локальных кластерах (kind, minikube) `EXTERNAL-IP` будет `<pending>`. Это нормально: `ingress-nginx` доступен через NodePort или через `kubectl port-forward`. В облаке (EKS, GKE, AKS) — `LoadBalancer` создаст реальный IP за 1–2 минуты.',
                                },
                              {
                                type: 'p',
                                text: 'Helm-чарт разворачивает не только Deployment: в него входят Service типа LoadBalancer, ConfigMap с настройками, RBAC, PodDisruptionBudget, admission webhook для валидации Ingress и ServiceAccount. Webhook важно не отключать: он ловит синтаксически валидные, но несовместимые аннотации до того, как они уедут в Nginx и вызовут ошибку конфига. Глобальные параметры Nginx задаются в `controller.config`, а не в аннотациях: например, `use-forwarded-headers`, `proxy-body-size`, `ssl-protocols`. Аннотации меняют один Ingress, ConfigMap — весь контроллер.',
                              },
                              {
                                type: 'code',
                                caption: 'Установка с проверкой готовности',
                                lang: 'bash',
                                code: 'helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \\\n  --namespace ingress-nginx --create-namespace \\\n  --set controller.replicaCount=2 \\\n  --set controller.metrics.enabled=true \\\n  --set controller.service.type=LoadBalancer \\\n  --set controller.ingressClassResource.name=nginx \\\n  --set controller.admissionWebhooks.enabled=true\n\nkubectl -n ingress-nginx get pods,svc\nkubectl -n ingress-nginx logs deploy/ingress-nginx-controller --tail=50\nkubectl get ingressclass',
                              },
                              {
                                type: 'table',
                                caption: 'Ключевые values',
                                head: ['Value', 'Смысл', 'Когда менять'],
                                rows: [
                                  ['controller.replicaCount', 'Число pod-ов контроллера', '≥2 для отказоустойчивости'],
                                  ['controller.service.type', 'LoadBalancer/NodePort', 'Локальные кластеры — NodePort'],
                                  ['controller.hostNetwork', 'Слушать порты хоста', 'Bare-metal без LB'],
                                  ['controller.metrics.enabled', 'Prometheus-метрики', 'Всегда в проде'],
                                  ['controller.watchNamespace', 'Ограничить неймспейсы', 'Multi-tenant кластеры'],
                                  ['controller.config', 'Глобальный nginx.conf', 'Общие настройки'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'В облаках (EKS, GKE, AKS) Service типа LoadBalancer создаёт реальный балансировщик за 1–2 минуты; в kind/minikube `EXTERNAL-IP` останется `<pending>`, и доступ идёт через NodePort или `kubectl port-forward`. Если у вас уже есть облачный Ingress (например, GKE Ingress), не ставьте второй контроллер с тем же классом — получите конфликт и непредсказуемую маршрутизацию.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l14-s3',
                            title: 'Ingress-манифест и аннотации',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Ingress-объект описывает **что** маршрутизировать. Аннотации (`annotations`) — это **как** маршрутизировать: специфичные для контроллера настройки, которых нет в стандартной схеме Ingress. У каждого контроллера свой набор аннотаций.',
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'Ingress с маршрутизацией по host и path',
                                    code: 'apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: app-ingress\n  annotations:\n    nginx.ingress.kubernetes.io/rewrite-target: /\n    nginx.ingress.kubernetes.io/ssl-redirect: "true"\n    nginx.ingress.kubernetes.io/proxy-body-size: "10m"\n    nginx.ingress.kubernetes.io/proxy-read-timeout: "60"\n    cert-manager.io/cluster-issuer: letsencrypt-prod\nspec:\n  ingressClassName: nginx\n  tls:\n    - hosts:\n        - shop.example.com\n      secretName: shop-tls\n  rules:\n    - host: shop.example.com\n      http:\n        paths:\n          - path: /\n            pathType: Prefix\n            backend:\n              service:\n                name: shop-service\n                port:\n                  number: 80\n    - host: api.example.com\n      http:\n        paths:\n          - path: /v1\n            pathType: Prefix\n            backend:\n              service:\n                name: api-service\n                port:\n                  number: 8080',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '`ingressClassName: nginx` — какой контроллер обрабатывает этот Ingress',
                                        '`pathType: Prefix` — точное совпадение (`Exact`) или префикс (`Prefix`)',
                                        '`rewrite-target: /` — переписать URL перед отправкой в backend',
                                        '`proxy-body-size: "10m"` — максимальный размер тела запроса',
                                        '`ssl-redirect: "true"` — принудительный HTTPS',
                                        '`cert-manager.io/cluster-issuer` — автоматическая выдача TLS через cert-manager',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Аннотации — это конфиг Nginx, переданный «через Kubernetes». `nginx.ingress.kubernetes.io/proxy-read-timeout` соответствует `proxy_read_timeout` в nginx.conf. Если знаете Nginx-директиву, но не знаете аннотацию — ищите `nginx.ingress.kubernetes.io/<directive-name>` в [документации ingress-nginx](https://kubernetes.github.io/ingress-nginx/user-guide/nginx-configuration/annotations/).',
                                },
                              {
                                type: 'p',
                                text: 'Стандартная схема Ingress знает только host, path и backend, поэтому всё остальное живёт в аннотациях. `pathType` определяет сопоставление: `Exact` — точное, `Prefix` — по сегментам пути, `ImplementationSpecific` — на усмотрение контроллера (в ingress-nginx это regex при `use-regex`). `rewrite-target` переписывает путь, а группы захвата из регулярного выражения подставляются через `$1`, `$2`. Без `use-regex: "true"` regex-пути работать не будут.',
                              },
                              {
                                type: 'code',
                                caption: 'Маршруты с regex и переписыванием пути',
                                lang: 'yaml',
                                code: 'apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: shop\n  annotations:\n    nginx.ingress.kubernetes.io/use-regex: "true"\n    nginx.ingress.kubernetes.io/rewrite-target: /$2\n    nginx.ingress.kubernetes.io/proxy-body-size: "10m"\n    nginx.ingress.kubernetes.io/proxy-read-timeout: "60"\n    nginx.ingress.kubernetes.io/limit-rps: "20"\nspec:\n  ingressClassName: nginx\n  rules:\n    - host: shop.example.com\n      http:\n        paths:\n          - path: /api(/|$)(.*)\n            pathType: ImplementationSpecific\n            backend:\n              service: { name: api, port: { number: 8080 } }',
                              },
                              {
                                type: 'table',
                                caption: 'Аннотации, которые нужны чаще всего',
                                head: ['Аннотация', 'Аналог в nginx.conf'],
                                rows: [
                                  ['proxy-body-size', 'client_max_body_size'],
                                  ['proxy-read-timeout', 'proxy_read_timeout'],
                                  ['proxy-next-upstream', 'proxy_next_upstream'],
                                  ['limit-rps / limit-burst', 'limit_req_zone / limit_req'],
                                  ['limit-connections', 'limit_conn'],
                                  ['affinity / session-cookie-name', 'sticky cookie'],
                                  ['ssl-redirect / force-ssl-redirect', 'return 301 https://...'],
                                  ['server-snippet', 'произвольный код в server'],
                                ],
                              },
                              {
                                type: 'note',
                                text: '`configuration-snippet` и `server-snippet` дают произвольный nginx-код, но это дыра в безопасности: любой, кто может создать Ingress, получает доступ к конфигу прокси, включая чужие location. В multi-tenant кластерах эти аннотации отключают через `allow-snippet-annotations: "false"`. Предпочитайте типизированные аннотации и ConfigMap.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l14-s4',
                            title: 'Проверь себя: аннотации',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Что делает аннотация nginx.ingress.kubernetes.io/rewrite-target?',
                                options: [
                                    { id: 'a', text: 'Переписывает URL запроса перед отправкой в backend' },
                                    { id: 'b', text: 'Меняет имя сервиса' },
                                    { id: 'c', text: 'Включает TLS' },
                                    { id: 'd', text: 'Удаляет заголовки' },
                                ],
                                correct: ['a'],
                                explanation:
                                    'rewrite-target переписывает путь до отправки в backend. Например, внешний /api/users превращается в /users, если backend ожидает пути без префикса /api. Часто используется вместе с path: /api и rewrite-target: /, чтобы отрезать префикс.',
                            },
                        },
                        {
                            id: 'proxy-l14-s5',
                            title: 'TLS и cert-manager',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'TLS в Kubernetes обычно делается через **cert-manager** — контроллер, который автоматически получает и обновляет сертификаты. Он смотрит на аннотации Ingress и создаёт `Certificate`-объекты. Let\'s Encrypt-сертификат выдаётся по ACME-протоколу автоматически.',
                                },
                                {
                                    type: 'code',
                                    lang: 'yaml',
                                    caption: 'ClusterIssuer для Let\'s Encrypt',
                                    code: 'apiVersion: cert-manager.io/v1\nkind: ClusterIssuer\nmetadata:\n  name: letsencrypt-prod\nspec:\n  acme:\n    server: https://acme-v02.api.letsencrypt.org/directory\n    email: devops@example.com\n    privateKeySecretRef:\n      name: letsencrypt-prod-account-key\n    solvers:\n      - http01:\n          ingress:\n            class: nginx',
                                },
                                {
                                    type: 'p',
                                    text: '`http01` solver — cert-manager создаёт временный `Ingress` с `.well-known/acme-challenge/...`, Let\'s Encrypt приходит по HTTP, проверяет, что домен ваш, и выдаёт сертификат. После этого cert-manager кладёт его в `Secret` (в примере — `shop-tls`), который используется в `spec.tls` вашего Ingress.',
                                },
                                {
                                    type: 'note',
                                    text: 'Перед использованием `letsencrypt-prod` обязательно протестируйте на `letsencrypt-staging`. У staging-сертификата другой CA — браузер будет ругаться на «невалидный», но это правильно: если со staging всё работает, prod тоже заработает. У Let\'s Encrypt строгий rate limit на выдачу (5 ошибок в час), не жгите его на отладке.',
                                },
                              {
                                type: 'p',
                                text: 'cert-manager состоит из трёх компонентов: controller (создаёт и обновляет Certificate), webhook (валидирует CRD) и cainjector (подставляет CA в webhook-конфиги). Ресурсы: `Issuer` (в неймспейсе) и `ClusterIssuer` (глобальный), `Certificate` (что выпустить), `CertificateRequest` (внутренний шаг). С Ingress работает «shim»: увидев аннотацию `cert-manager.io/cluster-issuer`, контроллер сам создаёт Certificate и кладёт результат в указанный Secret.',
                              },
                              {
                                type: 'code',
                                caption: 'Явный Certificate вместо shim-аннотации',
                                lang: 'yaml',
                                code: 'apiVersion: cert-manager.io/v1\nkind: Certificate\nmetadata:\n  name: shop-tls\n  namespace: shop\nspec:\n  secretName: shop-tls\n  issuerRef:\n    name: letsencrypt-prod\n    kind: ClusterIssuer\n  commonName: shop.example.com\n  dnsNames:\n    - shop.example.com\n    - www.shop.example.com\n  duration: 2160h        # 90 дней\n  renewBefore: 720h      # за 30 дней до истечения',
                              },
                              {
                                type: 'table',
                                caption: 'HTTP-01 и DNS-01 в Kubernetes',
                                head: ['Критерий', 'HTTP-01', 'DNS-01'],
                                rows: [
                                  ['Wildcard', 'Нет', 'Да'],
                                  ['Входящий порт 80', 'Нужен', 'Не нужен'],
                                  ['Автоматизация', 'Через Ingress', 'Через API DNS-провайдера'],
                                  ['Скорость выдачи', 'Секунды', 'Зависит от TTL DNS'],
                                  ['Сложность', 'Низкая', 'Средняя'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Мониторьте срок действия через `certmanager_certificate_expiration_timestamp_seconds` и алерт «осталось меньше 14 дней». Обновление Certificate происходит автоматически, но только если работает controller и у него есть доступ к API. Если Secret обновился, а ingress-nginx не перечитал сертификат — проверьте, что контроллер видит Secret и что не отключён watch на нём.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l14-s6',
                            title: 'Расставьте шаги диагностики',
                            type: 'quiz',
                            quiz: {
                                kind: 'sorting',
                                question: 'Ingress отдаёт 503. Расставьте шаги диагностики в правильном порядке.',
                                items: [
                                    'Проверить, что pod backend запущен: kubectl get pods',
                                    'Проверить, что service backend имеет endpoints: kubectl get endpoints',
                                    'Проверить логи ingress-nginx-controller: kubectl logs',
                                    'Проверить Ingress-манифест: kubectl describe ingress',
                                    'Проверить, что ingressClassName совпадает с установленным контроллером',
                                ],
                                correct: [
                                    'Проверить, что pod backend запущен: kubectl get pods',
                                    'Проверить, что service backend имеет endpoints: kubectl get endpoints',
                                    'Проверить логи ingress-nginx-controller: kubectl logs',
                                    'Проверить Ingress-манифест: kubectl describe ingress',
                                    'Проверить, что ingressClassName совпадает с установленным контроллером',
                                ],
                                explanation:
                                    '503 от ingress — это «нет живого backend» или «контроллер не знает про Ingress». Сначала проверяем pod (жив ли), потом service endpoints (правильно ли селектор), потом логи контроллера (что он думает), потом сам Ingress-манифест, в конце — class name. 90% проблем — где-то в первых двух шагах.',
                            },
                        },
                    ],
                },
            ],
        },

        // ═════════════════════════════════════════════════════════════════════
        // Модуль 5. Практикум
        // ═════════════════════════════════════════════════════════════════════
        {
            id: 'proxy-m5',
            title: 'Практикум: настройка edge-прокси для SaaS',
            lessons: [
                {
                    id: 'proxy-l12',
                    title: 'Собираем всё вместе',
                    minutes: 25,
                    steps: [
                        {
                            id: 'proxy-l12-s1',
                            title: 'Сценарий',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'У нас SaaS-приложение: 3 backend-сервера с API на :8080, статика на S3, публичный домен `app.example.com`, три типа нагрузки — обычные API-запросы, загрузка файлов и страница логина. Нужно настроить edge-прокси на Nginx, чтобы всё работало быстро и безопасно. Пройдём по шагам.',
                                },
                              {
                                type: 'p',
                                text: 'Прежде чем писать конфиг, сценарий нужно разложить на потоки и посчитать нагрузку. API-запросы — короткие, чувствительные к задержке, их можно кэшировать только точечно. Загрузка файлов — длинные тела, которым нужен `proxy_request_buffering off` и большие таймауты. Логин — редкий, но критичный к брутфорсу. Статика — идеальный кандидат для кэша и долгого TTL. Для каждого потока свои лимиты и таймауты.',
                              },
                              {
                                type: 'table',
                                caption: 'Профили трафика и решения',
                                head: ['Поток', 'Профиль', 'Ключевые настройки'],
                                rows: [
                                  ['API', 'Высокий RPS, малые ответы', 'least_conn, keepalive, cache 5m, limit_req 20r/s'],
                                  ['Загрузка файлов', 'Долгие тела, 10–100 МБ', 'client_max_body_size 100m, request_buffering off, 300s'],
                                  ['Логин', 'Редкий, чувствительный', 'limit_req 5r/m, WAF, 429 + Retry-After'],
                                  ['Статика', 'Много запросов, файлы', 'sendfile, expires 1y, gzip/brotli static'],
                                  ['Health-checks', 'Частые, крошечные', 'Отдельный location без логов и лимитов'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Расчёт ёмкости: пиковый RPS × среднее время ответа = число одновременных запросов. Для 2000 RPS и 50 мс это 100 активных запросов, которые нужно разложить по трём backend-ам. Дальше считайте соединения: keepalive клиентов + keepalive к upstream + TLS-сессии. Ошибка новичка — считать только RPS и забыть про память под буферы и файловые дескрипторы.',
                              },
                              {
                                type: 'note',
                                text: 'Зафиксируйте сценарий в виде таблицы «поток → домен/путь → лимиты → кэш → таймауты» до написания конфига. Это дешевле, чем потом искать, почему загрузка 50 МБ обрывается через 60 секунд, а логин блокируется офисом за NAT.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l12-s2',
                            title: 'Шаг 1. Какой протокол выбрать',
                            type: 'quiz',
                            quiz: {
                                kind: 'multiple',
                                question: 'Какие протоколы стоит включить на edge для современного SaaS? (Выберите все подходящие.)',
                                options: [
                                    { id: 'a', text: 'TLS 1.2 и TLS 1.3' },
                                    { id: 'b', text: 'HTTP/2 для всех клиентов' },
                                    { id: 'c', text: 'HTTP/3 (QUIC) как опция через Alt-Svc' },
                                    { id: 'd', text: 'TLS 1.0 для совместимости со старыми браузерами' },
                                ],
                                correct: ['a', 'b', 'c'],
                                explanation:
                                    'TLS 1.2+1.3 — современный минимум. HTTP/2 — для мультиплексирования. HTTP/3 — опционально через Alt-Svc, с fallback на HTTP/2. TLS 1.0/1.1 отключены — уязвимы и не поддерживаются браузерами.',
                            },
                        },
                        {
                            id: 'proxy-l12-s3',
                            title: 'Шаг 2. TLS-конфиг',
                            type: 'quiz',
                            quiz: {
                                kind: 'multiple',
                                question: 'Какие директивы обязательны в TLS-конфиге на edge? (Выберите все подходящие.)',
                                options: [
                                    { id: 'a', text: 'ssl_protocols TLSv1.2 TLSv1.3' },
                                    { id: 'b', text: 'ssl_stapling on и ssl_stapling_verify on' },
                                    { id: 'c', text: 'add_header Strict-Transport-Security "max-age=63072000"' },
                                    { id: 'd', text: 'ssl_protocols SSLv3' },
                                ],
                                correct: ['a', 'b', 'c'],
                                explanation:
                                    'TLS 1.2+1.3, OCSP stapling и HSTS — современный стандарт. SSLv3 отключён из-за POODLE. Без stapling замедляется handshake, без HSTS — браузер может пойти по HTTP.',
                            },
                        },
                        {
                            id: 'proxy-l12-s4',
                            title: 'Nginx vs Apache vs Envoy',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Nginx появился в 2004 году как решение проблемы C10K (десять тысяч одновременных соединений) — Apache с моделью process-per-connection на это не был рассчитан. Nginx построен на **event loop** и асинхронном I/O: одно соединение — небольшой кусок памяти, а не процесс. Это даёт десятки тысяч соединений на одном сервере.',
                                },
                                {
                                    type: 'table',
                                    caption: 'Три прокси — три ниши',
                                    head: ['Свойство', 'Nginx', 'Apache HTTP Server', 'Envoy'],
                                    rows: [
                                        ['Архитектура', 'Event loop, async I/O', 'Process/thread per connection', 'Event loop, C++, Lyft'],
                                        ['Основная ниша', 'Reverse proxy, web server, статика', 'Классический web server с .htaccess', 'Service mesh, edge proxy, API gateway'],
                                        ['Конфигурация', 'Статический nginx.conf', 'httpd.conf / .htaccess', 'Динамическая через xDS API'],
                                        ['Hot reload', 'Да, через SIGHUP', 'Да, graceful restart', 'Полностью динамическая, без restart'],
                                        ['Экосистема', 'Огромная, миллионы статей', 'Огромная, но исторически', 'Быстро растёт, CNCF graduated'],
                                        ['Идеален для', 'Один сервер с понятным конфигом', 'PHP-хостинг, legacy', 'Микросервисы, Kubernetes, mesh'],
                                    ],
                                },
                              {
                                type: 'p',
                                text: 'Выбор прокси и его настроек проверяется нагрузочным тестом, а не интуицией. Минимальный набор: `wrk` или `hey` для HTTP/1.1, `h2load` для HTTP/2, `curl --http3` для проверки QUIC. Тестируйте не localhost, а через сеть, с TLS и keepalive — иначе получите оптимистичные цифры, которых не будет в проде.',
                              },
                              {
                                type: 'table',
                                caption: 'Что мерить и что это значит',
                                head: ['Метрика', 'Смысл', 'На что влияет'],
                                rows: [
                                  ['RPS при фиксированной задержке', 'Пропускная способность', 'Число worker-ов, CPU, keepalive'],
                                  ['p50 / p95 / p99 latency', 'Хвост задержек', 'Очереди, таймауты, slow backend'],
                                  ['Ошибки 5xx / таймауты', 'Стабильность', 'Health checks, ретраи'],
                                  ['CPU per 1000 RPS', 'Стоимость TLS и сжатия', 'Шифры, comp_level'],
                                  ['Connections active', 'Параллелизм', 'worker_connections, file descriptors'],
                                ],
                              },
                              {
                                type: 'code',
                                caption: 'Базовый прогон и снятие метрик',
                                lang: 'bash',
                                code: '# HTTP/1.1 keepalive, 4 потока, 100 соединений, 30 секунд\nwrk -t4 -c100 -d30s --latency https://app.example.com/api/health\n\n# HTTP/2\nh2load -n 100000 -c 100 -m 20 https://app.example.com/\n\n# Пока идёт тест — смотрим, что происходит на прокси\nwatch -n1 \'curl -s http://127.0.0.1:8081/stub_status\'\nss -s',
                              },
                              {
                                type: 'note',
                                text: 'Сравнивайте конфиги на одинаковом железе и одинаковом профиле трафика. Если тест упирается в CPU — смотрите, что ест ядро: TLS, сжатие или проксирование. Если в память — буферы и число соединений. И не делайте вывод «Nginx быстрее Apache» по одному прогону: разница почти всегда определяется настройками keepalive и TLS, а не самим прокси.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l12-s5',
                            title: 'Шаг 4. Сжатие',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Что сжимать в SaaS-приложении?',
                                options: [
                                    { id: 'a', text: 'HTML, CSS, JS, JSON, SVG через gzip/brotli' },
                                    { id: 'b', text: 'Всё подряд, включая JPEG и MP4' },
                                    { id: 'c', text: 'Только HTML' },
                                    { id: 'd', text: 'Ничего — трафик дешёвый' },
                                ],
                                correct: ['a'],
                                explanation:
                                    'Текстовые типы сжимаются хорошо. JPEG/PNG/MP4 уже сжаты — повторное сжатие вредит. Сжимайте HTML, CSS, JS, JSON, SVG.',
                            },
                        },
                        {
                            id: 'proxy-l12-s6',
                            title: 'Шаг 5. Rate limiting',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'Какая комбинация rate limit правильна для публичного API?',
                                options: [
                                    { id: 'a', text: 'limit_req 1000r/s на IP без burst — «чтобы точно никто не тормозил»' },
                                    { id: 'b', text: 'limit_req 10r/s с burst=20 на IP + отдельно жёсткий rate limit на /login (5r/m)' },
                                    { id: 'c', text: 'Только limit_conn 100 — этого достаточно' },
                                    { id: 'd', text: 'Rate limit не нужен, если backend за CDN' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'Разумный rate на API (10r/s с burst), жёсткий на /login (5r/m против брутфорса), лимит на IP. Слишком высокий rate (1000r/s) не защищает ни от чего. Только limit_conn без limit_req — половина защиты. CDN не отменяет rate limit на origin.',
                            },
                        },
                        {
                            id: 'proxy-l12-s7',
                            title: 'Шаг 6. Балансировка',
                            type: 'quiz',
                            quiz: {
                                kind: 'matching',
                                question: 'Сопоставьте тип нагрузки и метод балансировки.',
                                pairs: [
                                    { left: 'Stateless REST API', right: 'round-robin или least_conn' },
                                    { left: 'Загрузка больших файлов', right: 'least_conn' },
                                    { left: 'Legacy с сессией в памяти', right: 'hash $cookie_sessionid' },
                                    { left: 'Большой пул (100+ нод)', right: 'random two' },
                                ],
                                explanation:
                                    'Stateless API — любой метод. Загрузка файлов (долгие соединения) — least_conn. Legacy с сессией — hash по cookie. Большой пул — random two (power-of-two-choices).',
                            },
                        },
                        {
                            id: 'proxy-l12-s8',
                            title: 'Шаг 7. Метрики и алерты',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Без мониторинга прокси — чёрный ящик. Включите `stub_status` и `nginx-prometheus-exporter`, чтобы видеть ключевые метрики. Настройте алерты на аномалии.',
                                },
                                {
                                    type: 'code',
                                    lang: 'text',
                                    caption: 'stub_status для Prometheus',
                                    code: 'server {\n    listen 127.0.0.1:8081;\n    location /stub_status {\n        stub_status;\n        allow 127.0.0.1;\n        deny all;\n    }\n}\n\n# nginx-prometheus-exporter --nginx.scrape-uri=http://127.0.0.1:8081/stub_status',
                                },
                                {
                                    type: 'list',
                                    items: [
                                        '**Active connections** — если растёт линейно, что-то держит соединения (slow loris, утечка keepalive)',
                                        '**Requests per second** — аномальный рост = атака, аномальное падение = сломалось',
                                        '**Cache hit rate** — если упал, backend перегружен',
                                        '**Upstream response time p95** — если вырос, backend тормозит',
                                        '**4xx / 5xx rate** — 429 растёт = rate limit срабатывает, 5xx = backend падает',
                                    ],
                                },
                                {
                                    type: 'note',
                                    text: 'Алерты: «5xx > 1% за 5 минут», «cache hit rate < 50% на статике», «active connections > 10k», «429 на /login > 100 в минуту». Три-четыре алерта покрывают 90% инцидентов. Без них вы узнаете о проблеме от пользователей.',
                                },
                              {
                                type: 'p',
                                text: '`stub_status` отдаёт пять чисел: активные соединения, принятые, обработанные, запросы и состояние (reading/writing/waiting). Это минимум, но по нему уже видно: растёт `waiting` — держатся idle keepalive; растёт `reading` — клиенты присылают медленно; `writing` — отдаём медленно. Экспортёр превращает это в `nginx_connections_active`, `nginx_http_requests_total` и `nginx_connections_reading`. Логи с `buffer` и `flush` снижают число syscall-ов, но помните о потере последних секунд при падении пода: для аудита держите отдельный несжатый поток.',
                              },
                              {
                                type: 'code',
                                caption: 'JSON-лог и метрики upstream',
                                lang: 'nginx',
                                code: 'log_format json escape=json\n  \'{"time":"$time_iso8601","host":"$host","uri":"$request_uri",\'\n  \'"status":$status,"bytes":$body_bytes_sent,\'\n  \'"rt":$request_time,"urt":"$upstream_response_time",\'\n  \'"cache":"$upstream_cache_status","upstream":"$upstream_addr",\'\n  \'"proto":"$server_protocol","ssl":"$ssl_protocol"}\';\n\naccess_log /var/log/nginx/access.json json buffer=64k flush=5s;',
                              },
                              {
                                type: 'table',
                                caption: 'Метрики и разумные пороги',
                                head: ['Метрика', 'Алерт', 'Что проверить'],
                                rows: [
                                  ['5xx rate', '> 1% за 5 мин', 'Backend, upstream-таймауты'],
                                  ['p95 upstream response', '> 2× baseline', 'Медленный запрос, БД'],
                                  ['Cache hit rate', '< 50% на статике', 'Ключ, TTL, Set-Cookie'],
                                  ['Active connections', '> 80% лимита', 'worker_connections, fd'],
                                  ['429 rate на /login', '> 100/мин', 'Атака или баг клиента'],
                                  ['4xx rate', 'Резкий рост', 'Сломанный деплой, ссылки'],
                                ],
                              },
                              {
                                type: 'note',
                                text: 'Три-четыре алерта покрывают большинство инцидентов, но они должны быть привязаны к SLO, а не к «красивым числам». Например: «доля 5xx выше 1% пять минут подряд» и «p95 ответа API выше 500 мс». Без SLO вы будете либо спать сквозь инцидент, либо просыпаться от каждого всплеска.',
                              },
                            ],
                        },
                        {
                            id: 'proxy-l12-s9',
                            title: 'Шаг 8. Когда добавить Envoy',
                            type: 'quiz',
                            quiz: {
                                kind: 'single',
                                question: 'В какой момент SaaS стоит добавить Envoy к существующему Nginx?',
                                options: [
                                    { id: 'a', text: 'Сразу, Envoy всегда лучше Nginx' },
                                    { id: 'b', text: 'Когда появился Kubernetes и нужна динамическая конфигурация без restart, mesh, mTLS между сервисами' },
                                    { id: 'c', text: 'Когда на Nginx закончилась лицензия' },
                                    { id: 'd', text: 'Никогда, Envoy — хайп' },
                                ],
                                correct: ['b'],
                                explanation:
                                    'Envoy оправдан в динамической среде: Kubernetes, mesh, частые деплои, mTLS east-west. Для статического edge-прокси на одном сервере Nginx проще и достаточен. Nginx на edge + Envoy внутри — рабочая архитектура.',
                            },
                        },
                        {
                            id: 'proxy-l12-s10',
                            title: 'Шаг 9. Troubleshooting',
                            type: 'quiz',
                            quiz: {
                                kind: 'sorting',
                                question: 'Расставьте шаги диагностики «сайт отдаёт 502 Bad Gateway».',
                                items: [
                                    'Проверить error_log Nginx — какая именно ошибка',
                                    'Проверить, что upstream-сервис живой (curl /health)',
                                    'Проверить, что Nginx может достучаться до backend (telnet, ss)',
                                    'Проверить конфиг backend (listen, port, привязка к интерфейсу)',
                                    'Исправить причину и перезагрузить Nginx (nginx -s reload)',
                                ],
                                correct: [
                                    'Проверить error_log Nginx — какая именно ошибка',
                                    'Проверить, что upstream-сервис живой (curl /health)',
                                    'Проверить, что Nginx может достучаться до backend (telnet, ss)',
                                    'Проверить конфиг backend (listen, port, привязка к интерфейсу)',
                                    'Исправить причину и перезагрузить Nginx (nginx -s reload)',
                                ],
                                explanation:
                                    '502 = «bad gateway»: Nginx не смог получить валидный ответ от backend. Сначала логи (там точная причина), потом живой ли сервис, потом сетевая доступность, потом его конфиг. Только после исправления — reload.',
                            },
                        },
                        {
                            id: 'proxy-l12-s11',
                            title: 'Итог',
                            type: 'theory',
                            blocks: [
                                {
                                    type: 'p',
                                    text: 'Вы прошли путь от идеи до почти готового edge-прокси: TLS, HTTP/2 и HTTP/3, кэш статики, сжатие, rate limit, балансировка, мониторинг. Дальше — только практика на реальных сценариях и чтение документации к вашей инфраструктуре.',
                                },
                                {
                                    type: 'note',
                                    text: 'Главный принцип: прокси — не «магия», а набор конкретных задач, каждая из которых решается конкретными директивами. Понимая задачу, вы найдёте директиву. Не наоборот. Начните с простого конфига, добавьте TLS, потом кэш, потом rate limit — по одному изменению за раз, с проверкой каждой итерации.',
                                },
                              {
                                type: 'table',
                                caption: 'Чек-лист перед продакшеном',
                                head: ['Область', 'Проверка', 'Команда/место'],
                                rows: [
                                  ['Конфиг', 'Валиден и версионирован', 'nginx -t, git, CI'],
                                  ['TLS', 'Цепочка, срок, OCSP, HSTS', 'openssl s_client -status'],
                                  ['Протоколы', 'HTTP/2 включён, HTTP/3 осознанно', '$server_protocol в логах'],
                                  ['Кэш', 'Ключ, TTL, hit rate', '$upstream_cache_status'],
                                  ['Сжатие', 'Только текстовые типы, Vary', 'curl -H Accept-Encoding'],
                                  ['Лимиты', '429, burst, таймауты', 'stub_status, логи 429'],
                                  ['Балансировка', 'Health checks, keepalive', 'upstream-логи'],
                                  ['Наблюдаемость', 'Метрики, логи, алерты', 'Prometheus + exporter'],
                                ],
                              },
                              {
                                type: 'p',
                                text: 'Дальше — эксплуатация: обновление сертификатов, ротация конфигов через ревью, регулярная проверка лимитов под растущую нагрузку и разбор инцидентов. Прокси редко ломается сам; чаще ломается стык: backend стал медленнее, сертификат не продлился, ключ кэша изменился после релиза. Поэтому наблюдаемость важнее любой отдельной директивы.',
                              },
                              {
                                type: 'note',
                                text: 'Хорошее правило: каждое изменение конфига — отдельный коммит с объяснением «зачем», проверкой `nginx -t` и планом отката. Тогда через полгода вы сможете понять, почему в конфиге стоит именно этот `burst=37`, и не будете бояться его трогать.',
                              },
                              {
                                type: 'p',
                                text: 'Если проект уже в проде и всё это не сделано, не переделывайте всё сразу. Начните с трёх вещей: `nginx -t` в CI, мониторинг срока сертификата и stub_status с exporter-ом. Это даёт больше, чем любая отдельная оптимизация, и почти не требует изменений в конфиге.',
                              },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};