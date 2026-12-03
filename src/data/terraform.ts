import type { Course } from './types';

export const terraformBasicsCourse: Course = {
  slug: 'terraform-basics',
  title: 'Terraform: инфраструктура как код',
  subtitle: 'HCL, state, модули, провайдеры, remote backend и CI/CD для облачной инфраструктуры',
  description:
    'Terraform — де-факто стандарт infrastructure-as-code. Курс объясняет, как описывать облачную инфраструктуру декларативно и воспроизводимо: провайдеры и HCL, цикл init/plan/apply, state и его проблемы, remote backend и блокировки, модули и Registry, реальные провайдеры (AWS), импорт существующих ресурсов, best practices (tflint, fmt, validate), Terraform в CI/CD и drift detection. Практикум — комплексная практика.',
  level: 'Средний',
  tags: ['Terraform', 'IaC', 'DevOps', 'Cloud'],
  accent: '#7B42BC',
  icon: 'terraform',
  outcomes: [
    'Объяснять, чем IaC отличается от ручного создания инфраструктуры',
    'Писать HCL: ресурсы, переменные, outputs, locals, for_each, count',
    'Понимать state и настраивать remote backend с блокировками',
    'Создавать и переиспользовать модули, подключать Registry',
    'Импортировать существующие ресурсы и управлять drift',
    'Встраивать Terraform в CI: plan в PR, apply в main, tflint/checkov',
  ],
  requirements: [
    'Уверенная работа в терминале (курс Linux)',
    'Понимание Docker и базового K8s (курсы Docker, K8s: основы)',
    'Аккаунт в облаке (AWS/GCP/Yandex) для практики — опционально',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Основы IaC
    // ─────────────────────────────────────────────
    {
      id: 'tf-m1',
      title: 'Основы IaC и Terraform',
      lessons: [
        {
          id: 'tf-l1',
          title: 'Что такое IaC и зачем Terraform',
          minutes: 25,
          steps: [
            {
              id: 'tf-l1-s1',
              title: 'Проблема ручной инфраструктуры',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Классический сценарий: разработчик заходит в консоль AWS (или Yandex Cloud) и руками создаёт EC2, VPC, S3, RDS. Через месяц нужно то же самое на staging — повторяет руками. Ещё через месяц — новый регион. Итог: окружения расходятся, никто не помнит, как именно собрано прод, воспроизвести с нуля невозможно.' },
                {
                  type: 'list',
                  items: [
                    'Ручное создание не воспроизводимо — каждое окружение собирается по памяти',
                    'Нет истории изменений: «кто удалил security group?» — ответа нет',
                    'Нельзя проверить изменения до применения — «сначала сломали, потом починили»',
                    'Переезд в другой регион / облако — заново руками',
                  ],
                },
                { type: 'note', text: 'IaC (Infrastructure as Code) — инфраструктура описана в файлах и версионируется в Git. Terraform — самый популярный инструмент IaC (наряду с Pulumi, CloudFormation, OpenTofu). Работает с AWS, GCP, Azure, Yandex, Kubernetes, GitHub, Cloudflare — десятки провайдеров.' },
                {
                  type: 'p',
                  text: 'Ручное управление ломается не из-за «медленных рук», а из-за отсутствия модели: нет способа узнать, чем реальность отличается от задуманного, и нет способа гарантированно повторить результат. По метрикам DORA команды с IaC стабильно имеют меньший lead time for changes и change failure rate — не потому, что набирают команды быстрее, а потому, что изменение проходит ревью, проверку и откатывается коммитом. Инфраструктура становится артефактом: её можно сравнить (`git diff`), проверить до применения (`plan`) и воспроизвести (`apply`).',
                },
                {
                  type: 'table',
                  caption: 'Ручной подход: где именно теряются время и деньги',
                  head: ['Симптом', 'Механизм', 'Что меняет IaC'],
                  rows: [
                    ['Окружения расходятся', 'каждое собрано по памяти, в разное время и разными людьми', 'одна конфигурация + tfvars на окружение'],
                    ['«Кто удалил security group?»', 'действия в консоли не попадают в историю', 'история изменений = git log и ревью PR'],
                    ['Сюрпризы на проде', 'консоль меняет объект мгновенно, без предпросмотра', 'plan показывает diff до применения'],
                    ['Долгий переезд в регион', 'инфраструктура существует только в реальности', 'apply в новом аккаунте за минуты'],
                    ['Незаметный дрейф', 'не с чем сверять фактическое состояние', 'refresh/plan находит расхождения'],
                    ['Рутина съедает время', 'повторяющиеся операции руками', 'повторяемость и автоматизация в CI'],
                  ],
                },
                {
                  type: 'note',
                  text: 'IaC не запрещает консоль: разведка и эксперименты в ней нормальны. Правило другое — всё, что осталось жить, должно попасть в код (import + moved). «Клик-опс» без фиксации в коде порождает снежинку: следующий apply либо пересоздаст ресурс, либо молча оставит его вне управления.',
                },
              ],
            },
            {
              id: 'tf-l1-s2',
              title: 'Декларативный подход',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform — декларативный. Вы не пишете «создай EC2, потом VPC, потом привяжи security group» — вы описываете желаемое состояние: «есть VPC X, в ней subnet Y, в ней EC2 Z с такими-то параметрами». Terraform сам решает, в каком порядке что создавать, и что уже существует.' },
                {
                  type: 'table',
                  caption: 'Императивный vs декларативный',
                  head: ['Подход', 'Пример', 'Проблема'],
                  rows: [
                    ['Императивный', 'Ansible, shell-скрипты: «создай, потом настрой»', 'Повторный запуск ломается, нет «желаемого состояния»'],
                    ['Декларативный', 'Terraform, K8s: «вот что должно быть»', 'Terraform сам считает diff и применяет только изменения'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Желаемое состояние, а не команды',
                  code: '# Не «создай EC2». А «вот EC2, который должен быть».\nresource "aws_instance" "web" {\n  ami           = "ami-0123456789abcdef0"\n  instance_type = "t3.micro"\n  tags = {\n    Name = "web-server"\n  }\n}',
                },
                { type: 'note', text: 'Ключевая идея: Terraform сверяет файл с реальным состоянием облака через state и применяет только разницу. Если EC2 уже есть — ничего не делает. Если удалили руками — пересоздаст (или покажет drift).' },
                {
                  type: 'p',
                  text: 'Декларативность — это цикл сходимости. Terraform читает конфигурацию (желаемое), берёт свой state (что, по его мнению, существует), опрашивает провайдеров (что существует на самом деле) и вычисляет минимальный набор действий. Отсюда три исхода: no-op, update-in-place, replace. Вы описываете инвариант, к которому система приводится повторно, а не последовательность шагов.',
                },
                {
                  type: 'table',
                  caption: 'Повторный запуск — главный тест подхода',
                  head: ['Подход', 'Повторный запуск', 'Откат'],
                  rows: [
                    ['Shell-скрипт', 'создаёт дубликаты или падает', 'писать обратный скрипт'],
                    ['Ansible-плейбук', 'обычно идемпотентен, но состояние не хранится', 'прогон другого плейбука'],
                    ['Terraform', 'no-op, если реальность совпала с кодом', 'изменить код — plan покажет обратное'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Два разных плана для одного и того же кода',
                  lang: 'bash',
                  code: '# Кто-то удалил EC2 руками. План покажет это как пересоздание:\n$ terraform plan\n  # aws_instance.web has been deleted\n  # (because key "id" is null in the state)\n  -/+ resource "aws_instance" "web" { ... # forces replacement }\nPlan: 1 to add, 0 to change, 1 to destroy.\n\n# А если реальность совпадает с кодом:\n$ terraform plan\nNo changes. Your infrastructure matches the configuration.',
                },
                {
                  type: 'note',
                  text: 'Границы декларативности: data-блоки читаются во время plan, поэтому «No changes» между двумя запусками может отличаться (например, если берётся latest AMI). Apply не мгновенен, а облако eventually consistent — проверки, которым нужна готовность ресурса, выносят в postcondition или отдельный шаг CI.',
                },
              ],
            },
            {
              id: 'tf-l1-s3',
              title: 'Проверь себя: декларативность',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В чём главное отличие декларативного подхода Terraform от императивных скриптов?',
                options: [
                  { id: 'a', text: 'Terraform быстрее' },
                  { id: 'b', text: 'Вы описываете желаемое состояние, а Terraform сам решает, как его достичь' },
                  { id: 'c', text: 'Terraform работает только с AWS' },
                  { id: 'd', text: 'Terraform не требует установки' },
                ],
                correct: ['b'],
                explanation:
                  'Декларативность — главная идея IaC. Terraform хранит модель желаемого состояния (state) и приводит реальность к ней. Императивные скрипты перезапускаются с нуля и ломаются при повторном применении.',
              },
            },
            {
              id: 'tf-l1-s4',
              title: 'Экосистема IaC: кто с кем',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform — не единственный инструмент IaC. Важно понимать, кто с кем и когда что выбирать. На собеседовании DevOps это стандартный блок вопросов.' },
                {
                  type: 'table',
                  caption: 'Инструменты IaC',
                  head: ['Инструмент', 'Подход', 'Провайдеры/облака', 'Когда'],
                  rows: [
                    ['Terraform', 'HCL, декларативный', 'AWS, GCP, Azure, Yandex, K8s, GitHub, Cloudflare', 'Мультиоблако, стандарт индустрии'],
                    ['OpenTofu', 'Форк Terraform (MPL)', 'Те же', 'Если лицензия Terraform (BUSL) не подходит'],
                    ['Pulumi', 'Python/TS/Go, декларативный', 'Те же + свой код', 'Команда хочет код, а не DSL'],
                    ['CloudFormation', 'YAML/JSON, декларативный', 'Только AWS', 'Полностью AWS-нативный стек'],
                    ['AWS CDK', 'TypeScript/Python, декларативный', 'Только AWS', 'AWS + привычный язык программирования'],
                    ['Ansible', 'YAML, императивный', 'Linux, K8s, облака', 'Конфигурация серверов, не инфраструктура'],
                  ],
                },
                { type: 'note', text: 'В 2024 HashiCorp сменила лицензию Terraform на BUSL — это привело к появлению OpenTofu (Linux Foundation). Для 90% команд Terraform всё ещё ок, но для строгих open-source-политик — смотрят на OpenTofu. Синтаксис почти идентичен.' },
                {
                  type: 'p',
                  text: 'Выбор инструмента IaC — это выбор трёх вещей: где живёт состояние (у вас или в SaaS), на каком языке описывается инфраструктура (HCL, обычный язык программирования, YAML) и насколько широко покрыты ваши облака. Полезно разделять три слоя, которые не заменяют друг друга: provisioning (создание ресурсов), configuration management (настройка внутри машин) и K8s-native control plane (непрерывный reconcile через CRD).',
                },
                {
                  type: 'table',
                  caption: 'Ландшафт IaC в 2025',
                  head: ['Инструмент', 'Модель', 'Состояние', 'Ниша'],
                  rows: [
                    ['Terraform', 'HCL, декларативный', 'свой state + backend', 'мультиоблако, де-факто стандарт найма'],
                    ['OpenTofu', 'форк Terraform, MPL 2.0', 'state совместим с TF backend', 'open-source-политики, гос/энтерпрайз'],
                    ['Pulumi', 'TypeScript/Python/Go/C#', 'Pulumi Cloud или S3', 'командам нужен общий язык разработки'],
                    ['CloudFormation / CDK', 'YAML / TypeScript, только AWS', 'stack внутри AWS', 'максимальная глубина и поддержка AWS'],
                    ['Crossplane', 'Kubernetes CRD', 'etcd кластера', 'платформа на K8s, reconcile-цикл'],
                    ['Ansible', 'YAML-модули', 'нет state', 'ОС и приложения внутри машин'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Практический вывод: HCL-навык переносим между Terraform и OpenTofu почти без потерь, но расходятся реестры провайдеров, часть фич новых версий и лицензия. Проверяйте `required_version` и lock-файл: проект, начатый на Terraform 1.9, не обязан собираться на OpenTofu, и наоборот.',
                },
                {
                  type: 'mermaid',
                  caption: 'Три слоя, которые дополняют друг друга',
                  code: 'flowchart TB\n  CODE["Код: HCL / YAML / TypeScript"] --> PROV["Provisioning<br/>Terraform, Pulumi, CloudFormation"]\n  PROV --> INFRA["Ресурсы облака: сеть, ВМ, БД"]\n  INFRA --> CFG["Configuration management<br/>Ansible, cloud-init"]\n  CFG --> APP["Приложение на ВМ"]\n  K8S["K8s control plane<br/>Crossplane"] -->|"reconcile"| INFRA',
                },
              ],
            },
            {
              id: 'tf-l1-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент IaC и его особенность',
                pairs: [
                  { left: 'Terraform', right: 'HCL, мультиоблако, стандарт индустрии' },
                  { left: 'OpenTofu', right: 'Форк Terraform под лицензией MPL (Linux Foundation)' },
                  { left: 'Pulumi', right: 'Инфраструктура на Python/TS/Go, а не на DSL' },
                  { left: 'CloudFormation', right: 'Только AWS, YAML/JSON' },
                ],
                explanation:
                  'Terraform — универсальный HCL. OpenTofu — тот же синтаксис, другая лицензия. Pulumi — если команда хочет писать на «настоящем» языке. CloudFormation — AWS-only, но максимально нативный.',
              },
            },
          ],
        },
        {
          id: 'tf-l2',
          title: 'Первый запуск: init, plan, apply',
          minutes: 25,
          steps: [
            {
              id: 'tf-l2-s1',
              title: 'Установка и первый провайдер',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка Terraform',
                  code: '# Windows (через chocolatey)\nchoco install terraform\n\n# macOS (Homebrew)\nbrew tap hashicorp/tap && brew install hashicorp/tap/terraform\n\n# Linux (Ubuntu/Debian — официальный репозиторий)\nwget -O- https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg\necho "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list\nsudo apt update && sudo apt install terraform\n\n# Проверка\nterraform version',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'main.tf — минимальный конфиг',
                  code: 'terraform {\n  required_providers {\n    aws = {\n      source  = "hashicorp/aws"\n      version = "~> 5.0"\n    }\n  }\n}\n\nprovider "aws" {\n  region = "eu-central-1"\n}\n\nresource "aws_s3_bucket" "demo" {\n  bucket = "my-terraform-demo-bucket-12345"\n}',
                },
                { type: 'note', text: 'required_providers фиксирует версию — чтобы через полгода не сломаться из-за мажорного обновления провайдера. Провайдер скачивается в .terraform/ при init.' },
                {
                  type: 'p',
                  text: '`terraform init` — не просто скачивание плагинов, а шесть шагов: чтение backend-блока, инициализация backend (проверка доступа к хранилищу state), обнаружение провайдеров из конфигурации, скачивание их в `.terraform/providers/`, фиксация точных версий и хешей в `.terraform.lock.hcl`, загрузка модулей в `.terraform/modules/`. Команда идемпотентна: повторный запуск ничего не ломает и обычно выполняется быстро.',
                },
                {
                  type: 'code',
                  caption: 'init в реальной работе',
                  lang: 'bash',
                  code: '# Обновить провайдеры в рамках ограничений и переписать lock\nterraform init -upgrade\n\n# Посчитать lock сразу под несколько платформ (важно для CI)\nterraform providers lock \\\n  -platform=linux_amd64 -platform=darwin_arm64 -platform=windows_amd64\n\n# Кэш плагинов, чтобы не качать сотни МБ в каждом пайплайне\nexport TF_PLUGIN_CACHE_DIR="$HOME/.terraform.d/plugin-cache"\n\n# Что реально установилось\nterraform version -json | jq -r .provider_selections',
                },
                {
                  type: 'table',
                  caption: 'Флаги init, которые нужны на практике',
                  head: ['Флаг', 'Что делает', 'Когда нужен'],
                  rows: [
                    ['-upgrade', 'игнорирует lock и ставит максимально допустимые версии', 'плановое обновление провайдеров'],
                    ['-migrate-state', 'переносит state при смене backend или key', 'переезд с локального state в S3'],
                    ['-reconfigure', 'переинициализирует backend без миграции', 'сменили bucket, state уже лежит там'],
                    ['-backend-config=file.hcl', 'подставляет часть конфигурации backend', 'один код — много окружений'],
                    ['-get=false', 'не скачивать модули', 'модули уже в .terraform/modules'],
                  ],
                },
                {
                  type: 'note',
                  text: '`.terraform.lock.hcl` коммитят — он фиксирует версии и хеши для всей команды и CI. Каталог `.terraform/` не коммитят никогда. Если CI работает на linux_amd64, а разработчики на macOS, добавьте `terraform providers lock -platform=...`: иначе каждый init пересчитывает lock и в диффе появляется шум.',
                },
              ],
            },
            {
              id: 'tf-l2-s2',
              title: 'Цикл: init → plan → apply',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Жизненный цикл Terraform',
                  code: 'graph LR\n  Files["*.tf файлы"] --> Init["terraform init<br/>скачать провайдеры"]\n  Init --> Plan["terraform plan<br/>показать diff"]\n  Plan --> Apply["terraform apply<br/>применить"]\n  Apply --> State[("terraform.tfstate")]\n  State -.->|"сравнение"| Plan\n  State --> Destroy["terraform destroy<br/>удалить всё"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: '# 1. Инициализация — скачивает провайдеры, создаёт .terraform/\nterraform init\n\n# 2. План — что будет сделано (ничего не меняет)\nterraform plan\nterraform plan -out=tfplan          # сохранить план\nterraform plan -var="region=us-east-1"\n\n# 3. Применение\nterraform apply\nterraform apply tfplan              # применить сохранённый план\nterraform apply -auto-approve       # без подтверждения (для CI)\n\n# 4. Удаление всей инфраструктуры\nterraform destroy\n\n# Полезное\nterraform fmt                        # форматирование\nterraform validate                   # валидация синтаксиса\nterraform show                       # текущий state\nterraform output                     # outputs',
                },
                { type: 'note', text: 'Правило: перед apply всегда смотрите plan. Особенно на проде. plan показывает всё: + создать, ~ изменить, - удалить. Если plan неожиданно удаляет прод-БД — вы вовремя это увидите.' },
                {
                  type: 'p',
                  text: 'Под капотом `terraform plan` делает больше, чем «показывает diff»: обновляет представление о ресурсах (refresh), строит граф, вычисляет разницу между желаемым и фактическим и — при `-out` — сериализует результат в бинарный plan-файл вместе со снимком state и версиями Terraform и провайдеров. `terraform apply tfplan` применяет именно этот снимок, не пересчитывая план заново.',
                },
                {
                  type: 'code',
                  caption: 'План как артефакт',
                  lang: 'bash',
                  code: '# Сохранить и посмотреть\nterraform plan -out=tfplan\nterraform show tfplan                    # человекочитаемо\nterraform show -json tfplan > plan.json  # для policy-as-code и ревью\nterraform apply tfplan\n\n# Машинная проверка: есть ли замены или удаления stateful-ресурсов\nterraform show -json tfplan \\\n  | jq -r \'.resource_changes[]\n           | select(.change.actions | index("delete"))\n           | .address\'',
                },
                {
                  type: 'table',
                  caption: 'Что какая команда меняет',
                  head: ['Команда', 'Читает облако', 'Меняет инфраструктуру', 'Меняет state'],
                  rows: [
                    ['init', 'нет', 'нет', 'нет'],
                    ['plan', 'да (refresh)', 'нет', 'нет'],
                    ['apply', 'да (refresh)', 'да', 'да'],
                    ['plan -refresh-only', 'да', 'нет', 'да (обновляет снимок)'],
                    ['import', 'да', 'нет', 'да (добавляет ресурс)'],
                    ['state rm / state mv', 'нет', 'нет', 'да'],
                    ['destroy', 'да', 'да', 'да'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Сохранённый план привязан к версии Terraform, версиям провайдеров и снимку state. Если между plan и apply state изменился, `terraform apply tfplan` откажется работать («saved plan is stale») — это защита от применения устаревшего намерения. Поэтому в CI план и apply запускают на одном lock-файле и одном артефакте.',
                },
              ],
            },
            {
              id: 'tf-l2-s3',
              title: 'Проверь себя: команды',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие команды Terraform НЕ меняют реальную инфраструктуру?',
                options: [
                  { id: 'a', text: 'terraform plan' },
                  { id: 'b', text: 'terraform apply' },
                  { id: 'c', text: 'terraform validate' },
                  { id: 'd', text: 'terraform destroy' },
                ],
                correct: ['a', 'c'],
                explanation:
                  'plan только показывает, что будет сделано. validate проверяет синтаксис. apply и destroy реально меняют инфраструктуру (создают/удаляют).',
              },
            },
            {
              id: 'tf-l2-s4',
              title: 'Чтение вывода plan',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'terraform plan выводит diff в компактном виде. Символы слева от ресурса — это и есть «что произойдёт». Если не научиться их читать, plan превращается в «много текста».' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Символы plan',
                  code: '+  создать (ресурса ещё нет)\n~  изменить на месте (in-place update)\n-  удалить\n-/+ заменить (удалить и создать заново)\n<= прочитать (data source)\n\nИтог внизу:\nPlan: 3 to add, 1 to change, 2 to destroy.',
                },
                {
                  type: 'list',
                  items: [
                    '`+` — новый ресурс, безопасно',
                    '`~` — изменение на месте (например, тег), обычно безопасно',
                    '`-` — удаление, проверьте дважды',
                    '`-/+` — замена: удалить и создать. Опасно для stateful-ресурсов (RDS!)',
                    '`forces replacement` — пометка, что изменение требует пересоздания',
                  ],
                },
                { type: 'note', text: 'Если plan показывает замену (-/+) для БД — это красный флаг. Скорее всего, вы меняете immutable-поле (например, engine_version с major bump). Нужно делать через blue-green, а не через замену в лоб.' },
                {
                  type: 'p',
                  text: 'План читают сверху вниз: сначала блок refresh (что изменилось в реальности), затем по блоку на ресурс. Внутри блока важнее всего два места — действие в первой строке и пометка `(forces replacement)` у конкретного аргумента: она объясняет, почему in-place update невозможен и Terraform уходит в замену.',
                },
                {
                  type: 'code',
                  caption: 'План с объяснением причины замены',
                  lang: 'text',
                  code: '  ~ update in-place\n  ~ resource "aws_db_instance" "main" {\n      ~ engine_version = "15.4" -> "16.1" # forces replacement\n        id             = "app-prod"\n    }\n\n  -/+ destroy and then create replacement\n  -/+ resource "aws_instance" "web" {\n      ~ ami = "ami-0aaa" -> "ami-0bbb" # forces replacement\n      # (known after apply) ipv6_addresses\n    }\n\nPlan: 1 to add, 1 to change, 1 to destroy.',
                },
                {
                  type: 'table',
                  caption: 'Маркеры плана и их смысл',
                  head: ['Маркер', 'Действие', 'Чем опасно'],
                  rows: [
                    ['+', 'создание ресурса', 'дубликаты, если ресурс уже есть вне state'],
                    ['~', 'изменение на месте', 'обычно безопасно, но не всегда обратимо'],
                    ['-', 'удаление', 'потеря данных у stateful-ресурсов'],
                    ['-/+', 'замена: удалить и создать', 'простой и потеря данных (RDS, EBS)'],
                    ['+/-', 'замена: создать и удалить', 'двойное потребление квот (create_before_destroy)'],
                    ['<=', 'чтение data-источника', 'может упасть на правах даже при «пустом» плане'],
                    ['(known after apply)', 'значение появится после создания', 'ломает count/for_each, которым нужно известное значение'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Для CI полезен `terraform plan -detailed-exitcode`: 0 — изменений нет, 1 — ошибка, 2 — изменения есть. Для умных гейтов — `terraform show -json`: там `resource_changes[].change.actions` и `replace_paths`, по которым видно, какие именно аргументы вынуждают замену, без парсинга текста.',
                },
              ],
            },
            {
              id: 'tf-l2-s5',
              title: 'Проверь себя: символы plan',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В terraform plan ресурс помечен `-/+`. Что это значит?',
                options: [
                  { id: 'a', text: 'Ресурс будет создан' },
                  { id: 'b', text: 'Ресурс будет изменён на месте (in-place update)' },
                  { id: 'c', text: 'Ресурс будет удалён и создан заново (replace)' },
                  { id: 'd', text: 'Ресурс только для чтения' },
                ],
                correct: ['c'],
                explanation:
                  '`-/+` — replace: Terraform удалит старый ресурс и создаст новый (например, при смене immutable-поля). Для RDS/S3 с данными это критично — данные могут потеряться. Всегда читайте plan перед apply.',
              },
            },
            {
              id: 'tf-l2-s6',
              title: 'Практика в терминале: цикл init → validate → plan → apply',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'infra@cloud:~/envs/prod$',
                    task: 'Выполните полный цикл работы с Terraform: инициализируйте проект, проверьте валидность конфигурации, сохраните план в файл tfplan и примените этот сохранённый план.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Инициализируйте директорию Terraform и скачайте провайдеры',
                        acceptedPatterns: ['^terraform\\s+init$'],
                        output: 'Initializing the backend...\nInitializing provider plugins...\n- Installed hashicorp/aws v5.40.0\nTerraform has been successfully initialized!',
                      },
                      {
                        instruction: 'Шаг 2: Проверьте синтаксис и валидность конфигурации',
                        acceptedPatterns: ['^terraform\\s+validate$'],
                        output: 'Success! The configuration is valid.',
                      },
                      {
                        instruction: 'Шаг 3: Постройте план и сохраните его в файл tfplan (-out=tfplan)',
                        acceptedPatterns: ['^terraform\\s+plan\\s+-out=tfplan$'],
                        commonMistakes: [
                          {
                            pattern: '^terraform\\s+plan$',
                            output: 'Plan: 1 to add, 0 to change, 0 to destroy.\n(Подсказка: сохраните план в файл с помощью флага -out=tfplan)',
                          },
                        ],
                        output: 'Plan: 1 to add, 0 to change, 0 to destroy.\nSaved the plan to: tfplan',
                      },
                      {
                        instruction: 'Шаг 4: Примените сохранённый план tfplan',
                        acceptedPatterns: ['^terraform\\s+apply\\s+tfplan$'],
                        output: 'aws_s3_bucket.demo: Creating...\naws_s3_bucket.demo: Creation complete after 2s [id=my-terraform-demo-bucket-12345]\nApply complete! Resources: 1 added, 0 changed, 0 destroyed.',
                      },
                    ],
                    solution: 'terraform init\nterraform validate\nterraform plan -out=tfplan\nterraform apply tfplan',
                    hint: 'Последовательность: terraform init → terraform validate → terraform plan -out=tfplan → terraform apply tfplan.',
                  },
                },
                {
                  type: 'p',
                  text: 'В этом тренажёре важен не набор команд, а их порядок и смысл. `terraform init` создаёт рабочее окружение (провайдеры, backend, модули). `terraform validate` проверяет конфигурацию по схемам провайдеров: типы аргументов, имена, ссылки — без обращения к API облака. `terraform plan -out=tfplan` фиксирует намерение в файле. `terraform apply tfplan` применяет именно то, что было показано и отревьюено. Отдельно запомните: apply без сохранённого плана — это по сути второй запуск с новым refresh, поэтому в командах принято «plan → ревью → apply из файла».',
                },
                {
                  type: 'list',
                  items: [
                    'В выводе init проверьте «Terraform has been successfully initialized!» и версию установленного провайдера',
                    'В validate — «Success! The configuration is valid.»; предупреждения не валят команду, но их читают',
                    'В плане — итоговую строку «Plan: N to add, M to change, K to destroy» и отсутствие неожиданных `-/+`',
                    'В apply — «Apply complete! Resources: N added, M changed, K destroyed» и что state сохранён в backend',
                  ],
                },
                {
                  type: 'note',
                  text: 'Разница между «apply после свежего plan» и «apply сохранённого плана» принципиальна: во втором случае между ревью и применением нельзя подсунуть другие изменения. Поэтому в CI план сохраняют артефактом, а apply выполняется из него же — об этом подробнее в модуле про CI/CD.',
                },
              ],
            },
          ],
        },
        {
          id: 'tf-l3',
          title: 'State: что это и почему важен',
          minutes: 25,
          steps: [
            {
              id: 'tf-l3-s1',
              title: 'Что хранит state',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform хранит mapping «ресурс в конфиге ↔ реальный ресурс в облаке» в файле terraform.tfstate (JSON). Без state Terraform не знает, что уже создано, и пытается создать всё заново при каждом apply.' },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'terraform.tfstate — упрощённо',
                  code: '{\n  "version": 4,\n  "terraform_version": "1.9.0",\n  "resources": [\n    {\n      "type": "aws_s3_bucket",\n      "name": "demo",\n      "instances": [\n        {\n          "attributes": {\n            "id": "my-terraform-demo-bucket-12345",\n            "arn": "arn:aws:s3:::my-terraform-demo-bucket-12345",\n            "region": "eu-central-1"\n          }\n        }\n      ]\n    }\n  ]\n}',
                },
                { type: 'note', text: 'State — самое ценное и самое опасное в Terraform. Если потерять state, Terraform «забудет» все созданные ресурсы. Если state попадёт не туда — можно случайно удалить прод. Поэтому state хранят в remote backend (S3, GCS, Terraform Cloud), а не в репозитории.' },
                {
                  type: 'p',
                  text: 'State версии 4 — это не «кэш ресурсов», а реестр владения: он сопоставляет адрес в конфигурации (`aws_instance.web`) с идентификатором в облаке (`i-0abc...`) и хранит последние известные атрибуты. Верхний уровень: `version` (формат state), `terraform_version`, `serial` (номер ревизии, растёт при каждой записи), `lineage` (UUID происхождения файла), `outputs` и `resources`. Каждый ресурс содержит `mode` (managed/data), `type`, `name`, `provider` и массив `instances` — по одному на каждый `count.index` или `each.key`.',
                },
                {
                  type: 'code',
                  caption: 'Структура state v4 (сокращённо)',
                  lang: 'json',
                  code: '{\n  "version": 4,\n  "terraform_version": "1.9.5",\n  "serial": 42,\n  "lineage": "1f0c2b7a-5d3e-4a91-9c6f-2e8b1d4a77c1",\n  "outputs": { "vpc_id": { "value": "vpc-0f1", "type": "string" } },\n  "resources": [\n    {\n      "mode": "managed",\n      "type": "aws_subnet",\n      "name": "public",\n      "provider": "provider[\\"registry.terraform.io/hashicorp/aws\\"]",\n      "instances": [\n        {\n          "index_key": "eu-central-1a",\n          "schema_version": 1,\n          "attributes": { "id": "subnet-0a1", "cidr_block": "10.0.1.0/24" },\n          "sensitive_attributes": [],\n          "dependencies": ["aws_vpc.main"]\n        }\n      ]\n    }\n  ]\n}',
                },
                {
                  type: 'table',
                  caption: 'Что лежит в state и что будет при потере',
                  head: ['Поле', 'Смысл', 'Если потерять'],
                  rows: [
                    ['instances[].attributes', 'фактические атрибуты ресурса', 'Terraform не знает о владении и создаст дубликат'],
                    ['sensitive_attributes', 'пути к секретным полям (маскируются в выводе)', 'значения всё равно лежат в attributes открыто'],
                    ['dependencies', 'на кого ссылается ресурс', 'порядок destroy может стать неверным'],
                    ['serial', 'номер ревизии state', 'push отклоняется или перезаписывает свежие данные'],
                    ['lineage', 'UUID происхождения файла', 'push в чужой state блокируется проверкой'],
                    ['outputs', 'значения выходов, включая sensitive', 'модули теряют входные данные'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Отсюда практическое следствие: state дороже конфигурации. Конфиг восстанавливается из Git, state — только из бэкапа или через импорт. Именно поэтому state версионируют, шифруют и ограничивают к нему доступ, а руками не редактируют.',
                },
              ],
            },
            {
              id: 'tf-l3-s2',
              title: 'Проблемы локального state',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Файл локальный — у коллеги свой. Два человека применят — получат конфликт',
                    'Попадёт в Git — утечка секретов (в state есть пароли от RDS, токены)',
                    'Потеряется ноутбук — потерян state, инфраструктура «осиротела»',
                    'Нет блокировки — два apply одновременно сломают state',
                    'Нет истории — откатить state к предыдущей версии нельзя',
                  ],
                },
                { type: 'note', text: 'Решение — remote backend: state лежит в S3/GCS/Azure Blob с блокировкой (DynamoDB для AWS, встроенная для GCS/TFC). Это обязательная практика для команд. Соло-проект может жить и с локальным, но недолго.' },
                {
                  type: 'p',
                  text: 'Локальный state отказывает в трёх типовых сценариях. Первый — параллельная работа: файл у каждого свой, второй apply перезаписывает результат первого, а часть ресурсов остаётся вне управления. Второй — эфемерные раннеры CI: state исчезает вместе с контейнером. Третий — секреты: пароли RDS, приватные ключи и токены попадают в `attributes` открытым текстом.',
                },
                {
                  type: 'table',
                  caption: 'Риск → как проявляется → решение',
                  head: ['Риск', 'Как проявляется', 'Решение'],
                  rows: [
                    ['Одновременный apply', 'нет блокировки, последняя запись побеждает', 'remote backend с locking'],
                    ['Потеря файла', 'удалили каталог или раннер', 'версионирование объектов в S3/GCS'],
                    ['Утечка секретов', 'state попал в Git, пароли в attributes', 'шифрование SSE-KMS/CMEK, IAM, .gitignore'],
                    ['Устаревший state', 'применяли из другого каталога', 'один backend key на окружение, план в CI'],
                    ['Ручные правки', '«поправил JSON руками»', 'только terraform state mv/rm/import'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Минимальная гигиена локального state',
                  lang: 'bash',
                  code: '# Убедиться, что state и каталоги провайдеров не попадут в Git\ncat >> .gitignore <<\'EOF\'\n.terraform/\n*.tfstate\n*.tfstate.*\ncrash.log\nEOF\n\n# Проверить, что файл действительно игнорируется\ngit check-ignore -v terraform.tfstate\n\n# Понять, что реально лежит в state (без секретов в выводе)\nterraform state list',
                },
                {
                  type: 'note',
                  text: 'Локальный state допустим для одноразового учебного проекта. Как только в проекте появляется второй человек или CI, backend становится обязательным — не потому, что так принято, а потому, что локальный файл — это единственная копия без блокировки и без истории.',
                },
              ],
            },
            {
              id: 'tf-l3-s3',
              title: 'Проверь себя: state',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему terraform.tfstate нельзя коммитить в публичный Git-репозиторий?',
                options: [
                  { id: 'a', text: 'Он слишком большой' },
                  { id: 'b', text: 'В state могут быть секреты (пароли БД, токены), и его потеря/утечка опасна' },
                  { id: 'c', text: 'Git не поддерживает JSON' },
                  { id: 'd', text: 'Terraform не работает с закоммиченным state' },
                ],
                correct: ['b'],
                explanation:
                  'State содержит атрибуты всех ресурсов, включая чувствительные: пароли RDS, ключи, токены. Публичный state = утечка. Для команд — remote backend с шифрованием.',
              },
            },
            {
              id: 'tf-l3-s4',
              title: 'Что делать при потере state',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Потерять state — неприятно, но восстановимо. Terraform может «переимпортировать» существующие ресурсы из облака. Главное — не паниковать и не запускать `apply` на пустом state: это создаст дубликаты или, хуже, пересоздаст ресурсы.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Восстановление state',
                  code: '# 1. Если есть бэкап S3 (versioning) — достать предыдущую версию\naws s3api get-object --bucket my-tf-state --key prod/terraform.tfstate --version-id <id> terraform.tfstate\n\n# 2. Если бэкапа нет — переимпортировать ресурсы\nterraform import aws_s3_bucket.demo my-bucket-name\nterraform import aws_instance.web i-1234567890abcdef0\n\n# 3. Проверить plan — должен быть пустым (No changes)\nterraform plan',
                },
                {
                  type: 'list',
                  items: [
                    'S3 versioning — обязателен для state bucket: всегда есть предыдущая версия',
                    'DynamoDB lock — если «завис», force-unlock (только если уверены, что никто не работает)',
                    'Импорт ресурсов — ручная, но рабочая стратегия',
                    'После импорта — plan должен быть пустым, иначе конфиг расходится с реальностью',
                  ],
                },
                { type: 'note', text: 'Хорошая практика: перед каждым крупным apply — снять бэкап state (aws s3 cp s3://bucket/state ./backup.tfstate). S3 versioning даёт это бесплатно, но локальная копия спасает от «а вдруг в S3 что-то не так».' },
                {
                  type: 'p',
                  text: 'При инциденте с state действуют как при аварии, а не как при баге: сначала останавливают изменения. Заблокируйте пайплайны и запретите apply, найдите последнюю заведомо хорошую копию (S3 object versioning, бэкап в артефактах CI), сверьте `serial` и `lineage`, восстановите через `terraform state push`, затем выполните `plan` и убедитесь, что нет неожиданных `-/+`. Если копии нет вообще — инвентаризация облака и массовый импорт ресурсов.',
                },
                {
                  type: 'code',
                  caption: 'Полный цикл восстановления',
                  lang: 'bash',
                  code: '# 1. Снять текущий (битый) state и посмотреть историю версий в S3\nterraform state pull > broken.tfstate\naws s3api list-object-versions --bucket my-tf-state \\\n  --prefix prod/network/terraform.tfstate --query \'Versions[].VersionId\'\n\n# 2. Достать предыдущую версию\naws s3api get-object --bucket my-tf-state \\\n  --key prod/network/terraform.tfstate --version-id <vid> good.tfstate\n\n# 3. Вернуть в backend (Terraform проверит lineage и serial)\nterraform state push good.tfstate\n\n# 4. Проверить, что план пустой\nterraform plan -detailed-exitcode',
                },
                {
                  type: 'table',
                  caption: 'Симптом → причина → действие',
                  head: ['Симптом', 'Причина', 'Действие'],
                  rows: [
                    ['Error acquiring the state lock', 'lock не снят после падения CI', 'убедиться, что никто не работает, затем force-unlock'],
                    ['plan хочет создать существующее', 'state потерян или выбран чужой key', 'импорт ресурсов или state push правильной версии'],
                    ['push отклонён: lineage does not match', 'в backend лежит другой state', 'проверить key/workspace, осознанно использовать -force'],
                    ['план показывает массовые -/+', 'state не соответствует реальности', 'точечно state rm/import, а не apply «на удачу»'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Дешёвая страховка, которая спасает чаще всего: `terraform state pull > backup-$(date +%F).tfstate` перед крупным apply и включённое versioning на бакете state с lifecycle-политикой для noncurrent versions (например, 90 дней). Проверьте восстановление заранее — непроверенный бэкап не считается бэкапом.',
                },
              ],
            },
            {
              id: 'tf-l3-s5',
              title: 'Проверь себя: восстановление',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие способы восстановить state существуют?',
                options: [
                  { id: 'a', text: 'Достать предыдущую версию из S3 versioning' },
                  { id: 'b', text: 'Переимпортировать существующие ресурсы через terraform import' },
                  { id: 'c', text: 'Запустить terraform apply на пустом state — Terraform сам всё найдёт' },
                  { id: 'd', text: 'Использовать бэкап state, снятый перед apply' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'S3 versioning, ручной импорт и локальный бэкап — три рабочих способа. Запуск apply на пустом state (c) — худшее, что можно сделать: Terraform создаст дубликаты или пересоздаст ресурсы «с нуля», что может привести к потере данных.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m2 — HCL: язык Terraform
    // ─────────────────────────────────────────────
    {
      id: 'tf-m2',
      title: 'HCL: язык Terraform',
      lessons: [
        {
          id: 'tf-l4',
          title: 'Синтаксис HCL: блоки и аргументы',
          minutes: 30,
          steps: [
            {
              id: 'tf-l4-s1',
              title: 'Блоки и аргументы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'HCL (HashiCorp Configuration Language) — язык описания инфраструктуры. Состоит из блоков: resource "тип" "имя" { ... }, variable "имя" { ... }, output "имя" { ... }. Внутри блока — аргументы key = value.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Анатомия блока',
                  code: '#   блок     тип           имя       аргументы\n#     │        │             │           │\nresource "aws_instance" "web" {\n  ami           = "ami-12345"        # аргумент\n  instance_type = "t3.micro"\n\n  tags = {                            # вложенный блок\n    Name = "web-server"\n    Env  = "production"\n  }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'resource — что создать (EC2, S3, VPC, ...)',
                    'data — что прочитать (существующий VPC, AMI, ...)',
                    'variable — входной параметр',
                    'output — выходное значение',
                    'locals — вычисляемые значения',
                    'module — вызов модуля',
                    'provider — настройка провайдера',
                    'terraform — настройки самого Terraform (версия, backend)',
                  ],
                },
                { type: 'note', text: 'Отступы — 2 пробела, terraform fmt приведёт к стандарту. Не пишите ключи в camelCase: в HCL принят snake_case (instance_type, а не instanceType).' },
                {
                  type: 'p',
                  text: 'Файл HCL — это последовательность блоков; блок = тип + метки + тело в фигурных скобках. Внутри тела либо аргументы (`имя = выражение`), либо вложенные блоки. Строки поддерживают интерполяцию `${...}` и директивы `%{ for }` / `%{ if }`, heredoc `<<EOT` и `<<-EOT` (со снятием общего отступа), комментарии `#`, `//`, `/* */`. HCL допускает JSON-совместимый синтаксис с `:` вместо `=` — отсюда формат `.tf.json`.',
                },
                {
                  type: 'code',
                  caption: 'Выражения, heredoc, вложенные блоки',
                  lang: 'hcl',
                  code: '# user_data с heredoc: директива %{ for } разворачивается при plan\nresource "aws_instance" "web" {\n  ami           = data.aws_ami.ubuntu.id\n  instance_type = var.env == "prod" ? "m5.large" : "t3.micro"\n\n  user_data = <<-EOT\n    #!/bin/bash\n    %{ for host in var.backends ~}\n    echo "${host}:${var.port}" >> /etc/app/backends\n    %{ endfor ~}\n  EOT\n\n  root_block_device {\n    volume_size = 20\n    volume_type = "gp3"\n  }\n\n  tags = { Name = "${var.project}-${var.env}" }\n}',
                },
                {
                  type: 'table',
                  caption: 'Элементы языка',
                  head: ['Элемент', 'Пример', 'Замечание'],
                  rows: [
                    ['Блок', 'resource "aws_s3_bucket" "logs" { }', 'тип + метки в кавычках'],
                    ['Аргумент', 'bucket = "app-logs"', '`:` тоже допустим (JSON-стиль)'],
                    ['Выражение', '"${var.env}-logs", length(var.subnets)', 'функции, операторы, ссылки'],
                    ['Heredoc', '<<-EOT ... EOT', 'дефис снимает общий отступ'],
                    ['Вложенный блок', 'lifecycle { }', 'структура, а не map'],
                    ['Комментарий', '#, //, /* */', 'первые два — до конца строки'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не путайте блок и map: `tags = { Name = "x" }` — это аргумент со значением-объектом, а `lifecycle { ... }` — вложенный блок, у которого свой набор допустимых аргументов. Ошибка «Unsupported block type» обычно означает, что вы написали блок там, где провайдер ждёт map, или наоборот.',
                },
              ],
            },
            {
              id: 'tf-l4-s2',
              title: 'Провайдеры и версии',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Несколько провайдеров в одном проекте',
                  code: 'terraform {\n  required_version = ">= 1.6.0"      # версия Terraform\n\n  required_providers {\n    aws = {\n      source  = "hashicorp/aws"\n      version = "~> 5.0"              # >= 5.0, < 6.0\n    }\n    kubernetes = {\n      source  = "hashicorp/kubernetes"\n      version = "~> 2.30"\n    }\n    random = {\n      source  = "hashicorp/random"\n      version = "~> 3.6"\n    }\n  }\n}\n\nprovider "aws" {\n  region = var.aws_region\n}',
                },
                {
                  type: 'table',
                  caption: 'Операторы версий',
                  head: ['Оператор', 'Смысл', 'Пример'],
                  rows: [
                    ['= 5.0.0', 'Точно эта версия', 'Жёстко, редко'],
                    ['~> 5.0', '>= 5.0, < 6.0', 'Стандарт для мажорных'],
                    ['~> 5.0.1', '>= 5.0.1, < 5.1.0', 'Более узкий диапазон'],
                    ['>= 5.0', 'Любая от 5.0', 'Опасно — мажорные ломают'],
                  ],
                },
                { type: 'note', text: 'Правило: `~>` (pessimistic constraint) — стандарт. Фиксируйте мажорную версию. Иначе через полгода `terraform init` скачает 6.0, и конфиг сломается. Плюс — lock-файл `.terraform.lock.hcl` фиксирует точные версии для команды.' },
                {
                  type: 'p',
                  text: 'Провайдер адресуется как `[hostname/]namespace/type` — по умолчанию `registry.terraform.io/hashicorp/aws`. `terraform providers` показывает дерево провайдеров конфигурации, `terraform providers schema -json` — полную схему аргументов. В закрытых контурах используют `provider_installation` с `filesystem_mirror` или `network_mirror`, а для локальной разработки провайдера — `dev_overrides`.',
                },
                {
                  type: 'code',
                  caption: 'Aliases: один провайдер, два региона, передача в модуль',
                  lang: 'hcl',
                  code: 'provider "aws" {\n  region = "eu-central-1"\n}\n\nprovider "aws" {\n  alias  = "us"\n  region = "us-east-1"\n}\n\n# Ресурс в другом регионе\nresource "aws_s3_bucket" "replica" {\n  provider = aws.us\n  bucket   = "app-replica-us"\n}\n\n# Модуль получает явные конфигурации провайдера\nmodule "dns" {\n  source    = "./modules/dns"\n  providers = { aws = aws.us }\n}',
                },
                {
                  type: 'table',
                  caption: 'Операторы версий: как читать ~>',
                  head: ['Ограничение', 'Диапазон', 'Комментарий'],
                  rows: [
                    ['= 5.31.0', 'ровно 5.31.0', 'жёсткий пин, редкий случай'],
                    ['~> 5.0', '>= 5.0.0, < 6.0.0', 'фиксирует мажор — стандарт'],
                    ['~> 5.31', '>= 5.31.0, < 6.0.0', 'свободен только мажор'],
                    ['~> 5.31.0', '>= 5.31.0, < 5.32.0', 'фиксирует минор внутри мажора'],
                    ['>= 5.0, < 5.40', 'любая 5.x до 5.40', 'когда нужен конкретный потолок'],
                    ['!= 5.20.0', 'все, кроме 5.20.0', 'обход известного бага'],
                  ],
                },
                {
                  type: 'note',
                  text: '`required_version` ограничивает ядро Terraform, `required_providers` — провайдеры, а `.terraform.lock.hcl` фиксирует фактические версии. Мажорное обновление провайдера — это отдельная задача с прогоном `plan` по всем окружениям, а не побочный эффект `init`.',
                },
              ],
            },
            {
              id: 'tf-l4-s3',
              title: 'Проверь себя: версии',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что означает версия провайдера `~> 5.0`?',
                options: [
                  { id: 'a', text: 'Ровно 5.0' },
                  { id: 'b', text: 'Любая версия от 5.0 и выше, без ограничений' },
                  { id: 'c', text: 'От 5.0 до 6.0 (не включая 6.0)' },
                  { id: 'd', text: 'Только последняя' },
                ],
                correct: ['c'],
                explanation:
                  '`~> 5.0` — pessimistic constraint: разрешает патчи и минорные обновления (5.1, 5.2, 5.9), но не 6.0. Защищает от ломающих мажорных изменений.',
              },
            },
            {
              id: 'tf-l4-s4',
              title: 'Типы данных в HCL',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'HCL — типизированный язык. Каждый аргумент имеет тип: примитивный (string, number, bool), коллекция (list, set, map) или структурный (object, tuple). Понимание типов критично: 80% ошибок Terraform — «не тот тип в переменной».' },
                {
                  type: 'table',
                  caption: 'Типы HCL',
                  head: ['Тип', 'Пример', 'Где используется'],
                  rows: [
                    ['string', '"t3.micro", "eu-central-1"', 'AMI ID, регион, имена'],
                    ['number', '3, 1.5, 8080', 'count, порты, размеры дисков'],
                    ['bool', 'true / false', 'флаги (encrypted, enabled)'],
                    ['list(T)', '["a", "b", "c"]', 'список подсетей, портов'],
                    ['set(T)', '["a", "b"] (уникальные)', 'for_each с уникальными ключами'],
                    ['map(T)', '{a = 1, b = 2}', 'теги, переменные окружения'],
                    ['object({...})', '{name = string, port = number}', 'сложные конфиги'],
                    ['tuple([...])', '[string, number, bool]', 'фиксированная структура'],
                  ],
                },
                { type: 'note', text: 'Правило: в variable всегда указывайте type. Без него Terraform принимает any, и вы получаете странные ошибки в рантайме (number как string). На собеседовании junior: «чем list отличается от set?» — list упорядочен, set уникален и неупорядочен.' },
                {
                  type: 'p',
                  text: 'Terraform конвертирует типы автоматически только в «безопасную» сторону: string с числом внутри → number, number → string, bool → string; коллекции конвертируются, если совместим тип элементов. Поэтому `type = map(string)` падает на `{ port = 8080 }` не всегда, а `type = number` тихо превращает `"8080"` в число — и обратно уже не так очевидно. Числа в HCL — float64, поэтому длинные ID из API храните строками.',
                },
                {
                  type: 'code',
                  caption: 'optional(), nullable и валидация типа',
                  lang: 'hcl',
                  code: 'variable "service" {\n  type = object({\n    name        = string\n    port        = number\n    replicas    = optional(number, 2)\n    healthcheck = optional(bool, true)\n    tags        = optional(map(string), {})\n  })\n\n  nullable = false\n\n  validation {\n    condition     = var.service.port > 0 && var.service.port < 65536\n    error_message = "port должен быть в диапазоне 1..65535"\n  }\n}\n\n# Литералы\na = ["a", "b"]          # list(string)\nb = toset(["a", "a"])   # set(string) -> {"a"}\nc = { x = 1, y = 2 }    # map(number)\nd = [1, "a", true]      # tuple([number, string, bool])',
                },
                {
                  type: 'table',
                  caption: 'Типы HCL и их поведение',
                  head: ['Тип', 'Литерал', 'Особенность'],
                  rows: [
                    ['string', '"eu-central-1"', 'интерполяция, любые текстовые API-значения'],
                    ['number', '3, 1.5', 'float64; большие ID — только строкой'],
                    ['bool', 'true', 'частая ловушка: "false" как строка'],
                    ['list', '["a", "b"]', 'упорядоченный, доступ по индексу'],
                    ['set', 'toset([...])', 'уникальный, неупорядоченный, без индексов'],
                    ['tuple', '[1, "a"]', 'фиксированная длина и типы позиций'],
                    ['map', '{ a = 1 }', 'одинаковый тип значений, ключи-строки'],
                    ['object', '{ name = "x", port = 80 }', 'разные типы, фиксированный набор атрибутов'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило, которое экономит часы: если значение приходит из API и по смыслу это идентификатор (ARN, id, CIDR), объявляйте его строкой. Если значение — счётчик или размер, используйте number, но приводите явно (`tonumber`, `tostring`) на границе модуля, а не внутри ресурсов.',
                },
              ],
            },
            {
              id: 'tf-l4-s5',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип HCL и его пример',
                pairs: [
                  { left: 'string', right: '"eu-central-1"' },
                  { left: 'number', right: '3 (порты, count, размер)' },
                  { left: 'bool', right: 'true (флаг encrypted)' },
                  { left: 'map(string)', right: '{Name = "web", Env = "prod"} (теги)' },
                ],
                explanation:
                  'string — строка, number — число, bool — флаг, map — словарь (например, теги). list и set — коллекции; object — сложная структура. Указывайте type в variable — это ловит ошибки до apply.',
              },
            },
          ],
        },
        {
          id: 'tf-l5',
          title: 'Переменные, outputs, locals',
          minutes: 30,
          steps: [
            {
              id: 'tf-l5-s1',
              title: 'Input-переменные',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'variables.tf',
                  code: 'variable "aws_region" {\n  description = "Регион AWS"\n  type        = string\n  default     = "eu-central-1"\n}\n\nvariable "instance_count" {\n  description = "Сколько EC2 создать"\n  type        = number\n  default     = 2\n  validation {\n    condition     = var.instance_count > 0 && var.instance_count < 10\n    error_message = "instance_count должен быть от 1 до 9"\n  }\n}\n\nvariable "db_password" {\n  type      = string\n  sensitive = true        # не выводить в логах и плане\n}',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Как передать значения',
                  code: '# 1. Через -var в командной строке\nterraform apply -var="aws_region=us-east-1"\n\n# 2. Через файл terraform.tfvars (автоподхват)\n#    terraform.tfvars:\n#    aws_region = "us-east-1"\n\n# 3. Через -var-file\nterraform apply -var-file="prod.tfvars"\n\n# 4. Через переменные окружения (TF_VAR_*)\nexport TF_VAR_aws_region=us-east-1',
                },
                { type: 'note', text: 'Чувствительные переменные помечайте `sensitive = true` — Terraform не будет выводить их в plan/log. Но в state они всё равно попадут (state нужно шифровать через remote backend).' },
                {
                  type: 'p',
                  text: 'У `variable` не только `type` и `default`: есть `validation` (условие и сообщение), `nullable` (может ли быть `null`), `sensitive` и `ephemeral` (с Terraform 1.10 — значение не сохраняется в state и plan). Валидация проверяется при plan, до обращения к облаку, и это самый дешёвый способ поймать опечатку: неверный CIDR, перевёрнутый диапазон портов, опечатку в имени окружения.',
                },
                {
                  type: 'code',
                  caption: 'Валидация и ephemeral-переменная',
                  lang: 'hcl',
                  code: 'variable "environment" {\n  type = string\n\n  validation {\n    condition     = contains(["dev", "staging", "prod"], var.environment)\n    error_message = "environment: допустимо dev | staging | prod"\n  }\n}\n\nvariable "vpc_cidr" {\n  type = string\n\n  validation {\n    condition     = can(cidrsubnet(var.vpc_cidr, 8, 0))\n    error_message = "vpc_cidr должен быть валидным CIDR, например 10.0.0.0/16"\n  }\n}\n\n# 1.10+: секрет не попадает в state и в plan\nvariable "db_password" {\n  type      = string\n  sensitive = true\n  ephemeral = true\n}',
                },
                {
                  type: 'table',
                  caption: 'Все атрибуты variable',
                  head: ['Атрибут', 'Назначение', 'Тонкость'],
                  rows: [
                    ['type', 'тип и правила конверсии', 'без type переменная получает any'],
                    ['default', 'значение по умолчанию', 'делает переменную необязательной'],
                    ['description', 'документация', 'попадает в terraform-docs'],
                    ['sensitive', 'маскировка в plan/apply', 'не убирает значение из state'],
                    ['nullable', 'можно ли передать null', 'по умолчанию true'],
                    ['validation', 'правило проверки', 'не заменяет plan против облака'],
                    ['ephemeral', 'не пишется в state и план', '1.10+, только для write-only аргументов'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Не давайте `default` критичным параметрам вроде региона или имени проекта: забытый `-var-file` тогда не даёт ошибку, а молча применяет инфраструктуру не туда. Хороший стиль — default только там, где значение действительно универсально (таймауты, размеры), а обязательные параметры пусть падают с «No value for required variable».',
                },
              ],
            },
            {
              id: 'tf-l5-s2',
              title: 'Outputs и locals',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'outputs.tf',
                  code: 'output "web_public_ip" {\n  description = "Публичный IP веб-сервера"\n  value       = aws_instance.web.public_ip\n}\n\noutput "db_endpoint" {\n  value     = aws_db_instance.main.endpoint\n  sensitive = true\n}',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'locals.tf',
                  code: 'locals {\n  common_tags = {\n    Project   = "myapp"\n    ManagedBy = "terraform"\n    Owner     = "platform-team"\n  }\n\n  env_suffix = var.environment == "prod" ? "" : "-${var.environment}"\n}\n\n# Использование\nresource "aws_instance" "web" {\n  tags = merge(local.common_tags, {\n    Name = "web${local.env_suffix}"\n  })\n}',
                },
                {
                  type: 'list',
                  items: [
                    'variable — входной параметр, меняется между окружениями',
                    'output — выходное значение, «результат» apply',
                    'locals — вычисляемые значения внутри модуля (не передаются извне)',
                    'locals не путать с variable: locals = «внутренние вычисления», variable = «входной API»',
                  ],
                },
                {
                  type: 'p',
                  text: 'Output — это публичный интерфейс модуля, локальная переменная — внутренняя деталь реализации. В корневом модуле outputs нужны человеку и CI (`terraform output -json`, `-raw`), в дочернем — вызывающему коду. Важное свойство: `sensitive` наследуется. Если output собран из sensitive-значения, он тоже sensitive, и снять это можно только явно через `nonsensitive()`. С Terraform 1.2 у ресурсов, а с 1.3 у output появились `precondition` и `postcondition` — проверку, которая валит apply с понятным сообщением.',
                },
                {
                  type: 'code',
                  caption: 'locals как вычислительный слой и output с precondition',
                  lang: 'hcl',
                  code: 'locals {\n  # индекс подсетей по AZ: { "eu-central-1a" = "subnet-1", ... }\n  subnets_by_az = { for s in aws_subnet.public : s.availability_zone => s.id }\n\n  common_tags = merge(\n    { Project = var.project, ManagedBy = "terraform" },\n    var.extra_tags,\n  )\n\n  is_prod = var.environment == "prod"\n}\n\noutput "db_endpoint" {\n  value     = aws_db_instance.main.endpoint\n  sensitive = true\n\n  precondition {\n    condition     = aws_db_instance.main.multi_az == local.is_prod\n    error_message = "в prod RDS должен быть multi_az = true"\n  }\n}',
                },
                {
                  type: 'table',
                  caption: 'variable vs local vs output',
                  head: ['Сущность', 'Откуда значение', 'Кто видит', 'Меняется извне'],
                  rows: [
                    ['variable', 'CLI, tfvars, TF_VAR_*', 'только текущий модуль', 'да'],
                    ['local', 'выражение внутри конфигурации', 'только текущий модуль', 'нет'],
                    ['output (root)', 'атрибуты ресурсов, locals', 'CLI, CI, скрипты', 'нет'],
                    ['output (module)', 'атрибуты ресурсов, locals', 'вызывающий модуль', 'нет'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Outputs — контракт: переименование ломает всех вызывающих, поэтому в модулях их меняют через deprecation-период. Для скриптов используйте `terraform output -raw name`, чтобы не парсить кавычки JSON. `nonsensitive()` снимает маскировку, и с этого момента значение может попасть в логи CI — применяйте только к осознанно неопасным данным.',
                },
              ],
            },
            {
              id: 'tf-l5-s3',
              title: 'Проверь себя: назначение',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте блок и его назначение',
                pairs: [
                  { left: 'variable', right: 'Входной параметр, меняется между окружениями' },
                  { left: 'output', right: 'Выходное значение после apply' },
                  { left: 'locals', right: 'Вычисляемое значение внутри модуля' },
                  { left: 'resource', right: 'Ресурс, который нужно создать' },
                ],
                explanation:
                  'variable — API модуля. output — результат. locals — внутренние вычисления. resource — то, ради чего всё. Понимание разницы — базовый навык Terraform.',
              },
            },
            {
              id: 'tf-l5-s4',
              title: 'Приоритет переменных и tfvars',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Значения переменных могут приходить из пяти источников, и у них есть строгий приоритет. Если не знать порядок, легко «потерять» переменную: задали в tfvars, а оно перебилось env-переменной.' },
                {
                  type: 'table',
                  caption: 'Приоритет (от низшего к высшему)',
                  head: ['Источник', 'Пример', 'Приоритет'],
                  rows: [
                    ['default в variable', 'default = "eu-central-1"', '1 (низший)'],
                    ['terraform.tfvars', 'aws_region = "us-east-1"', '2'],
                    ['*.auto.tfvars', 'prod.auto.tfvars', '3'],
                    ['-var-file', 'terraform apply -var-file=prod.tfvars', '4'],
                    ['-var', 'terraform apply -var="aws_region=us-west-2"', '5'],
                    ['TF_VAR_* env', 'export TF_VAR_aws_region=ap-south-1', '6 (высший)'],
                  ],
                },
                { type: 'note', text: 'Правило: в CI используйте env-переменные (TF_VAR_*) — они перебивают всё и удобны для секретов. Локально — terraform.tfvars. Не смешивайте: если в tfvars одно, а в env другое — победит env, и вы потратите час на отладку.' },
                {
                  type: 'p',
                  text: 'Порядок источников значений переменных строгий и почти всегда вызывает удивление. От низшего к высшему: переменные окружения `TF_VAR_*` → `terraform.tfvars` → `terraform.tfvars.json` → файлы `*.auto.tfvars` и `*.auto.tfvars.json` в лексикографическом порядке → флаги `-var-file` и `-var` в том порядке, в котором они указаны в командной строке. Если после всего этого значения нет и нет `default`, Terraform спросит интерактивно — а в CI просто упадёт.',
                },
                {
                  type: 'table',
                  caption: 'Приоритет источников (1 — самый низкий)',
                  head: ['#', 'Источник', 'Пример', 'Удобно для'],
                  rows: [
                    ['1', 'переменные окружения', 'TF_VAR_region=eu-central-1', 'CI, секреты'],
                    ['2', 'terraform.tfvars', 'region = "eu-central-1"', 'локальные значения по умолчанию'],
                    ['3', 'terraform.tfvars.json', '{ "region": "eu-central-1" }', 'генерация из кода/CI'],
                    ['4', '*.auto.tfvars (по алфавиту)', 'prod.auto.tfvars', 'автоподхват без флагов'],
                    ['5', '-var-file', 'terraform plan -var-file=prod.tfvars', 'явный выбор окружения'],
                    ['6', '-var', 'terraform plan -var=region=us-east-1', 'разовый override, последний побеждает'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Конфликт источников и как его поймать',
                  lang: 'bash',
                  code: '# В terraform.tfvars стоит region = "eu-central-1",\n# но окружение перебивает всё:\nexport TF_VAR_region=us-east-1\nterraform plan\n# План будет для us-east-1 — легко не заметить\n\n# Явно проверить, какое значение видит Terraform:\nterraform console\n> var.region\n\n# Порядок -var-file важен, побеждает последний:\nterraform plan -var-file=base.tfvars -var-file=prod.tfvars\n\n# Глобальные доп. флаги для всех plan/apply:\nexport TF_CLI_ARGS_plan="-lock-timeout=5m"',
                },
                {
                  type: 'note',
                  text: 'В CI не смешивайте источники: либо всё через `TF_VAR_*` для секретов и `-var-file` для конфигурации окружения, либо только `-var-file`. Имя файла `prod.auto.tfvars` подхватится само — это удобно и опасно одновременно: локальный файл может незаметно перебить CI. Секреты держите вне `*.auto.tfvars`, потому что эти файлы обычно коммитятся.',
                },
              ],
            },
            {
              id: 'tf-l5-s5',
              title: 'Проверь себя: приоритет',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В variable "region" default = "eu-central-1". В terraform.tfvars region = "us-east-1". В env TF_VAR_region = "ap-south-1". Какое значение будет использовано?',
                options: [
                  { id: 'a', text: 'eu-central-1 (default)' },
                  { id: 'b', text: 'us-east-1 (tfvars)' },
                  { id: 'c', text: 'ap-south-1 (env TF_VAR_region)' },
                  { id: 'd', text: 'Ошибка — нельзя задавать в трёх местах' },
                ],
                correct: ['c'],
                explanation:
                  'Приоритет: default < terraform.tfvars < -var-file < -var < TF_VAR_*. Переменная окружения перебивает всё. Это удобно для CI, но коварно локально: забыли unset — и «почему не моё значение?».',
              },
            },
          ],
        },
        {
          id: 'tf-l6',
          title: 'Функции и итерация: for_each и count',
          minutes: 35,
          steps: [
            {
              id: 'tf-l6-s1',
              title: 'Встроенные функции',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Полезные функции',
                  code: '# Строки\nupper("hello")                    # HELLO\nlower("HELLO")                    # hello\nformat("web-%s", "prod")          # web-prod\njoin(",", ["a", "b", "c"])        # a,b,c\nreplace("a-b-c", "-", "_")        # a_b_c\n\n# Коллекции\nmerge({a=1}, {b=2})               # {a=1, b=2}\nconcat([1,2], [3,4])              # [1,2,3,4]\ncontains(["a","b"], "a")          # true\nlookup({a=1}, "a", 0)             # 1\nlength([1,2,3])                   # 3\n\n# Файлы\nfile("${path.module}/init.sh")\nfilebase64("cert.pem")\n\n# Условия\nvar.env == "prod" ? "m5.large" : "t3.micro"\ncoalesce(null, "", "default")     # "default"\ntry(var.maybe, "fallback")',
                },
                { type: 'note', text: 'Функции вызываются в выражениях: `ami = data.aws_ami.ubuntu.id`, `name = "web-${var.env}"`. Terraform 1.9+ имеет `terraform console` — REPL для проверки выражений.' },
                {
                  type: 'p',
                  text: 'Функции в Terraform — часть языка выражений: строковые, коллекционные, кодирование/декодирование, файловые, даты, хеши и криптография, сетевые (`cidrsubnet`, `cidrnetmask`). Пользовательских функций в самом HCL нет (с 1.8 появились provider-defined-функции вида `provider::aws::arn_parse`). Детерминизм важен: `uuid()`, `timestamp()`, `bcrypt()` дают новое значение на каждом запуске и превращают plan в вечный diff.',
                },
                {
                  type: 'code',
                  caption: 'Выражения, которые нужны каждый день',
                  lang: 'hcl',
                  code: '# for-выражение с фильтром и префиксом\npublic_ids = [for s in aws_subnet.public : s.id if s.map_public_ip_on_launch]\n\n# splat: все ARN вложенной структуры\nbucket_arns = aws_s3_bucket.logs[*].arn\n\n# безопасное чтение: не падать, если карты нет\nowner = try(var.labels["owner"], "platform-team")\nsize  = can(regex("^t3\\\\.", var.instance_type)) ? "burst" : "fixed"\n\n# объединение словарей и значений по умолчанию\nsettings = merge({ timeout = 30, retries = 3 }, var.settings)\n\n# список списков -> плоский список; уникальные значения\nazs = distinct(flatten([for s in aws_subnet.public : [s.availability_zone]]))\n\n# собрать map из двух списков\nby_name = zipmap(var.names, var.ids)',
                },
                {
                  type: 'table',
                  caption: 'Часто нужные функции и их подводные камни',
                  head: ['Функция', 'Что делает', 'Подвох'],
                  rows: [
                    ['try / can', 'безопасно вычисляет выражение', 'скрывает реальные ошибки конфига'],
                    ['merge', 'сливает map, правый побеждает', 'не сливает вложенные map рекурсивно'],
                    ['lookup', 'значение по ключу с дефолтом', 'падает, если map = null'],
                    ['one', 'единственный элемент списка или null', 'null при 0 или >1 элементе'],
                    ['jsonencode', 'HCL-объект → JSON-строка', 'порядок ключей стабилен, но diff шумный'],
                    ['templatefile', 'рендер файла с переменными', 'файл должен быть в репозитории при plan'],
                    ['file / filebase64', 'читает файл с диска', 'ломает plan в CI без нужного файла'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверяйте выражения в `terraform console` — он видит переменные из tfvars и позволяет итерировать быстро, без apply. Сложные выражения выносите в `locals` с осмысленными именами: это и документация, и способ получить понятную ошибку вместо простыни из вложенных скобок.',
                },
              ],
            },
            {
              id: 'tf-l6-s2',
              title: 'count vs for_each',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'count и for_each: сколько ресурсов и как их адресовать',
                  code: 'graph LR\n  Cnt["count = 3"] --> R1["aws_instance.web[0]"]\n  Cnt --> R2["aws_instance.web[1]"]\n  Cnt --> R3["aws_instance.web[2]"]\n  FE["for_each = tomap({a=1,b=2})"] --> F1["aws_instance.web[\\"a\\"]"]\n  FE --> F2["aws_instance.web[\\"b\\"]"]',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'count — по числу',
                  code: 'resource "aws_instance" "web" {\n  count         = 3\n  ami           = "ami-12345"\n  instance_type = "t3.micro"\n  tags = {\n    Name = "web-${count.index}"\n  }\n}\n\n# Адресация: aws_instance.web[0], aws_instance.web[1], ...',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'for_each — по ключам (лучше для реальных конфигов)',
                  code: 'resource "aws_instance" "web" {\n  for_each      = toset(["api", "worker", "cron"])\n  ami           = "ami-12345"\n  instance_type = "t3.micro"\n  tags = {\n    Name = "web-${each.key}"\n  }\n}\n\n# Адресация: aws_instance.web["api"], aws_instance.web["worker"]',
                },
                { type: 'note', text: 'Правило: count удобен для однородных ресурсов, for_each — когда нужно адресовать по имени. С count удаление среднего элемента сдвигает индексы и пересоздаёт всё после него. С for_each — удаляется только этот ключ. Для прода — почти всегда for_each.' },
                {
                  type: 'p',
                  text: '`count` и `for_each` — мета-аргументы: они работают на `resource`, `data` и `module`. `count` принимает число и даёт `count.index`; `for_each` принимает map или set строк и даёт `each.key` / `each.value`. Оба требуют значения, известного на этапе plan, поэтому `count = length(data.aws_instances.x.ids)` с неизвестным на plan значением — ошибка. Дешёвый паттерн включения ресурса: `count = var.enabled ? 1 : 0` и `one(aws_instance.web[*].id)` для доступа к единственному экземпляру.',
                },
                {
                  type: 'table',
                  caption: 'count vs for_each',
                  head: ['Свойство', 'count', 'for_each'],
                  rows: [
                    ['Адресация', 'aws_instance.web[0]', 'aws_instance.web["api"]'],
                    ['Удаление среднего элемента', 'сдвиг индексов, пересоздание последующих', 'удаляется только этот ключ'],
                    ['Вставка в середину', 'пересоздание хвоста', 'добавляется один инстанс'],
                    ['Источник данных', 'число', 'map или set(string)'],
                    ['Читаемость плана', 'индексы без смысла', 'ключи с именами сервисов'],
                    ['Подходит для', 'одинаковые копии, toggle 0/1', 'разные сущности одного типа'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'count: toggle и обращение через one()',
                  lang: 'hcl',
                  code: 'resource "aws_cloudwatch_log_group" "debug" {\n  count             = var.debug_logs ? 1 : 0\n  name              = "/app/${var.env}/debug"\n  retention_in_days = 7\n}\n\n# Один элемент или null — без индексов и падений\noutput "debug_log_group" {\n  value = one(aws_cloudwatch_log_group.debug[*].name)\n}\n\n# count на модуле: три одинаковых окружения-клона\nmodule "sandbox" {\n  count  = 3\n  source = "./modules/env"\n  name   = "sandbox-${count.index}"\n}',
                },
                {
                  type: 'note',
                  text: 'Переход между `count` и `for_each` — это миграция адресов, а не рефакторинг кода: без `terraform state mv` или `moved`-блока Terraform увидит «удалить одно, создать другое». Планируйте такие переходы отдельным PR, где plan не содержит ни одного `-/+`.',
                },
              ],
            },
            {
              id: 'tf-l6-s3',
              title: 'Проверь себя: count',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт при count = 3, если удалить средний элемент списка (индекс 1)?',
                options: [
                  { id: 'a', text: 'Ничего' },
                  { id: 'b', text: 'Terraform пересоздаст ресурс с индексом 1 и, возможно, сдвинет индексы' },
                  { id: 'c', text: 'Все ресурсы удалятся' },
                  { id: 'd', text: 'Terraform применит for_each автоматически' },
                ],
                correct: ['b'],
                explanation:
                  'С count адресация по индексам. Удаление среднего сдвигает индексы — Terraform пересоздаст ресурсы. С for_each такого нет: удаляется только конкретный ключ. Поэтому for_each предпочтительнее.',
              },
            },
            {
              id: 'tf-l6-s4',
              title: 'for_each с объектами',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'for_each работает не только с set, но и с map объектов. Это открывает «инфраструктуру как данные»: конфиг в одном месте, ресурсы — генерируются. Классика: 5 окружений × 3 сервиса = 15 ресурсов — одним блоком.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'for_each с map(object)',
                  code: 'variable "services" {\n  type = map(object({\n    port  = number\n    cpu   = number\n  }))\n  default = {\n    api    = { port = 8000, cpu = 256 }\n    worker = { port = 0,    cpu = 512 }\n    cron   = { port = 0,    cpu = 128 }\n  }\n}\n\nresource "aws_ecs_task_definition" "svc" {\n  for_each = var.services\n\n  family = each.key\n  cpu    = each.value.cpu\n  memory = 512\n  container_definitions = jsonencode([{\n    name  = each.key\n    image = "myapp/${each.key}:latest"\n    portMappings = each.value.port > 0 ? [{\n      containerPort = each.value.port\n    }] : []\n  }])\n}',
                },
                {
                  type: 'list',
                  items: [
                    'for_each = var.services — по ключам map (api, worker, cron)',
                    'each.key — имя сервиса, each.value — объект {port, cpu}',
                    'jsonencode — сериализует HCL-объект в JSON (для ECS)',
                    'Условие `each.value.port > 0` — у worker/cron нет портов',
                    'Один блок — 3 ресурса, при добавлении 4-го сервиса — просто дописать в map',
                  ],
                },
                { type: 'note', text: 'Это главный паттерн «инфраструктура как данные». Вместо 15 почти одинаковых resource-блоков — один с for_each. Когда сервисов станет 50 — не будете копипастить 50 раз. На собеседовании senior DevOps спросят именно это.' },
                {
                  type: 'p',
                  text: '`for_each` по `map(object)` превращает конфигурацию в данные: ключ становится адресом инстанса, значение — его полным описанием. Изменение одного ключа даёт точечный diff, удаление ключа — destroy конкретного ресурса. Внутри блока удобно сливать дефолты: `merge(local.defaults, each.value)`. Для повторяющихся вложенных блоков (правила security group, переменные окружения, statements в IAM) используйте `dynamic` с `iterator` — но помните, что dynamic нельзя применять к мета-аргументам и что статический анализ видит такие блоки хуже.',
                },
                {
                  type: 'code',
                  caption: 'for_each по объектам + dynamic-блок',
                  lang: 'hcl',
                  code: 'variable "services" {\n  type = map(object({\n    port    = number\n    cpu     = number\n    public  = optional(bool, false)\n    cidrs   = optional(list(string), [])\n  }))\n}\n\nlocals {\n  defaults = { cpu = 256, public = false, cidrs = [] }\n}\n\nresource "aws_security_group" "svc" {\n  for_each = var.services\n  name     = "${var.env}-${each.key}"\n\n  dynamic "ingress" {\n    for_each = each.value.cidrs\n    iterator = cidr\n\n    content {\n      from_port   = each.value.port\n      to_port     = each.value.port\n      protocol    = "tcp"\n      cidr_blocks = [cidr.value]\n    }\n  }\n\n  tags = { Service = each.key, CPU = tostring(merge(local.defaults, each.value).cpu) }\n}',
                },
                {
                  type: 'table',
                  caption: 'Когда dynamic-блок оправдан',
                  head: ['Случай', 'Решение', 'Почему'],
                  rows: [
                    ['Правила SG из списка CIDR', 'dynamic ingress', 'количество правил задаётся данными'],
                    ['Env-переменные контейнера', 'dynamic environment', 'иначе десятки однотипных строк'],
                    ['IAM statements', 'dynamic statement', 'политики собираются из каталога'],
                    ['Два-три статичных блока', 'обычные блоки', 'dynamic ухудшает чтение и линт'],
                    ['Мета-аргументы (count/lifecycle)', 'нельзя dynamic', 'это аргументы, а не вложенные блоки'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Главная цена динамических блоков — непрозрачность: `terraform plan` показывает итог, но ревьюер не видит в коде, какие именно правила будут созданы. Правило: dynamic — для данных переменной длины, статические блоки — для всего, что известно заранее.',
                },
              ],
            },
            {
              id: 'tf-l6-s5',
              title: 'Проверь себя: for_each',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Почему for_each предпочтительнее count в продакшене?',
                options: [
                  { id: 'a', text: 'Удаление ресурса не сдвигает индексы остальных' },
                  { id: 'b', text: 'Адресация по имени (each.key) читаемее, чем [0], [1]' },
                  { id: 'c', text: 'for_each всегда быстрее count' },
                  { id: 'd', text: 'Работает с map(object) — можно описать 20 сервисов одним блоком' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'for_each стабильнее при удалении (a), читаемее (b), поддерживает сложные структуры (d). Скорость (c) — миф: они сопоставимы, выбор про стабильность и читаемость.',
              },
            },
          ],
        },
        {
          id: 'tf-l7',
          title: 'Зависимости и lifecycle',
          minutes: 30,
          steps: [
            {
              id: 'tf-l7-s1',
              title: 'Неявные зависимости',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform сам строит граф зависимостей. Если один ресурс ссылается на атрибут другого, между ними неявная зависимость: EC2 не создастся раньше security group.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Неявная зависимость',
                  code: 'resource "aws_security_group" "web" {\n  name = "web-sg"\n  # ...\n}\n\nresource "aws_instance" "web" {\n  ami             = "ami-12345"\n  instance_type   = "t3.micro"\n  security_groups = [aws_security_group.web.id]   # ← неявная зависимость\n}',
                },
                { type: 'note', text: 'Terraform создаст security group → потом EC2. При destroy — наоборот: EC2 → security group. Граф автоматический, ничего указывать не нужно.' },
                {
                  type: 'p',
                  text: 'Ребро графа появляется в момент ссылки на атрибут другого объекта: `aws_subnet.public.id` создаёт зависимость EC2 от подсети. Ссылка может быть неочевидной — внутри строки (`"${aws_vpc.main.id}"`), в `user_data`, в `locals`, в `output`. Зависимости проходят сквозь переменные и locals транзитивно, поэтому «я же не ссылался» обычно означает «ссылался глубоко в locals». Явный `depends_on` нужен только там, где зависимость существует в реальности, но не выражается через атрибуты.',
                },
                {
                  type: 'code',
                  caption: 'Три формы неявной зависимости',
                  lang: 'hcl',
                  code: '# 1. Прямая ссылка на атрибут\nresource "aws_instance" "app" {\n  subnet_id = aws_subnet.public.id\n}\n\n# 2. Ссылка через local (зависимость сохраняется)\nlocals {\n  user_data = templatefile("${path.module}/init.sh.tpl", {\n    db = aws_db_instance.main.address\n  })\n}\nresource "aws_instance" "web" {\n  user_data = local.user_data\n}\n\n# 3. Зависимость через модуль\nmodule "eks" {\n  source     = "terraform-aws-modules/eks/aws"\n  subnet_ids = module.vpc.private_subnets\n}',
                },
                {
                  type: 'table',
                  caption: 'Ссылка → сила зависимости',
                  head: ['Ссылка', 'Что создаёт', 'Когда использовать'],
                  rows: [
                    ['aws_sg.web.id', 'зависимость от конкретного атрибута', 'обычный случай'],
                    ['aws_sg.web (в depends_on)', 'зависимость от всего ресурса', 'только когда атрибут не нужен'],
                    ['local.x', 'транзитивную зависимость', 'вычисляемые значения'],
                    ['module.m.out', 'зависимость от модуля целиком', 'межмодульные связи'],
                    ['var.x', 'ничего (значение известно до apply)', 'параметризация'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Terraform применяет независимые ресурсы параллельно; по умолчанию до 10 операций одновременно (`-parallelism=N`). Если кажется, что порядок «не тот», сначала смотрите `terraform graph`, а не добавляйте `depends_on`: лишние рёбра удлиняют apply и скрывают настоящую причину.',
                },
              ],
            },
            {
              id: 'tf-l7-s2',
              title: 'depends_on и lifecycle',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Явная зависимость',
                  code: 'resource "aws_instance" "web" {\n  ami           = "ami-12345"\n  instance_type = "t3.micro"\n\n  depends_on = [aws_iam_role_policy.web]   # явная зависимость\n}',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'lifecycle',
                  code: 'resource "aws_instance" "web" {\n  ami           = "ami-12345"\n  instance_type = "t3.micro"\n\n  lifecycle {\n    create_before_destroy = true     # создать новый, потом удалить старый\n    prevent_destroy       = true     # запрет на удаление (для прод-БД)\n    ignore_changes        = [tags]   # игнорировать изменения тегов (управляются извне)\n  }\n}',
                },
                {
                  type: 'table',
                  caption: 'Что делает lifecycle',
                  head: ['Параметр', 'Когда использовать'],
                  rows: [
                    ['create_before_destroy', 'Zero-downtime замена: новый ресурс создаётся до удаления старого'],
                    ['prevent_destroy', 'Защита прод-БД, бакетов: terraform destroy упадёт'],
                    ['ignore_changes', 'Ресурс меняется извне (теги, автоконфиг) — не трогать'],
                    ['replace_triggered_by', 'Пересоздать ресурс при изменении другого'],
                  ],
                },
                { type: 'note', text: 'prevent_destroy — обязательная страховка для прод-БД. Без неё `terraform destroy` снесёт всё, включая базу с данными. Ставьте на RDS, S3, любые stateful-ресурсы.' },
                {
                  type: 'p',
                  text: '`lifecycle` управляет тем, как Terraform обращается с ресурсом во время изменений. `create_before_destroy` даёт blue-green замену (но требует неконфликтующих имён — используйте `name_prefix`, а не `name`). `prevent_destroy` запрещает удаление и роняет plan, если удаление в плане есть. `ignore_changes` игнорирует изменения конкретных атрибутов, `replace_triggered_by` (1.2+) запускает замену при изменении другого ресурса, а `precondition`/`postcondition` проверяют инварианты до и после создания.',
                },
                {
                  type: 'code',
                  caption: 'lifecycle в одном ресурсе',
                  lang: 'hcl',
                  code: 'resource "aws_launch_template" "app" {\n  name_prefix   = "${var.env}-app-"\n  image_id      = data.aws_ami.ubuntu.id\n  instance_type = var.instance_type\n\n  lifecycle {\n    create_before_destroy = true\n    prevent_destroy       = var.environment == "prod"\n    ignore_changes        = [tags["LastModifiedBy"]]\n    replace_triggered_by  = [aws_launch_template.app.latest_version]\n  }\n\n  precondition {\n    condition     = can(regex("^t3\\\\.", var.instance_type))\n    error_message = "допустимы только инстансы семейства t3"\n  }\n\n  postcondition {\n    condition     = self.latest_version >= 1\n    error_message = "launch template не создал версию"\n  }\n}',
                },
                {
                  type: 'table',
                  caption: 'Параметры lifecycle: что делает и чем опасен',
                  head: ['Параметр', 'Поведение', 'Подвох'],
                  rows: [
                    ['create_before_destroy', 'сначала создать новую копию, потом удалить старую', 'конфликт уникальных имён, всплеск квот'],
                    ['prevent_destroy', 'план с удалением падает', 'не защищает от state rm и внешнего удаления'],
                    ['ignore_changes', 'не считать изменения атрибута дрейфом', 'маскирует реальные изменения, особенно в security-полях'],
                    ['replace_triggered_by', 'замена при изменении другой сущности', 'цепные замены, если связь широкая'],
                    ['precondition', 'проверка до создания', 'падает plan, ничего не меняя'],
                    ['postcondition', 'проверка после создания', 'ресурс уже создан и попал в state'],
                  ],
                },
                {
                  type: 'note',
                  text: '`depends_on` и `lifecycle` решают разные задачи: первое — порядок, второе — стратегия изменений. Если ресурс создаётся раньше нужного, это `depends_on` или отсутствующая ссылка. Если ресурс пересоздаётся с простоем — это `create_before_destroy`. Если Terraform хочет снести прод-базу — это `prevent_destroy` и осознанная политика.',
                },
              ],
            },
            {
              id: 'tf-l7-s3',
              title: 'Проверь себя: lifecycle',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие параметры lifecycle полезны для продакшена?',
                options: [
                  { id: 'a', text: 'prevent_destroy = true для RDS' },
                  { id: 'b', text: 'create_before_destroy = true для EC2 без простоя' },
                  { id: 'c', text: 'ignore_changes = all для всего' },
                  { id: 'd', text: 'ignore_changes = [tags] для ресурсов с внешним тегированием' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'prevent_destroy защищает БД. create_before_destroy даёт zero-downtime. ignore_changes для конкретных полей — когда их меняет кто-то извне. ignore_changes = all на всё — антипаттерн: Terraform перестанет управлять ресурсом вообще.',
              },
            },
            {
              id: 'tf-l7-s4',
              title: 'Граф зависимостей: как Terraform планирует',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform строит направленный ациклический граф (DAG) из всех ресурсов и их зависимостей. Порядок apply — топологическая сортировка графа. Понимание этого объясняет, почему «не создаётся ресурс» или «почему порядок не тот».' },
                {
                  type: 'mermaid',
                  caption: 'Граф: VPC → Subnet → EC2 → EIP',
                  code: 'graph LR\n  VPC["aws_vpc"] --> Sub["aws_subnet"]\n  Sub --> EC2["aws_instance"]\n  EC2 --> EIP["aws_eip"]\n  SG["aws_security_group"] --> EC2\n  IAM["aws_iam_role"] --> EC2',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Посмотреть граф',
                  code: '# Текстовый граф зависимостей\nterraform graph | dot -Tsvg > graph.svg\n\n# В плане видно порядок\nterraform plan\n# aws_vpc.main will be created\n# aws_subnet.public will be created\n#   (because aws_vpc.main is not yet created)',
                },
                {
                  type: 'list',
                  items: [
                    'DAG — направленный ациклический граф: циклов быть не может',
                    'Порядок — топологическая сортировка, параллельно где возможно',
                    'Неявная зависимость (ссылка на атрибут) — приоритетный способ',
                    'depends_on — когда ссылки на атрибут нет (например, IAM policy применяется раньше EC2)',
                    'Циклы в графе — ошибка Terraform: A зависит от B, B от A',
                  ],
                },
                { type: 'note', text: 'Если Terraform падает с «Cycle: aws_x depends on aws_y» — где-то кольцевая зависимость. Лечится выносом общего атрибута в locals или пересмотром архитектуры.' },
                {
                  type: 'p',
                  text: 'Планировщик работает в два прохода по одному и тому же графу. На plan Terraform обходит узлы в топологическом порядке, вычисляет diff и помечает значения, которые станут известны только после apply (`(known after apply)`). На apply обход повторяется, но независимые узлы выполняются параллельно. Неизвестность распространяется: если атрибут зависит от создаваемого ресурса, всё, что от него зависит, тоже неизвестно — и аргументы, требующие известного значения на plan (count, for_each, provider alias в module), упадут.',
                },
                {
                  type: 'code',
                  caption: 'Смотреть граф глазами',
                  lang: 'bash',
                  code: '# Граф плана (не apply) в формате DOT\nterraform graph -type=plan | dot -Tsvg > plan-graph.svg\n\n# Только рёбра и узлы без картинки — быстрый текстовый просмотр\nterraform graph | grep -E \'\\->|\\[\' | head -40\n\n# Отладка порядка: выполнять по одному узлу\nterraform apply -parallelism=1\n\n# Понять, что именно неизвестно на plan\nterraform plan -json | jq -r \'select(.type=="planned_change") | .change.resource.addr\'',
                },
                {
                  type: 'table',
                  caption: 'Узлы и рёбра графа',
                  head: ['Элемент', 'Пример', 'Следствие'],
                  rows: [
                    ['provider', 'provider[registry.terraform.io/hashicorp/aws]', 'инициализируется до ресурсов'],
                    ['resource', 'aws_subnet.public[0]', 'инстанс на каждый count/for_each'],
                    ['data', 'data.aws_ami.ubuntu', 'читается во время plan'],
                    ['output', 'output.vpc_id', 'зависит от ресурсов, не влияет на порядок apply'],
                    ['ребро', 'EC2 → subnet', 'направление: зависимый ждёт зависимость'],
                  ],
                },
                {
                  type: 'note',
                  text: 'При ошибке цикла Terraform перечисляет ресурсы в кольце — этого достаточно, чтобы найти причину без graph. Типовые кольца: две security group, ссылающиеся друг на друга (лечится отдельными ресурсами правил), IAM-роль и политика, которую она же создаёт, взаимные ссылки между модулями. Разрывают кольцо вынесением общего значения в `locals` или в отдельный ресурс-посредник.',
                },
              ],
            },
            {
              id: 'tf-l7-s5',
              title: 'Проверь себя: зависимости',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Когда нужен явный depends_on, если Terraform строит граф автоматически?',
                options: [
                  { id: 'a', text: 'Всегда, для надёжности' },
                  { id: 'b', text: 'Когда нет ссылки на атрибут, но порядок важен (например, IAM policy до EC2)' },
                  { id: 'c', text: 'Никогда, это устаревшая практика' },
                  { id: 'd', text: 'Только для ресурсов с count = 0' },
                ],
                correct: ['b'],
                explanation:
                  'depends_on нужен, когда ссылки на атрибут нет, но порядок критичен. Например, IAM policy должна быть навешана до старта EC2. В остальных случаях — неявные зависимости через атрибуты читаемее и точнее.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m3 — State: backend и workspaces
    // ─────────────────────────────────────────────
    {
      id: 'tf-m3',
      title: 'State: remote backend и workspaces',
      lessons: [
        {
          id: 'tf-l8',
          title: 'Remote backend: S3, GCS, Azure',
          minutes: 30,
          steps: [
            {
              id: 'tf-l8-s1',
              title: 'Зачем remote backend',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Локальный state vs remote backend',
                  code: 'graph LR\n  subgraph Local["Локальный state"]\n    D1["Ноутбук A"] --> FS1[("tfstate")]\n    D2["Ноутбук B"] --> FS2[("tfstate")]\n    FS1 -.->|"конфликт"| FS2\n  end\n  subgraph Remote["Remote backend"]\n    D3["Ноутбук A"] --> S3[("S3 + DynamoDB<br/>lock")]\n    D4["Ноутбук B"] --> S3\n  end',
                },
                {
                  type: 'list',
                  items: [
                    'Один источник правды для всей команды',
                    'Блокировка: одновременно apply может только один',
                    'Шифрование at-rest (S3 SSE, GCS encryption)',
                    'Версионирование: можно откатить state к предыдущей версии',
                    'Аудит: кто и когда менял state (CloudTrail, access logs)',
                  ],
                },
                { type: 'note', text: 'Terraform Cloud и Terraform Enterprise — managed backend от HashiCorp: state, блокировки, планирование, UI. Альтернатива — self-hosted: S3 + DynamoDB (AWS), GCS (GCP), Azure Blob + Lease.' },
                {
                  type: 'p',
                  text: 'Backend отвечает за четыре вещи: где хранится state, как он блокируется, как устроены workspaces и где выполняются операции (локально или на стороне сервиса, как в Terraform Cloud). Важное ограничение: в блоке `backend` нельзя использовать переменные — только литералы и частичная конфигурация через `-backend-config`. Поэтому разные окружения различают либо разными backend-файлами, либо одним файлом с пустыми полями и подстановкой на init.',
                },
                {
                  type: 'table',
                  caption: 'Сравнение backend',
                  head: ['Backend', 'Где state', 'Блокировка', 'Когда выбирать'],
                  rows: [
                    ['s3', 'S3-бакет + ключ', 'DynamoDB или lockfile (1.10+)', 'AWS, дефолт для большинства'],
                    ['gcs', 'GCS-бакет + prefix', 'встроенная (generation)', 'GCP'],
                    ['azurerm', 'Blob-контейнер', 'lease на blob', 'Azure'],
                    ['remote / cloud', 'Terraform Cloud', 'встроенная', 'нужен UI, политики, VCS-runs'],
                    ['kubernetes', 'Secret в кластере', 'через аннотации Secret', 'кластер как единственное хранилище'],
                    ['local', 'файл на диске', 'нет', 'только учебный проект'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Частичная конфигурация: один код — разные окружения',
                  lang: 'hcl',
                  code: '# backend.tf — без значений\nterraform {\n  backend "s3" {}\n}\n\n# envs/prod/backend.hcl\n# bucket         = "my-tf-state"\n# key            = "prod/network/terraform.tfstate"\n# region         = "eu-central-1"\n# use_lockfile   = true\n# encrypt        = true\n\n# Миграция и переключение\n// terraform init -backend-config=envs/prod/backend.hcl -migrate-state\n// terraform init -backend-config=envs/dev/backend.hcl -reconfigure',
                },
                {
                  type: 'note',
                  text: '`-backend-config` на init не сохраняется в конфигурации: каждый последующий init должен получать те же значения, иначе Terraform увидит «смену backend» и потребует `-migrate-state` или `-reconfigure`. В CI это самая частая причина сообщения «Error: Backend initialization required».',
                },
              ],
            },
            {
              id: 'tf-l8-s2',
              title: 'Настройка S3 + DynamoDB',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: '1. Создать bucket и таблицу (один раз)',
                  code: '# S3 bucket с версионированием\naws s3api create-bucket \\\n  --bucket my-tf-state-bucket \\\n  --region eu-central-1 \\\n  --create-bucket-configuration LocationConstraint=eu-central-1\n\naws s3api put-bucket-versioning \\\n  --bucket my-tf-state-bucket \\\n  --versioning-configuration Status=Enabled\n\n# DynamoDB для блокировок\naws dynamodb create-table \\\n  --table-name terraform-locks \\\n  --attribute-definitions AttributeName=LockID,AttributeType=S \\\n  --key-schema AttributeName=LockID,KeyType=HASH \\\n  --billing-mode PAY_PER_REQUEST',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: '2. backend.tf',
                  code: 'terraform {\n  backend "s3" {\n    bucket         = "my-tf-state-bucket"\n    key            = "prod/network/terraform.tfstate"\n    region         = "eu-central-1"\n    dynamodb_table = "terraform-locks"\n    encrypt        = true\n  }\n}',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: '3. Миграция локального state в S3',
                  code: '# Если уже есть локальный terraform.tfstate\nterraform init -migrate-state\n# Terraform спросит: скопировать state в S3? — yes',
                },
                { type: 'note', text: 'Один bucket, много key — стандарт. `key = "prod/network/terraform.tfstate"`, `key = "prod/app/terraform.tfstate"` и т.д. Разные команды/окружения — разные key, но общий bucket. Так удобнее управлять версиями и бэкапами.' },
                {
                  type: 'p',
                  text: 'К бакету state предъявляют те же требования, что к прод-базе: versioning (иначе нельзя откатить испорченный state), шифрование (SSE-KMS), запрет публичного доступа, bucket policy с отказом на незашифрованный транспорт, lifecycle для noncurrent versions. С Terraform 1.10 S3-backend умеет блокировку без DynamoDB — `use_lockfile = true` пишет рядом объект `.tflock` через условную запись; `dynamodb_table` при этом считается устаревшим.',
                },
                {
                  type: 'code',
                  caption: 'Полный backend для S3',
                  lang: 'hcl',
                  code: 'terraform {\n  backend "s3" {\n    bucket       = "my-tf-state"\n    key          = "prod/network/terraform.tfstate"\n    region       = "eu-central-1"\n    encrypt      = true\n    kms_key_id   = "arn:aws:kms:eu-central-1:123456789:key/abc-123"\n\n    # нативная блокировка через .tflock (Terraform 1.10+)\n    use_lockfile = true\n\n    # префикс для workspaces: env:/<workspace>/prod/network/...\n    workspace_key_prefix = "env"\n\n    # несколько аккаунтов\n    assume_role {\n      role_arn = "arn:aws:iam::999999999:role/TerraformStateAccess"\n    }\n  }\n}',
                },
                {
                  type: 'table',
                  caption: 'Параметры S3 backend',
                  head: ['Параметр', 'Зачем', 'Тонкость'],
                  rows: [
                    ['bucket / key', 'адрес state', 'один key на окружение и слой'],
                    ['encrypt + kms_key_id', 'шифрование at-rest', 'без KMS-политики CI не прочитает state'],
                    ['use_lockfile', 'блокировка без DynamoDB', '1.10+, объект .tflock в том же бакете'],
                    ['dynamodb_table', 'классическая блокировка', 'устаревает, миграция на lockfile'],
                    ['workspace_key_prefix', 'изоляция workspaces', 'по умолчанию env:'],
                    ['assume_role', 'доступ в другой аккаунт', 'нужен sts:AssumeRole в trust policy'],
                    ['skip_* флаги', 'не-AWS S3 (MinIO и др.)', 'не отключайте проверки в AWS'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Bootstrap-проблема: бакет для state нельзя создать тем же state, который в нём будет лежать. Решение — отдельный каталог `bootstrap/` с локальным state, применяемый один раз вручную (его state коммитить нельзя, но и терять нельзя). Дальше все окружения подключаются к готовому бакету.',
                },
              ],
            },
            {
              id: 'tf-l8-s3',
              title: 'Проверь себя: DynamoDB',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в AWS-backend нужна DynamoDB-таблица?',
                options: [
                  { id: 'a', text: 'Хранит копию state' },
                  { id: 'b', text: 'Обеспечивает блокировку: одновременно apply может только один' },
                  { id: 'c', text: 'Ускоряет plan' },
                  { id: 'd', text: 'Шифрует state' },
                ],
                correct: ['b'],
                explanation:
                  'DynamoDB — distributed lock. Один процесс берёт lock, остальные ждут. Это защита от гонок: два apply одновременно могут сломать state и создать дубликаты ресурсов. State хранится в S3, lock — в DynamoDB.',
              },
            },
            {
              id: 'tf-l8-s4',
              title: 'Другие backend: GCS, Azure, TFC',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'S3 + DynamoDB — самый популярный, но не единственный. В GCP и Azure блокировка встроена в backend, а Terraform Cloud даёт managed state с UI и планированием.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'GCS backend (GCP)',
                  code: 'terraform {\n  backend "gcs" {\n    bucket = "my-tf-state"\n    prefix = "prod/network"\n  }\n}',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'azurerm backend (Azure)',
                  code: 'terraform {\n  backend "azurerm" {\n    resource_group_name  = "tfstate-rg"\n    storage_account_name = "tfstateprod"\n    container_name       = "tfstate"\n    key                  = "prod.network.tfstate"\n  }\n}',
                },
                {
                  type: 'table',
                  caption: 'Сравнение backend',
                  head: ['Backend', 'Блокировка', 'Managed?', 'Когда'],
                  rows: [
                    ['s3 + dynamodb', 'Через DynamoDB', 'Self-hosted', 'AWS-стек'],
                    ['gcs', 'Встроенная', 'Self-hosted', 'GCP-стек'],
                    ['azurerm', 'Blob lease', 'Self-hosted', 'Azure-стек'],
                    ['remote (Terraform Cloud)', 'Встроенная', 'Managed', 'Хотите UI и audit'],
                    ['local', 'Нет', 'Локально', 'Соло-проект (не прод)'],
                  ],
                },
                { type: 'note', text: 'Terraform Cloud (TFC) — платный managed backend. Даёт UI, audit log, policy-as-code (Sentinel), планирование на стороне TFC. Для маленькой команды без своего AWS — удобнее, чем строить S3+DynamoDB руками.' },
                {
                  type: 'p',
                  text: 'У каждого облака блокировка устроена по-своему: GCS использует условные записи по generation объекта, Azure — lease на blob, Kubernetes — аннотации Secret. Terraform Cloud/HCP Terraform идёт дальше: state, очередь запусков, политики, приватный реестр модулей, run tasks и UI. Для TFC используется блок `cloud` (блок `remote` — legacy), а адресация workspaces идёт по имени или тегам проекта.',
                },
                {
                  type: 'table',
                  caption: 'Backend: блокировка и особенности',
                  head: ['Backend', 'Блокировка', 'Шифрование', 'Особенность'],
                  rows: [
                    ['gcs', 'generation объекта', 'CMEK в GCS', 'prefix вместо key'],
                    ['azurerm', 'lease на blob', 'SSE в Storage', 'use_azuread_auth вместо ключей'],
                    ['kubernetes', 'аннотации Secret', 'etcd-шифрование кластера', 'нужен доступ к namespace'],
                    ['cloud (TFC)', 'на стороне сервиса', 'managed', 'runs по VCS, policy sets'],
                    ['s3', 'lockfile или DynamoDB', 'SSE-KMS', 'самый распространённый'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Terraform Cloud и GCS',
                  lang: 'hcl',
                  code: '# Terraform Cloud / HCP Terraform\nterraform {\n  cloud {\n    organization = "my-org"\n    workspaces {\n      name = "network-prod"\n    }\n  }\n}\n\n# GCS: блокировка встроена, отдельная таблица не нужна\nterraform {\n  backend "gcs" {\n    bucket = "my-tf-state"\n    prefix = "prod/network"\n  }\n}',
                },
                {
                  type: 'note',
                  text: 'В CI доступ к TFC идёт токеном: `TF_TOKEN_app_terraform_io` (для Terraform Cloud) или `terraform login` интерактивно. Токен — это доступ ко всем state организации, поэтому его хранят в секретах с ограниченным scope и не переиспользуют между командами.',
                },
              ],
            },
            {
              id: 'tf-l8-s5',
              title: 'Проверь себя: backend',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте backend и его особенность',
                pairs: [
                  { left: 's3 + dynamodb', right: 'State в S3, блокировка через DynamoDB' },
                  { left: 'gcs', right: 'State в GCS, блокировка встроенная' },
                  { left: 'azurerm', right: 'State в Azure Blob, блокировка через lease' },
                  { left: 'remote (Terraform Cloud)', right: 'Managed: UI, audit, policy-as-code' },
                ],
                explanation:
                  'S3/DynamoDB — AWS-классика. GCS — GCP. azurerm — Azure. remote (TFC) — managed, для тех, кто не хочет строить backend руками. Все дают блокировку, кроме local.',
              },
            },
          ],
        },
        {
          id: 'tf-l9',
          title: 'Блокировки и параллельная работа',
          minutes: 25,
          steps: [
            {
              id: 'tf-l9-s1',
              title: 'State locking',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Пока один процесс применяет изменения, второй не может взять блокировку. Terraform выдаст ошибку «Error acquiring the state lock» и будет ждать или упадёт. Это защита от race condition.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Как выглядит lock',
                  code: '# Один разработчик уже делает apply\nterraform apply\n\n# Второй разработчик:\nterraform apply\n# Error: Error acquiring the state lock\n# Lock Info:\n#   ID:        1234-5678-...\n#   Path:      prod/network/terraform.tfstate\n#   Operation: OperationTypeApply\n#   Who:       anna@laptop\n#   Created:   2025-01-15 14:23:11',
                },
                { type: 'note', text: 'Блокировка автоматическая при apply, destroy, plan (если plan с -lock=true). Если план падает и lock остаётся «висящим» — force-unlock. Но только если уверены, что никто не работает параллельно.' },
                {
                  type: 'p',
                  text: 'Блокировка — это запись в backend с уникальным ID и информацией о том, кто её держит: операция, версия Terraform, время создания, иногда hostname и пользователь. Terraform захватывает её перед любым чтением-записью (apply, destroy, plan — тоже, если не указано `-lock=false`), периодически продлевает и снимает в конце. Второй процесс ждёт в пределах `-lock-timeout` и затем падает с «Error acquiring the state lock».',
                },
                {
                  type: 'table',
                  caption: 'Механизмы блокировки по backend',
                  head: ['Backend', 'Механизм', 'Время жизни'],
                  rows: [
                    ['s3 + DynamoDB', 'элемент в таблице locks', 'пока жив процесс, продлевается'],
                    ['s3 + use_lockfile', 'объект .tflock рядом со state', 'пока жив процесс'],
                    ['gcs', 'метаданные объекта state', 'пока жив процесс'],
                    ['azurerm', 'lease на blob', 'продлевается автоматически'],
                    ['local', 'lock-файл рядом с state', 'пока жив процесс'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Блокировка в работе',
                  lang: 'bash',
                  code: '# Второй процесс ждёт до 5 минут вместо мгновенного падения\nterraform apply -lock-timeout=5m\n\n# Читать state без блокировки (риск: попасть в момент записи)\nterraform plan -lock=false\n\n# Кто держит блокировку (S3 + DynamoDB)\naws dynamodb get-item --table-name terraform-locks \\\n  --key \'{"LockID":{"S":"my-tf-state/prod/network/terraform.tfstate"}}\'\n\n# Посмотреть актуальный state без записи\nterraform state pull | jq \'.serial, .lineage\'',
                },
                {
                  type: 'note',
                  text: 'Блокировка защищает от одновременной записи в один state, но не от логических ошибок: два разных key для одного окружения прекрасно применятся параллельно и создадут дубли. Блокировка также не заменяет CI-concurrency — она лишь последняя линия обороны.',
                },
              ],
            },
            {
              id: 'tf-l9-s2',
              title: 'force-unlock и риски',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Force-unlock',
                  code: '# Если Terraform упал (например, Ctrl+C) и lock остался\nterraform force-unlock 1234-5678-...\n\n# ID берётся из ошибки «Error acquiring the state lock»\n# Или из DynamoDB:\naws dynamodb scan --table-name terraform-locks',
                },
                {
                  type: 'list',
                  items: [
                    'force-unlock — только если уверены, что параллельного apply нет',
                    'Если коллега сейчас делает apply — force-unlock приведёт к race condition',
                    'После force-unlock проверьте state: terraform plan должен быть пустым',
                    'Лучше — подождать: lock автоматически освободится через 10–15 мин после падения процесса',
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Terraform выдал state lock error — что делать?» — «Проверить, не работает ли кто-то параллельно (в Slack/CI). Если нет — force-unlock. Если да — подождать». Не «force-unlock сразу».' },
                {
                  type: 'p',
                  text: 'Зависший lock почти всегда означает не «Terraform сломался», а «процесс умер, не сняв блокировку»: отменённый CI-джоб, обрыв сети, OOM-killer. Порядок действий обратный интуиции: сначала выяснить, жив ли владелец (история запусков CI, Slack, время создания lock, hostname в сообщении), и только потом снимать. Ошибка здесь стоит дорого — два параллельных apply дают конфликтующие записи state и ресурсы-сироты.',
                },
                {
                  type: 'code',
                  caption: 'Диагностика и снятие блокировки',
                  lang: 'bash',
                  code: '# 1. Что говорит ошибка\n# Error: Error acquiring the state lock\n# Lock Info:\n#   ID:        8f3c1d2e-...\n#   Operation: OperationTypeApply\n#   Who:       runner@ci-7f9\n#   Created:   2025-11-30 10:14:02 +0000 UTC\n\n# 2. Жив ли CI-джоб?\ngh run list --workflow=terraform.yml --limit 5\n\n# 3. Проверить элемент блокировки в DynamoDB\naws dynamodb scan --table-name terraform-locks \\\n  --query \'Items[].{id:LockID.S,info:Info.S}\'\n\n# 4. Только если владелец мёртв\nterraform force-unlock 8f3c1d2e-...\n\n# 5. Убедиться, что state цел\nterraform plan -lock-timeout=1m',
                },
                {
                  type: 'list',
                  items: [
                    'Убедитесь, что нет живого apply: CI, локальные запуски коллег, cron-джобы',
                    'Сравните время создания lock со временем последнего запуска пайплайна',
                    'После снятия обязательно проверьте plan: не появилось ли дублей и `-/+`',
                    'Если сомневаетесь — сначала `terraform state pull` и сохраните копию state',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не автоматизируйте force-unlock «по таймауту» в CI: блокировка может быть живой, а таймаут — просто долгим apply на RDS. Правильнее увеличить таймаут джобы, использовать `-lock-timeout` и разбирать каждый случай как инцидент, а не как рутину.',
                },
              ],
            },
            {
              id: 'tf-l9-s3',
              title: 'Проверь себя: lock',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда освобождает «висящую» блокировку state?',
                accepted: ['terraform force-unlock', 'force-unlock'],
                placeholder: 'terraform ...',
                hint: 'force + unlock',
                explanation:
                  'terraform force-unlock <ID> освобождает блокировку. Использовать, только если уверены, что параллельного apply нет. Иначе — race condition и повреждение state.',
              },
            },
            {
              id: 'tf-l9-s4',
              title: 'CI/CD и параллельные apply',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В CI/CD нельзя запускать apply параллельно — иначе два раннера будут бороться за lock. Правило: один pipeline на одно окружение, последовательные стадии. Для разных окружений (dev, staging, prod) — разные state key, они не мешают друг другу.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions: concurrency',
                  code: 'name: terraform-prod\non:\n  push:\n    branches: [main]\n    paths: ["infra/prod/**"]\n\n# Один apply на prod — новый отменяет старый\nconcurrency:\n  group: terraform-prod\n  cancel-in-progress: false   # деплой НЕ отменять\n\njobs:\n  apply:\n    runs-on: ubuntu-latest\n    environment: production\n    defaults: { run: { working-directory: infra/prod } }\n    steps:\n      - uses: actions/checkout@v4\n      - uses: hashicorp/setup-terraform@v3\n      - run: terraform init\n      - run: terraform apply -auto-approve',
                },
                {
                  type: 'list',
                  items: [
                    'concurrency.group — уникальная группа, одна на окружение',
                    'cancel-in-progress: false — не отменять деплой посередине',
                    'Отдельные pipeline для dev/staging/prod — параллельно, но не мешают',
                    'state key в S3 разный (prod/..., staging/...) — изоляция',
                  ],
                },
                { type: 'note', text: 'Классический инцидент: два разработчика запушили в main одновременно, оба CI запустились, второй получил state lock. Решение — concurrency group в GitHub Actions или Resource Lock в GitLab CI.' },
                {
                  type: 'p',
                  text: 'Защита от параллельных apply строится в три слоя: CI-конкурентность (одна активная джоба на окружение), блокировка state (последняя линия) и модель single-writer (apply запускает только CI, разработчики делают plan локально). Между окружениями параллельность полезна: разные ключи state не мешают друг другу, поэтому dev/staging/prod можно применять одновременно.',
                },
                {
                  type: 'code',
                  caption: 'GitLab CI: resource_group как мьютекс',
                  lang: 'yaml',
                  code: 'stages: [plan, apply]\n\n.terraform:\n  image: hashicorp/terraform:1.9\n  before_script:\n    - terraform init -backend-config=envs/$ENV/backend.hcl\n\nplan:\n  stage: plan\n  script:\n    - terraform plan -out=tfplan\n  artifacts:\n    paths: [tfplan]\n\napply:\n  stage: apply\n  resource_group: terraform-$ENV   # одна джоба на окружение\n  script:\n    - terraform apply tfplan\n  rules:\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH',
                },
                {
                  type: 'table',
                  caption: 'Уровни защиты от параллельных запусков',
                  head: ['Уровень', 'Инструмент', 'Что решает'],
                  rows: [
                    ['CI', 'concurrency (GitHub) / resource_group (GitLab)', 'не запускать два apply одного окружения'],
                    ['Backend', 'state lock', 'физически не писать в state одновременно'],
                    ['Процесс', 'single-writer: apply только из CI', 'исключает локальные apply «по-быстрому»'],
                    ['Структура', 'отдельный state key на окружение', 'параллельность между средами'],
                    ['Мониторинг', 'алерт на lock старше N минут', 'быстрое обнаружение зависших apply'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Отмена запуска посередине — отдельный риск: `cancel-in-progress` допустим для plan, но не для apply. Прерванный apply оставляет инфраструктуру в промежуточном состоянии, а state может не содержать части созданного — следующий plan покажет лишние `+` и потребует ручной сверки.',
                },
              ],
            },
            {
              id: 'tf-l9-s5',
              title: 'Проверь себя: CI',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Как избежать конфликта state lock в CI/CD?',
                options: [
                  { id: 'a', text: 'Один pipeline на окружение (concurrency group)' },
                  { id: 'b', text: 'Разные state key для dev/staging/prod' },
                  { id: 'c', text: 'Отключить блокировку в backend' },
                  { id: 'd', text: 'cancel-in-progress: false для деплоя (не отменять посередине)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Concurrency group (a), разные key (b) и запрет отмены (d) — три практики. Отключение блокировки (c) — худшее: race condition и повреждение state. Лучше подождать, чем потерять инфраструктуру.',
              },
            },
          ],
        },
        {
          id: 'tf-l10',
          title: 'Workspaces и окружения',
          minutes: 25,
          steps: [
            {
              id: 'tf-l10-s1',
              title: 'terraform workspace',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Workspaces',
                  code: '# Список workspaces\nterraform workspace list\n# * default\n\n# Создать новый\nterraform workspace new staging\nterraform workspace new prod\n\n# Переключиться\nterraform workspace select prod\n\n# Удалить\nterraform workspace delete staging',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Использование в конфиге',
                  code: 'resource "aws_instance" "web" {\n  ami           = "ami-12345"\n  instance_type = terraform.workspace == "prod" ? "m5.large" : "t3.micro"\n  tags = {\n    Env = terraform.workspace\n  }\n}',
                },
                { type: 'note', text: 'Workspaces хранят отдельные state-файлы в одном backend (например, env:/prod/terraform.tfstate в S3). Удобно для одинаковой конфигурации с разными параметрами. Не путать с «окружениями» в смысле изоляции: у workspaces один backend, один bucket, общая IAM-роль.' },
                {
                  type: 'p',
                  text: 'Workspace — это именованный слот state внутри одного backend. При `backend "s3"` и `workspace_key_prefix = "env"` state рабочего пространства `prod` ляжет по пути `env:/prod/prod/network/terraform.tfstate`. Конфигурация, провайдеры, модули и IAM-роль при этом общие — различается только state. Внутри кода активный workspace доступен как `terraform.workspace`, а `default` существует всегда и удалить его нельзя.',
                },
                {
                  type: 'code',
                  caption: 'Работа с workspaces',
                  lang: 'bash',
                  code: '# Где я сейчас и какие есть\nterraform workspace show\nterraform workspace list\n\n# Создать и переключиться\nterraform workspace new staging\nterraform workspace select prod\n\n# В CI workspace задаётся переменной окружения,\n# чтобы не забыть select перед apply\nexport TF_WORKSPACE=prod\nterraform plan\n\n# Удалить можно только пустой и не активный\nterraform workspace delete staging',
                },
                {
                  type: 'table',
                  caption: 'Что разделяется между workspaces',
                  head: ['Сущность', 'Общая или отдельная', 'Комментарий'],
                  rows: [
                    ['state', 'отдельный на workspace', 'ключ включает имя workspace'],
                    ['backend и бакет', 'общий', 'один бакет, один DynamoDB/lockfile'],
                    ['конфигурация и провайдеры', 'общие', 'один и тот же код'],
                    ['IAM-роль и права', 'общие', 'нет изоляции доступа'],
                    ['модули', 'общие', 'версии одинаковые для всех сред'],
                    ['outputs', 'отдельные', 'лежат в state своего workspace'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Главный риск workspaces — «забыл переключиться»: apply уходит в `default` или в чужую среду, и по плану это не всегда очевидно. Защита: `TF_WORKSPACE` в CI, вывод `terraform workspace show` в логе джобы, а для прода — отдельный key вместо workspace.',
                },
              ],
            },
            {
              id: 'tf-l10-s2',
              title: 'Альтернативы workspaces',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Как разделять окружения',
                  head: ['Подход', 'Плюсы', 'Минусы'],
                  rows: [
                    ['Workspaces', 'Один конфиг, разные state', 'Одна IAM-роль, общий backend — слабая изоляция'],
                    ['Отдельные каталоги (envs/prod, envs/dev)', 'Полная изоляция, разные backend', 'Дублирование конфига'],
                    ['Terragrunt', 'DRY: общий конфиг для всех окружений', 'Дополнительный инструмент, свой синтаксис'],
                    ['Terraform Cloud Workspaces', 'Managed, UI, audit', 'Платно'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Workspaces — для быстрых экспериментов и одинаковых окружений',
                    'Отдельные каталоги — стандарт для прода и staging с разными правами',
                    'Terragrunt — когда окружений много и хочется DRY',
                    'Terraform Cloud — если не хотите свой backend',
                  ],
                },
                { type: 'note', text: 'В большинстве реальных проектов — отдельные каталоги: envs/dev/terraform.tfstate, envs/prod/terraform.tfstate, разные IAM-роли и разные S3-bucket. Workspaces — упрощение, у которого есть цена (слабая изоляция).' },
                {
                  type: 'p',
                  text: 'Выбор между workspaces и каталогами окружений — это выбор между DRY и изоляцией. Workspaces дают минимум дублирования, но общий backend, общие права и общий набор провайдеров. Каталоги `envs/<env>` дают разные backend, разные роли, разные аккаунты и разный blast radius — ценой дублирования обвязки. На практике продакшн почти всегда живёт в отдельном аккаунте облака, и тогда workspaces физически не могут дать нужную изоляцию.',
                },
                {
                  type: 'table',
                  caption: 'Матрица выбора',
                  head: ['Критерий', 'Workspaces', 'Каталоги env', 'Отдельные репозитории'],
                  rows: [
                    ['Изоляция state', 'есть', 'есть', 'есть'],
                    ['Изоляция прав и аккаунтов', 'нет', 'частично', 'полная'],
                    ['Дублирование кода', 'минимум', 'среднее', 'высокое'],
                    ['Риск «применил не туда»', 'высокий', 'средний', 'низкий'],
                    ['Скорость изменений', 'высокая', 'средняя', 'низкая'],
                    ['Типичное применение', 'эксперименты, dev', 'стандарт для prod/staging', 'регулируемые среды'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Изоляция через каталоги',
                  lang: 'text',
                  code: 'infra/\n├── modules/                 # общий код без state\n│   └── network/\n├── envs/\n│   ├── dev/\n│   │   ├── backend.hcl      # свой key, свой бакет при желании\n│   │   ├── terraform.tfvars\n│   │   └── main.tf          # module "network" { ... }\n│   └── prod/\n│       ├── backend.hcl\n│       ├── terraform.tfvars\n│       └── main.tf',
                },
                {
                  type: 'note',
                  text: 'Практическое правило: одинаковые права и одинаковый аккаунт — можно workspaces; разные аккаунты, разные команды-владельцы или регуляторные требования — каталоги и отдельные state. Смешивать оба подхода в одном проекте (часть сред в workspaces, часть в каталогах) — источник путаницы, которого стоит избегать.',
                },
              ],
            },
            {
              id: 'tf-l10-s3',
              title: 'Проверь себя: workspace',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем terraform workspace отличается от «отдельного каталога на окружение»?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: 'Workspace использует один backend и один конфиг с разными state; отдельные каталоги — полная изоляция' },
                  { id: 'c', text: 'Workspace работает только в облаке' },
                  { id: 'd', text: 'Отдельные каталоги не поддерживаются Terraform' },
                ],
                correct: ['b'],
                explanation:
                  'Workspaces — один backend, разные state внутри. Удобно, но слабая изоляция (общая IAM-роль, общий bucket). Отдельные каталоги — полная изоляция: разные роли, разные buckets. Для прода — предпочтительнее каталоги.',
              },
            },
            {
              id: 'tf-l10-s4',
              title: 'Terragrunt: DRY для окружений',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда окружений 3, а модулей 10 — получается 30 почти одинаковых main.tf. Terragrunt (обёртка над Terraform) решает это через root.hcl: общие настройки backend, provider, inputs — один раз, а в каждом окружении — только override.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'terragrunt.hcl (корень)',
                  code: '# root.hcl\nremote_state {\n  backend = "s3"\n  config = {\n    bucket = "my-tf-state"\n    key    = "${path_relative_to_include()}/terraform.tfstate"\n    region = "eu-central-1"\n  }\n}',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'envs/prod/network/terragrunt.hcl',
                  code: 'include "root" {\n  path = find_in_parent_folders("root.hcl")\n}\n\nterraform {\n  source = "../../../modules/network"\n}\n\ninputs = {\n  cidr = "10.0.0.0/16"\n  env  = "prod"\n}',
                },
                {
                  type: 'list',
                  items: [
                    'root.hcl — общие настройки (backend, provider)',
                    'include "root" — каждый модуль наследует',
                    'path_relative_to_include — автоматически даёт key в S3',
                    'inputs — параметры конкретного окружения',
                    'Один раз настроили — 3 окружения × 10 модулей = 30 файлов по 5 строк, а не по 50',
                  ],
                },
                { type: 'note', text: 'Terragrunt — не «официальный» инструмент HashiCorp, но де-факто стандарт в больших проектах. Плюс: DRY и автоматическая генерация backend. Минус: дополнительный слой абстракции, надо понимать и Terraform, и Terragrunt. На собеседовании senior DevOps спросят.' },
                {
                  type: 'p',
                  text: 'Terragrunt — обёртка над Terraform, которая убирает дублирование обвязки: `include` подтягивает родительский конфиг, `generate` создаёт файл провайдера или backend, `dependency` вытаскивает outputs другого модуля с `mock_outputs` для plan без применения зависимости, `run-all` запускает пачку модулей с учётом зависимостей. Иерархия строится как `root.hcl` → `env.hcl` → `component/terragrunt.hcl`.',
                },
                {
                  type: 'code',
                  caption: 'dependency с mock_outputs и generate провайдера',
                  lang: 'hcl',
                  code: 'include "root" {\n  path = find_in_parent_folders("root.hcl")\n}\n\n# Провайдер генерируется, а не копируется в каждый каталог\ngenerate "provider" {\n  path      = "provider.tf"\n  if_exists = "overwrite_skip"\n  contents  = <<EOF\nprovider "aws" {\n  region = "${local.region}"\n}\nEOF\n}\n\ndependency "vpc" {\n  config_path = "../vpc"\n\n  # план app не требует применённого vpc\n  mock_outputs_allowed_terraform_commands = ["validate", "plan"]\n  mock_outputs = {\n    vpc_id     = "vpc-mock"\n    subnet_ids = ["subnet-mock-a", "subnet-mock-b"]\n  }\n}\n\ninputs = {\n  vpc_id     = dependency.vpc.outputs.vpc_id\n  subnet_ids = dependency.vpc.outputs.subnet_ids\n}',
                },
                {
                  type: 'table',
                  caption: 'Инструменты DRY для окружений',
                  head: ['Инструмент', 'Подход', 'Минусы'],
                  rows: [
                    ['Terragrunt', 'обёртка, generate + dependency + run-all', 'свой язык, сложнее отладка, нужен пин версии'],
                    ['Terramate', 'генерация кода и стеков из метаданных', 'генерация в Git-диффах, свой синтаксис'],
                    ['Atmos', 'YAML-описание стеков поверх Terraform', 'ещё один слой конфигурации'],
                    ['Простые каталоги', 'копипаст обвязки', 'дублирование, но нулевая магия'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Terragrunt оправдан, когда окружений и модулей много и обвязка действительно повторяется десятки раз. Для 3 окружений и 5 модулей каталоги читаются быстрее и не требуют второго инструмента в пайплайне. Всегда пините версию Terragrunt и используйте тот же бинарь в CI, что и локально.',
                },
              ],
            },
            {
              id: 'tf-l10-s5',
              title: 'Проверь себя: Terragrunt',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какую главную проблему решает Terragrunt?',
                options: [
                  { id: 'a', text: 'Ускоряет terraform apply' },
                  { id: 'b', text: 'DRY: общий конфиг backend/provider для 30 окружений без копипасты' },
                  { id: 'c', text: 'Заменяет Terraform' },
                  { id: 'd', text: 'Работает только в AWS' },
                ],
                correct: ['b'],
                explanation:
                  'Terragrunt — обёртка над Terraform, которая убирает дублирование: root.hcl с общими настройками, каждый модуль подключает его через include. Не заменяет Terraform (использует его под капотом), не ускоряет apply, работает с любым провайдером.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m4 — Модули
    // ─────────────────────────────────────────────
    {
      id: 'tf-m4',
      title: 'Модули и Registry',
      lessons: [
        {
          id: 'tf-l11',
          title: 'Что такое модуль и зачем',
          minutes: 25,
          steps: [
            {
              id: 'tf-l11-s1',
              title: 'Модули: переиспользование',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Модуль — это папка с .tf-файлами, которую можно вызывать из других конфигов. Как функция: принимает переменные, возвращает outputs. Позволяет один раз описать «VPC для приложения» и переиспользовать в 10 проектах.' },
                {
                  type: 'mermaid',
                  caption: 'Модуль принимает переменные, возвращает outputs',
                  code: 'graph LR\n  Caller["main.tf<br/>module vpc"] -->|"cidr, env"| M["modules/vpc/"]\n  M -->|"vpc_id, subnet_ids"| Caller\n  M --> R1["aws_vpc"]\n  M --> R2["aws_subnet"]',
                },
                {
                  type: 'list',
                  items: [
                    'Корневой модуль — папка, где вы запускаете terraform apply',
                    'Дочерний модуль — вызывается через block module',
                    'Локальный модуль — папка внутри репо (./modules/vpc)',
                    'Remote модуль — git, S3, Terraform Registry',
                  ],
                },
                {
                  type: 'p',
                  text: 'Модуль — это каталог с `.tf`-файлами, подключаемый блоком `module`. Источники: локальный путь, Registry (`namespace/name/provider` + `version`), Git (`git::https://...?ref=v1.2.0`, при необходимости `//subdir`), S3/GCS/HTTP-архив. Скачанные модули кэшируются в `.terraform/modules/` и описываются в `modules.json`, поэтому `init` нужен после каждого изменения источника или версии. Отредактировать скачанный модуль «на месте» нельзя — изменения затрутся следующим init.',
                },
                {
                  type: 'code',
                  caption: 'Модуль с for_each и явными провайдерами',
                  lang: 'hcl',
                  code: 'module "bucket" {\n  for_each = toset(["logs", "backups", "artifacts"])\n  source   = "./modules/s3-bucket"\n\n  name    = "${var.project}-${each.key}"\n  versioning = true\n\n  providers = {\n    aws = aws.logs_region\n  }\n}\n\noutput "bucket_ids" {\n  value = { for k, m in module.bucket : k => m.id }\n}',
                },
                {
                  type: 'table',
                  caption: 'Источники модулей',
                  head: ['Source', 'Пример', 'Особенность'],
                  rows: [
                    ['Локальный путь', './modules/vpc', 'версии нет, изменения сразу видны'],
                    ['Registry', 'terraform-aws-modules/vpc/aws', 'обязателен version, есть документация'],
                    ['Git', 'git::https://github.com/o/r.git?ref=v1.2.0', 'ref обязателен для воспроизводимости'],
                    ['Git + подкаталог', 'git::...//modules/vpc?ref=v1.2.0', 'двойной слэш перед путём'],
                    ['S3-архив', 's3::https://s3.../mod.zip', 'нужен ETag/версия объекта'],
                    ['Приватный registry', 'app.terraform.io/org/vpc/aws', 'нужен токен доступа'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Модуль — это API: изменение входов ломает вызывающих, поэтому версии публичных модулей следуют SemVer. Держите баланс: много мелких модулей дают гибкость, но усложняют навигацию и plan; один модуль-монолит «vpc+eks+rds» экономит вызовы, но любое изменение в нём затрагивает всё сразу.',
                },
              ],
            },
            {
              id: 'tf-l11-s2',
              title: 'Структура модуля',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Типичный модуль',
                  code: 'modules/vpc/\n├── main.tf         # ресурсы\n├── variables.tf    # входные параметры\n├── outputs.tf      # выходные значения\n├── versions.tf     # required_providers, версия Terraform\n└── README.md       # документация',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'modules/vpc/variables.tf и outputs.tf',
                  code: '# variables.tf\nvariable "cidr" {\n  type    = string\n  default = "10.0.0.0/16"\n}\n\nvariable "env" {\n  type = string\n}\n\n# outputs.tf\noutput "vpc_id" {\n  value = aws_vpc.main.id\n}\n\noutput "subnet_ids" {\n  value = aws_subnet.public[*].id\n}',
                },
                { type: 'note', text: 'Правило: модуль должен быть самодостаточным. Никаких внешних зависимостей — только переменные. Хороший модуль можно опубликовать в Registry и использовать в другом проекте.' },
                {
                  type: 'p',
                  text: 'Хороший модуль самодостаточен: всё, что ему нужно, приходит через переменные, всё, что он даёт наружу, объявлено в outputs. Внутри модуля не должно быть блоков `provider` и `backend` — это ответственность вызывающего кода. Файл `versions.tf` фиксирует `required_version` и `required_providers`, а каталоги `examples/` и `tests/` превращают модуль в сопровождаемый артефакт, а не в папку с ресурсами.',
                },
                {
                  type: 'code',
                  caption: 'Структура зрелого модуля',
                  lang: 'text',
                  code: 'modules/vpc/\n├── main.tf              # ресурсы и data\n├── variables.tf         # входной контракт с type и description\n├── outputs.tf           # выходной контракт\n├── versions.tf          # required_version + required_providers\n├── README.md            # сгенерирован terraform-docs\n├── .terraform-docs.yml  # конфиг генератора\n├── examples/\n│   └── simple/          # рабочий пример вызова\n└── tests/\n    └── vpc.tftest.hcl   # terraform test',
                },
                {
                  type: 'table',
                  caption: 'Файлы модуля',
                  head: ['Файл/каталог', 'Назначение', 'Обязателен'],
                  rows: [
                    ['variables.tf', 'входной контракт', 'да, если есть входы'],
                    ['outputs.tf', 'выходной контракт', 'да, если нужны результаты'],
                    ['versions.tf', 'версии Terraform и провайдеров', 'да для публичных модулей'],
                    ['main.tf', 'ресурсы', 'да'],
                    ['examples/', 'проверяемые примеры использования', 'сильно рекомендован'],
                    ['tests/', 'unit-тесты terraform test', 'рекомендован'],
                    ['README.md', 'документация входов/выходов', 'да'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверка качества модуля: если для его использования нужно прочитать исходники — контракт плохой. `terraform-docs` генерирует таблицы входов и выходов из кода, а `terraform test` с `mock_provider` позволяет проверить контракт без реального облака.',
                },
              ],
            },
            {
              id: 'tf-l11-s3',
              title: 'Проверь себя: структура',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Где в модуле описываются входные параметры?',
                options: [
                  { id: 'a', text: 'main.tf' },
                  { id: 'b', text: 'variables.tf (блоки variable)' },
                  { id: 'c', text: 'outputs.tf' },
                  { id: 'd', text: 'README.md' },
                ],
                correct: ['b'],
                explanation:
                  'variables.tf — входные параметры модуля. main.tf — ресурсы. outputs.tf — выходные значения. Разделение — конвенция, но она соблюдается почти везде.',
              },
            },
            {
              id: 'tf-l11-s4',
              title: 'Зачем вообще модули: три причины',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Модули — это не «чтобы было красиво». Три практические причины, из-за которых их используют в реальных проектах.' },
                {
                  type: 'list',
                  items: [
                    'Переиспользование: VPC для 5 проектов — один модуль, разные inputs',
                    'Изоляция: модуль скрывает детали (какие subnet, какой CIDR) за интерфейсом (vpc_id, subnet_ids)',
                    'Тестируемость: модуль можно протестировать отдельно (terratest, terraform test)',
                  ],
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Один модуль — три использования',
                  code: '# dev\nmodule "vpc_dev" {\n  source = "./modules/vpc"\n  cidr   = "10.1.0.0/16"\n  env    = "dev"\n}\n\n# staging\nmodule "vpc_staging" {\n  source = "./modules/vpc"\n  cidr   = "10.2.0.0/16"\n  env    = "staging"\n}\n\n# prod\nmodule "vpc_prod" {\n  source = "./modules/vpc"\n  cidr   = "10.0.0.0/16"\n  env    = "prod"\n}',
                },
                { type: 'note', text: 'Антипаттерн: «модуль на каждый ресурс» (модуль aws_instance, модуль aws_s3). Модуль — это логическая группа (VPC + subnets + route tables + NAT), а не обёртка над одним ресурсом. Иначе получается больше кода, чем без модулей.' },
                {
                  type: 'p',
                  text: 'Три причины, по которым модули окупаются. Стандартизация: политика (теги, шифрование, запрет публичных бакетов) живёт в одном месте, и её нельзя «забыть» в новом сервисе. Скорость: новый сервис поднимается вызовом модуля, а не чтением 400 строк VPC. Управляемое обновление: изменение поведения — это bump версии модуля, который виден в диффе и проходит ревью, а не правка в пяти местах.',
                },
                {
                  type: 'table',
                  caption: 'Причина → проявление → метрика',
                  head: ['Причина', 'Как проявляется', 'Как измерить'],
                  rows: [
                    ['Стандартизация', 'теги и шифрование по умолчанию', 'доля ресурсов с обязательными тегами'],
                    ['Скорость', 'новый сервис = вызов модуля', 'время от идеи до prod-окружения'],
                    ['Управляемое обновление', 'bump версии в одном PR', 'число изменений на релиз'],
                    ['Изоляция деталей', 'вызывающий не знает про подсети', 'размер публичного контракта'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Модуль как guardrail',
                  lang: 'hcl',
                  code: 'module "service_bucket" {\n  source  = "git::https://github.com/myorg/tf-s3.git?ref=v2.3.1"\n\n  name                 = "${var.project}-${var.env}-uploads"\n  block_public_access  = true     # дефолт модуля, не аргумент вызывающего\n  kms_key_arn          = aws_kms_key.data.arn\n  lifecycle_days       = 90\n}\n\n# Антипаттерн: модуль-обёртка над одним ресурсом\n# module "instance" { source = "./modules/aws_instance" }\n# Это добавляет слой без переиспользования логики.',
                },
                {
                  type: 'note',
                  text: 'Антипаттерны модулей: 40 входных переменных (значит, границы проведены неверно), `count` внутри модуля вместо `for_each` снаружи, секреты в outputs, модуль на каждый ресурс. Модуль оправдан, когда объединяет логически связанную группу ресурсов с общим жизненным циклом.',
                },
              ],
            },
            {
              id: 'tf-l11-s5',
              title: 'Проверь себя: зачем модули',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Зачем нужны модули в Terraform?',
                options: [
                  { id: 'a', text: 'Переиспользование: один модуль для VPC в 5 проектах' },
                  { id: 'b', text: 'Изоляция: детали скрыты за интерфейсом (inputs → outputs)' },
                  { id: 'c', text: 'Ускорение apply: модули параллелятся' },
                  { id: 'd', text: 'Тестируемость: можно прогнать terratest на модуле отдельно' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Переиспользование (a), изоляция (b), тестируемость (d) — три реальные причины. Ускорение (c) — миф: модули не параллелятся автоматически, это просто группировка.',
              },
            },
          ],
        },
        {
          id: 'tf-l12',
          title: 'Создание и использование модуля',
          minutes: 30,
          steps: [
            {
              id: 'tf-l12-s1',
              title: 'Вызов модуля',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Локальный модуль',
                  code: 'module "vpc" {\n  source = "./modules/vpc"\n\n  cidr = "10.0.0.0/16"\n  env  = "prod"\n}\n\n# Использование outputs\nresource "aws_instance" "web" {\n  ami       = "ami-12345"\n  subnet_id = module.vpc.subnet_ids[0]\n}',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Remote модуль из GitHub / Registry',
                  code: '# GitHub, тег v1.2.0\nmodule "vpc" {\n  source = "git::https://github.com/myorg/terraform-vpc.git?ref=v1.2.0"\n  cidr   = "10.0.0.0/16"\n}\n\n# Terraform Registry (публичный)\nmodule "vpc" {\n  source  = "terraform-aws-modules/vpc/aws"\n  version = "~> 5.0"\n\n  name = "my-vpc"\n  cidr = "10.0.0.0/16"\n}',
                },
                { type: 'note', text: 'Для remote-модуля всегда фиксируйте версию: `?ref=v1.2.0` в Git или `version = "~> 5.0"` для Registry. Иначе завтра `terraform init` подтянет новую версию и сломает инфраструктуру.' },
                {
                  type: 'p',
                  text: 'Вызов модуля — это контракт из четырёх элементов: `source`, при необходимости `version`, значения входных переменных и явные `providers` для alias-конфигураций. Модуль не видит переменные вызывающего автоматически — только то, что передано. Обратный поток — через `module.<имя>.<output>`. Помимо этого у блока поддерживаются `count`, `for_each` и `depends_on`.',
                },
                {
                  type: 'code',
                  caption: 'Полный вызов с провайдерами и зависимостью',
                  lang: 'hcl',
                  code: 'module "app" {\n  source  = "../../modules/app"\n  version = "2.1.0"   # для Registry; для git — ref в source\n\n  name     = "${var.project}-api"\n  vpc_id   = module.network.vpc_id\n  subnets  = module.network.private_subnet_ids\n\n  providers = {\n    aws      = aws.app_region\n    aws.dr   = aws.dr_region\n  }\n\n  # нужно, когда модуль читает внешний ресурс, а не ссылается на него\n  depends_on = [aws_iam_role_policy_attachment.app]\n}',
                },
                {
                  type: 'table',
                  caption: 'Аргументы блока module',
                  head: ['Аргумент', 'Назначение', 'Тонкость'],
                  rows: [
                    ['source', 'откуда взять модуль', 'обязателен, нельзя менять без init -upgrade'],
                    ['version', 'пин для Registry', 'игнорируется для git/local'],
                    ['providers', 'явные конфигурации провайдеров', 'нужен для alias внутри модуля'],
                    ['count / for_each', 'клонирование модуля', 'адресация module.x[0] / module.x["a"]'],
                    ['depends_on', 'порядок без ссылки на атрибут', 'применяется ко всем ресурсам модуля'],
                    ['inputs', 'переменные модуля', 'неизвестные на plan значения ломают count'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Вложенные модули (модуль внутри модуля) допустимы, но глубже двух уровней читаемость падает: план становится деревом, а ошибки — многослойными. Если модуль требует `providers` с alias, а вызывающий их не передал, Terraform упадёт с «Provider configuration not present» — это самая частая ошибка при работе с multi-region модулями.',
                },
              ],
            },
            {
              id: 'tf-l12-s2',
              title: 'Публичные модули из Registry',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform Registry (registry.terraform.io) — центральный хаб модулей и провайдеров. Самые популярные модули: terraform-aws-modules/vpc/aws, terraform-aws-modules/eks/aws, terraform-aws-modules/rds/aws. Это не «библиотеки», а готовые рецепты инфраструктуры.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'EKS через registry-модуль',
                  code: 'module "eks" {\n  source  = "terraform-aws-modules/eks/aws"\n  version = "~> 20.0"\n\n  cluster_name    = "prod-eks"\n  cluster_version = "1.30"\n\n  vpc_id     = module.vpc.vpc_id\n  subnet_ids = module.vpc.private_subnets\n\n  eks_managed_node_groups = {\n    default = {\n      instance_types = ["t3.medium"]\n      min_size       = 1\n      max_size       = 10\n      desired_size   = 3\n    }\n  }\n}',
                },
                { type: 'note', text: 'Прежде чем писать свой модуль для VPC/EKS/RDS — проверьте Registry. Официальные модули поддерживаются сообществом, протестированы на сотнях проектов. Свой модуль оправдан только если нужна специфичная логика.' },
                {
                  type: 'p',
                  text: 'Страница модуля в Registry — это документация контракта: входы с типами и дефолтами, выходы, создаваемые ресурсы, зависимости и поддерживаемые версии провайдера. Модули `terraform-aws-modules/*` поддерживаются сообществом, следуют SemVer и имеют отдельные submodules (`modules/vpc-endpoints` и т. п.). Для приватных модулей используется свой registry — HCP Terraform или self-hosted, — и тогда источник выглядит как `app.terraform.io/<org>/<name>/<provider>`.',
                },
                {
                  type: 'table',
                  caption: 'Модули, которые чаще всего переиспользуют',
                  head: ['Модуль', 'Что закрывает', 'На что смотреть'],
                  rows: [
                    ['terraform-aws-modules/vpc/aws', 'VPC, подсети, NAT, маршруты', 'количество NAT, azs, flow logs'],
                    ['terraform-aws-modules/eks/aws', 'EKS, node groups, addons', 'версия Kubernetes, IRSA, сетевой режим'],
                    ['terraform-aws-modules/rds/aws', 'RDS, параметры, сабнет-группы', 'backup, multi_az, deletion_protection'],
                    ['terraform-aws-modules/s3-bucket/aws', 'бакет и все политики', 'public access block, lifecycle'],
                    ['terraform-aws-modules/iam/aws', 'роли и политики', 'модульные submodules на каждый кейс'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Типичный вызов registry-модуля VPC',
                  lang: 'hcl',
                  code: 'module "vpc" {\n  source  = "terraform-aws-modules/vpc/aws"\n  version = "~> 5.8"\n\n  name = "${var.project}-${var.env}"\n  cidr = "10.0.0.0/16"\n\n  azs             = slice(data.aws_availability_zones.available.names, 0, 3)\n  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]\n  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]\n\n  enable_nat_gateway     = true\n  single_nat_gateway     = var.env != "prod"   # экономия вне прода\n  enable_flow_log        = true\n  map_public_ip_on_launch = false\n\n  tags = local.common_tags\n}',
                },
                {
                  type: 'note',
                  text: 'Реестр — это supply chain: смотрите на владельца, лицензию, частоту релизов и объём изменений между версиями. Перед апгрейдом мажорной версии читайте changelog и запускайте plan в отдельной ветке: модуль может пересоздавать ресурсы (`-/+`) из-за смены дефолтов, что особенно опасно для RDS и EKS.',
                },
              ],
            },
            {
              id: 'tf-l12-s3',
              title: 'Проверь себя: версии модуля',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Почему для remote-модуля важно фиксировать версию?',
                options: [
                  { id: 'a', text: 'Чтобы terraform init скачивал стабильную версию, а не последнюю' },
                  { id: 'b', text: 'Чтобы избежать неожиданных breaking changes' },
                  { id: 'c', text: 'Чтобы ускорить apply' },
                  { id: 'd', text: 'Чтобы была воспроизводимость между разработчиками и CI' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Фиксация версии защищает от неожиданного обновления модуля с breaking change. `?ref=v1.2.0` в Git и `version = "~> 5.0"` в Registry — стандарт. Без этого завтра может прилететь 6.0 и всё сломать.',
              },
            },
            {
              id: 'tf-l12-s4',
              title: 'Тестирование модулей: terraform test',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'С версии 1.6 Terraform имеет встроенный фреймворк для тестирования модулей — terraform test. Пишете .tftest.hcl: «при таких inputs должен создаться vpc с таким cidr». Плюс — не нужен terratest на Go.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'modules/vpc/tests/basic.tftest.hcl',
                  code: 'run "create_vpc" {\n  command = apply\n\n  variables {\n    cidr = "10.0.0.0/16"\n    env  = "test"\n  }\n\n  assert {\n    condition     = output.vpc_cidr == "10.0.0.0/16"\n    error_message = "VPC CIDR не совпадает с входным"\n  }\n\n  assert {\n    condition     = length(output.subnet_ids) == 2\n    error_message = "Должно быть 2 subnet, а не ${length(output.subnet_ids)}"\n  }\n}',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Запуск',
                  code: '# Из папки модуля\nterraform init\nterraform test\n# Success! 1 passed, 0 failed.',
                },
                { type: 'note', text: 'terraform test создаёт реальные ресурсы (apply) и удаляет их после теста (destroy). Платно (ресурсы существуют минуты), но ловит баги до прода. Альтернатива — terratest (Go), если нужен больше контроль (например, дождаться, пока EC2 станет running).' },
                {
                  type: 'p',
                  text: '`terraform test` запускает файлы `*.tftest.hcl` из каталога `tests/`. Каждый блок `run` описывает сценарий: `command = plan` или `apply`, переменные, проверки `assert`. Блок `expect_failures` проверяет, что валидация действительно падает. С Terraform 1.7 доступны `mock_provider` и `override_*`, которые позволяют прогонять plan-тесты без обращения к облаку — быстро и бесплатно.',
                },
                {
                  type: 'code',
                  caption: 'tests/vpc.tftest.hcl: мок-провайдер и проверки',
                  lang: 'hcl',
                  code: 'mock_provider "aws" {}\n\nrun "cidr_and_tags" {\n  command = plan\n\n  variables {\n    cidr = "10.0.0.0/16"\n    env  = "test"\n  }\n\n  assert {\n    condition     = output.vpc_cidr == "10.0.0.0/16"\n    error_message = "CIDR не совпал с входным значением"\n  }\n\n  assert {\n    condition     = aws_vpc.main.tags["Env"] == "test"\n    error_message = "на VPC не проставился тег Env"\n  }\n}\n\nrun "rejects_bad_env" {\n  command = plan\n\n  variables {\n    env = "production"   # допустимо только dev|staging|prod\n  }\n\n  expect_failures = [var.environment]\n}',
                },
                {
                  type: 'table',
                  caption: 'Пирамида проверок IaC',
                  head: ['Уровень', 'Инструмент', 'Что ловит', 'Стоимость'],
                  rows: [
                    ['Синтаксис', 'terraform fmt -check, validate', 'формат, типы, ссылки', 'почти нулевая'],
                    ['Статика', 'tflint, checkov, trivy', 'плохие практики, уязвимые настройки', 'нулевая'],
                    ['Контракт', 'terraform test + mock_provider', 'логику выражений и валидаций', 'нулевая'],
                    ['Интеграция', 'terraform test command = apply', 'реальное поведение провайдера', 'ресурсы на минуты'],
                    ['E2E', 'terratest (Go)', 'доступность сервиса, ответы API', 'дорого и медленно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Terratest нужен там, где проверяется не конфигурация, а результат: отвечает ли балансировщик, резолвится ли DNS, проходит ли контейнер healthcheck. Начните с `terraform test` с моками — это покрывает 80% ошибок модуля, и только затем добавляйте дорогие apply-тесты в отдельном пайплайне.',
                },
              ],
            },
            {
              id: 'tf-l12-s5',
              title: 'Проверь себя: тестирование',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает terraform test?',
                options: [
                  { id: 'a', text: 'Проверяет синтаксис .tf-файлов (как validate)' },
                  { id: 'b', text: 'Запускает .tftest.hcl: применяет модуль на реальных ресурсах, проверяет assert, потом удаляет' },
                  { id: 'c', text: 'Сравнивает два state' },
                  { id: 'd', text: 'Скачивает провайдеры' },
                ],
                correct: ['b'],
                explanation:
                  'terraform test (1.6+) — встроенный фреймворк тестирования модулей: apply на реальных облачных ресурсах, assert по outputs, destroy. Не путать с validate (синтаксис) и с plan (показать diff).',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m5 — Реальная работа
    // ─────────────────────────────────────────────
    {
      id: 'tf-m5',
      title: 'Реальные провайдеры и импорт',
      lessons: [
        {
          id: 'tf-l13',
          title: 'AWS: VPC, EC2, S3',
          minutes: 35,
          steps: [
            {
              id: 'tf-l13-s1',
              title: 'Провайдер AWS',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Настройка провайдера',
                  code: 'provider "aws" {\n  region = "eu-central-1"\n\n  # Явные credentials (НЕ в коде — через env vars или IAM role)\n  # access_key = var.aws_access_key      # плохо\n  # secret_key = var.aws_secret_key      # плохо\n\n  default_tags {\n    tags = {\n      ManagedBy = "terraform"\n      Project   = "myapp"\n    }\n  }\n}',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Credentials через окружение (правильно)',
                  code: 'export AWS_ACCESS_KEY_ID="..."\nexport AWS_SECRET_ACCESS_KEY="..."\nexport AWS_REGION="eu-central-1"\n\n# Или через AWS CLI profile\naws configure --profile terraform\nexport AWS_PROFILE=terraform\n\n# В CI/EKS — через IAM role (лучше всего, нет ключей вообще)',
                },
                { type: 'note', text: 'Никогда не пишите AWS-ключи в .tf-файлы. Используйте env vars (TF_VAR_aws_access_key_id / AWS_ACCESS_KEY_ID), IAM-роли (для EC2/EKS) или OIDC (для GitHub Actions). default_tags — удобно: теги автоматически на все ресурсы.' },
                {
                  type: 'p',
                  text: 'AWS-провайдер ищет креды по цепочке: переменные окружения → общий файл `~/.aws/credentials` и профиль `AWS_PROFILE` → SSO → web identity (OIDC) → роль задачи ECS/EKS → instance metadata. Цепочка не «выбирает лучший вариант», а берёт первый найденный. Поэтому в CI самый надёжный способ — OIDC: явно указать `role-to-assume` и не иметь статических ключей вовсе.',
                },
                {
                  type: 'code',
                  caption: 'Провайдер с assume_role, alias и default_tags',
                  lang: 'hcl',
                  code: 'provider "aws" {\n  region = var.region\n\n  default_tags {\n    tags = {\n      Project   = var.project\n      Env       = var.env\n      ManagedBy = "terraform"\n    }\n  }\n}\n\n# Второй аккаунт через assume_role\nprovider "aws" {\n  alias  = "audit"\n  region = "eu-central-1"\n\n  assume_role {\n    role_arn     = "arn:aws:iam::999999999:role/AuditReadOnly"\n    session_name = "terraform-audit"\n  }\n}',
                },
                {
                  type: 'table',
                  caption: 'Источник кредов: когда и чем рискован',
                  head: ['Источник', 'Когда', 'Риск'],
                  rows: [
                    ['Переменные окружения', 'локально, быстрый старт', 'утечка через логи и историю shell'],
                    ['AWS_PROFILE + SSO', 'разработка в команде', 'протухший токен, человеческий фактор'],
                    ['OIDC (web identity)', 'CI/CD', 'минимальный: креды живут минуты'],
                    ['IAM role инстанса', 'EC2/EKS (IRSA)', 'широкие права роли при ошибке политики'],
                    ['Ключи в .tf или tfvars', 'никогда', 'критический: попадают в Git и state'],
                  ],
                },
                {
                  type: 'note',
                  text: '`default_tags` удобны, но помните: они не переопределяют теги, заданные в ресурсе, и не убирают теги, поставленные вне Terraform. Если какой-то сервис сам меняет теги, добавьте его в `ignore_tags`, иначе получите постоянный дрейф в плане.',
                },
              ],
            },
            {
              id: 'tf-l13-s2',
              title: 'VPC + EC2 + S3',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Типичная база',
                  code: '# VPC\nresource "aws_vpc" "main" {\n  cidr_block = "10.0.0.0/16"\n  tags = { Name = "main-vpc" }\n}\n\n# Публичная подсеть\nresource "aws_subnet" "public" {\n  vpc_id                  = aws_vpc.main.id\n  cidr_block              = "10.0.1.0/24"\n  map_public_ip_on_launch = true\n  availability_zone       = "eu-central-1a"\n}\n\n# Security group\nresource "aws_security_group" "web" {\n  vpc_id = aws_vpc.main.id\n  ingress {\n    from_port   = 80\n    to_port     = 80\n    protocol    = "tcp"\n    cidr_blocks = ["0.0.0.0/0"]\n  }\n  egress {\n    from_port   = 0\n    to_port     = 0\n    protocol    = "-1"\n    cidr_blocks = ["0.0.0.0/0"]\n  }\n}\n\n# EC2\nresource "aws_instance" "web" {\n  ami                    = data.aws_ami.ubuntu.id\n  instance_type          = "t3.micro"\n  subnet_id              = aws_subnet.public.id\n  vpc_security_group_ids = [aws_security_group.web.id]\n  tags = { Name = "web-1" }\n}\n\n# S3\nresource "aws_s3_bucket" "static" {\n  bucket = "myapp-static-${random_id.suffix.hex}"\n}\n\nresource "random_id" "suffix" {\n  byte_length = 4\n}',
                },
                { type: 'note', text: 'S3 bucket names глобально уникальны — используйте random_id или добавляйте имя проекта/аккаунта. Иначе `BucketAlreadyExists` от чужого проекта. random_id.suffix.hex даёт 8 случайных символов.' },
                {
                  type: 'p',
                  text: 'В AWS многое решается структурой, а не аргументами: подсети удобно делать `for_each` по списку AZ из `data.aws_availability_zones`, правила security group — отдельными ресурсами `aws_vpc_security_group_ingress_rule` (инлайновый `ingress` конфликтует с ними), а S3 в провайдере 4+ разбит на `aws_s3_bucket_*`. NAT-шлюз стоит денег за час и за гигабайт, поэтому в dev его часто делают один на все AZ.',
                },
                {
                  type: 'code',
                  caption: 'Подсети по AZ, отдельное правило SG, S3 частями',
                  lang: 'hcl',
                  code: 'data "aws_availability_zones" "available" {\n  state = "available"\n}\n\nresource "aws_subnet" "public" {\n  for_each = { for i, az in slice(data.aws_availability_zones.available.names, 0, 3) :\n               az => cidrsubnet(var.cidr, 8, i) }\n\n  vpc_id                  = aws_vpc.main.id\n  availability_zone       = each.key\n  cidr_block              = each.value\n  map_public_ip_on_launch = false\n}\n\nresource "aws_vpc_security_group_ingress_rule" "https" {\n  security_group_id = aws_security_group.web.id\n  cidr_ipv4         = "0.0.0.0/0"\n  from_port         = 443\n  to_port           = 443\n  ip_protocol       = "tcp"\n}\n\nresource "aws_s3_bucket" "data" {\n  bucket_prefix = "${var.project}-"   # уникальность при пересоздании\n  force_destroy = false\n}\n\nresource "aws_s3_bucket_versioning" "data" {\n  bucket = aws_s3_bucket.data.id\n  versioning_configuration { status = "Enabled" }\n}',
                },
                {
                  type: 'table',
                  caption: 'Ловушки AWS-провайдера',
                  head: ['Ловушка', 'Симптом', 'Решение'],
                  rows: [
                    ['`bucket` без уникальности', 'BucketAlreadyExists', '`bucket_prefix` или random_id'],
                    ['Инлайн `ingress` + отдельные правила', 'постоянный diff и конфликт', 'выбрать один стиль: отдельные ресурсы'],
                    ['IMDSv1', 'предупреждение безопасности', '`metadata_options { http_tokens = "required" }`'],
                    ['Смена AMI в EC2', '`-/+` с простоем', '`create_before_destroy` + `name_prefix`'],
                    ['Один state на сеть и БД', 'риск при изменении сети', 'разделить state по слоям'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило для stateful-ресурсов (RDS, EBS, S3 с данными): отдельный state, `deletion_protection`, `prevent_destroy` и никакого `force_destroy` по умолчанию. Тогда ошибка в конфигурации приложения не может задеть базу, а `terraform destroy` по ошибке в dev-каталоге не сносит прод.',
                },
              ],
            },
            {
              id: 'tf-l13-s3',
              title: 'Проверь себя: credentials',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как правильно передавать AWS credentials в Terraform?',
                options: [
                  { id: 'a', text: 'Захардкодить в main.tf' },
                  { id: 'b', text: 'Через env vars (AWS_ACCESS_KEY_ID) или IAM-роль' },
                  { id: 'c', text: 'В README.md' },
                  { id: 'd', text: 'В git commit message' },
                ],
                correct: ['b'],
                explanation:
                  'Credentials — только через env vars (AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY), ~/.aws/credentials, IAM-роль на EC2/EKS или OIDC в CI. В .tf-файлы и в Git — никогда.',
              },
            },
            {
              id: 'tf-l13-s4',
              title: 'data sources: читать существующее',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'data-блоки читают существующую инфраструктуру, не создавая её. Классика: взять актуальный AMI Ubuntu, найти VPC по тегу, прочитать секрет из Secrets Manager. Data source всегда только читает.' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Три полезных data source',
                  code: '# 1. Актуальный AMI Ubuntu\n data "aws_ami" "ubuntu" {\n  most_recent = true\n  owners      = ["099720109477"]   # Canonical\n  filter {\n    name   = "name"\n    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]\n  }\n}\n\n# 2. Существующий VPC по тегу\n data "aws_vpc" "existing" {\n  tags = { Name = "legacy-vpc" }\n}\n\n# 3. Секрет из Secrets Manager\n data "aws_secretsmanager_secret_version" "db" {\n  secret_id = "prod/db/password"\n}\n\n# Использование:\n# data.aws_ami.ubuntu.id\n# data.aws_vpc.existing.id\n# data.aws_secretsmanager_secret_version.db.secret_string',
                },
                {
                  type: 'list',
                  items: [
                    'data — только читает, никогда не создаёт и не удаляет',
                    'Классика: AMI (актуальный), VPC (существующий), Secrets Manager',
                    'Читается при plan и apply — значение может меняться между запусками',
                    'В state сохраняется только то, что прочитали (не управляется Terraform)',
                  ],
                },
                { type: 'note', text: 'Антипаттерн: `data "aws_ami"` без most_recent = true и без фильтра — вы получите «первую попавшуюся» AMI, и каждый apply может создавать новый EC2. Всегда фильтруйте по имени + owner.' },
                {
                  type: 'p',
                  text: 'Data-источник читает существующее и не управляет им: значение попадает в state как атрибут вычисления, но при удалении или изменении ресурса Terraform не будет его «чинить». Большинство данных читается во время plan, поэтому `data` может упасть на правах до того, как вы увидите diff. `aws_iam_policy_document` — особый случай: это data-источник, который собирает JSON политики из аргументов, избавляя от ручных heredoc.',
                },
                {
                  type: 'code',
                  caption: 'Чтение существующего и сборка политики',
                  lang: 'hcl',
                  code: 'data "aws_caller_identity" "current" {}\ndata "aws_region" "current" {}\n\ndata "aws_iam_policy_document" "read_bucket" {\n  statement {\n    actions   = ["s3:GetObject", "s3:ListBucket"]\n    resources = [aws_s3_bucket.data.arn, "${aws_s3_bucket.data.arn}/*"]\n    principals {\n      type        = "AWS"\n      identifiers = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"]\n    }\n  }\n}\n\nresource "aws_s3_bucket_policy" "data" {\n  bucket = aws_s3_bucket.data.id\n  policy = data.aws_iam_policy_document.read_bucket.json\n}\n\noutput "bucket_url" {\n  value = "https://${aws_s3_bucket.data.bucket}.s3.${data.aws_region.current.name}.amazonaws.com"\n}',
                },
                {
                  type: 'table',
                  caption: 'Data source: что даёт и чем опасен',
                  head: ['Data source', 'Что даёт', 'Подвох'],
                  rows: [
                    ['aws_ami', 'актуальный образ', 'без owners и фильтра — случайный результат'],
                    ['aws_availability_zones', 'список AZ', 'меняется между регионами и аккаунтами'],
                    ['aws_caller_identity', 'account_id, arn', 'часто нужен для политик'],
                    ['aws_secretsmanager_secret_version', 'секрет', 'попадает в state открытым текстом'],
                    ['aws_iam_policy_document', 'JSON политики', 'пересобирается при каждом plan'],
                    ['aws_vpc (по тегу)', 'существующая сеть', 'несколько совпадений — ошибка'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Data-источники замедляют plan: каждый вызов — обращение к API, а на больших конфигурациях их сотни. «Неизвестное до apply» значение data, зависящего от создаваемого ресурса, приводит к тому, что часть плана нельзя вычислить заранее, — такие места лучше явно помечать в коде комментарием.',
                },
              ],
            },
            {
              id: 'tf-l13-s5',
              title: 'Проверь себя: data sources',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про data-блоки в Terraform?',
                options: [
                  { id: 'a', text: 'Только читают существующую инфраструктуру, не создают' },
                  { id: 'b', text: 'Классика: актуальный AMI, существующий VPC, секрет из Secrets Manager' },
                  { id: 'c', text: 'Создают дубликат ресурса в state' },
                  { id: 'd', text: 'Читаются при plan и apply, значение может меняться' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'data — read-only (a), классические примеры (b), значение перечитывается (d). Дубликат в state (c) — неверно: data не управляет ресурсом, только читает. Если нужен «снимок» — `lifecycle { ignore_changes }` на ресурсе, но это другое.',
              },
            },
          ],
        },
        {
          id: 'tf-l14',
          title: 'Импорт существующих ресурсов',
          minutes: 30,
          steps: [
            {
              id: 'tf-l14-s1',
              title: 'terraform import',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Сценарий: в AWS руками создан bucket/EC2. Теперь нужно взять его под управление Terraform, не пересоздавая. terraform import добавляет существующий ресурс в state. Но конфиг .tf всё равно надо написать руками — Terraform не сгенерирует его.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Классический import',
                  code: '# 1. Написать .tf-конфиг вручную\ncat > s3.tf <<EOF\nresource "aws_s3_bucket" "existing" {\n  bucket = "my-existing-bucket"\n}\nEOF\n\n# 2. Импортировать в state\nterraform import aws_s3_bucket.existing my-existing-bucket\n\n# 3. Проверить, что plan пустой\nterraform plan\n# No changes. Your infrastructure matches the configuration.',
                },
                { type: 'note', text: 'Раньше import был болью: импортируешь, а plan показывает кучу diff (потому что конфиг не совпадает с реальностью). Terraform 1.5+ добавил import-блоки — можно импортировать прямо в конфиге.' },
                {
                  type: 'p',
                  text: '`terraform import <адрес> <id>` записывает существующий ресурс в state: он не создаёт инфраструктуру, не меняет её и не генерирует конфигурацию. После импорта нужен второй шаг — привести `.tf` в соответствие реальности, иначе первый же plan покажет изменения (часто destructive). Формат ID задаёт провайдер, и он не унифицирован: для бакета это имя, для правила SG — составной идентификатор, для модульного ресурса — полный адрес.',
                },
                {
                  type: 'code',
                  caption: 'Импорт и приведение конфигурации',
                  lang: 'bash',
                  code: '# 1. Конфиг уже должен существовать\n# resource "aws_s3_bucket" "data" { bucket = "my-existing-bucket" }\nterraform import aws_s3_bucket.data my-existing-bucket\n\n# 2. Составной ID и импорт в модуль\nterraform import aws_vpc_security_group_ingress_rule.https \\\n  sg-0abc123/10.0.0.0/0/443/443/tcp\nterraform import module.network.aws_subnet.public[0] subnet-0a1b2c\n\n# 3. Итерация до пустого плана\nterraform plan\n# 4. Если расхождения большие — сгенерировать черновик конфига\nterraform plan -generate-config-out=generated.tf',
                },
                {
                  type: 'table',
                  caption: 'Форматы ID у разных ресурсов',
                  head: ['Ресурс', 'Формат ID', 'Пример'],
                  rows: [
                    ['aws_s3_bucket', 'имя бакета', 'my-existing-bucket'],
                    ['aws_instance', 'instance-id', 'i-0abc123'],
                    ['aws_db_instance', 'идентификатор RDS', 'app-prod'],
                    ['aws_vpc_security_group_ingress_rule', 'sg/cidr/port/port/proto', 'sg-0abc/0.0.0.0/0/443/443/tcp'],
                    ['aws_iam_role_policy_attachment', 'role/policy-arn', 'app-role/arn:aws:iam::aws:policy/...'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Импорт не переносит теги и служебные атрибуты «как в конфиге» — он копирует реальность в state. Поэтому после импорта проверьте план на `~` по тегам и `-/+` по критичным полям, и только потом применяйте. Импортированный ресурс до первого успешного plan фактически не защищён от случайного удаления.',
                },
              ],
            },
            {
              id: 'tf-l14-s2',
              title: 'import-блоки (Terraform 1.5+)',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'import-блок',
                  code: '# import.tf\nimport {\n  to = aws_s3_bucket.existing\n  id = "my-existing-bucket"\n}\n\nresource "aws_s3_bucket" "existing" {\n  bucket = "my-existing-bucket"\n}',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверить и применить',
                  code: '# plan покажет: 1 to import, 0 to add, 0 to change, 0 to destroy\nterraform plan\n\n# Применить — ресурс попадёт в state\nterraform apply\n\n# Если plan показывает diff — поправить .tf-конфиг\n# (Terraform 1.7+ умеет генерировать конфиг: terraform plan -generate-config-out=imported.tf)',
                },
                { type: 'note', text: '`terraform plan -generate-config-out=new.tf` — killer feature 1.7+: Terraform сам сгенерирует .tf-конфиг для импортируемого ресурса. Останется только убрать лишнее. Это резко снижает порог входа в import.' },
                {
                  type: 'p',
                  text: 'Import-блок переносит импорт в декларативный код: `to = <адрес>`, `id = <идентификатор>`. Он живёт в Git, проходит ревью, повторяем в новом окружении и с 1.7 поддерживает `for_each`. Требования: соответствующий `resource` должен быть объявлен в конфигурации, а `id` — известен на этапе plan. После успешного apply блок можно оставить (он идемпотентен) или удалить, а эффект останется в state.',
                },
                {
                  type: 'code',
                  caption: 'Массовый импорт через for_each',
                  lang: 'hcl',
                  code: 'locals {\n  buckets = {\n    logs      = "my-project-logs"\n    backups   = "my-project-backups"\n    artifacts = "my-project-artifacts"\n  }\n}\n\nimport {\n  for_each = local.buckets\n  to       = aws_s3_bucket.data[each.key]\n  id       = each.value\n}\n\nresource "aws_s3_bucket" "data" {\n  for_each = local.buckets\n  bucket   = each.value\n}\n\n# Проверка: plan должен показать импорт без создания\n# Plan: 3 to import, 0 to add, 0 to change, 0 to destroy.',
                },
                {
                  type: 'table',
                  caption: 'CLI-импорт против import-блока',
                  head: ['Критерий', 'terraform import', 'import-блок'],
                  rows: [
                    ['Ревью в PR', 'нет, действие вне Git', 'есть, блок виден в диффе'],
                    ['Повторяемость', 'ручной шаг на каждое окружение', 'apply воспроизводит импорт'],
                    ['Массовость', 'по одному вызову', 'for_each по карте'],
                    ['Откат', 'state rm', 'удалить блок из кода'],
                    ['Риск забыть конфиг', 'высокий', 'низкий: без ресурса блок не сработает'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Безопасный порядок внедрения: отдельный PR только с import-блоками и ресурсами, plan с «N to import, 0 to add/change/destroy», ревью, apply. Если plan показывает изменения, значит конфиг не совпадает с реальностью — исправляйте конфиг, а не отключайте импорт.',
                },
              ],
            },
            {
              id: 'tf-l14-s3',
              title: 'Проверь себя: import',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает terraform import?',
                options: [
                  { id: 'a', text: 'Создаёт новый ресурс в облаке' },
                  { id: 'b', text: 'Добавляет существующий ресурс в state, чтобы Terraform начал им управлять' },
                  { id: 'c', text: 'Удаляет ресурс из облака' },
                  { id: 'd', text: 'Скачивает конфиг из облака' },
                ],
                correct: ['b'],
                explanation:
                  'import — «взять под управление». Ресурс уже существует (создан руками/другим инструментом), Terraform добавляет его в state. Конфиг .tf пишется отдельно (или генерируется через -generate-config-out).',
              },
            },
            {
              id: 'tf-l14-s4',
              title: 'moved-блоки: переименование без потерь',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Отдельная боль: переименовать ресурс в конфиге (aws_instance.web → aws_instance.frontend). Без moved-блока Terraform увидит «удалить web, создать frontend» — то есть пересоздаст EC2. moved-блок говорит: «это тот же ресурс, просто переименовали».' },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'moved-блок (Terraform 1.1+)',
                  code: '# Было: resource "aws_instance" "web" { ... }\n# Стало: resource "aws_instance" "frontend" { ... }\n\nmoved {\n  from = aws_instance.web\n  to   = aws_instance.frontend\n}\n\n# Terraform при plan покажет:\n# aws_instance.web has moved to aws_instance.frontend',
                },
                {
                  type: 'list',
                  items: [
                    'moved — «переименование без пересоздания»',
                    'Полезно при рефакторинге конфигов (web → frontend)',
                    'Работает для любого ресурса и для module',
                    'Без moved — Terraform пересоздаст ресурс (потенциальная потеря данных)',
                    'После успешного apply moved-блок можно удалить (он уже сработал)',
                  ],
                },
                { type: 'note', text: 'В командах с долгой историей — moved-блоки живут в отдельном файле moved.tf и накапливаются. Это дешёвая страховка от «а почему EC2 пересоздался?». На собеседовании middle DevOps спросят.' },
                {
                  type: 'p',
                  text: '`moved` меняет адрес объекта в state, не трогая реальную инфраструктуру: Terraform видит, что `from` и `to` — один и тот же объект, и просто переписывает запись. Блок работает для managed-ресурсов, data-источников и модулей, а адреса могут включать индексы (`aws_instance.web[0]`, `module.vpc["prod"]`). Блоков может быть несколько, в том числе цепочкой: `a → b`, затем `b → c`.',
                },
                {
                  type: 'code',
                  caption: 'moved: переименование, перенос в модуль, count → for_each',
                  lang: 'hcl',
                  code: '# 1. Переименование ресурса\nmoved {\n  from = aws_instance.web\n  to   = aws_instance.frontend\n}\n\n# 2. Перенос ресурса в модуль (адрес дополняется именем модуля)\nmoved {\n  from = aws_subnet.public\n  to   = module.network.aws_subnet.public\n}\n\n# 3. count -> for_each: адрес индекса меняется на ключ\nmoved {\n  from = aws_instance.web[0]\n  to   = aws_instance.web["api"]\n}\n\n# План после moved не содержит -/+:\n# aws_instance.web has moved to aws_instance.frontend',
                },
                {
                  type: 'table',
                  caption: 'Задача → инструмент',
                  head: ['Задача', 'Инструмент', 'Комментарий'],
                  rows: [
                    ['Переименовать ресурс', 'moved', 'адрес меняется, объект остаётся'],
                    ['Перенести в модуль', 'moved с адресом module.*', 'модуль должен быть объявлен'],
                    ['count → for_each', 'moved по индексам', 'по одному блоку на объект'],
                    ['Вынести ресурс из state', 'removed (1.7+) или state rm', 'ресурс остаётся в облаке'],
                    ['Разделить state на два', 'removed + import', 'или state pull/push'],
                    ['Перенести между разными state', 'state mv / import-блоки', 'moved между state не работает'],
                  ],
                },
                {
                  type: 'note',
                  text: 'moved-блоки живут в коде до тех пор, пока изменение не применено во всех окружениях: удалите блок раньше — и следующее окружение увидит «удалить и создать». Практика зрелых команд — отдельный `moved.tf`, который чистят на релизном цикле, когда все среды обновлены.',
                },
              ],
            },
            {
              id: 'tf-l14-s5',
              title: 'Проверь себя: moved',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен moved-блок?',
                options: [
                  { id: 'a', text: 'Переместить state между backend' },
                  { id: 'b', text: 'Переименовать ресурс в конфиге без пересоздания' },
                  { id: 'c', text: 'Переместить ресурс в другой регион' },
                  { id: 'd', text: 'Удалить ресурс' },
                ],
                correct: ['b'],
                explanation:
                  'moved сообщает Terraform: «это тот же ресурс, просто новое имя». Без него при переименовании Terraform выполнит `-/+` (удалить и создать). С moved — просто обновит state, ресурс продолжит жить.',
              },
            },
          ],
        },
        {
          id: 'tf-l15',
          title: 'Best practices: fmt, validate, tflint',
          minutes: 30,
          steps: [
            {
              id: 'tf-l15-s1',
              title: 'Встроенные инструменты',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'fmt, validate, plan',
                  code: '# Форматирование (2 пробела, выравнивание =)\nterraform fmt -recursive\n\n# Валидация синтаксиса (без обращения к облаку)\nterraform validate\n\n# Проверка плана\nterraform plan -detailed-exitcode\n# 0 — нет изменений, 1 — ошибка, 2 — есть изменения (для CI)',
                },
                {
                  type: 'list',
                  items: [
                    'terraform fmt — стандартизирует форматирование, убирает разногласия в команде',
                    'terraform validate — ловит синтаксические ошибки и опечатки в аргументах',
                    'terraform plan -detailed-exitcode — удобно в CI: упасть, если есть drift',
                    'Всё это — бесплатно и встроено в Terraform',
                  ],
                },
                {
                  type: 'p',
                  text: '`terraform fmt` приводит код к каноническому виду (два пробела, выравнивание `=`, сортировка аргументов по необходимости) и не меняет смысл; в CI используют `-check -diff -recursive`. `terraform validate` проверяет конфигурацию по схемам провайдеров, но требует выполненного `init` и не обращается к API. `terraform plan -detailed-exitcode` возвращает 0 (нет изменений), 1 (ошибка) и 2 (изменения есть) — это и есть машинный интерфейс для пайплайна.',
                },
                {
                  type: 'table',
                  caption: 'Встроенные проверки и их пределы',
                  head: ['Команда', 'Что проверяет', 'Нужен init', 'Ненулевой код когда'],
                  rows: [
                    ['fmt -check', 'формат', 'нет', 'формат не совпадает'],
                    ['validate', 'типы, ссылки, схема провайдера', 'да', 'ошибка конфигурации'],
                    ['plan', 'сходимость с реальностью', 'да', 'ошибка или есть изменения (с -detailed-exitcode)'],
                    ['plan -refresh=false', 'diff без чтения облака', 'да', 'ошибка'],
                    ['test', 'сценарии из *.tftest.hcl', 'да', 'провалён assert'],
                  ],
                },
                {
                  type: 'code',
                  caption: '.pre-commit-config.yaml: быстрый локальный барьер',
                  lang: 'yaml',
                  code: 'repos:\n  - repo: https://github.com/antonbabenko/pre-commit-terraform\n    rev: v1.92.0\n    hooks:\n      - id: terraform_fmt\n      - id: terraform_validate\n      - id: terraform_tflint\n        args: [--args=--recursive]\n      - id: terraform_checkov\n        args: [--args=--quiet]\n      - id: terraform_docs\n        args: [--hook-config=--path-to-file=README.md]',
                },
                {
                  type: 'note',
                  text: '`validate` не ловит логические ошибки: валидный CIDR `10.0.0.0/33`, порт `70000`, публичный бакет — всё это пройдёт проверку схемы. Именно поэтому статические линтеры и политики не дублируют validate, а дополняют его. И наоборот: tflint не заменяет plan — он не знает текущего состояния.',
                },
              ],
            },
            {
              id: 'tf-l15-s2',
              title: 'tflint, checkov, terraform-docs',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Дополнительные инструменты',
                  head: ['Инструмент', 'Что проверяет', 'Установка'],
                  rows: [
                    ['tflint', 'Провайдер-специфичные правила (устаревшие типы EC2, invalid instance types)', 'brew install tflint'],
                    ['checkov', 'Security: открытые S3, публичные security groups', 'pip install checkov'],
                    ['tfsec', 'Security (альтернатива checkov, встроен в trivy)', 'brew install tfsec'],
                    ['terraform-docs', 'Автогенерация README из variables/outputs', 'brew install terraform-docs'],
                    ['infracost', 'Сколько будет стоить apply', 'brew install infracost'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Типичный pre-commit',
                  code: 'terraform fmt -check -recursive\ntflint --recursive\ncheckov -d . --framework terraform\nterraform validate\ntrivy config .   # если используете trivy',
                },
                { type: 'note', text: 'tflint и checkov — самые важные. tflint ловит провайдер-специфичные ошибки (t3.nano не существует в регионе). checkov — security (публичный S3, открытый 22 порт). infracost — «сколько это будет стоить» до apply.' },
                {
                  type: 'p',
                  text: 'tflint работает по AST и схемам провайдеров: ловит несуществующие типы инстансов, устаревшие аргументы, отсутствующие теги (через правила), а с плагинами — ошибки уровня AWS/GCP. checkov и trivy проверяют безопасность: публичные бакеты, открытые порты, отсутствие шифрования, слабые политики. terraform-docs генерирует README из кода. infracost считает стоимость плана до apply, а conftest с политиками OPA проверяет план как данные.',
                },
                {
                  type: 'table',
                  caption: 'Инструмент → категория → пример находки',
                  head: ['Инструмент', 'Категория', 'Пример находки'],
                  rows: [
                    ['tflint', 'качество/провайдер', 'instance_type t3.nano не существует в регионе'],
                    ['checkov', 'безопасность', 'CKV_AWS_20: S3 bucket публично доступен'],
                    ['trivy config', 'безопасность', 'контейнер запускается от root в ECS-задаче'],
                    ['terraform-docs', 'документация', 'inputs/outputs не описаны'],
                    ['infracost', 'стоимость', 'план добавляет NAT gateway на 32$/мес'],
                    ['conftest (OPA)', 'политики', 'запрещены теги без owner'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Полный статический прогон и политика на плане',
                  lang: 'bash',
                  code: 'terraform fmt -check -recursive\nterraform init -backend=false      # для validate без backend\ntflint --init && tflint --recursive\ncheckov -d . --framework terraform --compact --output sarif > checkov.sarif\n\n# Политика проверяет именно план: что реально изменится\nterraform plan -out=tfplan\nterraform show -json tfplan > plan.json\nconftest test plan.json --policy ./policies',
                },
                {
                  type: 'note',
                  text: 'Policy as code на плане сильнее статики: статический анализ видит текст конфигурации, а политика на плане — итоговые действия (`delete`, `replace`) по конкретным адресам. Типовое правило: запрет `delete` для ресурсов с тегом `protected=true`, запрет `replace` на RDS, обязательные теги в изменениях.',
                },
              ],
            },
            {
              id: 'tf-l15-s3',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие инструменты проверяют безопасность Terraform-конфигов?',
                options: [
                  { id: 'a', text: 'checkov' },
                  { id: 'b', text: 'tfsec' },
                  { id: 'c', text: 'terraform-docs' },
                  { id: 'd', text: 'tflint' },
                ],
                correct: ['a', 'b'],
                explanation:
                  'checkov и tfsec — security-сканеры: публичные S3, открытые порты, отсутствие шифрования. terraform-docs — генерация документации. tflint — провайдер-специфичные правила (не security в первую очередь).',
              },
            },
            {
              id: 'tf-l15-s4',
              title: 'Структура репозитория Terraform',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Terraform-проект — это не «папка с .tf-файлами». Стандартная структура делает его воспроизводимым между командами и окружениями.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Типичная структура',
                  code: 'infra/\n├── modules/           # переиспользуемые модули\n│   ├── vpc/\n│   ├── eks/\n│   └── rds/\n├── envs/\n│   ├── dev/\n│   │   ├── main.tf\n│   │   ├── backend.tf\n│   │   ├── terraform.tfvars\n│   │   └── versions.tf\n│   ├── staging/\n│   └── prod/\n├── .tflint.hcl\n├── .pre-commit-config.yaml\n└── README.md',
                },
                {
                  type: 'list',
                  items: [
                    'modules/ — без state, только код (переиспользуется)',
                    'envs/<env>/ — со своим backend.tf и terraform.tfvars',
                    'versions.tf — required_providers, версия Terraform',
                    '.tflint.hcl — конфиг линтера',
                    '.pre-commit-config.yaml — fmt + tflint + checkov в git pre-commit',
                  ],
                },
                { type: 'note', text: 'Антипаттерн: всё в одном main.tf на 500 строк. Читать невозможно, править страшно. Разделяйте: backend.tf, providers.tf, variables.tf, main.tf, outputs.tf — по назначению, а не «всё в кучу».' },
                {
                  type: 'p',
                  text: 'Раскладка репозитория повторяет слои инфраструктуры: bootstrap (бакет state, роли для CI) → global (IAM, DNS, организационные настройки) → network (VPC, пиринг) → platform (EKS, RDS, очереди) → приложения. Границы state проводят там, где меняются владелец, частота изменений или blast radius — а не там, где «удобно разложить файлы».',
                },
                {
                  type: 'code',
                  caption: 'Раскладка с явными слоями',
                  lang: 'text',
                  code: 'infra/\n├── bootstrap/            # state bucket, IAM для CI — применяется вручную 1 раз\n│   └── main.tf\n├── global/               # DNS-зона, IAM, org-настройки\n│   └── prod/\n├── envs/\n│   ├── prod/\n│   │   ├── network/      # VPC, subnets — меняется редко\n│   │   ├── platform/     # EKS, RDS — меняется при релизах платформы\n│   │   └── apps/         # сервисы приложений\n│   └── staging/\n├── modules/              # общий код без state\n│   ├── network/\n│   └── service/\n└── .github/workflows/    # пайплайны по каталогам (paths-фильтры)',
                },
                {
                  type: 'table',
                  caption: 'Слой → содержимое → ритм изменений',
                  head: ['Слой', 'Что содержит', 'Как часто меняется', 'Кто владеет'],
                  rows: [
                    ['bootstrap', 'state bucket, роли CI', 'почти никогда', 'платформа'],
                    ['global', 'DNS, IAM, org', 'редко', 'платформа/безопасность'],
                    ['network', 'VPC, маршруты, пиринг', 'редко', 'сетевая команда'],
                    ['platform', 'EKS, RDS, очереди', 'при релизах платформы', 'платформа'],
                    ['apps', 'сервисы приложений', 'ежедневно', 'продуктовые команды'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Слишком крупный state увеличивает время plan и blast radius, слишком мелкий — количество init и связей. Ориентир: state на 50–200 ресурсов, один владелец, предсказуемое время plan до минуты. Связи между слоями — через outputs и `data`-источники, а не через один общий state.',
                },
              ],
            },
            {
              id: 'tf-l15-s5',
              title: 'Проверь себя: структура',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте папку/файл и его назначение',
                pairs: [
                  { left: 'modules/', right: 'Переиспользуемые модули без state' },
                  { left: 'envs/prod/', right: 'Окружение prod со своим backend.tf' },
                  { left: 'versions.tf', right: 'required_providers и версия Terraform' },
                  { left: '.pre-commit-config.yaml', right: 'fmt + tflint + checkov в pre-commit' },
                ],
                explanation:
                  'modules/ — код. envs/<env>/ — окружение со своим state. versions.tf — версии провайдеров. pre-commit — автоматические проверки до коммита. Стандартная структура — половина успеха при работе в команде.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m6 — CI/CD и безопасность
    // ─────────────────────────────────────────────
    {
      id: 'tf-m6',
      title: 'Terraform в CI/CD',
      lessons: [
        {
          id: 'tf-l16',
          title: 'Pipeline: plan в PR, apply в main',
          minutes: 30,
          steps: [
            {
              id: 'tf-l16-s1',
              title: 'Типичный CI-flow',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'PR: plan, main: apply',
                  code: 'graph LR\n  PR["Pull Request"] --> Plan["terraform plan<br/>(комментарий в PR)"]\n  Plan --> Review["Ревью diff"]\n  Review --> Merge["Merge в main"]\n  Merge --> Apply["terraform apply<br/>(saved plan)"]\n  Apply --> State[("Remote state<br/>S3 + lock")]',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/workflows/terraform.yml',
                  code: 'name: Terraform\non:\n  pull_request:\n    paths: ["infra/**"]\n  push:\n    branches: [main]\n    paths: ["infra/**"]\n\njobs:\n  plan:\n    if: github.event_name == \'pull_request\'\n    runs-on: ubuntu-latest\n    defaults: { run: { working-directory: infra } }\n    steps:\n      - uses: actions/checkout@v4\n      - uses: hashicorp/setup-terraform@v3\n        with: { terraform_version: 1.9.0 }\n      - run: terraform init\n      - run: terraform fmt -check -recursive\n      - run: terraform validate\n      - run: terraform plan -out=tfplan\n        env:\n          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}\n          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}\n      - uses: actions/upload-artifact@v4\n        with: { name: tfplan, path: infra/tfplan }\n\n  apply:\n    if: github.ref == \'refs/heads/main\' && github.event_name == \'push\'\n    runs-on: ubuntu-latest\n    environment: production\n    defaults: { run: { working-directory: infra } }\n    steps:\n      - uses: actions/checkout@v4\n      - uses: hashicorp/setup-terraform@v3\n      - run: terraform init\n      - run: terraform apply -auto-approve\n        env:\n          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}\n          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}',
                },
                { type: 'note', text: 'Правило: plan на PR (для ревью), apply только на main. И apply должен применяться к тому же плану, что ревьюили. С `-out=tfplan` и артефактом — plan и apply гарантированно совпадают.' },
                {
                  type: 'p',
                  text: 'Правильный поток разделяет «посмотреть» и «применить». В PR запускаются статические проверки и `plan`, результат публикуется комментарием и сохраняется артефактом. После ревью и merge в main apply выполняется из сохранённого плана — это гарантирует, что применяется именно то, что видели ревьюеры, а не пересчитанный заново план на другом коммите.',
                },
                {
                  type: 'code',
                  caption: 'GitHub Actions: plan в PR, apply из артефакта',
                  lang: 'yaml',
                  code: 'name: terraform\non:\n  pull_request: { paths: ["infra/**"] }\n  push: { branches: [main], paths: ["infra/**"] }\n\npermissions:\n  id-token: write      # OIDC\n  contents: read\n  pull-requests: write\n\njobs:\n  plan:\n    if: github.event_name == \'pull_request\'\n    runs-on: ubuntu-latest\n    defaults: { run: { working-directory: infra/envs/prod } }\n    steps:\n      - uses: actions/checkout@v4\n      - uses: aws-actions/configure-aws-credentials@v4\n        with: { role-to-assume: arn:aws:iam::123:role/gha-tf, aws-region: eu-central-1 }\n      - run: terraform init -backend-config=backend.hcl\n      - run: terraform plan -out=tfplan -detailed-exitcode || [ $? -eq 2 ]\n      - uses: actions/upload-artifact@v4\n        with: { name: tfplan-prod, path: infra/envs/prod/tfplan }\n\n  apply:\n    if: github.ref == \'refs/heads/main\'\n    needs: plan\n    environment: prod      # required reviewers + защита\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/download-artifact@v4\n        with: { name: tfplan-prod }\n      - run: terraform apply tfplan',
                },
                {
                  type: 'table',
                  caption: 'Стадии пайплайна и что они гарантируют',
                  head: ['Стадия', 'Команда', 'Гарантия'],
                  rows: [
                    ['Линт', 'fmt, validate, tflint, checkov', 'код корректен и безопасен по правилам'],
                    ['Политики', 'conftest/OPA на plan.json', 'изменения соответствуют регламенту'],
                    ['План', 'plan -out + артефакт', 'изменения видны до применения'],
                    ['Ревью', 'approve в PR + environment', 'человек подтвердил изменения'],
                    ['Apply', 'apply tfplan', 'применено ровно то, что ревьюили'],
                  ],
                },
                {
                  type: 'note',
                  text: 'План из PR не применяется после merge: он привязан к коммиту и state того момента. В main запускается новый plan и новый apply (в одном job или в двух с артефактом). Для PR из форков секреты недоступны — такие PR либо не запускают план, либо получают read-only-проверки, а план выполняет мейнтейнер.',
                },
              ],
            },
            {
              id: 'tf-l16-s2',
              title: 'Atlantis и Terraform Cloud',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Atlantis (open-source) — self-hosted бот: `atlantis plan` в PR, `atlantis apply` после approve',
                    'Terraform Cloud / Enterprise — managed: plan/apply в UI, policy as code (Sentinel), audit',
                    'Spacelift, Env0, Scalr — коммерческие альтернативы',
                    'GitLab CI — встроенный Terraform-образ, легко',
                  ],
                },
                { type: 'note', text: 'Atlantis — стандарт для команд, которые хотят «plan в PR» без ручных комментариев. Terraform Cloud — если не хотите свой backend и CI. В маленьких проектах — GitHub Actions + S3 backend работает отлично.' },
                {
                  type: 'p',
                  text: 'Специализированные платформы решают то, что в самодельном пайплайне приходится дописывать: Atlantis слушает webhook, сам поднимает рабочие каталоги, комментирует план в PR и применяет только после `/apply` с approve. Spacelift и env0 идут дальше — стеки, политики на Rego, drift detection по расписанию, изолированные воркеры и аудит. HCP Terraform запускает план/apply на своей стороне по VCS-событиям.',
                },
                {
                  type: 'table',
                  caption: 'Модели CI для Terraform',
                  head: ['Подход', 'Примеры', 'Сильные стороны', 'Ограничения'],
                  rows: [
                    ['Самодельный пайплайн', 'GitHub Actions, GitLab CI', 'полный контроль, ничего нового', 'всё пишете сами, включая блокировки'],
                    ['Self-hosted бот', 'Atlantis', 'PR-комментарии из коробки', 'свой сервер, доступ к репо и IAM'],
                    ['Managed-платформа', 'Spacelift, env0, Scalr', 'политики, drift, аудит, RBAC', 'платно, привязка к вендору'],
                    ['Managed backend', 'HCP Terraform', 'state, runs, policies, registry', 'state у вендора, тарифы'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'atlantis.yaml: проекты и требования к apply',
                  lang: 'yaml',
                  code: 'version: 3\nprojects:\n  - name: network-prod\n    dir: envs/prod/network\n    workspace: default\n    terraform_version: v1.9.5\n    autoplan:\n      when_modified: ["*.tf", "../../modules/**/*.tf"]\n    apply_requirements: [approved, mergeable, undiverged]\n    workflow: default\n\n  - name: platform-prod\n    dir: envs/prod/platform\n    apply_requirements: [approved, mergeable]',
                },
                {
                  type: 'note',
                  text: 'Atlantis — это ещё один сервер с правами на инфраструктуру: его webhook нужно защищать секретом, ключ доступа к репозиторию хранить как секрет, а IAM-роль ограничивать. Изоляция воркеров в managed-платформах обычно проще и безопаснее, но стоит денег — считайте это стоимостью операционных рисков.',
                },
              ],
            },
            {
              id: 'tf-l16-s3',
              title: 'Проверь себя: план и apply',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему apply рекомендуется только на main, а не на каждом PR?',
                options: [
                  { id: 'a', text: 'Terraform не работает в PR' },
                  { id: 'b', text: 'Чтобы несколько PR не конкурировали за state и изменения ревьюились до применения' },
                  { id: 'c', text: 'Это требование S3' },
                  { id: 'd', text: 'В PR нет доступа к AWS' },
                ],
                correct: ['b'],
                explanation:
                  'Если apply в PR — 5 PR одновременно попытаются менять state, конфликты и race conditions. Плюс изменения должны пройти ревью. Стандарт: plan в PR (для review), apply в main (после merge).',
              },
            },
            {
              id: 'tf-l16-s4',
              title: 'OIDC: без долгоживущих ключей',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Классика: AWS_ACCESS_KEY_ID в GitHub Secrets. Плохо — ключ живёт годами, утечёт — катастрофа. OIDC: GitHub Actions генерирует JWT на время job-а, AWS проверяет и выдаёт временные креды на 1 час. Нет ключей — нечего красть.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions + OIDC → AWS',
                  code: 'permissions:\n  id-token: write   # обязательно для OIDC\n  contents: read\n\nsteps:\n  - uses: aws-actions/configure-aws-credentials@v4\n    with:\n      role-to-assume: arn:aws:iam::123456789:role/GitHubTerraform\n      aws-region: eu-central-1\n  - run: terraform apply -auto-approve\n  # Никаких AWS_ACCESS_KEY_ID в secrets!',
                },
                {
                  type: 'list',
                  items: [
                    'OIDC — JWT на 5 минут → временные креды на 1 час',
                    'Нет долгоживущих ключей в GitHub Secrets',
                    'В IAM-роль — trust policy на конкретный репозиторий и ветку',
                    'Так же работает для GCP и Azure (Workload Identity Federation)',
                  ],
                },
                { type: 'note', text: 'В 2025 OIDC — стандарт для CI → cloud. «Положить ключ в GitHub Secrets, они же шифрованы» — устаревший ответ. Ключ живёт годами, утечка = катастрофа. OIDC: утёк — истёк через час.' },
                {
                  type: 'p',
                  text: 'OIDC убирает главный класс инцидентов — украденный долгоживущий ключ. GitHub Actions выпускает подписанный JWT с claim\'ами (`sub`, `aud`, `ref`, `repository`), AWS проверяет подпись через OIDC-провайдера, а IAM-роль по trust policy решает, кому выдать временные креды STS (по умолчанию на час). В workflow нужны `permissions: id-token: write` и `role-to-assume`; никаких `AWS_SECRET_ACCESS_KEY` в секретах не остаётся.',
                },
                {
                  type: 'code',
                  caption: 'Trust policy роли: только main конкретного репозитория',
                  lang: 'json',
                  code: '{\n  "Version": "2012-10-17",\n  "Statement": [\n    {\n      "Effect": "Allow",\n      "Principal": {\n        "Federated": "arn:aws:iam::123456789:oidc-provider/token.actions.githubusercontent.com"\n      },\n      "Action": "sts:AssumeRoleWithWebIdentity",\n      "Condition": {\n        "StringEquals": {\n          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"\n        },\n        "StringLike": {\n          "token.actions.githubusercontent.com:sub": "repo:myorg/myrepo:ref:refs/heads/main"\n        }\n      }\n    }\n  ]\n}',
                },
                {
                  type: 'table',
                  caption: 'Статические ключи против OIDC',
                  head: ['Критерий', 'Статические ключи', 'OIDC'],
                  rows: [
                    ['Время жизни', 'месяцы и годы', 'минуты-часы'],
                    ['Что крадут при утечке', 'постоянный доступ', 'истёкшие креды'],
                    ['Ротация', 'ручная, забывается', 'не требуется'],
                    ['Аудит', 'общий ключ на всех', 'кто именно и из какой ветки'],
                    ['Настройка', '5 минут', 'час на OIDC-провайдера и роль'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Самая частая ошибка — `sub: repo:myorg/myrepo:*`: тогда роль может взять любая ветка и любой PR, включая форк с изменённым workflow. Ограничивайте `sub` веткой или environment (`repo:myorg/myrepo:environment:prod`) и всегда проверяйте `aud`. Аналогичный механизм работает в GCP (Workload Identity Federation) и Azure (federated credentials).',
                },
              ],
            },
            {
              id: 'tf-l16-s5',
              title: 'Проверь себя: OIDC',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему OIDC безопаснее долгоживущих AWS-ключей в GitHub Secrets?',
                options: [
                  { id: 'a', text: 'OIDC быстрее' },
                  { id: 'b', text: 'Выдаёт временные креды (1 час), а не ключ на годы — утечка ограничена по времени' },
                  { id: 'c', text: 'GitHub Secrets не шифрует' },
                  { id: 'd', text: 'OIDC не требует интернета' },
                ],
                correct: ['b'],
                explanation:
                  'Долгоживущий ключ утёк — катастрофа на годы. OIDC: JWT на 5 минут, креды на 1 час. Утекли — истекут. Плюс в IAM trust policy — только конкретный репозиторий/ветка. Стандарт для CI в 2025.',
              },
            },
          ],
        },
        {
          id: 'tf-l17',
          title: 'Drift detection и безопасность',
          minutes: 25,
          steps: [
            {
              id: 'tf-l17-s1',
              title: 'Drift: что это и как ловить',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Drift — расхождение между state и реальной инфраструктурой. Кто-то поменял security group руками в консоли, или удалил EC2, а state этого не знает. Terraform при следующем plan покажет diff и «починит» (пересоздаст или вернёт настройки).' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка drift',
                  code: '# В CI — периодический plan\nterraform plan -detailed-exitcode\n# 0 — нет изменений\n# 2 — есть drift, надо разобраться\n\n# Полное обновление state (небезопасно, но иногда нужно)\nterraform refresh\n# Лучше: terraform apply -refresh-only',
                },
                { type: 'note', text: 'Лучший способ ловить drift — ежедневный plan в CI. Если ночью plan показал diff, а PR не было — кто-то поменял руками. Алерт в Slack. Это стандарт в зрелых командах.' },
                {
                  type: 'p',
                  text: 'Drift — это расхождение между тем, что записано в state, и тем, что реально существует. Источники: правки в консоли, автомасштабирование и другие контроллеры, удаление ресурса «вручную», частичные сбои API. Обнаруживается он бесплатно: любой `plan` делает refresh, а `-detailed-exitcode` даёт машинный ответ (2 — есть расхождения). Отдельный режим `plan -refresh-only` показывает только дрейф, без изменений конфигурации.',
                },
                {
                  type: 'code',
                  caption: 'Ночная проверка дрейфа и два способа реакции',
                  lang: 'bash',
                  code: '# CI-джоб по расписанию: есть ли расхождения?\nset +e\nterraform plan -detailed-exitcode -lock-timeout=5m -input=false\ncode=$?\nset -e\nif [ $code -eq 2 ]; then\n  echo "DRIFT: реальность не совпадает с кодом"\n  # алерт в Slack/тикет, plan уже сохранён в логе\nfi\n\n# Реакция 1: вернуть реальность к коду\nterraform apply\n\n# Реакция 2: принять реальность и обновить код\nterraform plan -refresh-only\nterraform apply -refresh-only',
                },
                {
                  type: 'table',
                  caption: 'Тип дрейфа → реакция',
                  head: ['Тип', 'Пример', 'Правильная реакция'],
                  rows: [
                    ['Изменён атрибут', 'тег или SG-правило поправили в консоли', 'apply возвращает значение из кода'],
                    ['Ресурс удалён', 'кто-то снёс EC2', 'apply пересоздаёт, если это допустимо'],
                    ['Ресурс создан вне кода', 'бакет поднят руками', 'import или удалить'],
                    ['Значение изменилось само', 'autoscaling, ротация AMI', 'игнорировать в коде или не считать дрейфом'],
                  ],
                },
                {
                  type: 'note',
                  text: 'У команды должна быть зафиксированная политика reconcile: «код — источник правды» (дрейф исправляется apply) или «реальность — источник правды» (дрейф принимается обновлением кода). Смешение двух подходов без runbook приводит к тому, что ночной apply то возвращает, то снова ломает настройку, которую кто-то меняет руками.',
                },
              ],
            },
            {
              id: 'tf-l17-s2',
              title: 'Секреты в Terraform',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Не хардкодить секреты в .tf — только через переменные / env vars',
                    'sensitive = true на переменных и outputs — скрывает из plan/log',
                    'State всё равно содержит секреты — только зашифрованный backend',
                    'HashiCorp Vault provider — секреты из Vault в Terraform',
                    'AWS Secrets Manager / GCP Secret Manager — через data sources',
                    'Никогда не коммитить terraform.tfvars с секретами — только .tfvars.example',
                  ],
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Секреты из внешнего хранилища',
                  code: '# AWS Secrets Manager\ndata "aws_secretsmanager_secret_version" "db" {\n  secret_id = "prod/db/password"\n}\n\nresource "aws_db_instance" "main" {\n  # ...\n  password = data.aws_secretsmanager_secret_version.db.secret_string\n}\n\n# HashiCorp Vault\ndata "vault_generic_secret" "db" {\n  path = "secret/prod/db"\n}\n\nresource "aws_db_instance" "main" {\n  password = data.vault_generic_secret.db.data["password"]\n}',
                },
                {
                  type: 'p',
                  text: 'Секрет в Terraform проходит через три места: входное значение (переменная), результат (output, ресурс) и state. Защищать нужно все три. Хорошая практика — вообще не передавать секрет через Terraform: ссылаться на него по имени (Secrets Manager, Vault), а значение читать в момент создания ресурса или использовать механизмы провайдера, которые не пишут секрет в state.',
                },
                {
                  type: 'table',
                  caption: 'Способы передать секрет',
                  head: ['Способ', 'Плюсы', 'Риски'],
                  rows: [
                    ['`TF_VAR_*` из секретов CI', 'просто, не в Git', 'видно в окружении процесса, попадает в state'],
                    ['data aws_secretsmanager', 'единый источник, ротация', 'значение всё равно в state'],
                    ['Vault provider', 'динамические креды, TTL', 'сложнее, нужен доступ к Vault'],
                    ['ephemeral-переменные (1.10+)', 'не попадает в state и plan', 'требуется поддержка write-only'],
                    ['SOPS/age-шифрованный tfvars', 'ревью в Git', 'ключ расшифровки в CI'],
                    ['Обычный tfvars в Git', 'удобно', 'критическая утечка'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Секрет, который не остаётся в state',
                  lang: 'hcl',
                  code: '# 1.10+: значение не сохраняется в state и в plan\nvariable "db_password" {\n  type      = string\n  sensitive = true\n  ephemeral = true\n}\n\nresource "aws_db_instance" "main" {\n  identifier = "${var.project}-${var.env}"\n  engine     = "postgres"\n  username   = "app"\n\n  # write-only аргумент (Terraform 1.11+): не пишется в state\n  password_wo         = var.db_password\n  password_wo_version = 1\n}\n\n# output секрета — только если действительно нужно\noutput "db_password" {\n  value     = var.db_password\n  sensitive = true\n}',
                },
                {
                  type: 'note',
                  text: 'Проверка гигиены перед ревью: `grep -rn "password\\|secret\\|token" *.tf` не должен находить литералов; `terraform show -json | jq` по state не должен показывать секретов в явном виде; в CI логи не содержат значений. Если секрет уже попал в Git — недостаточно удалить файл: нужна ротация, потому что история коммитов сохраняется.',
                },
              ],
            },
            {
              id: 'tf-l17-s3',
              title: 'Проверь себя: секреты',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие практики безопасной работы с секретами в Terraform?',
                options: [
                  { id: 'a', text: 'Передавать секреты через env vars / Vault / Secrets Manager' },
                  { id: 'b', text: 'Использовать sensitive = true для переменных' },
                  { id: 'c', text: 'Коммитить terraform.tfvars с паролями в Git' },
                  { id: 'd', text: 'Хранить state в зашифрованном backend' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Секреты — только через внешние хранилища (Vault, Secrets Manager) или env vars. sensitive = true скрывает из логов. State — обязательно в зашифрованном backend (S3 с SSE). Коммитить .tfvars с паролями — катастрофа.',
              },
            },
            {
              id: 'tf-l17-s4',
              title: 'sensitive и state: тонкости',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`sensitive = true` — это косметика: он скрывает значение в выводе plan/apply, но в state оно всё равно лежит открытым текстом. Шифрование state (S3 SSE, GCS CMEK) — обязательное, а не «желательное».' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверить state на секреты',
                  code: '# state в plain text (JSON), можно грепнуть\nterraform show -json | jq \'.. | strings\' | grep -i "password"   # утечка\n\n# Проверить, что S3 bucket зашифрован\naws s3api get-bucket-encryption --bucket my-tf-state\n\n# Проверить versioning (для отката)\naws s3api get-bucket-versioning --bucket my-tf-state',
                },
                {
                  type: 'list',
                  items: [
                    'sensitive = true — скрывает из plan/log, но не из state',
                    'State — всегда шифруется (S3 SSE-KMS, GCS CMEK, Azure SSE)',
                    'Доступ к state — только у CI и админов (IAM policy на bucket)',
                    'Регулярно проверяйте: кто имеет доступ к S3 bucket со state',
                    'Для аудита — CloudTrail access logs на bucket',
                  ],
                },
                { type: 'note', text: 'На собеседовании senior: «Как защитить секреты в Terraform?» — «Vault/Secrets Manager для доступа, sensitive для логов, шифрованный backend для state, ограниченный IAM». Ответ «положить в tfvars» — мимо.' },
                {
                  type: 'p',
                  text: '`sensitive = true` — это маркировка для вывода, а не шифрование. Значение скрывается в CLI-выводе plan/apply, но остаётся в state открытым текстом, а `terraform show -json` и чтение state напрямую его покажут. Маркировка наследуется через выражения: output, собранный из sensitive-значения, тоже sensitive, и передать его в обычный output без `nonsensitive()` не получится.',
                },
                {
                  type: 'table',
                  caption: 'Где секрет может утечь',
                  head: ['Канал', 'Что видно', 'Как закрыть'],
                  rows: [
                    ['Вывод plan/apply', 'скрыто при sensitive', 'не полагаться на это как на защиту'],
                    ['state в backend', 'открытый текст', 'SSE-KMS/CMEK, узкая IAM-политика'],
                    ['plan-файл как артефакт', 'значения внутри', 'ограничить доступ к артефактам'],
                    ['Логи CI (TF_LOG)', 'тела запросов к API', 'не включать DEBUG в проде'],
                    ['Комментарий в PR', 'текст плана', 'не публиковать планы в публичных репо'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Проверить, что state не светит секретами',
                  lang: 'bash',
                  code: '# 1. Грубый поиск по state (только для своей инфраструктуры)\nterraform show -json | jq -r \'.. | strings\' | grep -iE \'password|secret|token\' || true\n\n# 2. Шифрование бакета state\naws s3api get-bucket-encryption --bucket my-tf-state\n\n# 3. Версионирование и public access block\naws s3api get-bucket-versioning --bucket my-tf-state\naws s3api get-public-access-block --bucket my-tf-state\n\n# 4. Кто имеет доступ к state\naws s3api get-bucket-policy --bucket my-tf-state | jq .',
                },
                {
                  type: 'note',
                  text: 'Правильная формулировка на собеседовании: секреты хранятся в менеджере секретов, в Terraform передаются по ссылке, state шифруется и ограничивается по IAM, логи и артефакты не содержат значений, а write-only/ephemeral-механизмы используются там, где провайдер их поддерживает. `sensitive = true` — гигиена вывода, а не средство защиты.',
                },
              ],
            },
            {
              id: 'tf-l17-s5',
              title: 'Проверь себя: sensitive',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `sensitive = true` на переменной?',
                options: [
                  { id: 'a', text: 'Шифрует значение в state' },
                  { id: 'b', text: 'Скрывает значение в plan/apply, но в state оно остаётся открытым (state нужно шифровать отдельно)' },
                  { id: 'c', text: 'Запрещает использование переменной' },
                  { id: 'd', text: 'Удаляет переменную после apply' },
                ],
                correct: ['b'],
                explanation:
                  'sensitive — только маскировка в выводе. В state значение лежит открытым текстом (JSON). Поэтому state ОБЯЗАТЕЛЬНО в зашифрованном backend. sensitive + незашифрованный backend = утечка.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m7 — Практикум
    // ─────────────────────────────────────────────
    {
      id: 'tf-m7',
      title: 'Практикум',
      lessons: [
        {
          id: 'tf-l18',
          title: 'Практика: от HCL и state до CI/CD',
          minutes: 35,
          steps: [
            {
              id: 'tf-l18-s1',
              title: 'Инициализация проекта',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда скачивает провайдеры и инициализирует backend перед первым `terraform plan`?',
                accepted: ['terraform init', 'init'],
                placeholder: 'terraform ...',
                hint: 'От английского «инициализировать»',
                explanation:
                  'terraform init — первая команда в любом проекте: скачивает провайдеры, настраивает backend и создаёт .terraform.lock.hcl.',
              },
            },
            {
              id: 'tf-l18-s2',
              title: 'Порядок работы с Terraform',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги безопасного применения инфраструктуры в правильном порядке',
                items: [
                  'terraform init',
                  'terraform fmt -check && terraform validate',
                  'terraform plan -out=tfplan',
                  'terraform apply tfplan',
                ],
                correct: [
                  'terraform init',
                  'terraform fmt -check && terraform validate',
                  'terraform plan -out=tfplan',
                  'terraform apply tfplan',
                ],
                explanation:
                  'Сначала инициализируем окружение, затем проверяем форматирование и синтаксис, сохраняем план в артефакт tfplan и применяем ровно этот проверенный план.',
              },
            },
            {
              id: 'tf-l18-s3',
              title: 'Символы вывода terraform plan',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте символ из вывода `terraform plan` и действие, которое выполнит Terraform',
                pairs: [
                  { left: '+', right: 'Создать новый ресурс' },
                  { left: '~', right: 'Изменить ресурс на месте (in-place update)' },
                  { left: '-', right: 'Удалить ресурс' },
                  { left: '-/+', right: 'Пересоздать ресурс (удалить старый и создать новый)' },
                ],
                explanation:
                  'Особое внимание всегда обращайте на -/+ (replace): для баз данных и дисков это означает удаление и потерю данных, если нет снапшота.',
              },
            },
            {
              id: 'tf-l18-s4',
              title: 'Версионирование провайдера',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что означает ограничение версии провайдера `version = "~> 5.0"`?',
                options: [
                  { id: 'a', text: 'Ровно версия 5.0.0' },
                  { id: 'b', text: 'Любая версия >= 5.0 и < 6.0 (разрешены минорные и патч-обновления)' },
                  { id: 'c', text: 'Любая версия старше 5.0, включая 6.0 и 7.0' },
                  { id: 'd', text: 'Только альфа- и бета-версии ветки 5.x' },
                ],
                correct: ['b'],
                explanation:
                  'Оператор ~> (pessimistic constraint) разрешает обновление последнего указанного разряда: для ~> 5.0 это >= 5.0 и < 6.0.',
              },
            },
            {
              id: 'tf-l18-s5',
              title: 'Настройка S3 Remote Backend',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в настройке удалённого стейта в S3 с блокировкой в DynamoDB:',
                text: 'terraform {\n  ____ "s3" {\n    bucket         = "my-tf-state"\n    key            = "prod/terraform.tfstate"\n    region         = "eu-central-1"\n    ____ = "terraform-locks"\n  }\n}',
                blanks: [
                  { accepted: ['backend'], hint: 'блок хранения стейта' },
                  { accepted: ['dynamodb_table'], hint: 'параметр таблицы блокировок' },
                ],
                explanation:
                  'Блок backend "s3" задаёт хранение стейта в S3, а параметр dynamodb_table включает распределённую блокировку (state locking).',
              },
            },
            {
              id: 'tf-l18-s6',
              title: 'Приоритет переменных',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько ресурсов создаст блок с `count = 0`?',
                correct: 0,
                explanation:
                  'Приём count = var.enabled ? 1 : 0 — стандартный способ условного создания ресурса в HCL. При count = 0 ресурс не создаётся.',
              },
            },
            {
              id: 'tf-l18-s7',
              title: 'count vs for_each',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие свойства относятся к `count`, а какие — к `for_each`',
                columns: ['count', 'for_each'],
                rows: [
                  { label: 'Адресация ресурсов по числовому индексу [0], [1]', correct: ['count'] },
                  { label: 'Адресация ресурсов по строковому ключу ["api"]', correct: ['for_each'] },
                  { label: 'Безопасное удаление элемента из середины без пересоздания соседей', correct: ['for_each'] },
                  { label: 'Принимает на вход map или set строк', correct: ['for_each'] },
                ],
                explanation:
                  'count индексирует ресурсы числами (при удалении из середины индексы сдвигаются). for_each индексирует ключами и безопасно удаляет отдельные элементы.',
              },
            },
            {
              id: 'tf-l18-s8',
              title: 'Антипаттерны работы со стейтом и секретами',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие действия в Terraform являются опасными антипаттернами?',
                options: [
                  { id: 'a', text: 'Коммитить файл terraform.tfstate в Git-репозиторий' },
                  { id: 'b', text: 'Запускать terraform apply -auto-approve на проде без предварительного ревью плана' },
                  { id: 'c', text: 'Использовать remote backend с шифрованием и блокировками' },
                  { id: 'd', text: 'Хранить пароли БД открытым текстом в main.tf' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'В terraform.tfstate секреты лежат в открытом JSON-виде, поэтому коммитить его в Git нельзя. Применение без плана на проде и хардкод паролей в .tf — прямая дорога к инцидентам.',
              },
            },
            {
              id: 'tf-l18-s9',
              title: 'Напишите ресурс с защитой от удаления',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Опишите ресурс `aws_s3_bucket` с именем `prod_data`, бакетом `"my-prod-data-bucket"` и блоком `lifecycle`, запрещающим удаление ресурса (`prevent_destroy = true`).',
                starterCode: 'resource "aws_s3_bucket" "prod_data" {\n  \n}',
                mustInclude: [
                  { pattern: 'bucket\\s*=\\s*"my-prod-data-bucket"', message: 'Укажите bucket = "my-prod-data-bucket"' },
                  { pattern: 'lifecycle\\s*\\{', message: 'Добавьте блок lifecycle { ... }' },
                  { pattern: 'prevent_destroy\\s*=\\s*true', message: 'Внутри lifecycle укажите prevent_destroy = true' },
                ],
                explanation:
                  'resource "aws_s3_bucket" "prod_data" {\n  bucket = "my-prod-data-bucket"\n  lifecycle {\n    prevent_destroy = true\n  }\n}',
              },
            },
            {
              id: 'tf-l18-s10',
              title: 'Тренажёр: импорт ресурса и проверка drift',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'devops@tf-prod:~/infra$',
                    task: 'Отформатируйте код в текущей папке (terraform fmt), импортируйте существующий в облаке бакет my-legacy-bucket в ресурс aws_s3_bucket.legacy и запустите terraform plan, чтобы убедиться в отсутствии расхождений (drift).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Отформатируйте .tf-файлы командой terraform fmt',
                        acceptedPatterns: ['^terraform\\s+fmt(\\s+-recursive)?$'],
                        output: 'main.tf\nvariables.tf',
                      },
                      {
                        instruction: 'Шаг 2: Импортируйте бакет my-legacy-bucket в ресурс aws_s3_bucket.legacy',
                        acceptedPatterns: [
                          '^terraform\\s+import\\s+aws_s3_bucket\\.legacy\\s+my-legacy-bucket$',
                        ],
                        output: 'aws_s3_bucket.legacy: Importing from ID "my-legacy-bucket"...\nImport successful!',
                      },
                      {
                        instruction: 'Шаг 3: Запустите terraform plan для проверки отсутствия изменений',
                        acceptedPatterns: ['^terraform\\s+plan(\\s+-detailed-exitcode)?$'],
                        output: 'No changes. Your infrastructure matches the configuration.',
                      },
                    ],
                    solution: 'terraform fmt\nterraform import aws_s3_bucket.legacy my-legacy-bucket\nterraform plan',
                    hint: 'Последовательность: terraform fmt → terraform import aws_s3_bucket.legacy my-legacy-bucket → terraform plan.',
                  },
                },
                {
                  type: 'p',
                  text: 'Тренажёр собирает вместе две темы, которые обычно изучают отдельно: импорт существующего ресурса и обнаружение дрейфа. Сценарий: ресурс уже существует в облаке и не управляется Terraform → вы описываете его в конфигурации → импортируете в state → добиваетесь пустого плана → затем имитируете ручное изменение в облаке и смотрите, как plan его показывает. Каждый шаг проверяется по выводу команд, а не по «получилось/не получилось».',
                },
                {
                  type: 'list',
                  items: [
                    'После import `terraform plan` не должен содержать `+` или `-/+` — только, возможно, `~` по тегам',
                    '`terraform state list` должен показать адрес импортированного ресурса',
                    'После ручного изменения в облаке ночной/ручной plan даёт код выхода 2 при `-detailed-exitcode`',
                    'Возврат к коду (`apply`) или принятие реальности (`apply -refresh-only` + правка конфига) — оба варианта допустимы, но выбор фиксируется осознанно',
                  ],
                },
                {
                  type: 'note',
                  text: 'В реальном пайплайне импорт делайте не CLI-командой, а import-блоком в PR: это даёт ревью, повторяемость между окружениями и историю в Git. А проверку дрейфа ставьте отдельным расписанием, чтобы расхождение находилось до того, как оно станет инцидентом.',
                },
                {
                  type: 'mermaid',
                  caption: 'Цикл тренажёра: импорт, дрейф, reconcile',
                  code: 'flowchart LR\n  A["Ресурс создан вручную"] --> B["Описать в HCL"]\n  B --> C["terraform import"]\n  C --> D{"plan пустой?"}\n  D -->|"нет"| E["Править конфиг"]\n  E --> D\n  D -->|"да"| F["Изменить ресурс в консоли"]\n  F --> G["plan: drift, exit code 2"]\n  G --> H{"Reconcile"}\n  H -->|"код — истина"| I["terraform apply"]\n  H -->|"реальность — истина"| J["apply -refresh-only + правка кода"]\n  I --> K["Повторный plan"]\n  J --> K',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};