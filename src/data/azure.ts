import type { Course } from './types';

export const azureCourse: Course = {
  slug: 'azure',
  title: 'Microsoft Azure',
  subtitle: 'Governance и подписки, сети, вычисления, данные, идентичность, IaC и наблюдаемость',
  description:
    'Практический курс по Microsoft Azure для инженеров: иерархия tenant и подписок, Entra ID, RBAC, Azure Policy и Cost Management; сети VNet, NSG, пиринг, Private Endpoint и DNS; виртуальные машины, App Service, Container Apps и AKS; Blob, Files, Managed Disks, Azure SQL, PostgreSQL Flexible Server и Cosmos DB; managed identity, Key Vault, Service Bus, Event Grid и Event Hubs; Bicep, Terraform, безопасный CI/CD, Azure Monitor, KQL, алерты, надёжность и оптимизация стоимости.',
  level: 'Средний',
  tags: ['Azure', 'Cloud', 'Networking', 'Security', 'IaC', 'DevOps'],
  accent: '#0078D4',
  icon: 'cloud',
  outcomes: [
    'Проектировать иерархию tenant → management groups → subscriptions → resource groups и управлять доступом через Entra ID, RBAC и Azure Policy',
    'Строить изолированные сети: VNet, подсети, NSG, маршруты, пиринг, VPN и ExpressRoute, Private Endpoint и DNS',
    'Выбирать и масштабировать вычисления: виртуальные машины, VMSS, App Service, Container Apps и AKS',
    'Проектировать хранение и базы данных: Blob, Files, Managed Disks, Azure SQL, PostgreSQL Flexible Server и Cosmos DB',
    'Защищать секреты и идентичности: managed identity, Key Vault, OIDC для CI/CD; связывать сервисы через Service Bus, Event Grid и Event Hubs',
    'Автоматизировать инфраструктуру через Bicep и Terraform, строить безопасный CI/CD и наблюдаемость на Azure Monitor и KQL',
    'Управлять надёжностью и стоимостью: SLA, резервное копирование, DR, бюджеты, резервирования и оптимизация затрат',
  ],
  requirements: [
    'Понимание сетей: IP-адресация, CIDR, DNS и HTTP',
    'Базовые навыки Linux и работы в терминале',
    'Знакомство с Docker и CI/CD (курсы Docker и CI/CD)',
    'Желательно: базовое понимание Terraform или другого IaC-инструмента',
  ],
  modules: [
    {
      id: 'azure-m1',
      title: 'Основы Azure и управление',
      lessons: [
        {
          id: 'azure-l1',
          title: 'Облачная модель Azure и иерархия ресурсов',
          minutes: 28,
          steps: [
            {
              id: 'azure-l1-s1',
              title: 'Регионы, зоны доступности и пары регионов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure — глобальная платформа, состоящая из географически разнесённых регионов. Регион (например, westeurope) — это территориальная область с одним или несколькими дата-центрами, собственной политикой размещения данных и набором доступных сервисов. Внутри региона, где включены зоны доступности (Availability Zones), дата-центры объединены в три и более физически раздельные группы с независимыми питанием, охлаждением и сетью. Зона — это не «один дата-центр», а группа площадок; Azure гарантирует, что зоны не делят критичную инфраструктуру. Ресурс может быть зональным (виртуальная машина или управляемый диск, закреплённые за зоной), зонально-избыточным (например, ZRS-хранилище или зонально-резервируемая база) или глобальным (Entra ID, Front Door, Traffic Manager). Понимание этой классификации важнее, чем запоминание числа регионов: от неё зависит, переживёт ли система отказ зоны или целого региона.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart TB
  G["Azure: глобальная платформа"] --> R1["Регион West Europe"]
  G --> R2["Регион North Europe"]
  R1 --> Z1["Зона доступности 1"]
  R1 --> Z2["Зона доступности 2"]
  R1 --> Z3["Зона доступности 3"]
  R1 <-->|"Пара регионов"| R2
  G --> E["Edge/PoP: Front Door, CDN, DDoS"]`,
                  caption: 'Регион содержит зоны, пара регионов географически разнесена, edge обслуживает трафик пользователей.',
                },
                {
                  type: 'table',
                  head: ['Уровень', 'Что это', 'Как влияет на архитектуру'],
                  rows: [
                    ['Регион', 'Географическая область с дата-центрами и набором сервисов', 'Выбирают по резидентности данных, задержке, доступности SKU и стоимости'],
                    ['Зона доступности', 'Физически раздельная группа дата-центров внутри региона', 'Разнесение ВМ, БД и хранилища по зонам защищает от отказа зоны'],
                    ['Пара регионов', 'Другой регион в той же географии, обновляемый последовательно', 'База для гео-резервирования и стратегии восстановления после потери региона'],
                    ['Edge/PoP', 'Точки присутствия у пользователей: Front Door, CDN, DDoS', 'Кэш и защита ближе к клиенту, но источник истины остаётся в регионе'],
                    ['Суверенное облако', 'Отдельный экземпляр Azure (Government, China)', 'Другой набор сервисов, учётных записей и правил соответствия'],
                  ],
                  caption: 'Уровни инфраструктуры Azure и их практическое значение.',
                },
                {
                  type: 'list',
                  items: [
                    'Выбирайте регион по совокупности факторов: требования к хранению данных, задержка до пользователей и зависимостей, доступность нужных размеров ВМ и сервисов, стоимость и наличие парного региона.',
                    'Зонально-избыточные сервисы (ZRS, зонально-резервируемый SQL, zone-redundant App Service) переносят отказ зоны без вашего участия, но не защищают от потери региона.',
                    'Отказ региона закрывается только вторым регионом и репликацией. Multi-AZ и geo-redundant backup — разные уровни защиты, и оба нужны для критичных систем.',
                    'Проверяйте доступность конкретной функции и SKU в регионе до проектирования. Не все сервисы и размеры ВМ доступны во всех регионах и зонах.',
                    'Зашивайте регион в политики, теги и IaC: «переехать в другой регион» — это миграция с изменением DNS, данных и зависимостей, а не переключатель.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Зона доступности не гарантирует защиту от ошибки в вашем коде или конфигурации. Если приложение пишет в единственную БД в зоне 1, а все ВМ стоят в зонах 2 и 3, отказ зоны 1 всё равно остановит систему. Отказоустойчивость считается по всей цепочке: DNS → входной трафик → вычисления → данные → зависимости.',
                },
              ],
            },
            {
              id: 'azure-l1-s2',
              title: 'Tenant, management groups, подписки и resource groups',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ресурсы Azure организованы в иерархию, у каждого уровня своя зона ответственности. Tenant Microsoft Entra ID — граница идентичности: пользователи, группы, приложения и управляемые удостоверения принадлежат одному tenant. Management groups (группы управления) объединяют подписки и позволяют один раз назначить RBAC и Azure Policy на всю группу подписок. Подписка — граница масштаба, биллинга и части безопасности: у неё собственные квоты и лимиты, счёт и набор зарегистрированных resource providers. Resource group — логический контейнер для ресурсов с общим жизненным циклом и развёртыванием: удаление группы удаляет всё, что в ней находится. Ресурс принадлежит ровно одной группе, но может находиться в другом регионе, чем сама группа; группа не вложена в другую группу. Корневая management group создаётся автоматически, а иерархия обычно строится как platform → landing zones → prod/non-prod.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart TB
  T["Tenant: Contoso (Entra ID)"] --> ROOT["Root management group"]
  ROOT --> MG1["MG: Platform"]
  ROOT --> MG2["MG: Landing zones"]
  MG1 --> S1["Subscription: identity-prod"]
  MG2 --> S2["Subscription: prod-web"]
  MG2 --> S3["Subscription: dev-web"]
  S2 --> RG1["rg-web-prod"]
  S2 --> RG2["rg-data-prod"]
  RG1 --> A["App Service"]
  RG1 --> K["Key Vault"]
  RG2 --> SQL["Azure SQL"]`,
                  caption: 'Иерархия Azure: tenant → management groups → subscriptions → resource groups → resources.',
                },
                {
                  type: 'table',
                  head: ['Уровень', 'Для чего', 'Что наследуется вниз', 'Типичная ошибка'],
                  rows: [
                    ['Tenant', 'Идентичность, приложения, политики доверия', 'Пользователи, группы, service principals', 'Смешивать prod и dev в одном tenant без разделения доступа'],
                    ['Management group', 'Группировка подписок по доменам и средам', 'RBAC и Azure Policy', 'Создавать management group под каждый ресурс'],
                    ['Subscription', 'Квоты, счёт, изоляция нагрузки', 'Policy и RBAC от management group', 'Держать prod, test и личные эксперименты в одной подписке'],
                    ['Resource group', 'Жизненный цикл и развёртывание набора ресурсов', 'Policy и RBAC, теги — только при явной настройке', 'Складывать в одну группу несвязанные приложения'],
                    ['Resource', 'Конкретный экземпляр сервиса', 'Блокировки и теги от группы не наследуются автоматически', 'Считать, что тег группы автоматически попал на ресурс'],
                  ],
                  caption: 'Наследование в Azure: RBAC и Policy наследуются, теги и блокировки требуют отдельного внимания.',
                },
                {
                  type: 'list',
                  items: [
                    'Отдельная подписка на среду или крупную нагрузку упрощает квоты, счёт и ограничение радиуса поражения. Для небольших проектов допустимы отдельные resource groups внутри общей подписки.',
                    'Resource group группируйте по жизненному циклу: всё, что создаётся, обновляется и удаляется вместе, — в одну группу. Общие сети, Key Vault и Log Analytics обычно живут в отдельных группах platform.',
                    'Prod и non-prod разводите по подпискам или как минимум по management groups с разными policy assignments: одинаковые правила для теста и прода повышают риск.',
                    'Используйте соглашение об именовании: тип ресурса, нагрузка, среда, регион, экземпляр. Имя часто нельзя изменить после создания, а глобально уникальные имена (storage account, Key Vault, SQL server) требуют суффикса.',
                    'Перемещение ресурса между группами или подписками поддерживается не для всех типов и требует проверки зависимостей. Планируйте структуру заранее, а не после инцидента.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем подписка отличается от resource group? Подписка — это граница квот, биллинга и регистрации resource providers; resource group — контейнер жизненного цикла для развёртывания и удаления. RBAC и Policy можно назначить на оба уровня, но квоты и счёт resource group не задаёт. Удаление resource group необратимо: перед удалением проверьте, нет ли в ней общих сервисов, например DNS-зоны или пиринга.',
                },
              ],
            },
            {
              id: 'azure-l1-s3',
              title: 'Azure Resource Manager, resource providers и плоскости управления',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Resource Manager (ARM) — единая контрольная плоскость Azure. Любое создание, изменение или удаление ресурса проходит через ARM: он проверяет токен Microsoft Entra ID, авторизует операцию по RBAC, применяет Azure Policy, а затем передаёт запрос resource provider — поставщику ресурсов, например Microsoft.Compute, Microsoft.Network или Microsoft.Storage. Resource provider регистрируется в подписке (обычно автоматически при первом использовании) и отвечает за фактическое состояние ресурсов. Отсюда два важных следствия. Во-первых, инфраструктуру можно описывать декларативно: ARM-шаблон или Bicep приводит ресурсы к описанному состоянию, а не выполняет произвольный набор команд. Во-вторых, контрольная и информационная плоскости различаются: команда создания storage account идёт через ARM, а загрузка blob — через Storage API и требует других прав.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Первый вход и базовая работа через Azure CLI: проверяем контекст, создаём группу и смотрим ресурсы.',
                  code: `az login
az account show --query "{name:name, id:id, tenant:tenantId}" -o table
az account set --subscription "prod-web"

az group create \\
  --name rg-web-prod \\
  --location westeurope \\
  --tags workload=web env=prod owner=platform-team

az deployment group create \\
  --resource-group rg-web-prod \\
  --template-file main.bicep \\
  --parameters env=prod

az resource list --resource-group rg-web-prod -o table`,
                },
                {
                  type: 'table',
                  head: ['Плоскость', 'Пример операции', 'Чем авторизуется', 'Типичная ошибка'],
                  rows: [
                    ['Control plane (ARM)', 'Создать storage account, назначить роль, применить Policy', 'Azure RBAC (Contributor, Owner, custom roles)', 'Дать Contributor и ждать доступа к данным'],
                    ['Data plane', 'Загрузить blob, прочитать секрет Key Vault, выполнить запрос к SQL', 'Entra ID data-plane роли, SAS, ключи доступа, аутентификация БД', 'Считать, что роль Contributor даёт доступ к содержимому'],
                    ['Deployment history', 'Просмотр прошлых развёртываний resource group', 'ARM хранит историю по группе', 'Использовать историю как полноценный аудит изменений'],
                    ['Activity Log', 'Кто и когда изменил ресурс на control plane', 'Журнал подписки', 'Искать в нём data-plane операции (чтение blob)'],
                  ],
                  caption: 'Control plane и data plane: разные права и разные журналы.',
                },
                {
                  type: 'list',
                  items: [
                    '`az provider show --namespace Microsoft.Storage --query registrationState` показывает, зарегистрирован ли provider в подписке; `az provider register --namespace Microsoft.ContainerService` регистрирует его.',
                    'Bicep — предметно-ориентированный язык, который компилируется в ARM-шаблон. Он не хранит отдельного state-файла: текущее состояние читается из Azure, а история развёртываний — из resource group.',
                    'ARM-развёртывание декларативно, но не «магически безопасно»: шаблон с неверными параметрами применит неверную конфигурацию. Всегда смотрите what-if/plan перед применением.',
                    'Теги — пары ключ-значение для организации, автоматизации и распределения затрат. Они не наследуются от resource group автоматически; для наследования нужна политика с эффектом Modify и задание remediation.',
                    'Блокировки CanNotDelete и ReadOnly защищают от случайного удаления и изменения control plane. ReadOnly может сломать развёртывание и операции управления; блокировки не мешают data-plane записи, например загрузке blob.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Практическое правило: перед любым изменением проверяйте контекст (`az account show`) и используйте `--what-if` для ARM/Bicep. Ошибка «не тот tenant» или «не та подписка» — одна из самых дорогих: в чужой подписке легко создать ресурсы, которые никто не заметит до прихода счёта. В CI явно задавайте subscription, tenant и scope, а не полагайтесь на окружение агента.',
                },
              ],
            },
            {
              id: 'azure-l1-s4',
              title: 'Практика: структура подписок, именование и защита от удаления',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Рабочая структура Azure начинается не с создания ВМ, а с проектирования landing zone: набора подписок, management groups, политик, сетей и общих сервисов, в которые команды приходят за ресурсами. Для учебного проекта достаточно одной подписки, но принципы те же: среда изолирована, общие сервисы вынесены, имена предсказуемы, а критичные группы защищены от удаления. Ниже — минимальный практический сценарий: создать группу, поставить блокировку и убедиться, что удаление действительно запрещено. В реальной работе эти же шаги выполняет пайплайн, а не человек в консоли.',
                },
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'azure@devacademy:~$',
                    task: 'Создайте группу ресурсов rg-azure-lab в регионе westeurope и защитите её от удаления блокировкой CanNotDelete.',
                    commands: [
                      {
                        instruction: 'Создайте группу ресурсов в westeurope.',
                        acceptedPatterns: [
                          '^az\\s+group\\s+create\\b(?=.*--name\\s+rg-azure-lab\\b)(?=.*--location\\s+westeurope\\b)',
                          '^az\\s+group\\s+create\\b(?=.*--location\\s+westeurope\\b)(?=.*--name\\s+rg-azure-lab\\b)',
                        ],
                        output: '{\n  "id": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-azure-lab",\n  "location": "westeurope",\n  "name": "rg-azure-lab",\n  "properties": { "provisioningState": "Succeeded" }\n}',
                      },
                      {
                        instruction: 'Создайте блокировку CanNotDelete на группе.',
                        acceptedPatterns: [
                          '^az\\s+lock\\s+create\\b(?=.*--lock-type\\s+CanNotDelete\\b)(?=.*--resource-group\\s+rg-azure-lab\\b)',
                        ],
                        output: '{\n  "level": "CanNotDelete",\n  "name": "deny-delete",\n  "resourceGroup": "rg-azure-lab"\n}',
                      },
                    ],
                    solution:
                      'az group create --name rg-azure-lab --location westeurope\naz lock create --name deny-delete --lock-type CanNotDelete --resource-group rg-azure-lab',
                    hint: 'Используйте `az group create --name ... --location ...`, затем `az lock create --lock-type CanNotDelete --resource-group ...`. Для блокировки нужны права на Microsoft.Authorization/locks/*.',
                    caption: 'Блокировка на resource group наследуется ресурсами группы и не даёт удалить их через control plane.',
                  },
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка структуры и защитных механизмов.',
                  code: `# Кто я и в какой подписке
az account show --query "{user:user.name, subscription:name, tenant:tenantId}" -o table

# Список групп и их тегов
az group list --query "[].{name:name, location:location, tags:tags}" -o table

# Блокировки в группе
az lock list --resource-group rg-azure-lab -o table

# Что произойдёт при удалении (сначала what-if, затем реальное удаление запрещено)
az group delete --name rg-azure-lab --no-wait`,
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Что защищает', 'Ограничение'],
                  rows: [
                    ['CanNotDelete lock', 'Ресурс или группу нельзя удалить, пока блокировка не снята', 'Не защищает от изменения конфигурации'],
                    ['ReadOnly lock', 'Запрещает изменение и удаление через control plane', 'Может блокировать развёртывания; data-plane операции не останавливает'],
                    ['Azure Policy Deny', 'Запрещает создавать ресурсы с недопустимыми свойствами', 'Не заменяет блокировку уже созданного ресурса'],
                    ['RBAC least privilege', 'Ограничивает, кто и что может менять', 'Ошибка в назначении роли обходит все остальные защиты'],
                    ['Backup и soft delete', 'Позволяют восстановить данные после ошибки или атаки', 'Не защищают от удаления самой подписки или tenant'],
                  ],
                  caption: 'Защитные механизмы дополняют друг друга; ни один из них не является достаточным сам по себе.',
                },
                {
                  type: 'note',
                  text: 'Блокировка — не замена резервному копированию. Она не защищает от удаления данных внутри сервиса, от вредоносного действия с правами Owner и от удаления всей подписки. Для критичных данных нужны отдельные механизмы: soft delete, версионирование, неизменяемое хранилище, резервные копии в другом регионе или подписке.',
                },
              ],
            },
            {
              id: 'azure-l1-s5',
              title: 'Проверка: путь запроса через Azure Resource Manager',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги обработки запроса на создание виртуальной машины в правильном порядке.',
                items: [
                  'Клиент получает токен Microsoft Entra ID для нужного tenant и подписки',
                  'Azure Resource Manager проверяет токен и определяет субъект запроса',
                  'RBAC проверяет, есть ли у субъекта право на операцию в заданной области',
                  'Azure Policy оценивает запрос и может запретить или изменить параметры',
                  'Resource provider Microsoft.Compute создаёт ресурс и возвращает состояние',
                ],
                correct: [
                  'Клиент получает токен Microsoft Entra ID для нужного tenant и подписки',
                  'Azure Resource Manager проверяет токен и определяет субъект запроса',
                  'RBAC проверяет, есть ли у субъекта право на операцию в заданной области',
                  'Azure Policy оценивает запрос и может запретить или изменить параметры',
                  'Resource provider Microsoft.Compute создаёт ресурс и возвращает состояние',
                ],
                explanation:
                  'Сначала аутентификация: клиент получает токен Entra ID. ARM проверяет токен и субъект, затем авторизация RBAC решает, разрешена ли операция в области (management group, подписка, группа, ресурс). После авторизации Azure Policy может запретить запрос (Deny), добавить значения (Append/Modify) или инициировать развёртывание зависимого ресурса (DeployIfNotExists). Только затем запрос уходит resource provider, который создаёт ресурс. Ошибка «роль есть, а создать нельзя» чаще всего означает, что сработала Policy, а не RBAC; ошибка «Policy разрешает, а доступа нет» — что не хватает RBAC.',
              },
            },
          ],
        },
        {
          id: 'azure-l2',
          title: 'Entra ID, Azure RBAC и Azure Policy',
          minutes: 30,
          steps: [
            {
              id: 'azure-l2-s1',
              title: 'Microsoft Entra ID: tenant, субъекты и управляемые удостоверения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Microsoft Entra ID (ранее Azure Active Directory) — облачная система идентичности, которая аутентифицирует пользователей, приложения и рабочие нагрузки. Tenant — изолированный экземпляр Entra ID с собственным набором пользователей, групп, приложений и политик. Важно различать аутентификацию и авторизацию: Entra ID отвечает на вопрос «кто вы» и выдаёт токен, а Azure RBAC — на вопрос «что вам разрешено делать с этим ресурсом». Пользователь может успешно войти в tenant и не иметь ни одной роли в подписке. Кроме людей, в tenant есть service principals (представление приложения или автоматизации) и managed identities — удостоверения, привязанные к ресурсу Azure, для которых Azure сам управляет секретом. Внешние пользователи (B2B) приглашаются как guest и тоже могут получать RBAC-роли; их домашний tenant при этом остаётся другим.',
                },
                {
                  type: 'table',
                  head: ['Объект', 'Кто это', 'Где используется', 'На что обратить внимание'],
                  rows: [
                    ['User', 'Человек в tenant', 'Интерактивный вход, назначение ролей', 'MFA, условный доступ, регулярные access reviews'],
                    ['Group', 'Набор пользователей или устройств', 'Назначение RBAC и лицензий', 'Назначайте роли группам, а не отдельным людям'],
                    ['Service principal', 'Представление приложения в tenant', 'Автоматизация, CI/CD, приложения', 'Предпочитайте OIDC/federation вместо client secret'],
                    ['Managed identity', 'Удостоверение, привязанное к ресурсу Azure', 'ВМ, App Service, Functions, Container Apps, AKS', 'System-assigned удаляется вместе с ресурсом; user-assigned переиспользуется'],
                    ['App registration', 'Регистрация приложения и его разрешений', 'OAuth/OIDC, API-доступ', 'Секреты и сертификаты имеют срок и требуют ротации'],
                  ],
                  caption: 'Основные субъекты Microsoft Entra ID.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание пользовательского управляемого удостоверения и выдача ему роли.',
                  code: `az identity create \\
  --name id-web-prod \\
  --resource-group rg-web-prod \\
  --location westeurope

PRINCIPAL_ID=$(az identity show \\
  --name id-web-prod \\
  --resource-group rg-web-prod \\
  --query principalId -o tsv)

az role assignment create \\
  --assignee-object-id "$PRINCIPAL_ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Storage Blob Data Reader" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.Storage/storageAccounts/stprod001"`,
                },
                {
                  type: 'list',
                  items: [
                    'Entra ID и Azure RBAC — разные плоскости. Роль «Global Administrator» в Entra ID не даёт автоматически доступ к ресурсам подписки; для этого нужна роль Azure RBAC или повышение доступа (elevate access) с последующим назначением.',
                    'Managed identity избавляет от секретов в коде: приложение запрашивает токен у локального endpoint, а Azure проверяет, что удостоверение действительно привязано к ресурсу.',
                    'System-assigned identity живёт и умирает вместе с ресурсом и подходит для одного приложения. User-assigned можно назначить нескольким ресурсам и выдать заранее, что удобно для общих сценариев и IaC.',
                    'Для CI/CD и внешних систем используйте федерацию удостоверений (OIDC): доверие настраивается на конкретный репозиторий, ветку или environment, без долгоживущего секрета.',
                    'Не храните секреты приложений в переменных окружения в открытом виде и в репозиториях. Используйте Key Vault и managed identity; для локальной разработки — отдельные dev-учётные записи.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Частая путаница: «service principal» и «managed identity» — не одно и то же. Service principal — это объект приложения в Entra ID, у которого могут быть секреты и сертификаты. Managed identity — особый вид service principal, секрет которого хранит и ротирует Azure; вы не можете и не должны знать этот секрет. Для внешних систем (GitHub Actions, Kubernetes вне Azure) используйте workload identity federation — она даёт managed-identity-подобный сценарий без секретов.',
                },
              ],
            },
            {
              id: 'azure-l2-s2',
              title: 'Azure RBAC: роли, области и принцип наименьших привилегий',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure RBAC — модель управления доступом на основе ролей. Назначение роли (role assignment) состоит из трёх элементов: субъект (пользователь, группа, service principal или managed identity), определение роли (набор разрешений) и область (scope): management group, подписка, resource group или отдельный ресурс. Разрешения наследуются вниз по иерархии, а роли, назначенные в management group, действуют на все подписки под ней. Встроенные роли покрывают большинство задач: Reader (чтение), Contributor (управление ресурсами, но без выдачи доступа), Owner (полный доступ и выдача ролей), User Access Administrator (управление доступом), а также data-plane роли вроде Storage Blob Data Reader и Key Vault Secrets User. Назначайте роли на минимально возможной области и группам, а не людям: так проще проводить ревизии и не терять доступ при смене сотрудника.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Назначение роли группе и просмотр действующих назначений.',
                  code: `# Назначение встроенной роли группе на конкретную группу ресурсов
az role assignment create \\
  --assignee "platform-web-readers@contoso.com" \\
  --role "Reader" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-web-prod"

# Кто что может в этой области
az role assignment list \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-web-prod" \\
  --include-inherited -o table

# Какие роли есть у текущего пользователя
az role assignment list --assignee "user@contoso.com" --all -o table

# Список встроенных ролей
az role definition list --query "[].{name:roleName, type:type}" -o table`,
                },
                {
                  type: 'table',
                  head: ['Роль', 'Что разрешает', 'Когда использовать', 'Риск'],
                  rows: [
                    ['Reader', 'Просмотр ресурсов и их свойств', 'Аудит, разработчики, мониторинг', 'Может видеть конфигурацию и секреты в настройках'],
                    ['Contributor', 'Создавать и изменять ресурсы', 'Команды разработки в своей подписке', 'Нет права выдавать роли, но может изменить почти всё'],
                    ['Owner', 'Полный доступ и управление доступом', 'Владельцы подписки, break-glass', 'Может выдать себе и другим любые права'],
                    ['User Access Administrator', 'Управлять назначениями ролей', 'Администраторы доступа', 'Может выдать себе Contributor/Owner'],
                    ['Storage Blob Data Reader', 'Чтение blob через Entra ID', 'Сервисы, читающие данные из Storage', 'Не даёт управления storage account'],
                    ['Key Vault Secrets User', 'Чтение секретов Key Vault', 'Приложения и CI', 'Доступ к конкретным секретам в пределах области'],
                  ],
                  caption: 'Встроенные роли Azure и их практическое применение.',
                },
                {
                  type: 'list',
                  items: [
                    'Назначайте роли группам Entra ID и управляйте членством в группах через процессы joiner/mover/leaver.',
                    'Для привилегированных ролей используйте PIM (Privileged Identity Management, требует Entra ID P2): постоянных Owner и User Access Administrator должно быть минимум, остальные получают роль по запросу на время.',
                    'Deny assignments создаются системой (например, Azure Blueprints или управляемыми приложениями) и имеют приоритет над allow-назначениями; их не видно в обычном списке ролей, но они могут объяснять «необъяснимый» отказ.',
                    'Проверяйте effective permissions: роль может быть назначена на management group, а вы смотрите только на resource group. `az role assignment list --include-inherited` показывает всю цепочку.',
                    'Custom roles нужны для узких сценариев; они требуют управления и тестирования. Начинайте со встроенных ролей и data-plane ролей, а не с собственной роли «Contributor минус одна операция».',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: почему Contributor не может прочитать blob в Storage? Потому что Contributor — роль control plane: она позволяет управлять storage account, но не даёт доступа к данным. Для чтения blob через Entra ID нужна роль Storage Blob Data Reader (или Contributor), назначенная на область storage account/контейнера. Это классический пример разделения control plane и data plane в Azure.',
                },
              ],
            },
            {
              id: 'azure-l2-s3',
              title: 'Azure Policy: guardrails, инициативы и эффекты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Policy — механизм guardrails, который оценивает свойства ресурсов и управляет ими на этапах создания, изменения и аудита. Если RBAC отвечает на вопрос «кто может выполнять операции», то Policy — на вопрос «какие ресурсы и с какими свойствами допустимы». Политика (policy definition) содержит условие и эффект. Набор политик объединяется в инициативу (policy set definition), например Microsoft cloud security benchmark или отраслевой стандарт. Назначение (assignment) привязывает политику или инициативу к области (management group, подписка, resource group) и может быть исключено (exemption) для конкретного ресурса или категории. Политика может запретить создание ресурса (Deny), только записать несоответствие (Audit), дополнить свойства (Append), изменить их (Modify), развернуть зависимый ресурс (DeployIfNotExists) или потребовать ручной проверки (Manual).',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Правило политики, разрешающей ресурсы только в двух регионах.',
                  code: `{
  "if": {
    "not": {
      "field": "location",
      "in": ["westeurope", "northeurope"]
    }
  },
  "then": {
    "effect": "deny"
  }
}`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание определения и назначение политики на подписку.',
                  code: `az policy definition create \\
  --name "allowed-locations-we-ne" \\
  --display-name "Только West Europe и North Europe" \\
  --mode All \\
  --rules policy-rule.json

az policy assignment create \\
  --name "allowed-locations-prod" \\
  --display-name "Разрешённые регионы prod" \\
  --policy "allowed-locations-we-ne" \\
  --scope "/subscriptions/<sub-id>" \\
  --enforcement-mode Default

# Проверить назначения и соответствие ресурсов
az policy assignment list --scope "/subscriptions/<sub-id>" -o table
az policy state list --filter "PolicyAssignmentName eq 'allowed-locations-prod'" -o table`,
                },
                {
                  type: 'table',
                  head: ['Эффект', 'Что делает', 'Когда применять', 'Нюанс'],
                  rows: [
                    ['Deny', 'Запрещает создание или изменение несоответствующего ресурса', 'Жёсткие ограничения: регионы, SKU, публичный доступ', 'Не исправляет уже существующие ресурсы'],
                    ['Audit', 'Фиксирует несоответствие, не блокируя операцию', 'Пилот перед включением Deny', 'Требует мониторинга compliance'],
                    ['Append', 'Добавляет поля в запрос', 'Обязательные теги, настройки TLS', 'Не может перезаписать существующее значение'],
                    ['Modify', 'Изменяет свойства или теги', 'Наследование тегов, ограничение SKU', 'Требует managed identity и remediation для существующих ресурсов'],
                    ['DeployIfNotExists', 'Разворачивает зависимый ресурс при отсутствии', 'Diagnostic settings, Defender, private DNS', 'Требует прав и managed identity; растёт число ресурсов'],
                    ['AuditIfNotExists', 'Проверяет наличие связанного ресурса', 'Аудит диагностических настроек', 'Не создаёт ресурс'],
                    ['Manual', 'Требует ручного подтверждения', 'Процессы, которые нельзя проверить автоматически', 'Не является техническим контролем'],
                    ['Disabled', 'Отключает эффект', 'Отладка и исключения', 'Не забывайте включать обратно'],
                  ],
                  caption: 'Эффекты Azure Policy и их практическое применение.',
                },
                {
                  type: 'list',
                  items: [
                    'Policy оценивает только control plane и свойства ресурса. Она не проверяет содержимое blob, качество кода или факт входа пользователя.',
                    'Порядок такой: сначала RBAC решает, разрешена ли операция субъекту, затем Policy проверяет, допустим ли запрос. Отказ Policy выглядит как AuthorizationFailed/PolicyViolation, но причины разные.',
                    'Для существующих ресурсов Deny не применяется задним числом: они станут non-compliant. Для Modify и DeployIfNotExists нужна задача remediation.',
                    'Начинайте с Audit на широкой области, анализируйте несоответствия, затем включайте Deny в prod. Иначе политика остановит развёртывания и работу команд.',
                    'Исключения (exemptions) имеют срок и причину. Бессрочное исключение «для теста» через год превращается в дыру в контроле.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Типичный вопрос: Policy или RBAC? RBAC отвечает «кто может вызвать операцию», Policy — «какие ресурсы допустимы». Нельзя запретить Contributor создавать ресурсы через Policy по личности; для этого нужен RBAC. И нельзя через RBAC запретить создание storage account с публичным доступом; для этого нужна Policy. Вместе они образуют guardrails, но не заменяют мониторинг и процесс изменений.',
                },
              ],
            },
            {
              id: 'azure-l2-s4',
              title: 'Практика: инициативы, наследование и управление исключениями',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В production политики почти всегда назначаются на management group, а не на отдельные ресурсы: так правила наследуются всеми подписками и не расходятся между командами. Практическая схема: в корневой management group — базовые политики безопасности и тегирования; в management group платформы — правила для общих сервисов; в landing zones — отраслевые инициативы и ограничения регионов; в подписках — только точечные дополнения. Инициативы удобны тем, что одну ссылку на назначение можно обновить при изменении набора политик. Для ресурсов, которые легитимно не могут соответствовать правилу (например, регион, обязательный для партнёрского сервиса), оформляйте exemption с областью, категорией и датой окончания, а не отключайте политику целиком.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Инициатива и назначение на management group.',
                  code: `# Создаём инициативу из двух определений (пример структуры)
az policy set-definition create \\
  --name "corp-baseline" \\
  --display-name "Корпоративный базовый набор" \\
  --definitions policy-set.json \\
  --management-group mg-prod

az policy assignment create \\
  --name "corp-baseline-prod" \\
  --policy-set-definition "corp-baseline" \\
  --scope "/providers/Microsoft.Management/managementGroups/mg-prod" \\
  --enforcement-mode Default \\
  --mi-system-assigned \\
  --location westeurope

# Создать исключение для конкретной группы ресурсов
az policy exemption create \\
  --name "legacy-erp-region" \\
  --policy-assignment "/providers/Microsoft.Management/managementGroups/mg-prod/providers/Microsoft.Authorization/policyAssignments/corp-baseline-prod" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-erp-legacy" \\
  --exemption-category Waiver \\
  --expires-on "2027-06-30T00:00:00Z" \\
  --description "ERP-вендор требует регион Sweden Central до миграции"`,
                },
                {
                  type: 'table',
                  head: ['Задача', 'Инструмент', 'Как проверить'],
                  rows: [
                    ['Посмотреть несоответствия', 'Policy compliance', '`az policy state list --filter` или портал: Policy → Compliance'],
                    ['Исправить существующие теги', 'Remediation для Modify', 'Задача remediation и повторная проверка compliance'],
                    ['Временно исключить ресурс', 'Policy exemption', 'Срок действия и причина в описании'],
                    ['Проверить наследование', '`az policy assignment list --scope` с include-inherited', 'Назначения на management group и подписке'],
                    ['Понять, почему Deny', 'Activity Log и сообщение Policy', 'В сообщении указаны assignment, definition и поле'],
                  ],
                  caption: 'Ежедневные операции с Azure Policy.',
                },
                {
                  type: 'list',
                  items: [
                    'Назначайте инициативу на management group и не дублируйте её на каждой подписке: дубли создают конфликтующие назначения и усложняют отладку.',
                    'Для DeployIfNotExists и Modify назначению нужна managed identity с правами на создание/изменение целевых ресурсов. Без неё remediation не сработает.',
                    'Используйте параметры назначения (например, список разрешённых регионов) вместо создания отдельной политики под каждую среду.',
                    'Регулярно выгружайте compliance-отчёт и разбирайте несоответствия. Политика без разбора алертов превращается в шум, который все игнорируют.',
                    'Политики, меняющие теги (Modify), должны иметь план миграции: существующие ресурсы не получат тег сами, пока не запущена remediation.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Осторожно с ReadOnly-блокировками и DeployIfNotExists: если на группе ресурсов висит ReadOnly, политика не сможет развернуть диагностические настройки или исправить теги. Блокировки и Policy — независимые механизмы, и их сочетание иногда даёт неочевидные отказы. Проверяйте Effective policy и locks при разборе инцидента.',
                },
              ],
            },
            {
              id: 'azure-l2-s5',
              title: 'Проверка: соответствие механизмов Azure задачам',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм Azure с задачей, которую он решает лучше всего.',
                pairs: [
                  { left: 'Microsoft Entra ID', right: 'Аутентификация пользователей и приложений, выдача токенов' },
                  { left: 'Azure RBAC', right: 'Разрешение или запрет операций конкретному субъекту в области' },
                  { left: 'Azure Policy', right: 'Ограничение допустимых свойств и регионов ресурсов' },
                  { left: 'Management group', right: 'Наследование политик и ролей для группы подписок' },
                  { left: 'PIM', right: 'Временная активация привилегированной роли по запросу' },
                  { left: 'Managed identity', right: 'Удостоверение рабочей нагрузки без хранимого секрета' },
                ],
                explanation:
                  'Entra ID аутентифицирует и выдаёт токены, но не решает, какие операции с ресурсами разрешены. RBAC авторизует операции в области. Policy задаёт guardrails по свойствам ресурсов. Management group — уровень иерархии для наследования. PIM требует Entra ID P2 и даёт временную активацию роли. Managed identity — удостоверение, привязанное к ресурсу Azure, секретом которого управляет платформа. На собеседовании важно разделять аутентификацию, авторизацию и ограничения на свойства: это три разных слоя.',
              },
            },
          ],
        },
        {
          id: 'azure-l3',
          title: 'Стоимость, квоты и FinOps в Azure',
          minutes: 26,
          steps: [
            {
              id: 'azure-l3-s1',
              title: 'Из чего складывается счёт в Azure',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Стоимость в Azure складывается из множества измеряемых параметров (meters): часов работы ВМ, выделенных гигабайт и операций хранилища, запросов к БД, трафика, времени работы управляемых сервисов. Для вычислений есть модели с оплатой по мере использования (pay-as-you-go), резервирования (Reserved Instances) и Savings Plans на 1 или 3 года, а также Spot-инстансы с существенной скидкой и возможностью вытеснения. Azure Hybrid Benefit позволяет использовать собственные лицензии Windows Server и SQL Server с Software Assurance. Хранилище тарифицируется за объём, число операций и извлечение данных; исходящий трафик в интернет оплачивается отдельно, как и межрегиональная передача. Управляемые сервисы добавляют статьи, которых нет в архитектурной схеме: NAT Gateway, публичные IP, Private Endpoint, Log Analytics, резервные копии, снимки, диски неиспользуемых ВМ. Именно эти «мелкие» статьи часто определяют разницу между прогнозом и фактом.',
                },
                {
                  type: 'table',
                  head: ['Ресурс', 'За что платим', 'Частая утечка'],
                  rows: [
                    ['Виртуальные машины', 'Часы работы по размеру, диски, сеть', 'Забытые ВМ в dev, простой мощных SKU'],
                    ['Managed Disks', 'Выделенный объём и тип (Premium/Ultra)', 'Отсоединённые диски и старые снимки'],
                    ['Storage', 'Объём по уровню, операции, извлечение, репликация', 'Данные в Hot, которые никто не читает'],
                    ['Azure SQL / PostgreSQL', 'Вычисления, хранилище, бэкапы, реплики', 'Serverless без auto-pause, лишние read replicas'],
                    ['NAT Gateway / Public IP', 'Часы работы и обработанные гигабайты', 'NAT для трафика, который мог бы идти через Private Endpoint'],
                    ['Log Analytics', 'Приём и хранение данных', 'Отладочные логи с retention 90 дней'],
                    ['Трафик', 'Исходящий интернет и межрегиональная передача', 'Скачивание образов и данных через интернет вместо Private Link'],
                  ],
                  caption: 'Основные статьи затрат Azure и типичные источники перерасхода.',
                },
                {
                  type: 'list',
                  items: [
                    'Pay-as-you-go — базовая гибкая модель. Резервирование выгодно для стабильной нагрузки, которую вы готовы оплачивать 1–3 года.',
                    'Savings Plan for compute — обязательство почасовой суммы на вычисления; он гибче резервирования по семействам и регионам, но не гарантирует покрытие конкретного SKU.',
                    'Spot-инстансы дешевле, но могут быть вытеснены. Подходят для пакетной обработки, CI-агентов, тестов и stateless-нагрузок с чекпоинтами, а не для единственной БД.',
                    'Azure Hybrid Benefit снижает цену ВМ с Windows Server/SQL Server, если у вас есть лицензии с Software Assurance или подписки, дающие право на перенос.',
                    'Резервирование ёмкости (capacity reservation) и резервирование цены — разные продукты. Первое гарантирует физическую ёмкость и оплачивается отдельно, второе только меняет тариф.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не оценивайте стоимость только по цене ВМ в калькуляторе. Полная стоимость решения включает диски, резервные копии, межзоновый и исходящий трафик, NAT/Private Endpoint, логи, лицензии и время эксплуатации. Для распределённых систем сетевые расходы могут превысить расходы на вычисления; проверяйте это на пилоте.',
                },
              ],
            },
            {
              id: 'azure-l3-s2',
              title: 'Cost Management: анализ, бюджеты и прогнозы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Cost Management + Billing — встроенный инструмент анализа и контроля затрат. Он показывает фактические и прогнозные расходы в разрезах подписки, resource group, ресурса, тега, сервиса и региона, позволяет строить отчёты и сохранять представления. Бюджет (budget) задаёт порог по сумме за месяц, квартал или год и отправляет уведомления при достижении фактического или прогнозного значения. Важно: бюджет не останавливает ресурсы и не блокирует расходы; он только сигнализирует. Для автоматической реакции уведомление может вызывать action group (webhook, функция, Logic App), которая, например, останавливает dev-ВМ или создаёт задачу. Экспорт (export) регулярно выгружает данные о стоимости в storage account для загрузки в BI и FinOps-платформы. Прогноз строится по историческому потреблению и помогает заметить аномалию до закрытия месяца.',
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Бюджет на подписку с уведомлением при 80% фактических и 100% прогнозных расходов.',
                  code: `targetScope = 'subscription'

resource budget 'Microsoft.Consumption/budgets@2023-05-01' = {
  name: 'monthly-prod-budget'
  properties: {
    category: 'Cost'
    amount: 1500
    timeGrain: 'Monthly'
    timePeriod: {
      startDate: '2026-01-01T00:00:00Z'
      endDate: '2027-01-01T00:00:00Z'
    }
    notifications: {
      actual80: {
        enabled: true
        operator: 'GreaterThan'
        threshold: 80
        thresholdType: 'Actual'
        contactEmails: ['finops@contoso.com']
      }
      forecast100: {
        enabled: true
        operator: 'GreaterThan'
        threshold: 100
        thresholdType: 'Forecasted'
        contactEmails: ['finops@contoso.com']
      }
    }
  }
}`,
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Что даёт', 'Когда использовать'],
                  rows: [
                    ['Cost analysis', 'Графики и группировки по подписке, группе, тегу, сервису', 'Ежедневный и ежемесячный обзор, поиск аномалий'],
                    ['Budgets', 'Пороги и уведомления о фактических/прогнозных расходах', 'Контроль каждой среды и крупной нагрузки'],
                    ['Exports', 'Регулярная выгрузка данных о стоимости', 'BI-отчёты, chargeback, долгосрочная аналитика'],
                    ['Azure Advisor', 'Рекомендации по экономии, включая неиспользуемые ресурсы', 'Ежемесячная ревизия и right-sizing'],
                    ['Cost alerts / anomaly', 'Сигналы о резком росте или превышении порога', 'Раннее обнаружение ошибок конфигурации'],
                    ['Pricing calculator', 'Оценка архитектуры до создания', 'Выбор SKU и региона на этапе проектирования'],
                  ],
                  caption: 'Инструменты контроля затрат и их назначение.',
                },
                {
                  type: 'list',
                  items: [
                    'Бюджет создавайте на каждую значимую подписку или resource group; один общий бюджет на tenant слишком грубый, чтобы понять источник роста.',
                    'Порог 80% фактических расходов полезен для реакции, а прогнозный порог 100% — для раннего предупреждения: иначе о перерасходе узнают в конце месяца.',
                    'Уведомления бюджета отправляются в action group; настройте получателей и канал (email, webhook), иначе сигнал останется в портале.',
                    'Экспорт в storage account делайте в отдельную подписку/группу с ограниченным доступом и lifecycle-политикой: данные о стоимости чувствительны.',
                    'Регулярно сверяйте бюджеты с прогнозом и архитектурными изменениями. Бюджет, выставленный год назад, не отражает новую нагрузку.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Распространённая ошибка: считать, что бюджет «выключит» ресурсы. Azure не останавливает ресурсы по бюджету. Для автоматической остановки нужны собственные действия (Azure Automation, Functions, Logic Apps) и осторожность: остановка prod-ресурсов может нарушить SLA. Бюджет — инструмент наблюдения и эскалации, а не контроля доступа.',
                },
              ],
            },
            {
              id: 'azure-l3-s3',
              title: 'Теги, распределение затрат и FinOps-практики',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'FinOps — это практика управления облачными затратами как продуктом: команды видят стоимость своих ресурсов, принимают решения на основе данных и согласуют траты с ценностью. Техническая основа FinOps в Azure — теги и единое соглашение об именовании и разметке. Теги позволяют разрезать счёт по владельцу, продукту, среде, центру затрат и критичности. Azure не наследует теги автоматически: тег, поставленный на resource group, не появится на ресурсах внутри. Наследование настраивается политикой с эффектом Modify (например, «Inherit a tag from the resource group if missing») и последующей remediation для существующих ресурсов. Для общих затрат (сеть, мониторинг, платформа) используют распределение (allocation) по правилам: например, делить стоимость Log Analytics между командами пропорционально объёму ingestion.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проставить теги ресурсу и проверить их.',
                  code: `az storage account update \\
  --name stprod001 \\
  --resource-group rg-data-prod \\
  --tags workload=orders env=prod owner=team-orders costCenter=cc-1042 criticality=high

az storage account show \\
  --name stprod001 \\
  --resource-group rg-data-prod \\
  --query tags -o json

# Найти ресурсы без обязательного тега owner
az resource list \\
  --query "[?tags.owner == null].{name:name, type:type, rg:resourceGroup}" \\
  -o table`,
                },
                {
                  type: 'table',
                  head: ['Тег', 'Пример', 'Зачем'],
                  rows: [
                    ['workload / product', 'orders, billing, website', 'Разрез затрат по продукту'],
                    ['env', 'prod, stage, dev, sandbox', 'Отделение production от остального'],
                    ['owner', 'team-orders, platform', 'Кто отвечает за ресурс и счёт'],
                    ['costCenter', 'cc-1042', 'Финансовый учёт и chargeback'],
                    ['criticality', 'high, medium, low', 'Приоритет резервного копирования и поддержки'],
                    ['managedBy', 'bicep, terraform, manual', 'Понимание, можно ли менять ресурс вручную'],
                  ],
                  caption: 'Минимальный набор тегов для распределения затрат.',
                },
                {
                  type: 'list',
                  items: [
                    'Согласуйте обязательные теги с финансами и командами до включения Deny: иначе ресурсы будут создаваться в обход или с бессмысленными значениями.',
                    'Включайте теги в IaC-модули и в шаблоны развёртывания, а не проставляйте вручную после создания.',
                    'Используйте политику «Inherit a tag from the resource group if missing» для сред, где теги ставятся на группы; для тегов, обязательных к заполнению, — Deny или Audit.',
                    'Стоимость общих сервисов (сеть, логи, безопасность) распределяйте явно: иначе она оседает в подписке платформы и не видна продуктовым командам.',
                    'Проводите регулярные обзоры: неиспользуемые диски, старые снимки, ВМ с низкой загрузкой, неиспользуемые Public IP и NAT Gateway — быстрые источники экономии.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании могут спросить, как найти владельца ресурса. Ответ: по тегам owner/workload и по журналу развёртываний (deployment history) или Activity Log, если тегов нет. Поэтому теги и IaC важнее, чем кажется: без них разбор счёта превращается в археологию. Ещё один нюанс: теги не являются средством безопасности — их может менять любой, у кого есть права на ресурс.',
                },
              ],
            },
            {
              id: 'azure-l3-s4',
              title: 'Квоты, лимиты и планирование мощности',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'У каждой подписки Azure есть квоты и лимиты: число vCPU по семействам ВМ в регионе, количество дисков и снимков, число public IP, размеры хранилищ, лимиты на ресурсы в группе и операции в час. Квоты — это не только техническое ограничение, но и инструмент управления затратами и радиусом поражения. Лимиты бывают жёсткими (не увеличиваются) и мягкими (увеличиваются по запросу через поддержку или портал). При проектировании нагрузки проверяйте не только доступность SKU, но и свободную квоту: автоматическое масштабирование может не сработать, если исчерпан лимит vCPU в регионе. Для больших организаций полезно заранее запрашивать квоты под пиковые нагрузки и вести учёт потребления по подпискам. Отдельно стоит помнить о лимитах на операции (ARM throttling): массовые развёртывания и опросы API могут получать 429, и это нужно обрабатывать повторами с backoff.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка использования квот ВМ в регионе.',
                  code: `# Текущее использование vCPU по семействам в регионе
az vm list-usage --location westeurope -o table

# Только семейство Dsv5
az vm list-usage \\
  --location westeurope \\
  --query "[?contains(localName, 'Dsv5')].{family:localName, used:currentValue, limit:limit}" \\
  -o table

# Доступные размеры ВМ в регионе (не все SKU доступны в каждой зоне)
az vm list-skus \\
  --location westeurope \\
  --resource-type virtualMachines \\
  --query "[?contains(name, 'Standard_D')].{name:name, zones:locationInfo[0].zones}" \\
  -o table`,
                },
                {
                  type: 'table',
                  head: ['Лимит', 'Где действует', 'Что делать'],
                  rows: [
                    ['vCPU по семействам', 'Регион и подписка', 'Планировать пик, запрашивать увеличение заранее'],
                    ['Число public IP', 'Регион и подписка', 'Использовать NAT Gateway или Private Endpoint'],
                    ['Ресурсы в resource group', 'На группу', 'Разделять группы по жизненному циклу'],
                    ['Операции ARM', 'Подписка и tenant', 'Повторять с backoff, избегать частых опросов'],
                    ['Размер хранилища', 'Storage account', 'Не превышать лимит, проектировать шардирование'],
                    ['Лимиты сервисов (например, AKS)', 'Подписка и регион', 'Проверять перед миграцией и масштабированием'],
                  ],
                  caption: 'Типы квот и способы управления ими.',
                },
                {
                  type: 'list',
                  items: [
                    'Разделяйте квоты по подпискам: один крупный проект может выбрать лимит, и тогда другие команды не смогут масштабироваться.',
                    'Запрашивайте увеличение квот заранее, до пиковых событий (запуск продукта, распродажа, миграция), а не в момент инцидента.',
                    'Автоматическое масштабирование должно учитывать квоту: если лимит vCPU исчерпан, новые экземпляры не создадутся, и алерт придёт позже, чем закончится ёмкость.',
                    'Следите за квотами через Azure Monitor (метрики использования) или периодический отчёт, а не только через портал.',
                    'Квоты и лимиты — не то же самое, что бюджет. Квота ограничивает количество ресурсов, бюджет — деньги; оба нужны.',
                  ],
                },
                {
                  type: 'note',
                  text: 'При проектировании multi-region учитывайте, что квоты в каждом регионе отдельные, а SKU и зоны доступности различаются. Если вы рассчитываете на failover в парный регион, проверьте там и квоты, и доступность нужных размеров ВМ, и наличие сервисов. Иначе план DR останется на бумаге.',
                },
              ],
            },
            {
              id: 'azure-l3-s5',
              title: 'Проверка: меры оптимизации затрат',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите меры, которые снижают затраты Azure без нарушения требований production (возможно несколько правильных ответов).',
                options: [
                  { id: 'a', text: 'Перевести стабильную нагрузку ВМ на Reserved Instances или Savings Plan после анализа профиля потребления' },
                  { id: 'b', text: 'Удалить отсоединённые управляемые диски и старые снимки после проверки их необходимости' },
                  { id: 'c', text: 'Перенести единственную production-БД на Spot-инстансы, чтобы получить скидку' },
                  { id: 'd', text: 'Настроить lifecycle-политику Blob: переводить редко читаемые данные в Cool/Cold/Archive' },
                  { id: 'e', text: 'Отключить все резервные копии, чтобы не платить за хранение' },
                  { id: 'f', text: 'Использовать auto-scale и right-sizing по метрикам загрузки вместо постоянного запаса мощности' },
                ],
                correct: ['a', 'b', 'd', 'f'],
                explanation:
                  'Резервирования и Savings Plans экономят на стабильной нагрузке; удаление ненужных дисков и снимков убирает прямые утечки; lifecycle-политики снижают цену хранения; auto-scale и right-sizing подбирают ёмкость под фактическую нагрузку. Spot-инстансы могут быть вытеснены, поэтому единственная production-БД — неподходящий кандидат без архитектуры отказоустойчивости. Отключение резервных копий снижает счёт, но нарушает требования надёжности и может привести к потере данных, которая обойдётся дороже экономии.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'azure-m2',
      title: 'Сети Azure',
      lessons: [
        {
          id: 'azure-l4',
          title: 'VNet, подсети, NSG и маршрутизация',
          minutes: 32,
          steps: [
            {
              id: 'azure-l4-s1',
              title: 'Virtual Network и планирование адресного пространства',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Virtual Network (VNet) — региональная граница изоляции сети. Внутри неё вы задаёте одно или несколько адресных пространств в CIDR, делите их на подсети и размещаете ресурсы. Трафик между подсетями одного VNet по умолчанию разрешён, если его не ограничивают NSG и маршруты; трафик между разными VNet без пиринга или шлюза невозможен. Адресное пространство нужно планировать до создания ресурсов: подсети и VNet, соединённые пирингом или VPN, не должны пересекаться, иначе маршрутизация станет неоднозначной. Azure резервирует в каждой подсети пять адресов: первый и последний адрес диапазона, а также три адреса для шлюза, DNS и будущих служб. Поэтому подсеть /24 даёт 251 адрес для ресурсов, а не 256. Для крупных landing zones типична схема /16 на VNet и /24 или /23 на подсети с запасом на рост.',
                },
                {
                  type: 'table',
                  head: ['Диапазон', 'Назначение', 'Почему так'],
                  rows: [
                    ['10.10.0.0/16', 'VNet prod в West Europe', 'Большой запас; диапазон не должен пересекаться с on-prem и другими VNet'],
                    ['10.10.1.0/24', 'snet-app — приложения и Private Endpoint', 'Достаточно адресов для масштабирования и нескольких endpoint'],
                    ['10.10.2.0/24', 'snet-data — БД, кэш, приватные DNS', 'Изоляция данных и отдельные NSG'],
                    ['10.10.3.0/27', 'snet-bastion — Azure Bastion', 'Bastion требует подсеть минимум /26'],
                    ['10.10.4.0/26', 'GatewaySubnet для VPN/ExpressRoute', 'Имя GatewaySubnet обязательно'],
                  ],
                  caption: 'Пример плана адресации. Реальные диапазоны согласуются с on-prem и другими VNet.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание VNet и подсетей.',
                  code: `az network vnet create \\
  --name vnet-prod-we \\
  --resource-group rg-net-prod \\
  --location westeurope \\
  --address-prefixes 10.10.0.0/16

az network vnet subnet create \\
  --name snet-app \\
  --resource-group rg-net-prod \\
  --vnet-name vnet-prod-we \\
  --address-prefixes 10.10.1.0/24

az network vnet subnet create \\
  --name snet-data \\
  --resource-group rg-net-prod \\
  --vnet-name vnet-prod-we \\
  --address-prefixes 10.10.2.0/24`,
                },
                {
                  type: 'list',
                  items: [
                    'Резервируйте диапазоны с запасом: /16 на VNet и /24 на подсеть — типичный старт для production. Добавить адресное пространство в VNet можно, но расширять подсеть с размещёнными ресурсами рискованно.',
                    'Проверяйте пересечения с on-prem, другими VNet, партнёрскими сетями и будущими поглощениями компаний; без реестра IP-адресов это невозможно.',
                    'Помните о пяти зарезервированных адресах Azure в каждой подсети: планируйте ёмкость по фактическому числу доступных IP, а не по размеру CIDR.',
                    'Не размещайте ресурсы в служебных подсетях GatewaySubnet, AzureBastionSubnet и в подсетях, делегированных сервисам: их занимает платформа.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ошибка планирования, которая всплывает через годы: пересечение адресных пространств с on-prem или с VNet другой команды. Пиринг и VPN такое пересечение не исправляют — маршруты становятся неоднозначными. Заведите IP-реестр (IPAM) и согласуйте диапазоны до создания сети. Также помните, что расширить VNet можно, но изменить адресное пространство подсети с размещёнными ресурсами обычно нельзя без пересоздания.',
                },
              ],
            },
            {
              id: 'azure-l4-s2',
              title: 'Подсети: делегирование, сервисные конечные точки и политики',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Подсеть — не просто диапазон адресов. С ней связаны NSG, таблица маршрутов, сервисные конечные точки (service endpoints), делегирование сервису и сетевые политики для Private Endpoint. Делегирование резервирует подсеть за управляемым сервисом: App Service Environment, Azure SQL Managed Instance, Container Instances и другие требуют подсеть с определённым делегированием, и в ней нельзя произвольно размещать другие ресурсы. Service endpoint — исторический способ дать подсети доступ к PaaS: трафик к сервису идёт по магистрали Azure, а сервис видит источник из VNet, что позволяет ограничить доступ правилами firewall. При этом сервис сохраняет публичный endpoint, а Private Endpoint создаёт отдельный приватный IP и полностью убирает зависимость от публичного маршрута. Для новых систем Private Endpoint обычно предпочтительнее; service endpoint остаётся полезен для простых сценариев и там, где приватный endpoint недоступен или не поддерживается.',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Куда идёт трафик', 'Кто видит источник', 'Когда выбирать'],
                  rows: [
                    ['Public endpoint', 'Через интернет на публичный адрес сервиса', 'Публичный IP клиента', 'Публичные API и данные без требований приватности'],
                    ['Service endpoint', 'По магистрали Azure на публичный адрес сервиса', 'Приватный IP из VNet', 'Простое ограничение доступа к Storage/SQL из VNet'],
                    ['Private Endpoint', 'Через Private Link на приватный IP в подсети', 'Приватный IP', 'Требование приватного доступа, закрытие публичного доступа'],
                    ['Delegation', 'Трафик сервиса в выделенной подсети', 'Зависит от сервиса', 'ASE, SQL Managed Instance, Container Instances'],
                  ],
                  caption: 'Service endpoint и Private Endpoint решают разные задачи.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Подсеть с сервисным endpoint и подсеть с делегированием.',
                  code: `az network vnet subnet create \\
  --name snet-storage \\
  --resource-group rg-net-prod \\
  --vnet-name vnet-prod-we \\
  --address-prefixes 10.10.5.0/24 \\
  --service-endpoints Microsoft.Storage

az network vnet subnet create \\
  --name snet-ase \\
  --resource-group rg-net-prod \\
  --vnet-name vnet-prod-we \\
  --address-prefixes 10.10.6.0/24 \\
  --delegations Microsoft.Web/serverFarms`,
                },
                {
                  type: 'note',
                  text: 'Service endpoint не делает сервис приватным: публичный endpoint остаётся, и доступ к нему из других сетей по-прежнему возможен, если не запрещён правила firewall. Более того, для Private Endpoint в подсети по умолчанию отключены сетевые политики (privateEndpointNetworkPolicies = Disabled), и NSG для трафика Private Endpoint может не применяться, пока вы явно не включите эту настройку. Это частая причина вопросов «почему NSG не блокирует доступ к Private Endpoint».',
                },
              ],
            },
            {
              id: 'azure-l4-s3',
              title: 'Network Security Groups: правила, приоритеты и состояние',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Network Security Group (NSG) — набор правил разрешения и запрета трафика, который можно связать с сетевой картой или подсетью. Правило содержит направление (Inbound/Outbound), приоритет, источник, назначение, протокол и порт. Приоритеты в диапазоне 100–4096, чем меньше число, тем выше приоритет; первое совпавшее правило применяется, а после него оценка прекращается. NSG stateful: если входящее соединение разрешено, ответный трафик разрешается автоматически, даже если outbound-правило его бы запретило. В каждой NSG есть правила по умолчанию: разрешить трафик внутри VNet, разрешить входящий трафик Azure Load Balancer и запретить весь остальной входящий; для исходящего — разрешить внутри VNet и в интернет, запретить остальное. Для фильтрации по нескольким ресурсам удобно использовать Application Security Groups (ASG): правило ссылается на группу, а не на IP-адреса, и при добавлении ВМ в группу правило продолжает работать.',
                },
                {
                  type: 'table',
                  head: ['Направление', 'Приоритет', 'Правило по умолчанию', 'Действие'],
                  rows: [
                    ['Inbound', '65000', 'AllowVNetInBound', 'Разрешает трафик из VNet'],
                    ['Inbound', '65001', 'AllowAzureLoadBalancerInBound', 'Разрешает проверки Load Balancer и платформенный трафик'],
                    ['Inbound', '65500', 'DenyAllInBound', 'Запрещает всё остальное'],
                    ['Outbound', '65000', 'AllowVnetOutBound', 'Разрешает трафик в пределах VNet'],
                    ['Outbound', '65001', 'AllowInternetOutBound', 'Разрешает трафик в интернет'],
                    ['Outbound', '65500', 'DenyAllOutBound', 'Запрещает всё остальное'],
                  ],
                  caption: 'Правила NSG по умолчанию имеют приоритеты выше 65000.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание NSG и правила, разрешающего HTTPS только из подсети приложений.',
                  code: `az network nsg create \\
  --name nsg-data \\
  --resource-group rg-net-prod \\
  --location westeurope

az network nsg rule create \\
  --nsg-name nsg-data \\
  --resource-group rg-net-prod \\
  --name allow-https-from-app \\
  --priority 200 \\
  --direction Inbound \\
  --access Allow \\
  --protocol Tcp \\
  --source-address-prefixes 10.10.1.0/24 \\
  --source-port-ranges '*' \\
  --destination-address-prefixes 10.10.2.0/24 \\
  --destination-port-ranges 443`,
                },
                {
                  type: 'list',
                  items: [
                    'Не открывайте RDP/SSH из интернета. Используйте Azure Bastion, VPN или Just-In-Time доступ, а правило 3389/22 из Internet удаляйте.',
                    'Правила с одинаковым приоритетом в одной NSG запрещены; конфликты приоритетов проверяйте при IaC-развёртывании.',
                    'NSG не понимает FQDN и не выполняет L7-фильтрацию. Для ограничений по доменам, TLS-инспекции и URL используйте Azure Firewall или WAF.',
                    'NSG применяется и на подсети, и на NIC: для входящего трафика должны разрешить оба уровня, для исходящего — оба уровня. Отладка «правило разрешает, а трафик не идёт» обычно находит вторую NSG.',
                    'Часть платформенного трафика (например, к 168.63.129.16 для DNS и инфраструктуры) нельзя заблокировать NSG; учитывайте это, когда проектируете изоляцию.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании часто спрашивают, stateful ли NSG. Да: разрешённый входящий поток создаёт запись состояния, и ответ покидает подсеть без проверки outbound-правил. Но если инициатором соединения является ваша ВМ, проверяется outbound-правило для нового соединения. Ещё нюанс: NSG не заменяет маршрутизацию — он фильтрует, но не выбирает путь; за путь отвечают системные маршруты и UDR.',
                },
              ],
            },
            {
              id: 'azure-l4-s4',
              title: 'Маршрутизация, UDR, NAT Gateway и исходящий трафик',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure сам создаёт системные маршруты для VNet, пиринга, интернета и шлюзов. Если нужен нестандартный путь — весь трафик через центральный firewall, возврат через VPN или запрет выхода в интернет — используются пользовательские маршруты (User-Defined Routes, UDR) в таблице маршрутов, которая связывается с подсетью. Основные типы next hop: Virtual Network Gateway (VPN/ExpressRoute), Virtual Network (пиринг), Internet, Virtual Appliance (IP firewall или NVA) и None (отбросить трафик). При выборе маршрута Azure сначала применяет самую длинную совпадающую маску, а при равенстве предпочитает UDR, затем BGP-маршрут, затем системный. BGP-маршруты от VPN/ExpressRoute могут перекрывать системные, поэтому после подключения гибридной сети проверяйте effective routes. NAT Gateway — управляемый сервис SNAT: ВМ в подсети выходят в интернет через стабильный пул публичных IP, не имея собственного публичного адреса. Это рекомендуемый способ организовать исходящий трафик, особенно с учётом прекращения автоматического исходящего доступа для новых ВМ.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  VM["ВМ в snet-app"] --> RT["UDR: 0.0.0.0/0"]
  RT --> FW["Azure Firewall в vnet-hub"]
  FW -->|"разрешённый трафик"| NET["Интернет"]
  VM -->|"DNS и платформа"| AZ["Azure platform services"]
  VM --> NAT["NAT Gateway"]
  NAT --> NET`,
                  caption: 'UDR направляет исходящий трафик через центральный firewall; NAT Gateway даёт управляемый SNAT.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Таблица маршрутов для подсети приложений.',
                  code: `az network route-table create \\
  --name rt-app \\
  --resource-group rg-net-prod \\
  --location westeurope

az network route-table route create \\
  --name default-via-firewall \\
  --resource-group rg-net-prod \\
  --route-table-name rt-app \\
  --address-prefix 0.0.0.0/0 \\
  --next-hop-type VirtualAppliance \\
  --next-hop-ip-address 10.20.0.4

az network vnet subnet update \\
  --name snet-app \\
  --resource-group rg-net-prod \\
  --vnet-name vnet-prod-we \\
  --route-table rt-app`,
                },
                {
                  type: 'list',
                  items: [
                    'next-hop VirtualAppliance не проверяет, что IP действительно является firewall или NVA с включённой пересылкой: трафик просто исчезнет, если следующий узел не готов.',
                    'Отключение BGP propagation (`--disable-bgp-route-propagation`) на таблице нужно, когда вы хотите, чтобы on-prem-маршруты не попадали в подсеть; применяйте осознанно.',
                    'После изменения UDR или пиринга проверяйте effective routes на NIC: `az network nic show-effective-route-table`. Кэш маршрутов и симметричность пути — частые причины проблем.',
                    'NAT Gateway и Azure Firewall не заменяют друг друга: NAT Gateway делает SNAT, firewall фильтрует и маршрутизирует. Часто они используются вместе: UDR ведёт трафик в firewall, а nat gateway или firewall SNAT обеспечивает выход.',
                    'Если ВМ нужен входящий публичный доступ, используйте Load Balancer или Application Gateway, а не публичный IP на каждой ВМ: это упрощает замену и уменьшает поверхность атаки.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Обратите внимание на асимметрию: UDR отправляет трафик через firewall, но обратный путь может идти напрямую, если возвращающийся трафик не проходит SNAT или firewall не является точкой входа. Это ломает stateful-фильтрацию. В hub-and-spoke схемах трафик обычно симметричен за счёт того, что firewall видит оба направления, а spoke-подсети не имеют прямого выхода в интернет.',
                },
              ],
            },
            {
              id: 'azure-l4-s5',
              title: 'Проверка: какой механизм решает задачу',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Для каждого сценария выберите основной механизм Azure, который его решает.',
                columns: ['NSG', 'UDR', 'NAT Gateway', 'Service Endpoint', 'Private Endpoint'],
                rows: [
                  { label: 'Запретить входящий RDP из интернета, разрешив SSH только из подсети управления', correct: ['NSG'] },
                  { label: 'Направить весь исходящий трафик ВМ в центральный Azure Firewall', correct: ['UDR'] },
                  { label: 'Дать подсети стабильный исходящий публичный IP без публичного адреса у каждой ВМ', correct: ['NAT Gateway'] },
                  { label: 'Ограничить доступ к Blob трафиком из VNet, сохранив публичный endpoint сервиса', correct: ['Service Endpoint'] },
                  { label: 'Подключиться к Blob по приватному IP внутри подсети через Private Link', correct: ['Private Endpoint'] },
                ],
                explanation:
                  'NSG фильтрует трафик по правилам, но не выбирает путь. UDR задаёт, куда направить трафик (например, в firewall). NAT Gateway выполняет SNAT и даёт предсказуемый исходящий IP. Service Endpoint продлевает VNet до публичного endpoint сервиса по магистрали Azure и позволяет ограничить доступ правилами сервиса. Private Endpoint создаёт в подсети сетевой интерфейс с приватным IP для доступа через Private Link. На практике механизмы комбинируются: Private Endpoint плюс NSG на подсети, UDR в firewall и NAT Gateway для исходящего трафика.',
              },
            },
          ],
        },
        {
          id: 'azure-l5',
          title: 'Пиринг, гибридные подключения, Private Link и DNS',
          minutes: 34,
          steps: [
            {
              id: 'azure-l5-s1',
              title: 'VNet Peering и hub-and-spoke',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'VNet Peering соединяет два виртуальных сети так, что ресурсы видят друг друга по приватным IP, а трафик идёт по магистрали Azure. Пиринг бывает региональным (VNet в одном регионе) и глобальным (разные регионы). Он не транзитивен: если VNet A соединён с hub, а hub — с VNet B, то A и B не видят друг друга автоматически. Для транзитивности нужен маршрут через hub (firewall или NVA с пересылкой), UDR и разрешение forwarded traffic. Пиринг создаётся в обе стороны: соединение из A в B и из B в A, и только после этого трафик начинает ходить. Для подключения spoke к hub с общим VPN/ExpressRoute включают gateway transit на hub-пиринге и use remote gateway на spoke; тогда spoke использует шлюз hub, не создавая собственный. Адресные пространства пирингуемых VNet не должны пересекаться. В крупных организациях hub-and-spoke с центральным firewall, DNS и шлюзами — типовая схема, но она требует дисциплины маршрутов и стоит денег за транзитный трафик.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart TB
  subgraph HUB["Hub VNet 10.0.0.0/16"]
    FW["Azure Firewall"]
    VPN["VPN/ExpressRoute Gateway"]
    DNS["DNS Private Resolver"]
  end
  subgraph S1["Spoke prod 10.10.0.0/16"]
    APP["App subnet"]
  end
  subgraph S2["Spoke dev 10.20.0.0/16"]
    DEV["Dev subnet"]
  end
  APP <-->|"peering"| FW
  DEV <-->|"peering"| FW
  FW <-->|"VPN/ER"| VPN
  APP --> DNS
  DEV --> DNS`,
                  caption: 'Hub-and-spoke: spoke связаны с hub пирингом, транзит идёт через firewall и шлюзы hub.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Двусторонний пиринг между hub и spoke.',
                  code: `HUB_ID="/subscriptions/<sub-id>/resourceGroups/rg-net-hub/providers/Microsoft.Network/virtualNetworks/vnet-hub"
SPOKE_ID="/subscriptions/<sub-id>/resourceGroups/rg-net-prod/providers/Microsoft.Network/virtualNetworks/vnet-prod-we"

az network vnet peering create \\
  --name hub-to-prod \\
  --resource-group rg-net-hub \\
  --vnet-name vnet-hub \\
  --remote-vnet "$SPOKE_ID" \\
  --allow-vnet-access \\
  --allow-forwarded-traffic \\
  --allow-gateway-transit

az network vnet peering create \\
  --name prod-to-hub \\
  --resource-group rg-net-prod \\
  --vnet-name vnet-prod-we \\
  --remote-vnet "$HUB_ID" \\
  --allow-vnet-access \\
  --allow-forwarded-traffic \\
  --use-remote-gateways`,
                },
                {
                  type: 'table',
                  head: ['Настройка', 'Что делает', 'Когда включать'],
                  rows: [
                    ['AllowVirtualNetworkAccess', 'Разрешает трафик между адресными пространствами VNet', 'Почти всегда при пиринге'],
                    ['AllowForwardedTraffic', 'Пропускает трафик, пришедший не из исходного VNet, а через NVA/firewall', 'Hub-and-spoke, транзит через firewall'],
                    ['AllowGatewayTransit', 'Даёт spoke использовать шлюз hub', 'Только на hub-пиринге'],
                    ['UseRemoteGateways', 'Spoke использует шлюз hub вместо своего', 'На spoke-пиринге; несовместимо с собственным шлюзом spoke'],
                  ],
                  caption: 'Флаги пиринга и их назначение.',
                },
                {
                  type: 'note',
                  text: 'Пиринг не даёт транзит по умолчанию: включённый AllowForwardedTraffic разрешает передачу трафика, но не создаёт маршрут. Для транзита через firewall нужны UDR в spoke с next hop firewall и правило firewall, разрешающее трафик между spoke. Проверяйте асимметрию и SNAT. Ещё нюанс: глобальный пиринг тарифицируется за входящий и исходящий трафик, поэтому размещение БД и приложений в разных регионах «просто так» увеличивает счёт.',
                },
              ],
            },
            {
              id: 'azure-l5-s2',
              title: 'VPN Gateway, ExpressRoute и Virtual WAN',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Для связи Azure с локальной сетью есть три основных пути. Site-to-Site VPN — IPsec/IKE-туннель через интернет между VPN-шлюзом Azure и локальным устройством; он быстрый в развёртывании и подходит для небольших площадок и резервного канала. Point-to-Site VPN подключает отдельные клиенты (например, администраторов) по OpenVPN, SSTP или IKEv2. ExpressRoute — выделенное частное соединение через провайдера, которое не идёт через публичный интернет; оно обеспечивает предсказуемую пропускную способность и SLA, но требует времени на подключение и стоит дороже. ExpressRoute не шифрует трафик по умолчанию: для конфиденциальности используют MACsec на канале или IPsec поверх ExpressRoute. Virtual WAN — управляемый hub-сервис, который объединяет VPN, ExpressRoute, пиринг и firewall в единую топологию и упрощает подключение многих площадок, но скрывает часть деталей маршрутизации за своей моделью.',
                },
                {
                  type: 'table',
                  head: ['Вариант', 'Транспорт', 'Шифрование', 'Пропускная способность', 'Когда выбирать'],
                  rows: [
                    ['Site-to-Site VPN', 'Интернет, IPsec/IKE', 'Да, IPsec', 'Обычно до нескольких Гбит/с на шлюз, зависит от SKU', 'Филиалы, резервный канал, быстрый старт'],
                    ['Point-to-Site VPN', 'Интернет, клиентский туннель', 'Да', 'Несколько администраторов, небольшие объёмы', 'Удалённые администраторы, dev-доступ'],
                    ['ExpressRoute', 'Выделенный канал провайдера', 'Нет по умолчанию; MACsec/IPsec', 'От 50 Мбит/с до 10/100 Гбит/с (зависит от провайдера)', 'Критичные гибридные нагрузки, предсказуемая сеть'],
                    ['Virtual WAN', 'Управляемый hub: VPN, ER, пиринг', 'Зависит от подключения', 'Масштабируется, зависит от hub', 'Много площадок, единая политика и транзит'],
                  ],
                  caption: 'Сравнение вариантов гибридного подключения.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание зонально-избыточного VPN-шлюза (подсеть GatewaySubnet должна существовать).',
                  code: `az network public-ip create \\
  --name pip-vpn-hub \\
  --resource-group rg-net-hub \\
  --location westeurope \\
  --sku Standard \\
  --allocation-method Static \\
  --zone 1 2 3

az network vnet-gateway create \\
  --name vgw-hub \\
  --resource-group rg-net-hub \\
  --vnet vnet-hub \\
  --gateway-type Vpn \\
  --vpn-type RouteBased \\
  --sku VpnGw2AZ \\
  --public-ip-addresses pip-vpn-hub \\
  --no-wait`,
                },
                {
                  type: 'list',
                  items: [
                    'Шлюз создаётся 20–45 минут; планируйте развёртывание заранее и не делайте его частью быстрого цикла CI.',
                    'Для VPN используйте активные туннели в двух зонах/экземплярах шлюза (active-active) и BGP для автоматического переключения.',
                    'ExpressRoute имеет два канала к двум маршрутизаторам Microsoft (primary/secondary) — используйте оба для отказоустойчивости.',
                    'Шлюз не является firewall: он обеспечивает связность, а фильтрацию и inspection выполняет Azure Firewall или NVA.',
                    'Проверяйте плату за исходящий трафик: ExpressRoute обычно дешевле для больших объёмов, но зависит от тарифов провайдера и модели выхода в интернет.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем ExpressRoute отличается от Site-to-Site VPN? ExpressRoute — выделенное частное соединение через провайдера, не проходящее через публичный интернет, с предсказуемой полосой и SLA; VPN — туннель поверх интернета, который дешевле и быстрее разворачивается, но зависит от качества интернет-канала. ExpressRoute не шифрует трафик сам по себе. Часто их используют вместе: ExpressRoute основной, VPN резервный.',
                },
              ],
            },
            {
              id: 'azure-l5-s3',
              title: 'Private Link, Private Endpoint и приватные DNS-зоны',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Private Link позволяет обращаться к PaaS-сервису (Storage, Key Vault, Azure SQL, Service Bus, ACR и другим) через приватный IP в вашей подсети. Private Endpoint — это сетевой интерфейс с приватным адресом, подключённый к конкретному ресурсу или сервису. После его создания у сервиса появляется приватный FQDN вида <name>.privatelink.blob.core.windows.net, а публичный endpoint можно оставить открытым или закрыть. Главная сложность — не создание endpoint, а разрешение имён: приложение по-прежнему запрашивает stprod001.blob.core.windows.net, и стандартный CNAME должен привести его к privatelink-имени, которое разрешается в приватный IP. Для этого создают приватную DNS-зону privatelink.blob.core.windows.net, привязывают её к VNet и добавляют A-запись на приватный IP. Группа DNS-зон (private endpoint DNS zone group) автоматически создаёт запись, но зону и связь с VNet нужно подготовить. Из локальной сети запросы к privatelink-зоне надо пересылать в Azure через DNS-форвардер или inbound endpoint DNS Private Resolver.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  APP["Приложение в VNet"] -->|"DNS: stprod001.blob.core.windows.net"| DNS["Azure DNS / Private DNS"]
  DNS -->|"CNAME → privatelink..."| PZ["privatelink.blob.core.windows.net"]
  PZ -->|"A-запись"| PE["Private Endpoint 10.10.1.7"]
  PE -->|"Private Link"| BLOB["Storage Account (blob)"]
  ONPREM["On-prem DNS"] -->|"conditional forwarder"| RES["DNS Private Resolver inbound"]
  RES --> DNS`,
                  caption: 'Разрешение имени для Private Endpoint: публичный CNAME ведёт в приватную зону, а on-prem пересылает запросы в Azure.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Private Endpoint для Blob и приватная DNS-зона.',
                  code: `az network private-endpoint create \\
  --name pe-stprod-blob \\
  --resource-group rg-data-prod \\
  --vnet-name vnet-prod-we \\
  --subnet snet-app \\
  --private-connection-resource-id "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.Storage/storageAccounts/stprod001" \\
  --group-id blob \\
  --connection-name conn-stprod-blob

az network private-dns zone create \\
  --name privatelink.blob.core.windows.net \\
  --resource-group rg-dns

az network private-dns link vnet create \\
  --name link-prod-we \\
  --zone-name privatelink.blob.core.windows.net \\
  --resource-group rg-dns \\
  --virtual-network vnet-prod-we \\
  --registration-enabled false

az network private-endpoint dns-zone-group create \\
  --endpoint-name pe-stprod-blob \\
  --resource-group rg-data-prod \\
  --name default \\
  --private-dns-zone "/subscriptions/<sub-id>/resourceGroups/rg-dns/providers/Microsoft.Network/privateDnsZones/privatelink.blob.core.windows.net" \\
  --zone-name blob`,
                },
                {
                  type: 'table',
                  head: ['Сервис', 'Имя приватной зоны'],
                  rows: [
                    ['Blob Storage', 'privatelink.blob.core.windows.net'],
                    ['Azure Files (file)', 'privatelink.file.core.windows.net'],
                    ['Key Vault', 'privatelink.vaultcore.azure.net'],
                    ['Azure SQL Database', 'privatelink.database.windows.net'],
                    ['Service Bus', 'privatelink.servicebus.windows.net'],
                    ['Event Hubs', 'privatelink.servicebus.windows.net'],
                    ['Azure Container Registry', 'privatelink.azurecr.io'],
                    ['PostgreSQL Flexible Server', 'privatelink.postgres.database.azure.com'],
                  ],
                  caption: 'Имена приватных DNS-зон для типовых сервисов. Полный список зависит от сервиса и поддомена.',
                },
                {
                  type: 'note',
                  text: 'Если после создания Private Endpoint приложение всё ещё подключается по публичному адресу, в 90% случаев виноват DNS: зона не связана с VNet, запись не создана, клиент кэширует старый ответ или on-prem не пересылает privatelink-зону. Проверяйте `nslookup stprod001.blob.core.windows.net` из той же подсети и с машины on-prem. И не забывайте: Private Endpoint не отключает публичный доступ автоматически — это отдельная настройка firewall сервиса и `publicNetworkAccess`.',
                },
              ],
            },
            {
              id: 'azure-l5-s4',
              title: 'Azure DNS и гибридное разрешение имён',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure DNS предоставляет два вида зон. Публичные зоны обслуживают интернет-имена: Azure размещает их на anycast-серверах, выдаёт четыре name server и позволяет управлять записями A, AAAA, CNAME, MX, TXT и другими. Частные зоны (Private DNS) не видны в интернете и привязываются к VNet через виртуальные связи; в них хранят внутренние имена, а также privatelink-зоны для Private Endpoint. Автоматическая регистрация (auto-registration) может создавать A-записи виртуальных машин в зоне, привязанной к VNet, но она работает только при включённой регистрации и включена не во всех сценариях. Для гибридного разрешения имён в Azure есть DNS Private Resolver: inbound endpoint принимает DNS-запросы из локальной сети, outbound endpoint с forwarding ruleset отправляет запросы к on-prem DNS. С его помощью строят условные пересылки (conditional forwarders) в обе стороны и избегают «раздвоения» имён (split-horizon).',
                },
                {
                  type: 'table',
                  head: ['Компонент', 'Назначение', 'Ограничение'],
                  rows: [
                    ['Public DNS zone', 'Интернет-имена и делегирование домена', 'Нет внутренней приватности; записи видны всем'],
                    ['Private DNS zone', 'Имена внутри VNet, privatelink-зоны', 'Видна только связанным VNet; нет встроенной репликации между разными private zones без связей'],
                    ['VNet link', 'Связывает частную зону с VNet', 'Одна зона может быть связана со многими VNet, но без автоматической синхронизации записей между зонами'],
                    ['DNS Private Resolver inbound', 'Принимает запросы из on-prem в Azure', 'Требует подсеть и развёртывания; тарифицируется'],
                    ['DNS Private Resolver outbound + ruleset', 'Пересылает запросы из Azure в on-prem DNS', 'Правила пересылки нужно поддерживать при изменении доменов'],
                  ],
                  caption: 'Компоненты DNS в Azure и их роли.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Публичная зона и запись, затем делегирование у регистратора на выданные name servers.',
                  code: `az network dns zone create \\
  --name contoso.example \\
  --resource-group rg-dns

az network dns record-set a add-record \\
  --zone-name contoso.example \\
  --resource-group rg-dns \\
  --record-set-name www \\
  --ipv4-address 203.0.113.10

az network dns zone show \\
  --name contoso.example \\
  --resource-group rg-dns \\
  --query nameServers -o tsv`,
                },
                {
                  type: 'list',
                  items: [
                    'Не хардкодьте IP-адреса Private Endpoint в приложениях и конфигурациях: они могут измениться при пересоздании, а DNS-запись останется корректной.',
                    'Настройте DNS-пересылку для privatelink-зон из on-prem до миграции: иначе приложения на серверах в локальной сети будут ходить по публичным адресам или не найдут сервис.',
                    'TTL записей — компромисс между скоростью переключения и нагрузкой на DNS. Для аварийного переключения заранее снижайте TTL.',
                    'Не используйте одну публичную зону для внутренних имён: это раскрывает топологию и усложняет управление.',
                    'Проверяйте DNS из той же точки, где работает клиент: контейнер, AKS-под и ВМ могут иметь разные резолверы и разные наборы VNet links.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: как приложение в Azure найдёт PostgreSQL Flexible Server с приватным доступом? Через приватную DNS-зону privatelink.postgres.database.azure.com, связанную с VNet, где находится Private Endpoint. Имя сервера остаётся тем же, но DNS возвращает приватный IP. Если используется Private DNS Resolver, on-prem-клиенты пересылают этот домен в inbound endpoint Azure.',
                },
              ],
            },
            {
              id: 'azure-l5-s5',
              title: 'Проверка: DNS для Private Endpoint',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в описании доступа к Blob через Private Endpoint.',
                text: 'Чтобы приложение в VNet по имени stprod001.blob.core.windows.net попало на приватный IP, создаётся частная DNS-зона с именем ____, связанная с VNet. Для запросов из локальной сети в сторону Azure настраивают условную пересылку на ____-эндпоинт Azure DNS Private Resolver.',
                blanks: [
                  { accepted: ['privatelink.blob.core.windows.net', 'privatelink.blob.core.windows.net.'], hint: 'Имя зоны для Blob' },
                  { accepted: ['inbound', 'входящий', 'inbound endpoint', 'inbound-эндпоинт'], hint: 'Тип эндпоинта, принимающего запросы из on-prem' },
                ],
                explanation:
                  'Публичное имя сервиса разрешается через CNAME в зону privatelink.blob.core.windows.net. В этой зоне A-запись указывает на приватный IP Private Endpoint, поэтому запрос остаётся внутри VNet. DNS Private Resolver inbound endpoint принимает запросы от локальных DNS-серверов, чтобы on-prem-клиенты тоже получали приватный адрес. Если зона не связана с VNet или запись отсутствует, имя будет разрешаться в публичный IP, и трафик пойдёт мимо Private Link.',
              },
            },
          ],
        },
        {
          id: 'azure-l6',
          title: 'Балансировка нагрузки и защита трафика',
          minutes: 30,
          steps: [
            {
              id: 'azure-l6-s1',
              title: 'Load Balancer и Application Gateway: L4 против L7',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Load Balancer работает на четвёртом уровне модели OSI: он распределяет TCP и UDP-потоки по пулу backend-экземпляров, не разбирая HTTP. Он бывает публичным и внутренним, поддерживает Standard SKU с зональной избыточностью, обратным проксированием через health probes, правилами и outbound rules. Load Balancer не завершает TLS и не умеет маршрутизировать по URL, но он дёшев, быстр и подходит для любых протоколов, включая базы данных и собственные TCP-сервисы. Application Gateway — региональный балансировщик седьмого уровня: он понимает HTTP/HTTPS, умеет маршрутизировать по пути и хосту, завершать TLS, переписывать заголовки и URL, выполнять WAF-фильтрацию и работать с WebSocket. Application Gateway v2 масштабируется автоматически, поддерживает зоны доступности и интеграцию с AKS через AGIC; для контейнеров появляется Application Gateway for Containers. Выбор прост: L4 — когда нужен транспорт и производительность, L7 — когда нужны HTTP-функции и защита.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'Azure Load Balancer', 'Application Gateway', 'Front Door'],
                  rows: [
                    ['Уровень', 'L4 (TCP/UDP)', 'L7 (HTTP/HTTPS)', 'L7 глобальный'],
                    ['Область', 'Регион', 'Регион', 'Глобально, edge-точки'],
                    ['TLS-терминация', 'Нет (сквозной TCP)', 'Да, с end-to-end', 'Да'],
                    ['Маршрутизация', 'По потокам, 5-tuple', 'По host, path, headers, rewrite', 'По хосту, пути, приоритету, весу, задержке'],
                    ['WAF', 'Нет', 'Да', 'Да'],
                    ['Типичный сценарий', 'Backend ВМ, SQL, кастомный TCP', 'Веб-приложение в регионе', 'Мультирегиональный веб и API'],
                  ],
                  caption: 'Сравнение основных балансировщиков Azure.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Публичный Standard Load Balancer: probe и правило для HTTP.',
                  code: `az network lb probe create \\
  --name probe-http \\
  --resource-group rg-web-prod \\
  --lb-name lb-web \\
  --protocol Http \\
  --port 80 \\
  --path /healthz \\
  --interval 5 \\
  --threshold 2

az network lb rule create \\
  --name rule-http \\
  --resource-group rg-web-prod \\
  --lb-name lb-web \\
  --protocol Tcp \\
  --frontend-port 80 \\
  --backend-port 80 \\
  --frontend-ip-name fe-web \\
  --backend-pool-name be-web \\
  --probe-name probe-http`,
                },
                {
                  type: 'list',
                  items: [
                    'Health probe должен проверять реальную готовность приложения, а не только открытый порт. Иначе трафик пойдёт на инстанс, который ещё не готов принимать запросы.',
                    'Standard Load Balancer закрыт снаружи по умолчанию: без правил и NSG-разрешений трафик не пройдёт. Это безопаснее, но требует явной настройки.',
                    'SNAT-порты исчерпываются при большом числе исходящих соединений через один публичный IP. Для больших нагрузок используйте несколько frontend IP, outbound rules или NAT Gateway.',
                    'Session persistence (Client IP, Client IP and protocol) нужна не всем; для stateless HTTP лучше распределять каждый запрос, а сессии хранить вне процесса.',
                    'Для внутреннего балансировщика используйте приватный frontend IP; помните, что backend-ВМ должны находиться в той же VNet или быть подключены через пиринг/VPN.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Basic SKU Load Balancer и Basic Public IP выводятся из эксплуатации; для новых ресурсов используйте Standard SKU. Standard Public IP — статический и зонально-избыточный, но за него платят, даже если он не используется. Удаляйте неиспользуемые публичные IP: это одна из самых частых «мелких» утечек бюджета.',
                },
              ],
            },
            {
              id: 'azure-l6-s2',
              title: 'Application Gateway и WAF: защита веб-трафика',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Application Gateway принимает HTTP-трафик на listener, применяет правила маршрутизации и передаёт запрос в backend pool: ВМ, VMSS, App Service, IP-адреса on-prem или AKS. Слушатели бывают basic (один сайт) и multi-site (несколько доменов на одном gateway), с TLS-сертификатами из Key Vault. WAF включается на Application Gateway и работает в двух режимах: Detection только логирует срабатывания, Prevention блокирует запросы. Политика WAF задаёт управляемые наборы правил (OWASP CRS), собственные правила (по IP, географии, заголовкам, rate limiting), исключения и паранойю. Правильная последовательность внедрения — сначала Detection и анализ логов, затем точечные исключения для ложных срабатываний, и только потом Prevention. Ложные срабатывания чаще всего возникают на легитимных запросах с необычными телами (JSON с HTML, загрузка файлов) и лечатся исключениями по конкретному правилу и атрибуту запроса, а не отключением всего набора.',
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Политика WAF в режиме Prevention с OWASP 3.2 и собственным правилом ограничения частоты запросов.',
                  code: `resource waf 'Microsoft.Network/ApplicationGatewayWebApplicationFirewallPolicies@2023-11-01' = {
  name: 'waf-web-prod'
  location: 'westeurope'
  properties: {
    policySettings: {
      state: 'Enabled'
      mode: 'Prevention'
      requestBodyCheck: true
    }
    managedRules: {
      managedRuleSets: [
        {
          ruleSetType: 'OWASP'
          ruleSetVersion: '3.2'
        }
      ]
    }
    customRules: [
      {
        name: 'RateLimitPerIp'
        priority: 100
        ruleType: 'RateLimitRule'
        rateLimitDuration: 'OneMinute'
        rateLimitThreshold: 300
        matchConditions: [
          {
            matchVariables: [
              { variableName: 'RemoteAddr' }
            ]
            operator: 'IPMatch'
            matchValues: ['0.0.0.0/0']
          }
        ]
        action: 'Block'
      }
    ]
  }
}`,
                },
                {
                  type: 'table',
                  head: ['Возможность', 'Что настраивается', 'Зачем'],
                  rows: [
                    ['Listener', 'HTTP/HTTPS, порт, сертификат, host', 'Приём трафика и TLS-терминация'],
                    ['Request routing rule', 'Basic или path-based', 'Направление запросов в разные backend pools'],
                    ['Backend settings', 'Протокол, порт, cookie affinity, таймауты', 'Как gateway общается с backend'],
                    ['Health probe', 'Путь, интервал, порог', 'Исключение нездоровых backend из ротации'],
                    ['Rewrite', 'URL, заголовки, query', 'Совместимость с legacy-приложениями и безопасные редиректы'],
                    ['WAF policy', 'Managed rules, custom rules, exclusions', 'Защита от инъекций, XSS, ботов и атак'],
                    ['Autoscaling v2', 'Min/max instances, зоны', 'Масштабирование под нагрузку и отказ зоны'],
                  ],
                  caption: 'Основные настройки Application Gateway.',
                },
                {
                  type: 'list',
                  items: [
                    'TLS завершайте на Application Gateway или Front Door, но для чувствительных данных включайте end-to-end TLS до backend.',
                    'Не открывайте backend напрямую в интернет: backend должен принимать трафик только от подсети Application Gateway (NSG). Это защищает от обхода WAF.',
                    'WAF не заменяет secure coding: он снижает класс атак, но не исправляет SQL-инъекции в коде и не защищает от логических ошибок.',
                    'Логи WAF (ApplicationGatewayFirewallLog) нужно отправлять в Log Analytics и строить по ним алерты и дашборды.',
                    'Для AKS используйте AGIC или Application Gateway for Containers, а не ручное обновление backend pool; но учитывайте, что AGIC имеет свои ограничения по версиям и RBAC.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Rate limiting через WAF помогает от простого флуда, но не заменяет защиту от DDoS на уровне платформы. Azure DDoS Protection включена по умолчанию для публичных IP в рамках Network Protection; для усиленной адаптивной настройки и отчётов есть DDoS IP Protection/Network Protection. WAF и DDoS работают на разных уровнях и дополняют друг друга.',
                },
              ],
            },
            {
              id: 'azure-l6-s3',
              title: 'Front Door, Traffic Manager, CDN и глобальная доставка',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Когда приложение работает в нескольких регионах, нужен глобальный слой, который направляет пользователя в ближайший или здоровый регион. Azure Front Door — глобальный L7-балансировщик и CDN на edge-точках: он принимает HTTP/HTTPS, кэширует статику, выполняет WAF, маршрутизацию по пути и хосту, health probes к origin и поддерживает Private Link до origin, чтобы не открывать backend в интернет. Front Door бывает Standard и Premium; Premium добавляет managed WAF-правила для ботов, Private Link origins и более широкие возможности безопасности. Traffic Manager работает на уровне DNS: он не проксирует трафик, а возвращает клиенту IP-адрес выбранного endpoint по методам Priority, Weighted, Performance, Geographic, Multivalue или Subnet. Traffic Manager дешевле и проще, но не умеет кэшировать и фильтровать HTTP, а переключение зависит от DNS TTL и поведения резолверов. Azure CDN (классический) и Front Door CDN — разные продукты с разными возможностями; для новых решений обычно выбирают Front Door.',
                },
                {
                  type: 'table',
                  head: ['Сервис', 'Уровень', 'Кэш и WAF', 'Переключение', 'Когда выбирать'],
                  rows: [
                    ['Front Door', 'L7, глобальный edge', 'Да', 'Health probes, приоритеты, latency-based', 'Веб и API в нескольких регионах, нужна защита и кэш'],
                    ['Traffic Manager', 'DNS', 'Нет', 'DNS-ответ по методу маршрутизации', 'Не-HTTP протоколы, простая geo/priority маршрутизация'],
                    ['Application Gateway', 'L7, региональный', 'Да', 'Health probes', 'Вход в один регион, WAF и path routing'],
                    ['Load Balancer', 'L4, региональный', 'Нет', 'Health probes', 'TCP/UDP, внутренние сервисы'],
                    ['CDN', 'Кэш', 'Зависит от продукта', 'Origin failover', 'Раздача статики; для новых проектов смотрите Front Door'],
                  ],
                  caption: 'Где какой сервис применять.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Traffic Manager с приоритетной маршрутизацией между двумя регионами.',
                  code: `az network traffic-manager profile create \\
  --name tm-web \\
  --resource-group rg-web-prod \\
  --routing-method Priority \\
  --unique-dns-name tm-web-contoso \\
  --path /healthz \\
  --protocol HTTPS \\
  --port 443

az network traffic-manager endpoint create \\
  --name ep-westeurope \\
  --profile-name tm-web \\
  --resource-group rg-web-prod \\
  --type azureEndpoints \\
  --target-resource-id "/subscriptions/<sub-id>/resourceGroups/rg-web-prod/providers/Microsoft.Network/applicationGateways/agw-web-we" \\
  --priority 1

az network traffic-manager endpoint create \\
  --name ep-northeurope \\
  --profile-name tm-web \\
  --resource-group rg-web-prod \\
  --type azureEndpoints \\
  --target-resource-id "/subscriptions/<sub-id>/resourceGroups/rg-web-ne/providers/Microsoft.Network/applicationGateways/agw-web-ne" \\
  --priority 2`,
                },
                {
                  type: 'list',
                  items: [
                    'При использовании Traffic Manager endpoint должен быть доступен по публичному имени/IP; health probe проверяет именно тот протокол и путь, которые указаны в профиле.',
                    'Front Door и Traffic Manager можно комбинировать, но это усложняет отладку. Для веба чаще достаточно Front Door с двумя origin в разных регионах.',
                    'Origin в Front Door лучше закрыть Private Link или Access Restriction, иначе злоумышленник может обратиться к нему напрямую, минуя WAF.',
                    'Кэширование статики на edge снижает нагрузку на origin, но требует корректных cache-control и инвалидации при деплое.',
                    'Проверяйте, какие регионы и SKU Front Door доступны в вашей подписке, и учитывайте стоимость исходящего трафика и запросов к edge.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классический вопрос: Front Door или Traffic Manager? Front Door — обратный прокси и CDN, он видит HTTP-трафик, применяет WAF и переключает трафик по health probe. Traffic Manager — только DNS-ответ, он не видит трафик и не может защитить от атак. Если приложение веб и нужно защищать и ускорять — Front Door; если нужен простой глобальный failover для TCP или почтового сервиса — Traffic Manager.',
                },
              ],
            },
            {
              id: 'azure-l6-s4',
              title: 'Наблюдаемость и защита сети: Network Watcher, flow logs и Azure Firewall',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Network Watcher — набор инструментов диагностики сети в Azure. IP flow verify и NSG diagnostics показывают, разрешает ли NSG трафик между конкретными IP и портами; next hop проверяет маршрут; connection troubleshoot и connection monitor отслеживают доступность; packet capture снимает трафик с ВМ; VPN troubleshoot проверяет туннели; topology визуализирует связи. Flow logs фиксируют информацию о потоках IP-трафика: раньше использовались NSG flow logs, сейчас рекомендуются VNet flow logs, которые пишутся в storage account и могут передаваться в Log Analytics через Traffic Analytics для анализа и алертов. Azure Firewall — управляемый сетевой firewall с состоянием: он фильтрует по L3/L4, а в Standard/Premium — по FQDN и application rules, поддерживает threat intelligence, DNS proxy, DNAT, SNAT, forced tunneling; Premium добавляет IDPS и TLS-инспекцию. Firewall policy и Firewall Manager централизуют правила для нескольких firewall в hub-and-spoke.',
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Что проверяет', 'Типичный вопрос'],
                  rows: [
                    ['IP flow verify', 'Разрешён ли трафик от/к IP через NSG', 'Почему не открывается порт 443 с этой ВМ?'],
                    ['Next hop', 'Какой маршрут выберет Azure для IP', 'Куда уйдёт трафик — в firewall или в интернет?'],
                    ['Connection troubleshoot', 'Доступность TCP/ICMP и задержка', 'Почему backend недоступен из подсети?'],
                    ['Packet capture', 'Реальный трафик на NIC', 'Приходит ли пакет на ВМ вообще?'],
                    ['VNet flow log', 'Кто и куда ходил, кто инициировал', 'Есть ли подозрительные соединения?'],
                    ['Azure Firewall logs', 'Разрешённые и запрещённые соединения, threat intel', 'Почему приложение не достучалось до внешнего API?'],
                  ],
                  caption: 'Инструменты Network Watcher и их применение.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'VNet flow log в storage account с Traffic Analytics.',
                  code: `az network watcher flow-log create \\
  --name vnet-flow-prod-we \\
  --resource-group rg-net-prod \\
  --location westeurope \\
  --vnet "/subscriptions/<sub-id>/resourceGroups/rg-net-prod/providers/Microsoft.Network/virtualNetworks/vnet-prod-we" \\
  --storage-account "/subscriptions/<sub-id>/resourceGroups/rg-observability/providers/Microsoft.Storage/storageAccounts/stflowlogs" \\
  --enabled true \\
  --retention 30 \\
  --traffic-analytics true \\
  --workspace "/subscriptions/<sub-id>/resourceGroups/rg-observability/providers/Microsoft.OperationalInsights/workspaces/law-prod"`,
                },
                {
                  type: 'list',
                  items: [
                    'Flow logs — источник для аудита и анализа, но не realtime-блокировка. Для блокировки нужны NSG, Azure Firewall или WAF.',
                    'Перед включением Traffic Analytics оцените стоимость: объём логов и запросов к Log Analytics может быть значительным.',
                    'Firewall в hub должен видеть симметричный трафик: настройте UDR во всех spoke и не допускайте прямого выхода в интернет мимо него.',
                    'Правила firewall по FQDN работают для HTTP/HTTPS и через DNS proxy; не рассчитывайте на FQDN-фильтрацию для произвольного TCP.',
                    'Network Watcher доступен не во всех регионах и подписках автоматически; проверьте, включён ли он для нужных регионов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'При разборе «сервис недоступен» идите по цепочке: DNS → маршрут (next hop/effective routes) → NSG (IP flow verify) → firewall/ WAF логи → приложение/health probe. Большинство сетевых инцидентов в Azure — это не «сломался Azure», а несовпадение правил на одном из этих уровней. Держите схему адресации и правил в Git, чтобы понимать, что изменилось.',
                },
              ],
            },
            {
              id: 'azure-l6-s5',
              title: 'Проверка: выбор сетевого сервиса',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте сервис с его основной ролью.',
                pairs: [
                  { left: 'Azure Load Balancer', right: 'Региональная балансировка TCP/UDP-потоков без разбора HTTP' },
                  { left: 'Application Gateway', right: 'Региональный HTTP-балансировщик с WAF, TLS-терминацией и маршрутизацией по пути' },
                  { left: 'Azure Front Door', right: 'Глобальный L7-балансировщик и CDN с WAF и health probes' },
                  { left: 'Traffic Manager', right: 'Глобальная маршрутизация на уровне DNS по приоритету, весу или географии' },
                  { left: 'Azure Firewall', right: 'Управляемый stateful firewall с фильтрацией по FQDN и threat intelligence' },
                  { left: 'NAT Gateway', right: 'Управляемый SNAT с предсказуемым исходящим публичным IP' },
                  { left: 'DNS Private Resolver', right: 'Приём DNS-запросов из on-prem и пересылка запросов из Azure в локальную сеть' },
                ],
                explanation:
                  'Load Balancer работает на L4 и не понимает HTTP. Application Gateway — региональный L7 с WAF. Front Door — глобальный L7 и CDN. Traffic Manager — только DNS-маршрутизация, без проксирования. Azure Firewall фильтрует и маршрутизирует, а не балансирует. NAT Gateway выполняет SNAT. DNS Private Resolver отвечает за гибридное разрешение имён. В реальной архитектуре эти сервисы комбинируются: Front Door → Application Gateway в регионе → Load Balancer или backend, а исходящий трафик идёт через NAT Gateway и Azure Firewall.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'azure-m3',
      title: 'Вычисления и контейнеры',
      lessons: [
        {
          id: 'azure-l7',
          title: 'Виртуальные машины: размеры, доступность и масштабирование',
          minutes: 32,
          steps: [
            {
              id: 'azure-l7-s1',
              title: 'Размеры и серии виртуальных машин',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Размер ВМ в Azure задаёт число vCPU, объём памяти, количество и тип сетевых карт, лимиты дисков и поддержку функций (вложенная виртуализация, Premium SSD, ускоренная сеть, зоны). Серии различаются соотношением CPU и памяти и назначением. B — burstable: накапливает кредиты и подходит для dev/test и сервисов с низкой средней загрузкой; D — универсальные; E — memory optimized для кэшей, аналитики и БД; F — compute optimized; M — большие объёмы памяти; N — GPU; L — storage optimized с большим локальным диском. Важно различать vCPU и физические ядра: при включённом гиперпоточности один vCPU может соответствовать половине физического ядра, и лицензирование некоторых продуктов считается по ядрам. Для лицензий Windows/SQL используйте Azure Hybrid Benefit, если у вас есть подходящие лицензии. Не выбирайте серию только по цене: проверьте поддержку нужных функций, доступность в регионе и зонах, совместимость образа и драйверов, а также квоту подписки.',
                },
                {
                  type: 'table',
                  head: ['Серия', 'Профиль', 'Типичные задачи', 'Осторожно'],
                  rows: [
                    ['B', 'Burstable, кредиты CPU', 'Dev/test, небольшие веб-сервисы, CI', 'Не для стабильно высокой нагрузки: кредиты закончатся'],
                    ['D', 'Универсальная, 1:4', 'Веб-приложения, прикладные серверы, небольшие БД', 'Проверьте поколение и поддержку дисков'],
                    ['E', 'Memory optimized, 1:8', 'Кэши, аналитика, Java/.NET с большим heap', 'Стоимость памяти выше'],
                    ['F', 'Compute optimized', 'Компиляция, игры, обработка, нагрузка CPU-bound', 'Мало памяти на vCPU'],
                    ['M', 'Большая память', 'SAP HANA, in-memory БД', 'Высокая цена и требования к квотам'],
                    ['N', 'GPU', 'ML-обучение и инференс, графика', 'Драйверы, доступность и стоимость'],
                    ['L', 'Storage optimized', 'NoSQL, хранилища с локальными дисками', 'Данные на локальном диске не переживут замену ВМ'],
                  ],
                  caption: 'Основные семейства размеров ВМ и их назначение.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка доступности размера и квоты перед созданием ВМ.',
                  code: `# Какие размеры доступны в регионе и в каких зонах
az vm list-skus \\
  --location westeurope \\
  --resource-type virtualMachines \\
  --query "[?name=='Standard_D2s_v5'].{name:name, zones:locationInfo[0].zones, restrictions:restrictions}" \\
  -o table

# Использование квоты по семейству
az vm list-usage --location westeurope -o table

# Создание ВМ в зоне 1 с публичным ключом SSH
az vm create \\
  --name vm-web-01 \\
  --resource-group rg-web-prod \\
  --location westeurope \\
  --image Ubuntu2204 \\
  --size Standard_D2s_v5 \\
  --zone 1 \\
  --admin-username azureuser \\
  --generate-ssh-keys`,
                },
                {
                  type: 'note',
                  text: 'Если размер недоступен в зоне или регионе, попробуйте другое поколение или регион, но не меняйте архитектуру вслепую. `az vm list-skus` показывает и ограничения (restrictions), и зоны. Для GPU и больших memory-серий квоты часто нужно запрашивать заранее, а образ должен содержать подходящие драйверы. Также помните: изменение размера ВМ требует перезагрузки, а перенос в другую зону — это пересоздание ресурса.',
                },
              ],
            },
            {
              id: 'azure-l7-s2',
              title: 'Диски, образы и расширения виртуальных машин',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'У ВМ есть OS-диск и дополнительные data-диски. Управляемые диски (Managed Disks) избавляют от необходимости держать storage account и обеспечивают репликацию внутри выбранной модели: LRS — три копии в одной зоне, ZRS — синхронно в трёх зонах. Тип диска определяет производительность и цену: Standard HDD для архивов и редко используемых данных, Standard SSD для лёгких нагрузок, Premium SSD для большинства production-БД и приложений, Premium SSD v2 и Ultra для требовательных СУБД с настраиваемыми IOPS и пропускной способностью. Локальный (ephemeral) OS-диск использует хранилище узла и не переживает перенос или обслуживание ВМ, но подходит для stateless-узлов и снижает задержку. Образы бывают из Marketplace, пользовательские (custom) и версионируемые в Azure Compute Gallery; расширения (Azure Monitor Agent, Custom Script, Key Vault Certificate) добавляют агенту функции, но увеличивают поверхность отказа. Для production включайте доверенный запуск (Trusted Launch) с Secure Boot и vTPM, если образ и размер поддерживают эту функцию.',
                },
                {
                  type: 'table',
                  head: ['Тип диска', 'Максимальные IOPS на диск', 'Когда выбирать'],
                  rows: [
                    ['Standard HDD', 'До 500', 'Архивы, резервные копии, редко используемые данные'],
                    ['Standard SSD', 'До 6 000', 'Веб-серверы и dev/test с умеренными требованиями'],
                    ['Premium SSD', 'До 20 000 (зависит от размера)', 'Production-приложения, БД среднего размера'],
                    ['Premium SSD v2', 'До 80 000', 'СУБД и нагрузки, где важны IOPS и throughput без пересоздания диска'],
                    ['Ultra Disk', 'До 160 000', 'Критичные СУБД и высокопроизводительные хранилища'],
                  ],
                  caption: 'Ориентировочные лимиты управляемых дисков; фактические ограничения зависят от размера диска и размера ВМ.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'ВМ с управляемым OS-диском и отдельным data-диском.',
                  code: `az vm create \\
  --name vm-db-01 \\
  --resource-group rg-data-prod \\
  --location westeurope \\
  --image Ubuntu2204 \\
  --size Standard_D4s_v5 \\
  --zone 1 \\
  --os-disk-size-gb 128 \\
  --os-disk-delete-option Delete \\
  --data-disk-sizes-gb 512 \\
  --data-disk-delete-option Delete \\
  --admin-username azureuser \\
  --generate-ssh-keys

az vm show \\
  --name vm-db-01 \\
  --resource-group rg-data-prod \\
  --query "storageProfile.dataDisks[].{name:name, size:diskSizeGB, sku:managedDisk.storageAccountType}" \\
  -o table`,
                },
                {
                  type: 'list',
                  items: [
                    '`--os-disk-delete-option Delete` и data-disk delete option задают, удалять ли диски вместе с ВМ. Для data-дисков это осознанное решение: иначе после удаления ВМ останутся счета за «сиротские» диски.',
                    'Размер диска влияет не только на цену, но и на бесплатный уровень производительности. Для Premium SSD v2 и Ultra производительность задаётся отдельно, поэтому можно не переплачивать за объём.',
                    'Не храните БД на ephemeral-диске, если данные должны пережить обслуживание или замену экземпляра. Ephemeral подходит для кэша, scratch и stateless-контейнеров.',
                    'Расширения устанавливайте через IaC и проверяйте их статус: «расширение установлено» не всегда означает, что агент работает и данные доходят до мониторинга.',
                    'Шифруйте диски: Azure шифрует данные at rest по умолчанию, но для регуляторных требований может понадобиться CMK, encryption at host или double encryption. Проверьте, какие из этих функций поддерживает выбранный размер и образ.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем Premium SSD v2 отличается от Ultra? Оба позволяют независимо настраивать производительность, но Ultra ориентирован на экстремальные нагрузки и имеет более высокие лимиты, а Premium SSD v2 обычно дешевле и доступен для большинства production-сценариев. Точные лимиты зависят от размера диска и ВМ; смотрите матрицу совместимости, а не общие таблицы.',
                },
              ],
            },
            {
              id: 'azure-l7-s3',
              title: 'Доступность: Availability Sets, зоны и VM Scale Sets',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure предлагает три уровня изоляции для ВМ. Одна ВМ с Premium SSD или Ultra имеет SLA 99,9%. Availability Set размещает две и более ВМ в одном дата-центре, но в разных fault domains (стойках) и update domains (группах обновления); это защищает от отказа стойки и от одновременной перезагрузки всех ВМ при обслуживании, SLA — 99,95%. Availability Zones разносят ВМ по разным дата-центрам в пределах региона, SLA — 99,99%; при этом задержка между зонами выше, чем внутри одной. VM Scale Set (VMSS) — группа одинаковых ВМ под управлением единого шаблона; экземпляры можно автоматически масштабировать и распределять по зонам. Для stateless-веб-слоя VMSS с балансировщиком и зональным распределением — типичный выбор, но данные и БД должны иметь собственный уровень отказоустойчивости. Помните, что доступность считается по всей цепочке: балансировщик, приложение, БД и DNS должны переживать отказ той же зоны.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart TB
  LB["Azure Load Balancer (Standard, zone-redundant)"]
  subgraph Z1["Зона 1"]
    V1["VMSS instance 1"]
  end
  subgraph Z2["Зона 2"]
    V2["VMSS instance 2"]
  end
  subgraph Z3["Зона 3"]
    V3["VMSS instance 3"]
  end
  LB --> V1
  LB --> V2
  LB --> V3
  V1 --> DB["Azure SQL: zone-redundant"]
  V2 --> DB
  V3 --> DB`,
                  caption: 'Зонально-распределённый VMSS и зонально-резервируемая БД: отказ зоны не останавливает сервис.',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Изоляция', 'SLA для 2+ ВМ', 'Ограничения'],
                  rows: [
                    ['Single VM', 'Нет', '99,9% с Premium SSD/Ultra', 'Любое обслуживание или отказ узла — простой'],
                    ['Availability Set', 'Fault domains и update domains в одном регионе', '99,95%', 'Не защищает от отказа дата-центра/зоны'],
                    ['Availability Zones', 'Разные дата-центры в регионе', '99,99%', 'Не все размеры и регионы поддерживают зоны'],
                    ['VMSS (uniform)', 'Экземпляры по зонам или в одной зоне', 'Зависит от конфигурации', 'Нужен stateless-дизайн и внешнее состояние'],
                    ['VMSS (flexible)', 'Смешанные ВМ под одним шаблоном', 'Зависит от конфигурации', 'Меньше автоматизации, чем в uniform'],
                  ],
                  caption: 'Уровни доступности ВМ и их SLA.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Зональный VMSS за балансировщиком с автоматическим обновлением модели.',
                  code: `az vmss create \\
  --name vmss-web \\
  --resource-group rg-web-prod \\
  --location westeurope \\
  --image Ubuntu2204 \\
  --vm-sku Standard_D2s_v5 \\
  --instance-count 3 \\
  --zones 1 2 3 \\
  --load-balancer lb-web \\
  --upgrade-policy-mode Automatic \\
  --admin-username azureuser \\
  --generate-ssh-keys`,
                },
                {
                  type: 'note',
                  text: 'Availability Set нельзя «расширить» до зон после создания, а число fault domains фиксируется при создании (по умолчанию 2, максимум 3). Update domains по умолчанию — 5, максимум 20. Если вы выбрали Availability Set, а потом решили, что нужны зоны, придётся пересоздавать ВМ. Для новых production-систем в регионах с зонами обычно выбирают зональное распределение, а Availability Set оставляют для регионов без зон или для legacy-нагрузок.',
                },
              ],
            },
            {
              id: 'azure-l7-s4',
              title: 'Автомасштабирование, обслуживание и безопасный доступ',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Автомасштабирование VMSS строится на правилах: условие (метрика или расписание) и действие (изменить число экземпляров). Метрики могут быть платформенными (CPU, сеть, память через агент) или пользовательскими; правила scale-out и scale-in имеют cooldown, чтобы система не «дёргалась». Важно задать минимальное число экземпляров, достаточное для SLA, и максимальное — с учётом квоты и стоимости. Spot-экземпляры в VMSS дешевле, но могут быть вытеснены; используйте их для обрабатываемых пакетов и допускайте потерю экземпляра. Обслуживание ВМ включает обновления ОС (Azure Update Manager), перезагрузки при обслуживании платформы (scheduled events) и резервное копирование (Azure Backup). Для администрирования не открывайте RDP/SSH в интернет: используйте Azure Bastion, VPN или Just-In-Time доступ Defender for Cloud. Bastion — управляемый сервис, который даёт RDP/SSH через браузер или CLI без публичного IP у ВМ; он требует отдельной подсети AzureBastionSubnet.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Правила автомасштабирования VMSS по CPU.',
                  code: `az monitor autoscale create \\
  --resource-group rg-web-prod \\
  --resource vmss-web \\
  --resource-type Microsoft.Compute/virtualMachineScaleSets \\
  --name autoscale-web \\
  --min-count 2 \\
  --max-count 10 \\
  --count 3

az monitor autoscale rule create \\
  --resource-group rg-web-prod \\
  --autoscale-name autoscale-web \\
  --name scale-out-cpu \\
  --condition "Percentage CPU > 70 avg 5m" \\
  --scale out 2 \\
  --cooldown 5

az monitor autoscale rule create \\
  --resource-group rg-web-prod \\
  --autoscale-name autoscale-web \\
  --name scale-in-cpu \\
  --condition "Percentage CPU < 30 avg 10m" \\
  --scale in 1 \\
  --cooldown 10`,
                },
                {
                  type: 'table',
                  head: ['Задача', 'Инструмент', 'Что важно'],
                  rows: [
                    ['Масштабирование по нагрузке', 'Autoscale VMSS', 'Cooldown, min/max, разные правила для out/in'],
                    ['Обновление ОС', 'Azure Update Manager', 'Окна обслуживания, тестовые группы, отчёты'],
                    ['Резервное копирование', 'Azure Backup', 'Политика, retention, тестовое восстановление'],
                    ['Администрирование', 'Azure Bastion / JIT / VPN', 'Без публичных RDP/SSH, аудит сессий'],
                    ['Обслуживание платформы', 'Scheduled Events, maintenance control', 'Приложение должно переживать перезагрузку'],
                    ['Защита от вытеснения', 'Spot + чекпоинты', 'Только для допускающей перезапуск нагрузки'],
                  ],
                  caption: 'Эксплуатационные задачи ВМ и инструменты Azure.',
                },
                {
                  type: 'list',
                  items: [
                    'Автомасштабирование не спасёт от медленного приложения: если время ответа растёт из-за блокировок БД, новые ВМ только увеличат нагрузку на БД.',
                    'Правила scale-in должны быть консервативнее scale-out: резкое уменьшение экземпляров во время всплеска приводит к деградации.',
                    'Настраивайте алерты на число экземпляров у min/max: упор в максимум означает, что нагрузка выше расчётной, а упор в минимум — что масштабирование не сработало.',
                    'Scheduled Events позволяют приложению заранее узнать о перезагрузке и корректно завершить работу; обрабатывайте их, если ВМ обслуживает длительные операции.',
                    'Bastion и JIT не отменяют NSG и RBAC: это дополнительные слои. Проверяйте, кто и когда подключался, по журналам.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Частый вопрос: как выбрать между VMSS и App Service? Если приложение — стандартный веб-сервис или API, App Service даёт меньше операционной работы: слоты, TLS, масштабирование, патчи. VMSS нужен, когда есть особые требования к ОС, агентам, сетевым интерфейсам, лицензированию или когда вы хотите управлять всем стеком сами. Для контейнеров чаще выбирают Container Apps или AKS, а не VMSS с Docker.',
                },
              ],
            },
            {
              id: 'azure-l7-s5',
              title: 'Проверка: домены обновления Availability Set',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько update domains (доменов обновления) по умолчанию создаётся в Availability Set?',
                correct: 5,
                tolerance: 0,
                placeholder: 'Введите число',
                explanation:
                  'По умолчанию Availability Set содержит 5 update domains; при создании можно указать до 20. Update domain — группа ВМ, которые перезагружаются одновременно при обслуживании платформы. Fault domains по умолчанию — 2, максимум 3; они соответствуют разным стойкам в дата-центре. Разнесение по update domains снижает риск одновременного простоя всех экземпляров, а по fault domains — риск отказа стойки. Для защиты от отказа дата-центра нужны Availability Zones, а не Availability Set.',
              },
            },
          ],
        },
        {
          id: 'azure-l8',
          title: 'App Service и Azure Container Apps',
          minutes: 30,
          steps: [
            {
              id: 'azure-l8-s1',
              title: 'App Service Plans и веб-приложения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure App Service — управляемая платформа для веб-приложений, REST API и фоновых веб-заданий. Приложение работает в App Service Plan — наборе вычислительных ресурсов в выбранном регионе, ОС и ценовом уровне. Несколько приложений могут делить один план, а значит, и ресурсы; поэтому шумное приложение может влиять на соседей. Уровни плана: Free и Shared для экспериментов, Basic для dev/test, Standard для production с deployment slots и автомасштабированием, Premium v3/v4 для больших нагрузок, зональной избыточности и расширенных сетевых возможностей, Isolated v2 (App Service Environment) для полной изоляции в вашей VNet. Платформа сама обновляет ОС и runtime, но вы отвечаете за код, зависимости, настройки, масштабирование и безопасность приложения. Сетевые возможности включают VNet Integration (исходящий трафик в VNet), Private Endpoint (входящий приватный доступ) и Access Restrictions (ограничение по IP/подсетям), а также Easy Auth для аутентификации через Entra ID и другие провайдеры.',
                },
                {
                  type: 'table',
                  head: ['Уровень', 'Для чего', 'Ключевые возможности'],
                  rows: [
                    ['Free / Shared', 'Обучение, прототипы', 'Ограниченные ресурсы, нет SLA и слотов'],
                    ['Basic', 'Dev/test', 'Ручное масштабирование, custom domains'],
                    ['Standard', 'Production небольшого масштаба', 'Deployment slots, autoscale, TLS'],
                    ['Premium v3/v4', 'Production с нагрузкой и требованиями к сети', 'Больше памяти/CPU, зональная избыточность, Private Endpoint, VNet Integration'],
                    ['Isolated v2 (ASE)', 'Изоляция в VNet и высокие требования', 'Выделенная среда, свой фронт, сетевые ограничения'],
                  ],
                  caption: 'Уровни App Service Plan и их возможности.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание плана Premium v3 и приложения.',
                  code: `az appservice plan create \\
  --name plan-web-prod \\
  --resource-group rg-web-prod \\
  --location westeurope \\
  --sku P1v3 \\
  --is-linux

az webapp create \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --plan plan-web-prod \\
  --runtime "NODE:20-lts"

az webapp show \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --query "{host:defaultHostName, state:state, plan:serverFarmId}" -o table`,
                },
                {
                  type: 'note',
                  text: 'Имя веб-приложения должно быть глобально уникальным: оно становится частью домена azurewebsites.net. Для production сразу планируйте custom domain и сертификат, а также Access Restrictions, чтобы приложение не было доступно всем по умолчанию, если оно внутреннее. Free/Shared планы не подходят для production: у них нет SLA, слотов и полноценного масштабирования. И не ставьте несколько независимых production-приложений в один план без понимания общего CPU/памяти.',
                },
              ],
            },
            {
              id: 'azure-l8-s2',
              title: 'Слоты развёртывания, конфигурация и масштабирование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Deployment slots — это дополнительные живые экземпляры приложения с собственными hostname и настройками. Типичный процесс: развернуть новую версию в staging-слот, прогреть и проверить, затем переключить (swap) на production. Swap меняет содержимое слотов, а трафик переключается после прогрева; при проблеме можно быстро вернуть предыдущую версию обратным swap. Не все настройки переносятся: параметры, помеченные как slot setting (например, строки подключения к разным БД или переменные среды), остаются в слоте; остальные app settings следуют за приложением. Health check path позволяет платформе проверять готовность слота перед swap. Автомасштабирование App Service работает по правилам: число экземпляров, метрики CPU/памяти, HTTP-очередь, расписание. Масштабирование вверх (больше экземпляров) и вниз (меньше) — разные операции; для production задавайте минимум, покрывающий SLA.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Слот, slot-specific настройки и swap.',
                  code: `az webapp deployment slot create \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --slot staging \\
  --configuration-source app-web-prod

# Настройка, которая не должна переезжать между слотами
az webapp config appsettings set \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --slot staging \\
  --slot-settings "ASPNETCORE_ENVIRONMENT=Staging"

# Ссылка на секрет Key Vault через managed identity приложения
az webapp config appsettings set \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --slot staging \\
  --settings "DB_PASSWORD=@Microsoft.KeyVault(SecretUri=https://kv-prod.vault.azure.net/secrets/db-password/)"

az webapp deployment slot swap \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --slot staging \\
  --target-slot production`,
                },
                {
                  type: 'table',
                  head: ['Настройка', 'Swap?', 'Почему важно'],
                  rows: [
                    ['App settings без slot setting', 'Да', 'Следуют за версией приложения'],
                    ['App settings с slot setting', 'Нет', 'Среда и строки подключения остаются в слоте'],
                    ['Connection strings (если помечены)', 'Нет', 'Разные БД для staging и production'],
                    ['Custom domain и TLS', 'Нет', 'Домен привязан к слоту, production — к целевому'],
                    ['Always On', 'Нет', 'Включайте для production, чтобы приложение не засыпало'],
                    ['Health check path', 'Настраивается', 'Платформа проверяет готовность слота'],
                  ],
                  caption: 'Что переносится при swap, а что остаётся в слоте.',
                },
                {
                  type: 'list',
                  items: [
                    'Слоты доступны на Standard и выше. Не пытайтесь «эмулировать» слоты двумя отдельными приложениями: вы потеряете атомарность swap и усложните DNS.',
                    'Перед swap убедитесь, что миграции БД обратно совместимы: старая версия приложения может работать с новой схемой только при расширяемых изменениях.',
                    'Используйте `--action preview` для прогрева и проверки swap, затем `--action swap`; при проблеме — `--action reset` или обратный swap.',
                    'Managed identity приложения должна иметь доступ к Key Vault (Key Vault Secrets User) и, если используется VNet Integration, к приватному DNS.',
                    'Автомасштабирование App Service не работает на Free/Shared; для Basic доступно ограниченное число экземпляров. Проверяйте лимиты плана.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка: хранить строку подключения в app settings без отметки slot setting. После swap staging и production меняются строками подключения, и staging начинает писать в production-БД. Отмечайте все средозависимые настройки как slot settings и проверяйте, что они не попали в общий список. Ещё одна ловушка — health check, который проверяет только `/` и возвращает 200 даже при недоступной БД.',
                },
              ],
            },
            {
              id: 'azure-l8-s3',
              title: 'Azure Container Apps: среда, ревизии и KEDA',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Container Apps — управляемая серверная платформа для контейнеров, построенная на Kubernetes, KEDA, Dapr и Envoy, но без необходимости администрировать кластер. Container Apps Environment — граница изоляции и сети: приложения в одной среде разделяют сеть и логи, а при интеграции с VNet получают приватные адреса. Каждое приложение может иметь несколько ревизий — неизменяемых снимков конфигурации и образа. Ревизии позволяют разделять трафик (например, 90% на стабильную и 10% на канареечную), быстро откатываться и не пересоздавать приложение целиком. Масштабирование задаётся правилами KEDA: HTTP-запросы, CPU, память, длина очереди Service Bus, сообщения Event Hubs и десятки других scalers; min replicas может быть 0, тогда приложение масштабируется до нуля и платит только за фактическое использование. Плата за это — холодный старт: для latency-критичных API задавайте min replicas больше нуля. Jobs в Container Apps подходят для задач, которые выполняются до завершения (миграции, обработка файлов, расписания).',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  U["Пользователи"] --> IG["Ingress Container Apps"]
  IG -->|"90%"| R1["Revision 1: orders:1.2.2"]
  IG -->|"10%"| R2["Revision 2: orders:1.2.3"]
  R1 --> SB["Service Bus"]
  R2 --> SB
  SB -->|"KEDA: длина очереди"| R2
  R2 --> KV["Key Vault через managed identity"]`,
                  caption: 'Container Apps: ingress распределяет трафик между ревизиями, KEDA масштабирует по очереди, секреты читаются через managed identity.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'App Service', 'Container Apps', 'AKS'],
                  rows: [
                    ['Модель', 'PaaS для веб и API, код или контейнер', 'Serverless-контейнеры', 'Полноценный Kubernetes'],
                    ['Операционная нагрузка', 'Низкая', 'Низкая', 'Высокая: кластер, узлы, обновления'],
                    ['Scale to zero', 'Нет', 'Да', 'Только с KEDA и настройкой'],
                    ['Слоты и канареечный выпуск', 'Deployment slots', 'Ревизии и traffic split', 'Rollout, service mesh, Argo'],
                    ['Сетевые функции', 'VNet Integration, Private Endpoint', 'VNet в environment, ingress', 'Любые CNI, ingress, service mesh'],
                    ['Когда выбирать', 'Обычное веб-приложение', 'Событийные и контейнерные API', 'Сложный Kubernetes-стек и платформенные команды'],
                  ],
                  caption: 'App Service, Container Apps и AKS: выбор по требованиям, а не по моде.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Среда и приложение Container Apps с масштабированием до нуля.',
                  code: `az containerapp env create \\
  --name env-web-prod \\
  --resource-group rg-web-prod \\
  --location westeurope

az containerapp create \\
  --name ca-orders \\
  --resource-group rg-web-prod \\
  --environment env-web-prod \\
  --image myacr.azurecr.io/orders:1.2.3 \\
  --target-port 8080 \\
  --ingress external \\
  --min-replicas 0 \\
  --max-replicas 20 \\
  --cpu 0.5 \\
  --memory 1Gi`,
                },
                {
                  type: 'note',
                  text: 'Container Apps не требуют управлять узлами, но не отменяют требований к приложению: оно должно быть stateless или хранить состояние вне контейнера, корректно завершаться по SIGTERM, иметь health probes и выдерживать повторные попытки. Не используйте min replicas 0 для критичных API с жёстким SLA по задержке. Для образов из ACR настройте managed identity с ролью AcrPull; не храните пароль реестра в переменных среды.',
                },
              ],
            },
            {
              id: 'azure-l8-s4',
              title: 'Выбор платформы и production-настройки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Выбор вычислительной платформы — компромисс между контролем, операционной нагрузкой и стоимостью. App Service подходит для стандартных веб-приложений и API, где важны слоты, встроенная аутентификация, простые сетевые ограничения и минимум операционной работы. Container Apps выбирают для контейнеров, событийной нагрузки, масштабирования до нуля, Dapr и простых микросервисов без желания управлять Kubernetes. AKS нужен, когда требуются специфические возможности Kubernetes, собственные операторы, сложная сетевая политика, мультикоманда и платформенная экспертиза; в противном случае он обходится дороже в эксплуатации. Azure Functions — для коротких обработчиков событий и таймеров, ACI — для разовых контейнерных задач, Static Web Apps — для статического фронтенда с API. Для любого варианта production-минимум: управляемая идентичность, секреты в Key Vault, приватный доступ к данным, централизованные логи, алерты, health checks, автомасштабирование и предсказуемый деплой.',
                },
                {
                  type: 'table',
                  head: ['Сценарий', 'Рекомендуемая платформа', 'Почему'],
                  rows: [
                    ['Корпоративный сайт на .NET/Node с двумя слотами', 'App Service', 'Слоты, TLS, аутентификация и простая эксплуатация'],
                    ['Обработка сообщений из Service Bus с масштабированием до нуля', 'Container Apps', 'KEDA scaler и оплата по факту'],
                    ['Микросервисы с Dapr и несколькими командами', 'AKS или Container Apps', 'Зависит от нужной степени контроля и зрелости платформы'],
                    ['ML-инференс с GPU', 'AKS с GPU-пулами или Container Apps с workload profiles', 'Нужны GPU и управление ресурсами'],
                    ['Разовый запуск контейнера по расписанию', 'Container Apps Jobs или ACI', 'Не нужен постоянный сервис'],
                    ['Функция по событию Event Grid', 'Azure Functions', 'Короткая обработка, встроенные триггеры'],
                  ],
                  caption: 'Практические рекомендации по выбору вычислительной платформы.',
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Container App с системной managed identity и ссылкой на среду.',
                  code: `param location string = resourceGroup().location

resource env 'Microsoft.App/managedEnvironments@2024-03-01' existing = {
  name: 'env-web-prod'
}

resource app 'Microsoft.App/containerApps@2024-03-01' = {
  name: 'ca-orders'
  location: location
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    managedEnvironmentId: env.id
    configuration: {
      ingress: {
        external: true
        targetPort: 8080
      }
    }
    template: {
      containers: [
        {
          name: 'orders'
          image: 'myacr.azurecr.io/orders:1.2.3'
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 10
      }
    }
  }
}`,
                },
                {
                  type: 'list',
                  items: [
                    'Не выбирайте AKS «на вырост», если команда не готова эксплуатировать кластер: обновления, сетевые политики, ingress, безопасность и стоимость требуют постоянного внимания.',
                    'Для контейнеров используйте immutable-теги (semver или digest), а не latest: иначе откат и воспроизводимость становятся невозможны.',
                    'Логи и метрики отправляйте в Log Analytics с самого начала; без них отладка масштабирования и холодных стартов превращается в угадывание.',
                    'Проверяйте, как платформа завершает контейнеры при масштабировании вниз: приложение должно корректно обрабатывать SIGTERM и завершать текущие запросы.',
                    'Ограничивайте входящий доступ: для внутренних API используйте internal ingress и приватные DNS, а не публичный URL с «секретным» путём.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Сравнение стоимости нельзя делать только по цене за час. Container Apps с scale to zero дешевле при редкой нагрузке, но при постоянной высокой нагрузке выделенные ресурсы App Service или AKS могут оказаться выгоднее. Учитывайте также стоимость логов, исходящего трафика, поддержки и времени инженеров. Пилот на реальном профиле нагрузки даёт более точную картину, чем сравнение прайс-листов.',
                },
              ],
            },
            {
              id: 'azure-l8-s5',
              title: 'Проверка: выбор платформы для контейнеров',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Команде нужно запускать контейнерный API, который обрабатывает сообщения из Service Bus, масштабируется до нуля в ночное время и использует ревизии для канареечного выпуска. При этом команда не хочет администрировать Kubernetes. Какой сервис Azure подходит лучше всего?',
                options: [
                  { id: 'a', text: 'Azure Kubernetes Service с ручным управлением узлами' },
                  { id: 'b', text: 'Azure App Service Plan на уровне Basic' },
                  { id: 'c', text: 'Azure Container Apps' },
                  { id: 'd', text: 'Azure Container Instances' },
                ],
                correct: ['c'],
                explanation:
                  'Container Apps — управляемая платформа для контейнеров с масштабированием на KEDA, scale to zero, ревизиями и traffic split, без администрирования кластера. AKS даёт больше контроля, но требует эксплуатации Kubernetes и сам по себе не масштабируется до нуля без дополнительных настроек. App Service Basic не поддерживает слоты и подходит для веб-приложений, а не для событийного масштабирования контейнеров. Azure Container Instances запускает контейнеры, но не предоставляет полноценную платформу с ревизиями, ingress и автомасштабированием.',
              },
            },
          ],
        },
        {
          id: 'azure-l9',
          title: 'AKS: Kubernetes в Azure',
          minutes: 34,
          steps: [
            {
              id: 'azure-l9-s1',
              title: 'Архитектура AKS и пулы узлов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Kubernetes Service (AKS) — управляемый Kubernetes: control plane (API server, etcd, scheduler, controller manager) обслуживает Azure, а вы управляете пулами узлов (node pools) и рабочими нагрузками. Control plane бывает бесплатным (без финансовых гарантий SLA) или платным (Standard/Premium с SLA); узлы оплачиваются всегда. AKS создаёт отдельную управляемую resource group (обычно MC_*), в которой живут сетевые интерфейсы, диски, балансировщики и масштабируемые наборы узлов; менять ресурсы в ней вручную нельзя, иначе кластер может стать неработоспособным. Пулы узлов делятся на системные (CoreDNS, kube-proxy, metrics-server) и пользовательские (рабочие нагрузки). Для production используйте не менее трёх узлов в системном пуле, распределённых по зонам, и отдельные пользовательские пулы под разные профили. Сетевой режим выбирайте осознанно: kubenet устарел и не рекомендуется для новых кластеров, Azure CNI Overlay даёт подам адреса из отдельного CIDR и экономит адресное пространство VNet, а Azure CNI с pod subnet подходит, когда нужны адреса подов из VNet и прямая маршрутизация.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart TB
  CP["AKS control plane (управляется Azure)"]
  subgraph MC["Node resource group MC_aks-prod"]
    subgraph Z1["Зона 1"]
      N1["System node"]
      U1["User node"]
    end
    subgraph Z2["Зона 2"]
      N2["System node"]
      U2["User node"]
    end
    subgraph Z3["Зона 3"]
      N3["System node"]
      U3["User node"]
    end
  end
  CP --> N1
  CP --> N2
  CP --> N3
  N1 --> U1
  N2 --> U2
  N3 --> U3
  ACR["Azure Container Registry"] --> U1
  KV["Key Vault"] --> U1`,
                  caption: 'AKS: управляемый control plane, системные и пользовательские узлы в трёх зонах, внешние сервисы через managed identity.',
                },
                {
                  type: 'table',
                  head: ['Параметр', 'Варианты', 'Рекомендация'],
                  rows: [
                    ['Сеть', 'Azure CNI Overlay, Azure CNI с pod subnet, kubenet (устарел)', 'Overlay или pod subnet; kubenet не использовать для новых кластеров'],
                    ['Пулы узлов', 'System, user, spot, GPU', 'Отдельный system pool с 3 узлами по зонам; user pools под профили'],
                    ['Идентичность', 'Managed identity, service principal', 'Managed identity и Workload Identity для подов'],
                    ['Доступ к API', 'Public, private cluster, authorized IP ranges', 'Private cluster для production, где возможно'],
                    ['Уровень control plane', 'Free, Standard, Premium', 'Standard для SLA production, Free для обучения'],
                    ['Аутентификация', 'Local accounts, Entra ID', 'Отключить local accounts, включить Entra ID'],
                  ],
                  caption: 'Ключевые решения при создании production-кластера AKS.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Production-ориентированное создание кластера AKS.',
                  code: `az aks create \\
  --name aks-prod \\
  --resource-group rg-aks-prod \\
  --location westeurope \\
  --network-plugin azure \\
  --network-plugin-mode overlay \\
  --pod-cidr 192.168.0.0/16 \\
  --node-count 3 \\
  --zones 1 2 3 \\
  --enable-managed-identity \\
  --enable-oidc-issuer \\
  --enable-workload-identity \\
  --disable-local-accounts \\
  --tier standard \\
  --generate-ssh-keys

az aks get-credentials \\
  --name aks-prod \\
  --resource-group rg-aks-prod \\
  --overwrite-existing`,
                },
                {
                  type: 'note',
                  text: 'AKS не поддерживает «ручное» изменение узлов в MC_* группе: обновления, масштабирование и замену узлов делайте через node pool и AKS API. Для private cluster без публичного API server нужен доступ к API из VNet (VPN, Bastion, jump host) и приватный DNS. Проверяйте версию Kubernetes: AKS поддерживает ограниченный набор версий, а устаревшие кластеры требуют обновления и могут не получать патчи безопасности.',
                },
              ],
            },
            {
              id: 'azure-l9-s2',
              title: 'Сеть и публикация сервисов в AKS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В AKS поды получают адреса из сети кластера, а сервисы — виртуальные адреса. Service типа ClusterIP доступен только внутри кластера; NodePort открывает порт на каждом узле; LoadBalancer создаёт внешний или внутренний Azure Load Balancer с публичным/приватным IP. Для HTTP-трафика предпочтителен Ingress или Gateway API: один вход, TLS-терминация, маршрутизация по хостам и путям. Network Policy ограничивает трафик между подами и пространствами имён; без неё кластер по умолчанию «плоский» и любой под может обращаться к любому. В Azure CNI Overlay политики можно включать через Azure Network Policy Manager или Calico. Для private cluster API server доступен только из VNet, а входящий трафик к приложениям можно публиковать через внутренний Load Balancer или Application Gateway. Service mesh (например, Istio add-on) добавляет mTLS, маршрутизацию и наблюдаемость, но увеличивает сложность и стоимость; внедряйте его, когда есть конкретная потребность, а не «на всякий случай».',
                },
                {
                  type: 'table',
                  head: ['Способ', 'Уровень', 'Плюсы', 'Минусы'],
                  rows: [
                    ['ClusterIP', 'L4 внутри кластера', 'Просто, дёшево', 'Недоступен снаружи'],
                    ['NodePort', 'L4 на узлах', 'Прямой доступ', 'Порты на узлах, неудобно для production'],
                    ['LoadBalancer', 'L4, Azure LB', 'Публичный или внутренний IP', 'Каждый сервис получает свой LB и IP'],
                    ['Ingress (nginx, AGIC)', 'L7', 'Один вход, TLS, маршрутизация', 'Нужно обслуживать контроллер и сертификаты'],
                    ['Gateway API', 'L7, современный стандарт', 'Гибкая маршрутизация, роли', 'Меньше готовых решений, требует изучения'],
                    ['Application Gateway for Containers', 'L7, Azure', 'Интеграция с Azure, WAF', 'Относительно новый продукт, проверяйте ограничения'],
                  ],
                  caption: 'Варианты публикации сервисов в AKS.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Ingress для приложения с TLS-секретом.',
                  code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
  namespace: shop
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - app.contoso.example
      secretName: app-tls
  rules:
    - host: app.contoso.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80`,
                },
                {
                  type: 'list',
                  items: [
                    'Network Policy включайте с первого дня: добавить её позже и понять, какие связи нужны, сложнее, чем сразу описать разрешённые потоки.',
                    'Не публикуйте каждый микросервис через отдельный LoadBalancer: это дорого, увеличивает поверхность атаки и усложняет TLS. Используйте один ingress/gateway.',
                    'Для внутреннего доступа используйте аннотацию внутреннего балансировщика или internal ingress; проверьте, что DNS и клиенты находятся в VNet/подключённых сетях.',
                    'Ingress-контроллер — это приложение в кластере: обновляйте его, следите за CVE, ограничивайте ресурсы и не давайте ему лишних RBAC-прав.',
                    'Сертификаты и TLS-секреты не храните в Git в открытом виде; используйте cert-manager, Key Vault CSI или внешний менеджер секретов.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем Service LoadBalancer отличается от Ingress? LoadBalancer — L4: он балансирует TCP-потоки и обычно создаёт отдельный Azure Load Balancer на сервис. Ingress — L7: один вход принимает HTTP, маршрутизирует по хосту/пути и завершает TLS, а внутри кластера обращается к сервисам. Для нескольких HTTP-сервисов Ingress экономичнее и удобнее, но требует контроллера ingress.',
                },
              ],
            },
            {
              id: 'azure-l9-s3',
              title: 'Workload Identity, ACR и работа с секретами',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Поды в AKS должны получать доступ к Azure-ресурсам без секретов. Microsoft Entra Workload ID делает это через федерацию: OIDC-issuer кластера выпускает подписанный токен для service account, Entra ID обменивает его на токен для managed identity по федеративному удостоверению, а под получает доступ к Key Vault, Storage, Service Bus или ACR в рамках роли. Настройка включает OIDC issuer и workload identity на кластере, user-assigned managed identity, федеративное удостоверение с subject `system:serviceaccount:<namespace>:<serviceaccount>`, аннотацию service account с client ID и метку `azure.workload.identity/use: "true"` на поде или deployment. Для загрузки образов из ACR назначьте роль AcrPull managed identity кластера (kubelet identity) или отдельной identity; тогда imagePullSecrets не нужны. Kubernetes Secrets — это base64, а не шифрование; для production используйте Key Vault CSI driver, External Secrets Operator или иной менеджер секретов с шифрованием etcd и контролем доступа.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Федеративное удостоверение для service account и назначение роли AcrPull.',
                  code: `OIDC_ISSUER=$(az aks show \\
  --name aks-prod \\
  --resource-group rg-aks-prod \\
  --query oidcIssuerProfile.issuerUrl -o tsv)

az identity create \\
  --name id-orders \\
  --resource-group rg-identity \\
  --location westeurope

az identity federated-credential create \\
  --name aks-orders \\
  --identity-name id-orders \\
  --resource-group rg-identity \\
  --issuer "$OIDC_ISSUER" \\
  --subject "system:serviceaccount:shop:orders-api" \\
  --audiences "api://AzureADTokenExchange"

PRINCIPAL_ID=$(az identity show \\
  --name id-orders \\
  --resource-group rg-identity \\
  --query principalId -o tsv)

az role assignment create \\
  --assignee-object-id "$PRINCIPAL_ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Key Vault Secrets User" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.KeyVault/vaults/kv-prod"`,
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'ServiceAccount с федеративной identity и Deployment, использующий её.',
                  code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: orders-api
  namespace: shop
  annotations:
    azure.workload.identity/client-id: "00000000-0000-0000-0000-000000000000"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: shop
  labels:
    azure.workload.identity/use: "true"
spec:
  replicas: 2
  selector:
    matchLabels:
      app: orders-api
  template:
    metadata:
      labels:
        app: orders-api
        azure.workload.identity/use: "true"
    spec:
      serviceAccountName: orders-api
      containers:
        - name: api
          image: myacr.azurecr.io/orders:1.2.3
          ports:
            - containerPort: 8080`,
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Как работает', 'Статус/рекомендация'],
                  rows: [
                    ['Workload Identity', 'OIDC-токен пода обменивается на токен Entra ID', 'Рекомендуется для новых кластеров'],
                    ['Pod Identity (AAD Pod Identity)', 'NMI daemonset перехватывает запросы к metadata', 'Устарел, не использовать для новых'],
                    ['Kubelet identity', 'Managed identity узлов для ACR, дисков, сети', 'Нужна для инфраструктуры кластера, не для приложений'],
                    ['Kubernetes Secrets', 'base64 в etcd', 'Только с шифрованием и строгим RBAC; лучше внешний секрет-менеджер'],
                    ['Key Vault CSI driver', 'Монтирует секреты/ключи/сертификаты в под', 'Хорошо для файловых секретов; поддерживает rotation'],
                  ],
                  caption: 'Способы доступа подов к Azure-ресурсам и секретам.',
                },
                {
                  type: 'note',
                  text: 'Не путайте identity кластера и identity приложения. Kubelet identity нужна для работы самого AKS: загрузка образов, диски, сеть. Приложению нужна отдельная identity с минимальными правами и федерацией на конкретный namespace/service account. Если под получает права Contributor на всю подписку, компрометация одного контейнера ставит под угрозу всю инфраструктуру. Проверяйте subject федерации: он должен точно соответствовать namespace и имени service account.',
                },
              ],
            },
            {
              id: 'azure-l9-s4',
              title: 'Масштабирование, обновления и стоимость AKS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Масштабирование AKS многоуровневое. Cluster Autoscaler добавляет или удаляет узлы в пуле, когда поды не помещаются или узлы простаивают; Horizontal Pod Autoscaler (HPA) меняет число реплик по метрикам CPU, памяти или custom metrics; KEDA масштабирует по событиям (очереди, потоки) и умеет scale to zero; VPA подбирает requests/limits, но его не стоит сочетать с HPA по тем же метрикам. Для production задайте Pod Disruption Budgets (PDB), чтобы добровольные вытеснения (обновления, уплотнение) не убили сервис; readiness/liveness probes, topology spread constraints и anti-affinity для распределения по зонам. Обновление кластера состоит из control plane и node pools; стратегия rolling update с surge создаёт новые узлы и вытесняет старые. Используйте maintenance windows, чтобы обновления не попадали на пик, и node image auto-upgrade для патчей ОС. Стоимость AKS складывается из control plane (если платный), узлов, дисков, сетевых ресурсов и исходящего трафика; экономия — right-sizing, spot-пулы для пакетных нагрузок, scale to zero для непостоянных сервисов, резервирования для стабильных узлов.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Автомасштабирование пула узлов и HPA для приложения.',
                  code: `az aks nodepool update \\
  --cluster-name aks-prod \\
  --resource-group rg-aks-prod \\
  --name userpool \\
  --enable-cluster-autoscaler \\
  --min-count 2 \\
  --max-count 10

kubectl autoscale deployment orders-api \\
  --namespace shop \\
  --min=2 \\
  --max=20 \\
  --cpu-percent=70

kubectl get hpa --namespace shop
kubectl get nodes -o wide`,
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Что масштабирует', 'Когда использовать'],
                  rows: [
                    ['Cluster Autoscaler', 'Число узлов в пуле', 'Поды не помещаются или узлы простаивают'],
                    ['HPA', 'Число реплик deployment', 'Нагрузка по CPU/памяти/custom metrics'],
                    ['KEDA', 'Реплики по событиям, включая 0', 'Очереди, потоки, расписания'],
                    ['VPA', 'Requests/limits подов', 'Права на ресурсы; осторожно с HPA'],
                    ['PDB', 'Доступность при вытеснении', 'Любой production-сервис'],
                    ['Maintenance window', 'Окно обновлений', 'Пиковые нагрузки и SLA'],
                  ],
                  caption: 'Инструменты масштабирования и защиты доступности в AKS.',
                },
                {
                  type: 'list',
                  items: [
                    'Автомасштабирование узлов без достаточной квоты подписки не сработает: проверяйте лимиты vCPU и доступность SKU в зонах.',
                    'Не ставьте HPA и Cluster Autoscaler «на максимум»: без ограничений нагрузка может породить десятки дорогих узлов, а приложение — исчерпать БД.',
                    'Spot-пулы подходят для stateless-нагрузок, которые переживают вытеснение; не размещайте на них системные компоненты и stateful-БД без репликации.',
                    'Обновляйте Kubernetes и образы узлов регулярно: отставание на несколько версий усложняет апгрейд и оставляет известные уязвимости.',
                    'Считайте стоимость по namespace/команде через AKS Cost Analysis и теги; иначе кластер превращается в «общий котёл», где никто не видит свою нагрузку.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: почему HPA не масштабирует, хотя CPU высокий? Возможные причины — не заданы requests/limits (HPA не может вычислить процент), metrics-server недоступен, под не готов (readiness), или упёрлись в max replicas. Если поды в Pending, а HPA увеличил replicas, смотрите Cluster Autoscaler и квоты: без новых узлов поды не запустятся. Разбирайте масштабирование по цепочке: метрика → HPA → replicas → scheduler → узлы → квота.',
                },
              ],
            },
            {
              id: 'azure-l9-s5',
              title: 'Проверка: production-практики AKS',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите практики, которые повышают безопасность и надёжность production-кластера AKS (возможно несколько правильных ответов).',
                options: [
                  { id: 'a', text: 'Использовать Workload Identity для доступа подов к Key Vault и Storage вместо секретов в переменных среды' },
                  { id: 'b', text: 'Разместить системные и пользовательские узлы минимум в трёх зонах доступности' },
                  { id: 'c', text: 'Хранить пароли БД в ConfigMap, чтобы они были доступны всем подам' },
                  { id: 'd', text: 'Включить Network Policy и ограничить трафик между namespace' },
                  { id: 'e', text: 'Назначить приложению роль Contributor на всю подписку для упрощения доступа' },
                  { id: 'f', text: 'Настроить Pod Disruption Budgets и readiness probes для критичных сервисов' },
                ],
                correct: ['a', 'b', 'd', 'f'],
                explanation:
                  'Workload Identity убирает долгоживущие секреты и выдаёт подам токены с ограниченными правами. Зональное распределение узлов защищает от отказа зоны. Network Policy ограничивает горизонтальное перемещение и уменьшает радиус поражения. PDB и readiness probes сохраняют доступность при обновлениях и вытеснении. ConfigMap не является хранилищем секретов: он доступен для чтения и не шифруется как секрет. Роль Contributor на всю подписку даёт слишком широкие права и нарушает принцип наименьших привилегий; приложению нужна отдельная identity с ролью только на конкретный ресурс.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'azure-m4',
      title: 'Хранение и базы данных',
      lessons: [
        {
          id: 'azure-l10',
          title: 'Azure Storage и Blob: избыточность, уровни и защита',
          minutes: 32,
          steps: [
            {
              id: 'azure-l10-s1',
              title: 'Storage account и модели избыточности',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Storage account — пространство имён для Blob, Files, Queues и Tables с собственным endpoint, политиками и ключами. Для новых систем используйте general-purpose v2 (StorageV2): он поддерживает все типы данных, уровни доступа, lifecycle, Private Endpoint и современные функции безопасности. Аккаунты бывают Standard (жёсткие диски) и Premium (SSD или специализированные BlockBlobStorage/FileStorage для высоких IOPS). Модель избыточности выбирается при создании и определяет, от чего данные защищены: LRS хранит три синхронные копии в одной зоне, ZRS — в трёх зонах одного региона, GRS — асинхронно реплицирует LRS-данные в парный регион, GZRS — реплицирует ZRS-данные в парный регион. Варианты RA-GRS и RA-GZRS дополнительно дают чтение из вторичного региона. Смена модели возможна не всегда и не в одну сторону: повышать избыточность можно, понижать — с ограничениями и пересозданием. Настройте сразу HTTPS-only, минимальный TLS 1.2, запрет анонимного доступа, отключение shared key и публичного сетевого доступа там, где он не нужен.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  subgraph LRS["LRS: одна зона"]
    A1["Primary"] --> A2["3 синхронные копии"]
  end
  subgraph ZRS["ZRS: три зоны"]
    B1["Зона 1"] --- B2["Зона 2"] --- B3["Зона 3"]
  end
  subgraph GEO["GRS / GZRS: регион и парный регион"]
    P["Primary: LRS или ZRS"] -.->|"асинхронная репликация"| S["Secondary: LRS"]
  end`,
                  caption: 'LRS и ZRS защищают внутри региона, GRS/GZRS добавляют асинхронную копию в парном регионе.',
                },
                {
                  type: 'table',
                  head: ['Модель', 'Копии', 'Защищает от', 'Когда выбирать'],
                  rows: [
                    ['LRS', '3 в одной зоне', 'Отказа диска/узла', 'Dev, кэш, восстановимые данные'],
                    ['ZRS', '3 зоны синхронно', 'Отказа зоны', 'Production в одном регионе'],
                    ['GRS', 'LRS + асинхронно в парный регион', 'Отказа зоны и региона', 'Данные, где допустим RPO в минуты'],
                    ['GZRS', 'ZRS + асинхронно в парный регион', 'Отказа зоны и региона', 'Критичные данные с высоким RPO-требованием'],
                    ['RA-GRS / RA-GZRS', 'То же + чтение из вторички', 'То же + чтение при аварии', 'Read-heavy сценарии и отчётность из вторичного региона'],
                  ],
                  caption: 'Модели избыточности Storage и их практическое применение.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание защищённого storage account с GZRS.',
                  code: `az storage account create \\
  --name stprod001 \\
  --resource-group rg-data-prod \\
  --location westeurope \\
  --sku Standard_GZRS \\
  --kind StorageV2 \\
  --min-tls-version TLS1_2 \\
  --allow-blob-public-access false \\
  --public-network-access Disabled \\
  --allow-shared-key-access false

az storage account show \\
  --name stprod001 \\
  --resource-group rg-data-prod \\
  --query "{name:name, sku:sku.name, https:enableHttpsTrafficOnly, tls:minimumTlsVersion, public:publicNetworkAccess}" \\
  -o table`,
                },
                {
                  type: 'note',
                  text: 'Не включайте публичный сетевой доступ «на время отладки» без даты выключения. Если аккаунт закрыт публично, вам понадобится Private Endpoint и приватная DNS-зона, иначе приложения не смогут подключиться. Отключение shared key означает, что доступ по строке подключения/ключу аккаунта перестанет работать: переводите приложения и скрипты на Entra ID и SAS user delegation заранее.',
                },
              ],
            },
            {
              id: 'azure-l10-s2',
              title: 'Типы Blob, уровни доступа и lifecycle-политики',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Blob Storage поддерживает три типа: block blobs для файлов и объектов, append blobs для журналов с добавлением в конец и page blobs для виртуальных жёстких дисков. Уровни доступа определяют баланс между стоимостью хранения, операций и извлечения. Hot — для активных данных, Cool — для данных, которые читают редко, но хранят минимум 30 дней, Cold — минимум 90 дней и более низкая цена хранения, Archive — минимум 180 дней, самое дешёвое хранение и извлечение от часов (rehydration). При досрочном удалении или смене уровня взимается плата за неиспользованный срок хранения. Уровень можно менять у отдельных blob, а lifecycle-политика автоматизирует переходы по возрасту или последнему изменению, удаление старых версий и снимков. Archive нельзя читать напрямую: blob нужно сначала восстановить (rehydrate), операция асинхронная и платная. Для аналитики и поиска по метаданным используйте blob index tags, но помните, что их не стоит использовать как единственную базу данных.',
                },
                {
                  type: 'table',
                  head: ['Уровень', 'Минимальный срок', 'Задержка чтения', 'Когда'],
                  rows: [
                    ['Hot', 'Нет', 'Миллисекунды', 'Активные данные, частые чтения и записи'],
                    ['Cool', '30 дней', 'Миллисекунды', 'Редкие чтения, бэкапы, отчёты'],
                    ['Cold', '90 дней', 'Миллисекунды', 'Ещё более редкие данные, долгосрочные отчёты'],
                    ['Archive', '180 дней', 'Часы (rehydrate)', 'Аудит, юридические архивы, долгосрочное хранение'],
                  ],
                  caption: 'Уровни доступа Blob и их ограничения.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Lifecycle-политика: логи переходят в Cold, затем в Archive и удаляются через 7 лет.',
                  code: `{
  "rules": [
    {
      "name": "logs-lifecycle",
      "enabled": true,
      "type": "Lifecycle",
      "filters": {
        "blobTypes": ["blockBlob"],
        "prefixMatch": ["logs/"]
      },
      "actions": {
        "baseBlob": {
          "tierToCool": { "daysAfterModificationGreaterThan": 30 },
          "tierToCold": { "daysAfterModificationGreaterThan": 90 },
          "tierToArchive": { "daysAfterModificationGreaterThan": 180 },
          "delete": { "daysAfterModificationGreaterThan": 2555 }
        }
      }
    }
  ]
}`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Применение политики к storage account.',
                  code: `az storage account management-policy create \\
  --account-name stprod001 \\
  --resource-group rg-data-prod \\
  --policy @lifecycle.json

az storage account management-policy show \\
  --account-name stprod001 \\
  --resource-group rg-data-prod`,
                },
                {
                  type: 'note',
                  text: 'Lifecycle-политика не переносит данные мгновенно: переходы выполняются в течение суток, а Archive — дольше. Не используйте Archive для данных, которые приложение может запросить в любой момент. Учитывайте плату за раннее удаление: если объект переведён в Cool и удалён через 10 дней, вы всё равно заплатите за 30. И не забудьте про версии и снимки: политика должна покрывать и их, иначе старые версии останутся в Hot и будут копиться.',
                },
              ],
            },
            {
              id: 'azure-l10-s3',
              title: 'Доступ к данным: Entra ID, SAS и сетевая изоляция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Доступ к Blob можно получить по ключу аккаунта (shared key), по SAS-токену или через Entra ID. Ключ аккаунта даёт полные права и не подходит для приложений: его утечка компрометирует все данные. SAS — подписанный URL с ограниченными правами и сроком; service SAS подписывается ключом аккаунта, user delegation SAS — токеном Entra ID и считается предпочтительным для выдачи временного доступа. Хранимые политики доступа (stored access policies) позволяют менять срок и права SAS без перевыпуска URL. Для приложений используйте управляемые удостоверения и data-plane роли: Storage Blob Data Reader, Contributor, Owner. Сетевая защита включает firewall с выбранными сетями, Private Endpoint, отключение публичного доступа к аккаунту и запрет анонимного доступа к контейнерам. Microsoft Defender for Storage добавляет обнаружение аномальной активности, сканирование вредоносного содержимого и чувствительных данных; это платная функция, но для публично доступных данных она часто оправдана.',
                },
                {
                  type: 'table',
                  head: ['Способ', 'Кто подписывает', 'Срок', 'Применение'],
                  rows: [
                    ['Account key', 'Ключ аккаунта', 'До ротации ключа', 'Только аварийные и устаревшие сценарии; лучше отключить'],
                    ['Service SAS', 'Ключ аккаунта', 'Настраиваемый; ограничивайте срок', 'Совместимость; лучше через stored access policy'],
                    ['User delegation SAS', 'Токен Entra ID', 'Обычно до 7 дней', 'Временный доступ клиентам и приложениям'],
                    ['Stored access policy', 'Ключ аккаунта', 'Настраиваемый', 'Централизованное управление SAS на контейнере'],
                    ['Entra ID RBAC', 'Платформа', 'По токену', 'Приложения и пользователи с managed identity'],
                  ],
                  caption: 'Способы авторизации доступа к Blob.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Работа с Blob через Entra ID и выдача user delegation SAS.',
                  code: `az storage container create \\
  --account-name stprod001 \\
  --name reports \\
  --auth-mode login

az storage blob upload \\
  --account-name stprod001 \\
  --container-name reports \\
  --name 2026/report-12.pdf \\
  --file ./report-12.pdf \\
  --auth-mode login

az storage blob generate-sas \\
  --account-name stprod001 \\
  --container-name reports \\
  --name 2026/report-12.pdf \\
  --permissions r \\
  --expiry 2026-12-31T00:00Z \\
  --auth-mode login \\
  --as-user \\
  --https-only`,
                },
                {
                  type: 'list',
                  items: [
                    'Data-plane роли назначайте на минимальную область: контейнер или конкретный blob, если сценарий это позволяет.',
                    'При отключённом shared key команды и SDK должны использовать `--auth-mode login` или managed identity; старые строки подключения перестанут работать.',
                    'SAS не отзывается досрочно, если только не привязан к stored access policy; не выдавайте SAS на годы вперёд.',
                    'Для Private Endpoint создайте приватную DNS-зону privatelink.blob.core.windows.net и свяжите её с VNet; иначе имя будет разрешаться в публичный IP.',
                    'Логи диагностики Storage (StorageRead/Write/Delete) включайте в Log Analytics: без них расследование доступа к данным невозможно.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем SAS отличается от managed identity? SAS — это делегированный токен, который вы передаёте клиенту; он не требует удостоверения, но его можно потерять или украсть. Managed identity — удостоверение самой рабочей нагрузки, токен выдаётся автоматически и не хранится в коде. Для внутренних сервисов Azure используйте managed identity и RBAC, для временного доступа внешних клиентов — user delegation SAS с коротким сроком.',
                },
              ],
            },
            {
              id: 'azure-l10-s4',
              title: 'Версионирование, soft delete, восстановление и неизменяемость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Защита данных в Blob строится из нескольких независимых механизмов. Версионирование сохраняет предыдущие версии каждого blob при перезаписи и удалении. Soft delete для blob и контейнеров позволяет восстановить удалённое в течение заданного срока. Change feed фиксирует изменения и удаления и используется для интеграций и аудита. Point-in-time restore для block blobs восстанавливает состояние контейнера на момент времени, но требует включённых версионирования, soft delete и change feed. Снимки (snapshots) фиксируют состояние blob вручную или автоматически. Object replication асинхронно копирует блоковые blob в другой аккаунт, возможно в другом регионе. Неизменяемое хранилище (immutable storage) с временной политикой хранения (WORM) и legal hold защищает данные от изменения и удаления, что нужно для аудита и регуляторных требований. Azure Backup для blob даёт операционное резервное копирование с политиками и восстановлением, но не заменяет гео-репликацию. При аварии региона можно выполнить customer-initiated failover GRS/GZRS: вторичный регион становится primary, возможна потеря последних асинхронно реплицированных данных.',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Что защищает', 'Особенность'],
                  rows: [
                    ['Soft delete', 'Случайное удаление blob/контейнера', 'Срок хранения 1–365 дней; восстанавливает объект'],
                    ['Versioning', 'Перезапись и удаление', 'Каждая версия тарифицируется как отдельный объект'],
                    ['Change feed', 'Аудит изменений и удалений', 'Требует отдельного хранения и обработки'],
                    ['Point-in-time restore', 'Массовое повреждение/удаление', 'Только block blobs; нужны версии, soft delete, change feed'],
                    ['Object replication', 'Регион и аккаунт', 'Асинхронно, RPO не нулевой'],
                    ['Immutable storage', 'Изменение и удаление (WORM)', 'Нельзя удалить до окончания срока; legal hold'],
                    ['Azure Backup for blobs', 'Операционные бэкапы', 'Политики, восстановление, отдельное хранилище'],
                  ],
                  caption: 'Механизмы защиты данных Blob.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Включение версионирования, soft delete и change feed.',
                  code: `az storage account blob-service-properties update \\
  --account-name stprod001 \\
  --resource-group rg-data-prod \\
  --enable-versioning true \\
  --enable-delete-retention true \\
  --delete-retention-days 30 \\
  --enable-container-delete-retention true \\
  --container-delete-retention-days 30 \\
  --enable-change-feed true`,
                },
                {
                  type: 'note',
                  text: 'Версионирование и soft delete увеличивают счёт: каждая версия и удалённый blob хранятся и тарифицируются. Настройте lifecycle-политику на удаление старых версий и снимков, иначе «защита от удаления» превратится в бесконечный рост хранения. Проверяйте, что политика не удаляет данные раньше, чем этого требует регулятор, и тестируйте восстановление, а не только включайте функции.',
                },
              ],
            },
            {
              id: 'azure-l10-s5',
              title: 'Проверка: выбор избыточности Storage',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Для каждого требования выберите минимально достаточную модель избыточности storage account.',
                columns: ['LRS', 'ZRS', 'GRS', 'GZRS', 'RA-GRS', 'RA-GZRS'],
                rows: [
                  { label: 'Dev-окружение, потеря данных при отказе диска допустима', correct: ['LRS'] },
                  { label: 'Production в одном регионе, данные должны пережить отказ зоны', correct: ['ZRS'] },
                  { label: 'Нужна защита от потери региона, чтение из вторичного региона не требуется', correct: ['GRS'] },
                  { label: 'Нужна защита от отказа зоны и региона, но чтение вторички не требуется', correct: ['GZRS'] },
                  { label: 'Нужна защита от потери региона и чтение из вторичного региона при аварии', correct: ['RA-GRS'] },
                  { label: 'Нужна защита от отказа зоны и региона плюс чтение из вторичного региона', correct: ['RA-GZRS'] },
                ],
                explanation:
                  'LRS — три копии в одной зоне, минимальная защита. ZRS — синхронные копии в трёх зонах, защита от отказа зоны без второго региона. GRS — LRS плюс асинхронная копия в парном регионе. GZRS — ZRS плюс асинхронная копия в парном регионе. RA-GRS и RA-GZRS добавляют возможность читать из вторичного региона. При выборе учитывайте RPO: асинхронная репликация может отставать, поэтому при аварии возможна потеря последних данных. Для строгого RPO 0 внутри региона нужен ZRS, а для межрегиональной защиты с RPO 0 — синхронная репликация на уровне приложения или базы данных.',
              },
            },
          ],
        },
        {
          id: 'azure-l11',
          title: 'Azure Files, Managed Disks и резервное копирование',
          minutes: 30,
          steps: [
            {
              id: 'azure-l11-s1',
              title: 'Azure Files: SMB, NFS и корпоративная идентичность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Files — управляемые файловые ресурсы с протоколами SMB (Windows, Linux, macOS) и NFS v4.1. Это не диск ВМ: шару можно подключить одновременно с нескольких машин, в том числе из локальной сети через VPN/ExpressRoute или через Private Endpoint. Уровни: transaction optimized для стандартных шар с интенсивными операциями, Hot и Cool для стандартных шар с разной частотой доступа, Premium для предсказуемо высокой производительности с провижинингом. Для SMB-аутентификации в Azure используйте Entra ID Kerberos (гибридные удостоверения), AD DS или Microsoft Entra Domain Services; для NFS (доступен только на Premium-шарах) — сетевую аутентификацию по IP/приватной сети. Порт 445 часто заблокирован у провайдеров и в корпоративных сетях, поэтому SMB из on-prem может не работать без VPN или Azure File Sync. Azure Files поддерживает снимки шар, soft delete, резервное копирование через Azure Backup и Private Endpoint. Для высокопроизводительных NFS/SMB-нагрузок (например, SAP, HPC) рассматривайте Azure NetApp Files, а для миграции больших объёмов — Azure Data Box.',
                },
                {
                  type: 'table',
                  head: ['Параметр', 'Standard', 'Premium'],
                  rows: [
                    ['Носитель', 'HDD', 'SSD'],
                    ['Модель оплаты', 'Pay-as-you-go, по использованию', 'Provisioned, по выделенной ёмкости'],
                    ['Уровни', 'Transaction optimized, Hot, Cool', 'Provisioned v1/v2'],
                    ['NFS v4.1', 'Нет: NFS доступен только на Premium-шарах', 'Поддерживается'],
                    ['Снимки', 'Да', 'Да'],
                    ['Private Endpoint', 'Да', 'Да'],
                    ['Типичный сценарий', 'Общие документы, бэкапы, замена файловых серверов', 'Требовательные приложения, базы на файлах, NFS'],
                  ],
                  caption: 'Standard и Premium файловые ресурсы Azure Files.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание SMB-шары и просмотр её параметров.',
                  code: `az storage share-rm create \\
  --name share-reports \\
  --resource-group rg-data-prod \\
  --storage-account stprod001 \\
  --quota 100 \\
  --access-tier Hot

az storage share-rm show \\
  --name share-reports \\
  --resource-group rg-data-prod \\
  --storage-account stprod001 \\
  --query "{quota:shareQuota, tier:accessTier, protocols:enabledProtocols}" \\
  -o table`,
                },
                {
                  type: 'list',
                  items: [
                    'Для SMB из корпоративной сети проверьте исходящий TCP 445. Если он закрыт, используйте VPN/ExpressRoute или Azure File Sync, а не открывайте публичный доступ к шаре.',
                    'В production включайте Private Endpoint и отключайте публичный сетевой доступ к storage account; идентичность для SMB настраивайте через Entra ID Kerberos или AD DS.',
                    'Снимки шар, soft delete и Azure Backup включайте сразу после создания: восстановление «потом» может оказаться невозможным.',
                    'Протокол (SMB или NFS) и уровень производительности выбираются при создании шары; не смешивайте протоколы в одной шаре и проверяйте доступность NFS в регионе.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не используйте Azure Files как базу данных с активной записью из нескольких узлов без понимания блокировок SMB/NFS. Для кластерных приложений и высоких IOPS нужны Azure NetApp Files, Managed Disks с shared disks или специализированная СУБД. И проверяйте, открыт ли порт 445 в вашей сети: если нет, SMB-шара из on-prem не подключится, даже если она создана правильно.',
                },
              ],
            },
            {
              id: 'azure-l11-s2',
              title: 'Azure File Sync и гибридные файловые сценарии',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure File Sync превращает Windows Server в кэш Azure Files. На сервере устанавливается агент, регистрируется сервер (Storage Sync Service), создаётся группа синхронизации с облачным endpoint (файловая шара) и серверными endpoint (локальные папки). Файлы синхронизируются в обе стороны, а cloud tiering позволяет держать на сервере только горячие данные, вытесняя холодные в Azure и освобождая локальный диск. Это удобно для филиалов с медленным каналом и для постепенной миграции файловых серверов. File Sync работает только с Windows Server; для Linux-клиентов используйте прямое подключение SMB/NFS к Azure Files. Важные ограничения: cloud tiering не отменяет необходимости резервного копирования, агент требует поддержки и обновлений, а конфликты синхронизации надо разбирать. Для миграции больших объёмов данных без сети используйте Azure Data Box: физический диск доставляется в Azure и загружается в storage account.',
                },
                {
                  type: 'code',
                  lang: 'powershell',
                  caption: 'Регистрация сервера и создание группы синхронизации (PowerShell).',
                  code: `# Выполняется на Windows Server с установленным агентом Azure File Sync
Register-AzStorageSyncServer \\
  -ResourceGroupName "rg-filesync-prod" \\
  -StorageSyncServiceName "sss-files-prod"

New-AzStorageSyncGroup \\
  -ResourceGroupName "rg-filesync-prod" \\
  -StorageSyncServiceName "sss-files-prod" \\
  -Name "sg-docs"

New-AzStorageSyncCloudEndpoint \\
  -ResourceGroupName "rg-filesync-prod" \\
  -StorageSyncServiceName "sss-files-prod" \\
  -SyncGroupName "sg-docs" \\
  -Name "ce-share-docs" \\
  -StorageAccountResourceId "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.Storage/storageAccounts/stprod001" \\
  -AzureFileShareName "share-docs"

New-AzStorageSyncServerEndpoint \\
  -ResourceGroupName "rg-filesync-prod" \\
  -StorageSyncServiceName "sss-files-prod" \\
  -SyncGroupName "sg-docs" \\
  -Name "se-file01" \\
  -ServerResourceId "/subscriptions/<sub-id>/resourceGroups/rg-filesync-prod/providers/Microsoft.StorageSync/storageSyncServices/sss-files-prod/registeredServers/<server-id>" \\
  -ServerLocalPath "D:\\Docs" \\
  -CloudTiering "On" \\
  -VolumeFreeSpacePercent 20`,
                },
                {
                  type: 'table',
                  head: ['Задача', 'Решение', 'Когда не подходит'],
                  rows: [
                    ['Файлы для Windows-пользователей и приложений', 'Azure Files SMB', 'Нужны экстремальные IOPS или POSIX-блокировки'],
                    ['Linux NFS-шара', 'Azure Files NFS / Azure NetApp Files', 'Требуется SMB-аутентификация через AD'],
                    ['Филиалы с кэшем и tiering', 'Azure File Sync', 'Серверы на Linux, нет Windows Server'],
                    ['Большая миграция без сети', 'Azure Data Box', 'Данные меняются во время миграции'],
                    ['Высокопроизводительные NFS/SMB', 'Azure NetApp Files', 'Бюджет ограничен, нагрузка небольшая'],
                    ['Резервное копирование файлов', 'Azure Backup для Azure Files', 'Нужна защита от удаления всей подписки'],
                  ],
                  caption: 'Выбор файлового решения в Azure.',
                },
                {
                  type: 'note',
                  text: 'Cloud tiering — не бесконечный диск: если локальный объём переполнен, синхронизация начнёт ошибаться, а пользователи увидят ошибки доступа к файлам. Следите за свободным местом и настраивайте пороги. Также помните, что File Sync не заменяет резервное копирование: он реплицирует изменения, включая ошибочные удаления, поэтому нужны снимки шар и Azure Backup.',
                },
              ],
            },
            {
              id: 'azure-l11-s3',
              title: 'Managed Disks: типы, производительность и зоны',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Managed Disks — управляемые блочные устройства для ВМ. Azure берёт на себя размещение, репликацию и масштабирование, а вы выбираете тип, размер и модель избыточности. Производительность диска ограничена и самим диском, и размером ВМ: даже Ultra-диск не даст 160 000 IOPS на ВМ, которая не поддерживает такой throughput. Кэширование дисков (Read-only, Read/Write, None) влияет на задержку: OS-диск часто кэшируют Read/Write, а data-диски БД — None или Read-only в зависимости от приложения. Disk bursting даёт кратковременный всплеск производительности для Premium SSD; для стабильно высокой нагрузки лучше выбирать Premium SSD v2 или Ultra с настраиваемыми IOPS и throughput. ZRS-диски синхронно реплицируются между тремя зонами и переживают отказ зоны, но доступны не для всех типов и регионов. Shared disks позволяют подключить один диск к нескольким ВМ и нужны для кластеров (WSFC, Pacemaker), но требуют поддержки со стороны ФС и приложения. Ephemeral OS-диск использует локальное хранилище узла и подходит для stateless-сценариев, где важна скорость и не нужна сохранность после перезагрузки.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart TB
  VM["ВМ в зоне 1"] --> D1["Диск ZRS: копия в зоне 1"]
  D1 <-->|"синхронная репликация"| D2["Копия в зоне 2"]
  D2 <-->|"синхронная репликация"| D3["Копия в зоне 3"]
  D1 -.->|"отказ зоны 1"| D2`,
                  caption: 'ZRS-диск: три синхронные копии в зонах, ВМ может пережить отказ зоны при перезапуске в другой зоне.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание ZRS-диска и подключение его к ВМ.',
                  code: `az disk create \\
  --name disk-data-zrs \\
  --resource-group rg-data-prod \\
  --location westeurope \\
  --sku Premium_ZRS \\
  --size-gb 512

az vm disk attach \\
  --name vm-db-01 \\
  --resource-group rg-data-prod \\
  --disk disk-data-zrs`,
                },
                {
                  type: 'list',
                  items: [
                    'Выбирайте тип диска по требуемым IOPS и throughput, но проверяйте лимиты размера ВМ: диск и ВМ должны поддерживать нужную производительность вместе.',
                    'Кэш дисков настраивайте под приложение: для журналов транзакций БД часто нужен Write-Through или None, для чтения — Read-only или Read/Write; проверяйте на нагрузочном тесте.',
                    'ZRS-диск защищает данные от отказа зоны, но ВМ должна быть способна перезапуститься в другой зоне, а приложение — пережить перезапуск. Одного ZRS-диска для доступности недостаточно.',
                    'Shared disks подключайте только с кластерным ПО, которое координирует запись; иначе файловая система будет повреждена.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не путайте избыточность диска и резервное копирование. ZRS защищает от отказа зоны, но не от ошибочного удаления файла, шифровальщика или порчи данных приложением. Для этого нужны снимки и Azure Backup. И помните: увеличение размера диска может поднять его производительность, но не всегда; для Premium SSD v2/Ultra производительность задаётся отдельно, а для остальных типов проверяйте таблицу лимитов.',
                },
              ],
            },
            {
              id: 'azure-l11-s4',
              title: 'Снимки, Azure Backup, шифрование и неизменяемость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Снимок (snapshot) — точечная копия managed disk. Снимки инкрементальны: хранятся только изменения с прошлого снимка, что снижает стоимость и ускоряет создание. Снимок можно использовать для создания нового диска или восстановления ВМ, но он не заменяет полноценное резервное копирование с политиками и ретеншеном. Azure Backup для ВМ работает через Backup vault (или Recovery Services vault для классических сценариев), хранит восстановительные точки по расписанию, поддерживает instant restore, кросс-региональное восстановление и immutable vault для защиты от удаления бэкапов. Soft delete и multi-user authorization (MUA) защищают хранилище от вредоносных действий. Шифрование: данные на дисках шифруются at rest по умолчанию платформенными ключами; для соответствия требованиям можно использовать customer-managed keys (CMK) в Key Vault, encryption at host (шифрование на узле до записи на диск) и double encryption. Для аварийного восстановления ВМ в другой регион используйте Azure Site Recovery: он реплицирует ВМ и позволяет выполнить failover и failback.',
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'RPO', 'Что защищает', 'Нюанс'],
                  rows: [
                    ['Snapshot', 'На момент снимка', 'Диск', 'Не политика и не ретеншен; нужно управлять жизненным циклом'],
                    ['Azure Backup для ВМ', 'По расписанию (часы)', 'ВМ и диски', 'Восстановление всей ВМ или файлов; тестируйте restore'],
                    ['Azure Backup для Blob', 'По расписанию', 'Blob-данные', 'Не заменяет версионирование и soft delete'],
                    ['Azure Site Recovery', 'Минуты', 'ВМ целиком', 'Нужна репликация и план восстановления; стоит денег'],
                    ['Immutable vault', '—', 'Сами бэкапы', 'Защита от удаления и изменения; требует настройки'],
                    ['MUA', '—', 'Операции с Backup vault', 'Дополнительный контроль доступа; требует планирования'],
                  ],
                  caption: 'Инструменты защиты данных ВМ и дисков.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Снимок диска и включение резервного копирования ВМ.',
                  code: `az snapshot create \\
  --name snap-data-01 \\
  --resource-group rg-data-prod \\
  --source "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.Compute/disks/disk-data-01" \\
  --incremental true

az backup protection enable-for-vm \\
  --resource-group rg-data-prod \\
  --vault-name bv-prod \\
  --vm vm-db-01 \\
  --policy-name daily-prod`,
                },
                {
                  type: 'list',
                  items: [
                    'Проверяйте восстановление, а не только статус задания backup: «бэкап есть» не значит «восстановление работает».',
                    'Immutable vault и soft delete должны быть включены до инцидента; после атаки включить их может быть поздно.',
                    'CMK требуют доступа Backup/Key Vault к ключу; при ротации ключа проверяйте, что старые восстановительные точки остаются доступны.',
                    'Снимки и бэкапы тоже тарифицируются. Политики retention должны соответствовать требованиям, а не «хранить всё вечно».',
                    'Для критичных систем используйте разные подписки или tenant для бэкапов, чтобы компрометация prod не уничтожила копии.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем снимок диска отличается от резервной копии? Снимок — техническая точка восстановления конкретного диска, создаваемая вручную или автоматизацией; бэкап — управляемый сервис с политиками, ретеншеном, каталогом восстановительных точек и защитой от удаления. Для production нужны оба уровня: снимки для быстрых операций и бэкапы для долгосрочного восстановления и соответствия требованиям.',
                },
              ],
            },
            {
              id: 'azure-l11-s5',
              title: 'Проверка: тип диска для требовательной СУБД',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой тип управляемого диска Azure позволяет независимо настроить до 80 000 IOPS и пропускную способность без пересоздания диска и при этом обычно дешевле Ultra Disk?',
                accepted: ['Premium SSD v2', 'Premium SSD V2', 'PremiumSSDv2', 'PremiumV2_LRS', 'Premium SSD v2 (PremiumV2_LRS)'],
                placeholder: 'Например: Standard SSD',
                hint: 'Название содержит номер версии и означает второе поколение Premium SSD.',
                explanation:
                  'Premium SSD v2 позволяет задавать IOPS и throughput независимо от размера диска и менять их на лету, что подходит для production-СУБД. Ultra Disk даёт ещё более высокие лимиты (до 160 000 IOPS), но дороже и нужен для экстремальных нагрузок. Обычный Premium SSD имеет производительность, привязанную к размеру диска (P-сериям), и не позволяет настраивать IOPS отдельно. Standard SSD и HDD не подходят для требовательных СУБД по производительности. Точные лимиты зависят от размера диска и размера ВМ, поэтому проверяйте матрицу совместимости.',
              },
            },
          ],
        },
        {
          id: 'azure-l12',
          title: 'Azure SQL и PostgreSQL Flexible Server',
          minutes: 34,
          steps: [
            {
              id: 'azure-l12-s1',
              title: 'Azure SQL: варианты развёртывания и модели оплаты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Семейство Azure SQL включает несколько продуктов. Azure SQL Database — полностью управляемая база: одна база (single database), эластичный пул (elastic pool) для нескольких баз с общим ресурсом или серверless-база с авто-паузой. Azure SQL Managed Instance — почти полная совместимость с SQL Server (SQL Agent, cross-database queries, CLR, Service Broker) в вашей VNet; подходит для lift-and-shift. SQL Server на виртуальной машине Azure — IaaS: вы управляете ОС, экземпляром и обновлениями, зато получаете максимальный контроль и версию SQL Server. Выбор модели оплаты: DTU (упрощённый пакет compute/IO/storage) или vCore (гибко и понятно для лицензий и Hybrid Benefit). Для production чаще выбирают vCore: General Purpose для обычных нагрузок, Business Critical для высокого IOPS и встроенной HA с читаемой вторичкой, Hyperscale для больших объёмов и быстрого масштабирования. Serverless автоматически приостанавливает базу при простое и оплачивает вычисления по секундам, но имеет задержку холодного старта — не подходит для жёсткого SLA по первой операции.',
                },
                {
                  type: 'table',
                  head: ['Вариант', 'Совместимость', 'Управление', 'Когда выбирать'],
                  rows: [
                    ['SQL Database (single)', 'Высокая для T-SQL приложений', 'Полностью управляемый сервис', 'Новые облачные приложения, SaaS'],
                    ['Elastic pool', 'То же', 'Общий ресурс для нескольких БД', 'Много небольших баз с пиковой нагрузкой'],
                    ['Serverless', 'То же', 'Авто-пауза и масштабирование', 'Нерегулярная нагрузка, dev/test'],
                    ['Managed Instance', 'Почти 100% SQL Server', 'Управляемый экземпляр в VNet', 'Миграция legacy-приложений'],
                    ['SQL Server on VM', 'Полная, включая ОС', 'Вы управляете всем стеком', 'Особые требования, версии, расширения'],
                    ['Hyperscale', 'SQL Database', 'Масштабируемый слой хранения', 'Большие БД и быстрый рост'],
                  ],
                  caption: 'Варианты Azure SQL и их назначение.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Логический сервер с Entra-only аутентификацией и serverless-база.',
                  code: `az sql server create \\
  --name sql-prod-we \\
  --resource-group rg-data-prod \\
  --location westeurope \\
  --enable-ad-only-auth \\
  --external-admin-principal-type User \\
  --external-admin-name "dba@contoso.com" \\
  --external-admin-sid "<entra-object-id>"

az sql db create \\
  --name orders \\
  --server sql-prod-we \\
  --resource-group rg-data-prod \\
  --edition GeneralPurpose \\
  --compute-model Serverless \\
  --family Gen5 \\
  --capacity 2 \\
  --min-capacity 0.5 \\
  --auto-pause-delay 60`,
                },
                {
                  type: 'note',
                  text: 'Имя логического сервера глобально уникально и становится частью адреса *.database.windows.net. Не используйте SQL-аутентификацию как основной способ доступа к production: Entra ID и managed identity позволяют отказаться от паролей в коде. Если сервер создан с Entra-only, администратор базы всё равно нужен для начальной настройки; назначьте его через Entra ID и не храните пароль администратора в репозитории. Serverless-база с auto-pause экономит деньги, но первая операция после паузы может занять секунды — проверяйте это на своих сценариях.',
                },
              ],
            },
            {
              id: 'azure-l12-s2',
              title: 'Доступность, резервное копирование и гео-репликация Azure SQL',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure SQL Database — PaaS с встроенной высокой доступностью. General Purpose использует удалённое хранилище и обеспечивает SLA 99,99%; Business Critical хранит данные на локальных SSD и разворачивает Always On-группу с читаемой вторичной репликой, что даёт более высокую производительность и возможность read scale-out. Zone redundancy (доступна для Premium/BC/GP в поддерживаемых регионах) разносит реплики по зонам и переживает отказ зоны. Автоматические резервные копии включают полные, дифференциальные и журнальные; point-in-time restore (PITR) позволяет восстановить базу на момент времени в пределах срока хранения (по умолчанию 7 дней, до 35 дней), long-term retention — хранить копии до 10 лет. Восстановление создаёт новую базу, а не перезаписывает существующую. Гео-репликация и группы отказоустойчивости (failover groups) асинхронно реплицируют базу в другой регион и дают быстрый failover; возможна потеря последних транзакций, поэтому RPO не равен нулю. Для строгого RPO внутри региона нужна зональная избыточность, а для межрегиональной — понимание асинхронности и план переключения.',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Защита', 'RPO / RTO', 'Нюанс'],
                  rows: [
                    ['Встроенная HA', 'Отказ узла/стойки в регионе', 'Секунды / минуты', 'Зависит от уровня: GP, BC, Hyperscale'],
                    ['Zone redundancy', 'Отказ зоны доступности', 'Секунды / минуты', 'Не все уровни и регионы поддерживают'],
                    ['PITR', 'Ошибка в данных, случайное удаление', 'До секунд / минуты', 'Восстановление в новую базу, срок хранения ограничен'],
                    ['Long-term retention', 'Долгосрочное соответствие', 'Дни / часы', 'Хранилище оплачивается отдельно'],
                    ['Geo-replication', 'Потеря региона', 'Секунды-минуты / минуты', 'Асинхронно, возможна потеря транзакций'],
                    ['Failover group', 'Потеря региона + автоматизация', 'Аналогично geo', 'Нужны вторичный сервер и настройка'],
                    ['Read scale-out', 'Перегрузка чтением', '—', 'Только для определённых уровней; ApplicationIntent=ReadOnly'],
                  ],
                  caption: 'Механизмы отказоустойчивости и восстановления Azure SQL.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Группа отказоустойчивости с автоматическим переключением.',
                  code: `az sql failover-group create \\
  --name fog-orders \\
  --server sql-prod-we \\
  --resource-group rg-data-prod \\
  --partner-server sql-prod-ne \\
  --partner-resource-group rg-data-ne \\
  --failover-policy Automatic \\
  --grace-period 1 \\
  --add-db orders`,
                },
                {
                  type: 'list',
                  items: [
                    'Перед настройкой geo-репликации проверьте, что вторичный регион поддерживает нужный уровень и что у вас есть квоты и сетевой доступ к нему.',
                    'Failover group переключает и имена серверов: строка подключения должна использовать имя группы, а не primary-сервера, иначе после failover приложение не найдёт базу.',
                    'Автоматический failover имеет grace period: при кратковременном сбое переключение может не произойти. Для ручного контроля используйте manual failover.',
                    'Тестируйте восстановление PITR и failover на стенде: непротестированный DR-план — это предположение, а не гарантия.',
                    'Не путайте geo-redundant backup (хранение копий в парном регионе) с geo-replication (активная реплика). Первое нужно для восстановления, второе — для быстрого переключения.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: достаточно ли zone redundancy для защиты от потери региона? Нет. Зоны защищают от отказа дата-центра внутри региона, но при потере региона нужны копии или реплики в другом регионе. Geo-replication даёт быстрый failover, но асинхронна; geo-redundant backup даёт восстановление в другой регион, но с большим RTO. Для критичных систем комбинируйте zone redundancy, geo-replication и регулярные учения.',
                },
              ],
            },
            {
              id: 'azure-l12-s3',
              title: 'PostgreSQL Flexible Server: архитектура, HA и реплики',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Database for PostgreSQL Flexible Server — управляемый сервис PostgreSQL, в котором вы выбираете вычислительный уровень (Burstable, General Purpose, Memory Optimized), размер хранилища с автоувеличением и IOPS, версию PostgreSQL и регион. Сервер разворачивается в вашей подписке и может быть изолирован в VNet через делегированную подсеть с приватной DNS-зоной; публичный доступ с firewall-правилами допустим для разработки, но для production предпочтителен приватный. Высокая доступность бывает двух видов: zone-redundant (primary в одной зоне, синхронный standby в другой, автоматический failover) и same-zone (standby в той же зоне). HA не заменяет резервное копирование: автоматические бэкапы с PITR до 35 дней и гео-резервирование копий защищают от ошибок в данных. Read replicas — асинхронные копии для масштабирования чтения; они не участвуют в автоматическом failover и могут отставать. Встроенный PgBouncer помогает с пулом соединений, а список поддерживаемых расширений включает PostGIS, pgvector, pg_stat_statements и другие — проверяйте доступность в своей версии.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  APP["Приложение"] --> DNS["Приватная DNS-зона"]
  DNS --> P["Primary: зона 1"]
  P -->|"синхронная репликация"| S["Standby: зона 2"]
  P -->|"асинхронная репликация"| R["Read replica: зона 3"]
  APP -->|"только чтение"| R
  BK["Azure Backup / PITR"] -.-> P`,
                  caption: 'PostgreSQL Flexible Server: zone-redundant HA, асинхронная read replica и резервные копии.',
                },
                {
                  type: 'table',
                  head: ['Возможность', 'Что даёт', 'Ограничение'],
                  rows: [
                    ['Zone-redundant HA', 'Автоматический failover при отказе зоны', 'Не все регионы и SKU; standby не читается приложением'],
                    ['Same-zone HA', 'Защита от отказа узла', 'Не защищает от отказа зоны'],
                    ['Read replica', 'Масштабирование чтения', 'Асинхронно, read-only, не участвует в HA failover'],
                    ['Storage autogrow', 'Автоматическое увеличение хранилища', 'Растёт счёт; не заменяет мониторинг'],
                    ['PgBouncer', 'Пул соединений', 'Режим pooling и транзакции нужно проверять с приложением'],
                    ['PITR', 'Восстановление на момент времени', 'До 35 дней; восстановление создаёт новый сервер'],
                  ],
                  caption: 'Функции PostgreSQL Flexible Server.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание Flexible Server с zone-redundant HA и гео-резервированием бэкапов.',
                  code: `az postgres flexible-server create \\
  --name pg-orders-prod \\
  --resource-group rg-data-prod \\
  --location westeurope \\
  --tier GeneralPurpose \\
  --sku-name Standard_D2ds_v5 \\
  --version 16 \\
  --storage-size 128 \\
  --admin-user pgadmin \\
  --admin-password "$PGPASSWORD" \\
  --high-availability ZoneRedundant \\
  --zone 1 \\
  --standby-zone 2 \\
  --backup-redundancy GeoRedundant

# Подключение с токеном Entra ID (пароль не хранится в коде)
export PGPASSWORD=$(az account get-access-token --resource-type oss-rdbms --query accessToken -o tsv)
psql "host=pg-orders-prod.postgres.database.azure.com port=5432 dbname=orders user=app-orders sslmode=require"`,
                },
                {
                  type: 'note',
                  text: 'Пароль администратора в примере берётся из переменной окружения, а не записывается в файл. Для production настройте Entra ID-аутентификацию и выдавайте приложению роль с минимальными правами. Не используйте read replica для записи и не рассчитывайте, что она автоматически заменит primary: при отказе приложение должно уметь переключиться на основной сервер или использовать механизм управляемого failover. И проверяйте версию PostgreSQL: мажорные обновления требуют окна обслуживания и тестирования расширений.',
                },
              ],
            },
            {
              id: 'azure-l12-s4',
              title: 'Безопасность и эксплуатация: доступ, шифрование и наблюдаемость',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Безопасность управляемых БД в Azure строится на нескольких слоях. Сетевой слой: отключите публичный доступ и используйте Private Endpoint для Azure SQL или VNet-интеграцию для PostgreSQL, а также NSG и DNS. Идентичность: Entra ID-аутентификация для SQL и PostgreSQL, managed identity приложения, отказ от паролей; для SQL создайте пользователя из внешнего провайдера и выдайте ему только нужные роли БД. Шифрование: TDE для Azure SQL включён по умолчанию, для PostgreSQL данные шифруются at rest; для регуляторных требований используйте customer-managed keys в Key Vault. Обнаружение угроз: Microsoft Defender for SQL и Defender for open-source relational databases, аудит и журналы диагностики в Log Analytics. Эксплуатация: Query Store и pg_stat_statements для анализа запросов, мониторинг CPU/IO/connections/deadlocks, алерты на исчерпание соединений и места, окна обслуживания, регулярные обновления минорных версий, тестирование восстановления. Для приложений важны пул соединений, таймауты, retry с backoff при транзиентных ошибках и корректная обработка failover.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Создание пользователя Azure SQL из managed identity и выдача прав только на чтение.',
                  code: `CREATE USER [id-orders-prod] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [id-orders-prod];
GRANT SELECT ON SCHEMA::sales TO [id-orders-prod];`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Назначение Entra-администратора PostgreSQL Flexible Server.',
                  code: `az postgres flexible-server ad-admin create \\
  --resource-group rg-data-prod \\
  --server-name pg-orders-prod \\
  --display-name "DBA Team" \\
  --object-id "<entra-group-object-id>" \\
  --principal-type Group`,
                },
                {
                  type: 'table',
                  head: ['Контроль', 'Azure SQL', 'PostgreSQL Flexible Server'],
                  rows: [
                    ['Сетевая изоляция', 'Private Endpoint, firewall, отключение public access', 'VNet-интеграция, private DNS, firewall для public access'],
                    ['Аутентификация', 'Entra ID, managed identity, SQL auth (ограниченно)', 'Entra ID, password auth, managed identity'],
                    ['Шифрование', 'TDE по умолчанию, CMK', 'Шифрование at rest, CMK'],
                    ['Аудит и угрозы', 'Auditing, Defender for SQL', 'Logs, Defender for open-source DBs, pgAudit (где доступно)'],
                    ['Наблюдаемость', 'Query Store, метрики, Log Analytics', 'pg_stat_statements, метрики, Log Analytics'],
                    ['Обновления', 'Автоматические минорные, выбор окна', 'Минорные автоматически, мажорные — контролируемо'],
                  ],
                  caption: 'Сравнение средств безопасности и эксплуатации.',
                },
                {
                  type: 'note',
                  text: 'Не давайте приложению роль администратора БД или db_owner «чтобы не думать о правах». Компрометация приложения с такими правами означает потерю или изменение всех данных. Разделяйте роли: миграции выполняет отдельный принципал с правами DDL, приложение — с правами DML на нужные схемы, аналитика — только чтение. И не забудьте включить аудит и журналы: без них инцидент безопасности не расследовать.',
                },
              ],
            },
            {
              id: 'azure-l12-s5',
              title: 'Проверка: отказоустойчивость Azure SQL и PostgreSQL',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите верные утверждения о высокой доступности и репликации Azure SQL и PostgreSQL Flexible Server.',
                options: [
                  { id: 'a', text: 'Business Critical в Azure SQL имеет читаемую вторичную реплику в пределах региона' },
                  { id: 'b', text: 'Зональная избыточность Azure SQL позволяет пережить отказ зоны без смены строки подключения' },
                  { id: 'c', text: 'Point-in-time restore Azure SQL восстанавливает базу поверх существующей на месте' },
                  { id: 'd', text: 'PostgreSQL Flexible Server с zone-redundant HA использует синхронную репликацию и автоматический failover' },
                  { id: 'e', text: 'Read replica PostgreSQL Flexible Server синхронна и поддерживает запись' },
                  { id: 'f', text: 'Гео-репликация Azure SQL асинхронна, поэтому при аварии возможна потеря последних транзакций' },
                ],
                correct: ['a', 'b', 'd', 'f'],
                explanation:
                  'Business Critical использует Always On-группу с читаемой вторичкой. Zone redundancy автоматически переключает реплики между зонами, строка подключения остаётся той же. PITR создаёт новую базу, а не перезаписывает существующую. Zone-redundant HA в PostgreSQL синхронна и автоматически переключает primary на standby. Read replica в PostgreSQL асинхронна и доступна только для чтения. Гео-репликация Azure SQL асинхронна, поэтому RPO не нулевой: последние транзакции могут быть потеряны при failover.',
              },
            },
          ],
        },
        {
          id: 'azure-l13',
          title: 'Cosmos DB: распределённые данные и производительность',
          minutes: 32,
          steps: [
            {
              id: 'azure-l13-s1',
              title: 'API, секционирование и модель запросов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Cosmos DB — глобально распределённая база данных с несколькими API: NoSQL (Core), MongoDB, PostgreSQL, Apache Cassandra, Apache Gremlin и Table. API выбирают по существующему стеку и драйверам, а не по «модности»: приложение на MongoDB проще перенести на API for MongoDB, но набор функций и ограничения будут отличаться от нативного NoSQL. Данные хранятся в контейнерах внутри баз; единица масштабирования — физический раздел, а логический раздел определяется ключом раздела (partition key). У логического раздела есть предел размера (20 ГБ), а пропускная способность распределяется по физическим разделам. Ключ раздела должен иметь высокую кардинальность, равномерное распределение запросов и совпадать с типичными фильтрами. Плохой ключ (например, страна или статус) создаёт горячие разделы, и вы платите за RU, но получаете throttling. Синтетический ключ (комбинация полей) и иерархические ключи (до трёх уровней) помогают разбить данные равномернее. Пропускная способность задаётся в RU/s на базу или контейнер, поддерживается autoscale с максимумом и serverless-режим для непредсказуемой нагрузки.',
                },
                {
                  type: 'table',
                  head: ['API', 'Когда выбирать', 'Особенность'],
                  rows: [
                    ['NoSQL (Core)', 'Новые приложения, документная модель, SDK', 'Нативный API, SQL-подобный язык запросов, change feed'],
                    ['MongoDB', 'Миграция существующих MongoDB-приложений', 'Совместимость с драйверами, но не все возможности MongoDB'],
                    ['PostgreSQL', 'Приложения с PostgreSQL-драйверами и распределёнными данными', 'Не заменяет обычный PostgreSQL по всем функциям'],
                    ['Cassandra', 'Широкие колоночные таблицы, CQL', 'Совместимость с Cassandra API'],
                    ['Gremlin', 'Графовые запросы', 'Графовая модель и Gremlin'],
                    ['Table', 'Простые ключ-значение сценарии', 'Совместимость с Azure Table API'],
                  ],
                  caption: 'API Cosmos DB и их назначение.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание аккаунта, базы и контейнера с ключом раздела и autoscale.',
                  code: `az cosmosdb create \\
  --name cosmos-orders-prod \\
  --resource-group rg-data-prod \\
  --kind GlobalDocumentDB \\
  --default-consistency-level Session \\
  --locations regionName=westeurope failoverPriority=0 isZoneRedundant=true

az cosmosdb sql database create \\
  --account-name cosmos-orders-prod \\
  --resource-group rg-data-prod \\
  --name orders-db

az cosmosdb sql container create \\
  --account-name cosmos-orders-prod \\
  --resource-group rg-data-prod \\
  --database-name orders-db \\
  --name orders \\
  --partition-key-path "/customerId" \\
  --max-throughput 4000`,
                },
                {
                  type: 'list',
                  items: [
                    'Ключ раздела — самое важное решение в Cosmos DB. Его нельзя изменить у существующего контейнера без пересоздания и миграции данных.',
                    'Выбирайте ключ, который участвует в большинстве запросов и имеет много значений с равномерной нагрузкой. Запрос без ключа раздела — cross-partition и дороже.',
                    'Логический раздел ограничен 20 ГБ. Если один клиент может сгенерировать больше, добавьте в ключ ещё одно измерение (например, customerId + год или customerId + shard).',
                    'Иерархические ключи (например, /tenantId, /userId) позволяют выполнять запросы по префиксу и лучше балансировать нагрузку.',
                    'Не используйте autoscale «на всякий случай» с огромным максимумом: он платит за максимум в часы пика и ограничивает предсказуемость счёта. Начинайте с оценки и увеличивайте по метрикам.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: почему нельзя выбрать ключом раздела timestamp? Потому что все новые записи попадут в один логический раздел (текущее время), возникнет горячий раздел, а старые разделы будут простаивать. Если нужен диапазонный поиск по времени, комбинируйте его с tenantId или deviceId, чтобы записи распределялись, а запросы по конкретному устройству были эффективными.',
                },
              ],
            },
            {
              id: 'azure-l13-s2',
              title: 'Согласованность, глобальная репликация и конфликты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Cosmos DB предлагает пять уровней согласованности: Strong (линеаризуемая, самая строгая и дорогая по задержке), Bounded Staleness (чтение отстаёт не более чем на заданное число версий или время), Session (в рамках одной сессии клиент видит свои записи; самый популярный выбор), Consistent Prefix (чтение никогда не видит более новые записи раньше старых) и Eventual (наименьшая задержка, порядок не гарантируется). Чем строже согласованность, тем выше задержка и ниже доступность при сетевых разделениях. Strong и Bounded Staleness доступны только с одним регионом записи; для multi-region writes используйте Session, Consistent Prefix или Eventual. При записи в несколько регионов возможны конфликты; по умолчанию используется Last-Write-Wins по метке времени `_ts`, но для API NoSQL можно настроить пользовательское разрешение конфликтов. Глобальная репликация настраивается добавлением регионов с приоритетами failover: при отказе региона Azure может переключить запись на следующий регион. Multi-region writes увеличивают доступность записи, но требуют продуманной модели конфликтов и более сложного тестирования.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  W["Write region: West Europe"] -->|"асинхронная репликация"| R1["Read region: North Europe"]
  W -->|"асинхронная репликация"| R2["Read region: East US"]
  W -->|"асинхронная репликация"| R3["Read region: Southeast Asia"]
  C["Клиент"] -->|"запись"| W
  C -->|"чтение из ближайшего региона"| R2`,
                  caption: 'Cosmos DB: один регион записи и несколько регионов чтения; при multi-region writes запись возможна в несколько регионов.',
                },
                {
                  type: 'table',
                  head: ['Уровень', 'Гарантия', 'Задержка', 'Multi-region writes'],
                  rows: [
                    ['Strong', 'Линеаризуемость', 'Самая высокая', 'Нет'],
                    ['Bounded Staleness', 'Отставание не более N версий/времени', 'Высокая', 'Нет'],
                    ['Session', 'Монотонность в рамках сессии', 'Низкая', 'Да'],
                    ['Consistent Prefix', 'Нет чтения более новых записей раньше старых', 'Низкая', 'Да'],
                    ['Eventual', 'Порядок не гарантируется', 'Минимальная', 'Да'],
                  ],
                  caption: 'Уровни согласованности Cosmos DB.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Изменение приоритета failover между регионами.',
                  code: `az cosmosdb failover-priority-change \\
  --name cosmos-orders-prod \\
  --resource-group rg-data-prod \\
  --failover-policies westeurope=0 northeurope=1`,
                },
                {
                  type: 'note',
                  text: 'Не выбирайте Strong «для надёжности» без анализа: в глобальной системе он ограничивает запись одним регионом и увеличивает задержку. Session — разумный default для большинства приложений: клиент видит свои записи, а разные пользователи могут видеть данные с небольшой задержкой. Если бизнес требует, чтобы все пользователи видели изменение немедленно, оцените стоимость и задержку Strong, а не переключайтесь вслепую. При multi-region writes обязательно опишите политику разрешения конфликтов и протестируйте её.',
                },
              ],
            },
            {
              id: 'azure-l13-s3',
              title: 'Моделирование данных, индексация, TTL и change feed',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В Cosmos DB NoSQL данные — JSON-документы. Моделирование отличается от реляционного: денормализация и встраивание (embedding) уменьшают число запросов, но увеличивают размер документа и стоимость обновлений. Ссылки (reference) нужны для больших или часто изменяемых сущностей. Документ должен содержать ключ раздела, а `id` уникален в пределах логического раздела. Индексация по умолчанию включает все пути (`/*`), что удобно, но увеличивает стоимость записи; для больших контейнеров можно исключить ненужные пути и включить только используемые, а для запросов с ORDER BY по нескольким полям — создать составные индексы. TTL задаётся на уровне контейнера (по умолчанию для всех документов) или отдельного документа и автоматически удаляет просроченные данные; `-1` означает «не истекает». Change feed предоставляет поток изменений в порядке времени: его можно читать через SDK, Azure Functions trigger или change feed processor с lease-контейнером. Различают режимы «только последние версии» и «все версии и удаления». Транзакционные пакеты работают только в пределах одного логического раздела; для конкурентных обновлений используйте ETag и оптимистическую блокировку.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Документ заказа с ключом раздела customerId.',
                  code: `{
  "id": "order-1001",
  "customerId": "cust-42",
  "type": "order",
  "status": "paid",
  "total": 129.90,
  "createdAt": "2026-12-30T10:15:00Z",
  "items": [
    { "sku": "book-01", "qty": 2, "price": 49.95 },
    { "sku": "pen-02", "qty": 1, "price": 30.00 }
  ]
}`,
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Политика индексации только нужных путей и составной индекс.',
                  code: `{
  "indexingMode": "consistent",
  "automatic": true,
  "includedPaths": [
    { "path": "/customerId/?" },
    { "path": "/status/?" }
  ],
  "excludedPaths": [
    { "path": "/*" }
  ],
  "compositeIndexes": [
    [
      { "path": "/customerId", "order": "ascending" },
      { "path": "/status", "order": "ascending" }
    ]
  ]
}`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Применение индексации и TTL к контейнеру.',
                  code: `az cosmosdb sql container update \\
  --account-name cosmos-orders-prod \\
  --resource-group rg-data-prod \\
  --database-name orders-db \\
  --name orders \\
  --idx @indexing-policy.json \\
  --ttl 86400`,
                },
                {
                  type: 'note',
                  text: 'Не отключайте индексацию полностью, если не готовы к full scan по всем документам: это резко увеличит RU и задержку. Исключайте только те пути, по которым вы точно не фильтруете и не сортируете. Составной индекс нужен для запросов с ORDER BY по нескольким полям и для некоторых фильтров; без него запрос может выполняться, но с большей стоимостью. TTL удобно использовать для сессий, кэша и временных токенов, но не для данных, которые должны храниться по юридическим причинам: там нужна явная политика удаления и архив.',
                },
              ],
            },
            {
              id: 'azure-l13-s4',
              title: 'Производительность, стоимость и эксплуатация Cosmos DB',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Единица измерения стоимости и пропускной способности Cosmos DB — Request Unit (RU). Точечное чтение документа размером 1 КБ по id и ключу раздела стоит примерно 1 RU; запись — около 5 RU и больше в зависимости от размера и индексации; запрос без ключа раздела обходится дороже. Если потребление превышает выделенные RU/s, запросы получают 429 и должны повторяться с exponential backoff. Мониторинг включает нормализованное потребление RU, число 429, задержку, размер данных и загрузку физических разделов. Autoscale меняет RU/s в пределах максимума, но не защищает от горячих разделов: если один ключ даёт больше нагрузки, чем может обработать раздел, throttling будет даже при свободных RU в других разделах. Для диагностики используйте метрики и журналы, для оптимизации — пересмотр ключа раздела, индексации и шаблонов запросов. Резервное копирование бывает периодическим и непрерывным (point-in-time restore в пределах настроенного срока); для защиты от потери аккаунта и региона используйте несколько регионов и план восстановления. Доступ к данным через Entra ID и RBAC (data-plane роли Cosmos DB Built-in Data Reader/Contributor), Private Endpoint, CMK и аудит — обязательные элементы production-настройки.',
                },
                {
                  type: 'table',
                  head: ['Метрика / симптом', 'Что означает', 'Что делать'],
                  rows: [
                    ['NormalizedRUConsumption', 'Загрузка RU/s в процентах', 'Масштабировать или оптимизировать запросы'],
                    ['429 TooManyRequests', 'Превышение RU/s или горячий раздел', 'Backoff, увеличить RU или пересмотреть ключ'],
                    ['Задержка записи/чтения', 'Близость региона, согласованность, нагрузка', 'Выбрать ближайший регион, снизить строгость согласованности'],
                    ['DataUsage / IndexUsage', 'Рост данных и индекса', 'Lifecycle/TTL, исключить лишние пути индексации'],
                    ['Запросы без partition key', 'Cross-partition fan-out', 'Добавить ключ раздела в фильтр или изменить модель'],
                    ['Размер логического раздела', 'Приближение к 20 ГБ', 'Пересмотреть ключ раздела или архивировать данные'],
                  ],
                  caption: 'Диагностика производительности Cosmos DB.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Изменение выделенной пропускной способности контейнера.',
                  code: `az cosmosdb sql container throughput update \\
  --account-name cosmos-orders-prod \\
  --resource-group rg-data-prod \\
  --database-name orders-db \\
  --name orders \\
  --throughput 8000`,
                },
                {
                  type: 'list',
                  items: [
                    'Перед увеличением RU/s проверьте, нет ли горячего раздела и неэффективных запросов: масштабирование не исправит плохой ключ раздела.',
                    'Настройте алерты на 429, нормализованное потребление RU и задержку; без них деградация будет незаметна до жалоб пользователей.',
                    'Для чтения используйте SDK в direct mode, если он доступен; gateway mode удобнее в ограниченных сетях, но может добавлять задержку.',
                    'Включайте диагностические журналы и метрики в Log Analytics, но следите за объёмом: data-plane логи могут быть очень дорогими.',
                    'Для production используйте Private Endpoint, отключение публичного доступа, managed identity и CMK, а также регулярно проверяйте восстановление из бэкапа.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: как снизить стоимость Cosmos DB без потери производительности? Проверить, нет ли cross-partition запросов, исключить ненужные пути индексации, использовать TTL для временных данных, выбрать правильный ключ раздела, не завышать autoscale max, использовать serverless для редкой нагрузки и не хранить в Cosmos данные, которые лучше лежат в Blob/Storage. И помните: RU — это не только чтения и записи, но и индексация, поэтому «дешёвая» запись с огромным документом может стоить дороже, чем кажется.',
                },
              ],
            },
            {
              id: 'azure-l13-s5',
              title: 'Проверка: выбор ключа раздела',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Для коллекции телеметрии IoT-устройств (миллионы устройств, частые записи, типичный запрос — последние показания одного устройства) какой ключ раздела Cosmos DB наиболее подходящий?',
                options: [
                  { id: 'a', text: '/country — страны немного, нагрузка распределяется неравномерно' },
                  { id: 'b', text: '/deviceId — высокая кардинальность, запросы по устройству попадают в один раздел' },
                  { id: 'c', text: '/timestamp — равномерно по времени, но все новые записи идут в один раздел' },
                  { id: 'd', text: 'Фиксированная строка "telemetry" — проще всего' },
                ],
                correct: ['b'],
                explanation:
                  'Ключ раздела должен иметь высокую кардинальность, обеспечивать равномерное распределение записей и совпадать с частыми фильтрами. /deviceId даёт много значений и позволяет читать показания устройства из одного логического раздела. /country создаёт горячие разделы и не помогает типичному запросу. /timestamp распределяет старые данные, но все новые записи попадают в текущий раздел, а запрос по устройству требует cross-partition поиска. Фиксированный ключ создаёт один горячий раздел и ограничивает масштабирование. При этом нужно следить, чтобы один deviceId не превысил 20 ГБ; если это возможно, используйте иерархический ключ /deviceId + /day или синтетический ключ.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'azure-m5',
      title: 'Идентичность, секреты и интеграция',
      lessons: [
        {
          id: 'azure-l14',
          title: 'Key Vault, managed identity и секреты без утечек',
          minutes: 30,
          steps: [
            {
              id: 'azure-l14-s1',
              title: 'Managed identity: системное и пользовательское удостоверение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Managed identity — удостоверение в Microsoft Entra ID, привязанное к ресурсу Azure. Приложение запрашивает токен у локального endpoint платформы, Azure проверяет, что identity действительно назначена этому ресурсу, и выдаёт токен. Секрет при этом не хранится в коде, переменных окружения или Key Vault. Системное удостоверение (system-assigned) создаётся вместе с ресурсом, имеет жизненный цикл ресурса и не может быть перенесено на другой ресурс. Пользовательское (user-assigned) создаётся отдельно, может быть назначено нескольким ресурсам и переживает пересоздание приложения; оно удобно для IaC и общих сценариев, когда несколько сервисов должны использовать одну и ту же identity. После создания identity получает principalId, на который назначаются Azure RBAC-роли. Приложению не нужны права на управление самой identity: только data-plane роль на целевой ресурс. Для кода используйте DefaultAzureCredential или ManagedIdentityCredential; в App Service, Container Apps, Functions и на ВМ токен доступен автоматически, а в AKS — через Workload Identity.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  APP["App Service / Container App / VM"] -->|"запрос токена"| MI["Managed identity"]
  MI -->|"проверка и выдача"| ENTRA["Microsoft Entra ID"]
  ENTRA -->|"access token"| APP
  APP -->|"Bearer token"| KV["Key Vault"]
  APP -->|"Bearer token"| ST["Storage"]
  APP -->|"Bearer token"| SQL["Azure SQL"]`,
                  caption: 'Managed identity: приложение получает токен без секрета и использует его для доступа к ресурсам Azure.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'System-assigned', 'User-assigned'],
                  rows: [
                    ['Создание', 'Включается на ресурсе', 'Создаётся как отдельный ресурс'],
                    ['Жизненный цикл', 'Удаляется вместе с ресурсом', 'Живёт независимо, переиспользуется'],
                    ['Несколько ресурсов', 'Нет, у каждого своя', 'Да, можно назначить многим'],
                    ['IaC', 'Нужно получать principalId после создания', 'Проще планировать и назначать роли заранее'],
                    ['Права', 'Назначаются на principalId', 'Назначаются на principalId'],
                  ],
                  caption: 'Системное и пользовательское managed identity.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Включение системной identity у веб-приложения и выдача доступа к Storage.',
                  code: `az webapp identity assign \\
  --name app-web-prod \\
  --resource-group rg-web-prod

PRINCIPAL_ID=$(az webapp identity show \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --query principalId -o tsv)

az role assignment create \\
  --assignee-object-id "$PRINCIPAL_ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Storage Blob Data Reader" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.Storage/storageAccounts/stprod001"`,
                },
                {
                  type: 'note',
                  text: 'Identity без назначенной роли бесполезна: она аутентифицируется, но не авторизуется. И наоборот, роль без identity не поможет приложению. Проверяйте обе стороны: `az webapp identity show` и `az role assignment list --assignee <principalId>`. Если приложение локально использует DefaultAzureCredential, цепочка может взять ваши учётные данные разработчика и «работать» там, где в production identity не настроена — тестируйте в среде, приближенной к production.',
                },
              ],
            },
            {
              id: 'azure-l14-s2',
              title: 'Key Vault: секреты, ключи, сертификаты и доступ',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Key Vault хранит секреты (строки, пароли, токены), ключи шифрования и сертификаты. Секреты и ключи версионируются: обращение по имени без версии возвращает текущую версию, по имени с версией — конкретную. Сертификаты могут быть самоподписанными или выпущенными интегрированным CA, с автоматическим продлением. Управление доступом рекомендуется через Azure RBAC: Key Vault Secrets User читает секреты, Key Vault Secrets Officer управляет ими, Key Vault Crypto User использует ключи, Key Vault Certificates Officer управляет сертификатами; для управления самим vault есть Key Vault Contributor. Старые access policies всё ещё встречаются, но RBAC даёт единую модель с остальным Azure и поддерживает PIM. Включайте soft delete и purge protection: без них удалённый vault можно безвозвратно уничтожить. Сетевую доступность ограничивайте Private Endpoint и firewall; для доверенных сервисов Azure можно разрешить обход (trusted services bypass), но не открывайте vault в интернет без необходимости. Диагностические журналы (AuditEvent) в Log Analytics позволяют видеть, кто и когда читал секреты.',
                },
                {
                  type: 'table',
                  head: ['Объект', 'Для чего', 'Роль для чтения/использования'],
                  rows: [
                    ['Secret', 'Пароли, токены, строки подключения', 'Key Vault Secrets User'],
                    ['Key', 'Шифрование, подпись, обёртка ключей', 'Key Vault Crypto User'],
                    ['Certificate', 'TLS-сертификаты, аутентификация', 'Key Vault Certificates User'],
                    ['Vault (control plane)', 'Создание, настройки, доступ', 'Key Vault Contributor'],
                    ['Managed HSM', 'Изолированный HSM для ключей', 'Managed HSM Crypto User'],
                  ],
                  caption: 'Объекты Key Vault и минимальные роли для работы с ними.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание vault с RBAC, purge protection и закрытым публичным доступом.',
                  code: `az keyvault create \\
  --name kv-prod \\
  --resource-group rg-data-prod \\
  --location westeurope \\
  --enable-rbac-authorization true \\
  --enable-purge-protection true \\
  --retention-days 90

az keyvault secret set \\
  --vault-name kv-prod \\
  --name db-password \\
  --value "$DB_PASSWORD"

az keyvault update \\
  --name kv-prod \\
  --resource-group rg-data-prod \\
  --public-network-access Disabled

az keyvault secret show \\
  --vault-name kv-prod \\
  --name db-password \\
  --query "{id:id, version:attributes.version, enabled:attributes.enabled}" -o table`,
                },
                {
                  type: 'note',
                  text: 'Пароль в команду `az keyvault secret set --value` попадёт в историю shell и журнал процесса. Для production используйте переменные окружения из защищённого хранилища, управляемый ввод или развёртывание, которое не логирует значение. И не храните в Key Vault то, что не является секретом: обычные настройки лучше держать в App Configuration или переменных среды, иначе вы усложняете ротацию и платите за лишние операции. Purge protection необратим: включённый vault нельзя сразу удалить полностью, это осознанная защита от атаки.',
                },
              ],
            },
            {
              id: 'azure-l14-s3',
              title: 'Доступ к секретам из приложений, AKS и CI/CD без ключей',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Способ доступа зависит от платформы. App Service и Functions поддерживают Key Vault references в app settings: значение вида @Microsoft.KeyVault(SecretUri=https://vault/secrets/name/) разрешается платформой, а приложение получает уже готовую строку. Container Apps и AKS обычно читают секреты через managed identity: Container Apps может ссылаться на Key Vault в определении секрета, AKS использует Secrets Store CSI driver или External Secrets Operator. GitHub Actions и Azure DevOps не должны хранить client secret: настройте федерацию удостоверений (OIDC), и тогда пайплайн получит короткоживущий токен для конкретного репозитория, ветки или environment. При ротации секрета обновите значение в Key Vault и убедитесь, что приложение подхватило новую версию: Key Vault references в App Service обновляются не мгновенно, а кэширование в приложении может увеличить задержку. Для критичных секретов используйте схему с двумя учётными данными: приложение принимает старый и новый секрет, вы выпускаете новый, переключаете приложение, затем отзываете старый.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions: вход в Azure по OIDC без client secret.',
                  code: `permissions:
  id-token: write
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - name: Check deployment context
        run: az account show --query "{name:name, tenant:tenantId}" -o table`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Key Vault reference в App Service и проверка managed identity.',
                  code: `az webapp config appsettings set \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --settings "DB_PASSWORD=@Microsoft.KeyVault(SecretUri=https://kv-prod.vault.azure.net/secrets/db-password/)"

az role assignment create \\
  --assignee-object-id "$PRINCIPAL_ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Key Vault Secrets User" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.KeyVault/vaults/kv-prod/secrets/db-password"`,
                },
                {
                  type: 'table',
                  head: ['Платформа', 'Механизм', 'Что настроить'],
                  rows: [
                    ['App Service', 'Key Vault references в app settings', 'Managed identity + Key Vault Secrets User + App Setting'],
                    ['Azure Functions', 'Key Vault references', 'То же; учитывайте масштабирование и холодный старт'],
                    ['Container Apps', 'Секреты со ссылкой на Key Vault', 'Managed identity и роль на секрет'],
                    ['AKS', 'Key Vault CSI driver / Workload Identity', 'ServiceAccount, федерация, SecretProviderClass'],
                    ['GitHub Actions', 'OIDC federation', 'Federated credential, роль на нужную область'],
                    ['Azure DevOps', 'Workload identity federation', 'Service connection без секрета'],
                  ],
                  caption: 'Доступ к Key Vault из разных платформ.',
                },
                {
                  type: 'note',
                  text: 'Key Vault reference не делает приложение безопасным автоматически: если у приложения есть права на чтение секрета, компрометация приложения всё равно раскроет его. Ограничивайте область роли конкретным секретом, а не всем vault, и не давайте приложению права управлять секретами. Для CI-пайплайнов область роли тоже должна быть минимальной: деплой в конкретную resource group, а не Contributor на подписку. Федерация должна быть привязана к конкретному environment, если production-деплой требует ручного подтверждения.',
                },
              ],
            },
            {
              id: 'azure-l14-s4',
              title: 'Практика: наименьшие привилегии и ротация секретов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Production-доступ к секретам строится по принципу наименьших привилегий и разделения обязанностей. Разработчик может читать секреты только dev-среды и не должен иметь прав управлять ими в prod; администратор Key Vault управляет секретами, но не имеет доступа к данным приложения; приложение имеет роль только на конкретный секрет. Люди получают привилегированные роли через PIM на время и с обоснованием. Key Vault ведёт журнал доступа; алерты на чтение prod-секретов нетипичными субъектами и на изменение политик доступа помогают заметить атаку. Регулярно проводите обзор назначений ролей и удаляйте неиспользуемые identity. Для ротации держите процедуру: создать новую версию, проверить её в staging, переключить приложение, отозвать старую версию, убедиться в отсутствии ошибок. Ротация должна быть автоматизирована или хотя бы документирована и протестирована; «мы поменяем пароль вручную, когда понадобится» — это не план.',
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Назначение роли Key Vault Secrets User managed identity приложения на конкретный секрет.',
                  code: `param webAppPrincipalId string

resource kv 'Microsoft.KeyVault/vaults@2023-07-01' existing = {
  name: 'kv-prod'
}

resource secretAccess 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(kv.id, webAppPrincipalId, 'key-vault-secret-user')
  scope: kv
  properties: {
    roleDefinitionId: subscriptionResourceId(
      'Microsoft.Authorization/roleDefinitions',
      '4633458b-17de-408a-b874-0445c86b69e6'
    )
    principalId: webAppPrincipalId
    principalType: 'ServicePrincipal'
  }
}`,
                },
                {
                  type: 'table',
                  head: ['Секрет', 'Кто использует', 'Политика ротации'],
                  rows: [
                    ['Пароль БД приложения', 'App Service / Container Apps', 'Двухфазная ротация, каждые 90 дней или по требованию'],
                    ['Ключ шифрования диска', 'Key Vault + Disk Encryption', 'CMK с автоверсионированием, тест расшифровки'],
                    ['Сертификат TLS', 'Application Gateway / Front Door', 'Автопродление или контролируемая замена до истечения'],
                    ['Токен внешнего API', 'Функция / фоновый worker', 'Ротация по расписанию, мониторинг ошибок 401'],
                    ['Пароль администратора', 'Break-glass доступ', 'Хранить офлайн, использовать только при аварии, аудит'],
                  ],
                  caption: 'Типовые секреты и подходы к ротации.',
                },
                {
                  type: 'list',
                  items: [
                    'Не храните секреты в переменных сборки, логах, комментариях к PR и истории shell. Даже приватный репозиторий — не хранилище секретов.',
                    'Ограничивайте область RBAC конкретным секретом или версией, если платформа это поддерживает; на практике большинство назначают роль на vault, поэтому компенсируйте это сегментацией vault по средам.',
                    'Включайте аудит и алерты на операции с Key Vault: массовое чтение секретов, изменение access policies, удаление vault.',
                    'Используйте отдельные vault для prod и non-prod и разные identity: один скомпрометированный dev-пайплайн не должен иметь путь к prod-секретам.',
                    'Проверяйте, что Key Vault reference обновился после ротации: зафиксируйте версию секрета в ссылке, если нужна предсказуемость, или перезапустите приложение после смены версии.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Практический вопрос: что делать, если секрет уже попал в Git? Считайте его скомпрометированным: немедленно ротируйте, удалите из истории (но помните, что копии могли остаться), проверьте журналы доступа, включите сканирование секретов в CI. Удаление коммита не делает секрет безопасным. Для новых секретов используйте Key Vault и OIDC, чтобы такой ситуации не возникало.',
                },
              ],
            },
            {
              id: 'azure-l14-s5',
              title: 'Проверка: выдача доступа к конкретному секрету',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите команду Azure CLI, которая назначает managed identity с principalId в переменной PRINCIPAL_ID роль Key Vault Secrets User только на секрет db-password в vault kv-prod (resource group rg-data-prod). Используйте Scope конкретного секрета, а не всего vault. Можно сначала получить ID vault командой az keyvault show.',
                starterCode:
                  '# Получите ID vault\nKV_ID=$(az keyvault show --name kv-prod --resource-group rg-data-prod --query id -o tsv)\n\n# Назначьте роль на конкретный секрет\naz role assignment create ...',
                placeholder:
                  'az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope "$KV_ID/secrets/db-password"',
                mustInclude: [
                  { pattern: 'az\\s+role\\s+assignment\\s+create', message: 'Нужна команда az role assignment create.' },
                  { pattern: 'Key Vault Secrets User', message: 'Назначьте роль Key Vault Secrets User.' },
                  { pattern: '--assignee-object-id|--assignee\\b', message: 'Укажите managed identity через --assignee-object-id или --assignee.' },
                  { pattern: '/secrets/db-password', message: 'Scope должен указывать на конкретный секрет /secrets/db-password.' },
                  { pattern: '--scope', message: 'Нужен параметр --scope.' },
                ],
                mustNotInclude: [
                  { pattern: '--role\\s+"?Owner"?', message: 'Owner даёт слишком широкие права; нужна только роль чтения секрета.' },
                ],
                explanation:
                  'Рабочий вариант: KV_ID=$(az keyvault show --name kv-prod --resource-group rg-data-prod --query id -o tsv); az role assignment create --assignee-object-id "$PRINCIPAL_ID" --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope "$KV_ID/secrets/db-password". Роль Key Vault Secrets User даёт чтение секрета, но не управление vault. Scope на /secrets/db-password ограничивает доступ одним секретом. Для назначения нужны права Owner или User Access Administrator на соответствующей области. Если identity не найдена, проверьте principalId и тип субъекта: для managed identity это ServicePrincipal.',
              },
            },
          ],
        },
        {
          id: 'azure-l15',
          title: 'Service Bus: очереди, топики и надёжная доставка',
          minutes: 32,
          steps: [
            {
              id: 'azure-l15-s1',
              title: 'Очереди, топики, подписки и тарифы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Service Bus — управляемый брокер сообщений с двумя основными моделями. Очередь (queue) — точка-точка: сообщение получает один конкурирующий потребитель. Топик (topic) — публикация-подписка: сообщение получают все подписки, у которых есть совпадающее правило фильтрации; каждая подписка хранит собственную копию сообщения. Подписки могут иметь SQL-фильтры и correlation-фильтры по свойствам сообщения, что позволяет маршрутизировать события без изменения отправителя. Сессии (sessions) обеспечивают упорядоченную обработку сообщений с одинаковым SessionId: брокер не выдаёт следующее сообщение сессии, пока предыдущее не обработано. Partitioned entities распределяют нагрузку по нескольким фрагментам, но при этом порядок гарантируется только в пределах раздела; для строгого порядка используйте сессии. Тарифы: Basic — только очереди и ограниченные квоты; Standard — топики, подписки, до 256 КБ на сообщение; Premium — выделенные ресурсы, Private Endpoint и VNet, большие сообщения (до 100 МБ), JMS и предсказуемая производительность. Для production с сетевыми ограничениями и требованием к изоляции выбирайте Premium.',
                },
                {
                  type: 'table',
                  head: ['Сущность', 'Модель', 'Особенности', 'Когда'],
                  rows: [
                    ['Queue', 'Point-to-point', 'Один потребитель на сообщение, конкурирующие consumers', 'Обработка задач, заказов, фоновые задания'],
                    ['Topic', 'Pub/sub', 'Копия в каждую подписку', 'События для нескольких подписчиков'],
                    ['Subscription', 'Получатель топика', 'Фильтры, DLQ, счётчики', 'Отдельный поток для биллинга, аналитики, аудита'],
                    ['Session', 'Упорядоченная последовательность', 'Эксклюзивная обработка по SessionId', 'Заказы одного клиента, последовательные обновления'],
                    ['Partitioned entity', 'Несколько фрагментов', 'Выше пропускная способность, порядок в пределах раздела', 'Очереди без строгого общего порядка'],
                    ['Auto-forwarding', 'Пересылка из сущности в другую', 'Убирает промежуточный код', 'Цепочки обработки, но добавляет связанность'],
                  ],
                  caption: 'Сущности Service Bus и их применение.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Namespace, очередь и топик с подпиской.',
                  code: `az servicebus namespace create \\
  --name sb-prod \\
  --resource-group rg-integration \\
  --location westeurope \\
  --sku Premium

az servicebus queue create \\
  --name orders \\
  --namespace-name sb-prod \\
  --resource-group rg-integration \\
  --max-size 5120 \\
  --lock-duration PT1M \\
  --max-delivery-count 10 \\
  --dead-lettering-on-message-expiration true \\
  --duplicate-detection-history-time-window PT10M

az servicebus topic create \\
  --name orders-events \\
  --namespace-name sb-prod \\
  --resource-group rg-integration

az servicebus topic subscription create \\
  --name billing \\
  --namespace-name sb-prod \\
  --topic-name orders-events \\
  --resource-group rg-integration \\
  --max-delivery-count 10`,
                },
                {
                  type: 'note',
                  text: 'Не выбирайте Basic, если нужны топики: в Basic их нет. Для production с Private Endpoint, VNet-интеграцией и сообщениями больше 256 КБ требуется Premium, а его стоимость фиксирована за messaging unit, поэтому считайте её на этапе проектирования. Max delivery count и dead-lettering лучше настраивать сразу: без них «ядовитое» сообщение может бесконечно возвращаться в очередь и блокировать обработку. И не используйте auto-forwarding без мониторинга: ошибки в цепочке пересылки трудно заметить.',
                },
              ],
            },
            {
              id: 'azure-l15-s2',
              title: 'Жизненный цикл сообщения: peek-lock, abandon и dead-letter',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'По умолчанию Service Bus использует режим peek-lock: получатель берёт сообщение и блокирует его на время lock duration, после чего должен вызвать Complete (успех, сообщение удаляется), Abandon (вернуть в очередь и увеличить счётчик доставок), Defer (отложить и получить позже по sequence number) или DeadLetter (переместить в очередь мёртвых писем). Если получатель не успел до истечения блокировки, сообщение снова становится доступным, и другой потребитель может его получить — поэтому обработка должна быть идемпотентной. Продление блокировки (renew lock) нужно для долгих операций, но бесконечно продлевать её нельзя: это может скрыть зависшую обработку. Режим receive-and-delete удаляет сообщение при получении и даёт at-most-once: он подходит для случаев, где потеря сообщения допустима, но не для платежей и заказов. Dead-letter queue (DLQ) хранит сообщения, которые не удалось обработать: причины — истечение TTL, превышение MaxDeliveryCount, ошибки фильтрации или размера. DLQ нужно мониторить и обрабатывать: это не свалка, а очередь для разбора и повторной отправки. Duplicate detection отбрасывает сообщения с одинаковым MessageId в пределах заданного окна, но это не заменяет идемпотентность потребителя.',
                },
                {
                  type: 'mermaid',
                  code: `stateDiagram-v2
  [*] --> Active: Send
  Active --> Locked: Receive (peek-lock)
  Locked --> Completed: Complete
  Locked --> Active: Abandon / lock expired
  Locked --> Deferred: Defer
  Active --> DeadLetter: TTL expired / max delivery count
  Locked --> DeadLetter: DeadLetter
  Completed --> [*]
  Deferred --> Active: Receive by sequence number
  DeadLetter --> [*]: Purge / resubmit`,
                  caption: 'Жизненный цикл сообщения Service Bus в режиме peek-lock.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Получение сообщений из очереди с подтверждением и возвратом при ошибке.',
                  code: `import json
from azure.identity import DefaultAzureCredential
from azure.servicebus import ServiceBusClient

def handle(payload: str) -> None:
    order = json.loads(payload)
    print(f"Processed order {order['id']}")

with ServiceBusClient(
    fully_qualified_namespace="sb-prod.servicebus.windows.net",
    credential=DefaultAzureCredential(),
) as client:
    with client.get_queue_receiver("orders", max_wait_time=5) as receiver:
        for message in receiver.receive_messages(max_message_count=10):
            try:
                handle(str(message))
                receiver.complete_message(message)
            except Exception as error:
                print(f"Failed to process {message.message_id}: {error}")
                receiver.abandon_message(message)`,
                },
                {
                  type: 'table',
                  head: ['Действие', 'Результат', 'Когда использовать'],
                  rows: [
                    ['Complete', 'Сообщение удаляется', 'Обработка успешна'],
                    ['Abandon', 'Сообщение возвращается в очередь', 'Временная ошибка, нужна повторная попытка'],
                    ['Defer', 'Сообщение остаётся в очереди, но недоступно для обычного получения', 'Ожидание условия или порядка'],
                    ['DeadLetter', 'Сообщение переносится в DLQ', 'Постоянная ошибка или ядовитое сообщение'],
                    ['Renew lock', 'Продлевает блокировку', 'Долгая, но живая обработка'],
                  ],
                  caption: 'Действия получателя и их последствия.',
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка: подтверждать сообщение до выполнения побочного эффекта. Если после Complete упадёт запись в БД, сообщение потеряно. Правильный порядок — выполнить идемпотентную операцию, зафиксировать результат, затем Complete. При падении между фиксацией и Complete сообщение придёт повторно, и идемпотентность защитит от дубля. И наоборот, при Abandon после частичной обработки потребитель должен уметь продолжить или откатить изменения.',
                },
              ],
            },
            {
              id: 'azure-l15-s3',
              title: 'Надёжные шаблоны: идемпотентность, retry, порядок и outbox',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Service Bus гарантирует at-least-once доставку, поэтому надежное приложение должно быть идемпотентным. Практические приёмы: использовать бизнес-ключ (номер заказа, MessageId) и проверять, не обработан ли он; хранить результат операции в транзакционной БД с уникальным ограничением; обновлять состояние идемпотентно (upsert) вместо инкремента. Для согласованности между БД и брокером применяют transactional outbox: в одной транзакции БД пишется бизнес-изменение и запись в outbox-таблицу, отдельный процесс отправляет сообщения из outbox и помечает их отправленными. Это устраняет ситуацию «заказ сохранён, а сообщение не отправлено» и «сообщение отправлено, а транзакция откатилась». Retry с exponential backoff и jitter нужен и для вызовов внешних сервисов, и для получения сообщений при временных сбоях; но бесконечные повторы без DLQ приводят к зацикливанию. Порядок сообщений гарантируется сессиями или партиционированием с одинаковым ключом, а не глобально. Конкурирующие потребители повышают пропускную способность, но для упорядоченной обработки используйте сессии.',
                },
                {
                  type: 'table',
                  head: ['Проблема', 'Шаблон', 'Что даёт'],
                  rows: [
                    ['Дубли при повторной доставке', 'Идемпотентный обработчик + уникальный ключ', 'Повтор не меняет результат'],
                    ['Потеря сообщения при сбое между БД и брокером', 'Transactional outbox', 'Атомарность бизнес-изменения и отправки'],
                    ['Порядок событий', 'Sessions или partition key', 'Упорядоченность в пределах ключа'],
                    ['Временные сбои внешнего API', 'Retry с backoff и jitter', 'Устойчивость без перегрузки'],
                    ['Постоянные ошибки', 'DLQ + разбор и повторная отправка', 'Очередь не блокируется ядовитым сообщением'],
                    ['Большая нагрузка', 'Competing consumers + batching/prefetch', 'Повышение пропускной способности'],
                  ],
                  caption: 'Шаблоны надёжной обработки сообщений.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'KEDA масштабирует обработчик по длине очереди Service Bus.',
                  code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: orders-worker
  namespace: shop
spec:
  scaleTargetRef:
    name: orders-worker
  minReplicaCount: 1
  maxReplicaCount: 30
  triggers:
    - type: azure-servicebus
      metadata:
        queueName: orders
        messageCount: "50"
      authenticationRef:
        name: orders-sb-auth`,
                },
                {
                  type: 'list',
                  items: [
                    'Не делайте обработчик зависимым от локального состояния контейнера: при масштабировании и перезапуске оно исчезнет.',
                    'DLQ разбирайте регулярно и автоматизируйте уведомления: сообщения в DLQ — это потерянные заказы или платежи, которые никто не обработал.',
                    'Ограничивайте prefetch: слишком большой prefetch забирает сообщения заранее и увеличивает время блокировки и риск повторной доставки при падении.',
                    'Для каждого сообщения задавайте MessageId и correlation ID; по ним проще связывать логи и разбирать инциденты.',
                    'Не используйте Service Bus как базу данных или потоковое хранилище для миллионов телеметрических событий: для этого есть Event Hubs, а для событий инфраструктуры — Event Grid.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: как достичь exactly-once? На уровне транспорта гарантировать exactly-once между брокером и потребителем нельзя: при сбое после обработки и до подтверждения сообщение будет доставлено повторно. Exactly-once на уровне бизнес-операции достигается идемпотентностью и транзакционным outbox: повторная доставка не меняет результат. Это важно формулировать именно так, а не обещать «exactly-once доставку» от брокера.',
                },
              ],
            },
            {
              id: 'azure-l15-s4',
              title: 'Мониторинг, масштабирование и стоимость Service Bus',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ключевые метрики Service Bus: ActiveMessages (сообщения, ожидающие обработки), DeadletteredMessages, IncomingMessages, OutgoingMessages, ThrottledRequests, ServerBusyErrors, Size и число соединений. Алерты стройте на длину очереди, возраст самых старых сообщений, рост DLQ и throttling. Длина очереди — хороший сигнал для автомасштабирования обработчиков, но она растёт не мгновенно: учитывайте задержку и не масштабируйте до нуля, если есть риск потерять всплеск. Для разбора инцидентов связывайте метрики с логами приложений по MessageId и correlation ID. Доступ к Service Bus через Entra ID и роли Azure Service Bus Data Sender/Receiver/Owner предпочтительнее SAS-ключей; для Private Endpoint и VNet используйте Premium. Стоимость складывается из базовой платы за namespace/SKU, messaging units (Premium), операций и, для Premium, выделенных ресурсов; Standard дешевле, но без сетевой изоляции. Для межрегионального восстановления используется geo-disaster recovery (парный namespace): он переносит сущности и настройки, но проверяйте, какие данные реплицируются в вашем SKU, и не считайте его заменой резервному копированию бизнес-данных.',
                },
                {
                  type: 'code',
                  lang: 'kusto',
                  caption: 'Запрос KQL: активные и мёртвые сообщения по namespace за последний час.',
                  code: `AzureMetrics
| where TimeGenerated > ago(1h)
| where MetricName in ("ActiveMessages", "DeadletteredMessages", "ThrottledRequests")
| summarize AvgValue = avg(Average) by MetricName, bin(TimeGenerated, 5m)
| order by TimeGenerated desc`,
                },
                {
                  type: 'table',
                  head: ['Метрика', 'На что смотреть', 'Действие'],
                  rows: [
                    ['ActiveMessages', 'Рост очереди', 'Добавить обработчиков, проверить узкое место'],
                    ['DeadletteredMessages', 'Рост DLQ', 'Разобрать причины, исправить обработчик, переотправить'],
                    ['Incoming/OutgoingMessages', 'Пропускная способность', 'Сравнить с лимитами SKU'],
                    ['ThrottledRequests', 'Нехватка ресурсов/лимитов', 'Увеличить messaging units или оптимизировать'],
                    ['ServerBusyErrors', 'Перегрузка брокера', 'Retry с backoff, масштабирование'],
                    ['Size', 'Рост хранимых сообщений', 'Проверить consumer lag и TTL'],
                  ],
                  caption: 'Метрики Service Bus и типичные реакции.',
                },
                {
                  type: 'note',
                  text: 'Настройте алерт на DeadletteredMessages > 0 для критичных очередей: одно сообщение в DLQ может означать потерянный платёж. При этом не делайте алерт на каждый всплеск ActiveMessages: очередь может быть нормальным буфером. Важно смотреть на тренд и возраст сообщений. И проверяйте, что retry в SDK не бесконечный: при постоянной ошибке обработчик должен уйти в DLQ или отправить алерт, а не крутиться вечно.',
                },
              ],
            },
            {
              id: 'azure-l15-s5',
              title: 'Проверка: режим получения сообщений',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется режим получения Service Bus, при котором сообщение блокируется на время обработки, а после успешной обработки получатель явно вызывает Complete?',
                accepted: ['peek-lock', 'peek lock', 'PeekLock', 'Peek-Lock', 'peeklock'],
                placeholder: 'Например: receive-and-delete',
                hint: 'Получатель сначала «заглядывает» в сообщение, блокируя его, и только потом подтверждает.',
                explanation:
                  'Peek-lock — режим по умолчанию: сообщение блокируется на lock duration, и получатель должен вызвать Complete после успешной обработки. Если блокировка истекла или получатель вызвал Abandon, сообщение становится доступным снова. Receive-and-delete удаляет сообщение в момент получения и даёт at-most-once: при сбое обработки сообщение теряется. Для production с платежами и заказами используйте peek-lock и идемпотентный обработчик. Продлевайте блокировку для долгих операций и не подтверждайте сообщение до завершения побочного эффекта.',
              },
            },
          ],
        },
        {
          id: 'azure-l16',
          title: 'Event Grid и Event Hubs: события и потоки',
          minutes: 30,
          steps: [
            {
              id: 'azure-l16-s1',
              title: 'Event Grid: маршрутизация событий и фильтрация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Event Grid — управляемая шина событий для реактивных сценариев. Событие — это лёгкое уведомление о том, что что-то произошло (например, «blob создан» или «ресурс изменён»), а не команда и не большой объём данных. Источниками служат системные топики Azure-сервисов (Storage, Resource Manager, AKS, Container Registry, Key Vault и другие), пользовательские топики и домены событий, а также партнёрские события. Обработчиками могут быть Azure Functions, Logic Apps, Event Hubs, Service Bus, Storage Queues, webhooks, Automation Runbooks и Hybrid Connections. Подписка на событие определяет, какие события доставлять: фильтры по типу события, префиксу или суффиксу subject и расширенные фильтры по полям data. Схема может быть нативной Event Grid или CloudEvents 1.0; CloudEvents удобен для переносимости между платформами. Доставка at-least-once: событие может прийти повторно, поэтому обработчик должен быть идемпотентным. События не упорядочены; при необходимости порядка используйте ключ в данных и собственную логику. Для webhook-обработчиков Event Grid выполняет проверочное рукопожатие (validation event), и endpoint должен корректно на него ответить.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  SRC["Источник события: Blob, ARM, custom topic"] --> EG["Event Grid topic"]
  EG --> SUB1["Subscription: фильтр OrderCreated"]
  EG --> SUB2["Subscription: все события"]
  SUB1 --> FN["Azure Function"]
  SUB2 --> SB["Service Bus queue"]
  SUB2 --> WEB["Webhook"]
  EG -.->|"недоставленные"| DLQ["Dead-letter storage"]
  SUB2 --> EH["Event Hubs"]`,
                  caption: 'Event Grid маршрутизирует события от источников к обработчикам по подпискам и фильтрам; недоставленные события уходят в dead-letter.',
                },
                {
                  type: 'code',
                  lang: 'json',
                  caption: 'Событие в формате CloudEvents 1.0.',
                  code: `{
  "specversion": "1.0",
  "type": "com.microsoft.storage.blob.created",
  "source": "/subscriptions/<sub-id>/resourceGroups/rg-data-prod/providers/Microsoft.Storage/storageAccounts/stprod001",
  "id": "c2f4e0a0-6a0d-4d2e-9e0b-2a4f5c6d7e8f",
  "time": "2026-12-30T10:15:00Z",
  "subject": "/blobServices/default/containers/uploads/blobs/report.pdf",
  "data": {
    "api": "PutBlob",
    "contentType": "application/pdf",
    "contentLength": 524288
  }
}`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Пользовательский топик и подписка с фильтром и dead-letter.',
                  code: `az eventgrid topic create \\
  --name eg-orders \\
  --resource-group rg-integration \\
  --location westeurope

az eventgrid event-subscription create \\
  --name sub-orders-created \\
  --source-resource-id "/subscriptions/<sub-id>/resourceGroups/rg-integration/providers/Microsoft.EventGrid/topics/eg-orders" \\
  --endpoint-type azurefunction \\
  --endpoint "/subscriptions/<sub-id>/resourceGroups/rg-integration/providers/Microsoft.Web/sites/fn-orders/functions/OnOrderCreated" \\
  --included-event-types "OrderCreated" \\
  --subject-begins-with "orders/" \\
  --dead-letter-endpoint "/subscriptions/<sub-id>/resourceGroups/rg-integration/providers/Microsoft.Storage/storageAccounts/stevents/providers/Microsoft.Storage/blobServices/default/containers/deadletter"`,
                },
                {
                  type: 'note',
                  text: 'Event Grid не гарантирует порядок доставки и не является хранилищем: события живут ограниченное время и после доставки удаляются. Если событие критично для бизнеса, подписчик должен надёжно его сохранить (например, в Service Bus или БД) и подтвердить получение. Настройте dead-letter и алерты на него: события, которые не дошли до обработчика, обычно означают пропущенные операции. Для внутренних Azure-источников используйте системные топики, а не создавайте собственные обёртки без необходимости.',
                },
              ],
            },
            {
              id: 'azure-l16-s2',
              title: 'Event Hubs: разделы, consumer groups и retention',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Event Hubs — платформа потоковой передачи больших объёмов событий, по сути распределённый append-only лог. Namespace объединяет event hubs и задаёт тариф и сетевые настройки. Каждый event hub делится на разделы (partitions), число которых задаётся при создании и не меняется; именно разделы определяют степень параллелизма потребителей. Consumer group — независимый взгляд на поток: каждая группа читает все события, храня свои offset и checkpoint. Offset — позиция в разделе, checkpoint — сохранённая позиция обработки (обычно в Blob Storage или другой store). Retention задаёт, сколько времени события доступны для чтения (в Standard — до 7 дней, в Premium — больше; проверяйте лимиты SKU), что позволяет перечитать поток после сбоя или построить нового потребителя. Throughput units (TU) в Standard определяют пропускную способность; auto-inflate увеличивает их автоматически в пределах максимума. Premium даёт выделенные processing units, VNet/Private Endpoint и крупные сообщения; Dedicated — изолированные кластеры. Event Hubs принимает AMQP, Kafka-протокол и HTTPS; Capture автоматически сохраняет поток в Blob/ADLS в формате Avro для аналитики и replay. Schema Registry помогает управлять эволюцией схем.',
                },
                {
                  type: 'table',
                  head: ['Понятие', 'Что это', 'Практическое следствие'],
                  rows: [
                    ['Partition', 'Упорядоченный лог внутри event hub', 'Порядок только внутри раздела; число разделов фиксировано'],
                    ['Partition key', 'Ключ маршрутизации событий в раздел', 'Одинаковый ключ — один раздел и порядок; риск горячего раздела'],
                    ['Consumer group', 'Независимая позиция чтения', 'Разные приложения не мешают друг другу; не создавайте группы без нужды'],
                    ['Offset / checkpoint', 'Позиция и сохранённая позиция', 'Checkpoint после обработки; иначе повтор или потеря'],
                    ['Retention', 'Срок хранения событий', 'Даёт replay, но не заменяет архив и Capture'],
                    ['Throughput unit', 'Единица пропускной способности Standard', 'Auto-inflate помогает, но лимит и стоимость важны'],
                    ['Capture', 'Автоматическая запись в Blob/ADLS', 'Удобно для аналитики и восстановления, но стоит денег'],
                  ],
                  caption: 'Основные понятия Event Hubs.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Namespace с auto-inflate и event hub на 8 разделов.',
                  code: `az eventhubs namespace create \\
  --name ehns-telemetry \\
  --resource-group rg-integration \\
  --location westeurope \\
  --sku Standard \\
  --enable-auto-inflate true \\
  --maximum-throughput-units 10

az eventhubs eventhub create \\
  --name telemetry \\
  --namespace-name ehns-telemetry \\
  --resource-group rg-integration \\
  --partition-count 8 \\
  --message-retention 7`,
                },
                {
                  type: 'note',
                  text: 'Не выбирайте partition key «наугад»: если ключ имеет низкую кардинальность (например, страна), все события попадут в один раздел, и остальные разделы будут простаивать. Если порядок не важен, не задавайте partition key — Event Hubs распределит события по разделам сам. И помните, что consumer group — это не «ещё один потребитель для нагрузки», а независимая логическая подписка; несколько экземпляров одного приложения должны использовать одну группу и распределять разделы между собой.',
                },
              ],
            },
            {
              id: 'azure-l16-s3',
              title: 'Выбор между Service Bus, Event Grid и Event Hubs',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Эти три сервиса часто путают, потому что все они «передают сообщения». Разница в намерении. Service Bus — брокер для команд и рабочих заданий: сообщение должно быть обработано, его можно отложить, повторить, переместить в DLQ, обработать в рамках сессии или транзакции. Event Grid — маршрутизатор событий: «что-то произошло», на это реагируют несколько подписчиков, порядок не важен, а событие живёт недолго. Event Hubs — потоковый лог для больших объёмов телеметрии: события пишутся в разделы, несколько consumer groups читают их независимо, можно перечитать за период retention, а аналитика часто идёт через Capture и потоковую обработку. Правильный вопрос при выборе: это команда, которую нужно выполнить (Service Bus), уведомление о факте (Event Grid) или поток данных для анализа (Event Hubs)? Иногда их комбинируют: Event Grid замечает новый файл и запускает функцию, функция отправляет задание в Service Bus, а телеметрия обработки идёт в Event Hubs.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'Service Bus', 'Event Grid', 'Event Hubs'],
                  rows: [
                    ['Намерение', 'Команда/работа', 'Уведомление о событии', 'Поток телеметрии'],
                    ['Доставка', 'At-least-once, peek-lock, DLQ', 'At-least-once, retry, dead-letter', 'At-least-once, consumer offsets/checkpoints'],
                    ['Порядок', 'Сессии или partition', 'Не гарантируется', 'В пределах раздела'],
                    ['Получатели', 'Один на очередь, все на топик', 'Несколько подписчиков', 'Несколько consumer groups'],
                    ['Хранение', 'До обработки и в DLQ', 'Короткое, до доставки', 'Retention до 7+ дней в зависимости от SKU'],
                    ['Повторное чтение', 'DLQ и resubmit', 'Через dead-letter/повторную отправку', 'Replay из потока за retention'],
                    ['Размер сообщения', '256 КБ Standard, до 100 МБ Premium', 'До 1 МБ (зависит от схемы и партии)', 'До 1 МБ (проверяйте SKU)'],
                    ['Типовой сценарий', 'Заказы, платежи, фоновые задания', 'Реакция на Blob, ARM, custom events', 'IoT, логи, клики, метрики'],
                  ],
                  caption: 'Сравнение сервисов обмена сообщениями Azure.',
                },
                {
                  type: 'list',
                  items: [
                    'Нужна обработка с повторами, DLQ и упорядочиванием по клиенту — Service Bus с сессиями.',
                    'Нужна реакция на изменение ресурса Azure или пользовательское событие для нескольких подписчиков — Event Grid.',
                    'Нужно принять миллионы событий в секунду и анализировать их потоково или пакетно — Event Hubs.',
                    'Не используйте Event Grid для доставки команд: у него нет DLQ-семантики рабочего процесса и гарантий порядка.',
                    'Не используйте Event Hubs как очередь задач: нет индивидуального подтверждения, DLQ и выбора одного потребителя на сообщение.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Вопрос на собеседовании: чем Event Grid отличается от Service Bus? Event Grid — реактивная шина событий: издатель не знает подписчиков, событие живёт коротко, доставляется нескольким подписчикам и не гарантирует порядок. Service Bus — брокер сообщений: сообщения хранятся до обработки, поддерживаются очереди, топики, сессии, DLQ, транзакции и повторы. Event Grid отвечает на вопрос «что произошло», Service Bus — «что нужно сделать».',
                },
              ],
            },
            {
              id: 'azure-l16-s4',
              title: 'Надёжная обработка потоков: checkpoint, идемпотентность, ошибки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Event Hubs гарантирует at-least-once: при сбое между обработкой и checkpoint события будут прочитаны повторно. Поэтому обработчик должен быть идемпотентным, а checkpoint — сохраняться после успешной обработки, а не до неё. При падении между обработкой и checkpoint возможен дубль; при checkpoint до обработки — потеря. EventProcessorClient (или Kafka consumer) автоматически распределяет разделы между экземплярами и сохраняет checkpoint в Blob Storage; при добавлении экземпляров происходит ребалансировка. Порядок событий гарантируется только в пределах раздела, поэтому для упорядоченной обработки используйте partition key. В Event Hubs нет встроенной DLQ: «ядовитые» события нужно отправлять в отдельный event hub или хранилище ошибок и продолжать обработку, иначе consumer lag будет расти. Event Grid, наоборот, имеет dead-letter и повторные попытки; но и там обработчик должен быть идемпотентным, а события — корректно подтверждаться. Наблюдаемость: consumer lag (разница между последним событием и checkpoint), число ошибок, задержка обработки, throughput и throttling. Capture помогает восстановить поток и переиграть данные, но не заменяет идемпотентность.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Чтение Event Hubs с checkpoint после успешной обработки.',
                  code: `from azure.eventhub import EventHubConsumerClient
from azure.identity import DefaultAzureCredential

client = EventHubConsumerClient(
    fully_qualified_namespace="ehns-telemetry.servicebus.windows.net",
    eventhub_name="telemetry",
    consumer_group="$Default",
    credential=DefaultAzureCredential(),
)

def on_event(partition_context, event):
    try:
        handle(event)
        partition_context.update_checkpoint(event)
    except Exception as error:
        print(f"Failed event {event.sequence_number}: {error}")

with client:
    client.receive(on_event=on_event, starting_position="-1")`,
                },
                {
                  type: 'table',
                  head: ['Проблема', 'Причина', 'Решение'],
                  rows: [
                    ['Дубли событий', 'At-least-once, сбой до checkpoint', 'Идемпотентный обработчик, уникальный ключ'],
                    ['Потеря событий', 'Checkpoint до обработки', 'Checkpoint только после успешной обработки'],
                    ['Растущий lag', 'Медленный обработчик или мало разделов', 'Масштабировать consumer, увеличить разделы (новый hub)'],
                    ['Горячий раздел', 'Плохой partition key', 'Высокая кардинальность ключа или отказ от ключа'],
                    ['Ядовитое событие', 'Ошибка данных', 'Отдельный error hub, алерт, пропуск с логированием'],
                    ['Throttling', 'Превышение TU/лимитов', 'Увеличить TU, включить auto-inflate, батчинг'],
                  ],
                  caption: 'Типичные проблемы потоковой обработки и способы их решения.',
                },
                {
                  type: 'note',
                  text: 'Не используйте `starting_position="-1"` в production без понимания: это чтение только новых событий, и после перезапуска без checkpoint часть данных может быть потеряна или, наоборот, перечитана. Настройте хранение checkpoint и мониторинг lag. Если приложение должно обрабатывать события ровно один раз на уровне бизнеса, храните ключ идемпотентности в транзакционном хранилище и проверяйте его перед побочным эффектом.',
                },
              ],
            },
            {
              id: 'azure-l16-s5',
              title: 'Проверка: выбор сервиса обмена сообщениями',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте сценарий с сервисом Azure, который подходит для него лучше всего.',
                pairs: [
                  { left: 'Запустить функцию при создании blob в Storage', right: 'Event Grid: уведомление о событии' },
                  { left: 'Обработать заказ с повторами, DLQ и упорядочиванием по клиенту', right: 'Service Bus: очередь команд' },
                  { left: 'Принять поток телеметрии IoT для потоковой аналитики', right: 'Event Hubs: потоковый лог' },
                  { left: 'Разослать событие заказа в биллинг и аналитику с фильтрами по подпискам', right: 'Service Bus: топик с подписками' },
                  { left: 'Реагировать на изменение тега ресурса Azure', right: 'Event Grid: системный топик' },
                  { left: 'Читать Kafka-совместимый поток событий из Azure', right: 'Event Hubs: Kafka endpoint' },
                ],
                explanation:
                  'Event Grid — реакция на события Azure и пользовательские события; он доставляет уведомления подписчикам, но не хранит команды. Service Bus — очередь/топик для команд и работ: повторы, DLQ, сессии и упорядочивание. Event Hubs — потоковый лог с разделами, consumer groups и retention, в том числе с Kafka-совместимым endpoint. Service Bus topics — публикация-подписка с фильтрами для нескольких подсистем. На практике сервисы комбинируют: Event Grid запускает обработчик, Service Bus хранит задания, Event Hubs собирает телеметрию.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'azure-m6',
      title: 'IaC, CI/CD и эксплуатация',
      lessons: [
        {
          id: 'azure-l17',
          title: 'Bicep и Terraform для Azure',
          minutes: 34,
          steps: [
            {
              id: 'azure-l17-s1',
              title: 'Bicep: декларативный IaC для Azure',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Bicep — язык инфраструктуры как кода, который компилируется в ARM-шаблон и разворачивается через Azure Resource Manager. Он декларативен: вы описываете желаемое состояние ресурсов, а ARM приводит к нему инфраструктуру. В отличие от Terraform, Bicep не хранит отдельный state-файл: текущее состояние читается из Azure, а история развёртываний — из resource group. Bicep поддерживает параметры (params), переменные (vars), ресурсы, outputs, модули, циклы, условия, области (resource group, subscription, management group, tenant) и символические зависимости. Секреты передавайте через `@secure()` параметры и не выводите их в outputs: outputs попадают в историю развёртываний. Для production используйте `az deployment group what-if` или `az deployment sub what-if` перед применением, а также линтер Bicep и ревью в PR. Bicep хорошо интегрирован с Azure CLI и VS Code, но привязан к Azure; если нужна мультиоблачная инфраструктура, обычно выбирают Terraform.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  B["main.bicep + modules"] -->|"bicep build"| ARM["ARM template (JSON)"]
  ARM -->|"az deployment group what-if / create"| ARM2["Azure Resource Manager"]
  ARM2 -->|"авторизация, Policy"| RP["Resource providers"]
  RP --> R["Storage, App Service, SQL, сеть"]
  ARM2 -->|"deployment history"| H["История развёртываний RG"]`,
                  caption: 'Bicep компилируется в ARM-шаблон и применяется через Resource Manager без отдельного state-файла.',
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Storage account: параметры, ресурс и output.',
                  code: `@description('Регион для ресурсов')
param location string = resourceGroup().location

@minLength(3)
@maxLength(24)
param storageName string

param tags object = {
  workload: 'orders'
  env: 'prod'
}

resource stg 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_GZRS'
  }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
    allowBlobPublicAccess: false
    publicNetworkAccess: 'Disabled'
  }
  tags: tags
}

output storageId string = stg.id`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка синтаксиса и предпросмотр изменений перед развёртыванием.',
                  code: `az bicep build --file main.bicep

az deployment group what-if \\
  --resource-group rg-data-prod \\
  --template-file main.bicep \\
  --parameters storageName=stprod001

az deployment group create \\
  --resource-group rg-data-prod \\
  --template-file main.bicep \\
  --parameters storageName=stprod001`,
                },
                {
                  type: 'note',
                  text: '`what-if` не идеален: он может не показать изменения внутри вложенных ресурсов или зависимостей, а некоторые свойства помечать как «ignore». Это инструмент предпросмотра, а не гарантия отсутствия изменений. Всегда читайте diff и применяйте изменения в staging. И не храните секреты в параметрах без `@secure()`: обычные параметры и outputs видны в истории развёртываний.',
                },
              ],
            },
            {
              id: 'azure-l17-s2',
              title: 'Bicep: модули, циклы, условия и области',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'По мере роста инфраструктуры один файл становится неуправляемым. Bicep-модули позволяют выделить переиспользуемые компоненты (сеть, Storage, App Service) с параметрами и outputs. Модуль — это отдельный файл, который разворачивается как вложенное развёртывание; его область задаётся свойством scope (resource group, subscription, management group, tenant). Циклы `for` создают ресурсы или модули по массиву, условия `if` включают ресурс только при выполнении параметра. Bicep выводит зависимости по ссылкам: если ресурс использует id другого ресурса, порядок будет определён автоматически; явный dependsOn нужен редко, и его следует добавлять только при действительно неявной зависимости. `existing` позволяет ссылаться на уже существующий ресурс без управления им. Для параметров используйте файлы `.bicepparam`, а для секретов — Key Vault и managed identity или secure-параметры, передаваемые из безопасного хранилища. Линтер Bicep (`bicepconfig.json`) помогает ловить ошибки именования, неиспользуемых параметров и потенциальных проблем безопасности.',
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Модуль Storage, вызываемый в цикле для двух регионов.',
                  code: `param locations array = [
  'westeurope'
  'northeurope'
]

param storagePrefix string

module storage './modules/storage.bicep' = [
  for location in locations: {
    name: 'storage-\${location}'
    params: {
      location: location
      storageName: toLower('\${storagePrefix}\${take(location, 3)}')
    }
  }
]

output storageIds array = [for i in range(0, length(locations)): storage[i].outputs.storageId]`,
                },
                {
                  type: 'code',
                  lang: 'bicep',
                  caption: 'Условное создание ресурса и ссылка на существующий ресурс.',
                  code: `param deployBackupVault bool = true
param existingLogAnalyticsName string

resource law 'Microsoft.OperationalInsights/workspaces@2023-09-01' existing = {
  name: existingLogAnalyticsName
}

resource vault 'Microsoft.RecoveryServices/vaults@2023-04-01' = if (deployBackupVault) {
  name: 'bv-prod'
  location: resourceGroup().location
  sku: {
    name: 'Standard'
  }
  properties: {}
}

output logAnalyticsId string = law.id`,
                },
                {
                  type: 'table',
                  head: ['Возможность', 'Синтаксис', 'Когда нужна'],
                  rows: [
                    ['Параметры', 'param name type = default', 'Настройка окружений и повторное использование'],
                    ['Переменные', 'var name = expression', 'Вычисляемые значения внутри шаблона'],
                    ['Модули', 'module name \'./file.bicep\' = { ... }', 'Выделение компонентов и вложенные развёртывания'],
                    ['Циклы', '[for item in array: { ... }]', 'Несколько однотипных ресурсов или модулей'],
                    ['Условия', 'if (condition)', 'Опциональные ресурсы (backup, diagnostics)'],
                    ['Существующие ресурсы', 'resource x \'...\' existing = { ... }', 'Ссылка на данные без управления'],
                    ['Области', 'scope: subscription() / managementGroup()', 'Ресурсы уровня подписки и management group'],
                    ['Файлы параметров', 'main.bicepparam', 'Чистые параметры окружений в Git'],
                  ],
                  caption: 'Основные конструкции Bicep.',
                },
                {
                  type: 'note',
                  text: 'Не злоупотребляйте `dependsOn`: если он не нужен, вы создаёте искусственную связь и можете получить цикл зависимостей. Если модуль возвращает output, используйте его, и зависимость появится автоматически. Имя развёртывания модуля должно быть уникальным в цикле, иначе ARM вернёт ошибку. Для production-развёртываний на уровне подписки и management group требуются соответствующие права и правильная область — проверяйте, где именно создаётся ресурс.',
                },
              ],
            },
            {
              id: 'azure-l17-s3',
              title: 'Terraform для Azure: провайдер, state и OIDC',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Terraform описывает инфраструктуру через провайдеров; для Azure чаще всего используют azurerm, а для ресурсов, которых нет в azurerm, — azapi (обёртка над ARM REST API). Terraform хранит состояние (state) — сопоставление описанных ресурсов с реальными ID и свойствами. State нельзя хранить в Git: в нём могут быть секреты, а совместная работа требует блокировки. Remote backend в Azure Storage (azurerm) хранит state в blob, обеспечивает блокировку через lease и версионирование; доступ к нему настраивайте через Entra ID и OIDC, а не ключи. Аутентификация Terraform в Azure без секретов: service principal с федерацией, переменные окружения ARM_USE_OIDC, ARM_CLIENT_ID, ARM_TENANT_ID, ARM_SUBSCRIPTION_ID; в провайдере и backend укажите use_oidc = true. Версии провайдеров фиксируйте, state для каждого окружения держите отдельно (отдельный key или workspace), а изменения применяйте только через plan/apply в CI. Импорт существующих ресурсов и `moved`-блоки позволяют навести порядок без пересоздания.',
                },
                {
                  type: 'table',
                  head: ['Компонент', 'Назначение', 'Рекомендация'],
                  rows: [
                    ['provider azurerm', 'Ресурсы Azure', 'Фиксировать версию, features {}'],
                    ['provider azapi', 'Ресурсы вне azurerm', 'Только когда azurerm не покрывает функцию'],
                    ['backend azurerm', 'Remote state в Blob', 'Отдельный key на окружение, версионирование и lock'],
                    ['use_oidc', 'Аутентификация без секрета', 'В provider и backend; федерация на конкретный environment'],
                    ['terraform plan -out', 'Сохранённый план', 'Применять тот же план после ревью'],
                    ['import / moved', 'Управление существующими ресурсами', 'Не пересоздавать prod при миграции'],
                  ],
                  caption: 'Ключевые элементы Terraform-конфигурации для Azure.',
                },
                {
                  type: 'code',
                  lang: 'hcl',
                  caption: 'Провайдер и remote backend с OIDC.',
                  code: `terraform {
  required_version = ">= 1.8"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
  backend "azurerm" {
    resource_group_name  = "rg-tfstate-prod"
    storage_account_name = "sttfstateprod"
    container_name       = "tfstate"
    key                  = "orders/prod.tfstate"
    use_azuread_auth     = true
    use_oidc             = true
  }
}

provider "azurerm" {
  features {}
  use_oidc = true
}

resource "azurerm_resource_group" "web" {
  name     = "rg-web-prod"
  location = "westeurope"
  tags = {
    workload = "orders"
    env      = "prod"
  }
}`,
                },
                {
                  type: 'note',
                  text: 'Не храните state в Git и не давайте разработчикам прямой доступ к prod state без необходимости: он содержит пароли и ключи, а его потеря или блокировка может остановить деплой. Включайте версионирование и мягкое удаление для storage account с state. Если два процесса одновременно запустят apply, блокировка blob-lease остановит второго; не отключайте её. Для восстановления state из резервной копии используйте версионирование blob и процедуру, которая не перезапишет актуальный state.',
                },
              ],
            },
            {
              id: 'azure-l17-s4',
              title: 'Сравнение, миграция и production-практики IaC',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Bicep, ARM JSON и Terraform решают одну задачу, но по-разному. Bicep — Azure-нативный, без state и с глубокой интеграцией с ARM; он хорошо подходит организациям, которые уже используют Azure Policy, deployment stacks и портал. Terraform — мультиоблачный и зрелый, с большим реестром провайдеров и модулей, но требует управления state и лицензирования/поддержки (OpenTofu — открытая альтернатива). ARM JSON — низкоуровневый формат, в который компилируется Bicep; писать его вручную в 2026 году не рекомендуется. Выбор часто определяется стандартом организации и наличием мультиоблака, а не техническими предпочтениями. Независимо от инструмента соблюдайте практики: один state/стек на окружение, никаких ручных изменений в prod, ревью и what-if/plan в PR, автоматическое применение из main, дрейф-детекция, управление секретами, версионирование модулей и тесты. Deployment Stacks в Azure управляют жизненным циклом ресурсов из шаблона и могут запрещать удаление ресурсов вне стека; они полезны, но требуют дисциплины, чтобы не конфликтовать с другими инструментами.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'Bicep', 'Terraform', 'ARM JSON'],
                  rows: [
                    ['Облака', 'Azure', 'Мультиоблако', 'Azure'],
                    ['State', 'Нет, состояние в Azure', 'Есть, нужен backend', 'Нет'],
                    ['Язык', 'DSL, компилируется в ARM', 'HCL', 'JSON'],
                    ['Plan', 'what-if', 'plan', 'what-if'],
                    ['Экосистема', 'Azure-модули, AVM', 'Большой Registry', 'Мало примеров'],
                    ['Жизненный цикл', 'Deployment Stacks', 'State + workspace/каталоги', 'Deployment Stacks'],
                    ['Типичный выбор', 'Azure-only организации', 'Мультиоблако и единый стандарт', 'Генерация Bicep'],
                  ],
                  caption: 'Сравнение инструментов IaC для Azure.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Deployment Stack с запретом удаления управляемых ресурсов.',
                  code: `az stack group create \\
  --name stack-web-prod \\
  --resource-group rg-web-prod \\
  --template-file main.bicep \\
  --parameters env=prod \\
  --deny-settings-mode denyDelete \\
  --action-on-unmanage detachAll

az stack group show \\
  --name stack-web-prod \\
  --resource-group rg-web-prod`,
                },
                {
                  type: 'list',
                  items: [
                    'Не смешивайте управление одними и теми же ресурсами через Bicep и Terraform: инструменты не знают о state друг друга и будут перезаписывать настройки.',
                    'Для секретов используйте Key Vault, managed identity и OIDC; не передавайте пароли через параметры шаблона в открытом виде и не выводите их в outputs.',
                    'Держите модули версионированными и протестированными на staging; обновление модуля в prod — это изменение инфраструктуры, а не «мелкий рефакторинг».',
                    'Дрейф-детекцию запускайте по расписанию: what-if/plan покажет, что кто-то изменил вручную. Но не применяйте изменения автоматически без разбора.',
                    'Для миграции с ручного создания используйте import/existing и `moved`-блоки: пересоздание ресурсов в prod недопустимо без плана и резервных копий.',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании: почему Bicep не хранит state? Потому что ARM читает текущее состояние ресурсов из Azure и сравнивает с шаблоном; история развёртываний хранится в resource group. Это упрощает старт, но не даёт полного плана как у Terraform и означает, что «удалённые из шаблона» ресурсы не всегда удаляются автоматически. Для управления удалением используйте Deployment Stacks или явные процедуры. У Terraform, наоборот, state определяет, что инструмент считает своими ресурсами, поэтому его нужно беречь и версионировать.',
                },
              ],
            },
            {
              id: 'azure-l17-s5',
              title: 'Проверка: Bicep для защищённого Storage Account',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите фрагмент Bicep: параметр location со значением по умолчанию resourceGroup().location, параметр storageName типа string и ресурс Microsoft.Storage/storageAccounts (API 2023-05-01) типа StorageV2, SKU Standard_GZRS, с minimumTlsVersion TLS1_2, supportsHttpsTrafficOnly true, allowBlobPublicAccess false и publicNetworkAccess Disabled.',
                starterCode:
                  "param location string = resourceGroup().location\nparam storageName string\n\nresource stg 'Microsoft.Storage/storageAccounts@2023-05-01' = {\n  name: storageName\n  location: location\n  // добавьте kind, sku и properties\n}",
                mustInclude: [
                  { pattern: "resource\\s+\\w+\\s+'Microsoft\\.Storage/storageAccounts@2023-05-01'", message: 'Опишите ресурс storageAccounts с API 2023-05-01.' },
                  { pattern: "kind:\\s*'StorageV2'", message: 'Укажите kind StorageV2.' },
                  { pattern: "Standard_GZRS", message: 'Используйте SKU Standard_GZRS.' },
                  { pattern: "minimumTlsVersion:\\s*'TLS1_2'", message: 'Задайте minimumTlsVersion TLS1_2.' },
                  { pattern: "supportsHttpsTrafficOnly:\\s*true", message: 'Включите supportsHttpsTrafficOnly.' },
                  { pattern: "allowBlobPublicAccess:\\s*false", message: 'Запретите публичный доступ к blob.' },
                  { pattern: "publicNetworkAccess:\\s*'Disabled'", message: 'Отключите публичный сетевой доступ.' },
                ],
                mustNotInclude: [
                  { pattern: "allowBlobPublicAccess:\\s*true", message: 'Публичный доступ к blob должен быть запрещён.' },
                ],
                explanation:
                  "Рабочий фрагмент: param location string = resourceGroup().location; param storageName string; resource stg 'Microsoft.Storage/storageAccounts@2023-05-01' = { name: storageName; location: location; kind: 'StorageV2'; sku: { name: 'Standard_GZRS' }; properties: { minimumTlsVersion: 'TLS1_2', supportsHttpsTrafficOnly: true, allowBlobPublicAccess: false, publicNetworkAccess: 'Disabled' } }. GZRS даёт защиту от отказа зоны и региона. Отключённый publicNetworkAccess означает, что для доступа нужен Private Endpoint и приватная DNS; не забудьте их добавить в реальный шаблон. Название storage account должно быть глобально уникальным, в нижнем регистре, длиной 3–24 символа.",
              },
            },
          ],
        },
        {
          id: 'azure-l18',
          title: 'CI/CD для Azure: OIDC, Bicep и безопасные выпуски',
          minutes: 32,
          steps: [
            {
              id: 'azure-l18-s1',
              title: 'Аутентификация CI/CD без секретов: OIDC и федерация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Пайплайн, который разворачивает Azure-ресурсы, должен аутентифицироваться без долгоживущих секретов. Классический подход — service principal с client secret, хранящимся в GitHub Secrets или Azure DevOps variable group. Он работает, но секрет нужно ротировать, он может утечь и даёт доступ ко всем ресурсам, на которые назначена роль. Рабочая альтернатива — федерация удостоверений (OIDC): GitHub Actions или Azure DevOps получают короткоживущий токен от своего OIDC-провайдера, Entra ID обменивает его на токен для приложения по заранее настроенному federated credential, а Azure RBAC авторизует действия. В GitHub Actions job должен иметь `permissions: id-token: write`, а шаг `azure/login@v2` получает client-id, tenant-id и subscription-id без секрета. Критично правильно задать subject федерации: для production-деплоя привязывайте его к environment (например, `repo:contoso/orders:environment:production`), а не к wildcard. Тогда скомпрометированная ветка или PR не сможет получить production-токен. Роль в Azure назначайте на минимальную область: конкретную resource group или даже отдельные ресурсы.',
                },
                {
                  type: 'mermaid',
                  code: `sequenceDiagram
  participant GH as GitHub Actions
  participant E as Microsoft Entra ID
  participant AZ as Azure Resource Manager
  GH->>GH: id-token: write, получить OIDC JWT
  GH->>E: обменять JWT по federated credential
  E->>GH: access token для service principal
  GH->>AZ: deployment с Bearer token
  AZ->>AZ: RBAC и Azure Policy
  AZ-->>GH: результат развёртывания`,
                  caption: 'OIDC: пайплайн не хранит client secret, а получает короткоживущий токен для конкретного репозитория и environment.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание приложения, федеративного удостоверения и роли на resource group.',
                  code: `az ad app create --display-name "gh-orders-prod"
APP_ID=$(az ad app list --display-name "gh-orders-prod" --query "[0].appId" -o tsv)

az ad app federated-credential create \\
  --id "$APP_ID" \\
  --parameters '{"name":"github-production","issuer":"https://token.actions.githubusercontent.com","subject":"repo:contoso/orders:environment:production","audiences":["api://AzureADTokenExchange"]}'

az ad sp create --id "$APP_ID"
SP_ID=$(az ad sp show --id "$APP_ID" --query id -o tsv)

az role assignment create \\
  --assignee-object-id "$SP_ID" \\
  --assignee-principal-type ServicePrincipal \\
  --role "Contributor" \\
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-web-prod"`,
                },
                {
                  type: 'table',
                  head: ['Где деплой', 'Subject федерации (пример)', 'Риск'],
                  rows: [
                    ['Ветка main', 'repo:contoso/orders:ref:refs/heads/main', 'Коммит в main получает доступ к целевому окружению'],
                    ['GitHub Environment production', 'repo:contoso/orders:environment:production', 'Доступ только после правил защиты environment'],
                    ['Pull request', 'repo:contoso/orders:pull_request', 'PR из форков; не давайте production-роль'],
                    ['Тег релиза', 'repo:contoso/orders:ref:refs/tags/v*', 'Доступ к тому, кто может создать тег'],
                    ['Azure DevOps', 'sc://<org>/<project>/<service-connection>', 'Привязка к service connection'],
                  ],
                  caption: 'Subject федерации определяет, какие пайплайны могут получить токен.',
                },
                {
                  type: 'note',
                  text: 'Не используйте `repo:contoso/orders:*` или `pull_request` для production-федерации: это открывает доступ слишком широкому кругу событий. В GitHub включите правила защиты environment (required reviewers, deployment branches) и не разрешайте self-hosted runner без контроля: на self-hosted runner секреты и токены доступны процессам хоста. Contributor на resource group — практичный минимум для деплоя, но для более строгого сценария сделайте custom role с только нужными действиями. Client secret при OIDC не нужен: если вы всё ещё создаёте его, вы не используете преимущества федерации.',
                },
              ],
            },
            {
              id: 'azure-l18-s2',
              title: 'Пайплайн Bicep: what-if, approvals и управляемый деплой',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Хороший инфраструктурный пайплайн разделяет проверку и применение. В pull request запускаются сборка приложения, линтеры, `bicep build` и `what-if`; результат what-if публикуется в PR, чтобы ревьюер видел реальные изменения. После merge в main тот же шаблон разворачивается в staging, проходят smoke-тесты, затем требуется подтверждение через GitHub Environment или Azure DevOps approval gate, и только потом выполняется production-деплой. Все шаги аутентифицируются через OIDC и работают с минимальными ролями. Пайплайн должен быть идемпотентным и сериализованным: `concurrency` в GitHub Actions не даёт двум деплоям одновременно менять инфраструктуру. Имя развёртывания делайте уникальным (например, с номером запуска), иначе ARM вернёт конфликт. Артефакт, который прошёл тесты, должен быть тем же, что разворачивается в prod: для Bicep это коммит и версия модулей, для приложения — неизменяемый образ или пакет.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions: what-if и деплой Bicep в production через environment с подтверждением.',
                  code: `name: infra-prod

on:
  push:
    branches: [main]
    paths:
      - 'infra/**'

permissions:
  id-token: write
  contents: read

concurrency:
  group: infra-prod
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - name: Preview changes
        run: |
          az deployment group what-if \\
            --resource-group rg-web-prod \\
            --template-file infra/main.bicep \\
            --parameters env=prod
      - name: Deploy
        run: |
          az deployment group create \\
            --resource-group rg-web-prod \\
            --name "deploy-\${GITHUB_RUN_ID}" \\
            --template-file infra/main.bicep \\
            --parameters env=prod`,
                },
                {
                  type: 'table',
                  head: ['Этап', 'Что запускается', 'Критерий прохождения'],
                  rows: [
                    ['PR', 'Build, unit-тесты, bicep build, what-if', 'Ревью и зелёные проверки'],
                    ['Merge в main', 'Сборка артефакта, деплой в staging', 'Успешный деплой и smoke-тесты'],
                    ['Одобрение', 'GitHub Environment / approval gate', 'Назначенный ревьюер подтвердил'],
                    ['Production', 'Деплой из того же коммита/артефакта', 'Health checks, метрики, отсутствие ошибок'],
                    ['После деплоя', 'Синтетические проверки, мониторинг', 'SLO в норме; иначе откат'],
                  ],
                  caption: 'Этапы и gates инфраструктурного пайплайна.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Локальный эквивалент проверки и деплоя (используйте перед PR).',
                  code: `az bicep build --file infra/main.bicep
az bicep lint --file infra/main.bicep
az deployment group what-if \\
  --resource-group rg-web-prod \\
  --template-file infra/main.bicep \\
  --parameters env=prod
az deployment group create \\
  --resource-group rg-web-prod \\
  --name "local-$(date +%s)" \\
  --template-file infra/main.bicep \\
  --parameters env=prod`,
                },
                {
                  type: 'note',
                  text: 'Не давайте пайплайну роль Owner на подписку «чтобы всё работало». Если пайплайну нужно назначать роли другим identity, это отдельный привилегированный процесс с ручным подтверждением; обычный деплой должен обходиться Contributor на resource group и заранее выданными ролями. В примере environment approval стоит перед what-if; в реальном пайплайне лучше вынести what-if в отдельный job без environment, а approval — только на apply. И не печатайте выходные параметры шаблона с секретами в логи.',
                },
              ],
            },
            {
              id: 'azure-l18-s3',
              title: 'Terraform и контейнеры в CI/CD',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Terraform-пайплайн строится вокруг сохранённого плана. В job plan выполняются fmt, init, validate и `terraform plan -out=tfplan`; план сохраняется как артефакт. В job apply после ручного подтверждения скачивается тот же план и выполняется `terraform apply tfplan`. Важно, чтобы apply использовал тот же commit, backend и версии провайдеров, иначе план может не подойти. Аутентификация — через OIDC и переменные ARM_USE_OIDC, ARM_CLIENT_ID, ARM_TENANT_ID, ARM_SUBSCRIPTION_ID; state — в Azure Storage с блокировкой. Дрейф проверяйте по расписанию отдельным job с `terraform plan -detailed-exitcode`: код выхода 2 означает расхождения. Для контейнеров цепочка обычно такая: сборка образа → сканирование уязвимостей → публикация в ACR с неизменяемым тегом или digest → обновление Container Apps, App Service или AKS. Не используйте тег latest в production. Пайплайн должен иметь право только на push в конкретный репозиторий ACR и обновление конкретного приложения; административные права на реестр ему не нужны.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Terraform: plan без подтверждения, apply после approval.',
                  code: `name: terraform-prod

on:
  push:
    branches: [main]
    paths: ['infra/terraform/**']

permissions:
  id-token: write
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: infra/terraform
    env:
      ARM_USE_OIDC: true
      ARM_CLIENT_ID: \${{ vars.AZURE_CLIENT_ID }}
      ARM_TENANT_ID: \${{ vars.AZURE_TENANT_ID }}
      ARM_SUBSCRIPTION_ID: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      TF_IN_AUTOMATION: true
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.9.8
      - run: terraform fmt -check -recursive
      - run: terraform init
      - run: terraform validate
      - run: terraform plan -out=tfplan
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/terraform/tfplan

  apply:
    needs: plan
    runs-on: ubuntu-latest
    environment: production
    defaults:
      run:
        working-directory: infra/terraform
    env:
      ARM_USE_OIDC: true
      ARM_CLIENT_ID: \${{ vars.AZURE_CLIENT_ID }}
      ARM_TENANT_ID: \${{ vars.AZURE_TENANT_ID }}
      ARM_SUBSCRIPTION_ID: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      TF_IN_AUTOMATION: true
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.9.8
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra/terraform
      - run: terraform init
      - run: terraform apply tfplan`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сборка образа в ACR и обновление Container App на конкретный тег коммита.',
                  code: `az acr build \\
  --registry acrordersprod \\
  --image "orders:$GITHUB_SHA" \\
  --file Dockerfile .

az containerapp update \\
  --name ca-orders \\
  --resource-group rg-web-prod \\
  --image "acrordersprod.azurecr.io/orders:$GITHUB_SHA"`,
                },
                {
                  type: 'table',
                  head: ['Риск', 'Мера'],
                  rows: [
                    ['Изменяемый тег latest', 'Тег по git SHA или digest; запрет latest в prod'],
                    ['Уязвимый базовый образ', 'Сканирование в CI и в ACR, регулярная пересборка'],
                    ['Секреты в логах сборки', 'Маскирование, OIDC, не печатать env и вывод команд'],
                    ['Подменa артефакта', 'Подпись образа (cosign/Notary), SBOM, проверка digest'],
                    ['Слишком широкие права пайплайна', 'Отдельные identity для plan и apply, scope на RG'],
                    ['Дрейф инфраструктуры', 'Периодический terraform plan -detailed-exitcode и алерты'],
                  ],
                  caption: 'Риски supply chain и меры защиты в CI/CD.',
                },
                {
                  type: 'note',
                  text: 'Terraform plan может содержать секреты в открытом виде (например, значения переменных). Не публикуйте сырой plan в артефактах с широким доступом и не печатайте его в логи PR. Артефакт плана должен быть доступен только apply-job. Для sensitive-переменных используйте защищённые хранилища CI и Key Vault, а не обычные repo variables. И помните: план, созданный до изменения кода, может не соответствовать текущему состоянию — применяйте только тот план, который прошёл ревью, и пересоздавайте его после изменений.',
                },
              ],
            },
            {
              id: 'azure-l18-s4',
              title: 'Стратегии выпуска, откаты и миграции БД',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Инфраструктурный деплой и выпуск приложения — разные процессы. Для приложений используют blue-green (две среды, переключение трафика после проверки), canary (небольшая доля трафика на новую версию с постепенным увеличением), rolling update (постепенная замена экземпляров) и feature flags (выпуск кода без включения функции). В Azure blue-green реализуется слотами App Service, canary — весами ревизий Container Apps или маршрутизацией Application Gateway/Front Door, rolling — обновлением AKS или VMSS. Базы данных сложнее: схема и код должны быть обратно совместимы. Используйте expand-contract: сначала добавить новые колонки/таблицы, выпустить код, который пишет в оба формата, затем мигрировать данные и удалить старое только после того, как старая версия приложения перестанет работать. Откат приложения не откатывает БД, поэтому миграции должны быть безопасными в обе стороны на время выпуска. Перед переключением трафика запускайте smoke-тесты и проверяйте health checks; после — наблюдайте метрики и логи. Rollback должен быть автоматизирован: обратный swap слота, возврат веса ревизий, redeploy предыдущего digest.',
                },
                {
                  type: 'table',
                  head: ['Стратегия', 'Плюсы', 'Минусы', 'Инструмент Azure'],
                  rows: [
                    ['Blue-green', 'Быстрый откат, полная проверка перед переключением', 'Двойная ёмкость, сложность с состоянием', 'App Service slots, две среды'],
                    ['Canary', 'Раннее обнаружение проблем на малой доле трафика', 'Нужна маршрутизация по весам и наблюдаемость', 'Container Apps revisions, Front Door/App Gateway'],
                    ['Rolling', 'Не нужна двойная ёмкость', 'Откат медленнее, смешение версий', 'AKS rolling update, VMSS'],
                    ['Feature flags', 'Выпуск отделён от включения', 'Технический долг и сложность конфигурации', 'Конфигурация/фичефлаги, App Configuration'],
                    ['Expand-contract', 'Безопасные изменения схемы', 'Несколько релизов, больше работы', 'Миграции БД + версионирование API'],
                  ],
                  caption: 'Стратегии выпуска и их применимость.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Канареечный выпуск Container Apps и быстрый откат через веса ревизий.',
                  code: `# 10% трафика — на новую ревизию, 90% — на стабильную
az containerapp ingress traffic set \\
  --name ca-orders \\
  --resource-group rg-web-prod \\
  --revision-weight ca-orders--v2=10 ca-orders--v1=90

# После проверки переводим 100% на новую ревизию
az containerapp ingress traffic set \\
  --name ca-orders \\
  --resource-group rg-web-prod \\
  --revision-weight ca-orders--v2=100

# Откат — вернуть вес на предыдущую ревизию
az containerapp ingress traffic set \\
  --name ca-orders \\
  --resource-group rg-web-prod \\
  --revision-weight ca-orders--v1=100`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Blue-green в App Service: проверка слота и обратный swap.',
                  code: `az webapp deployment slot swap \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --slot staging \\
  --target-slot production \\
  --action swap

# Если после swap обнаружена проблема — вернуть предыдущую версию
az webapp deployment slot swap \\
  --name app-web-prod \\
  --resource-group rg-web-prod \\
  --slot staging \\
  --target-slot production \\
  --action swap`,
                },
                {
                  type: 'note',
                  text: 'Не делайте миграции БД и выпуск приложения одной необратимой операцией. Сначала убедитесь, что новая схема совместима со старой версией, затем выпускайте код, затем удаляйте старое. Для rollback проверьте, что предыдущий артефакт доступен и совместим с текущей схемой. И не откатывайтесь вслепую по одному алерту: отделите проблему приложения от проблемы инфраструктуры, иначе можно ухудшить ситуацию.',
                },
              ],
            },
            {
              id: 'azure-l18-s5',
              title: 'Проверка: порядок этапов CI/CD',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы безопасного пайплайна для Bicep и приложения в правильном порядке.',
                items: [
                  'Собрать приложение и прогнать unit-тесты, выполнить bicep build и линтеры',
                  'Открыть pull request и запустить what-if для инфраструктуры',
                  'Получить ревью и смёржить изменения в main',
                  'Развернуть в staging через OIDC и прогнать smoke-тесты',
                  'Запросить подтверждение через защищённый environment',
                  'Применить изменения в production из того же коммита и артефакта',
                  'Проверить health checks, метрики и логи; при необходимости откатить',
                ],
                correct: [
                  'Собрать приложение и прогнать unit-тесты, выполнить bicep build и линтеры',
                  'Открыть pull request и запустить what-if для инфраструктуры',
                  'Получить ревью и смёржить изменения в main',
                  'Развернуть в staging через OIDC и прогнать smoke-тесты',
                  'Запросить подтверждение через защищённый environment',
                  'Применить изменения в production из того же коммита и артефакта',
                  'Проверить health checks, метрики и логи; при необходимости откатить',
                ],
                explanation:
                  'Сначала проверки и what-if в PR, затем ревью и merge. После merge — staging и smoke-тесты, чтобы убедиться в работоспособности до production. Production-деплой требует подтверждения через environment с защитными правилами; применяется тот же коммит и артефакт, которые прошли проверки. После деплоя обязательны health checks, метрики и логи, а rollback должен быть готовым действием, а не импровизацией. Ошибка — применять изменения в production напрямую из PR или использовать разные артефакты для staging и production: тогда проверка ничего не гарантирует.',
              },
            },
          ],
        },
        {
          id: 'azure-l19',
          title: 'Мониторинг, надёжность и оптимизация затрат',
          minutes: 34,
          steps: [
            {
              id: 'azure-l19-s1',
              title: 'Azure Monitor: метрики, логи, Activity Log и Application Insights',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Azure Monitor — единая платформа наблюдаемости Azure. Она собирает три основных типа данных. Метрики (metrics) — числовые значения временных рядов: CPU, число запросов, длина очереди, задержка; они дешёвые, почти реального времени и хранятся платформой ограниченное время (обычно 93 дня). Журналы (logs) — структурированные записи из ресурсов и приложений; для них нужен Log Analytics workspace, куда данные попадают через диагностические настройки (diagnostic settings) или агент Azure Monitor. Activity Log — журнал операций control plane в подписке: кто создал, изменил или удалил ресурс; он хранится в платформе 90 дней, но для долгосрочного аудита его нужно экспортировать в Log Analytics, Storage или Event Hubs. Application Insights собирает телеметрию приложения: запросы, зависимости, исключения, трассировки, пользовательские события; в workspace-based режиме данные лежат в том же Log Analytics workspace и запрашиваются через KQL. Для ВМ и контейнеров используйте VM Insights и Container Insights, а для централизованной конфигурации сбора — data collection rules. Наблюдаемость стоит денег: объём ingestion и retention — основные статьи счёта, поэтому собирайте то, что используете для алертов, SLO и разбора инцидентов.',
                },
                {
                  type: 'mermaid',
                  code: `flowchart LR
  R["Azure resources"] -->|"platform metrics"| M["Azure Monitor metrics"]
  R -->|"diagnostic settings"| LA["Log Analytics workspace"]
  APP["Application Insights SDK"] --> LA
  AL["Activity Log"] -->|"export"| LA
  M --> A["Alert rules"]
  LA --> A
  A --> AG["Action group"]
  AG --> N["Email / SMS / webhook / Function"]
  LA --> WB["Workbooks и дашборды"]
  M --> WB`,
                  caption: 'Поток телеметрии Azure Monitor: ресурсы и приложения → метрики и Log Analytics → алерты, дашборды и действия.',
                },
                {
                  type: 'table',
                  head: ['Тип данных', 'Источник', 'Хранение', 'Для чего'],
                  rows: [
                    ['Метрики', 'Платформа Azure, агент, SDK', 'Обычно 93 дня в платформе', 'Алерты, дашборды, автоскейлинг'],
                    ['Журналы ресурсов', 'Diagnostic settings ресурса', 'По retention workspace', 'Разбор инцидентов, аудит, KQL'],
                    ['Activity Log', 'Control plane подписки', '90 дней в платформе', 'Кто изменил ресурс, ошибки развёртывания'],
                    ['Application Insights', 'SDK приложения / автоинструментация', 'В workspace', 'Запросы, зависимости, исключения, пользовательские события'],
                    ['VM/Container Insights', 'Azure Monitor Agent', 'В workspace', 'Загрузка, процессы, контейнеры, узлы'],
                  ],
                  caption: 'Типы данных Azure Monitor.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Отправка журналов и метрик веб-приложения в Log Analytics.',
                  code: `az monitor diagnostic-settings create \\
  --name diag-to-law \\
  --resource "/subscriptions/<sub-id>/resourceGroups/rg-web-prod/providers/Microsoft.Web/sites/app-web-prod" \\
  --workspace "/subscriptions/<sub-id>/resourceGroups/rg-observability/providers/Microsoft.OperationalInsights/workspaces/law-prod" \\
  --logs '[{"categoryGroup":"allLogs","enabled":true}]' \\
  --metrics '[{"category":"AllMetrics","enabled":true}]'`,
                },
                {
                  type: 'note',
                  text: 'Диагностические настройки не включаются автоматически: без них журналы ресурса остаются только в самом ресурсе (и часто недоступны для запросов). Включайте их через IaC и проверяйте, что категории действительно существуют у ресурса. Не отправляйте всё подряд: audit-логи, ошибки и ключевые бизнес-события нужны всегда, а отладочные журналы — только на время. Application Insights sampling снижает объём, но может скрыть редкие ошибки: настраивайте его осознанно.',
                },
              ],
            },
            {
              id: 'azure-l19-s2',
              title: 'Log Analytics и KQL: запросы для продакшена',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Kusto Query Language (KQL) — язык запросов Log Analytics. Он читает данные и не изменяет их: запрос начинается с таблицы, а операции соединяются конвейером `|`. Типичные операторы: `where` (фильтр), `project` (выбрать колонки), `extend` (вычислить новые), `summarize` (агрегация), `bin` (группировка времени), `join`, `union`, `mv-expand`, `parse`, `top`, `take`, `arg_max`. Временные фильтры пишите первыми: `TimeGenerated > ago(1h)` уменьшает объём обработки. KQL чувствителен к регистру в именах таблиц и колонок; строковые сравнения по умолчанию регистронезависимы, но лучше не полагаться на это. Таблицы Application Insights (AppRequests, AppDependencies, AppExceptions, AppTraces), Container Apps (ContainerAppConsoleLogs, ContainerAppSystemLogs), AKS (KubePodInventory, ContainerLog), Activity Log (AzureActivity) имеют разную схему, и её нужно проверять в портале. Для повторяющихся запросов создавайте функции и query packs. Дорогие операции — `search` по большим таблицам, join без фильтра по времени, разворачивание больших массивов; ограничивайте время и колонки. Алерты на основе журналов должны быть устойчивыми: учитывайте задержку ingestion и не используйте слишком короткие окна.',
                },
                {
                  type: 'table',
                  head: ['Оператор', 'Назначение', 'Пример'],
                  rows: [
                    ['where', 'Фильтрация строк', '`where Success == false`'],
                    ['project', 'Выбор и переименование колонок', '`project TimeGenerated, Name, DurationMs`'],
                    ['extend', 'Вычисляемая колонка', '`extend DurationSec = DurationMs / 1000`'],
                    ['summarize', 'Агрегация с группировкой', '`summarize count() by Name`'],
                    ['bin', 'Окна времени', '`summarize count() by bin(TimeGenerated, 5m)`'],
                    ['join', 'Соединение таблиц', '`join kind=leftouter`'],
                    ['arg_max', 'Последняя запись по ключу', '`summarize arg_max(TimeGenerated, *) by Computer`'],
                    ['mv-expand', 'Разворачивание массивов', '`mv-expand item = Items`'],
                    ['top / take', 'Ограничение результата', '`top 10 by DurationMs desc`'],
                  ],
                  caption: 'Основные операторы KQL.',
                },
                {
                  type: 'code',
                  lang: 'kusto',
                  caption: 'Запросы для веб-приложения: задержка, ошибки и медленные запросы.',
                  code: `// Запросы и ошибки приложения по 5-минутным окнам
AppRequests
| where TimeGenerated > ago(1h)
| summarize Requests = count(), Failures = countif(Success == false), P95 = percentile(DurationMs, 95) by bin(TimeGenerated, 5m), Name
| order by TimeGenerated desc

// 10 самых медленных запросов за сутки
AppRequests
| where TimeGenerated > ago(24h)
| top 10 by DurationMs desc
| project TimeGenerated, Name, DurationMs, ResultCode, OperationId

// ВМ, которые давно не присылают heartbeat
Heartbeat
| where TimeGenerated > ago(30m)
| summarize LastSeen = max(TimeGenerated) by Computer
| where LastSeen < ago(10m)`,
                },
                {
                  type: 'code',
                  lang: 'kusto',
                  caption: 'Неуспешные операции control plane за сутки.',
                  code: `AzureActivity
| where TimeGenerated > ago(24h)
| where ActivityStatusValue in ("Failed", "Failure")
| project TimeGenerated, OperationNameValue, ActivityStatusValue, Caller, ResourceGroup, ResourceId
| order by TimeGenerated desc`,
                },
                {
                  type: 'note',
                  text: 'KQL-запрос в алерте выполняется с той же стоимостью, что и обычный запрос к Log Analytics, а частые алерты по большим таблицам могут заметно влиять на счёт. Используйте `where TimeGenerated > ago(...)` первым, выбирайте только нужные колонки и не делайте алерт на каждую строку. Если запрос используется в дашборде и алерте, сохраните его как функцию, чтобы не расходились версии. И помните: отсутствие данных не равно «всё хорошо» — настройте алерт на отсутствие heartbeat, если ресурс должен быть онлайн.',
                },
              ],
            },
            {
              id: 'azure-l19-s3',
              title: 'Алерты, Action Groups и SLO: сигналы, которые будят людей',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Алерт должен отвечать на вопрос «пользователям плохо?», а не «CPU высокий?». Различайте симптомы (рост ошибок, задержка, недоступность, падение пропускной способности) и причины (CPU, память, диск). Алерты на причины полезны для ёмкостного планирования, но будить инженера ночью должны симптомы. В Azure Monitor есть метрические алерты (порог или динамический порог), алерты по журналам (KQL), алерты Activity Log (например, удаление ресурса или сбой развёртывания), Smart Detection и availability-тесты Application Insights. Action Group определяет, куда отправить уведомление: email, SMS, голос, push, webhook, Logic App, Azure Function, Event Hubs, ITSM. Настройте подавление и группировку, чтобы шторм алертов не парализовал команду. Алерт должен содержать ссылку на runbook, severity, владельца и инструкцию первой проверки. SLO (Service Level Objective) задаёт целевой уровень, например 99,9% успешных запросов; error budget — допустимая доля ошибок за период. При 99,9% месячного SLO бюджет — около 43 минут простоя в месяц. Сжигание бюджета — повод остановить рискованные изменения, а не ждать конца месяца.',
                },
                {
                  type: 'table',
                  head: ['Тип алерта', 'Источник', 'Когда использовать'],
                  rows: [
                    ['Metric alert', 'Платформенные метрики', 'CPU, память, длина очереди, число ошибок'],
                    ['Log search alert', 'Log Analytics / KQL', 'Сложные условия, ошибки в логах, отсутствие событий'],
                    ['Activity Log alert', 'Activity Log', 'Удаление ресурса, изменение политики, сбой деплоя'],
                    ['Smart Detection', 'Application Insights', 'Аномалии в поведении приложения'],
                    ['Availability test', 'URL-пинги из регионов', 'Доступность публичного endpoint'],
                    ['Prometheus alerts', 'Managed Prometheus (AKS/Container Apps)', 'Метрики Kubernetes и приложений'],
                  ],
                  caption: 'Типы алертов Azure Monitor.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Action group и метрический алерт на ошибки 5xx у веб-приложения.',
                  code: `az monitor action-group create \\
  --name ag-oncall \\
  --resource-group rg-observability \\
  --short-name oncall \\
  --action email oncall-email oncall@contoso.com

az monitor metrics alert create \\
  --name alert-app-5xx \\
  --resource-group rg-web-prod \\
  --scopes "/subscriptions/<sub-id>/resourceGroups/rg-web-prod/providers/Microsoft.Web/sites/app-web-prod" \\
  --condition "total Http5xx > 20" \\
  --window-size 5m \\
  --evaluation-frequency 1m \\
  --severity 2 \\
  --action "/subscriptions/<sub-id>/resourceGroups/rg-observability/providers/microsoft.insights/actionGroups/ag-oncall" \\
  --description "Рост ошибок 5xx у веб-приложения"`,
                },
                {
                  type: 'list',
                  items: [
                    'Severity 0–4: 0 — критично, будить; 3–4 — информационно. Не ставьте всем алертам severity 0, иначе команда перестанет на них реагировать.',
                    'Указывайте окно и частоту оценки: слишком короткое окно даёт шум, слишком длинное — позднюю реакцию. Для 5xx часто подходит окно 5 минут и частота 1 минута.',
                    'Проверяйте алерты на реальных инцидентах и после изменения архитектуры; алерт, который никогда не срабатывал, может быть настроен неверно.',
                    'Для бизнес-критичных сценариев используйте несколько каналов (email + webhook в on-call), но избегайте дублирования уведомлений без группировки.',
                    'Связывайте алерты с SLO и error budget: если бюджет уже исчерпан, приоритет — стабилизация, а не новые фичи.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка — алерт на CPU > 80% без привязки к задержке. Высокий CPU может быть нормальным для пакетной обработки, а низкий CPU — при деградации из-за блокировок. Начинайте с пользовательских метрик и симптомов: ошибки, задержка, доступность, потеря сообщений. Алерты на насыщение ресурсов (CPU, память, диск) используйте как ранние предупреждения с более низкой severity. И настройте автоматическое закрытие алертов (auto-resolve), чтобы команда не разбирала уже восстановившиеся инциденты.',
                },
              ],
            },
            {
              id: 'azure-l19-s4',
              title: 'Надёжность, восстановление после аварий и оптимизация затрат',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Надёжность — это не отсутствие отказов, а способность восстанавливаться и сохранять обещанный уровень сервиса. Начните с инвентаризации: какие компоненты критичны, какой RTO (допустимое время восстановления) и RPO (допустимая потеря данных), какие зависимости и SLA у каждого сервиса. Отказоустойчивость строится слоями: зоны доступности для защиты от отказа дата-центра, второй регион для защиты от потери региона, резервные копии и проверенное восстановление для защиты от ошибок и атак. Типовые DR-стратегии: backup and restore (дёшево, долгое восстановление), pilot light (минимальная копия в другом регионе), warm standby (масштабируемая копия с синхронизацией), active-active (работа в нескольких регионах). Выбор — компромисс между стоимостью и RTO/RPO. Обязательно тестируйте восстановление и переключение: Azure Site Recovery, Backup, geo-replicated storage и failover groups не дают гарантии, пока вы не провели учение. Для повышения устойчивости приложений используйте retry с backoff, circuit breaker, очереди для сглаживания нагрузки, graceful degradation и health checks. Azure Well-Architected Framework описывает пять столпов: Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency; используйте его как чек-лист для ревью архитектуры.',
                },
                {
                  type: 'table',
                  head: ['Стратегия DR', 'RTO', 'RPO', 'Стоимость', 'Когда'],
                  rows: [
                    ['Backup and restore', 'Часы-дни', 'Часы', 'Низкая', 'Некритичные системы, допустим длительный простой'],
                    ['Pilot light', 'Десятки минут-часы', 'Минуты', 'Средняя', 'Критичные системы с ограниченным бюджетом'],
                    ['Warm standby', 'Минуты', 'Секунды-минуты', 'Высокая', 'Production с жёстким RTO'],
                    ['Active-active', 'Почти нулевой', 'Зависит от репликации', 'Очень высокая', 'Глобальные системы с высокими требованиями'],
                    ['Zone redundancy', 'Секунды-минуты (внутри региона)', '0 внутри региона', 'Средняя', 'Защита от отказа зоны, не от региона'],
                  ],
                  caption: 'Стратегии восстановления и их характеристики.',
                },
                {
                  type: 'table',
                  head: ['Рычаг экономии', 'Что даёт', 'Когда применим', 'Риск'],
                  rows: [
                    ['Right-sizing', 'Меньше CPU/памяти — меньше счёт', 'Стабильно низкая загрузка без пиков', 'Деградация при пике'],
                    ['Autoscale', 'Ёмкость по нагрузке', 'Переменная нагрузка', 'Слишком агрессивные правила'],
                    ['Reservations / Savings Plans', 'Скидка за обязательство', 'Стабильная нагрузка на 1–3 года', 'Переплата при изменении профиля'],
                    ['Azure Hybrid Benefit', 'Экономия на лицензиях Windows/SQL', 'Есть подходящие лицензии', 'Сложность учёта лицензий'],
                    ['Spot', 'Существенная скидка', 'Stateless, пакетные, допускающие вытеснение', 'Прерывание, потеря состояния'],
                    ['Storage lifecycle', 'Дешёвое хранение редко читаемых данных', 'Логи, бэкапы, архивы', 'Плата за раннее удаление и rehydrate'],
                    ['Retention логов', 'Меньше хранения и ingestion', 'Отладочные и шумные логи', 'Потеря данных для расследований'],
                    ['Удаление «сирот»', 'Убирает прямые утечки', 'Отсоединённые диски, старые IP, снимки', 'Удалить нужное без проверки'],
                  ],
                  caption: 'Инструменты оптимизации затрат и их ограничения.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Рекомендации Azure Advisor по стоимости и проверка бюджетов.',
                  code: `az advisor recommendation list \\
  --category Cost \\
  --query "[].{impact:impact, problem:shortDescription.problem, solution:shortDescription.solution}" \\
  -o table

az consumption budget list --query "[].{name:name, amount:amount, current:currentSpend.amount}" -o table`,
                },
                {
                  type: 'note',
                  text: 'Экономия не должна покупаться ценой надёжности. Отключение резервных копий, переход критичной БД на Spot, удаление geo-реплики или снижение retention логов могут сэкономить сейчас, но увеличить стоимость инцидента и потери данных. Для каждого решения фиксируйте trade-off и владельца. И помните: самый дорогой ресурс — неиспользуемый; регулярно проверяйте отчёты Cost Management и Advisor, но не удаляйте ресурсы без подтверждения владельца.',
                },
              ],
            },
            {
              id: 'azure-l19-s5',
              title: 'Проверка: надёжность и оптимизация затрат',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Выберите практики, которые улучшают надёжность и/или снижают стоимость без неоправданного риска (возможно несколько правильных ответов).',
                options: [
                  { id: 'a', text: 'Настроить бюджет с уведомлением на прогнозируемый 100% расходов в дополнение к фактическому порогу' },
                  { id: 'b', text: 'Для критичной БД включить zone redundancy и geo-redundant backup, а восстановление регулярно тестировать' },
                  { id: 'c', text: 'Использовать Spot-инстансы для stateless-обработчиков с чекпоинтами и повторной обработкой' },
                  { id: 'd', text: 'Зарезервировать все ВМ на три года вперёд без анализа профиля потребления' },
                  { id: 'e', text: 'Ограничиться алертами на CPU, потому что он всегда коррелирует с качеством сервиса' },
                  { id: 'f', text: 'Хранить все отладочные логи 90 дней в Hot без анализа необходимости' },
                  { id: 'g', text: 'Регулярно просматривать рекомендации Azure Advisor и удалять неиспользуемые диски и Public IP после проверки' },
                  { id: 'h', text: 'Снизить размер ВМ, если загрузка стабильно низкая и нет периодических пиков' },
                ],
                correct: ['a', 'b', 'c', 'g', 'h'],
                explanation:
                  'Прогнозный бюджет даёт раннее предупреждение, пока перерасход ещё можно предотвратить. Zone redundancy защищает от отказа зоны, geo-redundant backup — от потери региона и ошибок данных; без тестирования восстановления это лишь предположение. Spot подходит для stateless-нагрузок, которые переживают вытеснение. Advisor и удаление «сирот» устраняют прямые утечки. Right-sizing по фактической нагрузке снижает счёт. Долгосрочное резервирование без анализа профиля может привести к переплате при изменении архитектуры. CPU не является достаточной метрикой качества: алерты должны отражать симптомы для пользователя. Хранение всех отладочных логов в Hot без необходимости увеличивает стоимость без пользы.',
              },
            },
          ],
        },
      ],
    },
  ],
};
