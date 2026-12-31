# План новых курсов DevAcademy

Зафиксировано по итогам обсуждения. Курсы добавляются постепенно, по порядку; каждый — подробный (теория «под капотом» + практика), при необходимости делится на уровни/части.

## Очередь курсов

| № | slug | Курс | Уровень | Ориентир | Категория | Треки |
|---|---|---|---|---|---|---|
| 1 | `fastapi-backend` | FastAPI и асинхронный backend | Средний | 16–20 уроков / 80–100 шагов | Языки | Backend Python |
| 2 | `redis` | Redis: кэш, структуры данных, стримы | Средний | 13–16 / 65–80 | Данные | Backend, DevOps |
| 3 | `api-design` | Проектирование API: REST, gRPC, GraphQL | Средний | 16–18 / 80–90 | Архитектура | Backend, QA |
| 4 | `sre` | SRE: надёжность, инциденты, on-call | Продвинутый | 14–16 / 70–80 | Доставка | новый SRE/Platform |
| 5 | `aws-cloud` | AWS: облачная инфраструктура | Средний | 16–20 / 80–100 | Доставка/Облака | DevOps |
| 6 | `go` | Go для DevOps и backend | Средний (+продвинутый позже) | 16–18 / 80–90 | Языки | DevOps, Backend |
| 7 | `rabbitmq-nats` | RabbitMQ и NATS: событийные брокеры | Средний | 10–12 / 55–60 | Доставка | Backend, DevOps |
| 8 | `mongodb` | MongoDB и NoSQL | Средний | 12–14 / 60–70 | Данные | Backend |
| 9 | `algorithms` | Алгоритмы и структуры данных (Python) | Средний | 16–18 / 80–90 | Фундамент | Интервью |
| 10 | `html-css` | Основы вёрстки: HTML и CSS | Новичок | 14–16 / 70–80 | Frontend (новая) | Frontend |
| 11 | `javascript` | JavaScript: основы | Новичок/Средний | 16–18 / 80–90 | Frontend | Frontend, QA |
| 12 | `typescript` | TypeScript | Средний | 14–16 / 70–80 | Frontend | Frontend, QA |
| 13 | `capstone-project` | Проектный практикум: сервис целиком | Продвинутый | 8–10 / 45–55 | Архитектура | все инженерные |
| 14 | `java-spring` | Java и Spring Boot: backend-разработка | Средний | 24 / 120 | Языки | Java / Spring Backend |
| 15 | `application-security` | Application Security и DevSecOps | Средний | 24 / 120 | CI/CD и доставка | Java / Backend, DevSecOps |
| 16 | `java-from-zero` | Java с нуля: от первой программы до backend | Новичок | 25 / 125 | Языки | Java / Spring Backend |
| 17 | `csharp-dotnet-backend` | C# и .NET Backend Advanced | Продвинутый | 30 / 150 | Языки | C# / .NET, Backend Developer |
| 18 | `azure` | Microsoft Azure | Средний | 19 / 95 | CI/CD и доставка | Cloud Engineer, Security Engineer |
| 19 | `platform-engineering` | Platform Engineering | Продвинутый | 24 / 120 | CI/CD и доставка | DevOps, SRE, Cloud Engineer, DevOps / SRE |
| 20 | `distributed-systems` | Distributed Systems Engineering | Продвинутый | 25 / 125 | Архитектура | Software Architect |
| 21 | `llm-engineering` | LLM Engineering & LLMOps | Продвинутый | 24 / 120 | AI | AI Engineer |
| 22 | `network-engineering-advanced` | Network Engineering Advanced | Продвинутый | 24 / 120 | Фундамент | DevSecOps, Security Engineer |

**Не берём сейчас:** data-инженерный блок (Airflow/dbt/Spark/ClickHouse).

## Правила содержания

- Русский язык, без «воды», без необходимости внешних ссылок: механизмы «под капотом», сравнения, компромиссы, production-практика, типичные ошибки, примеры.
- Урок: минимум 5 шагов, практикумы 10–12; теория 2–3 тыс. символов на шаг (как в существующих углублённых курсах).
- Квизы: single/multiple/fill/cloze/matching/sorting/table/number/code — по смыслу, а не ради разнообразия.
- Практика: `code`-квизы с `mustInclude`/`mustNotInclude`, SQL/Python-песочницы где применимо, `terminal` для CLI-команд, диаграммы `mermaid`, таблицы.
- Новые курсы сразу глубокие: не оставляем «на потом».

## Регистрация каждого курса (чек-лист)

1. `src/data/<slug>.ts` (сборка из JSON-модулей билдером).
2. `src/data/types.ts` — новый `CourseIcon`, если нужна своя иконка.
3. `src/data/schemas.ts` — icon enum.
4. `src/components/CourseIcon.tsx` — case с SVG.
5. `src/data/index.ts` — import + `baseCourses`.
6. `src/data/categories.ts` — `courseCategory` (и категория, если новая — в `categories.ts`).
7. `src/data/tracks.ts` — добавить/обновить треки.
8. `README.md` — строка в каталог, счётчики курсов/уроков/шагов.
9. `context.md` — прогресс и следующие шаги.
10. Проверки: `npx tsc --noEmit -p tsconfig.app.json`, `npx vitest run src/data`, полный `npx vitest run`, `npm run build`.

## Статус

- [x] fastapi-backend
- [x] redis
- [x] api-design
- [x] sre
- [x] aws-cloud
- [x] go
- [x] rabbitmq-nats
- [x] mongodb
- [x] algorithms
- [x] html-css
- [x] javascript
- [x] typescript
- [x] capstone-project

- [x] jmeter — Apache JMeter: нагрузочное тестирование (9 уроков, 45 шагов)
- [x] java-spring — Java и Spring Boot: backend-разработка (24 урока, 120 шагов)
- [x] application-security — Application Security и DevSecOps (24 урока, 120 шагов)
- [x] java-from-zero — Java с нуля: от первой программы до backend (25 уроков, 125 шагов)
- [x] csharp-dotnet-backend — C# и .NET Backend Advanced (30 уроков, 150 шагов)
- [x] azure — Microsoft Azure (19 уроков, 95 шагов)
- [x] platform-engineering — Platform Engineering (24 урока, 120 шагов)
- [x] distributed-systems — Distributed Systems Engineering (25 уроков, 125 шагов)
- [x] llm-engineering — LLM Engineering & LLMOps (24 урока, 120 шагов)
- [x] network-engineering-advanced — Network Engineering Advanced (24 урока, 120 шагов)
