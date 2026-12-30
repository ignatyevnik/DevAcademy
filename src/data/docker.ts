import type { Course } from './types';

export const dockerCourse: Course = {
  slug: 'docker-basics',
  title: 'Docker с нуля',
  subtitle: 'Контейнеры, образы, Dockerfile и docker-compose на практике',
  description:
    'Практический курс по Docker: поймёте, чем контейнер отличается от виртуальной машины, научитесь собирать собственные образы, управлять данными через volumes и поднимать многосервисные приложения одной командой docker compose up.',
  level: 'Новичок',
  tags: ['Docker', 'DevOps', 'Контейнеры'],
  accent: '#1d63ed',
  icon: 'docker',
  outcomes: [
    'Объяснять разницу между образом и контейнером',
    'Писать эффективные Dockerfile с кэшированием слоёв',
    'Управлять данными через volumes и сетями между контейнерами',
    'Описывать стек приложения в docker-compose.yml',
  ],
  requirements: ['Уверенная работа в командной строке', 'Установленный Docker Desktop (для практики)'],
  modules: [
    {
      id: 'dk-m1',
      title: 'Контейнеры и образы',
      lessons: [
        {
          id: 'dk-l1',
          title: 'Что такое контейнер',
          minutes: 20,
          steps: [
            {
              id: 'dk-l1-s1',
              title: 'Контейнер vs виртуальная машина',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Контейнер — это изолированный процесс в вашей операционной системе. В отличие от виртуальной машины, он не запускает отдельное ядро ОС: все контейнеры делят ядро хоста, а изоляцию обеспечивают механизмы Linux — namespaces (своё дерево процессов, сеть, файловая система) и cgroups (лимиты CPU и памяти).',
                },
                {
                  type: 'mermaid',
                  caption: 'Разница между виртуальной машиной и контейнером',
                  code: 'graph TD\n    subgraph VM["Виртуальная машина"]\n      App1[Приложение] --> GuestOS1[Гостевая ОС]\n      GuestOS1 --> Hypervisor[Гипервизор]\n    end\n    \n    subgraph Docker["Контейнер (Docker)"]\n      App2[Приложение] --> Engine[Docker Engine]\n    end\n    \n    Hypervisor --> HostOS["Хостовая ОС (Windows/Linux)"]\n    Engine --> HostOS',
                },
                { type: 'h3', text: 'Почему это важно' },
                {
                  type: 'list',
                  items: [
                    'Старт за миллисекунды вместо минут у ВМ.',
                    'Одинаковое окружение у разработчика, в CI и на проде: «работает у меня» исчезает.',
                    'Образ — переносимый артефакт: собрал один раз, запускаешь где угодно.',
                  ],
                },
                { type: 'note', text: 'Образ (image) — неизменяемый шаблон со слоями. Контейнер — запущенный экземпляр образа с тонким записываемым слоем поверх. Один образ → много контейнеров.' },
                {
                  type: 'h3',
                  text: 'Что на самом деле делает docker run',
                },
                {
                  type: 'p',
                  text: 'Docker не запускает «мини-операционную систему». `docker run` — это RPC к демону: тот находит образ, распаковывает его слои в overlay-файловую систему, создаёт набор namespaces, применяет cgroups, seccomp и capabilities, а затем делает `execve` entrypoint-команды. С точки зрения ядра получившийся контейнер — обычный процесс с PID, который виден на хосте в `ps`.',
                },
                {
                  type: 'code',
                  caption: 'Контейнер — процесс на ядре хоста',
                  lang: 'bash',
                  code: '# ядро у контейнера и хоста одно и то же\nuname -r\ndocker run --rm alpine uname -r\n\n# процесс контейнера виден на хосте\ndocker run -d --name web nginx\ndocker inspect -f \'{{.State.Pid}}\' web\nps -o pid,ppid,cmd -p $(docker inspect -f \'{{.State.Pid}}\' web)\n\n# а память ограничена cgroup, а не «виртуализацией»\ndocker run --rm -it --memory 128m alpine sh -c \'cat /sys/fs/cgroup/memory.max\'',
                },
                {
                  type: 'table',
                  caption: 'Где проходит граница',
                  head: ['Критерий', 'Контейнер', 'Виртуальная машина'],
                  rows: [
                    ['Изоляция', 'namespaces + cgroups + seccomp в общем ядре', 'гипервизор и отдельное ядро гостя'],
                    ['Старт', 'десятки–сотни миллисекунд', 'секунды–минуты'],
                    ['Накладные расходы', 'почти нулевые: тот же процесс', 'гостевая ОС и RAM на её ядро'],
                    ['Плотность', 'десятки–сотни на хост', 'единицы–десятки'],
                    ['Слабое место', 'общее ядро: эксплойт ядра затрагивает всех', 'дороже, но граница жёстче'],
                  ],
                },
                {
                  type: 'note',
                  text: '«Контейнер — лёгкая виртуальная машина» — вредное упрощение. Уязвимость ядра общая для всех контейнеров хоста. Для аренды чужих workloads используют ВМ, Kata Containers или gVisor, а не голый Docker. На Windows и macOS Docker Desktop сам запускает Linux-контейнеры внутри лёгкой виртуальной машины, поэтому там к изоляции добавляется ещё один слой виртуализации. Podman — совместимая по CLI альтернатива без демона: запускает контейнеры через `runc`/`crun` от пользователя, умеет pods и rootless «из коробки». Docker удобнее экосистемой и BuildKit, Podman — там, где не хотят привилегированный демон.',
                },
              ],
            },
            {
              id: 'dk-l1-s2',
              title: 'Namespaces и cgroups',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Изоляция контейнера — не магия, а два механизма ядра Linux. Понимание этих двух слов отличает «слышал про Docker» от «понимаю, как работает».' },
                {
                  type: 'table',
                  caption: 'Два механизма изоляции',
                  head: ['Механизм', 'Что изолирует', 'Пример'],
                  rows: [
                    ['Namespaces', 'Что процесс «видит»: PID, сеть, файловая система, hostname, пользователи', 'В контейнере `ps aux` показывает только его процессы, а не все хоста'],
                    ['cgroups', 'Сколько ресурсов может использовать: CPU, память, I/O', 'Контейнер с `--memory 512m` не съест больше 512 МБ — ядро убьёт'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'PID namespace — свой дерево процессов, контейнер не видит хостовые',
                    'Network namespace — своя сеть, IP, порты',
                    'Mount namespace — своя файловая система',
                    'cgroups v1/v2 — лимиты CPU, памяти, диска',
                    'seccomp / AppArmor — фильтр системных вызовов (защита от эксплойтов)',
                  ],
                },
                { type: 'note', text: 'Namespaces появились в Linux в 2002 (mount) и 2008 (полный набор). Docker в 2013 просто упаковал их в удобный UX — идея была не нова, нова была упаковка. На собеседовании junior DevOps: «на чём основана изоляция контейнеров?» — «namespaces + cgroups».' },
                {
                  type: 'h3',
                  text: 'Восемь пространств имён',
                },
                {
                  type: 'table',
                  caption: 'Namespaces Linux',
                  head: ['Namespace', 'Что изолирует', 'Замечание'],
                  rows: [
                    ['mnt', 'точки монтирования и rootfs', 'появился первым, в 2002'],
                    ['pid', 'дерево процессов', 'внутри PID 1 — это entrypoint, а не systemd'],
                    ['net', 'интерфейсы, IP, порты, routing', 'своя петля и таблицы iptables'],
                    ['uts', 'hostname и domainname', '`hostname` внутри не меняет хост'],
                    ['ipc', 'очереди, семафоры, shared memory', 'важно для старых БД'],
                    ['user', 'UID/GID и capabilities', 'основа rootless-режима'],
                    ['cgroup', 'видимость иерархии cgroups', 'внутри виден только свой cgroup'],
                    ['time', 'монотонные и boottime-часы', 'свежий, нужен редко'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Посмотреть на реальные namespace-ы можно с хоста: у каждого процесса есть симлинки `/proc/<pid>/ns/*`, а `lsns` покажет таблицу. Внутри контейнера `ps aux` видит только процессы своего PID namespace — поэтому в Alpine-контейнере нет «всех процессов сервера».',
                },
                {
                  type: 'code',
                  caption: 'Как заглянуть под капот',
                  lang: 'bash',
                  code: 'PID=$(docker inspect -f \'{{.State.Pid}}\' web)\nls -l /proc/$PID/ns/\n# mnt -> mnt:[4026532...]  net -> net:[...]  pid -> pid:[...]\nsudo lsns -p $PID\ncat /proc/$PID/cgroup\ncat /sys/fs/cgroup/system.slice/docker-<id>.scope/memory.max',
                },
                {
                  type: 'p',
                  text: 'cgroups v2 — единая иерархия в `/sys/fs/cgroup` с контроллерами `cpu.max`, `memory.max`, `pids.max`, `io.max`. Docker пишет туда лимиты, а ядро само тормозит или убивает процесс. В cgroups v1 на каждый контроллер была отдельная иерархия, поэтому `--memory` и `--cpus` жили в разных местах и конфликтовали с systemd.',
                },
                {
                  type: 'note',
                  text: 'Три слоя защиты не стоит путать: namespaces отвечают на вопрос «что процесс видит», cgroups — «сколько ресурсов он получит», а capabilities, seccomp и LSM (AppArmor/SELinux) — «что ему разрешено делать». Docker по умолчанию включает все три. Для экспериментов есть `unshare` (создать namespace вручную) и `nsenter` (войти в существующий) — те же примитивы, которые использует runc.',
                },
              ],
            },
            {
              id: 'dk-l1-s3',
              title: 'Базовый рабочий цикл',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: 'docker run -d -p 8080:80 --name web nginx   # запуск\ndocker ps                                  # работающие контейнеры\ndocker logs -f web                         # смотрим логи\ndocker exec -it web sh                     # зайти внутрь\ndocker stop web && docker rm web           # остановить и удалить',
                },
                { type: 'p', text: 'Флаг -p 8080:80 пробрасывает порт 80 контейнера на порт 8080 хоста. Флаг -d запускает контейнер в фоне (detached). Без --name Docker придумает случайное имя вроде happy_bohr.' },
                { type: 'p', text: 'Команда docker exec -it … sh открывает shell внутри работающего контейнера — главный инструмент отладки: можно посмотреть файлы, проверить переменные окружения, попинговать соседние сервисы.' },
                {
                  type: 'p',
                  text: '`docker run` — сокращение для `create` + `start`. Сначала создаётся контейнер (config и writable layer), потом запускается его PID 1. Контейнер живёт ровно столько, сколько живёт PID 1: если entrypoint завершился, контейнер переходит в `exited`, даже когда внутри остались дочерние процессы. Поэтому `docker run nginx` блокирует терминал, а `-d` сразу возвращает управление.',
                },
                {
                  type: 'mermaid',
                  caption: 'Состояния контейнера',
                  code: 'stateDiagram-v2\n    [*] --> Created: docker create\n    Created --> Running: docker start\n    Running --> Paused: docker pause\n    Paused --> Running: docker unpause\n    Running --> Exited: PID 1 завершился\n    Exited --> Running: docker start\n    Exited --> [*]: docker rm\n    Running --> [*]: docker rm -f',
                },
                {
                  type: 'table',
                  caption: 'Флаги, которые нужны каждый день',
                  head: ['Флаг', 'Смысл', 'Типичная ошибка'],
                  rows: [
                    ['-d', 'detached: не занимать терминал', 'без него CI-шаг «зависает»'],
                    ['-it', 'интерактивный TTY и stdin', '`-t` без `-i` даёт странный вывод'],
                    ['--rm', 'удалить контейнер после выхода', 'несовместим с `--restart`'],
                    ['-p 8080:80', 'порт хоста : порт контейнера', 'путают порядок местами'],
                    ['-e KEY=VALUE', 'переменная окружения', 'секрет остаётся в `inspect`'],
                    ['--name web', 'предсказуемое имя и DNS-алиас', 'конфликт имён при перезапуске'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Жизненный цикл',
                  lang: 'bash',
                  code: 'docker run -d -p 8080:80 --name web nginx\ndocker ps -a\ndocker stop web          # SIGTERM, через 10 с — SIGKILL\ndocker start web\ndocker rm web            # удалить остановленный\ndocker rm -f web         # остановить и удалить\ndocker run --rm -it alpine sh',
                },
                {
                  type: 'note',
                  text: '`docker stop` отправляет SIGTERM процессу с PID 1 и ждёт 10 секунд, затем SIGKILL. Если приложение не ловит SIGTERM, данные могут потеряться. Проверить, кто именно PID 1, можно через `docker exec web ps -p 1 -o pid,comm`.',
                },
              ],
            },
            {
              id: 'dk-l1-s4',
              title: 'Проверь себя: изоляция',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем контейнер принципиально отличается от виртуальной машины?',
                options: [
                  { id: 'a', text: 'Контейнер всегда работает быстрее по CPU' },
                  { id: 'b', text: 'Контейнеры делят ядро ОС с хостом и не запускают отдельную ОС' },
                  { id: 'c', text: 'Контейнеры нельзя ограничить по памяти' },
                  { id: 'd', text: 'ВМ не изолируют процессы' },
                ],
                correct: ['b'],
                explanation:
                  'Ключевое отличие — архитектурное: контейнер — изолированный процесс на общем ядре (namespaces + cgroups), а ВМ виртуализирует железо и гоняет собственную ОС целиком.',
              },
            },
            {
              id: 'dk-l1-s5',
              title: 'Проверь себя: namespaces и cgroups',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм и его функцию',
                pairs: [
                  { left: 'namespaces', right: 'Изоляция видимости (PID, сеть, FS)' },
                  { left: 'cgroups', right: 'Лимиты ресурсов (CPU, память, I/O)' },
                  { left: 'seccomp', right: 'Фильтр системных вызовов' },
                  { left: 'Docker Engine', right: 'Управляет контейнерами через API' },
                ],
                explanation:
                  'namespaces — «что видит процесс». cgroups — «сколько ресурсов может взять». seccomp — какие syscalls разрешены. Docker Engine — демон, который всем этим управляет.',
              },
            },
            {
              id: 'dk-l1-s6',
              title: 'Практика в терминале: первый запуск контейнера',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'devops@host:~$',
                    task: 'Запустите контейнер nginx в фоновом режиме (-d) с пробросом порта 8080:80 и именем web, проверьте список запущенных контейнеров и посмотрите логи контейнера web.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Запустите образ nginx в фоне (-d), на порту 8080:80 (-p 8080:80) с именем web (--name web)',
                        acceptedPatterns: [
                          '^docker\\s+run\\s+(?=.*-d)(?=.*-p\\s+8080:80)(?=.*--name\\s+web).*\\s+nginx(:latest)?$',
                        ],
                        commonMistakes: [
                          {
                            pattern: '^docker\\s+run\\s+(?!.*-d).*nginx',
                            output: 'Подсказка: вы забыли флаг фонового режима -d (detached), без него контейнер заблокирует терминал.',
                          },
                        ],
                        output: 'e4f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1',
                      },
                      {
                        instruction: 'Шаг 2: Проверьте список работающих контейнеров',
                        acceptedPatterns: ['^docker\\s+(ps|container\\s+ls)$'],
                        output: 'CONTAINER ID   IMAGE     COMMAND                  STATUS          PORTS                  NAMES\ne4f1a2b3c4d5   nginx     "/docker-entrypoint.…"   Up 4 seconds    0.0.0.0:8080->80/tcp   web',
                      },
                      {
                        instruction: 'Шаг 3: Выведите логи контейнера web (docker logs)',
                        acceptedPatterns: ['^docker\\s+logs\\s+(-f\\s+)?web$'],
                        output: '/docker-entrypoint.sh: Configuration complete; ready for start up\n2025/10/28 12:00:01 [notice] 1#1: start worker processes',
                      },
                    ],
                    solution: 'docker run -d -p 8080:80 --name web nginx\ndocker ps\ndocker logs web',
                    hint: 'Используйте docker run -d -p 8080:80 --name web nginx, затем docker ps и docker logs web.',
                  },
                },
                {
                  type: 'p',
                  text: 'За одной командой `docker run` скрывается несколько сетевых и файловых операций. Полезно понимать их порядок — тогда ошибки вроде «порт занят» или «образ не найден» перестают быть магией.',
                },
                {
                  type: 'list',
                  items: [
                    'Docker резолвит тег в digest и проверяет, есть ли образ локально; при `--pull=always` тянет заново.',
                    'Недостающие слои скачиваются параллельно и распаковываются в content store; одинаковые слои не дублируются.',
                    'Создаётся writable layer и конфиг контейнера, затем — namespaces, cgroups и монтирования.',
                    'Запускается PID 1, а публикация порта настраивается через iptables DNAT (и docker-proxy для localhost).',
                  ],
                },
                {
                  type: 'code',
                  caption: 'Первый запуск и проверка',
                  lang: 'bash',
                  code: 'docker run -d -p 8080:80 --name web nginx\ndocker ps\ndocker port web                 # 80/tcp -> 0.0.0.0:8080\ncurl -sI http://localhost:8080  # HTTP/1.1 200 OK\ndocker logs --tail 20 web\ndocker inspect -f \'{{.State.Status}} {{.State.Pid}}\' web\ndocker stop web && docker rm web',
                },
                {
                  type: 'table',
                  caption: 'Частые ошибки первого запуска',
                  head: ['Симптом', 'Причина', 'Решение'],
                  rows: [
                    ['port is already allocated', 'порт занят другим контейнером или процессом', '`docker ps`, `ss -ltnp`, взять другой порт'],
                    ['Conflict. The container name is already in use', 'остался контейнер с тем же именем', '`docker rm -f web` или другое имя'],
                    ['pull access denied / not found', 'опечатка в имени или нет прав', '`docker pull nginx`, проверить registry'],
                    ['permission denied /var/run/docker.sock', 'пользователь не в группе docker', '`sudo usermod -aG docker $USER` и перелогин'],
                  ],
                },
                {
                  type: 'note',
                  text: '`-p 8080:80` слушает на всех интерфейсах (`0.0.0.0`). На сервере с публичным IP это может случайно открыть сервис в интернет. Для локальной отладки безопаснее `-p 127.0.0.1:8080:80`. Если тег могли перезаписать, `docker run` без `--pull=always` возьмёт локальную копию; для проверки «что реально лежит в registry» запускайте по digest.',
                },
              ],
            },
          ],
        },
        {
          id: 'dk-l2',
          title: 'Собираем свой образ: Dockerfile',
          minutes: 30,
          steps: [
            {
              id: 'dk-l2-s1',
              title: 'Слои и кэширование',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Dockerfile — рецепт сборки образа. Каждая инструкция создаёт слой. Docker кэширует слои: если инструкция и её входные данные не изменились, слой берётся из кэша. Отсюда главное правило: то, что меняется редко, — выше, то, что меняется часто (ваш код), — ниже.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Dockerfile для Python-приложения',
                  code: 'FROM python:3.12-slim\n\nWORKDIR /app\n\n# Зависимости меняются редко — ставим их раньше\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# Код меняется часто — копируем последним\nCOPY . .\n\nCMD ["python", "main.py"]',
                },
                { type: 'p', text: 'Если поменять COPY . . местами с установкой зависимостей, каждая правка кода будет заново ставить все пакеты — сборка растянется с секунд до минут.' },
                {
                  type: 'mermaid',
                  caption: 'Какие слои ломают кэш и когда',
                  code: 'graph TD\n  Base["FROM python:3.12-slim"] --> Work["WORKDIR /app"]\n  Work --> Req["COPY requirements.txt"]\n  Req --> Install["RUN pip install"]\n  Install --> Copy["COPY . ."]\n  Copy --> Cmd["CMD python main.py"]\n\n  style Base fill:#90EE90,color:#000\n  style Work fill:#90EE90,color:#000\n  style Req fill:#FFD700,color:#000\n  style Install fill:#FFD700,color:#000\n  style Copy fill:#FF6B6B,color:#000\n  style Cmd fill:#FF6B6B,color:#000',
                },
                {
                  type: 'h3',
                  text: 'Слой — это diff, а его адрес — хэш содержимого',
                },
                {
                  type: 'p',
                  text: 'Образ состоит из JSON-конфига и упорядоченного списка слоёв. Слой — tar-архив изменений файловой системы относительно родителя, а его адрес — sha256 от содержимого (content-addressable storage). Манифест перечисляет digest\'ы слоёв и конфига; именно digest манифеста вы видите как `sha256:...` после pull. Один и тот же слой в двух образах хранится на диске один раз.',
                },
                {
                  type: 'p',
                  text: 'Удаление файла в новом слое — это не физическое удаление, а whiteout-файл `.wh.<name>` в верхнем слое. Поэтому `RUN rm -rf /var/lib/apt/lists/*` отдельной инструкцией не уменьшает образ: файлы остаются в нижнем слое. Чистить нужно в том же `RUN`, где они появились.',
                },
                {
                  type: 'table',
                  caption: 'Что инвалидирует кэш',
                  head: ['Инструкция', 'Ключ кэша', 'Что ломает'],
                  rows: [
                    ['FROM', 'digest базового образа', 'обновился тег или пересобрали базовый образ'],
                    ['RUN', 'точная строка команды и родительский слой', 'изменили хоть символ в команде'],
                    ['COPY / ADD', 'checksum содержимого файлов', 'изменился любой скопированный файл'],
                    ['ARG / ENV', 'значение на момент выполнения', 'другой build-arg перед RUN'],
                    ['весь билд', '—', '`--no-cache` или смена платформы'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Посмотреть слои и кэш',
                  lang: 'bash',
                  code: 'docker image inspect -f \'{{json .RootFS.Layers}}\' myapp:1.0 | jq\ndocker build --progress=plain -t myapp:1.0 .   # видно CACHED и sha256\ndocker builder du                              # сколько занимает кэш',
                },
                {
                  type: 'note',
                  text: 'Кэш — это не «файл на диске», а ссылки на слои в content store. `docker builder prune` его чистит, `--cache-from` позволяет подтянуть слои из другого образа, а `--no-cache` отключает переиспользование, но не удаляет старый кэш.',
                },
              ],
            },
            {
              id: 'dk-l2-s2',
              title: 'Хорошие практики',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Базовый образ — минимальный: python:3.12-slim вместо полного образа, alpine где возможно.',
                    'Многоступенчатые сборки (multi-stage): собираем в тяжёлом образе с компиляторами, копируем артефакт в лёгкий финальный.',
                    'Не храните секреты в слоях образа — они остаются в истории даже после удаления в следующем слое.',
                    'Один контейнер = один процесс. Контейнер должен умирать вместе с приложением, чтобы оркестратор мог его перезапустить.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Multi-stage для фронтенда',
                  code: 'FROM node:26 AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html',
                },
                {
                  type: 'h3',
                  text: 'Чек-лист, который проверяют на ревью',
                },
                {
                  type: 'list',
                  items: [
                    'Пинить базовый образ по digest, а не по плавающему тегу.',
                    'Брать минимальную базу: slim/alpine/distroless под задачу.',
                    'Один контейнер — одна ответственность: без sshd, cron и supervisor.',
                    'Использовать exec-форму `ENTRYPOINT ["app"]`, чтобы сигналы доходили до процесса.',
                    'Объединять `apt-get update`, install и очистку в один `RUN`.',
                    'Запускать от non-root и выставлять `USER` после установки пакетов.',
                    'Держать `.dockerignore` и копировать только нужные файлы.',
                    'Проставлять OCI-лейблы: version, revision, source, created.',
                  ],
                },
                {
                  type: 'code',
                  caption: 'Каркас аккуратного Dockerfile',
                  lang: 'dockerfile',
                  code: '# syntax=docker/dockerfile:1.7\nFROM python:3.12.5-slim@sha256:<digest> AS base\nENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY --chown=10001:10001 . .\nUSER 10001:10001\nENTRYPOINT ["python", "-m", "app"]',
                },
                {
                  type: 'p',
                  text: 'ENTRYPOINT и CMD — не взаимозаменяемые инструкции. ENTRYPOINT задаёт команду, которую почти нельзя переопределить, а CMD — аргументы по умолчанию: `docker run image --debug` заменит CMD, но не ENTRYPOINT. В shell-форме (`CMD python app.py`) Docker запускает `/bin/sh -c`, и PID 1 становится shell — сигналы до приложения не доходят. Поэтому в проде — exec-форма и явное разделение: `ENTRYPOINT ["python", "-m", "app"]`, `CMD ["--port", "8000"]`.',
                },
                {
                  type: 'table',
                  caption: 'Антипаттерн → последствие',
                  head: ['Антипаттерн', 'Последствие', 'Как правильно'],
                  rows: [
                    ['`FROM node:latest`', 'сборка невоспроизводима', '`node:26.13.0-bookworm-slim` + digest'],
                    ['`RUN apt-get upgrade`', 'нестабильный образ, конфликты пакетов', 'обновлять базовый образ'],
                    ['`COPY . .` без ignore', 'раздувание и утечка `.env`', '`.dockerignore` + точечный COPY'],
                    ['`CMD app` в shell-форме', 'PID 1 — shell, SIGTERM не доходит', '`CMD ["app"]`'],
                  ],
                },
                {
                  type: 'note',
                  text: '`hadolint Dockerfile` — быстрый линтер, который ловит `latest`, `apt-get` без `--no-install-recommends`, shell-форму CMD и десятки других типовых проблем. Его стоит добавить в pre-commit и CI до сборки. Правила можно точечно отключать через `.hadolint.yaml`, но каждое исключение лучше сопровождать комментарием.',
                },
              ],
            },
            {
              id: 'dk-l2-s3',
              title: 'Проверь себя: кэш',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему COPY requirements.txt и pip install ставят ДО копирования исходного кода?',
                options: [
                  { id: 'a', text: 'Так требует синтаксис Dockerfile' },
                  { id: 'b', text: 'Чтобы изменения кода не сбрасывали кэш слоя с зависимостями' },
                  { id: 'c', text: 'Иначе pip не найдёт файл' },
                  { id: 'd', text: 'Чтобы образ был безопаснее' },
                ],
                correct: ['b'],
                explanation:
                  'Docker кэширует каждый слой. Зависимости меняются редко, код — постоянно. Если код копировать раньше, любая его правка инвалидирует кэш, и pip install будет выполняться заново при каждой сборке.',
              },
            },
            {
              id: 'dk-l2-s4',
              title: 'Проверь себя: секреты',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Вы добавили пароль в образ командой ENV PASSWORD=secret, а в следующем слое «удалили» его через ENV PASSWORD="". Безопасно ли это?',
                options: [
                  { id: 'a', text: 'Да, финальное значение пустое' },
                  { id: 'b', text: 'Нет, значение осталось в истории слоёв образа' },
                  { id: 'c', text: 'Да, Docker шифрует ENV' },
                  { id: 'd', text: 'Зависит от базового образа' },
                ],
                correct: ['b'],
                explanation:
                  'Слои образа аддитивны: «удаление» в новом слое не стирает данные из предыдущих. Пароль виден через docker history. Секреты нужно передавать при запуске или через механизмы секретов оркестратора.',
              },
            },
            {
              id: 'dk-l2-s5',
              title: 'Проверь себя: инструкции Dockerfile',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструкцию Dockerfile и её назначение',
                pairs: [
                  { left: 'FROM', right: 'Базовый образ' },
                  { left: 'WORKDIR', right: 'Рабочая директория внутри образа' },
                  { left: 'COPY', right: 'Скопировать файлы с хоста в образ' },
                  { left: 'CMD', right: 'Команда, запускаемая при старте контейнера' },
                ],
                explanation:
                  'FROM — базовый образ. WORKDIR — рабочая папка. COPY — файлы с хоста. CMD — команда при старте. Ещё важны: RUN (выполнить при сборке), ENV (переменные), ENTRYPOINT (точка входа, в отличие от CMD, не переопределяется аргументами docker run).',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'dk-m2',
      title: 'Данные, сети и compose',
      lessons: [
        {
          id: 'dk-l3',
          title: 'Volumes и сети',
          minutes: 30,
          steps: [
            {
              id: 'dk-l3-s1',
              title: 'Куда писать данные',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Записываемый слой контейнера исчезает вместе с ним: удалил контейнер — потерял данные. Для баз данных, загрузок пользователей и логов нужны volumes — управляемые Docker-ом каталоги, которые живут независимо от жизни контейнера.' },
                {
                  type: 'mermaid',
                  caption: 'default bridge vs своя сеть + named volume',
                  code: 'graph LR\n    subgraph Default["default bridge"]\n        A1["app"] -.->|"по имени<br/>не резолвится"| D1["db"]\n    end\n    subgraph Custom["своя сеть"]\n        A2["app"] -->|"db:5432<br/>DNS по имени"| D2["db"]\n    end\n    D2 --> Vol[("volume pgdata")]\n    Vol -.-> Disk["Диск хоста<br/>(переживает<br/>пересоздание)"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Named volume для PostgreSQL',
                  code: 'docker volume create pgdata\ndocker run -d --name db \\\n  -e POSTGRES_PASSWORD=secret \\\n  -v pgdata:/var/lib/postgresql/data \\\n  postgres:16',
                },
                { type: 'h3', text: 'Сети' },
                { type: 'p', text: 'Контейнеры в одной пользовательской сети (docker network create) резолвят друг друга по имени: приложение может подключаться к БД просто по адресу db:5432. Стандартная сеть bridge этого не умеет — всегда создавайте свою.' },
                {
                  type: 'p',
                  text: 'У контейнера два уровня хранения: read-only слои образа и тонкий writable layer. Любая запись идёт по copy-on-write: файл копируется из нижнего слоя в верхний, оригинал не меняется. Writable layer живёт вместе с контейнером: `docker rm` удаляет его безвозвратно, а `docker commit` превращает случайные изменения в новый образ — в продакшене это антипаттерн.',
                },
                {
                  type: 'h3',
                  text: 'Жизненный цикл volume',
                },
                {
                  type: 'p',
                  text: 'Named volume создаётся отдельно от контейнера и переживает `rm`, `down` и пересоздание. Docker хранит его в `/var/lib/docker/volumes/<name>/_data`. При первом монтировании в пустой volume Docker копирует туда содержимое каталога из образа — для bind mount такого поведения нет.',
                },
                {
                  type: 'code',
                  caption: 'Volume: создать, использовать, забэкапить',
                  lang: 'bash',
                  code: 'docker volume create pgdata\ndocker run -d --name db \\\n  -e POSTGRES_PASSWORD=secret \\\n  -v pgdata:/var/lib/postgresql/data \\\n  postgres:16\n\ndocker volume inspect pgdata\ndocker run --rm -v pgdata:/data -v "$PWD":/backup alpine \\\n  tar czf /backup/pgdata.tgz -C /data .\ndocker volume rm pgdata   # только если не используется',
                },
                {
                  type: 'table',
                  caption: 'Куда писать данные',
                  head: ['Место', 'Переживает rm', 'Где живёт', 'Когда использовать'],
                  rows: [
                    ['Writable layer', 'нет', 'внутри контейнера', 'только временные файлы'],
                    ['Named volume', 'да', '/var/lib/docker/volumes', 'БД, загрузки, состояние'],
                    ['Bind mount', 'да', 'путь на хосте', 'конфиги, разработка, live-reload'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Данные БД в writable layer — двойная проблема: потеря при удалении контейнера и раздувание образа при commit. Только volume или внешняя управляемая БД. И не удаляйте volume командой `docker volume prune` на проде — она сносит всё неиспользуемое без вопросов.',
                },
              ],
            },
            {
              id: 'dk-l3-s2',
              title: 'Проверь себя: volume',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Где должны храниться данные production-базы, запущенной в контейнере?',
                options: [
                  { id: 'a', text: 'В записываемом слое контейнера — там быстрее всего' },
                  { id: 'b', text: 'В named volume или на примонтированном каталоге хоста' },
                  { id: 'c', text: 'Внутри образа, чтобы бэкапился вместе с ним' },
                  { id: 'd', text: 'В /tmp контейнера' },
                ],
                correct: ['b'],
                explanation:
                  'Volume живёт независимо от контейнера: его можно пересоздавать, обновлять и удалять без потери данных. Записываемый слой исчезает вместе с контейнером, а данные в образе недоступны для изменения.',
              },
            },
            {
              id: 'dk-l3-s3',
              title: 'Три типа монтирования',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Docker поддерживает три способа дать контейнеру доступ к данным с хоста. Понимание разницы — обязательный навык: на собеседовании спрашивают «чем volume отличается от bind mount».' },
                {
                  type: 'table',
                  caption: 'Volumes vs bind mounts vs tmpfs',
                  head: ['Тип', 'Где хранится', 'Когда использовать'],
                  rows: [
                    ['Named volume', '/var/lib/docker/volumes/<name>', 'Базы данных, состояние, бэкапы — стандарт для прода'],
                    ['Bind mount', 'Любой путь на хосте (-v ./src:/app)', 'Разработка (live-reload), конфиги, статика'],
                    ['tmpfs', 'В памяти RAM (-v /tmp --tmpfs)', 'Секреты, кэш, временные файлы (не переживают рестарт)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Три синтаксиса',
                  code: '# named volume (production)\n-v pgdata:/var/lib/postgresql/data\n\n# bind mount (development)\n-v $(pwd)/src:/app/src\n\n# tmpfs (секреты, кэш)\n--tmpfs /tmp\n--tmpfs /run/secrets:rw,noexec,nosuid,size=64m',
                },
                { type: 'note', text: 'Правило: в проде — named volume (или managed-хранилище облака), в разработке — bind mount (live-reload), для временных/секретов — tmpfs. Bind mount опасен в проде: контейнер может испортить файлы хоста.' },
                {
                  type: 'table',
                  caption: 'Три способа дать доступ к данным',
                  head: ['Тип', 'Синтаксис', 'Где данные', 'Когда'],
                  rows: [
                    ['Named volume', '`-v pgdata:/data` или `--mount type=volume`', '/var/lib/docker/volumes', 'прод, БД, состояние'],
                    ['Bind mount', '`-v ./src:/app/src`', 'произвольный путь хоста', 'разработка, конфиги, статика'],
                    ['tmpfs', '`--tmpfs /tmp` / `--mount type=tmpfs`', 'RAM, не на диске', 'секреты, кэш, временные файлы'],
                  ],
                },
                {
                  type: 'p',
                  text: '`-v` и `--mount` делают почти одно и то же, но `-v` молча создаёт отсутствующий каталог на хосте, а `--mount` падает с понятной ошибкой. В продакшене предпочтителен `--mount`: он явный. Полезные опции: `readonly`, `bind-propagation=rshared`, `volume-nocopy`, `tmpfs-size=64m`.',
                },
                {
                  type: 'p',
                  text: 'На SELinux-хостах bind mount без суффикса `:z` или `:Z` получит permission denied: Docker не перемаркирует файлы автоматически. На macOS bind mount идёт через virtiofs и медленнее нативного диска — для тяжёлых сборок лучше держать код внутри образа или в named volume.',
                },
                {
                  type: 'code',
                  caption: 'Длинный синтаксис в Compose',
                  lang: 'yaml',
                  code: 'services:\n  app:\n    volumes:\n      - type: volume\n        source: pgdata\n        target: /var/lib/postgresql/data\n      - type: bind\n        source: ./config\n        target: /etc/app\n        read_only: true\n      - type: tmpfs\n        target: /tmp\n        tmpfs:\n          size: 64m\nvolumes:\n  pgdata:',
                },
                {
                  type: 'note',
                  text: 'Bind mount в проде опасен: контейнер может испортить файлы хоста, а путь зависит от машины. Исключение — read-only конфиги. Для данных используйте named volume или CSI-драйвер (NFS, EBS, Ceph), а не `./data` рядом с compose-файлом.',
                },
              ],
            },
            {
              id: 'dk-l3-s4',
              title: 'Network drivers',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Основные драйверы сетей',
                  head: ['Драйвер', 'Когда', 'Особенность'],
                  rows: [
                    ['bridge', 'По умолчанию, локальная разработка', 'Своя сеть на хосте, DNS по имени в user-defined'],
                    ['host', 'Нужна максимальная скорость', 'Контейнер использует сеть хоста напрямую, без NAT'],
                    ['overlay', 'Docker Swarm, multi-host', 'Контейнеры на разных хостах видят друг друга'],
                    ['macvlan', 'Нужен «настоящий» IP в LAN', 'Контейнер получает MAC-адрес и IP в физической сети'],
                    ['none', 'Полная изоляция', 'Нет сети вообще (batch-задачи, безопасность)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание user-defined bridge',
                  code: 'docker network create mynet\ndocker run -d --name db  --network mynet postgres:16\ndocker run -d --name app --network mynet myapp:1.0\n# app может достучаться до db по hostname "db"',
                },
                { type: 'note', text: 'User-defined bridge — «своя сеть». Отличается от дефолтной: внутри неё работает DNS по именам контейнеров. Поэтому docker compose всегда создаёт user-defined bridge для проекта — сервисы находят друг друга по имени.' },
                {
                  type: 'table',
                  caption: 'Драйверы сетей',
                  head: ['Драйвер', 'Область', 'Когда использовать', 'Ограничения'],
                  rows: [
                    ['bridge', 'один хост', 'по умолчанию, локальная разработка', 'default bridge не даёт DNS по именам'],
                    ['host', 'один хост', 'максимальная скорость, свои порты', 'нет изоляции сети, конфликт портов'],
                    ['none', 'один хост', 'полная изоляция', 'нет сети вообще'],
                    ['overlay', 'несколько хостов', 'Swarm, распределённые сервисы', 'VXLAN, сложнее отладка'],
                    ['macvlan', 'L2-сеть', 'нужен настоящий IP в LAN', 'многие NIC не любят promiscuous'],
                    ['ipvlan', 'L2/L3', 'много IP на одном интерфейсе', 'не всё работает с IPv6'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Default bridge и user-defined bridge — разные вещи. В пользовательской сети работает встроенный DNS `127.0.0.11`: контейнеры резолвят друг друга по имени или сетевому алиасу. В default bridge такого DNS нет, поэтому `app` не найдёт `db` по имени — только по IP, который меняется при пересоздании.',
                },
                {
                  type: 'p',
                  text: 'Публикация порта — это не «проброс в контейнер», а цепочка: `dockerd` добавляет правило DNAT в iptables и (по умолчанию) запускает `docker-proxy` для трафика с localhost. Отключить proxy можно через `--userland-proxy=false`, но тогда localhost может перестать видеть опубликованный порт. В `--network host` публикация не нужна: процесс слушает порт хоста напрямую.',
                },
                {
                  type: 'code',
                  caption: 'Своя сеть и проверка связности',
                  lang: 'bash',
                  code: 'docker network create mynet\ndocker run -d --name db  --network mynet postgres:16\ndocker run -d --name app --network mynet myapp:1.0\ndocker network inspect mynet | jq \'.[0].Containers\'\ndocker exec app getent hosts db\n\n# подключить живой контейнер к сети\ndocker network connect mynet app\ndocker network disconnect mynet app',
                },
                {
                  type: 'note',
                  text: '`--network container:web` делит сетевой namespace с другим контейнером: удобно для отладки и sidecar-прокси, но два контейнера не могут слушать один и тот же порт. На Docker Desktop режим `host` исторически ограничен виртуальной машиной.',
                },
              ],
            },
            {
              id: 'dk-l3-s5',
              title: 'Проверь себя: сети',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте драйвер сети и его особенность',
                pairs: [
                  { left: 'bridge (user-defined)', right: 'DNS по имени контейнера внутри сети' },
                  { left: 'host', right: 'Без NAT, контейнер использует сеть хоста' },
                  { left: 'overlay', right: 'Multi-host, Docker Swarm' },
                  { left: 'none', right: 'Полная изоляция, нет сети' },
                ],
                explanation:
                  'User-defined bridge — DNS по имени. host — без NAT, максимальная скорость, но порты не пробрасываются. overlay — между хостами (Swarm/K8s-подобные сценарии). none — изоляция.',
              },
            },
          ],
        },
        {
          id: 'dk-l4',
          title: 'docker compose: стек одной командой',
          minutes: 30,
          steps: [
            {
              id: 'dk-l4-s1',
              title: 'Описываем приложение декларативно',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда сервисов несколько — приложение, база, кэш, очередь — запускать их руками утомительно. Docker Compose описывает весь стек в одном YAML-файле: сервисы, сети, volumes. Команда docker compose up поднимает всё сразу и в правильном порядке.' },
                {
                  type: 'mermaid',
                  caption: 'Compose: сервисы, сеть, volume',
                  code: 'graph TD\n    User["Пользователь<br/>localhost:8080"] -->|"ports: 8080:8000"| App\n    subgraph Net["Общая сеть (создаёт compose)"]\n        App["app:8000<br/>build: ."]\n        DB["db:5432<br/>postgres:16"]\n    end\n    App -->|"DATABASE_URL=<br/>postgres://...@db:5432"| DB\n    DB --> Vol[("volume pgdata<br/>/var/lib/postgresql/data")]',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'docker-compose.yml',
                  code: 'services:\n  app:\n    build: .\n    ports:\n      - "8080:8000"\n    environment:\n      DATABASE_URL: postgres://app:secret@db:5432/appdb\n    depends_on:\n      - db\n\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: app\n      POSTGRES_PASSWORD: secret\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n\nvolumes:\n  pgdata:',
                },
                { type: 'p', text: 'Compose автоматически создаёт общую сеть, поэтому app обращается к базе по имени сервиса — db.' },
                {
                  type: 'h3',
                  text: 'Compose — это спецификация, а не «докер-файл рядом»',
                },
                {
                  type: 'p',
                  text: '`docker compose` — клиентский плагин, который читает Compose Specification (YAML), интерполирует переменные, сливает несколько файлов и приводит ресурсы к желаемому состоянию через Docker API. Собственного планировщика нет: всё, что умеет Compose, сводится к контейнерам, сетям и volume на одном хосте. Поэтому `up` после ручных правок не «передеплоит по-умному», а пересоздаст то, что изменилось.',
                },
                {
                  type: 'p',
                  text: 'Проект получает имя: `-p`, переменная `COMPOSE_PROJECT_NAME` или имя каталога. От него зависят имена контейнеров (`<project>-app-1`), сеть (`<project>_default`) и метки (`com.docker.compose.project`). Два проекта с одинаковыми сервисами в одном каталоге конфликтуют портами и именами — это частая причина загадочных ошибок.',
                },
                {
                  type: 'code',
                  caption: 'Минимальный, но полный compose-файл',
                  lang: 'yaml',
                  code: 'services:\n  app:\n    build:\n      context: .\n      target: runtime\n    ports:\n      - "8080:8000"\n    environment:\n      DATABASE_URL: postgres://app:secret@db:5432/appdb\n    depends_on:\n      db:\n        condition: service_healthy\n    healthcheck:\n      test: ["CMD", "curl", "-fsS", "http://localhost:8000/healthz"]\n      interval: 10s\n      retries: 3\n\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: app\n      POSTGRES_PASSWORD: secret\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U app"]\n      interval: 5s\n      retries: 5\n\nvolumes:\n  pgdata:\n\nnetworks:\n  default:\n    name: shop-net',
                },
                {
                  type: 'p',
                  text: 'Короткая форма `depends_on: [db]` ждёт только старта контейнера, длинная с `condition` — реальной готовности. `service_started`, `service_healthy` и `service_completed_successfully` покрывают почти все сценарии: БД, миграции, одноразовые init-джобы.',
                },
                {
                  type: 'code',
                  caption: 'Проверить итоговый конфиг до запуска',
                  lang: 'bash',
                  code: 'docker compose config                 # всё, что реально уйдёт в API\ndocker compose config --services      # список сервисов\ndocker compose config --environment   # какие переменные подставились\ndocker compose up -d\ndocker compose ps',
                },
                {
                  type: 'note',
                  text: 'Compose не заменяет оркестратор: нет rolling update, самовосстановления между хостами и автоскейла. Его сильная сторона — детерминированное локальное окружение и односерверные деплои, где Kubernetes избыточен.',
                },
              ],
            },
            {
              id: 'dk-l4-s2',
              title: 'Повседневные команды',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Шпаргалка',
                  code: 'docker compose up -d        # поднять стек в фоне\ndocker compose ps           # статус сервисов\ndocker compose logs -f app  # логи одного сервиса\ndocker compose exec app sh  # shell внутри сервиса\ndocker compose down         # остановить и удалить контейнеры\ndocker compose down -v      # …и volumes тоже (осторожно: данные!)',
                },
                { type: 'note', text: 'depends_on ждёт только запуска контейнера, а не готовности сервиса внутри. Для ожидания готовности БД используйте healthcheck + condition: service_healthy.' },
                {
                  type: 'table',
                  caption: 'Команды на каждый день',
                  head: ['Команда', 'Что делает', 'Нюанс'],
                  rows: [
                    ['up -d', 'создать и запустить стек', '`--build` пересоберёт образы, `--wait` дождётся healthy'],
                    ['ps', 'статус сервисов', '`-a` покажет остановленные'],
                    ['logs -f app', 'логи сервиса', '`--tail=100`, `--since=10m`'],
                    ['exec app sh', 'процесс внутри работающего', 'не перезапускает контейнер'],
                    ['run --rm app cmd', 'одноразовый контейнер', 'по умолчанию не публикует порты'],
                    ['down', 'остановить и удалить', 'сеть удаляется, named volumes — нет'],
                    ['down -v', 'удалить и volumes', 'необратимо для БД'],
                    ['config', 'показать merged YAML', 'проверка перед деплоем'],
                  ],
                },
                {
                  type: 'p',
                  text: '`docker compose run` — это не `exec`. `run` создаёт новый одноразовый контейнер из того же образа (удобно для миграций, shell, тестов), а `exec` запускает процесс в уже работающем. У `run` есть `--rm`, `--no-deps`, `--entrypoint`; у `exec` — `-u`, `-e`, `-w`. Ещё одна частая ошибка — запускать compose из другого каталога: проект получит другое имя, и `ps` покажет пустоту, хотя старые контейнеры живы.',
                },
                {
                  type: 'code',
                  caption: 'Типовой цикл работы',
                  lang: 'bash',
                  code: 'docker compose up -d --build --wait\ndocker compose ps\ndocker compose logs -f --tail=100 app\ndocker compose exec app sh\ndocker compose run --rm app python -m pytest\ndocker compose restart app\ndocker compose down --remove-orphans',
                },
                {
                  type: 'note',
                  text: '`docker compose down` удаляет контейнеры и сеть проекта, но **не** named volumes — данные БД останутся. `down -v` удаляет и их. Перед `-v` на проде остановитесь и проверьте, что бэкап действительно есть. `docker compose up --wait` ждёт статуса healthy и возвращает ненулевой код, если сервис не поднялся, — это удобно в CI. `--remove-orphans` удаляет контейнеры сервисов, которых больше нет в YAML.',
                },
              ],
            },
            {
              id: 'dk-l4-s3',
              title: 'Проверь себя: down -v',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что делает команда docker compose down -v? (выберите все подходящие)',
                options: [
                  { id: 'a', text: 'Останавливает и удаляет контейнеры стека' },
                  { id: 'b', text: 'Удаляет volumes вместе с данными' },
                  { id: 'c', text: 'Удаляет образы, из которых собраны сервисы' },
                  { id: 'd', text: 'Удаляет сеть проекта' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'down удаляет контейнеры и сеть проекта, флаг -v добавляет к этому именованные volumes — данные базы будут потеряны. Образы команда down не трогает (для этого есть --rmi).',
              },
            },
            {
              id: 'dk-l4-s4',
              title: 'Переменные окружения и .env',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Хардкодить пароли в docker-compose.yml — плохо: файл попадает в Git. Стандарт — .env-файл рядом с compose, который подхватывается автоматически. Плюс .env.example в Git как шаблон.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'compose с переменными из .env',
                  code: 'services:\n  app:\n    build: .\n    environment:\n      DATABASE_URL: ${DATABASE_URL}\n      SECRET_KEY: ${SECRET_KEY}\n      DEBUG: ${DEBUG:-false}\n\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASSWORD}',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: '.env (НЕ в Git) и .env.example (в Git)',
                  code: '# .env — реальные значения, в .gitignore\nDATABASE_URL=postgres://app:secret@db:5432/appdb\nSECRET_KEY=change-me-in-prod\nDB_PASSWORD=secret\nDEBUG=true\n\n# .env.example — шаблон без значений, в Git\nDATABASE_URL=postgres://user:password@host:5432/dbname\nSECRET_KEY=\nDB_PASSWORD=\nDEBUG=false',
                },
                {
                  type: 'list',
                  items: [
                    '${VAR} — подставить значение из .env или окружения',
                    '${VAR:-default} — значение по умолчанию, если не задано',
                    '${VAR:?error} — ошибка, если не задано (для обязательных)',
                    '.env читается автоматически из папки с compose',
                    '.env — в .gitignore, .env.example — в Git как шаблон',
                  ],
                },
                { type: 'note', text: 'Не путайте: .env (авто-подхват) и env_file: (явное указание). Для прода — не .env, а секреты из окружения CI/CD или Vault. .env — для локальной разработки.' },
                {
                  type: 'h3',
                  text: 'Три источника значений и их приоритет',
                },
                {
                  type: 'p',
                  text: 'Compose различает подстановку `${VAR}` при чтении YAML и переменные внутри контейнера. Для подстановки приоритет такой: переменная оболочки → `.env` в каталоге проекта → значение по умолчанию `${VAR:-x}`. Внутри контейнера: `environment` перекрывает `env_file`, а `env_file` — значения из образа (`ENV` в Dockerfile).',
                },
                {
                  type: 'table',
                  caption: 'Механизмы: когда они уместны',
                  head: ['Механизм', 'Куда попадает', 'Приоритет', 'Секреты'],
                  rows: [
                    ['`.env`', 'подстановка в YAML', 'ниже shell', 'нет, файл читается клиентом'],
                    ['`env_file:`', 'окружение контейнера', 'ниже `environment`', 'нет, видно в inspect'],
                    ['`environment:`', 'окружение контейнера', 'выше `env_file`', 'нет, видно в inspect'],
                    ['`secrets:`', 'файл в `/run/secrets`', '—', 'да, для Swarm/Compose'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Подстановка и обязательные переменные',
                  lang: 'yaml',
                  code: 'services:\n  app:\n    image: myapp:1.4.2\n    environment:\n      DATABASE_URL: ${DATABASE_URL:?DATABASE_URL is required}\n      DEBUG: ${DEBUG:-false}\n      LOG_LEVEL: ${LOG_LEVEL:-info}\n    env_file:\n      - .env.common\n      - .env.local',
                },
                {
                  type: 'code',
                  caption: 'Проверка без запуска',
                  lang: 'bash',
                  code: 'docker compose config --environment   # какие значения подставились\ndocker compose config | grep -A20 environment\n\n# другой файл переменных\ndocker compose --env-file .env.staging up -d',
                },
                {
                  type: 'note',
                  text: 'Переменные окружения видны через `docker inspect` и `/proc/1/environ` любому, у кого есть доступ к демону. Для паролей в проде используйте Docker secrets, vault-агент или CSI-драйвер, а `.env` держите только для локальной разработки. Если переменная задана в shell, она перекрывает `.env` — это удобно для разовых запусков, но опасно в CI, где окружение может быть грязным.',
                },
              ],
            },
            {
              id: 'dk-l4-s5',
              title: 'Проверь себя: .env',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт с ${DB_PASSWORD}, если в .env нет переменной DB_PASSWORD?',
                options: [
                  { id: 'a', text: 'Compose подставит пустую строку и выдаст warning' },
                  { id: 'b', text: 'Compose упадёт с ошибкой' },
                  { id: 'c', text: 'Compose подставит значение по умолчанию' },
                  { id: 'd', text: 'Compose проигнорирует строку' },
                ],
                correct: ['a'],
                explanation:
                  'Без значения по умолчанию Compose подставит пустую строку и предупредит в логах. Чтобы упасть — используйте ${DB_PASSWORD:?DB_PASSWORD is required}. Чтобы дать дефолт — ${DB_PASSWORD:-changeme}.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'dk-m3',
      title: 'Оптимизация и безопасность',
      lessons: [
        {
          id: 'dk-l5',
          title: '.dockerignore и размер образа',
          minutes: 25,
          steps: [
            {
              id: 'dk-l5-s1',
              title: 'Что не должно попадать в контекст сборки',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Команда `docker build .` отправляет в демон ВСЁ содержимое каталога — включая `node_modules`, `.git`, `venv`. Это замедляет сборку и «пухнет» образ. Файл `.dockerignore` (как `.gitignore`) исключает лишнее.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: '.dockerignore',
                  code: '.git\nnode_modules\nvenv\n__pycache__\n*.pyc\n.env\n*.log\n.DS_Store',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Что занимает место',
                  code: 'docker image history myapp:latest      # какие слои большие\ndocker scout quickview myapp:latest     # уязвимости и размер\ndocker image prune                      # удалить неиспользуемые',
                },
                {
                  type: 'p',
                  text: 'Контекст сборки — это дерево файлов, доступное инструкциям `COPY` и `ADD`. В классическом билдере клиент упаковывал весь каталог в tar и отправлял демону; BuildKit синхронизирует только запрошенные пути, но `.dockerignore` всё равно критичен: он уменьшает объём передачи, защищает от случайного копирования секретов и ускоряет вычисление checksum для COPY.',
                },
                {
                  type: 'code',
                  caption: '.dockerignore с отрицаниями',
                  lang: 'text',
                  code: '# комментарий\n.git\n.gitignore\nnode_modules\nvenv\n__pycache__\n*.pyc\n.env\n.env.*\n!.env.example\n*.log\ncoverage\ndist\n.DS_Store\n\n# вложенные каталоги\n**/.cache\n**/tmp',
                },
                {
                  type: 'p',
                  text: 'Правила работают как в `.gitignore`, но с важной разницей: последнее совпадение побеждает, а `!` возвращает файл обратно. Синтаксис `**` означает любое число каталогов. Исключить `.env`, но оставить `.env.example` можно только парой `.env*` + `!.env.example` — порядок строк имеет значение.',
                },
                {
                  type: 'table',
                  caption: 'Типичные ошибки',
                  head: ['Ошибка', 'Последствие', 'Как проверить'],
                  rows: [
                    ['нет `.dockerignore`', 'контекст на гигабайты, `.env` в образе', '`docker build` пишет размер context'],
                    ['игнорируется нужный файл', '`COPY failed: not found`', '`docker build --progress=plain`'],
                    ['`*` вместо `**`', 'не игнорирует вложенные каталоги', 'перечитать правила pattern matching'],
                    ['`.dockerignore` в подкаталоге', 'не применяется', 'файл должен лежать в корне контекста'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Оценить контекст',
                  lang: 'bash',
                  code: 'docker build -t app . 2>&1 | head -5\n# => transferring context: 2.3MB (было 1.8GB)\n\ndocker buildx build --progress=plain -t app .\ndocker buildx du --verbose',
                },
                {
                  type: 'note',
                  text: '`Dockerfile` и `.dockerignore` всегда доступны билдеру, даже если попали под pattern. А вот `COPY . .` не сможет скопировать файл, исключённый из контекста, — сначала появится ошибка, потом удивление.',
                },
              ],
            },
            {
              id: 'dk-l5-s2',
              title: 'Проверь себя: .dockerignore',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен .dockerignore?',
                options: [
                  { id: 'a', text: 'Чтобы Docker не отправлял в контекст сборки лишние файлы' },
                  { id: 'b', text: 'Чтобы уменьшить образ после COPY . .' },
                  { id: 'c', text: 'Это обязательный файл, без него docker build упадёт' },
                  { id: 'd', text: 'Он ускоряет контейнер при запуске' },
                ],
                correct: ['a'],
                explanation:
                  'Исключённые файлы не попадают в контекст и не копируются внутрь образа. Это и ускоряет сборку, и уменьшает размер. Синтаксис — как у .gitignore.',
              },
            },
            {
              id: 'dk-l5-s3',
              title: 'Как уменьшить образ: четыре рычага',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Размер образа влияет на скорость pull, стоимость storage в registry и площадь атаки. Четыре рычага, которые дают 80% экономии:' },
                {
                  type: 'table',
                  caption: 'Как уменьшить образ',
                  head: ['Рычаг', 'Экономия', 'Пример'],
                  rows: [
                    ['Минимальный базовый образ', '100–700 МБ', 'python:3.12-slim (120 МБ) вместо python:3.12 (1 ГБ)'],
                    ['Multi-stage build', '50–90%', 'Компиляторы в build-стадии, артефакт в runtime-стадии'],
                    ['--no-cache-dir / apt clean', '10–30%', 'pip install --no-cache-dir, apt-get clean после install'],
                    ['.dockerignore', 'Зависит от проекта', 'Исключить node_modules, .git, тесты'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'До и после',
                  code: '# Плохо: 1.2 ГБ\nFROM python:3.12\nCOPY . .\nRUN pip install -r requirements.txt\n\n# Хорошо: 150 МБ\nFROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .',
                },
                { type: 'note', text: 'Не гонитесь за «самым маленьким образом». Образ на 50 МБ без shell (distroless) — сложно отлаживать: не зайдёшь через docker exec. Баланс: 100–300 МБ с shell, или distroless для критичной безопасности.' },
                {
                  type: 'p',
                  text: 'Размер образа — это сумма слоёв плюс метаданные. Выигрыш дают не «магические флаги», а выбор базы и гигиена слоёв. Полезно помнить порядок величин: `debian:bookworm` ~120 МБ, `debian:bookworm-slim` ~75 МБ, `alpine` ~7 МБ, `distroless/static` ~2 МБ. Для Python/Node интерпретатор всё равно займёт десятки мегабайт.',
                },
                {
                  type: 'table',
                  caption: 'Рычаги и их эффект',
                  head: ['Рычаг', 'Что делает', 'Экономия'],
                  rows: [
                    ['slim/alpine/distroless', 'убирает компиляторы и docs', '100–700 МБ'],
                    ['multi-stage', 'в финал только артефакт', '50–90%'],
                    ['очистка в том же RUN', 'не оставляет кэш apt/pip', '10–30%'],
                    ['`--no-install-recommends`', 'не тянет рекомендованные пакеты', '20–50 МБ на apt'],
                    ['.dockerignore', 'не копирует лишнее', 'зависит от проекта'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Один слой — одно действие с очисткой',
                  lang: 'dockerfile',
                  code: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# apt: update, install и очистка строго в одном RUN\nRUN apt-get update \\\n && apt-get install -y --no-install-recommends curl \\\n && rm -rf /var/lib/apt/lists/*\n\nCOPY . .\nCMD ["python", "main.py"]',
                },
                {
                  type: 'p',
                  text: 'Alpine — не универсальный ответ. Он на musl libc, и колёса Python (manylinux) под него не подходят: pip может начать собирать пакеты из исходников, а сборка — падать. Для Python чаще выгоднее `-slim` на glibc; для Go и Rust — distroless или scratch.',
                },
                {
                  type: 'note',
                  text: 'Самый маленький образ не всегда лучший: в distroless нет shell, а в alpine другие DNS и libc. Сравнивайте не только `docker images`, но и `dive` — он покажет, что именно занимает место в каждом слое. А `docker scout quickview` добавит к размеру ещё и уязвимости.',
                },
              ],
            },
            {
              id: 'dk-l5-s4',
              title: 'Анализ слоёв: docker history',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Прежде чем уменьшать образ, надо понять, что его раздувает. `docker history` показывает каждый слой и его размер — сразу видно, где «жир».' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'docker history',
                  code: 'docker history myapp:latest\n# IMAGE          CREATED BY                                      SIZE\n# abc123         CMD ["python" "main.py"]                        0B\n# def456         COPY . .                                        150MB  ← вот «жир»\n# ghi789         RUN pip install --no-cache-dir -r requirements…  80MB\n# jkl012         COPY requirements.txt .                         1KB\n# mno345         WORKDIR /app                                    0B\n# pqr678         FROM python:3.12-slim                           120MB',
                },
                {
                  type: 'list',
                  items: [
                    'Каждый слой показывает свой размер',
                    'COPY . . на 150 МБ — вероятно, туда попали node_modules / .git / тесты',
                    'Решение: .dockerignore + copy только нужного',
                    'docker scout quickview — ещё и уязвимости по слоям',
                  ],
                },
                { type: 'note', text: 'Правило: перед оптимизацией — посмотрите docker history. 80% «тяжёлых» образов — это COPY . . без .dockerignore. Один файл .dockerignore часто экономит больше, чем смена базового образа.' },
                {
                  type: 'p',
                  text: '`docker history` показывает инструкции, из которых собран образ, и размер каждого слоя. У BuildKit часть строк будет `<missing>`, потому что промежуточные стадии и служебные слои не сохраняются как обычные образы. Читать вывод нужно снизу вверх: базовый слой, затем ваши инструкции. При этом размер части строк — `0B`: слой есть в графе, но не сохранён как отдельный образ. Для реальной картины используйте `dive` или `docker buildx du`. `docker image inspect` даёт суммарный размер и корневые слои, но не показывает, какая инструкция их создала; поэтому history и inspect дополняют друг друга.',
                },
                {
                  type: 'code',
                  caption: 'Читаем историю правильно',
                  lang: 'bash',
                  code: 'docker history --no-trunc --human=false myapp:1.0\ndocker image inspect -f \'{{.Size}}\' myapp:1.0\ndocker image inspect -f \'{{json .RootFS.Layers}}\' myapp:1.0 | jq -r \'.[]\'\n\n# интерактивный разбор слоёв\ndive myapp:1.0 --ci',
                },
                {
                  type: 'table',
                  caption: 'Что искать в выводе',
                  head: ['Признак', 'Вероятная причина', 'Действие'],
                  rows: [
                    ['COPY . . на сотни МБ', 'нет `.dockerignore` или копируется `dist`', 'сузить COPY, добавить ignore'],
                    ['`RUN apt-get` без очистки', 'кэш пакетов остался в слое', 'чистить в том же RUN'],
                    ['два `RUN pip install`', 'дублирование зависимостей', 'объединить'],
                    ['база > 500 МБ', 'полный образ с компиляторами', 'slim/alpine/multi-stage'],
                  ],
                },
                {
                  type: 'note',
                  text: '`docker history` показывает и команды, и потенциальные секреты: `--no-trunc` может вывести токен, переданный через `ARG` или `RUN`. Поэтому историю не публикуют и не прикладывают к тикетам без проверки.',
                },
              ],
            },
            {
              id: 'dk-l5-s5',
              title: 'Проверь себя: оптимизация',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие практики уменьшают размер образа?',
                options: [
                  { id: 'a', text: 'python:3.12-slim вместо python:3.12' },
                  { id: 'b', text: 'pip install --no-cache-dir' },
                  { id: 'c', text: 'Копировать весь проект через COPY . . без .dockerignore' },
                  { id: 'd', text: 'Multi-stage build (компиляторы в build-стадии)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'slim-образ (a), --no-cache-dir (b) и multi-stage (d) — три рычага. Копирование всего (c) — наоборот, раздувает образ: node_modules, .git, тесты. Всегда .dockerignore.',
              },
            },
          ],
        },
        {
          id: 'dk-l6',
          title: 'Non-root и безопасность',
          minutes: 30,
          steps: [
            {
              id: 'dk-l6-s1',
              title: 'Почему root в контейнере — плохо',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'По умолчанию процесс в контейнере — root. Если злоумышленник выйдет из контейнера (например, через уязвимость в ядре), он получит root на хосте. Даже если выйдет не полностью — root внутри контейнера позволит установить пакеты, изменить системные файлы.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Non-root в Dockerfile',
                  code: 'FROM node:26-alpine\n\n# создаём отдельного пользователя\nRUN addgroup -S app && adduser -S app -G app\n\nWORKDIR /app\nCOPY --chown=app:app package*.json ./\nRUN npm ci\nCOPY --chown=app:app . .\n\nUSER app\n\nCMD ["node", "server.js"]',
                },
                { type: 'note', text: 'USER app ставьте ПОСЛЕ установки пакетов. Если поставить раньше — не хватит прав на npm install или apt-get. Идея: всё, что требует root (установка), — на этапе сборки; всё, что работает в рантайме, — от non-root.' },
                {
                  type: 'p',
                  text: 'UID 0 внутри контейнера — это UID 0 в ядре хоста, если не включён user namespace remapping. Namespaces изолируют видимость, но не понижают привилегии: root в контейнере может `chown`, ставить пакеты, читать смонтированные секреты. Если процесс убежит из контейнера через уязвимость ядра или ошибку монтирования, он окажется root\'ом на хосте.',
                },
                {
                  type: 'code',
                  caption: 'Non-root в Dockerfile',
                  lang: 'dockerfile',
                  code: 'FROM node:26-bookworm-slim\nRUN groupadd --gid 10001 app \\\n && useradd --uid 10001 --gid app --create-home app\nWORKDIR /app\nCOPY --chown=app:app package*.json ./\nRUN npm ci --omit=dev\nCOPY --chown=app:app . .\nUSER 10001:10001\nCMD ["node", "server.js"]',
                },
                {
                  type: 'code',
                  caption: 'Проверка и запуск от non-root',
                  lang: 'bash',
                  code: 'docker run --rm myapp:1.0 id\n# uid=10001 gid=10001\n\ndocker run --rm --user 10001:10001 myapp:1.0 id\ndocker inspect -f \'{{.Config.User}}\' myapp:1.0\n\n# если образ всё же root — не давать capabilities\ndocker run --rm --user 65532:65532 --cap-drop=ALL myapp:1.0 id',
                },
                {
                  type: 'table',
                  caption: 'Риск → мера',
                  head: ['Риск', 'Мера'],
                  rows: [
                    ['root в контейнере', '`USER` в Dockerfile + `--user` при запуске'],
                    ['побег из контейнера', 'rootless Docker, userns-remap, seccomp'],
                    ['запись в системные пути', '`--read-only` + точечные tmpfs'],
                    ['лишние привилегии', '`--cap-drop=ALL` и только нужные `--cap-add`'],
                    ['чтение секретов', 'монтировать только нужные файлы, не env'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Rootless-режим (`dockerd-rootless-setuptool.sh`) запускает демон от обычного пользователя и маппит UID через user namespace. Это не панацея: часть функций (overlayfs, порты < 1024) ограничена, но компрометация демона уже не даёт root на хосте.',
                },
              ],
            },
            {
              id: 'dk-l6-s2',
              title: 'Проверь себя: USER',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Где в Dockerfile правильно ставить USER app?',
                options: [
                  { id: 'a', text: 'В самом начале, сразу после FROM' },
                  { id: 'b', text: 'После установки пакетов и копирования файлов, перед CMD' },
                  { id: 'c', text: 'После CMD' },
                  { id: 'd', text: 'USER в Dockerfile не используется' },
                ],
                correct: ['b'],
                explanation:
                  'USER переключает пользователя для всех последующих инструкций. Если поставить слишком рано — не хватит прав на npm install / apt. Правильно: установили, скопировали, переключились, запустили.',
              },
            },
            {
              id: 'dk-l6-s3',
              title: 'Capabilities и read-only ФС',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Non-root — не единственная защита. Даже root внутри контейнера можно ограничить: убрать Linux capabilities, сделать корневую ФС read-only, запретить повышение привилегий.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Оборонительный docker run',
                  code: 'docker run -d \\\n  --user 1000:1000 \\\n  --read-only \\\n  --tmpfs /tmp \\\n  --cap-drop=ALL \\\n  --cap-add=NET_BIND_SERVICE \\\n  --security-opt=no-new-privileges \\\n  --memory 256m \\\n  --cpus 1 \\\n  -p 8000:8000 \\\n  myapp:1.4.2',
                },
                {
                  type: 'table',
                  caption: 'Флаги безопасности',
                  head: ['Флаг', 'Что делает'],
                  rows: [
                    ['--user 1000:1000', 'Запустить от конкретного UID/GID (не root)'],
                    ['--read-only', 'Корневая ФС только на чтение (защита от подмены файлов)'],
                    ['--tmpfs /tmp', 'Временный каталог в памяти (для tmp-файлов)'],
                    ['--cap-drop=ALL', 'Убрать все Linux capabilities'],
                    ['--security-opt=no-new-privileges', 'Запрет на повышение привилегий (setuid/setgid)'],
                    ['--memory 256m', 'Лимит памяти (защита от OOM хоста)'],
                  ],
                },
                { type: 'note', text: 'В K8s те же идеи — через securityContext: runAsNonRoot, readOnlyRootFilesystem, capabilities.drop: [ALL], allowPrivilegeEscalation: false. Docker — «низкий уровень», K8s — «высокоуровневая обёртка» над теми же механизмами.' },
                {
                  type: 'p',
                  text: 'Linux capabilities делят привилегии root на десятки именованных прав. Docker по умолчанию даёт контейнеру около 14 capability — включая `CHOWN`, `SETUID`, `SETGID`, `NET_BIND_SERVICE`, `DAC_OVERRIDE` и `KILL`. Этого достаточно большинству приложений, но для веб-сервиса почти всегда лишне. Правило простое: `--cap-drop=ALL` и затем `--cap-add` ровно то, без чего не работает.',
                },
                {
                  type: 'table',
                  caption: 'Capabilities, которые стоит знать',
                  head: ['Capability', 'Что разрешает', 'Кому реально нужна'],
                  rows: [
                    ['NET_BIND_SERVICE', 'слушать порт < 1024', 'nginx/приложению, если не меняли порт'],
                    ['CHOWN', 'менять владельца файлов', 'entrypoint, который делает `chown`'],
                    ['SETUID / SETGID', 'менять UID/GID процесса', 'su-exec, gosu в entrypoint'],
                    ['DAC_OVERRIDE', 'игнорировать права файлов', 'почти никому — это обход прав'],
                    ['NET_ADMIN', 'настраивать сеть, iptables', 'VPN, сетевые утилиты'],
                    ['SYS_ADMIN', 'монтирование, namespaces', 'почти никому: это путь к побегу'],
                    ['SYS_PTRACE', 'трассировать чужие процессы', 'отладчикам, не проду'],
                  ],
                },
                {
                  type: 'p',
                  text: '`seccomp` — второй фильтр, но уже на уровне системных вызовов. Профиль Docker по умолчанию блокирует около 44 опасных вызовов (`mount`, `reboot`, `kexec_load` и другие), не ломая обычные приложения. Свой профиль подаётся через `--security-opt seccomp=profile.json`. AppArmor и SELinux добавляют мандатный доступ к файлам и сети; на Ubuntu AppArmor-профиль `docker-default` включён по умолчанию.',
                },
                {
                  type: 'code',
                  caption: 'Оборонительный запуск и проверка',
                  lang: 'bash',
                  code: 'docker run -d --name app \\\n  --read-only \\\n  --tmpfs /tmp:rw,noexec,nosuid,size=64m \\\n  --cap-drop=ALL \\\n  --security-opt=no-new-privileges \\\n  --user 10001:10001 \\\n  -p 8000:8000 myapp:1.4.2\n\n# какие capabilities реально остались\ndocker exec app grep Cap /proc/1/status\ndocker run --rm --cap-drop=ALL alpine capsh --print',
                },
                {
                  type: 'p',
                  text: '`--read-only` делает корневую файловую систему неизменяемой: подменить бинарник или записать webshell в `/app` уже не получится. Всё, что приложению нужно писать, выносится в явные mount\'ы: `--tmpfs /tmp`, named volume для загрузок, `--mount type=tmpfs` для кэша. Многие приложения падают на read-only из-за попытки писать в `/var/run` или `__pycache__` — это лечится настройкой, а не отказом от защиты.',
                },
                {
                  type: 'note',
                  text: '`--privileged` — это не «дать чуть больше прав», а отключить почти все ограничения: все capabilities, доступ к устройствам, отсутствие seccomp/AppArmor. Встречается в туториалах для cAdvisor и Docker-in-Docker, но в прикладном контейнере почти всегда означает ошибку проектирования.',
                },
              ],
            },
            {
              id: 'dk-l6-s4',
              title: 'Сканирование уязвимостей',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В любом базовом образе есть openssl, glibc, curl — в них регулярно находят CVE. Сканирование показывает, что именно уязвимо и насколько критично. Это первый шаг supply-chain security.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Trivy и Docker Scout',
                  code: '# Trivy — open-source, быстрый\ntrivy image nginx:1.27\ntrivy image --severity HIGH,CRITICAL myapp:1.4.2\n\n# В CI: упасть при HIGH/CRITICAL\ntrivy image --exit-code 1 --severity HIGH,CRITICAL myapp:1.4.2\n\n# Docker Scout (встроен в Docker Desktop)\ndocker scout quickview myapp:1.4.2\ndocker scout cves myapp:1.4.2',
                },
                { type: 'note', text: 'Не пугайтесь 200 CVE в образе. Реальная задача — приоритизировать: Critical и High без фикса — в тикет, High с фиксом — обновить базовый образ, Low — игнорировать. Dependabot / Renovate автоматизируют обновления.' },
                {
                  type: 'p',
                  text: 'Сканер уязвимостей разбирает образ на пакеты: ОС-пакеты (`dpkg`, `apk`, `rpm`) и зависимости приложений (`pip`, `npm`, `go.mod`, `jar`). Для каждого пакета он сверяет версию с базой CVE и показывает, есть ли исправленная версия. Поэтому важно не только наличие сканера, но и свежесть его базы: `trivy image --download-db-only` обновляет её отдельно.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты и их место',
                  head: ['Инструмент', 'Сильные стороны', 'Ограничения'],
                  rows: [
                    ['Trivy', 'быстрый, OS + языки, SBOM, secret/misconfig', 'качество зависит от базы и lock-файлов'],
                    ['Grype', 'простой CLI, хорош в CI', 'меньше экосистем'],
                    ['Docker Scout', 'встроен в Desktop, рекомендации по базе', 'привязка к Docker Hub/подписке'],
                    ['Snyk', 'глубокий анализ, исправления', 'коммерческий, лимиты'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Trivy в разных режимах',
                  lang: 'bash',
                  code: 'trivy image --scanners vuln,secret,misconfig myapp:1.4.2\ntrivy image --severity HIGH,CRITICAL --ignore-unfixed myapp:1.4.2\n\n# для CI: упасть и отдать SARIF в GitHub Security\ntrivy image --exit-code 1 --severity HIGH,CRITICAL \\\n  --format sarif -o trivy.sarif myapp:1.4.2\n\n# сканировать SBOM вместо образа\ntrivy sbom sbom.cdx.json',
                },
                {
                  type: 'p',
                  text: 'Сканировать нужно и локально, и в registry: локальный образ может отличаться от того, что реально задеплоен. Хорошая практика — сканировать по digest сразу после push, а результат привязывать к этому digest, а не к тегу: тег перезапишется, digest — нет.',
                },
                {
                  type: 'note',
                  text: 'Сканеры дают ложные срабатывания и «недостижимые» CVE: пакет есть, но код не используется. Поэтому `--exit-code 1` на все severity парализует CI. Разумный гейт — HIGH/CRITICAL с фиксом, а остальное — в тикет с владельцем и сроком.',
                },
              ],
            },
            {
              id: 'dk-l6-s5',
              title: 'Проверь себя: безопасность',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры уменьшают площадь атаки контейнера?',
                options: [
                  { id: 'a', text: 'Запуск от non-root пользователя' },
                  { id: 'b', text: '--cap-drop=ALL --cap-add=NET_BIND_SERVICE' },
                  { id: 'c', text: '--read-only для корневой ФС' },
                  { id: 'd', text: '--privileged для полного доступа' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'Non-root, минимальные capabilities и read-only ФС — три кита безопасности. --privileged — наоборот, даёт контейнеру почти полный доступ к хосту, это максимальный риск. Никогда не используйте его без крайней необходимости.',
              },
            },
          ],
        },
        {
          id: 'dk-l7',
          title: 'Multi-stage: сборка отдельно от запуска',
          minutes: 30,
          steps: [
            {
              id: 'dk-l7-s1',
              title: 'Зачем разделять build и runtime',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Для сборки нужны компиляторы, dev-зависимости, исходники. Для запуска — только артефакт и runtime. Multi-stage позволяет собрать в тяжёлом образе, а в финальный положить только результат — образ уменьшается в разы.' },
                {
                  type: 'mermaid',
                  caption: 'Build stage ~900 MB → runtime stage ~15 MB',
                  code: 'graph LR\n    subgraph Build["Build stage<br/>~900 MB"]\n        Src["Исходники + компилятор"]\n        Bin["/app — бинарник"]\n        Src -->|"go build"| Bin\n    end\n    subgraph Runtime["Runtime stage<br/>~15 MB"]\n        Final["/app"]\n    end\n    Bin -->|"COPY --from=build"| Final',
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Go: 900 MB → 15 MB',
                  code: '# Сборка\nFROM golang:1.27 AS build\nWORKDIR /src\nCOPY go.* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /app ./cmd/server\n\n# Runtime\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /app /app\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT ["/app"]',
                },
                { type: 'note', text: '--from=build копирует только артефакт. Всё остальное — исходники, компилятор, кэш — остаётся в промежуточном образе и в финальный не попадает. Промежуточные образы можно чистить: docker builder prune.' },
                {
                  type: 'p',
                  text: 'Сборка и запуск предъявляют к образу разные требования. Для сборки нужны компилятор, заголовочные файлы, dev-зависимости, git и кэш пакетов — это сотни мегабайт и широкая площадь атаки. Для запуска — только артефакт, runtime-библиотеки и конфиг. Multi-stage позволяет держать это в одном Dockerfile, но в разных стадиях: тяжёлая стадия остаётся в кэше билдера, а в registry уходит только финал.',
                },
                {
                  type: 'p',
                  text: 'BuildKit строит только те стадии, от которых зависит целевая. Если финал делает `COPY --from=build`, стадии `test` и `lint`, не связанные с финалом, вообще не выполняются при обычной сборке — их запускают отдельно через `--target test`. Это одновременно экономит время и позволяет держать проверки в том же Dockerfile.',
                },
                {
                  type: 'code',
                  caption: 'Build и runtime в одном файле',
                  lang: 'dockerfile',
                  code: 'FROM golang:1.27 AS build\nWORKDIR /src\nCOPY go.* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -ldflags="-s -w" -o /out/app ./cmd/server\n\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/app /app\nUSER nonroot:nonroot\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'code',
                  caption: 'Что реально собирается',
                  lang: 'bash',
                  code: 'docker build -t myapp:1.0 .            # только build + runtime\ndocker build --target build -t myapp:build .\ndocker build --target test -t myapp:test .\ndocker builder prune                  # почистить промежуточные стадии',
                },
                {
                  type: 'note',
                  text: 'Multi-stage уменьшает итоговый образ, но не обязательно место на диске: промежуточные стадии живут в кэше билдера. `docker builder prune` и `--cache-to` управляют этим отдельно. Не путайте «образ в registry» и «кэш на машине сборки».',
                },
              ],
            },
            {
              id: 'dk-l7-s2',
              title: 'Проверь себя: что попадает в образ',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что попадает в финальный образ при multi-stage сборке?',
                options: [
                  { id: 'a', text: 'Всё из всех стадий' },
                  { id: 'b', text: 'Только то, что явно скопировано через COPY --from' },
                  { id: 'c', text: 'Только последняя инструкция' },
                  { id: 'd', text: 'Исходники и компилятор — для отладки' },
                ],
                correct: ['b'],
                explanation:
                  'Финальный образ содержит только то, что вы явно перенесли в него. Всё остальное (компиляторы, dev-зависимости, кэш) остаётся в промежуточных стадиях и в финальный образ не попадает.',
              },
            },
            {
              id: 'dk-l7-s3',
              title: 'Named stages и копирование между ними',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Каждой стадии можно дать имя (AS build) и ссылаться на неё в COPY --from. Это позволяет копировать артефакты из любой предыдущей стадии, а также из внешних образов (COPY --from=nginx:alpine).' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Три стадии: build, test, runtime',
                  code: '# Стадия 1: сборка\nFROM golang:1.27 AS build\nWORKDIR /src\nCOPY . .\nRUN go build -o /app ./cmd/server\n\n# Стадия 2: тесты (использует артефакт сборки)\nFROM build AS test\nRUN go test ./...\n\n# Стадия 3: финал (только бинарник)\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /app /app\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сборка только нужной стадии',
                  code: '# Обычная сборка — все стадии, что нужны финалу\n# (test НЕ запустится: до неё не доходит COPY --from)\ndocker build -t myapp:1.0 .\n\n# Запустить тесты в отдельной стадии\ndocker build --target test -t myapp:test .\n\n# Собрать конкретную стадию\ndocker build --target build -t myapp:build .',
                },
                { type: 'note', text: 'В реальных проектах: build → test → lint → runtime. В финал попадает только runtime. Тесты — отдельной командой в CI (--target test), чтобы не тормозить сборку прод-образа.' },
                {
                  type: 'p',
                  text: 'Стадии адресуются тремя способами: по имени (`AS build`), по индексу (`--from=0`) и по внешнему образу (`--from=nginx:alpine`). Имя читаемее и не ломается при вставке новой стадии, поэтому в реальных Dockerfile используют именно его. `COPY --from` умеет копировать каталог, файл и даже `--chown`, а `RUN --mount=from=` монтирует стадию без копирования.',
                },
                {
                  type: 'code',
                  caption: 'Стадии, тесты и финал',
                  lang: 'dockerfile',
                  code: '# syntax=docker/dockerfile:1.7\nFROM golang:1.27 AS build\nWORKDIR /src\nCOPY . .\nRUN go build -o /out/app ./cmd/server\n\nFROM build AS test\nRUN go test ./...\n\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /out/app /app\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'code',
                  caption: 'Сборка конкретной стадии',
                  lang: 'bash',
                  code: 'docker build --target test -t myapp:test .\ndocker build --target build -t myapp:build .\n\n# скопировать бинарник из внешнего образа\n# COPY --from=busybox:1.36 /bin/busybox /bin/busybox',
                },
                {
                  type: 'p',
                  text: 'Ссылаться можно только на уже объявленную стадию или на внешний образ: `COPY --from=build`, где `build` описана выше. При этом сама стадия может наследовать другую (`FROM base AS build`) и добавлять свои слои. Индекс (`--from=0`) работает, но ломается при вставке стадии в середину, поэтому в командах его избегают.',
                },
                {
                  type: 'note',
                  text: 'Держите тесты отдельной стадией и запускайте их через `--target test` в CI до сборки продакшн-образа. Если тесты встроены в цепочку финала, каждая ошибка теста блокирует сборку, а кэш финала зависит от тестового слоя.',
                },
              ],
            },
            {
              id: 'dk-l7-s4',
              title: 'Multi-stage для Python и Node',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Go и Rust — классика для multi-stage (один бинарник). Для Python и Node финальный образ всё равно нужен с интерпретатором, но dev-зависимости и компиляторы можно оставить в build-стадии.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Python: build зависимости отдельно',
                  code: '# Build: компиляторы + dev-зависимости\nFROM python:3.12-slim AS build\nWORKDIR /app\nRUN apt-get update && apt-get install -y --no-install-recommends \\\n    gcc python3-dev && rm -rf /var/lib/apt/lists/*\nCOPY requirements.txt .\nRUN pip install --prefix=/install -r requirements.txt\n\n# Runtime: только установленные пакеты\nFROM python:3.12-slim\nWORKDIR /app\nCOPY --from=build /install /usr/local\nCOPY . .\nUSER 1000:1000\nCMD ["python", "main.py"]',
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Node: build → runtime',
                  code: '# Build\nFROM node:26 AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nRUN npm prune --production\n\n# Runtime\nFROM node:26-alpine\nWORKDIR /app\nCOPY --from=build /app/dist ./dist\nCOPY --from=build /app/node_modules ./node_modules\nCOPY package.json ./\nUSER node\nCMD ["node", "dist/index.js"]',
                },
                { type: 'note', text: 'Для Python/Node выигрыш меньше (интерпретатор нужен в runtime), но всё равно значимый: уходят gcc, python3-dev, кэш pip, dev-зависимости. Экономия 200–500 МБ на образ.' },
                {
                  type: 'p',
                  text: 'В Python и Node финальный образ всё равно содержит интерпретатор, поэтому выигрыш меньше, чем у Go. Но уходят компиляторы, dev-зависимости и кэш пакетов — это обычно 200–500 МБ и десятки CVE. Для Python удобно ставить пакеты в отдельный префикс и копировать его в runtime, не таща за собой `gcc` и `python3-dev`.',
                },
                {
                  type: 'code',
                  caption: 'Python: build в префикс, runtime без компиляторов',
                  lang: 'dockerfile',
                  code: 'FROM python:3.12-slim AS build\nWORKDIR /app\nRUN apt-get update \\\n && apt-get install -y --no-install-recommends gcc python3-dev \\\n && rm -rf /var/lib/apt/lists/*\nCOPY requirements.txt .\nRUN pip install --no-cache-dir --prefix=/install -r requirements.txt\n\nFROM python:3.12-slim\nENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1\nWORKDIR /app\nCOPY --from=build /install /usr/local\nCOPY . .\nUSER 10001:10001\nCMD ["python", "-m", "app"]',
                },
                {
                  type: 'code',
                  caption: 'Node: сборка и production-зависимости',
                  lang: 'dockerfile',
                  code: 'FROM node:26-bookworm AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build && npm prune --omit=dev\n\nFROM node:26-bookworm-slim\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=build /app/node_modules ./node_modules\nCOPY --from=build /app/dist ./dist\nCOPY package.json ./\nUSER node\nCMD ["node", "dist/index.js"]',
                },
                {
                  type: 'table',
                  caption: 'Подводные камни',
                  head: ['Проблема', 'Причина', 'Решение'],
                  rows: [
                    ['`npm ci` падает на musl', 'нативные модули под glibc', 'одна база для build и runtime'],
                    ['Python не видит пакеты', 'скопирован не тот `site-packages`', 'ставить с `--prefix` и копировать в `/usr/local`'],
                    ['образ вырос', 'в финал попал `node_modules` с dev', '`npm prune --omit=dev` до копирования'],
                    ['не работает `next start`', 'нужен standalone-вывод', '`output: \'standalone\'` и копировать `.next/standalone`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Для Python не копируйте `__pycache__`: он привязан к версии интерпретатора и пути. `PYTHONDONTWRITEBYTECODE=1` в runtime избавляет от попыток писать в read-only файловую систему.',
                },
              ],
            },
            {
              id: 'dk-l7-s5',
              title: 'Проверь себя: стадии',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и её действие',
                pairs: [
                  { left: 'FROM ... AS build', right: 'Именованная стадия сборки' },
                  { left: 'COPY --from=build', right: 'Скопировать артефакт из стадии build' },
                  { left: 'docker build --target test', right: 'Собрать только до стадии test' },
                  { left: '--from=nginx:alpine', right: 'Скопировать файл из внешнего образа' },
                ],
                explanation:
                  'AS — имя стадии. COPY --from — копирование из неё. --target — собрать до конкретной стадии. --from с образом — копировать из внешнего (например, конфиг из nginx:alpine).',
              },
            },
          ],
        },
        {
          id: 'dk-l8',
          title: 'Compose: healthcheck, профили, деплой',
          minutes: 30,
          steps: [
            {
              id: 'dk-l8-s1',
              title: 'Продвинутые возможности Compose',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Боевой docker-compose.yml',
                  code: 'services:\n  app:\n    build:\n      context: .\n      target: runtime\n    depends_on:\n      db:\n        condition: service_healthy\n    healthcheck:\n      test: ["CMD", "curl", "-f", "http://localhost:8000/healthz"]\n      interval: 10s\n      retries: 3\n    restart: unless-stopped\n    profiles: ["prod"]\n\n  db:\n    image: postgres:16\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U app"]\n      interval: 5s\n      retries: 5\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n\n  adminer:\n    image: adminer\n    ports: ["8080:8080"]\n    profiles: ["dev"]\n\nvolumes:\n  pgdata:',
                },
                {
                  type: 'list',
                  items: [
                    'condition: service_healthy — ждать готовности БД, а не просто «контейнер запущен»',
                    'profiles — группировка сервисов: dev поднимает adminer, prod — нет',
                    'restart: unless-stopped — перезапуск упавших, кроме случая явной остановки',
                    'healthcheck обязателен для БД, очередей, кэша — иначе приложение стартует раньше инфраструктуры',
                  ],
                },
                { type: 'note', text: 'В продакшене Compose — не всегда лучший выбор: нет автомасштабирования, самовосстановления и rolling-обновлений. Для односерверных проектов и dev-окружений — идеален. Для реального прода — Kubernetes, Nomad, ECS.' },
                {
                  type: 'p',
                  text: 'За пределами «сервис + порт» Compose умеет описывать зависимости, проверки, секреты и ресурсы. `depends_on` с условием `service_healthy` ждёт успешного healthcheck, `service_completed_successfully` — завершения миграций. `secrets` монтирует файл в `/run/secrets/<name>`, `configs` — конфиг, который можно ротировать. Всё это работает на одном хосте, но закрывает большинство потребностей небольших деплоев.',
                },
                {
                  type: 'code',
                  caption: 'Продвинутый сервис',
                  lang: 'yaml',
                  code: 'services:\n  migrate:\n    build: .\n    command: ["python", "manage.py", "migrate"]\n    depends_on:\n      db:\n        condition: service_healthy\n\n  app:\n    build: .\n    depends_on:\n      migrate:\n        condition: service_completed_successfully\n    secrets:\n      - db_password\n    configs:\n      - source: app_config\n        target: /etc/app/config.yml\n    deploy:\n      resources:\n        limits:\n          cpus: "1.0"\n          memory: 512M\n    restart: unless-stopped\n\nsecrets:\n  db_password:\n    file: ./secrets/db_password.txt\n\nconfigs:\n  app_config:\n    file: ./config/prod.yml',
                },
                {
                  type: 'list',
                  items: [
                    '`healthcheck` определяет готовность, а не просто запущенность.',
                    '`restart` перезапускает упавший контейнер, но не «лечит» приложение.',
                    '`deploy.resources` в Compose v2 применяет лимиты и на обычном `up`.',
                    '`profiles` включают сервисы по требованию, `extends` переиспользует куски.',
                    '`develop.watch` пересобирает или синхронизирует файлы при изменении.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Compose не умеет rolling update и rescheduling между хостами. Если нужен ноль простоя при деплое, смотрите в сторону Swarm, Kubernetes, Nomad или ECS — Compose останется удобным локальным зеркалом прода.',
                },
              ],
            },
            {
              id: 'dk-l8-s2',
              title: 'Проверь себя: service_healthy',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен condition: service_healthy в depends_on?',
                options: [
                  { id: 'a', text: 'Чтобы сервис запускался в фоне' },
                  { id: 'b', text: 'Чтобы дождаться готовности БД, а не только старта контейнера' },
                  { id: 'c', text: 'Чтобы перезапустить сервис при падении' },
                  { id: 'd', text: 'Чтобы поднять сервис в отдельном profile' },
                ],
                correct: ['b'],
                explanation:
                  'depends_on без condition ждёт только запуска контейнера. Postgres запущен, но ещё инициализирует БД — и приложение упадёт с «connection refused». service_healthy ждёт, пока пройдёт healthcheck, и только тогда стартует приложение.',
              },
            },
            {
              id: 'dk-l8-s3',
              title: 'Профили и override-файлы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Compose поддерживает несколько файлов и профили — это позволяет одному docker-compose.yml описывать и dev, и prod. Без дублирования и без «удали строчку перед деплоем».' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'docker-compose.yml + override',
                  code: '# docker-compose.yml (база)\nservices:\n  app:\n    image: myapp:latest\n    environment:\n      DATABASE_URL: postgres://app:secret@db:5432/appdb\n    depends_on:\n      db:\n        condition: service_healthy\n\n  db:\n    image: postgres:16\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready"]\n\n---\n# docker-compose.override.yml (для dev, автоподхват)\nservices:\n  app:\n    build: .\n    volumes:\n      - ./src:/app/src        # live-reload\n    ports:\n      - "8000:8000"\n\n---\n# docker-compose.prod.yml (для прода, явно)\nservices:\n  app:\n    restart: always\n    deploy:\n      resources:\n        limits:\n          memory: 512m',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Как запускать',
                  code: '# dev: подхватит docker-compose.yml + docker-compose.override.yml\ndocker compose up\n\n# prod: явно указать оба файла\ndocker compose -f docker-compose.yml -f docker-compose.prod.yml up -d\n\n# профили (если используете profiles:)\ndocker compose --profile dev up      # с adminer\ndocker compose --profile prod up     # без adminer',
                },
                { type: 'note', text: 'docker-compose.override.yml подхватывается автоматически — это «dev по умолчанию». Для прода — явные -f. И не забудьте: в override для dev не должно быть секретов прода (и наоборот).' },
                {
                  type: 'p',
                  text: 'Профили решают проблему «в compose лежит всё, но не всё нужно». Сервис без `profiles` стартует всегда; сервис с профилем — только если профиль активирован через `--profile`, `COMPOSE_PROFILES` или явное указание сервиса в команде. Это удобно для adminer, отладочных sidecar\'ов и mock-сервисов, которые не должны попадать в прод.',
                },
                {
                  type: 'code',
                  caption: 'Управление профилями',
                  lang: 'bash',
                  code: 'docker compose --profile dev up -d\ndocker compose --profile dev --profile tools up -d\nCOMPOSE_PROFILES=dev,tools docker compose up -d\n\ndocker compose --profile dev config --services\ndocker compose up -d            # сервисы с profiles не стартуют',
                },
                {
                  type: 'p',
                  text: 'Override-файлы — второй способ не дублировать YAML. `docker-compose.override.yml` подхватывается автоматически; `-f base.yml -f prod.yml` применяет файлы по порядку. Скаляры заменяются, `command` и `entrypoint` перекрываются, а списки вроде `ports` и `volumes` дополняются. Начиная с Compose 2.24 доступны теги `!reset` (сбросить значение) и `!override` (заменить список целиком) — они снимают главную боль merge-логики.',
                },
                {
                  type: 'code',
                  caption: 'Prod-override',
                  lang: 'yaml',
                  code: 'services:\n  app:\n    image: ghcr.io/myorg/myapp:1.4.2\n    ports: !override\n      - "80:8000"\n    deploy:\n      resources:\n        limits:\n          memory: 512M\n    restart: always',
                },
                {
                  type: 'note',
                  text: 'Перед деплоем всегда смотрите `docker compose -f base.yml -f prod.yml config` — именно этот YAML уйдёт в API. Ошибка в порядке `-f` или забытый `!override` даёт порты и лимиты не из того файла, а диагностируется уже на проде.',
                },
              ],
            },
            {
              id: 'dk-l8-s4',
              title: 'Ресурсы и ограничения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Без лимитов один контейнер может съесть всю память хоста — и положат всё. В Compose лимиты задаются через deploy.resources (Compose v2) или mem_limit/cpus (старый синтаксис).' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Лимиты ресурсов',
                  code: 'services:\n  app:\n    image: myapp:1.4.2\n    deploy:\n      resources:\n        limits:\n          cpus: "0.5"          # 0.5 ядра\n          memory: 512M\n        reservations:\n          cpus: "0.25"\n          memory: 128M\n\n  # Старый синтаксис (Compose v1):\n  # mem_limit: 512m\n  # cpus: 0.5',
                },
                {
                  type: 'list',
                  items: [
                    'limits — потолок: превысил CPU → троттлинг, превысил память → OOMKilled',
                    'reservations — гарантированный минимум',
                    'Для прода — всегда лимиты, иначе один сервис уронит весь хост',
                    'В K8s — те же concepts: requests/limits в resources',
                  ],
                },
                { type: 'note', text: 'Классический инцидент: на хосте 8 ГБ, три контейнера без лимитов. Один «разогнался» до 7 ГБ — остальные получили OOMKilled. Лимиты — не «на всякий случай», а обязательная практика.' },
                {
                  type: 'p',
                  text: 'Лимиты — это не «настройка Docker», а запись в cgroups. `--cpus 0.5` превращается в квоту `cpu.max`: 50 мс на каждые 100 мс периода. `--memory 512m` пишется в `memory.max`: превышение вызывает OOM-killer, и контейнер получает `OOMKilled` с кодом 137. Ядро не «спрашивает» приложение — оно убивает процесс, поэтому лимит должен быть выше реального пика.',
                },
                {
                  type: 'table',
                  caption: 'Флаг → cgroup → эффект',
                  head: ['Флаг', 'Запись в cgroup v2', 'Что происходит'],
                  rows: [
                    ['`--cpus 1.5`', '`cpu.max 150000 100000`', 'не более 1.5 ядра суммарно'],
                    ['`--cpu-shares 512`', '`cpu.weight`', 'пропорция при конкуренции, не потолок'],
                    ['`--memory 512m`', '`memory.max`', 'OOMKill при превышении'],
                    ['`--memory-swap 1g`', '`memory.swap.max`', 'сколько можно уйти в swap'],
                    ['`--pids-limit 100`', '`pids.max`', 'защита от fork-bomb'],
                    ['`--ulimit nofile=1024`', '`RLIMIT_NOFILE`', 'лимит открытых файлов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Лимиты в Compose',
                  lang: 'yaml',
                  code: 'services:\n  app:\n    image: myapp:1.4.2\n    deploy:\n      resources:\n        limits:\n          cpus: "1.0"\n          memory: 512M\n        reservations:\n          cpus: "0.25"\n          memory: 128M\n    pids_limit: 100\n    ulimits:\n      nofile:\n        soft: 1024\n        hard: 2048',
                },
                {
                  type: 'code',
                  caption: 'Проверить, что лимит применился',
                  lang: 'bash',
                  code: 'docker inspect -f \'{{.HostConfig.NanoCpus}} {{.HostConfig.Memory}}\' app\ndocker stats --no-stream app\ndocker inspect -f \'{{.State.OOMKilled}}\' app\ndocker events --filter container=app --filter event=oom',
                },
                {
                  type: 'p',
                  text: '`reservations` — это soft-гарантия: при нехватке CPU она влияет на вес, но не резервирует ядро физически. На одном хосте без оркестратора никто не гарантирует, что память останется свободной. Жёсткие гарантии появляются только в Kubernetes с requests или в VM.',
                },
                {
                  type: 'note',
                  text: 'Без `--memory` контейнер может занять всю RAM хоста, и OOM-killer выберет не обязательно его. Начинайте с лимита по реальному p95 потребления + 20–30%, а не «на глаз». `--memory-swap` по умолчанию равен удвоенному `--memory` — это стоит проверять.',
                },
              ],
            },
            {
              id: 'dk-l8-s5',
              title: 'Проверь себя: лимиты',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про лимиты ресурсов в Compose?',
                options: [
                  { id: 'a', text: 'limits: memory — потолок, при превышении OOMKilled' },
                  { id: 'b', text: 'limits: cpus — потолок, при превышении троттлинг' },
                  { id: 'c', text: 'Без лимитов один контейнер может уронить весь хост' },
                  { id: 'd', text: 'reservations — гарантированный минимум' },
                ],
                correct: ['a', 'b', 'c', 'd'],
                explanation:
                  'Все четыре верны. CPU — сжимаемый ресурс (троттлинг), память — нет (OOMKilled). reservations — минимум, limits — максимум. Без лимитов — риск «уронить хост» одним контейнером.',
              },
            },
          ],
        },
      ],
    },     // ← конец dk-m3
    {
      id: 'dk-m4',
      title: 'Registry и публикация образов',
      lessons: [
        {
          id: 'dk-l9',
          title: 'Docker Hub и другие registry',
          minutes: 25,
          steps: [
            {
              id: 'dk-l9-s1',
              title: 'Что такое registry',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Registry — это сервер, который хранит Docker-образы. Docker Hub — самый популярный, но не единственный. Когда вы делаете `docker push myapp:1.0`, образ уходит в registry, а на другом сервере `docker pull` забирает его оттуда. Это и есть «собрал один раз — запускай везде».' },
                {
                  type: 'table',
                  caption: 'Популярные registry',
                  head: ['Registry', 'Кто', 'Цена', 'Особенность'],
                  rows: [
                    ['Docker Hub', 'Docker Inc.', 'Бесплатно (1 приватный), от $9/мес', 'Стандарт де-факто, огромное сообщество'],
                    ['GitHub Container Registry (ghcr.io)', 'GitHub', 'Бесплатно для public, для private — по лимитам', 'Интеграция с GitHub Actions из коробки'],
                    ['GitLab Container Registry', 'GitLab', 'Входит в тариф', 'Интеграция с GitLab CI'],
                    ['AWS ECR', 'Amazon', 'Оплата за хранение', 'Нативная интеграция с ECS/EKS'],
                    ['Google Artifact Registry', 'Google', 'Оплата за хранение', 'Нативная интеграция с GKE'],
                    ['Harbor', 'Open-source', 'Бесплатно (self-hosted)', 'Свой registry в закрытой сети'],
                  ],
                },
                { type: 'note', text: 'В продакшене Docker Hub используют редко для приватных образов: rate limits (100 pull / 6 часов для анонимных), нет гарантий SLA. Для приватных образов — ghcr.io, ECR, GAR или self-hosted Harbor.' },
                {
                  type: 'p',
                  text: 'Registry — сервер, реализующий OCI Distribution Specification: API `/v2/`, манифесты, блобы и теги. Образ в registry — это не «файл образа», а набор объектов: манифест (JSON со списком слоёв и конфигом), конфиг (JSON с env, cmd, history) и слои (tar.gz или zstd). Клиент сначала получает манифест по тегу, затем тянет недостающие блобы по digest\'ам.',
                },
                {
                  type: 'mermaid',
                  caption: 'Что происходит при docker pull',
                  code: 'sequenceDiagram\n    participant CLI as docker CLI\n    participant R as Registry /v2\n    participant D as dockerd\n    CLI->>R: GET /v2/<name>/manifests/<tag>\n    R-->>CLI: manifest + config digest\n    CLI->>R: GET /v2/<name>/blobs/<digest> (слои)\n    R-->>CLI: слои (параллельно)\n    CLI->>D: распаковать в content store\n    D-->>CLI: образ доступен локально',
                },
                {
                  type: 'p',
                  text: 'Один registry может хранить много репозиториев, а репозиторий — много тегов. Хранилище бывает файловым, S3/GCS/Azure Blob; Harbor добавляет RBAC, репликацию, сканирование, подпись и сборку мусора. Для продакшена важен не только «где хранить», но и кто чистит старые манифесты: без garbage collection registry растёт бесконечно.',
                },
                {
                  type: 'code',
                  caption: 'Заглянуть в registry через API',
                  lang: 'bash',
                  code: 'curl -s https://registry.example.com/v2/_catalog | jq\ncurl -s https://registry.example.com/v2/myorg/myapp/tags/list | jq\ncurl -s -H \'Accept: application/vnd.oci.image.manifest.v1+json\' \\\n  https://registry.example.com/v2/myorg/myapp/manifests/1.4.2 | jq .\n\n# то же через docker\ndocker manifest inspect myorg/myapp:1.4.2\ndocker buildx imagetools inspect myorg/myapp:1.4.2',
                },
                {
                  type: 'note',
                  text: 'Pull-through cache и mirror (`registry-mirrors` в `daemon.json`) уменьшают внешний трафик и помогают обойти rate limit Docker Hub, но не заменяют приватный registry: кэш не гарантирует наличие образа и не даёт контроля доступа к вашим тегам.',
                },
              ],
            },
            {
              id: 'dk-l9-s2',
              title: 'Анатомия имени образа',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Полное имя',
                  code: 'registry.example.com:5000/team/myapp:1.4.0\n└───────┬──────────┘ └─┬─┘└──┬──┘ └─┬─┘\n     registry           team  name  tag\n\nЕсли registry не указан → Docker Hub:\n  nginx → docker.io/library/nginx:latest\n  myuser/myapp → docker.io/myuser/myapp:latest\n\nЕсли tag не указан → :latest (плохо!)',
                },
                {
                  type: 'list',
                  items: [
                    'registry — домен (docker.io, ghcr.io, свой)',
                    'namespace / team — пользователь или группа (для Docker Hub — ваш username)',
                    'name — имя образа',
                    'tag — версия (1.4.0, latest, sha-abc1234)',
                    'digest — хэш (sha256:...), уникальный и неизменный',
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: 'docker login                       # логин в Docker Hub\ndocker login ghcr.io               # логин в GitHub registry\ndocker login registry.example.com  # логин в свой registry\n\ndocker pull nginx:1.27\n\ndocker tag myapp:latest myuser/myapp:1.0.0\ndocker push myuser/myapp:1.0.0\n\ndocker pull myuser/myapp:1.0.0',
                },
                {
                  type: 'p',
                  text: 'Полная ссылка выглядит так: `[registry[:port]/]path[:tag][@digest]`. Если registry не указан, подставляется `docker.io`; если путь состоит из одного компонента, добавляется namespace `library`. Поэтому `nginx` — это `docker.io/library/nginx:latest`, а `myuser/app` — `docker.io/myuser/app:latest`. Тег и digest можно указать вместе: `myapp:1.4.2@sha256:...`, и тогда digest имеет приоритет.',
                },
                {
                  type: 'table',
                  caption: 'Компоненты ссылки',
                  head: ['Компонент', 'По умолчанию', 'Ограничения'],
                  rows: [
                    ['registry', '`docker.io`', 'домен, опционально `:port`'],
                    ['namespace', '`library` для официальных', 'нижний регистр, `[a-z0-9._-]`'],
                    ['repository', 'обязателен', 'нижний регистр, до 255 символов'],
                    ['tag', '`latest`', 'до 128 символов, не начинается с `.` или `-`'],
                    ['digest', 'нет', '`sha256:` + 64 hex'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Канонические имена',
                  lang: 'text',
                  code: 'nginx\n  => docker.io/library/nginx:latest\n\nmyuser/myapp:1.4.2\n  => docker.io/myuser/myapp:1.4.2\n\nghcr.io/myorg/myapp@sha256:abc...\n  => registry ghcr.io, namespace myorg, repo myapp, digest\n\nregistry.example.com:5000/team/api:2.0\n  => registry с портом 5000',
                },
                {
                  type: 'p',
                  text: 'Регистр имеет значение: имена репозиториев обязаны быть в нижнем регистре, поэтому `MyApp` приведёт к ошибке `invalid reference format`. Домен registry — единственная часть, где допустим верхний регистр, но на практике его тоже пишут строчными. Тег может содержать точки, подчёркивания и дефисы, но не может начинаться с точки или дефиса.',
                },
                {
                  type: 'note',
                  text: 'Docker Hub исторически использует `index.docker.io` для API и `registry-1.docker.io` для загрузки блобов — поэтому в логах могут встречаться разные имена. Для `docker login` специальный ключ `https://index.docker.io/v1/` — это не «другой registry», а тот же Docker Hub.',
                },
              ],
            },
            {
              id: 'dk-l9-s3',
              title: 'Проверь себя: имя образа',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'В какое место уйдёт образ, если выполнить `docker push myuser/myapp:1.0` без указания registry?',
                accepted: ['docker.io', 'Docker Hub', 'dockerhub', 'docker hub'],
                placeholder: 'название registry',
                hint: 'Публичный registry по умолчанию',
                explanation:
                  'Без явного registry Docker использует Docker Hub (docker.io). Полное имя: docker.io/myuser/myapp:1.0. Для других registry — явно указывать домен: ghcr.io/myuser/myapp:1.0.',
              },
            },
            {
              id: 'dk-l9-s4',
              title: 'Компоненты имени: что где',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Имя образа — не «просто строка». В нём закодированы registry, namespace, имя и тег. Понимание каждого компонента помогает не путаться, куда пушить и откуда тянуть.' },
                {
                  type: 'table',
                  caption: 'Компоненты',
                  head: ['Часть', 'Что значит', 'Пример'],
                  rows: [
                    ['registry', 'Домен сервера', 'ghcr.io, docker.io, registry.mycompany.com'],
                    ['namespace', 'Владелец / группа', 'myorg, myuser, library'],
                    ['name', 'Имя образа', 'myapp, nginx, postgres'],
                    ['tag', 'Версия', '1.4.2, latest, sha-abc123'],
                    ['digest', 'SHA-хэш манифеста', 'sha256:abc123... (иммутабельный)'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'registry:5000 — если порт нестандартный, он указывается через двоеточие',
                    'docker.io/library/nginx — официальные образы в namespace library',
                    'ghcr.io/myorg/myapp — GitHub, организация myorg',
                    'По умолчанию tag = latest, registry = docker.io, namespace = library (для официальных)',
                  ],
                },
                { type: 'note', text: 'Два образа с одинаковым именем в разных registry — это ДВА разных образа. `docker.io/myapp:1.0` и `ghcr.io/myapp:1.0` не связаны. Если запушили в один, а тянете из другого — «not found». Частая ошибка в CI.' },
                {
                  type: 'p',
                  text: 'Разбирать ссылку полезно не ради теории, а чтобы понимать, куда именно уйдёт `push`. Локальный тег — просто указатель в локальном хранилище; `docker push` берёт манифест и блобы и отправляет их в репозиторий, имя которого вычислено из ссылки. Если registry в ссылке не тот, куда вы залогинены, push упадёт с `denied`, даже если образ собран правильно.',
                },
                {
                  type: 'table',
                  caption: 'Задача → форма ссылки',
                  head: ['Задача', 'Команда', 'Куда попадёт'],
                  rows: [
                    ['Локальный тег', '`docker tag app:1.0 myapp:1.0`', 'только локально'],
                    ['Push в Hub', '`docker push myuser/myapp:1.0`', 'docker.io/myuser/myapp'],
                    ['Push в GHCR', '`docker push ghcr.io/org/myapp:1.0`', 'ghcr.io/org/myapp'],
                    ['Pull по digest', '`docker pull myapp@sha256:...`', 'тот же репозиторий, точный манифест'],
                    ['Копия между registry', '`docker buildx imagetools create`', 'новый registry'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Тег, push и проверка',
                  lang: 'bash',
                  code: 'docker build -t myapp:1.0 .\ndocker tag myapp:1.0 ghcr.io/myorg/myapp:1.0.0\ndocker push ghcr.io/myorg/myapp:1.0.0\n\n# digest после push\ndocker inspect -f \'{{index .RepoDigests 0}}\' ghcr.io/myorg/myapp:1.0.0\ndocker buildx imagetools inspect ghcr.io/myorg/myapp:1.0.0 --format \'{{json .Manifest}}\'',
                },
                {
                  type: 'p',
                  text: '`docker tag` не копирует слои: это второй указатель на тот же образ. Поэтому `docker image ls` может показать несколько строк с одинаковым IMAGE ID. `docker push` отправит слои один раз, а манифесты для разных тегов будут ссылаться на те же блобы.',
                },
                {
                  type: 'note',
                  text: 'Частая ошибка в CI: собрали `myapp:1.0`, а пушите `ghcr.io/org/myapp:1.0` без `docker tag`. Docker попытается найти образ с этим именем и получит `not found`. Сначала тег, потом push — либо сразу собирайте с полным именем через `-t`.',
                },
              ],
            },
            {
              id: 'dk-l9-s5',
              title: 'Проверь себя: компоненты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте компонент имени образа и его назначение',
                pairs: [
                  { left: 'registry', right: 'Домен сервера (ghcr.io, docker.io)' },
                  { left: 'namespace', right: 'Владелец или группа (myorg, myuser)' },
                  { left: 'name', right: 'Имя образа (myapp, nginx)' },
                  { left: 'digest', right: 'Неизменяемый SHA-хэш манифеста' },
                ],
                explanation:
                  'registry — где хостится. namespace — чьё. name — что. digest — уникальный SHA (в отличие от tag, который можно перезаписать). Понимание компонентов — база для работы с registry.',
              },
            },
          ],
        },
        {
          id: 'dk-l10',
          title: 'Теги и версионирование',
          minutes: 30,
          steps: [
            {
              id: 'dk-l10-s1',
              title: 'Почему :latest — это плохо',
              type: 'theory',
              blocks: [
                { type: 'p', text: '`:latest` — это просто «тег по умолчанию», не «самый новый». Он не обновляется автоматически и не защищает от скатывания. Один и тот же `myapp:latest` сегодня и завтра — это два разных образа. В проде это приводит к «на проде обновилось само», «на staging не та версия», «откатить нельзя».' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Почему :latest опасен',
                  code: 'День 1:  docker build -t myapp:latest .\n         docker push myapp:latest           # sha256:abc...\n\nДень 2:  docker build -t myapp:latest .\n         docker push myapp:latest           # sha256:def... (перезаписал!)\n\nНа проде: docker pull myapp:latest\n         → получает тот, что был на день 2\n         → «кто это сделал?» — непонятно\n         → откатить нельзя — старая версия перезаписана',
                },
                { type: 'note', text: '`:latest` допустим только для локальной разработки и для образов, которые не идут в прод (например, dev-контейнер). В проде — только явные версии или digest.' },
                {
                  type: 'p',
                  text: 'Тег — это изменяемая ссылка на манифест. `latest` — просто тег по умолчанию, который Docker подставляет, если тег не указан; он не означает «самый свежий» и не обновляется сам. Хуже того, при `docker pull myapp:latest` клиент может взять локальную копию, если политика pull это разрешает. В итоге на двух серверах оказываются разные образы под одним именем.',
                },
                {
                  type: 'table',
                  caption: 'Политики pull',
                  head: ['Политика', 'Поведение', 'Где задаётся'],
                  rows: [
                    ['`always`', 'всегда проверять registry', '`docker run --pull=always`'],
                    ['`missing`', 'тянуть, только если образа нет локально', 'по умолчанию для CLI'],
                    ['`if-not-present`', 'использовать локальный, если есть', 'Kubernetes для тегов'],
                    ['`never`', 'не тянуть вообще', '`--pull=never`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Зафиксировать образ по digest',
                  lang: 'bash',
                  code: '# узнать digest\ndocker inspect -f \'{{index .RepoDigests 0}}\' myapp:1.4.2\n# ghcr.io/myorg/myapp@sha256:...\n\ndocker pull ghcr.io/myorg/myapp@sha256:...\ndocker run ghcr.io/myorg/myapp@sha256:...\n\n# в Dockerfile\n# FROM python:3.12.5-slim@sha256:...',
                },
                {
                  type: 'p',
                  text: 'Digest — sha256 манифеста, а не отдельного слоя. Он неизменен: если тег перезаписали, старый digest продолжает указывать на старый образ, пока registry не удалил его сборщиком мусора. Именно поэтому в проде деплоят по digest, а тег используют как человекочитаемый ярлык.',
                },
                {
                  type: 'note',
                  text: 'Kubernetes по умолчанию использует `imagePullPolicy: IfNotPresent` для тегов и `Always` для `latest`. Это не защита: `latest` всё равно перезаписывается. Правило — тег версии в манифесте и digest в проде, а обновление через коммит в Git, а не через `pull`.',
                },
              ],
            },
            {
              id: 'dk-l10-s2',
              title: 'Три уровня тегов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Хорошая стратегия — три тега на каждый образ. Не «один тег на всё», а набор, который отвечает на разные вопросы.' },
                {
                  type: 'table',
                  caption: 'Стратегия тегирования',
                  head: ['Тег', 'Пример', 'Зачем'],
                  rows: [
                    ['Точная версия', 'myapp:1.4.2', 'Никогда не перезаписывается. Прод-деплой и откат — по нему.'],
                    ['Минорная версия', 'myapp:1.4', 'Последний патч в ветке 1.4. Клиенты могут тянуть «последний 1.4.x».'],
                    ['Мажорная версия', 'myapp:1', 'Последняя 1.x. Для «долгоживущих» интеграций.'],
                    ['Git SHA', 'myapp:sha-abc1234', 'Точная привязка к коммиту — для трассировки багов.'],
                    ['latest', 'myapp:latest', 'Только для разработки. В проде — не использовать.'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Публикация набора тегов',
                  code: 'VERSION=1.4.2\nMINOR=1.4\nMAJOR=1\nSHA=$(git rev-parse --short HEAD)\n\n# Собираем один образ\nIMAGE=myuser/myapp\n\ndocker build -t $IMAGE:$VERSION .\n\n# Публикуем с 4 тегами\ndocker tag $IMAGE:$VERSION $IMAGE:$MINOR\ndocker tag $IMAGE:$VERSION $IMAGE:$MAJOR\ndocker tag $IMAGE:$VERSION $IMAGE:sha-$SHA\ndocker push $IMAGE:$VERSION\ndocker push $IMAGE:$MINOR\ndocker push $IMAGE:$MAJOR\ndocker push $IMAGE:sha-$SHA',
                },
                {
                  type: 'list',
                  items: [
                    'Точная версия — единственный «источник правды», не перезаписывается',
                    'Минорная и мажорная — «подвижные» указатели, перезаписываются при каждом релизе',
                    'sha-XXXXXXXX — для трассировки: «в каком коммите появился баг?»',
                    'Digest (sha256:...) — неизменный: даже если тег перезаписали, digest остался',
                  ],
                },
                {
                  type: 'p',
                  text: 'Стратегия тегов отвечает на вопрос «что я обещаю потребителю». Точная версия (`1.4.2`) обещает неизменность; минорная (`1.4`) — последний патч; мажорная (`1`) — последнюю совместимую версию. Git SHA привязывает к коммиту. Набор из четырёх тегов даёт и воспроизводимость, и удобство для тех, кто хочет «последний 1.x».',
                },
                {
                  type: 'table',
                  caption: 'Теги и их срок жизни',
                  head: ['Тег', 'Перезаписывается', 'Для чего'],
                  rows: [
                    ['`1.4.2`', 'нет', 'деплой, откат, аудит'],
                    ['`1.4`', 'да, при патчах', 'автоматические обновления в пределах минора'],
                    ['`1`', 'да, при минорах', 'долгоживущие интеграции'],
                    ['`sha-abc1234`', 'нет', 'трассировка до коммита'],
                    ['`latest`', 'да, всегда', 'локальная разработка'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Собрать и опубликовать набор тегов',
                  lang: 'bash',
                  code: 'IMAGE=ghcr.io/myorg/myapp\nVERSION=1.4.2\nSHA=$(git rev-parse --short HEAD)\n\ndocker buildx build \\\n  -t $IMAGE:$VERSION \\\n  -t $IMAGE:1.4 \\\n  -t $IMAGE:1 \\\n  -t $IMAGE:sha-$SHA \\\n  --push .\n\n# проверить, что все теги указывают на один digest\ndocker buildx imagetools inspect $IMAGE:1.4.2 --format \'{{.Manifest.Digest}}\'',
                },
                {
                  type: 'p',
                  text: 'Некоторые registry умеют immutable tags: повторный push с тем же тегом отклоняется. Это защищает от случайной перезаписи, но требует дисциплины: для каждого релиза нужен новый тег. Если registry не поддерживает immutability, её эмулируют политикой в CI и запретом пушить `latest` из основной ветки.',
                },
                {
                  type: 'note',
                  text: 'Не делайте теги вида `staging` или `prod` — они смешивают версию и среду и ломают откат. Среда должна быть в конфигурации деплоя, а тег — в артефакте. Один и тот же digest продвигается из staging в prod без пересборки.',
                },
              ],
            },
            {
              id: 'dk-l10-s3',
              title: 'Проверь себя: теги',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Почему не стоит деплоить в прод образ с тегом :latest?',
                options: [
                  { id: 'a', text: 'Тег :latest может быть перезаписан новым образом' },
                  { id: 'b', text: 'Невозможно понять, какая версия задеплоена' },
                  { id: 'c', text: 'Docker Hub не разрешает пушить latest' },
                  { id: 'd', text: 'Откат к предыдущей версии невозможен — она перезаписана' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'latest — это просто «тег по умолчанию», не «последний». Он перезаписывается при каждом push, что убивает трассировку и откат. Docker Hub разрешает latest (это не проблема платформы, а плохая практика).',
              },
            },
            {
              id: 'dk-l10-s4',
              title: 'SemVer и теги: как связаны',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'SemVer (Semantic Versioning) — MAJOR.MINOR.PATCH. Связь с Docker-тегами: каждая часть — отдельный тег. Это позволяет клиентам выбирать «уровень доверия» к обновлениям.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Как SemVer проецируется в теги',
                  code: 'Версия 1.4.2:\n  myapp:1.4.2      ← точная, не перезаписывается\n  myapp:1.4        ← последний патч в 1.4.x (перезаписывается)\n  myapp:1          ← последний минор в 1.x (перезаписывается)\n  myapp:latest     ← последний вообще (плохо для прода)\n\nРелиз 1.4.3 через неделю:\n  myapp:1.4.2      ← не тронут\n  myapp:1.4        ← перезаписан на 1.4.3\n  myapp:1          ← перезаписан на 1.4.3\n  myapp:latest     ← перезаписан на 1.4.3',
                },
                {
                  type: 'list',
                  items: [
                    'MAJOR (1) — ломающие изменения: клиент должен явно согласиться',
                    'MINOR (4) — новая функциональность, обратная совместимость',
                    'PATCH (2) — багфиксы, без изменений API',
                    'Docker: точный тег 1.4.2 — immutable, 1.4 и 1 — floating',
                  ],
                },
                { type: 'note', text: 'Правило: в Kubernetes Deployment пишите точную версию (myapp:1.4.2), не 1.4 и не latest. Обновление — через git commit в манифест (или через ArgoCD Image Updater). Так вы контролируете, когда меняется версия.' },
                {
                  type: 'p',
                  text: 'SemVer задаёт контракт: MAJOR меняется при несовместимом API, MINOR — при новой функциональности с обратной совместимостью, PATCH — при исправлениях. Docker-теги повторяют эту иерархию, но с оговоркой: `1.4` и `1` — плавающие указатели, а `1.4.2` — иммутабельный. Предрелизы (`1.4.2-rc.1`) и build metadata (`+build.5`) в тегах допустимы, но требуют явной политики.',
                },
                {
                  type: 'code',
                  caption: 'Автогенерация тегов через metadata-action',
                  lang: 'yaml',
                  code: '- uses: docker/metadata-action@v5\n  id: meta\n  with:\n    images: ghcr.io/${{ github.repository }}\n    tags: |\n      type=semver,pattern={{version}}\n      type=semver,pattern={{major}}.{{minor}}\n      type=semver,pattern={{major}},enable=${{ !startsWith(github.ref, \'refs/tags/v0.\') }}\n      type=sha,prefix=sha-\n\n- uses: docker/build-push-action@v6\n  with:\n    tags: ${{ steps.meta.outputs.tags }}\n    labels: ${{ steps.meta.outputs.labels }}',
                },
                {
                  type: 'p',
                  text: 'Лейблы OCI (`org.opencontainers.image.version`, `revision`, `source`, `created`) связывают образ с коммитом и релизом. Они не заменяют тег, но позволяют ответить на вопрос «что это за образ» даже спустя полгода, когда тег уже перезаписан. metadata-action проставляет их автоматически.',
                },
                {
                  type: 'table',
                  caption: 'Событие → теги',
                  head: ['Событие', 'Теги', 'Комментарий'],
                  rows: [
                    ['тег `v1.4.2`', '`1.4.2`, `1.4`, `1`, `latest`', '`latest` — только для стабильных'],
                    ['push в main', '`sha-abc1234`, `edge`', 'без semver, для тестов'],
                    ['PR', '`pr-42`', 'не публиковать в прод-registry'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Плавающий `latest` обновляйте только для стабильных релизов. Если клиент хочет «всегда свежий 1.x», дайте ему `1`, а не `latest`: так вы не смешиваете мажорные версии и оставляете место для `2.0` в отдельной ветке.',
                },
              ],
            },
            {
              id: 'dk-l10-s5',
              title: 'Проверь себя: SemVer',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тег и его поведение',
                pairs: [
                  { left: 'myapp:1.4.2', right: 'Неизменяемый (не перезаписывается)' },
                  { left: 'myapp:1.4', right: 'Перезаписывается при каждом патче 1.4.x' },
                  { left: 'myapp:latest', right: 'Перезаписывается при каждом push' },
                  { left: 'myapp@sha256:abc...', right: 'Иммутабельный digest' },
                ],
                explanation:
                  'Точная версия и digest — immutable. Минорная и latest — floating. В проде — только immutable (точная версия или digest).',
              },
            },
          ],
        },
        {
          id: 'dk-l11',
          title: 'Приватные registry и аутентификация',
          minutes: 25,
          steps: [
            {
              id: 'dk-l11-s1',
              title: 'Как Docker хранит учётные данные',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Docker хранит логины/пароли в `~/.docker/config.json` (на Windows — `%USERPROFILE%\\.docker\\config.json`). Пароли кодируются в base64, а не шифруются — это небезопасно. Для CI/CD используют токены и credential helpers.' },
                {
                  type: 'code',
                  lang: 'json',
                  caption: '~/.docker/config.json',
                  code: '{\n  "auths": {\n    "https://index.docker.io/v1/": {\n      "auth": "dXNlcjpwYXNz"   // base64(user:pass), не шифрование!\n    }\n  }\n}',
                },
                {
                  type: 'list',
                  items: [
                    'docker login — сохраняет в config.json',
                    'docker logout — удаляет',
                    'Для CI — токены (Personal Access Token), не пароли',
                    'Для ghcr.io — GitHub PAT с правами write:packages',
                    'Credential helpers (docker-credential-osxkeychain и др.) — хранят в системном keychain, безопаснее',
                  ],
                },
                { type: 'note', text: 'Никогда не коммитьте ~/.docker/config.json в Git. В CI — передавайте через secrets (GitHub Secrets, GitLab CI variables). Даже base64 «пароль» — это фактически пароль в открытом виде.' },
                {
                  type: 'p',
                  text: '`docker login` пишет учётные данные в `~/.docker/config.json` (на Windows — `%USERPROFILE%\\.docker\\config.json`). Без credential helper пароль хранится как base64 в поле `auth` — это кодирование, а не шифрование: любой, кто прочитал файл, получает пароль. Поэтому в macOS/Windows используют `credsStore` с системным keychain, а в Linux — `docker-credential-pass` или `secretservice`.',
                },
                {
                  type: 'code',
                  caption: 'config.json с credential helper',
                  lang: 'json',
                  code: '{\n  "auths": {\n    "ghcr.io": {}\n  },\n  "credsStore": "desktop",\n  "credHelpers": {\n    "registry.example.com": "pass"\n  },\n  "currentContext": "default"\n}',
                },
                {
                  type: 'table',
                  caption: 'Способы хранения',
                  head: ['Способ', 'Где лежит', 'Безопасность'],
                  rows: [
                    ['`auth` в config.json', 'файл пользователя', 'base64, фактически открытый пароль'],
                    ['`credsStore`', 'системный keychain', 'шифрование ОС'],
                    ['`credHelpers`', 'по registry', 'разные хранилища для разных registry'],
                    ['CI-переменные', 'память процесса', 'не попадают на диск, если не логировать'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Логин без утечки пароля',
                  lang: 'bash',
                  code: 'echo "$REGISTRY_TOKEN" | docker login registry.example.com \\\n  -u "$REGISTRY_USER" --password-stdin\n\n# отдельный конфиг для CI, чтобы не трогать ~/.docker\nexport DOCKER_CONFIG=$(mktemp -d)\necho "$TOKEN" | docker login ghcr.io -u "$USER" --password-stdin\n# ... build/push ...\nrm -rf "$DOCKER_CONFIG"',
                },
                {
                  type: 'note',
                  text: '`--password-stdin` не спасает от истории shell, если пароль передан аргументом, но убирает его из `ps` и истории команд. В CI всегда используйте stdin или готовый action. `docker logout` удаляет запись, но не чистит keychain — это делается средствами ОС.',
                },
              ],
            },
            {
              id: 'dk-l11-s2',
              title: 'Аутентификация в CI',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'GitHub Actions → GHCR',
                  code: '- name: Login to GHCR\n  uses: docker/login-action@v3\n  with:\n    registry: ghcr.io\n    username: ${{ github.actor }}\n    password: ${{ secrets.GITHUB_TOKEN }}\n\n- name: Build and push\n  uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: |\n      ghcr.io/${{ github.repository }}:1.4.2\n      ghcr.io/${{ github.repository }}:1.4\n      ghcr.io/${{ github.repository }}:latest',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Альтернатива: docker login через stdin (без файла)',
                  code: 'echo "$REGISTRY_PASSWORD" | docker login registry.example.com \\\n  -u "$REGISTRY_USER" --password-stdin\n\n# --password-stdin — пароль не попадёт в историю команд и процессы',
                },
                { type: 'note', text: 'В GitHub Actions GITHUB_TOKEN выдаётся автоматически с правами на пакеты. Не надо хранить личный PAT — используйте его. Для других registry — secrets (CI/CD variables).' },
                {
                  type: 'p',
                  text: 'В CI нельзя логиниться личным паролем и нельзя оставлять `config.json` после job\'а. Рабочая схема — короткоживущий токен из секретов CI, `--password-stdin`, отдельный `DOCKER_CONFIG` во временном каталоге и явный logout/удаление в `post`-шаге. Ещё лучше — OIDC: GitHub Actions получает токен у облака и меняет его на доступ к registry без долгоживущего секрета.',
                },
                {
                  type: 'code',
                  caption: 'GitHub Actions → GHCR',
                  lang: 'yaml',
                  code: 'permissions:\n  contents: read\n  packages: write\n\nsteps:\n  - uses: docker/login-action@v3\n    with:\n      registry: ghcr.io\n      username: ${{ github.actor }}\n      password: ${{ secrets.GITHUB_TOKEN }}\n\n  - uses: docker/build-push-action@v6\n    with:\n      context: .\n      push: true\n      tags: ghcr.io/${{ github.repository }}:${{ github.sha }}',
                },
                {
                  type: 'code',
                  caption: 'AWS ECR и GitLab',
                  lang: 'bash',
                  code: '# ECR: пароль живёт 12 часов, получаем на лету\naws ecr get-login-password --region eu-west-1 \\\n  | docker login --username AWS --password-stdin \\\n    123456789012.dkr.ecr.eu-west-1.amazonaws.com\n\n# GitLab: готовый DOCKER_AUTH_CONFIG или login в before_script\necho "$CI_REGISTRY_PASSWORD" | docker login \\\n  -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"',
                },
                {
                  type: 'table',
                  caption: 'Способ аутентификации',
                  head: ['Способ', 'Срок жизни', 'Когда выбирать'],
                  rows: [
                    ['GITHUB_TOKEN', 'job', 'GHCR из GitHub Actions'],
                    ['OIDC → облако', 'минуты', 'AWS/GCP/Azure registry'],
                    ['CI-переменная', 'пока не ротируют', 'self-hosted registry'],
                    ['PAT', 'дни–месяцы', 'локально или вне CI'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Пиньте сторонние actions по commit SHA, а не по тегу `v3`: тег может быть перезаписан, а SHA — нет. Для `docker/login-action` это особенно важно, потому что action получает ваш токен.',
                },
              ],
            },
            {
              id: 'dk-l11-s3',
              title: 'Проверь себя: безопасность',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как безопаснее всего передать пароль registry в CI?',
                options: [
                  { id: 'a', text: 'Записать в Dockerfile через ENV' },
                  { id: 'b', text: 'Закоммитить в репозиторий как config.json' },
                  { id: 'c', text: 'Через secrets CI и --password-stdin' },
                  { id: 'd', text: 'В docker-compose.yml открытым текстом' },
                ],
                correct: ['c'],
                explanation:
                  'Secrets CI (GitHub Secrets, GitLab variables) + --password-stdin — не оставляет пароль в истории команд и файле ~/.docker/config.json. Всё остальное — утечка.',
              },
            },
            {
              id: 'dk-l11-s4',
              title: 'GITHUB_TOKEN vs PAT',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Для GHCR (ghcr.io) есть два способа логина: автоматический GITHUB_TOKEN и личный Personal Access Token (PAT). Senior DevOps знает разницу — она в правах и сроке жизни.' },
                {
                  type: 'table',
                  caption: 'GITHUB_TOKEN vs PAT',
                  head: ['Параметр', 'GITHUB_TOKEN', 'PAT (Personal Access Token)'],
                  rows: [
                    ['Кто выдаёт', 'GitHub Actions автоматически', 'Пользователь вручную в Settings → Tokens'],
                    ['Срок жизни', 'До конца job-а (минуты)', 'От 30 дней до бессрочного'],
                    ['Права', 'По permissions в workflow', 'По scope (write:packages, read:packages)'],
                    ['Утечка', 'Истечёт после job-а', 'Действует, пока не отзовут'],
                    ['Для чего', 'CI/CD, пуш из Actions', 'Локальный пуш, другие системы'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'В GitHub Actions — всегда GITHUB_TOKEN (безопаснее, автоматический)',
                    'GITHUB_TOKEN требует permissions: packages: write в workflow',
                    'PAT — только если пушите не из Actions (локально, из другой CI)',
                    'PAT — минимальные scope (write:packages достаточно)',
                    'Ротируйте PAT раз в 90 дней',
                  ],
                },
                { type: 'note', text: 'Классическая ошибка: положить личный PAT в GitHub Secrets и использовать его в Actions. Это работает, но небезопасно: PAT живёт месяцами, а если утечёт — злоумышленник получит доступ надолго. GITHUB_TOKEN истекает вместе с job-ом.' },
                {
                  type: 'p',
                  text: '`GITHUB_TOKEN` — автоматический токен job\'а. Он живёт до конца workflow, его права задаются блоком `permissions`, и его нельзя использовать вне Actions. PAT (Personal Access Token) — ваш личный ключ: живёт месяцами, имеет scope\'ы на весь аккаунт и требует ручной ротации. Для GHCR в Actions почти всегда нужен первый, а не второй.',
                },
                {
                  type: 'table',
                  caption: 'Сравнение',
                  head: ['Свойство', 'GITHUB_TOKEN', 'PAT'],
                  rows: [
                    ['Кто выдаёт', 'GitHub автоматически', 'пользователь в Settings'],
                    ['Срок', 'до конца job', '30–90 дней или бессрочно'],
                    ['Права', '`permissions` в workflow', 'scope\'ы на аккаунт/организацию'],
                    ['Утечка', 'истечёт вместе с job', 'действует, пока не отзовут'],
                    ['GHCR', '`packages: write`', '`write:packages`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Минимальные права для push в GHCR',
                  lang: 'yaml',
                  code: 'permissions:\n  contents: read\n  packages: write\n  id-token: write   # если нужен keyless cosign\n\n# для пуша в другой репозиторий/организацию GITHUB_TOKEN не подойдёт:\n# нужен PAT или GitHub App с доступом к целевому пакету',
                },
                {
                  type: 'p',
                  text: 'Тонкость GHCR: пакет привязан к репозиторию, и `GITHUB_TOKEN` может пушить только в пакеты этого репозитория. Если образ публикуется в общий namespace организации, нужен PAT или GitHub App. Также при первом push нового пакета проверьте visibility: по умолчанию он может стать приватным.',
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка — положить PAT в secrets и использовать его в Actions «чтобы работало». Это работает, но превращает короткоживущую модель в долгоживущий секрет. Если PAT всё же нужен, сделайте fine-grained токен с одним правом `write:packages` и сроком 90 дней.',
                },
              ],
            },
            {
              id: 'dk-l11-s5',
              title: 'Проверь себя: токены',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте токен и его назначение',
                pairs: [
                  { left: 'GITHUB_TOKEN', right: 'Автоматический, для CI/CD в Actions' },
                  { left: 'PAT (Personal Access Token)', right: 'Личный, для локального push и внешних CI' },
                  { left: '--password-stdin', right: 'Передача пароля без истории команд' },
                  { left: 'docker logout', right: 'Удалить учётные данные из config.json' },
                ],
                explanation:
                  'GITHUB_TOKEN — автоматический, короткоживущий. PAT — личный, долгоживущий (ротировать!). --password-stdin — безопасная передача. docker logout — очистка.',
              },
            },
          ],
        },
        {
          id: 'dk-l12',
          title: 'Практика: собираем и публикуем',
          minutes: 30,
          steps: [
            {
              id: 'dk-l12-s1',
              title: 'Полный сценарий',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'От кода до registry',
                  code: '# 1. Собираем образ с тегом версии\nIMAGE=ghcr.io/myorg/myapp\nVERSION=1.4.2\nSHA=$(git rev-parse --short HEAD)\n\ndocker build -t $IMAGE:$VERSION -t $IMAGE:sha-$SHA .\n\n# 2. Локально проверяем, что образ запускается\ndocker run --rm -p 8000:8000 $IMAGE:$VERSION\n\n# 3. Логин в registry\necho "$GH_TOKEN" | docker login ghcr.io -u myusername --password-stdin\n\n# 4. Публикуем\ndocker push $IMAGE:$VERSION\ndocker push $IMAGE:sha-$SHA\n\n# 5. Обновляем «плавающие» теги\ndocker tag $IMAGE:$VERSION $IMAGE:1.4\ndocker tag $IMAGE:$VERSION $IMAGE:1\ndocker push $IMAGE:1.4\ndocker push $IMAGE:1\n\n# 6. Проверяем, что образ реально в registry\ndocker pull $IMAGE:$VERSION',
                },
                {
                  type: 'list',
                  items: [
                    'Проверка локально ПЕРЕД push — обязательно: не публикуйте то, что не запускается',
                    'Порядок тегов: сначала точный (immutable), потом плавающие',
                    'docker pull обратно — финальная проверка «registry получил образ»',
                    'Один образ может иметь много тегов — это просто указатели',
                  ],
                },
                {
                  type: 'p',
                  text: 'Публикация — это не только `docker push`. Надёжный сценарий: собрать образ с полным именем, проверить его локально, поставить точный тег и digest, запушить, сканировать, подписать и убедиться, что registry отдаёт именно тот digest. Порядок важен: подписывать и деплоить нужно digest, а не тег, иначе между проверкой и запуском образ может быть подменён.',
                },
                {
                  type: 'code',
                  caption: 'Полный цикл',
                  lang: 'bash',
                  code: 'set -euo pipefail\nIMAGE=ghcr.io/myorg/myapp\nVERSION=1.4.2\nSHA=$(git rev-parse --short HEAD)\n\n# 1. сборка с полным именем\ndocker build -t "$IMAGE:$VERSION" -t "$IMAGE:sha-$SHA" .\n\n# 2. локальная проверка\ndocker run --rm -d --name smoke -p 18000:8000 "$IMAGE:$VERSION"\ncurl -fsS http://localhost:18000/healthz\ndocker rm -f smoke\n\n# 3. login и push\necho "$GH_TOKEN" | docker login ghcr.io -u "$GH_USER" --password-stdin\ndocker push "$IMAGE:$VERSION"\ndocker push "$IMAGE:sha-$SHA"\n\n# 4. digest и проверка\ndocker buildx imagetools inspect "$IMAGE:$VERSION" --format \'{{.Manifest.Digest}}\'\ndocker pull "$IMAGE:$VERSION"',
                },
                {
                  type: 'p',
                  text: 'Теги `1.4` и `1` обновляйте после успешного push точной версии, а не до: если сборка упала, плавающий тег не должен указывать на несуществующий или старый образ. В идеале все теги ставятся одной командой `docker buildx build -t ... -t ... --push`, тогда манифесты гарантированно ссылаются на один набор слоёв.',
                },
                {
                  type: 'list',
                  items: [
                    'Проверка локально до push: не публикуйте то, что не запускается.',
                    'Сначала immutable-тег и sha, потом плавающие 1.4 и 1.',
                    '`docker pull` обратно — финальная проверка, что registry получил образ.',
                    'Сканирование и подпись — по digest, а не по тегу.',
                    'Деплой — по digest; тег оставьте для людей.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если между `build` и `push` прошло время, а базовый образ обновился, локальный образ всё равно содержит старые слои — это нормально и воспроизводимо. Плохо, когда `latest` перезаписывается параллельным job\'ом: два пайплайна могут гонять один тег. Блокировка или уникальные теги решают это.',
                },
              ],
            },
            {
              id: 'dk-l12-s2',
              title: 'Диагностика типичных проблем',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Что может пойти не так',
                  head: ['Проблема', 'Причина', 'Решение'],
                  rows: [
                    ['denied: requested access to the resource is denied', 'Нет прав на namespace или не залогинен', 'docker login + проверить права'],
                    ['unauthorized: authentication required', 'Токен истёк или без нужных scope', 'Перевыпустить с write:packages'],
                    ['no space left on device', 'Локальный диск переполнен', 'docker system prune -a'],
                    ['manifest unknown', 'Опечатка в имени или теге', 'docker pull без push — проверить существование'],
                    ['timeout при push', 'Большой образ, медленный канал', 'Собрать меньше (multi-stage) или пушить по слоям'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверить, что образ реально в registry',
                  code: '# Через docker\ndocker pull myuser/myapp:1.4.2\n\n# Через API (Docker Hub)\ncurl -s https://hub.docker.com/v2/repositories/myuser/myapp/tags/1.4.2\n\n# Через API (GHCR)\ngh api /user/packages/container/myapp/versions',
                },
                {
                  type: 'p',
                  text: 'Ошибки при работе с registry делятся на четыре класса: аутентификация (`denied`, `unauthorized`), адресация (`not found`, `manifest unknown`), инфраструктура (`no space left`, TLS, DNS) и платформа (`no matching manifest for linux/arm64`). Первый шаг диагностики — понять, на каком слое сломалось: клиент, сеть, registry или сам образ.',
                },
                {
                  type: 'table',
                  caption: 'Симптом → причина → действие',
                  head: ['Симптом', 'Причина', 'Что делать'],
                  rows: [
                    ['`denied: requested access`', 'нет прав или не тот namespace', 'проверить `docker login`, владельца репозитория'],
                    ['`unauthorized`', 'истёк токен или нет scope', 'перевыпустить токен с нужным правом'],
                    ['`manifest unknown`', 'тег не существует', '`docker manifest inspect`, список тегов'],
                    ['`no matching manifest`', 'образ только под другую арх.', '`--platform`, multi-arch сборка'],
                    ['`no space left on device`', 'диск хоста/registry', '`docker system df`, prune, расширить диск'],
                    ['`x509: certificate signed by unknown authority`', 'приватный CA', 'положить сертификат в `/etc/docker/certs.d/<registry>/ca.crt`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Диагностика запросами',
                  lang: 'bash',
                  code: 'curl -vk https://registry.example.com/v2/\n# 200 {} — API жив, 401 — нужен токен, 404 — неверный путь\n\ndocker login registry.example.com -u user\n# добавить -D для отладки HTTP\n\ndocker manifest inspect ghcr.io/myorg/myapp:1.4.2\ndocker buildx imagetools inspect ghcr.io/myorg/myapp:1.4.2\nsudo journalctl -u docker --since \'10 min ago\'',
                },
                {
                  type: 'p',
                  text: '`unauthorized` и `denied` — разные вещи. `unauthorized` означает, что registry не принял аутентификацию (нет токена, истёк, неверный логин). `denied` — что аутентификация прошла, но прав на конкретный репозиторий нет (например, вы пушите в `myorg/app`, а токен выдан для `myuser`). Логировать нужно именно тело ответа registry, а не только код.',
                },
                {
                  type: 'note',
                  text: 'В корпоративной сети чаще всего мешает не Docker, а proxy и TLS: `HTTP_PROXY`, `NO_PROXY` для registry, корпоративный CA. Проверяйте `docker info` (секция Registry Mirrors) и `~/.docker/config.json` — возможно, там остался старый mirror или credentials.',
                },
              ],
            },
            {
              id: 'dk-l12-s3',
              title: 'Проверь себя: перед push',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что стоит сделать перед `docker push`?',
                options: [
                  { id: 'a', text: 'Запустить образ локально и убедиться, что работает' },
                  { id: 'b', text: 'Поставить точный тег версии' },
                  { id: 'c', text: 'Удалить локальный образ — он же будет в registry' },
                  { id: 'd', text: 'Проверить, что размер образа адекватный' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Проверить локально, поставить правильный тег, оценить размер — обязательные шаги. Удалять локальный образ не нужно: он может пригодиться для отладки, и это не влияет на registry.',
              },
            },
            {
              id: 'dk-l12-s4',
              title: 'Скрипт публикации: автоматизация',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Ручной набор команд (build → tag → push) повторяется на каждый релиз. В реальных проектах его оборачивают в Makefile или скрипт — одна команда `make release VERSION=1.4.2` делает всё.' },
                {
                  type: 'code',
                  lang: 'makefile',
                  caption: 'Makefile',
                  code: 'IMAGE ?= ghcr.io/myorg/myapp\nVERSION ?= $(shell git describe --tags --always)\nSHA := $(shell git rev-parse --short HEAD)\n\n.PHONY: build push release\n\nbuild:\n\tdocker build -t $(IMAGE):$(VERSION) -t $(IMAGE):sha-$(SHA) .\n\npush: build\n\tdocker push $(IMAGE):$(VERSION)\n\tdocker push $(IMAGE):sha-$(SHA)\n\nrelease: push\n\tdocker tag $(IMAGE):$(VERSION) $(IMAGE):$(word 1,$(subst ., ,$(VERSION)))\n\tdocker push $(IMAGE):$(word 1,$(subst ., ,$(VERSION)))',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Использование',
                  code: 'make release VERSION=1.4.2\n# build → push точного + sha → push мажорного',
                },
                { type: 'note', text: 'Makefile — простой и портируемый способ автоматизации. Альтернативы: bash-скрипт (release.sh), Taskfile (YAML), just (Rust). В CI — те же команды через docker/build-push-action@v6, но с кэшем и multi-platform.' },
                {
                  type: 'p',
                  text: 'Ручной набор команд быстро превращается в скрипт, который должен быть идемпотентным и безопасным. Минимальные требования: `set -euo pipefail`, проверка обязательных переменных, `trap` для очистки временного `DOCKER_CONFIG`, явная версия и SHA, сборка через buildx и извлечение digest из `--metadata-file`. Скрипт не должен принимать пароль аргументом.',
                },
                {
                  type: 'code',
                  caption: 'release.sh',
                  lang: 'bash',
                  code: '#!/usr/bin/env bash\nset -euo pipefail\n\nIMAGE=${IMAGE:?IMAGE is required}\nVERSION=${1:?usage: release.sh 1.4.2}\nSHA=$(git rev-parse --short HEAD)\nTMP=$(mktemp -d)\ntrap \'rm -rf "$TMP"\' EXIT\n\nexport DOCKER_CONFIG="$TMP/docker"\nmkdir -p "$DOCKER_CONFIG"\nprintf \'%s\' "$REGISTRY_TOKEN" | docker login "$REGISTRY" -u "$REGISTRY_USER" --password-stdin\n\ndocker buildx build \\\n  --metadata-file "$TMP/meta.json" \\\n  -t "$IMAGE:$VERSION" \\\n  -t "$IMAGE:$(cut -d. -f1-2 <<< "$VERSION")" \\\n  -t "$IMAGE:$(cut -d. -f1 <<< "$VERSION")" \\\n  -t "$IMAGE:sha-$SHA" \\\n  --push .\n\nDIGEST=$(jq -r \'."containerimage.digest"\' "$TMP/meta.json")\necho "pushed $IMAGE@$DIGEST"',
                },
                {
                  type: 'p',
                  text: '`--metadata-file` сохраняет digest и размеры, не требуя парсить вывод сборки. `cut -d. -f1-2` даёт `1.4` из `1.4.2`, но ломается на `1.4.2-rc.1`; для серьёзных релизов лучше вычислять теги в CI-скрипте или через metadata-action. Главное — не собирать теги «на глаз» в нескольких местах.',
                },
                {
                  type: 'note',
                  text: 'Скрипт должен уметь `--dry-run` и печатать план (`image`, `version`, `tags`, `digest`) до пуша. Это дешевле, чем откатывать ошибочно опубликованный тег: во многих registry удаление манифеста — отдельная операция с правами администратора.',
                },
              ],
            },
            {
              id: 'dk-l12-s5',
              title: 'Проверь себя: автоматизация',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем оборачивать build/tag/push в Makefile или скрипт?',
                options: [
                  { id: 'a', text: 'Docker требует Makefile' },
                  { id: 'b', text: 'Одна команда вместо пяти, одинаково у всех в команде и в CI' },
                  { id: 'c', text: 'Makefile ускоряет сборку' },
                  { id: 'd', text: 'Это обязательное требование registry' },
                ],
                correct: ['b'],
                explanation:
                  'Makefile — про воспроизводимость: одна команда `make release VERSION=1.4.2` вместо ручного набора build/tag/push. Одинаково у всех разработчиков и в CI. Не ускоряет, не требуется Docker — просто удобно.',
              },
            },

            {
              id: 'dk-l12-s6',
              title: 'Проверьте неизменяемость релиза',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему production-деплой лучше привязывать к digest образа, а не только к тегу `latest`?',
                options: [
                  {
                    id: 'a',
                    text: 'Digest однозначно идентифицирует содержимое манифеста'
                  },
                  {
                    id: 'b',
                    text: 'latest шифрует образ'
                  },
                  {
                    id: 'c',
                    text: 'Digest автоматически обновляет контейнер'
                  },
                  {
                    id: 'd',
                    text: 'Тег latest запрещён registry'
                  }
                ],
                correct: [
                  'a'
                ],
                explanation: 'Тег может быть переназначен на другой образ. Digest является content-addressed идентификатором и позволяет точно воспроизвести развёрнутую версию.'
              }
            },
            {
              id: 'dk-l12-s7',
              title: 'Сопоставьте этапы поставки',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте практику и её цель.',
                pairs: [
                  {
                    left: 'SBOM',
                    right: 'Список компонентов и зависимостей образа'
                  },
                  {
                    left: 'Подпись образа',
                    right: 'Проверка происхождения и целостности артефакта'
                  },
                  {
                    left: 'Digest',
                    right: 'Неизменяемая ссылка на содержимое образа'
                  },
                  {
                    left: 'Multi-platform manifest',
                    right: 'Выбор подходящего image для архитектуры узла'
                  }
                ],
                explanation: 'Эти механизмы закрывают разные части supply chain: состав, подлинность, идентичность и совместимость платформ.'
              }
            },
            {
              id: 'dk-l12-s8',
              title: 'Проверьте multi-platform build',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Добавьте сборку для linux/amd64 и linux/arm64 через buildx.',
                starterCode: 'docker build -t app:1.0 .',
                placeholder: 'docker buildx build --platform linux/amd64,linux/arm64 --push -t app:1.0 .',
                mustInclude: [
                  {
                    pattern: 'buildx build',
                    message: 'Используйте buildx build'
                  },
                  {
                    pattern: '--platform',
                    message: 'Задайте целевые платформы'
                  },
                  {
                    pattern: 'linux/amd64',
                    message: 'Включите amd64'
                  },
                  {
                    pattern: 'linux/arm64',
                    message: 'Включите arm64'
                  }
                ],
                explanation: 'Buildx собирает manifest list для нескольких архитектур. Флаг --push публикует результат в registry; локальная загрузка multi-platform образа требует отдельного решения.'
              }
            },
            {
              id: 'dk-l12-s9',
              title: 'Проверьте provenance и SBOM',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры повышают доверие к опубликованному образу?',
                options: [
                  {
                    id: 'a',
                    text: 'Генерировать SBOM'
                  },
                  {
                    id: 'b',
                    text: 'Подписывать образ и проверять подпись при деплое'
                  },
                  {
                    id: 'c',
                    text: 'Сохранять provenance сборки'
                  },
                  {
                    id: 'd',
                    text: 'Использовать latest как единственный идентификатор'
                  }
                ],
                correct: ['a', 'b', 'c'],
                explanation: 'SBOM показывает состав, provenance — как создан артефакт, подпись позволяет проверить его происхождение. latest не является контролем целостности.'
              }
            },
            {
              id: 'dk-l12-s10',
              title: 'Проверьте запуск после публикации',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется уникальный идентификатор содержимого OCI-образа, который используют вместо изменяемого тега?',
                accepted: [
                  'digest',
                  'image digest',
                  'sha256 digest'
                ],
                placeholder: 'tag или digest',
                hint: 'Ищите термин, который обозначает content-addressed hash образа.',
                explanation: 'Digest привязан к содержимому манифеста и позволяет однозначно развернуть тот же артефакт.'
              }
            },
          ],
        },
      ],
    },
    {
      id: 'dk-m5',
      title: 'Buildx, кэш и multi-arch',
      lessons: [
        {
          id: 'dk-l13',
          title: 'Зачем buildx',
          minutes: 25,
          steps: [
            {
              id: 'dk-l13-s1',
              title: 'BuildKit и buildx',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Современный `docker build` использует BuildKit — новый движок сборки. `docker buildx` — это расширение: multi-platform сборки, продвинутое кэширование, параллельная сборка стадий. Фактически, buildx — это «docker build для продакшена».' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка и создание builder',
                  code: '# Проверить, что buildx доступен\ndocker buildx version\n\n# Создать «продвинутый» builder (docker-container driver)\ndocker buildx create --name mybuilder --use --bootstrap\n\n# Посмотреть доступные builders\ndocker buildx ls\n\n# Теперь docker buildx build — с полными возможностями\ndocker buildx build -t myapp:1.0 .',
                },
                { type: 'note', text: 'На Docker Desktop buildx уже включён по умолчанию. На Linux-сервере без Docker Desktop — надо `docker buildx create`. Драйвер `docker-container` даёт multi-platform и registry-cache, драйвер `docker` — проще, но без этих возможностей.' },
                {
                  type: 'p',
                  text: 'BuildKit — это отдельный движок сборки, который пришёл на смену классическому билдеру. Он парсит Dockerfile во frontend, строит граф LLB-операций (Low-Level Build), решает его солвером и выполняет в worker\'е (runc/containerd). Граф позволяет параллелить независимые стадии, кэшировать по содержимому и экспортировать кэш наружу. `docker build` в современных версиях уже использует BuildKit, а `docker buildx` — CLI-плагин с доступом к его расширениям.',
                },
                {
                  type: 'p',
                  text: 'Ключевое отличие buildx — управление builders. Драйвер `docker` использует встроенный BuildKit демона и не умеет export кэша и multi-platform. Драйвер `docker-container` поднимает отдельный контейнер `buildkitd`, который умеет `--cache-to`, `--platform`, SBOM и provenance. Именно поэтому для CI и multi-arch создают отдельный builder.',
                },
                {
                  type: 'code',
                  caption: 'Создать и использовать builder',
                  lang: 'bash',
                  code: 'docker buildx ls\ndocker buildx create --name ci --driver docker-container --use --bootstrap\ndocker buildx inspect --bootstrap\n\ndocker buildx build \\\n  --platform linux/amd64,linux/arm64 \\\n  --cache-to type=registry,ref=ghcr.io/myorg/myapp:cache,mode=max \\\n  --cache-from type=registry,ref=ghcr.io/myorg/myapp:cache \\\n  --provenance=true --sbom=true \\\n  -t ghcr.io/myorg/myapp:1.4.2 --push .',
                },
                {
                  type: 'table',
                  caption: 'Что даёт BuildKit',
                  head: ['Возможность', 'Зачем', 'Ограничение'],
                  rows: [
                    ['параллельные стадии', 'быстрее multi-stage', 'нужен общий граф'],
                    ['cache export/import', 'кэш между CI-джобами', 'только не драйвер `docker`'],
                    ['multi-platform', 'один тег на amd64/arm64', 'нужен `docker-container`/remote'],
                    ['provenance и SBOM', 'supply-chain', 'нужен registry с OCI-артефактами'],
                    ['секреты и SSH', 'сборка без утечек', 'синтаксис `# syntax=`'],
                  ],
                },
                {
                  type: 'note',
                  text: '`docker build` и `docker buildx build` — не одно и то же по возможностям, хотя оба используют BuildKit. Если флаг `--cache-to` «не поддерживается», вы почти наверняка на драйвере `docker`. Проверяется через `docker buildx inspect --bootstrap`.',
                },
              ],
            },
            {
              id: 'dk-l13-s2',
              title: 'Параллельная сборка стадий',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'BuildKit анализирует граф зависимостей между стадиями и запускает независимые стадии параллельно. В multi-stage Dockerfile это может ускорить сборку в 2–3 раза.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Независимые стадии собираются параллельно',
                  code: 'FROM node:26 AS build-frontend\nWORKDIR /frontend\nCOPY frontend/package*.json ./\nRUN npm ci\nCOPY frontend/ .\nRUN npm run build\n\n# Эта стадия не зависит от build-frontend\nFROM node:26 AS build-backend\nWORKDIR /backend\nCOPY backend/package*.json ./\nRUN npm ci\nCOPY backend/ .\nRUN npm run build\n\n# Финальная — ждёт обе\nFROM node:26-alpine\nCOPY --from=build-frontend /frontend/dist /app/public\nCOPY --from=build-backend /backend/dist /app/server\nCMD ["node", "/app/server/index.js"]',
                },
                { type: 'note', text: 'Параллельность работает автоматически — не надо ничего указывать. BuildKit сам понимает, что build-frontend и build-backend не зависят друг от друга.' },
                {
                  type: 'p',
                  text: 'Параллельность в BuildKit — следствие графа зависимостей, а не отдельного флага. Если две стадии не связаны через `COPY --from`, `RUN --mount=from` или общий родительский слой, солвер запускает их одновременно, насколько хватает CPU и памяти. Поэтому «узкое место» часто не сборка, а один длинный `RUN`, который нельзя распараллелить.',
                },
                {
                  type: 'code',
                  caption: 'Две независимые ветки и общий финал',
                  lang: 'dockerfile',
                  code: 'FROM node:26 AS frontend\nWORKDIR /fe\nCOPY frontend/package*.json ./\nRUN npm ci\nCOPY frontend/ .\nRUN npm run build\n\nFROM node:26 AS backend\nWORKDIR /be\nCOPY backend/package*.json ./\nRUN npm ci\nCOPY backend/ .\nRUN npm run build\n\nFROM node:26-slim\nCOPY --from=frontend /fe/dist /app/public\nCOPY --from=backend /be/dist /app/server\nCMD ["node", "/app/server/index.js"]',
                },
                {
                  type: 'code',
                  caption: 'Увидеть параллельность',
                  lang: 'bash',
                  code: 'docker buildx build --progress=plain -t app . 2>&1 | grep -E \'^#[0-9]+ (\\[|DONE|CACHED)\'\n\n# ограничить параллелизм на уровне демона/CI-раннера,\n# а не флагом buildx: CPU и память общие для всех стадий',
                },
                {
                  type: 'p',
                  text: 'Зависимость создаётся не только `COPY --from`, но и `FROM build AS test` или монтированием стадии. Если frontend и backend используют один и тот же базовый слой, BuildKit не будет скачивать его дважды. А вот общий `RUN apt-get update` в двух стадиях выполнится дважды — кэш общий, но команды разные.',
                },
                {
                  type: 'note',
                  text: 'На маленьких проектах параллельность почти не заметна: накладные расходы на запуск стадий могут съесть выигрыш. На больших монорепозиториях с фронтендом и бэкендом она даёт 2–3×. Проверяйте `--progress=plain` и `docker buildx du`, а не верьте на слово.',
                },
              ],
            },
            {
              id: 'dk-l13-s3',
              title: 'Проверь себя: buildx',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем buildx отличается от обычного docker build?',
                options: [
                  { id: 'a', text: 'Это то же самое, просто новое имя' },
                  { id: 'b', text: 'Добавляет multi-platform, продвинутый кэш и параллельную сборку стадий' },
                  { id: 'c', text: 'Работает только на Windows' },
                  { id: 'd', text: 'Использует другой формат Dockerfile' },
                ],
                correct: ['b'],
                explanation:
                  'buildx — расширение с BuildKit: multi-platform (amd64 + arm64), кэш в registry или GHA, параллельная сборка независимых стадий. Синтаксис Dockerfile тот же.',
              },
            },
            {
              id: 'dk-l13-s4',
              title: 'Builders и драйверы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'buildx работает через «builders» — изолированные окружения сборки. Каждый builder использует драйвер (docker, docker-container, kubernetes, remote). Разные драйверы дают разные возможности.' },
                {
                  type: 'table',
                  caption: 'Драйверы buildx',
                  head: ['Драйвер', 'Multi-platform', 'Кэш в registry', 'Когда'],
                  rows: [
                    ['docker', 'Нет', 'Нет', 'Обычная локальная сборка (по умолчанию)'],
                    ['docker-container', 'Да', 'Да', 'Продвинутая сборка (multi-arch, cache)'],
                    ['kubernetes', 'Да', 'Да', 'Сборка в K8s-кластере (большие проекты)'],
                    ['remote', 'Да', 'Да', 'Удалённый buildx-сервер'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Управление builders',
                  code: '# Создать builder на docker-container\ndocker buildx create --name multibuilder --driver docker-container --use\n\n# Активировать (использовать по умолчанию)\ndocker buildx use multibuilder\n\n# Список builders\ndocker buildx ls\n\n# Удалить\ndocker buildx rm multibuilder',
                },
                { type: 'note', text: 'Правило: для прода (multi-arch, кэш) — docker-container. Для локальной быстрой сборки — docker (по умолчанию). Не забудьте переключиться (`--use`), иначе buildx build использует default-драйвер и multi-arch упадёт.' },
                {
                  type: 'p',
                  text: 'Builder — это именованная конфигурация BuildKit: драйвер, node\'ы, настройки кэша. Один buildx может хранить несколько builder\'ов, переключаться между ними через `--builder` или `docker buildx use`. Драйвер определяет, что доступно: `docker` — встроенный BuildKit демона, `docker-container` — отдельный buildkitd в контейнере, `kubernetes` — pod\'ы в кластере, `remote` — уже запущенный buildkitd по TCP.',
                },
                {
                  type: 'table',
                  caption: 'Драйверы',
                  head: ['Драйвер', 'Multi-platform', 'Cache export', 'Когда'],
                  rows: [
                    ['`docker`', 'нет', 'нет', 'локальная быстрая сборка'],
                    ['`docker-container`', 'да', 'да', 'CI, multi-arch, registry cache'],
                    ['`kubernetes`', 'да', 'да', 'сборка в кластере, изоляция'],
                    ['`remote`', 'да', 'да', 'общий buildkitd для команды'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Управление builder\'ами',
                  lang: 'bash',
                  code: 'docker buildx create --name ci --driver docker-container --use\ndocker buildx inspect --bootstrap\ndocker buildx ls\n\ndocker buildx build --builder ci -t app:1.0 .\ndocker buildx use default\n\ndocker buildx rm ci\ndocker buildx prune --builder ci --all',
                },
                {
                  type: 'p',
                  text: '`--bootstrap` сразу запускает buildkitd и показывает возможности. Без него первый build сделает это сам, но диагностика будет менее очевидной. `docker buildx create --append` добавляет node к существующему builder\'у для распределённой сборки — это уже сценарий для крупных команд, а не для ноутбука.',
                },
                {
                  type: 'note',
                  text: 'Если `--platform` или `--cache-to` внезапно «не поддерживается», проверьте активный builder: `docker buildx ls` помечает текущий звёздочкой. `docker build` может игнорировать buildx-настройки, поэтому в CI всегда используйте `docker buildx build` с явным `--builder`.',
                },
              ],
            },
            {
              id: 'dk-l13-s5',
              title: 'Проверь себя: драйверы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте драйвер buildx и его особенность',
                pairs: [
                  { left: 'docker', right: 'Обычная локальная сборка (по умолчанию)' },
                  { left: 'docker-container', right: 'Multi-platform и кэш в registry' },
                  { left: 'kubernetes', right: 'Сборка в K8s-кластере' },
                  { left: 'remote', right: 'Удалённый buildx-сервер' },
                ],
                explanation:
                  'docker — просто, без multi-arch. docker-container — стандарт для прода. kubernetes — сборка внутри K8s. remote — на удалённом сервере. Выбирайте по задаче.',
              },
            },
          ],
        },
        {
          id: 'dk-l14',
          title: 'Кэш сборки: где хранить и как ускорять',
          minutes: 35,
          steps: [
            {
              id: 'dk-l14-s1',
              title: 'Проблема: кэш локален',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Обычный BuildKit-кэш хранится на машине, где идёт сборка. На CI каждый джоб — чистая машина, кэша нет, все слои собираются заново. Для проекта на 5 минут сборки это 5 минут × 20 пушей в день = 100 минут простоя.' },
                { type: 'p', text: 'Решение — вынести кэш наружу: в registry или в хранилище CI. Тогда следующий джоб забирает готовые слои.' },
                {
                  type: 'p',
                  text: 'Кэш BuildKit живёт в content store builder\'а: это те же слои и метаданные, что и в образе, плюс записи о том, какой результат соответствует какому ключу. Пока builder тот же и диск не очищен, `COPY requirements.txt` находит готовый слой. На CI runner обычно чистая машина на каждый job: builder создаётся заново, локального кэша нет, и все `RUN` выполняются с нуля.',
                },
                {
                  type: 'p',
                  text: 'Стоимость считается не только в минутах. Каждый прогон заново скачивает базовые образы и пакеты, нагружает registry и сеть, а при rate limit Docker Hub может просто упасть. Поэтому кэш — это не «оптимизация для удобства», а способ сделать пайплайн предсказуемым и дешёвым.',
                },
                {
                  type: 'table',
                  caption: 'Где может жить кэш',
                  head: ['Бэкенд', 'Где хранится', 'Плюсы', 'Минусы'],
                  rows: [
                    ['локальный', 'диск builder\'а', 'быстро, ничего не настраивать', 'не переживает чистый runner'],
                    ['registry', 'OCI-образ в registry', 'доступен всем, версионируется', 'нужен доступ на запись, платный storage'],
                    ['GHA', 'GitHub Actions cache', 'быстро, встроено', 'только GitHub, лимиты 10 ГБ'],
                    ['S3/Azure', 'object storage', 'дёшево, общий для команд', 'нужны права и настройка'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Посмотреть, что занимает кэш',
                  lang: 'bash',
                  code: 'docker buildx du\ndocker buildx du --verbose | head -30\ndocker buildx prune --keep-storage 5GB\ndocker system df',
                },
                {
                  type: 'note',
                  text: 'Кэш не «привязан к Dockerfile»: он привязан к графу операций и содержимому входов. Два разных Dockerfile могут использовать один и тот же слой, если команды и родительские слои совпадают. И наоборот: косметическая правка комментария в Dockerfile не меняет кэш, а смена базового digest — ломает всё. Локальный кэш нельзя перенести на другую машину простым копированием каталога: для этого и нужны `--cache-to`/`--cache-from`.',
                },
              ],
            },
            {
              id: 'dk-l14-s2',
              title: 'Registry cache и GHA cache',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Кэш в registry (универсально)',
                  code: 'docker buildx build \\\n  --cache-from type=registry,ref=ghcr.io/myorg/myapp:buildcache \\\n  --cache-to type=registry,ref=ghcr.io/myorg/myapp:buildcache,mode=max \\\n  -t ghcr.io/myorg/myapp:1.4.2 \\\n  --push \\\n  .',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Кэш в GitHub Actions (быстрее, нативный)',
                  code: '- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/${{ github.repository }}:1.4.2\n    cache-from: type=gha\n    cache-to: type=gha,mode=max',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Кэш в GitLab CI',
                  code: 'build:\n  script:\n    - docker buildx build\n        --cache-from type=registry,ref=$CI_REGISTRY_IMAGE:cache\n        --cache-to type=registry,ref=$CI_REGISTRY_IMAGE:cache,mode=max\n        --push -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .',
                },
                {
                  type: 'list',
                  items: [
                    'type=registry — кэш хранится как специальный образ в registry',
                    'type=gha — кэш в GitHub Actions cache (быстрее, но только в GitHub)',
                    'type=local — кэш на диске (для self-hosted CI с persistent storage)',
                    'type=inline — минимальный кэш внутри самого образа (только последний слой)',
                    'mode=max — кэшировать все слои (включая промежуточные стадии). Без max — только финальные',
                  ],
                },
                { type: 'note', text: 'mode=max даёт лучший hit rate, но и размер кэша больше. Для multi-stage Dockerfile — обязательно max, иначе промежуточные стадии не кэшируются. Для одностадийного Dockerfile достаточно default.' },
                {
                  type: 'p',
                  text: '`--cache-to` экспортирует кэш после сборки, `--cache-from` импортирует его до. Формат задаётся `type=`: `registry` кладёт кэш отдельным OCI-образом, `gha` — в кэш GitHub Actions, `local` — в каталог, `inline` — внутрь самого образа. `mode=max` включает промежуточные стадии, `mode=min` — только финальные слои.',
                },
                {
                  type: 'code',
                  caption: 'Registry cache',
                  lang: 'bash',
                  code: 'docker buildx build \\\n  --cache-from type=registry,ref=ghcr.io/myorg/myapp:buildcache \\\n  --cache-to type=registry,ref=ghcr.io/myorg/myapp:buildcache,mode=max \\\n  -t ghcr.io/myorg/myapp:1.4.2 \\\n  --push .',
                },
                {
                  type: 'code',
                  caption: 'GitHub Actions cache',
                  lang: 'yaml',
                  code: '- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/${{ github.repository }}:${{ github.sha }}\n    cache-from: type=gha\n    cache-to: type=gha,mode=max,scope=myapp',
                },
                {
                  type: 'p',
                  text: '`type=inline` не требует отдельного хранилища: кэш едет внутри образа, но содержит только финальные слои, поэтому для multi-stage он почти бесполезен. `type=local` удобен на self-hosted runner с persistent-диском, но каталог нужно сохранять между job\'ами самостоятельно. `scope` в GHA разделяет кэши разных образов, чтобы они не вытесняли друг друга.',
                },
                {
                  type: 'note',
                  text: 'Кэш в registry — это обычный образ с тегом `:buildcache`. Его нужно чистить и учитывать в лимитах storage. Не давайте cache-тегу совпадать с релизным: `:cache` или `:buildcache` — хороший выбор, а `:latest` — плохой, потому что его могут случайно задеплоить.',
                },
              ],
            },
            {
              id: 'dk-l14-s3',
              title: 'Проверь себя: кэш в CI',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем выносить кэш сборки в registry при работе с CI?',
                options: [
                  { id: 'a', text: 'Чтобы образ был меньше' },
                  { id: 'b', text: 'Чтобы каждый CI-джоб не собирал всё заново на чистой машине' },
                  { id: 'c', text: 'Чтобы Docker Hub не блокировал' },
                  { id: 'd', text: 'Это требование BuildKit' },
                ],
                correct: ['b'],
                explanation:
                  'CI-джобы стартуют на чистых машинах. Без внешнего кэша каждый джоб собирает все слои заново — 5 минут на каждый push. Registry или GHA cache даёт готовые слои.',
              },
            },
            {
              id: 'dk-l14-s4',
              title: 'Почему кэш не всегда срабатывает',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Кэш ломается чаще, чем кажется. Классические причины: изменился порядок COPY, в Dockerfile добавили ARG перед установкой зависимостей, base image обновился. Понимание, что именно ломает кэш, экономит часы отладки.' },
                {
                  type: 'list',
                  items: [
                    'COPY . . до COPY requirements.txt — любая правка кода ломает кэш зависимостей',
                    'ARG VERSION перед RUN pip install — меняется версия → ломается кэш',
                    'FROM python:3.12 (без версии) — обновился минорный тег → кэш не совпадает',
                    'RUN apt-get update без пиннинга — каждый раз новый кэш apt',
                    'Изменение файла в .dockerignore не ломает кэш, но может ломать сборку',
                    'Порядок COPY: сначала редко меняющиеся файлы, потом часто',
                  ],
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Как правильно',
                  code: 'FROM python:3.12.5-slim   # пинить версию\n\nWORKDIR /app\n\n# 1. Сначала зависимости\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# 2. Потом код (меняется часто)\nCOPY src/ ./src/\nCOPY app.py .\n\nCMD ["python", "app.py"]',
                },
                { type: 'note', text: 'Правило: смотрите `docker buildx build --progress=plain` — BuildKit покажет, какие слои CACHED, а какие пересобираются. Это первое, что нужно делать, когда сборка «внезапно» замедлилась.' },
                {
                  type: 'p',
                  text: 'Кэш ломается по двум причинам: изменился ключ операции или кэш не удалось импортировать. Ключ включает родительский слой, точную строку инструкции и checksum входов для `COPY`/`ADD`. Поэтому `COPY . .` перед установкой зависимостей ломает кэш при любой правке кода, а `ARG` перед `RUN` — при любом изменении аргумента.',
                },
                {
                  type: 'table',
                  caption: 'Причина → как проверить',
                  head: ['Причина', 'Как заметить', 'Решение'],
                  rows: [
                    ['`COPY . .` слишком рано', 'каждый билд пересобирает зависимости', 'сначала манифесты пакетов'],
                    ['плавающий базовый тег', '`FROM python:3.12` обновился', 'пинить digest'],
                    ['`apt-get update` без пиннинга', 'слой apt всегда новый', 'фиксировать snapshot/дату'],
                    ['секрет в `ARG`', 'кэш инвалидируется при смене токена', '`--mount=type=secret`'],
                    ['кэш не импортирован', '`CACHED` не появляется', 'проверить `--cache-from` и права'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Стабильный порядок и кэш-маунт',
                  lang: 'dockerfile',
                  code: '# syntax=docker/dockerfile:1.7\nFROM python:3.12.5-slim@sha256:<digest>\nWORKDIR /app\nCOPY requirements.txt .\nRUN --mount=type=cache,target=/root/.cache/pip \\\n    pip install -r requirements.txt\nCOPY . .\nCMD ["python", "main.py"]',
                },
                {
                  type: 'p',
                  text: '`RUN --mount=type=cache` не делает слой кэшируемым — он ускоряет сам `RUN`, сохраняя скачанные пакеты между сборками. Это разные механизмы: layer cache решает, выполнять ли команду, а cache mount даёт команде быстрый локальный кэш. Для pip, npm, go mod и apt они хорошо сочетаются.',
                },
                {
                  type: 'note',
                  text: 'Диагностика начинается с `--progress=plain`: BuildKit печатает `CACHED` или причину пересборки. Если в логе видно `sha256:...` нового базового слоя, значит изменился `FROM`. Если `COPY` — смотрите `--no-trunc` и checksum файлов, а не только их имена. И проверьте, что `--cache-from` вообще был передан: без него BuildKit использует только локальный кэш, даже если `--cache-to` когда-то отработал.',
                },
              ],
            },
            {
              id: 'dk-l14-s5',
              title: 'Проверь себя: что ломает кэш',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что ломает кэш слоя с установкой зависимостей (pip install)?',
                options: [
                  { id: 'a', text: 'Изменение requirements.txt' },
                  { id: 'b', text: 'COPY . . перед pip install (код меняется — кэш ломается)' },
                  { id: 'c', text: 'Изменение файла в src/ после COPY . . (код ниже pip install)' },
                  { id: 'd', text: 'ARG VERSION перед pip install (меняется версия)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Кэш ломается, если меняются входные данные: requirements.txt (a), весь код (b — если COPY . . выше pip), ARG (d). Изменение файла ПОСЛЕ pip install (c) не ломает кэш самого pip — только слои ниже.',
              },
            },
          ],
        },
        {
          id: 'dk-l15',
          title: 'Build secrets и безопасные аргументы',
          minutes: 30,
          steps: [
            {
              id: 'dk-l15-s1',
              title: 'Почему ARG и ENV не годятся для секретов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В прошлом модуле мы говорили: секреты в ENV остаются в истории слоёв. С ARG та же проблема: `--build-arg TOKEN=xxx` попадёт в `docker history` и в кэш. Для токенов, паролей и ключей нужен специальный механизм — BuildKit secrets.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Правильно: секрет только на время RUN',
                  code: '# Синтаксис BuildKit обязателен\n# syntax=docker/dockerfile:1.7\nFROM python:3.12-slim\n\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# Секрет монтируется только в этот RUN\n# После RUN он исчезает — не остаётся ни в одном слое\nRUN --mount=type=secret,id=pypi_token \\\n    PIP_INDEX_URL=https://$(cat /run/secrets/pypi_token)@pypi.example.com/simple \\\n    pip install --no-cache-dir -r requirements-extra.txt\n\nCOPY . .\nCMD ["python", "main.py"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Передача секрета при сборке',
                  code: 'echo "$PYPI_TOKEN" > /tmp/pypi_token\ndocker buildx build \\\n  --secret id=pypi_token,src=/tmp/pypi_token \\\n  -t myapp:1.0 .\nrm /tmp/pypi_token\n\n# Или из переменной окружения:\ndocker buildx build \\\n  --secret id=pypi_token,env=PYPI_TOKEN \\\n  -t myapp:1.0 .',
                },
                {
                  type: 'list',
                  items: [
                    '--mount=type=secret,id=NAME — монтирует секрет в /run/secrets/NAME на время RUN',
                    'После RUN файл исчезает, в слое его нет',
                    'Секрет не попадает в `docker history`',
                    '--secret id=...,src=... — из файла; --secret id=...,env=... — из переменной окружения',
                    'Директива # syntax=docker/dockerfile:1.7 обязательна для --mount=type=secret',
                  ],
                },
                {
                  type: 'p',
                  text: '`ARG` и `ENV` не предназначены для секретов. `ENV` попадает в конфиг образа и виден в `docker inspect` и `/proc/1/environ`. `ARG` виден в истории слоёв, в provenance-аттестации и в кэше: если токен использовался в `RUN`, он может остаться в команде слоя. Даже multi-stage не спасает, если секрет попал в промежуточный слой, который экспортируется в кэш.',
                },
                {
                  type: 'table',
                  caption: 'Механизм и утечка',
                  head: ['Механизм', 'Где виден', 'Годится для секрета'],
                  rows: [
                    ['`ENV TOKEN=...`', '`docker inspect`, `/proc/1/environ`', 'нет'],
                    ['`ARG TOKEN` + `RUN`', '`docker history`, provenance, cache', 'нет'],
                    ['`--build-arg`', 'история и логи сборки', 'нет'],
                    ['`--mount=type=secret`', 'только внутри `RUN`', 'да'],
                    ['`--mount=type=ssh`', 'только внутри `RUN`', 'да'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Секрет, который не остаётся в слое',
                  lang: 'dockerfile',
                  code: '# syntax=docker/dockerfile:1.7\nFROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN --mount=type=secret,id=pypi_token \\\n    PIP_INDEX_URL="https://$(cat /run/secrets/pypi_token)@pypi.example.com/simple" \\\n    pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["python", "main.py"]',
                },
                {
                  type: 'code',
                  caption: 'Передача секрета',
                  lang: 'bash',
                  code: 'docker buildx build \\\n  --secret id=pypi_token,src=/run/secrets/pypi_token \\\n  -t myapp:1.0 .\n\n# или из переменной окружения\ndocker buildx build --secret id=pypi_token,env=PYPI_TOKEN -t myapp:1.0 .',
                },
                {
                  type: 'note',
                  text: 'Секрет не попадает в слой, но может попасть в лог, если команда печатает его (`set -x`, `curl -v`). BuildKit монтирует файл в `/run/secrets/<id>` только на время `RUN`; после завершения он исчезает. Проверка: `docker history --no-trunc` не должна содержать значение токена.',
                },
              ],
            },
            {
              id: 'dk-l15-s2',
              title: 'SSH-агент и git clone',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Клонирование приватного репозитория',
                  code: '# syntax=docker/dockerfile:1.7\nFROM node:26-alpine\n\n# Монтируем SSH-агент хоста — ключ не копируется в образ\nRUN apk add --no-cache openssh-client git\nRUN mkdir -p -m 0700 ~/.ssh && ssh-keyscan github.com >> ~/.ssh/known_hosts\n\nRUN --mount=type=ssh \\\n    git clone git@github.com:myorg/private-repo.git /app\n\nWORKDIR /app\nRUN npm ci\nCMD ["node", "index.js"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сборка с SSH-агента',
                  code: '# Требуется ssh-agent на хосте и загруженный ключ\neval $(ssh-agent -s)\nssh-add ~/.ssh/id_ed25519\n\ndocker buildx build --ssh default -t myapp:1.0 .',
                },
                { type: 'note', text: 'SSH-ключ не попадает в образ и не остаётся в слоях. Монтируется через SSH-агент хоста и исчезает после RUN. Это единственный безопасный способ клонировать приватные репозитории во время сборки.' },
                {
                  type: 'p',
                  text: 'Приватные git-репозитории внутри сборки — частая причина «скормить» ключ образу через `COPY id_rsa`. Правильный способ — `RUN --mount=type=ssh`: BuildKit пробрасывает Unix-сокет ssh-agent в контейнер на время команды. Ключ остаётся на хосте, в слое не появляется ни ключ, ни `known_hosts` с ним.',
                },
                {
                  type: 'code',
                  caption: 'git clone через SSH-агент',
                  lang: 'dockerfile',
                  code: '# syntax=docker/dockerfile:1.7\nFROM node:26-bookworm-slim\nRUN apt-get update \\\n && apt-get install -y --no-install-recommends openssh-client git \\\n && rm -rf /var/lib/apt/lists/*\nRUN mkdir -p -m 0700 /root/.ssh \\\n && ssh-keyscan github.com >> /root/.ssh/known_hosts\nRUN --mount=type=ssh \\\n    git clone --depth=1 git@github.com:myorg/private.git /app\nWORKDIR /app\nRUN npm ci --omit=dev\nCMD ["node", "index.js"]',
                },
                {
                  type: 'code',
                  caption: 'Сборка с агентом',
                  lang: 'bash',
                  code: 'eval "$(ssh-agent -s)"\nssh-add ~/.ssh/id_ed25519\ndocker buildx build --ssh default -t myapp:1.0 .\n\n# если сокет нестандартный\ndocker buildx build --ssh default=$SSH_AUTH_SOCK -t myapp:1.0 .\n\n# проверить, что ключ не попал в образ\ndocker history --no-trunc myapp:1.0 | grep -i ssh',
                },
                {
                  type: 'p',
                  text: '`ssh-keyscan` доверяет ключу при первом подключении (TOFU). Для воспроизводимой сборки лучше положить проверенный `known_hosts` в репозиторий или передать его как secret. В CI вместо агента часто используют deploy key с доступом только на чтение конкретного репозитория.',
                },
                {
                  type: 'note',
                  text: '`--mount=type=ssh` работает только с BuildKit и синтаксисом `# syntax=docker/dockerfile:1.7`. Если сборка идёт на старом билдере, `--ssh` будет проигнорирован или упадёт. Проверяйте `docker buildx version` и активный драйвер.',
                },
              ],
            },
            {
              id: 'dk-l15-s3',
              title: 'Проверь себя: build secrets',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему `--build-arg PASSWORD=xxx` — плохая передача секрета?',
                options: [
                  { id: 'a', text: 'BuildKit не поддерживает --build-arg' },
                  { id: 'b', text: 'Значение попадёт в docker history и в кэш слоёв' },
                  { id: 'c', text: 'Слишком медленно' },
                  { id: 'd', text: 'Пароль будет в открытом виде в терминале — только это' },
                ],
                correct: ['b'],
                explanation:
                  '--build-arg записывается в историю слоёв и в кэш, его видно через docker history <image>. Для секретов — только --mount=type=secret, который не оставляет следов.',
              },
            },
            {
              id: 'dk-l15-s4',
              title: 'Секреты в CI: build-push-action',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В GitHub Actions build-push-action@v6 поддерживает secrets и ssh из коробки. Секреты передаются из secrets CI, монтируются в RUN, не остаются в образе.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'build-push-action с секретом',
                  code: '- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2\n    secrets: |\n      pypi_token=${{ secrets.PYPI_TOKEN }}\n      npm_token=${{ secrets.NPM_TOKEN }}\n    ssh: |\n      default=${{ secrets.SSH_PRIVATE_KEY }}',
                },
                {
                  type: 'list',
                  items: [
                    'secrets: — список пар id=value через перевод строки',
                    'ssh: — SSH-ключ для --mount=type=ssh',
                    'Секреты не попадают в docker history',
                    'Секреты не попадают в layer cache (важно: кэш не «запомнит» секрет)',
                    'В Dockerfile — `--mount=type=secret,id=pypi_token`',
                  ],
                },
                { type: 'note', text: 'Старый антипаттерн: `--build-arg GITHUB_TOKEN=${{ secrets.GITHUB_TOKEN }}`. Токен попадёт в образ (виден через docker history). Правильно — build secrets через `secrets:` в build-push-action.' },
                {
                  type: 'p',
                  text: 'В GitHub Actions `docker/build-push-action` умеет передавать секреты и SSH напрямую. Вход `secrets` принимает пары `id=value`, `secret-files` — пути к файлам, `ssh` — ключи для `--mount=type=ssh`. Значения берутся из `${{ secrets.* }}` и не попадают в итоговый образ, если Dockerfile использует их только через mount.',
                },
                {
                  type: 'code',
                  caption: 'Секреты и SSH в build-push-action',
                  lang: 'yaml',
                  code: '- uses: docker/build-push-action@v6\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2\n    secrets: |\n      pypi_token=${{ secrets.PYPI_TOKEN }}\n      npm_token=${{ secrets.NPM_TOKEN }}\n    secret-files: |\n      netrc=./netrc\n    ssh: |\n      default=${{ secrets.SSH_PRIVATE_KEY }}',
                },
                {
                  type: 'p',
                  text: '`secrets` передаёт значение через переменную, `secret-files` — через файл. В Dockerfile им соответствуют `--mount=type=secret,id=...` и тот же `/run/secrets/<id>`. Не путайте с `build-args`: аргументы видны в истории и provenance, а секреты — нет (при правильном использовании).',
                },
                {
                  type: 'code',
                  caption: 'Проверка, что секрет не утёк',
                  lang: 'yaml',
                  code: '- name: Inspect image config\n  run: |\n    docker inspect ghcr.io/${{ github.repository }}:${{ github.sha }} \\\n      --format \'{{json .Config.Env}}\' | grep -i token && exit 1 || true',
                },
                {
                  type: 'note',
                  text: 'Секреты могут утечь в логи сборки: `--progress=plain` печатает команды, а `set -x` — аргументы. В CI не включайте подробный прогресс для релизных сборок и не передавайте секреты в `RUN echo`. Маскирование GitHub скрывает точное значение, но не его части.',
                },
              ],
            },
            {
              id: 'dk-l15-s5',
              title: 'Проверь себя: проверка',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие методы передачи секретов в сборку безопасны (не оставляют следов в образе)?',
                options: [
                  { id: 'a', text: '--mount=type=secret с --secret id=...,env=...' },
                  { id: 'b', text: '--mount=type=ssh для git clone приватного репо' },
                  { id: 'c', text: '--build-arg TOKEN=xxx' },
                  { id: 'd', text: 'ENV TOKEN=xxx в Dockerfile' },
                ],
                correct: ['a', 'b'],
                explanation:
                  'Только --mount=type=secret и --mount=type=ssh не оставляют следов. --build-arg и ENV — оба записываются в docker history и видны через `docker history <image>`.',
              },
            },
          ],
        },
        {
          id: 'dk-l16',
          title: 'Multi-arch: один образ на все архитектуры',
          minutes: 30,
          steps: [
            {
              id: 'dk-l16-s1',
              title: 'Зачем multi-arch',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Образ, собранный на Intel/AMD (amd64), не запустится на Apple Silicon (arm64) и на Raspberry Pi (arm64/armv7) — и наоборот. Multi-arch образ содержит несколько вариантов под одной «крышей» (manifest list), и Docker сам выбирает нужный.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Сборка под две архитектуры',
                  code: 'docker buildx build \\\n  --platform linux/amd64,linux/arm64 \\\n  -t myuser/myapp:1.4.2 \\\n  --push \\\n  .\n\n# Теперь на любом устройстве:\ndocker pull myuser/myapp:1.4.2\n# Docker сам выберет amd64 или arm64',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка manifest list',
                  code: 'docker manifest inspect myuser/myapp:1.4.2\n\n# Вывод покажет два манифеста:\n#   linux/amd64\n#   linux/arm64',
                },
                { type: 'note', text: 'Для multi-arch нужен buildx с драйвером docker-container (не docker). На Apple Silicon/Windows — эмуляция через QEMU замедляет arm64-сборку в 2–5 раз. В CI — отдельный arm-раннер (GitHub: ubuntu-latest-arm, но это платно) или cross-compile.' },
                {
                  type: 'p',
                  text: 'Multi-arch образ — это OCI image index (manifest list): один тег указывает на несколько манифестов, по одному на платформу. Платформа задаётся tuple `os/arch/variant`, например `linux/amd64`, `linux/arm64/v8`, `linux/arm/v7`. При `docker pull` клиент определяет свою платформу, выбирает подходящий манифест и тянет только его слои.',
                },
                {
                  type: 'table',
                  caption: 'Платформы и типичные устройства',
                  head: ['Платформа', 'Где встречается', 'Нюанс'],
                  rows: [
                    ['`linux/amd64`', 'серверы, CI, большинство ноутбуков', 'базовая для прода'],
                    ['`linux/arm64`', 'Apple Silicon, Graviton, Raspberry Pi 4+', 'часто требует отдельной сборки'],
                    ['`linux/arm/v7`', 'старые Raspberry Pi', 'редко поддерживается базовыми образами'],
                    ['`windows/amd64`', 'Windows-контейнеры', 'другая ОС, несовместимо с linux-слоями'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Собрать и посмотреть индекс',
                  lang: 'bash',
                  code: 'docker buildx build \\\n  --platform linux/amd64,linux/arm64 \\\n  -t ghcr.io/myorg/myapp:1.4.2 --push .\n\ndocker buildx imagetools inspect ghcr.io/myorg/myapp:1.4.2\ndocker manifest inspect ghcr.io/myorg/myapp:1.4.2 | jq \'.manifests[].platform\'',
                },
                {
                  type: 'p',
                  text: 'Multi-arch нужен, если образ потребляют разные машины: разработчики на Apple Silicon, прод на amd64, edge на arm64. Если все потребители на одной архитектуре, multi-arch — лишняя сложность и время сборки. Но если вы публикуете публичный образ, отсутствие arm64 давно считается плохим тоном.',
                },
                {
                  type: 'note',
                  text: 'Тег `latest` в multi-arch — это индекс, а не манифест. Некоторые старые инструменты (в том числе сканеры и admission controller\'ы) не умеют его разворачивать. Проверяйте, что ваш registry и инструменты поддерживают OCI index, прежде чем строить на нём релизный процесс.',
                },
              ],
            },
            {
              id: 'dk-l16-s2',
              title: 'Dockerfile для multi-arch',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Если базовый образ и бинарники уже multi-arch (Python, Node, Go — скомпилировать под целевую архитектуру), Dockerfile переписывать не нужно. Проблемы начинаются, если внутри вы ставите системные пакеты с предкомпилированными бинарниками.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Multi-arch Go — правильный подход',
                  code: 'FROM --platform=$BUILDPLATFORM golang:1.27 AS build\nARG TARGETOS TARGETARCH\nWORKDIR /src\nCOPY go.* ./\nRUN go mod download\nCOPY . .\n\n# Кросс-компиляция под целевую платформу\nRUN GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/app ./cmd/server\n\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /out/app /app\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'list',
                  items: [
                    'FROM --platform=$BUILDPLATFORM — собираем на родной архитектуре сборщика',
                    'ARG TARGETOS TARGETARCH — куда собирать, задаётся buildx автоматически',
                    'GOOS=$TARGETOS GOARCH=$TARGETARCH — кросс-компиляция вместо эмуляции',
                    'Для Python и Node такой трюк не сработает — там нужна эмуляция через QEMU или кросс-базовый образ',
                  ],
                },
                { type: 'note', text: 'Кросс-компиляция (Go, Rust, C++ с готовым toolchain) — быстрая. Эмуляция через QEMU (Python, Node с pip/npm install) — медленная, но универсальная. Для Python-образов multi-arch в CI — 10–20 минут на arm64.' },
                {
                  type: 'p',
                  text: 'BuildKit автоматически передаёт в сборку аргументы `TARGETPLATFORM`, `TARGETOS`, `TARGETARCH`, `TARGETVARIANT` и `BUILDPLATFORM`. Их нужно явно объявить через `ARG`, чтобы использовать в `RUN`. `FROM --platform=$BUILDPLATFORM` заставляет стадию сборки работать на архитектуре билдера, а не целевой — это включает кросс-компиляцию вместо эмуляции.',
                },
                {
                  type: 'code',
                  caption: 'Go: кросс-компиляция без QEMU',
                  lang: 'dockerfile',
                  code: 'FROM --platform=$BUILDPLATFORM golang:1.27 AS build\nARG TARGETOS TARGETARCH\nWORKDIR /src\nCOPY go.* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH \\\n    go build -trimpath -ldflags="-s -w" -o /out/app ./cmd/server\n\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/app /app\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'p',
                  text: 'Для Python и Node трюк с кросс-компиляцией не работает: интерпретатор и нативные модули должны быть собраны под целевую архитектуру. Здесь либо эмуляция QEMU, либо отдельный arm64-раннер. Если проект использует `node-gyp`, `cryptography` или `numpy` с колёсами под конкретную платформу, проверяйте сборку на реальной arm64-машине, а не только под QEMU.',
                },
                {
                  type: 'code',
                  caption: 'Проверить платформу внутри сборки',
                  lang: 'bash',
                  code: 'docker buildx build \\\n  --platform linux/arm64 \\\n  --build-arg BUILDKIT_INLINE_CACHE=1 \\\n  -t myapp:arm64 --load .\n\ndocker run --rm --platform linux/arm64 myapp:arm64 uname -m\n# aarch64',
                },
                {
                  type: 'note',
                  text: '`--platform` можно ставить не только на `build`, но и на отдельные стадии (`FROM --platform=...`). Если базовый образ не имеет нужной платформы, сборка упадёт с `no match for platform in manifest` — это не ошибка Dockerfile, а отсутствие multi-arch у базы.',
                },
              ],
            },
            {
              id: 'dk-l16-s3',
              title: 'Проверь себя: multi-arch',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что нужно для сборки multi-arch образа?',
                options: [
                  { id: 'a', text: 'Buildx с драйвером docker-container' },
                  { id: 'b', text: 'Флаг --platform linux/amd64,linux/arm64' },
                  { id: 'c', text: 'Два разных Dockerfile для каждой архитектуры' },
                  { id: 'd', text: 'QEMU или кросс-компиляция для целевой архитектуры' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Buildx + --platform + QEMU/кросс-компиляция. Один Dockerfile — это и есть смысл multi-arch: одинаковый рецепт, разные бинарники под капотом. Два разных Dockerfile — антипаттерн.',
              },
            },
            {
              id: 'dk-l16-s4',
              title: 'QEMU и скорость сборки',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'На amd64-машине собрать arm64-образ можно только через эмуляцию QEMU. Это работает, но медленно: в 2–5 раз медленнее нативной сборки. Особенно больно для Python/Node, где много RUN-шагов.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'setup-qemu в GitHub Actions',
                  code: '- uses: docker/setup-qemu-action@v3    # регистрирует QEMU binfmt\n- uses: docker/setup-buildx-action@v3\n\n- uses: docker/build-push-action@v6\n  with:\n    platforms: linux/amd64,linux/arm64\n    push: true\n    tags: ghcr.io/myorg/myapp:1.4.2',
                },
                {
                  type: 'list',
                  items: [
                    'QEMU — эмулятор, регистрируется через binfmt_misc',
                    'setup-qemu-action ставит QEMU автоматически',
                    'Эмуляция замедляет сборку в 2–5 раз',
                    'Альтернативы: self-hosted arm-раннер (быстро), кросс-компиляция Go/Rust (очень быстро)',
                    'Для Python/Node — QEMU неизбежен, если нет arm-раннера',
                  ],
                },
                { type: 'note', text: 'Совет: если multi-arch нужен только для Apple Silicon разработчиков, но прод — amd64, соберите amd64-образ и запускайте его на Mac через Rosetta (Docker Desktop). Это дешевле, чем QEMU-сборка на каждый push.' },
                {
                  type: 'p',
                  text: 'Чтобы запускать arm64-бинарники на amd64-хосте, ядро регистрирует обработчик `binfmt_misc`, который передаёт файл эмулятору QEMU user-mode. В Docker это делается контейнером `tonistiigi/binfmt` с флагом `--privileged`, а в GitHub Actions — `docker/setup-qemu-action`. После регистрации `docker run --platform linux/arm64` работает, но каждый syscall проходит через эмуляцию.',
                },
                {
                  type: 'code',
                  caption: 'Установить эмуляцию',
                  lang: 'bash',
                  code: '# на Linux-хосте\ndocker run --privileged --rm tonistiigi/binfmt --install arm64,arm\n\n# проверить\nls /proc/sys/fs/binfmt_misc/\ndocker run --rm --platform linux/arm64 alpine uname -m\n\n# в GitHub Actions\n# - uses: docker/setup-qemu-action@v3',
                },
                {
                  type: 'table',
                  caption: 'Способы получить arm64-образ',
                  head: ['Способ', 'Скорость', 'Когда'],
                  rows: [
                    ['QEMU-эмуляция', '2–10× медленнее', 'редкие сборки, прототипы'],
                    ['native arm64 runner', 'нативно', 'регулярный CI, много сборок'],
                    ['кросс-компиляция', 'почти нативно', 'Go, Rust, C++ с toolchain'],
                    ['сборка на dev-машине', 'нативно', 'локальные эксперименты'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Эмуляция особенно болезненна на `RUN npm ci`, `pip install` и компиляции: меняется не только CPU, но и поведение некоторых инструкций. Иногда сборка под QEMU падает там, где нативная работает, — это не «Docker сломался», а несовместимость эмулятора. Для релизных multi-arch сборок лучше держать отдельный arm64-раннер.',
                },
                {
                  type: 'note',
                  text: 'QEMU не нужен, если вы собираете только под свою платформу. И не включайте `--privileged` для QEMU в продакшн-контейнере: это отдельный служебный шаг на хосте или в CI, а не часть runtime-образа.',
                },
              ],
            },
            {
              id: 'dk-l16-s5',
              title: 'Проверь себя: QEMU',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему multi-arch сборка с QEMU медленная?',
                options: [
                  { id: 'a', text: 'QEMU использует интерпретацию, а не нативное выполнение — каждый байткод эмулируется' },
                  { id: 'b', text: 'QEMU сжимает образ' },
                  { id: 'c', text: 'Docker не поддерживает QEMU' },
                  { id: 'd', text: 'QEMU работает только на Windows' },
                ],
                correct: ['a'],
                explanation:
                  'QEMU — эмулятор: он интерпретирует arm64-инструкции на amd64-хосте, а не выполняет их нативно. Отсюда замедление в 2–5 раз. Кросс-компиляция (Go, Rust) — обходит это и работает нативно.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'dk-m6',
      title: 'Безопасность образов',
      lessons: [
        {
          id: 'dk-l17',
          title: 'Сканирование уязвимостей: Trivy, Docker Scout',
          minutes: 30,
          steps: [
            {
              id: 'dk-l17-s1',
              title: 'Зачем сканировать',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Любой базовый образ содержит десятки пакетов: openssl, libc, glibc, curl. В них регулярно находят CVE (уязвимости). Сканирование показывает, что именно в вашем образе уязвимо и насколько критично. Это первый шаг supply-chain security.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Trivy: быстрый старт',
                  code: '# Сканирование образа\ntrivy image nginx:1.27\n\n# Только критичные и high\ntrivy image --severity HIGH,CRITICAL myapp:1.4.2\n\n# Выход с ошибкой при найденных уязвимостях (для CI)\ntrivy image --exit-code 1 --severity HIGH,CRITICAL myapp:1.4.2\n\n# JSON-отчёт для парсинга\ntrivy image -f json -o report.json myapp:1.4.2',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Docker Scout (встроен в Docker Desktop)',
                  code: '# Быстрый обзор\ndocker scout quickview myapp:1.4.2\n\n# Подробный отчёт по CVE\ndocker scout cves myapp:1.4.2\n\n# Рекомендации по обновлению базового образа\ndocker scout recommendations myapp:1.4.2',
                },
                {
                  type: 'list',
                  items: [
                    'Trivy (Aqua Security) — open-source, быстрый, поддержка всех языков и ОС',
                    'Docker Scout — встроен в Docker Desktop, красивый UI, интеграция с Hub',
                    'Grype (Anchore) — альтернатива Trivy, тоже open-source',
                    'Snyk Container — коммерческий, глубокий анализ, интеграции',
                    'GitHub Dependabot — обновляет зависимости, но не сканирует готовые образы',
                  ],
                },
                {
                  type: 'p',
                  text: 'Сканирование — это сопоставление содержимого образа с базой уязвимостей. Сканер видит два уровня: пакеты ОС (dpkg/apk/rpm) и зависимости приложения (lock-файлы, `site-packages`, `node_modules`, jar). Если lock-файла нет, часть зависимостей может остаться невидимой, поэтому SBOM и сканирование тесно связаны.',
                },
                {
                  type: 'p',
                  text: 'Сканировать нужно на трёх рубежах: при сборке (не попал ли CVE в новый слой), в registry (что реально лежит и будет задеплоено) и периодически (в старых образах появляются новые CVE, даже если код не менялся). Первые два ловят момент, третий — дрейф базы уязвимостей.',
                },
                {
                  type: 'table',
                  caption: 'Что и чем сканировать',
                  head: ['Объект', 'Инструмент', 'Команда'],
                  rows: [
                    ['Локальный образ', 'Trivy', '`trivy image myapp:1.0`'],
                    ['Образ в registry', 'Trivy/Scout', '`trivy image ghcr.io/...@sha256:...`'],
                    ['Файловая система', 'Trivy', '`trivy fs .`'],
                    ['SBOM', 'Trivy/Grype', '`trivy sbom sbom.json`'],
                    ['IaC/манифесты', 'Trivy/Checkov', '`trivy config .`'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Базовый пайплайн',
                  lang: 'bash',
                  code: 'trivy image --download-db-only\ntrivy image --scanners vuln,secret,misconfig --severity HIGH,CRITICAL myapp:1.0\ntrivy image -f json -o report.json myapp:1.0\n\n# то же для образа из registry по digest\ntrivy image ghcr.io/myorg/myapp@sha256:... --exit-code 1',
                },
                {
                  type: 'note',
                  text: 'Сканирование не заменяет обновление базового образа. Если в базе 200 CVE, а вы добавили один пакет, сканер покажет 201 — и это не значит, что проблема в вашем пакете. Смотрите на `Fixed Version` и на то, какие слои добавляете вы. В закрытом контуре базу CVE обновляют вручную или из внутреннего зеркала — иначе сканер будет показывать устаревшую картину.',
                },
              ],
            },
            {
              id: 'dk-l17-s2',
              title: 'Что с уязвимостями делать',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Найти CVE — полдела. Реальная проблема — их количество. В образе на 500 МБ может быть 200+ CVE, и 90% из них — в пакетах, которые вы не используете. Задача не «устранить всё», а приоритизировать.' },
                {
                  type: 'table',
                  caption: 'Приоритизация',
                  head: ['Severity', 'Действие', 'Срок'],
                  rows: [
                    ['Critical', 'Чинить или обосновать, почему нельзя', 'Немедленно / блокер релиза'],
                    ['High', 'Чинить в текущем спринте', '1–2 недели'],
                    ['Medium', 'Плановое обновление', 'Месяц'],
                    ['Low', 'Игнорировать или обновить с базовым образом', 'Когда удобно'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Три способа уменьшить количество CVE',
                  code: '1. Меньше образ = меньше пакетов = меньше CVE\n   alpine, slim, distroless вместо полных образов\n\n2. Свежий базовый образ\n   nginx:1.27-alpine вместо nginx:1.19-alpine\n   (в старых версиях накапливаются CVE)\n\n3. Multi-stage + минимальный runtime\n   сборка в тяжёлом образе, копирование артефакта в лёгкий\n   → компиляторы, pip, npm остаются в build-стадии',
                },
                { type: 'note', text: 'CVE в пакетах, которые не используются в вашем приложении (например, git в базовом образе, если вы не делаете git-операции) — формально уязвимость, но фактически не эксплуатируется. Trivy показывает их все — фильтруйте по реальному использованию.' },
                {
                  type: 'p',
                  text: 'После сканирования нужен не список CVE, а решение по каждой группе. Приоритет складывается из severity, наличия фикса, эксплуатируемости (EPSS/KEV) и реального использования пакета. CVE в `git`, который удалён в multi-stage, и CVE в `openssl`, через который ходит весь трафик, — разные риски, даже если severity одинаковая.',
                },
                {
                  type: 'table',
                  caption: 'SLA и действия',
                  head: ['Класс', 'Срок', 'Действие'],
                  rows: [
                    ['Critical + fix + используется', '24–72 часа', 'обновить базу/пакет, пересобрать'],
                    ['High + fix', '1–2 недели', 'плановое обновление'],
                    ['High без fix', 'месяц', 'компенсация: WAF, ограничение сети, мониторинг'],
                    ['Medium/Low', 'квартал', 'в бэклог, обновить с базой'],
                    ['не используется', 'по возможности', 'удалить пакет или принять риск'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Снизить шум и оставить фикс',
                  lang: 'bash',
                  code: 'trivy image --ignore-unfixed --severity HIGH,CRITICAL myapp:1.0\ntrivy image --format table --scanners vuln myapp:1.0 | head -40\n\n# обновить только базу\nFROM python:3.12.8-slim@sha256:<new-digest>\n# ... и пересобрать',
                },
                {
                  type: 'p',
                  text: 'Самый эффективный способ уменьшить число CVE — уменьшить образ. Переход с полного Debian на slim, удаление компиляторов и dev-зависимостей из финала, distroless для Go обычно сокращают отчёт в разы. Это не «заметание под ковёр», а реальное сокращение поверхности атаки.',
                },
                {
                  type: 'note',
                  text: 'Не отключайте сканирование, если отчёт большой. Настройте гейт на `HIGH,CRITICAL` с фиксом, а остальное складывайте в отчёт с владельцем и датой пересмотра. Метрика — не «ноль CVE», а время от обнаружения до исправления (MTTR). Для приоритизации полезны EPSS (вероятность эксплуатации) и список CISA KEV: CVE, которую уже используют в атаках, важнее сотни теоретических.',
                },
              ],
            },
            {
              id: 'dk-l17-s3',
              title: 'Проверь себя: приоритизация',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой практический шаг уменьшит количество CVE в образе сильнее всего?',
                options: [
                  { id: 'a', text: 'Игнорировать все low-severity' },
                  { id: 'b', text: 'Перейти на минимальный базовый образ (alpine/distroless) и multi-stage' },
                  { id: 'c', text: 'Сканировать чаще' },
                  { id: 'd', text: 'Использовать другой scanner' },
                ],
                correct: ['b'],
                explanation:
                  'Меньше пакетов = меньше CVE. Alpine (5 МБ, ~20 пакетов) vs ubuntu (77 МБ, ~200 пакетов) — разница в разы. Multi-stage убирает компиляторы и dev-зависимости из финального образа.',
              },
            },
            {
              id: 'dk-l17-s4',
              title: 'Триаж CVE: что делать с отчётом',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Trivy выдаёт 200 строк — что с ними делать? Не надо «чинить все». Нужен процесс триажа: разделить CVE на «реально опасно» и «шум».' },
                {
                  type: 'list',
                  items: [
                    'Критичные (Critical/High) — приоритет 1, чинить или обосновать',
                    'CVE в неиспользуемых пакетах — в тикет с низким приоритетом',
                    'CVE без фикса (unfixed) — не чинится, но и не эксплуатируется (нет патча)',
                    'CVE с фиксом в новом базовом образе — обновить базовый образ',
                    'Используйте .trivyignore для обоснованных исключений (с комментарием!)',
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: '.trivyignore',
                  code: '# CVE-2023-12345 — в git, который не используется в runtime\n# Обоснование: git удаляется в multi-stage build, в финальный образ не попадает\nCVE-2023-12345\n\n# CVE-2024-54321 — low severity, нет фикса, не эксплуатируется\nCVE-2024-54321',
                },
                { type: 'note', text: 'Правило: .trivyignore без комментария — зло. Через полгода никто не вспомнит, почему CVE в игноре. Комментарий объясняет решение и срок пересмотра. На собеседовании senior DevOps спросят «как триажите CVE?» — это ответ.' },
                {
                  type: 'p',
                  text: 'Триаж — это процесс, а не фильтр. Сначала дедупликация: одна CVE может встречаться в нескольких пакетах и слоях. Затем проверка `Fixed Version`: если фикса нет, обновление не поможет. Потом проверка использования: вызывается ли уязвимый код, доступен ли он из сети. И только затем — решение: исправить, компенсировать или принять риск с обоснованием.',
                },
                {
                  type: 'code',
                  caption: '.trivyignore с обоснованием',
                  lang: 'text',
                  code: '# CVE-2024-12345 — git в базовом образе, удаляется multi-stage,\n# в финальный runtime не попадает. Пересмотр: 2026-03-01.\nCVE-2024-12345\n\n# CVE-2024-54321 — уязвим только парсер XML,\n# приложение XML не принимает. Компенсация: WAF-правило 881.\nCVE-2024-54321',
                },
                {
                  type: 'table',
                  caption: 'Матрица решения',
                  head: ['Есть фикс?', 'Код используется?', 'Решение'],
                  rows: [
                    ['да', 'да', 'обновить и пересобрать'],
                    ['да', 'нет', 'обновить с базой или принять'],
                    ['нет', 'да', 'компенсация + мониторинг + тикет'],
                    ['нет', 'нет', 'принять с обоснованием'],
                  ],
                },
                {
                  type: 'p',
                  text: 'VEX (Vulnerability Exploitability eXchange) — формальный способ заявить «эта CVE к нашему продукту не применима» с указанием причины. OpenVEX-документ можно передать в `trivy --vex`, и сканер учтёт статус. Это лучше, чем безликий `.trivyignore`: у решения появляется автор, причина и срок.',
                },
                {
                  type: 'note',
                  text: 'Правило: каждая строка в ignore-файле имеет комментарий, владельца и дату пересмотра. Если CVE «принята», она должна быть в тикете с компенсирующей мерой. Через полгода никто не вспомнит, почему она там, — и это станет техническим долгом безопасности.',
                },
              ],
            },
            {
              id: 'dk-l17-s5',
              title: 'Проверь себя: триаж',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие практики правильного триажа CVE?',
                options: [
                  { id: 'a', text: 'Critical/High — блокер релиза или обоснование' },
                  { id: 'b', text: 'Игнорировать все CVE без разбора — «все равно их много»' },
                  { id: 'c', text: '.trivyignore только с комментарием и обоснованием' },
                  { id: 'd', text: 'Обновлять базовый образ, если для CVE есть фикс' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Critical/High — блокер (a). Игнор только с обоснованием (c). Обновление базового образа для фиксов (d). «Игнорировать всё» (b) — гарантированный инцидент: очередной Log4Shell пройдёт мимо.',
              },
            },
          ],
        },
        {
          id: 'dk-l18',
          title: 'SBOM и подпись образов',
          minutes: 30,
          steps: [
            {
              id: 'dk-l18-s1',
              title: 'SBOM: что внутри образа',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'SBOM (Software Bill of Materials) — «состав» образа: все пакеты и их версии. Нужен для аудита, безопасности и compliance: «а есть ли у нас log4j 2.14?», «какие версии библиотек в проде?». Отвечать на такие вопросы без SBOM — дни, с SBOM — секунды.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Генерация SBOM через Trivy',
                  code: '# CycloneDX (стандарт OWASP)\ntrivy image -f cyclonedx -o sbom.cdx.json myapp:1.4.2\n\n# SPDX (стандарт Linux Foundation)\ntrivy image -f spdx-json -o sbom.spdx.json myapp:1.4.2\n\n# Присоединить SBOM к образу в registry (Trivy + cosign)\ntrivy image -f cyclonedx -o sbom.cdx.json myapp:1.4.2\ncosign attach sbom --sbom sbom.cdx.json myapp:1.4.2',
                },
                {
                  type: 'list',
                  items: [
                    'CycloneDX (OWASP) — популярный, компактный JSON',
                    'SPDX (Linux Foundation) — старше, более формальный',
                    'Syft (Anchore) — альтернативный генератор SBOM',
                    'SBOM прикрепляется к образу в registry (cosign attach)',
                    'При сборке — публикуйте SBOM как артефакт: для аудита',
                  ],
                },
                {
                  type: 'p',
                  text: 'SBOM — это машиночитаемая опись содержимого: пакеты, версии, лицензии, хеши файлов. Она отвечает на вопрос «что внутри», не запуская контейнер. Форматы: SPDX (Linux Foundation) и CycloneDX (OWASP); оба поддерживаются Trivy, Syft, BuildKit. SBOM — не отчёт об уязвимостях — это вход для сканера и аудита.',
                },
                {
                  type: 'code',
                  caption: 'Сгенерировать SBOM',
                  lang: 'bash',
                  code: '# Trivy в CycloneDX\ntrivy image -f cyclonedx -o sbom.cdx.json myapp:1.0\ntrivy image -f spdx-json -o sbom.spdx.json myapp:1.0\n\n# Syft\ndocker save myapp:1.0 -o image.tar\nsyft docker-archive:image.tar -o cyclonedx-json=sbom.json\n\n# сканировать уже готовый SBOM\ntrivy sbom sbom.cdx.json',
                },
                {
                  type: 'p',
                  text: 'BuildKit умеет встраивать SBOM в OCI-аттестации: `docker buildx build --sbom=true` создаёт attestation-манифест, связанный с образом. Это удобнее отдельного файла: SBOM едет вместе с digest\'ом и не теряется при копировании между registry. Посмотреть его можно через `docker buildx imagetools inspect --raw`.',
                },
                {
                  type: 'table',
                  caption: 'Форматы и применение',
                  head: ['Формат', 'Сильные стороны', 'Где использовать'],
                  rows: [
                    ['SPDX', 'стандарт, лицензии, аудит', 'compliance, юридические проверки'],
                    ['CycloneDX', 'компактный, богатый ecosystem', 'CI, сканеры, VEX'],
                    ['встроенный attestation', 'привязан к digest', 'supply-chain, registry'],
                  ],
                },
                {
                  type: 'note',
                  text: 'SBOM нужно хранить и версионировать вместе с образом: через год тег перезапишется, а вопрос «что было в 1.4.2» останется. Прикрепляйте его к digest в registry или складывайте в artifact store с тем же именем, что и digest.',
                },
              ],
            },
            {
              id: 'dk-l18-s2',
              title: 'Подпись через cosign',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Подпись образа гарантирует, что образ собран именно вами и не был подменён. При деплое проверяется подпись — если не совпала, деплой блокируется. Это защита от supply-chain атак: злоумышленник не сможет подменить образ в registry.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Cosign: подпись и проверка',
                  code: '# Генерация ключевой пары\ncosign generate-key-pair\n# Создаст cosign.key (приватный, хранить в secrets) и cosign.pub (публичный)\n\n# Подпись образа\ncosign sign --key cosign.key ghcr.io/myorg/myapp:1.4.2\n\n# Проверка подписи (например, в admission controller K8s)\ncosign verify --key cosign.pub ghcr.io/myorg/myapp:1.4.2',
                },
                { type: 'note', text: 'Cosign — часть проекта Sigstore (Linux Foundation). Для open-source проектов можно использовать «keyless» подпись через OIDC (без хранения ключей). Для приватных — key-based проще. На собеседовании по DevSecOps это спросят.' },
                {
                  type: 'p',
                  text: 'Cosign подписывает digest образа и кладёт подпись в registry как OCI-артефакт рядом с образом. Проверяющий получает подпись, проверяет её публичным ключом и убеждается, что digest совпадает. Подпись тега бессмысленна: тег — указатель, а digest — неизменяемый объект. Поэтому `cosign sign` всегда работает с digest\'ом, даже если вы передали тег.',
                },
                {
                  type: 'code',
                  caption: 'Ключевая подпись и проверка',
                  lang: 'bash',
                  code: 'cosign generate-key-pair\n# cosign.key — приватный, cosign.pub — публичный\n\ncosign sign --key cosign.key ghcr.io/myorg/myapp@sha256:...\ncosign verify --key cosign.pub ghcr.io/myorg/myapp@sha256:...\n\n# посмотреть, какие подписи есть\ncosign triangulate ghcr.io/myorg/myapp@sha256:...',
                },
                {
                  type: 'p',
                  text: 'Приватный ключ — такой же секрет, как пароль. В CI его хранят в secrets и передают через `COSIGN_PASSWORD`/файл, а не в аргументах командной строки. Для команд удобнее keyless-режим: там ключа нет вообще. Но key-based остаётся нужен для offline-проверок и registry, не поддерживающих OIDC.',
                },
                {
                  type: 'code',
                  caption: 'Проверка перед деплоем',
                  lang: 'bash',
                  code: '# в CI или admission-контроллере проверяем именно digest\ncosign verify \\\n  --key cosign.pub \\\n  ghcr.io/myorg/myapp@sha256:...\n\n# в Kyverno/Connaisseur это же правило оформляется как политика:\n# образ без валидной подписи не допускается в namespace',
                },
                {
                  type: 'note',
                  text: 'Сама по себе подпись ничего не запрещает: нужно, чтобы деплой проверял её. Без admission controller\'а (Kyverno, Connaisseur, Sigstore Policy Controller) подпись — это только аудит. Начните с проверки в CI/CD, затем переносите её в кластер.',
                },
              ],
            },
            {
              id: 'dk-l18-s3',
              title: 'Проверь себя: SBOM',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое SBOM?',
                options: [
                  { id: 'a', text: 'Инструмент для подписи образов' },
                  { id: 'b', text: '«Состав» образа: все пакеты и их версии в JSON-формате' },
                  { id: 'c', text: 'Тип Dockerfile' },
                  { id: 'd', text: 'Сканер уязвимостей' },
                ],
                correct: ['b'],
                explanation:
                  'SBOM (Software Bill of Materials) — «накладная» на образ: полный список пакетов с версиями. Нужен для аудита («есть ли log4j 2.14?») и compliance. Не сканер (это Trivy/Grype) и не подпись (это cosign).',
              },
            },
            {
              id: 'dk-l18-s4',
              title: 'Keyless-подпись и SLSA',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Key-based cosign требует хранить приватный ключ. Keyless — новее и безопаснее: подпись через OIDC GitHub Actions, сертификат от Fulcio, лог в Rekor. Никаких ключей — нечего красть.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Keyless cosign в GitHub Actions',
                  code: 'permissions:\n  id-token: write      # OIDC для keyless\n  packages: write\n  contents: read\n\nsteps:\n  - uses: sigstore/cosign-installer@v3\n  - run: |\n      cosign sign --yes ghcr.io/${{ github.repository }}:${{ github.sha }}\n    # Ключ не нужен — cosign берёт OIDC-токен GitHub',
                },
                {
                  type: 'table',
                  caption: 'Key-based vs keyless',
                  head: ['Параметр', 'Key-based', 'Keyless (OIDC)'],
                  rows: [
                    ['Хранение ключа', 'Нужно (cosign.key в secrets)', 'Нет'],
                    ['Утечка ключа', 'Возможна', 'Невозможна (ключа нет)'],
                    ['Проверка', 'cosign verify --key cosign.pub', 'cosign verify --certificate-identity ... --certificate-oidc-issuer ...'],
                    ['Когда', 'Приватные registry, offline', 'GitHub Actions, GitLab CI, OIDC-провайдеры'],
                  ],
                },
                { type: 'note', text: 'SLSA (Supply-chain Levels for Software Artifacts) — уровни гарантий (1–4): 1 — есть provenance, 2 — защищённый раннер, 3 — provenance нельзя подделать, 4 — reproducible builds. Начинайте с 1–2. В 2025 build-push-action умеет `provenance: true` — это SLSA level 2 из коробки.' },
                {
                  type: 'p',
                  text: 'Keyless-подпись убирает главный риск ключевых схем — хранение приватного ключа. В GitHub Actions cosign получает OIDC-токен, выпускает короткоживущий сертификат в Fulcio, фиксирует подпись в прозрачном логе Rekor и прикладывает сертификат к образу. Проверка идёт не по ключу, а по identity: «этот образ подписан workflow такого-то репозитория».',
                },
                {
                  type: 'code',
                  caption: 'Keyless в GitHub Actions',
                  lang: 'yaml',
                  code: 'permissions:\n  contents: read\n  packages: write\n  id-token: write\n\nsteps:\n  - uses: sigstore/cosign-installer@v3\n  - run: |\n      cosign sign --yes ghcr.io/${{ github.repository }}@${{ steps.build.outputs.digest }}\n  - run: |\n      cosign verify \\\n        --certificate-identity-regexp "https://github.com/${{ github.repository }}/.*" \\\n        --certificate-oidc-issuer https://token.actions.githubusercontent.com \\\n        ghcr.io/${{ github.repository }}@${{ steps.build.outputs.digest }}',
                },
                {
                  type: 'p',
                  text: 'SLSA (Supply-chain Levels for Software Artifacts) описывает уровни гарантий происхождения. BuildKit умеет генерировать provenance-аттестацию: кто собрал, из какого коммита, с какими аргументами и базовым образом. `--provenance=mode=max` добавляет больше деталей; `cosign verify-attestation --type slsaprovenance` проверяет её.',
                },
                {
                  type: 'table',
                  caption: 'Key-based vs keyless',
                  head: ['Свойство', 'Key-based', 'Keyless'],
                  rows: [
                    ['Хранение ключа', 'нужно', 'нет'],
                    ['Проверка', '`cosign verify --key`', 'identity + issuer'],
                    ['Офлайн', 'да', 'нужен доступ к Fulcio/Rekor или кэш'],
                    ['Компрометация', 'ключ можно украсть', 'красть нечего, но нужен контроль OIDC'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Keyless требует сетевого доступа к Fulcio и Rekor. В закрытом контуре разворачивают приватный Sigstore (Fulcio, Rekor, OIDC-провайдер) или возвращаются к ключам. Проверка по `--certificate-identity` обязательна: без неё подпись любого workflow пройдёт.',
                },
              ],
            },
            {
              id: 'dk-l18-s5',
              title: 'Проверь себя: подпись',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что даёт подпись образа (cosign)?',
                options: [
                  { id: 'a', text: 'Уменьшает размер образа' },
                  { id: 'b', text: 'Гарантирует, что образ собран вами и не подменён' },
                  { id: 'c', text: 'Ускоряет pull из registry' },
                  { id: 'd', text: 'Сканирует уязвимости' },
                ],
                correct: ['b'],
                explanation:
                  'Подпись — криптографическое подтверждение авторства. При деплое проверяется публичным ключом: если подпись не сходится — образ не наш или подменён. Не путать со сканированием (CVE) и SBOM (состав).',
              },
            },
          ],
        },
        {
          id: 'dk-l19',
          title: 'Distroless и минимальные образы',
          minutes: 25,
          steps: [
            {
              id: 'dk-l19-s1',
              title: 'Что такое distroless',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Distroless — образы Google без пакетного менеджера, без shell, без стандартных утилит. Внутри — только runtime приложения и минимальные зависимости. Размер — 2–20 МБ. Площадь атаки — минимальная: нет `sh`, `apt`, `curl`, которые обычно эксплуатируют злоумышленники.' },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Go в distroless (5 МБ)',
                  code: 'FROM golang:1.27 AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 GOOS=linux go build -o /app ./cmd/server\n\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /app /app\nUSER nonroot:nonroot\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Python в distroless (сложнее: нужен интерпретатор)',
                  code: 'FROM python:3.12-slim AS build\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\n\nFROM gcr.io/distroless/python3-debian12\nCOPY --from=build /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages\nCOPY --from=build /app /app\nWORKDIR /app\nUSER nonroot:nonroot\nENTRYPOINT ["python", "main.py"]',
                },
                { type: 'note', text: 'Distroless не подходит, если нужен shell для отладки или bash-скрипты. Альтернатива — alpine (есть sh, но ~5 МБ и musl libc, с которым бывают проблемы) или slim-образы Debian (30–50 МБ, есть shell). Для Go/Rust distroless — стандарт. Для Python/Node — чуть сложнее из-за интерпретатора.' },
                {
                  type: 'p',
                  text: 'Distroless — образы Google с минимальным userland: `glibc`, `ca-certificates`, `tzdata`, пара библиотек и ваше приложение. Внутри нет shell, пакетного менеджера и привычных `ls`, `cat`, `curl`. Варианты: `static` (для статически слинкованных Go/Rust), `base`, `java`, `python3`, `nodejs`; тег `nonroot` сразу задаёт UID 65532.',
                },
                {
                  type: 'code',
                  caption: 'Go в distroless',
                  lang: 'dockerfile',
                  code: 'FROM golang:1.27 AS build\nWORKDIR /src\nCOPY go.* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -o /out/app ./cmd/server\n\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/app /app\nEXPOSE 8080\nENTRYPOINT ["/app"]',
                },
                {
                  type: 'table',
                  caption: 'Размеры и содержимое',
                  head: ['База', 'Размер', 'Что внутри', 'Кому'],
                  rows: [
                    ['`scratch`', '0', 'только ваши файлы', 'статические бинарники'],
                    ['distroless/static', '~2 МБ', 'ca-certificates, tzdata', 'Go, Rust'],
                    ['distroless/base', '~20 МБ', 'glibc, libssl', 'C/C++ динамические'],
                    ['distroless/python3', '~50 МБ', 'интерпретатор + stdlib', 'Python'],
                    ['alpine', '~7 МБ', 'musl, busybox, apk', 'когда нужен shell'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Главное ограничение — отладка. `docker exec -it app sh` не работает, и это не баг, а смысл distroless: меньше бинарников — меньше поверхности атаки. Для диагностики используют `docker debug`, ephemeral containers в Kubernetes, sidecar в той же сети или сборку отдельной debug-стадии с shell.',
                },
                {
                  type: 'note',
                  text: 'Distroless не отменяет обновлений: базовый образ тоже получает CVE. Пиньте digest и обновляйте его регулярно. Для Python проверяйте, что нужная версия интерпретатора есть в теге; для Node — что нативные модули собраны под ту же libc.',
                },
              ],
            },
            {
              id: 'dk-l19-s2',
              title: 'Non-root, read-only, capabilities',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'Оборонительный Dockerfile',
                  code: 'FROM python:3.12-slim\n\n# Non-root пользователь\nRUN groupadd -r app && useradd -r -g app app\n\nWORKDIR /app\nCOPY --chown=app:app . .\n\nUSER app\n\n# Read-only файловая система (если приложению не нужно писать)\n# Это не в Dockerfile, а при запуске:\n# docker run --read-only --tmpfs /tmp myapp:1.4.2\n\n# Только нужные capabilities\n# docker run --cap-drop=ALL --cap-add=NET_BIND_SERVICE myapp:1.4.2\n\nENTRYPOINT ["python", "main.py"]',
                },
                {
                  type: 'list',
                  items: [
                    'USER app — процесс работает не от root',
                    '--read-only — корневая ФС только на чтение (защита от подмены файлов)',
                    '--tmpfs /tmp — временный каталог в памяти для временных файлов',
                    '--cap-drop=ALL — убрать все Linux capabilities',
                    '--cap-add=NET_BIND_SERVICE — добавить только ту, что нужна (порт < 1024)',
                    '--security-opt=no-new-privileges — запрет на повышение привилегий',
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Запуск «по-взрослому»',
                  code: 'docker run -d \\\n  --read-only \\\n  --tmpfs /tmp \\\n  --cap-drop=ALL \\\n  --security-opt=no-new-privileges \\\n  --user 1000:1000 \\\n  --memory 256m \\\n  --cpus 1 \\\n  -p 8000:8000 \\\n  myapp:1.4.2',
                },
                {
                  type: 'p',
                  text: 'Distroless-тег `nonroot` сразу задаёт `USER 65532:65532`. Это не «рекомендация», а конфиг образа: процесс не сможет писать в `/`, `/usr` и `/app`, если вы не дали ему прав. Приложение должно складывать временные файлы в `/tmp`, который монтируется как tmpfs, а данные — в явный volume.',
                },
                {
                  type: 'code',
                  caption: 'Жёсткий запуск distroless',
                  lang: 'yaml',
                  code: 'services:\n  app:\n    image: ghcr.io/myorg/myapp:1.4.2\n    read_only: true\n    volumes:\n      - type: tmpfs\n        target: /tmp\n        tmpfs:\n          size: 67108864\n    cap_drop:\n      - ALL\n    security_opt:\n      - no-new-privileges:true\n    user: "65532:65532"\n    ports:\n      - "8000:8000"',
                },
                {
                  type: 'table',
                  caption: 'Что ломается и как чинить',
                  head: ['Симптом', 'Причина', 'Решение'],
                  rows: [
                    ['`Read-only file system`', 'приложение пишет в `/app`', 'перенести запись в `/tmp` или volume'],
                    ['`Permission denied` на `/tmp`', 'tmpfs смонтирован без прав', '`mode=1777` или `--tmpfs /tmp:rw`'],
                    ['Python пишет `__pycache__`', 'нет `PYTHONDONTWRITEBYTECODE`', 'выставить env'],
                    ['не стартует `chown`', 'нет `CAP_CHOWN`', 'сделать `chown` при сборке'],
                  ],
                },
                {
                  type: 'p',
                  text: '`--cap-drop=ALL` в distroless почти всегда безопасен: приложению не нужны `NET_RAW`, `CHOWN` или `SETUID`. Если нужен порт < 1024, либо дайте `NET_BIND_SERVICE`, либо — что правильнее — слушайте 8080 и публикуйте `80:8080`. Тогда capability не нужна вообще.',
                },
                {
                  type: 'note',
                  text: 'Проверяйте образ не только `docker run`, но и под нужным user + read-only: многие баги всплывают именно там. Локально удобно `docker run --rm --read-only --tmpfs /tmp --user 65532:65532 myapp:1.0` — если падает, смотрите `strace` или логи. В Compose `read_only` и `cap_drop` применяются обычным `up`, без swarm; проверьте результат через `docker inspect -f \'{{json .HostConfig}}\'`.',
                },
              ],
            },
            {
              id: 'dk-l19-s3',
              title: 'Проверь себя: distroless',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры уменьшают площадь атаки контейнера?',
                options: [
                  { id: 'a', text: 'Использование distroless-образа' },
                  { id: 'b', text: 'Запуск от non-root пользователя' },
                  { id: 'c', text: '--read-only для корневой ФС' },
                  { id: 'd', text: 'Запуск с --privileged' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'Distroless, non-root, read-only — три кита безопасности. --privileged — наоборот, даёт контейнеру почти полный доступ к хосту, это максимальный риск. Никогда не используйте его без крайней необходимости.',
              },
            },
            {
              id: 'dk-l19-s4',
              title: 'Отладка distroless: docker debug',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Главный минус distroless — нет shell: `docker exec -it app sh` не сработает. Для отладки есть `docker debug` (Docker Desktop 4.27+) — он подключает toolbox с shell, curl, dig и другими утилитами к работающему контейнеру, не меняя образ.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'docker debug',
                  code: '# Не работает для distroless:\ndocker exec -it myapp sh\n# OCI runtime exec failed: exec: "sh": executable file not found\n\n# Работает — отдельный toolbox-контейнер с shell:\ndocker debug myapp\n# Откроется shell внутри toolbox, но с доступом к файлам и сети myapp\n\n# Полезные команды внутри:\n# ls /app          — файлы приложения\n# cat /proc/1/environ — переменные\n# curl localhost:8000/healthz — проверка health',
                },
                {
                  type: 'list',
                  items: [
                    'distroless — нет shell, нет пакетного менеджера',
                    'docker exec … sh — не работает',
                    'docker debug — подключает toolbox с shell к контейнеру',
                    'Альтернатива — sidecar-контейнер в той же сети K8s (debug-контейнер)',
                    'ephemeral containers (K8s 1.23+) — официальный способ отладки',
                  ],
                },
                { type: 'note', text: 'Не отказывайтесь от distroless только из-за «неудобно отлаживать». Docker debug + ephemeral containers в K8s решают эту проблему. Плюсы (2 МБ образ, минимальная площадь атаки) перевешивают.' },
                {
                  type: 'p',
                  text: '`docker debug` — это отдельный toolbox-контейнер, который подключается к namespace\'ам целевого: сети, PID и файловой системе. Внутри есть shell, `curl`, `dig`, `ps`, `strace`, но нет вашего приложения как процесса — вы видите его через `/proc` и общую сеть. Образ при этом не меняется, и в него ничего не копируется.',
                },
                {
                  type: 'code',
                  caption: 'Отладка без shell в образе',
                  lang: 'bash',
                  code: 'docker debug myapp\n\n# внутри toolbox\nps aux                 # процессы, включая PID 1 приложения\ncat /proc/1/environ    # переменные окружения\nls /proc/1/root/app    # файлы приложения\ncurl -fsS localhost:8000/healthz\nss -ltnp               # какие порты слушает',
                },
                {
                  type: 'table',
                  caption: 'Способы отладки distroless',
                  head: ['Способ', 'Что даёт', 'Ограничение'],
                  rows: [
                    ['`docker debug`', 'shell + сеть + PID', 'нужен Docker Desktop/плагин'],
                    ['ephemeral container (K8s)', 'shell в pod', 'нужен `kubectl debug`'],
                    ['`nsenter`', 'вход в namespace с хоста', 'нужен root на хосте'],
                    ['sidecar `--network container:`', 'сеть целевого', 'нет файлов без volume'],
                    ['debug-стадия в Dockerfile', 'полный образ с shell', 'не для прода'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Альтернативы без docker debug',
                  lang: 'bash',
                  code: '# зайти в namespace-ы контейнера с хоста\nPID=$(docker inspect -f \'{{.State.Pid}}\' myapp)\nsudo nsenter -t "$PID" -m -n -p -- /bin/sh\n\n# sidecar в сети контейнера\ndocker run --rm -it --network container:myapp nicolaka/netshoot\n\n# скопировать статический busybox\ndocker cp busybox myapp:/tmp/busybox\ndocker exec -it myapp /tmp/busybox sh',
                },
                {
                  type: 'note',
                  text: 'Отладка не должна требовать shell в проде. Если вы постоянно заходите в контейнер, значит не хватает логов, метрик или health-эндпоинта. `docker debug` — инструмент для инцидента, а не замена наблюдаемости.',
                },
              ],
            },
            {
              id: 'dk-l19-s5',
              title: 'Проверь себя: отладка',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как отладить distroless-контейнер (в нём нет sh)?',
                options: [
                  { id: 'a', text: 'docker exec -it myapp sh — не сработает, но попробуйте' },
                  { id: 'b', text: 'docker debug myapp — подключает toolbox с shell к контейнеру' },
                  { id: 'c', text: 'Собрать новый образ с shell и задеплоить' },
                  { id: 'd', text: 'distroless нельзя отладить' },
                ],
                correct: ['b'],
                explanation:
                  'docker debug (Docker Desktop 4.27+) запускает отдельный toolbox-контейнер с shell и утилитами, подключая его к работающему distroless-контейнеру. В K8s — ephemeral containers (kubectl debug).',
              },
            },
          ],
        },
        {
          id: 'dk-l20',
          title: 'Security в CI: pipeline с проверками',
          minutes: 30,
          steps: [
            {
              id: 'dk-l20-s1',
              title: 'Что проверять на каждом этапе',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/workflows/build.yml — полный security-pipeline',
                  code: 'name: build-and-secure\non: [push, pull_request]\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n    permissions:\n      contents: read\n      packages: write\n      id-token: write   # для keyless cosign\n    steps:\n      - uses: actions/checkout@v4\n\n      - uses: docker/setup-buildx-action@v3\n\n      - name: Login to GHCR\n        uses: docker/login-action@v3\n        with:\n          registry: ghcr.io\n          username: ${{ github.actor }}\n          password: ${{ secrets.GITHUB_TOKEN }}\n\n      - name: Build and push\n        uses: docker/build-push-action@v6\n        with:\n          context: .\n          push: true\n          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}\n          cache-from: type=gha\n          cache-to: type=gha,mode=max\n          provenance: true    # SLSA provenance\n          sbom: true          # SBOM встроен в манифест\n\n      - name: Scan for vulnerabilities\n        uses: aquasecurity/trivy-action@0.28.0\n        with:\n          image-ref: ghcr.io/${{ github.repository }}:${{ github.sha }}\n          format: table\n          exit-code: 1\n          severity: HIGH,CRITICAL\n          ignore-unfixed: true\n\n      - name: Generate SBOM\n        run: |\n          trivy image -f cyclonedx -o sbom.cdx.json \\\n            ghcr.io/${{ github.repository }}:${{ github.sha }}\n\n      - uses: actions/upload-artifact@v4\n        with:\n          name: sbom\n          path: sbom.cdx.json\n\n      - name: Sign image with cosign (keyless)\n        uses: sigstore/cosign-installer@v3\n\n      - run: |\n          cosign sign --yes ghcr.io/${{ github.repository }}:${{ github.sha }}',
                },
                {
                  type: 'list',
                  items: [
                    'provenance: true — SLSA provenance (кто, когда, из какого коммита собрал)',
                    'sbom: true — SBOM встроен в манифест образа (не отдельный файл)',
                    'trivy с exit-code: 1 — падает при HIGH/CRITICAL (блокирует merge)',
                    'ignore-unfixed: true — игнорировать CVE, для которых нет патча',
                    'cosign keyless — подпись через OIDC GitHub, без хранения ключей',
                  ],
                },
                {
                  type: 'p',
                  text: 'Безопасная сборка — это конвейер, где каждый этап добавляет гарантию. Линтер проверяет Dockerfile, сборка фиксирует digest, тесты проверяют поведение, сканер — уязвимости, SBOM — состав, подпись — авторство, provenance — происхождение. Деплой должен пускать только артефакт, прошедший все гейты, и желательно по digest.',
                },
                {
                  type: 'table',
                  caption: 'Этапы и гейты',
                  head: ['Этап', 'Инструмент', 'Что блокирует'],
                  rows: [
                    ['Линт', 'hadolint', '`latest`, shell-форма, apt без cleanup'],
                    ['Сборка', 'buildx', 'невоспроизводимость, отсутствие кэша'],
                    ['Тесты', 'pytest/npm test', 'функциональные регрессии'],
                    ['Скан', 'Trivy', 'HIGH/CRITICAL с фиксом'],
                    ['SBOM', 'buildx `--sbom`', 'нет описи состава'],
                    ['Подпись', 'cosign', 'образ не от CI'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Ядро пайплайна',
                  lang: 'yaml',
                  code: '- uses: docker/build-push-action@v6\n  id: build\n  with:\n    context: .\n    push: true\n    tags: ghcr.io/${{ github.repository }}:${{ github.sha }}\n    cache-from: type=gha\n    cache-to: type=gha,mode=max\n    provenance: true\n    sbom: true\n\n- uses: aquasecurity/trivy-action@0.28.0\n  with:\n    image-ref: ghcr.io/${{ github.repository }}:${{ github.sha }}\n    severity: HIGH,CRITICAL\n    ignore-unfixed: true\n    exit-code: 1',
                },
                {
                  type: 'p',
                  text: 'Порядок гейтов влияет на стоимость: линт и тесты дешевле сканирования, сканирование дешевле подписи. Но подпись должна идти после скана: нет смысла подписывать образ, который не прошёл проверку. Публикация в прод-registry — только после всех гейтов; для PR используйте отдельный namespace или вообще не публикуйте.',
                },
                {
                  type: 'note',
                  text: 'Не блокируйте merge на всех CVE: это остановит разработку. Гейт на HIGH/CRITICAL с доступным фиксом + отчёт по остальным — рабочий компромисс. Исключения оформляйте письменно, с владельцем и сроком.',
                },
              ],
            },
            {
              id: 'dk-l20-s2',
              title: 'Практические рекомендации',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Сканирование — на каждом PR, но не блокируйте merge на MEDIUM/LOW (слишком много шума)',
                    'Блокируйте только HIGH/CRITICAL без фикса — остальное в issue',
                    'Автоматическое обновление базовых образов: Dependabot / Renovate',
                    'Периодическая пересборка (weekly), даже если код не менялся — обновление CVE',
                    'SBOM — артефакт сборки, не «когда-нибудь потом»',
                    'Подпись — для прод-образов, не для dev',
                    'Разделение: PR-пайплайн (быстрый) vs nightly (полный)',
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Dependabot для Docker',
                  code: '# .github/dependabot.yml\nversion: 2\nupdates:\n  - package-ecosystem: "docker"\n    directory: "/"\n    schedule:\n      interval: "weekly"\n    # Автоматически создаст PR с обновлением базового образа',
                },
                { type: 'note', text: 'На собеседовании по DevSecOps спросят: «Как вы управляете CVE в образах?». Хороший ответ: «Trivy на каждый PR, блокируем HIGH/CRITICAL, Dependabot обновляет базовые образы weekly, еженедельная пересборка для свежих патчей, SBOM публикуем как артефакт». Это показывает зрелый процесс.' },
                {
                  type: 'p',
                  text: 'Практики, которые дают наибольший эффект: пинить базовые образы по digest, обновлять их автоматически, пересобирать еженедельно даже без изменений кода, запускать от non-root, не хранить секреты в слоях, сканировать до пуша и подписывать после. Это не «максимум», а гигиенический минимум для продакшена.',
                },
                {
                  type: 'code',
                  caption: 'Автообновление базовых образов',
                  lang: 'yaml',
                  code: '# .github/dependabot.yml\nversion: 2\nupdates:\n  - package-ecosystem: docker\n    directory: /\n    schedule:\n      interval: weekly\n    open-pull-requests-limit: 5\n\n# Renovate умеет то же плюс pinDigests\n# {"extends": ["config:base"], "pinDigests": true}',
                },
                {
                  type: 'table',
                  caption: 'Уровни зрелости',
                  head: ['Уровень', 'Что есть', 'Чего не хватает'],
                  rows: [
                    ['0', '`docker build` вручную', 'воспроизводимости'],
                    ['1', 'CI + тег версии', 'сканирования'],
                    ['2', 'скан + non-root', 'SBOM и подписи'],
                    ['3', 'SBOM + подпись + digest', 'policy admission'],
                    ['4', 'Runtime security + VEX', '—'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Еженедельная пересборка',
                  lang: 'bash',
                  code: '# cron/GitHub schedule: пересобрать с --pull, даже если код не менялся\ndocker buildx build --pull \\\n  -t ghcr.io/myorg/myapp:1.4.2 \\\n  --push .\n# новый digest → новый скан → новая подпись → деплой по digest',
                },
                {
                  type: 'note',
                  text: 'Политика должна быть исполняемой: если в кластере разрешены образы без подписи, подпись не работает. Начните с аудита (warn), затем переведите в enforce для критичных namespace. И не забывайте про базовые образы, которые вы не контролируете: их CVE приходят с обновлением. Пиньте и сторонние actions по SHA, а SBOM храните дольше, чем живёт тег: через год он понадобится для аудита.',
                },
              ],
            },
            {
              id: 'dk-l20-s3',
              title: 'Проверь себя: пересборка',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему стоит пересобирать образы раз в неделю, даже если код не менялся?',
                options: [
                  { id: 'a', text: 'Docker требует регулярной сборки' },
                  { id: 'b', text: 'Чтобы подтянуть свежие патчи безопасности из базового образа' },
                  { id: 'c', text: 'Чтобы уменьшить размер' },
                  { id: 'd', text: 'Это миф, пересборка не нужна' },
                ],
                correct: ['b'],
                explanation:
                  'Базовые образы обновляются с патчами CVE. Если код не менялся, но базовый образ получил патч — пересборка подтянет его. Weekly — стандарт: не слишком часто, но достаточно для безопасности.',
              },
            },
            {
              id: 'dk-l20-s4',
              title: 'Runtime security: Falco и Tetragon',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Сканирование — про образ «до запуска». Но что если образ чистый, а внутри контейнера что-то странное? Runtime security (Falco, Tetragon) мониторит системные вызовы и алертит на подозрительное поведение.' },
                {
                  type: 'list',
                  items: [
                    'Falco (CNCF) — eBPF-based, алерты на аномалии: «процесс запустил shell в контейнере»',
                    'Tetragon (Cilium) — eBPF, наблюдение и enforcement в K8s',
                    'Правила Falco: shell в контейнере, чтение /etc/shadow, запрос к metadata API',
                    'Tetragon умеет блокировать (не только алертить) — kill процесса',
                    'Без runtime security вы узнаете о compromise только когда данные уже утекли',
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'Пример правила Falco: shell в контейнере',
                  code: '- rule: Shell spawned in a container\n  desc: Обнаружен shell внутри контейнера (типичный признак compromise)\n  condition: >\n    spawned_process\n    and container.id != host\n    and proc.name in (bash, sh, zsh, ash)\n  output: >\n    Shell spawned (user=%user.name container=%container.name shell=%proc.name)\n  priority: WARNING',
                },
                { type: 'note', text: 'Если в вашем проде «shell в контейнере» — это не норма (например, distroless, read-only ФС), то правило Falco на shell — простой и эффективный детект компрометации. В 2025 стандарт для K8s — Tetragon или Falco.' },
                {
                  type: 'p',
                  text: 'Сканирование отвечает на вопрос «что внутри», runtime security — «что происходит». Falco и Tetragon используют eBPF, чтобы видеть системные вызовы контейнеров без модификации приложения. Правило может звучать как «shell внутри контейнера», «запись в `/etc`», «обращение к metadata API» или «необычный исходящий IP».',
                },
                {
                  type: 'code',
                  caption: 'Правило Falco',
                  lang: 'yaml',
                  code: '- rule: Shell spawned in a container\n  desc: В контейнере запущен shell — типичный признак компрометации\n  condition: >\n    spawned_process\n    and container.id != host\n    and proc.name in (bash, sh, zsh, ash)\n  output: >\n    Shell spawned (user=%user.name container=%container.name shell=%proc.name)\n  priority: WARNING\n  tags: [container, shell, mitre_execution]',
                },
                {
                  type: 'table',
                  caption: 'Falco vs Tetragon',
                  head: ['Свойство', 'Falco', 'Tetragon'],
                  rows: [
                    ['Основная роль', 'детект и алерты', 'наблюдение + enforcement'],
                    ['Язык правил', 'YAML-условия', 'TracingPolicy (CRD)'],
                    ['Блокировка', 'нет (только алерт)', 'да, kill процесса'],
                    ['Интеграция', 'K8s, containers', 'Cilium/K8s'],
                    ['Сложность', 'ниже', 'выше'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Установка и проверка',
                  lang: 'bash',
                  code: 'helm repo add falcosecurity https://falcosecurity.github.io/charts\nhelm install falco falcosecurity/falco \\\n  --set driver.kind=ebpf \\\n  --set collectors.containerd.enabled=true\n\nkubectl logs -l app.kubernetes.io/name=falco -f\nkubectl exec -it myapp -- sh   # должен появиться алерт',
                },
                {
                  type: 'note',
                  text: 'Runtime security бесполезна без реакции: алерт должен попадать в дежурного, а не в чат, который никто не читает. Настройте suppression для легитимных shell\'ов (например, debug-контейнеров), иначе шум быстро приведёт к отключению правил.',
                },
              ],
            },
            {
              id: 'dk-l20-s5',
              title: 'Проверь себя: runtime',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его роль',
                pairs: [
                  { left: 'Trivy', right: 'Сканирование CVE в образе (до запуска)' },
                  { left: 'cosign', right: 'Подпись и проверка образа' },
                  { left: 'Falco', right: 'Runtime: алерт на shell в контейнере' },
                  { left: 'Dependabot', right: 'Автообновление базовых образов' },
                ],
                explanation:
                  'Trivy — CVE. cosign — подпись. Falco — runtime-защита (eBPF). Dependabot — автообновление. Полный pipeline: build → scan → sign → deploy → runtime monitor.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'dk-m7',
      title: 'Логи, отладка, мониторинг',
      lessons: [
        {
          id: 'dk-l21',
          title: 'Логи контейнеров и драйверы',
          minutes: 25,
          steps: [
            {
              id: 'dk-l21-s1',
              title: 'Куда пишут контейнеры',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Контейнер должен писать логи в stdout и stderr — это фундаментальное правило 12-factor. Docker перехватывает их через logging driver: json-file (по умолчанию), journald, syslog, fluentd, gelf и другие.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: 'docker logs mycontainer           # все логи\ndocker logs -f mycontainer        # follow (tail -f)\ndocker logs --tail 100 mycontainer  # последние 100 строк\ndocker logs --since 10m mycontainer # за последние 10 минут\ndocker logs --timestamps mycontainer # с метками времени\ndocker logs mycontainer 2>&1 | grep ERROR   # только ошибки',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Драйверы логирования',
                  code: 'docker run --log-driver=json-file --log-opt max-size=10m --log-opt max-file=3 nginx\n\n# Другие драйверы:\n#   journald       → journalctl -u docker\n#   syslog         → /var/log/syslog\n#   fluentd        → в Elasticsearch / Loki\n#   gelf           → в Graylog\n#   awslogs        → в CloudWatch',
                },
                { type: 'note', text: 'Дефолтный json-file не имеет ротации! Через месяц /var/lib/docker/containers/ съест весь диск. Всегда указывайте --log-opt max-size=10m --log-opt max-file=3, либо используйте другой драйвер. Это классический инцидент «диск на проде забился логами».' },
                {
                  type: 'p',
                  text: 'Docker перехватывает stdout и stderr процесса и передаёт их logging driver\'у. Драйвер `json-file` (по умолчанию) пишет JSON-строки в `/var/lib/docker/containers/<id>/<id>-json.log`: поля `log`, `stream` (`stdout`/`stderr`), `time`. `docker logs` читает именно этот файл; если драйвер другой, команда может не работать или работать иначе.',
                },
                {
                  type: 'code',
                  caption: 'Логи и их размер',
                  lang: 'bash',
                  code: 'docker logs --tail 100 -f --timestamps myapp\ndocker inspect -f \'{{.HostConfig.LogConfig.Type}}\' myapp\ndu -sh /var/lib/docker/containers/*/*-json.log | sort -h | tail\n\n# ротация на конкретном контейнере\ndocker run -d --log-driver=json-file \\\n  --log-opt max-size=10m --log-opt max-file=3 myapp:1.0',
                },
                {
                  type: 'table',
                  caption: 'Драйверы',
                  head: ['Драйвер', 'Куда пишет', 'Ротация'],
                  rows: [
                    ['`json-file`', 'файл на хосте', '`max-size`, `max-file`'],
                    ['`local`', 'сжатый файл на хосте', 'встроенная, эффективнее'],
                    ['`journald`', 'journald', 'настройками journald'],
                    ['`syslog`', 'syslog-сервер', 'внешняя'],
                    ['`fluentd`/`gelf`', 'коллектор', 'внешняя'],
                    ['`none`', 'никуда', '—'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Дефолтный `json-file` не ротируется, если не задать опции. Это классический инцидент: за несколько недель лог одного контейнера вырастает до десятков гигабайт и заполняет диск, после чего падают все контейнеры на хосте. Настройте ротацию глобально в `/etc/docker/daemon.json`.',
                },
                {
                  type: 'code',
                  caption: 'Глобальные настройки',
                  lang: 'json',
                  code: '{\n  "log-driver": "json-file",\n  "log-opts": {\n    "max-size": "10m",\n    "max-file": "3"\n  }\n}',
                },
                {
                  type: 'note',
                  text: '`docker logs` показывает только то, что прошло через драйвер. Если приложение пишет в файл внутри контейнера, `docker logs` его не увидит. И наоборот: после смены драйвера старые логи остаются в старом формате — не удивляйтесь пустому выводу.',
                },
              ],
            },
            {
              id: 'dk-l21-s2',
              title: 'Структурированные логи',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Логи должны быть JSON-строками, а не plaintext. Парсить «[INFO] user 123 logged in at 2024-01-01» сложно, а `{"level":"info","user_id":123,"action":"login"}` — тривиально. В продакшене structured logs — обязательны.' },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Python: structlog или json-логи',
                  code: 'import logging\nimport json\nimport sys\n\nclass JsonFormatter(logging.Formatter):\n    def format(self, record):\n        return json.dumps({\n            "level": record.levelname,\n            "msg": record.getMessage(),\n            "logger": record.name,\n            "time": self.formatTime(record),\n        })\n\nhandler = logging.StreamHandler(sys.stdout)  # stdout, не файл!\nhandler.setFormatter(JsonFormatter())\nlogging.basicConfig(level=logging.INFO, handlers=[handler])\n\nlogging.info("user logged in", extra={"user_id": 123})',
                },
                {
                  type: 'list',
                  items: [
                    'Писать в stdout/stderr, а не в файлы внутри контейнера',
                    'JSON-формат: level, timestamp, message, поля контекста',
                    'Уровни: DEBUG, INFO, WARN, ERROR — не всё в INFO',
                    'Не логировать секреты (пароли, токены, номера карт)',
                    'Один лог = одна строка (не многострочные), чтобы парсилось',
                  ],
                },
                {
                  type: 'p',
                  text: 'Структурированный лог — это одна JSON-строка на событие с фиксированными полями. Минимальный набор: `timestamp` (RFC3339), `level`, `message`, `service`, `version`, `request_id`/`trace_id`. Дополнительные поля зависят от домена: `user_id`, `order_id`, `duration_ms`, `status_code`. Такой лог можно фильтровать и агрегировать без регулярных выражений.',
                },
                {
                  type: 'code',
                  caption: 'Python: JSON в stdout',
                  lang: 'python',
                  code: 'import json, logging, sys, time\n\nclass JsonFormatter(logging.Formatter):\n    def format(self, record):\n        payload = {\n            "ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),\n            "level": record.levelname,\n            "msg": record.getMessage(),\n            "service": "orders",\n            "logger": record.name,\n        }\n        if record.exc_info:\n            payload["exc"] = self.formatException(record.exc_info)\n        return json.dumps(payload, ensure_ascii=False)\n\nhandler = logging.StreamHandler(sys.stdout)\nhandler.setFormatter(JsonFormatter())\nlogging.basicConfig(level=logging.INFO, handlers=[handler])',
                },
                {
                  type: 'code',
                  caption: 'Node: pino',
                  lang: 'javascript',
                  code: 'import pino from \'pino\';\n\nconst log = pino({\n  level: process.env.LOG_LEVEL ?? \'info\',\n  base: { service: \'orders\', version: process.env.APP_VERSION },\n  timestamp: pino.stdTimeFunctions.isoTime,\n});\n\nlog.info({ orderId: 42, durationMs: 12 }, \'order created\');',
                },
                {
                  type: 'table',
                  caption: 'Правила',
                  head: ['Правило', 'Почему'],
                  rows: [
                    ['одна строка — одно событие', 'иначе парсер ломается на многострочных стектрейсах'],
                    ['не логировать секреты', 'токены и пароли остаются в SIEM навсегда'],
                    ['уровни по назначению', 'DEBUG в проде — это шум и стоимость'],
                    ['trace_id во всех логах', 'связывает запрос между сервисами'],
                    ['никаких `print`', 'нет уровня и структуры'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Docker добавляет к каждой строке свои поля (`time`, `stream`), но не парсит ваш JSON. Агрегатор (Loki, ELK, CloudWatch) увидит либо вложенный JSON в поле `log`, либо, если драйвер умеет, разложит его по полям. Проверяйте формат на реальном `docker logs`, а не только в unit-тестах.',
                },
              ],
            },
            {
              id: 'dk-l21-s3',
              title: 'Проверь себя: ротация',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт, если не настроить ротацию логов на json-file драйвере?',
                options: [
                  { id: 'a', text: 'Docker сам удалит старые логи' },
                  { id: 'b', text: 'Файлы логов будут расти, пока не закончится место на диске' },
                  { id: 'c', text: 'Логи не будут записываться' },
                  { id: 'd', text: 'Приложение упадёт' },
                ],
                correct: ['b'],
                explanation:
                  'json-file без max-size и max-file растёт бесконечно. Через месяцы /var/lib/docker/containers/ забивает диск, и весь сервер встаёт. Классическая проблема, которую ловят слишком поздно.',
              },
            },
            {
              id: 'dk-l21-s4',
              title: '12-factor: логи как поток событий',
              type: 'theory',
              blocks: [
                { type: 'p', text: '12-factor app, фактор XI «Logs»: приложение не должно заботиться о том, куда пишутся логи. Оно просто пишет в stdout — а среда (Docker, K8s, systemd) решает, что с ними делать: собрать в ELK, отправить в Loki, записать в файл.' },
                {
                  type: 'list',
                  items: [
                    'Приложение пишет только в stdout/stderr — никаких log-файлов внутри',
                    'Среда (Docker) перехватывает поток и маршрутизирует',
                    'Ротация и ретеншн — задача среды, а не приложения',
                    'Не открывайте файлы для логов внутри контейнера',
                    'Не парсите свои же логи внутри приложения — это работа внешних систем',
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Плохо vs хорошо',
                  code: '# ПЛОХО: файл внутри контейнера\nlogging.basicConfig(filename="/var/log/app.log")\n# → при удалении контейнера логи исчезают, диск забивается\n\n# ХОРОШО: stdout, Docker подхватит\nlogging.basicConfig(\n    level=logging.INFO,\n    handlers=[logging.StreamHandler(sys.stdout)],\n)',
                },
                { type: 'note', text: 'Исключение: приложение, которое уже пишет в файл (например, nginx) — файл монтируется в volume и ротация настраивается через logrotate внутри контейнера или через logging driver. Но это скорее legacy-подход; новые приложения — stdout.' },
                {
                  type: 'p',
                  text: '12-factor, фактор XI: приложение не управляет маршрутизацией логов. Оно пишет поток в stdout/stderr, а среда решает, куда его деть — в файл, journald, Loki, Elasticsearch или облачный сервис. Это развязывает руки: один и тот же образ работает локально, в CI и в проде без «настроек логирования».',
                },
                {
                  type: 'mermaid',
                  caption: 'Поток логов',
                  code: 'flowchart LR\n    App[Приложение] -->|stdout/stderr| Docker[Docker logging driver]\n    Docker -->|json-file| Agent[Fluent Bit / Promtail]\n    Docker -->|fluentd| Agent\n    Agent --> Loki[(Loki / Elasticsearch)]\n    Loki --> Grafana[Grafana / Kibana]\n    Agent --> S3[(Архив / S3)]',
                },
                {
                  type: 'code',
                  caption: 'Fluent Bit: docker → Loki',
                  lang: 'yaml',
                  code: 'service:\n  flush: 1\n  log_level: info\n\npipeline:\n  inputs:\n    - name: tail\n      path: /var/lib/docker/containers/*/*-json.log\n      parser: docker\n      tag: docker.*\n  filters:\n    - name: kubernetes\n      match: kube.*\n  outputs:\n    - name: loki\n      match: docker.*\n      host: loki\n      port: 3100\n      labels: job=docker',
                },
                {
                  type: 'table',
                  caption: 'Что остаётся приложению, а что среде',
                  head: ['Задача', 'Приложение', 'Среда'],
                  rows: [
                    ['формат', 'JSON, уровни, поля', '—'],
                    ['куда писать', 'stdout/stderr', 'выбор драйвера и коллектора'],
                    ['ротация', '—', 'max-size/max-file или collector'],
                    ['ретеншн', '—', 'Loki/S3 политика'],
                    ['поиск и алерты', '—', 'Grafana/Elastic'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Nginx и подобные пишут в файлы: в контейнере их можно символьно перенаправить в `/dev/stdout` (`access_log /dev/stdout; error_log /dev/stderr;`). Такой образ остаётся 12-factor-совместимым без отдельного агента внутри контейнера.',
                },
              ],
            },
            {
              id: 'dk-l21-s5',
              title: 'Проверь себя: 12-factor',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про 12-factor-подход к логам?',
                options: [
                  { id: 'a', text: 'Приложение пишет в stdout/stderr' },
                  { id: 'b', text: 'Среда (Docker, K8s) решает, куда девать логи' },
                  { id: 'c', text: 'Приложение само ротирует и архивирует свои логи' },
                  { id: 'd', text: 'Не надо писать в файлы внутри контейнера' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  '12-factor: приложение — только в stdout (a), среда — маршрутизация (b), файлы внутри контейнера — плохо (d). Ротация и архивация — не задача приложения (c). Docker / K8s / logging driver берут это на себя.',
              },
            },
          ],
        },
        {
          id: 'dk-l22',
          title: 'Отладка: exec, inspect, diff, cp',
          minutes: 30,
          steps: [
            {
              id: 'dk-l22-s1',
              title: 'Как попасть внутрь',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'docker exec — главный инструмент',
                  code: 'docker exec -it mycontainer sh        # shell внутри\ndocker exec -it mycontainer bash      # если есть bash\ndocker exec mycontainer ps aux        # одна команда, без shell\ndocker exec -it -u root mycontainer sh  # от root (если контейнер non-root)\ndocker exec mycontainer cat /etc/os-release\ndocker exec -it mycontainer env       # переменные окружения',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'docker inspect — метаданные',
                  code: 'docker inspect mycontainer                    # всё\ndocker inspect -f \'{{.State.Status}}\' mycontainer\ndocker inspect -f \'{{.NetworkSettings.IPAddress}}\' mycontainer\ndocker inspect -f \'{{json .Config.Env}}\' mycontainer | jq\ndocker inspect -f \'{{.State.ExitCode}}\' mycontainer\ndocker inspect -f \'{{.HostConfig.Memory}}\' mycontainer\ndocker inspect mycontainer | jq \'.[0].NetworkSettings.Ports\'',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Файлы и diff',
                  code: 'docker cp mycontainer:/app/config.yml ./config.yml   # из контейнера\ndocker cp ./local.txt mycontainer:/tmp/                # в контейнер\n\ndocker diff mycontainer   # что изменилось в ФС относительно образа\ndocker commit mycontainer myimage:snapshot   # «снимок» состояния (антипаттерн!)',
                },
                {
                  type: 'p',
                  text: '`docker exec` создаёт новый процесс в namespace\'ах работающего контейнера. Это не «вход в контейнер» и не новый PID 1: процесс получает собственный PID, видит файловую систему и сеть контейнера, а после выхода исчезает. Поэтому `exec` не перезапускает приложение и не меняет образ — но и не работает, если в образе нет нужного бинарника.',
                },
                {
                  type: 'table',
                  caption: 'Способы попасть внутрь',
                  head: ['Способ', 'Что делает', 'Когда'],
                  rows: [
                    ['`docker exec -it app sh`', 'новый процесс в namespace\'ах', 'есть shell и права'],
                    ['`docker attach app`', 'подключение к stdio PID 1', 'опасно: Ctrl+C может убить приложение'],
                    ['`docker debug app`', 'toolbox-контейнер', 'нет shell в образе'],
                    ['`nsenter`', 'вход в namespace с хоста', 'есть root на хосте'],
                    ['`docker cp`', 'копирование файлов', 'быстро забрать лог/конфиг'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Практика',
                  lang: 'bash',
                  code: 'docker exec -it app sh\ndocker exec -u root app sh          # если процесс non-root\ndocker exec app env\ndocker exec app cat /proc/1/status | head\n\ndocker cp app:/var/log/app.log ./app.log\ndocker cp ./config.yml app:/etc/app/config.yml\n\ndocker diff app                     # что изменено в writable layer\ndocker top app                      # процессы контейнера',
                },
                {
                  type: 'p',
                  text: '`docker attach` подключается к уже существующим stdin/stdout PID 1. Если нажать Ctrl+C, SIGINT уйдёт приложению, и оно может завершиться. Отключиться без остановки — `Ctrl+P`, `Ctrl+Q`. Для отладки почти всегда лучше `exec`, а `attach` оставить для случаев, когда нужно увидеть интерактивный вывод самого процесса.',
                },
                {
                  type: 'note',
                  text: '`docker commit` после ручных правок в `exec` создаёт «снежный ком»: образ, который невозможно воспроизвести. Изменения нужно переносить в Dockerfile или volume. `docker diff` полезен, чтобы понять, что приложение пишет в контейнер, и вынести это в volume.',
                },
              ],
            },
            {
              id: 'dk-l22-s2',
              title: 'Отладка проблем: алгоритм',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Контейнер не запускается или падает',
                  code: '1. docker ps -a → какой exit code?\n   Exit 0 — приложение завершилось «нормально» (не должно в проде)\n   Exit 1 — ошибка приложения (смотреть логи)\n   Exit 137 → SIGKILL (OOMKilled или docker kill)\n   Exit 143 → SIGTERM (graceful shutdown)\n\n2. docker logs mycontainer → что приложение говорит\n\n3. docker inspect mycontainer | jq \'.[0].State\'\n   → OOMKilled? Error? ExitCode?\n\n4. docker inspect -f \'{{.HostConfig.Memory}}\' — хватает ли памяти?\n\n5. Если контейнер стартует и падает — попробовать с shell:\n   docker run --rm -it myimage sh\n   (если distroless — шелла нет, сложнее)\n\n6. docker exec в живой контейнер — проверить сеть, DNS, файлы',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка сети и зависимостей',
                  code: '# Запускаем отдельный контейнер в сети контейнера\ndocker run --rm -it --network container:mycontainer alpine sh\n\n# Внутри — проверяем связь с БД, DNS, порты:\nnslookup db\ntelnet db 5432\nwget -qO- http://api:8000/health\n\n# Или просто:\ndocker exec mycontainer nslookup db\ndocker exec mycontainer ping db',
                },
                { type: 'note', text: 'Если distroless (нет sh) — `docker run --rm -it --network container:mycontainer alpine sh` запустит отдельный alpine-контейнер в той же сети. Это стандартный трюк для отладки distroless.' },
                {
                  type: 'p',
                  text: 'Алгоритм отладки идёт от дешёвого к дорогому: статус и exit code → логи → конфиг и ресурсы → сеть → события демона → воспроизведение локально. Не начинайте с `exec`, если контейнер не запускается: внутрь упавшего контейнера не зайти, а логи уже содержат причину.',
                },
                {
                  type: 'table',
                  caption: 'Exit codes',
                  head: ['Код', 'Сигнал', 'Вероятная причина'],
                  rows: [
                    ['0', '—', 'процесс завершился сам (для сервиса — ошибка)'],
                    ['1', '—', 'ошибка приложения, смотреть логи'],
                    ['125', '—', 'ошибка самого `docker run` (неверный флаг)'],
                    ['126', '—', 'команда найдена, но не исполняемая'],
                    ['127', '—', 'команда не найдена'],
                    ['137', 'SIGKILL', 'OOMKilled или `docker kill`'],
                    ['143', 'SIGTERM', 'остановка или graceful shutdown'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Диагностический минимум',
                  lang: 'bash',
                  code: 'docker ps -a\ndocker inspect -f \'{{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}} err={{.State.Error}}\' app\ndocker logs --tail 200 app\ndocker inspect -f \'{{json .HostConfig.Memory}} {{json .HostConfig.NanoCpus}}\' app\ndocker events --since 30m --filter container=app\ndocker stats --no-stream app',
                },
                {
                  type: 'p',
                  text: 'Для сетевых проблем запускайте диагностический контейнер в namespace\'ах целевого: `docker run --rm -it --network container:app nicolaka/netshoot`. Внутри — `dig`, `curl`, `tcpdump`, `ss`. Это не требует shell в самом образе и не меняет целевой контейнер. Проверяйте DNS по имени сервиса, а не по IP: в compose имя `db` резолвится встроенным DNS.',
                },
                {
                  type: 'note',
                  text: 'Если контейнер циклически перезапускается, `docker logs` может показать только последнюю попытку. Смотрите `docker inspect .RestartCount`, `docker events` и `--since` с запасом. И проверяйте, не убивает ли его liveness/healthcheck или OOM, а не только само приложение.',
                },
              ],
            },
            {
              id: 'dk-l22-s3',
              title: 'Проверь себя: exit code 137',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Контейнер упал с exit code 137. Что это значит?',
                options: [
                  { id: 'a', text: 'Приложение вернуло ошибку' },
                  { id: 'b', text: 'SIGKILL: обычно OOMKilled или docker kill' },
                  { id: 'c', text: 'Приложение завершилось нормально' },
                  { id: 'd', text: 'Порт уже занят' },
                ],
                correct: ['b'],
                explanation:
                  '137 = 128 + 9 = SIGKILL. Чаще всего OOMKilled: контейнеру не хватило памяти, ядро убило процесс. Проверьте docker inspect → State.OOMKilled и Memory limit. Реже — docker kill.',
              },
            },
            {
              id: 'dk-l22-s4',
              title: 'Отладка distroless: docker debug',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Distroless-образы (без shell) не пускают `docker exec -it app sh`. Для отладки Docker Desktop 4.27+ даёт `docker debug` — подключает toolbox-контейнер с shell, curl, dig и другими утилитами, но с доступом к файлам и сети целевого контейнера.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'docker debug в действии',
                  code: '# Не работает для distroless:\ndocker exec -it myapp sh\n# OCI runtime exec failed: exec: "sh": executable file not found\n\n# Работает — toolbox с shell:\ndocker debug myapp\n\n# Внутри toolbox:\n# ls /app              — файлы приложения\n# cat /proc/1/environ  — переменные окружения процесса 1\n# ps aux               — процессы\n# curl localhost:8000  — проверка сети\n# wget ...             — скачать\n# strace -p 1          — трассировка системных вызовов',
                },
                {
                  type: 'list',
                  items: [
                    'docker debug — «отладочный shell» для любого контейнера',
                    'Работает и для distroless, и для scratch-образов',
                    'Toolbox содержит: sh, bash, curl, wget, ps, strace, dig',
                    'Не меняет образ и не оставляет следов',
                    'В K8s — kubectl debug с ephemeral containers',
                  ],
                },
                { type: 'note', text: 'docker debug — не «магия»: это отдельный контейнер, который шарит namespace-ы с целевым (network, PID, filesystem). Внутри toolbox видно файлы приложения и его сеть. Альтернатива в K8s — `kubectl debug -it myapp --image=nicolaka/netshoot`.' },
                {
                  type: 'p',
                  text: 'В distroless нет shell, но это не значит «нет отладки». Есть три уровня: подключить toolbox к namespace\'ам (`docker debug`), запустить sidecar в сети и PID namespace целевого, либо собрать отдельную debug-стадию с shell и инструментами. Для Kubernetes добавляется `kubectl debug` с ephemeral containers.',
                },
                {
                  type: 'code',
                  caption: 'Toolbox и sidecar',
                  lang: 'bash',
                  code: '# Docker Desktop 4.27+\ndocker debug myapp\n\n# sidecar с общей сетью\ndocker run --rm -it --network container:myapp nicolaka/netshoot\n\n# sidecar с общим PID и сетью\ndocker run --rm -it --pid container:myapp --network container:myapp \\\n  --cap-add=SYS_PTRACE nicolaka/netshoot\n\n# K8s: ephemeral container\nkubectl debug -it myapp --image=nicolaka/netshoot --target=myapp',
                },
                {
                  type: 'table',
                  caption: 'Инструменты в toolbox',
                  head: ['Инструмент', 'Зачем'],
                  rows: [
                    ['`ps`, `top`', 'процессы и нагрузка'],
                    ['`ss`, `dig`, `curl`', 'сеть, DNS, HTTP'],
                    ['`strace -p 1`', 'системные вызовы PID 1'],
                    ['`tcpdump`', 'трафик (нужен NET_RAW)'],
                    ['`/proc/1/root`', 'файловая система приложения'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Debug-стадия в Dockerfile — компромисс: `FROM runtime AS debug` + установка `busybox` или `curl`. Такой образ нельзя публиковать в прод, но он удобен для локальной диагностики и CI-тестов. Плюс: вы точно знаете, что debug-инструменты не попадут в релизный слой, потому что финал собирается из `runtime`.',
                },
                {
                  type: 'note',
                  text: 'Не добавляйте shell в прод-образ «на всякий случай». Это увеличивает поверхность атаки и противоречит смыслу distroless. Отладка должна быть внешней: toolbox, sidecar, ephemeral container. Если инцидент требует `exec`, это сигнал, что не хватает логов или метрик.',
                },
              ],
            },
            {
              id: 'dk-l22-s5',
              title: 'Проверь себя: инструменты отладки',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и её назначение',
                pairs: [
                  { left: 'docker logs', right: 'Логи контейнера (stdout/stderr)' },
                  { left: 'docker exec', right: 'Выполнить команду внутри работающего контейнера' },
                  { left: 'docker inspect', right: 'Метаданные: state, exit code, network' },
                  { left: 'docker debug', right: 'Toolbox-shell для distroless' },
                ],
                explanation:
                  'logs — что приложение говорит. exec — зайти внутрь (если есть shell). inspect — метаданные (OOMKilled, exit code, IP). debug — toolbox для distroless. Полный набор для отладки.',
              },
            },
          ],
        },
        {
          id: 'dk-l23',
          title: 'Мониторинг: docker stats и cAdvisor',
          minutes: 25,
          steps: [
            {
              id: 'dk-l23-s1',
              title: 'docker stats: живые метрики',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'docker stats',
                  code: 'docker stats                          # все контейнеры в реальном времени\ndocker stats --no-stream              # один снимок, без обновления\ndocker stats mycontainer              # один контейнер\ndocker stats --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}"',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Что показывают колонки',
                  code: 'CPU %       — использование CPU относительно лимита\nMEM USAGE   — сколько памяти занято\nMEM %       — относительно лимита\nNET I/O     — сетевая активность (read / write)\nBLOCK I/O   — дисковая активность\nPIDS        — сколько процессов внутри контейнера',
                },
                { type: 'note', text: 'docker stats показывает только запущенные контейнеры. Для истории и алертов — cAdvisor + Prometheus + Grafana. docker stats — для «глянуть прямо сейчас», а не для мониторинга в проде.' },
                {
                  type: 'p',
                  text: '`docker stats` — это снимок метрик из cgroups через Docker API. CPU % считается как отношение использованного CPU-времени к прошедшему времени и может превышать 100% на многоядерных контейнерах (200% = два ядра). MEM USAGE — это working set: из `memory.current` вычитается неактивный файловый кэш, иначе кэш выглядел бы как утечка.',
                },
                {
                  type: 'code',
                  caption: 'Снимок и формат',
                  lang: 'bash',
                  code: 'docker stats --no-stream\ndocker stats --no-stream --format \'table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}\\t{{.PIDs}}\'\ndocker stats --no-stream --format \'{{json .}}\' app | jq\n\n# лимиты, относительно которых считаются проценты\ndocker inspect -f \'{{.HostConfig.NanoCpus}} {{.HostConfig.Memory}}\' app',
                },
                {
                  type: 'table',
                  caption: 'Колонки',
                  head: ['Колонка', 'Что означает', 'Подвох'],
                  rows: [
                    ['CPU %', 'доля от лимита/ядра', 'может быть > 100%'],
                    ['MEM USAGE / LIMIT', 'working set', 'без лимита показывает RAM хоста'],
                    ['MEM %', 'доля от лимита', 'без лимита почти всегда 0%'],
                    ['NET I/O', 'суммарно с старта', 'не скорость, а счётчик'],
                    ['BLOCK I/O', 'чтение/запись', 'включает кэш'],
                    ['PIDS', 'число процессов', 'растёт при fork-bomb'],
                  ],
                },
                {
                  type: 'p',
                  text: '`docker stats` не хранит историю: это «сейчас». Для алертов и графиков нужен агент, который периодически снимает метрики (cAdvisor, node_exporter, OTel collector). И помните: без `--memory` процент памяти считается от всей RAM хоста, а не от справедливой доли — картина обманчива.',
                },
                {
                  type: 'note',
                  text: 'Если `docker stats` показывает 0% CPU у явно работающего контейнера, проверьте cgroup v2 и версию Docker: старые версии на cgroup v2 иногда читали не те файлы. `docker info | grep -i cgroup` покажет режим.',
                },
              ],
            },
            {
              id: 'dk-l23-s2',
              title: 'cAdvisor и Prometheus',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'cAdvisor (Google) — стандартный инструмент для сбора метрик Docker-контейнеров. Собирает CPU, память, диск, сеть по каждому контейнеру и отдаёт в формате Prometheus. В продакшене — cAdvisor + Prometheus + Grafana — классический стек.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Запуск cAdvisor',
                  code: 'docker run -d \\\n  --name=cadvisor \\\n  --volume=/:/rootfs:ro \\\n  --volume=/var/run:/var/run:ro \\\n  --volume=/sys:/sys:ro \\\n  --volume=/var/lib/docker/:/var/lib/docker:ro \\\n  --volume=/dev/disk/:/dev/disk:ro \\\n  --publish=8080:8080 \\\n  --detach=true \\\n  --privileged \\\n  --device=/dev/kmsg \\\n  gcr.io/cadvisor/cadvisor:latest\n\n# Метрики доступны на http://localhost:8080/metrics\n# UI на http://localhost:8080/',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'prometheus.yml: собираем метрики',
                  code: 'global:\n  scrape_interval: 15s\n\nscrape_configs:\n  - job_name: cadvisor\n    static_configs:\n      - targets: [\'cadvisor:8080\']',
                },
                { type: 'note', text: 'Для одного сервера cAdvisor + Prometheus + Grafana — это 3 контейнера. Для K8s — Prometheus Operator, node-exporter и kube-state-metrics покрывают то же самое. На собеседовании по DevOps спросят: «Как мониторите контейнеры?» — правильный ответ именно такой.' },
                {
                  type: 'p',
                  text: 'cAdvisor читает cgroups и отдаёт метрики в формате Prometheus на `/metrics`: `container_cpu_usage_seconds_total`, `container_memory_working_set_bytes`, `container_fs_*`, `container_network_*`. Он запускается на каждом хосте, где есть контейнеры, и обычно требует монтирования `/var/lib/docker`, `/sys` и `/var/run` в read-only.',
                },
                {
                  type: 'code',
                  caption: 'Стек из трёх сервисов',
                  lang: 'yaml',
                  code: 'services:\n  cadvisor:\n    image: gcr.io/cadvisor/cadvisor:v0.49.1\n    privileged: true\n    devices: ["/dev/kmsg"]\n    volumes:\n      - /:/rootfs:ro\n      - /var/run:/var/run:ro\n      - /sys:/sys:ro\n      - /var/lib/docker/:/var/lib/docker:ro\n    ports: ["8080:8080"]\n\n  prometheus:\n    image: prom/prometheus:v2.55.0\n    volumes:\n      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro\n    ports: ["9090:9090"]\n\n  grafana:\n    image: grafana/grafana:11.3.0\n    ports: ["3000:3000"]',
                },
                {
                  type: 'code',
                  caption: 'prometheus.yml',
                  lang: 'yaml',
                  code: 'global:\n  scrape_interval: 15s\n\nscrape_configs:\n  - job_name: cadvisor\n    static_configs:\n      - targets: [\'cadvisor:8080\']\n  - job_name: node\n    static_configs:\n      - targets: [\'node-exporter:9100\']',
                },
                {
                  type: 'p',
                  text: 'В Kubernetes cAdvisor встроен в kubelet и доступен по `/metrics/cadvisor`; отдельный pod обычно не нужен. Для метрик хоста (диск, сеть, load) добавляют node_exporter, для состояния объектов — kube-state-metrics. Вместе они дают полную картину: контейнер, узел, оркестратор.',
                },
                {
                  type: 'note',
                  text: 'cAdvisor требует широких прав (часто `privileged`), поэтому не выставляйте его в интернет. Внутренний scrape через сеть кластера и отдельный порт — норма. Если политика запрещает privileged, смотрите в сторону OpenTelemetry Collector с hostmetrics receiver или managed-мониторинга.',
                },
              ],
            },
            {
              id: 'dk-l23-s3',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что из перечисленного — инструменты мониторинга контейнеров?',
                options: [
                  { id: 'a', text: 'docker stats' },
                  { id: 'b', text: 'cAdvisor + Prometheus + Grafana' },
                  { id: 'c', text: 'Dockerfile' },
                  { id: 'd', text: 'docker logs' },
                ],
                correct: ['a', 'b'],
                explanation:
                  'docker stats — быстрый взгляд. cAdvisor + Prometheus + Grafana — стандартный стек. Dockerfile — рецепт сборки, не мониторинг. docker logs — логи, а не метрики (хотя иногда используется для отладки).',
              },
            },
            {
              id: 'dk-l23-s4',
              title: 'Ключевые метрики контейнера',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'На что смотреть в первую очередь, когда «контейнер тормозит»? Четыре метрики покрывают 90% инцидентов.' },
                {
                  type: 'table',
                  caption: 'Что означают метрики',
                  head: ['Метрика', 'Тревога', 'Причина'],
                  rows: [
                    ['CPU %', 'Стабильно > 80% лимита', 'Тяжёлый код, неэффективный алгоритм, нет кэша'],
                    ['MEM USAGE / LIMIT', 'Растёт к 100%', 'Утечка памяти, мало лимита, нет cleanup'],
                    ['BLOCK I/O', 'Высокий read/write', 'Тяжёлый диск, логи без ротации, БД на медленном диске'],
                    ['PIDS', 'Приближается к лимиту', 'Утечка процессов, fork-bomb в скрипте'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Проверка лимитов',
                  code: '# Лимиты контейнера\ndocker inspect -f \'{{.HostConfig.Memory}}\' mycontainer\ndocker inspect -f \'{{.HostConfig.NanoCpus}}\' mycontainer\ndocker inspect -f \'{{.HostConfig.PidsLimit}}\' mycontainer\n\n# Текущее потребление\ndocker stats --no-stream mycontainer',
                },
                { type: 'note', text: 'Классический инцидент: контейнер без лимитов съедает всю RAM хоста — OOMKilled получают все. Всегда ставьте --memory и --cpus. Для прода — ещё --pids-limit (защита от fork-bomb).' },
                {
                  type: 'p',
                  text: 'Когда «контейнер тормозит», смотрят на четыре сигнала: CPU throttling, working set и OOM, рестарты и I/O. CPU % без throttling мало о чём говорит: контейнер может быть ограничен квотой и постоянно ждать. Поэтому ключевая метрика — `container_cpu_cfs_throttled_seconds_total` и отношение throttled-периодов к общим.',
                },
                {
                  type: 'table',
                  caption: 'Метрика → вопрос → действие',
                  head: ['Метрика', 'Вопрос', 'Действие'],
                  rows: [
                    ['`container_cpu_cfs_throttled_periods_total`', 'упирается ли в квоту', 'поднять `--cpus` или оптимизировать'],
                    ['`container_memory_working_set_bytes`', 'растёт ли к лимиту', 'найти утечку, поднять лимит'],
                    ['`container_oom_events_total`', 'были ли OOM', 'проверить лимит и пик'],
                    ['`container_restart_count`', 'циклические падения', 'логи, healthcheck, restart policy'],
                    ['`container_fs_writes_bytes_total`', 'не пишет ли слишком много', 'ротация логов, volume'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'PromQL-примеры',
                  lang: 'text',
                  code: '# доля throttled-периодов\nrate(container_cpu_cfs_throttled_periods_total{name="app"}[5m])\n/\nrate(container_cpu_cfs_periods_total{name="app"}[5m])\n\n# working set к лимиту\ncontainer_memory_working_set_bytes{name="app"}\n/ container_spec_memory_limit_bytes{name="app"} > 0.9\n\n# OOM за час\nincrease(container_oom_events_total{name="app"}[1h]) > 0',
                },
                {
                  type: 'p',
                  text: 'CPU % в `docker stats` — это использование, а не насыщение. Насыщение видно по throttling и runnable-очереди. Память — по working set относительно лимита и по OOM. Диск — по latency и очередям, а не только по объёму. Сеть — по дропам и retransmit, а не по абсолютному трафику.',
                },
                {
                  type: 'note',
                  text: 'Не ставьте алерт на «CPU > 80%» без контекста: приложение может штатно использовать всё, что ему дали. Алерт должен быть на насыщение (throttling) и на ошибки (OOM, 5xx), а не на саму нагрузку.',
                },
              ],
            },
            {
              id: 'dk-l23-s5',
              title: 'Проверь себя: метрики',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Контейнер «тормозит», CPU 20%, MEM 40%, BLOCK I/O высокий. Что вероятнее?',
                options: [
                  { id: 'a', text: 'Не хватает CPU' },
                  { id: 'b', text: 'Проблема с диском: тяжёлые I/O-операции (логи, БД, файлы)' },
                  { id: 'c', text: 'Утечка памяти' },
                  { id: 'd', text: 'Мало процессов (PIDS)' },
                ],
                correct: ['b'],
                explanation:
                  'Высокий BLOCK I/O при низких CPU и MEM — контейнер ждёт диск. Причины: логи без ротации, БД на медленном диске, активная запись/чтение файлов. Решение: ротация, быстрый SSD, кэш.',
              },
            },
          ],
        },
        {
          id: 'dk-l24',
          title: 'Healthcheck и restart policies в проде',
          minutes: 30,
          steps: [
            {
              id: 'dk-l24-s1',
              title: 'HEALTHCHECK в Dockerfile',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'dockerfile',
                  caption: 'HEALTHCHECK',
                  code: 'FROM python:3.12-slim\n\n# ... приложение ...\n\nHEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\\n  CMD python -c "import urllib.request; urllib.request.urlopen(\'http://localhost:8000/health\').read()" || exit 1',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Что покажет docker ps',
                  code: 'docker ps\n# CONTAINER ID   IMAGE         STATUS                    NAMES\n# abc123         myapp:1.4.2   Up 5 minutes (healthy)     web\n# def456         myapp:1.4.2   Up 2 minutes (unhealthy)   api\n# ghi789         myapp:1.4.2   Up 1 minute (health: starting)  worker',
                },
                {
                  type: 'list',
                  items: [
                    'HEALTHCHECK — команда, которая проверяет «жив ли сервис»',
                    '--interval=30s — как часто проверять',
                    '--timeout=3s — таймаут на проверку',
                    '--start-period=5s — сколько подождать до первой проверки (прогрев)',
                    '--retries=3 — сколько подряд неудач до статуса unhealthy',
                  ],
                },
                { type: 'note', text: 'HEALTHCHECK сам по себе НЕ перезапускает контейнер. Он только помечает статус. Перезапуск — задача оркестратора (docker swarm, Kubernetes, docker compose) или restart policy. На собеседовании это любят спрашивать: «HEALTHCHECK и restart — это одно и то же?» — нет.' },
                {
                  type: 'p',
                  text: '`HEALTHCHECK` описывает команду, которая проверяет работоспособность контейнера. Код возврата 0 — healthy, 1 — unhealthy, 2 — зарезервирован. Проверка выполняется внутри контейнера от того же пользователя, что и процесс, поэтому в distroless нет `curl` — используйте бинарник приложения или статический клиент. `HEALTHCHECK NONE` отключает проверку, унаследованную из базового образа.',
                },
                {
                  type: 'code',
                  caption: 'Проверка без curl',
                  lang: 'dockerfile',
                  code: 'FROM python:3.12-slim\n# ... приложение ...\nHEALTHCHECK --interval=30s --timeout=3s \\\n  --start-period=10s --retries=3 \\\n  CMD python -c "import urllib.request; \\\n      urllib.request.urlopen(\'http://127.0.0.1:8000/healthz\', timeout=2)" \\\n  || exit 1\n\n# либо свой бинарник\n# HEALTHCHECK CMD ["/app", "healthcheck"]',
                },
                {
                  type: 'table',
                  caption: 'Опции',
                  head: ['Опция', 'Смысл', 'Совет'],
                  rows: [
                    ['`--interval`', 'период проверки', '30s — разумный старт'],
                    ['`--timeout`', 'таймаут одной проверки', '3–5s, меньше interval'],
                    ['`--start-period`', 'время на прогрев', 'по реальному старту приложения'],
                    ['`--retries`', 'сколько подряд до unhealthy', '3'],
                    ['`--start-interval`', 'частота в start-period', 'новые версии Docker'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Healthcheck не убивает и не перезапускает контейнер. Он только меняет `State.Health.Status`, который видит `docker ps`, оркестратор и `depends_on: condition: service_healthy`. В Compose unhealthy-контейнер может быть перезапущен, если задана restart policy; в Kubernetes аналог — liveness/readiness probes, а не Docker HEALTHCHECK.',
                },
                {
                  type: 'note',
                  text: 'Проверка должна быть дешёвой и быстрой: не ходить в БД за тяжёлым отчётом и не запускать `curl` каждую секунду. Отдельный `/healthz`, который проверяет только процесс и минимальные зависимости, — стандарт. Тяжёлые проверки зависимостей лучше вынести в readiness.',
                },
              ],
            },
            {
              id: 'dk-l24-s2',
              title: 'Restart policies',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Четыре политики',
                  head: ['Политика', 'Когда перезапускает', 'Для чего'],
                  rows: [
                    ['no', 'Никогда (по умолчанию)', 'Одноразовые задачи, batch'],
                    ['on-failure[:max]', 'Только exit != 0', 'Джобы, фоновые обработчики'],
                    ['always', 'Всегда, даже после docker restart', 'Долгоживущие сервисы'],
                    ['unless-stopped', 'Всегда, кроме явной остановки', 'Стандарт для прода'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Примеры',
                  code: '# Прод-сервис\n# --restart unless-stopped: перезапустится после падения и после reboot\n# но не после docker stop (если вы явно остановили — так и надо)\ndocker run -d --restart unless-stopped --name web myapp:1.4.2\n\n# Batch-джоба — не перезапускать\n# --restart no: упал — упал, следующая попытка по крону\ndocker run --rm --restart no mybatch:1.0\n\n# С лимитом попыток\ndocker run -d --restart on-failure:5 --name worker myworker:1.0',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'В docker compose',
                  code: 'services:\n  web:\n    image: myapp:1.4.2\n    restart: unless-stopped\n    healthcheck:\n      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]\n      interval: 30s\n      timeout: 3s\n      retries: 3\n      start_period: 5s',
                },
                { type: 'note', text: 'Комбинация, которую используют в проде: --restart unless-stopped + HEALTHCHECK + depends_on: condition: service_healthy (в compose). Тогда сервис перезапускается при падении И при провале healthcheck (compose сам убивает unhealthy и перезапускает, если restart policy позволяет).' },
                {
                  type: 'p',
                  text: 'Restart policy задаёт, что демон делает после выхода процесса. `no` — ничего; `on-failure[:N]` — только при ненулевом коде; `always` — всегда, включая перезапуск демона; `unless-stopped` — то же, но явно остановленный контейнер не поднимается и после рестарта демона. Docker использует экспоненциальную задержку: от 100 мс до минуты, и сбрасывает её, если контейнер проработал достаточно долго.',
                },
                {
                  type: 'table',
                  caption: 'Поведение',
                  head: ['Политика', 'После падения', 'После `docker stop`', 'После рестарта демона'],
                  rows: [
                    ['`no`', 'нет', 'нет', 'нет'],
                    ['`on-failure`', 'да', 'нет', 'нет'],
                    ['`always`', 'да', 'нет (ждёт рестарта демона)', 'да'],
                    ['`unless-stopped`', 'да', 'нет', 'нет'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Практика',
                  lang: 'bash',
                  code: 'docker run -d --restart unless-stopped --name web myapp:1.0\ndocker run --rm mybatch:1.0                     # batch не перезапускаем\ndocker run -d --restart on-failure:5 worker:1.0\n\ndocker inspect -f \'{{json .HostConfig.RestartPolicy}}\' web\ndocker update --restart unless-stopped web',
                },
                {
                  type: 'p',
                  text: '`--rm` и `--restart` несовместимы: Docker не может одновременно удалить контейнер и перезапускать его. Для одноразовых задач используйте `--rm` без restart, а для сервисов — restart без `--rm`. `docker stop` подавляет restart, даже если политика `always`: это способ штатно выключить сервис.',
                },
                {
                  type: 'note',
                  text: 'Restart policy не лечит crashloop. Если контейнер падает через 5 секунд, `always` создаст бесконечный цикл и засорит логи. Сначала чините причину; для батчей используйте `on-failure` с лимитом, а для сервисов — healthcheck + внешний оркестратор.',
                },
              ],
            },
            {
              id: 'dk-l24-s3',
              title: 'Проверь себя: restart policy',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая restart policy лучше всего для долгоживущего прод-сервиса?',
                options: [
                  { id: 'a', text: 'no' },
                  { id: 'b', text: 'always' },
                  { id: 'c', text: 'on-failure' },
                  { id: 'd', text: 'unless-stopped' },
                ],
                correct: ['d'],
                explanation:
                  'unless-stopped = «перезапускай всегда, кроме явной остановки». always тоже перезапускает после docker stop при следующем docker start — что иногда нежелательно. unless-stopped — стандарт для прода.',
              },
            },
            {
              id: 'dk-l24-s4',
              title: 'Healthcheck vs readiness vs liveness',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В K8s есть три вида проверок: liveness, readiness, startup. В Docker — только одна (HEALTHCHECK), но она ближе к liveness. Понимание разницы — must-have для перехода между Docker и K8s.' },
                {
                  type: 'table',
                  caption: 'Три проверки (K8s) и одна (Docker)',
                  head: ['Проверка', 'Что проверяет', 'Действие при провале'],
                  rows: [
                    ['liveness', 'Жив ли процесс', 'Перезапустить контейнер'],
                    ['readiness', 'Готов ли принимать трафик', 'Убрать из endpoints сервиса (не убивать)'],
                    ['startup', 'Стартовал ли', 'Ждать, при провале — перезапуск'],
                    ['HEALTHCHECK (Docker)', 'Жив ли сервис (близко к liveness)', 'Пометить unhealthy (перезапуск — если restart policy)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'K8s: три пробы',
                  code: 'spec:\n  containers:\n    - name: web\n      startupProbe:\n        httpGet: { path: /healthz, port: 8000 }\n        failureThreshold: 30\n      readinessProbe:\n        httpGet: { path: /ready, port: 8000 }\n        periodSeconds: 5\n      livenessProbe:\n        httpGet: { path: /live, port: 8000 }\n        periodSeconds: 10',
                },
                { type: 'note', text: 'Классическая ошибка: liveness на тот же эндпоинт, что readiness. При перегрузке приложение медленно отвечает на readiness — liveness перезапускает его, усугубляя ситуацию. liveness должна проверять «не завис ли процесс», а не «справляется ли с нагрузкой».' },
                {
                  type: 'p',
                  text: 'Docker HEALTHCHECK — один флаг «здоров/не здоров», близкий к liveness. Kubernetes разделяет три проверки: startup (не перезапускать, пока приложение не стартовало), readiness (пускать ли трафик) и liveness (жив ли процесс). Смешивать их — классическая ошибка: liveness на тот же эндпоинт, что readiness, вызывает перезапуски под нагрузкой.',
                },
                {
                  type: 'table',
                  caption: 'Виды проверок',
                  head: ['Проверка', 'Вопрос', 'Реакция', 'Docker'],
                  rows: [
                    ['startup', 'стартовало ли', 'ждать, потом перезапуск', '`start-period`'],
                    ['readiness', 'готово ли к трафику', 'убрать из endpoints', 'нет прямого аналога'],
                    ['liveness', 'жив ли процесс', 'перезапустить', '`HEALTHCHECK`'],
                    ['Docker healthcheck', 'работоспособен ли', 'пометить unhealthy', 'да'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Разные эндпоинты',
                  lang: 'yaml',
                  code: 'spec:\n  containers:\n    - name: app\n      startupProbe:\n        httpGet: { path: /healthz, port: 8000 }\n        failureThreshold: 30\n        periodSeconds: 2\n      readinessProbe:\n        httpGet: { path: /ready, port: 8000 }\n        periodSeconds: 5\n      livenessProbe:\n        httpGet: { path: /live, port: 8000 }\n        periodSeconds: 10\n        failureThreshold: 3',
                },
                {
                  type: 'p',
                  text: '`/ready` должен проверять зависимости, без которых нельзя обслуживать запросы (БД, кэш), но осторожно: если БД недоступна у всех реплик, readiness уберёт все pod\'ы, и сервис станет полностью недоступен. `/live` проверяет только, что процесс не завис: не ходит в БД и не ждёт внешние сервисы.',
                },
                {
                  type: 'note',
                  text: 'В Compose аналог readiness — `depends_on: condition: service_healthy` и healthcheck. Но Compose не умеет «убрать из балансировки»: он просто ждёт статус. Для продакшена с трафиком нужен оркестратор с readiness-логикой, иначе трафик пойдёт в ещё не прогретый контейнер.',
                },
              ],
            },
            {
              id: 'dk-l24-s5',
              title: 'Проверь себя: liveness vs readiness',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем liveness отличается от readiness в K8s?',
                options: [
                  { id: 'a', text: 'Ничем, это синонимы' },
                  { id: 'b', text: 'liveness перезапускает контейнер, readiness убирает из endpoints (не убивает)' },
                  { id: 'c', text: 'liveness быстрее' },
                  { id: 'd', text: 'readiness — только для баз данных' },
                ],
                correct: ['b'],
                explanation:
                  'liveness: «не завис ли процесс» → перезапуск. readiness: «готов ли принимать трафик» → убрать из балансировки, но не убивать. Пока readiness-проба падает, трафик не идёт, но контейнер живёт и может восстановиться.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'dk-m8',
      title: 'Практикум',
      lessons: [
        {
          id: 'dk-l25',
          title: 'Практика: образы, Dockerfile, compose',
          minutes: 35,
          steps: [
            {
              id: 'dk-l25-s1',
              title: 'Образ vs контейнер',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое Docker-образ?',
                options: [
                  { id: 'a', text: 'Запущенный процесс' },
                  { id: 'b', text: 'Неизменяемый шаблон со слоями' },
                  { id: 'c', text: 'Dockerfile' },
                  { id: 'd', text: 'Volume' },
                ],
                correct: ['b'],
                explanation: 'Образ — шаблон. Контейнер — запущенный экземпляр образа. Из одного образа можно запустить много контейнеров.',
              },
            },
            {
              id: 'dk-l25-s2',
              title: 'Сборка образа',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Соберите образ `myapp` с тегом `1.0` из текущей папки.',
                accepted: ['docker build -t myapp:1.0 .', 'docker build -t myapp:1.0 ./'],
                placeholder: 'docker ...',
                hint: 'build, тег, точка',
                explanation: 'docker build -t myapp:1.0 . — точка в конце означает «текущая директория как контекст сборки».',
              },
            },
            {
              id: 'dk-l25-s3',
              title: 'Порядок слоёв',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте инструкции Dockerfile в правильном порядке (от базового образа до запуска)',
                items: ['FROM python:3.12-slim', 'WORKDIR /app', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'CMD ["python", "main.py"]'],
                correct: ['FROM python:3.12-slim', 'WORKDIR /app', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'CMD ["python", "main.py"]'],
                explanation: 'FROM → WORKDIR → COPY зависимостей → RUN установки → CMD запуска. Зависимости копируем до кода, чтобы кэш работал.',
              },
            },
            {
              id: 'dk-l25-s4',
              title: 'Dockerfile',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски в Dockerfile',
                text: '____ python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\n____ pip install -r requirements.txt',
                blanks: [
                  { accepted: ['FROM'], hint: 'базовый образ' },
                  { accepted: ['RUN'], hint: 'выполнить команду' },
                ],
                explanation: 'FROM — базовый образ. RUN — выполнить команду при сборке.',
              },
            },
            {
              id: 'dk-l25-s5',
              title: 'Команды Docker',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и её действие',
                pairs: [
                  { left: 'docker build', right: 'Собрать образ' },
                  { left: 'docker run', right: 'Запустить контейнер' },
                  { left: 'docker push', right: 'Отправить в registry' },
                  { left: 'docker pull', right: 'Скачать из registry' },
                ],
                explanation: 'build — сборка, run — запуск, push/pull — обмен с registry.',
              },
            },
            {
              id: 'dk-l25-s6',
              title: 'Multi-stage',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Минимум сколько стадий (FROM) нужно в multi-stage Dockerfile для сборки и запуска?',
                correct: 2,
                explanation: 'Минимум 2: одна для сборки (с компиляторами), вторая — финальная (только артефакт).',
              },
            },
            {
              id: 'dk-l25-s7',
              title: 'Кэш слоёв',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что сбрасывает кэш слоя в Docker?',
                options: [
                  { id: 'a', text: 'Изменение файла, скопированного в этом слое' },
                  { id: 'b', text: 'Изменение предыдущего слоя' },
                  { id: 'c', text: 'Изменение переменной окружения в команде' },
                  { id: 'd', text: 'Простой Dockerfile' },
                ],
                correct: ['a', 'b', 'c'],
                explanation: 'Кэш инвалидируется, если изменилась инструкция, её аргументы или входные файлы. Изменение предыдущего слоя ломает все последующие.',
              },
            },
            {
              id: 'dk-l25-s8',
              title: 'VM vs контейнер',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, что верно для каждого',
                columns: ['VM', 'Контейнер'],
                rows: [
                  { label: 'Отдельное ядро ОС', correct: ['VM'] },
                  { label: 'Делит ядро с хостом', correct: ['Контейнер'] },
                  { label: 'Стартует за миллисекунды', correct: ['Контейнер'] },
                  { label: 'Тяжелее по ресурсам', correct: ['VM'] },
                ],
                explanation: 'VM виртуализирует железо и запускает свою ОС. Контейнер — изолированный процесс на общем ядре.',
              },
            },
            {
              id: 'dk-l25-s9',
              title: 'Напишите Dockerfile',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите Dockerfile для Python-приложения: базовый образ python:3.12-slim, рабочая папка /app, копирование и установка requirements.txt, запуск main.py.',
                starterCode: '# ваш Dockerfile\n',
                mustInclude: [
                  { pattern: '^FROM python:3\\.12-slim', message: 'Нужен базовый образ FROM python:3.12-slim' },
                  { pattern: '^WORKDIR /app', message: 'Нужен WORKDIR /app' },
                  { pattern: '^COPY requirements\\.txt', message: 'Нужно COPY requirements.txt' },
                  { pattern: '^RUN pip install', message: 'Нужен RUN pip install' },
                  { pattern: '^CMD ', message: 'Нужен CMD для запуска' },
                ],
                mustNotInclude: [
                  { pattern: 'password=', message: 'Не храните пароли в Dockerfile' },
                ],
                explanation: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD ["python", "main.py"]',
              },
            },
            {
              id: 'dk-l25-s10',
              title: 'Volume',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен Docker volume?',
                options: [
                  { id: 'a', text: 'Ускорить сборку' },
                  { id: 'b', text: 'Сохранить данные после удаления контейнера' },
                  { id: 'c', text: 'Уменьшить размер образа' },
                  { id: 'd', text: 'Изолировать сеть' },
                ],
                correct: ['b'],
                explanation: 'Volume живёт независимо от контейнера. Нужен для БД, загрузок, логов — всего, что нельзя потерять.',
              },
            },
            {
              id: 'dk-l25-s11',
              title: 'Тренажёр: сборка образа и создание volume',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'devops@build:~/app$',
                    task: 'Соберите Docker-образ myapp:1.0 из текущей директории (.), создайте именованный том pgdata и проверьте список всех локальных томов.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Соберите образ с тегом myapp:1.0 из текущей папки',
                        acceptedPatterns: ['^docker\\s+build\\s+-t\\s+myapp:1\\.0\\s+\\./?$'],
                        output: '[+] Building 2.4s (8/8) FINISHED\n => => naming to docker.io/library/myapp:1.0',
                      },
                      {
                        instruction: 'Шаг 2: Создайте volume с именем pgdata',
                        acceptedPatterns: ['^docker\\s+volume\\s+create\\s+pgdata$'],
                        output: 'pgdata',
                      },
                      {
                        instruction: 'Шаг 3: Выведите список существующих Docker-томов (docker volume ls)',
                        acceptedPatterns: ['^docker\\s+volume\\s+ls$'],
                        output: 'DRIVER    VOLUME NAME\nlocal     pgdata',
                      },
                    ],
                    solution: 'docker build -t myapp:1.0 .\ndocker volume create pgdata\ndocker volume ls',
                    hint: 'Используйте docker build -t myapp:1.0 ., затем docker volume create pgdata и docker volume ls.',
                  },
                },
                {
                  type: 'p',
                  text: '`docker build -t myapp:1.0 .` делает три вещи: отправляет контекст (с учётом `.dockerignore`), выполняет инструкции по слоям и сохраняет результат в локальный image store под именем `myapp:1.0`. Точка в конце — это контекст, а не «текущая папка»: без неё команда не найдёт Dockerfile. Тег — часть имени, по которой образ можно запустить или запушить.',
                },
                {
                  type: 'code',
                  caption: 'Сборка и проверка',
                  lang: 'bash',
                  code: 'docker build -t myapp:1.0 .\n# => => naming to docker.io/library/myapp:1.0\n\ndocker image ls myapp\ndocker image inspect -f \'{{.Id}} {{.Size}}\' myapp:1.0\n\n# пересборка с кэшем\n# => CACHED [2/5] COPY requirements.txt .\ndocker build -t myapp:1.0 .',
                },
                {
                  type: 'p',
                  text: 'Тег `myapp:1.0` локальный: он существует только на этой машине, пока вы не сделаете `docker push`. Полное имя для registry включает хост: `ghcr.io/myorg/myapp:1.0`. Если собрать с коротким именем и запушить, Docker попытается отправить в Docker Hub под вашим namespace — и, скорее всего, получит `denied`.',
                },
                {
                  type: 'code',
                  caption: 'Volume: создать и проверить',
                  lang: 'bash',
                  code: 'docker volume create pgdata\ndocker volume ls\ndocker volume inspect pgdata\n# "Mountpoint": "/var/lib/docker/volumes/pgdata/_data"\n\ndocker run -d --name db \\\n  -e POSTGRES_PASSWORD=secret \\\n  -v pgdata:/var/lib/postgresql/data \\\n  postgres:16\n\ndocker inspect -f \'{{json .Mounts}}\' db | jq',
                },
                {
                  type: 'table',
                  caption: 'Что проверить после тренажёра',
                  head: ['Проверка', 'Команда', 'Ожидание'],
                  rows: [
                    ['образ существует', '`docker image ls myapp`', 'тег `1.0`'],
                    ['volume создан', '`docker volume ls`', 'строка `pgdata`'],
                    ['volume примонтирован', '`docker inspect -f \'{{json .Mounts}}\' db`', '`Type: volume`, `Name: pgdata`'],
                    ['данные переживают rm', '`docker rm -f db`, затем новый run', 'данные на месте'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Volume переживает удаление контейнера, но не удаляется вместе с ним. `docker volume rm pgdata` сработает только после удаления всех контейнеров, которые его используют. `docker volume prune` удаляет все неиспользуемые volume — на проде это опасная команда.',
                },
              ],
            },
            {
              id: 'dk-l25-s12',
              title: 'Тренажёр: управление стеком в Docker Compose',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'devops@prod:~/stack$',
                    task: 'Поднимите многосервисный стек в фоновом режиме через docker compose, проверьте статус запущенных сервисов и аккуратно остановите стек без удаления volumes (docker compose down).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Запустите стек в фоновом режиме (docker compose up -d)',
                        acceptedPatterns: ['^docker\\s+compose\\s+up\\s+-d$'],
                        output: '[+] Running 3/3\n ✔ Network stack_default  Created\n ✔ Container stack-db-1   Started\n ✔ Container stack-app-1  Started',
                      },
                      {
                        instruction: 'Шаг 2: Проверьте статус сервисов стека (docker compose ps)',
                        acceptedPatterns: ['^docker\\s+compose\\s+ps$'],
                        output: 'NAME          IMAGE         STATUS          PORTS\nstack-app-1   myapp:1.0     Up 10 seconds   0.0.0.0:8080->8000/tcp\nstack-db-1    postgres:16   Up 12 seconds   5432/tcp',
                      },
                      {
                        instruction: 'Шаг 3: Остановите и удалите контейнеры стека, сохранив том БД (без флага -v)',
                        acceptedPatterns: ['^docker\\s+compose\\s+down$'],
                        commonMistakes: [
                          {
                            pattern: '^docker\\s+compose\\s+down\\s+-v$',
                            output: 'Осторожно! Флаг -v удалит именованный volume вместе с базой данных. Выполните просто docker compose down.',
                          },
                        ],
                        output: '[+] Running 3/3\n ✔ Container stack-app-1  Removed\n ✔ Container stack-db-1   Removed\n ✔ Network stack_default  Removed',
                      },
                    ],
                    solution: 'docker compose up -d\ndocker compose ps\ndocker compose down',
                    hint: 'Последовательность: docker compose up -d → docker compose ps → docker compose down.',
                  },
                },
                {
                  type: 'p',
                  text: '`docker compose up -d` читает `compose.yaml` (или `docker-compose.yml`), создаёт сеть проекта, поднимает сервисы в правильном порядке и возвращает управление. `docker compose ps` показывает статус, `docker compose logs` — логи, `docker compose down` удаляет контейнеры и сеть, но оставляет named volumes. Это ключевое отличие от `down -v`.',
                },
                {
                  type: 'code',
                  caption: 'Полный цикл',
                  lang: 'bash',
                  code: 'docker compose up -d\n# => Network stack_default Created\n# => Container stack-db-1 Started\n# => Container stack-app-1 Started\n\ndocker compose ps\ndocker compose logs --tail=50 app\ndocker compose exec app sh\n\ndocker compose down\n# контейнеры и сеть удалены, volume stack_pgdata остался\ndocker volume ls | grep pgdata',
                },
                {
                  type: 'table',
                  caption: 'Команды и их эффект',
                  head: ['Команда', 'Контейнеры', 'Сеть', 'Volumes'],
                  rows: [
                    ['`up -d`', 'создаёт/запускает', 'создаёт', 'создаёт при необходимости'],
                    ['`stop`', 'останавливает', 'оставляет', 'оставляет'],
                    ['`down`', 'удаляет', 'удаляет', 'оставляет'],
                    ['`down -v`', 'удаляет', 'удаляет', 'удаляет'],
                    ['`down --rmi all`', 'удаляет', 'удаляет', 'оставляет'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Проект получает имя по каталогу, поэтому volume называется `<project>_pgdata`, а сеть — `<project>_default`. Если запустить compose из другого каталога или с другим `-p`, это будет другой проект: он не увидит старые контейнеры и создаст новые volume. Проверяйте `docker compose ls` и `COMPOSE_PROJECT_NAME`, если «данные пропали».',
                },
                {
                  type: 'note',
                  text: 'Перед `down -v` всегда проверяйте, что бэкап есть: команда удаляет named volumes без дополнительного подтверждения. Для безопасного деплоя базу лучше держать вне compose-проекта — во внешнем managed-хранилище или в volume с явным именем и отдельным бэкапом.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
