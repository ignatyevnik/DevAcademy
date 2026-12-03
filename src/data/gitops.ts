import type { Course } from './types';

export const gitopsCourse: Course = {
  slug: 'gitops',
  title: 'GitOps и деплой',
  subtitle: 'ArgoCD, Flux, стратегии деплоя, feature flags, supply chain и secrets',
  description:
    'Продвинутый курс по доставке в прод. Разберём стратегии деплоя (rolling, blue-green, canary) и feature flags, GitOps-подход (ArgoCD и Flux — Git как единственный источник правды), supply chain security (SBOM, cosign, SLSA), управление секретами (Vault, OIDC, sealed-secrets) и DORA-метрики для мониторинга самого пайплайна. Практикум — комплексная практика.',
  level: 'Продвинутый',
  tags: ['GitOps', 'ArgoCD', 'Flux', 'Supply chain', 'DevOps'],
  accent: '#f97316',
  icon: 'gitops',
  outcomes: [
    'Выбирать стратегию деплоя: rolling, blue-green, canary',
    'Применять feature flags и понимать «деплой ≠ релиз»',
    'Настраивать ArgoCD: Application, sync policies, self-heal',
    'Настраивать Flux: GitRepository, Kustomization, HelmRelease',
    'Защищать supply chain: SBOM, cosign, SLSA, верификация при деплое',
    'Управлять секретами: Vault, OIDC, sealed-secrets, SOPS',
    'Измерять DORA-метрики и улучшать пайплайн по данным',
  ],
  requirements: [
    'Пройден курс «CI/CD: основы»',
    'Понимание Kubernetes (курсы K8s: основы и продвинуто)',
    'Опыт с GitHub Actions или GitLab CI',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Стратегии деплоя и feature flags
    // ─────────────────────────────────────────────
    {
      id: 'cd-g-m1',
      title: 'Стратегии деплоя и feature flags',
      lessons: [
        {
          id: 'cd-l7',
          title: 'Стратегии деплоя и rollback',
          minutes: 35,
          steps: [
            {
              id: 'cd-l7-s1',
              title: 'Rolling, blue-green, canary',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Три стратегии',
                  head: ['Стратегия', 'Как работает', 'Откат'],
                  rows: [
                    ['Rolling update', 'Постепенно заменять старые поды новыми (K8s default)', 'kubectl rollout undo'],
                    ['Blue-green', 'Два окружения: blue (старое) и green (новое). Переключение трафика', 'Переключить обратно'],
                    ['Canary', '5% трафика на новую версию, потом 25%, 50%, 100%', 'Уменьшить долю до 0'],
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Blue-green: переключение трафика',
                  code: `graph LR
                    subgraph Before["До деплоя"]
                        LB1["LB"] -->|"100%"| B1["Blue v1.0"]
                        LB1 -.->|"0%"| G1["Green — пусто"]
                    end
                    subgraph After["После деплоя"]
                        LB2["LB"] -.->|"0%"| B2["Blue v1.0<br/>(откат за секунду)"]
                        LB2 -->|"100%"| G2["Green v1.1"]
                    end`,
                },
                {
                  type: 'mermaid',
                  caption: 'Canary: постепенная раскатка',
                  code: `graph LR
                    S1["5%"] --> S2["25%"]
                    S2 --> S3["50%"]
                    S3 --> S4["100%"]
                    S1 -.->|"плохо"| Stop["0%<br/>(автооткат)"]
                    S2 -.->|"плохо"| Stop
                    S3 -.->|"плохо"| Stop`,
                },
                {
                  type: 'p',
                  text: 'Rolling update — не «стратегия без простоя», а компромисс: Kubernetes заменяет поды партиями, и всю раскатку в кластере одновременно живут две версии. Поведением управляют `maxSurge` (сколько подов сверх желаемого можно создать) и `maxUnavailable` (сколько может быть недоступно); значения по умолчанию — 25%/25%, и именно они дают просадку capacity. Комбинация `maxUnavailable: 0` и `maxSurge: 1` сохраняет capacity, но требует свободных ресурсов и удлиняет деплой: новый под должен пройти readiness, и только затем удаляется старый. Если readiness-проба проверяет «процесс запустился», а не «готов принимать трафик», rolling уверенно выкатит нерабочую версию — проба важнее самой стратегии.',
                },
                {
                  type: 'code',
                  caption: 'RollingUpdate без просадки capacity + PDB на время вытеснения подов',
                  lang: 'yaml',
                  code: 'spec:\n  replicas: 6\n  minReadySeconds: 10\n  progressDeadlineSeconds: 300\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n---\napiVersion: policy/v1\nkind: PodDisruptionBudget\nmetadata:\n  name: myapp\nspec:\n  minAvailable: 4\n  selector:\n    matchLabels:\n      app: myapp',
                },
                {
                  type: 'p',
                  text: 'Blue-green держит два одинаковых окружения и переключает трафик одной операцией — сменой селектора Service, веса в Ingress или маршрута в mesh. Пока green не проверен, весь трафик идёт в blue, поэтому «откат за секунду» — это переключение обратно, а не передеплой. Цена — двойные ресурсы и требование совместимости схемы БД: обе версии пишут в одну базу. Canary вместо двух окружений постепенно повышает долю трафика; при этом пропорция реплик лишь приблизительно равна доле трафика — keep-alive соединения и балансировка искажают картину. Точные веса дают service mesh, ingress-контроллер или Argo Rollouts/Flagger, которые меняют вес и анализируют метрики на каждом шаге.',
                },
                {
                  type: 'code',
                  caption: 'Argo Rollouts: canary с весами, паузами и автоматическим анализом (AnalysisTemplate сравнивает success rate canary и stable)',
                  lang: 'yaml',
                  code: 'apiVersion: argoproj.io/v1alpha1\nkind: Rollout\nmetadata:\n  name: myapp\nspec:\n  replicas: 10\n  strategy:\n    canary:\n      stableService: myapp-stable\n      canaryService: myapp-canary\n      trafficRouting:\n        istio:\n          virtualService:\n            name: myapp\n            routes:\n              - primary\n      analysis:\n        templates:\n          - templateName: success-rate\n      steps:\n        - setWeight: 5\n        - pause: { duration: 5m }\n        - setWeight: 25\n        - pause: { duration: 10m }\n        - setWeight: 50\n        - pause: {}\n        - setWeight: 100',
                },
              ],
            },
            {
              id: 'cd-l7-s2',
              title: 'Feature flags и rollback',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Feature flag (feature toggle) — «переключатель» в коде, который включает/выключает функциональность без деплоя. Позволяет деплоить «выключенным», включать для 1% пользователей, откатывать за секунды.' },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Feature flag в коде',
                  code: `from launchdarkly import LDClient

ld = LDClient(sdk_key=os.environ["LD_SDK_KEY"])

def new_checkout(user):
    if ld.variation("new-checkout-flow", user, default=False):
        return new_flow(user)   # новая версия
    return old_flow(user)       # старая версия

# В LaunchDarkly UI: включить для 5% → 25% → 100%
# Если плохо — выключить за секунды, без деплоя и rollback`,
                },
                {
                  type: 'list',
                  items: [
                    'Деплой ≠ релиз. Код в проде, но «выключен» флагом',
                    'Rollback за секунды — переключить флаг',
                    'A/B-тесты: 50% на новую, 50% на старую',
                    'Feature flags — это технический долг: удаляйте после полного раската',
                    'Инструменты: LaunchDarkly, Unleash, Flagsmith (Open Source), GrowthBook',
                  ],
                },
                { type: 'note', text: 'Canary + feature flags — стандарт крупных компаний. Canary — для инфраструктурных изменений (новый сервер, новая БД). Feature flags — для бизнес-фич.' },
                {
                  type: 'p',
                  text: 'Флаг — это не `if` в коде, а решение (decision), которое вычисляется по контексту: идентификатор пользователя, тариф, регион, версия приложения, tenant. Процентная раскатка обязана быть детерминированной: SDK хеширует `targetingKey` и относит пользователя к бакету, поэтому при 5% один и тот же человек стабильно видит один вариант, а не переключается между ними на каждом запросе. Оценка происходит локально по снапшоту правил, который SDK держит в памяти и обновляет потоком (SSE/gRPC) или опросом; сетевой вызов на каждый флаг в горячем пути недопустим по latency и по надёжности.',
                },
                {
                  type: 'code',
                  caption: 'OpenFeature: контекст оценки и детерминированный бакетинг',
                  lang: 'ts',
                  code: 'import { OpenFeature } from \'@openfeature/server-sdk\';\n\nconst client = OpenFeature.getClient();\n\nasync function checkout(user: User) {\n  const newFlow = await client.getBooleanValue(\'release.checkout-v2\', false, {\n    targetingKey: user.id,   // стабильный ключ бакетинга\n    plan: user.plan,\n    country: user.country,\n    appVersion: user.appVersion,\n  });\n  return newFlow ? newCheckout(user) : legacyCheckout(user);\n}',
                },
                {
                  type: 'list',
                  items: [
                    'Деплой — это продвижение артефакта, релиз — решение о его видимости. Откат артефакта занимает минуты и может быть невозможен из-за миграции БД; откат видимости — один вызов API.',
                    'Флаг оценивается на сервере: отдавать клиенту правила и список сегментов — значит раскрывать внутреннюю логику и разрешать их подделку.',
                    'Обе ветки кода должны быть покрыты тестами: прогоняйте CI-матрицу с флагом on и off, иначе выключенная ветка сгниёт за месяц.',
                    'У флага есть владелец и срок жизни; тикет на удаление создаётся одновременно с флагом, а не «когда-нибудь».',
                    'Флаг не заменяет миграцию данных: выключить новый код можно, откатить записанные им данные — нельзя.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классическая ловушка — флаг, который «включает новую схему чтения». Он безопасен только в паре с expand-contract: сначала появляется nullable-колонка, затем dual write, затем чтение за флагом, и лишь потом удаляется старое поле. Иначе откат флага вернёт код, который не умеет читать данные, записанные новой версией.',
                },
              ],
            },
            {
              id: 'cd-l7-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте стратегию деплоя и её особенность',
                pairs: [
                  { left: 'Rolling update', right: 'Постепенная замена подов, K8s default' },
                  { left: 'Blue-green', right: 'Два окружения, мгновенное переключение трафика' },
                  { left: 'Canary', right: '5% → 25% → 100% с проверкой метрик' },
                  { left: 'Feature flag', right: 'Включение фичи в рантайме, без деплоя' },
                ],
                explanation: 'Rolling — стандарт K8s. Blue-green — два окружения, откат за секунду, дорого. Canary — постепенная раскатка с метриками. Feature flag — «деплой ≠ релиз».',
              },
            },
            {
              id: 'cd-l7-s4',
              title: 'Когда какую стратегию выбирать',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Стратегия — не «что моднее», а «что подходит задаче». Три вопроса: сколько стоит откат, сколько трафика можно потерять, есть ли инфраструктура для двух окружений.' },
                {
                  type: 'table',
                  caption: 'Выбор стратегии',
                  head: ['Ситуация', 'Стратегия', 'Почему'],
                  rows: [
                    ['Обычный stateless-сервис', 'RollingUpdate', 'Стандарт K8s, просто, откат через undo'],
                    ['Критичный сервис (деньги)', 'Blue-green', 'Мгновенный откат, два окружения'],
                    ['Новая фича с риском', 'Canary + feature flags', 'Постепенно, с метриками, откат за секунды'],
                    ['БД с миграцией схемы', 'Expand-contract + feature flags', 'Миграция не ломает старую версию'],
                    ['Mobile-приложение', 'Feature flags', 'Релиз в App Store нельзя откатить'],
                  ],
                },
                { type: 'note', text: 'На собеседовании: «как деплоить критичный сервис?» — правильный ответ «blue-green или canary с feature flags, не rolling». Rolling — для «не страшно, если 30 секунд будет 50% ошибок». Для денег — blue-green.' },
                {
                  type: 'p',
                  text: 'Выбор стратегии — это выбор между радиусом поражения (blast radius), временем обнаружения и временем отката. Rolling увеличивает долю новой версии линейно и обнаруживает проблему только по метрикам уже затронутых пользователей; blue-green держит радиус нулевым до переключения, но требует двойных ресурсов и обратной совместимости схемы; canary ограничивает радиус долей трафика, но требует достаточного объёма запросов — на сервисе с 10 rps пятиминутный canary статистически ничего не покажет. Feature flag ограничивает радиус когортой, но оставляет новый код в проде.',
                },
                {
                  type: 'table',
                  caption: 'Механика выбора: чем платим за каждую стратегию',
                  head: ['Стратегия', 'Откат', 'Радиус поражения', 'Цена', 'Обязательное условие'],
                  rows: [
                    ['RollingUpdate', 'Минуты (rollout undo)', 'Растёт с долей выкатки', 'Нет', 'Readiness-проба и PDB'],
                    ['Blue-green', 'Секунды (переключение)', 'Ноль до switch', 'Двойные ресурсы', 'Схема БД совместима с обеими версиями'],
                    ['Canary (Rollouts/Flagger)', 'Секунды (setWeight 0)', 'Доля трафика', 'Mesh/Ingress и метрики', 'Достаточный трафик и SLO-метрики'],
                    ['Feature flag', 'Секунды (toggle)', 'Когорта', 'Сервис флагов', 'Тесты обеих веток и срок жизни флага'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Expand-contract: миграция, совместимая с откатом приложения',
                  lang: 'sql',
                  code: '-- expand: колонка nullable, старый код о ней не знает\nALTER TABLE orders ADD COLUMN status_v2 text;\n\n-- dual write: новая версия пишет в оба поля\n-- backfill батчами, чтобы не держать долгий lock\nUPDATE orders SET status_v2 = status\n WHERE status_v2 IS NULL AND id BETWEEN 1 AND 10000;\n\n-- switch: чтение переключается флагом, откат — выключить флаг\n-- contract: удалить старую колонку, когда откат уже не нужен\nALTER TABLE orders DROP COLUMN status;',
                },
                {
                  type: 'note',
                  text: 'Откат приложения не откатывает миграцию. Поэтому rollback-план релиза с миграцией — это план forward-fix: как починить вперёд, не удаляя данные. Если миграция несовместима в обе стороны, безопасного отката нет вообще, и единственная защита — выкатывать схему отдельным релизом заранее, до кода. Если нужен прогрессивный canary без ручной сборки, Flagger (экосистема Flux) делает это через CRD `Canary`: меняет вес трафика и откатывает по метрикам Prometheus; Argo Rollouts — то же через CRD `Rollout` и `AnalysisTemplate`.',
                },
              ],
            },
            {
              id: 'cd-l7-s5',
              title: 'Проверь себя: когда что',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Платёжный сервис, где каждая ошибка = потерянные деньги. Какую стратегию выбрать?',
                options: [
                  { id: 'a', text: 'Rolling update (K8s default)' },
                  { id: 'b', text: 'Blue-green (два окружения, переключение трафика за секунду)' },
                  { id: 'c', text: 'Recreate (удалить все поды, создать новые)' },
                  { id: 'd', text: 'Никакую — деплоить руками ночью' },
                ],
                correct: ['b'],
                explanation:
                  'Blue-green: пока green не проверен, все деньги идут через blue. Откат — переключить трафик обратно за секунду. Rolling может пропустить 5% ошибочных запросов — для платежей это неприемлемо. Recreate = полный простой. «Руками ночью» — не стратегия.',
              },
            },
          ],
        },
        {
          id: 'cd-l13',
          title: 'Feature flags: LaunchDarkly, Unleash, GrowthBook',
          minutes: 30,
          steps: [
            {
              id: 'cd-l13-s1',
              title: 'Типы feature flags',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Feature flag — не одна сущность, а четыре разных паттерна с разным жизненным циклом. Путать их — источник технического долга.' },
                {
                  type: 'table',
                  caption: 'Четыре типа флагов',
                  head: ['Тип', 'Что делает', 'Живёт'],
                  rows: [
                    ['Release toggle', 'Включает новую фичу для части пользователей', 'Дни–недели (удаляется после раската)'],
                    ['Experiment toggle', 'A/B-тест: 50% на новую, 50% на старую', 'Недели (удаляется после выбора победителя)'],
                    ['Ops toggle', 'Kill switch: выключить фичу при инциденте', 'Навсегда (это страховка)'],
                    ['Permission toggle', 'Разные фичи для free / pro / enterprise', 'Навсегда (часть бизнес-логики)'],
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Раскатка фичи через release toggle',
                  code: `graph LR
                    Off["0%<br/>deploy в прод"] --> Canary["5%<br/>внутренние"]
                    Canary --> Small["25%<br/>ранние"]
                    Small --> Half["50%<br/>половина"]
                    Half --> Full["100%<br/>удалить флаг"]
                    Canary -.->|"ошибка"| Off
                    Small -.->|"ошибка"| Off
                    Half -.->|"ошибка"| Off`,
                },
                {
                  type: 'p',
                  text: 'Четыре типа различаются не механикой, а владельцем и временем жизни, и это определяет процесс. Release toggle принадлежит команде продукта и умирает вместе с раскаткой; experiment — аналитике и живёт до решения о победителе; ops toggle (kill switch) принадлежит on-call и не удаляется никогда; permission toggle — часть бизнес-логики и живёт, пока жив тариф. Смешивать их в одном флаге опасно: если ops-флаг получит процентную раскатку, в инциденте не получится выключить фичу для всех сразу. И помните: каждый флаг удваивает число конфигураций, которые надо тестировать, поэтому «флаг на всякий случай» — это долг, а не страховка.',
                },
                {
                  type: 'list',
                  items: [
                    'Имя отражает тип и область: `release.checkout-v2`, `ops.payments-psp-fallback`, а не `new_feature_flag`.',
                    'В метаданных есть владелец, дата создания и `expiresAt` — дата удаления, а не «после релиза».',
                    'Значение по умолчанию задано явно и совпадает с безопасным поведением при недоступности сервиса флагов.',
                    'Флаг не читается в цикле на каждый элемент: снапшот правил кэшируется на процесс.',
                    'Нет вложенных флагов и условий на пять уровней — иначе матрица тестов становится необозримой.',
                    'Удаление флага — часть definition of done раскатки, а не отдельная задача в бэклоге.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Метрика флагового долга проста: количество флагов старше 90 дней и доля запросов, где они оцениваются. Её ставят рядом с DORA-метриками: если флаговый долг растёт, растёт и цена каждого изменения — кодовая база обрастает ветвлениями, которые никто не решается удалить, а тесты перестают покрывать реальные комбинации.',
                },
              ],
            },
            {
              id: 'cd-l13-s2',
              title: 'Инструменты: LaunchDarkly, Unleash, GrowthBook',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Сравнение',
                  head: ['Инструмент', 'Лицензия', 'Плюсы', 'Минусы'],
                  rows: [
                    ['LaunchDarkly', 'SaaS', 'Стандарт индустрии, SDK на всё, аналитика', 'Дорого ($10+/мес за seat)'],
                    ['Unleash', 'Open Source (Apache 2)', 'Self-hosted, бесплатно, простой', 'Своя инфра (Postgres + сервер)'],
                    ['Flagsmith', 'Open Source + Cloud', 'Self-hosted или облако', 'Меньше SDK'],
                    ['GrowthBook', 'Open Source + Cloud', 'Сильный A/B-анализ', 'Фокус на эксперименты, не на kill-switch'],
                  ],
                },
                { type: 'note', text: 'В РФ — Unleash self-hosted или Flagsmith. LaunchDarkly недоступен. Для маленькой команды — Unleash за полчаса в Docker.' },
                {
                  type: 'p',
                  text: 'Любой сервис флагов делится на control plane (UI/API и база с правилами) и data plane (SDK внутри приложения). SDK не ходит в сеть на каждый вызов: он держит локальный снапшот правил и вычисляет значение в процессе, а обновления получает потоком или опросом раз в 30–60 секунд. Это даёт p99 в микросекундах и устойчивость: если control plane недоступен, приложение продолжает работать по последнему снапшоту. Relay proxy нужен, когда подов много, языков несколько или требуется единая точка выхода наружу и кэш при сетевых ограничениях.',
                },
                {
                  type: 'mermaid',
                  caption: 'Data plane и control plane: оценка флага не зависит от сети',
                  code: 'graph LR\n  App["Pod + SDK<br/>локальный снапшот"] -->|"stream / poll"| Relay["Relay Proxy"]\n  Relay -->|"HTTPS"| CP["Control plane<br/>правила, UI"]\n  CP --> DB[("Postgres")]\n  App -.->|"control plane недоступен"| Last["last known good<br/>+ default"]',
                },
                {
                  type: 'p',
                  text: 'OpenFeature (CNCF) стандартизирует API оценки, а провайдеры подключают конкретный бэкенд — Unleash, LaunchDarkly, flagd, GrowthBook. Это снимает vendor lock-in: смена сервиса флагов не требует правок в прикладном коде, только замены провайдера в конфигурации. Self-hosted Unleash состоит из сервера, Postgres и опционального proxy; правила обновляются потоком, поддерживаются gradual rollout, constraints по атрибутам, сегменты и варианты для A/B.',
                },
                {
                  type: 'note',
                  text: 'Критерии выбора — не «сколько звёзд на GitHub», а: где хранятся данные (data residency), нужен ли air-gapped контур, стоимость по MAU/seat, наличие SDK для вашего стека, экспорт событий оценки в аналитику и SLA на доступность сервиса флагов. Для закрытого контура — Unleash/Flagsmith/flagd self-hosted; для экспериментальной культуры с аналитикой — GrowthBook; для минимальной эксплуатации — SaaS вроде LaunchDarkly, если он доступен.',
                },
              ],
            },
            {
              id: 'cd-l13-s3',
              title: 'Kill switch — практика',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Kill switch — самый важный тип флага в проде. Сценарий: пятница, 18:00, новая фича валит прод. Нет времени на rollback деплоя (5 минут). Kill switch — 5 секунд.' },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Kill switch на внешний сервис',
                  code: `def call_payment_service(order):
    # Если фича "new-psp" выключена — идём в старый PSP
    if not flags.is_enabled("new-psp", default=True):
        return legacy_psp.charge(order)

    try:
        return new_psp.charge(order)
    except Exception:
        # Автоматический fallback на старый PSP
        flags.track_failure("new-psp")
        return legacy_psp.charge(order)`,
                },
                {
                  type: 'list',
                  items: [
                    'Kill switch должен быть на границе с внешним сервисом',
                    'Автоматический fallback: при ошибке — старый путь',
                    'Метрики: как часто kill switch активируется (аномалия = проблема)',
                    'Kill switch не удаляют никогда — это страховка',
                    'Флаг всегда по умолчанию «включён» — если сервер флагов упал, работает старый путь',
                  ],
                },
                {
                  type: 'p',
                  text: 'Kill switch и circuit breaker решают разные задачи. Breaker автоматичен и локален: он размыкается по порогу ошибок и перестаёт звать сломанную зависимость. Kill switch — ручное решение оператора с глобальным эффектом: выключить фичу для всех, независимо от того, что думает конкретный под. Их комбинируют: breaker сдерживает каскад автоматически, kill switch даёт человеку руль. Главный вопрос проектирования — семантика отказа: fail-open (сервис флагов недоступен — считаем фичу включённой) или fail-closed. Для нового платёжного провайдера безопаснее fail-open к старому пути, для экспериментальной фичи — fail-closed.',
                },
                {
                  type: 'code',
                  caption: 'Fail-safe обёртка: последнее известное значение и default при сбое',
                  lang: 'python',
                  code: 'class SafeFlags:\n    """Оценка флага не должна падать из-за сети в горячем пути."""\n\n    def __init__(self, sdk, ttl_seconds: int = 30):\n        self.sdk = sdk\n        self.ttl = ttl_seconds\n        self._cache = {}\n\n    def enabled(self, name: str, default: bool) -> bool:\n        cached = self._cache.get(name)\n        if cached and cached[1] > time.monotonic():\n            return cached[0]\n        try:\n            value = self.sdk.variation(name, default)\n        except Exception:\n            return default  # control plane недоступен\n        self._cache[name] = (value, time.monotonic() + self.ttl)\n        return value',
                },
                {
                  type: 'list',
                  items: [
                    'Право выключить есть у on-call, а не только у автора фичи; кнопка доступна из UI, CLI и API.',
                    'Эффект проверяется метрикой через 60 секунд: error rate, latency, конверсия — а не «вроде отпустило».',
                    'Автоматический fallback: при исключении новый путь уступает старому, а факт срабатывания уходит в метрику.',
                    'Алерт на «kill switch активен дольше часа»: иначе выключенное состояние станет новым нормальным.',
                    'Учения: раз в квартал выключить флаг в проде в контролируемом окне и убедиться, что fallback жив.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Kill switch надо тестировать как код. Автотест, который выключает флаг и проверяет старый путь, ловит главную проблему: fallback-ветка не выполняется годами и обрастает несовместимыми изменениями. Выяснять это в инциденте — поздно.',
                },
              ],
            },
            {
              id: 'cd-l13-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем kill switch отличается от release toggle?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: 'Kill switch живёт навсегда (страховка от инцидентов), release toggle удаляется после полного раската' },
                  { id: 'c', text: 'Kill switch только для permission' },
                  { id: 'd', text: 'Kill switch работает только в Kubernetes' },
                ],
                correct: ['b'],
                explanation: 'Release toggle — на дни/недели, удаляется после 100% раската. Kill switch — навсегда: если фича валит прод, выключить за секунды. Не удалять: страховка.',
              },
            },
            {
              id: 'cd-l13-s5',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип флага и его назначение',
                pairs: [
                  { left: 'Release toggle', right: 'Раскатывает новую фичу постепенно' },
                  { left: 'Experiment toggle', right: 'A/B-тест: 50/50' },
                  { left: 'Ops toggle', right: 'Kill switch при инциденте' },
                  { left: 'Permission toggle', right: 'Разные фичи для free / pro / enterprise' },
                ],
                explanation: 'Release — раскатка. Experiment — A/B. Ops (kill switch) — страховка. Permission — тарифы. На собеседовании middle: «зачем четыре типа?» — «у каждого свой жизненный цикл; release удаляется, kill switch — навсегда».',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — GitOps (ArgoCD, Flux)
    // ─────────────────────────────────────────────
    {
      id: 'cd-g-m2',
      title: 'GitOps: ArgoCD и Flux',
      lessons: [
        {
          id: 'cd-l14',
          title: 'ArgoCD: установка, Application, sync (Argo CD 3.0)',
          minutes: 35,
          steps: [
            {
              id: 'cd-l14-s1',
              title: 'Что такое GitOps',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GitOps — подход, при котором Git — единственный источник правды для состояния кластера. Хотите изменить деплой — коммит в Git. Специальный агент в кластере (ArgoCD, Flux) непрерывно сравнивает желаемое (Git) с фактическим (кластер) и применяет изменения.' },
                {
                  type: 'mermaid',
                  caption: 'Sync loop: ArgoCD тянет Git, применяет в кластер',
                  code: 'sequenceDiagram\n                    participant Dev as Разработчик\n                    participant Git as Git<br/>(манифесты)\n                    participant Argo as ArgoCD<br/>(в кластере)\n                    participant K8s as K8s API\n\n                    Dev->>Git: git push (изменение)\n                    loop каждые 3 мин\n                        Argo->>Git: pull\n                        Argo->>Argo: diff желаемое ↔ фактическое\n                        alt есть расхождение\n                            Argo->>K8s: apply\n                            K8s-->>Argo: OK\n                            Argo->>Argo: status: Synced\n                        else нет расхождения\n                            Argo->>Argo: status: Synced (no-op)\n                        end\n                    end',
                },
                {
                  type: 'list',
                  items: [
                    'Git — source of truth: что в main, то и в кластере',
                    'Pull-based: агент в кластере сам тянет Git (не CI пушит в кластер)',
                    'Continuous reconciliation: каждые 3 минуты проверка diff (или мгновенно по webhook)',
                    'Drift detection: если кто-то руками поправил кластер — ArgoCD вернёт как в Git',
                    'Audit trail: git log = история всех деплоев',
                  ],
                },
                {
                  type: 'p',
                  text: 'OpenGitOps формулирует четыре принципа: состояние описано декларативно, версионировано и неизменяемо, подтягивается автоматически и непрерывно реконсилится. Ключевое слово — «непрерывно». `kubectl apply` из CI тоже декларативен в моменте, но это push-модель: команда выполняется один раз, и через минуту никто не проверяет, совпадает ли кластер с Git. GitOps добавляет контур управления: агент внутри кластера сам читает Git, вычисляет diff и сходится к желаемому состоянию — без того, чтобы CI хранил админский kubeconfig.',
                },
                {
                  type: 'table',
                  caption: 'Imperative push против декларативной реконсиляции',
                  head: ['Критерий', 'Imperative (CI push)', 'Declarative (GitOps)'],
                  rows: [
                    ['Единица изменения', 'Команда или скрипт', 'Состояние в Git'],
                    ['Идемпотентность', 'Зависит от автора скрипта', 'Гарантирована реконсиляцией'],
                    ['Обнаружение дрифта', 'Нет', 'Непрерывно, по diff'],
                    ['Доступ к кластеру', 'CI хранит kubeconfig с правами', 'Агент внутри кластера, наружу ничего'],
                    ['Аудит', 'Логи CI', 'git log и история синхронизаций'],
                    ['Восстановление после сбоя', 'Повторный запуск пайплайна', 'Автоматическая реконсиляция'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Дрифт — это любое расхождение фактического состояния с Git. Источники: `kubectl edit`, ручной `scale`, мутирующие webhook\'и (sidecar-инъекция, дефолты), операторы, которые дописывают поля в spec, HPA, меняющий `replicas`, обновление кластера с новыми дефолтами API. Не всякий дрифт нужно «лечить»: полями, которыми управляет HPA или оператор, Argo CD управлять не должен — их перечисляют в `ignoreDifferences`, иначе selfHeal будет драться с автомасштабированием. `prune` удаляет объекты, исчезнувшие из Git, но только в пределах Application — и это самая опасная настройка при ошибке в destination.',
                },
                {
                  type: 'note',
                  text: 'GitOps не покрывает stateful-данные, одноразовые миграции, секреты в открытом виде и императивные операции вроде `kubectl drain`. Их оформляют как Job, hook или отдельный процесс с аудитом. И Git — это не база фактического состояния: истина в Git описывает намерение, а что реально происходит — знает только кластер, поэтому drift detection обязателен.',
                },
              ],
            },
            {
              id: 'cd-l14-s2',
              title: 'Установка, Application и стандарты Argo CD 3.0',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка ArgoCD',
                  code: 'kubectl create namespace argocd\nkubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml\n\n# Пароль admin\nkubectl -n argocd get secret argocd-initial-admin-secret \\\n  -o jsonpath="{.data.password}" | base64 -d\n\n# UI\nkubectl port-forward svc/argocd-server -n argocd 8080:443',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Application с Multi-Source (Helm из OCI + values из Git) и ServerSideApply',
                  code: 'apiVersion: argoproj.io/v1alpha1\nkind: Application\nmetadata:\n  name: myapp\n  namespace: argocd\n  annotations:\n    argocd.argoproj.io/tracking-method: annotation\nspec:\n  project: default\n  sources:\n    - repoURL: ghcr.io/myorg/charts\n      chart: myapp\n      targetRevision: 1.4.2\n      helm:\n        valueFiles:\n          - $values/envs/prod/values.yaml\n    - repoURL: https://github.com/myorg/k8s-config.git\n      targetRevision: main\n      ref: values\n  destination:\n    server: https://kubernetes.default.svc\n    namespace: production\n  syncPolicy:\n    automated:\n      prune: true        # удалять объекты, которых нет в Git\n      selfHeal: true     # возвращать кластер к Git, если кто-то поправил руками\n    syncOptions:\n      - CreateNamespace=true\n      - ServerSideApply=true',
                },
                {
                  type: 'list',
                  items: [
                    'Multi-source (`spec.sources`): позволяет тянуть сам Helm-чарт из публичного/OCI-реестра, а `values.yaml` — из вашего приватного Git-репозитория',
                    '`ServerSideApply=true`: стандарт в Argo CD 3.0 для больших CRD (например, Prometheus Operator / Istio), избавляющий от ошибки переполнения `kubectl.kubernetes.io/last-applied-configuration`',
                    'В Argo CD 3.0 метод отслеживания ресурсов по умолчанию — `annotation` (вместо старого `label`), а кастомные плагины работают только через изолированные sidecar-контейнеры (CMP v2) и fine-grained RBAC',
                  ],
                },
                { type: 'note', text: 'selfHeal: true — главное отличие GitOps от классического CD. Если разработчик руками сделал kubectl edit — ArgoCD вернёт как в Git. Никакого «дрифта» конфигурации.' },
                {
                  type: 'p',
                  text: 'Application описывает «что и куда», AppProject — границу доверия. В проекте задаются разрешённые репозитории (`sourceRepos`), кластеры и namespace (`destinations`), cluster-scoped ресурсы (`clusterResourceWhitelist`), окна синхронизации (`syncWindows`) и роли. Без AppProject любой, кто может создать Application, может задеплоить произвольный манифест в любой namespace — классическая дыра multi-tenant Argo CD. `syncWindows` с `kind: deny` — простой способ запретить деплой в прод в пятницу вечером без ручного подтверждения.',
                },
                {
                  type: 'code',
                  caption: 'AppProject: границы доверия, окна деплоя и RBAC для CI',
                  lang: 'yaml',
                  code: 'apiVersion: argoproj.io/v1alpha1\nkind: AppProject\nmetadata:\n  name: payments\n  namespace: argocd\nspec:\n  sourceRepos:\n    - https://github.com/myorg/payments-config.git\n  destinations:\n    - server: https://kubernetes.default.svc\n      namespace: payments-*\n  clusterResourceWhitelist:\n    - group: \'\'\n      kind: Namespace\n  namespaceResourceBlacklist:\n    - group: \'\'\n      kind: ResourceQuota\n  syncWindows:\n    - kind: deny\n      schedule: \'0 18 * * 5\'\n      duration: 60h\n      timeZone: Europe/Moscow\n      applications: [\'*\']\n  roles:\n    - name: ci\n      policies:\n        - \'p, applications, sync, payments/*, allow\'\n      groups:\n        - myorg:ci',
                },
                {
                  type: 'list',
                  items: [
                    '`prune: true` удаляет ресурсы, исчезнувшие из Git; без него удаление из Git ничего не удалит из кластера.',
                    '`selfHeal: true` возвращает кластер к Git, но не трогает поля из `ignoreDifferences` — иначе конфликт с HPA.',
                    '`allowEmpty: false` (по умолчанию) защищает от prune-all, если рендер внезапно вернул пусто; не отключайте без причины.',
                    '`PruneLast=true` удаляет после успешного применения остального — важно при удалении CRD и namespace.',
                    '`FailOnSharedResource=true` превращает конфликт владения объектом в ошибку, а не в тихую войну двух Application.',
                    '`ApplyOutOfSyncOnly=true` снижает нагрузку на API при больших приложениях; `ServerSideApply=true` — для крупных CRD.',
                    'Хуки `PreSync`/`Sync`/`PostSync`/`SyncFail` и `hook-delete-policy` — единственный штатный способ выполнить миграцию во время синхронизации.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Удаление Application по умолчанию оставляет ресурсы в кластере. Каскадное удаление включается финализатором `resources-finalizer.argocd.argoproj.io` — и это опасно: ошибка в destination плюс prune может снести чужой namespace. Перед первым sync всегда смотрите `argocd app diff` и прогоняйте `--dry-run`, а прод-проекты держите с максимально узкими destinations.',
                },
              ],
            },
            {
              id: 'cd-l14-s3',
              title: 'App of Apps и ApplicationSet',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Один Application на один сервис — плохо масштабируется: 50 сервисов = 50 YAML. Два паттерна: App of Apps (один Application, который создаёт другие) и ApplicationSet (генератор Application по шаблону).' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'ApplicationSet — Application на каждую папку',
                  code: 'apiVersion: argoproj.io/v1alpha1\nkind: ApplicationSet\nmetadata:\n  name: all-apps\n  namespace: argocd\nspec:\n  generators:\n    - git:\n        repoURL: https://github.com/myorg/k8s-manifests\n        revision: main\n        directories:\n          - path: apps/*\n  template:\n    metadata:\n      name: \'{{path.basename}}\'\n    spec:\n      project: default\n      source:\n        repoURL: https://github.com/myorg/k8s-manifests\n        targetRevision: main\n        path: \'{{path}}\'\n      destination:\n        server: https://kubernetes.default.svc\n        namespace: production\n      syncPolicy:\n        automated: { prune: true, selfHeal: true }',
                },
                { type: 'note', text: 'ApplicationSet — стандарт. Один YAML генерирует N Application для N папок или кластеров (Git generator, Cluster generator, Matrix/Merge generators, Pull Request generator для превью-окружений).' },
                {
                  type: 'p',
                  text: 'App of Apps — это один корневой Application, который указывает на директорию с манифестами других Application. Плюс: всё в Git, порядок задаёт sync-wave, легко добавить исключение для сервиса. Минус: 50 сервисов — это 50 почти одинаковых YAML, которые кто-то должен поддерживать. ApplicationSet заменяет N файлов одним шаблоном и генератором: список Application вычисляется из источника. Изменение шаблона применяется ко всем сразу: одна ошибка ломает весь флот.',
                },
                {
                  type: 'p',
                  text: 'Генераторы: List (статический список параметров), Cluster (все кластеры, зарегистрированные в Argo CD, с фильтром по labels), Git (directories — Application на каждую папку, files — на каждый JSON/YAML с параметрами), Matrix (декартово произведение, например кластеры × приложения), Merge (объединение генераторов), SCM Provider (все репозитории организации), Pull Request (превью-окружение на каждый открытый PR). При `goTemplate: true` шаблон получает поля через `{{ .path.basename }}` и функции; старый fasttemplate-синтаксис `{{path}}` тоже поддерживается.',
                },
                {
                  type: 'code',
                  caption: 'ApplicationSet: Matrix-генератор «кластеры × приложения»',
                  lang: 'yaml',
                  code: 'apiVersion: argoproj.io/v1alpha1\nkind: ApplicationSet\nmetadata:\n  name: platform\n  namespace: argocd\nspec:\n  goTemplate: true\n  generators:\n    - matrix:\n        generators:\n          - clusters:\n              selector:\n                matchLabels:\n                  env: prod\n          - git:\n              repoURL: https://github.com/myorg/platform.git\n              revision: main\n              directories:\n                - path: apps/*\n  template:\n    metadata:\n      name: \'{{ .name }}-{{ .path.basename }}\'\n    spec:\n      project: platform\n      source:\n        repoURL: https://github.com/myorg/platform.git\n        targetRevision: main\n        path: \'{{ .path }}\'\n      destination:\n        server: \'{{ .server }}\'\n        namespace: \'{{ .path.basename }}\'\n      syncPolicy:\n        automated:\n          prune: true\n          selfHeal: true\n  syncPolicy:\n    applicationsSync: create-update\n    preserveResourcesOnDeletion: true',
                },
                {
                  type: 'code',
                  caption: 'Раскладка репозитория: база отдельно, оверлеи по средам',
                  lang: 'text',
                  code: 'platform/\n├── clusters/\n│   └── prod/\n│       └── root.yaml          # Application -> app-of-apps\n├── apps/\n│   ├── payments/\n│   │   ├── base/              # общие манифесты и Deployment\n│   │   └── overlays/prod/     # kustomization: digest, replicas, HPA\n│   └── checkout/\n│       ├── base/\n│       └── overlays/prod/\n└── projects/\n    ├── payments.yaml          # AppProject\n    └── platform.yaml',
                },
              ],
            },
            {
              id: 'cd-l14-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `selfHeal: true` в ArgoCD?',
                options: [
                  { id: 'a', text: 'Автоматически поднимает упавшие поды' },
                  { id: 'b', text: 'Возвращает кластер к состоянию из Git, если кто-то поправил руками' },
                  { id: 'c', text: 'Удаляет старые ревизии' },
                  { id: 'd', text: 'Ускоряет синхронизацию' },
                ],
                correct: ['b'],
                explanation: 'selfHeal — «drift correction»: если кто-то сделал kubectl edit в обход Git, ArgoCD вернёт как в Git. Это ключевое свойство GitOps: Git — единственный источник правды.',
              },
            },
            {
              id: 'cd-l14-s5',
              title: 'Проверь себя: Application и sync',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте поле Application и его назначение',
                pairs: [
                  { left: 'sources (multi-source)', right: 'Чарт из OCI/Helm-репо + values.yaml из отдельного Git-репо' },
                  { left: 'destination', right: 'Куда деплоить (кластер + namespace)' },
                  { left: 'ServerSideApply=true', right: 'Применение больших CRD без переполнения last-applied-configuration' },
                  { left: 'selfHeal: true', right: 'Возвращать кластер к Git при ручных правках' },
                ],
                explanation: 'sources — объединение чарта и конфигов из разных репо. destination — целевой кластер. ServerSideApply=true — спасение от лимита в 262 КБ на аннотацию. selfHeal — защита от ручного дрифта.',
              },
            },
          ],
        },
        {
          id: 'cd-l15',
          title: 'Flux и сравнение с ArgoCD',
          minutes: 30,
          steps: [
            {
              id: 'cd-l15-s1',
              title: 'Flux: pull-based GitOps',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Flux — второй по популярности GitOps-инструмент (CNCF graduated). В отличие от ArgoCD с его UI и Application CRD, Flux — «набор операторов»: GitRepository, Kustomization, HelmRelease, ImagePolicy. Каждый делает одно.' },
                {
                  type: 'mermaid',
                  caption: 'Flux: три CRD в цепочке',
                  code: `graph LR
                    Git[("Git repo")] --> GR["GitRepository<br/>«где лежит»"]
                    GR --> K["Kustomization<br/>«что применить»"]
                    GR --> HR["HelmRelease<br/>«какой чарт»"]
                    K --> K8s["K8s API"]
                    HR --> K8s
                    IP["ImagePolicy<br/>«новая версия»"] -.->|"image automation"| K`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitRepository + Kustomization',
                  code: `apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: myapp
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/myorg/k8s-manifests
  ref:
    branch: main
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: myapp
  namespace: flux-system
spec:
  interval: 10m
  targetNamespace: production
  sourceRef:
    kind: GitRepository
    name: myapp
  path: ./apps/myapp
  prune: true
  healthChecks:
    - apiVersion: apps/v1
      kind: Deployment
      name: myapp
      namespace: production`,
                },
                {
                  type: 'p',
                  text: 'Flux — это набор независимых контроллеров, у каждого свой CRD и своя зона ответственности. `source-controller` отвечает за артефакты: `GitRepository`, `OCIRepository`, `HelmRepository`, `HelmChart`, `Bucket`. `kustomize-controller` применяет содержимое (`Kustomization`), умеет SOPS-расшифровку, `postBuild`-подстановки и `dependsOn`. `helm-controller` управляет релизами (`HelmRelease`). `notification-controller` рассылает события (`Alert`, `Provider`, `Receiver`), а `image-reflector` и `image-automation` сканируют registry и коммитят новые теги. Контроллеры не знают друг о друге: связь только через `sourceRef` и `dependsOn`, поэтому отладка идёт по цепочке `flux trace`.',
                },
                {
                  type: 'code',
                  caption: 'Flux: чарт из OCI, values из ConfigMap, автооткат при неудачном upgrade',
                  lang: 'yaml',
                  code: 'apiVersion: source.toolkit.fluxcd.io/v1\nkind: OCIRepository\nmetadata:\n  name: myapp-chart\n  namespace: flux-system\nspec:\n  interval: 10m\n  url: oci://ghcr.io/myorg/charts/myapp\n  ref:\n    tag: 1.4.2\n---\napiVersion: helm.toolkit.fluxcd.io/v2\nkind: HelmRelease\nmetadata:\n  name: myapp\n  namespace: flux-system\nspec:\n  interval: 10m\n  releaseName: myapp\n  targetNamespace: production\n  chartRef:\n    kind: OCIRepository\n    name: myapp-chart\n  valuesFrom:\n    - kind: ConfigMap\n      name: myapp-values\n      valuesKey: values.yaml\n  install:\n    remediation:\n      retries: 3\n  upgrade:\n    remediation:\n      retries: 3\n      remediateLastFailure: true\n  driftDetection:\n    mode: enabled',
                },
                {
                  type: 'p',
                  text: '`Kustomization` даёт то, чего обычно не хватает: `dependsOn` (порядок между компонентами), `wait: true` и `healthChecks` (не двигаться дальше, пока Deployment не стал Ready), `prune: true` (удалять исчезнувшее из Git), `targetNamespace` и `serviceAccountName` (impersonation для multi-tenancy: контроллер применяет от имени SA с ограниченным RBAC), `decryption.provider: sops` и `postBuild.substituteFrom` для средовых значений без Helm-шаблонов. Интервал реконсиляции задаётся на объекте: `interval: 10m` — это не «задержка деплоя», а период проверки дрифта, поэтому короткий интервал стоит дорого на больших флотах.',
                },
                {
                  type: 'note',
                  text: 'Bootstrap: `flux bootstrap github --owner=myorg --repository=fleet --path=clusters/prod --personal` создаёт deploy key, коммитит компоненты и `gotk-sync.yaml`, после чего кластер начинает управлять собой сам. Проверка — `flux get kustomizations -A`, принудительная реконсиляция — `flux reconcile kustomization apps --with-source`, поиск причины расхождения — `flux trace`.',
                },
              ],
            },
            {
              id: 'cd-l15-s2',
              title: 'ArgoCD vs Flux',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Критерий', 'ArgoCD', 'Flux'],
                  rows: [
                    ['Подход', 'Application CRD + UI', 'Набор операторов, CLI-first'],
                    ['UI', 'Богатый (граф, diff, sync)', 'Минимальный, через CLI/Flux CD UI'],
                    ['Multi-tenancy', 'Projects + RBAC', 'Namespaces + service accounts'],
                    ['Image automation', 'Есть (через Image Updater)', 'Из коробки (ImagePolicy)'],
                    ['Кривая обучения', 'Низкая (UI помогает)', 'Выше (нет UI, надо понимать CRD)'],
                    ['Helm', 'Поддерживает', 'HelmRelease — нативно'],
                    ['Когда', 'Команда с разными ролями (QA/PM/DevOps)', 'CLI-first, GitOps-only команды'],
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Какой GitOps выбрать?» — «ArgoCD, если команде нужен UI для наблюдаемости; Flux, если CLI-first и автоматизация образов. Оба CNCF graduated».' },
                {
                  type: 'p',
                  text: 'Архитектурная разница важнее списка фич. Argo CD — централизованное приложение: API-сервер, application-controller, repo-server (рендерит Helm/Kustomize/плагины) и Redis. Его состояние — CRD Application, а UI и CLI работают через API. Flux — набор контроллеров без центрального API и без встроенного UI: состояние читается из CRD через `kubectl`/`flux`. Отсюда особенности эксплуатации: у Argo CD узкое место — repo-server (рендеринг тысяч приложений, шардирование), у Flux — число контроллеров и отсутствие «одной кнопки» для проверки глазами.',
                },
                {
                  type: 'table',
                  caption: 'Различия, которые проявляются в эксплуатации',
                  head: ['Критерий', 'Argo CD', 'Flux'],
                  rows: [
                    ['SSO и RBAC', 'OIDC/Dex и RBAC на проекты и роли', 'Своего RBAC нет: права — Kubernetes RBAC на CRD'],
                    ['Масштабирование', 'Шардирование application-controller, реплики repo-server', 'Горизонтально по контроллерам, без общего состояния'],
                    ['Рендеринг', 'repo-server: Helm, Kustomize, CMP-плагины', 'kustomize-controller и helm-controller встроены'],
                    ['Секреты в Git', 'SOPS через плагин или init-контейнер', 'Нативно: `decryption.provider: sops`'],
                    ['Порядок применения', 'sync-wave и хуки', '`dependsOn` и `wait`/`healthChecks`'],
                    ['Откат', 'Кнопка rollback к предыдущей ревизии', 'Revert коммита или `flux reconcile --force`, история Helm'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Общего у них больше, чем различий: pull-модель, Git как источник истины, prune и самовосстановление, health-проверки, поддержка Kustomize/Helm/OCI, SOPS, multi-cluster, статус CNCF graduated. Различия — в модели расширения: Argo CD расширяют плагинами (CMP) и хуками, Flux — новыми контроллерами и `postBuild`. Практический критерий: если нужен self-service с UI для QA/PM и RBAC по проектам — Argo CD; если команда живёт в CLI, а флот однотипен — Flux. Направлять оба на одни и те же объекты не стоит: два владельца одного Deployment дают конфликт и «мигающий» дрифт.',
                },
                {
                  type: 'note',
                  text: 'Формулировка для интервью: «Оба — CNCF graduated и pull-based. Argo CD application-centric с UI и проектами, Flux — toolkit из контроллеров. Выбор определяется не мощностью, а тем, кто эксплуатирует и нужна ли UI-мультитенантность из коробки». Добавьте, что контроллеры Flux можно брать точечно (например, только image automation) — это тоже рабочий паттерн.',
                },
              ],
            },
            {
              id: 'cd-l15-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В чём ключевое отличие Flux от ArgoCD?',
                options: [
                  { id: 'a', text: 'Flux только для K8s' },
                  { id: 'b', text: 'Flux — набор мелких операторов (GitRepository, Kustomization, HelmRelease), ArgoCD — единый Application CRD с богатым UI' },
                  { id: 'c', text: 'Flux платный' },
                  { id: 'd', text: 'ArgoCD не поддерживает Helm' },
                ],
                correct: ['b'],
                explanation: 'Flux — «Unix way»: каждый CRD делает одно. ArgoCD — «одно приложение, богатый UI». Оба — GitOps, оба CNCF graduated. Выбор зависит от культуры команды.',
              },
            },
            {
              id: 'cd-l15-s4',
              title: 'Image Automation и drift detection',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Оба инструмента умеют обнаруживать расхождения (drift) и показывать diff. Flux дополнительно умеет автоматически обновлять образы в Git: ImagePolicy сканирует registry, ImageUpdateAutomation коммитит новый тег в репозиторий.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Flux Image Automation',
                  code: `apiVersion: image.toolkit.fluxcd.io/v1beta2
kind: ImageRepository
metadata:
  name: myapp
  namespace: flux-system
spec:
  image: ghcr.io/myorg/myapp
  interval: 5m
---
apiVersion: image.toolkit.fluxcd.io/v1beta2
kind: ImagePolicy
metadata:
  name: myapp
  namespace: flux-system
spec:
  imageRepositoryRef:
    name: myapp
  policy:
    semver:
      range: '>=1.4.0'
---
apiVersion: image.toolkit.fluxcd.io/v1beta2
kind: ImageUpdateAutomation
metadata:
  name: myapp
  namespace: flux-system
spec:
  interval: 30m
  update:
    strategy: Setters
    path: ./apps/myapp`,
                },
                {
                  type: 'list',
                  items: [
                    'ImageRepository — сканирует registry (каждые 5 минут)',
                    'ImagePolicy — выбирает версию (semver, alphabetical, numerical)',
                    'ImageUpdateAutomation — коммитит новый тег в Git',
                    'Полный цикл: новый образ в registry → Flux коммитит новый тег → ArgoCD/Flux деплоит',
                    'Image automation — killer feature Flux, в ArgoCD — через Image Updater (менее нативный)',
                  ],
                },
                { type: 'note', text: 'На собеседовании senior: «как автоматизировать деплой нового образа в GitOps?» — «Flux ImagePolicy + ImageUpdateAutomation, или Argo CD Image Updater». Это разница между «деплой по кнопке» и «деплой по пушу образа».' },
                {
                  type: 'p',
                  text: 'ImagePolicy выбирает версию по политике (`semver`, `alphabetical`, `numerical`) и может фильтровать теги регуляркой — это обязательная гигиена, иначе в прод уедет `1.4.2-rc1` или `dev-9f3a`. `ImageUpdateAutomation` находит в манифестах маркеры `# {"$imagepolicy": "flux-system:myapp"}` и коммитит туда выбранный тег. Цикл замыкается: CI пушит образ, Flux коммитит тег, Kustomization реконсилит, деплой происходит. Коммит делает бот, поэтому нужен отдельный deploy key с ограничением на путь, подписанные коммиты и защита от обхода review — иначе автоматизация становится дырой в процессе.',
                },
                {
                  type: 'code',
                  caption: 'ImagePolicy: semver-диапазон и фильтр тегов; маркер в манифесте указывает, что обновлять',
                  lang: 'yaml',
                  code: 'apiVersion: image.toolkit.fluxcd.io/v1beta2\nkind: ImagePolicy\nmetadata:\n  name: myapp\n  namespace: flux-system\nspec:\n  imageRepositoryRef:\n    name: myapp\n  policy:\n    semver:\n      range: \'>=1.4.0 <2.0.0\'\n  filterTags:\n    pattern: \'^v(?P<version>[0-9]+\\.[0-9]+\\.[0-9]+)$\'\n    extract: \'$version\'\n---\n# в Deployment маркер помечает поле, которое правит automation:\n#   image: ghcr.io/myorg/myapp:v1.4.2 # {"$imagepolicy": "flux-system:myapp"}',
                },
                {
                  type: 'p',
                  text: 'Дрифт Flux считает иначе, чем Argo CD: Kustomization сравнивает отрендеренное желаемое состояние с кластером и применяет его целиком, отдельного `ignoreDifferences` нет. Поэтому поля, которыми управляют другие контроллеры (HPA меняет `replicas`, VPA — requests, оператор — статусы), не описывают в манифесте или закрывают `patches`. `force: true` нужен для неизменяемых полей (например, селектор Job), но пересоздаёт объект — применяйте точечно. В HelmRelease `driftDetection.mode: enabled` запускает `helm upgrade --dry-run` и чинит расхождения, не дожидаясь изменения чарта.',
                },
                {
                  type: 'note',
                  text: 'Безопасность автообновлений: тег мутабелен, поэтому в проде пиньте по digest (`image@sha256:...`), подписывайте образ и проверяйте подпись в admission. Image automation должна сначала писать в canary-среду, а в прод — только после анализа метрик. Автообновление в прод без прогрессивной доставки — это деплой по пушу без тормозов.',
                },
              ],
            },
            {
              id: 'cd-l15-s5',
              title: 'Проверь себя: image automation',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте CRD Flux и его назначение',
                pairs: [
                  { left: 'GitRepository', right: 'Откуда брать манифесты (URL Git)' },
                  { left: 'Kustomization', right: 'Что применить из репозитория' },
                  { left: 'HelmRelease', right: 'Установить Helm-чарт' },
                  { left: 'ImagePolicy', right: 'Выбрать версию образа из registry' },
                ],
                explanation: 'GitRepository — «где лежит». Kustomization — «что применить». HelmRelease — «какой чарт». ImagePolicy — «какая версия образа». Ещё: ImageUpdateAutomation — «закоммитить новый тег в Git». Flux — «Unix way»: каждый CRD делает одно.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — Supply chain и secrets
    // ─────────────────────────────────────────────
    {
      id: 'cd-g-m3',
      title: 'Supply chain и secrets',
      lessons: [
        {
          id: 'cd-l16',
          title: 'Supply chain: SBOM, cosign, SLSA',
          minutes: 35,
          steps: [
            {
              id: 'cd-l16-s1',
              title: 'Атаки на supply chain',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Supply chain attack — компрометация не вашего кода, а зависимости или CI/CD. Примеры: SolarWinds (2020, 18 000 организаций), event-stream (2018, кража крипто-кошельков), ua-parser-js (2021, майнер), xz-utils (2024, бэкдор в sshd). Ваш код может быть идеален — а прод скомпрометирован через библиотеку.' },
                {
                  type: 'mermaid',
                  caption: 'Цепочка поставки: где можно атаковать',
                  code: `graph LR
                    Src["Source<br/>(git)"] --> Build["Build<br/>(CI runner)"]
                    Build --> Reg[("Registry")]
                    Reg --> Deploy["Deploy<br/>(K8s)"]
                    Deps["Зависимости<br/>(npm, pip)"] -.->|"1. подмена"| Build
                    Build -.->|"2. компрометация<br/>раннера"| Build
                    Reg -.->|"3. подмена<br/>образа"| Deploy
                    Src -.->|"4. подмена<br/>исходника"| Src`,
                },
                {
                  type: 'p',
                  text: 'Модель угроз supply chain включает компрометацию мейнтейнера зависимости, dependency confusion (публичный пакет с именем внутреннего пакета и более высокой версией), typosquatting, подмену артефакта в registry из-за мутабельных тегов, компрометацию CI-раннера и его секретов, подмену исходника в обход review и инъекцию на этапе сборки (postinstall-скрипты, вредоносный базовый образ). Общий вывод: граница доверия — не «мой код», а вся цепочка от коммита до пода, и защищать нужно каждый переход.',
                },
                {
                  type: 'table',
                  caption: 'Атака, механизм и контроль',
                  head: ['Атака', 'Механизм', 'Контроль'],
                  rows: [
                    ['Dependency confusion', 'Публичный пакет с именем внутреннего, версия выше', 'Scope-регистры (`@myorg:registry=`), lockfile, приватный proxy'],
                    ['Подмена тега', '`latest` или мутабельный тег перезаписан', 'Пиннинг по digest, подпись и verify в admission'],
                    ['Компрометация раннера', 'Кража токенов из CI', 'Ephemeral runners, OIDC вместо статических ключей, минимальные `permissions`'],
                    ['Вредоносный базовый образ', 'Заражённый base image', 'Allowlist образов, digest, SBOM-дифф с baseline'],
                    ['Инъекция в сборку', 'postinstall/preinstall-скрипты', '`--ignore-scripts`, `npm ci`, сборка без сети'],
                    ['Подмена исходника', 'Прямой push в защищённую ветку', 'Branch protection, обязательный review, подписанные коммиты'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Lockfile и воспроизводимая установка (`npm ci`, `pip install --require-hashes`) — минимум, без которого остальное бессмысленно.',
                    'Запрет `latest` в проде: тег не идентифицирует артефакт, digest идентифицирует.',
                    '`GITHUB_TOKEN` с минимальными правами (`contents: read` по умолчанию) и `id-token: write` только там, где нужен OIDC.',
                    'SBOM строится на этапе сборки и хранится рядом с образом, чтобы отвечать на вопрос «что было в этом digest» через полгода.',
                    'Egress-фильтрация на сборке: если вредоносный пакет не может достучаться наружу, эксфильтрация секретов не удаётся.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Уроки SolarWinds и xz: атака приходит из легитимного обновления, которое вы сами установили. Поэтому защита — не «не ставить сомнительное», а проверяемость: provenance, подпись, SBOM, воспроизводимость и возможность откатиться к конкретному digest, а не к «предыдущей версии».',
                },
              ],
            },
            {
              id: 'cd-l16-s2',
              title: 'SBOM, cosign, SLSA',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Три инструмента защиты',
                  head: ['Инструмент', 'Что делает', 'Как работает'],
                  rows: [
                    ['SBOM', 'Состав образа: все пакеты и версии', 'Trivy/Syft генерирует JSON (CycloneDX/SPDX)'],
                    ['cosign', 'Подпись образа', 'Криптоподпись; verify при деплое'],
                    ['SLSA', 'Уровни гарантии происхождения (1–4)', 'Provenance-аттестат: кто, когда, из какого коммита собрал'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Полный pipeline защиты образа',
                  code: `# 1. Собрать с provenance (кто и из чего собрал)
docker buildx build \\
  --provenance=true \\
  --sbom=true \\
  -t ghcr.io/myorg/myapp:1.4.2 --push .

# 2. Подписать образ
cosign sign --yes ghcr.io/myorg/myapp:1.4.2

# 3. Сгенерировать отдельный SBOM (если нужен как файл)
trivy image -f cyclonedx -o sbom.cdx.json ghcr.io/myorg/myapp:1.4.2

# 4. При деплое — проверить подпись
cosign verify --certificate-identity-regexp='.*@myorg.com' \\
              --certificate-oidc-issuer=https://token.actions.githubusercontent.com \\
              ghcr.io/myorg/myapp:1.4.2`,
                },
                { type: 'note', text: 'SLSA (Supply-chain Levels for Software Artifacts) — «сколько гарантий, что артефакт не подменён». Уровень 1 — есть provenance, 2 — сборка на защищённом раннере, 3 — провенанс нельзя подделать, 4 — reproducible builds. Начинайте с 1–2.' },
                {
                  type: 'p',
                  text: 'SBOM — это не «список пакетов для отчёта», а контракт о составе артефакта. CycloneDX (OWASP) удобнее для security: поддерживает VEX, services и граф зависимостей; SPDX (Linux Foundation, ISO/IEC 5962) силён в лицензиях и юридическом аудите. SBOM генерируется на этапе сборки, а не сканированием финального образа — иначе теряются build-зависимости и слои, которых в рантайме уже нет. Публикуйте его аттестатом рядом с образом (`cosign attest --type cyclonedx`), тогда состав проверяется без пересборки. VEX отвечает на вопрос «уязвимы ли мы на самом деле» и снижает шум сканеров.',
                },
                {
                  type: 'p',
                  text: 'cosign в keyless-режиме не хранит приватный ключ: CLI получает от OIDC-провайдера токен, Fulcio выдаёт короткоживущий сертификат, привязанный к identity (репозиторий, workflow), а подпись фиксируется в Rekor — прозрачном логе. Поэтому проверять надо не «подпись валидна», а «подписано именно этим identity и этим issuer»: `--certificate-identity-regexp` и `--certificate-oidc-issuer`. Подпись без проверки identity бесполезна — любой может подписать свой образ своим ключом и положить его рядом.',
                },
                {
                  type: 'code',
                  caption: 'Проверка подписи и SLSA-provenance по identity, а не «по факту подписи»',
                  lang: 'bash',
                  code: '# 1. Образ подписан нужным workflow\ncosign verify \\\n  --certificate-identity-regexp=\'^https://github.com/myorg/myapp/.github/workflows/release.yml@refs/heads/main$\' \\\n  --certificate-oidc-issuer=https://token.actions.githubusercontent.com \\\n  ghcr.io/myorg/myapp@sha256:6f1c...\n\n# 2. Достать и проверить SLSA provenance из аттестата\ncosign verify-attestation \\\n  --type slsaprovenance \\\n  --certificate-identity-regexp=\'^https://github.com/myorg/myapp/.*$\' \\\n  --certificate-oidc-issuer=https://token.actions.githubusercontent.com \\\n  ghcr.io/myorg/myapp@sha256:6f1c... \\\n  | jq -r \'.payload\' | base64 -d | jq \'.predicate.buildDefinition.buildType\'',
                },
                {
                  type: 'list',
                  items: [
                    'SLSA L1 — provenance генерируется автоматически (`buildx --provenance=true` или `actions/attest-build-provenance`).',
                    'L2 — сборка на изолированном hosted-раннере, provenance подписан и хранится вне артефакта.',
                    'L3 — provenance нельзя подделать даже при компрометации сборки: builder изолирован, подпись формируется вне шага, который собирает код.',
                    'L4 — reproducible builds: два независимых билда дают один digest; достигается редко, но критичные артефакты к этому ведут.',
                    'Проверку provenance включайте в admission или в CD-пайплайн: без проверки аттестат — просто файл в registry.',
                  ],
                },
              ],
            },
            {
              id: 'cd-l16-s3',
              title: 'Admission controller: verify при деплое',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'cosign verify полезен только если его кто-то вызывает. Идеально — admission controller в K8s (Kyverno, OPA Gatekeeper, Sigstore policy-controller), который при создании Pod проверяет подпись образа. Неподписанный образ — деплой блокируется.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Kyverno: только подписанные образы',
                  code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: verify-image-signature
spec:
  validationFailureAction: Enforce
  rules:
    - name: check-signature
      match:
        any:
          - resources:
              kinds: [Pod]
      verifyImages:
        - imageReferences:
            - "ghcr.io/myorg/*"
          attestors:
            - entries:
                - keyless:
                    subject: "https://github.com/myorg/*"
                    issuer: "https://token.actions.githubusercontent.com"`,
                },
                { type: 'note', text: 'Без admission controller подпись образа — просто «запись в registry». С Kyverno — реальная гарантия: злоумышленник не сможет задеплоить подменённый образ.' },
                {
                  type: 'p',
                  text: 'Цепочка admission: mutating webhook\'и, проверка схемы, validating webhook\'и, запись в etcd. Policy engine проверяет, что образ из доверенного registry (а), подписан ожидаемым identity (б) и имеет аттестат нужного типа (в). `failurePolicy: Fail` блокирует создание Pod, если вебхук недоступен — это защита, но и риск: падение policy-controller останавливает весь кластер, поэтому нужны реплики, PDB и namespace-исключения для системных компонентов вроде kube-system.',
                },
                {
                  type: 'code',
                  caption: 'Sigstore policy-controller: только образы, подписанные workflow организации, и с provenance',
                  lang: 'yaml',
                  code: 'apiVersion: policy.sigstore.dev/v1beta1\nkind: ClusterImagePolicy\nmetadata:\n  name: myorg-signed\nspec:\n  images:\n    - glob: \'ghcr.io/myorg/**\'\n  authorities:\n    - keyless:\n        identities:\n          - issuer: https://token.actions.githubusercontent.com\n            subjectRegExp: \'https://github.com/myorg/.*\'\n        ctlog:\n          url: https://rekor.sigstore.dev\n      attestations:\n        - name: provenance\n          predicateType: https://slsa.dev/provenance/v1',
                },
                {
                  type: 'p',
                  text: 'Kyverno, Gatekeeper и policy-controller решают одну задачу разными языками. Kyverno — YAML-политики с mutate, verifyImages и cleanup, без Rego; Gatekeeper — OPA/Rego, гибче, но требует знать язык и писать тесты; policy-controller узкоспециализирован на подписях Sigstore. У Kyverno есть `mutateDigest: true`: тег заменяется на digest, поэтому образ нельзя подменить между проверкой и запуском. Важное ограничение: проверка на admission не гарантирует ничего на всё время жизни пода — уже запущенные поды не перепроверяются, поэтому нужны периодические policy reports и сканирование.',
                },
                {
                  type: 'note',
                  text: 'Тестируйте политики как код: `kyverno test` или `conftest` в CI на фикстурах (подписанный и неподписанный образ), иначе первый реальный запуск политики случится в проде. И держите break-glass: namespace или лейбл-исключение с аудитом, иначе сбой registry заблокирует восстановление кластера.',
                },
              ],
            },
            {
              id: 'cd-l16-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры защищают supply chain?',
                options: [
                  { id: 'a', text: 'SBOM: знать, какие пакеты в образе' },
                  { id: 'b', text: 'Подпись образа через cosign' },
                  { id: 'c', text: 'Использовать только публичные образы с Docker Hub' },
                  { id: 'd', text: 'Admission controller проверяет подпись при деплое' },
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'SBOM — состав. cosign — подпись. Admission controller — проверка подписи при деплое. «Только публичные образы с Docker Hub» — наоборот, риск: любой может залить подменённый.',
              },
            },
            {
              id: 'cd-l16-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его роль',
                pairs: [
                  { left: 'Syft', right: 'Генерация SBOM (состав образа)' },
                  { left: 'cosign', right: 'Подпись образа и проверка подписи' },
                  { left: 'Kyverno', right: 'Admission controller: блокирует неподписанные образы' },
                  { left: 'SLSA', right: 'Уровни гарантии происхождения артефакта' },
                ],
                explanation: 'Syft — SBOM. cosign — подпись. Kyverno — проверка при деплое. SLSA — уровни гарантии (1–4). Все четыре — строительные блоки supply-chain security.',
              },
            },
          ],
        },
        {
          id: 'cd-l17',
          title: 'Secrets в CI: Vault, OIDC, sealed-secrets',
          minutes: 35,
          steps: [
            {
              id: 'cd-l17-s1',
              title: 'Проблема хранения секретов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GitHub Secrets, GitLab Variables — удобны, но это «секреты в облаке». Для enterprise нужен свой control plane: ротация, аудит, разграничение по проектам. Плюс — не все секреты в CI: часть нужна приложениям в рантайме (БД, API-ключи).' },
                {
                  type: 'table',
                  caption: 'Пять подходов',
                  head: ['Подход', 'Где живут', 'Когда'],
                  rows: [
                    ['CI secrets', 'GitHub/GitLab', 'Простые проекты, стартапы'],
                    ['Vault', 'Отдельный сервис', 'Enterprise: аудит, ротация, multi-tenancy'],
                    ['OIDC', 'Нет хранения', 'GitHub Actions → AWS/GCP/Azure без долгих ключей'],
                    ['sealed-secrets', 'Git (зашифровано)', 'K8s-манифесты в GitOps-репо'],
                    ['SOPS', 'Git (зашифровано)', 'Любые YAML, не только K8s'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Секретов три класса, и для каждого свой механизм. Build/CI — доступ к registry и cloud API; runtime — пароли БД, ключи внешних сервисов; bootstrap — первый секрет, которым поднимается всё остальное (его нельзя взять из Vault, если Vault ещё не поднят). Проблема «secret zero» решается внешним доверием: OIDC-identity кластера, ключ sealed-secrets, KMS. Kubernetes Secret — это base64, а не шифрование: в etcd он лежит открытым текстом без encryption at rest и доступен любому с `get secrets` в namespace.',
                },
                {
                  type: 'list',
                  items: [
                    'Секреты в Git даже в приватном репозитории: история клонируется, форкается и утекает вместе с доступом.',
                    'Секреты в Docker-образе: слои не удаляются, `docker history` и registry хранят их навсегда.',
                    'Секреты в env-переменных: видны в `/proc`, в дампах, в логах и наследуются дочерними процессами.',
                    'Секреты в логах CI: `set -x`, `curl -v`, вывод ошибок SDK — самый частый канал утечки.',
                    'Один секрет на все среды и ручная ротация «раз в год» — компрометация одной среды равна компрометации всех.',
                  ],
                },
                {
                  type: 'table',
                  caption: 'Механизмы хранения: ротация, аудит и пригодность для GitOps',
                  head: ['Механизм', 'Где хранится', 'Ротация', 'Аудит', 'GitOps'],
                  rows: [
                    ['K8s Secret', 'etcd (нужен encryption at rest)', 'Вручную или оператором', 'Только audit log API', 'Только в связке с шифрованием'],
                    ['CI secrets', 'GitHub/GitLab', 'Вручную', 'Логи использования', 'Нет: секрет вне Git'],
                    ['Vault', 'Свой backend', 'Автоматическая, TTL и leases', 'Полный audit devices', 'Через ESO или CSI'],
                    ['OIDC', 'Не хранится', 'Не применимо: креды живут минуты', 'Логи выдачи токенов', 'Да: креды не хранятся'],
                    ['Sealed Secrets', 'Git (шифртекст)', 'Перешифровка при ротации ключа', 'История Git', 'Да'],
                    ['SOPS', 'Git (шифртекст)', 'Смена ключа и `updatekeys`', 'История Git', 'Да'],
                    ['External Secrets', 'Vault или cloud SM', 'Автоматическая по `refreshInterval`', 'Аудит внешнего store', 'Ссылка в Git, значение вне'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Принцип: секрет должен быть короткоживущим и динамическим, где это возможно (креды БД на час через Vault или IRSA), а статический — только там, где провайдер не умеет иначе. Ротация проектируется так, чтобы не требовать рестарта приложения: два активных ключа и период перекрытия, иначе ротация превращается в деплой.',
                },
              ],
            },
            {
              id: 'cd-l17-s2',
              title: 'OIDC: краткоживущие креды',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Классика: положить AWS_ACCESS_KEY_ID в GitHub Secrets. Плохо: ключ живёт годами, утечёт — катастрофа. OIDC: GitHub Actions генерирует JWT на время job-а, AWS его проверяет и выдаёт временные креды на 1 час. Нет ключей — нечего красть.' },
                {
                  type: 'mermaid',
                  caption: 'OIDC: GitHub Actions → AWS',
                  code: `sequenceDiagram
                    participant Job as GitHub Job
                    participant GH as GitHub<br/>(OIDC issuer)
                    participant AWS as AWS STS
                    participant S3 as S3

                    Job->>GH: запрос JWT
                    GH-->>Job: JWT (подписан GitHub, 5 мин)
                    Job->>AWS: AssumeRoleWithWebIdentity(JWT)
                    AWS->>GH: проверка подписи JWT
                    AWS-->>Job: временные креды (1 час)
                    Job->>S3: upload (с временными кредами)`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions с OIDC в AWS',
                  code: `permissions:
  id-token: write   # обязательно для OIDC
  contents: read

steps:
  - uses: aws-actions/configure-aws-credentials@v4
    with:
      role-to-assume: arn:aws:iam::123456789:role/GitHubDeploy
      aws-region: eu-west-1
    # Никаких AWS_ACCESS_KEY_ID в secrets!`,
                },
                { type: 'note', text: 'На собеседовании: «Как безопасно передать AWS-креды в CI?» — правильный ответ «OIDC, без хранения ключей». Плохой — «положить в GitHub Secrets, они же шифрованы».' },
                {
                  type: 'p',
                  text: 'Как проверяется OIDC: провайдер (AWS STS, GCP, Azure) валидирует подпись JWT через JWKS issuer\'а, затем сверяет claims `iss`, `aud`, `sub`. Ошибка новичка — доверять любому токену от GitHub: тогда любой репозиторий GitHub сможет войти в ваш AWS. Поэтому trust policy прибивается к конкретному `repo:myorg/myapp:ref:refs/heads/main` и к `aud`, а для прода — ещё и к `environment`.',
                },
                {
                  type: 'code',
                  caption: 'AWS trust policy: доверие конкретному репозиторию и ветке, а не «всем токенам GitHub»',
                  lang: 'json',
                  code: '{\n  "Version": "2012-10-17",\n  "Statement": [\n    {\n      "Effect": "Allow",\n      "Principal": {\n        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"\n      },\n      "Action": "sts:AssumeRoleWithWebIdentity",\n      "Condition": {\n        "StringEquals": {\n          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"\n        },\n        "StringLike": {\n          "token.actions.githubusercontent.com:sub": "repo:myorg/myapp:ref:refs/heads/main"\n        }\n      }\n    }\n  ]\n}',
                },
                {
                  type: 'list',
                  items: [
                    'GitHub в AWS — `AssumeRoleWithWebIdentity`; в GCP — Workload Identity Federation; в Azure — federated credentials у App Registration.',
                    'GitHub в Vault — `auth/jwt` с ролью и bound claims: Vault выдаёт секреты на время job, а не на год.',
                    'Kubernetes в AWS — IRSA или EKS Pod Identity: под получает projected service account token, а не статический ключ в Secret.',
                    'SPIFFE/SPIRE — идентичность нагрузки как основа: тот же принцип «креды короткоживущие и привязаны к workload».',
                    'Ограничение: OIDC не сработает для внешней системы без поддержки OIDC — тогда её прикрывают Vault или прокси-брокер.',
                  ],
                },
                {
                  type: 'note',
                  text: 'В workflow нужны ровно две вещи: `permissions: id-token: write` для токена и `contents: read` для checkout. Плюс `environment: production` с required reviewers — это второй фактор: токен выдаётся только после approve, и утёкший workflow не сможет задеплоить в прод без человека.',
                },
              ],
            },
            {
              id: 'cd-l17-s3',
              title: 'sealed-secrets и SOPS',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GitOps требует, чтобы всё было в Git. Но пароли в Git — нельзя. Компромисс: зашифровать секрет локально, положить в Git, а в кластере — оператор, который расшифровывает и создаёт обычный Secret.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'sealed-secrets: зашифровать Secret',
                  code: `# 1. Установить controller в кластер
kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.27.0/controller.yaml

# 2. Зашифровать Secret публичным ключом кластера
kubeseal --format yaml < my-secret.yaml > my-sealed-secret.yaml

# 3. Коммитим my-sealed-secret.yaml в Git — безопасно
# 4. Controller в кластере расшифрует и создаст обычный Secret`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'SOPS: зашифрованные значения в YAML',
                  code: `# Исходный манифест
apiVersion: v1
kind: Secret
metadata:
  name: db
stringData:
  password: supersecret    # ← будет зашифровано

# После sops -e:
apiVersion: v1
kind: Secret
metadata:
  name: db
stringData:
  password: ENC[AES256_GCM,data:...,iv:...,tag:...,type:str]`,
                },
                {
                  type: 'list',
                  items: [
                    'sealed-secrets — K8s-only, привязан к кластеру',
                    'SOPS — любые файлы, ключи в AWS KMS / GCP KMS / age',
                    'Оба — GitOps-friendly: зашифрованное лежит в Git',
                    'Ключ расшифровки НЕ в Git — в кластере / KMS',
                  ],
                },
                {
                  type: 'p',
                  text: 'Sealed Secrets: контроллер генерирует RSA-пару в кластере, а публичным ключом шифрует `kubeseal`; шифрование асимметричное, расшифровать может только этот кластер. Scope определяет привязку: `strict` — имя и namespace, `namespace-wide`, `cluster-wide`. Минусы: перенос в другой кластер требует перешифровки, при ротации ключа старые SealedSecret перешифровывают (`kubeseal --re-encrypt`), а приватный ключ надо бэкапить — иначе после потери кластера секреты не восстановить.',
                },
                {
                  type: 'p',
                  text: 'SOPS шифрует значения, а не структуру: ключи YAML и метаданные остаются читаемыми, поэтому diff и review работают. Правила в `.sops.yaml` по `path_regex` выбирают ключ (age, GPG, AWS/GCP KMS, Azure Key Vault), MAC защищает от подмены, `sops updatekeys` и `sops rotate` обслуживают ротацию. Flux расшифровывает нативно (`decryption.provider: sops`), Argo CD — через плагин или init-контейнер. Минус общий с sealed-secrets: ключ расшифровки живёт в кластере, значит компрометация кластера равна компрометации всех секретов из Git.',
                },
                {
                  type: 'code',
                  caption: 'External Secrets Operator: значение живёт в Vault, в Git — только ссылка',
                  lang: 'yaml',
                  code: 'apiVersion: external-secrets.io/v1beta1\nkind: ClusterSecretStore\nmetadata:\n  name: vault\nspec:\n  provider:\n    vault:\n      server: https://vault.myorg.internal\n      path: kv\n      version: v2\n      auth:\n        kubernetes:\n          mountPath: kubernetes\n          role: eso\n          serviceAccountRef:\n            name: eso\n            namespace: external-secrets\n---\napiVersion: external-secrets.io/v1beta1\nkind: ExternalSecret\nmetadata:\n  name: db\n  namespace: production\nspec:\n  refreshInterval: 1h\n  secretStoreRef:\n    name: vault\n    kind: ClusterSecretStore\n  target:\n    name: db-credentials\n    creationPolicy: Owner\n  data:\n    - secretKey: password\n      remoteRef:\n        key: payments/db\n        property: password',
                },
                {
                  type: 'list',
                  items: [
                    'Sealed Secrets — зашифровано в Git, ключ в кластере, нет внешней зависимости; слабое место — привязка к кластеру и бэкап ключа.',
                    'SOPS — любые файлы, KMS/age, нативная поддержка в Flux; лучший выбор, когда в Git лежат и Helm-values, и конфиги не только для K8s.',
                    'External Secrets — источник истины вне Git, в Git только ссылка; даёт ротацию и динамические креды, но добавляет внешнюю зависимость и точку отказа.',
                    'Vault — control plane: аудит, leases, динамические креды БД, PKI и transit; эксплуатационно самый тяжёлый вариант.',
                    'Рабочая комбинация: ESO/Vault для runtime-секретов, sealed-secrets или SOPS для bootstrap и CI-конфигов.',
                  ],
                },
              ],
            },
            {
              id: 'cd-l17-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему OIDC безопаснее хранения AWS-ключей в GitHub Secrets?',
                options: [
                  { id: 'a', text: 'OIDC быстрее' },
                  { id: 'b', text: 'OIDC выдаёт временные креды (1 час), а не долгоживущий ключ — утечка ограничена' },
                  { id: 'c', text: 'GitHub Secrets не шифрует' },
                  { id: 'd', text: 'OIDC не требует интернета' },
                ],
                correct: ['b'],
                explanation: 'Ключ в GitHub Secrets живёт годами: утёк — катастрофа. OIDC: JWT на 5 минут → временные креды на 1 час. Если утекут — истекут через час.',
              },
            },
            {
              id: 'cd-l17-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его особенность',
                pairs: [
                  { left: 'Vault', right: 'Отдельный сервис: аудит, ротация, multi-tenancy' },
                  { left: 'OIDC', right: 'Временные креды без хранения ключей' },
                  { left: 'sealed-secrets', right: 'Зашифрованные Secret в Git, расшифровка в кластере' },
                  { left: 'SOPS', right: 'Любые YAML с зашифрованными значениями' },
                ],
                explanation: 'Vault — enterprise control plane. OIDC — «секреты без секретов». sealed-secrets — K8s-only GitOps. SOPS — универсально для любых YAML. Выбор — по задаче: CI → OIDC, K8s-манифесты в Git → sealed-secrets/SOPS, enterprise → Vault.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m4 — Observability пайплайнов
    // ─────────────────────────────────────────────
    {
      id: 'cd-g-m4',
      title: 'Observability пайплайнов',
      lessons: [
        {
          id: 'cd-l19',
          title: 'DORA-метрики и мониторинг пайплайнов',
          minutes: 30,
          steps: [
            {
              id: 'cd-l19-s1',
              title: 'Четыре метрики DORA',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'DORA (DevOps Research and Assessment) — стандарт измерения эффективности доставки. Четыре метрики, которые предсказывают успех IT-организации лучше, чем что-либо ещё.' },
                {
                  type: 'mermaid',
                  caption: 'DORA: скорость + стабильность',
                  code: `graph LR
                    DF["Deployment Frequency<br/>↑ элита: по требованию"] --> Perf["DORA:<br/>скорость + стабильность"]
                    LT["Lead Time for Changes<br/>↓ элита: менее 1 дня"] --> Perf
                    CFR["Change Failure Rate<br/>↓ элита: около 5%"] --> Perf
                    MTTR["Failed Deployment Recovery<br/>↓ элита: менее 1 часа"] --> Perf`,
                },
                {
                  type: 'table',
                  caption: 'Пороги (DORA 2024)',
                  head: ['Метрика', 'Элита', 'High', 'Medium'],
                  rows: [
                    ['Deployment Frequency', 'По требованию', 'От 1/день до 1/неделя', '1/неделя – 1/месяц'],
                    ['Lead Time for Changes', '< 1 дня', '1 день – 1 неделя', '1 неделя – 1 месяц'],
                    ['Change Failure Rate', '~5%', '~10%', '~15%'],
                    ['Failed Deployment Recovery', '< 1 часа', '< 1 дня', '< 1 недели'],
                  ],
                },
                { type: 'note', text: '«Элита» — не «все должны быть тут». Но тренд важен: DF растёт, LT падает, CFR падает, MTTR падает — команда движется в правильном направлении.' },
                {
                  type: 'p',
                  text: 'Точные определения важнее порогов. Deployment Frequency — число успешных выкаток в прод за период, а не число коммитов или мержей. Lead Time for Changes — медиана времени от коммита до работы в проде, включая очередь review и ожидание окна деплоя. Change Failure Rate — доля выкаток, после которых потребовалось исправление (hotfix или rollback), а не «число багов». Failed Deployment Recovery Time (ранее MTTR) — время от неудачной выкатки до восстановления сервиса. Все четыре считаются по потоку изменений, а не по тикетам.',
                },
                {
                  type: 'table',
                  caption: 'Где чаще всего врут при измерении',
                  head: ['Метрика', 'Типичная ошибка', 'Как правильно'],
                  rows: [
                    ['Deployment Frequency', 'Считать мержи или CI-запуски', 'Считать успешные выкатки в прод, отдельно по сервисам'],
                    ['Lead Time', 'Считать от открытия PR', 'От первого коммита до работающей в проде ревизии'],
                    ['Change Failure Rate', 'Делить инциденты на все инциденты', 'Делить выкатки с последующим исправлением на все выкатки'],
                    ['Recovery Time', 'Считать MTTR по всем инцидентам', 'Только инциденты, вызванные выкаткой, до восстановления'],
                  ],
                },
                {
                  type: 'p',
                  text: 'В последних отчётах DORA к четырём метрикам добавили Rework Rate — долю времени, уходящего на переделку уже сделанного, и переименовали MTTR в Failed Deployment Recovery Time, потому что «среднее время восстановления» смешивало причины. Тренд важнее абсолютных значений: пять деплоев в месяц дают шум, поэтому считайте скользящее окно 4–12 недель и смотрите на направление, а не на одну точку.',
                },
                {
                  type: 'note',
                  text: 'DORA-метрики описывают систему, а не людей. Если считать их по разработчикам, метрики начнут оптимизировать: дробить деплои ради частоты, прятать инциденты ради CFR. Считайте по сервису или команде и используйте только для улучшения процесса.',
                },
              ],
            },
            {
              id: 'cd-l19-s2',
              title: 'Как измерять и что улучшать',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Инструменты',
                  head: ['Инструмент', 'Что даёт'],
                  rows: [
                    ['GitHub Insights', 'Встроенные метрики репо: PR frequency, lead time, review time'],
                    ['LinearB', 'DORA-дашборд из GitHub/GitLab/Jira'],
                    ['Sleuth', 'DORA + deploy tracking'],
                    ['Four Keys (Google)', 'Open-source сбор DORA из GitHub/GitLab'],
                    ['Grafana + Prometheus', 'Кастомные метрики (deploy count, MTTR)'],
                  ],
                },
                { type: 'p', text: 'Что улучшать по метрикам:' },
                {
                  type: 'list',
                  items: [
                    'DF низкая → уменьшить PR size, автоматизировать деплой, feature flags',
                    'LT высокий → CI дольше 15 мин? Ручные approve? Медленные ревью?',
                    'CFR высокий → слабые автотесты, нет canary, ручные деплои',
                    'MTTR высокий → нет rollback, нет алертов, нет runbook',
                  ],
                },
                { type: 'note', text: 'DORA измеряет процесс, а не людей. Метрики — для улучшения, а не для рейтинга команд. «Наказать за высокий CFR» = «скрыть деплои» — так не работает.' },
                {
                  type: 'p',
                  text: 'Чтобы метрики существовали, нужен поток событий, а не ручная таблица. CI при успешной выкатке отправляет событие: сервис, среда, commit sha, digest, время, инициатор, длительность пайплайна. Система инцидентов отправляет событие восстановления с привязкой к выкатке. Дальше DF, LT, CFR и recovery time считаются автоматически, а дашборд строится по сервисам и средам. Источники: Git (коммиты и PR), CI (runs), GitOps-контроллер (события sync у Argo CD или Flux) и APM (деградация после выкатки).',
                },
                {
                  type: 'code',
                  caption: 'Recording rules: DORA считается из событий выкаток, а не из тикетов',
                  lang: 'yaml',
                  code: 'groups:\n  - name: dora\n    interval: 5m\n    rules:\n      - record: dora:deployments:increase7d\n        expr: increase(deploy_success_total{env="prod"}[7d])\n      - record: dora:lead_time_seconds:p50\n        expr: histogram_quantile(0.5, sum by (le) (rate(lead_time_seconds_bucket[7d])))\n      - record: dora:change_failure_rate:ratio7d\n        expr: |\n          sum(increase(deploy_failure_total{env="prod"}[7d]))\n          /\n          sum(increase(deploy_total{env="prod"}[7d]))\n      - record: dora:recovery_time_seconds:p50\n        expr: histogram_quantile(0.5, sum by (le) (rate(deploy_recovery_seconds_bucket[7d])))',
                },
                {
                  type: 'p',
                  text: 'Улучшать надо не «внедрить DORA», а конкретное ограничение. Цепочка: гипотеза, метрика, изменение, проверка. Пример: LT три дня, измерили — 60% времени уходит на ожидание ревью; ввели WIP-лимит и SLA на ревью в четыре часа; LT стал один день. DF растёт не от «кнопки деплоя», а от уменьшения размера изменений: маленький PR проходит ревью быстрее и откатывается проще. CFR снижается тестами критического пути и canary, а не наймом дополнительных QA.',
                },
                {
                  type: 'note',
                  text: 'Осторожно с законом Гудхарта: как только метрика становится целью, её оптимизируют в обход смысла — дробят деплои ради DF, объявляют выкатки без трафика «успешными». Поэтому метрики читают парами: DF без CFR и recovery time — приглашение к безрассудству.',
                },
              ],
            },
            {
              id: 'cd-l19-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Change Failure Rate 30%, Deployment Frequency падает. Какая первая гипотеза?',
                options: [
                  { id: 'a', text: 'Нанять больше QA' },
                  { id: 'b', text: 'Проблемы в CI/CD: слабые автотесты, нет rollback, ручные деплои' },
                  { id: 'c', text: 'Купить другой облачный провайдер' },
                  { id: 'd', text: 'Уволить разработчиков' },
                ],
                correct: ['b'],
                explanation: 'Высокий CFR + падающая DF = «страшно релизить». Причины: нет автотестов на регресс, нет feature flags, rollback руками. Нанимать QA — лечить симптом. Senior смотрит на процесс.',
              },
            },
            {
              id: 'cd-l19-s4',
              title: 'DORA и SRE: как связаны',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'DORA измеряет «как быстро и стабильно мы доставляем». SRE (Site Reliability Engineering) — «как обеспечить надёжность». Они дополняют друг друга: DORA — про процесс, SRE — про результат для пользователя.' },
                {
                  type: 'table',
                  caption: 'DORA vs SRE',
                  head: ['Аспект', 'DORA', 'SRE'],
                  rows: [
                    ['Фокус', 'Процесс доставки (CI/CD)', 'Надёжность сервиса (SLO, SLI, SLA)'],
                    ['Метрики', 'DF, LT, CFR, MTTR', 'SLO (availability, latency), error budget'],
                    ['Цель', 'Быстрее и стабильнее доставлять', 'Держать надёжность на заданном уровне'],
                    ['Кто', 'Вся команда разработки', 'SRE-команда или DevOps-инженеры'],
                    ['Связь', 'Высокий CFR → SLO падает → бюджет сгорает', 'SLO задаёт «сколько можно ломать»'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'SLO (Service Level Objective) — «99.9% доступности»',
                    'Error budget — «сколько можно ломать» = 100% − SLO',
                    'Если error budget сгорает — замораживаем релизы, чиним надёжность',
                    'DORA-метрики показывают, почему бюджет сгорает',
                    'DORA + SRE — полная картина: процесс + результат',
                  ],
                },
                { type: 'note', text: 'На собеседовании senior DevOps/SRE: «как связаны DORA и SLO?» — «DORA — процесс доставки; SLO — результат. Высокий CFR → SLO падает → error budget сгорает → заморозка релизов». Это показывает, что вы понимаете всю картину, а не только «деплой быстрее».' },
                {
                  type: 'p',
                  text: 'SLO — целевой уровень, SLI — измеряемый индикатор (доля успешных запросов, p99 latency), error budget = 1 − SLO. Для SLO 99.9% за 30 дней бюджет — 43 минуты недоступности. Бюджет не «разрешение ломать», а инструмент приоритизации: если он сгорает быстрее плана, релизы замедляются; если не сгорает — SLO слишком слабый и можно рисковать быстрее. Бюджет делает спор о надёжности количественным, а не эмоциональным.',
                },
                {
                  type: 'code',
                  caption: 'Sloth: SLO из события-ориентированного SLI и двух уровней алертов',
                  lang: 'yaml',
                  code: 'apiVersion: sloth.slok.dev/v1\nkind: PrometheusServiceLevel\nmetadata:\n  name: checkout\n  namespace: monitoring\nspec:\n  service: checkout\n  slos:\n    - name: availability\n      objective: 99.9\n      description: доля успешных HTTP-ответов\n      sli:\n        events:\n          errorQuery: sum(rate(http_requests_total{job="checkout",code=~"5.."}[{{.window}}]))\n          totalQuery: sum(rate(http_requests_total{job="checkout"}[{{.window}}]))\n      alerting:\n        pageAlert:\n          labels:\n            severity: page\n        ticketAlert:\n          labels:\n            severity: ticket',
                },
                {
                  type: 'p',
                  text: 'Burn rate показывает, во сколько раз быстрее нормы тратится бюджет. Множитель 14.4 означает, что за час сгорит 2% месячного бюджета — это page; 6 за шесть часов — 5%, тоже повод будить; 1 за три дня — 10%, тикет. Многооконные алерты ловят и быстрые всплески, и медленную деградацию, почти не давая ложных срабатываний. Заморозка релизов при сгоревшем бюджете — не наказание, а заранее записанная политика.',
                },
                {
                  type: 'note',
                  text: 'Связка с DORA: высокий CFR роняет availability SLI, бюджет сгорает, релизы замораживаются, а низкий lead time позволяет быстрее доставить фикс. DORA и SRE — две проекции одного: процесса и результата. На интервью senior это и есть ответ, показывающий картину целиком.',
                },
              ],
            },
            {
              id: 'cd-l19-s5',
              title: 'Проверь себя: SLO',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте метрику и её назначение',
                pairs: [
                  { left: 'Deployment Frequency', right: 'Как часто деплоим в прод' },
                  { left: 'Lead Time for Changes', right: 'Время от коммита до прода' },
                  { left: 'Change Failure Rate', right: 'Доля деплоев, вызвавших сбой' },
                  { left: 'SLO (error budget)', right: 'Сколько можно ломать до заморозки релизов' },
                ],
                explanation: 'DF, LT, CFR — DORA-метрики процесса. SLO/error budget — SRE-метрика результата. Вместе дают полную картину: «доставляем быстро, ломаем редко, держим надёжность». На собеседовании senior это ключевые понятия.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m5 — Практикум
    // ─────────────────────────────────────────────
    {
      id: 'cd-g-m5',
      title: 'Практикум',
      lessons: [
        {
          id: 'cd-l20',
          title: 'Практика: GitOps, supply chain, secrets',
          minutes: 35,
          steps: [
            {
              id: 'cd-l20-s1',
              title: 'Стратегии деплоя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое canary deployment?',
                options: [
                  { id: 'a', text: 'Полная замена версии сразу' },
                  { id: 'b', text: 'Постепенная раскатка: 5% → 25% → 100% трафика с проверкой метрик' },
                  { id: 'c', text: 'Два окружения с переключением' },
                  { id: 'd', text: 'Откат после релиза' },
                ],
                correct: ['b'],
                explanation: 'Canary — постепенная раскатка с метриками. Blue-green — два окружения. Rolling — стандарт K8s. Полная замена — это не canary.',
              },
            },
            {
              id: 'cd-l20-s2',
              title: 'Kill switch',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется feature flag, который выключает фичу при инциденте за секунды и живёт в проде навсегда? (два слова через дефис)',
                accepted: ['kill-switch', 'kill switch', 'kill_switch'],
                placeholder: 'два слова',
                hint: 'kill + переключатель',
                explanation: 'Kill switch — страховка от инцидентов. Не удаляется после раската, в отличие от release toggle.',
              },
            },
            {
              id: 'cd-l20-s3',
              title: 'Sync loop в ArgoCD',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги sync loop ArgoCD по порядку',
                items: ['ArgoCD тянет Git', 'Сравнивает желаемое и фактическое', 'Если есть diff — apply в кластер', 'Обновляет статус Synced'],
                correct: ['ArgoCD тянет Git', 'Сравнивает желаемое и фактическое', 'Если есть diff — apply в кластер', 'Обновляет статус Synced'],
                explanation: 'Pull → diff → apply (если есть расхождение) → статус. Каждые 3 минуты. Если diff нет — no-op, статус Synced.',
              },
            },
            {
              id: 'cd-l20-s4',
              title: 'Синтаксис ArgoCD',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните поле, которое возвращает кластер к Git при ручных правках',
                text: 'syncPolicy:\n  automated:\n    prune: true\n    ____: true',
                blanks: [
                  { accepted: ['selfHeal'], hint: 'self + лечить' },
                ],
                explanation: 'selfHeal: true — «drift correction»: если кто-то руками поправил кластер, ArgoCD через 3 минуты вернёт как в Git.',
              },
            },
            {
              id: 'cd-l20-s5',
              title: 'Flux vs ArgoCD',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его особенность',
                pairs: [
                  { left: 'ArgoCD', right: 'Application CRD + богатый UI' },
                  { left: 'Flux', right: 'GitRepository + Kustomization + HelmRelease' },
                  { left: 'Both', right: 'CNCF graduated, pull-based GitOps' },
                  { left: 'Flux ImagePolicy', right: 'Автоматическое обновление образов' },
                ],
                explanation: 'ArgoCD — единый Application + UI. Flux — набор операторов (GitRepository, Kustomization, HelmRelease). Оба CNCF graduated.',
              },
            },
            {
              id: 'cd-l20-s6',
              title: 'Уровни SLSA',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько уровней в SLSA (Supply-chain Levels for Software Artifacts)?',
                correct: 4,
                explanation: 'SLSA 1–4. 1 — есть provenance, 2 — защищённый раннер, 3 — провенанс нельзя подделать, 4 — reproducible builds. Начинают с 1–2.',
              },
            },
            {
              id: 'cd-l20-s7',
              title: 'Подпись и SBOM',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры защищают supply chain?',
                options: [
                  { id: 'a', text: 'Подпись образа через cosign' },
                  { id: 'b', text: 'SBOM — состав образа' },
                  { id: 'c', text: 'Использовать только latest-теги' },
                  { id: 'd', text: 'Admission controller (Kyverno) проверяет подпись при деплое' },
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Подпись, SBOM и admission controller — три уровня. latest-теги — наоборот, риск: не знаешь, что запустится.',
              },
            },
            {
              id: 'cd-l20-s8',
              title: 'Push-based CD vs Pull-based GitOps',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие характеристики относятся к классическому Push-деплою из CI, а какие — к Pull-based GitOps (ArgoCD / Flux)',
                columns: ['Push CI', 'Pull GitOps'],
                rows: [
                  { label: 'CI-раннер хранит админский kubeconfig от прод-кластера', correct: ['Push CI'] },
                  { label: 'Агент работает внутри кластера и сам подтягивает манифесты из Git', correct: ['Pull GitOps'] },
                  { label: 'Автоматически обнаруживает и откатывает ручные правки (selfHeal)', correct: ['Pull GitOps'] },
                  { label: 'Выполняется только в момент запуска пайплайна, не следит за дрифтом', correct: ['Push CI'] },
                ],
                explanation: 'В Pull-based GitOps кластер не выставляет наружу админские ключи для CI, а агент внутри кластера непрерывно сверяет состояние с Git.',
              },
            },
            {
              id: 'cd-l20-s9',
              title: 'DORA-метрика',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая DORA-метрика показывает долю деплоев, вызвавших сбой? (три слова или аббревиатура)',
                accepted: ['Change Failure Rate', 'CFR', 'change failure rate'],
                placeholder: 'название метрики',
                hint: 'Change + Failure + Rate',
                explanation: 'Change Failure Rate (CFR) — доля деплоев, после которых пришлось откатывать или чинить. Элита — ~5%, high — ~10%.',
              },
            },
            {
              id: 'cd-l20-s10',
              title: 'YAML для Kyverno',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите ClusterPolicy для Kyverno: разрешать только подписанные образы из `ghcr.io/myorg/*`. Минимум — imageReferences и verifyImages.',
                starterCode: 'apiVersion: kyverno.io/v1\nkind: ClusterPolicy\n',
                mustInclude: [
                  { pattern: 'verifyImages', message: 'Нужна секция verifyImages' },
                  { pattern: 'ghcr\\.io/myorg', message: 'Нужен imageReferences с ghcr.io/myorg/*' },
                ],
                explanation: 'apiVersion: kyverno.io/v1\nkind: ClusterPolicy\nmetadata:\n  name: verify-signature\nspec:\n  validationFailureAction: Enforce\n  rules:\n    - name: check\n      match:\n        any:\n          - resources: { kinds: [Pod] }\n      verifyImages:\n        - imageReferences:\n            - "ghcr.io/myorg/*"\n          attestors:\n            - entries:\n                - keyless:\n                    issuer: "https://token.actions.githubusercontent.com"',
              },
            },
            {
              id: 'cd-l20-s11',
              title: 'Тренажёр: подпись образа cosign и синхронизация в ArgoCD',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'devsecops@deploy:~$',
                    task: 'Подпишите образ ghcr.io/myorg/myapp:1.4.2 с помощью cosign sign --yes, запустите синхронизацию приложения myapp в ArgoCD CLI (argocd app sync myapp) и дождитесь его готовности (argocd app wait myapp).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Подпишите образ ghcr.io/myorg/myapp:1.4.2 командой cosign sign --yes',
                        acceptedPatterns: [
                          '^cosign\\s+sign\\s+--yes\\s+ghcr\\.io/myorg/myapp:1\\.4\\.2$',
                        ],
                        output: 'Generating ephemeral keys...\nSuccessfully verified SCT...\nPushing signature to: ghcr.io/myorg/myapp',
                      },
                      {
                        instruction: 'Шаг 2: Синхронизируйте приложение myapp через argocd app sync myapp',
                        acceptedPatterns: ['^argocd\\s+app\\s+sync\\s+myapp$'],
                        output: 'TIMESTAMP                  GROUP        KIND   NAMESPACE                  NAME    STATUS   HEALTH\n2025-10-28T15:00:01+03:00   apps  Deployment  production                 myapp    Synced  Healthy',
                      },
                      {
                        instruction: 'Шаг 3: Проверьте и дождитесь перехода приложения myapp в состояние Healthy (argocd app wait myapp)',
                        acceptedPatterns: ['^argocd\\s+app\\s+wait\\s+myapp(\\s+--health)?$'],
                        output: 'Application \'myapp\' is Synced and Healthy.',
                      },
                    ],
                    solution: 'cosign sign --yes ghcr.io/myorg/myapp:1.4.2\nargocd app sync myapp\nargocd app wait myapp',
                    hint: 'Используйте cosign sign --yes, затем argocd app sync myapp и argocd app wait myapp.',
                  },
                },
                {
                  type: 'p',
                  text: 'Что происходит в тренажёре на самом деле: `cosign sign` не меняет образ, а публикует подпись отдельным OCI-артефактом (`sha256-<digest>.sig`) в тот же registry. `argocd app sync myapp` запускает операцию синхронизации: Argo CD рендерит манифесты из Git, сравнивает с кластером и применяет; при `automated` это происходит само, а ручной sync нужен, когда автосинк выключен или требуется конкретная ревизия (`--revision`). `argocd app wait` блокируется до Synced и Healthy и возвращает ненулевой код при таймауте.',
                },
                {
                  type: 'mermaid',
                  caption: 'Подпись, синхронизация и health — три разных проверки одного деплоя',
                  code: 'sequenceDiagram\n  participant CI as CI\n  participant Reg as Registry\n  participant Argo as Argo CD\n  participant K8s as K8s API\n\n  CI->>Reg: push image@sha256\n  CI->>Reg: cosign sign (sig-артефакт)\n  CI->>Argo: коммит нового digest\n  Argo->>Argo: render + diff\n  Argo->>K8s: apply\n  K8s-->>Argo: статус ресурсов\n  Argo-->>CI: Synced + Healthy',
                },
                {
                  type: 'list',
                  items: [
                    '`Synced` и `Healthy` — разные статусы: манифесты могут совпадать с Git, а Deployment при этом не проходить readiness.',
                    'Digest в запущенном поде должен совпадать с подписанным: проверяйте `imageID`, а не тег.',
                    '`kubectl rollout status` и `kubectl get events` показывают причину, если health не наступает.',
                    'Перед sync с `prune` смотрите `argocd app diff`: удаление лишнего — самая частая причина «синхронизация всё сломала».',
                    'Подпись без верификации в admission остаётся записью в registry и ничего не гарантирует.',
                  ],
                },
                {
                  type: 'note',
                  text: '`argocd app wait` полезен как шаг пайплайна: он превращает «деплой отправлен» в «деплой проверен». Без такого гейта пайплайн зелёный, а кластер сломан — и узнает об этом on-call, а не CI.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};