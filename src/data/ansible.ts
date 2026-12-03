import type { Course } from './types';

export const ansibleBasicsCourse: Course = {
  slug: 'ansible-basics',
  title: 'Ansible: конфигурация и автоматизация',
  subtitle: 'Inventory, playbooks, роли, Jinja2, vault, collections и molecule',
  description:
    'Ansible — де-факто стандарт configuration management без агентов: только SSH и Python на целевых хостах. Курс объясняет, как описывать состояние серверов в playbooks и ролях: inventory (INI/YAML), ad-hoc команды, модули и handlers, идемпотентность, переменные и приоритеты, Jinja2-шаблоны, ansible-vault, collections и ansible-galaxy, strategies и delegate_to, тестирование через molecule и ansible-lint. Практикум — полный сценарий: nginx + БД + деплой приложения.',
  level: 'Средний',
  tags: ['Ansible', 'DevOps', 'Configuration Management', 'IaC'],
  accent: '#EE0000',
  icon: 'ansible',
  outcomes: [
    'Объяснять, чем Ansible отличается от Chef/Puppet и почему он agentless',
    'Писать inventory (INI/YAML) и группировать хосты',
    'Писать playbooks: tasks, handlers, notify, идемпотентность',
    'Использовать переменные, register, when, циклы',
    'Создавать роли по стандартной структуре и переиспользовать их',
    'Писать Jinja2-шаблоны и управлять файлами (template, copy, file)',
    'Понимать приоритет переменных и шифровать секреты через ansible-vault',
    'Подключать collections и ставить их через ansible-galaxy',
    'Использовать strategies, delegate_to, serial, run_once',
    'Тестировать роли через molecule и ansible-lint',
  ],
  requirements: [
    'Уверенная работа в Linux и SSH (курс Linux)',
    'Базовое понимание YAML',
    'Несколько VM или Docker-контейнеров для практики (опционально)',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Основы
    // ─────────────────────────────────────────────
    {
      id: 'ans-m1',
      title: 'Основы Ansible',
      lessons: [
        {
          id: 'ans-l1',
          title: 'Что такое Ansible и зачем он нужен',
          minutes: 20,
          steps: [
            {
              id: 'ans-l1-s1',
              title: 'Agentless и push-модель',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ansible — система управления конфигурациями (configuration management). Ключевое отличие от Chef, Puppet, SaltStack: **agentless** — на целевых хостах не нужно устанавливать агент. Только SSH и Python (обычно уже есть). Это резко снижает порог входа: не надо «сначала настроить агент, чтобы он настроил остальное».',
                },
                {
                  type: 'mermaid',
                  caption: 'Push-модель: control node → managed hosts через SSH',
                  code: 'graph LR\n  Control["Control node<br/>(ansible-playbook)"] -->|"SSH + Python"| H1["Managed host 1"]\n  Control -->|"SSH + Python"| H2["Managed host 2"]\n  Control -->|"SSH + Python"| H3["Managed host 3"]\n  Local["localhost<br/>(опционально)"] -.-> Control',
                },
                {
                  type: 'table',
                  caption: 'Ansible vs альтернативы',
                  head: ['Инструмент', 'Модель', 'Агент на хосте'],
                  rows: [
                    ['Ansible', 'Push (SSH)', 'Нет (agentless)'],
                    ['Chef', 'Pull (агент опрашивает сервер)', 'Да (chef-client)'],
                    ['Puppet', 'Pull (агент опрашивает сервер)', 'Да (puppet-agent)'],
                    ['SaltStack', 'И push, и pull', 'Опционально (salt-minion)'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Push-модель проще для аудита: «кто запустил, что изменилось, в какое время». Pull-модель удобна для сотен тысяч машин (агент сам приходит за конфигом), но Ansible тоже масштабируется через AWX/Tower и ansible-pull.',
                },
                {
                  type: 'p',
                  text: '**Что происходит при запуске.** `ansible-playbook` — обычный Python-процесс на control node (ноутбук, CI-раннер, jump host). Он разбирает YAML, строит список задач и для каждой пары «хост × задача» ставит работу воркерам; их число ограничено `forks` (по умолчанию 5). Воркер через connection-плагин открывает SSH-сессию, кладёт на хост крошечный Python-скрипт (AnsiballZ: zip с модулем и обвязкой), запускает его интерпретатором хоста и читает JSON из stdout. Ни демона, ни агентского порта, ни базы состояния на managed host нет: состояние — это сам хост плюс ваш репозиторий.',
                },
                {
                  type: 'table',
                  caption: 'Кто что выполняет',
                  head: ['Компонент', 'Где работает', 'Зачем нужен'],
                  rows: [
                    ['Control node', 'ваш ноутбук / CI', 'разбор playbook, рендер шаблонов, оркестрация, SSH-клиент'],
                    ['Connection plugin', 'control node', 'транспорт: ssh, paramiko, local, docker, winrm, network_cli'],
                    ['Module', 'временно на хосте', 'идемпотентное действие; Python-код, удаляется после выполнения'],
                    ['Inventory plugin', 'control node', 'превращает файл, каталог или API в хосты, группы и переменные'],
                    ['Strategy + TaskQueue', 'control node', 'порядок, параллельность, handlers, retries'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Agentless — это не «без требований», а «без постоянного агента». На хосте нужны sshd, Python 3 (либо PowerShell для Windows, CLI для сетевых устройств) и права на выполнение. Отсюда типичные границы: нет Python — задайте `ansible_python_interpreter`; закрыт SSH — получите `unreachable`; нужен офлайн-конвердж без control node — `ansible-pull` по cron.',
                },
              ],
            },
            {
              id: 'ans-l1-s2',
              title: 'Идемпотентность и декларативность',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ansible описывает **желаемое состояние**: «пакет nginx должен быть установлен», «файл /etc/nginx/nginx.conf должен содержать такой-то контент». Если состояние уже такое — задача вернёт `ok` и **ничего не сделает**. Если отличается — вернёт `changed` и приведёт к желаемому. Это и есть идемпотентность.',
                },
                {
                  type: 'mermaid',
                  caption: 'Идемпотентность: повторный запуск не меняет систему',
                  code: 'graph LR\n  R1["1-й запуск"] -->|"changed"| S["nginx установлен,<br/>конфиг на месте"]\n  R2["2-й запуск"] -->|"ok (без изменений)"| S\n  R3["3-й запуск"] -->|"ok"| S',
                },
                {
                  type: 'list',
                  items: [
                    'Модули Ansible спроектированы идемпотентно: `apt: name=nginx state=present` проверит, установлен ли пакет',
                    'Custom shell-скрипты — НЕ идемпотентны: `shell: apt install nginx` выполнится каждый раз',
                    'Правило: используйте модули, а не `shell`/`command`, где возможно',
                    'Если без shell не обойтись — добавляйте `creates:` или `changed_when:` для идемпотентности',
                  ],
                },
                {
                  type: 'note',
                  text: 'Идемпотентность — главное отличие Ansible от shell-скриптов. Скрипт «настроить сервер» при повторном запуске может что-то сломать. Playbook — нет: он приведёт систему к состоянию и остановится. На собеседовании: «чем Ansible лучше bash-скрипта?» — ответ про идемпотентность.',
                },
                {
                  type: 'p',
                  text: '**`changed`/`ok` — это данные для оркестратора, а не косметика вывода.** Модуль сам решает, изменил ли он систему, и возвращает `changed: true/false`. Ansible агрегирует: `changed` запускает handlers, влияет на `--check` и PLAY RECAP, попадает в CI-гейты вида «второй прогон обязан дать changed=0». Идемпотентность — свойство конкретного модуля: `apt state=present` проверяет пакет, `copy` сравнивает sha1, `template` — контрольную сумму отрендеренного файла, `service` — состояние процесса.',
                },
                {
                  type: 'code',
                  caption: 'Обёртки для случаев, где без command не обойтись',
                  lang: 'yaml',
                  code: '# read-only команда: не считаем changed\n- name: Узнать версию ядра\n  ansible.builtin.command: uname -r\n  register: kernel\n  changed_when: false\n\n# одноразовая инициализация: маркер вместо импровизации\n- name: Инициализировать кластер\n  ansible.builtin.command: /opt/app/init-cluster.sh\n  args:\n    creates: /var/lib/app/cluster.initialized\n\n# код возврата 2 — это штатный сценарий, а не падение\n- name: Проверить конфиг\n  ansible.builtin.command: /usr/sbin/nginx -t\n  register: nginx_test\n  changed_when: false\n  failed_when: nginx_test.rc not in [0, 1]',
                },
                {
                  type: 'table',
                  caption: 'Почему задача «всегда changed»',
                  head: ['Причина', 'Что происходит', 'Лечение'],
                  rows: [
                    ['`command`/`shell`/`raw`/`script`', 'Ansible не знает, было ли действие', '`creates`, `changed_when`, замена модулем'],
                    ['`state: restarted`', 'Перезапуск — всегда действие', '`state: started` + `notify`'],
                    ['`apt: update_cache: true`', 'Обновление индекса идёт каждый прогон', 'отдельная задача по расписанию'],
                    ['`template` с `ansible_date_time`', 'Содержимое меняется каждую секунду', 'убрать время из конфига'],
                    ['`creates` указывает не на тот файл', 'Маркер не находится, команда повторяется', 'сверить путь маркера'],
                    ['`lineinfile` с широким `regexp`', 'Совпадений несколько, правится последнее', 'якоря `^...$`, `firstmatch`, `replace`'],
                    ['`file: state=touch`', 'Обновляет mtime', '`state: file` или `creates`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Практическая проверка: запустите playbook дважды и сравните `changed`. Второй прогон должен дать `changed=0`, кроме намеренно действующих задач (restart, touch). В molecule это шаг `idempotence`. Быстрый аудит репозитория: `grep -rn \'shell:\\|command:\\|raw:\' roles/` — каждое вхождение либо получает `creates`/`changed_when`, либо заменяется модулем.',
                },
              ],
            },
            {
              id: 'ans-l1-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое идемпотентность в контексте Ansible?',
                options: [
                  { id: 'a', text: 'Задача выполняется быстрее при повторном запуске' },
                  { id: 'b', text: 'Повторный запуск не меняет систему, если она уже в желаемом состоянии' },
                  { id: 'c', text: 'Ansible не требует SSH' },
                  { id: 'd', text: 'Задачи выполняются параллельно' },
                ],
                correct: ['b'],
                explanation:
                  'Идемпотентность — «повторный запуск безопасен». Если nginx уже установлен и конфиг совпадает — задача вернёт `ok` и ничего не изменит. Shell-команды этим не обладают, поэтому в Ansible предпочитают модули, а не `shell`/`command`.',
              },
            },
            {
              id: 'ans-l1-s4',
              title: 'Проверь себя: agentless-модель',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения про agentless-модель Ansible верны? (выберите все подходящие)',
                options: [
                  { id: 'a', text: 'На managed hosts не нужно устанавливать отдельный daemon' },
                  { id: 'b', text: 'Ansible использует SSH для доставки модулей' },
                  { id: 'c', text: 'На managed hosts не нужен Python' },
                  { id: 'd', text: 'Первый запуск на новом хосте требует только SSH-доступа и Python' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Agentless = «без агента» (a), но не «без Python»: модули Ansible пишутся на Python и выполняются на целевых хостах, поэтому Python нужен (c — неверно). Доставка — через SSH (b). SSH+Python — минимальное требование для первого запуска (d).',
              },
            },
            {
              id: 'ans-l1-s5',
              title: 'Когда Ansible НЕ подходит',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ansible — универсальный, но не всегда лучший выбор. Senior DevOps знает границы и не тащит Ansible туда, где он не нужен. Несколько сценариев, где стоит подумать дважды.',
                },
                {
                  type: 'list',
                  items: [
                    'Управление облачной инфраструктурой (создание EC2, VPC) — лучше Terraform: у Ansible нет state и drift detection',
                    'Высокочастотные изменения (каждые несколько секунд) — push через SSH на 1000 хостов медленный',
                    'Pull-модель с автономной работой хостов — Puppet/Chef лучше',
                    'Windows без WinRM — Ansible умеет, но с ограничениями',
                    'Монорепозиторий с гигабайтами зависимостей — slow; лучше образы (Docker) + иммутабельная инфраструктура',
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: Ansible — для **конфигурации** существующих серверов (пакеты, файлы, сервисы), Terraform — для **создания** инфраструктуры (VPC, кластеры, БД). Docker/K8s — для **иммутабельных** деплоев. Комбинируйте, а не пытайтесь всё сделать одним инструментом.',
                },
                {
                  type: 'p',
                  text: '**Критерий выбора — характер изменения, а не популярность.** Ansible силён там, где есть долгоживущие хосты по SSH и нужно привести их конфигурацию к описанному состоянию: пакеты, файлы, сервисы, пользователи, cron. Он плохо подходит, когда изменения вообще не нужны (иммутабельные образы), когда нужен state и план изменений (облачные ресурсы), когда частота изменений сравнима с SSH-раундом или когда оркестрация уже есть в платформе.',
                },
                {
                  type: 'table',
                  caption: 'Задача → инструмент',
                  head: ['Задача', 'Инструмент', 'Почему'],
                  rows: [
                    ['Создать VPC, кластер, БД в облаке', 'Terraform / OpenTofu', 'state, plan, drift detection'],
                    ['Собрать неизменяемый образ', 'Docker build, Packer', 'версионирование, откат'],
                    ['Держать replicas и rolling update подов', 'Kubernetes', 'контроллеры, самовосстановление'],
                    ['Привести конфиги VM к эталону', 'Ansible', 'идемпотентность, роли, шаблоны'],
                    ['Хранить и ротировать секреты', 'Vault, SOPS, secret manager', 'аудит, ротация, доступ'],
                    ['Собрать артефакт и прогнать тесты', 'CI (GitHub Actions, GitLab CI)', 'триггеры, изоляция'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'ansible-pull: pull-режим для bootstrap',
                  lang: 'bash',
                  code: '# раз в 15 минут на хосте: забрать репозиторий и применить локально\n*/15 * * * * flock -n /var/lock/ansible-pull.lock \\\n  ansible-pull -U https://git.example.com/infra.git \\\n  -C main -i localhost, -c local /opt/infra/site.yml >> /var/log/ansible-pull.log 2>&1',
                },
                {
                  type: 'note',
                  text: 'Масштабирование: `forks`, `serial`, AWX/Controller (UI, REST API, RBAC, расписания, credentials, execution environments) и `ansible-navigator`. Но и Controller остаётся push-моделью — он оркестратор запусков, а не агент. Если нужна именно автономность хоста без control node — это `ansible-pull` или другой инструмент.',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l2',
          title: 'Inventory: хосты и группы',
          minutes: 25,
          steps: [
            {
              id: 'ans-l2-s1',
              title: 'INI-формат',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'ini',
                  caption: 'inventory.ini',
                  code: '# Отдельные хосты\nweb1.example.com\nweb2.example.com ansible_user=deploy ansible_port=2222\n\n# Группы\n[web]\nweb1.example.com\nweb2.example.com\n\n[db]\ndb1.example.com\n\n# Группа групп\n[production:children]\nweb\ndb\n\n# Переменные для всех в группе\n[web:vars]\nansible_user=deploy\nhttp_port=80',
                },
                {
                  type: 'list',
                  items: [
                    'Хост — конкретная машина: `web1.example.com` или `192.168.1.10`',
                    'Группа — `[web]`, `[db]`, `[production:children]`',
                    'Переменные хоста — на той же строке: `web2.example.com ansible_user=deploy`',
                    'Переменные группы — секция `[group:vars]`',
                    'Спецгруппы: `all` (все хосты), `ungrouped` (не в группах)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Inventory может быть динамическим: из AWS (aws_ec2), GCP (gcp_compute), Kubernetes — плагины сами находят хосты по тегам. Это стандарт в облаке. Статический INI — для маленьких фиксированных окружений.',
                },
                {
                  type: 'p',
                  text: '**Inventory — модель данных, а не список строк.** Inventory-плагин (ini, yaml, script, aws_ec2…) отдаёт Ansible словарь: хосты, их переменные, группы, вложенность и group vars. INI — лишь один формат: `[web:children]` создаёт иерархию, `[web:vars]` задаёт переменные группы, строка `host key=value` — переменные хоста. Из этой модели считаются паттерны (`web:&prod`, `!db`), `hostvars` и `groups` в шаблонах.',
                },
                {
                  type: 'code',
                  caption: 'inventory.ini: диапазоны, алиасы и параметры подключения',
                  lang: 'ini',
                  code: '# диапазон: web01..web20.example.com\n[web]\nweb[01:20].example.com\n\n# алиас: имя в Ansible ≠ DNS-имя\nweb-db ansible_host=10.0.5.11 ansible_user=deploy\n\n# параметры подключения конкретного хоста\nlegacy1.example.com ansible_python_interpreter=/usr/bin/python3.8\n\n[db]\ndb1.example.com\n\n[prod:children]\nweb\ndb\n\n[prod:vars]\nenv=production\nansible_ssh_common_args=\'-o ProxyJump=bastion.example.com\'',
                },
                {
                  type: 'table',
                  caption: 'Переменные подключения',
                  head: ['Переменная', 'Смысл'],
                  rows: [
                    ['`ansible_host`', 'адрес, к которому идёт SSH (если отличается от имени)'],
                    ['`ansible_port`', 'порт SSH'],
                    ['`ansible_user`', 'пользователь SSH'],
                    ['`ansible_connection`', 'плагин: ssh, local, docker, winrm'],
                    ['`ansible_python_interpreter`', 'путь к Python на хосте'],
                    ['`ansible_ssh_private_key_file`', 'приватный ключ'],
                    ['`ansible_become`, `ansible_become_user`', 'sudo и его пользователь'],
                    ['`ansible_ssh_common_args`', 'доп. опции ssh (ProxyJump, таймауты)'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверяйте модель, а не догадывайтесь: `ansible-inventory -i inventory.ini --graph --vars` покажет дерево групп с переменными, `--host web1` — эффективные переменные хоста. Группы `all` и `ungrouped` есть всегда; `localhost` доступен неявно с `ansible_connection=local`, даже если его нет в файле.',
                },
              ],
            },
            {
              id: 'ans-l2-s2',
              title: 'YAML-формат и проверка',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'inventory.yml',
                  code: 'all:\n  children:\n    web:\n      hosts:\n        web1.example.com:\n        web2.example.com:\n          ansible_user: deploy\n          ansible_port: 2222\n      vars:\n        http_port: 80\n    db:\n      hosts:\n        db1.example.com:\n    production:\n      children:\n        web:\n        db:',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверить inventory',
                  code: '# Список всех хостов\nansible-inventory -i inventory.ini --list\n\n# Граф групп\nansible-inventory -i inventory.ini --graph\n\n# Пинг всех хостов (проверка SSH и Python)\nansible all -i inventory.ini -m ping\n\n# ad-hoc: uptime\nansible web -i inventory.ini -m command -a "uptime"',
                },
                {
                  type: 'note',
                  text: '`ansible all -m ping` — первое, что нужно запустить на новом inventory. Если ping не проходит — проблема в SSH-ключах, `ansible_user`, или отсутствии Python на целевых хостах. Дальше идти нет смысла.',
                },
                {
                  type: 'p',
                  text: '**YAML-inventory и inventory-каталог.** YAML эквивалентен INI по возможностям, но лучше диффится и допускает вложенные структуры. Практичнее держать inventory каталогом: `inventory/production/hosts.ini` плюс `group_vars/` и `host_vars/` рядом — Ansible подхватит их автоматически, потому что ищет `group_vars` в родителе inventory-источника. Плагин выбирается по содержимому: файл с `plugin:` в корне — динамический, иначе yaml/ini.',
                },
                {
                  type: 'code',
                  caption: 'inventory/production/aws_ec2.yml',
                  lang: 'yaml',
                  code: 'plugin: amazon.aws.aws_ec2\nregions: [eu-central-1]\nfilters:\n  tag:Environment: production\n  instance-state-name: running\nkeyed_groups:\n  - key: tags.Role\n    prefix: role\n  - key: placement.availability_zone\nhostnames:\n  - private-dns-name\ncompose:\n  ansible_host: private_ip_address\ncache: true\ncache_plugin: jsonfile\ncache_timeout: 300',
                },
                {
                  type: 'table',
                  caption: 'Что смотреть в ansible-inventory',
                  head: ['Команда', 'Результат'],
                  rows: [
                    ['`--list`', 'полный JSON: хосты, группы, переменные'],
                    ['`--graph`', 'дерево групп и хостов'],
                    ['`--graph --vars`', 'дерево вместе с переменными'],
                    ['`--host <name>`', 'эффективные переменные одного хоста'],
                    ['`--yaml`', 'тот же вывод в YAML, удобно диффить'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Динамический inventory — это плагин, а не самописный скрипт: `plugin: aws_ec2`, ключи `regions`, `filters`, `keyed_groups`, `compose`, `cache`. Кэш обязателен: без него каждый запуск делает десятки API-вызовов и упирается в rate limit. Перед playbook всегда `ansible-inventory --graph`: если хост не появился в модели, дальше идти бессмысленно.',
                },
              ],
            },
            {
              id: 'ans-l2-s3',
              title: 'Проверь себя: inventory',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает команда `ansible all -i inventory.ini -m ping`?',
                options: [
                  { id: 'a', text: 'Пингует через ICMP (как ping)' },
                  { id: 'b', text: 'Проверяет SSH-подключение и наличие Python на всех хостах через модуль ping' },
                  { id: 'c', text: 'Устанавливает пакет ping' },
                  { id: 'd', text: 'Проверяет DNS' },
                ],
                correct: ['b'],
                explanation:
                  'Модуль `ping` в Ansible — это не ICMP, а проверка: подключаемся по SSH, запускаем Python и возвращаем `pong`. Если не проходит — проблема в SSH-доступе, ключах или Python.',
              },
            },
            {
              id: 'ans-l2-s4',
              title: 'Проверь себя: группы',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая специальная группа содержит ВСЕ хосты в inventory?',
                accepted: ['all'],
                placeholder: 'одно слово',
                hint: 'по-английски «все»',
                explanation:
                  'Группа `all` есть всегда, в неё входят все хосты. Ещё есть `ungrouped` — хосты, не попавшие ни в какую группу. `ansible all -m ping` = «на все хосты».',
              },
            },
            {
              id: 'ans-l2-s5',
              title: 'Практика: resolve inventory pattern',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ansible-паттерны (`web`, `web:db`, `web:&production`) — это способ выбрать хосты для запуска. Реализуем простейший вариант: `:` — объединение. Смысл в том, чтобы вы «прочувствовали», как inventory-группы комбинируются в один список.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'inventory = {\n    "web": ["web1", "web2"],\n    "db":  ["db1"],\n    "all": ["web1", "web2", "db1"],\n}\n\n# Реализуйте resolve(pattern: str) -> list[str]:\n#   "web"    → ["web1", "web2"]\n#   "db"     → ["db1"]\n#   "web:db" → ["db1", "web1", "web2"]  (объединение групп, отсортировано)\n#   "all"    → ["db1", "web1", "web2"]\ndef resolve(pattern):\n    pass\n\nresult = ",".join(resolve("web:db"))\nprint(result)\n',
                    task: 'Реализуйте `resolve(pattern)` — по паттерну вернуть отсортированный список хостов. `web:db` — объединение групп `web` и `db`. Используйте словарь `inventory`.',
                    solution:
                      'inventory = {\n    "web": ["web1", "web2"],\n    "db":  ["db1"],\n    "all": ["web1", "web2", "db1"],\n}\n\ndef resolve(pattern):\n    hosts = set()\n    for part in pattern.split(":"):\n        hosts.update(inventory.get(part, []))\n    return sorted(hosts)\n\nresult = ",".join(resolve("web:db"))\nprint(result)',
                    expected: { type: 'stdout', value: 'db1,web1,web2' },
                    hint: 'for part in pattern.split(":"): hosts.update(inventory[part]); потом sorted(hosts)',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном Ansible паттерны сложнее: `&` (пересечение), `!` (исключение), `*` (wildcard по regex). Но принцип — «разбить строку и объединить группы» — тот же. Понимая его, вы не будете удивляться, почему `web:db` тащит хосты из обеих групп.',
                },
                {
                  type: 'p',
                  text: '**Паттерны хостов — выражения над множествами групп.** Ansible разбирает строку слева направо: `:` — объединение, `&` — пересечение, `!` — исключение, `~regex` — регулярное выражение по имени хоста, `@file` — список из файла (так работает `--limit @site.retry`). Результат — упорядоченное множество, к которому применяются `serial`, `forks` и стратегия; порядок важен для rolling update и `run_once`.',
                },
                {
                  type: 'code',
                  caption: 'Паттерны в деле',
                  lang: 'bash',
                  code: '# объединение групп\nansible \'web:db\' -i inventory.ini -m ping\n\n# пересечение: только web-хосты в prod\nansible \'web:&prod\' -i inventory.ini -m ping\n\n# исключение: все, кроме db\nansible \'all:!db\' -i inventory.ini -m ping\n\n# регулярное выражение по имени хоста (кавычки обязательны)\nansible \'~(web|db)[0-9]+\\.example\\.com\' -i inventory.ini -m ping\n\n# "!" в bash включает history expansion — всегда берите паттерн в кавычки',
                },
                {
                  type: 'note',
                  text: 'Почему это важно: `web:db` даёт объединение, а `web:&db` — пустое множество, если ни один хост не входит в обе группы; `!` применяется к накопленному результату слева. В шаблонах те же множества доступны как `groups`, `ansible_play_hosts` и `ansible_play_batch` — по ним генерируют upstream и backend-списки.',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l3',
          title: 'Ad-hoc команды',
          minutes: 20,
          steps: [
            {
              id: 'ans-l3-s1',
              title: 'Синтаксис',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Ad-hoc',
                  code: '# Общий синтаксис\nansible <pattern> -i inventory -m <module> -a "<args>"\n\n# Проверка uptime\nansible web -i inventory.ini -m command -a "uptime"\n\n# Установить пакет\nansible web -i inventory.ini -m apt -a "name=nginx state=present" --become\n\n# Создать пользователя\nansible all -i inventory.ini -m user -a "name=deploy state=present"\n\n# Скопировать файл\nansible web -m copy -a "src=./app.py dest=/opt/app.py mode=0644"',
                },
                {
                  type: 'list',
                  items: [
                    '`pattern` — `all`, `web`, `web:db` (объединение), `web:&production` (пересечение)',
                    '`-m` — модуль (`apt`, `yum`, `copy`, `template`, `service`, `user`, `command`, `shell`)',
                    '`-a` — аргументы модуля в формате `key=value`',
                    '`--become` — выполнить с sudo (аналог `-b`)',
                    '`-i` — путь к inventory',
                    '`-u` — SSH-пользователь',
                  ],
                },
                {
                  type: 'note',
                  text: 'Ad-hoc удобны для разовых операций: «проверить uptime», «установить пакет на 3 сервера», «посмотреть свободное место». Для повторяемых задач — playbook. Правило: если делаете ad-hoc дважды — пора писать playbook.',
                },
                {
                  type: 'p',
                  text: '**Ad-hoc — одна задача, прогнанная тем же движком, что и playbook.** Указываются паттерн, inventory, модуль и аргументы. Без `-m` используется `command`. Аргументы передаются как `key=value` (быстро, но без вложенности) или JSON-строкой (`-a \'{"name": "nginx", "state": "present"}\'`) — второй способ обязателен для списков и словарей. `--check`, `--diff`, `--become` и `-f` работают так же, как в playbook.',
                },
                {
                  type: 'table',
                  caption: 'Флаги на каждый день',
                  head: ['Флаг', 'Назначение'],
                  rows: [
                    ['`-i`', 'inventory (файл или каталог)'],
                    ['`-m`', 'модуль (`ping`, `apt`, `setup`, `command`…)'],
                    ['`-a`', 'аргументы модуля (`key=value` или JSON)'],
                    ['`-u`, `-k`', 'SSH-пользователь и запрос пароля SSH'],
                    ['`-b`, `-K`', 'become и запрос пароля sudo'],
                    ['`--become-user`', 'в кого превращаться (не только root)'],
                    ['`-l/--limit`', 'сузить паттерн без правки команды'],
                    ['`-e`', 'extra vars, перебивают всё'],
                    ['`-f`', 'сколько хостов обрабатывать параллельно'],
                    ['`-T`', 'таймаут подключения, секунды'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Аргументы, become и длинные команды',
                  lang: 'bash',
                  code: '# JSON-аргументы: списки и словари\nansible web -i inventory.ini -m ansible.builtin.apt \\\n  -a \'{"name": ["nginx", "jq"], "state": "present"}\' --become\n\n# деплой под непривилегированным пользователем\nansible web -i inventory.ini -m ansible.builtin.command -a "whoami" \\\n  --become --become-user=deploy\n\n# долгая команда: асинхронно, опрос раз в 5 с, лимит 30 с\nansible db -i inventory.ini -m ansible.builtin.command \\\n  -a "/opt/db/backup.sh" -B 30 -P 5\n\n# справка по модулю без интернета\nansible-doc -s ansible.builtin.copy',
                },
                {
                  type: 'note',
                  text: 'Ad-hoc не умеет `notify`, роли, повторяемость и нормальные условия — поэтому действует правило «сделал дважды — оформи playbook». Отчёт идёт по хостам; `-o` даёт одну строку на хост для grep. Для проверки фактов удобно `ansible all -m ansible.builtin.setup -a "filter=ansible_distribution*"`, а для чтения состояния — `ansible web -m ansible.builtin.stat -a "path=/etc/nginx/nginx.conf"`.',
                },
              ],
            },
            {
              id: 'ans-l3-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `ansible all -m apt -a "name=nginx state=present" --become`?',
                options: [
                  { id: 'a', text: 'Удаляет nginx' },
                  { id: 'b', text: 'Устанавливает nginx на все хосты через apt, с sudo' },
                  { id: 'c', text: 'Проверяет, установлен ли nginx, и падает, если нет' },
                  { id: 'd', text: 'Перезапускает nginx' },
                ],
                correct: ['b'],
                explanation:
                  '`apt: name=nginx state=present` — «пакет nginx должен быть». `--become` — через sudo. Идемпотентно: если уже установлен — `ok`, если нет — `changed`.',
              },
            },
            {
              id: 'ans-l3-s3',
              title: 'Проверь себя: ad-hoc',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте флаг ad-hoc команды и назначение',
                pairs: [
                  { left: '-m', right: 'Модуль (apt, copy, command)' },
                  { left: '-a', right: 'Аргументы модуля' },
                  { left: '--become', right: 'Выполнить с sudo' },
                  { left: '-i', right: 'Путь к inventory' },
                ],
                explanation:
                  '`-m module -a args` — базовый синтаксис. `--become` (или `-b`) — sudo. `-i` — inventory. `-u` — SSH-пользователь. Ad-hoc — быстрый способ сделать что-то на группе хостов без playbook.',
              },
            },
            {
              id: 'ans-l3-s4',
              title: 'Проверь себя: ad-hoc vs playbook',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Когда ad-hoc команды НЕ подходят?',
                options: [
                  { id: 'a', text: 'Быстро проверить uptime на 3 серверах' },
                  { id: 'b', text: 'Установить пакет на 100 серверах один раз' },
                  { id: 'c', text: 'Регулярно деплоить приложение с миграциями и хендлерами' },
                  { id: 'd', text: 'Создать пользователя на всех хостах' },
                ],
                correct: ['c'],
                explanation:
                  'Ad-hoc — для разовых операций. Регулярный деплой с миграциями, handlers, зависимостями — это playbook (иначе каждый раз руками собирать цепочку ad-hoc). Правило: повторяемое действие → playbook.',
              },
            },
            {
              id: 'ans-l3-s5',
              title: 'Проверь себя: --check',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает флаг `--check` в ad-hoc команде?',
                options: [
                  { id: 'a', text: 'Проверяет синтаксис YAML' },
                  { id: 'b', text: 'Dry-run: показывает, что было бы сделано, но не меняет систему' },
                  { id: 'c', text: 'Включает verbose-вывод' },
                  { id: 'd', text: 'Останавливается на первой ошибке' },
                ],
                correct: ['b'],
                explanation:
                  '`--check` — dry-run (как `--check` у `ansible-playbook`). Модули симулируют изменения и возвращают `ok`/`changed`, не применяя их. Полезно перед опасной ad-hoc-операцией, чтобы проверить, кого затронет.',
              },
            },
          ],
        },
        {
          id: 'ans-l4',
          title: 'Первый playbook',
          minutes: 25,
          steps: [
            {
              id: 'ans-l4-s1',
              title: 'Структура playbook',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Playbook — YAML-файл со списком **plays**. Каждый play — «на какой группе хостов выполнить какие tasks». Внутри play — `hosts`, `become`, `vars`, `tasks`, `handlers`, `roles`.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'site.yml — простой playbook',
                  code: '---\n- name: Настроить web-серверы\n  hosts: web\n  become: true\n  vars:\n    http_port: 80\n\n  tasks:\n    - name: Установить nginx\n      apt:\n        name: nginx\n        state: present\n\n    - name: Запустить nginx\n      service:\n        name: nginx\n        state: started\n        enabled: true\n\n    - name: Открыть порт 80 в ufw\n      ufw:\n        rule: allow\n        port: "{{ http_port }}"\n        proto: tcp',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Запуск',
                  code: '# Проверка синтаксиса\nansible-playbook -i inventory.ini site.yml --syntax-check\n\n# Dry-run (ничего не меняет, но показывает, что было бы сделано)\nansible-playbook -i inventory.ini site.yml --check\n\n# С diff (что именно изменится в файлах)\nansible-playbook -i inventory.ini site.yml --check --diff\n\n# Реальный запуск\nansible-playbook -i inventory.ini site.yml\n\n# С логированием\nansible-playbook -i inventory.ini site.yml -v     # verbose\nansible-playbook -i inventory.ini site.yml -vvv   # очень подробно',
                },
                {
                  type: 'p',
                  text: '**Play, task, block — три уровня, а не один.** Playbook — список play; play адресован группе хостов и задаёт контекст (become, vars, strategy, serial); внутри play выполняется строгий порядок: `pre_tasks` → роли из `roles:` → `tasks` → `post_tasks`, а handlers сбрасываются в конце play. `import_*` разворачиваются при разборе файла (статика: теги и `when` наследуются), `include_*` — во время выполнения (динамика: решения принимаются по фактам). Понимание этого порядка объясняет 80% вопросов «почему handler не сработал» и «почему переменная пустая».',
                },
                {
                  type: 'code',
                  caption: 'Полный play: порядок, теги, обработчики',
                  lang: 'yaml',
                  code: '---\n- name: Web tier\n  hosts: web\n  become: true\n  gather_facts: true\n  vars_files:\n    - vars/common.yml\n  pre_tasks:\n    - name: Проверить свободное место\n      ansible.builtin.assert:\n        that: ansible_facts.mounts | selectattr(\'mount\', \'eq\', \'/\') | map(attribute=\'size_available\') | first > 536870912\n      tags: [always, preflight]\n  roles:\n    - role: common\n      tags: [common]\n  tasks:\n    - name: Конфиг nginx\n      ansible.builtin.template:\n        src: nginx.conf.j2\n        dest: /etc/nginx/nginx.conf\n      notify: reload nginx\n      tags: [nginx, config]\n  post_tasks:\n    - name: Проверить, что nginx отвечает\n      ansible.builtin.uri:\n        url: "http://127.0.0.1:{{ nginx_port }}/healthz"\n        status_code: 200\n      tags: [smoke]\n  handlers:\n    - name: reload nginx\n      ansible.builtin.service:\n        name: nginx\n        state: reloaded',
                },
                {
                  type: 'table',
                  caption: 'Ключевые слова задачи',
                  head: ['Ключевое слово', 'Что делает'],
                  rows: [
                    ['`name`', 'подпись в выводе и `--list-tasks`'],
                    ['`when`', 'условие на контроллере; список = И'],
                    ['`loop`', 'цикл по элементам, `item` внутри'],
                    ['`register`', 'результат задачи в переменную'],
                    ['`notify`', 'поставить handler в очередь при `changed`'],
                    ['`tags`', 'выборочный запуск `--tags`/`--skip-tags`'],
                    ['`become`, `become_user`', 'эскалация прав для задачи'],
                    ['`delegate_to`', 'выполнить на другом хосте'],
                    ['`changed_when`, `failed_when`', 'переопределить статус'],
                    ['`no_log`', 'скрыть аргументы и вывод задачи'],
                    ['`until`, `retries`, `delay`', 'повторять до условия'],
                    ['`environment`', 'переменные окружения команды'],
                  ],
                },
                {
                  type: 'note',
                  text: 'YAML-ловушки, на которых спотыкаются: табы запрещены (только пробелы), `key: value` требует пробела после двоеточия, а `state: yes` в YAML 1.1 станет булевым `True` — для строк берите кавычки. `- name:` на одном уровне с модулем — это задача; если модуль окажется на уровне play, получите «no action detected in task».',
                },
              ],
            },
            {
              id: 'ans-l4-s2',
              title: 'Результаты: ok, changed, failed',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Что значит каждый статус',
                  head: ['Статус', 'Значение'],
                  rows: [
                    ['ok', 'Желаемое состояние уже достигнуто, ничего не изменилось'],
                    ['changed', 'Состояние отличалось — Ansible привёл к желаемому'],
                    ['failed', 'Задача упала (ошибка), выполнение playbook остановлено (если не `ignore_errors`)'],
                    ['skipped', 'Задача пропущена (например, по `when`)'],
                    ['unreachable', 'Хост не отвечает по SSH'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'PLAY RECAP — итог',
                  code: 'PLAY RECAP *****************************************\nweb1.example.com  : ok=5 changed=2 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0\nweb2.example.com  : ok=5 changed=0 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0\n\ndb1.example.com   : ok=3 changed=1 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0',
                },
                {
                  type: 'note',
                  text: '`changed=0` при повторном запуске — признак идемпотентности. Если changed > 0 при каждом запуске, где не должно быть изменений — где-то `shell`/`command` без `creates`/`changed_when`. Это классическая ошибка новичков.',
                },
                {
                  type: 'p',
                  text: '**Результат задачи — словарь, а PLAY RECAP — его сводка.** Для каждой пары «хост × задача» Ansible получает JSON: `changed`, `failed`, `skipped`, `rc`, `stdout`, `stderr`, `msg`, `diff`, а для циклов — `results`. Счётчики в RECAP взаимоисключающие: задача, вернувшая `changed`, не увеличивает `ok`; `skipped` считается отдельно. `unreachable` — это не `failed`: SSH не состоялся, модуль не запускался, и лечение другое.',
                },
                {
                  type: 'table',
                  caption: 'Поля результата, на которые смотрят',
                  head: ['Поле', 'Смысл'],
                  rows: [
                    ['`changed`', 'система изменена (запускает handlers)'],
                    ['`failed`', 'задача провалена (play остановлен для хоста)'],
                    ['`skipped`', 'пропущено по `when` или check mode'],
                    ['`rc`', 'код возврата команды'],
                    ['`stdout`, `stdout_lines`', 'вывод команды'],
                    ['`stderr`', 'ошибки команды'],
                    ['`results`', 'список результатов при `loop`'],
                    ['`diff`', 'изменения файлов при `--diff`'],
                    ['`msg`', 'человекочитаемое сообщение/ошибка'],
                    ['`ansible_facts`', 'факты, добавленные модулем'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Отладка результата и точные условия',
                  lang: 'yaml',
                  code: '- name: Прочитать статус сервиса\n  ansible.builtin.command: systemctl is-active app\n  register: app_state\n  changed_when: false\n  failed_when: false\n\n- name: Показать, что вернулось\n  ansible.builtin.debug:\n    msg: "rc={{ app_state.rc }} out={{ app_state.stdout }} changed={{ app_state.changed }}"\n\n- name: Проверить инвариант\n  ansible.builtin.assert:\n    that:\n      - app_state.rc == 0\n      - app_state.stdout == \'active\'\n    fail_msg: "app не запущен: {{ app_state.stdout }}"',
                },
                {
                  type: 'note',
                  text: '`--check` возвращает `changed` для задач, которые изменили бы систему, хотя ничего не менялось — это прогноз, а не факт. Поэтому CI-гейт «changed=0» ставят на второй реальный прогон, а не на check. И помните: `ok=5 changed=2` означает 7 задач, а не 5.',
                },
              ],
            },
            {
              id: 'ans-l4-s3',
              title: 'Проверь себя: playbook',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает флаг `--check` в `ansible-playbook`?',
                options: [
                  { id: 'a', text: 'Проверяет синтаксис YAML' },
                  { id: 'b', text: 'Dry-run: показывает, что было бы сделано, но не меняет систему' },
                  { id: 'c', text: 'Включает подробный вывод' },
                  { id: 'd', text: 'Останавливается на первой ошибке' },
                ],
                correct: ['b'],
                explanation:
                  '`--check` — dry-run: задачи симулируются, но реальных изменений нет. Полезно перед `apply` на проде. Синтаксис — `--syntax-check`. Подробный вывод — `-v`/`-vv`/`-vvv`.',
              },
            },
            {
              id: 'ans-l4-s4',
              title: 'Проверь себя: статусы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте статус и значение',
                pairs: [
                  { left: 'ok', right: 'Уже в желаемом состоянии' },
                  { left: 'changed', right: 'Состояние изменено' },
                  { left: 'failed', right: 'Задача упала с ошибкой' },
                  { left: 'skipped', right: 'Задача пропущена по when' },
                ],
                explanation:
                  '`changed=0` при повторном запуске — идемпотентность. `failed` останавливает play (если не `ignore_errors`). `skipped` — пропущено по условию. `unreachable` — SSH не дошёл.',
              },
            },
            {
              id: 'ans-l4-s5',
              title: 'Проверь себя: PLAY RECAP',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: '`web2.example.com : ok=5 changed=0 failed=0`. Что это значит при повторном запуске идемпотентного playbook?',
                options: [
                  { id: 'a', text: 'Ошибка: changed=0 при повторном запуске' },
                  { id: 'b', text: 'Всё правильно: 5 задач уже были в желаемом состоянии, ничего не менялось' },
                  { id: 'c', text: 'Задачи не выполнились' },
                  { id: 'd', text: 'Хост недоступен' },
                ],
                correct: ['b'],
                explanation:
                  '`changed=0` — идемпотентность в действии: система уже в желаемом состоянии, все 5 задач вернули `ok`. Если бы `changed` был > 0 на каждом запуске — где-то `shell`/`command` без `creates`, и playbook не идемпотентен.',
              },
            },
            {
              id: 'ans-l4-s6',
              title: 'Практика в терминале: проверка и раскатка playbook',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'ansible@control:~/infra$',
                    task: 'Проверьте доступность всех хостов в inventory.ini модулем ping, выполните пробный прогон (--check) плейбука site.yml с инвентарём inventory.ini, а затем запустите его в боевом режиме.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Пропингуйте все хосты (all) из inventory.ini с помощью модуля ping',
                        acceptedPatterns: [
                          '^ansible\\s+all\\s+-i\\s+inventory\\.ini\\s+-m\\s+ping$',
                          '^ansible\\s+-i\\s+inventory\\.ini\\s+all\\s+-m\\s+ping$',
                        ],
                        output: 'web1.example.com | SUCCESS => {"changed": false, "ping": "pong"}\nweb2.example.com | SUCCESS => {"changed": false, "ping": "pong"}',
                      },
                      {
                        instruction: 'Шаг 2: Запустите dry-run (--check) для site.yml с инвентарём inventory.ini',
                        acceptedPatterns: [
                          '^ansible-playbook\\s+-i\\s+inventory\\.ini\\s+site\\.yml\\s+--check(\\s+--diff)?$',
                          '^ansible-playbook\\s+site\\.yml\\s+-i\\s+inventory\\.ini\\s+--check(\\s+--diff)?$',
                        ],
                        output: 'PLAY [Настроить web-серверы] ************************************\nPLAY RECAP ******************************************************\nweb1.example.com : ok=3 changed=1 unreachable=0 failed=0',
                      },
                      {
                        instruction: 'Шаг 3: Выполните боевой запуск ansible-playbook для site.yml с inventory.ini',
                        acceptedPatterns: [
                          '^ansible-playbook\\s+-i\\s+inventory\\.ini\\s+site\\.yml$',
                          '^ansible-playbook\\s+site\\.yml\\s+-i\\s+inventory\\.ini$',
                        ],
                        output: 'PLAY [Настроить web-серверы] ************************************\nPLAY RECAP ******************************************************\nweb1.example.com : ok=3 changed=1 unreachable=0 failed=0\nweb2.example.com : ok=3 changed=1 unreachable=0 failed=0',
                      },
                    ],
                    solution: 'ansible all -i inventory.ini -m ping\nansible-playbook -i inventory.ini site.yml --check\nansible-playbook -i inventory.ini site.yml',
                    hint: 'Сначала ansible all -i inventory.ini -m ping, затем ansible-playbook с --check и без него.',
                  },
                },
                {
                  type: 'p',
                  text: '**Дисциплина перед боевым запуском.** Порядок дешёвый и ловит почти всё: `--syntax-check` (разбор YAML и структуры), `--list-hosts`, `--list-tasks`, затем `--check --diff`, и только потом реальный прогон. Коды возврата `ansible-playbook`: 0 — успех, 2 — failed, 3 — unreachable, 4 — ошибка разбора, 5 — ошибка опций, 99 — прервано. Эти коды — контракт для CI: не парсите вывод, смотрите на код.',
                },
                {
                  type: 'code',
                  caption: 'Пайплайн проверки и раскатки',
                  lang: 'bash',
                  code: 'export ANSIBLE_CONFIG=./ansible.cfg\n\nansible-playbook -i inventory/production site.yml --syntax-check\nansible-playbook -i inventory/production site.yml --list-hosts\nansible-playbook -i inventory/production site.yml --list-tasks --tags nginx\nansible-playbook -i inventory/production site.yml --check --diff --limit web\n\n# боевой запуск с логом и понятным кодом возврата\nansible-playbook -i inventory/production site.yml --diff 2>&1 | tee /var/log/deploy.log\necho "exit=$?"\n\n# после раскатки: повторный прогон должен дать changed=0\nansible-playbook -i inventory/production site.yml --limit web --check --diff',
                },
                {
                  type: 'note',
                  text: '`--step` подтверждает каждую задачу, `--start-at-task` продолжает с нужной, `--limit @site.retry` повторяет только упавшие хосты. `--check` не запускает `command`/`shell` (они пропускаются) и не создаёт временный файл для `validate` — не принимайте «зелёный» check за доказательство работоспособности команд.',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l5',
          title: 'Модули, handlers и notify',
          minutes: 30,
          steps: [
            {
              id: 'ans-l5-s1',
              title: 'handlers: реакция на изменения',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Handler — задача, которая запускается **только если** изменилась другая задача (через `notify`). Классика: изменили `nginx.conf` → перезагрузить nginx. Если конфиг не менялся — handler не запустится. Это экономит время и не дёргает сервис зря.',
                },
                {
                  type: 'mermaid',
                  caption: 'handler запускается только при changed',
                  code: 'sequenceDiagram\n  participant P as Playbook\n  participant T as Tasks\n  participant H as Handlers\n  P->>T: apt install nginx\n  T-->>P: ok (уже установлен)\n  P->>T: template nginx.conf\n  T-->>P: changed → notify\n  P->>H: reload nginx\n  H-->>P: ok',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Handler + notify',
                  code: '- name: Настроить nginx\n  hosts: web\n  become: true\n  tasks:\n    - name: Установить nginx\n      apt:\n        name: nginx\n        state: present\n\n    - name: Конфиг nginx\n      template:\n        src: nginx.conf.j2\n        dest: /etc/nginx/nginx.conf\n        mode: "0644"\n      notify: reload nginx\n\n  handlers:\n    - name: reload nginx\n      service:\n        name: nginx\n        state: reloaded',
                },
                {
                  type: 'list',
                  items: [
                    'Handler объявляется в секции `handlers`',
                    'Задача ссылается на handler через `notify: <name>`',
                    'Handler запускается **один раз** в конце play, даже если notify был от нескольких задач',
                    'Если задача вернула `ok` (не `changed`) — handler не запустится',
                    'Порядок handlers — порядок объявления, не порядок notify',
                  ],
                },
                {
                  type: 'p',
                  text: '**Handler — это отложенное действие с дедупликацией.** `notify` не запускает handler сразу: он добавляет имя в очередь хоста. В конце play Ansible выполняет очередь в порядке объявления handlers, по одному разу на имя, и только на тех хостах, где хотя бы одна уведомившая задача вернула `changed`. Отсюда три следствия: несколько `notify` одного handler дают один запуск; handler не сработает, если задача вернула `ok`; падение handler-а валит play после задач, поэтому перезапуск сервиса ставят в конец.',
                },
                {
                  type: 'code',
                  caption: 'flush_handlers, listen и несколько уведомлений',
                  lang: 'yaml',
                  code: 'tasks:\n  - name: Конфиг приложения\n    ansible.builtin.template:\n      src: app.conf.j2\n      dest: /etc/app/app.conf\n    notify:\n      - restart app\n      - wait app ready\n\n  # принудительно выполнить очередь прямо здесь:\n  # приложение уже перезапущено до снятия с балансировщика\n  - name: Применить handlers сейчас\n    ansible.builtin.meta: flush_handlers\n\n  - name: Снять с балансировщика\n    community.general.haproxy:\n      state: disabled\n      host: "{{ inventory_hostname }}"\n    delegate_to: lb1.example.com\n\nhandlers:\n  - name: restart app\n    ansible.builtin.service:\n      name: app\n      state: restarted\n    listen: "restart web stack"',
                },
                {
                  type: 'table',
                  caption: 'Правила очереди handlers',
                  head: ['Ситуация', 'Поведение'],
                  rows: [
                    ['notify изменившейся задачи', 'handler в очередь'],
                    ['notify задачи с `ok`', 'ничего не происходит'],
                    ['несколько notify одного имени', 'один запуск'],
                    ['порядок запуска', 'порядок объявления в `handlers`'],
                    ['`meta: flush_handlers`', 'выполнить очередь немедленно'],
                    ['`force_handlers: true`', 'выполнить уведомлённые handlers даже после падения'],
                    ['handler упал', 'play завершается с ошибкой'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Имя handler-а сравнивается точно, с учётом регистра, поэтому `notify: Reload nginx` и `handlers: - name: reload nginx` — разные вещи, и первый молча ничего не сделает. Второй источник сюрпризов — `--check`: handler выполняется в режиме проверки, но сам сервис не перезапускается, если модуль это поддерживает.',
                },
              ],
            },
            {
              id: 'ans-l5-s2',
              title: 'Полезные модули',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Топ-12 модулей',
                  head: ['Модуль', 'Что делает'],
                  rows: [
                    ['apt / yum / dnf', 'Пакеты'],
                    ['service / systemd', 'Сервисы (start, restart, reload, enabled)'],
                    ['copy', 'Скопировать файл с control node'],
                    ['template', 'Скопировать Jinja2-шаблон (переменные подставятся)'],
                    ['file', 'Управление файлами/каталогами (state=directory/touch/absent)'],
                    ['lineinfile', 'Заменить/добавить строку в файле'],
                    ['user / group', 'Пользователи и группы'],
                    ['git', 'Клонировать/обновить репозиторий'],
                    ['command / shell', 'Команда (shell — через shell, с пайпами)'],
                    ['docker_container', 'Docker-контейнер'],
                    ['ufw / firewalld', 'Файрвол'],
                    ['cron', 'Cron-задачи'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Идемпотентность в copy/template',
                  code: '# copy — если файл уже такой же, changed не будет\n- name: Конфиг приложения\n  copy:\n    src: ./app.conf\n    dest: /etc/app/app.conf\n    owner: app\n    group: app\n    mode: "0640"\n    backup: true           # сохранить старую версию в .<timestamp>\n  notify: restart app',
                },
                {
                  type: 'note',
                  text: 'copy vs template: `copy` переносит файл «как есть», `template` — рендерит Jinja2 (подставляет переменные, выполняет циклы). Для статики — copy, для конфигов с переменными — template. `lineinfile` — когда надо поменять одну строку, не копируя весь файл.',
                },
                {
                  type: 'p',
                  text: '**Выбор модуля — это выбор гарантий.** Декларативные модули (`package`, `service`, `template`, `user`) умеют проверять состояние и поддерживают check mode; `command`/`shell` — нет. `ansible-doc -s <module>` показывает аргументы и то, поддерживает ли модуль check mode. `ansible.builtin.package` абстрагирует apt/dnf/yum, `ansible.builtin.systemd` умеет `daemon_reload`, `get_url` — сверять checksum, `unarchive` — распаковывать с `remote_src`.',
                },
                {
                  type: 'table',
                  caption: 'Задача → модуль',
                  head: ['Задача', 'Модуль', 'Ключевой аргумент'],
                  rows: [
                    ['Поставить пакет в любом дистрибутиве', '`ansible.builtin.package`', '`name`, `state`'],
                    ['Включить и запустить сервис', '`ansible.builtin.systemd`', '`enabled`, `state`, `daemon_reload`'],
                    ['Скачать артефакт', '`ansible.builtin.get_url`', '`url`, `dest`, `checksum`'],
                    ['Распаковать архив', '`ansible.builtin.unarchive`', '`remote_src`, `creates`'],
                    ['Создать пользователя и ключ', '`ansible.builtin.user`', '`name`, `generate_ssh_key`'],
                    ['Разрешить ключ в authorized_keys', '`ansible.posix.authorized_key`', '`user`, `key`'],
                    ['Cron-задача', '`ansible.builtin.cron`', '`name`, `job`, `state`'],
                    ['Точка монтирования', '`ansible.posix.mount`', '`path`, `src`, `fstype`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Проверки, которых нет у command',
                  lang: 'yaml',
                  code: '- name: Скачать бинарь только если контрольная сумма другая\n  ansible.builtin.get_url:\n    url: https://example.com/app-1.4.2.tar.gz\n    dest: /opt/app/app-1.4.2.tar.gz\n    checksum: sha256:9f2c...e1\n    mode: "0644"\n\n- name: Распаковать в /opt/app\n  ansible.builtin.unarchive:\n    src: /opt/app/app-1.4.2.tar.gz\n    dest: /opt/app\n    remote_src: true\n    creates: /opt/app/app-1.4.2/bin/app\n\n- name: systemd должен перечитать unit-файлы\n  ansible.builtin.systemd:\n    name: app\n    state: restarted\n    daemon_reload: true',
                },
                {
                  type: 'note',
                  text: '`ansible-doc -l` — список модулей, `ansible-doc <fqcn>` — полная документация с примерами, `-s` — короткая шпаргалка. Возвращаемые значения полезны дальше: `package_facts` наполняет `ansible_facts.packages`, `stat` — `stat.exists`, `slurp` — содержимое файла в base64. Модуль, который не поддерживает check mode, в `--check` честно вернёт `skipped` — это сигнал, а не ошибка.',
                },
              ],
            },
            {
              id: 'ans-l5-s3',
              title: 'Проверь себя: handlers',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Когда handler запустится?',
                options: [
                  { id: 'a', text: 'Всегда после каждой задачи' },
                  { id: 'b', text: 'Только если задача, вызвавшая notify, вернула `changed`' },
                  { id: 'c', text: 'Только при `--check`' },
                  { id: 'd', text: 'Если задача упала' },
                ],
                correct: ['b'],
                explanation:
                  'Handler — реакция на изменение. Если задача `template` вернула `ok` (конфиг уже такой) — notify не сработает, handler не запустится. Если `changed` — handler запустится **один раз** в конце play, даже если notify был от нескольких задач.',
              },
            },
            {
              id: 'ans-l5-s4',
              title: 'Проверь себя: copy vs template',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем `template` отличается от `copy`?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: '`template` рендерит Jinja2 (переменные, циклы), `copy` копирует как есть' },
                  { id: 'c', text: '`copy` быстрее' },
                  { id: 'd', text: '`template` работает только с nginx' },
                ],
                correct: ['b'],
                explanation:
                  '`template` — «умное копирование»: Jinja2 подставляет `{{ var }}`, выполняет `{% for %}`, `{% if %}`. `copy` — просто «как есть». Для конфигов с переменными — `template`, для статики — `copy`.',
              },
            },
            {
              id: 'ans-l5-s5',
              title: 'Проверь себя: несколько notify',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Три задачи в playbook сделали `notify: reload nginx`. Сколько раз выполнится handler `reload nginx`?',
                options: [
                  { id: 'a', text: 'Три раза — по одному на каждый notify' },
                  { id: 'b', text: 'Один раз в конце play' },
                  { id: 'c', text: 'Ни разу' },
                  { id: 'd', text: 'Зависит от задачи' },
                ],
                correct: ['b'],
                explanation:
                  'Handler дедуплицируется: сколько бы notify ни сработало, handler выполнится **один раз** в конце play. Это оптимизация: перезапускать nginx три раза подряд бессмысленно. Порядок — по объявлению в `handlers`, а не по notify.',
              },
            },
          ],
        },
        {
          id: 'ans-l6',
          title: 'Переменные, register, when, циклы',
          minutes: 30,
          steps: [
            {
              id: 'ans-l6-s1',
              title: 'Переменные в playbook',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'vars, register, when',
                  code: '- hosts: web\n  become: true\n  vars:\n    packages:\n      - nginx\n      - curl\n      - jq\n\n  tasks:\n    - name: Проверить версию ОС\n      command: lsb_release -cs\n      register: os_release\n      changed_when: false    # не считать changed\n\n    - name: Показать версию\n      debug:\n        msg: "ОС: {{ os_release.stdout }}"\n\n    - name: Установить пакеты\n      apt:\n        name: "{{ item }}"\n        state: present\n      loop: "{{ packages }}"\n\n    - name: Перезапустить nginx только на Ubuntu\n      service:\n        name: nginx\n        state: restarted\n      when: os_release.stdout == "jammy"',
                },
                {
                  type: 'list',
                  items: [
                    '`vars` — переменные play, доступны во всех tasks',
                    '`register` — сохранить результат задачи в переменную (`.stdout`, `.rc`, `.changed`)',
                    '`when` — условие выполнения задачи',
                    '`loop` — цикл (`with_items` — устаревший алиас)',
                    '`changed_when: false` — «эта задача не меняет систему» (для read-only `command`)',
                    '`failed_when` — своё условие провала',
                  ],
                },
                {
                  type: 'p',
                  text: '**Переменная — это имя в пространстве хоста, а не глобальная константа.** Значения приходят из inventory, `group_vars`, play `vars`, `vars_files`, роли, `set_fact`, `register`, extra vars; к хосту применяется своя комбинация. Имена: буквы, цифры, `_`, не начинаются с цифры, не совпадают с Python-ключевыми словами. `set_fact` фиксирует значение на время запуска и по умолчанию не кэшируется между запусками; `include_vars` подгружает файл в момент выполнения; `default(omit)` убирает аргумент целиком.',
                },
                {
                  type: 'table',
                  caption: 'Магические переменные, без которых не living',
                  head: ['Переменная', 'Что содержит'],
                  rows: [
                    ['`inventory_hostname`', 'имя хоста в inventory'],
                    ['`ansible_host`', 'адрес подключения (может отличаться)'],
                    ['`hostvars`', 'словарь всех хостов и их переменных'],
                    ['`groups`', 'словарь группа → список хостов'],
                    ['`group_names`', 'группы текущего хоста'],
                    ['`ansible_play_hosts`', 'хосты текущего play'],
                    ['`ansible_play_batch`', 'хосты текущего батча `serial`'],
                    ['`role_path`, `role_name`', 'путь и имя текущей роли'],
                    ['`playbook_dir`, `inventory_dir`', 'каталоги запуска'],
                    ['`ansible_check_mode`', 'true при `--check`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'set_fact, hostvars и omit',
                  lang: 'yaml',
                  code: '- name: Запомнить адрес первой реплики\n  ansible.builtin.set_fact:\n    primary_db: "{{ groups[\'db\'] | first }}"\n    db_addr: "{{ hostvars[groups[\'db\'] | first][\'ansible_host\'] }}"\n\n- name: Не передавать timeout, если он не задан\n  ansible.builtin.command: /opt/app/healthcheck\n  args:\n    timeout: "{{ healthcheck_timeout | default(omit) }}"\n\n- name: Безопасно вставить строку как есть\n  ansible.builtin.debug:\n    msg: !unsafe "{{ literal_not_templated }}"',
                },
                {
                  type: 'note',
                  text: 'Строка `"{{ port }}"` в YAML — это строка, даже если внутри число; модули приводят типы по своему argspec, но в `when` и Jinja2 сравнениях тип уже важен. Для словарей используйте `item.key` или `item[\'key\']`, а не точку с пробелами. И не объявляйте переменные с именем `environment`, `name` или `item` — они перетирают служебные.',
                },
              ],
            },
            {
              id: 'ans-l6-s2',
              title: 'Conditions и facts',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'when и ansible_facts',
                  code: '- hosts: all\n  tasks:\n    - name: Только Debian/Ubuntu\n      apt:\n        name: nginx\n        state: present\n      when: ansible_os_family == "Debian"\n\n    - name: Только RedHat/CentOS\n      dnf:\n        name: nginx\n        state: present\n      when: ansible_os_family == "RedHat"\n\n    - name: Только если RAM > 2GB\n      debug:\n        msg: "Хватит RAM"\n      when: ansible_memtotal_mb > 2048\n\n    - name: Показать все facts\n      debug:\n        var: ansible_facts',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'register и failed_when',
                  code: '- name: Проверить, есть ли файл\n  stat:\n    path: /etc/myapp/config\n  register: config_file\n\n- name: Создать, если нет\n  copy:\n    content: "default" \n    dest: /etc/myapp/config\n  when: not config_file.stat.exists\n\n- name: Упасть, если команда вернула не 0 и не 1\n  command: /opt/check.sh\n  register: check_result\n  failed_when: check_result.rc not in [0, 1]',
                },
                {
                  type: 'note',
                  text: 'Facts — автоматически собранные данные о хосте: `ansible_os_family`, `ansible_memtotal_mb`, `ansible_distribution_version`. Их можно использовать в `when` и `template`. Собрать явно: `ansible all -m setup`.',
                },
                {
                  type: 'p',
                  text: '**`when` вычисляется на control node после шаблонизации и до подключения к хосту.** Поэтому в условии не нужны `{{ }}` (выражение и так Jinja2), список условий — это логическое И, а строка `"false"` — истина, потому что непустая. Для булевых значений из переменных используйте `| bool`. Сами факты собирает модуль `setup` в начале play; `gather_facts: false` экономит секунды на больших флотах, но тогда `ansible_os_family` и компания появятся только после явного `setup` или модуля, который их возвращает. Для повторных запусков факты кэшируют: `fact_caching = jsonfile`, `fact_caching_connection`, `fact_caching_timeout`.',
                },
                {
                  type: 'code',
                  caption: 'Факты: отключить, собрать выборочно, кэшировать',
                  lang: 'yaml',
                  code: '- hosts: all\n  gather_facts: false\n  tasks:\n    - name: Собрать только сеть и ОС\n      ansible.builtin.setup:\n        gather_subset: [min, network]\n      when: ansible_facts is not defined\n\n    - name: Проверить локальный факт из /etc/ansible/facts.d\n      ansible.builtin.debug:\n        var: ansible_local.app.version\n      when: ansible_local.app is defined',
                },
                {
                  type: 'table',
                  caption: 'Что использовать в условиях',
                  head: ['Выражение', 'Смысл'],
                  rows: [
                    ['`var is defined`', 'переменная существует'],
                    ['`var is none`', 'значение None/null'],
                    ['`var \\| bool`', 'строгая булева интерпретация'],
                    ['`var \\| int > 10`', 'числовое сравнение'],
                    ['`\'nginx\' in ansible_facts.packages`', 'проверка пакета'],
                    ['`ansible_facts[\'distribution\'] == \'Ubuntu\'`', 'факт по ключу'],
                    ['`result.rc != 0`', 'код возврата команды'],
                    ['`failed_when: result.rc not in [0, 1]`', 'свой критерий падения'],
                  ],
                },
                {
                  type: 'note',
                  text: '`when` с несуществующей переменной — фатальная ошибка, а не «false»: защищайтесь `is defined` или `default(false)`. `failed_when` полностью заменяет решение модуля о падении, а `ignore_errors: true` оставляет задачу failed в отчёте, но не останавливает play; `rescue` в блоке — более честный способ обработать ошибку.',
                },
              ],
            },
            {
              id: 'ans-l6-s3',
              title: 'Проверь себя: register',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен `register` в Ansible?',
                options: [
                  { id: 'a', text: 'Зарегистрировать хост в inventory' },
                  { id: 'b', text: 'Сохранить результат задачи в переменную для использования дальше' },
                  { id: 'c', text: 'Зарегистрировать handler' },
                  { id: 'd', text: 'Включить логирование' },
                ],
                correct: ['b'],
                explanation:
                  '`register` сохраняет результат: `.stdout`, `.stderr`, `.rc`, `.changed`, `.stat`. Дальше можно в `when`, `debug`, `template`. Пример: `command: lsb_release -cs` + `register: os` → `{{ os.stdout }}` = «jammy».',
              },
            },
            {
              id: 'ans-l6-s4',
              title: 'Проверь себя: loop',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какое ключевое слово в Ansible используется для цикла по списку? (одно слово)',
                accepted: ['loop', 'with_items'],
                placeholder: 'ключевое слово',
                hint: 'в Python — for, в Ansible — ...',
                explanation:
                  '`loop` — современный способ (`with_items` устарел, но работает). Внутри задачи доступен `{{ item }}`. Пример: `apt: name={{ item }}` + `loop: [nginx, curl]`.',
              },
            },
            {
              id: 'ans-l6-s5',
              title: 'Практика: loop + when',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ansible loop + when = «пройти по списку и сделать что-то только для подходящих элементов». Реализуем это на Python — тот же паттерн, что и в playbook с `loop: "{{ packages }}"` и `when: not item.installed`.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'packages = [\n    {"name": "nginx", "installed": False},\n    {"name": "curl",  "installed": True},\n    {"name": "jq",    "installed": False},\n]\n\n# Задача: реализовать to_install(pkgs) — вернуть отсортированный\n# список имён пакетов, которые БУДУТ установлены (то есть not installed).\n# Аналог playbook:\n#   - apt: name={{ item.name }} state=present\n#     loop: "{{ packages }}"\n#     when: not item.installed\ndef to_install(pkgs):\n    pass\n\nresult = ",".join(to_install(packages))\nprint(result)\n',
                    task: 'Реализуйте `to_install(pkgs)` — вернуть отсортированный список имён пакетов, которые будут установлены (`installed == False`).',
                    solution:
                      'packages = [\n    {"name": "nginx", "installed": False},\n    {"name": "curl",  "installed": True},\n    {"name": "jq",    "installed": False},\n]\n\ndef to_install(pkgs):\n    return sorted(p["name"] for p in pkgs if not p["installed"])\n\nresult = ",".join(to_install(packages))\nprint(result)',
                    expected: { type: 'stdout', value: 'jq,nginx' },
                    hint: 'sorted(p["name"] for p in pkgs if not p["installed"])',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном Ansible `loop` + `when` ведут себя так же: проходят по всем элементам, для которых `when` ложно — задача `skipped`, для истинных — выполняется модуль. В PLAY RECAP увидите `skipped=N`. Понимание этой механики — база для отладки «почему не установилось».',
                },
                {
                  type: 'p',
                  text: '**`loop` — это один модуль, вызванный N раз, с общим результатом.** Ansible выполняет итерации последовательно на хосте, кладёт результаты в `register.results` и считает `changed`, если изменилась хотя бы одна итерация. `loop_control` управляет подписью, индексом и паузами; `until`/`retries`/`delay` повторяют задачу до успеха. `notify` внутри цикла ставит handler в очередь, но handler всё равно выполнится один раз.',
                },
                {
                  type: 'table',
                  caption: 'Старые `with_*` и их замена',
                  head: ['Было', 'Стало'],
                  rows: [
                    ['`with_items`', '`loop`'],
                    ['`with_dict`', '`loop: "{{ users \\| dict2items }}"`'],
                    ['`with_fileglob`', '`loop: "{{ query(\'fileglob\', \'files/*.conf\') }}"`'],
                    ['`with_sequence`', '`loop: "{{ range(1, 5) \\| list }}"`'],
                    ['`with_nested`', '`loop: "{{ list1 \\| product(list2) \\| list }}"`'],
                    ['`with_subelements`', '`loop: "{{ query(\'subelements\', users, \'keys\') }}"`'],
                    ['`with_first_found`', '`loop: "{{ query(\'first_found\', paths) }}"`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'dict2items, loop_control, until',
                  lang: 'yaml',
                  code: '- name: Создать пользователей из словаря\n  ansible.builtin.user:\n    name: "{{ item.key }}"\n    shell: "{{ item.value.shell }}"\n  loop: "{{ users | dict2items }}"\n  loop_control:\n    label: "{{ item.key }}"\n    index_var: user_index\n\n- name: Дождаться готовности API\n  ansible.builtin.uri:\n    url: http://127.0.0.1:8000/healthz\n    status_code: 200\n  register: api\n  until: api.status == 200\n  retries: 30\n  delay: 2\n  changed_when: false\n\n- name: Перезапустить только те сервисы, где изменился конфиг\n  ansible.builtin.service:\n    name: "{{ item }}"\n    state: restarted\n  loop: "{{ changed_services }}"',
                },
                {
                  type: 'note',
                  text: '`when` внутри цикла отсекает отдельные элементы: в RECAP увидите `skipped=N`, а не «задача не выполнялась». Если фильтрация известна заранее, чище `loop: "{{ packages | selectattr(\'state\', \'eq\', \'absent\') | list }}"` — меньше итераций и понятнее diff. Для секретов в цикле ставьте `no_log: true` на задачу, иначе значения попадут в вывод и логи.',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l7',
          title: 'Роли: структура и переиспользование',
          minutes: 30,
          steps: [
            {
              id: 'ans-l7-s1',
              title: 'Стандартная структура роли',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Роль — это «упаковка» для задач, переменных, шаблонов и handlers, сгруппированных по смыслу («nginx», «postgresql», «app»). Стандартная структура директорий позволяет переиспользовать роль в разных playbooks без копипасты.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'roles/nginx/',
                  code: 'roles/nginx/\n├── tasks/main.yml          # задачи\n├── handlers/main.yml       # handlers\n├── templates/nginx.conf.j2 # Jinja2-шаблоны\n├── files/                  # статические файлы\n├── vars/main.yml           # переменные с высоким приоритетом\n├── defaults/main.yml       # переменные с низким приоритетом (переопределяемые)\n├── meta/main.yml           # зависимости от других ролей\n└── README.md',
                },
                {
                  type: 'mermaid',
                  caption: 'Playbook вызывает роли',
                  code: 'graph TD\n  Playbook["site.yml"] --> R1["role: nginx"]\n  Playbook --> R2["role: postgresql"]\n  Playbook --> R3["role: app"]\n  R1 --> T1["tasks/main.yml"]\n  R1 --> H1["handlers/main.yml"]\n  R1 --> TPL["templates/nginx.conf.j2"]\n  TPL -->|"рендерится с vars"| F1["/etc/nginx/nginx.conf"]',
                },
                {
                  type: 'list',
                  items: [
                    '`tasks/main.yml` — основной список задач',
                    '`handlers/main.yml` — handlers (reload/restart)',
                    '`templates/*.j2` — Jinja2-шаблоны',
                    '`files/` — статика для `copy`',
                    '`defaults/main.yml` — легко переопределяемые значения',
                    '`vars/main.yml` — значения, которые почти не меняют',
                    '`meta/main.yml` — зависимости (`dependencies:`)',
                  ],
                },
                {
                  type: 'p',
                  text: '**Роль — это контракт, а не просто папка с tasks.** Публичный интерфейс роли — `defaults/main.yml`: всё, что пользователь может захотеть поменять. `vars/main.yml` — внутренние константы с высоким приоритетом, которые не должны «переезжать» из inventory. `meta/main.yml` объявляет зависимости, минимальную версию Ansible и платформы. С Ansible 2.11 в `meta/argument_specs.yml` можно описать типы и обязательность переменных — роль сама провалидирует вход и упадёт с понятным сообщением вместо `undefined variable` в середине.',
                },
                {
                  type: 'code',
                  caption: 'Каркас роли, который переживёт переиспользование',
                  lang: 'text',
                  code: 'roles/nginx/\n├── defaults/main.yml        # публичные значения по умолчанию\n├── vars/main.yml            # внутренние константы (высокий приоритет)\n├── tasks/main.yml           # точка входа, только include/import\n├── handlers/main.yml\n├── templates/nginx.conf.j2\n├── files/index.html\n├── meta/main.yml\n├── meta/argument_specs.yml\n└── molecule/default/        # тесты роли',
                },
                {
                  type: 'code',
                  caption: 'meta/main.yml и входная валидация',
                  lang: 'yaml',
                  code: 'galaxy_info:\n  role_name: nginx\n  author: platform-team\n  min_ansible_version: "2.16"\n  platforms:\n    - name: Ubuntu\n      versions: [jammy, noble]\ndependencies:\n  - role: common\n    vars:\n      common_timezone: UTC\n\n# meta/argument_specs.yml\nargument_specs:\n  main:\n    short_description: Установка и настройка nginx\n    options:\n      nginx_port:\n        type: int\n        required: false\n        default: 80\n      nginx_ssl_enabled:\n        type: bool\n        default: false',
                },
                {
                  type: 'note',
                  text: 'Главная ловушка: положить настраиваемый параметр в `vars/` — тогда `group_vars` его не переопределит, потому что vars роли в иерархии выше. Второе: `meta`-зависимости выполняются до задач роли и только один раз, даже если роль вызвана дважды (пока не выставлен `allow_duplicates`). Каталог ролей задаётся `roles_path` в `ansible.cfg`, а роли из коллекций доступны как `namespace.collection.role`.',
                },
              ],
            },
            {
              id: 'ans-l7-s2',
              title: 'Использование роли',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'roles/nginx/tasks/main.yml',
                  code: '---\n- name: Установить nginx\n  apt:\n    name: nginx\n    state: present\n\n- name: Конфиг\n  template:\n    src: nginx.conf.j2\n    dest: /etc/nginx/nginx.conf\n    mode: "0644"\n  notify: reload nginx\n\n- name: Запустить\n  service:\n    name: nginx\n    state: started\n    enabled: true',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'roles/nginx/handlers/main.yml',
                  code: '---\n- name: reload nginx\n  service:\n    name: nginx\n    state: reloaded',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'roles/nginx/defaults/main.yml',
                  code: '---\nnginx_worker_processes: auto\nnginx_worker_connections: 1024\nnginx_port: 80',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'site.yml — вызов роли',
                  code: '---\n- hosts: web\n  become: true\n  roles:\n    - nginx\n\n# Или через tasks/include:\n- hosts: web\n  become: true\n  tasks:\n    - name: Nginx\n      include_role:\n        name: nginx\n      vars:\n        nginx_port: 8080   # переопределяем default',
                },
                {
                  type: 'p',
                  text: '**Три способа подключить роль — три разных момента выполнения.** `roles:` и `import_role` — статика: задачи вставляются при разборе, теги и `when` наследуются, роль видна в `--list-tasks`. `include_role` — динамика: имя может быть вычислено, но теги нужно явно протаскивать через `apply: tags`. `vars:` у `include_role` — это role params, один из самых высоких уровней приоритета (ниже только include params и extra vars), поэтому они перебивают `vars/` роли и inventory.',
                },
                {
                  type: 'code',
                  caption: 'site.yml: статическая роль, динамическая с параметрами, зависимости',
                  lang: 'yaml',
                  code: '- hosts: web\n  become: true\n  roles:\n    - role: nginx\n      vars:\n        nginx_port: 8080\n      tags: [nginx]\n\n  tasks:\n    - name: Роль app с параметрами времени выполнения\n      ansible.builtin.include_role:\n        name: app\n        apply:\n          tags: [app]\n      vars:\n        app_version: "1.4.2"\n        app_env: production\n      tags: [app]\n\n    - name: Перезапустить приложение только на новом хосте\n      ansible.builtin.import_role:\n        name: app\n        tasks_from: register.yml\n      when: app_registered is not defined',
                },
                {
                  type: 'table',
                  caption: 'roles: против import_role и include_role',
                  head: ['Способ', 'Когда разворачивается', 'Теги/ when', 'Цикл'],
                  rows: [
                    ['`roles:`', 'при разборе', 'наследуются всеми задачами', 'нет'],
                    ['`import_role`', 'при разборе', 'наследуются', 'нет'],
                    ['`include_role`', 'при выполнении', 'нужен `apply`', 'да, `loop`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Handler-ы ролей живут в пространстве play, поэтому две роли с handler-ом `restart nginx` — конфликт: переименуйте (`nginx | restart`) или используйте `listen`. `--list-tasks` покажет развёрнутые статические роли, но не динамические. Полезно: `ansible-galaxy role init myrole` создаёт каркас, `ansible-galaxy role install -r roles/requirements.yml -p roles` ставит внешние роли с фиксацией версии.',
                },
              ],
            },
            {
              id: 'ans-l7-s3',
              title: 'Проверь себя: роли',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужны роли в Ansible?',
                options: [
                  { id: 'a', text: 'Ускоряют выполнение' },
                  { id: 'b', text: 'Упаковывают задачи/переменные/handlers по смыслу для переиспользования' },
                  { id: 'c', text: 'Требуются для работы inventory' },
                  { id: 'd', text: 'Заменяют playbook' },
                ],
                correct: ['b'],
                explanation:
                  'Роль — это переиспользуемый «модуль»: nginx, postgresql, app. Один раз написали — используете в 10 playbooks. Внутри роли стандартная структура: tasks, handlers, templates, defaults, vars, meta.',
              },
            },
            {
              id: 'ans-l7-s4',
              title: 'Проверь себя: структура',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте директорию роли и её содержимое',
                pairs: [
                  { left: 'tasks/', right: 'Основные задачи (main.yml)' },
                  { left: 'handlers/', right: 'Handler-задачи (reload/restart)' },
                  { left: 'templates/', right: 'Jinja2-шаблоны для template' },
                  { left: 'defaults/', right: 'Легко переопределяемые переменные' },
                ],
                explanation:
                  '`tasks/` — что делать. `handlers/` — реакции на изменения. `templates/` — Jinja2. `defaults/` — значения по умолчанию (низкий приоритет). `vars/` — высокий приоритет. `meta/` — зависимости.',
              },
            },
            {
              id: 'ans-l7-s5',
              title: 'Проверь себя: defaults vs vars',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Вы пишете роль для переиспользования. Куда положить `nginx_port: 80`, чтобы пользователь роли мог легко переопределить значение?',
                options: [
                  { id: 'a', text: 'tasks/main.yml — прямо в задаче' },
                  { id: 'b', text: 'vars/main.yml — «настройки, которые почти не меняют»' },
                  { id: 'c', text: 'defaults/main.yml — легко переопределяемые значения' },
                  { id: 'd', text: 'handlers/main.yml' },
                ],
                correct: ['c'],
                explanation:
                  '`defaults/` — низший приоритет, легко переопределяется через `include_role: vars:`, inventory `group_vars`, play `vars:`. `vars/` — высокий приоритет, переопределить сложнее. Правило: всё, что пользователь роли захочет поменять — в `defaults/`.',
              },
            },
          ],
        },
        {
          id: 'ans-l8',
          title: 'Jinja2 в шаблонах',
          minutes: 25,
          steps: [
            {
              id: 'ans-l8-s1',
              title: 'Переменные и выражения',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'jinja2',
                  caption: 'templates/nginx.conf.j2',
                  code: 'user www-data;\nworker_processes {{ nginx_worker_processes }};\n\nevents {\n    worker_connections {{ nginx_worker_connections }};\n}\n\nhttp {\n    server {\n        listen {{ nginx_port }};\n        server_name {{ ansible_hostname }};\n\n        location / {\n            proxy_pass http://127.0.0.1:{{ app_port | default(8000) }};\n        }\n    }\n}',
                },
                {
                  type: 'list',
                  items: [
                    '`{{ var }}` — подставить переменную',
                    '`{{ var | default(8000) }}` — значение по умолчанию, если переменная не задана',
                    '`{{ var | upper }}`, `| lower`, `| length` — фильтры',
                    '`{% if cond %}...{% endif %}` — условие',
                    '`{% for item in list %}...{% endfor %}` — цикл',
                    '`{# comment #}` — комментарий (не попадёт в файл)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Jinja2 — это тот же движок, что в Flask/Django. В Ansible переменные из inventory, `vars`, `defaults` доступны в шаблоне автоматически. `ansible_facts` — тоже (`ansible_hostname`, `ansible_default_ipv4.address`).',
                },
                {
                  type: 'p',
                  text: '**Jinja2 в Ansible — это не только шаблоны файлов.** Любая строка в playbook проходит через шаблонизатор: `{{ }}` — выражение, `{% %}` — оператор. Ansible добавляет к стандартному Jinja2 фильтры (`to_json`, `combine`, `dict2items`, `regex_replace`) и тесты (`is defined`, `is version`). Неопределённая переменная по умолчанию — фатальная ошибка рендеринга; `| default(...)` и `| mandatory` управляют этим явно. Ansible-шаблоны рендерятся на control node, поэтому `lookup(\'file\')` читает файл контроллера, а не целевого хоста.',
                },
                {
                  type: 'table',
                  caption: 'Фильтры, которые встречаются постоянно',
                  head: ['Выражение', 'Результат'],
                  rows: [
                    ['`port \\| default(80)`', '80, если переменной нет'],
                    ['`db_pass \\| mandatory`', 'падение с сообщением, если нет'],
                    ['`enabled \\| bool`', 'строгий boolean из строки'],
                    ['`users \\| dict2items`', 'список `{key, value}` для loop'],
                    ['`conf \\| combine(override)`', 'слияние словарей'],
                    ['`items \\| selectattr(\'state\', \'eq\', \'present\')`', 'фильтрация объектов'],
                    ['`names \\| map(attribute=\'name\') \\| join(\',\')`', '«a,b,c»'],
                    ['`text \\| regex_replace(\'^#\', \'\')`', 'замена по regex'],
                    ['`data \\| to_nice_yaml`', 'YAML-представление'],
                    ['`secret \\| b64encode`', 'base64 без переносов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Выражения, которые лучше держать в vars, а не в задаче',
                  lang: 'jinja2',
                  code: '{% set upstreams = groups[\'app\'] | sort %}\n{% set port = app_port | default(8000) %}\nserver {\n    listen {{ nginx_port | int }};\n    server_name {{ server_name | mandatory }};\n{% for host in upstreams %}\n    # {{ loop.index }}/{{ loop.length }}: {{ host }}\n    server {{ host }}:{{ port }};\n{% endfor %}\n}',
                },
                {
                  type: 'note',
                  text: '`{{ }}` внутри кавычек всегда даёт строку, поэтому `"{{ port }}" == 80` может быть ложью, а `"{{ port }}" | int == 80` — правдой. Если в шаблон нужно вставить сам `{{ }}` (nginx, Go-темплейты, JS), используйте заголовок `#jinja2: variable_start_string:\'[%\', variable_end_string:\'%]\'`. `!unsafe` запрещает шаблонизацию значения целиком.',
                },
              ],
            },
            {
              id: 'ans-l8-s2',
              title: 'Условия и циклы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'jinja2',
                  caption: 'Условия и циклы в шаблоне',
                  code: '{% if nginx_ssl_enabled %}\nserver {\n    listen 443 ssl;\n    ssl_certificate /etc/ssl/{{ domain }}.crt;\n    ssl_certificate_key /etc/ssl/{{ domain }}.key;\n}\n{% else %}\nserver {\n    listen 80;\n}\n{% endif %}\n\nupstream app {\n{% for host in groups[\'app\'] %}\n    server {{ host }}:{{ app_port }};\n{% endfor %}\n}',
                },
                {
                  type: 'code',
                  lang: 'jinja2',
                  caption: 'Использование групп из inventory',
                  code: '{# groups[\'app\'] — все хосты группы app из inventory #}\n{% for host in groups[\'app\'] %}\n  server {{ host }}:8000;\n{% endfor %}',
                },
                {
                  type: 'note',
                  text: '`groups` — магическая переменная Ansible: `groups[\'web\']` даёт список всех хостов группы web. `hostvars[host][\'ansible_default_ipv4\'][\'address\']` — IP конкретного хоста. Классика для генерации upstream-блоков nginx и HAProxy.',
                },
                {
                  type: 'p',
                  text: '**Управляющие конструкции Jinja2 отвечают за структуру конфига, а не за данные.** `{% if %}`/`{% elif %}`/`{% else %}` включают блоки, `{% for %}` генерирует повторяющиеся секции, `{% set %}` и `{% macro %}` убирают копипасту, `{% raw %}` защищает литералы. Внутри цикла доступны `loop.index`, `loop.index0`, `loop.first`, `loop.last`, `loop.length`. Для накопления значений через `{% set %}` нужен `namespace()` — иначе присваивание внутри цикла не выйдет наружу.',
                },
                {
                  type: 'code',
                  caption: 'Upstream с запятыми, сортировкой и макросом',
                  lang: 'jinja2',
                  code: '{% macro upstream_entry(host, port) -%}\n    server {{ host }}:{{ port }} max_fails=3 fail_timeout=5s;\n{%- endmacro %}\n\nupstream app_backend {\n{% for host in groups[\'app\'] | sort %}\n{{ upstream_entry(host, app_port | default(8000)) }}\n{% endfor %}\n}\n\n{% set ns = namespace(has_ssl=false) %}\n{% for vhost in vhosts if vhost.ssl %}\n{% set ns.has_ssl = true %}\nserver {\n    listen 443 ssl;\n    server_name {{ vhost.name }};\n    ssl_certificate {{ vhost.cert }};\n}\n{% endfor %}\n{% if not ns.has_ssl %}\n# SSL не настроен ни для одного vhost\n{% endif %}',
                },
                {
                  type: 'note',
                  text: 'Порядок обхода коллекций должен быть детерминирован: `groups[\'app\'] | sort`, `hostvars | dictsort`. Без сортировки порядок может меняться между запусками, файл будет «меняться» каждый раз, и вы получите ложный `changed` и лишние перезапуски. `{%- ... -%}` убирает лишние пустые строки, что важно для конфигов, которые чувствительны к форматированию.',
                },
              ],
            },
            {
              id: 'ans-l8-s3',
              title: 'Проверь себя: Jinja2',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `{{ nginx_port | default(80) }}` в Jinja2-шаблоне?',
                options: [
                  { id: 'a', text: 'Всегда подставляет 80' },
                  { id: 'b', text: 'Подставляет nginx_port, а если переменная не задана — 80' },
                  { id: 'c', text: 'Проверяет, что nginx_port = 80' },
                  { id: 'd', text: 'Это синтаксическая ошибка' },
                ],
                correct: ['b'],
                explanation:
                  '`| default(80)` — фильтр «значение по умолчанию». Если `nginx_port` определён — подставит его. Если нет — 80. Защищает шаблон от `undefined variable`.',
              },
            },
            {
              id: 'ans-l8-s4',
              title: 'Проверь себя: groups',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая магическая переменная Ansible содержит словарь всех групп inventory? (одно слово)',
                accepted: ['groups'],
                placeholder: 'одно слово',
                hint: 'группы во множественном числе',
                explanation:
                  '`groups` — словарь: `groups[\'web\']` → список хостов группы web. Используется в шаблонах для генерации upstream/backend-списков. Парная: `group_names` — группы, в которые входит текущий хост.',
              },
            },
            {
              id: 'ans-l8-s5',
              title: 'Практика: Jinja2-цикл на Python',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Jinja2-цикл `{% for host in hosts %}server {{ host }}:8000;{% endfor %}` — это генератор списка строк. Реализуйте эквивалент на Python: та же логика, только без шаблонизатора.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'hosts = ["10.0.0.1", "10.0.0.2", "10.0.0.3"]\n\n# Задача: реализовать render_upstream(hosts) —\n# вернуть строку вида:\n#   "server 10.0.0.1:8000; server 10.0.0.2:8000; server 10.0.0.3:8000;"\n# (строки через пробел).\n# Аналог Jinja2:\n#   {% for h in hosts %}server {{ h }}:8000; {% endfor %}\ndef render_upstream(hosts):\n    pass\n\nresult = render_upstream(hosts)\nprint(result)\n',
                    task: 'Реализуйте `render_upstream(hosts)` — вернуть строку с `server <host>:8000;` для каждого хоста, строки через пробел.',
                    solution:
                      'hosts = ["10.0.0.1", "10.0.0.2", "10.0.0.3"]\n\ndef render_upstream(hosts):\n    return " ".join(f"server {h}:8000;" for h in hosts)\n\nresult = render_upstream(hosts)\nprint(result)',
                    expected: {
                      type: 'stdout',
                      value: 'server 10.0.0.1:8000; server 10.0.0.2:8000; server 10.0.0.3:8000;',
                    },
                    hint: '" ".join(f"server {h}:8000;" for h in hosts)',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном Jinja2 пробелы и переводы строк управляются через `{%- -%}` и `{{ ... }}`. Но принцип «пройти по списку и склеить» — тот же. Понимая его, вы легко читаете шаблоны nginx upstream, HAProxy backend, Consul service discovery.',
                },
                {
                  type: 'p',
                  text: '**Что на самом деле делает `template`.** Контроллер рендерит `.j2` с переменными хоста, считает checksum результата и сравнивает с checksum файла на хосте. Если совпало — `ok` без передачи файла. Если нет — рендер кладётся во временный файл, прогоняется `validate`, и только после успеха атомарно перемещается на место с правами и владельцем. Отсюда: рендер всегда идёт на control node (файлы и lookup доступны там), а `validate` выполняется на целевом хосте с путём `%s`.',
                },
                {
                  type: 'code',
                  caption: 'template с валидацией и явным контролем содержимого',
                  lang: 'yaml',
                  code: '- name: Конфиг nginx\n  ansible.builtin.template:\n    src: nginx.conf.j2\n    dest: /etc/nginx/nginx.conf\n    owner: root\n    group: root\n    mode: "0644"\n    backup: true\n    validate: /usr/sbin/nginx -t -c %s\n    lstrip_blocks: true\n    trim_blocks: true\n  notify: reload nginx\n\n- name: Отрендерить в переменную (без файла)\n  ansible.builtin.debug:\n    msg: >-\n      {{ lookup(\'ansible.builtin.template\', \'nginx.conf.j2\') }}',
                },
                {
                  type: 'note',
                  text: 'Ошибка `undefined variable` в шаблоне валит задачу до записи файла — это безопасно. `ansible_managed` в шаблоне добавляет предупреждение «не редактировать вручную», но меняет содержимое; если шаблон сравнивается с эталоном в тесте, предупреждение нужно отключить. Проверять рендер удобно `ansible-playbook --check --diff`: diff покажет именно то, что попадёт в файл.',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l9',
          title: 'template, copy, file: управление файлами',
          minutes: 25,
          steps: [
            {
              id: 'ans-l9-s1',
              title: 'Три модуля для файлов',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Модуль', 'Когда'],
                  rows: [
                    ['copy', 'Статический файл с control node на хост (не меняется)'],
                    ['template', 'Jinja2-шаблон с переменными (конфиг)'],
                    ['file', 'Каталог, права, symlink, отсутствие (без содержимого)'],
                    ['lineinfile', 'Заменить/добавить одну строку в существующем файле'],
                    ['blockinfile', 'Заменить/добавить блок (с маркерами)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'copy с правами и backup',
                  code: '- name: Конфиг приложения\n  copy:\n    src: files/app.conf\n    dest: /etc/app/app.conf\n    owner: app\n    group: app\n    mode: "0640"\n    backup: true           # бэкап старой версии\n    validate: /usr/sbin/app --check-config %s   # проверить до применения\n  notify: restart app',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'file для каталогов',
                  code: '- name: Каталог для логов\n  file:\n    path: /var/log/myapp\n    state: directory\n    owner: app\n    group: app\n    mode: "0755"\n\n- name: Symlink\n  file:\n    src: /etc/app/app.conf.prod\n    dest: /etc/app/app.conf\n    state: link\n\n- name: Удалить старый конфиг\n  file:\n    path: /etc/app/old.conf\n    state: absent',
                },
                {
                  type: 'p',
                  text: '**Три модуля — три уровня контроля.** `copy` передаёт байты и сравнивает sha1: одинаковый файл не перезаписывается. `template` рендерит Jinja2 и сравнивает checksum рендера. `file` вообще не работает с содержимым: он управляет типом объекта (`directory`, `link`, `touch`, `absent`), правами, владельцем и рекурсией. Для «файл есть — не трогать» используют `creates` или `stat` + `when`, а для «скачать и проверить» — `get_url` с `checksum`.',
                },
                {
                  type: 'table',
                  caption: 'Гарантии модулей',
                  head: ['Модуль', 'Идемпотентность', 'Особенность'],
                  rows: [
                    ['`copy`', 'по checksum', '`backup`, `remote_src`, `content`'],
                    ['`template`', 'по checksum рендера', '`validate`, `trim_blocks`'],
                    ['`file`', 'по состоянию', '`recurse`, символьные режимы'],
                    ['`lineinfile`', 'по строке', 'последнее совпадение, `backrefs`'],
                    ['`blockinfile`', 'по маркерам', 'блок с `BEGIN/END`'],
                    ['`get_url`', 'по `checksum`', 'скачивание на хост'],
                    ['`unarchive`', 'по `creates`', '`remote_src`, `creates`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Права, рекурсия и символические режимы',
                  lang: 'yaml',
                  code: '- name: Каталог логов с рекурсивными правами\n  ansible.builtin.file:\n    path: /var/log/app\n    state: directory\n    owner: app\n    group: app\n    mode: "u=rwx,g=rx,o="\n    recurse: true\n\n- name: Конфиг из строки, без файла-источника\n  ansible.builtin.copy:\n    content: |\n      log_level=info\n      workers=4\n    dest: /etc/app/app.conf\n    mode: "0640"\n    backup: true\n\n- name: Симлинк на актуальную версию\n  ansible.builtin.file:\n    src: /opt/app/releases/1.4.2\n    dest: /opt/app/current\n    state: link\n    force: true',
                },
                {
                  type: 'note',
                  text: 'Режим всегда указывайте строкой: `mode: "0644"`. Без кавычек YAML 1.1 разберёт `0644` как восьмеричное число и может дать неожиданный результат. `preserve: true` в `copy` копирует права и владельца с источника, но тогда изменения прав на источнике меняют поведение; для конфигов надёжнее задавать `owner`/`group`/`mode` явно.',
                },
              ],
            },
            {
              id: 'ans-l9-s2',
              title: 'lineinfile и validate',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'lineinfile',
                  code: '# Заменить/добавить параметр в sshd_config\n- name: Отключить пароль для root\n  lineinfile:\n    path: /etc/ssh/sshd_config\n    regexp: \'^PermitRootLogin\'\n    line: \'PermitRootLogin no\'\n    validate: /usr/sbin/sshd -t -f %s\n  notify: restart sshd',
                },
                {
                  type: 'note',
                  text: '`validate` — критичная опция: запускает проверку синтаксиса ДО замены файла. Если конфиг сломан — Ansible откатит изменение и упадёт. Без `validate` можно «положить» sshd или nginx с невалидным конфигом.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'blockinfile',
                  code: '- name: Настройки в nginx.conf\n  blockinfile:\n    path: /etc/nginx/nginx.conf\n    marker: "# {mark} ANSIBLE MANAGED BLOCK"\n    block: |\n      client_max_body_size 20m;\n      keepalive_timeout 65;',
                },
                {
                  type: 'p',
                  text: '**`lineinfile` — это не «правка файла», а «найди и замени последнее совпадение либо добавь».** Модуль читает файл целиком, ищет `regexp` (или точную `line`), заменяет последнее совпадение и перезаписывает файл. Отсюда правила: `regexp` должен быть заякорен (`^PermitRootLogin\\s+`), иначе можно зацепить комментарий; несколько совпадений — правится только последнее; если нужна замена всех вхождений, берите `replace`. `backrefs: true` использует группы `regexp` в `line` и ничего не добавляет, если шаблон не найден.',
                },
                {
                  type: 'table',
                  caption: 'Аргументы lineinfile',
                  head: ['Аргумент', 'Поведение'],
                  rows: [
                    ['`regexp`', 'шаблон поиска строки'],
                    ['`line`', 'чем заменить/что добавить'],
                    ['`state: absent`', 'удалить совпавшие строки'],
                    ['`insertafter` / `insertbefore`', 'куда вставлять новую строку'],
                    ['`backrefs: true`', 'подстановка `\\1` и запрет вставки'],
                    ['`firstmatch: true`', 'заменить первое совпадение'],
                    ['`create: true`', 'создать файл, если его нет'],
                    ['`validate`', 'команда проверки до замены'],
                    ['`mode`, `owner`, `group`', 'права после записи'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Точечные правки без сюрпризов',
                  lang: 'yaml',
                  code: '- name: Запретить root-логин по паролю\n  ansible.builtin.lineinfile:\n    path: /etc/ssh/sshd_config\n    regexp: \'^#?\\s*PermitRootLogin\\s+\'\n    line: \'PermitRootLogin prohibit-password\'\n    validate: /usr/sbin/sshd -t -f %s\n    backup: true\n  notify: restart sshd\n\n- name: Заменить все вхождения (а не последнее)\n  ansible.builtin.replace:\n    path: /etc/app/app.conf\n    regexp: \'^workers=\\d+\'\n    replace: \'workers=8\'\n\n- name: Управляемый блок в чужом конфиге\n  ansible.builtin.blockinfile:\n    path: /etc/nginx/nginx.conf\n    marker: "# {mark} ANSIBLE MANAGED: gzip"\n    block: |\n      gzip on;\n      gzip_types text/css application/json;',
                },
                {
                  type: 'note',
                  text: '`%s` в `validate` подставляет путь временного файла — команда обязана принимать конфиг аргументом (`nginx -t -c %s`, `sshd -t -f %s`). В check mode временный файл не создаётся, поэтому проверка конфига происходит только при реальной записи — «зелёный» check не гарантирует валидность. И не забывайте: `lineinfile` перезаписывает весь файл, поэтому для больших файлов и частых правок он дороже `replace`.',
                },
              ],
            },
            {
              id: 'ans-l9-s3',
              title: 'Проверь себя: validate',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен `validate` в модуле `copy`/`template`?',
                options: [
                  { id: 'a', text: 'Ускоряет копирование' },
                  { id: 'b', text: 'Проверяет синтаксис файла ДО замены, откатывает если невалиден' },
                  { id: 'c', text: 'Шифрует файл' },
                  { id: 'd', text: 'Создаёт бэкап' },
                ],
                correct: ['b'],
                explanation:
                  '`validate: nginx -t -c %s` (или sshd -t) — проверка конфига до применения. Если проверка падает — файл не заменяется, система остаётся рабочей. Без `validate` можно положить сервис «невалидным» конфигом.',
              },
            },
            {
              id: 'ans-l9-s4',
              title: 'Проверь себя: модули файлов',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте модуль и задачу',
                pairs: [
                  { left: 'copy', right: 'Скопировать статический файл' },
                  { left: 'template', right: 'Отрендерить Jinja2-шаблон' },
                  { left: 'file', right: 'Создать каталог / symlink / удалить' },
                  { left: 'lineinfile', right: 'Заменить одну строку в файле' },
                ],
                explanation:
                  '`copy` — статика. `template` — Jinja2. `file` — структура ФС (каталоги, права, symlink). `lineinfile` — одна строка. `blockinfile` — блок. Выбор — по задаче.',
              },
            },
            {
              id: 'ans-l9-s5',
              title: 'Проверь себя: validate спасает sshd',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Вы добавили `validate: /usr/sbin/sshd -t -f %s` в задачу `lineinfile` для `/etc/ssh/sshd_config`. Какой сценарий теперь защищён?',
                options: [
                  { id: 'a', text: 'Если Ansible потеряет SSH-ключ — он восстановится автоматически' },
                  { id: 'b', text: 'Если новое значение сломает синтаксис sshd_config, файл не будет заменён — доступ по SSH не потеряется' },
                  { id: 'c', text: 'Проверка ускорит lineinfile' },
                  { id: 'd', text: 'validate сработает только на Ubuntu' },
                ],
                correct: ['b'],
                explanation:
                  'Классический инцидент: lineinfile пишет опечатку в sshd_config, sshd перезапускается и не стартует — доступ потерян, только через консоль восстанавливать. `validate` проверяет конфиг ПЕРЕД заменой — если невалиден, задача падает, но старая конфигурация остаётся рабочей.',
              },
            },
          ],
        },
        {
          id: 'ans-l10',
          title: 'Приоритет переменных',
          minutes: 25,
          steps: [
            {
              id: 'ans-l10-s1',
              title: 'Откуда берутся переменные',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Приоритет (упрощённо, от низшего к высшему)',
                  code: 'graph LR\n  D["role defaults"] -->|"1<br/>низший"| X["..."]\n  X --> GI["group_vars/all"]\n  GI --> GH["group_vars/web"]\n  GH --> HV["host_vars/web1"]\n  HV --> PV["play vars"]\n  PV --> EV["extra vars -e"]\n  EV -->|"6<br/>высший"| Done["Итог"]',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Порядок загрузки',
                  code: 'role/defaults/main.yml           ← самый низкий приоритет\ninventory group_vars/all\ninventory group_vars/<group>\ninventory host_vars/<host>\nplaybook vars\nrole vars/main.yml\nset_fact / register\n-e / --extra-vars               ← самый высокий приоритет',
                },
                {
                  type: 'note',
                  text: 'Правило: `defaults` — «значения по умолчанию, которые можно переопределить». `vars` — «настройки, которые почти не меняют». Если нужно быстро переопределить всё для теста — `-e`. На собеседовании: «где хранить переменные, которые меняются между окружениями?» — `group_vars/<env>` или `host_vars`.',
                },
                {
                  type: 'p',
                  text: '**Переменные не «переопределяются», а собираются по слоям.** VariableManager для каждого хоста и каждой задачи строит итоговый словарь: источники применяются от низшего приоритета к высшему, побеждает последний. Скаляры заменяются целиком, словари по умолчанию не сливаются — именно поэтому `group_vars` с одним ключом «затирает» весь словарь из `defaults`, а не дополняет его. Слияние делают явно: `combine()` в Jinja2 или отдельные ключи.',
                },
                {
                  type: 'table',
                  caption: 'Иерархия переменных (официальные 22 уровня, основные)',
                  head: ['Уровень', 'Источник', 'Комментарий'],
                  rows: [
                    ['2', 'role defaults', 'самый низкий, публичный API роли'],
                    ['3–4', 'inventory group vars (group_vars/all)', 'общее для окружения'],
                    ['6', 'inventory group_vars/<group>', 'специфика группы'],
                    ['9–10', 'inventory host_vars/<host>', 'специфика хоста'],
                    ['11', 'facts / кэш set_fact', 'факты перебивают host_vars'],
                    ['12', 'play vars', '`vars:` на уровне play'],
                    ['14', 'vars_files', 'внешние YAML-файлы'],
                    ['15', 'role vars', 'выше inventory, ниже play vars'],
                    ['16–17', 'block / task vars', 'локальный контекст'],
                    ['18', 'include_vars', 'загрузка во время выполнения'],
                    ['19', 'set_fact / register', 'живут до конца запуска'],
                    ['20', 'role params', '`vars:` у include_role/roles'],
                    ['21', 'include params', 'параметры include'],
                    ['22', 'extra vars', '`-e`, перебивает всё'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Три неочевидных следствия. Первое: собранные факты (уровень 11) перебивают `group_vars` и `host_vars` — если в inventory задан `ansible_hostname`, реальный факт может его заменить. Второе: `role params` выше `set_fact`, поэтому `include_role: vars:` сильнее факта, установленного внутри роли. Третье: `set_fact` не сохраняется между запусками, пока не включён кэш фактов, — «вчера переменная была, сегодня нет» почти всегда про это.',
                },
              ],
            },
            {
              id: 'ans-l10-s2',
              title: 'group_vars и host_vars',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Структура',
                  code: 'inventory/\n├── production/\n│   ├── hosts.ini\n│   ├── group_vars/\n│   │   ├── all.yml            # для всех\n│   │   ├── web.yml            # для группы web\n│   │   └── db.yml\n│   └── host_vars/\n│       └── web1.example.com.yml   # для конкретного хоста\n└── staging/\n    └── ...',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'group_vars/web.yml',
                  code: '---\nhttp_port: 80\nnginx_worker_processes: 4\napp_port: 8000\n\n# Секреты — не здесь! См. ansible-vault (следующий урок)',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверить, что переменная применилась',
                  code: '# Посмотреть все переменные для хоста\nansible web1.example.com -m debug -a "var=hostvars[inventory_hostname]"\n\n# Отладка одной переменной\nansible web1.example.com -m debug -a "var=http_port"\n\n# Из playbook\n- debug:\n    var: http_port',
                },
                {
                  type: 'note',
                  text: 'Правило: `group_vars/all.yml` — общие настройки для всего окружения. `group_vars/<group>.yml` — специфика группы. `host_vars/<host>.yml` — редкие случаи, когда один хост отличается. Не дублируйте: если переменная одинакова для всех — в `all.yml`.',
                },
                {
                  type: 'p',
                  text: '**Где Ansible ищет `group_vars` и `host_vars`.** Рядом с inventory-источником (каталогом или файлом) и рядом с playbook. Это два разных набора, и между ними есть приоритет: `group_vars` рядом с playbook выше, чем рядом с inventory (уровни 5/7 против 3/6). Внутри каталога допустимы файлы `all.yml`, `<group>.yml` и подкаталоги `group_vars/<group>/*.yml`; расширения — `.yml`, `.yaml`, `.json`. Несколько `-i` объединяются, а переменные из более поздних источников перекрывают ранние.',
                },
                {
                  type: 'code',
                  caption: 'Раскладка, которую понимают все',
                  lang: 'text',
                  code: 'inventory/production/\n├── hosts.ini\n├── group_vars/\n│   ├── all.yml            # общее для окружения\n│   ├── all/               # или каталог с несколькими файлами\n│   │   ├── 10-common.yml\n│   │   └── 20-dns.yml\n│   ├── web.yml\n│   └── vault.yml          # зашифрован ansible-vault\n└── host_vars/\n    └── web1.example.com.yml\n\n# проверка: эффективные переменные одного хоста\n# ansible-inventory -i inventory/production --host web1.example.com',
                },
                {
                  type: 'note',
                  text: 'Не путайте окружения с группами: `group_vars/production/` — это каталог inventory, а `group_vars/all.yml` внутри него — переменные для всех хостов этого окружения. Секреты держите в отдельном `vault.yml`, чтобы `git diff` не показывал открытые значения. И не дублируйте: если значение одинаково для всех окружений, его место в `defaults` роли, а не в каждом inventory.',
                },
              ],
            },
            {
              id: 'ans-l10-s3',
              title: 'Проверь себя: приоритет',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какие переменные имеют самый ВЫСОКИЙ приоритет в Ansible?',
                options: [
                  { id: 'a', text: 'defaults роли' },
                  { id: 'b', text: 'group_vars' },
                  { id: 'c', text: '-e / --extra-vars' },
                  { id: 'd', text: 'vars роли' },
                ],
                correct: ['c'],
                explanation:
                  '`-e` (extra vars) — самый высокий приоритет. Их нельзя переопределить ничем в playbook. Порядок: defaults < group_vars < host_vars < play vars < vars роли < set_fact < extra_vars.',
              },
            },
            {
              id: 'ans-l10-s4',
              title: 'Проверь себя: group_vars',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Где хранить переменные, разные для staging и production?',
                options: [
                  { id: 'a', text: 'В `vars/main.yml` роли' },
                  { id: 'b', text: 'В `group_vars/all.yml`' },
                  { id: 'c', text: 'В `inventory/<env>/group_vars/`' },
                  { id: 'd', text: 'В `defaults/main.yml`' },
                ],
                correct: ['c'],
                explanation:
                  '`inventory/production/group_vars/` и `inventory/staging/group_vars/` — стандарт. Один и тот же playbook, разные inventory → разные значения. `-e` для разовых override, `defaults` — для значений «по умолчанию».',
              },
            },
            {
              id: 'ans-l10-s5',
              title: 'Практика: resolve переменной по приоритету',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ansible собирает финальное значение переменной по строгому порядку приоритета. Реализуйте resolve: на вход — словарь значений по источникам и список источников от низшего к высшему; на выход — итоговое значение (первое не-None с самого высокого приоритета).',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'priority = ["defaults", "group_vars", "host_vars", "play_vars", "extra_vars"]\n\nsources = {\n    "defaults":   80,\n    "group_vars": None,\n    "host_vars":  8080,\n    "play_vars":  None,\n    "extra_vars": 9090,\n}\n\n# Задача: реализовать resolve(sources, priority) —\n# вернуть значение из источника с САМЫМ ВЫСОКИМ приоритетом,\n# у которого значение не None.\n# Если все None — вернуть None.\ndef resolve(sources, priority):\n    pass\n\nresult = resolve(sources, priority)\nprint(result)\n',
                    task: 'Реализуйте `resolve(sources, priority)` — вернуть значение из источника с самым высоким приоритетом, у которого значение не `None`. Ожидаемо для этих данных: `9090` (extra_vars).',
                    solution:
                      'priority = ["defaults", "group_vars", "host_vars", "play_vars", "extra_vars"]\n\nsources = {\n    "defaults":   80,\n    "group_vars": None,\n    "host_vars":  8080,\n    "play_vars":  None,\n    "extra_vars": 9090,\n}\n\ndef resolve(sources, priority):\n    for src in reversed(priority):\n        if sources.get(src) is not None:\n            return sources[src]\n    return None\n\nresult = resolve(sources, priority)\nprint(result)',
                    expected: { type: 'stdout', value: '9090' },
                    hint: 'Итерируйте priority в обратном порядке; верните первое значение, которое не None',
                  },
                },
                {
                  type: 'note',
                  text: 'Именно поэтому `-e` (extra_vars) — «я главнее всех»: это последний источник в цепочке. Если в playbook что-то «не переопределяется» — проверьте, нет ли `extra_vars` в CI-скрипте. Классическая ловушка при отладке.',
                },
                {
                  type: 'p',
                  text: '**Отладка приоритета — это поиск победителя, а не догадки.** `ansible.builtin.debug: var=my_var` покажет, что реально видит задача; `ansible-inventory --host` — что пришло из inventory; `-vvv` печатает, какие файлы `group_vars`/`host_vars` подключены. Если значение не то, ищите сверху вниз: extra vars в CI (`-e`), role params, `set_fact`, затем файлы.',
                },
                {
                  type: 'code',
                  caption: 'Найти, кто переопределяет переменную',
                  lang: 'bash',
                  code: '# что видит ад-хок для хоста\nansible web1 -i inventory/production -m ansible.builtin.debug -a "var=my_var"\n\n# все переменные хоста, включая магические\nansible web1 -i inventory/production -m ansible.builtin.debug \\\n  -a "var=hostvars[inventory_hostname]"\n\n# что пришло только из inventory (без play vars)\nansible-inventory -i inventory/production --host web1\n\n# показать, какие vars-файлы подключились\nansible-playbook -i inventory/production site.yml -vvv 2>&1 | grep -i "vars"\n\n# передать файл целиком, с типами\nansible-playbook -i inventory/production site.yml -e @vars/prod-override.yml',
                },
                {
                  type: 'note',
                  text: '`-e key=value` передаёт строку, `-e \'{"key": 80}\'` и `-e @file.yml` сохраняют типы — это важно для `when: port | int > 1024`. Если переменная «не переопределяется», сначала проверьте, не задана ли она в `vars/main.yml` роли (уровень 15) или в `role params` (20), а уже потом в inventory. Пустой `-e` в CI-скрипте — самая частая причина «локально работает, в пайплайне нет».',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l11',
          title: 'ansible-vault и безопасность',
          minutes: 25,
          steps: [
            {
              id: 'ans-l11-s1',
              title: 'Шифрование секретов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Пароли БД, API-токены, ключи — нельзя хранить открытым текстом в Git. `ansible-vault` шифрует файл симметричным ключом (AES256). В репозитории лежит зашифрованный файл, пароль vault-а — вне репозитория (CI secrets, `.vault_pass`).',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Жизненный цикл vault',
                  code: '# Зашифровать новый файл (спросит пароль)\nansible-vault create group_vars/production/vault.yml\n\n# Зашифровать существующий\nansible-vault encrypt group_vars/production/secrets.yml\n\n# Расшифровать (осторожно!)\nansible-vault decrypt secrets.yml\n\n# Отредактировать (расшифрует → редактор → зашифрует)\nansible-vault edit group_vars/production/vault.yml\n\n# Сменить пароль\nansible-vault rekey vault.yml\n\n# Посмотреть, не расшифровывая\nansible-vault view vault.yml',
                },
                {
                  type: 'note',
                  text: '`encrypt` шифрует файл целиком. Для YAML-переменных удобнее `ansible-vault encrypt_string` — шифрует только значение, файл остаётся читаемым. Пример: `ansible-vault encrypt_string --name \'db_password\'` → вставите `!vault |` в `group_vars`.',
                },
                {
                  type: 'p',
                  text: '**Vault — это шифрование файла, а не менеджер секретов.** Ansible Vault шифрует содержимое AES-256 в режиме CTR ключом, выведенным из пароля через PBKDF2-HMAC-SHA256 с солью; заголовок `$ANSIBLE_VAULT;1.2;AES256;<vault-id>` хранит версию формата и метку ключа. Шифруется только содержимое: имя файла, структура YAML и факт наличия `!vault`-значения остаются видимыми. Пароль в репозиторий не попадает — он приходит из prompt, файла, скрипта или переменной окружения.',
                },
                {
                  type: 'table',
                  caption: 'Откуда взять пароль (vault-id)',
                  head: ['Источник', 'Синтаксис', 'Когда'],
                  rows: [
                    ['Интерактивно', '`--ask-vault-pass`', 'локально, один пароль'],
                    ['Помеченный prompt', '`--vault-id prod@prompt`', 'несколько окружений'],
                    ['Файл', '`--vault-id prod@~/.vault_pass`', 'CI, права 0600'],
                    ['Скрипт', '`--vault-id prod@./vault-pass.sh`', 'пароль из секрет-хранилища'],
                    ['Env + cfg', '`vault_password_file` в `ansible.cfg`', 'единые настройки команды'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Шифрование, точечные секреты и ротация ключа',
                  lang: 'bash',
                  code: '# файл целиком, с меткой окружения\nansible-vault encrypt --vault-id prod@prompt group_vars/prod/vault.yml\n\n# только значение: остальной YAML остаётся читаемым\nansible-vault encrypt_string --vault-id prod@prompt --stdin-name db_password \\\n  <<< \'super-secret\'\n\n# сменить пароль, не расшифровывая в файл\nansible-vault rekey --vault-id prod@prompt --new-vault-id prod@prompt \\\n  group_vars/prod/vault.yml\n\n# посмотреть, что внутри, не меняя файл\nansible-vault view group_vars/prod/vault.yml',
                },
                {
                  type: 'note',
                  text: 'Vault-id позволяет держать разные пароли для `dev` и `prod` в одном репозитории: у файла в заголовке записана метка, Ansible возьмёт соответствующий ключ. Ротация — `rekey`; после утечки пароля недостаточно сменить его, нужно перешифровать все файлы и считать старые значения скомпрометированными. И помните: `view`/`edit` пишут расшифрованный текст во временный файл — на общем хосте это риск.',
                },
              ],
            },
            {
              id: 'ans-l11-s2',
              title: 'Использование vault в playbook',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Запуск playbook с vault',
                  code: '# Спросит пароль\nansible-playbook -i inventory.ini site.yml --ask-vault-pass\n\n# Пароль из файла (для CI)\nansible-playbook -i inventory.ini site.yml --vault-password-file ~/.vault_pass\n\n# Или из переменной окружения\nexport ANSIBLE_VAULT_PASSWORD_FILE=~/.vault_pass\nansible-playbook -i inventory.ini site.yml',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Частичное шифрование: encrypt_string',
                  code: '# В group_vars/production/vault.yml\ndb_password: !vault |\n          $ANSIBLE_VAULT;1.1;AES256\n          66386439653236336...\n\n# В playbook — обычное использование\n- name: Подключиться к БД\n  postgresql_db:\n    login_password: "{{ db_password }}"\n    ...',
                },
                {
                  type: 'list',
                  items: [
                    '`.vault_pass` — НЕ коммитить в Git!',
                    'Пароль vault-а — в CI secrets (GitHub Actions, GitLab CI) или менеджере секретов',
                    '`.gitignore` — добавить `*.vault_pass`, `.vault_pass`',
                    'Для CI: `--vault-password-file` + файл из secrets',
                    'Альтернатива — внешние секреты: HashiCorp Vault, AWS Secrets Manager (через lookup)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Vault ≠ «секрет в безопасности навсегда». Пароль vault-а где-то лежит. В зрелых командах используют внешние секрет-хранилища (Vault, AWS Secrets Manager) через `lookup(\'aws_secret\', ...)`. ansible-vault — для маленьких команд и «базового» шифрования в Git.',
                },
                {
                  type: 'p',
                  text: '**Расшифровка происходит на control node.** Playbook и шаблоны видят открытые значения, на целевой хост уходят уже отрендеренные файлы с правами, которые вы задали. Отсюда требования: секретные задачи помечать `no_log: true`, файлы с секретами создавать с `mode: "0600"`, а в CI подавать пароль через файл или скрипт, а не через `--ask-vault-pass`. `no_log` скрывает аргументы и результат задачи в выводе, но не защищает от `debug`, который выводит переменную явно.',
                },
                {
                  type: 'code',
                  caption: 'CI: пароль из секретов, файл на время запуска',
                  lang: 'bash',
                  code: 'set -euo pipefail\numask 077\nprintf \'%s\' "$ANSIBLE_VAULT_PASSWORD" > /tmp/vault_pass\ntrap \'rm -f /tmp/vault_pass\' EXIT\n\nansible-playbook -i inventory/production site.yml \\\n  --vault-id prod@/tmp/vault_pass \\\n  --diff',
                },
                {
                  type: 'code',
                  caption: 'no_log и права на файл с секретом',
                  lang: 'yaml',
                  code: '- name: Записать креды приложения\n  ansible.builtin.template:\n    src: app.env.j2\n    dest: /etc/app/app.env\n    owner: app\n    group: app\n    mode: "0600"\n  no_log: true\n\n- name: Проверить, что секрет дошёл (без вывода значения)\n  ansible.builtin.stat:\n    path: /etc/app/app.env\n  register: env_file\n  no_log: true',
                },
                {
                  type: 'note',
                  text: 'Частые утечки: `debug: var=hostvars[inventory_hostname]` печатает все переменные, включая расшифрованные секреты; `-vvv` показывает аргументы задач; `set -x` в CI печатает команду с путём к файлу пароля. Для внешних хранилищ используйте lookup (`community.hashi_vault`, `amazon.aws.aws_secret`), а не копирование секретов в `group_vars`. Пароль vault-а в Git — это не «секрет в безопасности», а инцидент.',
                },
              ],
            },
            {
              id: 'ans-l11-s3',
              title: 'Проверь себя: vault',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `ansible-vault encrypt_string --name "db_password"`?',
                options: [
                  { id: 'a', text: 'Шифрует весь файл' },
                  { id: 'b', text: 'Шифрует только значение, которое вы вставите в YAML-файл' },
                  { id: 'c', text: 'Создаёт новый файл с паролем' },
                  { id: 'd', text: 'Меняет пароль vault' },
                ],
                correct: ['b'],
                explanation:
                  '`encrypt_string` шифрует одно значение (пароль, токен) и выдаёт `!vault |`-блок для вставки в YAML. Файл остаётся читаемым (кроме значения). Удобно для `group_vars`, где нужно скрыть только пароль, а не всё.',
              },
            },
            {
              id: 'ans-l11-s4',
              title: 'Проверь себя: безопасность',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что важно НЕ делать с ansible-vault в Git-репозитории?',
                options: [
                  { id: 'a', text: 'Коммитить `.vault_pass`' },
                  { id: 'b', text: 'Коммитить зашифрованный `vault.yml`' },
                  { id: 'c', text: 'Хранить пароль vault-а в README' },
                  { id: 'd', text: 'Расшифровывать секреты в CI логах' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  '`.vault_pass`, пароль в README, расшифровка в логах — утечка. Зашифрованный `vault.yml` в Git — норма. Пароль vault-а — в CI secrets / менеджере секретов, не в репозитории.',
              },
            },
            {
              id: 'ans-l11-s5',
              title: 'Проверь себя: где хранить пароль',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Где хранить пароль от ansible-vault для CI-пайплайна?',
                options: [
                  { id: 'a', text: 'В `.vault_pass` рядом с playbook, закоммитить в Git' },
                  { id: 'b', text: 'В CI-секретах (GitHub Actions secrets / GitLab CI variables) — файл создаётся на лету' },
                  { id: 'c', text: 'В README.md' },
                  { id: 'd', text: 'Прямо в playbook' },
                ],
                correct: ['b'],
                explanation:
                  'Пароль vault-а — только в secrets CI. На раннере шаг: `echo "$VAULT_PASS" > /tmp/.vault_pass`, потом `ansible-playbook --vault-password-file /tmp/.vault_pass`. В репозиторий — никогда. Коммит `.vault_pass` = немедленная утечка.',
              },
            },
          ],
        },
        {
          id: 'ans-l12',
          title: 'Collections и ansible-galaxy',
          minutes: 25,
          steps: [
            {
              id: 'ans-l12-s1',
              title: 'Что такое collections',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Collections — способ упаковки модулей, ролей, плагинов в namespace. С Ansible 2.10 «всё» разложено по коллекциям: `ansible.builtin.apt` (встроенное), `community.general.ufw`, `community.docker.docker_container`, `amazon.aws.ec2_instance`. Раньше модули жили прямо в Ansible, теперь — в коллекциях.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'ansible-galaxy',
                  code: '# Список установленных\nansible-galaxy collection list\n\n# Установить из Galaxy\nansible-galaxy collection install community.general\nansible-galaxy collection install community.docker\nansible-galaxy collection install amazon.aws\n\n# Установить из Git\nansible-galaxy collection install git+https://github.com/myorg/mycollection.git\n\n# Установить из requirements.yml\nansible-galaxy collection install -r requirements.yml -p ./collections',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'requirements.yml',
                  code: '---\ncollections:\n  - name: community.general\n    version: ">=8.0.0"\n  - name: community.docker\n    version: "3.10.0"\n  - name: ansible.posix\n\nroles:\n  - name: geerlingguy.nginx\n    version: "3.1.4"',
                },
                {
                  type: 'p',
                  text: '**Collection — единица поставки контента.** Внутри `namespace/name`: модули, плагины (connection, inventory, lookup, filter, callback), роли, playbooks, документация и тесты. С Ansible 2.10 «встроенное» живёт в `ansible.builtin`, остальное — в отдельных коллекциях. Установка идёт в `~/.ansible/collections/ansible_collections/<ns>/<name>` (или в путь из `collections_path`/`ANSIBLE_COLLECTIONS_PATH`), а версии фиксируются в `requirements.yml` — без этого CI и ноутбук разработчика расходятся.',
                },
                {
                  type: 'code',
                  caption: 'requirements.yml: версии, git и локальные источники',
                  lang: 'yaml',
                  code: '---\ncollections:\n  - name: ansible.posix\n    version: "1.5.4"\n  - name: community.general\n    version: ">=8.0.0,<9.0.0"\n  - name: community.docker\n    version: "3.10.0"\n  - name: my.company.utils\n    type: git\n    source: https://git.example.com/ansible/company-utils.git\n    version: v2.3.0\n\nroles:\n  - name: geerlingguy.nginx\n    version: "3.1.4"',
                },
                {
                  type: 'table',
                  caption: 'Типы источников коллекции',
                  head: ['`type`', '`source`', 'Пример'],
                  rows: [
                    ['`galaxy` (по умолчанию)', 'имя коллекции', '`community.general`'],
                    ['`git`', 'URL репозитория', '`https://git.../utils.git`'],
                    ['`url`', 'ссылка на tarball', '`https://.../utils-1.0.tar.gz`'],
                    ['`file`', 'локальный tarball', '`./dist/utils-1.0.tar.gz`'],
                    ['`dir`', 'каталог', '`./collections/ansible_collections`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Коллекции устанавливаются на control node; на целевой хост уезжает только код модуля в момент выполнения. `ansible-galaxy` не решает транзитивные зависимости так, как pip: фиксируйте полный набор в `requirements.yml` и ставьте его первым шагом CI/образа. Каталог `collections/` в репозитории — либо артефакт сборки (в `.gitignore`), либо осознанно вендоренный, но не «случайно закоммиченный».',
                },
              ],
            },
            {
              id: 'ans-l12-s2',
              title: 'Использование',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'FQCN (fully qualified collection name)',
                  code: '# Современный синтаксис — с namespace\n- name: Установить nginx (builtin)\n  ansible.builtin.apt:\n    name: nginx\n    state: present\n\n- name: Открыть порт (community.general)\n  community.general.ufw:\n    rule: allow\n    port: "80"\n    proto: tcp\n\n- name: Docker-контейнер (community.docker)\n  community.docker.docker_container:\n    name: myapp\n    image: myapp:1.0\n    state: started',
                },
                {
                  type: 'note',
                  text: 'FQCN (`ansible.builtin.apt` вместо `apt`) — стандарт с Ansible 2.10. Работает и без namespace, но: (1) `ansible-lint` требует FQCN, (2) яснее, откуда модуль. На собеседовании: «что такое FQCN?» — ответ: `namespace.collection.module`.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'collection в meta/requirements',
                  code: '# roles/myrole/meta/main.yml\n---\ndependencies: []\n\ngalaxy_info:\n  role_name: myrole\n  min_ansible_version: "2.14"\n  galaxy_tags: [myapp]',
                },
                {
                  type: 'p',
                  text: '**FQCN решает три задачи: однозначность, конфликты и документацию.** `community.general.ufw` и `community.docker.docker_container` не могут «случайно» оказаться разными модулями с одним коротким именем. Ansible ищет модуль по FQCN в `collections_path`, а короткие имена разрешает через список `collections:` в playbook и редиректы `ansible.builtin` — это legacy-режим, который `ansible-lint` помечает. Документация тоже привязана к FQCN: `ansible-doc community.general.ufw` не угадает коллекцию.',
                },
                {
                  type: 'code',
                  caption: 'FQCN, collections keyword и действие вместо модуля',
                  lang: 'yaml',
                  code: '- name: Явные имена\n  hosts: web\n  collections:\n    - community.general   # позволяет короткие имена ниже\n  tasks:\n    - name: Файрвол\n      community.general.ufw:\n        rule: allow\n        port: "443"\n        proto: tcp\n\n    - name: Шаблон (action plugin ansible.builtin.template)\n      ansible.builtin.template:\n        src: app.conf.j2\n        dest: /etc/app/app.conf\n        mode: "0644"',
                },
                {
                  type: 'table',
                  caption: 'Кто где живёт',
                  head: ['Коллекция', 'Типичные модули'],
                  rows: [
                    ['`ansible.builtin`', 'apt, dnf, copy, template, service, user'],
                    ['`ansible.posix`', 'mount, sysctl, authorized_key, firewalld'],
                    ['`community.general`', 'ufw, timezone, archive, ini_file, modprobe'],
                    ['`community.docker`', 'docker_container, docker_image, docker_compose'],
                    ['`community.postgresql`', 'postgresql_db, postgresql_user, postgresql_query'],
                    ['`community.crypto`', 'openssl_certificate, openssl_privatekey'],
                    ['`amazon.aws`', 'ec2_instance, s3_object, iam_user'],
                    ['`kubernetes.core`', 'k8s, k8s_info, helm'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Держите версию коллекции и версию `ansible-core` согласованными: `meta/runtime.yml` коллекции объявляет `requires_ansible`, и старая коллекция может не работать на новом core (и наоборот). `ansible-galaxy collection list` показывает фактические версии — включайте его вывод в отчёт CI, чтобы «у меня работает» не расходилось с пайплайном.',
                },
              ],
            },
            {
              id: 'ans-l12-s3',
              title: 'Проверь себя: collections',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое FQCN в Ansible?',
                options: [
                  { id: 'a', text: 'Fully Qualified Class Name в Python' },
                  { id: 'b', text: 'Fully Qualified Collection Name: namespace.collection.module (например, community.general.ufw)' },
                  { id: 'c', text: 'Тип inventory' },
                  { id: 'd', text: 'Способ запуска playbook' },
                ],
                correct: ['b'],
                explanation:
                  'FQCN — `namespace.collection.module`. `ansible.builtin.apt`, `community.general.ufw`, `community.docker.docker_container`. Стандарт с Ansible 2.10, требуется `ansible-lint`.',
              },
            },
            {
              id: 'ans-l12-s4',
              title: 'Проверь себя: galaxy',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда ставит коллекции из файла `requirements.yml`? (ansible-...)',
                accepted: ['ansible-galaxy collection install -r requirements.yml', 'ansible-galaxy collection install --requirements-file requirements.yml'],
                placeholder: 'ansible-galaxy ...',
                hint: 'install + -r',
                explanation:
                  '`ansible-galaxy collection install -r requirements.yml` — стандарт для CI: все зависимости ставятся одной командой. В Dockerfile или CI первым шагом.',
              },
            },
            {
              id: 'ans-l12-s5',
              title: 'Проверь себя: FQCN vs короткое имя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему `ansible-lint` требует FQCN (`ansible.builtin.apt`) вместо короткого (`apt`)?',
                options: [
                  { id: 'a', text: 'FQCN быстрее выполняется' },
                  { id: 'b', text: 'FQCN однозначно определяет, из какой коллекции модуль — защита от конфликтов и явность' },
                  { id: 'c', text: 'Короткие имена устарели и не работают' },
                  { id: 'd', text: 'Это требование Galaxy' },
                ],
                correct: ['b'],
                explanation:
                  'FQCN явно говорит, откуда модуль: `community.general.ufw` — из community.general, `ansible.builtin.apt` — встроенный. Защищает от конфликтов имён между коллекциями (разные `docker_container` в разных коллекциях) и делает код понятнее. Короткие имена всё ещё работают, но `ansible-lint` их помечает.',
              },
            },
          ],
        },
        {
          id: 'ans-l13',
          title: 'Strategies, delegate_to, serial',
          minutes: 30,
          steps: [
            {
              id: 'ans-l13-s1',
              title: 'Стратегии выполнения',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'strategies',
                  head: ['Стратегия', 'Как работает'],
                  rows: [
                    ['linear (дефолт)', 'Task 1 на всех хостах → Task 2 на всех хостах → ...'],
                    ['free', 'Каждый хост идёт по tasks независимо, не ждёт остальных'],
                    ['host_pinned', 'Как free, но хост не переключается между задачами'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'strategy и serial',
                  code: '- hosts: web\n  strategy: free\n  serial: "25%"     # обновлять по 25% хостов за раз\n  max_fail_percentage: 10   # если > 10% упало — стоп\n\n  tasks:\n    - name: Deploy new version\n      ...',
                },
                {
                  type: 'list',
                  items: [
                    '`serial` — rolling update: по N хостов (число или процент)',
                    '`serial: [1, 5, "100%"]` — сначала 1 (canary), потом 5, потом все',
                    '`max_fail_percentage` — сколько может упасть до остановки',
                    '`strategy: free` — быстрее, но менее предсказуемо',
                    '`any_errors_fatal` — упасть на весь play при ошибке на одном хосте',
                  ],
                },
                {
                  type: 'note',
                  text: '`serial` — must-have для rolling update: обновляем по 1 хосту, проверяем, идём дальше. Если упало — остальные не тронуты. Классика для деплоя nginx/приложения без простоя.',
                },
                {
                  type: 'p',
                  text: '**Стратегия — это про барьеры между задачами, а не про скорость SSH.** `linear` (по умолчанию) выполняет задачу на всех хостах, дожидается всех, затем переходит к следующей: строгий порядок, предсказуемость, цена — ожидание самого медленного хоста. `free` снимает барьер: каждый хост идёт по задачам сам, пока не упрётся в `forks`. `host_pinned` похож на `free`, но воркер не переключается между хостами — удобно для больших флото́в с долгими задачами. `serial` режет play на батчи и прогоняет каждый батч целиком, включая `pre_tasks`, handlers и `post_tasks`.',
                },
                {
                  type: 'table',
                  caption: 'Ручки управления выполнением',
                  head: ['Параметр', 'Что делает'],
                  rows: [
                    ['`forks`', 'сколько хостов обрабатывать параллельно'],
                    ['`serial`', 'размер батча: число, процент или список'],
                    ['`strategy`', 'linear / free / host_pinned'],
                    ['`order`', 'порядок хостов: inventory, sorted, reverse, shuffle'],
                    ['`throttle`', 'лимит одновременных выполнений задачи'],
                    ['`any_errors_fatal`', 'ошибка на любом хосте валит play'],
                    ['`max_fail_percentage`', 'порог падений на батч'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Батчи, порядок и лимит на API',
                  lang: 'yaml',
                  code: '- hosts: web\n  serial: 5\n  max_fail_percentage: 20\n  order: sorted\n  strategy: linear\n  tasks:\n    - name: Деплой версии\n      ansible.builtin.include_role:\n        name: app\n      vars:\n        app_version: "{{ release_version }}"\n\n    - name: Зарегистрировать хост в сервис-дискавери\n      ansible.builtin.uri:\n        url: https://consul.example.com/v1/agent/service/register\n        method: PUT\n        body_format: json\n        body:\n          Name: web\n          Port: "{{ app_port }}"\n      throttle: 1        # не больше одного запроса одновременно',
                },
                {
                  type: 'note',
                  text: '`free` ускоряет большие play, но ломает сценарии «сначала все сняли с балансировщика, потом все обновили»: барьера больше нет, и каждая машина проходит свой путь независимо. `order` влияет на `serial: 1` и `run_once` — при `shuffle` «первый хост» каждый запуск разный. `any_errors_fatal` ждёт завершения текущей задачи на всех хостах, а не убивает процессы мгновенно.',
                },
              ],
            },
            {
              id: 'ans-l13-s2',
              title: 'delegate_to и run_once',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'delegate_to',
                  code: '- hosts: web\n  tasks:\n    - name: Снять с балансировщика\n      community.general.haproxy:\n        state: disabled\n        host: "{{ inventory_hostname }}"\n        socket: /var/run/haproxy.sock\n      delegate_to: lb1.example.com   # выполнить на LB, а не на web\n\n    - name: Обновить приложение\n      ...\n\n    - name: Вернуть на балансировщик\n      community.general.haproxy:\n        state: enabled\n        host: "{{ inventory_hostname }}"\n      delegate_to: lb1.example.com',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'run_once',
                  code: '- name: Выполнить миграцию БД только один раз\n  command: /opt/app/migrate.sh\n  run_once: true\n  delegate_to: db1.example.com',
                },
                {
                  type: 'list',
                  items: [
                    '`delegate_to` — выполнить задачу на ДРУГОМ хосте (LB, db, localhost)',
                    '`run_once: true` — выполнить только на первом хосте группы',
                    '`delegate_facts: true` — собрать facts с делегированного хоста',
                    'Классика: снятие с балансировщика → обновление → возврат',
                    '`delegate_to: localhost` — выполнить на control node',
                  ],
                },
                {
                  type: 'note',
                  text: '`delegate_to` + `serial` — стандарт rolling deploy: по одному хосту снимаем с LB, обновляем, возвращаем. `run_once` — для миграций БД, однократных скриптов, регистрации в Consul.',
                },
                {
                  type: 'p',
                  text: '**`delegate_to` меняет место выполнения, но не контекст задачи.** Подключение идёт с control node к делегированному хосту (не с целевого на целевой), а переменные, `inventory_hostname` и `when` остаются от исходного хоста. Именно поэтому классика «снять web1 с балансировщика» работает: play идёт по `web`, а `haproxy`-команда выполняется на `lb1` с `host: "{{ inventory_hostname }}"`. `run_once: true` выполняет задачу на первом хосте батча, а `register` становится доступен всем хостам этого батча.',
                },
                {
                  type: 'code',
                  caption: 'Rolling deploy: снять с LB, обновить, проверить, вернуть',
                  lang: 'yaml',
                  code: '- hosts: web\n  serial: 1\n  tasks:\n    - name: Снять с балансировщика\n      community.general.haproxy:\n        state: disabled\n        host: "{{ inventory_hostname }}"\n        socket: /var/run/haproxy.sock\n      delegate_to: lb1.example.com\n\n    - name: Выкатить релиз\n      ansible.builtin.include_role:\n        name: app\n      vars:\n        app_version: "{{ release_version }}"\n\n    - name: Проверить здоровье\n      ansible.builtin.uri:\n        url: "http://{{ ansible_host }}:{{ app_port }}/healthz"\n        status_code: 200\n      retries: 30\n      delay: 2\n      until: health.status == 200\n      register: health\n\n    - name: Вернуть в балансировщик\n      community.general.haproxy:\n        state: enabled\n        host: "{{ inventory_hostname }}"\n        socket: /var/run/haproxy.sock\n      delegate_to: lb1.example.com',
                },
                {
                  type: 'table',
                  caption: 'Директивы и их эффект',
                  head: ['Директива', 'Эффект'],
                  rows: [
                    ['`delegate_to`', 'выполнить на другом хосте, контекст прежний'],
                    ['`delegate_facts: true`', 'приписать собранные факты делегату'],
                    ['`run_once: true`', 'один раз на батч, результат всем'],
                    ['`throttle: 1`', 'один одновременный вызов задачи'],
                    ['`connection: local`', 'подключение без SSH (control node)'],
                    ['`add_host`', 'добавить хост в inventory во время play'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Три ловушки. `run_once` внутри `serial` выполняется на каждый батч — миграция БД в play с `serial: 1` пойдёт 10 раз; выносите её в отдельный play с `hosts: db[0]`. Делегированная задача требует SSH-доступа с control node к делегату и его `become`-настроек. `when` вычисляется на исходном хосте, поэтому условия вида «файл есть на lb1» так не проверить — сначала `stat` на делегате с `delegate_facts`.',
                },
              ],
            },
            {
              id: 'ans-l13-s3',
              title: 'Проверь себя: serial',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен `serial: 1` в playbook?',
                options: [
                  { id: 'a', text: 'Ускоряет выполнение' },
                  { id: 'b', text: 'Обновляет по одному хосту — rolling update без простоя' },
                  { id: 'c', text: 'Запускает только на одном хосте' },
                  { id: 'd', text: 'Включает debug' },
                ],
                correct: ['b'],
                explanation:
                  '`serial: 1` — «обновляй по одному хосту»: обновили web1, проверили, обновили web2. Если web1 упал — остальные не тронуты. Rolling update — стандарт для nginx, приложений, LB.',
              },
            },
            {
              id: 'ans-l13-s4',
              title: 'Проверь себя: delegate_to',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `delegate_to: lb1.example.com` в задаче?',
                options: [
                  { id: 'a', text: 'Копирует задачу на lb1' },
                  { id: 'b', text: 'Выполняет задачу на lb1, а не на текущем хосте play' },
                  { id: 'c', text: 'Добавляет lb1 в inventory' },
                  { id: 'd', text: 'Пропускает задачу, если lb1 недоступен' },
                ],
                correct: ['b'],
                explanation:
                  '`delegate_to` — «выполни на другом хосте». Классика: play по web, но снятие с балансировщика — на lb1. `{{ inventory_hostname }}` внутри задачи = текущий хост play (web1), а команда идёт на lb1.',
              },
            },
            {
              id: 'ans-l13-s5',
              title: 'Практика: serial + max_fail_percentage',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '`serial` + `max_fail_percentage` — предохранитель rolling update. Playbook идёт батчами по `serial`; если доля упавших в батче превысила `max_fail_percentage` — следующие батчи не запускаются. Реализуем симуляцию: понять, какие хосты успели обновиться до остановки.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'hosts = list(range(10))       # 10 хостов: 0..9\nfailed = {4, 5}               # эти хосты упадут при обновлении\nserial = 3                    # размер батча\nmax_fail_pct = 50             # порог, %\n\n# Задача: реализовать rolling(hosts, failed, serial, max_fail_pct) —\n# вернуть список хостов, которые БЫЛИ УСПЕШНО обновлены до остановки.\n# Правило: идём батчами по serial; после каждого батча считаем\n# % упавших в ЭТОМ батче. Если > max_fail_pct — стоп (следующие не трогаем).\n# Упавшие хосты в результат НЕ попадают.\ndef rolling(hosts, failed, serial, max_fail_pct):\n    pass\n\nresult = ",".join(str(h) for h in rolling(hosts, failed, serial, max_fail_pct))\nprint(result)\n',
                    task: 'Реализуйте `rolling(...)` — обновляйте батчами по `serial`. После каждого батча: если `% упавших в батче > max_fail_pct` — остановиться. Вернуть успешно обновлённые хосты (упавшие не включать).',
                    solution:
                      'hosts = list(range(10))\nfailed = {4, 5}\nserial = 3\nmax_fail_pct = 50\n\ndef rolling(hosts, failed, serial, max_fail_pct):\n    done = []\n    for i in range(0, len(hosts), serial):\n        batch = hosts[i:i + serial]\n        failed_in_batch = sum(1 for h in batch if h in failed)\n        for h in batch:\n            if h not in failed:\n                done.append(h)\n        pct = 100.0 * failed_in_batch / len(batch)\n        if pct > max_fail_pct:\n            break\n    return done\n\nresult = ",".join(str(h) for h in rolling(hosts, failed, serial, max_fail_pct))\nprint(result)',
                    expected: { type: 'stdout', value: '0,1,2,3' },
                    hint: 'Батчи по serial; считайте failed_in_batch / len(batch) * 100; при превышении — break',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальном Ansible `max_fail_percentage` работает именно так: процент от размера текущего батча. Если упало больше — playbook останавливается, оставшиеся хосты не тронуты. Это защита «деплой не сломал всё». Комбинируйте с `serial: "25%"` для контролируемого rolling update.',
                },
                {
                  type: 'p',
                  text: '**Батч — единица и успеха, и провала.** `serial: 1` — самый безопасный вариант: упал первый хост, остальные не тронуты. `serial: "25%"` считает размер от числа хостов play. Список `serial: [1, 5, "100%"]` даёт канареечный сценарий: один хост, затем пятёрка, затем все. `max_fail_percentage` применяется к текущему батчу, поэтому при `serial: 1` любое падение — это 100% и остановка. Всё это защищает от «половина флота обновлена и лежит».',
                },
                {
                  type: 'code',
                  caption: 'Канареечный деплой с порогами',
                  lang: 'yaml',
                  code: '- name: Web: канарейка, затем волна\n  hosts: web\n  serial: [1, 5, "100%"]\n  max_fail_percentage: 10\n  any_errors_fatal: true\n  tasks:\n    - name: Проверить, что предыдущая версия жива\n      ansible.builtin.uri:\n        url: "http://{{ ansible_host }}:{{ app_port }}/healthz"\n        status_code: 200\n      changed_when: false\n\n    - name: Обновить\n      ansible.builtin.include_role:\n        name: app\n      vars:\n        app_version: "{{ release_version }}"\n\n    - name: Smoke-тест после обновления\n      ansible.builtin.uri:\n        url: "http://{{ ansible_host }}:{{ app_port }}/api/v1/version"\n        status_code: 200\n        return_content: true\n      register: ver\n      failed_when: ver.json.version != release_version',
                },
                {
                  type: 'table',
                  caption: 'Что от чего защищает',
                  head: ['Механизм', 'Защищает от'],
                  rows: [
                    ['`serial: 1`', 'массового падения при плохом релизе'],
                    ['`max_fail_percentage`', 'продолжения после деградации батча'],
                    ['`any_errors_fatal`', 'расхождения состояния внутри батча'],
                    ['канареечный `serial`', 'дорогой ошибки на всём флоте'],
                    ['`throttle`', 'перегрузки API/БД одновременными вызовами'],
                    ['`--limit`', 'случайного запуска по всему inventory'],
                  ],
                },
                {
                  type: 'note',
                  text: '`max_fail_percentage` не спасёт от «задача прошла, а сервис не поднялся»: успешный `service: started` не значит, что приложение отвечает. Поэтому после обновления нужен явный smoke-тест (`uri`/`wait_for`) и только потом возврат в балансировщик. Откат — отдельный playbook с `release_version` предыдущего релиза, а не «поправим на месте».',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l14',
          title: 'Тестирование ролей: molecule и ansible-lint',
          minutes: 25,
          steps: [
            {
              id: 'ans-l14-s1',
              title: 'ansible-lint',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'ansible-lint',
                  code: '# Установка\npip install ansible-lint\n\n# Запуск в текущей папке\nansible-lint\n\n# С конкретным файлом\nansible-lint site.yml\n\n# Автофикс (не всё, но многое)\nansible-lint --fix\n\n# В CI — как pre-commit hook',
                },
                {
                  type: 'list',
                  items: [
                    'Проверяет стиль, FQCN, идемпотентность, устаревшие модули',
                    'Требует FQCN (`ansible.builtin.apt`, а не `apt`)',
                    'Ловит `command`/`shell` без `changed_when`/`creates`',
                    'Проверяет YAML-синтаксис и структуру ролей',
                    'Стандарт в CI — `ansible-lint` + `yamllint`',
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.ansible-lint (конфиг)',
                  code: '---\n# .ansible-lint\nexclude_paths:\n  - .cache/\n  - .github/\n\nskip_list:\n  - no-changed-when      # разрешить shell без changed_when\n  - command-instead-of-module   # разрешить command вместо модуля\n\nwarn_list:\n  - experimental',
                },
                {
                  type: 'p',
                  text: '**`ansible-lint` — статический анализ, а не тест поведения.** Он парсит YAML и Ansible-структуру, применяет правила и профили (`min`, `basic`, `moderate`, `safety`, `shared`, `production`) и падает на нарушениях. Линт ловит то, что дорого ловить в проде: забытый `name`, `shell` вместо модуля, отсутствие `changed_when`, небезопасные права на файл, короткое имя модуля. Он не проверяет, работает ли роль — для этого molecule.',
                },
                {
                  type: 'table',
                  caption: 'Правила, которые встречаются чаще всего',
                  head: ['Правило', 'О чём', 'Как исправить'],
                  rows: [
                    ['`name[missing]`', 'задача без `name`', 'добавить осмысленное имя'],
                    ['`fqcn[action-core]`', 'короткое имя builtin-модуля', '`ansible.builtin.apt`'],
                    ['`no-changed-when`', '`command`/`shell` без условий', '`changed_when`, `creates`'],
                    ['`command-instead-of-module`', 'команда вместо модуля', 'заменить модулем'],
                    ['`risky-file-permissions`', 'файл без `mode`', 'явный `mode: "0644"`'],
                    ['`yaml[truthy]`', '`yes`/`no` вместо bool', '`true`/`false`'],
                    ['`key-order[task]`', 'порядок ключей в задаче', '`name` первым'],
                    ['`jinja[spacing]`', 'пробелы в `{{ }}`', '`{{ var }}`'],
                    ['`no-handler`', 'перезапуск без handler', '`notify` + handler'],
                    ['`var-naming[no-role-prefix]`', 'переменные без префикса роли', '`nginx_port`'],
                  ],
                },
                {
                  type: 'code',
                  caption: '.ansible-lint: строгий профиль и осознанные исключения',
                  lang: 'yaml',
                  code: '---\nprofile: production\nexclude_paths:\n  - .cache/\n  - molecule/\nskip_list:\n  - yaml[line-length]\nwarn_list:\n  - experimental',
                },
                {
                  type: 'note',
                  text: '`--strict` превращает предупреждения в ошибки — включайте после того, как разобрали текущий долг. Запуск: `pipx install ansible-lint`, затем `ansible-galaxy collection install -r requirements.yml -p ./collections` (без коллекций линт не разрешит FQCN и выдаст ложные ошибки) и уже потом `ansible-lint --profile production`; `--fix` правит часть нарушений автоматически. `# noqa` — не способ «починить»: каждое исключение должно иметь причину в комментарии или в MR.',
                },
              ],
            },
            {
              id: 'ans-l14-s2',
              title: 'molecule',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Molecule — фреймворк для тестирования ролей: поднимает изолированное окружение (Docker-контейнер, VM), применяет роль, запускает проверки (idempotence, verify), сносит. Позволяет тестировать роли локально, не трогая прод.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'molecule workflow',
                  code: '# Инициализация (внутри роли)\ncd roles/nginx\nmolecule init scenario --driver-name docker\n\n# Структура\n# molecule/default/\n# ├── molecule.yml    — конфиг (какой образ, как поднять)\n# ├── converge.yml    — playbook, применяющий роль\n# └── verify.yml      — проверки (assert, serverspec)\n\n# Запуск: создать → применить → проверить → снести\nmolecule test\n\n# Только поднять и применить\nmolecule converge\n\n# Зайти внутрь контейнера\nmolecule login\n\n# Удалить\nmolecule destroy',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'molecule/default/converge.yml',
                  code: '---\n- name: Converge\n  hosts: all\n  become: true\n  roles:\n    - nginx',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'molecule/default/verify.yml',
                  code: '---\n- name: Verify\n  hosts: all\n  tasks:\n    - name: Nginx должен быть установлен\n      ansible.builtin.package_facts:\n        manager: auto\n      failed_when: "\'nginx\' not in ansible_facts.packages"\n\n    - name: Nginx должен слушать 80\n      ansible.builtin.wait_for:\n        port: 80\n        timeout: 5',
                },
                {
                  type: 'note',
                  text: '`molecule test` в CI на каждый PR — стандарт для ролей. Ловит сломанные роли до прода. Idempotence step (повторный `converge`) — проверяет, что роль идемпотентна (второй прогон — `changed=0`).',
                },
                {
                  type: 'p',
                  text: '**Molecule проверяет роль в изоляции: создать окружение, применить роль, проверить, повторить и убедиться в идемпотентности, удалить.** Сценарий (`default`) описывает драйвер (docker/podman), платформы (образы), провижионер (ansible) и верификатор. `molecule test` проходит последовательность `dependency → cleanup → destroy → syntax → create → prepare → converge → idempotence → side_effect → verify → cleanup → destroy`; `idempotence` — это второй `converge` с проверкой `changed=0`. В Molecule 6 шаг `lint` из последовательности убран — линт запускают отдельно.',
                },
                {
                  type: 'code',
                  caption: 'molecule/default/molecule.yml',
                  lang: 'yaml',
                  code: '---\ndriver:\n  name: docker\nplatforms:\n  - name: instance\n    image: geerlingguy/docker-ubuntu2204-ansible:latest\n    pre_build_image: true\n    privileged: true\n    volumes:\n      - /sys/fs/cgroup:/sys/fs/cgroup:rw\n    command: /lib/systemd/systemd\n    tmpfs:\n      - /run\n      - /tmp\nprovisioner:\n  name: ansible\nverifier:\n  name: ansible',
                },
                {
                  type: 'code',
                  caption: '.github/workflows/role.yml',
                  lang: 'yaml',
                  code: 'name: role\non: [push, pull_request]\njobs:\n  molecule:\n    runs-on: ubuntu-latest\n    strategy:\n      matrix:\n        distro: [ubuntu2204, ubuntu2404, debian12]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: { python-version: "3.12" }\n      - run: pipx install ansible-core\n      - run: pipx install molecule && pipx inject molecule molecule-plugins[docker]\n      - run: ansible-galaxy collection install -r requirements.yml -p ./collections\n      - run: molecule test\n        env:\n          MOLECULE_DISTRO: ${{ matrix.distro }}\n          ANSIBLE_COLLECTIONS_PATH: ./collections',
                },
                {
                  type: 'note',
                  text: '`molecule test` в CI даёт функциональную проверку, `ansible-lint` — статическую; одно не заменяет другое. Держите сценарий быстрым: один образ на PR, матрица дистрибутивов — по расписанию. `verify.yml` должен проверять наблюдаемое поведение (`wait_for` порта, `uri` health, `assert` на факты), а не «роль не упала». Локально удобны `molecule converge` + `molecule login` + `molecule destroy`.',
                },
              ],
            },
            {
              id: 'ans-l14-s3',
              title: 'Проверь себя: molecule',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что проверяет шаг `idempotence` в `molecule test`?',
                options: [
                  { id: 'a', text: 'Что роль работает на разных ОС' },
                  { id: 'b', text: 'Что повторный прогон роли не вносит изменений (changed=0)' },
                  { id: 'c', text: 'Что ansible-lint проходит' },
                  { id: 'd', text: 'Скорость выполнения' },
                ],
                correct: ['b'],
                explanation:
                  '`idempotence` — повторно применяет роль и проверяет, что `changed=0`. Если есть `changed` — роль не идемпотентна (где-то `shell` без `creates`). Классический тест — ловит «скрипты вместо модулей».',
              },
            },
            {
              id: 'ans-l14-s4',
              title: 'Проверь себя: lint',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какое требование `ansible-lint` предъявляет к именам модулей?',
                options: [
                  { id: 'a', text: 'Всегда FQCN (namespace.collection.module)' },
                  { id: 'b', text: 'Только короткие имена (apt, copy)' },
                  { id: 'c', text: 'С заглавной буквы' },
                  { id: 'd', text: 'С дефисом вместо подчёркивания' },
                ],
                correct: ['a'],
                explanation:
                  '`ansible-lint` требует FQCN: `ansible.builtin.apt` вместо `apt`, `community.general.ufw` вместо `ufw`. Это делает код явным и защищает от конфликтов имён между коллекциями.',
              },
            },
            {
              id: 'ans-l14-s5',
              title: 'Проверь себя: зачем molecule в CI',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем запускать `molecule test` в CI на каждый PR к роли?',
                options: [
                  { id: 'a', text: 'Ускоряет сборку роли' },
                  { id: 'b', text: 'Ловит сломанную роль ДО прода — в изолированном контейнере, без риска' },
                  { id: 'c', text: 'Заменяет `ansible-lint`' },
                  { id: 'd', text: 'Требуется для Galaxy' },
                ],
                correct: ['b'],
                explanation:
                  'molecule поднимает Docker-контейнер, применяет роль, проверяет `idempotence` и `verify`, сносит контейнер. Без molecule сломанную роль обнаруживаете в проде или на staging — дорого и опасно. В CI — на каждый PR, до merge. Не заменяет lint (он про стиль), а дополняет (функциональное тестирование).',
              },
            },
          ],
        },
        {
          id: 'ans-l15',
          title: 'Практикум: nginx, БД и безопасный деплой',
          minutes: 35,
          steps: [
            {
              id: 'ans-l15-s1',
              title: 'Архитектура боевого проекта',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Структура проекта',
                  code: 'infra/\n├── ansible.cfg\n├── inventory/\n│   ├── production/\n│   │   ├── hosts.ini\n│   │   └── group_vars/\n│   │       ├── all.yml\n│   │       ├── web.yml\n│   │       └── vault.yml          # зашифрован ansible-vault\n├── roles/\n│   ├── nginx/\n│   ├── postgresql/\n│   └── app/\n├── site.yml\n└── requirements.yml',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'site.yml',
                  code: '---\n- name: Настроить БД\n  hosts: db\n  become: true\n  roles:\n    - postgresql\n\n- name: Настроить web + приложение\n  hosts: web\n  become: true\n  serial: 1                    # rolling update по одному серверу\n  roles:\n    - nginx\n    - app\n\n- name: Применить миграции БД\n  hosts: db[0]\n  become: true\n  tasks:\n    - name: Миграция\n      ansible.builtin.command: /opt/app/migrate.sh\n      args:\n        creates: /opt/app/.migrated\n      run_once: true',
                },
                {
                  type: 'p',
                  text: '**Боевой проект — это репозиторий с воспроизводимым запуском, а не набор playbook-ов на ноутбуке.** Инварианты: `ansible.cfg` в корне (единые настройки), inventory на окружение, `group_vars` рядом с inventory, роли как единицы поставки, `requirements.yml` с зафиксированными версиями, секреты только через vault, `site.yml` как композиция из коротких play. CI прогоняет линт, molecule и `--check`, а деплой идёт батчами с проверкой здоровья и точкой отката.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  code: 'infra/\n├── ansible.cfg\n├── requirements.yml\n├── site.yml\n├── inventory/\n│   ├── production/\n│   │   ├── hosts.ini\n│   │   ├── group_vars/{all,web,db}.yml\n│   │   └── group_vars/vault.yml\n│   └── staging/ ...\n├── roles/\n│   ├── common/  nginx/  postgresql/  app/\n└── molecule/ (или в ролях)',
                },
                {
                  type: 'code',
                  caption: 'site.yml: БД отдельно, web батчами, миграции один раз',
                  lang: 'yaml',
                  code: '---\n- name: База данных\n  hosts: db\n  become: true\n  roles:\n    - postgresql\n\n- name: Web и приложение\n  hosts: web\n  become: true\n  serial: 1\n  pre_tasks:\n    - name: Вывести хост из балансировщика\n      community.general.haproxy: { state: disabled, host: "{{ inventory_hostname }}", socket: /var/run/haproxy.sock }\n      delegate_to: lb1.example.com\n  roles:\n    - nginx\n    - app\n  post_tasks:\n    - name: Дождаться healthz\n      ansible.builtin.uri: { url: "http://{{ ansible_host }}:{{ app_port }}/healthz", status_code: 200 }\n      retries: 30\n      delay: 2\n      until: health.status == 200\n      register: health\n    - name: Вернуть в балансировщик\n      community.general.haproxy: { state: enabled, host: "{{ inventory_hostname }}", socket: /var/run/haproxy.sock }\n      delegate_to: lb1.example.com\n\n- name: Миграции\n  hosts: db[0]\n  become: true\n  tasks:\n    - name: Применить миграции\n      ansible.builtin.command: /opt/app/migrate.sh\n      args: { creates: /opt/app/.migrated }\n      run_once: true',
                },
                {
                  type: 'note',
                  text: 'Гейты по стадиям: линт → molecule → `--syntax-check` → `--check --diff` → деплой батчами → smoke-тест → повторный прогон с `changed=0`. AWX/Controller добавляет поверх этого UI, REST API, RBAC, расписания, хранение credentials и execution environments (образ с нужными коллекциями), но не меняет модель: это тот же push-запуск playbook-а.',
                },
              ],
            },
            {
              id: 'ans-l15-s2',
              title: 'Rolling update без простоя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой параметр в play гарантирует обновление web-серверов строго по одному хосту за раз?',
                options: [
                  { id: 'a', text: 'serial: 1' },
                  { id: 'b', text: 'strategy: free' },
                  { id: 'c', text: 'run_once: true' },
                  { id: 'd', text: 'delegate_to: localhost' },
                ],
                correct: ['a'],
                explanation:
                  'serial: 1 заставляет Ansible пройти все задачи play на первом хосте, и только при успехе перейти ко второму. Если первый упадёт — остальные останутся работать.',
              },
            },
            {
              id: 'ans-l15-s3',
              title: 'Приоритет переменных в Ansible',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Отсортируйте источники переменных от НИЗШЕГО приоритета к ВЫСШЕМУ',
                items: [
                  'role defaults (defaults/main.yml)',
                  'group_vars/web.yml',
                  'host_vars/web1.yml',
                  'extra vars (-e в командной строке)',
                ],
                correct: [
                  'role defaults (defaults/main.yml)',
                  'group_vars/web.yml',
                  'host_vars/web1.yml',
                  'extra vars (-e в командной строке)',
                ],
                explanation:
                  'Самый низкий приоритет у defaults роли. Переменные группы переопределяют defaults, переменные конкретного хоста — группу, а флаг -e (--extra-vars) перебивает всё.',
              },
            },
            {
              id: 'ans-l15-s4',
              title: 'Модули и их назначение',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте модуль Ansible и задачу, для которой он предназначен',
                pairs: [
                  { left: 'ansible.builtin.template', right: 'Отрендерить Jinja2-конфиг с переменными' },
                  { left: 'ansible.builtin.copy', right: 'Скопировать статический файл без изменений' },
                  { left: 'ansible.builtin.lineinfile', right: 'Изменить или добавить одну строку в конфиге' },
                  { left: 'ansible.builtin.service', right: 'Запустить/перезапустить демон и добавить в автозагрузку' },
                ],
                explanation:
                  'template — для Jinja2 (.j2), copy — для статики, lineinfile — для точечной правки одной строки (например, в sshd_config), service — управление демонами.',
              },
            },
            {
              id: 'ans-l15-s5',
              title: 'Специальная группа всех хостов',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется встроенная группа в inventory, которая автоматически включает абсолютно все хосты?',
                accepted: ['all'],
                placeholder: 'одно слово',
                hint: 'По-английски «все»',
                explanation:
                  'Группа all объединяет все хосты инвентаря, а группа ungrouped — те, что не попали ни в одну пользовательскую группу.',
              },
            },
            {
              id: 'ans-l15-s6',
              title: 'Срабатывание Handler',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'В play 4 задачи изменили конфигурацию (вернули статус changed) и каждая вызвала `notify: reload nginx`. Сколько раз выполнится хендлер `reload nginx` в конце play?',
                correct: 1,
                explanation:
                  'Ansible дедуплицирует вызовы notify: сколько бы задач ни уведомили один и тот же handler, он выполнится ровно 1 раз в конце play.',
              },
            },
            {
              id: 'ans-l15-s7',
              title: 'Идемпотентность модулей',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какие задачи в Ansible являются идемпотентными из коробки, а какие — нет',
                columns: ['Идемпотентна', 'Не идемпотентна'],
                rows: [
                  { label: 'ansible.builtin.apt: name=nginx state=present', correct: ['Идемпотентна'] },
                  { label: 'ansible.builtin.shell: apt install -y nginx (без creates)', correct: ['Не идемпотентна'] },
                  { label: 'ansible.builtin.file: path=/opt/app state=directory', correct: ['Идемпотентна'] },
                  { label: 'ansible.builtin.command: /opt/migrate.sh (без creates)', correct: ['Не идемпотентна'] },
                ],
                explanation:
                  'Декларативные модули (apt, file, copy, template) проверяют текущее состояние перед действием. Модули command и shell выполняются вслепую каждый раз, если не указать args.creates или changed_when.',
              },
            },
            {
              id: 'ans-l15-s8',
              title: 'Шаблон Jinja2 с фильтром по умолчанию',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Допишите Jinja2-выражение в шаблоне nginx.conf.j2, чтобы при отсутствии переменной `app_port` подставлялся порт `8000`:',
                text: 'proxy_pass http://127.0.0.1:{{ app_port | ____(____) }};',
                blanks: [
                  { accepted: ['default', 'd'], hint: 'фильтр значения по умолчанию' },
                  { accepted: ['8000'], hint: 'номер порта' },
                ],
                explanation:
                  'Фильтр {{ app_port | default(8000) }} защищает шаблон от ошибки undefined variable, если переменная не задана.',
              },
            },
            {
              id: 'ans-l15-s9',
              title: 'Напишите идемпотентную задачу',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите задачу (task) Ansible, которая устанавливает пакет `nginx` в состояние `present` с помощью модуля `ansible.builtin.apt` и вызывает `notify: reload nginx`.',
                starterCode: '- name: Install nginx\n  ',
                mustInclude: [
                  { pattern: 'ansible\\.builtin\\.apt:|apt:', message: 'Используйте модуль ansible.builtin.apt' },
                  { pattern: 'name:\\s*nginx', message: 'Укажите пакет name: nginx' },
                  { pattern: 'state:\\s*present', message: 'Укажите состояние state: present' },
                  { pattern: 'notify:\\s*reload nginx', message: 'Добавьте notify: reload nginx' },
                ],
                explanation:
                  '- name: Install nginx\n  ansible.builtin.apt:\n    name: nginx\n    state: present\n  notify: reload nginx',
              },
            },
            {
              id: 'ans-l15-s10',
              title: 'Тренажёр: шифрование секретов и деплой с Vault',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'devops@control:~/infra$',
                    task: 'Зашифруйте файл секретов group_vars/production/vault.yml с помощью ansible-vault, проверьте плейбук site.yml линтером ansible-lint и запустите site.yml с передачей пароля vault из файла ~/.vault_pass.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Зашифруйте файл group_vars/production/vault.yml командой ansible-vault encrypt',
                        acceptedPatterns: [
                          '^ansible-vault\\s+encrypt\\s+group_vars/production/vault\\.ya?ml$',
                        ],
                        output: 'Encryption successful',
                      },
                      {
                        instruction: 'Шаг 2: Проверьте плейбук site.yml с помощью ansible-lint',
                        acceptedPatterns: ['^ansible-lint(\\s+site\\.ya?ml)?$'],
                        output: 'Passed: 0 failure(s), 0 warning(s) on 1 files.',
                      },
                      {
                        instruction: 'Шаг 3: Запустите ansible-playbook site.yml с флагом --vault-password-file ~/.vault_pass',
                        acceptedPatterns: [
                          '^ansible-playbook\\s+(?=.*site\\.ya?ml)(?=.*--vault-password-file\\s+~\\/\\.vault_pass).*$',
                        ],
                        output: 'PLAY [Настроить БД] *********************************************\nPLAY RECAP ******************************************************\ndb1 : ok=4 changed=1 unreachable=0 failed=0\nweb1 : ok=6 changed=2 unreachable=0 failed=0',
                      },
                    ],
                    solution: 'ansible-vault encrypt group_vars/production/vault.yml\nansible-lint site.yml\nansible-playbook site.yml --vault-password-file ~/.vault_pass',
                    hint: 'Используйте ansible-vault encrypt, затем ansible-lint site.yml и ansible-playbook site.yml --vault-password-file ~/.vault_pass.',
                  },
                },
                {
                  type: 'p',
                  text: '**Три команды тренажёра — три разных гейта.** `ansible-vault encrypt` переводит файл секретов в шифртекст, и дальше репозиторий можно коммитить. `ansible-lint` проверяет playbook статически: FQCN, имена задач, идемпотентность, права. `ansible-playbook --vault-password-file` запускает деплой, читая пароль из файла, а не из интерактивного ввода. Порядок важен: сначала шифрование и линт, потом запуск — иначе секреты или ошибки стиля попадут в историю.',
                },
                {
                  type: 'code',
                  caption: 'Полный конвейер без интерактива',
                  lang: 'bash',
                  code: 'set -euo pipefail\numask 077\n\n# 1. секреты: шифруем и проверяем заголовок\nansible-vault encrypt --vault-id prod@prompt group_vars/production/vault.yml\nhead -n 1 group_vars/production/vault.yml   # $ANSIBLE_VAULT;1.2;AES256;prod\n\n# 2. статические проверки\nansible-lint site.yml\nansible-playbook -i inventory/production site.yml --syntax-check\n\n# 3. прогон-прогноз, затем деплой с паролем из файла\nansible-playbook -i inventory/production site.yml --check --diff\nansible-playbook -i inventory/production site.yml \\\n  --vault-password-file ~/.vault_pass --diff 2>&1 | tee /var/log/deploy.log',
                },
                {
                  type: 'note',
                  text: '`--vault-password-file` может указывать и на исполняемый скрипт: Ansible запустит его и прочитает пароль из stdout — так пароль не лежит на диске. В CI файл создаётся из секрета с `chmod 600` и удаляется по `trap`. `--diff` при деплое не только показывает изменения, но и фиксирует их в логе — это ваш аудит «что именно поменялось».',
                },
              ],
            },
          ],
        },
        {
          id: 'ans-l16',
          title: 'Troubleshooting и best practices',
          minutes: 30,
          steps: [
            {
              id: 'ans-l16-s1',
              title: 'Типичные ошибки',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Проблема → решение',
                  head: ['Симптом', 'Причина', 'Решение'],
                  rows: [
                    ['`unreachable` на всех хостах', 'SSH-ключ, пользователь, порт', '`ansible -m ping` с `-u`, `-k` (пароль), `-vvv`'],
                    ['`changed` при каждом запуске', '`shell`/`command` без `creates`', '`creates:`, `changed_when:`, заменить на модуль'],
                    ['`permission denied`', 'Нет `--become`', '`become: true` в play или `-b` в ad-hoc'],
                    ['Медленно', '`gather_facts` на каждой задаче', '`gather_facts: false`, facts только где нужны'],
                    ['`failed` на `template`', 'Невалидный Jinja2', '`--check` + `--diff`, синтаксис Jinja2'],
                    ['Не находит роль', 'Неверный `roles_path`', '`roles_path` в `ansible.cfg` или `-p`'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Debug',
                  code: `# Синтаксис\nansible-playbook --syntax-check site.yml\n\n# Dry-run + diff\nansible-playbook --check --diff site.yml\n\n# Подробный вывод\nansible-playbook -vvv site.yml\n\n# Только конкретные теги\nansible-playbook --tags=nginx site.yml\n\n# Отладка переменной\nansible web1 -m debug -a "var=hostvars[inventory_hostname]"\n\n# Увеличить timeout\nansible-playbook -T 60 site.yml`,
                },
                {
                  type: 'p',
                  text: '**Триаж ошибки идёт по слоям: связь → интерпретатор → права → модуль → логика.** `unreachable` означает, что не состоялся SSH: ключ, пользователь, порт, bastion. `MODULE FAILURE` — модуль запустился, но упал внутри. `Missing sudo password` — забыт `-K`. Ошибка `couldn\'t resolve module/action` — не установлена коллекция или опечатка в FQCN. Читайте не только `msg`, но и хост, задачу и `rc`; `-vvv` показывает, какой именно файл и какая команда выполнялись.',
                },
                {
                  type: 'table',
                  caption: 'Симптом → причина → лечение',
                  head: ['Симптом', 'Причина', 'Решение'],
                  rows: [
                    ['`unreachable`', 'SSH-ключ, пользователь, порт', '`-u`, `-k`, `-vvv`, проверить `ansible_host`'],
                    ['`Missing sudo password`', 'нет пароля become', '`-K` или NOPASSWD'],
                    ['`Timeout waiting for privilege escalation`', '`requiretty`, медленный sudo', 'отключить `requiretty`, `pipelining`'],
                    ['`MODULE FAILURE`', 'падение модуля на хосте', '`-vvv`, `ANSIBLE_KEEP_REMOTE_FILES=1`'],
                    ['`undefined variable`', 'опечатка/нет переменной', '`| default`, `is defined`, `-vvv`'],
                    ['`couldn\'t resolve module/action`', 'нет коллекции, плохой FQCN', '`requirements.yml`, `ansible-doc`'],
                    ['`Invalid data passed to \'loop\'`', 'loop получил строку/None', '`| list`, `query()`, `default([])`'],
                    ['handler не сработал', 'task вернула `ok`, имя не совпало', '`--diff`, точное имя'],
                    ['`No package matching`', 'нет пакета в репозитории', 'обновить cache, проверить имя'],
                    ['YAML parse error', 'табы, отступы, двоеточие', '`yamllint`, `--syntax-check`'],
                    ['Vault password error', 'не тот пароль/метка', '`--vault-id`, проверить заголовок'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Диагностика по шагам',
                  lang: 'bash',
                  code: 'ansible web1 -i inventory/production -m ansible.builtin.ping -vvv\nansible web1 -i inventory/production -m ansible.builtin.setup -a "filter=ansible_python*"\nansible-playbook site.yml --syntax-check\nansible-playbook site.yml --start-at-task="Конфиг nginx" -vvv\nANSIBLE_KEEP_REMOTE_FILES=1 ansible-playbook site.yml -vvv   # оставить модуль на хосте\nANSIBLE_DEBUG=1 ansible-playbook site.yml 2>&1 | tail -100',
                },
                {
                  type: 'note',
                  text: '`ANSIBLE_KEEP_REMOTE_FILES=1` оставляет распакованный модуль в `~/.ansible/tmp` на целевом хосте — можно зайти и запустить его руками, чтобы увидеть настоящий traceback. Отлаживайте на одном хосте: `--limit web1`, а не на всём флоте. И не лечите симптом `ignore_errors: true` — это скрывает ошибку, а не устраняет её.',
                },
              ],
            },
            {
              id: 'ans-l16-s2',
              title: 'Best practices',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Модули вместо `shell`/`command` — идемпотентность из коробки',
                    'FQCN для всех модулей — совместимость с `ansible-lint`',
                    '`defaults/` для значений «по умолчанию», `vars/` для «настроек»',
                    'Секреты — через `ansible-vault` или внешние secret-хранилища (никогда в Git)',
                    '`serial` для rolling update, `delegate_to` для LB, `run_once` для миграций',
                    '`validate:` для конфигов (nginx, sshd, postgresql)',
                    '`molecule test` + `ansible-lint` в CI на каждый PR',
                    '`requirements.yml` — фиксируйте версии коллекций и ролей',
                    '`ansible.cfg` в репозитории — единые настройки для команды',
                  ],
                },
                {
                  type: 'code',
                  lang: 'ini',
                  caption: 'ansible.cfg — типичный',
                  code: `[defaults]\ninventory = ./inventory/production/hosts.ini\nroles_path = ./roles\nhost_key_checking = False\nretry_files_enabled = False\nstdout_callback = yaml\n\n[privilege_escalation]\nbecome = True\nbecome_method = sudo\nbecome_user = root\n\n[ssh_connection]\npipelining = True       # ускорение`,
                },
                {
                  type: 'note',
                  text: '`ansible.cfg` в корне проекта — приоритет над `/etc/ansible/ansible.cfg`. Настройки читаются автоматически при запуске `ansible`/`ansible-playbook` из этой папки. `stdout_callback = yaml` — читаемый вывод. `pipelining = True` — ускорение в 1.5–2 раза (но нужен `requiretty` off на целевых хостах).',
                },
                {
                  type: 'p',
                  text: '**Хороший Ansible-проект скучен: маленькие роли, явные интерфейсы, зафиксированные версии, проверки в CI и никаких секретов в коде.** Практики ниже — не догма, а набор решений, которые уменьшают цену ошибки: линт и molecule ловят регрессии до прода, `--check --diff` показывает план, `serial` ограничивает радиус поражения, `validate` не даёт положить сервис конфигом.',
                },
                {
                  type: 'list',
                  items: [
                    'Имена задач и ролей — как документация: `name` у каждой задачи, префикс роли у переменных (`nginx_*`)',
                    'Только FQCN, `ansible-lint --profile production` в CI, `--strict` после разбора долга',
                    '`defaults/` — публичный API роли; `vars/` — только внутренние константы',
                    'Секреты — `ansible-vault` с `--vault-id` или внешний secret manager, `no_log` на задачах с секретами',
                    '`mode` явно у каждого файла и каталога, `validate` у каждого конфига сервиса',
                    '`serial` для rolling update, `throttle` для внешних API, `run_once` для миграций в отдельном play',
                    '`requirements.yml` с точными версиями коллекций и ролей, `ansible-core` зафиксирован в CI-образе',
                    '`--check --diff` перед деплоем и повторный прогон с `changed=0` после',
                    '`ansible.cfg` в репозитории: `forks`, `pipelining`, `stdout_callback`, `interpreter_python`',
                  ],
                },
                {
                  type: 'code',
                  caption: 'ansible.cfg, который стоит начать с этого',
                  lang: 'ini',
                  code: '[defaults]\ninventory = ./inventory/production/hosts.ini\nroles_path = ./roles\ncollections_path = ./collections\nforks = 20\ngathering = smart\nfact_caching = jsonfile\nfact_caching_connection = /var/cache/ansible/facts\nfact_caching_timeout = 3600\nstdout_callback = yaml\ninterpreter_python = auto_silent\nhost_key_checking = True\n\n[ssh_connection]\npipelining = True\nssh_args = -o ControlMaster=auto -o ControlPersist=60s\n\n[privilege_escalation]\nbecome = False\nbecome_method = sudo',
                },
                {
                  type: 'note',
                  text: 'Порядок конфигов: `ANSIBLE_CONFIG` → `./ansible.cfg` → `~/.ansible.cfg` → `/etc/ansible/ansible.cfg`; мировой файл с правами на запись для всех Ansible игнорирует. `pipelining` требует отключённого `requiretty` на хостах и несовместим с некоторыми методами become. Перед включением `host_key_checking = False` подумайте о MITM: правильнее один раз добавить ключи хостов в `known_hosts`.',
                },
              ],
            },
            {
              id: 'ans-l16-s3',
              title: 'Проверь себя: changed',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Playbook показывает `changed=1` при каждом запуске, хотя система не должна меняться. Что проверить?',
                options: [
                  { id: 'a', text: 'Инвентарь' },
                  { id: 'b', text: 'Есть ли `shell`/`command` без `creates` или `changed_when`' },
                  { id: 'c', text: 'Версию Ansible' },
                  { id: 'd', text: 'Facts' },
                ],
                correct: ['b'],
                explanation:
                  'Главная причина ложного `changed` — `shell`/`command` без `creates` или `changed_when`. Ansible считает, что команда «изменила систему», потому что shell всегда возвращает rc=0. Решение: `creates:` (файл-маркер), `changed_when: false` (read-only), или заменить на модуль.',
              },
            },
            {
              id: 'ans-l16-s4',
              title: 'Проверь себя: best practices',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие практики стоит применять в Ansible-проекте?',
                options: [
                  { id: 'a', text: 'FQCN для модулей' },
                  { id: 'b', text: '`serial` для rolling update' },
                  { id: 'c', text: 'Секреты открытым текстом в group_vars' },
                  { id: 'd', text: '`ansible-lint` + `molecule test` в CI' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'FQCN — совместимость с lint. `serial` — rolling update. `molecule` + `ansible-lint` — тесты. Секреты открытым текстом — антипаттерн, использовать `ansible-vault` или внешние хранилища.',
              },
            },
            {
              id: 'ans-l16-s5',
              title: 'Проверь себя: debug',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте флаг и что он делает',
                pairs: [
                  { left: '--syntax-check', right: 'Проверка синтаксиса YAML' },
                  { left: '--check', right: 'Dry-run, ничего не меняет' },
                  { left: '--diff', right: 'Показать diff изменений в файлах' },
                  { left: '-vvv', right: 'Максимально подробный вывод' },
                ],
                explanation:
                  '`--syntax-check` — синтаксис. `--check` — dry-run. `--diff` — показать diff. `-vvv` — debug. Всё вместе: `--check --diff -vvv` для глубокой отладки playbook.',
              },
            },
          ],
        },
      ],
    },
  ],
};