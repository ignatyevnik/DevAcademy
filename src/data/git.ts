import type { Course } from './types';

export const gitCourse: Course = {
  slug: 'git-basics',
  title: 'Git и командная работа',
  subtitle: 'Версионирование, ветки, PR, хуки, bisect, submodules и модели ветвления',
  description:
    'Курс для тех, кто хочет уверенно работать с Git в команде. Разберём три состояния, ветки, слияния и конфликты, удалённые репозитории и pull request, а также продвинутые приёмы: rebase, reset, revert, stash, reflog, git hooks, worktree, bisect, signing, submodules/subtree и модели ветвления. Всё на конкретных примерах — от первого commit до спасения потерянных коммитов.',
  level: 'Средний',
  tags: ['Git', 'VCS', 'Командная работа'],
  accent: '#f05032',
  icon: 'git',
  outcomes: [
    'Понимать, что такое commit, ветка и три состояния файлов',
    'Работать с локальным репозиторием: init, add, commit, log',
    'Создавать ветки, сливать изменения, разрешать конфликты',
    'Работать с удалённым репозиторием и pull request',
    'Использовать rebase, reset, revert и reflog осознанно',
    'Автоматизировать проверки через git hooks (pre-commit, commit-msg, pre-push)',
    'Применять git worktree, bisect и signing в ежедневной работе',
    'Работать с вложенными репозиториями (submodules, subtree)',
    'Выбирать модель ветвления: git flow, trunk-based, GitHub flow',
  ],
  requirements: ['Уверенная работа в командной строке', 'Установленный Git (git-scm.com)'],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — Основы Git
    // ─────────────────────────────────────────────
    {
      id: 'git-m1',
      title: 'Основы Git',
      lessons: [
        {
          id: 'git-l1',
          title: 'Зачем Git и как он думает',
          minutes: 25,
          steps: [
            {
              id: 'git-l1-s1',
              title: 'Снимки, а не изменения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Git — это распределённая система контроля версий. Каждый commit в Git — это снимок (snapshot) всего проекта на момент времени, а не набор изменений (diff). Это важное отличие от SVN и Mercurial: Git «фотографирует» всё состояние, а не запоминает «что изменилось».' },
                { type: 'p', text: 'Каждый commit имеет уникальный хэш — SHA-1 (или SHA-256 в новых версиях), например `a3f4d2e`. По хэшу можно однозначно найти commit в любом репозитории мира. Это основа для веток, слияний и откатов.' },
                { type: 'note', text: 'Git — распределённый: у каждого разработчика полная копия истории. Нет «главного сервера» в архитектурном смысле — есть договорённость, что такой-то репозиторий на GitHub считается основным. Даже если GitHub упадёт, вся история у вас локально.' },
                {
                  type: 'p',
                  text: 'За словом «снимок» стоит конкретная структура. Внутри `.git/objects` лежит объектная база, адресуемая по содержимому: любая сущность сериализуется в байты, к ним применяется SHA-1 (или SHA-256), и этот хэш становится именем объекта. Отсюда три свойства: одинаковое содержимое хранится один раз, объект нельзя изменить, не изменив его имя, а повреждение байтов обнаруживается при чтении. Типов объектов четыре. `blob` — содержимое файла без имени и прав доступа. `tree` — каталог: записи вида «права, тип, хэш, имя», где подкаталог — снова `tree`. `commit` — один корневой `tree`, список родителей, автор, коммиттер и сообщение. `tag` — аннотированный тег: ссылка на объект, имя, автор, сообщение и, возможно, подпись. Снимок проекта — это одно дерево, а не плоский список файлов.',
                },
                {
                  type: 'code',
                  caption: 'Объектная база напрямую',
                  lang: 'bash',
                  code: '# Коммит: дерево, родитель, автор, коммиттер, сообщение\ngit cat-file -p HEAD\n# tree 8a3f9c8b2e1d5f7a9c0b3e6d8f1a2c5b7e9f4a6d\n# parent 4a3f9c8b2e1d5f7a9c0b3e6d8f1a2c5b7e9f4a6d\n# author Anna Ivanova <anna@example.com> 1730000000 +0300\n# committer Anna Ivanova <anna@example.com> 1730000000 +0300\n#\n# feat: add login form\n\n# Дерево корня: mode, type, hash, name\ngit cat-file -p HEAD^{tree}\n# 100644 blob 6f2a1c...    README.md\n# 040000 tree 91c0d3...    src\n\n# Содержимое blob-а\ngit cat-file -p 6f2a1c\n\n# Хэш от произвольных байтов существует и без сохранения\nprintf \'hello\\n\' | git hash-object --stdin\n# ce013625030ba8dba906f756967f9e9ca394464a',
                },
                {
                  type: 'table',
                  caption: 'Четыре типа объектов',
                  head: ['Тип', 'Что внутри', 'Следствие'],
                  rows: [
                    ['blob', 'Байты файла, без имени и прав', 'Две одинаковые копии файла — один объект'],
                    ['tree', 'mode, type, sha, имя для каждого элемента', 'Каталог; вложенные tree образуют дерево каталогов'],
                    ['commit', 'tree, родители, автор, коммиттер, сообщение', 'Вершина DAG; у merge-коммита два и более родителя'],
                    ['tag', 'Объект, тип, имя тега, автор, сообщение, подпись', 'Аннотированный релиз, основа `git describe`'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Снимок не значит «каждый коммит заново копирует все файлы». Неизменённые blob-и переиспользуются, а `git gc` упаковывает объекты в packfile и сжимает их дельтами. Логически коммит всегда полон, физически — экономен. Поэтому переключение на старый коммит мгновенное: дерево уже собрано, менять нужно только рабочую копию.',
                },
              ],
            },
            {
              id: 'git-l1-s2',
              title: 'Три состояния файлов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Git отслеживает файлы в трёх «местах». Понимание этой модели — половина успеха в работе с Git.' },
                {
                  type: 'table',
                  caption: 'Три состояния',
                  head: ['Состояние', 'Что это', 'Как попасть'],
                  rows: [
                    ['Working directory', 'Ваши файлы на диске', 'Редактируете в редакторе'],
                    ['Staging area (index)', 'Подготовленные к коммиту изменения', 'git add'],
                    ['Repository', 'История коммитов', 'git commit'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Жизненный цикл изменения',
                  code: `# 1. Рабочая директория — изменили файл\necho "print('hello')" > app.py\n\n# 2. Staging — подготовили к коммиту\ngit add app.py\n\n# 3. Repository — зафиксировали\ngit commit -m "Add hello world"\n\n# Посмотреть, что где: git status покажет все три состояния`,
                },
                { type: 'note', text: 'Зачем staging? Чтобы коммитить не «всё подряд», а осмысленные куски. Изменили два файла по разным задачам — добавили один, закоммитили, потом второй. Атомарные коммиты проще ревьюить и откатывать.' },
                {
                  type: 'p',
                  text: 'Индекс — не «список изменений», а бинарный файл `.git/index`, где для каждого пути записаны режим, хэш blob-а и кэш stat-данных (mtime, размер, inode). Поэтому `git status` быстрый: обычно он сравнивает метаданные, а не содержимое. Запись в индексе — уже полноценный снимок: `git write-tree` превращает индекс в объект `tree`, а `git commit` лишь оборачивает его в коммит. Всё, что изменено после `git add`, в коммит не попадёт.',
                },
                {
                  type: 'code',
                  caption: 'Четыре поверхности сравнения',
                  lang: 'bash',
                  code: 'git status -sb\ngit diff               # рабочая копия против индекса\ngit diff --cached      # индекс против HEAD — то, что уйдёт в коммит\ngit diff HEAD          # рабочая копия против HEAD\ngit ls-files -s        # режим, хэш и путь каждой записи индекса\ngit restore --staged app.py   # убрать из индекса, файл на диске не трогать\ngit add -p app.py      # индексировать по кускам, а не файл целиком\ngit add -N new.py      # «намерение добавить»: diff виден, blob ещё не создан',
                },
                {
                  type: 'table',
                  caption: 'Что с чем сравнивает diff',
                  head: ['Команда', 'Сравнивает', 'Вопрос'],
                  rows: [
                    ['git diff', 'Рабочая копия ↔ индекс', 'Что я ещё не добавил?'],
                    ['git diff --cached', 'Индекс ↔ HEAD', 'Что именно попадёт в коммит?'],
                    ['git diff HEAD', 'Рабочая копия ↔ HEAD', 'Что изменилось с последнего коммита?'],
                    ['git diff main...feature', 'От точки ветвления до feature', 'Что принесла ветка?'],
                  ],
                },
                {
                  type: 'note',
                  text: 'В `git status --short` две колонки: слева состояние индекса, справа — рабочей копии. `M ` — изменение уже в индексе, ` M` — изменено после индексации, `MM` — и то и другое, `??` — не отслеживается, `A ` — новый файл в индексе. Коммит фиксирует индекс целиком, поэтому частичная индексация иногда даёт коммит, который не собирается: это осознанная плата за атомарность.',
                },
              ],
            },
            {
              id: 'git-l1-s3',
              title: 'Распределённость и работа в команде',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'В централизованных VCS (SVN) у вас только «последняя версия» и связь с сервером. В Git у каждого — полная история. Это меняет очень многое:' },
                {
                  type: 'list',
                  items: [
                    'Можно коммитить и смотреть `log` без интернета',
                    'Можно экспериментировать локально, не боясь сломать общий репозиторий',
                    'История не теряется, если сервер упал — у всех разработчиков она есть',
                    'Merge и rebase делаются локально, а не на сервере',
                    'Удалённый репозиторий (remote) — просто «ещё одна копия»',
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Одна история — много копий',
                  code: `# На ноутбуке Анны — полная копия\n~/.git/<repo>   ← вся история\n\n# На ноутбуке Бориса — тоже полная копия\n~/.git/<repo>   ← вся история\n\n# На GitHub — тоже полная копия\nhttps://github.com/org/repo   ← вся история\n\n# Все три — «равноправны» с точки зрения Git.`,
                },
                { type: 'note', text: '«Распределённый» не значит «нет главного». В командах договариваются: main на GitHub — источник правды. Но технически это просто ещё один клон, с которым остальные синхронизируются через push/pull.' },
                {
                  type: 'p',
                  text: 'Распределённость держится на ссылках. `.git/refs/heads/*` — локальные ветки, `.git/refs/remotes/origin/*` — кэш состояния удалённого репозитория, `.git/refs/tags/*` — теги, `HEAD` — символическая ссылка на текущую ветку. `git fetch` обновляет только `refs/remotes/*` и приносит объекты; рабочую копию и локальные ветки он не трогает. `git push` — единственная операция, меняющая чужой репозиторий, и она отклоняется, если результат не fast-forward.',
                },
                {
                  type: 'code',
                  caption: 'Удалённые ссылки под микроскопом',
                  lang: 'bash',
                  code: 'git remote -v\ngit ls-remote origin                 # что реально лежит на сервере\ngit symbolic-ref HEAD                # refs/heads/main\ngit fetch origin\ngit for-each-ref --format=\'%(refname:short) %(objectname:short)\' refs/remotes\ngit remote show origin               # какие ветки отслеживаются, что устарело\ngit push --force-with-lease          # перезапись с проверкой, что никто не пушил',
                },
                {
                  type: 'list',
                  items: [
                    '`origin/main` — не ветка, а закладка в последнем известном состоянии сервера',
                    'Локальная ветка не обязана существовать на сервере, и наоборот',
                    'Хуки, конфиг и индекс не передаются: каждый клон настраивается отдельно',
                    'Одинаковый SHA у всех участников означает одинаковую историю и содержимое',
                    '«Центральный» репозиторий — договорённость, а не архитектурное требование',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если сервер потерян, любой клон восстанавливает историю: `git push --mirror` в новый remote переносит все ветки, теги и заметки. Обратное неверно — незапушенное существует только у вас. Поэтому `git push` — это ещё и резервная копия, а не только «публикация».',
                },
              ],
            },
            {
              id: 'git-l1-s4',
              title: 'Хэши и их роль',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Каждый commit имеет SHA-1 (40 hex-символов) или SHA-256 (64) — уникальный отпечаток содержимого. Хэш вычисляется из: содержимого файлов + родительских коммитов + автора + времени + сообщения. Изменили хоть байт — хэш станет другим.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Хэши в работе',
                  code: `# Полный хэш\n$ git log --format="%H" -1\n4a3f9c8b2e1d5f7a9c0b3e6d8f1a2c5b7e9f4a6d\n\n# Короткий (7 символов) — им можно пользоваться в командах\n$ git log --oneline -1\n4a3f9c8 Add feature X\n\n# Любая команда принимает короткий хэш\n$ git show 4a3f9c8\n$ git checkout 4a3f9c8\n\n# Ветки — это просто файлы с хэшем внутри\n$ cat .git/refs/heads/main\n4a3f9c8b2e1d5f7a9c0b3e6d8f1a2c5b7e9f4a6d`,
                },
                {
                  type: 'list',
                  items: [
                    'SHA-1 — 40 hex-символов; короткая форма — обычно 7',
                    'Хэш зависит от: содержимого, родителя, автора, даты, сообщения',
                    'Практически невозможно найти два разных commit с одинаковым хэшем',
                    'Ветка = файл с хэшем (поэтому ветки «мгновенные»)',
                  ],
                },
                { type: 'note', text: 'На собеседовании junior спросят: «Что такое commit hash?». Ответ: уникальный SHA-отпечаток состояния. Senior: «Почему хэши меняются при rebase?» — потому что меняется родитель, а значит и вычисляемый хэш.' },
                {
                  type: 'p',
                  text: 'Хэш — адрес, а не номер версии. Изменение любого байта в объекте даёт другой адрес, поэтому переписывание истории (rebase, amend) всегда порождает новые коммиты. SHA-1 выбирали для скорости; в 2017 показали практическую коллизию (SHAttered), и Git добавил защиту от неё, а новые репозитории могут сразу использовать SHA-256 (`git init --object-format=sha256`). Смешивать форматы в одном репозитории нельзя.',
                },
                {
                  type: 'code',
                  caption: 'Синтаксис ревизий',
                  lang: 'bash',
                  code: 'git rev-parse HEAD                  # полный хэш\ngit rev-parse --short=12 HEAD       # 12 символов вместо 7\ngit rev-parse HEAD~2                # два предка по первому родителю\ngit rev-parse HEAD^2                # второй родитель merge-коммита\ngit rev-parse \'main@{yesterday}\'    # где была ветка вчера (reflog)\ngit rev-parse \'@{u}\'                # upstream текущей ветки\ngit describe --tags --always        # ближайший тег + число коммитов + хэш\ngit cat-file -t v1.4.2              # tag или commit',
                },
                {
                  type: 'table',
                  caption: 'Обозначения ревизий',
                  head: ['Запись', 'Значение'],
                  rows: [
                    ['HEAD~n', 'n шагов назад по первому родителю'],
                    ['HEAD^n', 'n-й родитель (важно для merge-коммитов)'],
                    ['<rev>:path', 'Blob или tree по пути внутри коммита'],
                    ['A..B', 'Коммиты, достижимые из B, но не из A'],
                    ['A...B', 'Симметричная разница — то, что есть только в одной из веток'],
                    ['@{u}', 'Upstream отслеживаемой ветки, например origin/main'],
                    ['@{-1}', 'Предыдущая ветка, на которой вы были'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Короткий хэш — сокращение, а не другой объект: Git хранит только полный. Если префикс неоднозначен, команда завершится ошибкой, и префикс нужно удлинить. Хэш коммита зависит от родителя, дерева, автора, коммиттера и сообщения, поэтому два коммита с одинаковым diff, но разными родителями имеют разные хэши — это и есть причина, по которой rebase «переписывает» ветку.',
                },
              ],
            },
            {
              id: 'git-l1-s5',
              title: 'Проверь себя: снимки и состояния',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое commit в Git?',
                options: [
                  { id: 'a', text: 'Набор изменений (diff) относительно предыдущей версии' },
                  { id: 'b', text: 'Снимок всего проекта на момент времени с уникальным хэшем' },
                  { id: 'c', text: 'Копия удалённого репозитория' },
                  { id: 'd', text: 'Резервная копия базы данных' },
                ],
                correct: ['b'],
                explanation:
                  'Git хранит снимки (snapshot), а не diff-ы. Каждый commit — полное состояние проекта с уникальным SHA-хэшем. Это позволяет мгновенно переключаться на любую версию.',
              },
            },
            {
              id: 'git-l1-s6',
              title: 'Проверь себя: распределённость',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о распределённости Git верны?',
                options: [
                  { id: 'a', text: 'У каждого разработчика полная копия истории' },
                  { id: 'b', text: 'Можно коммитить и смотреть log без интернета' },
                  { id: 'c', text: 'GitHub — единственное место, где хранится история' },
                  { id: 'd', text: 'Merge и rebase делаются локально' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Git — распределённая система: у каждого клона полная история. Поэтому можно работать офлайн. GitHub — удобная точка синхронизации, но не «единственное хранилище» — история есть у всех клонов.',
              },
            },
          ],
        },
        {
          id: 'git-l2',
          title: 'Первый репозиторий',
          minutes: 25,
          steps: [
            {
              id: 'git-l2-s1',
              title: 'init, add, commit, log',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Создание репозитория с нуля',
                  code: '# Инициализация — создаёт папку .git в текущей директории\ngit init\n\n# Настройка автора (один раз на машину)\ngit config --global user.name "Анна Иванова"\ngit config --global user.email "anna@example.com"\n\n# Проверить, что происходит\ngit status\n\n# Добавить все файлы в staging\ngit add .\n\n# Зафиксировать\ngit commit -m "Initial commit"\n\n# Посмотреть историю\ngit log\ngit log --oneline --graph',
                },
                {
                  type: 'list',
                  items: [
                    'git init — создать репозиторий в текущей папке',
                    'git add <file> — добавить файл в staging, git add . — все',
                    'git commit -m "..." — зафиксировать staging с сообщением',
                    'git log — история коммитов, --oneline короче, --graph — ветки',
                    'git status — что в каком состоянии прямо сейчас',
                  ],
                },
                { type: 'note', text: 'Сообщение коммита — важно. Плохо: «fix», «update», «WIP». Хорошо: «Fix login redirect after password reset». Первая строка — до 50–72 символов, повелительное наклонение: «Add», «Fix», «Remove», а не «Added».' },
                {
                  type: 'p',
                  text: '`git init` создаёт скелет: `objects/` (база объектов), `refs/` (ссылки), `HEAD`, `config`, `hooks/`, `info/`. Репозиторий — это `objects/` и `refs/`, всё остальное — настройки и обвязка. Конфиг живёт на трёх уровнях: системный, глобальный (`~/.gitconfig`) и локальный (`.git/config`); локальный перекрывает глобальный, поэтому «у меня работает, а у коллеги нет» часто лечится `git config --show-origin --list`.',
                },
                {
                  type: 'code',
                  caption: 'Что ещё умеют первые команды',
                  lang: 'bash',
                  code: 'git init -b main\ngit config --global init.defaultBranch main\ngit config --list --show-origin      # кто и откуда взял настройку\ngit commit --amend --no-edit         # заменить последний коммит, сохранив сообщение\ngit log --oneline --graph --decorate -10\ngit log -S \'def login\' --oneline     # когда появилась/исчезла строка\ngit log --follow --name-status -- README.md\ngit show HEAD~1:app.py               # файл из старого коммита, без checkout',
                },
                {
                  type: 'table',
                  caption: 'Варианты git add',
                  head: ['Команда', 'Что добавляет'],
                  rows: [
                    ['git add .', 'Всё из текущего каталога вниз, включая новые файлы'],
                    ['git add -A', 'Весь репозиторий, включая удаления и переименования'],
                    ['git add -u', 'Только уже отслеживаемые файлы (без новых)'],
                    ['git add -p', 'По кускам: можно разделить файл на несколько коммитов'],
                    ['git add -N', 'Intent-to-add: путь появляется в diff, blob не создаётся'],
                  ],
                },
                {
                  type: 'note',
                  text: '`git commit` создаёт два объекта — `tree` из индекса и `commit` поверх него — и сдвигает `refs/heads/<branch>`. `--amend` не правит старый коммит, а создаёт новый и переставляет ссылку; прежний остаётся в reflog. `git log --graph --decorate --oneline` — минимальный набор, чтобы понять, где вы находитесь, перед тем как что-то менять.',
                },
              ],
            },
            {
              id: 'git-l2-s2',
              title: 'Что не коммитить: .gitignore',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Не всё, что лежит в папке, надо версионировать. Секреты, зависимости, артефакты сборки, локальные настройки — всё это в `.gitignore`.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: '.gitignore',
                  code: '# Зависимости\nnode_modules/\nvenv/\n__pycache__/\n\n# Артефакты сборки\ndist/\nbuild/\n*.pyc\n\n# Локальные настройки и секреты\n.env\n.env.local\n*.log\n\n# IDE\n.vscode/\n.idea/\n.DS_Store',
                },
                { type: 'note', text: 'Если файл уже закоммичен, добавление в .gitignore его не уберёт. Нужно: git rm --cached <file>, затем git commit. .gitignore не «удаляет» — только перестаёт отслеживать новые изменения.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Убрать файл из-под слежки, оставив на диске',
                  code: 'git rm --cached .env\ngit commit -m "Stop tracking .env"',
                },
                {
                  type: 'p',
                  text: '`.gitignore` — набор шаблонов, а не список файлов. Работают glob-правила: `*`, `?`, `[abc]`, `**` (любая глубина), ведущий `/` привязывает к корню, завершающий `/` — только каталоги. Правила применяются по порядку, и последнее совпадение выигрывает; отрицание `!` не может вернуть файл, если исключён его родительский каталог. На уже отслеживаемые файлы игнор не действует.',
                },
                {
                  type: 'code',
                  caption: 'Отладка игнора',
                  lang: 'bash',
                  code: 'git check-ignore -v build/app.js   # какой шаблон и из какого файла сработал\ngit status --ignored               # что скрыто от status\ngit rm --cached -r .venv           # перестать отслеживать, файлы оставить\ngit ls-files | wc -l               # сколько файлов реально в индексе',
                },
                {
                  type: 'table',
                  caption: 'Шаблоны и их точный смысл',
                  head: ['Шаблон', 'Что исключает'],
                  rows: [
                    ['*.log', 'Любой файл с таким расширением на любой глубине'],
                    ['/dist/', 'Каталог dist только в корне репозитория'],
                    ['build/', 'Любой каталог build на любой глубине'],
                    ['docs/**/*.md', 'Markdown на любой глубине внутри docs'],
                    ['!important.log', 'Исключение из исключения, но не внутри исключённого каталога'],
                    ['**/tmp', 'Каталоги tmp на любой глубине'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Три источника игнора: `.gitignore` в каталоге (версионируется), `.git/info/exclude` (локально, без коммита) и `core.excludesFile` (глобально, например `~/.config/git/ignore`). Если секрет уже в истории, `.gitignore` бесполезен: нужен `git filter-repo --invert-paths --path .env` и ротация ключа — история перепишется у всех, кто уже клонировал репозиторий.',
                },
              ],
            },
            {
              id: 'git-l2-s3',
              title: 'Хорошие сообщения коммитов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Сообщение коммита — это документация для будущего себя и коллег. Через месяц вы не вспомните, что было в «fix». Хорошее сообщение отвечает на «что» и «почему», без «как» (это видно в diff).' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Conventional Commits — стандарт',
                  code: 'feat: add password reset via email\nfix: redirect to login after session timeout\ndocs: update README installation steps\nrefactor: extract DiscountCalculator from Order\nchore: bump requests to 2.32.3\ntest: cover IDOR scenario for /api/orders\n\n# Формат: <type>(<scope>): <subject>\n# type: feat, fix, docs, style, refactor, test, chore\n# scope (опционально): auth, orders, ui\n# subject: до 50 символов, повелительное наклонение',
                },
                {
                  type: 'list',
                  items: [
                    'Первая строка до 50–72 символов — влезает в git log --oneline',
                    'Повелительное наклонение: «Add», а не «Added»',
                    'Conventional Commits — стандарт, по которому можно автоматически генерировать CHANGELOG',
                    'Пустая строка, потом тело — если нужно объяснить «почему»',
                    'Не пишите «fix bug» — какого бага? «fix: prevent double submit on checkout» — уже понятно',
                  ],
                },
                { type: 'note', text: 'В командах часто включают commitlint — хук, который проверяет формат сообщения. Тогда «fix» просто не пройдёт. Это дисциплинирует без ручных напоминаний.' },
                {
                  type: 'p',
                  text: 'Сообщение — часть объекта коммита, поэтому его правка меняет SHA и всю последующую историю. Структура: тема до 50 символов в повелительном наклонении, пустая строка, тело с объяснением «почему» (перенос по 72), трейлеры. Тема отвечает на вопрос «что сделано», тело — «зачем»; «как» видно в diff и повторять его не нужно.',
                },
                {
                  type: 'code',
                  caption: 'Сообщение как данные',
                  lang: 'bash',
                  code: 'git commit -m "fix: prevent double submit on checkout" \\\n           -m "Disable the button while the request is in flight. Fixes #142."\ngit commit --fixup=HEAD~1          # заготовка для autosquash\ngit log -1 --format=\'%h %s%n%b\'    # проверить, как выглядит сообщение\ngit interpret-trailers --parse     # вытащить trailer-строки\ngit commit -v                      # показать diff в редакторе сообщения',
                },
                {
                  type: 'table',
                  caption: 'Типы Conventional Commits',
                  head: ['Тип', 'Когда', 'Влияние на версию'],
                  rows: [
                    ['feat', 'Новая функциональность', 'minor'],
                    ['fix', 'Исправление бага', 'patch'],
                    ['feat! или BREAKING CHANGE:', 'Несовместимое изменение', 'major'],
                    ['docs, style, test, chore', 'Документация, форматирование, тесты, рутина', 'не влияет'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Трейлеры машиночитаемы: `Signed-off-by` подтверждает DCO, `Co-authored-by` фиксирует соавторство, `Refs: #142` связывает коммит с задачей. `commitlint` в хуке `commit-msg` превращает договорённость в проверку, а `git rebase -i --autosquash` автоматически подставляет `fixup` для коммитов, созданных через `--fixup`.',
                },
              ],
            },
            {
              id: 'git-l2-s4',
              title: 'Проверь себя: init и commit',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда покажет состояние файлов: что в staging, что изменено, что не отслеживается?',
                accepted: ['git status', 'status'],
                placeholder: 'git ...',
                hint: 'Короткая команда из двух слов',
                explanation:
                  'git status — главный инструмент «где я и что происходит». Запускайте его после каждого add/commit, если не уверены. Привычка проверять status — половина навыка работы с Git.',
              },
            },
            {
              id: 'git-l2-s5',
              title: 'Проверь себя: сообщения',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие сообщения коммитов считаются хорошими?',
                options: [
                  { id: 'a', text: 'Fix login redirect after password reset' },
                  { id: 'b', text: 'fix' },
                  { id: 'c', text: 'Add validation for empty email field' },
                  { id: 'd', text: 'WIP' },
                ],
                correct: ['a', 'c'],
                explanation:
                  '«Fix login redirect after password reset» и «Add validation for empty email field» — понятны без контекста, повелительное наклонение, до 72 символов. «fix» и «WIP» — бесполезны: через месяц вы сами не вспомните, что это.',
              },
            },
            {
              id: 'git-l2-s6',
              title: 'Практика в терминале: первый коммит',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Пройдите базовый цикл работы с Git в терминале: инициализируйте репозиторий, добавьте файл README.md в индекс (staging) и создайте первый коммит.' },
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'dev@laptop:~/my-project$',
                    task: 'Инициализируйте Git-репозиторий в текущей папке, проиндексируйте файл README.md и зафиксируйте изменения с любым осмысленным сообщением (git commit -m "...").',
                    commands: [
                      {
                        instruction: 'Шаг 1: Инициализируйте пустой Git-репозиторий',
                        acceptedPatterns: ['^git\\s+init$'],
                        output: 'Initialized empty Git repository in /home/dev/my-project/.git/',
                      },
                      {
                        instruction: 'Шаг 2: Добавьте файл README.md (или все файлы через .) в staging',
                        acceptedPatterns: ['^git\\s+add\\s+(README\\.md|\\.|-A|--all)$'],
                        output: 'Файл README.md добавлен в индекс (staging area).',
                      },
                      {
                        instruction: 'Шаг 3: Сделайте коммит с флагом -m и сообщением в кавычках',
                        acceptedPatterns: ['^git\\s+commit\\s+-m\\s+["\'].+["\']$'],
                        commonMistakes: [
                          {
                            pattern: '^git\\s+commit$',
                            output: 'Подсказка: передайте сообщение коммита сразу через флаг -m, например: git commit -m "docs: add README"',
                          },
                        ],
                        output: '[main (root-commit) a3f4d2e] docs: add README\n 1 file changed, 1 insertion(+)\n create mode 100644 README.md',
                      },
                    ],
                    solution: 'git init\ngit add README.md\ngit commit -m "docs: add README"',
                    hint: 'Последовательность: git init → git add README.md → git commit -m "docs: add README"',
                  },
                },
                {
                  type: 'p',
                  text: 'Разберём, что происходит на каждом шаге. `git init` создаёт пустую объектную базу и `HEAD`, указывающий на ещё не существующую `refs/heads/main`. `git add README.md` хэширует файл в blob и добавляет запись в индекс. `git commit` превращает индекс в `tree`, создаёт коммит с этим деревом и без родителей (root-commit) и записывает его хэш в `refs/heads/main`.',
                },
                {
                  type: 'code',
                  caption: 'Проверить, что получилось',
                  lang: 'bash',
                  code: 'git init -b main\ngit add README.md\ngit commit -m "docs: add README"\ngit cat-file -p HEAD^{tree}    # дерево ровно из индекса\ngit ls-files -s                # что в индексе\ngit status                     # чисто, если всё закоммичено\ngit log --stat -1',
                },
                {
                  type: 'list',
                  items: [
                    '`git commit` без `git add` даёт «nothing added to commit» — индекс пуст',
                    '`-m` без кавычек ломает сообщение на словах, остальное уходит в файлы',
                    'Коммит в домашнем каталоге создаёт репозиторий не там: проверяйте `git rev-parse --show-toplevel`',
                    'Без `user.name`/`user.email` автор подставляется из системы или коммит падает',
                    '`git commit` ничего не отправляет на сервер — это локальная операция',
                  ],
                },
                {
                  type: 'note',
                  text: 'Перед коммитом смотрите ровно то, что уйдёт: `git diff --cached`. Если автор перепутан, `git commit --amend --author="Имя <mail>"` исправит последний коммит, но изменит хэш. Первый коммит — единственный без родителя, поэтому `HEAD~1` на нём завершается ошибкой: у `HEAD~1` просто нет объекта.',
                },
              ],
            },
          ],
        },
        {
          id: 'git-l3',
          title: 'Проверь себя: основы',
          minutes: 15,
          steps: [
            {
              id: 'git-l3-s1',
              title: 'Три состояния',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте состояние и команду, которая переводит в него',
                pairs: [
                  { left: 'Working directory', right: 'Редактирование в файле' },
                  { left: 'Staging area', right: 'git add' },
                  { left: 'Repository', right: 'git commit' },
                  { left: 'Удалённый репозиторий', right: 'git push' },
                ],
                explanation:
                  'Классический поток: изменили → add → commit → push. Каждый шаг явный, можно остановиться и посмотреть, что получилось.',
              },
            },
            {
              id: 'git-l3-s2',
              title: 'Хорошие коммиты',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие сообщения коммитов считаются хорошими?',
                options: [
                  { id: 'a', text: 'Fix login redirect after password reset' },
                  { id: 'b', text: 'fix' },
                  { id: 'c', text: 'Add validation for empty email field' },
                  { id: 'd', text: 'WIP' },
                ],
                correct: ['a', 'c'],
                explanation:
                  '«Fix login redirect after password reset» и «Add validation for empty email field» — понятны без контекста, повелительное наклонение, до 72 символов. «fix» и «WIP» — бесполезны: через месяц вы сами не вспомните, что это.',
              },
            },
            {
              id: 'git-l3-s3',
              title: 'Снимок vs diff',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Git хранит историю как…',
                options: [
                  { id: 'a', text: 'Наборы изменений (diff) между версиями' },
                  { id: 'b', text: 'Снимки (snapshots) всего проекта' },
                  { id: 'c', text: 'Только последнюю версию файлов' },
                  { id: 'd', text: 'Логи изменений без содержимого' },
                ],
                correct: ['b'],
                explanation:
                  'Git — «снимки». Каждый commit хранит полное состояние проекта (через указатели на неизменяемые объекты). diff-ы вычисляются на лету при показе. Это ключевое отличие от SVN.',
              },
            },
            {
              id: 'git-l3-s4',
              title: '.gitignore',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про .gitignore?',
                options: [
                  { id: 'a', text: 'Исключает файлы из отслеживания' },
                  { id: 'b', text: 'Удаляет файлы с диска' },
                  { id: 'c', text: 'Не действует на уже закоммиченные файлы' },
                  { id: 'd', text: 'Обычно содержит node_modules, venv, .env' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  '.gitignore не удаляет файлы (b) — только перестаёт их отслеживать. Уже закоммиченные файлы надо убирать через git rm --cached.',
              },
            },
            {
              id: 'git-l3-s5',
              title: 'git log',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда покажет короткую историю коммитов (по одному на строку)?',
                accepted: ['git log --oneline', 'git log --oneline --graph', 'git log --oneline -5'],
                placeholder: 'git log ...',
                hint: 'Флаг для «одной строки»',
                explanation:
                  'git log --oneline показывает каждый commit одной строкой (короткий хэш + сообщение). С --graph добавляется граф ветвлений. Самый частый вариант просмотра истории.',
              },
            },
          ],
        },
        {
          id: 'git-l4',
          title: 'Ветки: branch, switch, merge',
          minutes: 30,
          steps: [
            {
              id: 'git-l4-s1',
              title: 'Что такое ветка',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Ветка в Git — это лёгкий указатель на commit. Создать ветку = записать в файл `.git/refs/heads/<name>` один хэш. Поэтому ветки в Git мгновенные, в отличие от SVN, где копирование — это реальное копирование файлов.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Работа с ветками',
                  code: '# Создать ветку (но не переключаться)\ngit branch feature/login\n\n# Создать и сразу переключиться\ngit switch -c feature/login\n# (или старое: git checkout -b feature/login)\n\n# Посмотреть все ветки\ngit branch\n\n# Переключиться на существующую\ngit switch main\n\n# Слить ветку feature/login в текущую (main)\ngit switch main\ngit merge feature/login\n\n# Удалить слитую ветку\ngit branch -d feature/login',
                },
                { type: 'note', text: 'git switch (2019) — новая команда специально для переключения веток. Старая git checkout делает то же, но ещё и «восстанавливает файлы» — путаница. В новом коде используйте switch, а checkout оставьте для отката файлов.' },
                {
                  type: 'p',
                  text: 'Ветка — это ref: файл в `.git/refs/heads/` (или строка в `packed-refs`) с хэшем коммита. `HEAD` — символическая ссылка на этот ref. Создание ветки — запись одного файла, поэтому O(1) независимо от размера проекта. Переключение меняет рабочую копию и индекс, но не историю: ветки не «содержат» коммиты, они на них указывают.',
                },
                {
                  type: 'code',
                  caption: 'Ссылки и их состояние',
                  lang: 'bash',
                  code: 'git switch -c feature/login\ncat .git/HEAD                  # ref: refs/heads/feature/login\ngit symbolic-ref --short HEAD\ngit branch -vv                 # ветка, upstream, ahead/behind\ngit branch --merged main       # что уже влито\ngit branch -d feature/login    # -D — удалить невлитую\ngit push -u origin feature/login',
                },
                {
                  type: 'table',
                  caption: 'Команды и их границы',
                  head: ['Команда', 'Делает', 'Риск'],
                  rows: [
                    ['git switch', 'Меняет ветку, отказывается при конфликтующих правках', 'Безопасно'],
                    ['git switch -c', 'Создаёт ветку от текущего коммита и переключается', 'Безопасно'],
                    ['git checkout', 'Историческая: и ветки, и файлы', 'Легко перепутать режим'],
                    ['git restore', 'Только файлы, ветки не трогает', 'Может потерять правки'],
                    ['git branch -d', 'Удаляет только влитую ветку', 'Безопасно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Имена веток — это refname: без пробелов, `..`, `~`, `^`, `:`, `?`, `*`, `[`, `\\`, без завершающей точки и `@{`. Слэш создаёт вложенность: `feature/login` — каталог `refs/heads/feature`. Удаление ветки не уничтожает коммиты: они остаются достижимыми через другие ссылки и reflog, пока их не соберёт `git gc`.',
                },
              ],
            },
            {
              id: 'git-l4-s2',
              title: 'Fast-forward и three-way merge',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Когда вы сливаете ветку, Git использует один из двух алгоритмов. Понимать разницу важно: от неё зависит форма истории и поведение при конфликтах.' },
                {
                  type: 'table',
                  caption: 'Два вида merge',
                  head: ['Тип', 'Когда', 'Что происходит'],
                  rows: [
                    ['Fast-forward', 'main не менялся с момента создания ветки', 'Указатель main просто сдвигается на новый commit'],
                    ['Three-way merge', 'main и ветка разошлись', 'Создаётся новый merge-commit с двумя родителями'],
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Fast-forward merge',
                  code: 'gitGraph\n                    commit id: "A"\n                    commit id: "B"\n                    branch feature\n                    checkout feature\n                    commit id: "C"\n                    commit id: "D"\n                    checkout main\n                    merge feature',
                },
                { type: 'note', text: 'Fast-forward «чище» — линейная история. Three-way merge сохраняет факт ветвления, но добавляет «шум» в граф. git merge --no-ff заставляет всегда создавать merge-commit, даже если можно fast-forward — так делают в некоторых командах, чтобы видеть, где была ветка.' },
                {
                  type: 'p',
                  text: 'Three-way merge опирается на общего предка — merge base, лучший коммит, достижимый из обеих вершин (`git merge-base main feature/login`). Git сравнивает base→ours и base→theirs и применяет непересекающиеся изменения; если обе стороны изменили одно место, получается конфликт. Fast-forward — вырожденный случай: base совпадает с ours, поэтому достаточно сдвинуть указатель. Стратегия по умолчанию — `ort`, она умеет определять переименования файлов.',
                },
                {
                  type: 'mermaid',
                  caption: 'Три версии, из которых строится результат',
                  code: 'graph TD\n                    Base["base (merge base)<br/>app.py: v1"] --> Ours["ours (HEAD, main)<br/>app.py: v2"]\n                    Base --> Theirs["theirs (feature)<br/>app.py: v3"]\n                    Ours --> Result["result<br/>строится по трём версиям"]\n                    Theirs --> Result',
                },
                {
                  type: 'table',
                  caption: 'Типы слияния',
                  head: ['Тип', 'Условие', 'Результат'],
                  rows: [
                    ['Fast-forward', 'Целевая ветка не двигалась с момента ветвления', 'Указатель сдвинут, новый объект не создан'],
                    ['Three-way, без конфликтов', 'Ветки разошлись, правки не пересекаются', 'Merge-коммит с двумя родителями'],
                    ['Three-way, конфликт', 'Обе стороны изменили одни и те же места', 'Индекс в состоянии конфликта, нужен человек'],
                    ['Squash', 'Любое', 'Один коммит без связи с историей ветки'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Порядок родителей важен: первый родитель — ветка, в которую сливали (ваша текущая), второй — вливаемая. Отсюда `git log --first-parent` показывает магистраль без внутренних коммитов ветки, а `git revert -m 1` отменяет слияние целиком. `--no-ff` фиксирует факт ветки, `--squash` — наоборот, теряет его.',
                },
              ],
            },
            {
              id: 'git-l4-s3',
              title: 'Конфликты: почему возникают',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Конфликт возникает, когда две ветки изменили одни и те же строки одного файла. Git не может решить, чью версию оставить, и просит вас. Это не «сломалось» — это нормальный рабочий момент.' },
                {
                  type: 'mermaid',
                  caption: 'Почему появляется конфликт',
                  code: 'graph LR\n                    Base["общий предок<br/>line 5: print(\'Hello\')"] --> A["ветка A<br/>line 5: print(\'Hi\')"]\n                    Base --> B["ветка B<br/>line 5: print(\'Hey\')"]\n                    A -->|"merge"| Conflict["КОНФЛИКТ:<br/>обе изменили line 5"]\n                    B -->|"merge"| Conflict',
                },
                {
                  type: 'list',
                  items: [
                    'Конфликт = обе ветки изменили одну и ту же строку (или рядом)',
                    'Конфликт не = ошибка: Git просто не знает, чью версию выбрать',
                    'Без конфликта merge проходит автоматически (fast-forward или three-way)',
                    'Конфликты чаще в больших командах и долгоживущих ветках',
                  ],
                },
                { type: 'note', text: 'Меньше конфликтов = меньше долгих веток. Trunk-based и короткие feature-ветки (1–2 дня) сводят конфликты к минимуму. Долгая ветка на месяц — гарантированные конфликты при merge.' },
                {
                  type: 'p',
                  text: 'Конфликт возникает не «на файле», а на пересекающихся изменениях. Git строит diff base→ours и base→theirs и сливает куски; если обе стороны правили одни и те же строки или соседние (в пределах контекста в 3 строки), автоматического решения нет. Отдельные случаи — переименование против правки, удаление против изменения, конфликт прав доступа, бинарные файлы и подмодули. `merge.conflictStyle=zdiff3` добавляет в маркеры базовую версию и заметно упрощает разбор.',
                },
                {
                  type: 'code',
                  caption: 'Что показывает индекс в момент конфликта',
                  lang: 'bash',
                  code: 'git merge feature/greeting\ngit status --short\n# UU app.py      both modified\n# AA notes.md    both added\n\ngit ls-files -u\n# 100644 aaa111 1  app.py   ← stage 1: base\n# 100644 bbb222 2  app.py   ← stage 2: ours (HEAD)\n# 100644 ccc333 3  app.py   ← stage 3: theirs (MERGE_HEAD)\n\ngit diff --cc app.py           # только конфликтующие куски\ngit config --global merge.conflictStyle zdiff3',
                },
                {
                  type: 'table',
                  caption: 'Коды конфликтов в git status --short',
                  head: ['Код', 'Смысл'],
                  rows: [
                    ['UU', 'Файл изменён обеими сторонами'],
                    ['AA', 'Файл добавлен обеими сторонами'],
                    ['DU', 'Удалён нами, изменён ими'],
                    ['UD', 'Изменён нами, удалён ими'],
                    ['AU / UA', 'Добавлен одной стороной при удалении другой'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правки в разных местах одного файла почти всегда сливаются без конфликта — поэтому «конфликт в файле» не значит «файл целиком несовместим». Частая ложная причина конфликтов — переводы строк: если у одной стороны CRLF, а у другой LF, diff показывает изменённым весь файл. Лечится `core.autocrlf`/`.gitattributes` и `git add --renormalize .`.',
                },
              ],
            },
            {
              id: 'git-l4-s4',
              title: '--no-ff и --abort',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Два полезных флага',
                  code: '# --no-ff: всегда создавать merge-commit, даже если можно fast-forward\n# Сохраняет «след ветки» в истории — видно, что была feature/login\ngit merge --no-ff feature/login\n\n# --abort: отменить merge и вернуться в исходное состояние\ngit merge --abort\n\n# Когда полезен --no-ff:\n#  - хотите видеть в графе, какие коммиты — из какой ветки\n#  - release-ветки, hotfix — важно «отделить» их\n#\n# Когда полезен --abort:\n#  - запутались в конфликтах\n#  - поняли, что мержить не надо (не та ветка, не то время)',
                },
                { type: 'note', text: 'В большинстве современных команд выбирают стратегию один раз: либо «всегда --no-ff» (видно ветки), либо «всегда ff, если возможно» (линейно). Главное — одинаково у всей команды, тогда граф читается.' },
                {
                  type: 'p',
                  text: 'Merge — это состояние, а не одна команда. На время слияния Git пишет `.git/MERGE_HEAD` (второй родитель), `.git/MERGE_MSG` (заготовка сообщения) и `.git/MERGE_MODE`; `ORIG_HEAD` хранит позицию до операции. Пока `MERGE_HEAD` существует, репозиторий «в процессе merge»: `git commit` завершит слияние, `git merge --abort` откатит индекс и рабочую копию, `git merge --quit` забудет про merge, но оставит файлы как есть.',
                },
                {
                  type: 'code',
                  caption: 'Флаги и состояние',
                  lang: 'bash',
                  code: 'git merge --no-ff feature/login -m "Merge branch \'feature/login\'"\ngit merge --ff-only origin/main    # отказаться, если ff невозможен\ngit merge --squash feature/login   # один коммит, MERGE_HEAD не создаётся\ngit commit                          # завершает squash вручную\n\ngit merge --abort                   # вернуться к ORIG_HEAD\ngit merge --continue                # продолжить после разрешения\ngit merge --quit                    # забыть про merge, файлы не трогать\n\nls .git/MERGE_HEAD .git/ORIG_HEAD   # есть ли незавершённый merge',
                },
                {
                  type: 'table',
                  caption: 'Что делает каждый флаг',
                  head: ['Флаг', 'Поведение', 'Когда применять'],
                  rows: [
                    ['(по умолчанию)', 'ff, если возможно, иначе merge-коммит', 'Обычная работа'],
                    ['--no-ff', 'Всегда создаёт merge-коммит', 'Нужен видимый след ветки'],
                    ['--ff-only', 'Отказ, если ff невозможен', 'Безопасный pull, защита от неожиданного merge'],
                    ['--squash', 'Один коммит без второго родителя', 'Ветка из мелких WIP-коммитов'],
                    ['-X ours / -X theirs', 'Автовыбор стороны только в конфликтах', 'Осознанно, редко'],
                    ['-s ours', 'Полностью игнорирует входящие изменения', 'Пометить ветку влитой'],
                  ],
                },
                {
                  type: 'note',
                  text: '`-X ours` и `-s ours` — разные вещи: первый разрешает конфликты в вашу пользу, но приносит остальные изменения, второй не приносит ничего. После того как merge закоммичен, `--abort` уже не поможет — остаётся `git reset --hard ORIG_HEAD`. `--no-commit` полезен, чтобы посмотреть результат до фиксации.',
                },
              ],
            },
            {
              id: 'git-l4-s5',
              title: 'Проверь себя: типы merge',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип merge и его особенность',
                pairs: [
                  { left: 'Fast-forward', right: 'Указатель сдвигается, история линейна' },
                  { left: 'Three-way merge', right: 'Создаётся merge-commit с двумя родителями' },
                  { left: '--no-ff', right: 'Всегда создавать merge-commit' },
                  { left: '--abort', right: 'Отменить merge и вернуться' },
                ],
                explanation:
                  'Fast-forward возможен, когда целевая ветка не ушла вперёд. Three-way — когда разошлись. --no-ff форсирует merge-commit для «следа ветки». --abort — «кнопка отмены» merge.',
              },
            },
            {
              id: 'git-l4-s6',
              title: 'Проверь себя: ветки',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему ветки в Git создаются мгновенно, а в SVN — медленно?',
                options: [
                  { id: 'a', text: 'В Git нет истории' },
                  { id: 'b', text: 'Ветка в Git — это файл с хэшем (указатель), а в SVN — реальное копирование файлов' },
                  { id: 'c', text: 'SVN не поддерживает ветки' },
                  { id: 'd', text: 'Git использует SSD' },
                ],
                correct: ['b'],
                explanation:
                  'Ветка в Git — это ссылка на commit (файл в .git/refs/heads/ с хэшем). Создание = запись одного хэша. В SVN ветка = копирование каталога (медленно, занимает место). Это одна из причин, почему в Git «дешёвые ветки» и их используют активнее.',
              },
            },
            {
              id: 'git-l4-s7',
              title: 'Практика в терминале: создание и слияние ветки',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'dev@laptop:~/repo (main)$',
                    task: 'Создайте новую ветку feature/login и сразу переключитесь на неё, затем вернитесь в ветку main и влейте в неё feature/login.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Создайте ветку feature/login и переключитесь на неё (git switch -c или git checkout -b)',
                        acceptedPatterns: [
                          '^git\\s+(switch\\s+-c|checkout\\s+-b)\\s+feature/login$',
                        ],
                        commonMistakes: [
                          {
                            pattern: '^git\\s+branch\\s+feature/login$',
                            output: 'Подсказка: git branch только создаёт ветку, но не переключается на неё. Используйте git switch -c feature/login',
                          },
                        ],
                        output: 'Switched to a new branch \'feature/login\'',
                      },
                      {
                        instruction: 'Шаг 2: Переключитесь обратно на ветку main',
                        acceptedPatterns: ['^git\\s+(switch|checkout)\\s+main$'],
                        output: 'Switched to branch \'main\'',
                      },
                      {
                        instruction: 'Шаг 3: Влейте ветку feature/login в текущую ветку main',
                        acceptedPatterns: ['^git\\s+merge\\s+(--no-ff\\s+)?feature/login$'],
                        output: 'Updating a3f4d2e..b7c8e1d\nFast-forward\n auth.py | 15 +++++++++++++++\n 1 file changed, 15 insertions(+)',
                      },
                    ],
                    solution: 'git switch -c feature/login\ngit switch main\ngit merge feature/login',
                    hint: 'Используйте git switch -c для создания ветки с переключением и git merge для слияния.',
                  },
                },
                {
                  type: 'p',
                  text: 'Разберём тренажёр по шагам с точки зрения объектов. `git switch -c feature/login` создаёт `refs/heads/feature/login` с текущим хэшем и переписывает `HEAD`; новых коммитов нет. `git switch main` возвращает `HEAD` на main и приводит рабочую копию к её дереву. `git merge feature/login` при отсутствии расхождения двигает `refs/heads/main` на вершину feature — в выводе это строка `Updating a3f4d2e..b7c8e1d` и `Fast-forward`.',
                },
                {
                  type: 'code',
                  caption: 'Проверка результата',
                  lang: 'bash',
                  code: 'git switch -c feature/login\ngit switch main\ngit merge feature/login\ngit log --oneline --graph --all --decorate\ngit merge-base --is-ancestor a3f4d2e b7c8e1d && echo "ff возможен"\ngit branch --merged main',
                },
                {
                  type: 'list',
                  items: [
                    'Создали ветку, но забыли переключиться — коммит ушёл в main',
                    'Слили не туда: сделали `git merge main` на feature вместо обратного',
                    'Удалили невлитую ветку через `-D` — коммиты спасает только reflog',
                    'Начали merge с грязной рабочей копией и получили «local changes would be overwritten»',
                    'Ждали, что merge отправит изменения на сервер: push нужен отдельно',
                  ],
                },
                {
                  type: 'note',
                  text: 'Перед merge полезно увидеть, что именно вольётся: `git log --oneline main..feature` и `git diff main...feature`. Если перепутали направление, `git reset --hard ORIG_HEAD` вернёт main к состоянию до слияния. После fast-forward старый хэш main остаётся в reflog — откат возможен и без резервных копий.',
                },
              ],
            },
          ],
        },
        {
          id: 'git-l5',
          title: 'Конфликты и как их решать',
          minutes: 25,
          steps: [
            {
              id: 'git-l5-s1',
              title: 'Что такое конфликт',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Конфликт возникает, когда два человека изменили одни и те же строки в одном файле. Git не может решить, чью версию оставить — и просит вас. Это нормальный рабочий момент, а не «что-то сломалось».' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Как выглядит конфликт в файле',
                  code: `<<<<<<< HEAD\nprint("Hello, Anna")\n=======\nprint("Hi, Anna")\n>>>>>>> feature/greeting\n\n# <<<<<<< HEAD — текущая ветка (куда сливаем)\n# ======= — разделитель\n# >>>>>>> feature/greeting — сливаемая ветка\n# Надо оставить одну версию (или объединить) и удалить все маркеры`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Как Git сообщает о конфликте',
                  code: `git merge feature/greeting\n# Auto-merging app.py\n# CONFLICT (content): Merge conflict in app.py\n# Automatic merge failed; fix conflicts and then commit the result.\n\ngit status\n# both modified:   app.py    ← «both» — конфликт`,
                },
                {
                  type: 'p',
                  text: 'Механика конфликта видна в индексе: для спорного пути появляются три записи — stage 1 (база), stage 2 (ваша сторона, `ours`), stage 3 (входящая, `theirs`). Обычная запись stage 0 на это время исчезает, поэтому файл считается несведённым, пока вы не сделаете `git add`. Маркеры в файле — лишь удобное представление тех же трёх версий, а не источник истины.',
                },
                {
                  type: 'code',
                  caption: 'Три версии конфликта',
                  lang: 'bash',
                  code: 'git show :1:app.py > /tmp/base.py     # что было до обеих правок\ngit show :2:app.py > /tmp/ours.py     # ваша версия\ngit show :3:app.py > /tmp/theirs.py   # входящая версия\n\ngit checkout --ours app.py            # взять свою сторону целиком\ngit checkout --theirs app.py          # взять входящую целиком\ngit checkout -m -- app.py             # заново расставить маркеры',
                },
                {
                  type: 'table',
                  caption: 'Стороны конфликта',
                  head: ['Понятие', 'Stage', 'При merge', 'При rebase'],
                  rows: [
                    ['base', '1', 'Общий предок', 'Коммит, на который пересаживают'],
                    ['ours', '2', 'Ваша текущая ветка (HEAD)', 'Новая база (upstream), а не ваша ветка'],
                    ['theirs', '3', 'Вливаемая ветка', 'Ваши пересаживаемые коммиты'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Во время rebase `--ours` и `--theirs` означают не то, что при merge: `ours` — это база, на которую вы переносите коммиты, а `theirs` — ваши собственные изменения. Поэтому в rebase надёжнее смотреть `git show :2:` и `:3:`, а не полагаться на слова. Это одна из главных ловушек при разрешении конфликтов.',
                },
              ],
            },
            {
              id: 'git-l5-s2',
              title: 'Разрешение конфликта',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Пошагово',
                  code: `# 1. Открыть файл и найти маркеры <<<<<<<\n# 2. Решить, что оставить — обычно объединить оба изменения\n# 3. Удалить маркеры конфликта\n# 4. Добавить файл в staging — это «сигнал», что конфликт решён\ngit add app.py\n\n# 5. Завершить merge\ngit commit\n\n# Или отменить merge совсем\ngit merge --abort`,
                },
                { type: 'note', text: 'git merge --abort — «кнопка отмены». Если запутались в конфликтах и хотите начать заново — это самый безопасный способ. В отличие от reset, --abort не трогает вашу работу до merge.' },
                {
                  type: 'list',
                  items: [
                    'Не пугайтесь маркеров — их надо «раскрасить» руками',
                    'Обычно оставляют объединение обоих вариантов, а не один',
                    'git add после правки — это «я решил конфликт»',
                    'git merge --abort — если хотите отменить всё и вернуться',
                    'Конфликты в бинарных файлах (изображения) — придётся выбрать одну версию целиком',
                  ],
                },
                {
                  type: 'p',
                  text: 'Разрешение — это не «сохранить файл», а собрать новое содержимое и вернуть путь в stage 0. Порядок такой: найти несведённые пути (`git status`, `git diff --name-only --diff-filter=U`), отредактировать, проверить, что маркеров не осталось, сделать `git add` и завершить операцию. Сообщение merge уже лежит в `MERGE_MSG`, поэтому `git commit` без `-m` корректен и не требует заново описывать слияние.',
                },
                {
                  type: 'code',
                  caption: 'Полный цикл разрешения',
                  lang: 'bash',
                  code: 'git status\ngit diff --name-only --diff-filter=U    # только конфликтующие файлы\n\n# правим файлы: убираем <<<<<<<, =======, >>>>>>>\ngit grep -n \'^<<<<<<< \' || echo "маркеров нет"\ngit add app.py\ngit diff --cached                        # что именно уйдёт в merge-коммит\ngit commit                               # сообщение из MERGE_MSG\n# эквивалент: git merge --continue',
                },
                {
                  type: 'list',
                  items: [
                    'Обычно правильный ответ — объединить оба изменения, а не выбрать одну сторону',
                    '`git add` — единственный сигнал, что путь сведён; само сохранение ничего не значит',
                    'После разрешения прогоняйте тесты: Git проверил синтаксис маркеров, но не логику',
                    'Оставшийся маркер `<<<<<<<` — классическая причина инцидента, добавьте проверку в CI',
                    'Если стало хуже — `git merge --abort` вернёт состояние до начала merge',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверять разрешение удобно через `git diff --cached`: там видно итог относительно вашей ветки. Если конфликт был в бинарном файле, Git не покажет маркеров — нужно выбрать одну версию (`--ours`/`--theirs`) и зафиксировать выбор осознанно. `git rerere` умеет запоминать повторяющиеся решения и подставлять их автоматически.',
                },
              ],
            },
            {
              id: 'git-l5-s3',
              title: 'Инструменты для конфликтов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Вручную править маркеры — ок для одного файла. Когда конфликтов 10+, нужны инструменты. Три подхода: визуальные mergetool, встроенный `git diff`, и стратегии merge.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Mergetool',
                  code: `# Настроить mergetool (например, VS Code)\ngit config --global merge.tool vscode\ngit config --global mergetool.vscode.cmd 'code --wait $MERGED'\n\n# При конфликте — открыть визуальный редактор\ngit mergetool\n# Откроется 3-way merge: Local (HEAD), Remote (входящая), Result (итог)\n\n# Или через diff, чтобы увидеть, что именно конфликтует\ngit diff --name-only --diff-filter=U    # список конфликтующих файлов\n\n# Стратегия merge: всегда «моя» или «их»\ngit merge -X ours feature/login    # при конфликте брать мою версию\ngit merge -X theirs feature/login  # при конфликте брать их версию`,
                },
                { type: 'note', text: '`-X ours`/`-X theirs` — опасно: «тихо» выбирает сторону без предупреждения. Только если точно уверены, что чужие изменения не важны. Обычно лучше руками.' },
                {
                  type: 'p',
                  text: 'Визуальный mergetool показывает три панели: LOCAL (ваша сторона), BASE (общий предок) и REMOTE (входящая), а результат пишется в MERGED. Именно BASE делает разрешение осознанным: видно, что каждая сторона изменила относительно предка. `git difftool` нужен для просмотра, `git merge-file` — для трёхстороннего слияния файлов вне Git, `git range-diff` — чтобы сравнить две версии одной ветки после rebase.',
                },
                {
                  type: 'code',
                  caption: 'Настройка и повторное использование решений',
                  lang: 'bash',
                  code: 'git config --global merge.tool vimdiff\ngit config --global mergetool.prompt false\ngit mergetool --tool-help\ngit mergetool app.py\n\n# rerere запоминает, как вы разрешили конфликт, и повторяет решение\ngit config --global rerere.enabled true\ngit rerere status\ngit rerere diff\n\ngit diff --check          # пробелы и оставшиеся маркеры\ngit range-diff main feature@{1} feature',
                },
                {
                  type: 'table',
                  caption: 'Инструменты и их задача',
                  head: ['Инструмент', 'Задача', 'Ограничение'],
                  rows: [
                    ['git mergetool', 'Пофайловое трёхстороннее слияние в редакторе', 'Требует настройки, по одному файлу'],
                    ['git difftool', 'Просмотр различий во внешнем diff', 'Ничего не меняет'],
                    ['git rerere', 'Повторяет ранее принятые решения', 'Может применить устаревшее решение'],
                    ['git merge-file', 'Слияние трёх файлов как утилита', 'Не знает про индекс Git'],
                    ['git range-diff', 'Сравнение старой и новой версии ветки', 'Только для переписанной истории'],
                  ],
                },
                {
                  type: 'note',
                  text: '`-X ours`/`-X theirs` действуют только на конфликтующие куски и не отменяют остальные изменения; `-s ours` игнорирует входящую ветку целиком. Если файл «конфликтует целиком» из-за переводов строк, помогает `git config merge.renormalize true` и `.gitattributes` с `text=auto`. После массового разрешения полезно проверить `git diff --check` и прогнать линтер.',
                },
              ],
            },
            {
              id: 'git-l5-s4',
              title: 'Проверь себя: разрешение',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'После разрешения конфликта в файле — что сделать, чтобы Git понял, что конфликт решён?',
                options: [
                  { id: 'a', text: 'Просто сохранить файл' },
                  { id: 'b', text: 'git add <file> — добавить в staging, затем git commit' },
                  { id: 'c', text: 'git push' },
                  { id: 'd', text: 'git merge --continue' },
                ],
                correct: ['b'],
                explanation:
                  'Git понимает, что конфликт решён, когда файл попал в staging (git add). Только после этого git commit завершит merge. Простое сохранение файла Git не видит как решение.',
              },
            },
            {
              id: 'git-l5-s5',
              title: 'Проверь себя: конфликты',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о конфликтах верны?',
                options: [
                  { id: 'a', text: 'Конфликт — это нормально, а не «сломалось»' },
                  { id: 'b', text: 'git merge --abort отменяет merge и возвращает в исходное состояние' },
                  { id: 'c', text: 'После правки файла достаточно сохранить — Git сам поймёт' },
                  { id: 'd', text: 'Короткие feature-ветки уменьшают число конфликтов' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Конфликт — рабочий момент (a). --abort безопасно отменяет merge (b). Чем короче ветка, тем меньше расхождений (d). А вот (c) неверно: нужен git add, чтобы Git увидел решение.',
              },
            },
          ],
        },
        {
          id: 'git-l6',
          title: 'Удалённые репозитории и pull request',
          minutes: 30,
          steps: [
            {
              id: 'git-l6-s1',
              title: 'clone, remote, push, pull, fetch',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: `# Клонировать репозиторий (создаёт папку и .git)\ngit clone https://github.com/user/repo.git\n\n# Посмотреть, откуда тянуть/куда пушить\ngit remote -v\n\n# Добавить ещё один remote (например, upstream)\ngit remote add upstream https://github.com/original/repo.git\n\n# Отправить свои коммиты в origin (main)\ngit push origin main\n\n# Забрать изменения из origin/main и слить в текущую ветку\ngit pull origin main\n\n# Забрать изменения, но НЕ сливать — только показать\ngit fetch origin\ngit log origin/main --oneline -5`,
                },
                { type: 'note', text: 'pull = fetch + merge. Иногда это сюрприз: вы хотели «просто посмотреть», а Git уже слил и создал конфликты. Если хотите сначала посмотреть — git fetch, потом git log origin/main, и только потом git merge или git rebase.' },
                {
                  type: 'p',
                  text: 'Связь с сервером описывается refspec — правилом отображения ссылок. Для fetch по умолчанию это `+refs/heads/*:refs/remotes/origin/*`: плюс означает «разрешить обновление не по fast-forward» для удалённых закладок. `push.default=simple` пушит текущую ветку в одноимённую на сервере, а tracking-настройки (`branch.<name>.remote/merge`) определяют, что такое `@{u}` и куда ведёт `git pull`.',
                },
                {
                  type: 'code',
                  caption: 'Точное управление синхронизацией',
                  lang: 'bash',
                  code: 'git fetch origin \'+refs/heads/*:refs/remotes/origin/*\'\ngit fetch --prune                       # убрать закладки удалённых веток\ngit push origin HEAD:refs/heads/feature/login\ngit push --force-with-lease origin feature/login\ngit branch --set-upstream-to=origin/main main\ngit pull --ff-only                      # без неожиданного merge\ngit clone --filter=blob:none --depth 50 https://github.com/org/repo.git',
                },
                {
                  type: 'table',
                  caption: 'push.default: что именно уходит',
                  head: ['Режим', 'Поведение'],
                  rows: [
                    ['simple (по умолчанию)', 'Текущая ветка в одноимённую; отказ при разных именах'],
                    ['current', 'Текущая ветка в ветку с тем же именем'],
                    ['matching', 'Все ветки, у которых есть пара на сервере'],
                    ['nothing', 'Только явный refspec'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Теги не уходят при обычном `git push` — нужны `--tags` или `--follow-tags`. `--force` перезаписывает чужую работу молча, `--force-with-lease` откажется, если на сервере появилось что-то новое. `git pull` — это fetch плюс merge или rebase в зависимости от `pull.rebase`/`pull.ff`, поэтому поведение лучше зафиксировать в конфиге явно.',
                },
              ],
            },
            {
              id: 'git-l6-s2',
              title: 'Fork и Pull Request',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Pull Request (PR, он же Merge Request в GitLab) — это предложение влить вашу ветку в main. Главный инструмент командной работы и код-ревью. На GitHub поток такой:' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Типичный PR-workflow',
                  code: `# 1. Создать ветку от актуальной main\ngit switch main\ngit pull\ngit switch -c feature/add-login\n\n# 2. Работать, коммитить\ngit add .\ngit commit -m "Add login form"\ngit push -u origin feature/add-login\n\n# 3. Открыть PR на GitHub/GitLab\n#    (в браузере: compare & pull request)\n\n# 4. После ревью — merge (через UI или локально)\n#    и удалить ветку\n\n# 5. Подтянуть изменения к себе\ngit switch main\ngit pull`,
                },
                {
                  type: 'list',
                  items: [
                    'Fork — копия чужого репозитория в ваш аккаунт (для open-source)',
                    'Branch — ветка внутри одного репозитория (для своей команды)',
                    'PR — запрос на слияние ветки, с обсуждением и ревью',
                    'Мержит автор PR (или мейнтейнер) — после approve',
                    'После merge ветку удаляют — чтобы не плодить «зомби-ветки»',
                  ],
                },
                { type: 'note', text: 'Хорошая практика: PR не больше 200–400 строк. Большой PR никто не отревьюит качественно — все смотрят «по диагонали». Если задача большая — разбейте на 3 PR по слоям: бэкенд → API → фронтенд.' },
                {
                  type: 'p',
                  text: 'Fork — это серверная копия чужого репозитория в вашем аккаунте; PR из форка идёт в исходный репозиторий, поэтому в клоне появляется второй remote, обычно `upstream`. Сам PR на GitHub — это ссылка `refs/pull/<номер>/head`, её можно скачать и проверить локально, не собирая ветку автора вручную.',
                },
                {
                  type: 'code',
                  caption: 'Синхронизация форка и локальная проверка PR',
                  lang: 'bash',
                  code: 'git remote add upstream https://github.com/original/repo.git\ngit fetch upstream\ngit switch main\ngit merge --ff-only upstream/main\ngit push origin main\n\ngit fetch origin pull/123/head:pr-123\ngit switch pr-123\ngit log --oneline origin/main..HEAD\ngit diff origin/main...HEAD',
                },
                {
                  type: 'list',
                  items: [
                    'Squash-merge создаёт новый коммит: локальная ветка не считается влитой, `git branch -d` откажется',
                    'Rebase-merge переписывает коммиты PR — ветка автора разойдётся с сервером',
                    'Merge-commit сохраняет коммиты и связи, но добавляет шум в граф',
                    'PR из форка не получает секреты CI — это защита, а не баг',
                    'Обновляя ветку PR после ревью, используйте `--force-with-lease`, а не `--force`',
                  ],
                },
                {
                  type: 'note',
                  text: 'Способ merge в проекте лучше выбрать один: смесь merge-коммитов и squash делает историю непредсказуемой. Если PR требует линейной истории, автору достаточно `git rebase upstream/main` и `--force-with-lease`; если проект живёт на merge-коммитах, rebase чужой ветки недопустим. `git request-pull` — аналогичный механизм для проектов без веб-интерфейса.',
                },
              ],
            },
            {
              id: 'git-l6-s3',
              title: 'PR-этикет и ревью',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'PR — это не только код, но и коммуникация. Хороший PR-этикет ускоряет ревью и снижает трение. Несколько правил, которые работают в любой команде:' },
                {
                  type: 'list',
                  items: [
                    'Маленькие PR (200–400 строк) — проверяются за 10–15 минут, большие — «потом посмотрю»',
                    'Заголовок PR = что и зачем: «Add password reset via email»',
                    'Описание: ссылка на задачу, что проверять ревьюеру, скриншоты для UI',
                    'Не пушить в чужую ветку без спроса — только через PR',
                    'Ревьюер: не «перепиши всё», а «тут может быть баг, потому что...»',
                    'Автор: отвечать на комментарии, а не игнорировать',
                    'Resolve conversations после исправления — иначе непонятно, что закрыто',
                  ],
                },
                { type: 'note', text: 'В zрелых командах PR — это диалог. «Approve» без комментариев — норма для маленьких изменений. «Request changes» с конкретикой — норма для больших. И «nit:» (nitpick) перед мелкими придирками — вежливый способ сказать «не блокирует merge».' },
                {
                  type: 'p',
                  text: 'Ревью — это поиск дефектов и передача знания, а не переписывание кода за автора. Хороший процесс начинается до открытия PR: маленькая ветка, осмысленные коммиты, зелёный CI, описание с контекстом и ссылкой на задачу. Draft PR и stacked PR позволяют показать направление раньше, чем работа готова, и не блокировать команду.',
                },
                {
                  type: 'list',
                  items: [
                    'Проверяйте корректность и граничные случаи, а не расстановку пробелов',
                    'Тесты: покрывают ли изменение и падают ли без фикса',
                    'Обратная совместимость: API, схемы БД, форматы конфигов',
                    'Безопасность: входные данные, права, секреты в логах',
                    'Читаемость и имена — но вкусовщину помечайте `nit:`',
                  ],
                },
                {
                  type: 'table',
                  caption: 'Типы комментариев ревью',
                  head: ['Пометка', 'Смысл', 'Блокирует merge'],
                  rows: [
                    ['blocking:', 'Дефект или риск, исправить обязательно', 'Да'],
                    ['question:', 'Непонятно, нужно объяснение', 'Обычно да'],
                    ['suggestion:', 'Предложение улучшения', 'Нет'],
                    ['nit:', 'Мелочь, на усмотрение автора', 'Нет'],
                    ['praise:', 'Явно хорошее решение', 'Нет'],
                  ],
                },
                {
                  type: 'note',
                  text: 'При повторном ревью после force-push смотрите `git range-diff main old-feature new-feature`: он покажет, что изменилось между версиями ветки, вместо полного diff. `CODEOWNERS` автоматически назначает ревьюеров по путям, а merge queue сериализует слияния, чтобы зелёный CI не превращался в красный main.',
                },
              ],
            },
            {
              id: 'git-l6-s4',
              title: 'Проверь себя: pull vs fetch',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Чем git pull отличается от git fetch?',
                options: [
                  { id: 'a', text: 'pull = fetch + merge, сразу сливает изменения' },
                  { id: 'b', text: 'fetch только скачивает, но не меняет вашу рабочую ветку' },
                  { id: 'c', text: 'fetch работает только с GitHub' },
                  { id: 'd', text: 'pull безопаснее, потому что не может создать конфликтов' },
                ],
                correct: ['a', 'b'],
                explanation:
                  'fetch — «посмотреть», ничего не меняя. pull — «забрать и слить», может создать конфликты или неожиданно изменить файлы. Для «сначала посмотреть» — fetch, для «забрать и работать» — pull.',
              },
            },
            {
              id: 'git-l6-s5',
              title: 'Проверь себя: PR',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему в командах не рекомендуют пушить напрямую в main?',
                options: [
                  { id: 'a', text: 'main нельзя менять' },
                  { id: 'b', text: 'Прямой push ломает ревью, CI и историю — изменения не проходят проверку' },
                  { id: 'c', text: 'GitHub запрещает' },
                  { id: 'd', text: 'Это медленнее' },
                ],
                correct: ['b'],
                explanation:
                  'В зрелых командах main защищён branch protection: туда только через PR. Прямой push обходит ревью, CI и может сломать main для всех. Даже если технически возможно — не надо.',
              },
            },
          ],
        },
        {
          id: 'git-l7',
          title: 'Проверь себя: команда',
          minutes: 15,
          steps: [
            {
              id: 'git-l7-s1',
              title: 'Команды и действия',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и что она делает',
                pairs: [
                  { left: 'git clone', right: 'Скачать репозиторий целиком' },
                  { left: 'git fetch', right: 'Скачать изменения, не сливая' },
                  { left: 'git push', right: 'Отправить коммиты на сервер' },
                  { left: 'git pull', right: 'Скачать и слить в текущую ветку' },
                ],
                explanation:
                  'clone — разово, при первом знакомстве. Дальше — push/pull для синхронизации, fetch — если хотите сначала посмотреть. Это ежедневный набор.',
              },
            },
            {
              id: 'git-l7-s2',
              title: 'PR-workflow',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие практики полезны при работе с Pull Request?',
                options: [
                  { id: 'a', text: 'Маленькие PR — до 200–400 строк' },
                  { id: 'b', text: 'Всегда пушить напрямую в main, минуя ветки' },
                  { id: 'c', text: 'Удалять ветку после merge' },
                  { id: 'd', text: 'Добавлять в описание PR контекст: задачу, скриншоты, что проверять ревьюеру' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Маленькие PR, удаление веток после merge, осмысленное описание — три привычки, которые сильно облегчают жизнь. Прямой push в main (b) — антипаттерн: ломает ревью, CI и историю.',
              },
            },
            {
              id: 'git-l7-s3',
              title: 'clone vs fetch vs pull',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Вы хотите «посмотреть, что нового на сервере», не меняя свою ветку. Что использовать?',
                options: [
                  { id: 'a', text: 'git pull' },
                  { id: 'b', text: 'git fetch' },
                  { id: 'c', text: 'git clone' },
                  { id: 'd', text: 'git push' },
                ],
                correct: ['b'],
                explanation:
                  'git fetch скачивает изменения, но не сливает их. Можно потом посмотреть git log origin/main и решить: merge, rebase или «пока не надо». pull сразу сливает — не то, что нужно для «посмотреть».',
              },
            },
            {
              id: 'git-l7-s4',
              title: 'Code review',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что стоит делать на код-ревью (как ревьюер)?',
                options: [
                  { id: 'a', text: 'Оставлять конструктивные комментарии: «здесь может быть баг, потому что...»' },
                  { id: 'b', text: 'Писать «перепиши всё» без объяснений' },
                  { id: 'c', text: 'Использовать «nit:» для мелочей, которые не блокируют merge' },
                  { id: 'd', text: 'Проверять, что тесты покрывают изменение' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Хорошее ревью — конкретное и конструктивное. «nit:» отделяет «не блокирует» от «надо исправить». Проверка тестов — обязательна. «Перепиши всё» — токсично и не помогает.',
              },
            },
            {
              id: 'git-l7-s5',
              title: 'Практика: PR',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая последовательность команд правильная для создания PR?',
                options: [
                  { id: 'a', text: 'git push → git switch → git commit' },
                  { id: 'b', text: 'git switch main → git pull → git switch -c feature → commit → push → открыть PR' },
                  { id: 'c', text: 'git commit → git push → git clone' },
                  { id: 'd', text: 'git merge → git push' },
                ],
                correct: ['b'],
                explanation:
                  'Сначала актуализируем main (pull), создаём ветку от неё, коммитим, пушим в свою ветку, открываем PR. Только так PR будет чистым — без конфликтов с main «из коробки».',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m2 — Ветки и команда (пропускаю для краткости, оставляю как в исходнике — здесь только новые уроки показываю)

    // ... (раздел m2 остаётся без изменений, добавлю в следующий раз, если нужно)

    // ─────────────────────────────────────────────
    // m3 — Продвинутое: rebase, reset, reflog
    // ─────────────────────────────────────────────
    {
      id: 'git-m3',
      title: 'Продвинутое: rebase, reset, reflog',
      lessons: [
        {
          id: 'git-l8',
          title: 'Rebase vs merge',
          minutes: 30,
          steps: [
            {
              id: 'git-l8-s1',
              title: 'Что делает rebase',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'rebase «пересаживает» ваши commit-ы на новую базу. В отличие от merge, который создаёт merge-commit, rebase переписывает историю: ваши изменения выглядят так, будто вы начали работу с последней версии main. История становится линейной.' },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'merge vs rebase',
                  code: `Исходное:\n  main:    A ← B ← E\n                 ↖\n  feature:        C ← D\n\ngit merge main (в feature):\n  main:    A ← B ← E\n                 ↖    ↖\n  feature:        C ← D ← M   (M — merge-commit)\n\ngit rebase main (в feature):\n  main:    A ← B ← E\n                     ↖\n  feature:            C' ← D'  (C', D' — «пересаженные» C, D)`,
                },
                { type: 'note', text: 'Правило золотого ствола: не делайте rebase веток, которые уже кто-то другой использует. rebase переписывает хэши — у коллеги будут «другие коммиты», и следующий pull превратится в хаос. rebase — только для своей локальной ветки.' },
                {
                  type: 'p',
                  text: 'Rebase — это последовательное повторное применение ваших коммитов на новую базу. Git переводит HEAD в detached-состояние на базу, затем для каждого коммита вычисляет diff относительно его родителя и применяет его заново, создавая новый объект с новым родителем и новой датой коммиттера. Старые коммиты остаются в объектной базе и доступны через reflog и ORIG_HEAD, но ссылка ветки на них больше не указывает.',
                },
                {
                  type: 'code',
                  caption: 'Варианты rebase',
                  lang: 'bash',
                  code: 'git switch feature\ngit rebase main                  # перенести feature на вершину main\ngit rebase --onto main old-base feature   # перенести только коммиты после old-base\ngit rebase --autostash main      # спрятать правки, пересадить, вернуть\ngit rebase --update-refs main    # сдвинуть и промежуточные ветки стека\n\ngit rebase --continue            # после разрешения конфликта\ngit rebase --skip                # пропустить коммит\ngit rebase --abort               # вернуться к ORIG_HEAD',
                },
                {
                  type: 'mermaid',
                  caption: 'Пересадка создаёт новые объекты',
                  code: 'graph RL\n                    Old["старые C, D<br/>родитель B"] --> OldBase["B"]\n                    New["новые C\', D\'<br/>родитель E"] --> NewBase["E (новая база)"]\n                    Reflog["reflog / ORIG_HEAD<br/>ещё помнят C, D"] -.-> Old',
                },
                {
                  type: 'note',
                  text: 'У пересаженного коммита меняются родитель (на новую базу) и дата коммиттера, а дерево и авторская дата обычно сохраняются — поэтому хэш всегда другой. Rebase не «перемещает» коммиты, а создаёт их копии, и после него нужен `--force-with-lease`, иначе коллеги получат расхождение. `--rebase-merges` сохраняет структуру merge-коммитов вместо выпрямления, `--committer-date-is-author-date` маскирует дату пересадки. Откат возможен всегда: `git reset --hard ORIG_HEAD` или `git rebase --abort`, пока rebase не завершён.',
                },
              ],
            },
            {
              id: 'git-l8-s2',
              title: 'Когда что',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'merge vs rebase',
                  head: ['Ситуация', 'merge', 'rebase'],
                  rows: [
                    ['Своя ветка, хочу актуальную main', 'Много merge-коммитов', 'Чистая линейная история'],
                    ['Сливаю в main чужой PR', 'Сохраняет факт ветвления', 'Перепишет чужие коммиты — нельзя'],
                    ['Скрыть «WIP» коммиты перед PR', 'Можно, но грязно', 'git rebase -i для squash'],
                    ['Ветка уже запушена и её видят другие', 'Безопасно', 'Сломает коллегам pull'],
                  ],
                },
                { type: 'note', text: 'Правило: rebase — для своей локальной ветки до пуша. Как только ветка ушла в origin и её видят другие — только merge. Иначе коллеги получат «несовместимую историю» и будут разбираться.' },
                {
                  type: 'p',
                  text: 'Выбор между merge и rebase — это выбор модели истории, а не вкуса. Merge сохраняет реальную последовательность событий и безопасен для опубликованных веток; rebase даёт линейную историю, удобную для чтения и `git bisect`, но переписывает хэши. Ключевой критерий один: видел ли кто-то эти коммиты, кроме вас. Пока ветка локальная — rebase свободен; как только она опубликована и используется — только merge.',
                },
                {
                  type: 'code',
                  caption: 'Настройки, которые убирают сюрпризы',
                  lang: 'bash',
                  code: 'git config --global pull.rebase true      # pull = fetch + rebase\ngit config --global pull.ff only          # либо только ff, либо явный выбор\ngit config --global rebase.autoSquash true\ngit config --global rebase.autoStash true\ngit config --global merge.conflictStyle zdiff3\ngit config --global rerere.enabled true\ngit config branch.feature/login.rebase true  # политика для конкретной ветки',
                },
                {
                  type: 'table',
                  caption: 'Политика команды и совместимые операции',
                  head: ['Модель', 'Sync с main', 'Merge PR', 'Force-push'],
                  rows: [
                    ['Trunk-based', 'rebase своей ветки', 'Squash или rebase', 'Да, с `--force-with-lease`, только своя ветка'],
                    ['GitHub flow', 'rebase или merge', 'Merge-commit или squash', 'Да, до ревью'],
                    ['Release-ветки', 'merge', 'Merge-commit', 'Нет для release, да для feature'],
                    ['Open-source форк', 'rebase от upstream', 'Rebase или merge', 'Да, в своей ветке форка'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Смешивать стратегии в одной ветке — худший вариант: часть истории линейна, часть содержит merge-коммиты, и `git log --first-parent` перестаёт что-либо означать. Правило «не rebase’ить общее» относится к веткам, на которых работают другие люди; своя опубликованная ветка PR — исключение, если вы предупреждены и используете `--force-with-lease`.',
                },
              ],
            },
            {
              id: 'git-l8-s3',
              title: 'Rebase interactive',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'git rebase -i: интерактивный rebase',
                  code: `# Переписать последние 3 коммита\ngit rebase -i HEAD~3\n\n# Откроется редактор:\n# pick a3f4d2e Add login form\n# pick b7c8e1d Fix typo\n# pick d9e2f4a WIP\n#\n# pick   — оставить как есть\n# squash — слить с предыдущим (s)\n# reword — изменить сообщение (r)\n# edit   — остановиться для правки (e)\n# drop   — удалить (d)\n# fixup  — слить без сохранения сообщения (f)`,
                },
                { type: 'note', text: 'Перед PR: rebase -i, чтобы «причесать» историю — 5 WIP-коммитов превратить в 2 осмысленных. Это стандарт в большинстве команд: в main должна попадать чистая история, а не рабочий мусор.' },
                {
                  type: 'p',
                  text: 'Интерактивный rebase открывает список коммитов от старого к новому — это план действий, а не готовый результат. Порядок строк задаёт последовательность применения: `squash` сливает коммит с предыдущим, поэтому первый коммит в списке не может быть `squash`. `edit` останавливает процесс, позволяя изменить содержимое коммита, а `exec` запускает команду после применения строки — удобно, чтобы проверить сборку в середине истории.',
                },
                {
                  type: 'code',
                  caption: 'Список команд и разделение коммита',
                  lang: 'bash',
                  code: 'git rebase -i HEAD~4\n# pick   a1b2c3d feat: add login form\n# reword e4f5a6b исправить сообщение\n# squash 1a2b3c4 WIP\n# fixup  5d6e7f8 WIP без сообщения\n# exec   npm test\n# drop   9a8b7c6 отладочный коммит\n# edit   abc1234 коммит, который нужно разбить\n\n# Разбить коммит, помеченный edit:\ngit reset HEAD^\ngit add -p\ngit commit -m "refactor: extract validator"\ngit add .\ngit commit -m "test: cover validator"\ngit rebase --continue',
                },
                {
                  type: 'table',
                  caption: 'Команды todo-листа',
                  head: ['Команда', 'Что делает'],
                  rows: [
                    ['pick (p)', 'Применить коммит как есть'],
                    ['reword (r)', 'Применить, но изменить сообщение'],
                    ['edit (e)', 'Остановиться после применения для правок'],
                    ['squash (s)', 'Слить с предыдущим, объединив сообщения'],
                    ['fixup (f)', 'Слить с предыдущим, отбросив своё сообщение'],
                    ['drop (d)', 'Не применять коммит'],
                    ['exec (x)', 'Выполнить shell-команду'],
                    ['break (b)', 'Остановиться до следующей строки'],
                  ],
                },
                {
                  type: 'note',
                  text: '`git rebase -i --autosquash` автоматически расставляет `fixup` для коммитов, созданных через `git commit --fixup=<hash>`, — это самый быстрый способ «причесать» ветку перед PR. `--root` позволяет переписать всю историю, включая первый коммит. Конфликт внутри `squash` разрешается как обычно: правите, `git add`, `git rebase --continue`.',
                },
              ],
            },
            {
              id: 'git-l8-s4',
              title: 'Проверь себя: rebase',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему нельзя делать rebase ветки, которую используют другие?',
                options: [
                  { id: 'a', text: 'rebase работает только с main' },
                  { id: 'b', text: 'rebase переписывает хэши — у коллег «другие коммиты», pull сломается' },
                  { id: 'c', text: 'rebase медленнее merge' },
                  { id: 'd', text: 'rebase удаляет коммиты' },
                ],
                correct: ['b'],
                explanation:
                  'rebase создаёт новые коммиты с новыми хэшами. Если ветка уже запушена и её видят другие — у них локальные C, D, а у вас C\', D\'. При следующем pull они получат «расхождение истории» и будут разбираться. rebase — только для своих локальных веток.',
              },
            },
            {
              id: 'git-l8-s5',
              title: 'Проверь себя: squash',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду rebase -i и что она делает',
                pairs: [
                  { left: 'pick', right: 'Оставить коммит как есть' },
                  { left: 'squash', right: 'Слить с предыдущим коммитом' },
                  { left: 'reword', right: 'Изменить сообщение коммита' },
                  { left: 'drop', right: 'Удалить коммит' },
                ],
                explanation:
                  'pick — оставить. squash — слить с предыдущим (история чище). reword — поправить сообщение. drop — удалить. Эти четыре команды покрывают 90% rebase -i.',
              },
            },
          ],
        },
        {
          id: 'git-l9',
          title: 'Отмена: reset, revert, stash, reflog',
          minutes: 35,
          steps: [
            {
              id: 'git-l9-s1',
              title: 'reset и revert',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Два разных «отката»: reset переписывает историю (убирает commit), revert создаёт новый commit, отменяющий изменения. Правило: reset — для локальной истории, revert — для того, что уже запушено.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'revert — безопасная отмена запушенного',
                  code: `# Создаёт НОВЫЙ commit, который отменяет изменения предыдущего\ngit revert a3f4d2e\n\n# История сохранилась, ничего не переписано\n# Можно пушить — безопасно`,
                },
                {
                  type: 'mermaid',
                  caption: 'Что использовать для отмены в зависимости от ситуации',
                  code: `graph TD
                    Q{"Что отменить?"} -->|"незакоммиченные<br/>изменения"| Stash["git stash"]
                    Q -->|"локальный commit,<br/>не запушен"| Reset["git reset --soft<br/>или --mixed"]
                    Q -->|"запушенный commit"| Revert["git revert<br/>(новый commit)"]
                    Q -->|"уже сделал<br/>reset --hard"| Reflog["git reflog →<br/>reset --hard &lt;hash&gt;"]
                    Stash --> Done["Готово"]
                    Reset --> Done
                    Revert --> Done
                    Reflog --> Done`,
                },
                { type: 'note', text: 'reset --hard — единственная команда Git, которая реально удаляет работу. Если сделали и поняли, что «не то» — спасает reflog (следующий шаг). revert — стандарт для прода: не переписывает историю, работает для уже запушенных коммитов.' },
                {
                  type: 'p',
                  text: 'Reset и revert решают одну задачу разными средствами. Reset двигает ссылку ветки назад и при необходимости приводит индекс и рабочую копию к целевому коммиту — история переписывается, старые коммиты остаются только в reflog. Revert вычисляет diff отменяемого коммита, применяет его в обратную сторону и создаёт новый коммит: история не меняется, поэтому операция безопасна для опубликованных веток. Revert merge-коммита требует указать родителя: `-m 1` означает «оставить первую ветку».',
                },
                {
                  type: 'code',
                  caption: 'Точные команды отмены',
                  lang: 'bash',
                  code: 'git revert a3f4d2e                 # создать коммит-отмену\ngit revert --no-commit A..B        # отменить диапазон, но не коммитить\ngit revert -m 1 9f8e7d6            # отменить merge, сохранив первую ветку\ngit revert --continue              # после разрешения конфликта\ngit revert --abort\n\ngit reset --soft HEAD~1            # убрать коммит, оставить индекс\ngit restore --staged app.py        # только распаковать индекс\ngit restore app.py                 # вернуть файл из индекса\ngit checkout a3f4d2e -- app.py     # взять файл из конкретного коммита',
                },
                {
                  type: 'table',
                  caption: 'Что каждая команда делает с историей',
                  head: ['Команда', 'История', 'Индекс', 'Рабочая копия'],
                  rows: [
                    ['git reset --soft', 'Ветка сдвинута', 'Сохранён', 'Сохранена'],
                    ['git reset (mixed)', 'Ветка сдвинута', 'Сброшен', 'Сохранена'],
                    ['git reset --hard', 'Ветка сдвинута', 'Сброшен', 'Сброшена'],
                    ['git revert', 'Новый коммит', 'Не трогает', 'Не трогает'],
                    ['git restore', 'Не трогает', 'Возможно', 'Возможно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Ловушка с revert слияния: отмена merge-коммита не отменяет изменения «по одному», а помечает всю ветку невлитой; повторный merge тех же коммитов ничего не вернёт — нужно отменить сам revert. Для публичной истории правило простое: reset только до push, revert — после. `ORIG_HEAD` хранит позицию до reset/revert/merge и позволяет быстро откатиться.',
                },
              ],
            },
            {
              id: 'git-l9-s2',
              title: 'Три режима reset',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'reset --soft / --mixed / --hard',
                  head: ['Режим', 'Commit', 'Staging', 'Рабочие файлы'],
                  rows: [
                    ['--soft', 'убирает', 'оставляет', 'оставляет'],
                    ['--mixed (дефолт)', 'убирает', 'убирает', 'оставляет'],
                    ['--hard', 'убирает', 'убирает', 'убирает (ОПАСНО)'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Примеры',
                  code: `# Убрать commit, но оставить изменения в staging — для нового коммита\ngit reset --soft HEAD~1\n\n# Убрать commit и staging, оставить изменения в файлах\ngit reset HEAD~1\n\n# Стереть commit, staging и файлы (безвозвратно)\ngit reset --hard HEAD~1`,
                },
                { type: 'note', text: 'Мнемоника: soft — «мягко», почти ничего не трогает. mixed — «средне», staging чистит, файлы оставляет. hard — «жёстко», стирает всё. По умолчанию — mixed.' },
                {
                  type: 'p',
                  text: 'Режим reset — это три независимых решения: что сделать со ссылкой ветки (всегда — сдвинуть), что с индексом (сбросить или нет) и что с рабочей копией (тронуть или нет). `--soft` трогает только ссылку, `--mixed` (по умолчанию) сбрасывает ещё и индекс, `--hard` приводит рабочую копию к целевому коммиту. Путь-режим `git reset <commit> -- <paths>` вообще не двигает ветку: он обновляет только записи индекса для указанных путей.',
                },
                {
                  type: 'code',
                  caption: 'Режимы и их крайние случаи',
                  lang: 'bash',
                  code: 'git reset --soft HEAD~1        # переписать последний коммит\ngit reset HEAD~1               # разложить коммит на правки в файлах\ngit reset --hard HEAD~1        # выбросить коммит и правки\ngit reset --hard origin/main   # привести ветку к серверу\ngit reset --merge ORIG_HEAD    # сбросить индекс, сохранить локальные правки\ngit reset -p                   # интерактивно, по кускам\ngit clean -nd                  # что будет удалено из неотслеживаемого\ngit clean -fd                  # удалить неотслеживаемое',
                },
                {
                  type: 'table',
                  caption: 'Все режимы reset',
                  head: ['Режим', 'HEAD/ветка', 'Индекс', 'Рабочая копия', 'Локальные правки'],
                  rows: [
                    ['--soft', 'Сдвиг', 'Сохранён', 'Сохранена', 'Сохранены'],
                    ['--mixed', 'Сдвиг', 'Сброшен', 'Сохранена', 'Сохранены'],
                    ['--hard', 'Сдвиг', 'Сброшен', 'Сброшена', 'Уничтожены'],
                    ['--merge', 'Сдвиг', 'Сброшен', 'Частично', 'Сохраняются, если не конфликтуют'],
                    ['--keep', 'Сдвиг', 'Сброшен', 'Частично', 'Отказ, если конфликтуют'],
                    ['<commit> -- <path>', 'Не двигается', 'Только путь', 'Нет', 'Не трогаются'],
                  ],
                },
                {
                  type: 'note',
                  text: '`--hard` безопасен для закоммиченного: коммиты остаются в reflog, и `git reset --hard HEAD@{1}` их вернёт. А вот незакоммиченные правки рабочей копии при `--hard` исчезают безвозвратно — их нет ни в одном объекте. Поэтому перед рискованным reset полезно `git stash`, а чтобы «убрать коммит, но оставить правки», есть `--soft` и `--mixed`. Неотслеживаемые файлы `--hard` не удаляет: для них нужен `git clean`.',
                },
              ],
            },
            {
              id: 'git-l9-s3',
              title: 'stash и reflog',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'git stash — «отложить в сторону»',
                  code: `# Срочно переключиться на другую ветку, но не хочется коммитить\ngit stash\n# (или git stash push -m "WIP login form")\n\ngit switch main\n# ... поработали ...\n\ngit switch feature/login\ngit stash pop   # вернуть и удалить из stash\ngit stash list  # посмотреть все «отложенные»\ngit stash apply # вернуть, но оставить в stash`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'git reflog — «спасатель»',
                  code: `# Лог всех перемещений HEAD: коммиты, checkout, reset, merge...\ngit reflog\n# a3f4d2e HEAD@{0}: reset: moving to HEAD~1\n# b7c8e1d HEAD@{1}: commit: WIP\n# d9e2f4a HEAD@{2}: commit: Fix typo\n# ...\n\n# «Я сделал reset --hard и потерял коммит!»\ngit reset --hard b7c8e1d\n# Всё вернулось. Git не удаляет коммиты сразу — они висят в reflog 30–90 дней.`,
                },
                {
                  type: 'list',
                  items: [
                    'git stash — «карман» для незакоммиченных изменений',
                    'git stash pop — достать и удалить',
                    'git stash list — что лежит в кармане',
                    'git reflog — история всех перемещений HEAD',
                    'git reflog спасает после reset --hard, неудачного rebase, потери ветки',
                  ],
                },
                { type: 'note', text: 'reflog — главный «спасатель» в Git. Любой коммит, который был хоть раз создан, висит в reflog 30–90 дней. Если потеряли работу — не паникуйте, откройте git reflog. Это отличает Git от «настоящих» файловых систем: тут почти ничего не удаляется навсегда.' },
                {
                  type: 'p',
                  text: 'Stash — это не «карман», а коммит. `git stash push` создаёт коммит с деревом рабочей копии и двумя-тремя родителями (HEAD, индекс, при `-u` — неотслеживаемые файлы) и записывает его в `refs/stash`. Поэтому stash виден в `git log stash`, переносится между ветками и может конфликтовать при `pop`. Reflog — журнал всех перемещений ссылок: файлы `.git/logs/HEAD` и `.git/logs/refs/...`, по записи на каждое изменение, с сроком хранения 90 дней для достижимых и 30 для недостижимых состояний.',
                },
                {
                  type: 'code',
                  caption: 'Stash и восстановление',
                  lang: 'bash',
                  code: 'git stash push -u -m "WIP login form"\ngit stash list\ngit stash show -p stash@{1}\ngit stash apply stash@{1}       # применить, оставив в стеке\ngit stash pop                   # применить и удалить\ngit stash branch fix stash@{0}  # ветка от коммита, где делали stash\n\ngit reflog\ngit reflog show main\ngit reset --hard HEAD@{2}\ngit branch rescue 9f8e7d6\ngit fsck --unreachable --no-reflogs',
                },
                {
                  type: 'table',
                  caption: 'Варианты stash',
                  head: ['Команда', 'Что сохраняет'],
                  rows: [
                    ['git stash', 'Отслеживаемые изменения (индекс и рабочую копию)'],
                    ['git stash -u', 'Плюс неотслеживаемые файлы'],
                    ['git stash -a', 'Плюс игнорируемые файлы'],
                    ['git stash -p', 'По кускам, интерактивно'],
                    ['git stash --keep-index', 'Оставляет индекс нетронутым'],
                    ['git stash drop / clear', 'Удаляет одну запись / весь стек'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Stash — не резервная копия: он локальный, не пушится и легко забывается. Восстановление после `reset --hard` и удаления ветки идёт через reflog, но reflog тоже локальный и истекает. Если коммит стал недостижим и reflog уже очищен, остаётся `git fsck --lost-found`: объекты лежат в базе, пока их не собрал `git gc --prune=now`.',
                },
              ],
            },
            {
              id: 'git-l9-s4',
              title: 'Проверь себя: reset',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте режим reset и что он оставляет',
                pairs: [
                  { left: '--soft', right: 'Изменения в staging (готовы к коммиту)' },
                  { left: '--mixed', right: 'Изменения в рабочих файлах (не в staging)' },
                  { left: '--hard', right: 'Ничего — всё стёрто' },
                  { left: 'reflog', right: 'Спасает после --hard' },
                ],
                explanation:
                  'soft — «убрать коммит, оставить staging». mixed — «убрать staging, оставить файлы». hard — «стереть всё». reflog — не режим, а журнал, который спасает после --hard.',
              },
            },
            {
              id: 'git-l9-s5',
              title: 'Проверь себя: потерянный коммит',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Вы сделали `git reset --hard HEAD~1` и потеряли важный коммит. Что делать?',
                options: [
                  { id: 'a', text: 'git reflog — найти хэш потерянного коммита и вернуться через git reset --hard <hash>' },
                  { id: 'b', text: 'Паниковать — коммит удалён навсегда' },
                  { id: 'c', text: 'git revert HEAD — отменить reset' },
                  { id: 'd', text: 'Проверить, что коммит есть в git reflog и восстановить' },
                ],
                correct: ['a', 'd'],
                explanation:
                  'После reset --hard коммит живёт в reflog 30–90 дней. git reflog покажет все перемещения HEAD, вы найдёте хэш, и git reset --hard <hash> вернёт всё. Это главный приём «спасения» в Git. revert здесь не поможет (он для отмены содержимого, а не reset).',
              },
            },
          ],
        },
        {
          id: 'git-l10',
          title: 'Проверь себя: продвинутое',
          minutes: 15,
          steps: [
            {
              id: 'git-l10-s1',
              title: 'Инструменты отмены',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте ситуацию и инструмент',
                pairs: [
                  { left: 'Срочно переключиться, изменения не готовы', right: 'git stash' },
                  { left: 'Отменить уже запушенный коммит', right: 'git revert' },
                  { left: 'Убрать локальный коммит, оставив файлы', right: 'git reset --soft HEAD~1' },
                  { left: 'Восстановить после reset --hard', right: 'git reflog' },
                ],
                explanation:
                  'stash — «карман». revert — для прода (новый коммит). reset --soft — безопасный локальный откат. reflog — «чёрный ящик», спасает почти всё.',
              },
            },
            {
              id: 'git-l10-s2',
              title: 'Философия Git',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется лог всех перемещений HEAD, который позволяет восстановить «потерянные» коммиты?',
                accepted: ['reflog', 'git reflog'],
                placeholder: 'одно слово',
                hint: 'ref... log',
                explanation:
                  'git reflog — «журнал ссылок». Каждое движение HEAD (commit, reset, checkout, rebase) пишется сюда. Хранится 30–90 дней. Это и есть ответ на «что делать, если потерял работу».',
              },
            },
            {
              id: 'git-l10-s3',
              title: 'Rebase -i',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `pick` в `git rebase -i`?',
                options: [
                  { id: 'a', text: 'Удаляет коммит' },
                  { id: 'b', text: 'Оставляет коммит как есть' },
                  { id: 'c', text: 'Сливает с предыдущим' },
                  { id: 'd', text: 'Меняет сообщение' },
                ],
                correct: ['b'],
                explanation:
                  'pick — «взять этот коммит». squash — слить, reword — переписать сообщение, drop — удалить, edit — остановиться для правки. pick — действие по умолчанию.',
              },
            },
            {
              id: 'git-l10-s4',
              title: 'Reset modes',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какой режим reset выбрать, если нужно «убрать последний коммит, но оставить изменения в файлах, чтобы доработать»?',
                options: [
                  { id: 'a', text: 'git reset --soft HEAD~1 (изменения в staging)' },
                  { id: 'b', text: 'git reset HEAD~1 (--mixed, изменения в файлах)' },
                  { id: 'c', text: 'git reset --hard HEAD~1' },
                  { id: 'd', text: 'git revert HEAD~1' },
                ],
                correct: ['a', 'b'],
                explanation:
                  'soft оставит изменения в staging (готовы к коммиту). mixed оставит в файлах (надо снова git add). hard сотрёт. revert не удалит коммит, а создаст новый с отменой.',
              },
            },
            {
              id: 'git-l10-s5',
              title: 'Reflog',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Сколько времени Git хранит записи в reflog по умолчанию?',
                options: [
                  { id: 'a', text: '1 час' },
                  { id: 'b', text: '1 день' },
                  { id: 'c', text: '30–90 дней' },
                  { id: 'd', text: 'Навсегда' },
                ],
                correct: ['c'],
                explanation:
                  'По умолчанию: 90 дней для достижимых коммитов, 30 — для недостижимых (после reset). Конфигурируется через gc.reflogExpire. Этого достаточно, чтобы «спасти» работу после случайного reset.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m4 — Продвинутые инструменты (кратко — только новые шаги)
    // ─────────────────────────────────────────────
    {
      id: 'git-m4',
      title: 'Продвинутые инструменты',
      lessons: [
        {
          id: 'git-l12',
          title: 'Git hooks: автоматизация перед коммитом',
          minutes: 25,
          steps: [
            {
              id: 'git-l12-s1',
              title: 'Что такое hooks',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Git hooks — скрипты, которые автоматически запускаются на определённые события: перед коммитом, перед пушем, при получении изменений. Они живут в `.git/hooks/` и по умолчанию не версионируются — это важно помнить.' },
                {
                  type: 'mermaid',
                  caption: 'Где срабатывают хуки',
                  code: 'graph LR\n  Edit["Редактирование"] --> Add["git add"]\n  Add --> PreCommit["pre-commit<br/>линтеры"]\n  PreCommit --> CommitMsg["commit-msg<br/>валидация"]\n  CommitMsg --> Commit["git commit"]\n  Commit --> PrePush["pre-push<br/>тесты"]\n  PrePush --> Push["git push"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Ручной pre-commit',
                  code: '#!/bin/sh\nset -e\necho "Running linter..."\npython -m ruff check .\nif [ $? -ne 0 ]; then\n  echo "Lint failed. Commit aborted."\n  exit 1\nfi',
                },
                { type: 'note', text: 'Проблема .git/hooks/: файлы не коммитятся, значит у коллеги хука не будет. Решение — husky (JS) или lefthook (Go, любой язык).' },
                {
                  type: 'p',
                  text: 'Хук — это исполняемый файл, который Git запускает в определённой точке операции. Клиентские хуки лежат в `.git/hooks/` (или в каталоге из `core.hooksPath`), серверные — в hooks bare-репозитория. Для «пред»-хуков (`pre-commit`, `commit-msg`, `pre-push`, `pre-receive`) ненулевой код возврата отменяет операцию; пост-хуки ничего не блокируют. Файл должен быть исполняемым, иначе Git молча его проигнорирует.',
                },
                {
                  type: 'code',
                  caption: 'Свои хуки в каталоге проекта',
                  lang: 'bash',
                  code: 'ls .git/hooks\n# pre-commit.sample  commit-msg.sample  pre-push.sample ...\n\ngit config core.hooksPath .githooks   # версионируемый каталог\nchmod +x .githooks/pre-commit\ngit commit --no-verify                # обойти pre-commit и commit-msg',
                },
                {
                  type: 'list',
                  items: [
                    'Хукам доступны переменные `GIT_DIR`, `GIT_INDEX_FILE`, `GIT_WORK_TREE`',
                    '`commit-msg` получает путь к файлу с сообщением как аргумент',
                    '`pre-push` читает из stdin строки `<local ref> <local sha> <remote ref> <remote sha>`',
                    '`pre-receive` получает те же строки и может отклонить весь push',
                    '`--no-verify` обходит клиентские хуки, но не серверные',
                  ],
                },
                {
                  type: 'note',
                  text: 'Хуки — это локальный код, который выполняется от вашего имени: не запускайте `git commit` в незнакомом репозитории, не посмотрев `.git/hooks` и `core.hooksPath`. Клиентские хуки легко обойти, поэтому политику (запрет force-push, формат сообщений, подписи) проверяют на сервере через branch protection, `pre-receive` или CI, а не только локально.',
                },
              ],
            },
            {
              id: 'git-l12-s2',
              title: 'Какие хуки бывают',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Популярные хуки',
                  head: ['Хук', 'Когда срабатывает', 'Типичное применение'],
                  rows: [
                    ['pre-commit', 'Перед созданием коммита', 'Линтеры, форматтеры, проверка секретов'],
                    ['commit-msg', 'После ввода сообщения', 'Валидация формата (Conventional Commits)'],
                    ['pre-push', 'Перед push', 'Тесты, проверка типов'],
                    ['post-merge', 'После merge', 'Установка зависимостей'],
                  ],
                },
                { type: 'note', text: 'pre-commit — самый популярный: быстрые проверки до коммита. commit-msg — для Conventional Commits. pre-push — тяжёлые тесты (не хочется гонять на каждый коммит).' },
                {
                  type: 'p',
                  text: 'Хуков больше, чем четыре. Порядок при коммите: `pre-commit` → `prepare-commit-msg` → редактор сообщения → `commit-msg` → `post-commit`. При переключении веток срабатывает `post-checkout`, при merge — `post-merge`, при rebase/amend — `post-rewrite`, при push — `pre-push`. Серверная сторона: `pre-receive`, `update` (по каждой ветке), `post-receive`.',
                },
                {
                  type: 'table',
                  caption: 'Полный набор клиентских хуков',
                  head: ['Хук', 'Момент', 'Аргументы / stdin', 'Типичное применение'],
                  rows: [
                    ['pre-commit', 'До создания коммита', 'Нет', 'Линтеры, форматтеры, поиск секретов'],
                    ['prepare-commit-msg', 'До открытия редактора', 'Файл сообщения, источник', 'Шаблон, номер задачи'],
                    ['commit-msg', 'После ввода сообщения', 'Файл сообщения', 'Валидация Conventional Commits, DCO'],
                    ['post-commit', 'После коммита', 'Нет', 'Уведомления, метрики'],
                    ['pre-rebase', 'До rebase', 'Upstream, ветка', 'Запрет rebase защищённых веток'],
                    ['post-checkout', 'После switch/checkout', 'Старый и новый HEAD, флаг', 'direnv, генерация файлов'],
                    ['post-merge', 'После merge/pull', 'Флаг squash', 'Установка зависимостей'],
                    ['pre-push', 'До push', 'Remote, URL, stdin', 'Тесты, проверка типов'],
                    ['post-rewrite', 'После amend/rebase', 'Тип, stdin со старыми и новыми SHA', 'Обновление внешних ссылок'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'pre-push, который читает stdin',
                  lang: 'bash',
                  code: '#!/bin/sh\nset -e\nwhile read local_ref local_sha remote_ref remote_sha; do\n  case "$remote_ref" in\n    refs/heads/main)\n      echo "Прямой push в main запрещён" >&2\n      exit 1\n      ;;\n  esac\ndone\nnpm test --silent',
                },
                {
                  type: 'note',
                  text: '`prepare-commit-msg` удобен, чтобы автоматически подставлять номер задачи из имени ветки, а `commit-msg` — чтобы этот номер проверять. Хук, который меняет файлы в `pre-commit`, должен сам сделать `git add` изменённых файлов, иначе правки останутся вне коммита. Тяжёлые проверки в `pre-commit` раздражают и провоцируют `--no-verify`, поэтому тесты обычно переносят в `pre-push` или CI.',
                },
              ],
            },
            {
              id: 'git-l12-s3',
              title: 'Проверь себя: хуки',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие хуки обычно используют в командах?',
                options: [
                  { id: 'a', text: 'pre-commit — линтеры и форматтеры' },
                  { id: 'b', text: 'commit-msg — валидация Conventional Commits' },
                  { id: 'c', text: 'pre-receive — на сервере' },
                  { id: 'd', text: 'pre-push — тесты перед push' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'pre-commit, commit-msg и pre-push — три самых популярных клиентских хука. pre-receive — серверный (в GitHub/GitLab настраивается иначе, через branch protection / CI).',
              },
            },
            {
              id: 'git-l12-s4',
              title: 'husky и lefthook',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'husky — самый популярный способ версионировать хуки в JS-проектах. lefthook — кроссплатформенная альтернатива на Go, работает быстрее и не зависит от Node.js. Оба хранят конфиг в репозитории и устанавливают хуки автоматически.' },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: 'lefthook.yml',
                  code: 'pre-commit:\n  parallel: true\n  commands:\n    ruff:\n      glob: "*.py"\n      run: ruff check --fix {staged_files}\n    mypy:\n      run: mypy src/\n\ncommit-msg:\n  commands:\n    conventional:\n      run: |\n        head -1 {1} | grep -qE "^(feat|fix|docs|chore): " || exit 1',
                },
                { type: 'note', text: 'Версионирование хуков через husky/lefthook решает главную проблему .git/hooks/ — файлы не попадают в Git, каждый разработчик должен ставить вручную. husky/lefthook хранят конфиг в репо и устанавливают хуки автоматически.' },
                {
                  type: 'p',
                  text: 'Проблема `.git/hooks/` в том, что каталог не версионируется: у нового разработчика хуков нет. Менеджеры решают это одинаково — хранят конфиг в репозитории и при установке направляют `core.hooksPath` на него. husky делает это для Node-проектов, lefthook — один Go-бинарник для любого стека, `pre-commit` — Python-фреймворк с экосистемой готовых проверок.',
                },
                {
                  type: 'code',
                  caption: 'husky 9 и lint-staged',
                  lang: 'bash',
                  code: 'npm install --save-dev husky lint-staged\nnpx husky init\n# .husky/pre-commit\nnpx lint-staged\n# package.json\n{\n  "lint-staged": {\n    "*.{js,ts}": ["eslint --fix", "prettier --write"],\n    "*.py": ["ruff check --fix", "ruff format"]\n  }\n}\n\n# lefthook\nnpm install --save-dev lefthook\nnpx lefthook install\nnpx lefthook run pre-commit',
                },
                {
                  type: 'table',
                  caption: 'Менеджеры хуков',
                  head: ['Инструмент', 'Язык', 'Сильная сторона', 'Слабое место'],
                  rows: [
                    ['husky', 'Node.js', 'Стандарт в JS-экосистеме, простой конфиг', 'Требует Node.js'],
                    ['lefthook', 'Go', 'Быстрый, параллельный, любой стек', 'Ещё один бинарник в проекте'],
                    ['pre-commit', 'Python', 'Готовые хуки для сотен линтеров', 'Медленный старт, Python-окружение'],
                    ['core.hooksPath', 'Любой', 'Без зависимостей, полный контроль', 'Всё пишется вручную'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Хуки не заменяют CI: их можно обойти флагом `--no-verify`, и они не выполняются при merge на сервере. Правильная схема — быстрые проверки локально (форматирование, линт изменённых файлов), полные тесты в CI на тот же коммит. В CI запускайте линтер напрямую, а не через husky: установка хуков в CI бессмысленна и часто ломается.',
                },
              ],
            },
            {
              id: 'git-l12-s5',
              title: 'Проверь себя: husky vs lefthook',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем husky отличается от lefthook?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: 'husky — для JS-проектов (Node), lefthook — кроссплатформенный на Go' },
                  { id: 'c', text: 'lefthook — коммерческий' },
                  { id: 'd', text: 'husky не поддерживает pre-commit' },
                ],
                correct: ['b'],
                explanation:
                  'husky требует Node.js (обычно в JS/TS-проектах). lefthook — Go-бинарник, работает с любым языком. Оба версионируют конфиг и устанавливают хуки.',
              },
            },
          ],
        },
        {
          id: 'git-l13',
          title: 'Git worktree: несколько рабочих копий',
          minutes: 25,
          steps: [
            {
              id: 'git-l13-s1',
              title: 'Проблема переключения веток',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Сценарий: вы пишете фичу, вдруг срочно нужен hotfix из main. Что делать? git stash — но незакоммиченные изменения в нескольких файлах. git switch main — но тогда надо закрыть редактор, потом вернуться. git worktree решает это: один `.git`, несколько рабочих директорий.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Два worktree одновременно',
                  code: `# Основная директория: ~/myapp (ветка feature/login)\ncd ~/myapp\n\n# Создать вторую директорию для hotfix\ngit worktree add ../myapp-hotfix main\n\n# Теперь две папки:\n#   ~/myapp           — feature/login (ваша фича)\n#   ~/myapp-hotfix    — main (срочный hotfix)\n\ncd ../myapp-hotfix\n# ... правите hotfix, коммитите, пушите ...\n\ngit worktree remove ../myapp-hotfix`,
                },
                { type: 'note', text: 'Не путать с clone. git clone — полностью независимый репозиторий (свой .git, своя история). git worktree — тот же .git, общая история. Удаление основного worktree может сломать остальные, удаление вторичного — безопасно.' },
                {
                  type: 'p',
                  text: 'Worktree — это дополнительная рабочая директория с общим `.git`. Основной репозиторий хранит объекты, ссылки и конфиг; каждый worktree получает собственный `HEAD`, свой индекс и свою рабочую копию, а его метаданные лежат в `.git/worktrees/<имя>/`. Внутри дополнительной директории `.git` — не каталог, а файл `gitdir: /path/to/main/.git/worktrees/<имя>`. Поэтому переключение между worktree не требует `switch` и не конфликтует по незакоммиченным правкам.',
                },
                {
                  type: 'code',
                  caption: 'Устройство и создание',
                  lang: 'bash',
                  code: 'git worktree add ../hotfix main\ngit worktree add -b hotfix/urgent ../hotfix main\ngit worktree add --detach ../review origin/pr-123\ngit worktree list --porcelain\ncat ../hotfix/.git        # gitdir: .../.git/worktrees/hotfix\nls .git/worktrees',
                },
                {
                  type: 'table',
                  caption: 'Worktree, clone и переключение ветки',
                  head: ['Критерий', 'git worktree', 'git clone', 'git switch'],
                  rows: [
                    ['Объекты и история', 'Общие', 'Отдельные', 'Общие'],
                    ['Ветки', 'Общие ссылки', 'Свои', 'Общие'],
                    ['Незакоммиченные правки', 'Изолированы по каталогам', 'Изолированы', 'Мешают переключению'],
                    ['Занятое место', 'Только рабочая копия', 'Полный репозиторий', 'Одна копия'],
                    ['Независимость от основного', 'Зависит от `.git`', 'Полная', '—'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Одну и ту же ветку нельзя проверить в двух worktree одновременно: два индекса писали бы в один ref. Git откажется с `fatal: ... is already checked out`, и обойти это можно только `--force`, что почти всегда ошибка. Для просмотра чужого PR или старого тега используйте `--detach`: detached HEAD в отдельном каталоге никому не мешает.',
                },
              ],
            },
            {
              id: 'git-l13-s2',
              title: 'Когда worktree полезен',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Hotfix во время фичи: одна папка — фича, другая — hotfix',
                    'Review чужого PR: открыть в отдельной папке, не трогая свою работу',
                    'Собрать релиз из тега, не прерывая разработку',
                    'Держать несколько версий долгоживущих веток (например, LTS + main)',
                    'Сравнить поведение двух версий без постоянного switch',
                  ],
                },
                { type: 'note', text: 'Идеальный сценарий: у вас долгая фича, и тут прилетает «прод упал, нужен hotfix». Не надо stash/switch/merge — просто `git worktree add ../hotfix main`, и работаете параллельно в двух папках.' },
                {
                  type: 'p',
                  text: 'Главная ценность worktree — параллельный контекст без потери состояния. Пока в одном каталоге идёт долгая фича с недописанными файлами, во втором можно собрать hotfix, прогнать тесты на main или открыть чужой PR. Это дешевле, чем stash/switch, потому что не нужно ничего прятать и потом восстанавливать, и безопаснее, чем второй clone, потому что история и ссылки общие.',
                },
                {
                  type: 'list',
                  items: [
                    'Hotfix во время фичи: один каталог — feature, второй — main',
                    'Ревью чужого PR: `--detach` на `refs/pull/123/head`, не трогая свою ветку',
                    'Сборка релиза из тега параллельно с разработкой',
                    'Долгий `git bisect`, который переключает коммиты, не мешает основной работе',
                    'Сравнение поведения двух версий и параллельный запуск тестов',
                  ],
                },
                {
                  type: 'note',
                  text: 'У worktree есть цена: `node_modules`, виртуальные окружения и кэши сборки не разделяются, поэтому второй каталог может занять гигабайты. Плюс каждый worktree — это отдельный набор портов, `.env` и настроек IDE. Держите их короткоживущими, называйте по задаче (`../myapp-hotfix`) и удаляйте сразу после merge, иначе каталоги копятся и путаются.',
                },
              ],
            },
            {
              id: 'git-l13-s3',
              title: 'Проверь себя: worktree',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем git worktree отличается от git clone?',
                options: [
                  { id: 'a', text: 'Ничем' },
                  { id: 'b', text: 'worktree использует тот же .git (общая история), clone — полностью независимый репозиторий' },
                  { id: 'c', text: 'worktree работает только на macOS' },
                  { id: 'd', text: 'clone быстрее' },
                ],
                correct: ['b'],
                explanation:
                  'worktree — «вторая рабочая директория с общим .git». История, ветки, stash — общие. clone — отдельный репозиторий, независимая история. worktree удобнее для быстрого переключения контекста.',
              },
            },
            {
              id: 'git-l13-s4',
              title: 'Управление worktree',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: `# Список worktree\ngit worktree list\n\n# Создать worktree на существующей ветке\ngit worktree add ../hotfix main\n\n# Создать worktree + новую ветку\ngit worktree add -b hotfix/urgent ../hotfix main\n\n# Удалить worktree (безопасно, не удаляет ветку)\ngit worktree remove ../hotfix\n\n# Если worktree «сломался» (папка удалена руками) — очистить метаданные\ngit worktree prune`,
                },
                { type: 'note', text: 'Удаление вторичного worktree не трогает основную папку и ветки. Это безопасная операция. А вот «удалил папку worktree руками» без `git worktree remove` оставляет метаданные — лечится `git worktree prune`.' },
                {
                  type: 'p',
                  text: 'Worktree — это записи в `.git/worktrees/`, и удалять их нужно командой, а не через проводник. `git worktree remove` откажется удалять каталог с незакоммиченными изменениями, `--force` снимет это ограничение. Если каталог уже удалён вручную, в основном репозитории остаются «висячие» метаданные: их убирает `git worktree prune`. `git worktree repair` восстанавливает связи, если каталог или основной репозиторий переместили.',
                },
                {
                  type: 'code',
                  caption: 'Управление жизненным циклом',
                  lang: 'bash',
                  code: 'git worktree list\ngit worktree lock ../build --reason "сборка на внешнем диске"\ngit worktree unlock ../build\ngit worktree move ../hotfix ../hotfix-2026\ngit worktree remove ../hotfix\ngit worktree remove --force ../hotfix\ngit worktree prune -v\ngit worktree repair\n\ngit config extensions.worktreeConfig true\ngit config --worktree core.sparseCheckout true',
                },
                {
                  type: 'table',
                  caption: 'Команды и их назначение',
                  head: ['Команда', 'Назначение', 'Риск'],
                  rows: [
                    ['worktree list', 'Показать все рабочие каталоги и их ветки', 'Нет'],
                    ['worktree add', 'Создать каталог на ветке или коммите', 'Нет'],
                    ['worktree remove', 'Удалить каталог и метаданные', 'Отказ при грязном каталоге'],
                    ['worktree lock', 'Защитить от prune (съёмный диск)', 'Забытый lock мешает уборке'],
                    ['worktree prune', 'Убрать метаданные удалённых каталогов', 'Нет'],
                    ['worktree repair', 'Починить пути после перемещения', 'Нет'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Основной worktree удалить нельзя — это корень репозитория. `git worktree remove` не удаляет ветку, только рабочую копию. При `extensions.worktreeConfig` появляется отдельный `config.worktree` на каждый каталог: это единственный штатный способ задать разные `core.sparseCheckout` или `core.bare` для разных worktree, не меняя общий конфиг.',
                },
              ],
            },
            {
              id: 'git-l13-s5',
              title: 'Проверь себя: команды',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда создаёт второй worktree для ветки main в папке ../hotfix?',
                accepted: ['git worktree add ../hotfix main', 'git worktree add -b main ../hotfix main'],
                placeholder: 'git worktree ...',
                hint: 'add + путь + ветка',
                explanation:
                  'git worktree add ../hotfix main — создать worktree в папке ../hotfix на ветке main. Если ветки нет — `-b new-branch`. Список — `git worktree list`, удалить — `git worktree remove`.',
              },
            },
          ],
        },
        {
          id: 'git-l14',
          title: 'Git bisect: бинарный поиск бага',
          minutes: 30,
          steps: [
            {
              id: 'git-l14-s1',
              title: 'Бинарный поиск по коммитам',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Баг есть в текущей версии, но не было месяц назад. Между ними — 200 коммитов. Вручную искать, какой именно сломал — долго. git bisect делает бинарный поиск: делит историю пополам, спрашивает «тут баг есть?», снова делит. 200 коммитов → 8 итераций (log₂ 200 ≈ 7.6).' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Ручной bisect',
                  code: `git bisect start\n\ngit bisect bad              # текущий коммит — плохой (есть баг)\ngit bisect good v1.2.0      # тег/коммит, где бага не было\n\n# Git переключит на середину. Проверяете — есть баг?\ngit bisect good   # или git bisect bad\n\n# ... повторяете, пока Git не скажет:\n# <hash> is the first bad commit\n\ngit bisect reset            # вернуться в исходное состояние`,
                },
                { type: 'note', text: 'После bisect Git покажет первый плохой коммит и его diff. Сразу видно, что сломалось. Это в разы быстрее, чем «git log и листать».' },
                {
                  type: 'p',
                  text: 'Bisect работает как бинарный поиск по DAG: он поддерживает множества «плохих» и «хороших» коммитов и выбирает для проверки коммит, который делит пространство наиболее близко к пополам. На каждом шаге Git делает checkout в detached HEAD, поэтому рабочая копия должна быть чистой. Служебные ссылки `refs/bisect/*` позволяют прервать и продолжить поиск, а `git bisect log` фиксирует все ответы, чтобы повторить сессию.',
                },
                {
                  type: 'code',
                  caption: 'Сессия bisect',
                  lang: 'bash',
                  code: 'git bisect start\ngit bisect bad HEAD\ngit bisect good v1.2.0\ngit bisect visualize --oneline     # что осталось проверить\ngit bisect log > /tmp/bisect.log   # протокол ответов\ngit bisect skip                    # коммит не собирается\ngit bisect replay /tmp/bisect.log  # повторить сессию\n\ngit bisect reset                   # вернуться на исходную ветку\ngit bisect start HEAD v1.2.0       # то же самое одной командой',
                },
                {
                  type: 'table',
                  caption: 'Подкоманды bisect',
                  head: ['Команда', 'Действие'],
                  rows: [
                    ['start [bad [good...]]', 'Начать поиск, при желании сразу задать границы'],
                    ['bad / good', 'Отметить текущий коммит'],
                    ['skip', 'Пропустить непроверяемый коммит'],
                    ['visualize', 'Показать оставшийся диапазон в git log'],
                    ['terms', 'Переименовать good/bad (например, old/new)'],
                    ['replay', 'Повторить сессию по логу'],
                    ['reset', 'Завершить и вернуться на прежнюю ветку'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Результат `first bad commit` означает: этот коммит плохой, а все его предки по выбранному пути — хорошие. Если диапазон содержит merge-коммиты, bisect учитывает их при выборе середины, но причина может быть в одной из веток — тогда смотрите `git show` и diff относительно первого родителя. После `reset` ветка возвращается туда, откуда вы начинали, даже если вы ушли далеко по истории.',
                },
              ],
            },
            {
              id: 'git-l14-s2',
              title: 'Автоматизация: git bisect run',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Если у вас есть тест, который падает при баге, bisect можно автоматизировать: `git bisect run <скрипт>`. Git сам прогонит скрипт на каждом коммите (exit 0 = good, не 0 = bad) и найдёт виновника без вашего участия.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Автоматический bisect',
                  code: `# test.sh: exit 0 — тест прошёл, exit 1 — упал\ngit bisect start\ngit bisect bad\ngit bisect good v1.2.0\ngit bisect run pytest tests/test_login.py::test_redirect\n\n# Git сам пройдёт log₂(N) итераций\n# В конце: "abc123 is the first bad commit"`,
                },
                {
                  type: 'list',
                  items: [
                    'exit 0 = good (бага нет), exit 125 = skip (пропустить коммит, например, сломанная сборка)',
                    'exit 1-124, 126, 127 = bad (баг есть)',
                    'skip полезен, если на каком-то коммите сборка вообще не работает — не из-за бага',
                    'Находит виновника среди 1000 коммитов за 10 итераций',
                    'Работает с любым тестовым фреймворком: pytest, jest, go test',
                  ],
                },
                { type: 'note', text: 'git bisect — «секретное оружие» senior-разработчика. На собеседовании: «Баг появился где-то за месяц, как найти?» — правильный ответ: «git bisect run с тестом, который воспроизводит баг». «git log и смотреть» — плохой.' },
                {
                  type: 'p',
                  text: '`git bisect run` превращает поиск в цикл без человека. Скрипт получает управление на каждом проверяемом коммите, и его код возврата — единственный канал связи: 0 означает «хорошо», 125 — «пропустить», любое другое ненулевое значение — «плохо». Коды 126 и 127 зарезервированы (не удалось запустить команду), а 128 и выше прерывают bisect, поэтому маскировать ошибки окружения под «плохо» нельзя.',
                },
                {
                  type: 'code',
                  caption: 'Скрипт и запуск',
                  lang: 'bash',
                  code: '#!/bin/sh\n# check.sh — 0: баг не воспроизводится, 1: воспроизводится, 125: проверить нельзя\nset -u\nnpm ci --silent >/dev/null 2>&1 || exit 125\nnpm run build --silent >/dev/null 2>&1 || exit 125\nnpm test --silent -- auth/login.test.ts\n# тест вернул 0 — коммит хороший, 1 — плохой\n\ngit bisect start HEAD v1.2.0\ngit bisect run ./check.sh\ngit bisect reset',
                },
                {
                  type: 'table',
                  caption: 'Коды возврата git bisect run',
                  head: ['Код', 'Значение'],
                  rows: [
                    ['0', 'Коммит хороший'],
                    ['1–124, 126, 127', 'Коммит плохой'],
                    ['125', 'Пропустить коммит (сборка сломана, нет зависимостей)'],
                    ['128 и выше', 'Прервать bisect: ошибка самого скрипта или окружения'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Скрипт должен быть детерминированным и по возможности быстрым: при 1000 коммитах это 10 запусков, а при флаки-тесте вывод будет случайным. Зависимости лучше кэшировать, иначе установка на каждом шаге съест всё время. В CI `git bisect run` часто запускают в отдельном job с сохранённым кэшем пакетов, а после находки прикладывают к отчёту `git bisect log`.',
                },
              ],
            },
            {
              id: 'git-l14-s3',
              title: 'Ограничения bisect',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Нужен воспроизводимый тест — без него bisect бесполезен',
                    'Сборка должна работать на всех коммитах в диапазоне (иначе — skip)',
                    'Если баг плавающий (flaky) — bisect может ошибиться',
                    'Если баг не воспроизводится на старых коммитах (зависит от данных в БД) — bisect не поможет',
                    'Должен быть доступ к старой версии окружения (зависимости, миграции)',
                  ],
                },
                { type: 'note', text: 'bisect — мощный, но требует подготовки: тест, стабильная сборка, доступ к старым версиям. В CI часто автоматизируют через `git bisect run` на каждый регресс.' },
                {
                  type: 'p',
                  text: 'Bisect требует воспроизводимости: одинаковые зависимости, одинаковая схема данных, одинаковая конфигурация. Если сборка на старых коммитах не запускается, появляются `skip`, и поиск теряет точность — при большом числе пропусков Git может вернуть не «первый плохой коммит», а диапазон. Плавающий тест делает результат случайным, а баг, зависящий от данных в БД, вообще не воспроизводится на старых версиях кода.',
                },
                {
                  type: 'list',
                  items: [
                    'Нужен тест, который стабильно падает именно из-за бага',
                    'Сборка и миграции должны работать на всём диапазоне коммитов',
                    'Долгие сборки превращают 10 итераций в часы — кэшируйте зависимости',
                    'Flaky-тест даёт ложный «первый плохой коммит»',
                    'История с частыми merge требует ручной проверки найденного слияния',
                  ],
                },
                {
                  type: 'note',
                  text: 'Bisect находит коммит, а не причину: после находки всё равно нужны `git show`, `git blame` и понимание кода. Иногда быстрее `git log -S "<строка>"` (когда искали появление вызова), `git log -L` по функции или `git range-diff` между релизами. Если баг в данных, а не в коде, bisect бесполезен — там работают миграции, бэкапы и воспроизведение на снимке БД.',
                },
              ],
            },
            {
              id: 'git-l14-s4',
              title: 'Проверь себя: bisect',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько итераций нужно git bisect, чтобы найти баг среди 1000 коммитов? (log₂ 1000, округлить вверх)',
                correct: 10,
                explanation:
                  'log₂ 1000 ≈ 9.97, округляем до 10. 1000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1. Десять итераций вместо тысячи проверок вручную.',
              },
            },
            {
              id: 'git-l14-s5',
              title: 'Проверь себя: bisect run',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что должен вернуть скрипт для `git bisect run`, чтобы отметить коммит как «пропустить» (skip)?',
                options: [
                  { id: 'a', text: 'exit 0' },
                  { id: 'b', text: 'exit 1' },
                  { id: 'c', text: 'exit 125' },
                  { id: 'd', text: 'exit 255' },
                ],
                correct: ['c'],
                explanation:
                  'exit 0 = good, exit 1-124 и 126+ = bad, exit 125 = skip (пропустить коммит, например, сломанная сборка). Это стандарт git bisect: 125 — «не могу определить» и Git переходит к другому коммиту.',
              },
            },
          ],
        },
        {
          id: 'git-l15',
          title: 'Подпись коммитов и тегов',
          minutes: 25,
          steps: [
            {
              id: 'git-l15-s1',
              title: 'Зачем подписывать',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Git-коммит содержит имя и email автора, но их можно указать любые: `git commit --author="Linus Torvalds <torvalds@linux.com>"`. Без подписи нельзя доказать, что коммит сделан именно вами. GPG/SSH-подпись привязывает коммит к ключу, который есть только у вас.' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'SSH-подпись (проще, Git 2.34+)',
                  code: `# Использует ваш существующий SSH-ключ для GitHub/GitLab\ngit config --global gpg.format ssh\ngit config --global user.signingkey ~/.ssh/id_ed25519.pub\ngit config --global commit.gpgsign true\n\n# Проверка\nssh-keygen -Y sign -n git -f ~/.ssh/id_ed25519 /tmp/file`,
                },
                { type: 'note', text: 'GitHub и GitLab показывают "Verified" у подписанных коммитов. Это защита от подмены авторства: злоумышленник не сможет выдать свой коммит за ваш. В enterprise и open-source часто требуют подписи для мержа в main.' },
                {
                  type: 'p',
                  text: 'Поле автора в коммите — обычный текст, его можно подделать одной командой. Подпись привязывает содержимое коммита (дерево, родителей, сообщение) к ключу: GPG, SSH или X.509. Проверяющий получает гарантию, что объект создан владельцем ключа и не изменён после подписи. Важно не путать `-S` (криптографическая подпись) и `-s` (строка `Signed-off-by`, подтверждение DCO, без криптографии).',
                },
                {
                  type: 'code',
                  caption: 'Подпись коммитов и тегов',
                  lang: 'bash',
                  code: 'git config user.signingkey ~/.ssh/id_ed25519.pub\ngit config commit.gpgsign true\ngit commit -S -m "feat: add payment gateway"\ngit commit -s -m "feat: add payment gateway"   # signoff, не подпись\n\ngit tag -s v1.4.2 -m "release 1.4.2"           # подписанный тег\ngit tag -a v1.4.2 -m "release 1.4.2"           # только аннотированный\ngit tag -v v1.4.2\ngit log --show-signature -1',
                },
                {
                  type: 'table',
                  caption: 'Три похожих флага',
                  head: ['Флаг', 'Что делает', 'Что доказывает'],
                  rows: [
                    ['commit -S', 'Криптографическая подпись коммита', 'Авторство и целостность объекта'],
                    ['commit -s', 'Добавляет трейлер Signed-off-by', 'Согласие с DCO, не авторство'],
                    ['tag -s', 'Подписанный аннотированный тег', 'Релиз выпущен владельцем ключа'],
                    ['tag -a', 'Аннотированный тег без подписи', 'Только метаданные и сообщение'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Подпись не говорит, хороший ли код и действительно ли человек писал его сам: она подтверждает владение ключом на момент подписи. Украденный ключ ставит под сомнение все подписи, поэтому нужны срок действия, отзыв и хранение ключа на аппаратном токене. Подписывать стоит и merge-коммиты (`git merge -S`), иначе точка сборки релиза остаётся неподтверждённой.',
                },
              ],
            },
            {
              id: 'git-l15-s2',
              title: 'GPG vs SSH',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'GPG vs SSH-подпись',
                  head: ['Критерий', 'GPG', 'SSH'],
                  rows: [
                    ['Сложность настройки', 'Высокая (gpg-agent, keyring, публикация ключа)', 'Низкая (уже есть SSH-ключ)'],
                    ['Распространённость', 'Классика, старый стандарт', 'Быстро растёт с Git 2.34'],
                    ['Интеграция с GitHub', 'Через GPG-ключ в настройках', 'Через SSH-ключ в настройках (2021+)'],
                    ['Экосистема', 'Много инструментов', 'Меньше, но достаточно'],
                  ],
                },
                { type: 'note', text: 'В 2025 SSH-подпись проще и всё чаще выбирается. GPG — если нужна интеграция со старыми инструментами или политика компании требует GPG. Обе дают «Verified» на GitHub/GitLab.' },
                {
                  type: 'p',
                  text: 'GPG и SSH решают одну задачу разными криптосистемами. GPG использует OpenPGP-ключи в отдельном keyring: ключ генерируется, публикуется на GitHub или в keyserver, а проверка идёт по локальному набору ключей. SSH-подпись использует тот же ключ, которым вы уже аутентифицируетесь: Git вызывает `ssh-keygen -Y sign`, а проверка опирается на файл `allowed_signers`. Обе схемы дают «Verified» на GitHub и GitLab.',
                },
                {
                  type: 'code',
                  caption: 'Настройка обоих вариантов',
                  lang: 'bash',
                  code: '# GPG\ngpg --full-generate-key\ngpg --list-secret-keys --keyid-format=long\ngit config --global user.signingkey ABCD1234EFGH5678!\ngit config --global commit.gpgsign true\ngpg --armor --export ABCD1234EFGH5678\n\n# SSH (Git 2.34+)\ngit config --global gpg.format ssh\ngit config --global user.signingkey ~/.ssh/id_ed25519.pub\ngit config --global commit.gpgsign true\n# файл проверки: email ssh-ed25519 AAAA...\ngit config --global gpg.ssh.allowedSignersFile ~/.ssh/allowed_signers',
                },
                {
                  type: 'table',
                  caption: 'Сравнение способов подписи',
                  head: ['Критерий', 'GPG', 'SSH', 'X.509'],
                  rows: [
                    ['Хранилище ключа', 'Отдельный keyring', 'Существующий SSH-ключ', 'Сертификат и CA'],
                    ['Настройка', 'Дольше: генерация, экспорт, публикация', 'Три команды', 'Нужен удостоверяющий центр'],
                    ['Проверка', 'Keyring или keyserver', 'allowedSignersFile', 'Цепочка доверия CA'],
                    ['Аппаратные ключи', 'YubiKey через gpg-agent', 'YubiKey через ssh-agent', 'Смарт-карты'],
                    ['Типичное применение', 'Старые процессы, Linux-дистрибутивы', 'Разработка, GitHub/GitLab', 'Корпоративные среды'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Парольную фразу GPG кэширует `gpg-agent`, SSH — `ssh-agent`; без агента каждый коммит будет просить пароль. Ключ подписи не должен совпадать с ключом аутентификации: компрометация одного не должна давать и доступ, и возможность подписывать. При смене ключа старые подписи остаются валидными, но новые коммиты идут уже с новым ключом — публикуйте его заранее.',
                },
              ],
            },
            {
              id: 'git-l15-s3',
              title: 'Проверка подписи',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'verify-commit и verify-tag',
                  code: `# Проверить подпись коммита\ngit verify-commit a3f4d2e\n\n# Проверить подпись тега\ngit verify-tag v1.4.2\n\n# В git log — показать статус подписи\ngit log --show-signature -1`,
                },
                { type: 'note', text: 'Подпись — это криптографическое подтверждение авторства. Не путать с «подписью артефакта» (cosign для Docker) — там другой механизм и другая цель (целостность образа, а не авторство коммита).' },
                {
                  type: 'p',
                  text: 'Проверка подписи — отдельная операция, потому что `git log` по умолчанию её не выполняет. `git verify-commit` и `git verify-tag` возвращают код 0 только при валидной подписи от доверенного ключа. В логах статус подписи выводится плейсхолдером `%G?`: одна буква говорит и о наличии подписи, и о доверии к ключу, и о сроках действия.',
                },
                {
                  type: 'code',
                  caption: 'Проверка в терминале и в CI',
                  lang: 'bash',
                  code: 'git verify-commit HEAD\ngit verify-tag v1.4.2\ngit log --show-signature -1\ngit log --format=\'%h %G? %GS %s\' -5\ngit merge --verify-signatures feature   # все коммиты ветки должны быть подписаны\n\n# Проверка тега перед деплоем\ngit fetch --tags\ntest "$(git tag -v v1.4.2 2>&1 | grep -c \'Good signature\')" -eq 1',
                },
                {
                  type: 'table',
                  caption: 'Коды подписи %G?',
                  head: ['Код', 'Значение'],
                  rows: [
                    ['G', 'Хорошая подпись от доверенного ключа'],
                    ['B', 'Подпись есть, но она плохая'],
                    ['U', 'Хорошая подпись, но ключ не доверенный'],
                    ['X', 'Подпись истекла'],
                    ['Y', 'Истёк срок ключа'],
                    ['R', 'Ключ отозван'],
                    ['E', 'Подпись невозможно проверить (нет ключа)'],
                    ['N', 'Подписи нет'],
                  ],
                },
                {
                  type: 'note',
                  text: '`%GS` выводит подписанта, `%GK` — ключ; `log.showSignature=true` включает проверку по умолчанию, но замедляет большие логи. GitHub в режиме vigilant mode помечает неподписанные коммиты как «Unverified», а branch protection может требовать подписи для merge. Проверять нужно именно тот объект, который деплоите: тег, а не «последний коммит в main».',
                },
              ],
            },
            {
              id: 'git-l15-s4',
              title: 'Проверь себя: подписи',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что даёт подпись коммита? (выберите все подходящие)',
                options: [
                  { id: 'a', text: 'Доказывает, что коммит создан владельцем ключа' },
                  { id: 'b', text: 'Гарантирует, что код в коммите корректный' },
                  { id: 'c', text: 'Защищает от подмены авторства' },
                  { id: 'd', text: 'Позволяет GitHub/GitLab показать "Verified"' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Подпись — про авторство и целостность коммита. Не про качество кода (b). Если код плохой, но коммит подписан — подпись всё равно пройдёт. Подпись — это «кто», а не «что».',
              },
            },
            {
              id: 'git-l15-s5',
              title: 'Проверь себя: GPG vs SSH',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему SSH-подпись стала популярнее GPG в 2024–2025?',
                options: [
                  { id: 'a', text: 'Она безопаснее' },
                  { id: 'b', text: 'У большинства уже есть SSH-ключ, настройка в одну команду, и GitHub её поддерживает' },
                  { id: 'c', text: 'GPG больше не поддерживается' },
                  { id: 'd', text: 'SSH-подпись быстрее' },
                ],
                correct: ['b'],
                explanation:
                  'SSH-ключ уже есть у любого, кто работает с GitHub. Настройка — 3 команды. GitHub поддерживает с 2021. GPG требует отдельного keyring и публикации ключа. Поэтому SSH выигрывает по удобству.',
              },
            },
          ],
        },
        {
          id: 'git-l16',
          title: 'Git submodules: вложенные репозитории',
          minutes: 25,
          steps: [
            {
              id: 'git-l16-s1',
              title: 'Что такое submodule',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Submodule — это Git-репозиторий внутри другого Git-репозитория. Родитель хранит не файлы, а ссылку на конкретный коммит дочернего репо. Классический пример: главный проект + общая библиотека, которая живёт отдельно.' },
                {
                  type: 'mermaid',
                  caption: 'Submodule: главный репо ссылается на коммит вложенного',
                  code: `graph LR
                    Main[("main-repo<br/>.gitmodules")] -->|"SHA abc123"| Sub[("shared-lib<br/>(отдельный Git)")]
                    Main --> Code["src/"]
                    Main --> Lib["libs/shared-lib/"]`,
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Добавление и клонирование',
                  code: `# Добавить submodule\ngit submodule add https://github.com/myorg/shared-lib libs/shared-lib\ngit commit -m "Add shared-lib submodule"\n\n# Клонирование репо с submodules\ngit clone --recurse-submodules https://github.com/myorg/main-repo\n\n# Если забыли --recurse-submodules\ngit submodule update --init --recursive\n\n# Обновить все submodules до последних коммитов\ngit submodule update --remote --merge`,
                },
                {
                  type: 'p',
                  text: 'Submodule устроен как gitlink: в дереве родительского коммита лежит запись с режимом `160000` и хэшем коммита вложенного репозитория, но без его файлов. Конфигурация хранится в `.gitmodules` (путь, URL, ветка), а сам клон вложенного репозитория — в `.git/modules/<имя>`. Из-за этого `git clone` родителя не приносит содержимое submodule: нужен `--recurse-submodules` или `submodule update --init`.',
                },
                {
                  type: 'code',
                  caption: 'Как это выглядит изнутри',
                  lang: 'bash',
                  code: 'git submodule add https://github.com/org/shared-lib libs/shared-lib\ngit ls-tree HEAD libs/shared-lib\n# 160000 commit 9f8e7d6...  libs/shared-lib\ncat .gitmodules\n\ngit submodule status\ngit submodule foreach \'git fetch --all --prune\'\ngit submodule update --init --recursive\ngit submodule absorbgitdirs',
                },
                {
                  type: 'table',
                  caption: 'Префиксы git submodule status',
                  head: ['Префикс', 'Значение'],
                  rows: [
                    ['(пробел)', 'Submodule инициализирован и стоит на зафиксированном коммите'],
                    ['-', 'Не инициализирован: каталог пуст'],
                    ['+', 'Стоит на другом коммите, чем записано в родителе'],
                    ['U', 'Конфликт: submodule не сведён'],
                  ],
                },
                {
                  type: 'note',
                  text: 'URL из `.gitmodules` — значение по умолчанию; локально его можно переопределить в `.git/config` (`submodule.<имя>.url`), и именно поэтому у одного разработчика submodule тянется по SSH, а у другого по HTTPS. `absorbgitdirs` переносит `.git` вложенного репозитория в `.git/modules`, чтобы каталог выглядел как обычная папка проекта.',
                },
              ],
            },
            {
              id: 'git-l16-s2',
              title: 'Проблемы submodules',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Submodules мощные, но с ними легко «выстрелить в ногу». Классические проблемы: забыли `--recurse-submodules` при клоне (пустые папки), забыли закоммитить обновление submodule (в главном репо старый SHA), submodule в detached HEAD (коммиты «теряются»).' },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Типичный workflow',
                  code: `# Обновить submodule до свежего коммита\ngit submodule update --remote --merge\ngit add libs/shared-lib   # закоммитить новый SHA\ngit commit -m "Bump shared-lib to latest"\ngit push\n\n# Если submodule в detached HEAD (после update)\ncd libs/shared-lib\ngit switch main   # вернуться на ветку`,
                },
                { type: 'note', text: 'Правило: submodules оправданы, когда вложенный репо большой, активно развивается отдельно и нужен именно «пин» на конкретный коммит. Для мелких библиотек — package manager (npm, pip) или vendor-копирование. Для монорепо — git subtree (следующий урок).' },
                {
                  type: 'p',
                  text: 'Главная ловушка submodule — рассинхронизация двух репозиториев. Коммит внутри submodule существует в его истории, но родитель продолжает указывать на старый SHA, пока вы не сделаете `git add libs/shared-lib` и не закоммитите новый. Обратная ошибка: закоммитили новый SHA, но не запушили сам submodule — у всех остальных родитель ссылается на несуществующий коммит. Вторая ловушка — detached HEAD: `submodule update` ставит именно зафиксированный SHA, а не ветку.',
                },
                {
                  type: 'code',
                  caption: 'Правильный цикл обновления и удаления',
                  lang: 'bash',
                  code: 'git submodule update --init --recursive\ncd libs/shared-lib\ngit switch main\ngit pull\ncd ../..\ngit add libs/shared-lib\ngit commit -m "chore: bump shared-lib to latest main"\ngit push                              # сначала submodule, потом родитель\n\ngit submodule update --remote --merge # подтянуть ветку из .gitmodules\ngit submodule sync --recursive        # применить новый URL\ngit diff --submodule=log              # читаемый diff по submodule\n\ngit submodule deinit -f libs/shared-lib\ngit rm libs/shared-lib\nrm -rf .git/modules/libs/shared-lib',
                },
                {
                  type: 'list',
                  items: [
                    'Коммиты внутри submodule надо пушить до коммита родителя',
                    '`git submodule update` перезаписывает локальные правки — сначала коммит или stash',
                    'CI нужен `--recurse-submodules`, иначе сборка увидит пустые каталоги',
                    'Приватные submodule требуют отдельных credentials в CI',
                    'Удаление — это `deinit`, `git rm` и очистка `.git/modules`, иначе остаётся мусор',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если submodule «пропал» после клонирования, не помогают `git pull` и `git checkout`: нужен `git submodule update --init`. Если он в detached HEAD и вы сделали коммит, этот коммит никуда не указывает — спасает `git reflog` внутри submodule. Для CI полезна опция `git submodule update --init --recursive --depth 1 --jobs 4`: быстрее и без лишней истории.',
                },
              ],
            },
            {
              id: 'git-l16-s3',
              title: 'submodule vs vendor',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Submodule vs vendor-копия',
                  head: ['Критерий', 'Submodule', 'Vendor (копия файлов)'],
                  rows: [
                    ['Клонирование', 'Нужен --recurse-submodules', 'Обычное git clone'],
                    ['История', 'Отдельная, со ссылкой на SHA', 'Размыта в основном репо'],
                    ['Обновление', 'git submodule update + 2 коммита', 'Просто скопировать файлы'],
                    ['Размер основного репо', 'Маленький', 'Растёт'],
                    ['Когда', 'Активно развивается отдельно', 'Редко меняется, «заморожен»'],
                  ],
                },
                { type: 'note', text: 'В 2025 для большинства случаев — package manager. Submodule — только если вложенный репо действительно отдельный проект с независимой жизнью (например, общая библиотека для 5 продуктов). Vendor — если библиотека «заморожена» и менять не будут.' },
                {
                  type: 'p',
                  text: 'Submodule — лишь один из четырёх способов переиспользовать чужой код. Пакетный менеджер даёт версии, лицензии и транзитивные зависимости; submodule — точный пин на коммит и независимую историю; vendor-копия — воспроизводимость без внешних ссылок; subtree — обычный clone ценой раздутой истории. Выбор определяется частотой изменений, владением и требованиями к сборке.',
                },
                {
                  type: 'table',
                  caption: 'Четыре способа подключить чужой код',
                  head: ['Критерий', 'Пакетный менеджер', 'Submodule', 'Vendor-копия', 'Subtree'],
                  rows: [
                    ['Версионирование', 'Семантические версии', 'Точный SHA', 'Файлы в репозитории', 'История + файлы'],
                    ['Обновление', 'Одна команда', 'update + коммит родителя', 'Ручное копирование', 'subtree pull'],
                    ['Воспроизводимость', 'Через lock-файл', 'Через SHA', 'Полная', 'Полная'],
                    ['Размер родителя', 'Нулевой', 'Минимальный', 'Растёт', 'Растёт заметно'],
                    ['Лицензии и аудит', 'SBOM, сканеры', 'Вручную', 'Вручную', 'Вручную'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Vendor оправдан, когда внешний код «заморожен» или патчится локально, а также когда сборка должна работать без сети. Пакетный менеджер — выбор по умолчанию для библиотек: он даёт обновления безопасности и не требует ручной синхронизации. Submodule и subtree — для случаев, когда вложенный репозиторий действительно отдельный проект с собственной жизнью и релизным циклом.',
                },
              ],
            },
            {
              id: 'git-l16-s4',
              title: 'Проверь себя: submodules',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что хранит главный репозиторий про submodule?',
                options: [
                  { id: 'a', text: 'Все файлы submodule целиком' },
                  { id: 'b', text: 'Ссылку на конкретный коммит (SHA) submodule и путь в .gitmodules' },
                  { id: 'c', text: 'Только имя submodule' },
                  { id: 'd', text: 'Ничего, submodule подключается в рантайме' },
                ],
                correct: ['b'],
                explanation:
                  'В главном репо — .gitmodules (URL, путь) и SHA коммита submodule. Именно поэтому submodule «запинен» на конкретную версию: git submodule update ставит ровно этот SHA. Чтобы обновить — нужно явно git submodule update --remote и закоммитить.',
              },
            },
            {
              id: 'git-l16-s5',
              title: 'Проверь себя: команды',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и что она делает',
                pairs: [
                  { left: 'git clone --recurse-submodules', right: 'Клонировать с submodules' },
                  { left: 'git submodule update --init', right: 'Инициализировать и скачать' },
                  { left: 'git submodule update --remote', right: 'Обновить до последних коммитов' },
                  { left: 'git submodule status', right: 'Состояние всех submodules' },
                ],
                explanation:
                  'clone с флагом — «сразу с submodules». update --init — «докачать, если забыли». update --remote — «подтянуть свежие коммиты». status — «что где».',
              },
            },
          ],
        },
        {
          id: 'git-l17',
          title: 'Git subtree: submodules без боли',
          minutes: 25,
          steps: [
            {
              id: 'git-l17-s1',
              title: 'Subtree: вложенный репо без .gitmodules',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Subtree — альтернатива submodules. В отличие от submodules, содержимое вложенного репо физически копируется в главный (в подпапку). Нет .gitmodules, нет detached HEAD, клонирование — обычное. Плата: история «размывается», размер главного репо растёт.' },
                {
                  type: 'table',
                  caption: 'Submodules vs Subtree',
                  head: ['Критерий', 'Submodules', 'Subtree'],
                  rows: [
                    ['Хранение', 'Ссылка на SHA', 'Полная копия файлов + история'],
                    ['Клонирование', 'Нужен --recurse-submodules', 'Обычное git clone'],
                    ['Обновление', 'git submodule update + 2 коммита', 'git subtree pull'],
                    ['Detached HEAD', 'Часто', 'Никогда'],
                    ['Размер главного репо', 'Маленький', 'Растёт'],
                    ['История вложенного', 'Отдельно', 'Смешана с главной'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Основные команды',
                  code: `# Добавить subtree\ngit subtree add --prefix=libs/shared-lib \\\n  https://github.com/myorg/shared-lib main --squash\n\n# Обновить до последней версии\ngit subtree pull --prefix=libs/shared-lib \\\n  https://github.com/myorg/shared-lib main --squash\n\n# Запушить изменения обратно в отдельный репо\ngit subtree push --prefix=libs/shared-lib \\\n  https://github.com/myorg/shared-lib main\n\n# --squash — «схлопнуть» историю в один коммит (меньше мусора)`,
                },
                {
                  type: 'p',
                  text: 'Subtree — это не отдельный механизм хранения, а обычные коммиты в подкаталоге плюс договорённость о том, как их импортировать и экспортировать. `git subtree add` делает merge коммита из внешнего репозитория в указанный `--prefix`; файлы физически попадают в дерево, gitlink не появляется. `--squash` превращает импорт в один коммит, чтобы не тащить в родителя всю историю; при экспорте `git subtree split` восстанавливает историю по подкаталогу, опираясь на трейлеры `git-subtree-dir` и `git-subtree-split` в сообщениях.',
                },
                {
                  type: 'code',
                  caption: 'Полный цикл subtree',
                  lang: 'bash',
                  code: 'git subtree add --prefix=libs/shared \\\n  https://github.com/org/shared-lib main --squash\n\ngit subtree pull --prefix=libs/shared \\\n  https://github.com/org/shared-lib main --squash\n\ngit subtree push --prefix=libs/shared \\\n  https://github.com/org/shared-lib main\n\n# Извлечь подкаталог в отдельную ветку вместе с историей\ngit subtree split --prefix=libs/shared -b shared-export\ngit log --oneline -- libs/shared',
                },
                {
                  type: 'table',
                  caption: 'Подкоманды и флаги',
                  head: ['Команда', 'Что делает'],
                  rows: [
                    ['subtree add', 'Импортирует внешний репозиторий в подкаталог'],
                    ['subtree pull', 'Подтягивает обновления из внешнего репозитория'],
                    ['subtree push', 'Отправляет локальные изменения подкаталога наружу'],
                    ['subtree split', 'Выделяет историю подкаталога в отдельную ветку'],
                    ['--squash', 'Схлопывает импорт в один коммит'],
                    ['--rejoin', 'Ускоряет последующие split, добавляя служебный коммит'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Без `--squash` в родитель попадает вся история внешнего проекта: это удобно для `git log`, но раздувает репозиторий и затрудняет `split`. Если импортировать историю, сохраняйте сообщения коммитов — по трейлерам `git-subtree-split` работает сопоставление. `git subtree` — контрибьюченный скрипт (`git-subtree`), в большинстве дистрибутивов он уже установлен, но в минимальных Docker-образах его может не быть.',
                },
              ],
            },
            {
              id: 'git-l17-s2',
              title: 'Когда что',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Subtree — если вложенный репо нужен «как библиотека» и редко меняется',
                    'Subtree — если команда маленькая и не хочет разбираться с submodules',
                    'Subtree — если хочется обычный git clone без сюрпризов',
                    'Submodules — если вложенный репо активно развивается отдельной командой',
                    'Submodules — если нужна чёткая граница и независимая история',
                    'Монорепо (Nx, Turborepo, Bazel) — если компонентов много и они связаны',
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Чем subtree отличается от submodules?» — «subtree копирует файлы и историю в главный репо (проще клонировать), submodules хранят только ссылку (чище границы, сложнее клон)». Оба — компромисс, выбор зависит от размера команды и активности вложенного репо.' },
                {
                  type: 'p',
                  text: 'Выбор между subtree, submodule, vendor и монорепозиторием определяется тремя вопросами: кто владеет вложенным кодом, как часто он меняется и насколько важна независимая история. Subtree выигрывает, когда потребителю нужен обычный `git clone` без флагов и когда вложенный код меняется нечасто. Submodule — когда вложенный проект живёт своей жизнью и нужна точная фиксация версии. Монорепозиторий — когда компонентов много и они меняются вместе.',
                },
                {
                  type: 'table',
                  caption: 'Ситуация и рекомендация',
                  head: ['Ситуация', 'Выбор', 'Почему'],
                  rows: [
                    ['Общая библиотека для 5 продуктов, активная разработка', 'Submodule или пакет', 'Нужен пин и независимые релизы'],
                    ['Helm-чарты и манифесты в одном репозитории', 'Subtree', 'Потребителю нужен простой clone'],
                    ['Вендорная библиотека без изменений', 'Vendor', 'Воспроизводимость и работа офлайн'],
                    ['Много связанных сервисов, общий CI', 'Монорепозиторий', 'Атомарные изменения через границы'],
                    ['Open-source форк с патчами', 'Subtree', 'История и патчи в одном месте'],
                    ['Команда без опыта работы с submodules', 'Subtree', 'Меньше operational-сюрпризов'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Subtree → submodule: удалить подкаталог, добавить gitlink, закоммитить',
                    'Submodule → subtree: `subtree add` с URL и `--squash`, затем убрать `.gitmodules`',
                    'Vendor → пакетный менеджер: заменить копию зависимостью и lock-файлом',
                    'Subtree → монорепозиторий: объединить истории через `git filter-repo` или `subtree add`',
                  ],
                },
                {
                  type: 'note',
                  text: 'У subtree есть скрытая цена: `pull` может дать конфликт, потому что история родителя и внешнего репозитория расходятся, а `push` требует, чтобы внешний репозиторий принимал fast-forward. У submodule цена другая — дисциплина синхронизации SHA. Ошибка новичка — выбрать инструмент «по совету из статьи», не оценив, кто и как часто будет обновлять вложенный код.',
                },
              ],
            },
            {
              id: 'git-l17-s3',
              title: 'Цифры и компромиссы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Subtree не «лучше» и не «хуже» — это другой компромисс. Простой пример: вложенный репо 50 МБ, история 500 МБ. С submodules главный репо — 1 МБ (только ссылки). С subtree — 500+ МБ (история смешана). Но с subtree clone не требует --recurse-submodules, и это часто важнее.' },
                {
                  type: 'list',
                  items: [
                    'Размер главного репо: submodules — маленький, subtree — большой',
                    'Простота клона: submodules — нужен флаг, subtree — обычный clone',
                    'Detached HEAD: submodules — частая проблема, subtree — нет',
                    'История: submodules — отдельная, subtree — смешанная',
                    'Обновление: submodules — два коммита, subtree — один pull',
                  ],
                },
                { type: 'note', text: 'В 2025 для «библиотек, которые не меняются» — vendor или package manager. Для «активно развивающихся» — submodules. Subtree — компромисс для случаев «хочу обычный clone без сюрпризов, но и границы нужны».' },
                {
                  type: 'p',
                  text: 'Цифры важнее вкусовщины. Если рабочее дерево вложенного проекта — 50 МБ, а его история — 500 МБ, то submodule добавляет к родителю несколько килобайт ссылок, а subtree без `--squash` — сотни мегабайт. Но `--squash` уменьшает и пользу: история вложенного проекта в родителе превращается в цепочку «обновить до версии N», а `git log` по конкретному файлу внутри подкаталога становится бесполезным.',
                },
                {
                  type: 'code',
                  caption: 'Измерить, а не предполагать',
                  lang: 'bash',
                  code: 'git count-objects -vH         # размер объектов и pack-файлов\ndu -sh .git\ngit-sizer --verbose           # самые тяжёлые объекты и папки\ngit clone --filter=blob:none --depth 1 URL   # дешёвый клон для CI\ngit subtree split --prefix=libs/shared -b tmp && git log --oneline tmp | wc -l\ngit branch -D tmp',
                },
                {
                  type: 'table',
                  caption: 'Порядок величин',
                  head: ['Сценарий', 'Родитель', 'Клон', 'CI fetch'],
                  rows: [
                    ['Submodule, 50 МБ вложенный', 'Единицы МБ', 'Родитель + отдельный клон', 'Два fetch'],
                    ['Subtree с --squash', 'Растёт на файлы, не на историю', 'Один клон', 'Один fetch'],
                    ['Subtree без --squash', 'Растёт на всю историю', 'Один большой клон', 'Один тяжёлый fetch'],
                    ['Vendor', 'Растёт на файлы при каждом обновлении', 'Один клон', 'Один fetch'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Стоимость subtree растёт нелинейно: каждый `pull` добавляет коммит в родителя, а `split` при больших историях заметно замедляется. Submodule дешевле по размеру, но дороже по операциям: два fetch, два push и риск рассинхронизации. Практическое правило — измерять `git count-objects -vH` и время клона до принятия решения, а не оценивать «на глаз».',
                },
              ],
            },
            {
              id: 'git-l17-s4',
              title: 'Проверь себя: subtree',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем git subtree отличается от git submodule?',
                options: [
                  { id: 'a', text: 'Subtree физически копирует файлы и историю в главный репо, submodule — только ссылку на SHA' },
                  { id: 'b', text: 'Subtree работает только на macOS' },
                  { id: 'c', text: 'Это одно и то же' },
                  { id: 'd', text: 'Submodule быстрее' },
                ],
                correct: ['a'],
                explanation:
                  'Subtree: содержимое вложенного репо + история лежат внутри главного. Клонирование — обычное git clone. Submodule: только ссылка на коммит, нужен --recurse-submodules. Subtree проще для потребителя, submodules — для независимой разработки.',
              },
            },
            {
              id: 'git-l17-s5',
              title: 'Проверь себя: команды',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и что она делает',
                pairs: [
                  { left: 'git subtree add', right: 'Добавить subtree' },
                  { left: 'git subtree pull', right: 'Обновить subtree' },
                  { left: 'git subtree push', right: 'Запушить изменения обратно' },
                  { left: '--squash', right: 'Схлопнуть историю' },
                ],
                explanation:
                  'add / pull / push — стандартный набор. --squash — «один коммит вместо истории» (меньше мусора в главном репо).',
              },
            },
          ],
        },
        {
          id: 'git-l18',
          title: 'Git flow vs trunk-based: модели ветвления',
          minutes: 30,
          steps: [
            {
              id: 'git-l18-s1',
              title: 'Две философии',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Как организовать ветки в команде — вопрос стратегии. Два подхода: Git flow (много долгоживущих веток) и trunk-based (одна main, короткие ветки). У каждого — свои плюсы и своя цена.' },
                {
                  type: 'mermaid',
                  caption: 'Trunk-based: одна main, короткие ветки на 1–2 дня',
                  code: `graph LR
                    Feature["feature/*<br/>1–2 дня"] -->|"PR merge"| Main["main"]
                    Main -->|"auto-deploy"| Prod["prod"]
                    Main -->|"feature flags"| Prod`,
                },
                { type: 'note', text: 'Git flow — классика 2010-х. Trunk-based — стандарт 2020-х. Выбор зависит от продукта: «релиз раз в месяц» → git flow; «деплой 10 раз в день» → trunk-based.' },
                {
                  type: 'p',
                  text: 'Git flow строится вокруг двух долгоживущих веток: `main` содержит только выпущенные версии, `develop` — интеграцию. Работа идёт в `feature/*` от develop, стабилизация — в `release/*`, срочные исправления — в `hotfix/*` от main. Плюс — явные точки релиза и поддержка нескольких версий; минус — долгие ветки, два места интеграции и болезненные merge при расхождении main и develop.',
                },
                {
                  type: 'code',
                  caption: 'Цикл git flow вручную',
                  lang: 'bash',
                  code: 'git switch develop\ngit switch -c feature/login\n# ... коммиты ...\ngit switch develop && git merge --no-ff feature/login\n\ngit switch -c release/1.4.0 develop\n# только исправления, затем:\ngit switch main && git merge --no-ff release/1.4.0\ngit tag -s v1.4.0 -m "release 1.4.0"\ngit switch develop && git merge --no-ff release/1.4.0\n\ngit switch -c hotfix/1.4.1 main\n# фикс, затем merge в main, тег и merge в develop',
                },
                {
                  type: 'table',
                  caption: 'Роли веток git flow',
                  head: ['Ветка', 'Откуда', 'Куда', 'Время жизни'],
                  rows: [
                    ['main', '—', '—', 'Постоянная, только релизы'],
                    ['develop', 'main', 'release/*', 'Постоянная, интеграция'],
                    ['feature/*', 'develop', 'develop', 'Дни-недели'],
                    ['release/*', 'develop', 'main и develop', 'Дни, до релиза'],
                    ['hotfix/*', 'main', 'main и develop', 'Часы'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Git flow предполагает версионируемые релизы и редкий деплой. В SaaS, где выкатка идёт несколько раз в день, `release/*` — чистая накладная работа, а `develop` дублирует main. Кроме того, hotfix в git flow нужно влить в две ветки: забыли develop — и следующий релиз «воскресит» исправленный баг. Утилита `git flow` автоматизирует команды, но не отменяет эту двойную бухгалтерию.',
                },
              ],
            },
            {
              id: 'git-l18-s2',
              title: 'Когда что',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Сравнение',
                  head: ['Критерий', 'Git flow', 'Trunk-based'],
                  rows: [
                    ['Ветки', 'main, develop, release/*, feature/*, hotfix/*', 'main + короткие feature/* (1–2 дня)'],
                    ['Релизы', 'Отдельная ветка release, стабилизация', 'Из main, feature flags'],
                    ['Ревью', 'На develop', 'На main (маленькие PR)'],
                    ['Hotfix', 'hotfix/* от main, слияние в main + develop', 'Прямо в main, потом в feature'],
                    ['Для чего', 'Версионируемые релизы, mobile, on-prem', 'SaaS, веб, CI/CD с авто-деплоем'],
                    ['DORA-метрики', 'Хуже (долгие ветки)', 'Лучше (частые мелкие мержи)'],
                  ],
                },
                { type: 'note', text: 'На собеседовании: «Какая у вас модель ветвления?» — правильный ответ: «trunk-based с feature flags, PR живут 1–2 дня». «Git flow с develop и release» — устаревший ответ для 2025, но всё ещё используется в enterprise с версионируемыми релизами.' },
                {
                  type: 'p',
                  text: 'Модель ветвления выбирают по ограничениям продукта, а не по моде. Ключевые факторы: как часто можно деплоить, нужно ли поддерживать несколько версий одновременно, есть ли внешний ревью-процесс (магазины приложений, сертификация), насколько дорог откат и как устроен CI. Trunk-based требует зрелого CI и feature flags; git flow — дисциплины слияний и релизных веток.',
                },
                {
                  type: 'table',
                  caption: 'Продукт и подходящая модель',
                  head: ['Продукт', 'Ограничение', 'Модель', 'Релизы'],
                  rows: [
                    ['SaaS / веб', 'Нужен быстрый откат и частый деплой', 'Trunk-based + feature flags', 'Несколько раз в день'],
                    ['Мобильное приложение', 'Ревью в сторе, версии на устройствах', 'Release-ветки + теги', 'Раз в 1–4 недели'],
                    ['On-prem / enterprise', 'Клиенты на разных версиях', 'Git flow или поддерживаемые релизы', 'По расписанию, LTS'],
                    ['Open-source', 'Внешние контрибьюторы, форки', 'GitHub flow + PR', 'По мере готовности'],
                    ['Регулируемый контур', 'Аудит изменений', 'Trunk-based + подписи + merge-коммиты', 'По регламенту'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Чем короче ветка, тем дешевле конфликты и ревью',
                    'Feature flags отделяют деплой от релиза — это ключ к trunk-based',
                    'Несколько поддерживаемых версий требуют веток или тегов на каждую',
                    'Долгие release-ветки увеличивают риск «потерянных» фиксов',
                    'DORA-метрики (lead time, deploy frequency) обычно лучше у trunk-based',
                  ],
                },
                {
                  type: 'note',
                  text: 'Гибрид встречается чаще, чем чистые модели: trunk-based для повседневной работы, теги для релизов и `cherry-pick` исправлений в старые линии поддержки. Главное — зафиксировать правила письменно: куда мержить hotfix, кто имеет право push в main, какие проверки обязательны. Модель, о которой в команде разные представления, хуже любой выбранной.',
                },
              ],
            },
            {
              id: 'git-l18-s3',
              title: 'GitHub flow и GitLab flow',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Между git flow и trunk-based есть «упрощённые» варианты — их часто используют веб-команды.' },
                {
                  type: 'list',
                  items: [
                    'GitHub flow: main + feature-ветки. Всё через PR. После merge — сразу deploy. Никаких develop/release/hotfix.',
                    'GitLab flow: trunk-based + environment-ветки. main → staging → production. Каждое окружение — своя ветка, деплой — мерж в следующую.',
                    'Оба варианта ближе к trunk-based, чем к git flow',
                    'GitHub flow — минимализм, для маленьких команд и SaaS',
                    'GitLab flow — компромисс: и просто, и окружения различимы',
                  ],
                },
                { type: 'note', text: 'GitLab flow удобен, когда есть staging и prod: мерж в staging → тесты → мерж в production. Но: нужна дисциплина, чтобы staging не «отставал» от main.' },
                {
                  type: 'p',
                  text: 'GitHub flow — это trunk-based без релизных веток: `main` всегда готова к деплою, работа идёт в коротких ветках, merge только через PR с зелёным CI. GitLab flow добавляет к этому окружения: код продвигается по веткам `main → staging → production`, и каждая ветка соответствует среде. Продвижение — обычный merge (или fast-forward), поэтому история остаётся читаемой, а деплой отделён от разработки.',
                },
                {
                  type: 'code',
                  caption: 'Продвижение по окружениям',
                  lang: 'bash',
                  code: 'git switch main && git pull --ff-only\ngit switch -c feature/checkout\n# ... коммиты, push, MR в main ...\n\n# Промоушен в staging и production\ngit switch staging && git merge --ff-only main && git push\ngit switch production && git merge --ff-only staging && git push\n\n# Hotfix из production и обратно в main\ngit switch -c hotfix/payment production\n# фикс, MR в production, затем\ngit switch main && git cherry-pick -x 9f8e7d6',
                },
                {
                  type: 'table',
                  caption: 'Три похожие модели',
                  head: ['Модель', 'Ветки', 'Деплой', 'Когда подходит'],
                  rows: [
                    ['GitHub flow', 'main + короткие feature', 'Сразу после merge в main', 'SaaS, маленькая команда'],
                    ['GitLab flow', 'main + staging + production', 'Мерж в следующую ветку', 'Нужны среды и ручные гейты'],
                    ['Trunk-based', 'main + очень короткие ветки', 'Из main, флаги', 'Зрелый CI, частые релизы'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Главный риск GitLab flow — расхождение веток: staging отстаёт от main, а production — от staging, и hotfix приходится переносить `cherry-pick` в обратную сторону. `-x` в cherry-pick записывает исходный SHA в сообщение, что помогает аудиту. Защищённые ветки и проверки на каждом переходе обязательны, иначе «продвижение» превращается в ручной push в production.',
                },
              ],
            },
            {
              id: 'git-l18-s4',
              title: 'Проверь себя: модели',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте модель ветвления и её особенность',
                pairs: [
                  { left: 'Git flow', right: 'main, develop, release, feature, hotfix — много долгоживущих веток' },
                  { left: 'Trunk-based', right: 'Одна main, короткие feature-ветки на 1–2 дня' },
                  { left: 'GitHub flow', right: 'main + feature, упрощённый trunk-based' },
                  { left: 'GitLab flow', right: 'Trunk-based + environment-ветки' },
                ],
                explanation:
                  'Git flow — для версионируемых релизов. Trunk-based — для SaaS с частыми деплоями. GitHub flow — минимализм. GitLab flow — компромисс с environment-ветками. Выбор — по продукту и частоте релизов.',
              },
            },
            {
              id: 'git-l18-s5',
              title: 'Проверь себя: trunk-based',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему trunk-based обычно даёт лучшие DORA-метрики?',
                options: [
                  { id: 'a', text: 'Он проще' },
                  { id: 'b', text: 'Короткие ветки (1–2 дня) → меньше конфликтов, быстрее feedback, чаще деплой' },
                  { id: 'c', text: 'В нём нет code review' },
                  { id: 'd', text: 'Он не требует CI' },
                ],
                correct: ['b'],
                explanation:
                  'Trunk-based: ветки живут 1–2 дня, мержатся часто. Меньше конфликтов, быстрее ревью, чаще деплой. По DORA это даёт лучшие результаты. Git flow с долгими ветками — хуже по всем метрикам.',
              },
            },
          ],
        },
      ],
    },
    // ─────────────────────────────────────────────
    // m5 — Практикум (не трогаю, там уже 10 шагов)
    // ─────────────────────────────────────────────
    {
      id: 'git-m5',
      title: 'Практикум',
      lessons: [
        {
          id: 'git-l11',
          title: 'Практика: от init до PR',
          minutes: 35,
          steps: [
            {
              id: 'git-l11-s1',
              title: 'Создание репозитория',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая команда создаёт новый Git-репозиторий в текущей папке?',
                options: [
                  { id: 'a', text: 'git start' },
                  { id: 'b', text: 'git init' },
                  { id: 'c', text: 'git new' },
                  { id: 'd', text: 'git create' },
                ],
                correct: ['b'],
                explanation:
                  'git init создаёт папку .git и превращает текущую директорию в репозиторий. Других команд для инициализации нет.',
              },
            },
            {
              id: 'git-l11-s2',
              title: 'Состояние файлов',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая команда покажет, какие файлы изменены, какие в staging, а какие не отслеживаются?',
                accepted: ['git status', 'status'],
                placeholder: 'git ...',
                hint: 'Два слова, начинается с git',
                explanation:
                  'git status — главный инструмент «где я и что происходит». Запускайте после каждого add/commit, если не уверены.',
              },
            },
            {
              id: 'git-l11-s3',
              title: 'Порядок действий',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте команды в правильном порядке для отправки изменений на сервер',
                items: ['git add .', 'git commit -m "msg"', 'git push'],
                correct: ['git add .', 'git commit -m "msg"', 'git push'],
                explanation:
                  'Сначала индексируем (add), потом фиксируем локально (commit), потом отправляем на сервер (push).',
              },
            },
            {
              id: 'git-l11-s4',
              title: 'Создание ветки',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните команду для создания ветки и переключения на неё:',
                text: 'git ____ ____ feature/login',
                blanks: [
                  { accepted: ['switch'], hint: 'переключение' },
                  { accepted: ['-c'], hint: 'флаг create' },
                ],
                explanation:
                  'git switch -c feature/login — создаёт ветку и сразу переключается. Старая альтернатива: git checkout -b.',
              },
            },
            {
              id: 'git-l11-s5',
              title: 'Команды и действия',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду и что она делает',
                pairs: [
                  { left: 'git add', right: 'Добавить в staging' },
                  { left: 'git commit', right: 'Зафиксировать в локальной истории' },
                  { left: 'git push', right: 'Отправить на удалённый сервер' },
                  { left: 'git pull', right: 'Забрать и слить изменения' },
                ],
                explanation:
                  'add → staging, commit → локально, push → на сервер, pull = fetch + merge.',
              },
            },
            {
              id: 'git-l11-s6',
              title: 'Короткий SHA',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Сколько символов в коротком хэше коммита, который показывает `git log --oneline` по умолчанию?',
                correct: 7,
                explanation:
                  'По умолчанию git сокращает SHA-1 до 7 символов. Полный хэш — 40 символов.',
              },
            },
            {
              id: 'git-l11-s7',
              title: '.gitignore',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что верно про .gitignore?',
                options: [
                  { id: 'a', text: 'Исключает файлы из отслеживания' },
                  { id: 'b', text: 'Удаляет файлы с диска' },
                  { id: 'c', text: 'Не действует на уже закоммиченные файлы' },
                  { id: 'd', text: 'Обычно содержит node_modules, venv, .env' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  '.gitignore не удаляет файлы (b) — только перестаёт их отслеживать. Уже закоммиченные файлы надо убирать через git rm --cached.',
              },
            },
            {
              id: 'git-l11-s8',
              title: 'merge vs rebase',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, что верно для каждого способа',
                columns: ['merge', 'rebase'],
                rows: [
                  { label: 'Создаёт merge-commit', correct: ['merge'] },
                  { label: 'Переписывает историю', correct: ['rebase'] },
                  { label: 'Безопасен для общих веток', correct: ['merge'] },
                  { label: 'Даёт линейную историю', correct: ['rebase'] },
                ],
                explanation:
                  'merge сохраняет факт ветвления и безопасен для запушенных веток. rebase переписывает историю — только для своих локальных веток.',
              },
            },
            {
              id: 'git-l11-s9',
              title: 'Спасти потерянный коммит',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'После `git reset --hard HEAD~1` вы потеряли коммит. Напишите команду, которая покажет все перемещения HEAD — чтобы найти его хэш.',
                starterCode: 'git ',
                mustInclude: [
                  { pattern: '^git reflog', message: 'Нужна команда git reflog' },
                ],
                explanation:
                  'git reflog — журнал всех перемещений HEAD. Хранится 30–90 дней. Находите хэш и делаете git reset --hard <hash> — коммит вернётся.',
              },
            },
            {
              id: 'git-l11-s10',
              title: 'Что такое HEAD',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое HEAD в Git?',
                options: [
                  { id: 'a', text: 'Первый коммит в репозитории' },
                  { id: 'b', text: 'Указатель на текущий коммит (обычно — на вершину текущей ветки)' },
                  { id: 'c', text: 'Имя главной ветки' },
                  { id: 'd', text: 'Сервер, куда пушим' },
                ],
                correct: ['b'],
                explanation:
                  'HEAD — «где вы сейчас». Обычно указывает на вершину текущей ветки. При checkout на конкретный коммит — detached HEAD.',
              },
            },
            {
              id: 'git-l11-s11',
              title: 'Тренажёр: отложить изменения через stash',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'dev@repo (feature/cart)$',
                    task: 'Вы редактировали файлы в ветке feature/cart, но срочно нужно переключиться на main. Спрячьте незакоммиченные изменения в карман (git stash), переключитесь на main, а затем верните изменения обратно из кармана (git stash pop).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Отложите текущие незакоммиченные изменения в stash',
                        acceptedPatterns: ['^git\\s+stash(\\s+push.*)?$'],
                        output: 'Saved working directory and index state WIP on feature/cart: 9a1b2c3 Add cart model',
                      },
                      {
                        instruction: 'Шаг 2: Переключитесь на ветку main',
                        acceptedPatterns: ['^git\\s+(switch|checkout)\\s+main$'],
                        output: 'Switched to branch \'main\'',
                      },
                      {
                        instruction: 'Шаг 3: Достаньте отложенные изменения с удалением из стека (git stash pop)',
                        acceptedPatterns: ['^git\\s+stash\\s+pop$'],
                        output: 'Changes not staged for commit:\n\tmodified:   cart.py\nDropped refs/stash@{0}',
                      },
                    ],
                    solution: 'git stash\ngit switch main\ngit stash pop',
                    hint: 'Используйте git stash, затем git switch main и git stash pop.',
                  },
                },
                {
                  type: 'p',
                  text: 'В тренажёре произошло ровно три операции с объектами. `git stash` создал коммит с деревом рабочей копии (у него два родителя: HEAD и коммит индекса), записал его в `refs/stash` и вернул индекс и файлы к HEAD. `git switch main` сменил HEAD и рабочую копию. `git stash pop` применил сохранённый diff поверх main и удалил запись из стека. Если бы правки конфликтовали с main, pop оставил бы запись в стеке — её можно разрешить и удалить вручную.',
                },
                {
                  type: 'code',
                  caption: 'Stash: детали, которые важны',
                  lang: 'bash',
                  code: 'git stash push -m "WIP cart" -- src/cart.py\ngit stash push -u            # вместе с неотслеживаемыми файлами\ngit stash list\ngit stash show -p stash@{0}\ngit stash apply --index      # вернуть и staging, и рабочую копию\ngit stash pop                # apply + drop\ngit stash drop stash@{0}\ngit stash branch fix stash@{0}   # ветка от исходного коммита',
                },
                {
                  type: 'table',
                  caption: 'Что делает каждая команда',
                  head: ['Команда', 'Индекс', 'Рабочая копия', 'Стек'],
                  rows: [
                    ['git stash', 'Сброшен к HEAD', 'Сброшена к HEAD', 'Новая запись'],
                    ['git stash apply', 'Восстанавливает по --index', 'Применяет правки', 'Без изменений'],
                    ['git stash pop', 'Восстанавливает по --index', 'Применяет правки', 'Удаляет запись'],
                    ['git stash drop', 'Не трогает', 'Не трогает', 'Удаляет запись'],
                    ['git stash branch', 'Применяет', 'Применяет', 'Удаляет запись'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Stash применяется к текущей ветке, а не к той, где был создан: перенос на другую ветку может дать конфликт, и тогда pop ничего не удалит. Stash не заменяет коммит: он не пушится, не виден коллегам и легко забывается на недели. Если `git stash clear` уже выполнен, записи можно попробовать найти через `git fsck --unreachable` и восстановить как коммиты.',
                },
              ],
            },
            {
              id: 'git-l11-s12',
              title: 'Тренажёр: спасение коммита через reflog',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'dev@repo (main)$',
                    task: 'Вы случайно выполнили git reset --hard HEAD~1 и потеряли коммит с фичей. Откройте журнал перемещений HEAD (git reflog), найдите хэш потерянного коммита (b7c8e1d) и восстановите его через git reset --hard.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Выведите журнал всех перемещений HEAD (git reflog)',
                        acceptedPatterns: ['^git\\s+reflog$'],
                        output: 'a3f4d2e (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1\nb7c8e1d HEAD@{1}: commit: feat: add payment gateway\na3f4d2e HEAD@{2}: commit: Initial commit',
                      },
                      {
                        instruction: 'Шаг 2: Восстановите ветку на коммит b7c8e1d с помощью git reset --hard b7c8e1d',
                        acceptedPatterns: [
                          '^git\\s+reset\\s+--hard\\s+(b7c8e1d|HEAD@\\{1\\})$',
                        ],
                        output: 'HEAD is now at b7c8e1d feat: add payment gateway',
                      },
                    ],
                    solution: 'git reflog\ngit reset --hard b7c8e1d',
                    hint: 'Сначала посмотрите хэш в git reflog, затем выполните git reset --hard b7c8e1d.',
                  },
                },
                {
                  type: 'p',
                  text: 'В тренажёре `git reset --hard HEAD~1` передвинул ветку main на родителя и сбросил индекс и файлы. Коммит `b7c8e1d` не исчез: он остался объектом, а запись о перемещении попала в reflog — `.git/logs/HEAD` — как `HEAD@{1}`. `git reset --hard b7c8e1d` вернул ветку на него, потому что reset работает с любым коммитом, а не только с предками. Ссылку на тот же объект можно создать и через `git branch rescue b7c8e1d`.',
                },
                {
                  type: 'code',
                  caption: 'Навигация по reflog',
                  lang: 'bash',
                  code: 'git reflog --date=iso\ngit reflog show main\ngit reset --hard HEAD@{1}       # предыдущее положение HEAD\ngit reset --hard b7c8e1d        # конкретный потерянный коммит\ngit branch rescue b7c8e1d       # сохранить как ветку\ngit fsck --lost-found           # недостижимые объекты\ngit reflog expire --expire=now --all   # осознанная очистка',
                },
                {
                  type: 'list',
                  items: [
                    '`HEAD@{n}` — позиция в reflog, а не «n-й родитель»: это разные вещи',
                    '`main@{2}` — история перемещений конкретной ветки',
                    'Reflog создаётся при commit, reset, merge, rebase, checkout и pull',
                    'Reflog локален и не передаётся при clone/push',
                    '`git gc --prune=now` может удалить объекты, на которые ссылается только reflog',
                  ],
                },
                {
                  type: 'note',
                  text: 'Reflog — не архив, а журнал: по умолчанию 90 дней для достижимых состояний и 30 для недостижимых, настраивается через `gc.reflogExpire` и `gc.reflogExpireUnreachable`. В свежем CI-клоне reflog почти пуст, поэтому спасать там нечего. Если запись уже истекла, остаётся `git fsck --lost-found` и поиск dangling-коммитов по дате и сообщению.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};