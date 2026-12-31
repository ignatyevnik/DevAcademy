# DevAcademy

> Инженерная база знаний: тестирование, Python, Docker, Kubernetes, IaC, ИИ-агенты и архитектура. Работает полностью офлайн, прогресс хранится локально на устройстве.

[![CI](https://github.com/ignatyevnik/DevAcademy/actions/workflows/ci.yml/badge.svg)](https://github.com/ignatyevnik/DevAcademy/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=fff)](https://vite.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## Оглавление

- [О проекте](#о-проекте)
- [Возможности](#возможности)
- [Каталог курсов](#каталог-курсов)
- [Треки обучения](#треки-обучения)
- [Технологический стек](#технологический-стек)
- [Быстрый старт](#быстрый-старт)
- [Структура проекта](#структура-проекта)
- [Как внести вклад](#как-внести-вклад)
- [Как добавить урок](#как-добавить-урок)
- [Как добавить курс](#как-добавить-курс)
- [Как добавить новый блок или тип квиза](#как-добавить-новый-блок-или-тип-квиза)
- [Как добавить диаграмму (Mermaid)](#как-добавить-диаграмму-mermaid)
- [Песочницы: SQL, Python и JS/TS](#песочницы-sql-и-python)
- [Терминальные задания](#терминальные-задания)
- [Валидация и тесты](#валидация-и-тесты)
- [Сообщить об ошибке](#сообщить-об-ошибке)
- [Лицензия](#лицензия)

## О проекте

**DevAcademy** — открытая некоммерческая платформа для инженеров, которые хотят системно освоить базу: тестирование, Python, Docker, Kubernetes, IaC, ИИ-агенты и архитектуру. Курсы построены по принципу «теория → проверка»: короткие шаги, практика на реальных песочницах, вопросы на закрепление.

Особенности:

- **Полностью офлайн.** PWA: приложение можно установить и использовать без интернета. При установке precache сразу тянет контент курсов и песочницы (Pyodide + sql.js, ~27 МБ), поэтому Python/SQL работают офлайн с первого открытия.
- **Офлайн-песочницы.** SQL — через `sql.js` (SQLite в WebAssembly), Python — через `Pyodide` (CPython в WebAssembly), JS/TS — в изолированном Web Worker (TypeScript транспилируется `sucrase`). Для JS/TS доступны и задачи с тестами, и свободный запуск кода с выводом в консоль. Все работают в отдельных потоках, чтобы не блокировать UI, без сервера.
- **Прогресс — локально.** Никаких аккаунтов и бэкенда: всё в `localStorage`. Экспорт/импорт в JSON для переноса между устройствами.
- **Валидированный контент.** Zod-схемы гарантируют, что каждый урок корректен: уникальные `id` (включая уникальность уроков и шагов в пределах всего курса), правильные `correct` в квизах, валидные `pairs.right`, непустые заголовки таблиц и т.д.
- **Встроенный редактор.** Можно создавать, редактировать, импортировать и экспортировать курсы прямо в браузере (`/editor`) — с превью, безопасным автосохранением (только при реальных изменениях, с показом ошибок валидации), обновлением каталога без перезагрузки и изолированным предпросмотром (не пишет прогресс).

## Возможности

- 🔐 **Локальные профили:** SQLite (sql.js) в IndexedDB, роли admin/user, PBKDF2-хеши и отдельный прогресс у каждого пользователя
- 📚 **60 курсов** в 10 категориях, **982 урока** и **5130 шагов**
- 📖 **Глубокая теория:** механизмы «под капотом», сравнения подходов, production-практика, типичные ошибки и примеры — курс можно проходить без внешних статей
- 🎯 **9 типов заданий:** single, multiple, fill, matching, sorting, table, number, cloze, code
- 🧪 **3 типа песочниц:** SQL (SQLite, Web Worker), Python (Pyodide, Web Worker) и JS/TS (Web Worker + `sucrase`: свободный запуск с stdout и задачи с тестами)
- 🖥️ **Терминальные задачи** (`type: 'terminal'`) в практикумах: Linux, Git, Docker, K8s, Terraform, Ansible, Kafka, PostgreSQL, CI/CD, GitOps
- 🧠 **Интервальное повторение** по алгоритму SM-2: квизы, которые пора повторить, показываются на главной; частично верный ответ не сбрасывает серию, верные ответы повышают ease
- 📝 **Заметки** к каждому шагу + отдельная страница `/notes` с редактурой и экспортом всех заметок в Markdown (заметки удалённых курсов не теряются — уходят в раздел «Без курса»)
- 🔖 **Закладки** на уроки с сортировкой по недавним
- 🏆 **Экзамен** по курсу (случайные 20 квизов из всех уроков; ответ фиксируется с первой попытки, без подсветки правильных вариантов)
- 🔥 **Стрик** (дней подряд) + цель 15 минут в день
- 🌙 **Тёмная и светлая темы**, регулировка размера шрифта
- 📴 **Экспорт/импорт** прогресса в JSON с санитизацией `lastVisited` и отбрасыванием чужих ключей
- 🛡️ **Защита прогресса:** валидация localStorage, синхронизация между вкладками, ограничение длины заметок, ErrorBoundary вместо белого экрана
- 🖊️ **Импорт/экспорт курсов** в редакторе (`course-template.json` + Zod-валидация)
- ⚡ **Ленивая загрузка:** главная/шапка/треки работают на лёгких метаданных `catalog.ts`; полный контент курсов (`courses-data`, ~9 МБ) грузится только при открытии курса, поиска или редактора. Стартовые чанки — `index` ~16 КБ, `Home` ~23 КБ, `catalog-meta` ~44 КБ.

## Каталог курсов

**60 курсов, 982 урока и 5130 шагов** в 10 категориях. Точное число и прогресс — в приложении (на главной).

### Фундамент

| Курс | Уроков | О чём |
|------|-------:|-------|
| Информатика с нуля: биты, байты и системы счисления | 10 | Информация и данные, бит и байт, двоичная/восьмеричная/шестнадцатеричная системы, ASCII/Unicode/UTF-8, пиксели и звук, логика, единицы, история |
| CS50: Основы информатики на C | 21 | Компиляция, типы и память, указатели и malloc, структуры, файлы, алгоритмы, списки/хеш-таблицы, отладка и проект |
| Алгоритмы и структуры данных (Python) | 16 | Big O, массивы/строки/хеши, деревья/кучи, сортировки, DP, графы, паттерны задач и mock-интервью |
| Git и командная работа | 18 | Ветки, merge, rebase, reset, reflog, хуки, worktree, bisect, submodules |
| Linux: с нуля до уверенного пользователя | 27 | История Unix/GNU/Linux, терминал, FHS, права, процессы, systemd, journalctl, сеть, bash, cron |
| Диски, файловые системы и монтирование | 10 | Блочные устройства, GPT/MBR, ext4/XFS/Btrfs/ZFS, mkfs, mount, fstab, LVM, RAID, LUKS, swap, SMART, диагностика и бэкапы |
| Сети и HTTP | 11 | OSI, TCP/IP, DNS, HTTP/2-3, TLS, WebSocket, прокси, диагностика |
| Network Engineering Advanced | 24 | Ethernet/ARP/VLAN/STP/LACP, IPv4/IPv6, NAT, OSPF/BGP/ECMP, VXLAN/EVPN, VPN, TLS/PKI/DNS, firewalls, DDoS, overlay/SDN, автоматизация, packet capture и MTU |

### Данные

| Курс | Уроков | О чём |
|------|-------:|-------|
| SQL: основы | 15 | SELECT, JOIN, агрегаты, строки, даты, UNION, CASE |
| SQL: продвинуто | 13 | Подзапросы, CTE, индексы, транзакции, EXPLAIN, окна, JSONB, миграции |
| PostgreSQL: глубоко | 20 | MVCC, WAL, VACUUM, EXPLAIN BUFFERS, партиционирование, репликация, PgBouncer |
| Redis: кэш, структуры данных и стримы | 14 | Структуры, TTL/eviction, cache-aside, rate limiting, RDB/AOF, Sentinel, Cluster, Streams |
| MongoDB и NoSQL | 12 | Документная модель, CRUD, индексы, aggregation, транзакции, replica set, шардирование, эксплуатация |
| Data engineering: пайплайны и хранилища | 10 | DWH и lakehouse, star/SCD, ETL/ELT, Airflow, dbt, качество данных, Kafka и стриминг, стоимость и governance |

### Языки

| Курс | Уроков | О чём |
|------|-------:|-------|
| Python: основы | 15 | Синтаксис, коллекции, функции, файлы, comprehension, sorted |
| Python: продвинуто | 20 | ООП, декораторы, генераторы, async, типизация, многопоточность |
| FastAPI и асинхронный backend | 16 | ASGI, Pydantic v2, SQLAlchemy 2 async, Alembic, JWT, тесты, WebSocket/SSE, деплой |
| Go с нуля: первые шаги | 11 | Установка и hello world, переменные и типы, условия и циклы, функции, срезы и map, структуры, указатели, интерфейсы, ошибки, пакеты, тесты и мини-проект |
| Go для DevOps и backend | 16 | Типы/интерфейсы/ошибки, горутины и каналы, context/sync, HTTP и middleware, БД, тесты, pprof, Docker, CLI и client-go |
| Node.js: бэкенд на TypeScript | 12 | Event loop и модули, Fastify и REST, валидация/ошибки, PostgreSQL и транзакции, auth, тесты API, Docker и observability |
| C#: основы | 12 | .NET/CLR, типы, ООП, records и generics, коллекции, LINQ, исключения/nullable, JSON, async, мини-проект |
| C#: продвинуто | 12 | Generics/variance, delegates, Span, EF Core и миграции, LINQ to Entities, ASP.NET Core, auth, xUnit, Docker |
| C# и .NET Backend Advanced | 30 | Runtime и hosting, minimal APIs, middleware, валидация и ProblemDetails, EF Core, миграции без простоя, OAuth/OIDC/JWT, outbox, resilience, Testcontainers, OpenTelemetry и контейнеры |
| Java и Spring Boot: backend-разработка | 24 | JVM и байткод, современный Java 25, records/sealed, generics, Stream API, concurrency и virtual threads, Spring Boot 4.2, REST, JPA, Security, Testcontainers и Docker |
| Java с нуля: от первой программы до backend | 25 | JDK/JVM, первая программа, переменные и `var`, типы, операторы, условия, циклы, методы, ООП, коллекции, исключения, тесты, первый REST API на Spring Boot |

### Frontend

| Курс | Уроков | О чём |
|------|-------:|-------|
| Основы вёрстки: HTML и CSS | 12 | Семантика, формы, каскад и специфичность, Flexbox/Grid, адаптивность, компоненты, доступность |
| JavaScript: основы | 15 | Старт для новичков, типы и функции, объекты/массивы, промисы и async/await, event loop, DOM и события, модули, классы, практикум |
| TypeScript | 12 | Вывод типов, union/narrowing, generics, утилитарные типы, interface/class, type guards, модули, DOM/fetch, zod, практикум |
| React 19: компоненты и приложения | 12 | JSX и компоненты, состояние и формы, эффекты и загрузка данных, Context/useReducer, React Router, производительность, тесты |
| Next.js: App Router и серверный React | 12 | Server/Client Components, загрузка и кэш, loading/error, Server Actions и формы, динамические маршруты, Route Handlers, middleware, деплой |
| Производительность и доступность фронтенда | 8 | Core Web Vitals и RUM, критический путь, изображения и шрифты, React Profiler, семантика и клавиатура, ARIA, контраст, a11y-аудит в CI |

### QA

| Курс | Уроков | О чём |
|------|-------:|-------|
| QA: основы | 20 | История тестирования и первый жук, ISTQB, тест-дизайн, баг-репорты, API, pytest |
| QA Automation | 42 | Pytest, Playwright, SQL, нагрузка, безопасность, мобилки, a11y |
| Apache JMeter: нагрузочное тестирование | 9 | Test Plan, Thread Group, HTTP Sampler, CSV, корреляция, assertions/timers, CLI, distributed, отчёты |
| Тестирование JS/TS: Vitest, RTL и Playwright | 8 | Юнит-тесты, моки и таймеры, Testing Library/userEvent, MSW, async UI, Playwright e2e, покрытие и CI |
| QA Senior | 21 | Стратегия, CoQ, DORA, Screenplay, Testcontainers, SAST/DAST, BDD, Observability |

### Контейнеры

| Курс | Уроков | О чём |
|------|-------:|-------|
| Docker с нуля | 25 | Контейнеры, Dockerfile, compose, безопасность, registry, buildx |
| Kubernetes: основы | 12 | Поды, деплойменты, сервисы, конфигурация, probes, контроллеры |
| Kubernetes: продвинуто | 15 | Ingress, NetworkPolicy, PV/PVC, RBAC, securityContext, Helm, Kustomize |

### IaC

| Курс | Уроков | О чём |
|------|-------:|-------|
| Terraform: IaC | 18 | HCL, state, модули, провайдеры, remote backend, CI/CD |
| Ansible | 16 | Inventory, playbooks, роли, Jinja2, vault, collections, molecule |

### CI/CD и доставка

| Курс | Уроков | О чём |
|------|-------:|-------|
| CI/CD: основы | 12 | GitHub Actions, GitLab CI, Jenkins, тесты, Docker в CI |
| GitOps и деплой | 8 | ArgoCD, Flux, canary, blue-green, supply chain, Vault, DORA |
| Kafka | 17 | Topics, partitions, consumer groups, producer, репликация, Connect, Schema Registry |
| SRE: надёжность, инциденты и on-call | 16 | SLI/SLO/error budget, алертинг, инцидент-менеджмент, постмортемы, chaos, capacity, DR, toil |
| AWS: облачная инфраструктура | 20 | IAM, VPC, EC2/ASG, Lambda, S3, RDS/Aurora, DynamoDB, SQS/SNS, ECS/EKS, CloudWatch, стоимость и DR |
| Microsoft Azure | 19 | Tenant и подписки, Entra ID/RBAC/Policy, VNet/NSG/Private Link, VM/App Service/Container Apps/AKS, storage и БД, Key Vault, Service Bus, Bicep/Terraform, Monitor/KQL и DR |
| Platform Engineering | 24 | Platform as a product, golden paths, IDP, multi-tenancy Kubernetes, GitOps, Backstage, Crossplane, self-service, security/compliance, SLO и adoption |
| RabbitMQ и NATS: событийные брокеры | 12 | Модели доставки, exchanges/queues/ack/DLQ, quorum, NATS subjects/JetStream, кластеры, выбор брокера |
| Application Security и DevSecOps | 24 | Threat modeling, OWASP, auth/session, XSS/CSRF/SSRF, криптография, SAST/DAST/SCA, supply chain, Docker/K8s security, incident response |

### AI

| Курс | Уроков | О чём |
|------|-------:|-------|
| Настройка ИИ-агентов | 21 | Промпты, function calling, память, RAG, MCP, оценка, безопасность |
| Практический ИИ: от чатов до локальных агентов и медиа | 11 | Выбор модели, промптинг, локальные LLM (LM Studio, Ollama, llama.cpp), MCP и Computer Use, мультимодальные ИИ |
| LLM Engineering & LLMOps | 24 | Токенизация и экономика, промптинг, structured outputs, tool calling, eval, эмбеддинги и RAG, fine-tuning/PEFT, serving, кэш, трейсинг, SLO, безопасность и rollout |

### Архитектура

| Курс | Уроков | О чём |
|------|-------:|-------|
| Проектирование и паттерны | 13 | SOLID, GoF, Repository, UoW, монолит vs микросервисы, CQRS |
| System Design: высоконагруженные системы | 16 | SLA/SLO/SLI, балансировка, кэш, CDN, репликация, шардирование, CAP, Saga/Outbox, кейсы URL Shortener и News Feed |
| Проектирование API: REST, gRPC, GraphQL | 16 | Контракты, версионирование, ошибки, идемпотентность, auth и лимиты, gRPC/GraphQL, тесты и дизайн-ревью |
| Distributed Systems Engineering | 25 | Failure models, CAP/PACELC, consistency, репликация и quorum, Raft/Paxos, шардирование, Saga/Outbox, очереди и стримы, кэш, resilience, multi-region, DR и chaos |
| Проектный практикум: сервис целиком | 10 | Требования и MVP, API и модель данных, FastAPI+PostgreSQL+Redis, outbox, Docker/CI, Kubernetes, SLO, тесты/нагрузка, защита |
| Observability: Prometheus, Grafana, Loki, OpenTelemetry | 9 | RED/USE, Four Golden Signals, PromQL, Alertmanager, Grafana, Loki, OTel |
| Nginx, Envoy и балансировка трафика | 14 | Reverse proxy, TLS 1.2/1.3, HSTS, HTTP/2-3, кэш, gzip/brotli, rate limit, балансировка, Envoy + xDS, WAF/ModSecurity, ingress-nginx |

## Треки обучения

Готовые маршруты под разные роли — см. `src/data/tracks.ts`.

| Трек | Курсы |
|------|-------|
| **QA: с нуля** | Git → Linux → Сети → SQL → SQL: продвинуто → QA: основы |
| **Алгоритмы / Интервью** | CS50 на C → Python: база → Алгоритмы и структуры данных → System Design |
| **Frontend** | HTML и CSS → JavaScript → TypeScript → React 19 → Next.js → Производительность и доступность → Git |
| **C# / .NET** | Git → Linux → C#: основы → C#: продвинуто → C# и .NET Backend Advanced → SQL → PostgreSQL: глубоко → Проектирование API → Docker → Проектный практикум |
| **QA Automation** | Git → Linux → Сети → SQL → SQL: продвинуто → Python: база → Python: продвинуто → QA: основы → QA: автоматизация → Apache JMeter → Тестирование JS/TS → Проектирование API |
| **QA Senior** | QA: основы → QA: автоматизация → QA: сеньор |
| **DevOps** | Git → Linux → Сети → SQL → SQL: продвинуто → PostgreSQL: глубоко → Redis → Docker → K8s: основы → K8s: продвинуто → Platform Engineering → Nginx/Envoy → Terraform → Ansible → Kafka → RabbitMQ и NATS → CI/CD: основы → GitOps → AWS → Go → Observability → Проектный практикум |
| **SRE / Platform** | Linux → Сети → Docker → K8s: основы → K8s: продвинуто → Platform Engineering → Observability → CI/CD → GitOps → Nginx/Envoy → Terraform → AWS → SRE → Проектный практикум |
| **Go / Backend** | Git → Linux → Сети → Go → Проектирование API → SQL → SQL: продвинуто → PostgreSQL: глубоко → Redis → Docker → K8s: основы → Observability → System Design → Проектный практикум |
| **Backend Node.js** | Git → Linux → Сети → SQL → PostgreSQL: глубоко → Node.js: бэкенд → Проектирование API → Redis → Docker → Observability → Проектный практикум |
| **Java / Spring Backend** | Git → Linux → Сети → SQL → PostgreSQL: глубоко → Java с нуля → Java и Spring Boot → Application Security → Проектирование API → Redis → Docker → Observability → System Design → Проектный практикум |
| **DevSecOps** | Git → Linux → Сети и HTTP → Network Engineering Advanced → Application Security → CI/CD → Docker → Kubernetes → AWS → Observability |
| **Data Engineering** | SQL → SQL: продвинуто → PostgreSQL: глубоко → Python: база → Data Engineering → Kafka → Docker → Observability → Проектный практикум |
| **Backend Python** | Git → Linux → Python: база → Python: продвинуто → FastAPI и async backend → Проектирование API → Сети → SQL → SQL: продвинуто → PostgreSQL: глубоко → Redis → MongoDB → Docker → Проектирование → System Design → Terraform → Kafka → RabbitMQ и NATS → Проектный практикум |
| **AI Engineer** | Git → Linux → Python: база → Python: продвинуто → Сети → SQL → SQL: продвинуто → Docker → LLM Engineering & LLMOps → AI-агенты → Практический ИИ |
| **Backend Developer** | Git → Linux → Сети → SQL → PostgreSQL → Java с нуля → Java и Spring Boot → C#: основы → C#: продвинуто → C# и .NET Backend Advanced → Go с нуля → Go для backend → Node.js backend → Проектирование API → Docker |
| **Cloud Engineer** | Linux → Сети → Docker → Terraform → AWS → Microsoft Azure → Kubernetes → Platform Engineering → Observability |
| **DevOps / SRE** | Linux → Git → Docker → K8s: основы → K8s: продвинуто → CI/CD → GitOps → Observability → Platform Engineering → SRE → Проектный практикум |
| **Security Engineer** | Linux → Сети → Network Engineering Advanced → Application Security → CI/CD → Docker → Kubernetes → AWS → Azure |
| **Software Architect** | Проектирование и паттерны → System Design → Distributed Systems → Проектирование API → Проектный практикум |

## Технологический стек

- **Frontend:** React 19, React Router 7, TypeScript 5.9, Vite 8
- **UI:** Tailwind CSS 4, Radix UI, lucide-react, sonner (toasts)
- **Контент:** Zod 4 — валидация схем курсов и уроков
- **Песочницы:** `sql.js` (SQLite → WASM, Web Worker), `pyodide` (CPython → WASM, Web Worker), `sucrase` + собственный Web Worker для JS/TS; CodeMirror-подсветка через `@codemirror/lang-javascript`
- **Редактор кода:** CodeMirror 6 (`@uiw/react-codemirror`)
- **Подсветка:** prism-react-renderer, mermaid (диаграммы)
- **Тесты:** Vitest 5, Testing Library
- **Сборка:** Vite, PWA (`vite-plugin-pwa`)

## Актуальные версии технологий

Срез на 31 декабря 2026 года. Это ориентир для новых проектов; отдельные примеры в курсах могут фиксировать более раннюю версию ради совместимости, поддержки managed-сервисов или воспроизводимости лабораторной работы.

| Технология | Актуальная линия | Практический ориентир |
|---|---|---|
| Node.js | 26.13.0 Active LTS; 24.x Maintenance LTS | Для новых production-проектов — 26 LTS; 20.x уже EOL |
| Python | 3.15.3 | 3.15 — актуальная bugfix-линия; 3.12 остаётся security-supported |
| Go | 1.27.5 | Используйте актуальный patch последней поддерживаемой minor-линии |
| Java | 25.0.5.1 LTS | Курс использует Java 25 LTS как базу |
| Spring Boot | 4.2.1 | Для новых проектов — Spring Boot 4.2.x; patch-обновления содержат security и bug fixes |
| .NET | 10.0.16 LTS; 11.0.1 STS | Базовая линия курса — .NET 10 LTS |
| React | 19.3.1 | React 19; в Next.js App Router используйте совместимую версию React, которую рекомендует сам Next.js |
| Next.js | 16.5.2 Active LTS | Используйте поддерживаемую patch-версию текущей LTS-линии |
| PostgreSQL | 19 | Проверяйте поддержку major-версии у managed-провайдера |
| Kubernetes | 1.38.0 | Upstream; AWS EKS standard support — 1.35–1.37, managed-кластеры могут отставать |
| Docker Engine | 29.10.2 | Следите за release notes, особенно за security и breaking changes |
| Terraform | 1.17.3 | Фиксируйте версию CLI и провайдеров отдельно |

Не обновляйте версии в примерах механически: сначала проверьте совместимость SDK, runtime, образов, расширений, провайдеров и managed-платформы. Для воспроизводимости важнее зафиксированный и проверенный набор версий, чем безусловное использование самого нового релиза.

## Готовые сборки

В GitHub Releases с тегом `latest` лежат два архива:

- **`devacademy-offline.zip`** — статическая офлайн-версия без авторизации. Можно открыть локально или залить на любой статический хостинг; GitHub Pages обновляется автоматически при пуше в `main`.
- **`devacademy-server.zip`** — локальный сервер с SQLite-авторизацией: `dist-server/`, `server/`, Dockerfile, compose и `.env.example`. Внутри также лежит `AUTO-HOMELIB.md` — готовый compose-фрагмент и карточка для дашборда auto-homelib.

### Офлайн-версия

```bash
unzip devacademy-offline.zip -d devacademy-offline
cd devacademy-offline
python -m http.server 8080
# http://localhost:8080
```

Или просто используйте GitHub Pages.

### Локальный сервер

1. Распакуйте архив:
   ```bash
   unzip devacademy-server.zip -d devacademy-server
   cd devacademy-server
   ```
2. Создайте `.env` из примера:
   ```bash
   cp .env.example .env
   ```
   Для проверки почты без SMTP/Resend оставьте `EMAIL_DEV_MODE=1` — код подтверждения будет печататься в логах сервера. Для реальной отправки укажите `RESEND_API_KEY` и `MAIL_FROM`.
3. Запустите:
   ```bash
   docker compose up --build
   # http://localhost:3001
   ```
   Либо без Docker (нужен Node.js 26+):
   ```bash
   node server/server.mjs
   ```
4. При первом запуске создайте администратора (email + пароль). Админ создаёт пользователей на `/admin`; остальные могут зарегистрироваться сами через email-код.

База — SQLite в `data/app.db` (в Docker — volume). Для HTTPS за прокси поставьте `COOKIE_SECURE=1`.

## Две сборки: офлайн и локальный сервер

- `npm run build` — **офлайн-сборка** для GitHub Pages: без входа, прогресс гостевой, админка отключена. Кнопка «Создать свой курс» остаётся доступной, как раньше.
- `npm run build:server` — сборка `dist-server` с `VITE_AUTH_MODE=server`: вход через локальный сервер, роли admin/user, у обычного пользователя нет кнопки создания курса и доступа к `/editor`.

Локальный сервер (Node.js + SQLite, без внешних зависимостей):

```bash
npm run build:server
npm run server
# http://127.0.0.1:3001
```

Или в Docker:

```bash
docker compose up --build
```

CI также собирает образ `ghcr.io/<owner>/devacademy-server:latest`:

```bash
docker run -d --name devacademy \
  -p 3001:3001 -v devacademy-data:/data \
  ghcr.io/ignatyevnik/devacademy-server:latest
```

База хранится в `data/app.db` (в Docker — в volume `devacademy-data`). При первом запуске создайте администратора. Для HTTPS за прокси поставьте `COOKIE_SECURE=1`.

Серверный API: `POST /api/auth/setup`, `/login`, `/logout`, `GET /api/auth/me`, `/api/admin/users` (только admin). Пароли — scrypt, сессия — httpOnly cookie, роль проверяется на каждом admin-запросе.

**Регистрация по email:** `/api/auth/register/request` сохраняет email и отправляет шестизначный код, `/register/verify` создаёт пользователя только после верного кода. Email уникален и подтверждён; без подтверждённого email вход запрещён. Для отправки писем задайте `RESEND_API_KEY` и `MAIL_FROM`, либо `EMAIL_DEV_MODE=1` — тогда код печатается в лог сервера (удобно для локальной проверки).

## Локальная авторизация в браузере (режим `local`)

При `VITE_AUTH_MODE=local` профили и SQLite живут в IndexedDB браузера. Это удобно для демо, но не сетевая защита: данные можно изменить через DevTools.

При первом запуске создаётся локальный администратор. Админ добавляет пользователей на странице `/admin` и открывает редактор курсов; обычный пользователь видит только обучение. Прогресс, заметки и закладки хранятся отдельно для каждого профиля.

База — SQLite (`sql.js`) в IndexedDB: таблица `users(id, username, password_hash, salt, role, created_at)`. Пароли не хранятся в открытом виде, используется PBKDF2-SHA-256 (120 000 итераций) с солью.

**Важно:** это локальная авторизация, а не сетевая безопасность. Человек с доступом к браузеру может изменить IndexedDB или подменить роль. Для настоящей защиты нужен backend с SQLite/PostgreSQL, httpOnly-сессиями и проверкой прав на API.

## Быстрый старт

```bash
# Клонировать
git clone https://github.com/ignatyevnik/DevAcademy.git
cd DevAcademy

# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev
```

Откройте `http://localhost:5173`.

### Скрипты

```bash
npm run dev         # dev-сервер
npm run build       # прод-сборка
npm run preview     # предпросмотр сборки
npm run typecheck   # tsc --noEmit -p tsconfig.app.json && -p tsconfig.node.json
npm run lint        # eslint
npm run test        # vitest (один прогон)
npm run test:watch  # vitest watch
```

## Структура проекта

```
DevAcademy/
├── src/
│   ├── components/           # переиспользуемые компоненты
│   │   ├── ui/               # shadcn-компоненты (button, input, badge, ...)
│   │   ├── editor/           # редактор курсов (BlockEditor, QuizEditor, SandboxEditor, PythonEditor, TerminalEditor, quiz-draft, expected-json)
│   │   ├── StepContent.tsx   # рендер шага: теория + 9 типов квизов
│   │   ├── SandboxView.tsx   # SQL-песочница (через sql.worker)
│   │   ├── PythonView.tsx    # Python-песочница (через pyodide.worker)
│   │   ├── RuntimeView.tsx   # JS/TS-песочница (runtime.worker)
│   │   ├── TerminalView.tsx  # терминальные задачи
│   │   ├── MermaidDiagram.tsx
│   │   ├── ErrorBoundary.tsx  # fallback вместо белого экрана
│   │   ├── CourseCard.tsx, TrackCard.tsx, Header.tsx, ProgressExport.tsx
│   │   └── ...
│   ├── data/
│   │   ├── *.ts              # курсы (git.ts, linux.ts, docker.ts, system-design.ts, observability.ts, nginx-envoy.ts, ai-practical.ts, ...)
│   │   ├── catalog.ts        # лёгкие метаданные каталога (без контента)
│   │   ├── catalog-events.ts # версия каталога для useSyncExternalStore
│   │   ├── index.ts          # сборка baseCourses + кастомные из localStorage
│   │   ├── types.ts          # типы: Course, Module, Lesson, Step, Quiz, TextBlock
│   │   ├── schemas.ts        # Zod-схемы для валидации контента
│   │   ├── validate.ts       # validateAllCourses
│   │   ├── categories.ts     # 10 категорий + маппинг slug → категория
│   │   └── tracks.ts         # 20 треков
│   ├── lib/
│   │   ├── progress.tsx      # прогресс, SRS, заметки, закладки
│   │   ├── progress-io.ts    # экспорт/импорт прогресса (JSON) + санитизация
│   │   ├── progress-schema.ts # zod-схема состояния прогресса (localStorage и импорт)
│   │   ├── storage.ts        # безопасная обёртка над localStorage (квота, приватный режим)
│   │   ├── sql-sandbox.ts    # клиент для sql.worker.ts (watchdog, восстановление)
│   │   ├── sql-policy.ts     # политика SQL-песочницы (анти-чит, лимит строк)
│   │   ├── sql.worker.ts     # SQLite (sql.js) в Web Worker
│   │   ├── pyodide-sandbox.ts
│   │   ├── pyodide.worker.ts # CPython (Pyodide) в Web Worker
│   │   ├── runtime-sandbox.ts # клиент JS/TS-песочницы (worker, таймаут 5 с)
│   │   ├── runtime.worker.ts  # исполнение JS/TS в изолированном Web Worker
│   │   ├── runtime-runner.ts  # транспиляция TS (sucrase) и прогон тестов
│   │   ├── terminal.ts       # чистые хелперы терминальных задач (cwd, паттерны)
│   │   ├── search.ts         # поиск по контенту
│   │   ├── highlight.ts      # подсветка найденных фрагментов в поиске
│   │   ├── quiz.ts           # нормализация ответов и перемешивание для квизов
│   │   ├── streak.ts         # стрик (общий стор, синхронизация вкладок)
│   │   ├── theme.tsx         # тёмная/светлая тема
│   │   ├── font-size.ts      # размер шрифта
│   │   ├── exam-mode.tsx
│   │   └── ...
│   ├── pages/                # Home, CoursePage, LessonPage, ExamPage, EditorPage, NotesPage, BookmarksPage, TrackPage, ReviewPage
│   └── **/*.test.ts(x)       # тесты лежат рядом с модулями (vitest)
├── public/
│   └── assets/pyodide/       # Pyodide WASM (копируется при сборке)
├── .github/
│   ├── workflows/ci.yml
│   ├── CONTRIBUTING.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── ISSUE_TEMPLATE/bug_report.yml
│   └── dependabot.yml
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Как внести вклад

Мы рады любой помощи: исправления опечаток, новые уроки, новые типы квизов, улучшение UX, переводы, фиксы багов. Перед большими изменениями — откройте issue, чтобы обсудить.

### Требования к контенту

1. **Минимум 5 шагов в уроке.** Исключение — вводные уроки (`...-l0`) и практикумы (там 10–12 шагов).
2. **Каждый шаг — либо `theory` (с `blocks`), либо `quiz`.** Никаких пустых шагов.
3. **Уникальные `id`** в пределах урока (`step.id`) и в пределах модуля (`lesson.id`).
4. **Квиз-ответы:**
   - `single`: `correct` — ровно 1 элемент, и он есть в `options`.
   - `multiple`: `correct` — минимум 1, все есть в `options`.
   - `matching`: `pairs.right` — уникальны.
   - `sorting`: `items.length === correct.length` и `items` = `correct` (те же элементы).
   - `cloze`: количество `____` в `text` = количеству `blanks`.
   - `table`: `rows[i].correct` содержит только значения из `columns`, все колонки в `head` — непустые.
5. **Стиль:** на «вы», без воды, с примерами. В `code` — одинарные кавычки с `\n`, если внутри есть `${{ ... }}` (чтобы не ломался TypeScript template literal и не терялись данные). Для regex в Nginx-коде — **двойной слэш** `\\.` в исходнике (иначе ESLint `no-useless-escape`).
6. **Заметки (`note`)** — для важных предупреждений и «на собеседовании спросят».

### Как добавить урок

1. Откройте файл курса, например `src/data/linux.ts`.
2. Найдите нужный модуль (например, `ln-m1`).
3. Добавьте урок в `lessons: [...]`:

```ts
{
  id: 'ln-l27',              // уникальный, с префиксом курса
  title: 'Название урока',
  minutes: 25,
  steps: [
    {
      id: 'ln-l27-s1',
      title: 'Теория',
      type: 'theory',
      blocks: [
        { type: 'p', text: 'Абзац. Можно **жирный** и `код`.' },
        { type: 'code', lang: 'bash', code: 'ls -la', caption: 'Пример' },
        { type: 'note', text: 'Важное замечание.' },
      ],
    },
    {
      id: 'ln-l27-s2',
      title: 'Проверь себя',
      type: 'quiz',
      quiz: {
        kind: 'single',
        question: '...',
        options: [
          { id: 'a', text: '...' },
          { id: 'b', text: '...' },
        ],
        correct: ['a'],
        explanation: '...',
      },
    },
    // ... минимум 5 шагов
  ],
}
```

4. Запустите `npm run dev` — приложение покажет ошибку валидации, если что-то не так (в консоли).
5. Запустите `npm run test` — `schemas.test.ts` проверит все курсы.

### Как добавить курс

1. Создайте `src/data/my-course.ts`:

```ts
import type { Course } from './types';

export const myCourse: Course = {
  slug: 'my-course',          // только a-z, 0-9, дефис
  title: 'Мой курс',
  subtitle: 'Короткое описание',
  description: 'Подробное описание',
  level: 'Средний',           // Новичок | Средний | Продвинутый
  tags: ['Custom'],
  accent: '#4a90d9',          // hex-цвет
  icon: 'python',             // см. CourseIcon: flask, docker, python, sql, design, ai, proxy, system-design, observability, ...
  modules: [ /* ... */ ],
  outcomes: ['Чему научитесь 1', 'Чему научитесь 2'],
  requirements: ['Требование 1'],
};
```

2. В `src/data/index.ts` добавьте импорт и в `baseCourses`:

```ts
import { myCourse } from './my-course';
// ...
const baseCourses: Course[] = [
  // ...
  myCourse,
];
```

3. В `src/data/categories.ts` добавьте в `courseCategory`:
   `'my-course': 'languages',` (или другая категория из 10).

4. **(Опционально)** В `src/data/tracks.ts` добавьте курс в трек.

5. **Зарегистрируйте иконку** (если новая):
   - `src/data/types.ts` — в union `CourseIcon`
   - `src/data/schemas.ts` — в `z.enum([...])` для `icon`
   - `src/components/CourseIcon.tsx` — новый `case` в `switch`

6. Запустите `npm run dev` и `npm run test`.

### Как добавить новый блок или тип квиза

**Новый тип квиза:**

1. Добавьте интерфейс в `src/data/types.ts` и в union `Quiz`.
2. Добавьте схему в `src/data/schemas.ts` (в `quizSchema`).
3. Добавьте рендер в `src/components/StepContent.tsx` (функция `QuizView`, switch по `kind`).
4. Добавьте редактор в `src/components/editor/QuizEditor.tsx` (и в `DEFAULT_QUIZ`).

**Новый тип блока теории:**

1. Добавьте в union `TextBlock` (`src/data/types.ts`).
2. Добавьте схему в `textBlockSchema` (`src/data/schemas.ts`).
3. Добавьте рендер в `TextBlocks` (`src/components/StepContent.tsx`).
4. Добавьте редактор в `BlockEditor.tsx` и кнопку в `EditorPage.tsx`.

## Исполняемые задачи JS/TS

Блок `type: 'runtime'` запускает код пользователя в отдельном Web Worker: JavaScript выполняется как есть, TypeScript транспилируется `sucrase` (только стирание типов, без проверки типов). Затем вызывается функция из `functionName` на каждом тесте, результат сравнивается глубоко с `expected`.

```ts
{
  type: 'runtime',
  runtime: {
    language: 'typescript',            // 'javascript' | 'typescript'
    task: 'Реализуйте unique<T>(items: readonly T[]): T[]',
    starterCode: 'function unique<T>(items: readonly T[]): T[] {\n  // ваш код\n}\n',
    solution: 'function unique<T>(items: readonly T[]): T[] {\n  return [...new Set(items)];\n}\n',
    functionName: 'unique',
    tests: [
      { name: 'числа', args: [[1, 2, 1, 3]], expected: [1, 2, 3] },
      { name: 'строки', args: [['a', 'b', 'a']], expected: ['a', 'b'] },
    ],
    hint: 'Set сохраняет порядок вставки',
    forbidden: ['eval\\s*\\('],
  },
}
```

- Воркер создаётся на каждый запуск: бесконечный цикл снимается `terminate` по таймауту 5 с.
- В песочнице отключены `fetch`, `XMLHttpRequest` и `WebSocket`; `console.log` перехватывается и показывается в UI.
- `tests` — массив `{ name?, args, expected }`; сравнение глубокое (массивы, объекты, `NaN`).

## C и C#: WebAssembly-раннеры

C и C# выполняются прямо в браузере, без внешнего сервиса:

- **C** — `@live-codes/clang-wasm` (Clang 22 в WASM) в Web Worker. Ассеты лежат в `public/clang`, ~28 МБ; загружаются при первом запуске C-задачи с прогрессом и кэшируются Service Worker’ом.
- **C#** — Roslyn на .NET WASM в изолированном iframe (`public/csharp-runner.html`), ~40 МБ; прогресс загрузки показывается в карточке задачи.

```ts
{
  type: 'c', // или 'csharp'
  c: {
    task: 'Напечатайте Hello, C!',
    starterCode: '#include <stdio.h>\n\nint main(void)\n{\n    printf("Hello, C!\\n");\n    return 0;\n}\n',
    solution: '...',
    expectedStdout: 'Hello, C!',
    timeoutMs: 60000,
  },
}
```

Обе песочницы сверяют stdout, показывают stderr/exit code и эталон после двух неудач. Первая загрузка тяжёлая, поэтому в приложении есть стартовый splash и прогресс в карточке задачи.

## Видеоблок

В теорию можно вставить локальное видео или файл с сервера:

```ts
{
  type: 'video',
  src: '/videos/lesson.mp4', // или https://...
  poster: '/images/lesson-poster.jpg',
  title: 'Демонстрация',
  caption: 'Что происходит на видео',
}
```

Рендерится нативным `<video controls>` без внешних плееров. В офлайн-сборке блок поддерживается, но в текущих курсах не используется — видео добавляется только при необходимости и хранится рядом с приложением.

## Как добавить диаграмму (Mermaid)

Диаграммы встраиваются в **теорию** как блок `type: 'mermaid'`. Рендерит их `MermaidDiagram.tsx` — через библиотеку `mermaid`, с поддержкой тем оформления и повторным рендером при смене темы.

### Схема блока

```ts
{
  type: 'mermaid',
  code: 'graph TD\n  A --> B',   // валидный синтаксис Mermaid
  caption: 'Подпись под диаграммой',  // опционально
}
```

- `code` — строка с кодом Mermaid. **Переносы строк — через `\n`** (внутри обычной строки, не template literal, чтобы не ломать TS).
- `caption` — необязательная подпись под диаграммой (мелкий серый текст).

### Что поддерживается

- `graph TD` / `graph LR` — блок-схемы (направление сверху-вниз / слева-направо)
- `sequenceDiagram` — диаграммы последовательности
- `classDiagram` — диаграммы классов
- `stateDiagram-v2` — конечные автоматы
- `erDiagram` — ER-диаграммы
- `gantt` — диаграммы Ганта
- `pie` — круговые диаграммы

Полный список — в [документации Mermaid](https://mermaid.js.org/intro/).

### Пример: блок-схема

```ts
{
  type: 'mermaid',
  caption: 'Как reverse proxy обрабатывает запрос',
  code: 'graph LR\n  Client["Client"] --> Proxy["Reverse Proxy"]\n  Proxy -->|"cache hit"| Cache[("Cache")]\n  Proxy -->|"cache miss"| Backend["Backend"]',
}
```

### Пример: sequence-диаграмма

```ts
{
  type: 'mermaid',
  caption: 'TLS handshake',
  code: 'sequenceDiagram\n  participant C as Client\n  participant S as Server\n  C->>S: ClientHello\n  S-->>C: ServerHello + Certificate\n  C->>S: Finished\n  S-->>C: Encrypted data',
}
```

### Правила

1. **Валидный Mermaid-синтаксис.** Если код сломан — `MermaidDiagram` покажет блок с ошибкой («Ошибка в синтаксисе Mermaid: …»). Лучше проверить локально: `npm run dev`, открыть урок, посмотреть.
2. **Экранируйте кавычки.** Если внутри `code` нужны двойные кавычки для лейблов (`"Some text"`) — это нормально в обычной строке, но если внутри `code` есть одинарные кавычки, экранируйте их `\'` или используйте двойные для внешней строки. Шаблонные строки (`` ` ``) **не используйте**, если внутри есть `\n` и кавычки — легко ошибиться.
3. **Переносы строк — `\n`.** Не пытайтесь вставить в `code` реальный перенос — Mermaid его не увидит. Только `\n`.
4. **Не кладите диаграмму в шаг без `theory`.** Mermaid — это `TextBlock`, только для `type: 'theory'` с `blocks: [...]`.
5. **Подпись (`caption`) — отдельное поле.** Не вставляйте её в `code`.
6. **Размер.** Очень большие диаграммы (>30 узлов) рендерятся медленно и плохо читаются. Разбивайте на несколько.

## Песочницы: SQL и Python

В проекте две встроенные песочницы — **SQL** (SQLite через `sql.js`) и **Python** (CPython через Pyodide). Обе работают в Web Worker: тяжёлые вычисления не блокируют UI, а `worker.terminate()` позволяет принудительно остановить зависший процесс. Обе добавляются в шаг `theory` как `TextBlock`.

### SQL-песочница (`type: 'sandbox'`)

**Схема:**

```ts
{
  type: 'sandbox',
  sandbox: {
    schema: 'CREATE TABLE users (id INTEGER, email TEXT);\nINSERT INTO users VALUES (1, \'a@x.com\');',
    task: 'Выберите все email из таблицы users.',
    solution: 'SELECT email FROM users;',
    expected: { columns: ['email'], rows: [['a@x.com']], order: 'order' }, // опционально
    forbidden: ['DROP', 'DELETE'],  // опционально: regex-массив
    hint: 'SELECT email FROM users',  // опционально
    caption: 'Пример запроса',       // опционально
  },
}
```

- **`schema`** — SQL для создания таблиц и наполнения. Выполняется один раз при инициализации.
- **`task`** — текст задания, который видит пользователь.
- **`solution`** — эталонный запрос. Если `expected` не задан, результат `solution` используется как эталон.
- **`expected`** — необязательный объект `{ columns: string[], rows: unknown[][], order?: 'order' | 'set' }`. Если `order: 'set'` — строки сравниваются как множество (порядок не важен). По умолчанию (`order` или отсутствие) — строгий порядок.
- **`forbidden`** — массив regex-строк. Если в запросе пользователя найдётся хоть одно совпадение — ошибка.
- **`hint`** — показывается после 2 неудачных попыток.
- **`caption`** — необязательная подпись.

**Ограничения:**

- **Разрешены:** `SELECT`, `CREATE TEMP TABLE`, а также `INSERT` / `UPDATE` / `DELETE` по **временным** таблицам (наполнение данными). Не более **50 изменённых строк** за один запрос — защита от массовой вставки.
- **Исходные таблицы менять нельзя** — таблицы, созданные в `schema`, защищены: для экспериментов создайте временную копию через `CREATE TEMP TABLE` / `CREATE TEMP TABLE ... AS SELECT`.
- **Заблокированы:** `DROP`, `ALTER`, `ATTACH`, `DETACH`, `PRAGMA`, `VACUUM`, `REINDEX`.
- **SQLite-специфика:** работают оконные функции, CTE, `UPSERT`, `FILTER`, `RETURNING`. Не работают `::int` (Postgres), `ILIKE`, `JSONB @>`, `EXPLAIN BUFFERS` — для таких тем используйте `type: 'code'` или `type: 'cloze'`.
- **Проверка только на `SELECT`.** Запрос без `SELECT` вернёт ошибку «Запрос не вернул результата. Нужен SELECT».
- **Watchdog:** запрос ограничен 10 секундами; если завис (например, бесконечный рекурсивный CTE), воркер перезапускается автоматически — перезагружать страницу не нужно.

**Управление:**

- Пользователь может нажать «Выполнить» — запрос уходит в Worker и возвращает результат.
- «Проверить» — выполняет запрос на **свежей копии** схемы, сравнивает с эталоном (`expected` или результат `solution`) с учётом имён колонок и числового приведения, пишет результат в прогресс.
- «Показать решение» — появляется после 2 неудачных попыток.
- При уходе со страницы Worker закрывается, ресурсы освобождаются.

### Python-песочница (`type: 'python'`)

**Схема:**

```ts
{
  type: 'python',
  python: {
    starterCode: '# ваш код\n',
    task: 'Напечатайте Hello, World!',
    solution: 'print(\'Hello, World!\')',
    expected: { type: 'stdout', value: 'Hello, World!' },  // или { type: 'variable', name: 'x', value: 42 }
    hint: 'Используйте print()',  // опционально
    forbidden: ['import os', 'open('],  // опционально
    caption: 'Python 3.12',  // опционально
  },
}
```

- **`starterCode`** — что видит пользователь в редакторе при открытии шага. Может быть пустым.
- **`task`** — текст задания.
- **`solution`** — эталонный код (показывается по кнопке «Показать решение»).
- **`expected`** — объект проверки:
  - `{ type: 'stdout', value: 'Hello', normalize?: 'trim' }` — проверка stdout. `normalize: 'trim'` обрезает пробелы и переводы строк с обоих концов.
  - `{ type: 'variable', name: 'x', value: 42 }` — проверка значения переменной `x` в namespace после выполнения.
- **`hint`** — подсказка.
- **`forbidden`** — массив regex. Если код содержит `import os` или `open(` — ошибка (используется `checkForbidden`).
- **`caption`** — подпись.

**Как работает:**

- Pyodide загружается лениво (первый запуск — 10–15 сек, дальше — из кеша PWA).
- Инициализация ограничена 30 секундами; при сбое есть кнопка «Повторить загрузку».
- Код выполняется в Worker с **таймаутом 5 секунд** (таймер стартует после загрузки Pyodide). Если дольше — `worker.terminate()`; кнопка «Остановить» срабатывает мгновенно.
- Одновременно выполняется один прогон: второй запуск получает понятное сообщение, а не гонку в одном воркере.
- «Выполнить» — просто запускает код, показывает stdout/stderr (в том числе при ошибке).
- «Проверить» — сравнивает с `expected`, пишет результат в прогресс; для `variable` при ошибке показывается фактическое значение.
- «Показать решение» — после 2 неудачных попыток.

**Ограничения:**

- **5 секунд на выполнение.** Тяжёлые скрипты (например, рекурсивный fib(40)) не пройдут. Для обучения это норма.
- **`forbidden` — regex, не AST.** Пишите паттерны аккуратно, чтобы не отсечь легитимный код.
- **Никакой сети.** Pyodide в этой конфигурации не имеет доступа к сети — `requests`, `urllib` работать не будут.
- **`multiprocessing` не работает.** Только `threading` (и то с ограничениями из-за Pyodide-среды).

### Где это в редакторе

В `EditorPage` при добавлении `TextBlock` типа `sandbox` или `python` открывается соответствующий редактор (`SandboxEditor.tsx` или `PythonEditor.tsx`) — с полями для `schema`/`task`/`solution`/`expected`/`forbidden`/`hint`. Валидация JSON-полей (`expected`) происходит на лету: если JSON некорректен — красный текст с ошибкой.

## Терминальные задания

Терминальные задачи — это имитация работы с CLI. Пользователь «выполняет» команды в поле ввода, компонент проверяет их по regex-правилам и показывает результат. Не настоящая оболочка, но достаточно для обучения базовым командам (`ls`, `git`, `kubectl`, `docker`, `psql`, `terraform`).

### Схема блока

```ts
{
  type: 'terminal',
  terminal: {
    task: 'Выведите список файлов с подробностями.',
    hint: 'ls -la',                         // опционально
    solution: 'ls -la',                     // эталон, показывается по кнопке
    steps: [
      { command: 'ls -la', expected: '.*' }, // regex-проверка
      // ... можно несколько шагов сценария
    ],
  },
}
```

> **Точный набор полей — в `src/components/editor/TerminalEditor.tsx` и `types.ts` (интерфейс `TerminalBlock`).** Если добавляете терминальную задачу впервые — откройте `TerminalEditor.tsx`, чтобы увидеть схему, и пример в `src/data/linux.ts` (уроки с `ln-l*`), `git.ts`, `docker.ts`.

### Правила

1. **Только `theory`-шаги.** `type: 'terminal'` живёт внутри `blocks: [...]` шага `type: 'theory'`, как и `sandbox`.
2. **`expected` — regex.** Проверяется по команде пользователя. `'.*'` — пропустить всё, `'^ls -la$'` — точное совпадение.
3. **`hint` — после N неудач.** Показывается автоматически, как и в квизах.
4. **`solution` — эталон.** Пользователь может посмотреть после 2 неудачных попыток.
5. **Не пишите небезопасные команды.** Это не настоящий shell, но пользователь может скопировать команду и запустить её у себя. Не давайте `rm -rf /`, `dd`, `:(){ :|:& };:` и т.п. — даже в примерах.
6. **Несколько шагов — для сценария.** Если задача «создай файл, запиши в него текст, проверь содержимое» — три шага с разными `command`/`expected`.

### Пример: простая команда

```ts
{
  type: 'terminal',
  terminal: {
    task: 'Покажите все файлы, включая скрытые.',
    hint: 'ls -a',
    solution: 'ls -a',
    steps: [
      { command: 'ls -a', expected: '.*' },
    ],
  },
}
```

### Пример: сценарий из трёх шагов

```ts
{
  type: 'terminal',
  terminal: {
    task: 'Создайте файл notes.txt, запишите в него «hello», затем прочитайте.',
    solution: 'touch notes.txt && echo hello > notes.txt && cat notes.txt',
    steps: [
      { command: 'touch notes.txt', expected: '.*' },
      { command: 'echo hello > notes.txt', expected: '.*' },
      { command: 'cat notes.txt', expected: 'hello' },
    ],
  },
}
```

### Где это в редакторе

В `EditorPage` при добавлении `TextBlock` типа `terminal` открывается `TerminalEditor.tsx` — с полями для `task`, `hint`, `solution`, и списком `steps` (можно добавлять/удалять шаги).

## Валидация и тесты

Перед PR обязательно:

```bash
npm run typecheck   # tsc --noEmit -p tsconfig.app.json && -p tsconfig.node.json
npm run lint        # eslint
npm run test        # vitest
npm run build       # прод-сборка (проверит, что всё собирается)
```

Что проверяют тесты:

- `schemas.test.ts` — все курсы проходят Zod-валидацию (включая уникальность `lesson.id`/`step.id` на уровне курса).
- `integrity.test.ts` — инварианты данных: уникальность module/lesson/step id по курсу, категории и треки ссылаются на существующие курсы, `validateAllCourses` ловит дубли ID и slug.
- `stats.test.ts` — каждый урок содержит ≥5 шагов, ≥10 шагов в практикумах; `getCourse`, `courseStats`, `findLesson`.
- `quiz.test.ts` — нормализация ответов (регистр, ё/е, повторные пробелы) и детерминированное перемешивание sorting/matching.
- `tracks.test.ts` — все курсы в треках существуют, без дублей, ≥2 курса.
- `progress.test.tsx` — прогресс, SRS, закладки, битый localStorage (включая битую форму), стабильность `getNote`, синхронизация вкладок, импорт без накрутки стрика.
- `progress-schema.test.ts` — zod-схема состояния прогресса: минимальные файлы, битые данные, опасные ключи.
- `progress-io.test.ts` — экспорт/импорт прогресса (roundtrip), санитизация чужих ключей, экспорт заметок удалённых курсов.
- `srs.test.ts` — интервалы/серии/ease: верный, частичный и ошибочный ответы.
- `streak.test.ts` — загрузка/сброс стрика, начисление минут, общий стор хука.
- `ErrorBoundary.test.tsx` — fallback вместо белого экрана.
- `sql-policy.test.ts` — политика SQL-песочницы: комментарии/строки, DDL/DML, защита базовых таблиц, лимит строк.
- `sql-sandbox.test.ts`, `sql-sandbox.worker.test.ts` — сравнение результатов (числа/колонки), watchdog и восстановление воркера после таймаута.
- `pyodide-sandbox.test.ts`, `pyodide-sandbox.worker.test.ts` — нормализация переменных Python, очередь/таймауты/отмена прогонов.
- `terminal.test.ts`, `TerminalView.test.tsx` — cwd, сервисные команды, нормализация пробелов в терминальных задачах.
- `highlight.test.ts` — подсветка поиска: все вхождения, регистр, спецсимволы, Unicode.
- `courses-registry.test.ts` — каталог курсов обновляется после сохранения в редакторе (кастомный курс, замена базового, версия).
- `QuizEditor.test.tsx`, `SandboxEditor.test.tsx`, `PythonEditor.test.tsx`, `TerminalEditor.test.tsx`, `quiz-draft.test.ts`, `expected-json.test.ts` — редактор: уникальные id вариантов, валидные дефолты, парсинг таблиц по первому `:`, синхронизация JSON-полей, commonMistakes.
- `pluralize.test.ts` — склонения («урок / урока / уроков»).
- `search.test.ts` — полнотекстовый поиск по контенту (теория, квизы, заголовки).
- `ExamPage.test.ts` — `pickQuestions`: выбор до 20 вопросов, перемешивание, фильтрация `theory`.
- `EditorPage.test.tsx` — smoke-тест редактора.
- `MermaidDiagram.test.tsx` — smoke-тест и рендер подписи.

Если тест упал — в консоли будет точный путь (`course.slug` → `module.id` → `step.id`) и текст ошибки.

### Workflow PR

1. Fork репозитория.
2. Создайте ветку: `git switch -c feat/my-new-lesson`.
3. Внесите изменения, запустите `npm run test && npm run build`.
4. Закоммитьте (`feat: add lesson about X`), запушьте, откройте PR.
5. Дождитесь ревью.

## Сообщить об ошибке

- В приложении на каждом шаге есть кнопка **«Сообщить об ошибке»** — она открывает GitHub Issue с предзаполненным шаблоном (курс, урок, шаг, индекс).
- Или создайте Issue вручную: [github.com/ignatyevnik/DevAcademy/issues](https://github.com/ignatyevnik/DevAcademy/issues).

## Лицензия

MIT. См. [LICENSE.MD](LICENSE.MD).
# DevAcademy SMTP

Если провайдер/фаервол блокирует HTTPS к `api.resend.com`, сервер умеет отправлять письма через Resend SMTP:

```env
EMAIL_DEV_MODE=0
EMAIL_TRANSPORT=smtp
RESEND_API_KEY=re_...
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=re_...   # можно не задавать: возьмётся RESEND_API_KEY
MAIL_FROM=DevAcademy <noreply@your-domain.ru>
```

Порт 465 (SMTPS) обычно доступен даже там, где HTTPS к Cloudflare/Resend блокируется. Для HTTP-транспорта оставьте `EMAIL_TRANSPORT=http`.
