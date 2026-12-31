import type { CourseIcon } from './types';

export interface CourseMeta {
  slug: string;
  title: string;
  subtitle: string;
  description?: string;
  level: 'Новичок' | 'Средний' | 'Продвинутый';
  tags: string[];
  accent: string;
  icon: CourseIcon;
  lessons: number;
  steps: number;
  minutes: number;
}

/** Лёгкие метаданные каталога: без модулей и контента уроков. */
export const baseCatalog: CourseMeta[] = [
    {
      "slug": "informatics-basics",
      "title": "Информатика с нуля: биты, байты и системы счисления",
      "subtitle": "Понятный школьный курс о том, как информация превращается в цифры",
      "description": "Курс для тех, кто начинает с самого начала и хочет понять, что стоит за словами «бит», «байт», «двоичная система» и «кодировка». Без программирования и сложной математики: аналогии, исторические факты, примеры из жизни и практика на каждом уроке. Разберём, как компьютер хранит числа, текст, картинки, звук и почему это важно для интернета, программ и безопасности.",
      "level": "Новичок",
      "tags": [
        "Информатика",
        "Основы",
        "Биты",
        "Системы счисления",
        "Данные"
      ],
      "accent": "#7C3AED",
      "icon": "cs",
      "lessons": 10,
      "steps": 50,
      "minutes": 240
    },
    {
      "slug": "cs-basics",
      "title": "CS50: Основы информатики на C",
      "subtitle": "Компиляция, память, указатели, структуры данных и алгоритмы",
      "description": "Дружелюбный вводный курс в духе Harvard CS50 на языке C. Начинается с отдельного модуля «Старт для новичков»: что такое программа, как работает компилятор, первая программа и чтение ошибок — без предположений об опыте. Дальше — типы и управляющие конструкции, функции и массивы, строки и память, указатели и malloc, структуры и файлы, алгоритмы и структуры данных, отладка и итоговый проект.",
      "level": "Новичок",
      "tags": [
        "C",
        "CS50",
        "Информатика",
        "Алгоритмы",
        "Память"
      ],
      "accent": "#A51C30",
      "icon": "cs",
      "lessons": 21,
      "steps": 105,
      "minutes": 650
    },
    {
      "slug": "linux-basics",
      "title": "Linux: с нуля до уверенного пользователя",
      "subtitle": "Терминал, файловая система, права и пакеты — база для DevOps и не только",
      "description": "Курс для тех, кто хочет уверенно работать в Linux: от первого входа в терминал до управления правами и установки пакетов. Разберём дистрибутивы — десктопные, серверные и российские (РЕД ОС, Альт, Astra), файловую систему FHS, навигацию, права chmod/chown, чтение и поиск в файлах. Каждая команда закрепляется практикой.",
      "level": "Новичок",
      "tags": [
        "Linux",
        "CLI",
        "DevOps"
      ],
      "accent": "#fcc624",
      "icon": "linux",
      "lessons": 27,
      "steps": 148,
      "minutes": 715
    },
    {
      "slug": "storage-filesystems",
      "title": "Диски, файловые системы и монтирование",
      "subtitle": "От /dev/sda и GPT до ext4, XFS, Btrfs, fstab, LVM, RAID и LUKS",
      "description": "Практический курс про хранение данных в Linux: как ядро видит диски и разделы, чем отличаются MBR и GPT, как устроены ext4, XFS, Btrfs, ZFS, FAT/exFAT и NTFS, как создать файловую систему и безопасно смонтировать её через fstab. Разберём LVM, RAID, LUKS, swap, SMART, диагностику «диск заполнен», производительность и бэкапы. Много команд и реальных сценариев.",
      "level": "Средний",
      "tags": [
        "Linux",
        "Диски",
        "Файловые системы",
        "Storage",
        "DevOps"
      ],
      "accent": "#0EA5E9",
      "icon": "linux",
      "lessons": 10,
      "steps": 50,
      "minutes": 270
    },
    {
      "slug": "git-basics",
      "title": "Git и командная работа",
      "subtitle": "Версионирование, ветки, PR, хуки, bisect, submodules и модели ветвления",
      "description": "Курс для тех, кто хочет уверенно работать с Git в команде. Разберём три состояния, ветки, слияния и конфликты, удалённые репозитории и pull request, а также продвинутые приёмы: rebase, reset, revert, stash, reflog, git hooks, worktree, bisect, signing, submodules/subtree и модели ветвления. Всё на конкретных примерах — от первого commit до спасения потерянных коммитов.",
      "level": "Средний",
      "tags": [
        "Git",
        "VCS",
        "Командная работа"
      ],
      "accent": "#f05032",
      "icon": "git",
      "lessons": 18,
      "steps": 101,
      "minutes": 465
    },
    {
      "slug": "networks-http",
      "title": "Сети и HTTP",
      "subtitle": "OSI, TCP/IP, DNS, HTTP/2, TLS и WebSocket — как на самом деле работает интернет",
      "description": "Курс для тех, кто хочет понимать, что происходит между браузером и сервером. Разберём модель OSI, IP-адресацию и порты, DNS, TCP и UDP, HTTP-методы и статусы, HTTPS и TLS-рукопожатие, HTTP/2 и HTTP/3, прокси и балансировщики. Каждая тема — с практикой: curl, dig, traceroute, tcpdump. Без этого курса API-тестирование и DevOps — магия.",
      "level": "Средний",
      "tags": [
        "Сети",
        "HTTP",
        "DevOps"
      ],
      "accent": "#4a90d9",
      "icon": "network",
      "lessons": 11,
      "steps": 62,
      "minutes": 360
    },
    {
      "slug": "algorithms",
      "title": "Алгоритмы и структуры данных (Python)",
      "subtitle": "Сложность, структуры данных, паттерны задач и подготовка к интервью",
      "description": "Алгоритмы на Python для собеседований и работы: Big O, массивы/строки/хеш-таблицы, списки/стеки/очереди, деревья/кучи, сортировки и поиск, рекурсия и DP, графы, жадные алгоритмы, two pointers/sliding window, префиксные суммы, бинарный поиск по ответу, backtracking и mock-интервью.",
      "level": "Средний",
      "tags": [
        "Алгоритмы",
        "Структуры данных",
        "Python",
        "Интервью",
        "CS"
      ],
      "accent": "#8B5CF6",
      "icon": "algo",
      "lessons": 16,
      "steps": 80,
      "minutes": 510
    },
    {
      "slug": "sql-basics",
      "title": "SQL: основы",
      "subtitle": "SELECT, JOIN, агрегаты, строки, даты и UNION — от первого запроса до реальных задач",
      "description": "Курс для тех, кто хочет уверенно писать SQL-запросы с нуля: от простого SELECT до JOIN-ов, агрегатов, строковых функций и функций для работы с датами, UNION и CASE. Каждая тема закрепляется практикой на реальной схеме интернет-магазина. Без «академического» SQL — только то, что нужно QA, backend-разработчику и аналитику.",
      "level": "Новичок",
      "tags": [
        "SQL",
        "Базы данных",
        "Backend"
      ],
      "accent": "#e38c00",
      "icon": "sql",
      "lessons": 15,
      "steps": 84,
      "minutes": 400
    },
    {
      "slug": "sql-advanced",
      "title": "SQL: продвинуто",
      "subtitle": "Подзапросы, индексы, транзакции, EXPLAIN, оконные функции, JSONB и миграции",
      "description": "Продвинутый курс по SQL для тех, кто уже уверенно пишет SELECT и JOIN. Разберём подзапросы и CTE, индексы (B-tree, GIN, составные), транзакции и уровни изоляции, EXPLAIN и оптимизацию, оконные функции, рекурсивные CTE, JSONB, представления и миграции схемы. Практикум — комплексный экзамен.",
      "level": "Средний",
      "tags": [
        "SQL",
        "PostgreSQL",
        "Оптимизация",
        "Backend"
      ],
      "accent": "#e38c00",
      "icon": "sql-advanced",
      "lessons": 13,
      "steps": 75,
      "minutes": 445
    },
    {
      "slug": "data-engineering",
      "title": "Data engineering: пайплайны и хранилища",
      "subtitle": "DWH, ETL/ELT, Airflow, dbt, качество данных и стриминг",
      "description": "Практический курс по data engineering: жизненный цикл данных и хранилища, моделирование DWH и SCD, ETL/ELT и инкрементальные загрузки, Airflow и dbt, качество данных и контракты, Kafka и потоковая обработка, оркестрация, стоимость и итоговый пайплайн.",
      "level": "Средний",
      "tags": [
        "Data Engineering",
        "DWH",
        "Airflow",
        "dbt",
        "Kafka"
      ],
      "accent": "#0EA5E9",
      "icon": "data",
      "lessons": 10,
      "steps": 50,
      "minutes": 300
    },
    {
      "slug": "redis",
      "title": "Redis: кэш, структуры данных и стримы",
      "subtitle": "Структуры, кэширование, persistence, Cluster и production-практика",
      "description": "Redis от основ до эксплуатации: строки, хэши, множества и sorted sets, TTL и eviction, cache-aside и stampede, rate limiting на Lua, RDB/AOF, репликация, Sentinel, Cluster, Streams, безопасность и мониторинг.",
      "level": "Средний",
      "tags": [
        "Redis",
        "Кэширование",
        "Backend",
        "Данные",
        "DevOps"
      ],
      "accent": "#DC382D",
      "icon": "redis",
      "lessons": 14,
      "steps": 70,
      "minutes": 410
    },
    {
      "slug": "mongodb",
      "title": "MongoDB и NoSQL",
      "subtitle": "Документная модель, индексы, агрегации, репликация и шардирование",
      "description": "MongoDB для инженеров: BSON и документная модель, CRUD и операторы, индексы и explain, aggregation pipeline, транзакции и read/write concern, моделирование данных, replica set, шардирование, производительность, безопасность, бэкапы и антипаттерны.",
      "level": "Средний",
      "tags": [
        "MongoDB",
        "NoSQL",
        "Базы данных",
        "Backend",
        "Данные"
      ],
      "accent": "#47A248",
      "icon": "mongo",
      "lessons": 12,
      "steps": 65,
      "minutes": 390
    },
    {
      "slug": "postgresql-deep",
      "title": "PostgreSQL: глубоко",
      "subtitle": "MVCC, WAL, VACUUM, EXPLAIN, индексы, партиционирование, репликация, PITR и pgvector",
      "description": "Третий курс по SQL — теперь про сам PostgreSQL. Разберём внутренности (MVCC, WAL, VACUUM, autovacuum), производительность (EXPLAIN с BUFFERS, индексы GiST/GIN/BRIN, партиционирование), JSONB и полнотекстовый поиск, расширения (pg_stat_statements, pg_trgm, pgvector), репликацию и бэкапы (PITR, pgBackRest), PgBouncer, Row-Level Security и PL/pgSQL. Практикум — комплексный экзамен.",
      "level": "Продвинутый",
      "tags": [
        "PostgreSQL",
        "SQL",
        "Performance",
        "Backend",
        "DevOps"
      ],
      "accent": "#336791",
      "icon": "sql-advanced",
      "lessons": 20,
      "steps": 106,
      "minutes": 580
    },
    {
      "slug": "python-basics",
      "title": "Python: основы",
      "subtitle": "Синтаксис, коллекции, функции и первые программы — фундамент для QA и автоматизации",
      "description": "Курс для тех, кто впервые программирует на Python. Разберётесь с переменными, операторами, условиями, циклами, коллекциями (списки, кортежи, словари, множества), функциями, файлами и обработкой ошибок. Плюс — list comprehensions и сортировка по ключу. Каждая тема закрепляется практикой: без «Hello, World» на 10 уроков — сразу к делу.",
      "level": "Новичок",
      "tags": [
        "Python",
        "Основы",
        "Программирование"
      ],
      "accent": "#3776ab",
      "icon": "python",
      "lessons": 15,
      "steps": 80,
      "minutes": 345
    },
    {
      "slug": "go-basics",
      "title": "Go с нуля: первые шаги",
      "subtitle": "От первой программы до своих функций, коллекций и мини-проекта",
      "description": "Спокойный вводный курс по Go для тех, кто ещё не программировал или пробовал другие языки. Начинаем с установки и hello world, разбираем переменные, условия, циклы, функции, срезы, мапы, структуры, указатели, интерфейсы и ошибки. В конце — пакеты, тесты и небольшой проект. Без гонки за concurrency: сначала уверенный фундамент.",
      "level": "Новичок",
      "tags": [
        "Go",
        "Основы",
        "Backend",
        "Программирование"
      ],
      "accent": "#00ADD8",
      "icon": "go",
      "lessons": 11,
      "steps": 55,
      "minutes": 305
    },
    {
      "slug": "csharp-basics",
      "title": "C#: основы",
      "subtitle": ".NET, типы, ООП, коллекции, LINQ и async",
      "description": "C# с нуля: платформа .NET и CLR, типы и операторы, классы/структуры/интерфейсы, records и generics, коллекции и LINQ, исключения и nullable, файлы и JSON, async/await и консольный мини-проект.",
      "level": "Новичок",
      "tags": [
        "C#",
        ".NET",
        "Backend",
        "ООП",
        "LINQ"
      ],
      "accent": "#512BD4",
      "icon": "csharp",
      "lessons": 12,
      "steps": 60,
      "minutes": 397
    },
    {
      "slug": "python-advanced",
      "title": "Python: продвинуто",
      "subtitle": "ООП, декораторы, генераторы, async, типизация и многопоточность",
      "description": "Курс для тех, кто уже уверенно пишет на Python и хочет перейти на следующий уровень. Разберём ООП (классы, наследование, dataclass, магические методы, Page Object), декораторы (functools.wraps, декораторы с параметрами, pytest-маркеры), генераторы, async/await (event loop, gather, TaskGroup, httpx, pytest-asyncio), типизацию (Type hints, mypy, pyright, pre-commit), виртуальные окружения (venv, uv), многопоточность (GIL, threading, ThreadPoolExecutor, Lock, multiprocessing) и параллельный запуск тестов (pytest-xdist, Playwright). Практикум — комплексный экзамен.",
      "level": "Средний",
      "tags": [
        "Python",
        "ООП",
        "Async",
        "Типизация"
      ],
      "accent": "#3776ab",
      "icon": "python-advanced",
      "lessons": 20,
      "steps": 106,
      "minutes": 560
    },
    {
      "slug": "fastapi-backend",
      "title": "FastAPI и асинхронный backend",
      "subtitle": "ASGI, Pydantic, SQLAlchemy, auth, тесты и деплой",
      "description": "От первого эндпоинта до production-сервиса: async/await, зависимости, базы данных и миграции, JWT-аутентификация, фоновые задачи, WebSocket и SSE, тесты, Docker/Kubernetes и наблюдаемость.",
      "level": "Средний",
      "tags": [
        "Python",
        "FastAPI",
        "Backend",
        "API",
        "Async"
      ],
      "accent": "#009688",
      "icon": "fastapi",
      "lessons": 16,
      "steps": 80,
      "minutes": 455
    },
    {
      "slug": "go",
      "title": "Go для DevOps и backend",
      "subtitle": "Синтаксис, concurrency, HTTP-сервисы, тесты и production",
      "description": "Go с нуля до production-сервиса: типы и интерфейсы, ошибки, срезы и мапы, горутины и каналы, context и sync, HTTP и middleware, JSON и БД, тесты и бенчмарки, pprof, structured logging, Docker и graceful shutdown, CLI и client-go.",
      "level": "Средний",
      "tags": [
        "Go",
        "Backend",
        "DevOps",
        "Concurrency",
        "API"
      ],
      "accent": "#00ADD8",
      "icon": "go",
      "lessons": 16,
      "steps": 80,
      "minutes": 500
    },
    {
      "slug": "csharp-advanced",
      "title": "C#: продвинуто",
      "subtitle": "Generics, EF Core, ASP.NET Core, тесты и деплой",
      "description": "Продвинутый C#: generics и variance, delegates/events, async streams, EF Core и миграции, LINQ to Entities, minimal API и DI, middleware и auth, xUnit-тесты, фоновые сервисы, Docker и наблюдаемость.",
      "level": "Средний",
      "tags": [
        "C#",
        ".NET",
        "ASP.NET Core",
        "EF Core",
        "Backend"
      ],
      "accent": "#512BD4",
      "icon": "csharp",
      "lessons": 12,
      "steps": 60,
      "minutes": 420
    },
    {
      "slug": "java-spring",
      "title": "Java и Spring Boot: backend-разработка",
      "subtitle": "JVM, современный Java, Spring Boot 4, REST, JPA, безопасность и production",
      "description": "Практический маршрут от устройства JVM и современного Java до production-backend на Spring Boot 4.2: объектная модель, generics, коллекции, Stream API, исключения, виртуальные потоки, DI, REST, Bean Validation, Spring Data JPA, транзакции, Spring Security, тестирование и контейнеризация.",
      "level": "Средний",
      "tags": [
        "Java",
        "Spring Boot",
        "JVM",
        "Backend",
        "REST",
        "JPA",
        "PostgreSQL"
      ],
      "accent": "#E76F00",
      "icon": "java",
      "lessons": 24,
      "steps": 120,
      "minutes": 815
    },
    {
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
      "lessons": 12,
      "steps": 60,
      "minutes": 420
    },
    {
      "slug": "html-css",
      "title": "Основы вёрстки: HTML и CSS",
      "subtitle": "Семантика, каскад, Flexbox/Grid, адаптивность и доступность",
      "description": "Вёрстка с нуля: структура HTML и семантика, формы и медиа, доступность; каскад, специфичность и box model; Flexbox и Grid, адаптивность и container queries; типографика и CSS-переменные, позиционирование и stacking; компоненты и состояния; организация CSS, производительность и практикум с адаптивной страницей.",
      "level": "Новичок",
      "tags": [
        "HTML",
        "CSS",
        "Frontend",
        "Вёрстка",
        "Доступность"
      ],
      "accent": "#E34F26",
      "icon": "html",
      "lessons": 12,
      "steps": 65,
      "minutes": 365
    },
    {
      "slug": "javascript",
      "title": "JavaScript: основы",
      "subtitle": "Типы, функции, массивы, асинхронность, DOM и современный tooling",
      "description": "JavaScript с нуля до уверенного уровня. Начинается с модуля «Старт для новичков»: что такое JavaScript, консоль, первая программа на странице, переменные и простые типы — без предположений об опыте. Дальше — функции и замыкания, объекты/массивы и функциональные методы, промисы и async/await, event loop, DOM и события, модули и npm, классы и прототипы, практикум с fetch и интерактивной страницей.",
      "level": "Новичок",
      "tags": [
        "JavaScript",
        "Frontend",
        "Web",
        "Async",
        "DOM"
      ],
      "accent": "#EAB308",
      "icon": "js",
      "lessons": 15,
      "steps": 80,
      "minutes": 493
    },
    {
      "slug": "typescript",
      "title": "TypeScript",
      "subtitle": "Типы, generics, narrowing, модули и типизированный фронтенд",
      "description": "TypeScript для фронтенда и не только: зачем типы, tsconfig и компиляция, базовые типы и вывод, union/литералы и narrowing, generics и утилитарные типы, интерфейсы/классы, type guards и satisfies, модули и декларации, DOM/fetch и runtime-валидация, конфигурация, тестирование и практикум с типизированным API-клиентом.",
      "level": "Средний",
      "tags": [
        "TypeScript",
        "Frontend",
        "Типы",
        "JavaScript",
        "Web"
      ],
      "accent": "#3178C6",
      "icon": "ts",
      "lessons": 12,
      "steps": 65,
      "minutes": 412
    },
    {
      "slug": "react",
      "title": "React 19: компоненты и приложения",
      "subtitle": "JSX, состояние, эффекты, данные, роутинг и тесты на современном React",
      "description": "Практический курс по React 19 для тех, кто уже знает JavaScript и TypeScript: компоненты и JSX, состояние и формы, эффекты и загрузка данных, Context/useReducer, React Router, производительность, Suspense и тестирование через Vitest + Testing Library.",
      "level": "Средний",
      "tags": [
        "React",
        "JSX",
        "Hooks",
        "Frontend",
        "TypeScript"
      ],
      "accent": "#61DAFB",
      "icon": "react",
      "lessons": 12,
      "steps": 60,
      "minutes": 420
    },
    {
      "slug": "nextjs",
      "title": "Next.js: App Router и серверный React",
      "subtitle": "Server Components, данные, Server Actions, маршруты и деплой",
      "description": "Практический курс по Next.js для тех, кто уже знает React: App Router, layouts и pages, Server Components и клиентские границы, загрузка и кэширование данных, loading/error/not-found, Server Actions и формы, динамические маршруты, Route Handlers, middleware, тестирование и деплой.",
      "level": "Средний",
      "tags": [
        "Next.js",
        "React",
        "App Router",
        "SSR",
        "Fullstack"
      ],
      "accent": "#111111",
      "icon": "nextjs",
      "lessons": 12,
      "steps": 60,
      "minutes": 420
    },
    {
      "slug": "frontend-performance",
      "title": "Производительность и доступность фронтенда",
      "subtitle": "Core Web Vitals, критический путь, React-профилирование, WCAG и автотесты a11y",
      "description": "Практический курс о том, как сделать фронтенд быстрым и доступным: Core Web Vitals и RUM, критический путь и код-сплиттинг, изображения и шрифты, профилирование React, семантика и клавиатура, ARIA и скринридеры, контраст и motion, аудит и автоматические проверки доступности в CI.",
      "level": "Средний",
      "tags": [
        "Performance",
        "Accessibility",
        "Core Web Vitals",
        "WCAG",
        "Frontend"
      ],
      "accent": "#E11D48",
      "icon": "performance",
      "lessons": 8,
      "steps": 40,
      "minutes": 240
    },
    {
      "slug": "qa-fundamentals",
      "title": "QA: основы",
      "subtitle": "Тестирование с нуля: теория ISTQB, тест-дизайн, баг-репорты и первый автотест на pytest",
      "description": "Курс для тех, кто хочет освоить профессию тестировщика с нуля. Разберём виды и уровни тестирования, техники тест-дизайна, работу с требованиями и баг-репортами, основы API-тестирования и первый автотест на pytest. Всё на практических примерах — без воды.",
      "level": "Новичок",
      "tags": [
        "QA",
        "Тестирование",
        "pytest"
      ],
      "accent": "#0e9f6e",
      "icon": "flask",
      "lessons": 20,
      "steps": 108,
      "minutes": 490
    },
    {
      "slug": "js-testing",
      "title": "Тестирование JS/TS: Vitest, RTL и Playwright",
      "subtitle": "Юнит-тесты, компоненты, сеть, e2e и CI без хрупких тестов",
      "description": "Практический курс по тестированию современного JavaScript и TypeScript: Vitest и assertions, моки и таймеры, Testing Library и userEvent, MSW для сети, тестирование async-компонентов, Playwright e2e, покрытие и CI.",
      "level": "Средний",
      "tags": [
        "Testing",
        "Vitest",
        "Testing Library",
        "Playwright",
        "TypeScript"
      ],
      "accent": "#F59E0B",
      "icon": "testing",
      "lessons": 8,
      "steps": 40,
      "minutes": 240
    },
    {
      "slug": "qa-automation",
      "title": "QA Automation",
      "subtitle": "Pytest, Playwright, API, SQL, нагрузка, безопасность и мобильное тестирование",
      "description": "Курс для тех, кто уже умеет тестировать руками и хочет автоматизировать. Разберём pytest углублённо (фикстуры, mock, схемы), Playwright (локаторы, trace viewer, API-клиент, перехват сети, CI), SQL для проверки данных, нагрузочное тестирование с Locust и метриками, безопасность (OWASP, SQLi, XSS, IDOR, CSRF, Burp/ZAP), мобильное тестирование и accessibility. Каждая тема — с практикой.",
      "level": "Средний",
      "tags": [
        "QA",
        "Автоматизация",
        "Playwright",
        "pytest",
        "Безопасность"
      ],
      "accent": "#0e9f6e",
      "icon": "qa-automation",
      "lessons": 42,
      "steps": 222,
      "minutes": 1140
    },
    {
      "slug": "jmeter",
      "title": "Apache JMeter: нагрузочное тестирование",
      "subtitle": "От первого Test Plan до distributed-нагрузки, анализа p95 и CI",
      "description": "Практический курс по Apache JMeter для тестировщиков и DevOps: как собрать Test Plan, настроить Thread Group и профиль нагрузки, параметризовать данные через CSV, извлечь токен через JSON Extractor, добавить assertions и timers, запустить тест без GUI, распределить нагрузку и разобрать отчёт. Без «клик-клик» без понимания: разберём, что именно измеряет JMeter и как не получить красивые, но бесполезные цифры.",
      "level": "Средний",
      "tags": [
        "JMeter",
        "QA",
        "Нагрузочное тестирование",
        "Performance",
        "DevOps"
      ],
      "accent": "#D22128",
      "icon": "qa-automation",
      "lessons": 9,
      "steps": 45,
      "minutes": 275
    },
    {
      "slug": "qa-senior",
      "title": "QA Senior: архитектура качества",
      "subtitle": "Стратегия, экономика качества, архитектура фреймворков, безопасность и Observability",
      "description": "Продвинутый курс для тех, кто влияет на процесс. Разберём тест-стратегию, DORA-метрики, Cost of Quality (CoQ), архитектурные паттерны (Screenplay), Testcontainers, управление данными (TDM), математику нагрузки (Закон Литтла), глубокий аудит безопасности (SAST/DAST/IAST), Threat Modeling (STRIDE), оптимизацию CI (TIA, Merge Queue), Service Virtualization, BDD и Observability (Sentry, OpenTelemetry).",
      "level": "Продвинутый",
      "tags": [
        "QA",
        "Senior",
        "Архитектура",
        "Стратегия",
        "SRE"
      ],
      "accent": "#0e9f6e",
      "icon": "qa-senior",
      "lessons": 21,
      "steps": 120,
      "minutes": 600
    },
    {
      "slug": "docker-basics",
      "title": "Docker с нуля",
      "subtitle": "Контейнеры, образы, Dockerfile и docker-compose на практике",
      "description": "Практический курс по Docker: поймёте, чем контейнер отличается от виртуальной машины, научитесь собирать собственные образы, управлять данными через volumes и поднимать многосервисные приложения одной командой docker compose up.",
      "level": "Новичок",
      "tags": [
        "Docker",
        "DevOps",
        "Контейнеры"
      ],
      "accent": "#1d63ed",
      "icon": "docker",
      "lessons": 25,
      "steps": 138,
      "minutes": 715
    },
    {
      "slug": "kubernetes-basics",
      "title": "Kubernetes: основы",
      "subtitle": "Поды, деплойменты, сервисы, конфигурация и первые шаги в оркестрации",
      "description": "Kubernetes стал стандартом запуска контейнеров в продакшене. Курс объясняет ключевые абстракции на простых примерах: как описать желаемое состояние приложения, как Kubernetes сам восстанавливает упавшие поды, как отделить конфигурацию от кода, как работают probes и как выбрать правильный контроллер (Deployment, StatefulSet, DaemonSet, Job, CronJob). Практикум — комплексная практика.",
      "level": "Средний",
      "tags": [
        "Kubernetes",
        "DevOps",
        "Оркестрация"
      ],
      "accent": "#7c5cff",
      "icon": "helm",
      "lessons": 12,
      "steps": 67,
      "minutes": 345
    },
    {
      "slug": "kubernetes-advanced",
      "title": "Kubernetes: продвинуто",
      "subtitle": "Ingress, NetworkPolicy, хранилища, RBAC, безопасность, Helm и Kustomize",
      "description": "Продвинутый курс по Kubernetes для тех, кто уже освоил базовые абстракции. Разберём сеть глубоко (Service types, Ingress, NetworkPolicy, DNS), хранилища (PV, PVC, StorageClass, StatefulSet + PVC), RBAC и безопасность (ServiceAccount, роли, Pod Security Standards, securityContext), а также пакетные менеджеры для Kubernetes — Helm (шаблонизация, релизы) и Kustomize (overlays). Практика на реальных манифестах: PostgreSQL в StatefulSet, Ingress с TLS, NetworkPolicy.",
      "level": "Продвинутый",
      "tags": [
        "Kubernetes",
        "DevOps",
        "Ingress",
        "Helm",
        "Безопасность"
      ],
      "accent": "#7c5cff",
      "icon": "helm-advanced",
      "lessons": 15,
      "steps": 86,
      "minutes": 470
    },
    {
      "slug": "terraform-basics",
      "title": "Terraform: инфраструктура как код",
      "subtitle": "HCL, state, модули, провайдеры, remote backend и CI/CD для облачной инфраструктуры",
      "description": "Terraform — де-факто стандарт infrastructure-as-code. Курс объясняет, как описывать облачную инфраструктуру декларативно и воспроизводимо: провайдеры и HCL, цикл init/plan/apply, state и его проблемы, remote backend и блокировки, модули и Registry, реальные провайдеры (AWS), импорт существующих ресурсов, best practices (tflint, fmt, validate), Terraform в CI/CD и drift detection. Практикум — комплексная практика.",
      "level": "Средний",
      "tags": [
        "Terraform",
        "IaC",
        "DevOps",
        "Cloud"
      ],
      "accent": "#7B42BC",
      "icon": "terraform",
      "lessons": 18,
      "steps": 96,
      "minutes": 520
    },
    {
      "slug": "ansible-basics",
      "title": "Ansible: конфигурация и автоматизация",
      "subtitle": "Inventory, playbooks, роли, Jinja2, vault, collections и molecule",
      "description": "Ansible — де-факто стандарт configuration management без агентов: только SSH и Python на целевых хостах. Курс объясняет, как описывать состояние серверов в playbooks и ролях: inventory (INI/YAML), ad-hoc команды, модули и handlers, идемпотентность, переменные и приоритеты, Jinja2-шаблоны, ansible-vault, collections и ansible-galaxy, strategies и delegate_to, тестирование через molecule и ansible-lint. Практикум — полный сценарий: nginx + БД + деплой приложения.",
      "level": "Средний",
      "tags": [
        "Ansible",
        "DevOps",
        "Configuration Management",
        "IaC"
      ],
      "accent": "#EE0000",
      "icon": "ansible",
      "lessons": 16,
      "steps": 86,
      "minutes": 425
    },
    {
      "slug": "cicd-basics",
      "title": "CI/CD: основы",
      "subtitle": "GitHub Actions, GitLab CI, Jenkins, тесты и Docker в пайплайне",
      "description": "Курс для тех, кто хочет автоматизировать путь кода от коммита до продакшена. Разберём принципы CI/CD, GitHub Actions и GitLab CI, работу с секретами и кэшем, прогон тестов в пайплайне, сборку и публикацию Docker-образов (включая multi-arch через buildx), а также Jenkins для тех компаний, где он ещё в проде. Каждый концепт — с реальным YAML-примером и практикой.",
      "level": "Средний",
      "tags": [
        "CI/CD",
        "DevOps",
        "GitHub Actions",
        "Jenkins"
      ],
      "accent": "#2088ff",
      "icon": "cicd",
      "lessons": 12,
      "steps": 66,
      "minutes": 395
    },
    {
      "slug": "observability",
      "title": "Observability: Prometheus, Grafana, Loki и OpenTelemetry",
      "subtitle": "Метрики, PromQL, логи и LogQL, алерты, дашборды и распределённый трейсинг",
      "description": "Практический курс по наблюдаемости (Observability) для DevOps-, SRE- и backend-инженеров. Разберём три столпа телеметрии (метрики, логи, трейсы), методологии RED, USE и Four Golden Signals, язык запросов PromQL и LogQL, маршрутизацию алертов в Alertmanager, проектирование дашбордов в Grafana и сквозной трейсинг через OpenTelemetry.",
      "level": "Средний",
      "tags": [
        "Observability",
        "Prometheus",
        "Grafana",
        "Loki",
        "OpenTelemetry"
      ],
      "accent": "#e6522c",
      "icon": "observability",
      "lessons": 9,
      "steps": 53,
      "minutes": 270
    },
    {
      "slug": "kafka-basics",
      "title": "Kafka: event streaming",
      "subtitle": "Topics, partitions, consumer groups, producer, репликация и экосистема",
      "description": "Kafka — де-факто стандарт event-driven архитектуры: миллионы событий в секунду, гарантии доставки, ретеншен и потоковая обработка. Курс объясняет фундаментальные абстракции (topics, partitions, offsets, consumer groups), архитектуру (broker, репликация, ISR, KRaft), producer и consumer (acks, идемпотентность, транзакции, exactly-once), экосистему (Kafka Connect, Schema Registry, ksqlDB, Kafka Streams) и эксплуатацию (monitoring, security, Strimzi в K8s). Практикум — producer + consumer с DLQ и exactly-once.",
      "level": "Средний",
      "tags": [
        "Kafka",
        "Event Streaming",
        "Backend",
        "DevOps"
      ],
      "accent": "#231F20",
      "icon": "kafka",
      "lessons": 17,
      "steps": 91,
      "minutes": 430
    },
    {
      "slug": "rabbitmq-nats",
      "title": "RabbitMQ и NATS: событийные брокеры",
      "subtitle": "Очереди, pub/sub, JetStream, надёжность и выбор брокера",
      "description": "Событийные брокеры на практике: модели доставки и идемпотентность, архитектура RabbitMQ (exchanges, queues, ack, DLQ, quorum), NATS и JetStream (subjects, queue groups, streams, consumers), кластеры, надёжность, наблюдаемость, сравнение с Kafka и проектирование событийной системы.",
      "level": "Средний",
      "tags": [
        "RabbitMQ",
        "NATS",
        "Брокеры",
        "Backend",
        "DevOps"
      ],
      "accent": "#FF6600",
      "icon": "broker",
      "lessons": 12,
      "steps": 60,
      "minutes": 380
    },
    {
      "slug": "nginx-envoy",
      "title": "Nginx, Envoy и балансировка трафика",
      "subtitle": "Reverse proxy, TLS-терминация, HTTP/2 и HTTP/3, кэширование, сжатие, rate limiting, load balancing и современные прокси для продакшена",
      "description": "Курс для DevOps, SRE и backend-разработчиков: как устроен Nginx, как настраивать TLS и современные протоколы, как кэшировать и сжимать ответы, защищаться от нагрузки и строить отказоустойчивую балансировку. Отдельный блок — Envoy и xDS: динамическая конфигурация, фильтры, retries, circuit breaker, service mesh.",
      "level": "Средний",
      "tags": [
        "Nginx",
        "Envoy",
        "Proxy",
        "TLS",
        "HTTP/2",
        "HTTP/3",
        "Load Balancing",
        "DevOps"
      ],
      "accent": "#009639",
      "icon": "proxy",
      "lessons": 14,
      "steps": 78,
      "minutes": 277
    },
    {
      "slug": "aws-cloud",
      "title": "AWS: облачная инфраструктура",
      "subtitle": "IAM, VPC, EC2, S3, RDS, Lambda, контейнеры, стоимость и DR",
      "description": "Практический AWS для инженеров: аккаунты и IAM, сети VPC и edge, вычисления и хранение, управляемые базы и очередь, контейнеры ECS/EKS, наблюдаемость, безопасность, IaC/CI-CD, стоимость и стратегии восстановления.",
      "level": "Средний",
      "tags": [
        "AWS",
        "Cloud",
        "DevOps",
        "Инфраструктура",
        "Terraform"
      ],
      "accent": "#FF9900",
      "icon": "aws",
      "lessons": 20,
      "steps": 100,
      "minutes": 640
    },
    {
      "slug": "gitops",
      "title": "GitOps и деплой",
      "subtitle": "ArgoCD, Flux, стратегии деплоя, feature flags, supply chain и secrets",
      "description": "Продвинутый курс по доставке в прод. Разберём стратегии деплоя (rolling, blue-green, canary) и feature flags, GitOps-подход (ArgoCD и Flux — Git как единственный источник правды), supply chain security (SBOM, cosign, SLSA), управление секретами (Vault, OIDC, sealed-secrets) и DORA-метрики для мониторинга самого пайплайна. Практикум — комплексная практика.",
      "level": "Продвинутый",
      "tags": [
        "GitOps",
        "ArgoCD",
        "Flux",
        "Supply chain",
        "DevOps"
      ],
      "accent": "#f97316",
      "icon": "gitops",
      "lessons": 8,
      "steps": 46,
      "minutes": 265
    },
    {
      "slug": "sre",
      "title": "SRE: надёжность, инциденты и on-call",
      "subtitle": "SLO и error budget, алерты, инцидент-менеджмент, chaos и capacity",
      "description": "Практика Site Reliability Engineering: SLI/SLO и бюджеты ошибок, дежурства и алертинг, инцидент-менеджмент и постмортемы, chaos engineering, планирование мощности, деградация, восстановление после аварий, автоматизация toil и release engineering.",
      "level": "Продвинутый",
      "tags": [
        "SRE",
        "Надёжность",
        "SLO",
        "DevOps",
        "Инциденты"
      ],
      "accent": "#0EA5E9",
      "icon": "sre",
      "lessons": 16,
      "steps": 80,
      "minutes": 445
    },
    {
      "slug": "ai-practical",
      "title": "Практический ИИ: от чатов до локальных агентов и медиа",
      "subtitle": "Как эффективно использовать облачные и локальные ИИ, автоматизировать ПК и генерировать текст, изображения, видео и звук",
      "description": "Курс для широкой аудитории: выбор модели под задачу, продвинутый промптинг, запуск локальных LLM на своём железе, безопасное управление компьютером через MCP и Computer Use, обзор мультимодальных инструментов и полный практический сценарий.",
      "level": "Новичок",
      "tags": [
        "AI",
        "LLM",
        "Промптинг",
        "Локальные модели",
        "Агенты",
        "Мультимодальность"
      ],
      "accent": "#7c3aed",
      "icon": "ai",
      "lessons": 11,
      "steps": 60,
      "minutes": 161
    },
    {
      "slug": "ai-agents",
      "title": "Настройка ИИ-агентов",
      "subtitle": "Промпты, инструменты, память и безопасность LLM-агентов в работе",
      "description": "Курс о том, как устроены и настраиваются агенты на базе больших языковых моделей: системный промпт, подключение инструментов (function calling), память и RAG, оценка качества и защита от промпт-инъекций. Подойдёт разработчикам и энтузиастам, которые хотят собирать агентов, а не просто чатиться с моделью.",
      "level": "Средний",
      "tags": [
        "ИИ",
        "LLM",
        "Агенты"
      ],
      "accent": "#e8590c",
      "icon": "bot",
      "lessons": 21,
      "steps": 110,
      "minutes": 605
    },
    {
      "slug": "design-patterns",
      "title": "Проектирование и паттерны",
      "subtitle": "SOLID, GoF-паттерны и архитектура — как писать код, который переживёт рефакторинг",
      "description": "Курс для тех, кто хочет писать код, который легко менять. Разберём принципы SOLID на реальных примерах, 10 самых используемых паттернов GoF, архитектурные паттерны (Repository, Unit of Work), а также монолит vs микросервисы, event-driven и CQRS. Без академизма — только то, что реально используется в проде.",
      "level": "Средний",
      "tags": [
        "Архитектура",
        "SOLID",
        "Паттерны"
      ],
      "accent": "#7c3aed",
      "icon": "design",
      "lessons": 13,
      "steps": 70,
      "minutes": 410
    },
    {
      "slug": "api-design",
      "title": "Проектирование API: REST, gRPC, GraphQL",
      "subtitle": "Контракты, версионирование, ошибки, идемпотентность и выбор технологии",
      "description": "Как проектировать API, которым удобно и безопасно пользоваться: ресурсы и статусы, пагинация и ошибки, OpenAPI и JSON Schema, идемпотентность и ретраи, auth и лимиты, gRPC и GraphQL, наблюдаемость, контрактные тесты и дизайн-ревью.",
      "level": "Средний",
      "tags": [
        "API",
        "REST",
        "gRPC",
        "GraphQL",
        "Backend",
        "Архитектура"
      ],
      "accent": "#6366F1",
      "icon": "api",
      "lessons": 16,
      "steps": 80,
      "minutes": 480
    },
    {
      "slug": "system-design",
      "title": "System Design: высоконагруженные системы",
      "subtitle": "Масштабирование, кэши, шардирование, CAP, очереди, Rate Limiting и разбор реальных архитектур",
      "description": "Практический курс по проектированию распределённых и высоконагруженных систем. Научимся считать нагрузку на салфетке (RPS, трафик, диски), выбирать между L4 и L7 балансировщиками, строить многоуровневое кэширование без каскадных падений, шардировать базы данных через консистентное хеширование, применять теорему CAP/PACELC, защищать сервисы с помощью Rate Limiting и проектировать реальные системы уровня собеседований BigTech (URL Shortener, News Feed, мессенджер).",
      "level": "Продвинутый",
      "tags": [
        "System Design",
        "Архитектура",
        "Highload",
        "Backend"
      ],
      "accent": "#0ea5e9",
      "icon": "system-design",
      "lessons": 16,
      "steps": 86,
      "minutes": 505
    },
    {
      "slug": "capstone-project",
      "title": "Проектный практикум: сервис целиком",
      "subtitle": "От требований и API-контракта до CI/CD, Kubernetes и SLO",
      "description": "Сквозной проект: выбираем домен и требования, проектируем API и модель данных, собираем backend на FastAPI с PostgreSQL и Redis, добавляем фоновые задачи и outbox, упаковываем в Docker и CI, деплоим в Kubernetes, настраиваем наблюдаемость и SLO, проверяем тестами и нагрузкой и защищаем результат.",
      "level": "Продвинутый",
      "tags": [
        "Capstone",
        "Проект",
        "Backend",
        "DevOps",
        "Архитектура"
      ],
      "accent": "#14B8A6",
      "icon": "capstone",
      "lessons": 10,
      "steps": 50,
      "minutes": 300
    },
  {
    "slug": "application-security",
    "title": "Application Security и DevSecOps",
    "subtitle": "От модели угроз до безопасного CI/CD, контейнеров и реагирования на инциденты.",
    "description": "Практический курс по безопасности приложений и цепочки поставки ПО.",
    "level": "Средний",
    "tags": [
      "AppSec",
      "DevSecOps",
      "OWASP",
      "Security",
      "CI/CD",
      "Docker",
      "Kubernetes"
    ],
    "accent": "#16A34A",
    "icon": "security",
    "lessons": 24,
    "steps": 120,
    "minutes": 645
  },

  {
    "slug": "java-from-zero",
    "title": "Java с нуля: от первой программы до backend",
    "subtitle": "Полный путь для начинающих: JDK и JVM, типы и логика, циклы и методы, ООП, коллекции, Stream API, тесты, Maven и первый REST API на Spring Boot.",
    "description": "Последовательный курс Java для тех, кто начинает программировать с нуля. Вы разберётесь, как JDK, компилятор и JVM превращают исходный код в работающую программу, освоите переменные, типы, операторы, ветвления, циклы, методы и массивы. Затем изучите классы, инкапсуляцию, наследование, интерфейсы, records, исключения и управление ресурсами. Отдельные модули посвящены generics, коллекциям, Stream API, JUnit 5, Maven и Gradle. В финале вы спроектируете и напишете небольшой REST API на Spring Boot: контроллеры, DTO, валидацию, сервисный слой, Spring Data JPA, транзакции, обработку ошибок и тесты.",
    "level": "Новичок",
    "tags": [
      "Java",
      "JDK",
      "JVM",
      "ООП",
      "Коллекции",
      "Stream API",
      "JUnit",
      "Maven",
      "Spring Boot",
      "Backend"
    ],
    "accent": "#E76F00",
    "icon": "java",
    "lessons": 25,
    "steps": 125,
    "minutes": 653
  },

  {
    "slug": "csharp-dotnet-backend",
    "title": "C# и .NET Backend Advanced",
    "subtitle": "Production-инженерия API: ASP.NET Core, EF Core, безопасность, устойчивость, тесты и эксплуатация",
    "description": "Продолжение C#-трека для backend-разработчиков: как устроены runtime и хостинг .NET, как проектировать minimal API, middleware, валидацию и ProblemDetails, версионировать контракты, моделировать данные в EF Core, проводить миграции без простоя, строить аутентификацию и авторизацию на OAuth 2.0, OIDC, JWT и ASP.NET Core Identity, защищать API, выполнять фоновую работу с outbox, применять ретраи, circuit breaker и кэширование, писать unit- и integration-тесты с Testcontainers, настраивать OpenTelemetry и безопасно выпускать сервис в контейнерах.",
    "level": "Продвинутый",
    "tags": [
      "C#",
      ".NET",
      "ASP.NET Core",
      "Backend",
      "EF Core",
      "Testing",
      "Security"
    ],
    "accent": "#512BD4",
    "icon": "csharp",
    "lessons": 30,
    "steps": 150,
    "minutes": 1275
  },
  {
    "slug": "azure",
    "title": "Microsoft Azure",
    "subtitle": "Governance и подписки, сети, вычисления, данные, идентичность, IaC и наблюдаемость",
    "description": "Практический курс по Microsoft Azure для инженеров: иерархия tenant и подписок, Entra ID, RBAC, Azure Policy и Cost Management; сети VNet, NSG, пиринг, Private Endpoint и DNS; виртуальные машины, App Service, Container Apps и AKS; Blob, Files, Managed Disks, Azure SQL, PostgreSQL Flexible Server и Cosmos DB; managed identity, Key Vault, Service Bus, Event Grid и Event Hubs; Bicep, Terraform, безопасный CI/CD, Azure Monitor, KQL, алерты, надёжность и оптимизация стоимости.",
    "level": "Средний",
    "tags": [
      "Azure",
      "Cloud",
      "Networking",
      "Security",
      "IaC",
      "DevOps"
    ],
    "accent": "#0078D4",
    "icon": "cloud",
    "lessons": 19,
    "steps": 95,
    "minutes": 596
  },
  {
    "slug": "platform-engineering",
    "title": "Platform Engineering",
    "subtitle": "Внутренняя платформа, golden paths, self-service, GitOps, безопасность и экономика",
    "description": "Продвинутый курс о том, как превратить Kubernetes, GitOps и облака во внутреннюю платформу, которой команды пользуются добровольно. Разберём платформу как продукт и Team Topologies, мультитенантность, RBAC, квоты и политики, Argo CD и Flux, промоушен окружений и секреты, service catalog и Backstage, Crossplane и операторы, CI/CD и supply chain security, FinOps, надёжность платформы, метрики developer experience и её эволюцию. Много манифестов, шаблонов, shell-команд и практических тренажёров.",
    "level": "Продвинутый",
    "tags": [
      "Platform Engineering",
      "Kubernetes",
      "DevOps",
      "SRE",
      "GitOps",
      "Developer Experience"
    ],
    "accent": "#7C3AED",
    "icon": "helm-advanced",
    "lessons": 24,
    "steps": 120,
    "minutes": 915
  },
  {
    "slug": "distributed-systems",
    "title": "Distributed Systems Engineering",
    "subtitle": "Отказы, время, консенсус, репликация, шардирование, надёжная доставка и эксплуатация распределённых систем",
    "description": "Инженерный курс о том, как распределённые системы ведут себя под отказами и как проектировать их предсказуемо. Модели отказов, физическое время и причинный порядок, CAP/PACELC и модели согласованности, изоляция транзакций. Репликация, кворумы, Raft и Paxos, выбор лидера, fencing и координация. Шардирование, ребалансировка, Saga, Outbox и идемпотентность. Очереди и потоки, повторы, DLQ, backpressure и stream processing. Кэш, CDN, rate limiting, таймауты, circuit breaker, bulkhead, трассировка и SLO. Мультирегион, disaster recovery, безопасность и мультитенантность, capacity planning, нагрузочные тесты и chaos engineering.",
    "level": "Продвинутый",
    "tags": [
      "Distributed Systems",
      "Архитектура",
      "Reliability",
      "Consistency",
      "Messaging",
      "Backend"
    ],
    "accent": "#0EA5E9",
    "icon": "system-design",
    "lessons": 25,
    "steps": 125,
    "minutes": 845
  },
  {
    "slug": "llm-engineering",
    "title": "LLM Engineering & LLMOps",
    "subtitle": "Production-инженерия LLM: от токенов и RAG до serving, оценки качества и безопасной эксплуатации",
    "description": "Продвинутый курс для инженеров, которые выводят LLM-функции в продакшен: как устроены инференс и экономика токенов, как проектировать промпты, structured outputs, инструменты и eval-харнесс, как строить RAG с гибридным поиском и цитатами, когда нужен fine-tuning и PEFT, как оптимизировать serving, кэш и квантизацию и как эксплуатировать LLM-систему: версии, мониторинг, инциденты, безопасность, приватность и контроль затрат.",
    "level": "Продвинутый",
    "tags": [
      "LLM",
      "LLMOps",
      "RAG",
      "AI",
      "MLOps",
      "Agents",
      "Промптинг",
      "Инференс",
      "Файнтюнинг",
      "Безопасность"
    ],
    "accent": "#8B5CF6",
    "icon": "ai",
    "lessons": 24,
    "steps": 120,
    "minutes": 477
  },
  {
    "slug": "network-engineering-advanced",
    "title": "Network Engineering Advanced",
    "subtitle": "L2/L3, маршрутизация, overlay-сети, VPN, безопасность, балансировка и сетевая автоматизация",
    "description": "Продвинутый курс для сетевых инженеров, DevOps и SRE, которые уже знают основы IP и хотят проектировать и эксплуатировать реальные сети. Разбираем Ethernet, VLAN, STP и LACP, IPv4/IPv6, NAT, OSPF, BGP и route reflectors, VXLAN/EVPN, IPsec и WireGuard, TLS/PKI и DNS, firewalls и zero trust, балансировку, service mesh, Kubernetes и cloud networking, SDN/NFV, автоматизацию, телеметрию, packet capture, MTU и incident response. Каждая тема заканчивается проверкой, а теория сопровождается конфигурациями, командами и production-практикой.",
    "level": "Продвинутый",
    "tags": [
      "Networking",
      "BGP",
      "Routing",
      "VPN",
      "Security",
      "Cloud",
      "Automation",
      "Observability"
    ],
    "accent": "#2563EB",
    "icon": "network",
    "lessons": 24,
    "steps": 120,
    "minutes": 1015
  }
];

export const baseCatalogBySlug = new Map(baseCatalog.map((c) => [c.slug, c]));

export function getCourseMeta(slug: string): CourseMeta | undefined {
  return baseCatalogBySlug.get(slug);
}

export const CUSTOM_COURSES_STORAGE_KEY = 'dev-academy-custom-courses';

function readCustomMeta(): CourseMeta[] {
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: CourseMeta[] = [];
    for (const c of parsed) {
      if (!c || typeof c.slug !== 'string' || typeof c.title !== 'string') continue;
      let lessons = 0;
      let steps = 0;
      let minutes = 0;
      for (const m of c.modules ?? []) {
        for (const l of m.lessons ?? []) {
          lessons++;
          steps += l.steps?.length ?? 0;
          minutes += typeof l.minutes === 'number' ? l.minutes : 0;
        }
      }
      if (lessons === 0) continue;
      result.push({
        slug: c.slug,
        title: c.title,
        subtitle: typeof c.subtitle === 'string' ? c.subtitle : '',
        level: c.level ?? 'Новичок',
        tags: Array.isArray(c.tags) ? c.tags : [],
        accent: typeof c.accent === 'string' ? c.accent : '#64748b',
        icon: c.icon ?? 'cs',
        lessons,
        steps,
        minutes,
      });
    }
    return result;
  } catch {
    return [];
  }
}

/** Базовый каталог + пользовательские курсы; контент курсов не загружается. */
export function getCatalog(): CourseMeta[] {
  const custom = readCustomMeta();
  if (custom.length === 0) return baseCatalog;
  const customSlugs = new Set(custom.map((c) => c.slug));
  return [...baseCatalog.filter((c) => !customSlugs.has(c.slug)), ...custom];
}

export function getCatalogMeta(slug: string): CourseMeta | undefined {
  return getCatalog().find((c) => c.slug === slug);
}
