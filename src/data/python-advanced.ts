import type { Course } from './types';

export const pythonAdvancedCourse: Course = {
  slug: 'python-advanced',
  title: 'Python: продвинуто',
  subtitle: 'ООП, декораторы, генераторы, async, типизация и многопоточность',
  description:
    'Курс для тех, кто уже уверенно пишет на Python и хочет перейти на следующий уровень. Разберём ООП (классы, наследование, dataclass, магические методы, Page Object), декораторы (functools.wraps, декораторы с параметрами, pytest-маркеры), генераторы, async/await (event loop, gather, TaskGroup, httpx, pytest-asyncio), типизацию (Type hints, mypy, pyright, pre-commit), виртуальные окружения (venv, uv), многопоточность (GIL, threading, ThreadPoolExecutor, Lock, multiprocessing) и параллельный запуск тестов (pytest-xdist, Playwright). Практикум — комплексный экзамен.',
  level: 'Средний',
  tags: ['Python', 'ООП', 'Async', 'Типизация'],
  accent: '#3776ab',
  icon: 'python-advanced',
  outcomes: [
    'Проектировать классы: наследование, композиция, dataclass, магические методы',
    'Писать декораторы с параметрами и использовать functools.wraps',
    'Создавать генераторы и понимать, когда они экономят память',
    'Писать асинхронный код: async/await, gather, TaskGroup, Semaphore',
    'Использовать type hints и статическую проверку (mypy, pyright)',
    'Изолировать зависимости через venv и uv',
    'Понимать GIL и выбирать threading vs multiprocessing под задачу',
    'Запускать тесты параллельно через pytest-xdist и Playwright',
  ],
  requirements: [
    'Пройден курс «Python: основы» (или уверенный опыт)',
    'Понимание функций, классов на базовом уровне',
    'Установленный Python 3.10+ и pip',
  ],
  modules: [
    // ─────────────────────────────────────────────
    // m1 — ООП (было py-m5)
    // ─────────────────────────────────────────────
    {
      id: 'py-a-m1',
      title: 'ООП: классы и объекты',
      lessons: [
        {
          id: 'py-l15',
          title: 'Классы и экземпляры',
          minutes: 25,
          steps: [
            {
              id: 'py-l15-s1',
              title: 'Первый класс',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Класс — это шаблон, экземпляр (объект) — конкретная «вещь» по этому шаблону. В автотестах классы нужны постоянно: Page Object, клиент API, фикстуры, тестовые данные. Без ООП код тестов превращается в 500-строчный файл с функциями.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Класс Cart и его экземпляры',
                  code: 'class Cart:\n    def __init__(self):\n        self.items = []      # атрибут экземпляра\n        self.total = 0\n\n    def add(self, name, price, qty=1):\n        self.items.append({"name": name, "price": price, "qty": qty})\n        self.total += price * qty\n\n    def clear(self):\n        self.items = []\n        self.total = 0\n\n# Экземпляры — независимы друг от друга\ncart1 = Cart()\ncart2 = Cart()\n\ncart1.add("яблоко", 100, 2)\nprint(cart1.total)    # 200\nprint(cart2.total)    # 0 — у cart2 свой total',
                },
                {
                  type: 'list',
                  items: [
                    'class Cart: — объявление класса',
                    '__init__(self) — конструктор, вызывается при Cart()',
                    'self — ссылка на текущий экземпляр; без него методы не видят атрибуты',
                    'self.items, self.total — атрибуты экземпляра, у каждого объекта свои',
                    'cart1 и cart2 независимы: изменили один — второй не затронут',
                  ],
                },
                {
                  type: 'note',
                  text: 'Забыть self в параметрах — классическая ошибка новичка: def add(name, price) вместо def add(self, name, price). Python вызовет метод с self, а параметров не хватит → TypeError. Запомните: self — всегда первый параметр метода экземпляра.',
                },
                {
                  type: 'p',
                  text: 'Инструкция `class` — исполняемый код, а не декларация. Python выполняет тело класса в отдельном пространстве имён, складывает результат в словарь и передаёт его метаклассу `type`, который создаёт объект-класс. Поэтому класс — полноправный объект: у него есть `id`, тип `type`, атрибуты и собственный `__dict__`. Экземпляр же хранит только данные, а методы и константы берёт из класса.',
                },
                {
                  type: 'code',
                  caption: 'Класс как объект и экземпляр как набор данных',
                  lang: 'python',
                  code: 'class Cart:\n    """Корзина."""\n    currency = \'RUB\'\n\n    def __init__(self, owner):\n        self.owner = owner\n        self.items = []\n\n    def add(self, name):\n        self.items.append(name)\n        return self\n\nc = Cart(\'Анна\')\n\nprint(type(Cart))            # <class \'type\'> — класс это объект\nprint(type(c))               # <class \'__main__.Cart\'>\nprint(Cart.__dict__.keys())  # dict_keys([... \'currency\', \'__init__\', \'add\' ...])\nprint(c.__dict__)            # {\'owner\': \'Анна\', \'items\': []}\n\n# Метод — функция, которая живёт в классе\nprint(Cart.add)              # <function Cart.add at 0x...>\nprint(c.add)                 # <bound method Cart.add of ...>\nprint(c.add.__self__ is c)   # True — метод «приклеен» к экземпляру',
                },
                {
                  type: 'p',
                  text: '`c.add` — это не «ссылка на функцию», а новый объект bound method: он хранит `__func__` (исходную функцию) и `__self__` (экземпляр). При каждом обращении он создаётся заново, поэтому `c.add == c.add` даёт `False`. Класс можно передать аргументом, положить в словарь, создать на лету через `type(\'Cart\', (), {...})` — на этом построены ORM, фабрики и реестры плагинов.',
                },
                {
                  type: 'table',
                  head: ['Вопрос', 'Класс Cart', 'Экземпляр c'],
                  rows: [
                    ['Где хранятся методы', 'в Cart.__dict__', 'не хранятся, ищутся в классе'],
                    ['Где хранятся данные', 'атрибуты класса (currency)', 'в c.__dict__ (owner, items)'],
                    ['Что вернёт type()', 'type (метакласс)', 'Cart'],
                    ['Когда создаётся', 'при выполнении class', 'при вызове Cart(...)'],
                    ['Область видимости', 'одна на программу', 'своя у каждого объекта'],
                  ],
                },
              ],
            },
            {
              id: 'py-l15-s2',
              title: 'Атрибуты класса vs экземпляра',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Опасность изменяемого атрибута класса',
                  code: 'class Cart:\n    items = []         # ← атрибут КЛАССА (общий для всех!)\n\n    def add(self, item):\n        self.items.append(item)   # ← меняет ОБЩИЙ список\n\nc1 = Cart()\nc2 = Cart()\n\nc1.add("яблоко")\nprint(c1.items)   # ["яблоко"]\nprint(c2.items)   # ["яблоко"] — сюрприз! Не пустой\n\n# ПРАВИЛЬНО:\nclass Cart:\n    def __init__(self):\n        self.items = []   # ← у каждого свой',
                },
                {
                  type: 'p',
                  text: 'Это та же ловушка, что `def f(lst=[])` из урока про функции. Изменяемые значения на уровне класса разделяются между всеми экземплярами. Правило: изменяемые (list, dict, set) — всегда в __init__, никогда в теле класса.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Когда атрибут класса уместен',
                  code: 'class User:\n    # Константы — неизменяемые, можно на уровне класса\n    MAX_LOGIN_ATTEMPTS = 5\n    ROLE_ADMIN = "admin"\n    ROLE_USER = "user"\n\n    def __init__(self, name, role=ROLE_USER):\n        self.name = name\n        self.role = role\n        self.attempts = 0    # счётчик — у каждого свой, в __init__',
                },
                {
                  type: 'p',
                  text: 'Поиск атрибута — строгий алгоритм, а не «где-то в классе». Для `obj.x` Python вызывает `type(obj).__getattribute__(obj, \'x\')`, который проверяет: (1) data-дескрипторы в классе и его MRO, (2) `obj.__dict__`, (3) не-data дескрипторы и обычные атрибуты класса, (4) `__getattr__`, если всё предыдущее не нашлось. Понимание порядка объясняет, почему `property` побеждает запись в `__dict__`, а `__slots__` убирает сам `__dict__`.',
                },
                {
                  type: 'code',
                  caption: 'Ручной дескриптор: валидация при записи',
                  lang: 'python',
                  code: 'class Positive:\n    """Data-дескриптор: проверяет значение при записи."""\n    def __set_name__(self, owner, name):\n        self.name = f\'_{name}\'\n\n    def __get__(self, obj, objtype=None):\n        if obj is None:                 # доступ через класс\n            return self\n        return getattr(obj, self.name)\n\n    def __set__(self, obj, value):\n        if value < 0:\n            raise ValueError(\'цена не может быть отрицательной\')\n        setattr(obj, self.name, value)\n\nclass Product:\n    price = Positive()        # дескриптор на уровне класса\n\n    def __init__(self, price):\n        self.price = price    # вызовет Positive.__set__\n\np = Product(100)\np.price = 50\ntry:\n    p.price = -1\nexcept ValueError as e:\n    print(e)\nprint(p.__dict__)             # {\'_price\': 50}',
                },
                {
                  type: 'p',
                  text: '`property`, `classmethod`, `staticmethod` — тоже дескрипторы, только реализованные на C. Data-дескриптор (есть `__set__` или `__delete__`) имеет приоритет над `__dict__`, не-data (только `__get__`) — нет. Поэтому функция в классе становится методом: у неё есть `__get__`, возвращающий bound method. `__slots__` заменяет `__dict__` фиксированным набором слотов: экономия памяти и запрет новых атрибутов, но наследование и `weakref` требуют отдельного внимания.',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Поведение', 'Когда использовать'],
                  rows: [
                    ['data-дескриптор', '__get__ + __set__, приоритет над __dict__', 'валидация, поля ORM'],
                    ['property', 'частный случай дескриптора', 'вычисляемое свойство'],
                    ['__slots__', 'нет __dict__, фиксированные поля', 'много объектов, экономия памяти'],
                    ['__getattr__', 'вызывается только при неудаче поиска', 'ленивые и динамические атрибуты'],
                  ],
                },
              ],
            },
            {
              id: 'py-l15-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Почему `items = []` в теле класса Cart — плохо?',
                options: [
                  { id: 'a', text: 'Так нельзя — синтаксическая ошибка' },
                  { id: 'b', text: 'Этот список общий для всех экземпляров: изменения видны у всех' },
                  { id: 'c', text: 'Он медленнее, чем в __init__' },
                  { id: 'd', text: 'Python удалит его при первом же вызове' },
                ],
                correct: ['b'],
                explanation:
                  'Атрибут класса создаётся один раз и разделяется между всеми экземплярами. Если он изменяемый (list, dict), то c1.add() изменит список и у c2. Правило: изменяемые атрибуты — всегда в __init__.',
              },
            },
            {
              id: 'py-l15-s4',
              title: 'Проверь себя: анатомия класса',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте элемент класса и его роль',
                pairs: [
                  { left: 'class Cart:', right: 'Объявление класса' },
                  { left: 'def __init__(self)', right: 'Конструктор, вызывается при Cart()' },
                  { left: 'self.items', right: 'Атрибут экземпляра' },
                  { left: 'Cart()', right: 'Создание экземпляра' },
                ],
                explanation:
                  'Класс — объявление, __init__ — конструктор (срабатывает при создании), self.items — атрибут экземпляра (свой у каждого), Cart() — вызов. Это минимальный словарь, без которого невозможно читать чужой ООП-код.',
              },
            },
            {
              id: 'py-l15-s5',
              title: 'Практика: класс Counter',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'class Counter:\n    def __init__(self):\n        self.count = 0\n    def increment(self):\n        # увеличьте count на 1\n        pass\n',
                    task: 'Допишите `Counter.increment()` — увеличивает `self.count` на 1. Создайте экземпляр, вызовите `increment()` трижды, сохраните `c.count` в переменную `result`.',
                    solution:
                      'class Counter:\n    def __init__(self):\n        self.count = 0\n    def increment(self):\n        self.count += 1\n\nc = Counter()\nc.increment()\nc.increment()\nc.increment()\nresult = c.count',
                    expected: { type: 'variable', name: 'result', value: 3 },
                    hint: 'self.count += 1',
                  },
                },
                {
                  type: 'p',
                  text: 'Счётчик в задании — минимальный пример владения состоянием. Ключевое решение: `count` живёт в `self`, а не в классе, иначе все Counter делили бы одно число. Второй уровень — инкапсуляция: внешний код не должен менять `count` напрямую, иначе инвариант «счётчик только растёт» ломается. В Python нет `private`, но есть соглашение `_count` и свойство только для чтения.',
                },
                {
                  type: 'code',
                  caption: 'Counter со слотом и read-only свойством',
                  lang: 'python',
                  code: 'class Counter:\n    __slots__ = (\'_count\',)\n\n    def __init__(self, start: int = 0):\n        self._count = start\n\n    def increment(self, step: int = 1) -> None:\n        if step < 0:\n            raise ValueError(\'шаг должен быть положительным\')\n        self._count += step\n\n    @property\n    def count(self) -> int:\n        return self._count\n\nc = Counter()\nc.increment()\nc.increment()\nprint(c.count)       # 2\nprint(hasattr(c, \'__dict__\'))   # False: у класса со __slots__ нет __dict__',
                },
                {
                  type: 'p',
                  text: '`__slots__` здесь не только экономит память, но и работает контрактом: `c.count = 10` или `c.extra = 1` упадут с `AttributeError`. Это дешёвая защита инварианта в тестовых хелперах, где объекты создаются тысячами. Практическое правило: изменяемое состояние — в `__init__`, доступ снаружи — через методы, а `@property` — когда нужен вычисляемый или read-only атрибут.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l16',
          title: 'Наследование и композиция',
          minutes: 25,
          steps: [
            {
              id: 'py-l16-s1',
              title: 'Наследование',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Наследование — «частный случай». Есть базовый класс (Page) и наследники (LoginPage, CartPage), которые дополняют или переопределяют поведение. В Playwright Page Object наследование часто используется для общей логики: navigate, wait_for_ready, screenshot.',
                },
                {
                  type: 'mermaid',
                  caption: 'Базовый Page и наследники',
                  code: 'graph TD\n  Page["Page<br/>open()<br/>screenshot()"]\n  Login["LoginPage<br/>+ login()"]\n  Cart["CartPage<br/>+ add_item()"]\n  Admin["AdminPage<br/>+ admin_token<br/>open() переопределён,<br/>вызывает super()"]\n  Page --> Login\n  Page --> Cart\n  Page --> Admin',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Базовый класс + наследники',
                  code: 'class Page:\n    def __init__(self, driver):\n        self.driver = driver\n\n    def open(self, url):\n        self.driver.get(url)\n        return self\n\n    def screenshot(self, name):\n        self.driver.save_screenshot(f"{name}.png")\n\nclass LoginPage(Page):\n    def login(self, email, password):\n        self.driver.find_element("id", "email").send_keys(email)\n        self.driver.find_element("id", "password").send_keys(password)\n        self.driver.find_element("id", "submit").click()\n        return self\n\nclass CartPage(Page):\n    def add_item(self, product_id):\n        self.driver.find_element("css", f".add-{product_id}").click()\n        return self\n\n# LoginPage и CartPage унаследовали open и screenshot\nlogin = LoginPage(driver)\nlogin.open("/login").login("test@x.com", "secret").screenshot("after_login")',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Переопределение и super()',
                  code: 'class AdminPage(Page):\n    def __init__(self, driver, admin_token):\n        super().__init__(driver)   # вызвать __init__ родителя\n        self.admin_token = admin_token\n\n    def open(self, url):\n        # переопределяем: добавляем токен в URL\n        super().open(f"{url}?token={self.admin_token}")\n        return self',
                },
                {
                  type: 'note',
                  text: 'super().__init__(...) — вызвать родительский конструктор. Без этого self.driver не будет установлен, и методы родителя упадут с AttributeError. Если переопределяете метод — вызывайте super(), если хотите сохранить поведение родителя.',
                },
                {
                  type: 'p',
                  text: 'MRO (Method Resolution Order) — линеаризация графа наследования, по которой Python ищет атрибуты и методы. В Python 3 используется алгоритм C3: он сохраняет порядок объявления баз, не дублирует классы и гарантирует, что родитель идёт раньше своего предка. `super()` — не «вызов родителя», а «следующий класс в MRO текущего экземпляра», поэтому в ромбе он корректно проходит всю цепочку.',
                },
                {
                  type: 'code',
                  caption: 'Ромб и кооперативный super()',
                  lang: 'python',
                  code: 'class A:\n    def ping(self):\n        return [\'A\']\n\nclass B(A):\n    def ping(self):\n        return [\'B\'] + super().ping()\n\nclass C(A):\n    def ping(self):\n        return [\'C\'] + super().ping()\n\nclass D(B, C):\n    def ping(self):\n        return [\'D\'] + super().ping()\n\nprint([cls.__name__ for cls in D.__mro__])\n# [\'D\', \'B\', \'C\', \'A\', \'object\']\nprint(D().ping())\n# [\'D\', \'B\', \'C\', \'A\']',
                },
                {
                  type: 'p',
                  text: 'Порядок `D, B, C, A, object` — результат C3. Если бы `B` вызывал `A.ping` напрямую (`A.ping(self)`), `C` выпал бы из цепочки и его поведение потерялось. Отсюда правило кооперативного множественного наследования: каждый метод вызывает `super()` и не предполагает, что «родитель» один. Конфликт порядка (например, `class X(A, B)` и `class Y(B, A)`) Python обнаруживает при создании класса: `TypeError: Cannot create a consistent method resolution order`.',
                },
                {
                  type: 'table',
                  head: ['Ситуация', 'Что делает Python'],
                  rows: [
                    ['Одиночное наследование', 'MRO: класс, родитель, ..., object'],
                    ['Ромб', 'C3: D, B, C, A — каждый класс один раз'],
                    ['super() в D', 'ищет следующий после D класс в __mro__'],
                    ['Несогласованный порядок баз', 'TypeError при создании класса'],
                    ['Явный вызов A.ping(self)', 'ломает цепочку: пропускает C'],
                  ],
                },
              ],
            },
            {
              id: 'py-l16-s2',
              title: 'Композиция: «есть» vs «является»',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Наследование — «является» (LoginPage — это Page). Композиция — «есть» (CheckoutPage содержит CartPage). В реальных фреймворках композиция используется чаще: она гибче и не создаёт хрупких иерархий.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Композиция вместо наследования',
                  code: 'class CheckoutPage(Page):\n    def __init__(self, driver):\n        super().__init__(driver)\n        self.cart = CartPage(driver)     # композиция\n        self.payment = PaymentForm(driver)\n\n    def buy(self):\n        self.cart.add_item(42)\n        self.payment.pay("4111 1111 1111 1111")\n\n# Не «CheckoutPage — это CartPage», а\n# «CheckoutPage использует CartPage и PaymentForm»',
                },
                {
                  type: 'list',
                  items: [
                    'Наследование: «X является Y». LoginPage → Page',
                    'Композиция: «X использует Y». CheckoutPage → CartPage, PaymentForm',
                    'Наследование даёт все методы родителя сразу; композиция — только то, что явно вызвано',
                    'Наследование жёстче: изменение родителя ломает всех наследников',
                    'Правило: если сомневаетесь — начинайте с композиции',
                  ],
                },
                {
                  type: 'p',
                  text: 'Композиция — не «менее мощное наследование», а другой способ связи. Наследование фиксирует отношение «является» на этапе определения класса и связывает подкласс со всеми деталями родителя. Композиция передаёт зависимость снаружи — через конструктор. Это и есть dependency injection в минимальном виде: класс не создаёт клиента сам, а принимает готовый, поэтому в тесте его можно заменить фейком или моком.',
                },
                {
                  type: 'code',
                  caption: 'ABC-контракт и внедрение зависимости',
                  lang: 'python',
                  code: 'from abc import ABC, abstractmethod\n\nclass Notification(ABC):\n    @abstractmethod\n    def send(self, text: str) -> None: ...\n\nclass EmailNotification(Notification):\n    def send(self, text):\n        print(f\'email: {text}\')\n\nclass FakeNotification(Notification):\n    def __init__(self):\n        self.sent = []\n    def send(self, text):\n        self.sent.append(text)\n\nclass OrderService:\n    def __init__(self, notifier: Notification):   # DI через конструктор\n        self.notifier = notifier\n\n    def place(self, order_id: int) -> None:\n        self.notifier.send(f\'заказ {order_id} создан\')\n\nfake = FakeNotification()\nOrderService(fake).place(42)\nprint(fake.sent)    # [\'заказ 42 создан\']',
                },
                {
                  type: 'p',
                  text: '`ABC` и `@abstractmethod` не дают создать экземпляр без реализации: `Notification()` бросит `TypeError`. Проверка идёт по `__abstractmethods__`, а не по «наличию декоратора», поэтому подкласс обязан реализовать все абстрактные методы. Для утиной типизации без наследования есть `Protocol` (урок про типизацию) — он не требует явного базового класса. Ещё нюанс: `isinstance(x, Notification)` работает и для классов, зарегистрированных через `Notification.register(...)`, хотя они не наследуются.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'Наследование', 'Композиция / DI'],
                  rows: [
                    ['Связь', 'is-a: LoginPage → Page', 'has-a: Service → Notifier'],
                    ['Момент связывания', 'при определении класса', 'в рантайме, при создании'],
                    ['Замена в тестах', 'через подкласс или мок класса', 'через аргумент конструктора'],
                    ['Хрупкость', 'правка родителя ломает наследников', 'зависимость видна в сигнатуре'],
                    ['Когда', 'общий контракт и поведение', 'сборка объекта из частей'],
                  ],
                },
              ],
            },
            {
              id: 'py-l16-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как вызвать __init__ родительского класса?',
                options: [
                  { id: 'a', text: 'parent().__init__()' },
                  { id: 'b', text: 'super().__init__()' },
                  { id: 'c', text: 'self.parent.__init__()' },
                  { id: 'd', text: 'В Python это делается автоматически' },
                ],
                correct: ['b'],
                explanation:
                  'super().__init__() вызывает конструктор родителя. В Python 3 он автоматически определяет MRO (порядок обхода родителей). Без этого вызова self.driver и другие атрибуты не установятся.',
              },
            },
            {
              id: 'py-l16-s4',
              title: 'Проверь себя: is-a vs has-a',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте отношение и предпочтительный механизм',
                pairs: [
                  { left: 'LoginPage и Page', right: 'Наследование (LoginPage является Page)' },
                  { left: 'CheckoutPage и CartPage', right: 'Композиция (CheckoutPage использует CartPage)' },
                  { left: 'Dog и Animal', right: 'Наследование (Dog является Animal)' },
                  { left: 'Car и Engine', right: 'Композиция (Car имеет Engine)' },
                ],
                explanation:
                  '«Является» (is-a) — наследование: LoginPage, Dog. «Использует / имеет» (has-a) — композиция: CheckoutPage, Car. Правило: если не уверены, что дочерний класс — это разновидность родителя, используйте композицию. Наследование — жёсткая связь, композиция — гибкая.',
              },
            },
            {
              id: 'py-l16-s5',
              title: 'Практика: наследование',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'class Animal:\n    def speak(self):\n        return "..."\n\nclass Dog(Animal):\n    # переопределите speak\n    pass\n',
                    task: 'Класс `Animal` уже есть. Переопределите `Dog.speak()` так, чтобы он возвращал `"Woof"`. Напечатайте `Dog().speak()`.',
                    solution:
                      'class Animal:\n    def speak(self):\n        return "..."\n\nclass Dog(Animal):\n    def speak(self):\n        return "Woof"\n\nprint(Dog().speak())',
                    expected: { type: 'stdout', value: 'Woof' },
                    hint: 'class Dog(Animal): def speak(self): return "Woof"',
                  },
                },
                {
                  type: 'p',
                  text: 'Переопределение метода — это замена поведения, а расширение — обёртка вокруг родительского. Если дочерний класс должен «сделать то же плюс ещё немного», сначала вызывайте `super()`, затем добавляйте своё; если родительский метод не нужен — не вызывайте, но понимайте, что теряете. Частая ошибка — переопределить `__init__` и забыть `super().__init__()`, после чего унаследованные методы падают с `AttributeError` на неинициализированных полях.',
                },
                {
                  type: 'code',
                  caption: 'Расширение через super() и шаблонный метод',
                  lang: 'python',
                  code: 'class Repository:\n    def __init__(self, base_url: str):\n        self.base_url = base_url.rstrip(\'/\')\n        self.cache = {}\n\n    def get(self, key: str) -> str:\n        return f\'{self.base_url}/{key}\'\n\nclass CachedRepository(Repository):\n    def __init__(self, base_url: str, ttl: int = 60):\n        super().__init__(base_url)     # сначала родитель\n        self.ttl = ttl                 # потом своё\n\n    def get(self, key: str) -> str:\n        if key not in self.cache:      # расширение: кэш поверх родителя\n            self.cache[key] = super().get(key)\n        return self.cache[key]\n\nr = CachedRepository(\'https://api.example.com/\')\nprint(r.base_url)    # https://api.example.com',
                },
                {
                  type: 'p',
                  text: 'Шаблонный метод: базовый класс задаёт скелет алгоритма и вызывает `self.step()`, а подкласс переопределяет шаги. `NotImplementedError` в базовом `get` — не абстракция (создать экземпляр он не мешает), а сигнал «реализуй»; строже — `@abstractmethod`. И помните про порядок: если в `__init__` наследника нужны данные родителя, `super().__init__()` идёт первым; если же родительский конструктор вызывает переопределённый метод, тот может выполниться до готовности полей наследника.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l17',
          title: 'Dataclass и магические методы',
          minutes: 25,
          steps: [
            {
              id: 'py-l17-s1',
              title: 'Dataclass вместо ручного __init__',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Dataclass — декоратор, который сам генерирует __init__, __repr__, __eq__ по аннотациям типов. Идеален для «структур данных»: тестовых данных, DTO, конфигов. Вместо 20 строк — три.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Ручной класс vs dataclass',
                  code: 'from dataclasses import dataclass, field\n\n# Ручной\nclass User:\n    def __init__(self, name, email, age=0):\n        self.name = name\n        self.email = email\n        self.age = age\n\n    def __repr__(self):\n        return f"User(name={self.name!r}, email={self.email!r}, age={self.age})"\n\n    def __eq__(self, other):\n        return (self.name, self.email, self.age) == (other.name, other.email, other.age)\n\n# Dataclass — то же самое, 3 строки\n@dataclass\nclass User:\n    name: str\n    email: str\n    age: int = 0\n\n# Готово: __init__, __repr__, __eq__ уже есть\nu1 = User("Анна", "a@x.com")\nu2 = User("Анна", "a@x.com")\nprint(u1 == u2)      # True — сравнение по полям\nprint(u1)            # User(name=\'Анна\', email=\'a@x.com\', age=0)',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'frozen, field, порядок',
                  code: 'from dataclasses import dataclass, field\n\n@dataclass(frozen=True)         # неизменяемый (как кортеж)\nclass Point:\n    x: int\n    y: int\n\n# p = Point(1, 2)\n# p.x = 10   # ошибка: FrozenInstanceError\n\n@dataclass\nclass Cart:\n    items: list = field(default_factory=list)   # новый список на каждый объект\n    total: float = 0.0',
                },
                {
                  type: 'note',
                  text: 'field(default_factory=list) — правильный способ задать изменяемое значение по умолчанию. items: list = [] вызовет ту же ошибку, что в обычном __init__(lst=[]): один список на все объекты.',
                },
                {
                  type: 'p',
                  text: '`@dataclass` — генератор кода, а не новый тип. По аннотациям он создаёт `__init__`, `__repr__`, `__eq__` (и по флагам `__lt__`, `__hash__`), а `field()` позволяет управлять каждым полем. `__post_init__` вызывается в конце сгенерированного `__init__` — там валидируют инварианты и вычисляют производные поля. Флаги `frozen=True` (неизменяемость и хешируемость), `slots=True` (память), `kw_only=True` (явные аргументы), `order=True` (сортировка) покрывают почти все бытовые случаи.',
                },
                {
                  type: 'code',
                  caption: 'frozen, slots, order и field',
                  lang: 'python',
                  code: 'from dataclasses import dataclass, field, replace, asdict\n\n@dataclass(frozen=True, slots=True, order=True)\nclass User:\n    email: str\n    age: int = 0\n    tags: list[str] = field(default_factory=list, compare=False)\n\n    def __post_init__(self):\n        if \'@\' not in self.email:\n            raise ValueError(f\'некорректный email: {self.email}\')\n\nu = User(\'a@x.com\', 30, [\'qa\'])\nprint(u)                            # User(email=\'a@x.com\', age=30, tags=[\'qa\'])\nprint(asdict(u))                    # {\'email\': \'a@x.com\', \'age\': 30, \'tags\': [\'qa\']}\nprint(replace(u, age=31))           # новая копия с age=31\nprint(u == User(\'a@x.com\', 30))     # True: tags не участвует в сравнении',
                },
                {
                  type: 'p',
                  text: 'Когда нужен pydantic, а не dataclass: dataclass не валидирует типы в рантайме и не умеет разбирать JSON. Pydantic v2 (`BaseModel`, `model_validate`, `model_dump`) проверяет и приводит типы, поддерживает alias, вложенные модели и сериализацию — это стандарт для API-схем. Dataclass — для внутренних структур и тестовых данных, где важна скорость создания и отсутствие внешних зависимостей.',
                },
                {
                  type: 'table',
                  head: ['Критерий', '@dataclass', 'pydantic.BaseModel'],
                  rows: [
                    ['Валидация типов', 'нет', 'да, в рантайме'],
                    ['Разбор JSON', 'вручную', 'model_validate'],
                    ['Скорость создания', 'высокая', 'ниже из-за валидации'],
                    ['Зависимость', 'стандартная библиотека', 'внешний пакет'],
                    ['Когда', 'DTO тестов, внутренние структуры', 'API-схемы, конфиги, входные данные'],
                  ],
                },
              ],
            },
            {
              id: 'py-l17-s2',
              title: 'Магические методы',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Магические методы (dunder methods) — «подписки» на синтаксис Python. Определите __len__ — и len(obj) заработает. __str__ — print. __eq__ — ==. Это делает объекты «естественными» в коде.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Часто используемые',
                  code: 'class Money:\n    def __init__(self, amount, currency="RUB"):\n        self.amount = amount\n        self.currency = currency\n\n    def __str__(self):                 # print(money), str(money)\n        return f"{self.amount} {self.currency}"\n\n    def __repr__(self):                # repr(money), в REPL\n        return f"Money({self.amount!r}, {self.currency!r})"\n\n    def __eq__(self, other):           # ==\n        return self.amount == other.amount and self.currency == other.currency\n\n    def __lt__(self, other):           # <\n        return self.amount < other.amount\n\n    def __add__(self, other):          # +\n        return Money(self.amount + other.amount, self.currency)\n\n    def __len__(self):                 # len()\n        return len(str(self.amount))\n\nm1 = Money(100)\nm2 = Money(250)\nprint(m1 + m2)             # 350 RUB\nprint(m1 < m2)             # True\nprint(m1 == Money(100))    # True',
                },
                {
                  type: 'table',
                  caption: 'Минимальный набор для структуры данных',
                  head: ['Метод', 'Что активирует'],
                  rows: [
                    ['__init__', 'Объект()'],
                    ['__repr__', 'repr(obj), отладчик, логи'],
                    ['__str__', 'print(obj), str(obj), f"{obj}"'],
                    ['__eq__', '==, !='],
                    ['__lt__ / __gt__', '<, > (сортировка)'],
                    ['__hash__', 'hash(obj), использование в set/dict'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Если определяете __eq__ — Python по умолчанию обнулит __hash__ (объект станет нехешируемым). Для использования в set/dict добавьте @dataclass(frozen=True) или определите __hash__ вручную. Для автотестов это важно: тестовые данные часто кладут в set/dict.',
                },
                {
                  type: 'p',
                  text: 'Dunder-методы — реализация протоколов языка. Важно не «знать список», а понимать контракты: `__eq__` должен возвращать `NotImplemented` для чужих типов, а не `False`; `__hash__` обязан быть согласован с `__eq__` (равные объекты — равные хеши); `__lt__` не должен молча сравнивать несравнимое. Если определить `__eq__` и забыть `__hash__`, класс станет нехешируемым: Python выставит `__hash__ = None`.',
                },
                {
                  type: 'code',
                  caption: 'Согласованные __eq__, __lt__ и __hash__',
                  lang: 'python',
                  code: 'from functools import total_ordering\n\n@total_ordering\nclass Version:\n    def __init__(self, major: int, minor: int):\n        self.major, self.minor = major, minor\n\n    def _key(self):\n        return (self.major, self.minor)\n\n    def __eq__(self, other):\n        if not isinstance(other, Version):\n            return NotImplemented          # не False!\n        return self._key() == other._key()\n\n    def __lt__(self, other):\n        if not isinstance(other, Version):\n            return NotImplemented\n        return self._key() < other._key()\n\n    def __hash__(self):\n        return hash(self._key())\n\nprint(Version(1, 2) < Version(1, 10))   # True\nprint(len({Version(1, 2), Version(1, 2)}))   # 1',
                },
                {
                  type: 'p',
                  text: 'Контекстные менеджеры — тот же принцип: `with` вызывает `__enter__`, а `__exit__` получает тип, значение и traceback исключения. Если `__exit__` вернул истину, исключение подавляется; если нет — пробрасывается. `contextlib.contextmanager` позволяет написать менеджер как генератор: код до `yield` — это `__enter__`, после — `__exit__`, а исключение прилетает в точку `yield`.',
                },
                {
                  type: 'code',
                  caption: 'Два способа сделать контекстный менеджер',
                  lang: 'python',
                  code: 'from contextlib import contextmanager\nimport time\n\n@contextmanager\ndef timed(label: str):\n    start = time.perf_counter()\n    try:\n        yield                      # точка входа в блок with\n    finally:\n        print(f\'{label}: {time.perf_counter() - start:.3f} c\')\n\nwith timed(\'запрос\'):\n    time.sleep(0.1)\n\nclass Session:\n    def __enter__(self):\n        print(\'open\')\n        return self\n    def __exit__(self, exc_type, exc, tb):\n        print(\'close\')\n        return False               # не подавляем исключения',
                },
              ],
            },
            {
              id: 'py-l17-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой магический метод определяет поведение `==` для экземпляров класса? (полное имя с двумя подчёркиваниями)',
                accepted: ['__eq__', 'eq', '__eq__()'],
                placeholder: 'dunder-метод',
                hint: 'от английского «equal»',
                explanation:
                  '__eq__ (equals). Если определить — сравнение через == будет сравнивать то, что вы хотите, а не идентичность объектов в памяти. Dataclass генерирует его автоматически.',
              },
            },
            {
              id: 'py-l17-s4',
              title: 'Проверь себя: dunder-методы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте метод и что он активирует',
                pairs: [
                  { left: '__init__', right: 'Создание объекта Cart()' },
                  { left: '__repr__', right: 'repr(obj), отладчик, логи' },
                  { left: '__eq__', right: 'Сравнение ==' },
                  { left: '__hash__', right: 'hash(obj), set/dict' },
                ],
                explanation:
                  '__init__ — конструктор. __repr__ — «официальное» строковое представление (в отладчике). __eq__ — равенство. __hash__ — хеширование для set/dict. Если определяете __eq__, добавьте и __hash__ (или frozen=True dataclass) — иначе объект перестанет быть хешируемым.',
              },
            },
            {
              id: 'py-l17-s5',
              title: 'Практика: dataclass',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n',
                    task: 'Создайте экземпляр `p = Point(3, 4)` и сохраните `p.x` в переменную `result`.',
                    solution:
                      'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n\np = Point(3, 4)\nresult = p.x',
                    expected: { type: 'variable', name: 'result', value: 3 },
                    hint: 'Point(3, 4) — конструктор уже сгенерирован @dataclass',
                  },
                },
                {
                  type: 'p',
                  text: 'В практике важно не просто «создать dataclass», а зафиксировать инвариант. Поля с изменяемыми значениями — только через `default_factory`; производные значения — через `__post_init__` или `@property`; сравнение — по значимым полям, служебные (`id`, кэш) исключаются через `compare=False`. `dataclasses.asdict()` делает глубокую копию, `replace()` — замену полей, и это разные инструменты.',
                },
                {
                  type: 'code',
                  caption: 'Вычисляемые свойства и безопасные значения по умолчанию',
                  lang: 'python',
                  code: 'from dataclasses import dataclass, field\n\n@dataclass\nclass TestRun:\n    name: str\n    results: list[bool] = field(default_factory=list)\n\n    @property\n    def passed(self) -> int:\n        return sum(self.results)\n\n    @property\n    def rate(self) -> float:\n        return self.passed / len(self.results) if self.results else 0.0\n\nrun = TestRun(\'smoke\')\nrun.results.extend([True, False, True])\nprint(run.passed, round(run.rate, 2))   # 2 0.67\nprint(run)   # TestRun(name=\'smoke\', results=[True, False, True])',
                },
                {
                  type: 'p',
                  text: 'Ловушка: `results: list[bool] = []` в dataclass — не «стиль», а `ValueError` при импорте: Python защищает от общего списка на все экземпляры. В обычном классе такой защиты нет — там ошибка проявится позже и тихо. Ещё тонкость: `@property` в dataclass не участвует в `__init__` и `__repr__`, поэтому вычисляемые поля не попадают в сравнение — это обычно и нужно.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l18',
          title: 'Классы в автотестах: Page Object',
          minutes: 30,
          steps: [
            {
              id: 'py-l18-s1',
              title: 'Реальный Page Object',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Соберём всё из модуля в реальный Page Object для Playwright. С классами, self, dataclass для данных, методами-цепочками — как в настоящем проекте автотестов.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'pages/login_page.py',
                  code: 'from dataclasses import dataclass\nfrom playwright.sync_api import Page, expect\n\n@dataclass\nclass Credentials:\n    email: str\n    password: str\n\nclass LoginPage:\n    def __init__(self, page: Page):\n        self.page = page\n        self.email_input = page.get_by_label("Email")\n        self.password_input = page.get_by_label("Password")\n        self.submit = page.get_by_role("button", name="Войти")\n        self.error = page.get_by_role("alert")\n\n    def open(self):\n        self.page.goto("/login")\n        return self\n\n    def login(self, creds: Credentials):\n        self.email_input.fill(creds.email)\n        self.password_input.fill(creds.password)\n        self.submit.click()\n        return self\n\n    def expect_error(self, text: str):\n        expect(self.error).to_have_text(text)\n        return self\n\n    def expect_success(self):\n        expect(self.page).to_have_url("/dashboard")\n        return self',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'tests/test_login.py',
                  code: 'from pages.login_page import LoginPage, Credentials\n\ndef test_login_success(page):\n    creds = Credentials(email="anna@x.com", password="secret")\n    LoginPage(page).open().login(creds).expect_success()\n\ndef test_login_wrong_password(page):\n    creds = Credentials(email="anna@x.com", password="wrong")\n    LoginPage(page).open().login(creds).expect_error("Неверный пароль")',
                },
                {
                  type: 'list',
                  items: [
                    'Credentials — dataclass для тестовых данных (легко сравнивать, печатать)',
                    'LoginPage — класс, инкапсулирующий работу со страницей',
                    'self.page, self.email_input — атрибуты, доступные всем методам',
                    'Методы возвращают self — можно строить цепочки: open().login(...).expect_success()',
                    'expect_error, expect_success — читаемые проверки внутри класса',
                  ],
                },
                {
                  type: 'p',
                  text: 'Page Object — не «обёртка над локаторами», а слой, который переводит действия пользователя в методы на языке предметной области. Три правила: локаторы живут только внутри страницы, методы возвращают `self` для цепочек, проверки инкапсулированы в методах страницы. Экземпляр получает `Page` снаружи, поэтому страницу легко переиспользовать в разных тестах и подменять в юнит-тестах без браузера.',
                },
                {
                  type: 'code',
                  caption: 'LoginPage: локаторы, действия, проверки',
                  lang: 'python',
                  code: 'from dataclasses import dataclass\nfrom playwright.sync_api import Page, expect\n\n@dataclass(frozen=True)\nclass Credentials:\n    email: str\n    password: str\n\nclass LoginPage:\n    def __init__(self, page: Page):\n        self.page = page\n        self.email = page.get_by_label(\'Email\')\n        self.password = page.get_by_label(\'Password\')\n        self.submit = page.get_by_role(\'button\', name=\'Войти\')\n        self.error = page.get_by_role(\'alert\')\n\n    def open(self) -> \'LoginPage\':\n        self.page.goto(\'/login\')\n        return self\n\n    def login(self, creds: Credentials) -> \'LoginPage\':\n        self.email.fill(creds.email)\n        self.password.fill(creds.password)\n        self.submit.click()\n        return self\n\n    def expect_error(self, text: str) -> \'LoginPage\':\n        expect(self.error).to_have_text(text)\n        return self',
                },
                {
                  type: 'list',
                  items: [
                    'Локатор объявлен один раз: изменилась вёрстка — правится одна строка, а не сто тестов',
                    'Методы возвращают self — тест читается как сценарий: open().login(creds).expect_error(...)',
                    'Проверки на странице, а не в тесте: одинаковые assert не дублируются',
                    'Локаторы создаются в __init__ лениво — Playwright не обращается к DOM до действия',
                    'Данные (Credentials) отделены от страницы: их можно переиспользовать в API-тестах',
                  ],
                },
                {
                  type: 'table',
                  head: ['Что входит в Page Object', 'Что не входит'],
                  rows: [
                    ['локаторы и способы их найти', 'бизнес-правила (скидки, расчёты)'],
                    ['действия пользователя (fill, click)', 'работа с БД и API'],
                    ['проверки состояния страницы', 'генерация тестовых данных'],
                    ['навигация и ожидания', 'настройка браузера и окружения'],
                  ],
                },
              ],
            },
            {
              id: 'py-l18-s2',
              title: 'Почему это лучше, чем просто функции',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Тот же тест без ООП — «функциональный» подход',
                  code: 'def test_login_success(page):\n    page.goto("/login")\n    page.get_by_label("Email").fill("anna@x.com")\n    page.get_by_label("Password").fill("secret")\n    page.get_by_role("button", name="Войти").click()\n    expect(page).to_have_url("/dashboard")\n\ndef test_login_wrong(page):\n    page.goto("/login")\n    page.get_by_label("Email").fill("anna@x.com")    # дубль\n    page.get_by_label("Password").fill("wrong")       # дубль\n    page.get_by_role("button", name="Войти").click()  # дубль\n    expect(page.get_by_role("alert")).to_have_text("Неверный пароль")',
                },
                {
                  type: 'list',
                  items: [
                    'Локаторы дублируются в каждом тесте — 100 тестов × 4 локатора = 400 дублей',
                    'Изменился id поля — правка в 100 местах',
                    'Нет переиспользования: сценарий «логин» размазан по каждому тесту',
                    'С ООП: правка локатора — в одном месте (LoginPage), тесты не трогаем',
                    'С ООП: новый тест — 2 строки вместо 6',
                  ],
                },
                {
                  type: 'note',
                  text: 'Это и есть смысл ООП в тестах: не «использовать классы, потому что так принято», а «вынести повторяющееся в одно место». Если тест из 5 строк используется один раз — можно и без класса. Если сценарий повторяется — Page Object оправдан.',
                },
                {
                  type: 'p',
                  text: 'Функции против класса — не религия, а вопрос дублирования и связности. Если сценарий повторяется, Page Object убирает дубли локаторов; если нужен один тест — функция короче. Но главный выигрыш глубже: класс задаёт точку расширения. Наследники, миксины, фабрики и реестры позволяют собирать страницы под разные окружения (web, mobile, staging), не переписывая тесты.',
                },
                {
                  type: 'code',
                  caption: 'Реестр страниц: регистрация декоратором',
                  lang: 'python',
                  code: 'from typing import Callable\n\nPAGES: dict[str, Callable[..., object]] = {}\n\ndef register(name: str):\n    def deco(cls):\n        PAGES[name] = cls      # побочный эффект декоратора\n        return cls            # класс возвращается без изменений\n    return deco\n\n@register(\'login\')\nclass LoginPage:\n    def __init__(self, page):\n        self.page = page\n\ndef page_for(name: str, page):\n    return PAGES[name](page)   # фабрика по имени\n\nprint(page_for(\'login\', object()).__class__.__name__)   # LoginPage',
                },
                {
                  type: 'p',
                  text: 'Регистрация через декоратор — тот же паттерн, что `@pytest.fixture` или `@app.route`: декоратор кладёт объект в словарь, а код потом достаёт по имени. Это даёт расширяемость без правок фабрики: новый плагин сам себя регистрирует. Dependency injection в тестах — это фикстуры: тест объявляет зависимость в сигнатуре, pytest поставляет объект; подмена — через фикстуру-заглушку или `dependency_overrides` во фреймворках.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'Функции', 'Page Object + DI'],
                  rows: [
                    ['Дубли локаторов', 'в каждом тесте', 'одно место'],
                    ['Правка при смене вёрстки', 'N тестов', 'один класс'],
                    ['Замена окружения', 'правка тестов', 'подмена зависимости'],
                    ['Порог входа', 'ниже', 'выше, нужен один класс'],
                    ['Когда оправдан', '1–2 простых теста', 'повторяющиеся сценарии'],
                  ],
                },
              ],
            },
            {
              id: 'py-l18-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что даёт Page Object в автотестах?',
                options: [
                  { id: 'a', text: 'Локаторы хранятся в одном месте — при изменении вёрстки правится одно место' },
                  { id: 'b', text: 'Тесты становятся короче и читаемее' },
                  { id: 'c', text: 'Тесты выполняются быстрее' },
                  { id: 'd', text: 'Общие сценарии (login) переиспользуются между тестами' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Page Object — про поддерживаемость и переиспользование, не про скорость. Тесты не ускоряются (DOM-операции те же), но правки в одном месте, читаемость выше, сценарии переиспользуются.',
              },
            },
            {
              id: 'py-l18-s4',
              title: 'Проверь себя: что НЕ в Page Object',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что НЕ должно попадать в Page Object?',
                options: [
                  { id: 'a', text: 'Локаторы элементов страницы' },
                  { id: 'b', text: 'Бизнес-логика (расчёт скидки, генерация тестовых данных)' },
                  { id: 'c', text: 'Работа с БД или API' },
                  { id: 'd', text: 'Метод login(email, password)' },
                ],
                correct: ['b', 'c'],
                explanation:
                  'Локаторы (a) и методы работы со страницей (d) — это норма Page Object. Бизнес-логика (b) — в хелперах/юнит-тестах бэкенда. Работа с БД/API (c) — в отдельных клиентах (api_client, db_helper). Page Object = только UI-слой.',
              },
            },
            {
              id: 'py-l18-s5',
              title: 'Практика: dataclass',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'from dataclasses import dataclass\n\n# Создайте @dataclass Credentials с email и password\n',
                    task: 'Создайте `@dataclass Credentials` с полями `email: str` и `password: str`. Создайте `c = Credentials("a@x.com", "secret")` и напечатайте `c.email`.',
                    solution:
                      'from dataclasses import dataclass\n\n@dataclass\nclass Credentials:\n    email: str\n    password: str\n\nc = Credentials("a@x.com", "secret")\nprint(c.email)',
                    expected: { type: 'stdout', value: 'a@x.com' },
                    hint: '@dataclass над классом + поля с аннотациями типов',
                  },
                },
                {
                  type: 'p',
                  text: 'Тестовые данные — тоже объект. `Credentials` как `@dataclass(frozen=True)` даёт сравнение по полям, читаемый repr и защиту от случайной мутации посреди теста. Валидацию лучше держать в `__post_init__`: тогда некорректные данные падают при создании, а не на середине сценария, и сообщение об ошибке указывает на конкретное поле.',
                },
                {
                  type: 'code',
                  caption: 'Валидируемый dataclass для тестовых данных',
                  lang: 'python',
                  code: 'from dataclasses import dataclass, field\n\n@dataclass(frozen=True, slots=True)\nclass Credentials:\n    email: str\n    password: str = field(repr=False)   # не светим пароль в логах\n\n    def __post_init__(self):\n        if \'@\' not in self.email:\n            raise ValueError(f\'некорректный email: {self.email}\')\n        if len(self.password) < 6:\n            raise ValueError(\'пароль короче 6 символов\')\n\nprint(Credentials(\'a@x.com\', \'secret\').email)   # a@x.com\nprint(Credentials(\'a@x.com\', \'secret\'))         # Credentials(email=\'a@x.com\')',
                },
                {
                  type: 'p',
                  text: 'Пароли и токены не храните в репозитории: берите из переменных окружения или фикстур, а в `repr` маскируйте (`field(repr=False)`). Для имён пользователей добавляйте уникальный суффикс (`uuid4().hex[:8]`) — это спасает при параллельном прогоне. И помните: `frozen=True` запрещает `dataclasses.replace`-подобную мутацию, но не защищает вложенные списки — их копируйте явно.',
                },
              ],
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m2 — Декораторы и генераторы (было py-m6)
    // ─────────────────────────────────────────────
    {
      id: 'py-a-m2',
      title: 'Декораторы и генераторы',
      lessons: [
        {
          id: 'py-l19',
          title: 'Функции как объекты',
          minutes: 25,
          steps: [
            {
              id: 'py-l19-s1',
              title: 'Функция — это тоже значение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В Python функция — такой же объект, как число или строка. Её можно передать в другую функцию, вернуть из функции, сохранить в переменную. Без этого понимания декораторы — магия.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Функции как значения',
                  code: 'def greet(name):\n    return f"Привет, {name}"\n\n# Сохранили в переменную\nhello = greet\nprint(hello("Анна"))    # Привет, Анна\n\n# Передали как аргумент\ndef call_twice(func, arg):\n    return func(arg) + " | " + func(arg)\n\nprint(call_twice(greet, "Борис"))\n# Привет, Борис | Привет, Борис\n\n# Вернули из функции\ndef make_greeter(greeting):\n    def inner(name):\n        return f"{greeting}, {name}"\n    return inner\n\nformal = make_greeter("Здравствуйте")\ncasual = make_greeter("Привет")\nprint(formal("Вера"))    # Здравствуйте, Вера\nprint(casual("Глеб"))    # Привет, Глеб',
                },
                {
                  type: 'note',
                  text: 'inner — замыкание (closure): она «помнит» greeting из внешней функции, даже когда make_greeter уже завершилась. Это основа декораторов, фабрик функций и многого другого.',
                },
                {
                  type: 'p',
                  text: 'Функция — объект типа `function` с атрибутами `__name__`, `__doc__`, `__annotations__`, `__defaults__`, `__closure__`, `__code__`. Её можно вызывать, потому что у типа есть `__call__`. Замыкание — не «вложенная функция», а функция, чей `__closure__` содержит cell-объекты с переменными внешнего скоупа. Python решает, что замкнуть, на этапе компиляции: если имя присваивается внутри — оно локальное, если только читается — free variable.',
                },
                {
                  type: 'code',
                  caption: 'Cell-объекты и nonlocal',
                  lang: 'python',
                  code: 'def make_counter(start=0):\n    count = start\n    def inc(step=1):\n        nonlocal count\n        count += step\n        return count\n    return inc\n\nc = make_counter(10)\nprint(c(), c(5))                        # 11 16\nprint(c.__closure__[0].cell_contents)   # 16\nprint(c.__code__.co_freevars)           # (\'count\',)',
                },
                {
                  type: 'p',
                  text: '`nonlocal` нужен, чтобы присваивание шло во внешнюю переменную, а не создавало локальную. Без него `count += step` бросит `UnboundLocalError`. Замыкания удерживают объекты живыми: если замкнуть большой список, он не освободится, пока живёт функция, — частая причина утечек. Для частичного применения без замыканий есть `functools.partial`, для методов — `operator.methodcaller`.',
                },
                {
                  type: 'table',
                  head: ['Буква', 'Область', 'Пример'],
                  rows: [
                    ['L', 'local — внутри функции', 'count в inc'],
                    ['E', 'enclosing — внешняя функция', 'count в make_counter'],
                    ['G', 'global — модуль', 'константа MODULE_NAME'],
                    ['B', 'builtins — встроенные', 'len, print'],
                  ],
                },
              ],
            },
            {
              id: 'py-l19-s2',
              title: 'Функции как аргументы: map, filter, sorted',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Главное практическое применение «функции как значения» — передача функции в другую функцию. `sorted(..., key=...)`, `map`, `filter` — везде аргумент-функция. Это прямой мост к декораторам (следующий урок).',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'sorted, map, filter',
                  code: 'users = [\n    {"name": "Анна", "age": 30},\n    {"name": "Борис", "age": 25},\n    {"name": "Вера", "age": 35},\n]\n\n# sorted с key — функция определяет правило сортировки\nsorted(users, key=lambda u: u["age"])\n# [{25}, {30}, {35}]\n\n# map — применить функцию к каждому элементу\nlist(map(lambda x: x * 2, [1, 2, 3]))\n# [2, 4, 6]\n\n# filter — оставить подходящие\nlist(filter(lambda x: x > 1, [1, 2, 3]))\n# [2, 3]\n\n# Своя функция высшего порядка\ndef apply_twice(f, x):\n    return f(f(x))\n\napply_twice(lambda x: x * 2, 5)   # 20 = (5*2)*2',
                },
                {
                  type: 'list',
                  items: [
                    'sorted(iter, key=func) — func задаёт «ключ сортировки»',
                    'map(func, iter) — применить func к каждому элементу',
                    'filter(func, iter) — оставить элементы, где func(x) == True',
                    'lambda x: expr — короткая безымянная функция (только одно выражение)',
                    'Функция высшего порядка — функция, принимающая или возвращающая функцию',
                  ],
                },
                {
                  type: 'note',
                  text: 'В 90% случаев `map`/`filter` заменяются list comprehension: `[x * 2 for x in [1, 2, 3]]` читается лучше. `sorted(..., key=...)` — единственное, где функция-аргумент незаменима. На собеседовании junior: «что такое lambda?» — «анонимная функция из одного выражения, у которой неявный return».',
                },
                {
                  type: 'p',
                  text: 'Функция высшего порядка принимает или возвращает функцию. `sorted(key=...)` вызывает key ровно один раз на элемент (до сортировки), поэтому дорогой key считается N раз, а не N log N. `map`/`filter` ленивы в Python 3 — возвращают итераторы, а не списки. `functools.reduce` сворачивает последовательность, но чаще заменяется `sum`, `max` или обычным циклом.',
                },
                {
                  type: 'code',
                  caption: 'itemgetter, partial и reduce',
                  lang: 'python',
                  code: 'from functools import partial, reduce\nfrom operator import itemgetter\n\nusers = [{\'name\': \'Анна\', \'age\': 30}, {\'name\': \'Борис\', \'age\': 25}]\n\nprint(sorted(users, key=itemgetter(\'age\')))\n# [{\'name\': \'Борис\', \'age\': 25}, {\'name\': \'Анна\', \'age\': 30}]\nprint(sorted(users, key=lambda u: (-u[\'age\'], u[\'name\'])))\n\ndouble = partial(pow, exp=2)\nprint(double(5))                                  # 25\nprint(reduce(lambda acc, u: acc + u[\'age\'], users, 0))   # 55',
                },
                {
                  type: 'p',
                  text: '`operator.itemgetter` и `attrgetter` быстрее lambda за счёт C-реализации и читаемее в логах. `sorted` стабильна: равные элементы сохраняют исходный порядок, поэтому сортировку по двум ключам можно делать двумя проходами — сначала вторичный, затем первичный. `map`/`filter` с lambda почти всегда проигрывают генераторным выражениям по читаемости, но выигрывают, когда функция уже существует.',
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Что делает', 'Когда'],
                  rows: [
                    ['sorted(key=...)', 'сортирует по ключу', 'почти любая сортировка'],
                    ['map(func, it)', 'лениво применяет func', 'функция уже определена'],
                    ['filter(pred, it)', 'лениво фильтрует', 'предикат уже определён'],
                    ['reduce(func, it, init)', 'сворачивает в одно значение', 'нестандартная агрегация'],
                    ['partial(func, ...)', 'фиксирует часть аргументов', 'фабрика callable'],
                  ],
                },
              ],
            },
            {
              id: 'py-l19-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что такое замыкание (closure)?',
                options: [
                  { id: 'a', text: 'Функция, которая завершает программу' },
                  { id: 'b', text: 'Функция, которая «помнит» переменные из внешней функции, даже после её завершения' },
                  { id: 'c', text: 'Приватная функция внутри класса' },
                  { id: 'd', text: 'Функция без аргументов' },
                ],
                correct: ['b'],
                explanation:
                  'inner в примере выше помнит greeting. Это и есть замыкание. Декораторы работают именно на этом: обёртка «помнит» декорируемую функцию.',
              },
            },
            {
              id: 'py-l19-s4',
              title: 'Проверь себя: функции первого класса',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о функциях в Python верны?',
                options: [
                  { id: 'a', text: 'Функцию можно присвоить переменной' },
                  { id: 'b', text: 'Функцию можно передать в другую функцию как аргумент' },
                  { id: 'c', text: 'Функция — это объект, у неё есть атрибуты (__name__, __doc__)' },
                  { id: 'd', text: 'Функция обязана иметь имя — анонимных функций в Python нет' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'a, b, c — «функции первого класса»: можно присвоить, передать, у функции есть атрибуты. d — неверно: `lambda x: x * 2` — анонимная функция. Именно поэтому можно писать `sorted(users, key=lambda u: u["age"])`.',
              },
            },
            {
              id: 'py-l19-s5',
              title: 'Практика: замыкание',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'def make_greeter(greeting):\n    def inner(name):\n        # верните f"{greeting}, {name}"\n        pass\n    return inner\n',
                    task: 'Допишите `inner` так, чтобы он возвращал `f"{greeting}, {name}"`. Создайте `greet = make_greeter("Hi")` и напечатайте `greet("Anna")`.',
                    solution:
                      'def make_greeter(greeting):\n    def inner(name):\n        return f"{greeting}, {name}"\n    return inner\n\ngreet = make_greeter("Hi")\nprint(greet("Anna"))',
                    expected: { type: 'stdout', value: 'Hi, Anna' },
                    hint: 'inner замыкает greeting из внешней функции',
                  },
                },
                {
                  type: 'p',
                  text: 'Классическая ловушка замыканий — позднее связывание в цикле. Функции запоминают переменную, а не её значение на момент создания: к моменту вызова цикл уже закончился. Лечится аргументом по умолчанию (`i=i`) или `functools.partial` — они фиксируют значение в момент создания.',
                },
                {
                  type: 'code',
                  caption: 'Позднее связывание и его обход',
                  lang: 'python',
                  code: 'funcs = [lambda: i for i in range(3)]\nprint([f() for f in funcs])      # [2, 2, 2]\n\nfuncs = [lambda i=i: i for i in range(3)]\nprint([f() for f in funcs])      # [0, 1, 2]\n\nfrom functools import partial\nfuncs = [partial(lambda i: i, i) for i in range(3)]\nprint([f() for f in funcs])      # [0, 1, 2]',
                },
                {
                  type: 'p',
                  text: 'Второй нюанс — изменяемое значение по умолчанию: `def f(acc=[])` создаёт список один раз при определении функции. Для счётчика без `nonlocal` можно использовать mutable-контейнер, но это хуже читается; предпочтительнее `nonlocal` или класс. Замыкание хранит ссылку, а не копию, поэтому `cell_contents` меняется вместе с внешней переменной — и старое значение не «снимок».',
                },
                {
                  type: 'p',
                  text: 'Для отладки замыканий полезен `inspect.getclosurevars`: он показывает, какие имена замкнуты и чему равны. Если нужно «заморозить» значение, используйте `functools.partial` или аргумент по умолчанию, а не глобальную переменную. И не замыкайте `self` в цикле, создавая методы на лету: все они будут смотреть на последний объект.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l20',
          title: 'Декораторы',
          minutes: 30,
          steps: [
            {
              id: 'py-l20-s1',
              title: 'Как устроен декоратор',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Декоратор — это функция, которая принимает функцию и возвращает новую функцию (обёртку). Синтаксис @decorator — просто сахар: f = decorator(f).',
                },
                {
                  type: 'mermaid',
                  caption: 'Что происходит при вызове декорированной функции',
                  code: `graph LR
                    Client["@timer<br/>def slow_task()"] --> Wrap["wrapper(*args, **kwargs)"]
                    Wrap -->|"1. start = time"| Timer["замер времени"]
                    Wrap -->|"2. result = func(*args)"| Orig["оригинальная slow_task"]
                    Orig -->|"3. return result"| Wrap
                    Wrap -->|"4. print elapsed"| Log["stdout"]
                    Wrap -->|"5. return result"| Out["Результат клиенту"]`
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Декоратор с нуля',
                  code: 'import time\nimport functools\n\ndef timer(func):\n    @functools.wraps(func)         # сохраняет имя, docstring, аннотации\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        result = func(*args, **kwargs)\n        elapsed = time.perf_counter() - start\n        print(f"{func.__name__} заняла {elapsed:.3f} сек")\n        return result\n    return wrapper\n\n@timer\ndef slow_task(n):\n    time.sleep(n)\n    return n * 2\n\nresult = slow_task(0.5)\n# slow_task заняла 0.502 сек\n# result = 1.0',
                },
                {
                  type: 'list',
                  items: [
                    'timer(func) принимает функцию',
                    'wrapper(*args, **kwargs) — принимает любые аргументы и передаёт их в func',
                    '@functools.wraps(func) — сохраняет __name__, __doc__, аннотации. Без него slow_task.__name__ был бы "wrapper"',
                    'return wrapper — вернуть обёртку',
                    '@timer перед def slow_task — эквивалентно slow_task = timer(slow_task)',
                  ],
                },
                {
                  type: 'p',
                  text: 'Декоратор — синтаксический сахар: `@timer def f()` превращается в `f = timer(f)`. Обёртка — замыкание над исходной функцией. `functools.wraps` копирует `__module__`, `__name__`, `__qualname__`, `__doc__`, `__annotations__`, обновляет `__dict__` и ставит `__wrapped__`, благодаря чему `inspect.signature` видит исходную сигнатуру. Без wraps ломаются pytest-сбор тестов, Sphinx-документация и IDE-подсказки.',
                },
                {
                  type: 'code',
                  caption: 'wraps и интроспекция',
                  lang: 'python',
                  code: 'import functools\nimport inspect\n\ndef trace(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        print(\'->\', func.__name__, args, kwargs)\n        return func(*args, **kwargs)\n    return wrapper\n\n@trace\ndef add(a: int, b: int = 0) -> int:\n    \'Складывает числа.\'\n    return a + b\n\nprint(add(1, b=2))                 # -> add (1,) {\'b\': 2} / 3\nprint(add.__name__, add.__doc__)   # add Складывает числа.\nprint(add.__wrapped__ is not None) # True\nprint(inspect.signature(add))      # (a: int, b: int = 0) -> int',
                },
                {
                  type: 'p',
                  text: 'Порядок декораторов читается снизу вверх: `@a @b def f` — это `a(b(f))`, то есть `a` оборачивает результат `b`. Декоратор может быть классом с `__call__`; тогда `__init__` получает функцию и параметры, а `__call__` — аргументы вызова. `functools.wraps` работает и в этом случае, если применить его вручную или через `functools.update_wrapper`.',
                },
                {
                  type: 'table',
                  head: ['Атрибут', 'Зачем копируется'],
                  rows: [
                    ['__name__, __qualname__', 'pytest и логи видят настоящее имя'],
                    ['__doc__', 'справка и документация'],
                    ['__annotations__', 'типы для mypy и IDE'],
                    ['__dict__', 'пользовательские атрибуты функции'],
                    ['__wrapped__', 'inspect добирается до оригинала'],
                  ],
                },
              ],
            },
            {
              id: 'py-l20-s2',
              title: 'Декораторы с параметрами',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Декоратор с аргументом — три уровня вложенности',
                  code: 'import functools\nimport time\n\ndef retry(times=3, delay=1):\n    def decorator(func):\n        @functools.wraps(func)\n        def wrapper(*args, **kwargs):\n            for attempt in range(1, times + 1):\n                try:\n                    return func(*args, **kwargs)\n                except Exception as e:\n                    if attempt == times:\n                        raise\n                    print(f"Попытка {attempt} упала: {e}. Повтор через {delay}с")\n                    time.sleep(delay)\n        return wrapper\n    return decorator\n\n@retry(times=5, delay=0.1)\ndef fetch_user(user_id):\n    print(f"Запрос user {user_id}")\n    raise ConnectionError("server unavailable")\n\n# Попытка 1 упала: server unavailable. Повтор через 0.1с\n# ... 5 раз, затем ConnectionError',
                },
                {
                  type: 'p',
                  text: 'С параметрами декоратор становится трёхуровневым: retry(times) → decorator(func) → wrapper(*args). Это стандартный паттерн, который встречается в pytest, Django, FastAPI.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Готовые декораторы из стандартной библиотеки',
                  code: 'import functools\n\n# lru_cache — кэширует результаты\n@functools.lru_cache(maxsize=128)\ndef slow_calc(n):\n    print("считаю...")\n    return n * n\n\nslow_calc(10)   # считаю... 100\nslow_calc(10)   # 100 (из кэша, без print)\n\n# property — превращает метод в атрибут\nclass User:\n    def __init__(self, first, last):\n        self.first = first\n        self.last = last\n\n    @property\n    def full_name(self):\n        return f"{self.first} {self.last}"\n\nu = User("Анна", "Иванова")\nprint(u.full_name)    # Анна Иванова (без скобок!)\n\n# staticmethod и classmethod\nclass Cart:\n    @staticmethod\n    def validate_price(p):\n        return p >= 0\n\n    @classmethod\n    def empty(cls):\n        return cls()',
                },
                {
                  type: 'p',
                  text: 'Декоратор с параметрами — фабрика: внешняя функция принимает настройки и возвращает декоратор. Отсюда три уровня: `retry(times=3)` → `decorator(func)` → `wrapper(*args)`. Ошибка новичка — забыть вызвать фабрику: `@retry` вместо `@retry()` передаст функцию в параметр `times`, и декоратор сломается на первом же вызове.',
                },
                {
                  type: 'code',
                  caption: 'Параметризованный retry',
                  lang: 'python',
                  code: 'import functools\n\ndef retry(times=3, exceptions=(Exception,)):\n    def decorator(func):\n        @functools.wraps(func)\n        def wrapper(*args, **kwargs):\n            for attempt in range(1, times + 1):\n                try:\n                    return func(*args, **kwargs)\n                except exceptions:\n                    if attempt == times:\n                        raise\n        return wrapper\n    return decorator\n\n@retry(times=2, exceptions=(ConnectionError,))\ndef fetch():\n    raise ConnectionError(\'нет сети\')\n\ntry:\n    fetch()\nexcept ConnectionError as e:\n    print(e)      # нет сети (после 2 попыток)',
                },
                {
                  type: 'p',
                  text: 'Класс-декоратор: `__init__` запоминает функцию, `__call__` реализует обёртку. Если декоратор вешается на метод, нужен `__get__`, иначе `self` не передастся — это делает декоратор дескриптором. Готовые кирпичи: `functools.cached_property` (кэш на экземпляре), `lru_cache`/`cache` (кэш по аргументам), `singledispatch` (перегрузка по типу первого аргумента). Кэш требует хешируемых аргументов, держит ссылки на них и живёт в памяти процесса — для больших объектов и данных, зависящих от запроса, он не подходит.',
                },
                {
                  type: 'code',
                  caption: 'lru_cache: кэш по аргументам',
                  lang: 'python',
                  code: 'import functools\n\n@functools.lru_cache(maxsize=128)\ndef fib(n: int) -> int:\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint(fib(30))              # 832040\nprint(fib.cache_info())     # hits, misses, maxsize, currsize\nfib.cache_clear()',
                },
              ],
            },
            {
              id: 'py-l20-s3',
              title: 'Декораторы в pytest',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'В pytest декораторы используются постоянно: @pytest.fixture, @pytest.mark.parametrize, @pytest.mark.slow, @pytest.mark.skip. Понимание, как они устроены, позволяет писать свои — например, «повторить flaky-тест N раз» или «запускать тест только на CI».',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'pytest: где живут декораторы',
                  code: 'import pytest\n\n# @pytest.fixture — регистрирует функцию как фикстуру\n@pytest.fixture\ndef api_client():\n    return Client(base_url="https://test.example.com")\n\n# @pytest.mark.parametrize — прогоняет тест на наборе данных\n@pytest.mark.parametrize("email, valid", [\n    ("a@b.com", True),\n    ("invalid", False),\n])\ndef test_email(email, valid):\n    assert is_valid_email(email) == valid\n\n# @pytest.mark.slow — кастомный маркер (регистрируется в pytest.ini)\n@pytest.mark.slow\ndef test_heavy_computation():\n    ...\n\n# Свой декоратор: повторять flaky-тест\nimport functools\n\ndef repeat(times):\n    def decorator(func):\n        @functools.wraps(func)\n        def wrapper(*args, **kwargs):\n            last = None\n            for _ in range(times):\n                try:\n                    return func(*args, **kwargs)\n                except AssertionError as e:\n                    last = e\n            raise last\n        return wrapper\n    return decorator\n\n@repeat(3)\ndef test_flaky_ui():\n    ...   # будет выполнен до 3 раз при падении',
                },
                {
                  type: 'note',
                  text: 'В pytest есть готовый плагин pytest-rerunfailures — не надо писать свой repeat. Но на собеседовании «как бы вы написали декоратор для повторного запуска?» — частый вопрос, и ответ требует понимания декораторов.',
                },
                {
                  type: 'p',
                  text: 'Декораторы pytest — те же декораторы, но с побочными эффектами в реестрах плагина. `@pytest.fixture` регистрирует фабрику, `@pytest.mark.parametrize` размножает тест, `@pytest.mark.skipif` и `xfail` вешают условие. Под капотом pytest собирает объекты `Function` и смотрит на `pytestmark` и атрибуты функции, поэтому `functools.wraps` и корректные аннотации здесь особенно важны.',
                },
                {
                  type: 'code',
                  caption: 'parametrize, skipif и xfail',
                  lang: 'python',
                  code: 'import sys\nimport pytest\n\n@pytest.mark.parametrize(\'email, valid\', [\n    pytest.param(\'a@b.com\', True, id=\'ok\'),\n    pytest.param(\'invalid\', False, id=\'no-at\'),\n])\ndef test_email(email, valid):\n    assert (\'@\' in email) == valid\n\n@pytest.mark.skipif(sys.version_info < (3, 11), reason=\'нужен TaskGroup\')\ndef test_taskgroup():\n    ...\n\n@pytest.mark.xfail(raises=ZeroDivisionError, strict=True)\ndef test_division():\n    1 / 0',
                },
                {
                  type: 'p',
                  text: 'Маркеры надо регистрировать в конфиге (`markers = slow: долгие тесты`), иначе `--strict-markers` превратит опечатку в ошибку — это защита от «маркер есть, а тесты по нему не отбираются». `pytest -m \'not slow\'` исключает группу. `parametrize(..., indirect=True)` передаёт параметр не в тест, а в фикстуру — удобно, когда от значения зависит setup. `pytest.param(..., marks=pytest.mark.skip)` пропускает один набор данных, не весь тест.',
                },
                {
                  type: 'table',
                  head: ['Декоратор', 'Что делает', 'Подводный камень'],
                  rows: [
                    ['@pytest.fixture', 'регистрирует фабрику по имени', 'имя важнее импорта'],
                    ['@pytest.mark.parametrize', 'размножает тест по данным', 'несколько декораторов дают произведение'],
                    ['@pytest.mark.skipif', 'пропускает по условию', 'условие вычисляется при сборе'],
                    ['@pytest.mark.xfail', 'ожидает падение', 'strict превращает XPASS в провал'],
                    ['@pytest.mark.usefixtures', 'подключает фикстуру без аргумента', 'не видно в сигнатуре теста'],
                  ],
                },
              ],
            },
            {
              id: 'py-l20-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен @functools.wraps(func) в декораторе?',
                options: [
                  { id: 'a', text: 'Ускоряет выполнение' },
                  { id: 'b', text: 'Сохраняет имя, docstring и аннотации оригинальной функции' },
                  { id: 'c', text: 'Логирует вызовы' },
                  { id: 'd', text: 'Он обязателен по синтаксису' },
                ],
                correct: ['b'],
                explanation:
                  'Без wraps обёрнутая функция «потеряет лицо»: __name__ станет "wrapper", __doc__ пустой, аннотации пропадут. Для pytest это критично: он собирает тесты по имени и смотрит на аннотации. functools.wraps восстанавливает метаданные.',
              },
            },
            {
              id: 'py-l20-s5',
              title: 'Практика: декоратор',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'import functools\n\ndef double(func):\n    # верните обёртку, удваивающую результат func\n    pass\n\n@double\ndef add(a, b):\n    return a + b\n',
                    task: 'Допишите декоратор `double` — он вызывает `func(*args, **kwargs)` и удваивает результат. После декорирования `add(2, 3)` должно вернуть `10`. Сохраните результат в переменную `result`.',
                    solution:
                      'import functools\n\ndef double(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        return func(*args, **kwargs) * 2\n    return wrapper\n\n@double\ndef add(a, b):\n    return a + b\n\nresult = add(2, 3)',
                    expected: { type: 'variable', name: 'result', value: 10 },
                    hint: 'wrapper(*args, **kwargs) вызывает func и умножает результат на 2',
                  },
                },
                {
                  type: 'p',
                  text: 'Практика декоратора проверяет три вещи: умение принять любые аргументы (`*args, **kwargs`), вернуть результат исходной функции и сохранить метаданные. Если декоратор что-то считает (вызовы, время), счётчик должен жить в замыкании или в атрибуте обёртки, а не в глобальной переменной — иначе два декорированных объекта начнут делить состояние.',
                },
                {
                  type: 'code',
                  caption: 'Счётчик вызовов в атрибуте обёртки',
                  lang: 'python',
                  code: 'import functools\n\ndef counted(func):\n    @functools.wraps(func)\n    def wrapper(*args, **kwargs):\n        wrapper.calls += 1\n        return func(*args, **kwargs)\n    wrapper.calls = 0\n    return wrapper\n\n@counted\ndef add(a, b):\n    return a + b\n\nadd(1, 2)\nadd(2, 3)\nprint(add.calls)      # 2\nprint(add(4, 5))      # 9 — результат не потерян',
                },
                {
                  type: 'p',
                  text: 'Если декоратор применяется к методу, `*args` уже содержит `self`; дополнительная магия не нужна, пока вы не заменяете декоратор классом. Для параметризованной версии не забудьте два `return`: внутренний возвращает `wrapper`, внешний — `decorator`. И помните: `@functools.wraps` нужно ставить на `wrapper`, а не на сам декоратор, иначе метаданные скопируются не туда.',
                },
                {
                  type: 'p',
                  text: 'Проверяйте декоратор юнит-тестом: `decorated.__name__ == \'add\'`, `decorated(2, 3) == 5`, `decorated.__wrapped__ is add`. Этого достаточно, чтобы поймать потерю аргументов, результата и метаданных — три самые частые ошибки в самодельных декораторах.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l21',
          title: 'Генераторы',
          minutes: 25,
          steps: [
            {
              id: 'py-l21-s1',
              title: 'yield вместо return',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Генератор — функция с yield. При вызове она не выполняется сразу, а возвращает объект-генератор, который выдаёт значения по одному. Это экономит память: не надо создавать список из миллиона элементов — можно обрабатывать по одному.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Список vs генератор',
                  code: '# Список: сразу все значения в памяти\nsquares_list = [x * x for x in range(10_000_000)]   # ~80 МБ\n\n# Генератор: значение по требованию\nsquares_gen = (x * x for x in range(10_000_000))     # ~200 байт\n\n# Или функцией\ndef squares(n):\n    for i in range(n):\n        yield i * i\n\nfor val in squares(5):\n    print(val)     # 0, 1, 4, 9, 16',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Практика: чтение большого файла',
                  code: 'def read_lines(path):\n    """Читает файл построчно, не загружая его целиком"""\n    with open(path, encoding="utf-8") as f:\n        for line in f:\n            yield line.rstrip()\n\n# Для файла в 10 ГБ — не упадёт по памяти\nfor line in read_lines("huge.log"):\n    if "ERROR" in line:\n        print(line)',
                },
                {
                  type: 'note',
                  text: 'Генератор одноразовый: пройдёт цикл — закончится. Повторно использовать нельзя, надо создавать заново. Это частая ошибка: сохранили gen = squares(5), прошлись в for — второй for уже пустой.',
                },
                {
                  type: 'p',
                  text: 'Итерация — протокол из двух методов: `__iter__` возвращает итератор, `__next__` отдаёт следующее значение или бросает `StopIteration`. `for` вызывает `iter(obj)` один раз, затем `next()` до исключения. Генератор — готовая реализация протокола: Python создаёт объект-генератор, который хранит кадр функции и точку остановки. Поэтому генератор нельзя «перемотать»: кадр один.',
                },
                {
                  type: 'code',
                  caption: 'Свой итератор vs генератор',
                  lang: 'python',
                  code: 'class Countdown:\n    def __init__(self, start):\n        self.current = start\n    def __iter__(self):\n        return self\n    def __next__(self):\n        if self.current <= 0:\n            raise StopIteration\n        self.current -= 1\n        return self.current + 1\n\nprint(list(Countdown(3)))   # [3, 2, 1]\n\ndef countdown(start):\n    while start > 0:\n        yield start\n        start -= 1\n\nprint(list(countdown(3)))   # [3, 2, 1]\ng = countdown(3)\nprint(next(g), next(g), next(g))   # 3 2 1',
                },
                {
                  type: 'p',
                  text: '`iter()` умеет работать и с последовательностями: если у объекта нет `__iter__`, но есть `__getitem__`, Python создаёт итератор по индексам — устаревший, но рабочий протокол. Генератор имеет атрибуты `gi_frame`, `gi_code`, `gi_state`; после исчерпания `gi_frame` становится `None`. `StopIteration`, выброшенный внутри генератора, с Python 3.7 превращается в `RuntimeError`, поэтому завершайте генератор обычным `return`.',
                },
                {
                  type: 'table',
                  head: ['Выражение', 'Что вернёт'],
                  rows: [
                    ['iter([1, 2])', 'list_iterator (не список)'],
                    ['iter(generator)', 'сам генератор'],
                    ['iter(Countdown(3))', 'self из __iter__'],
                    ['next(g) после конца', 'StopIteration'],
                    ['len(generator)', 'TypeError: длины нет'],
                  ],
                },
              ],
            },
            {
              id: 'py-l21-s2',
              title: 'Генераторные выражения и yield from',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Генераторные выражения в действии',
                  code: '# sum, max, min, any, all принимают генераторы\ntotal = sum(x * x for x in range(100))    # без списка\nhas_errors = any("ERROR" in line for line in read_lines("app.log"))\nall_valid = all(is_valid(x) for x in data)\n\n# Цепочка генераторов: ленивая обработка\ndef numbers():\n    yield from range(10)        # yield from — «передать» все значения\n\nnumbers()\n# Эквивалент:\n# for i in range(10): yield i',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Бесконечный генератор',
                  code: 'def fibonacci():\n    a, b = 0, 1\n    while True:                # бесконечно!\n        yield a\n        a, b = b, a + b\n\nfib = fibonacci()\n# Берём только первые 10 — остальное не вычисляется\nfirst_10 = [next(fib) for _ in range(10)]\n# [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]',
                },
                {
                  type: 'note',
                  text: 'Генератор идеален для обработки логов, потоков данных, пагинации API. Если функция возвращает «потенциально бесконечную» последовательность — это должен быть генератор, не список.',
                },
                {
                  type: 'p',
                  text: '`yield from` — не «сахар для цикла», а делегирование: генератор передаёт вложенному `send`, `throw` и `close` и возвращает его `return`-значение. Генераторное выражение `(x for x in it)` вычисляет первый итерируемый объект сразу, а выражения внутри — лениво. `send()` позволяет не только читать, но и передавать данные в генератор — на этом строились корутины до async/await.',
                },
                {
                  type: 'code',
                  caption: 'Двусторонний генератор: send и return',
                  lang: 'python',
                  code: 'def inner():\n    received = yield 1\n    yield received * 2\n    return \'done\'\n\ndef outer():\n    result = yield from inner()\n    print(\'inner вернул:\', result)\n\ng = outer()\nprint(next(g))       # 1\nprint(g.send(10))    # 20\ntry:\n    next(g)\nexcept StopIteration:\n    pass            # inner вернул: done',
                },
                {
                  type: 'p',
                  text: '`send(None)` эквивалентен `next()`. `throw()` поднимает исключение в точке `yield`, `close()` генерирует `GeneratorExit`. `yield from` удобен для рекурсивного обхода дерева и делегирования подгенераторам; для плоского потока он заменяет вложенный `for`. Возвращаемое значение вложенного генератора доступно только через `yield from` — обычный `for` его теряет.',
                },
                {
                  type: 'code',
                  caption: 'Ленивый конвейер на генераторах',
                  lang: 'python',
                  code: 'def read(lines):\n    yield from (line.strip() for line in lines)\n\ndef only_errors(lines):\n    for line in lines:\n        if \'ERROR\' in line:\n            yield line\n\nlines = [\'ok\', \' ERROR: db \', \'ERROR: net\']\nprint(list(only_errors(read(lines))))\n# [\'ERROR: db\', \'ERROR: net\']',
                },
              ],
            },
            {
              id: 'py-l21-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'В чём главное преимущество генератора перед списком?',
                options: [
                  { id: 'a', text: 'Он быстрее' },
                  { id: 'b', text: 'Он не хранит все значения в памяти — вычисляет по требованию' },
                  { id: 'c', text: 'Его можно использовать повторно' },
                  { id: 'd', text: 'Он работает только с числами' },
                ],
                correct: ['b'],
                explanation:
                  'Генератор выдаёт по одному значению, не создавая список. Для 10 миллионов элементов — разница в 80 МБ vs 200 байт. Скорость примерно та же (а иногда медленнее), зато памяти — в разы меньше. И повторно использовать нельзя — только создать новый.',
              },
            },
            {
              id: 'py-l21-s4',
              title: 'Проверь себя: свойства генератора',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о генераторах верны?',
                options: [
                  { id: 'a', text: 'Генератор одноразовый: пройдя цикл, повторно его не пройти' },
                  { id: 'b', text: 'Генератор экономит память — значения вычисляются по требованию' },
                  { id: 'c', text: 'Генератор поддерживает индексацию: gen[0]' },
                  { id: 'd', text: 'Генератор можно превратить в список через list(gen)' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'a — одноразовый, второй `for` пустой. b — ленивый, экономит память. c — неверно: `gen[0]` бросает TypeError, генератор не последовательность. d — `list(gen)` работает, но «съест» всю память, обнулив смысл генератора. Правило: если нужен повторный проход — сохраните в список; если один проход по огромным данным — генератор.',
              },
            },
            {
              id: 'py-l21-s5',
              title: 'Практика: генератор',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'def squares(n):\n    # выдайте i * i для i от 0 до n - 1\n    pass\n',
                    task: 'Допишите генератор `squares(n)`, который выдаёт квадраты чисел от 0 до n-1. Соберите первые 5 значений в список `result` и напечатайте его.',
                    solution:
                      'def squares(n):\n    for i in range(n):\n        yield i * i\n\nresult = list(squares(5))\nprint(result)',
                    expected: { type: 'stdout', value: '[0, 1, 4, 9, 16]' },
                    hint: 'yield i * i внутри for i in range(n)',
                  },
                },
                {
                  type: 'p',
                  text: 'Практика генератора — про ленивость и одноразовость. `list(gen)` материализует всё: для 10 миллионов элементов вы получите те же 80 МБ, от которых убегали. Генератор нельзя индексировать и нельзя пройти дважды; если нужен повторный проход — сохраните данные или сделайте фабрику, возвращающую новый генератор.',
                },
                {
                  type: 'code',
                  caption: 'Одноразовость и отсутствие индексации',
                  lang: 'python',
                  code: 'def squares(n):\n    for i in range(n):\n        yield i * i\n\ng = squares(5)\nprint(next(g), next(g))      # 0 1\nprint(list(g))               # [4, 9, 16] — остаток\nprint(list(g))               # [] — уже исчерпан\n\ntry:\n    g[0]\nexcept TypeError as e:\n    print(\'нет индексации:\', e)',
                },
                {
                  type: 'p',
                  text: 'Генераторное выражение — не «кортежное»: `(x for x in ...)` — генератор, `(x,)` — кортеж. Если генератор используется в `sum`/`any`/`all`, лишние скобки не нужны. И ещё: исключение внутри генератора завершает его навсегда — повторный `next` даст `StopIteration`, а не повторную ошибку.',
                },
                {
                  type: 'p',
                  text: 'Если нужно взять первые N значений, не материализуя всё, используйте `itertools.islice(gen, N)`; `next(gen, default)` читает один элемент без исключения. Для отладки печатайте `gen.gi_frame.f_lineno` — номер строки показывает, где генератор остановился. И помните: `return` в генераторе завершает его, а `raise StopIteration` внутри превращается в `RuntimeError`.',
                },
              ],
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m3 — Async/await (было py-m7)
    // ─────────────────────────────────────────────
    {
      id: 'py-a-m3',
      title: 'Async/await: асинхронность',
      lessons: [
        {
          id: 'py-l22',
          title: 'Зачем async и как работает event loop',
          minutes: 25,
          steps: [
            {
              id: 'py-l22-s1',
              title: 'I/O-bound vs CPU-bound',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Программа может «тормозить» по двум причинам: ждёт (сеть, диск, БД) — это I/O-bound, или считает (CPU, математика) — это CPU-bound. Async помогает в первом случае: пока один запрос ждёт ответа, event loop запускает другой. CPU-bound async не ускорит — там нужен multiprocessing.',
                },
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Задача', 'Тип', 'Инструмент'],
                  rows: [
                    ['HTTP-запросы к API', 'I/O', 'async / aiohttp / httpx'],
                    ['Запросы к БД', 'I/O', 'async / asyncpg / aiosqlite'],
                    ['Чтение файлов', 'I/O', 'async / aiofiles'],
                    ['Парсинг огромного JSON', 'CPU', 'multiprocessing'],
                    ['Обработка изображений', 'CPU', 'multiprocessing / C-расширения'],
                    ['Тесты на Selenium/Playwright', 'I/O', 'sync проще (auto-waiting внутри)'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Async не «магически ускоряет» — он позволяет делать несколько I/O одновременно в одном потоке. Если задача упирается в CPU (вычисления) — async бесполезен, Python в одном потоке всё равно выполнит одно ядро.',
                },
                {
                  type: 'p',
                  text: 'Разница между I/O-bound и CPU-bound — в том, чего ждёт программа. I/O-bound тратит время на ожидание внешнего события; процессор простаивает, и это время можно занять другими задачами. CPU-bound упирается в вычисления; параллелизм возможен только на нескольких ядрах. Отсюда закон Литтла: пропускная способность = параллельность / среднее время ответа — при 50 одновременных запросах по 100 мс получаем около 500 RPS.',
                },
                {
                  type: 'table',
                  head: ['Тип', 'Что делает процессор', 'Кто поможет', 'Предел ускорения'],
                  rows: [
                    ['I/O-bound', 'простаивает в ожидании', 'asyncio, потоки', 'число одновременных операций'],
                    ['CPU-bound', 'загружен на 100%', 'процессы, C-расширения', 'число ядер'],
                    ['Смешанный', 'частично', 'разделить слои', 'закон Амдала'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Закон Амдала: если доля работы p параллелится на N ядрах, ускорение не больше 1 / ((1 - p) + p / N). При p = 0,9 и N → ∞ предел — 10×. Поэтому «кинуть больше потоков» не спасает, если половина работы последовательна. Async не увеличивает пропускную способность CPU-задачи: он лишь переключает ожидание.',
                },
                {
                  type: 'code',
                  caption: 'Замер: ожидание против счёта',
                  lang: 'python',
                  code: 'import time\n\ndef io_task():\n    time.sleep(0.1)          # ждём сеть\n\ndef cpu_task(n=1_000_000):\n    return sum(i * i for i in range(n))\n\nt = time.perf_counter()\nfor _ in range(10):\n    io_task()\nprint(\'I/O последовательно:\', round(time.perf_counter() - t, 2))\n\nt = time.perf_counter()\ncpu_task()\nprint(\'CPU:\', round(time.perf_counter() - t, 2))',
                },
              ],
            },
            {
              id: 'py-l22-s2',
              title: 'Event loop и корутины',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Event loop: пока одна корутина ждёт, работает другая',
                  code: 'sequenceDiagram\n  participant EL as Event Loop\n  participant T1 as Task 1\n  participant T2 as Task 2\n  EL->>T1: запустить\n  T1->>EL: await (I/O)\n  EL->>T2: пока T1 ждёт — запустить T2\n  T2->>EL: await (I/O)\n  Note over EL: ждёт завершения I/O\n  EL-->>T1: результат готов\n  T1->>EL: продолжить\n  EL-->>T2: результат готов\n  T2->>EL: продолжить',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Первая корутина',
                  code: 'import asyncio\n\nasync def greet(name):\n    print(f"Начинаю для {name}")\n    await asyncio.sleep(1)       # ← await: «жди, не блокируй»\n    print(f"Готово для {name}")\n    return f"Привет, {name}"\n\n# Запуск\nasync def main():\n    result = await greet("Анна")\n    print(result)\n\nasyncio.run(main())\n# Начинаю для Анна\n# (1 секунда паузы, но event loop может делать другое)\n# Готово для Анна\n# Привет, Анна',
                },
                {
                  type: 'list',
                  items: [
                    'async def — объявляет корутину',
                    'await — «подожди, но не блокируй» (передай управление event loop)',
                    'asyncio.run(main()) — запускает event loop и выполняет main',
                    'Внутри корутины НЕЛЬЗЯ вызывать блокирующие функции без await (time.sleep блокирует, asyncio.sleep — нет)',
                    'asyncio.sleep(1) — «подожди секунду, но пусть другие корутины поработают»',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если внутри async def написать time.sleep(1) вместо await asyncio.sleep(1) — весь event loop встанет на секунду. Все остальные корутины ждут. Это главная ошибка новичков в async: блокирующие вызовы в async-коде убивают всю выгоду.',
                },
                {
                  type: 'p',
                  text: 'Event loop — однопоточный планировщик. Он держит очередь готовых колбэков и селектор (epoll/kqueue/IOCP). Цикл: забрать готовые события, выполнить колбэки до первой точки `await`, отдать управление ОС, если готовых задач нет. `await` приостанавливает корутину, сохраняя её кадр, и возвращает управление циклу; возобновление ставит задачу обратно в очередь.',
                },
                {
                  type: 'code',
                  caption: 'Порядок запуска: create_task и await',
                  lang: 'python',
                  code: 'import asyncio\n\nasync def fetch(name):\n    print(\'start\', name)\n    await asyncio.sleep(0.1)   # уступаем управление\n    print(\'end\', name)\n    return name\n\nasync def main():\n    task = asyncio.create_task(fetch(\'A\'))  # планируем\n    await fetch(\'B\')                        # выполняем сейчас\n    print(await task)\n\nasyncio.run(main())\n# start B -> start A -> end B -> end A -> A',
                },
                {
                  type: 'p',
                  text: 'Блокирующий вызов (`time.sleep`, `requests.get`, тяжёлый `json.loads`) останавливает весь цикл: другие корутины не выполняются. Лечится `await asyncio.to_thread(func, ...)` или `loop.run_in_executor`, которые уводят вызов в пул потоков. С версии 3.11 для таймаутов есть `async with asyncio.timeout(seconds)`, а `asyncio.wait_for` остаётся для точечных случаев.',
                },
                {
                  type: 'list',
                  items: [
                    'await — точка передачи управления, а не «сон»',
                    'create_task — запустить корутину конкурентно и получить Task',
                    'asyncio.sleep — неблокирующая пауза, time.sleep — блокирует цикл',
                    'to_thread / run_in_executor — мост к блокирующему коду',
                    'asyncio.run — создать цикл, выполнить корутину, закрыть цикл',
                  ],
                },
              ],
            },
            {
              id: 'py-l22-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `await` в асинхронной функции?',
                options: [
                  { id: 'a', text: 'Блокирует выполнение до готовности' },
                  { id: 'b', text: 'Передаёт управление event loop, позволяя выполнять другие корутины' },
                  { id: 'c', text: 'Запускает функцию в отдельном потоке' },
                  { id: 'd', text: 'Ускоряет вычисления' },
                ],
                correct: ['b'],
                explanation:
                  'await не блокирует — он «уступает» управление, пока ждёт результата. Event loop может запустить другую корутину. Именно поэтому 100 HTTP-запросов через await идут параллельно в одном потоке.',
              },
            },
            {
              id: 'py-l22-s4',
              title: 'Проверь себя: I/O vs CPU',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Для каких задач async даст реальное ускорение? (выберите все подходящие)',
                options: [
                  { id: 'a', text: 'Много параллельных HTTP-запросов к API' },
                  { id: 'b', text: 'Много запросов к PostgreSQL' },
                  { id: 'c', text: 'Парсинг 10 GB JSON в памяти' },
                  { id: 'd', text: 'Загрузка 100 файлов по сети' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'a, b, d — I/O-bound: пока один запрос/файл ждёт сеть, event loop запускает следующий. Парсинг JSON в памяти (c) — CPU-bound: тут async не поможет, нужен multiprocessing. Правило: «ждём» — async, «считаем» — процессы.',
              },
            },
            {
              id: 'py-l22-s5',
              title: 'Практика: async / await',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'import asyncio\n\nasync def main():\n    # напечатайте start, подождите 0.1, напечатайте end\n    pass\n\n# asyncio.run(main())\n',
                    task: 'Напишите `async def main()`, которая печатает `start`, ждёт `await asyncio.sleep(0.1)`, печатает `end`. Запустите через `asyncio.run(main())`.',
                    solution:
                      'import asyncio\n\nasync def main():\n    print("start")\n    await asyncio.sleep(0.1)\n    print("end")\n\nasyncio.run(main())',
                    expected: { type: 'stdout', value: 'start\nend' },
                    hint: 'import asyncio, await asyncio.sleep(0.1), asyncio.run(main())',
                  },
                },
                {
                  type: 'p',
                  text: 'Корутина — это объект: вызов `async def` не выполняет тело, а создаёт coroutine. Пока её не передали в `await`, `asyncio.run` или `create_task`, она не начнётся; если объект уничтожить невыполненным, Python выдаст `RuntimeWarning: coroutine was never awaited`. Это самая частая ошибка при переходе на async.',
                },
                {
                  type: 'code',
                  caption: 'Корутина и цикл',
                  lang: 'python',
                  code: 'import asyncio\n\nasync def hello():\n    return \'hi\'\n\nasync def main():\n    coro = hello()\n    print(type(coro))\n    print(await coro)\n\nasyncio.run(main())\n# <class \'coroutine\'>\n# hi',
                },
                {
                  type: 'p',
                  text: '`asyncio.run` создаёт и закрывает цикл, поэтому вызывать его внутри уже работающего цикла нельзя (`RuntimeError: asyncio.run() cannot be called from a running event loop`). В Jupyter и pytest-asyncio цикл уже запущен — используйте `await` напрямую. И не смешивайте sync/async: цикл внутри фикстуры и цикл теста — разные, объекты между ними переносить нельзя.',
                },
                {
                  type: 'p',
                  text: 'С Python 3.11 есть `asyncio.Runner`: он позволяет выполнить несколько корутин в одном цикле и корректно закрыть его. В тестах циклом управляет плагин, поэтому создавать свой через `asyncio.run` внутри теста нельзя — это типичная причина `RuntimeError` и «висящих» задач. В приложении держите один `asyncio.run` на точку входа: вложенные циклы и повторные запуски почти всегда означают ошибку архитектуры.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l23',
          title: 'Параллельные задачи: gather, TaskGroup',
          minutes: 30,
          steps: [
            {
              id: 'py-l23-s1',
              title: 'asyncio.gather — параллельно',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Последовательно vs gather',
                  code: 'graph LR\n  subgraph Seq["Последовательно — 3 сек"]\n    A1["fetch a"] --> A2["fetch b"] --> A3["fetch c"]\n  end\n  subgraph Par["gather — 1 сек"]\n    P1["fetch a"]\n    P2["fetch b"]\n    P3["fetch c"]\n  end',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Последовательно vs параллельно',
                  code: 'import asyncio\nimport time\n\nasync def fetch(url):\n    await asyncio.sleep(1)      # имитация HTTP-запроса\n    return f"data from {url}"\n\nasync def sequential():\n    start = time.perf_counter()\n    results = []\n    for url in ["a", "b", "c"]:\n        results.append(await fetch(url))   # ждём каждый\n    print(f"Последовательно: {time.perf_counter() - start:.1f} сек")\n    return results\n\nasync def concurrent():\n    start = time.perf_counter()\n    results = await asyncio.gather(\n        fetch("a"),\n        fetch("b"),\n        fetch("c"),\n    )\n    print(f"Параллельно: {time.perf_counter() - start:.1f} сек")\n    return results\n\nasyncio.run(sequential())    # ~3.0 сек\nasyncio.run(concurrent())    # ~1.0 сек',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'asyncio.gather с обработкой ошибок',
                  code: 'async def safe_fetch(url):\n    try:\n        return await fetch(url)\n    except Exception as e:\n        return f"ERROR: {e}"\n\n# return_exceptions=True — не падать на первой ошибке\nresults = await asyncio.gather(\n    fetch("a"),\n    fetch("broken"),\n    fetch("c"),\n    return_exceptions=True,\n)\nfor r in results:\n    if isinstance(r, Exception):\n        print(f"Ошибка: {r}")\n    else:\n        print(r)',
                },
                {
                  type: 'note',
                  text: 'gather по умолчанию пробрасывает первое исключение наверх и отменяет остальные задачи. С return_exceptions=True — собирает все результаты, ошибки остаются как объекты Exception в списке. Для тестов это удобнее: видно все проблемы, а не только первую.',
                },
                {
                  type: 'p',
                  text: '`asyncio.gather` превращает корутины в `Task` (если они ещё не Task) и запускает их конкурентно. Результаты возвращаются в порядке аргументов, а не завершения. Без `return_exceptions=True` первое исключение пробрасывается в точку `await`, но остальные задачи не отменяются автоматически — они продолжают работать, пока жив цикл. Это ключевое отличие от `TaskGroup`.',
                },
                {
                  type: 'code',
                  caption: 'gather: параллельный запуск и порядок результатов',
                  lang: 'python',
                  code: 'import asyncio\n\nasync def fetch(name, delay):\n    await asyncio.sleep(delay)\n    print(\'done\', name)\n    return name\n\nasync def main():\n    results = await asyncio.gather(\n        fetch(\'A\', 0.2),\n        fetch(\'B\', 0.1),\n        fetch(\'C\', 0.3),\n    )\n    print(results)      # [\'A\', \'B\', \'C\'] — порядок аргументов\n\nasyncio.run(main())\n# done B -> done A -> done C -> [\'A\', \'B\', \'C\']',
                },
                {
                  type: 'p',
                  text: '`create_task` — когда нужен контроль: задачу можно отменить (`task.cancel()`), дождаться (`await task`), проверить `task.done()`. `gather(*[create_task(...)])` — то же, но явно. `Task.cancel()` не убивает мгновенно: она ставит `CancelledError` в точку `await`, и корутина должна дать себя отменить, не глотая исключение. `asyncio.shield` защищает критическую операцию от отмены, но не отменяет саму задачу.',
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Порядок результата', 'Ошибки', 'Когда'],
                  rows: [
                    ['gather', 'как в аргументах', 'первое или все при return_exceptions', 'простой параллельный набор'],
                    ['create_task', 'по готовности', 'через await/result', 'нужен контроль и отмена'],
                    ['asyncio.wait', 'множества done/pending', 'разбирать по задачам', 'таймауты, FIRST_COMPLETED'],
                  ],
                },
              ],
            },
            {
              id: 'py-l23-s2',
              title: 'asyncio.TaskGroup (Python 3.11+)',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'TaskGroup — более безопасный gather',
                  code: 'async def main():\n    async with asyncio.TaskGroup() as tg:\n        t1 = tg.create_task(fetch("a"))\n        t2 = tg.create_task(fetch("b"))\n        t3 = tg.create_task(fetch("c"))\n    # здесь все три уже завершены\n    print(t1.result(), t2.result(), t3.result())\n\n# Если одна задача падает — TaskGroup отменяет остальные\n# и выбрасывает ExceptionGroup (все ошибки сразу)',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Ограничение параллельности: Semaphore',
                  code: 'async def fetch_with_limit(url, sem):\n    async with sem:                  # не больше N одновременно\n        return await fetch(url)\n\nasync def main():\n    sem = asyncio.Semaphore(10)      # 10 одновременных\n    tasks = [fetch_with_limit(f"u{i}", sem) for i in range(100)]\n    results = await asyncio.gather(*tasks)\n    # 100 запросов, но не больше 10 в полёте',
                },
                {
                  type: 'note',
                  text: 'Semaphore — стандартный приём для «не убить сервер». 1000 параллельных запросов положат любой сервер — 10–50 одновременных дадут максимальную пропускную способность без риска. Используйте Semaphore в нагрузочных и API-тестах.',
                },
                {
                  type: 'p',
                  text: '`TaskGroup` (3.11+) — структурный параллелизм: задачи создаются внутри `async with`, и выход из блока гарантирует их завершение. Если одна падает, остальные отменяются, а наружу летит `ExceptionGroup` со всеми ошибками. Это безопаснее `gather`, где «осиротевшие» задачи продолжают работать после первого исключения.',
                },
                {
                  type: 'code',
                  caption: 'TaskGroup и except*',
                  lang: 'python',
                  code: 'import asyncio\n\nasync def boom():\n    await asyncio.sleep(0.1)\n    raise ValueError(\'bad\')\n\nasync def ok():\n    await asyncio.sleep(0.2)\n    return \'ok\'\n\nasync def main():\n    try:\n        async with asyncio.TaskGroup() as tg:\n            tg.create_task(boom())\n            tg.create_task(ok())\n    except* ValueError as group:\n        print(\'ошибок:\', len(group.exceptions))\n\nasyncio.run(main())',
                },
                {
                  type: 'p',
                  text: '`except*` — синтаксис 3.11 для обработки `ExceptionGroup`: он ловит все подходящие исключения и оставляет остальные другим `except*`. Ограничение параллельности — `asyncio.Semaphore`: `async with sem:` вокруг операции, тогда одновременно выполняется не больше N операций. Таймаут — `async with asyncio.timeout(5):`, отмена — `TaskGroup` плюс `cancel()`, защита — `shield`.',
                },
                {
                  type: 'code',
                  caption: 'Semaphore + timeout внутри TaskGroup',
                  lang: 'python',
                  code: 'import asyncio\n\nasync def fetch(url, sem):\n    async with sem:\n        async with asyncio.timeout(5):\n            await asyncio.sleep(0.1)\n            return url\n\nasync def main():\n    sem = asyncio.Semaphore(10)\n    async with asyncio.TaskGroup() as tg:\n        tasks = [tg.create_task(fetch(f\'u{i}\', sem)) for i in range(100)]\n    print(len(tasks), \'готово\')\n\nasyncio.run(main())',
                },
              ],
            },
            {
              id: 'py-l23-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Сколько времени займёт `asyncio.gather(fetch("a"), fetch("b"), fetch("c"))`, если каждый fetch делает `await asyncio.sleep(1)`?',
                options: [
                  { id: 'a', text: '3 секунды — по одной' },
                  { id: 'b', text: '1 секунда — все параллельно' },
                  { id: 'c', text: '0 секунд — вообще без задержки' },
                  { id: 'd', text: 'Зависит от ОС' },
                ],
                correct: ['b'],
                explanation:
                  'gather запускает все три задачи одновременно, все три «ждут» в event loop. Через 1 секунду все три завершатся. Если бы был await в цикле — 3 секунды. Именно поэтому async ускоряет I/O в разы.',
              },
            },
            {
              id: 'py-l23-s4',
              title: 'Проверь себя: gather vs TaskGroup',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о `asyncio.gather` и `asyncio.TaskGroup` верны?',
                options: [
                  { id: 'a', text: 'gather возвращает список результатов в порядке переданных задач' },
                  { id: 'b', text: 'TaskGroup при падении одной задачи отменяет остальные и бросает ExceptionGroup' },
                  { id: 'c', text: 'TaskGroup появился в Python 3.11' },
                  { id: 'd', text: 'gather и TaskGroup взаимозаменяемы без разницы в поведении' },
                ],
                correct: ['a', 'b', 'c'],
                explanation:
                  'gather (a) — список в порядке задач. TaskGroup (b, c) — 3.11+, при ошибке отменяет остальные и бросает ExceptionGroup. Они НЕ взаимозаменяемы (d): gather по умолчанию «падает на первой ошибке, но не отменяет» (если не return_exceptions), TaskGroup — «отменяет всё». Для «все задачи важны» — gather(return_exceptions=True); для «одна упала — всё плохо» — TaskGroup.',
              },
            },
            {
              id: 'py-l23-s5',
              title: 'Практика: asyncio.gather',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'import asyncio\n\nasync def fetch_a():\n    return "a"\n\nasync def fetch_b():\n    return "b"\n\nasync def main():\n    # получите обе через asyncio.gather и напечатайте\n    pass\n\nasyncio.run(main())\n',
                    task: 'Через `asyncio.gather` получите результаты `fetch_a()` и `fetch_b()` и напечатайте список.',
                    solution:
                      'import asyncio\n\nasync def fetch_a():\n    return "a"\n\nasync def fetch_b():\n    return "b"\n\nasync def main():\n    results = await asyncio.gather(fetch_a(), fetch_b())\n    print(results)\n\nasyncio.run(main())',
                    expected: { type: 'stdout', value: "['a', 'b']" },
                    hint: 'await asyncio.gather(coro1, coro2)',
                  },
                },
                {
                  type: 'p',
                  text: 'Практика gather — про два разных порядка: порядок результатов (всегда как в аргументах) и порядок завершения (кто быстрее). Если нужен поток результатов по мере готовности — `asyncio.as_completed` или обработка внутри `TaskGroup`. Для частичных ошибок — `return_exceptions=True`, но тогда проверять `isinstance(r, Exception)` нужно явно.',
                },
                {
                  type: 'code',
                  caption: 'gather и as_completed',
                  lang: 'python',
                  code: 'import asyncio\n\nasync def fetch(name, delay):\n    await asyncio.sleep(delay)\n    return name\n\nasync def main():\n    results = await asyncio.gather(\n        fetch(\'A\', 0.3), fetch(\'B\', 0.1), fetch(\'C\', 0.2)\n    )\n    print(results)                       # [\'A\', \'B\', \'C\']\n\n    for coro in asyncio.as_completed([fetch(\'X\', 0.2), fetch(\'Y\', 0.1)]):\n        print(await coro)                # Y, затем X\n\nasyncio.run(main())',
                },
                {
                  type: 'p',
                  text: '`*[fetch(...) for ...]` — распаковка списка корутин в аргументы gather. Без звёздочки вы передадите один список, и gather попытается его итерировать. При `return_exceptions=False` исключение одной корутины пробрасывается, но остальные задачи остаются в цикле: в тесте добавьте `finally` с отменой задач или используйте `TaskGroup`.',
                },
                {
                  type: 'p',
                  text: '`return_exceptions=True` возвращает `list[T | BaseException]`, поэтому проверяйте `isinstance(r, BaseException)`, а не `Exception`: иначе пропустите `CancelledError`. Для отмены оставшихся задач сохраните их и вызовите `task.cancel()` в `finally` — иначе они продолжат работать после выхода из теста.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l24',
          title: 'Async в автотестах',
          minutes: 30,
          steps: [
            {
              id: 'py-l24-s1',
              title: 'httpx и aiohttp: асинхронные API-клиенты',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'httpx в async-режиме',
                  code: 'import asyncio\nimport httpx\n\nasync def fetch_user(client, user_id):\n    r = await client.get(f"/users/{user_id}")\n    r.raise_for_status()\n    return r.json()\n\nasync def test_all_users(api_client):\n    users = await asyncio.gather(*[\n        fetch_user(api_client, i) for i in range(1, 51)\n    ])\n    assert len(users) == 50\n\nasync def main():\n    async with httpx.AsyncClient(base_url="https://api.example.com") as client:\n        users = await asyncio.gather(*[fetch_user(client, i) for i in range(1, 51)])\n        # 50 запросов параллельно — 1–2 секунды вместо 30+\n        print(f"Получено {len(users)} пользователей")\n\nasyncio.run(main())',
                },
                {
                  type: 'list',
                  items: [
                    'httpx.AsyncClient — аналог requests.Session, но async',
                    'aiohttp.ClientSession — альтернатива, чуть старше',
                    'Параллельные запросы через gather — в 10–30 раз быстрее последовательных',
                    'Не забывайте закрывать клиент: async with или await client.aclose()',
                  ],
                },
                {
                  type: 'p',
                  text: '`httpx.AsyncClient` — не «asyncio-версия get», а пул соединений с настройками. Один клиент на приложение или тестовую сессию: он держит keep-alive соединения, лимиты и таймауты. Создавать клиент на каждый запрос — терять пул и получать лишние TLS-хендшейки. Закрывать обязательно: `async with` или `await client.aclose()`.',
                },
                {
                  type: 'code',
                  caption: 'Клиент с лимитами, таймаутами и HTTP/2',
                  lang: 'python',
                  code: 'import httpx\n\nasync def main():\n    limits = httpx.Limits(max_connections=20, max_keepalive_connections=10)\n    timeout = httpx.Timeout(5.0, connect=2.0)\n    async with httpx.AsyncClient(\n        base_url=\'https://api.example.com\',\n        limits=limits,\n        timeout=timeout,\n        http2=True,\n    ) as client:\n        r = await client.get(\'/users/1\')\n        r.raise_for_status()\n        return r.json()',
                },
                {
                  type: 'p',
                  text: '`raise_for_status()` обязателен: httpx не бросает исключение на 4xx/5xx, в отличие от `requests` с `response.raise_for_status()`, которого тоже нужно вызывать вручную. `http2=True` требует пакета `h2`. Ретраи настраиваются транспортом (`httpx.AsyncHTTPTransport(retries=3)`), а не аргументом клиента. `aiohttp` устроен похоже, но лимиты задаются в `TCPConnector(limit=...)`, а сессия обязана жить внутри `async with`.',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'httpx.AsyncClient', 'aiohttp.ClientSession', 'requests'],
                  rows: [
                    ['Стиль', 'async/await', 'async/await', 'sync'],
                    ['Пул соединений', 'httpx.Limits', 'TCPConnector(limit=...)', 'HTTPAdapter'],
                    ['HTTP/2', 'да, http2=True', 'нет', 'нет'],
                    ['Проверка статуса', 'raise_for_status()', 'raise_for_status()', 'raise_for_status()'],
                    ['Когда', 'новый async-код', 'уже есть в проекте', 'синхронные тесты'],
                  ],
                },
              ],
            },
            {
              id: 'py-l24-s2',
              title: 'pytest-asyncio',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка и настройка',
                  code: 'pip install pytest-asyncio httpx',
                },
                {
                  type: 'code',
                  lang: 'ini',
                  caption: 'pytest.ini',
                  code: '[pytest]\nasyncio_mode = auto    # все async def тесты будут запущены как async',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Async-тесты',
                  code: 'import pytest\nimport httpx\n\n@pytest.fixture\nasync def api_client():\n    async with httpx.AsyncClient(base_url="https://api.example.com") as client:\n        yield client\n\nasync def test_get_user(api_client):\n    r = await api_client.get("/users/1")\n    assert r.status_code == 200\n    assert r.json()["id"] == 1\n\nasync def test_create_many(api_client):\n    import asyncio\n    payloads = [{"name": f"user{i}"} for i in range(20)]\n    responses = await asyncio.gather(*[\n        api_client.post("/users", json=p) for p in payloads\n    ])\n    assert all(r.status_code == 201 for r in responses)',
                },
                {
                  type: 'note',
                  text: 'pytest-asyncio требует либо @pytest.mark.asyncio на каждом async-тесте, либо asyncio_mode = auto в конфиге — тогда все async-тесты запускаются автоматически. Для нового проекта — auto удобнее.',
                },
                {
                  type: 'p',
                  text: '`pytest-asyncio` даёт две модели: strict (по умолчанию) требует `@pytest.mark.asyncio` на каждом async-тесте, auto запускает все `async def test_*` автоматически. Async-фикстуры должны быть async-генераторами с `yield`, а в strict-режиме — помечены `@pytest_asyncio.fixture`. Цикл событий создаётся на тест (по умолчанию), поэтому объекты, привязанные к циклу, между тестами не переживают.',
                },
                {
                  type: 'code',
                  caption: 'Async-фикстура и тест',
                  lang: 'python',
                  code: 'import pytest\nimport httpx\n\n@pytest.fixture\nasync def client():\n    async with httpx.AsyncClient(base_url=\'https://test.local\') as c:\n        yield c\n\nasync def test_user(client):\n    r = await client.get(\'/users/1\')\n    assert r.status_code == 200',
                },
                {
                  type: 'code',
                  caption: 'Конфигурация режима',
                  lang: 'ini',
                  code: '[pytest]\nasyncio_mode = auto\nasyncio_default_fixture_loop_scope = function',
                },
                {
                  type: 'p',
                  text: '`asyncio_default_fixture_loop_scope` задаёт область цикла для фикстур и убирает предупреждение о неопределённом scope. `loop_scope=\'session\'` нужен, если фикстура держит соединение на весь прогон, но тогда все тесты обязаны использовать тот же цикл. Альтернатива плагину — `anyio` (`@pytest.mark.anyio`, параметризация `anyio_backend`), она умеет и asyncio, и trio. В strict-режиме маркер обязателен, в auto — нет; смешивать режимы в одном проекте нельзя. Фикстуру `event_loop` в новых версиях плагина не переопределяют — для области цикла используйте `loop_scope`.',
                },
              ],
            },
            {
              id: 'py-l24-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Когда async даёт реальное ускорение тестов?',
                options: [
                  { id: 'a', text: 'Много независимых HTTP-запросов к API' },
                  { id: 'b', text: 'Много запросов к БД в одном тесте' },
                  { id: 'c', text: 'Тяжёлые вычисления (парсинг, криптография)' },
                  { id: 'd', text: 'UI-тесты на Selenium/Playwright' },
                ],
                correct: ['a', 'b'],
                explanation:
                  'Async ускоряет I/O-bound задачи: HTTP, БД. Для CPU-bound (вычисления) нужен multiprocessing, async не поможет. Для UI-тестов async не нужен — Playwright sync уже использует auto-waiting, async-обёртка только усложнит код.',
              },
            },
            {
              id: 'py-l24-s4',
              title: 'Проверь себя: asyncio_mode',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что делает `asyncio_mode = auto` в pytest.ini?',
                options: [
                  { id: 'a', text: 'Автоматически устанавливает pytest-asyncio при запуске тестов' },
                  { id: 'b', text: 'Запускает все `async def` тесты как async без явного `@pytest.mark.asyncio`' },
                  { id: 'c', text: 'Ускоряет тесты в 10 раз' },
                  { id: 'd', text: 'Отключает async-режим для всех тестов' },
                ],
                correct: ['b'],
                explanation:
                  'asyncio_mode = auto — все `async def test_*` автоматически запускаются в event loop без декоратора. Альтернатива — strict (по умолчанию): тогда нужно писать `@pytest.mark.asyncio` на каждом async-тесте. На новом проекте — auto удобнее, на legacy — strict, чтобы не сломать существующее.',
              },
            },
            {
              id: 'py-l24-s5',
              title: 'Практика: gather-тайминги',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Проверим на числах, почему `gather` быстрее последовательного `await` в цикле. Если каждый запрос «висит» 1 секунду, а запросов 10 — сколько всего времени? Формула: последовательно = N × T, параллельно (gather) = T (при достаточной параллельности).',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'n = 10            # запросов\nt_per = 1.0       # секунд на запрос\n\n# Задача: посчитать, во сколько раз gather быстрее последовательного кода.\n# sequential = n * t_per\n# concurrent = t_per  (при достаточной параллельности)\n# speedup = sequential / concurrent\n# Формат: "<целое>x"\n\nspeedup = None  # TODO\nprint(f"{speedup:.0f}x")\n',
                    task: 'Посчитайте ускорение: `sequential = n × t_per`, `concurrent = t_per`, `speedup = sequential / concurrent`. Выведите с суффиксом `x`, целым числом.',
                    solution:
                      'n = 10\nt_per = 1.0\n\nsequential = n * t_per\nconcurrent = t_per\nspeedup = sequential / concurrent\nprint(f"{speedup:.0f}x")',
                    expected: { type: 'stdout', value: '10x' },
                    hint: 'speedup = (n * t_per) / t_per = n',
                  },
                },
                {
                  type: 'note',
                  text: 'В реальности ускорение чуть меньше `n` — из-за оверхеда на создание задач, ограничений сервера, DNS. На 50 запросах gather даст 10–30×. На 1000 запросах без Semaphore — сервер упадёт, а не ускорится. Правило: Semaphore(10–50) + gather — золотая середина.',
                },
                {
                  type: 'p',
                  text: 'Тайминг конкурентного кода считается волнами: `waves = ceil(n / limit)`, итог ≈ `waves × delay`. При 15 задачах, семафоре 5 и задержке 2 секунды получаем три волны и 6 секунд. Оверхед на создание Task — десятки микросекунд, поэтому на коротких задержках он заметен, а на сетевых — нет.',
                },
                {
                  type: 'code',
                  caption: 'Проверка модели волн на реальном sleep',
                  lang: 'python',
                  code: 'import asyncio\nimport math\nimport time\n\nasync def fetch(sem, delay):\n    async with sem:\n        await asyncio.sleep(delay)\n\nasync def run(n, limit, delay):\n    sem = asyncio.Semaphore(limit)\n    start = time.perf_counter()\n    await asyncio.gather(*(fetch(sem, delay) for _ in range(n)))\n    return time.perf_counter() - start\n\nn, limit, delay = 15, 5, 0.2\nelapsed = asyncio.run(run(n, limit, delay))\nprint(f\'волн: {math.ceil(n / limit)}, факт: {elapsed:.2f} c\')\n# волн: 3, факт: ~0.60 c',
                },
                {
                  type: 'p',
                  text: 'На реальной сети модель ломается о три вещи: ограничение пула соединений (httpx по умолчанию 100, но сервер может держать меньше), DNS-резолвинг (он уходит в пул потоков и может стать бутылочным горлом) и p95-задержки. Поэтому `Semaphore(10–50)` обычно даёт лучшую пропускную способность, чем «запустить все 1000 сразу».',
                },
                {
                  type: 'p',
                  text: 'При неравномерных задержках волновая формула даёт нижнюю оценку: итог ближе к `max(waves × среднее, p95)`. Поэтому в отчётах смотрите p50 и p95, а не только среднее, и не забывайте про лимит соединений клиента.',
                },
              ],
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m4 — Типизация и инструменты (было py-m8)
    // ─────────────────────────────────────────────
    {
      id: 'py-a-m4',
      title: 'Типизация и инструменты',
      lessons: [
        {
          id: 'py-l25',
          title: 'Type hints: аннотации типов',
          minutes: 25,
          steps: [
            {
              id: 'py-l25-s1',
              title: 'Базовые аннотации',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Python остаётся динамическим, но с type hints вы получаете статическую проверку через mypy/pyright, автодополнение в IDE и самодокументируемый код. В автотестах это ловит 30–50% ошибок до запуска.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Базовые типы',
                  code: 'def greet(name: str, age: int) -> str:\n    return f"{name}, {age}"\n\ndef total(prices: list[float]) -> float:\n    return sum(prices)\n\ndef find_user(user_id: int) -> dict[str, str] | None:\n    if user_id == 1:\n        return {"name": "Анна", "email": "a@x.com"}\n    return None\n\n# Типы — это подсказки, не проверки во время выполнения\nprint(greet("Анна", 25))     # работает\nprint(greet(123, "25"))       # тоже «работает», но mypy ругнётся',
                },
                {
                  type: 'list',
                  items: [
                    'str, int, float, bool — базовые',
                    'list[int], dict[str, str], tuple[str, int], set[int] — коллекции (Python 3.9+)',
                    'X | None — «X или None» (Python 3.10+, до этого Optional[X])',
                    '-> T — тип возвращаемого значения',
                    'def f() -> None — функция ничего не возвращает',
                  ],
                },
                {
                  type: 'note',
                  text: 'Type hints НЕ проверяются во время выполнения. `greet(123, "25")` не упадёт — Python доверяет вам. Проверка — отдельным инструментом (mypy, pyright) в CI или в IDE. Это не «строгая типизация», а «подсказки + внешняя проверка».',
                },
                {
                  type: 'p',
                  text: 'Аннотации — это выражения, которые Python вычисляет при определении функции (если не включён `from __future__ import annotations`) и складывает в `__annotations__`. `Any` отключает проверку и распространяется как «зараза»; `object` — безопасный верхний тип, который принимает всё, но ничего не разрешает. `None` как аннотация — это `NoneType`, а не «ничего».',
                },
                {
                  type: 'code',
                  caption: 'Полезные конструкции типизации',
                  lang: 'python',
                  code: 'from collections.abc import Mapping, Sequence\nfrom typing import Annotated, Final, Literal, Never\n\nMode = Literal[\'r\', \'w\']\nMAX_RETRIES: Final = 3\nPort = Annotated[int, \'значение от 1 до 65535\']\n\ndef total(prices: Sequence[float]) -> float:\n    return sum(prices)\n\ndef find(uid: int) -> dict[str, str] | None:\n    return {\'id\': str(uid)} if uid else None\n\ndef fail(msg: str) -> Never:\n    raise RuntimeError(msg)',
                },
                {
                  type: 'p',
                  text: '`Sequence`, `Mapping`, `Iterable` из `collections.abc` — интерфейсы, а не конкретные типы: функция, принимающая `Sequence[str]`, согласится и со списком, и с кортежем, и со строкой. `Literal` фиксирует допустимые значения, `Final` запрещает переприсваивание, `Annotated` добавляет метаданные (их читают FastAPI, pydantic, click). `Never`/`NoReturn` означают «функция не возвращает управление» — mypy проверит, что после вызова код недостижим.',
                },
                {
                  type: 'table',
                  head: ['Тип', 'Смысл', 'Опасность'],
                  rows: [
                    ['Any', 'любой тип, проверка выключена', 'распространяется по коду'],
                    ['object', 'любой объект, но без методов', 'нужен isinstance перед использованием'],
                    ['Never', 'функция не возвращается', 'редко, только для raise/exit'],
                    ['Literal[\'a\',\'b\']', 'ровно эти значения', 'ломается при расширении набора'],
                    ['Final', 'константа', 'не заменяет runtime-защиту'],
                  ],
                },
              ],
            },
            {
              id: 'py-l25-s2',
              title: 'Union, Optional, TypedDict, Protocol',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Продвинутые типы',
                  code: 'from typing import TypedDict, Protocol\n\n# Union: несколько типов\nUserID = int | str\n\ndef get_user(uid: UserID) -> dict | None:\n    ...\n\n# TypedDict: словарь с фиксированными полями\nclass User(TypedDict):\n    id: int\n    name: str\n    email: str\n\ndef process(user: User) -> None:\n    print(user["name"])    # IDE знает поля\n\n# Protocol: «утиная типизация» с проверкой\nclass Closable(Protocol):\n    def close(self) -> None: ...\n\ndef cleanup(resource: Closable) -> None:\n    resource.close()       # работает с любым объектом с методом close\n\n# Callable: функция как аргумент\nfrom collections.abc import Callable\n\ndef apply(func: Callable[[int], int], value: int) -> int:\n    return func(value)',
                },
                {
                  type: 'table',
                  caption: 'Что когда использовать',
                  head: ['Тип', 'Зачем', 'Пример'],
                  rows: [
                    ['list[X]', 'Список', 'list[str]'],
                    ['dict[K, V]', 'Словарь', 'dict[str, int]'],
                    ['X | None', 'Может быть None', 'str | None'],
                    ['X | Y', 'Один из нескольких', 'int | str'],
                    ['TypedDict', 'Словарь с фиксированными ключами', 'JSON-ответ API'],
                    ['Protocol', 'Утиная типизация', 'Любой объект с методом'],
                    ['Callable', 'Функция как аргумент', 'Callable[[int], str]'],
                    ['Generic[T]', 'Параметризованный класс', 'для библиотек'],
                  ],
                },
                {
                  type: 'p',
                  text: 'Дженерики в Python описывают связь «вход — выход»: `TypeVar(\'T\')` говорит mypy, что тип результата зависит от типа аргумента. `Generic[T]` параметризует класс, `bound=` ограничивает тип сверху, а перечисление значений (`TypeVar(\'N\', int, float)`) — конкретными типами. Без этой связи `list` пришлось бы annotate как `list[Any]` и терять проверку.',
                },
                {
                  type: 'code',
                  caption: 'Generic, Protocol и runtime_checkable',
                  lang: 'python',
                  code: 'from typing import Generic, Protocol, TypeVar, runtime_checkable\n\nT = TypeVar(\'T\')\n\nclass Box(Generic[T]):\n    def __init__(self, value: T) -> None:\n        self.value = value\n    def get(self) -> T:\n        return self.value\n\n@runtime_checkable\nclass Closeable(Protocol):\n    def close(self) -> None: ...\n\nclass File:\n    def close(self) -> None:\n        print(\'closed\')\n\ndef cleanup(resource: Closeable) -> None:\n    resource.close()\n\nprint(Box(42).get())                        # 42\ncleanup(File())\nprint(isinstance(File(), Closeable))        # True',
                },
                {
                  type: 'p',
                  text: 'Вариантность: `Sequence` ковариантен (список строк можно использовать как последовательность объектов), `list` инвариантен, `Callable` контравариантен по аргументам. `runtime_checkable` разрешает `isinstance`, но проверяет только наличие имён методов, а не сигнатуры — для строгой проверки нужен mypy. `Self` (3.11) возвращает «тот же тип», `ParamSpec` типизирует декораторы, `@overload` описывает разные сигнатуры одной функции.',
                },
                {
                  type: 'table',
                  head: ['Конструкция', 'Зачем'],
                  rows: [
                    ['TypeVar + Generic', 'связь типов входа и выхода'],
                    ['Protocol', 'структурная типизация без наследования'],
                    ['runtime_checkable', 'isinstance по наличию методов'],
                    ['Self', 'возврат собственного типа (фабрики, fluent API)'],
                    ['ParamSpec', 'типизация декораторов и *args'],
                    ['overload', 'несколько сигнатур у одной функции'],
                  ],
                },
              ],
            },
            {
              id: 'py-l25-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что произойдёт при запуске `def f(x: int) -> str: return x` и вызове `f(5)`?',
                options: [
                  { id: 'a', text: 'TypeError: возвращаемое значение не str' },
                  { id: 'b', text: 'Функция вернёт 5 (int) без ошибок — type hints не проверяются в runtime' },
                  { id: 'c', text: 'SyntaxError при определении' },
                  { id: 'd', text: 'Функция вернёт "5" (str)' },
                ],
                correct: ['b'],
                explanation:
                  'Type hints — только подсказки. Python не проверяет их во время выполнения. Функция вернёт 5 (int), несмотря на -> str. Проверка — задача mypy/pyright/IDE. Это частая ошибка новичков: «зачем типы, если они не работают?» — работают, но в статическом анализе.',
              },
            },
            {
              id: 'py-l25-s4',
              title: 'Проверь себя: типы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте тип и его назначение',
                pairs: [
                  { left: 'str | None', right: 'Строка или None (может отсутствовать)' },
                  { left: 'TypedDict', right: 'Словарь с фиксированными полями (JSON-ответ API)' },
                  { left: 'Protocol', right: 'Утиная типизация: любой объект с нужным методом' },
                  { left: 'Callable[[int], str]', right: 'Функция, принимающая int, возвращающая str' },
                ],
                explanation:
                  'str | None — «может быть None» (замена Optional). TypedDict — фиксированные ключи, IDE подсказывает. Protocol — «любой с таким методом» без наследования. Callable — «функция с такой сигнатурой». Эти четыре — 90% продвинутой типизации в реальных проектах.',
              },
            },
            {
              id: 'py-l25-s5',
              title: 'Практика: type hints',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'def add(a: int, b: int) -> int:\n    return a + b\n\n# TODO: присвойте результат add(2, 3) переменной result\n',
                    task: 'Присвойте `add(2, 3)` переменной `result`. `add` уже с type hints — просто вызовите её.',
                    solution: 'def add(a: int, b: int) -> int:\n    return a + b\n\nresult = add(2, 3)',
                    expected: { type: 'variable', name: 'result', value: 5 },
                    hint: 'result = add(2, 3)',
                  },
                },
                {
                  type: 'p',
                  text: 'Аннотации хранятся в `__annotations__` функции или класса, но их значения могут быть строками — так работают forward references и `from __future__ import annotations`. Поэтому `get_type_hints()` предпочтительнее прямого чтения словаря: он разрешает строки в реальные объекты, учитывает `Optional` и модуль определения. Ошибка в аннотации (например, опечатка в имени типа) проявится при первом `get_type_hints`, а не при импорте.',
                },
                {
                  type: 'code',
                  caption: 'Аннотации и их разрешение',
                  lang: 'python',
                  code: 'from typing import get_type_hints\n\nclass Node:\n    def __init__(self, value: int, next_node: \'Node | None\' = None) -> None:\n        self.value = value\n        self.next_node = next_node\n\nprint(Node.__init__.__annotations__)\n# {\'value\': <class \'int\'>, \'next_node\': \'Node | None\', \'return\': None}\nprint(get_type_hints(Node.__init__))\n# {\'value\': int, \'next_node\': Node | None, \'return\': NoneType}',
                },
                {
                  type: 'p',
                  text: '`from __future__ import annotations` делает все аннотации строками и ускоряет импорт, но ломает код, который читает их в рантайме (pydantic, dataclasses с `get_type_hints`, FastAPI). Современные версии этих библиотек умеют разрешать строки, но старые — нет. Если аннотации нужны только mypy, а рантайм-интроспекция не нужна, `from __future__` безопасен.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l26',
          title: 'mypy и pyright: проверка типов',
          minutes: 25,
          steps: [
            {
              id: 'py-l26-s1',
              title: 'Установка и запуск mypy',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка',
                  code: 'pip install mypy\n\n# Проверка\nmypy app.py\nmypy src/\n\n# Строгий режим (рекомендуется для новых проектов)\nmypy --strict src/',
                },
                {
                  type: 'code',
                  lang: 'ini',
                  caption: 'pyproject.toml или mypy.ini',
                  code: '[tool.mypy]\npython_version = "3.12"\nstrict = true\nwarn_return_any = true\nwarn_unused_configs = true\ndisallow_untyped_defs = true',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Типичные ошибки, которые ловит mypy',
                  code: 'error: Argument 1 to "greet" has incompatible type "int"; expected "str"\nerror: Incompatible return value type (got "int", expected "str")\nerror: Item "None" of "dict[str, str] | None" has no attribute "get"\nerror: Function is missing a type annotation',
                },
                {
                  type: 'p',
                  text: 'mypy — статический анализатор, который не запускает код. Он строит граф типов по аннотациям, проверяет вызовы, возвраты и совместимость, а неаннотированные функции в strict-режиме считает ошибкой. Работает инкрементально: кэш в `.mypy_cache` ускоряет повторные прогоны, `dmypy` держит демон для IDE-скорости. Ошибки кодируются (`arg-type`, `return-value`, `union-attr`), и код можно подавлять точечно.',
                },
                {
                  type: 'code',
                  caption: 'Запуск и точечное подавление',
                  lang: 'bash',
                  code: '# проверить проект\nmypy src/\n\n# строгий режим\nmypy --strict src/\n\n# показать типы выражений\nmypy --strict --reveal-type src/app.py\n\n# демон для быстрых повторных проверок\ndmypy start\ndmypy check src/',
                },
                {
                  type: 'code',
                  caption: 'Ошибка и её подавление',
                  lang: 'python',
                  code: 'def greet(name: str) -> str:\n    return f\'Hi, {name}\'\n\ngreet(123)   # error: Argument 1 to "greet" has incompatible type "int"; expected "str"\n\nresult: int = greet(\'Анна\')\n# error: Incompatible types in assignment (expression has type "str", variable has type "int")\n\nvalue = \'x\'\nvalue = 1     # type: ignore[assignment]',
                },
                {
                  type: 'table',
                  head: ['Флаг strict', 'Что включает'],
                  rows: [
                    ['disallow_untyped_defs', 'запрет функций без аннотаций'],
                    ['warn_return_any', 'предупреждение о возврате Any'],
                    ['no_implicit_optional', 'не превращать None в Optional молча'],
                    ['strict_equality', 'запрет сравнений несовместимых типов'],
                    ['warn_unused_ignores', 'лишний type: ignore — ошибка'],
                  ],
                },
              ],
            },
            {
              id: 'py-l26-s2',
              title: 'pyright и pre-commit',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Pyright — быстрее mypy, написан на TypeScript. Используется в VS Code (Pylance) и в CI (GitHub Actions через pyright-action). Для автотестов удобно: typecheck в pre-commit ловит опечатки до коммита.',
                },
                {
                  type: 'code',
                  lang: 'yaml',
                  caption: '.pre-commit-config.yaml',
                  code: 'repos:\n  - repo: https://github.com/astral-sh/ruff-pre-commit\n    rev: v0.7.0\n    hooks:\n      - id: ruff\n      - id: ruff-format\n\n  - repo: https://github.com/pre-commit/mirrors-mypy\n    rev: v1.13.0\n    hooks:\n      - id: mypy\n        additional_dependencies: [types-requests, types-pyyaml]',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка pre-commit',
                  code: 'pip install pre-commit\npre-commit install          # активирует хуки\npre-commit run --all-files  # прогон вручную',
                },
                {
                  type: 'note',
                  text: 'В 2025 стандарт для Python — ruff (замена flake8+isort+black в одном) + mypy/pyright. ruff — в 10–100 раз быстрее flake8 (Rust), мой совет — начинать с него.',
                },
                {
                  type: 'p',
                  text: 'pyright написан на TypeScript и работает в разы быстрее mypy; в VS Code он встроен как Pylance. Уровни строгости: basic, standard, strict. pyright строже в одних местах (например, `Optional`), мягче в других (не требует аннотаций всех функций), поэтому выбор между mypy и pyright — вопрос команды, а не «правильности». basedpyright — форк с ещё более строгими правилами и поддержкой `reportAny`. pre-commit проверяет только изменённые файлы, поэтому быстр; `rev` фиксируйте тегом, а не веткой, иначе сборка однажды покраснеет без изменений в коде. В CI прогоняйте `pre-commit run --all-files`, чтобы проверить весь репозиторий.',
                },
                {
                  type: 'code',
                  caption: 'pyright локально и в pre-commit',
                  lang: 'bash',
                  code: 'pip install pyright\npyright src/\npyright --level error src/\n\n# проверка без установки\nnpx pyright src/',
                },
                {
                  type: 'code',
                  caption: 'pre-commit: ruff + mypy',
                  lang: 'yaml',
                  code: 'repos:\n  - repo: https://github.com/astral-sh/ruff-pre-commit\n    rev: v0.7.0\n    hooks:\n      - id: ruff\n      - id: ruff-format\n  - repo: https://github.com/pre-commit/mirrors-mypy\n    rev: v1.13.0\n    hooks:\n      - id: mypy\n        additional_dependencies: [types-requests]',
                },
                {
                  type: 'table',
                  head: ['Критерий', 'mypy', 'pyright'],
                  rows: [
                    ['Язык', 'Python', 'TypeScript'],
                    ['Скорость', 'средняя (есть dmypy)', 'высокая'],
                    ['Конфиг', '[tool.mypy]', '[tool.pyright] или pyrightconfig.json'],
                    ['Строгий режим', '--strict', 'typeCheckingMode = strict'],
                    ['Экосистема', 'stubs-пакеты types-*', 'встроен в VS Code (Pylance)'],
                  ],
                },
              ],
            },
            {
              id: 'py-l26-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Что из перечисленного — проверка типов для Python?',
                options: [
                  { id: 'a', text: 'flake8' },
                  { id: 'b', text: 'mypy' },
                  { id: 'c', text: 'black' },
                  { id: 'd', text: 'isort' },
                ],
                correct: ['b'],
                explanation:
                  'mypy и pyright — проверяют типы. flake8 — стиль и ошибки (не типы). black — форматирование. isort — сортировка импортов. Для проверки типов — только mypy/pyright.',
              },
            },
            {
              id: 'py-l26-s4',
              title: 'pyproject.toml: единый конфиг',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'pyproject.toml — стандарт конфигурации Python-проектов (PEP 518). Один файл вместо mypy.ini + pytest.ini + ruff.toml + black.toml. Все инструменты читают свои секции `[tool.X]`.',
                },
                {
                  type: 'code',
                  lang: 'toml',
                  caption: 'pyproject.toml: mypy + pytest + ruff',
                  code: '[tool.mypy]\npython_version = "3.12"\nstrict = true\nwarn_unused_ignores = true\n\n[tool.pytest.ini_options]\nasyncio_mode = "auto"\ntestpaths = ["tests"]\naddopts = "-v --strict-markers"\n\n[tool.ruff]\nline-length = 100\ntarget-version = "py312"\n\n[tool.ruff.lint]\nselect = ["E", "F", "I", "N", "UP", "B"]',
                },
                {
                  type: 'list',
                  items: [
                    '[tool.mypy] — настройки проверки типов',
                    '[tool.pytest.ini_options] — настройки pytest',
                    '[tool.ruff] — линтер (замена flake8 + isort + pyupgrade)',
                    '[tool.uv] — менеджер пакетов uv (2025)',
                    'CI и IDE читают один файл вместо четырёх',
                  ],
                },
                {
                  type: 'note',
                  text: 'Один pyproject.toml в корне — стандарт 2025. Если проект старый — можно оставить отдельные `mypy.ini`/`pytest.ini`. Но для новых — только pyproject.toml. На собеседовании junior Python: «где настраивается mypy?» — «в pyproject.toml, секция [tool.mypy]».',
                },
                {
                  type: 'p',
                  text: '`pyproject.toml` — не просто «ещё один конфиг». Это стандарт PEP 518/621: метаданные пакета, зависимости и настройки инструментов в одном файле. Каждый инструмент читает свою секцию `[tool.X]`, а `[project]` описывает пакет для сборки и публикации. Если файл лежит в корне, mypy, pytest, ruff и uv найдут его без флагов.',
                },
                {
                  type: 'code',
                  caption: 'Один файл для сборки и инструментов',
                  lang: 'toml',
                  code: '[project]\nname = \'myapp\'\nversion = \'0.1.0\'\nrequires-python = \'>=3.11\'\ndependencies = [\'httpx==0.27.2\', \'pydantic==2.9.2\']\n\n[project.optional-dependencies]\ndev = [\'pytest==8.3.3\', \'mypy==1.13.0\', \'ruff==0.7.0\']\n\n[build-system]\nrequires = [\'hatchling\']\nbuild-backend = \'hatchling.build\'\n\n[tool.mypy]\nstrict = true\n\n[tool.pytest.ini_options]\nasyncio_mode = \'auto\'\ntestpaths = [\'tests\']\naddopts = \'-v --strict-markers\'\n\n[tool.ruff]\nline-length = 100',
                },
                {
                  type: 'p',
                  text: 'Приоритет конфигов: если есть и `mypy.ini`, и `[tool.mypy]`, mypy возьмёт `mypy.ini` — это частая причина «настройки не применились». `addopts` в pytest лучше держать минимальным: флаги вроде `-x` или `-n auto` в конфиге ломают локальный запуск и CI. Для покрытия — `[tool.coverage.run]`, для линтера — `[tool.ruff.lint]`.',
                },
                {
                  type: 'list',
                  items: [
                    'pyproject.toml в корне — единая точка настройки',
                    'mypy.ini/pytest.ini имеют приоритет над секциями pyproject',
                    'addopts не должен менять поведение по умолчанию',
                    'dev-зависимости — в optional-dependencies, не в основных',
                    'lock-файл коммитится, .venv — в .gitignore',
                  ],
                },
              ],
            },
            {
              id: 'py-l26-s5',
              title: 'Практика: type hints',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      '# Напишите функцию greet(name: str) -> str\n',
                    task: 'Напишите функцию `greet(name: str) -> str`, возвращающую `f"Hi, {name}"`. Вызовите с `"Anna"` и напечатайте результат.',
                    solution:
                      'def greet(name: str) -> str:\n    return f"Hi, {name}"\n\nprint(greet("Anna"))',
                    expected: { type: 'stdout', value: 'Hi, Anna' },
                    hint: 'def greet(name: str) -> str: return f"Hi, {name}"',
                  },
                },
                {
                  type: 'p',
                  text: 'Практика типизации начинается с честных аннотаций: если функция возвращает `Any`, mypy перестаёт видеть ошибки дальше по цепочке. `cast(T, value)` — обещание анализатору, что тип правильный, но это не проверка в рантайме: неверный cast приводит к падению в другом месте. `isinstance` — единственный способ сузить тип, который понимает и mypy, и интерпретатор.',
                },
                {
                  type: 'code',
                  caption: 'Any, cast и сужение типа',
                  lang: 'python',
                  code: 'from typing import Any, cast\n\ndef parse(data: Any) -> int:\n    if isinstance(data, str):\n        return int(data)          # сужение: str\n    if isinstance(data, int):\n        return data               # сужение: int\n    raise TypeError(f\'не число: {type(data).__name__}\')\n\nraw: Any = \'42\'\nvalue = cast(int, parse(raw))     # cast не проверяет, а обещает\nprint(value + 1)                  # 43\n\nresult: int = parse(42)\n# result: str = parse(\'1\')        # mypy: несовместимое присваивание',
                },
                {
                  type: 'p',
                  text: '`Any` опасен тем, что «заражает» вызывающий код: `def get() -> Any`, и дальше любая операция разрешена. В strict-режиме mypy ругается на `warn_return_any`, поэтому возвращать `Any` из аннотированной функции — плохая практика. Для JSON-ответов лучше `TypedDict` или pydantic-модель, чем `dict[str, Any]`.',
                },
                {
                  type: 'p',
                  text: 'Подавляйте ошибки точечно: `# type: ignore[arg-type]` с кодом, а не общий `# type: ignore`, иначе скроете новую ошибку в той же строке. В strict-режиме `warn_unused_ignores` превращает лишний ignore в ошибку.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l27',
          title: 'Виртуальные окружения и зависимости',
          minutes: 30,
          steps: [
            {
              id: 'py-l27-s1',
              title: 'venv vs uv: изоляция',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Каждый проект должен иметь свои зависимости. Если поставить requests глобально — один проект получит 2.28, другой 2.31, и начнётся «на моём работает». Виртуальное окружение — изоляция.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'venv (встроен в Python)',
                  code: '# Создать\npython -m venv .venv\n\n# Активировать\n# Windows PowerShell:\n.venv\\Scripts\\Activate.ps1\n\n# Linux/macOS:\nsource .venv/bin/activate\n\n# Проверить\nwhich python   # должен быть .venv/bin/python\n\n# Деактивировать\ndeactivate',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'uv — современный и быстрый (2024+)',
                  code: '# Установка\npip install uv\n\n# Создать окружение\nuv venv\n\n# Установить зависимости — в 10-100 раз быстрее pip\nuv pip install -r requirements.txt\n\n# Или напрямую в проект\nuv add requests pytest playwright',
                },
                {
                  type: 'note',
                  text: 'В 2025 uv — стандарт для новых Python-проектов. Быстрее pip в 10–100 раз (Rust), умеет lock-файлы, работает как pip-замена. Для старых проектов — обычный venv + pip.',
                },
                {
                  type: 'p',
                  text: '`python -m venv .venv` создаёт каталог с `pyvenv.cfg`, копией/ссылкой на интерпретатор, скриптами активации и пустым `site-packages`. Активация — это только правка `PATH` и `VIRTUAL_ENV` в текущей оболочке; сам Python определяет окружение по расположению исполняемого файла. Поэтому «забыл активировать» — не приговор: `.venv/bin/python -m pytest` или `uv run pytest` работают без активации. Флаг `--system-site-packages` делает окружение «поверх» системного: удобно для отладки, но ломает воспроизводимость. `uv venv --python 3.12` фиксирует версию интерпретатора, а `uv python pin 3.12` записывает её в `.python-version`.',
                },
                {
                  type: 'code',
                  caption: 'venv, uv и проверка окружения',
                  lang: 'bash',
                  code: '# стандартный venv\npython -m venv .venv\nsource .venv/bin/activate        # Linux/macOS\n# .venv\\\\Scripts\\\\Activate.ps1   # Windows PowerShell\npython -m pip install -r requirements.txt\n\n# uv: создаёт окружение и ставит зависимости\nuv venv\nuv pip install -r requirements.txt\nuv run pytest -q',
                },
                {
                  type: 'code',
                  caption: 'Откуда берутся пакеты',
                  lang: 'python',
                  code: 'import sys, site\n\nprint(sys.prefix)        # .../.venv\nprint(sys.base_prefix)   # системный Python\nprint(site.getsitepackages())\nfor p in sys.path:\n    print(p)\n# [\'\', \'.../.venv/lib/python3.12/site-packages\', ...]',
                },
                {
                  type: 'table',
                  head: ['Что', 'Где лежит', 'Зачем'],
                  rows: [
                    ['pyvenv.cfg', 'корень .venv', 'признак окружения'],
                    ['site-packages', '.venv/lib/python3.x/', 'установленные пакеты'],
                    ['activate', '.venv/bin или Scripts', 'меняет PATH оболочки'],
                    ['sys.path', 'память процесса', 'порядок поиска модулей'],
                  ],
                },
              ],
            },
            {
              id: 'py-l27-s2',
              title: 'requirements.txt и lock-файлы',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'requirements.txt — версии должны быть зафиксированы',
                  code: '# Плохо: latest\nrequests\npytest\nplaywright\n\n# Тоже плохо: слишком свободно\nrequests>=2.0\npytest~=8.0\n\n# Хорошо: точные версии\nrequests==2.32.3\npytest==8.3.3\nplaywright==1.48.0\n\n# Компромисс: минорные обновления допустимы\nrequests~=2.32.3       # >=2.32.3, <2.33.0',
                },
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'requirements-dev.txt — отдельно',
                  code: '# requirements.txt — только то, что нужно в проде\nrequests==2.32.3\nhttpx==0.27.2\n\n# requirements-dev.txt — тесты, линтеры, инструменты\n-r requirements.txt\npytest==8.3.3\npytest-asyncio==0.24.0\npytest-playwright==0.5.0\nmypy==1.13.0\nruff==0.7.0',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка',
                  code: 'pip install -r requirements.txt\npip install -r requirements-dev.txt     # для разработки',
                },
                {
                  type: 'note',
                  text: 'Не устанавливайте «глобально» даже в dev. Каждый проект — свой .venv. В CI — тоже .venv или контейнер. «У меня стояло глобально» — самый частый источник «на CI не работает».',
                },
                {
                  type: 'p',
                  text: 'Импорт — это поиск по `sys.path`: каталог запускаемого скрипта или `\'\'`, затем `PYTHONPATH`, стандартная библиотека, `site-packages`. Найденный модуль загружается один раз и кладётся в `sys.modules`; повторный импорт возвращает закэшированный объект. Поэтому изменения в модуле не подхватываются без перезапуска, а `importlib.reload` — исключение.',
                },
                {
                  type: 'code',
                  caption: 'Структура пакета',
                  lang: 'text',
                  code: 'project/\n  app/\n    __init__.py        # делает каталог пакетом, может реэкспортировать API\n    main.py\n    services/\n      __init__.py\n      users.py\n  tests/\n    test_users.py',
                },
                {
                  type: 'code',
                  caption: 'Абсолютный и относительный импорт',
                  lang: 'python',
                  code: '# app/services/users.py\nfrom app.services.base import BaseService   # абсолютный — предпочтительно\nfrom .base import BaseService               # относительный: тот же пакет\nfrom ..config import settings               # на уровень выше\n\n# app/main.py\nfrom app.services.users import UserService\n\ndef main() -> None:\n    ...\n\nif __name__ == \'__main__\':\n    main()',
                },
                {
                  type: 'p',
                  text: 'Относительный импорт работает только внутри пакета: `python app/main.py` запускает файл как `__main__`, и `__package__` пуст — относительные импорты падают с `ImportError`. Правильный запуск — `python -m app.main`: тогда Python знает пакет, а `sys.path` содержит корень проекта. Namespace-пакеты (PEP 420) обходятся без `__init__.py`, но у них нет общего модуля инициализации, поэтому для приложений обычный пакет предсказуемее.',
                },
              ],
            },
            {
              id: 'py-l27-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Зачем нужно виртуальное окружение (venv)?',
                options: [
                  { id: 'a', text: 'Изолировать зависимости проекта от глобальных' },
                  { id: 'b', text: 'Разрешить разным проектам использовать разные версии одной библиотеки' },
                  { id: 'c', text: 'Ускорить выполнение кода' },
                  { id: 'd', text: 'Воспроизводить окружение на CI' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'venv изолирует зависимости (a), позволяет разным версиям сосуществовать (b), обеспечивает воспроизводимость на CI (d). Скорость выполнения — не про venv (c — миф).',
              },
            },
            {
              id: 'py-l27-s4',
              title: 'pyproject.toml и современные менеджеры',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'requirements.txt — самый простой, но не единственный формат. В 2025 стандарт — pyproject.toml + lock-файл. Разные инструменты, разный подход.',
                },
                {
                  type: 'table',
                  caption: 'Инструменты управления зависимостями',
                  head: ['Инструмент', 'Формат', 'Скорость', 'Когда'],
                  rows: [
                    ['pip + venv', 'requirements.txt', 'Медленно', 'Старые проекты, минимализм'],
                    ['uv', 'pyproject.toml + uv.lock', 'Очень быстро (Rust)', 'Новые проекты в 2025'],
                    ['Poetry', 'pyproject.toml + poetry.lock', 'Средне', 'Уже настроено в команде'],
                    ['PDM', 'pyproject.toml + pdm.lock', 'Средне', 'Альтернатива Poetry'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'toml',
                  caption: 'pyproject.toml (uv / Poetry / PDM)',
                  code: '[project]\nname = "myapp"\nversion = "0.1.0"\nrequires-python = ">=3.11"\ndependencies = [\n    "requests==2.32.3",\n    "httpx==0.27.2",\n]\n\n[project.optional-dependencies]\ndev = [\n    "pytest==8.3.3",\n    "pytest-asyncio==0.24.0",\n    "mypy==1.13.0",\n    "ruff==0.7.0",\n]',
                },
                {
                  type: 'list',
                  items: [
                    'pyproject.toml — метаданные + зависимости + настройки инструментов',
                    'lock-файл (uv.lock, poetry.lock) — точные версии всех транзитивных зависимостей',
                    'lock-файл коммитится в Git — для воспроизводимости',
                    'uv — самый быстрый (Rust), стандарт 2025',
                    'requirements.txt — простой, но без lock-файла воспроизводимость хуже',
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: lock-файл — обязательно в Git. Без него CI через месяц поставит другие транзитивные версии — «на моей машине работает, на CI — нет». lock-файл гарантирует, что все получат ровно те же версии. На собеседовании: «чем pyproject.toml отличается от requirements.txt?» — «pyproject — метаданные + все инструменты, requirements — только зависимости, lock-файл — точные версии».',
                },
                {
                  type: 'p',
                  text: 'Современный стек — `pyproject.toml` как источник истины и lock-файл как зафиксированное решение. `uv sync` читает `pyproject.toml`, обновляет `uv.lock` и приводит окружение к нему; `uv sync --frozen` запрещает менять lock (так делает CI). `pip install -e .` ставит проект в editable-режиме, а `uv add --dev pytest` добавляет зависимость и сразу обновляет lock.',
                },
                {
                  type: 'code',
                  caption: 'Рабочий цикл uv',
                  lang: 'bash',
                  code: '# создать проект и окружение\nuv init\nuv venv\n\n# добавить зависимости (production и dev)\nuv add httpx pydantic\nuv add --dev pytest mypy ruff\n\n# воспроизвести окружение ровно по lock\nuv sync --frozen\n\n# запустить команду в окружении проекта\nuv run pytest -q',
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Формат lock', 'Команда синхронизации'],
                  rows: [
                    ['uv', 'uv.lock', 'uv sync --frozen'],
                    ['Poetry', 'poetry.lock', 'poetry install --sync'],
                    ['PDM', 'pdm.lock', 'pdm sync'],
                    ['pip-tools', 'requirements.txt', 'pip-sync'],
                  ],
                },
                {
                  type: 'p',
                  text: '`uv.lock` коммитится, `.venv` — нет. `--frozen` в CI — не формальность: без него установка может обновить транзитивные зависимости и «неожиданно» сломать сборку. Для библиотек lock обычно не коммитят (зависимости должны быть гибкими), для приложений и тестовых проектов — обязательно. `uv lock --upgrade` обновляет lock осознанно, а `uv sync --locked` проверяет соответствие lock и `pyproject.toml` и падает при расхождении — это строже, чем `--frozen`.',
                },
              ],
            },
            {
              id: 'py-l27-s5',
              title: 'Проверь себя: lock-файлы',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем коммитить lock-файл (`uv.lock`, `poetry.lock`, `package-lock.json`) в Git?',
                options: [
                  { id: 'a', text: 'Это ускоряет установку зависимостей' },
                  { id: 'b', text: 'Гарантирует, что все разработчики и CI получат ровно те же версии транзитивных зависимостей' },
                  { id: 'c', text: 'Требуется для публикации в PyPI' },
                  { id: 'd', text: 'Заменяет pyproject.toml' },
                ],
                correct: ['b'],
                explanation:
                  'lock-файл фиксирует точные версии всех зависимостей — включая транзитивные (зависимости зависимостей). Без него через месяц CI может получить другую версию библиотеки — и «всё работает локально, падает на CI». lock-файл коммитится в Git. Без него нет воспроизводимости.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m5 — Многопоточность (было py-m9)
    // ─────────────────────────────────────────────
    {
      id: 'py-a-m5',
      title: 'Многопоточность и многопроцессность',
      lessons: [
        {
          id: 'py-l28',
          title: 'GIL: почему Python «не умеет» в многопоточность',
          minutes: 25,
          steps: [
            {
              id: 'py-l28-s1',
              title: 'Что такое GIL',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'GIL (Global Interpreter Lock) — блокировка, которая не даёт двум потокам одновременно выполнять Python-байткод. Даже на 16-ядерном сервере один Python-процесс в один момент времени использует только одно ядро для Python-кода. Это не баг, а следствие устройства CPython (управление памятью).',
                },
                {
                  type: 'mermaid',
                  caption: 'GIL: только один поток выполняет Python-код',
                  code: 'graph LR\n  T1["Поток 1"] --> GIL{"GIL"}\n  T2["Поток 2"] --> GIL\n  T3["Поток 3"] --> GIL\n  GIL -->|"только один<br/>одновременно"| Py["Python-байткод"]\n  Py --> CPU["Одно ядро CPU"]\n  GIL -.->|"I/O: GIL<br/>отпускается"| IO["Сеть / диск / sleep"]',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Проверка: потоки не ускоряют CPU-bound',
                  code: 'import threading\nimport time\n\ndef cpu_work(n):\n    total = 0\n    for i in range(n):\n        total += i * i\n    return total\n\n# Последовательно\nstart = time.perf_counter()\nfor _ in range(4):\n    cpu_work(10_000_000)\nprint(f"Последовательно: {time.perf_counter() - start:.2f} сек")\n\n# В 4 потока\nstart = time.perf_counter()\nthreads = [threading.Thread(target=cpu_work, args=(10_000_000,)) for _ in range(4)]\nfor t in threads: t.start()\nfor t in threads: t.join()\nprint(f"В потоках: {time.perf_counter() - start:.2f} сек")\n\n# Результат: примерно одинаково (или хуже!). GIL не даёт ускорить CPU-bound.',
                },
                {
                  type: 'note',
                  text: 'GIL освобождается на I/O-операциях (сеть, диск, sleep) — поэтому threading УСКОРЯЕТ I/O-bound. Но для CPU-bound (вычисления) — не поможет. Для CPU-bound нужен multiprocessing. Это ключевой момент на собеседовании.',
                },
                {
                  type: 'p',
                  text: 'GIL существует не «из вредности», а потому что управление памятью CPython не потокобезопасно. Каждый объект хранит счётчик ссылок `ob_refcnt`; `x = obj` увеличивает его, `del x` — уменьшает, и при нуле память освобождается. Без общей блокировки два потока могли бы одновременно менять счётчик и освободить объект дважды. GIL делает инкремент/декремент атомарным, а заодно защищает словари и списки от порчи.',
                },
                {
                  type: 'code',
                  caption: 'Refcount, циклы и weakref',
                  lang: 'python',
                  code: 'import gc\nimport sys\nimport weakref\n\nclass Node:\n    pass\n\nn = Node()\nprint(sys.getrefcount(n))     # 2: n и аргумент getrefcount\nref = weakref.ref(n)          # слабая ссылка не увеличивает refcount\nprint(ref() is n)             # True\n\na, b = Node(), Node()\na.peer, b.peer = b, a         # цикл: refcount никогда не станет 0\ndel a, b\nprint(gc.collect() > 0)       # True — циклический сборщик нашёл мусор\nprint(ref() is None)          # False: n ещё жив',
                },
                {
                  type: 'p',
                  text: 'Циклический сборщик работает поколениями: новые объекты в поколении 0, пережившие сборку переезжают в 1, затем в 2. Пороги (`gc.get_threshold()` по умолчанию 700/10/10) задают частоту. `weakref` и `WeakValueDictionary` дают ссылки, не удерживающие объект: на них строят кэши и реестры, которые не должны течь. Опасное место — `__del__`: объект с финализатором в цикле до Python 3.4 не собирался, сейчас собирается, но порядок финализаторов не гарантирован.',
                },
                {
                  type: 'table',
                  head: ['Механизм', 'Что делает', 'Когда'],
                  rows: [
                    ['refcount', 'освобождает объект при нуле ссылок', 'всегда, детерминированно'],
                    ['циклический GC', 'находит недостижимые циклы', 'периодически, по порогам'],
                    ['weakref', 'ссылка без владения', 'кэши, реестры, наблюдатели'],
                    ['__slots__', 'убирает __dict__', 'много мелких объектов'],
                  ],
                },
              ],
            },
            {
              id: 'py-l28-s2',
              title: 'Когда GIL всё-таки отпускает',
              type: 'theory',
              blocks: [
                {
                  type: 'table',
                  caption: 'I/O-bound vs CPU-bound',
                  head: ['Тип задачи', 'Пример', 'Threading помогает?', 'Multiprocessing?'],
                  rows: [
                    ['I/O-bound', 'HTTP-запросы, БД, файлы, sleep', '✅', '✅ (но оверкилл)'],
                    ['CPU-bound', 'Циклы, шифрование, парсинг JSON', '❌ (GIL)', '✅'],
                    ['C-расширения', 'numpy, scipy, hashlib', '✅ (GIL отпускается)', '✅'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'I/O-bound: потоки ускоряют',
                  code: 'import threading\nimport time\n\ndef fetch(url):\n    time.sleep(1)   # имитация HTTP-запроса\n    return f"data from {url}"\n\n# Последовательно — 4 секунды\nstart = time.perf_counter()\nfor url in ["a", "b", "c", "d"]:\n    fetch(url)\nprint(f"Последовательно: {time.perf_counter() - start:.2f} сек")\n\n# В 4 потока — ~1 секунда\nstart = time.perf_counter()\nthreads = [threading.Thread(target=fetch, args=(u,)) for u in ["a", "b", "c", "d"]]\nfor t in threads: t.start()\nfor t in threads: t.join()\nprint(f"В потоках: {time.perf_counter() - start:.2f} сек")\n# В потоках: 1.00 сек — GIL отпускался на sleep',
                },
                {
                  type: 'p',
                  text: 'Почему так: во время `time.sleep(1)` поток освобождает GIL и позволяет другим потокам работать. То же самое происходит при сетевых операциях, чтении диска, любых блокирующих вызовах. Поэтому threading хорошо подходит для «много запросов к API параллельно» — это I/O-bound.',
                },
                {
                  type: 'note',
                  text: 'GIL — это особенность CPython, не самого языка. В PyPy, Jython, IronPython GIL нет. Но 99% Python-разработчиков используют CPython. С 2024 в Python 3.13 появился "no-GIL mode" (PEP 703) — экспериментально, но пока не для продакшена.',
                },
                {
                  type: 'p',
                  text: 'GIL отпускается не «когда захочется», а в конкретных точках: при блокирующих системных вызовах (сеть, диск, `sleep`), в C-функциях, которые сами вызывают `Py_BEGIN_ALLOW_THREADS` (numpy, hashlib, zlib, sqlite3), и по таймеру переключения — по умолчанию каждые 5 мс (`sys.getswitchinterval()`). Чистый Python-цикл GIL не отпускает, поэтому потоки конкурируют за него и только замедляют друг друга.',
                },
                {
                  type: 'code',
                  caption: 'Таймер переключения и его влияние',
                  lang: 'python',
                  code: 'import sys\nimport threading\nimport time\n\nprint(sys.getswitchinterval())   # 0.005 — 5 мс\nsys.setswitchinterval(1e-6)     # переключаться чаще (для демонстраций)\n\ncounter = 0\ndef bump():\n    global counter\n    for _ in range(100_000):\n        current = counter\n        time.sleep(0)           # гарантированная точка переключения\n        counter = current + 1\n\nthreads = [threading.Thread(target=bump) for _ in range(4)]\nfor t in threads: t.start()\nfor t in threads: t.join()\nprint(counter)   # меньше 400_000 — составная операция не атомарна',
                },
                {
                  type: 'p',
                  text: 'Из этого следуют практические правила. I/O-bound: потоки или asyncio, GIL не мешает. CPU-bound на чистом Python: только процессы. CPU-bound внутри C-расширения: потоки могут помочь, если расширение отпускает GIL, но это надо проверять замером. Начиная с Python 3.13 есть экспериментальная free-threaded сборка (PEP 703), но по умолчанию интерпретатор по-прежнему с GIL.',
                },
                {
                  type: 'table',
                  head: ['Операция', 'GIL отпускается?'],
                  rows: [
                    ['time.sleep', 'да'],
                    ['socket / HTTP / БД', 'да'],
                    ['numpy, hashlib, zlib', 'да (обычно)'],
                    ['цикл на Python', 'нет'],
                    ['json.loads', 'нет (чистый Python-парсер)'],
                    ['os.read / запись файла', 'да'],
                  ],
                },
              ],
            },
            {
              id: 'py-l28-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Задача — распараллелить 100 HTTP-запросов к API. Что лучше?',
                options: [
                  { id: 'a', text: 'threading — GIL не помешает, потому что это I/O-bound' },
                  { id: 'b', text: 'multiprocessing — только так обойти GIL' },
                  { id: 'c', text: 'Ничего не ускорит GIL' },
                  { id: 'd', text: 'threading не работает с сетью' },
                ],
                correct: ['a'],
                explanation:
                  'HTTP-запрос — I/O-bound: во время ожидания ответа GIL отпускается. Потоки работают параллельно. multiprocessing тоже сработает, но это оверкилл: процессы дороже в создании, и обмен данными через IPC медленнее. Для I/O — потоки или asyncio.',
              },
            },
            {
              id: 'py-l28-s4',
              title: 'Проверь себя: когда threading НЕ поможет',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Для каких задач threading НЕ даст ускорения? (выберите все подходящие)',
                options: [
                  { id: 'a', text: 'Цикл на 10M итераций с арифметикой' },
                  { id: 'b', text: 'Шифрование 100 файлов через hashlib' },
                  { id: 'c', text: 'Загрузка 100 файлов по HTTP' },
                  { id: 'd', text: 'Парсинг 100 больших JSON-строк через json.loads' },
                ],
                correct: ['a', 'd'],
                explanation:
                  'a и d — CPU-bound (чистая арифметика и json.loads на чистом Python), GIL не отпускается — потоки не ускоряют. b — хитрый случай: hashlib — C-расширение, которое отпускает GIL, поэтому threading может помочь. c — I/O-bound, потоки ускоряют. Правило: «чистый Python-код» — GIL держит, «C-расширения» — часто отпускают.',
              },
            },
            {
              id: 'py-l28-s5',
              title: 'Практика: CPU-bound vs I/O-bound',
              type: 'theory',
              blocks: [
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'def cpu_work(n):\n    total = 0\n    for i in range(n):\n        total += i * i\n    return total\n',
                    task: 'Вычислите `cpu_work(1000)` и сохраните результат в переменную `result`.',
                    solution:
                      'def cpu_work(n):\n    total = 0\n    for i in range(n):\n        total += i * i\n    return total\n\nresult = cpu_work(1000)',
                    expected: { type: 'variable', name: 'result', value: 332833500 },
                    hint: 'result = cpu_work(1000)',
                  },
                },
                {
                  type: 'p',
                  text: 'CPU-bound задача в потоках не ускоряется: GIL сериализует байткод, а переключения добавляют накладные расходы. Хуже того, на 4 потоках время может вырасти на 10–30% из-за конкуренции за блокировку. Проверять это надо замером, а не верой: один и тот же `cpu_work` последовательно, в потоках и в процессах.',
                },
                {
                  type: 'code',
                  caption: 'Три способа выполнить одно и то же',
                  lang: 'python',
                  code: 'import time\nfrom concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor\n\ndef cpu_work(n):\n    return sum(i * i for i in range(n))\n\nDATA = [10_000_000] * 4\n\nif __name__ == \'__main__\':\n    for name, pool in [(\'threads\', ThreadPoolExecutor), (\'processes\', ProcessPoolExecutor)]:\n        start = time.perf_counter()\n        with pool(max_workers=4) as ex:\n            list(ex.map(cpu_work, DATA))\n        print(name, round(time.perf_counter() - start, 2), \'c\')',
                },
                {
                  type: 'p',
                  text: 'На 4 ядрах процессы дают ускорение примерно в 2–3,8 раза: сказываются запуск интерпретаторов, pickling аргументов и результатов, синхронизация. На Windows запуск процесса дороже, чем на Linux, поэтому для мелких задач оверхед может съесть весь выигрыш. Порог целесообразности — задача хотя бы на десятки миллисекунд.',
                },
                {
                  type: 'p',
                  text: 'Замеры повторяйте 3–5 раз и берите минимум: первый прогон включает прогрев импортов и кэшей. Для честного сравнения выносите замер в отдельный процесс — фоновые потоки и GC исказят результат.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l29',
          title: 'threading: потоки',
          minutes: 30,
          steps: [
            {
              id: 'py-l29-s1',
              title: 'Базовый поток',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'main thread запускает воркеров и ждёт через join()',
                  code: 'graph TD\n  Main["main thread"] -->|"t.start()"| T1["worker A"]\n  Main -->|"t.start()"| T2["worker B"]\n  Main -->|"t.start()"| T3["worker C"]\n  T1 -.->|"t.join()"| Wait["main ждёт"]\n  T2 -.-> Wait\n  T3 -.-> Wait\n  Wait --> Done["Все потоки завершены"]',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Первый поток',
                  code: 'import threading\nimport time\n\ndef worker(name, seconds):\n    print(f"Поток {name} начал")\n    time.sleep(seconds)\n    print(f"Поток {name} закончил")\n\n# Создать и запустить\nt = threading.Thread(target=worker, args=("A", 2))\nt.start()                 # запускает в фоне\n\n# Основной поток продолжает работу\nprint("Основной поток продолжает")\n\n# Дождаться завершения\nt.join()\nprint("Всё готово")',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Несколько потоков',
                  code: 'import threading\nimport time\n\nthreads = []\nfor i in range(5):\n    t = threading.Thread(target=worker, args=(f"T{i}", 1))\n    threads.append(t)\n    t.start()\n\n# Ждём все\nfor t in threads:\n    t.join()\nprint(f"Все {len(threads)} потоков завершены")',
                },
                {
                  type: 'list',
                  items: [
                    'threading.Thread(target=функция, args=(...)) — создать поток',
                    't.start() — запустить, возвращает управление сразу',
                    't.join() — ждать завершения (иначе main может закончиться раньше)',
                    't.is_alive() — жив ли поток',
                    't.daemon = True — «фоновый» поток: не блокирует выход из программы',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если не вызвать join() — главный поток завершится, а дочерние продолжат работать. Программа «зависнет», пока они не закончатся. Или, если они daemon, будут убиты при выходе. Всегда join() для управляемых потоков.',
                },
                {
                  type: 'p',
                  text: '`Thread` — объект с жизненным циклом: создан, запущен (`start`), выполняется, завершён. Повторный `start` на том же объекте бросает `RuntimeError`. Исключение внутри потока не пробрасывается в главный: Python печатает traceback в stderr и завершает поток, а `join` возвращает управление как ни в чём не бывало. Поэтому ошибки в воркерах надо ловить и складывать в очередь или список.',
                },
                {
                  type: 'code',
                  caption: 'Ошибка в потоке и её перехват',
                  lang: 'python',
                  code: 'import threading\nimport time\n\ndef worker(name, errors):\n    try:\n        time.sleep(0.05)\n        if name == \'B\':\n            raise RuntimeError(\'boom\')\n    except Exception as exc:\n        errors.append((name, exc))\n\nerrors = []\nthreads = [threading.Thread(target=worker, args=(n, errors), name=n) for n in \'ABC\']\nfor t in threads:\n    t.start()\nfor t in threads:\n    t.join()\n\nprint(errors)                    # [(\'B\', RuntimeError(\'boom\'))]\nprint(threading.active_count())  # 1 — остался только main',
                },
                {
                  type: 'p',
                  text: '`daemon=True` означает «не мешать выходу»: при завершении главного потока такие потоки убиваются без `finally` и очистки. `join(timeout=...)` возвращается по таймауту, даже если поток жив, — проверяйте `is_alive()`. Потоки делят память, поэтому любые общие изменяемые структуры требуют синхронизации; неизменяемые данные и очереди — безопасный обмен.',
                },
              ],
            },
            {
              id: 'py-l29-s2',
              title: 'Получение результата: Queue',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Потоки не возвращают значения. Чтобы получить результат из потока — используйте общий контейнер или queue.Queue (потокобезопасная очередь).',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Queue для сбора результатов',
                  code: 'import threading\nimport queue\nimport time\n\nresults = queue.Queue()\n\ndef fetch(url):\n    time.sleep(0.5)\n    results.put((url, f"data from {url}"))\n\nthreads = [threading.Thread(target=fetch, args=(u,)) for u in ["a", "b", "c"]]\nfor t in threads: t.start()\nfor t in threads: t.join()\n\n# Забираем результаты\nwhile not results.empty():\n    url, data = results.get()\n    print(f"{url} -> {data}")',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Общий список — ОПАСНО',
                  code: 'results = []   # ← небезопасно!\n\ndef worker():\n    results.append("item")   # ← race condition: два потока могут записать одновременно\n\n# Проблема: list.append — атомарна в CPython (благодаря GIL),\n# но только для простых случаев. Для +=, remove, sort — гонки гарантированы.\n# Всегда используйте Queue для потоков.',
                },
                {
                  type: 'note',
                  text: 'queue.Queue — потокобезопасная очередь «из коробки». Используйте её, а не общий list/dict. Queue решает и race condition, и проблему «как собрать результаты из потоков».',
                },
                {
                  type: 'p',
                  text: '`queue.Queue` — не просто список с блокировкой, а канал с backpressure. `maxsize` заставляет `put` ждать, пока потребитель не заберёт элемент; это защищает память от взрывного роста, когда продюсер быстрее консьюмера. `task_done()` и `join()` дают барьер: `join` ждёт, пока на каждый `put` не пришёл `task_done`. Для сигнала завершения используют sentinel — уникальный объект, который потребитель узнаёт по `is`.',
                },
                {
                  type: 'code',
                  caption: 'Producer-consumer с sentinel и task_done',
                  lang: 'python',
                  code: 'import queue\nimport threading\n\nq = queue.Queue(maxsize=10)\nDONE = object()\n\ndef producer():\n    for i in range(5):\n        q.put(i)\n    q.put(DONE)\n\ndef consumer(out):\n    while True:\n        item = q.get()\n        if item is DONE:\n            q.task_done()\n            return\n        out.append(item * 2)\n        q.task_done()\n\nout = []\nt = threading.Thread(target=consumer, args=(out,))\nt.start()\nproducer()\nt.join()\nq.join()\nprint(out)      # [0, 2, 4, 6, 8]',
                },
                {
                  type: 'p',
                  text: 'Варианты: `LifoQueue` (стек), `PriorityQueue` (куча), `SimpleQueue` (без `task_done`, чуть быстрее). В `PriorityQueue` элементы сравниваются, поэтому кортежи `(priority, payload)` падают с `TypeError`, если приоритеты равны и payload несравним; добавляйте счётчик: `(priority, next(counter), payload)`. `Queue` потокобезопасна, обычный `list` — нет: `append` в CPython атомарен, но `+=`, `pop`, `sort` — уже составные операции.',
                },
              ],
            },
            {
              id: 'py-l29-s3',
              title: 'Проверь себя: методы Thread',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте метод/атрибут Thread и его назначение',
                pairs: [
                  { left: 'start()', right: 'Запустить поток в фоне' },
                  { left: 'join()', right: 'Дождаться завершения' },
                  { left: 'is_alive()', right: 'Проверить, жив ли поток' },
                  { left: 'daemon', right: 'Фоновый поток: не блокирует выход из программы' },
                ],
                explanation:
                  'start() — «побежали». join() — «подожди». is_alive() — «ты жив?». daemon=True — «я фоновый, убей меня при выходе». Эти четыре — минимум для работы с потоками. Без join() main закончится раньше, и результат может быть потерян.',
              },
            },
            {
              id: 'py-l29-s4',
              title: 'Проверь себя: join',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Зачем нужен `t.join()`?',
                options: [
                  { id: 'a', text: 'Чтобы соединить два потока в один' },
                  { id: 'b', text: 'Чтобы дождаться завершения потока, прежде чем продолжить' },
                  { id: 'c', text: 'Чтобы запустить поток' },
                  { id: 'd', text: 'Чтобы остановить поток' },
                ],
                correct: ['b'],
                explanation:
                  'join() блокирует текущий поток до завершения t. Без него main может закончиться раньше, и программа «зависнет» или дочерние потоки будут убиты (если daemon).',
              },
            },
            {
              id: 'py-l29-s5',
              title: 'Практика: расчёт порядка потоков',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Потоки выполняются параллельно — порядок print недетерминирован. Но если запускать последовательно с join() — гарантирован. Посчитаем время: `N` потоков по `T` секунд. Без join — main не ждёт, время = 0 (потоки работают в фоне). С join — время = max(T) при параллельности.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'n = 5                # потоков\nt_per = 0.5          # секунд на поток\n\n# Задача: посчитать время выполнения при параллельном запуске с join.\n# При достаточной параллельности: sequential = n * t_per, parallel = t_per.\n# speedup = sequential / parallel\n# Формат: "<целое>x"\n\nspeedup = None  # TODO\nprint(f"{speedup:.0f}x")\n',
                    task: 'Посчитайте ускорение при параллельном запуске: `sequential = n × t_per`, `parallel = t_per`, `speedup = sequential / parallel`. Выведите целым числом с `x`.',
                    solution:
                      'n = 5\nt_per = 0.5\n\nsequential = n * t_per\nparallel = t_per\nspeedup = sequential / parallel\nprint(f"{speedup:.0f}x")',
                    expected: { type: 'stdout', value: '5x' },
                    hint: 'speedup = (n * t_per) / t_per = n',
                  },
                },
                {
                  type: 'note',
                  text: '5 потоков по 0.5 сек = 5× ускорение (в идеале). На практике — 4–4.5× из-за оверхеда на создание, GIL при маленьких операциях. Для I/O-bound (sleep, HTTP) — близко к n. Для CPU-bound — ~1× (GIL). Без join() — вообще 0, но результаты потеряются.',
                },
                {
                  type: 'p',
                  text: 'Время параллельного запуска считается по самой долгой ветке: `max(T_i)`, а не сумме. Без `join` главный поток может завершиться раньше, и тогда не-daemon потоки продолжат работу, а daemon будут убиты. `join` превращает «фон» в детерминированное ожидание, но не отменяет поток: остановить его снаружи нельзя, только попросить через `Event`.',
                },
                {
                  type: 'code',
                  caption: 'Замер с join и без',
                  lang: 'python',
                  code: 'import threading\nimport time\n\ndef work(seconds):\n    time.sleep(seconds)\n\nstart = time.perf_counter()\nthreads = [threading.Thread(target=work, args=(0.1,)) for _ in range(5)]\nfor t in threads:\n    t.start()\nfor t in threads:\n    t.join()\nprint(\'с join:\', round(time.perf_counter() - start, 2), \'c\')   # ~0.1\n\nstart = time.perf_counter()\nfor _ in range(5):\n    work(0.1)\nprint(\'последовательно:\', round(time.perf_counter() - start, 2), \'c\')   # ~0.5',
                },
                {
                  type: 'p',
                  text: 'На практике 5 потоков по 0,1 с дадут около 0,1–0,12 с: создание потока — десятки микросекунд, переключения — ещё немного. Для сотен коротких задач выгоднее пул, а не создание потока на каждую. И помните: порядок `print` из потоков недетерминирован, поэтому тесты не должны полагаться на последовательность вывода без синхронизации.',
                },
                {
                  type: 'p',
                  text: '`join(timeout=1)` не гарантирует завершение — проверяйте `is_alive()` и логируйте «зависшие» потоки. Для остановки воркера по сигналу используйте `threading.Event`: поток проверяет `event.is_set()` в цикле, а главный вызывает `event.set()`.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l30',
          title: 'ThreadPoolExecutor: практичный threading',
          minutes: 30,
          steps: [
            {
              id: 'py-l30-s1',
              title: 'Пул потоков вместо ручного создания',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Ручное создание 100 потоков — плохо: каждый поток — это системный ресурс, а GIL всё равно даст только одно ядро. ThreadPoolExecutor создаёт фиксированное число потоков и раздаёт им задачи из очереди. Проще и эффективнее.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Базовый ThreadPoolExecutor',
                  code: 'from concurrent.futures import ThreadPoolExecutor\nimport time\n\ndef fetch(url):\n    time.sleep(0.5)\n    return f"data from {url}"\n\nurls = ["a", "b", "c", "d", "e", "f", "g", "h"]\n\n# 4 потока, 8 задач — каждая берётся из очереди\nwith ThreadPoolExecutor(max_workers=4) as executor:\n    results = list(executor.map(fetch, urls))\n\nprint(results)\n# 8 задач за ~1 секунду (4 параллельно × 2 волны)',
                },
                {
                  type: 'list',
                  items: [
                    'max_workers=4 — максимум 4 потока одновременно',
                    'executor.map(func, iterable) — как map(), но в потоках',
                    'results — список в порядке исходного iterable (не в порядке завершения)',
                    'with ... — автоматически ждёт завершения и закрывает пул',
                    'max_workers по умолчанию = min(32, CPU + 4) — для I/O часто мало, задавайте явно',
                  ],
                },
                {
                  type: 'p',
                  text: '`ThreadPoolExecutor` держит фиксированный набор воркеров и очередь задач. Потоки создаются лениво, до `max_workers`, и переиспользуются: задача за задачей. Для потоков по умолчанию `min(32, os.cpu_count() + 4)`, но для I/O это часто мало, а для CPU-bound — бессмысленно. `with` вызывает `shutdown(wait=True)`: дожидается задач и только потом отпускает ресурсы.',
                },
                {
                  type: 'code',
                  caption: 'Пул с именованными воркерами и initializer',
                  lang: 'python',
                  code: 'import threading\nimport time\nfrom concurrent.futures import ThreadPoolExecutor\n\ndef init_worker():\n    # ресурс на поток: сессия, соединение, буфер\n    threading.current_thread().session = object()\n\ndef fetch(url):\n    time.sleep(0.05)\n    return f\'{url}:{threading.current_thread().name}\'\n\nwith ThreadPoolExecutor(\n    max_workers=4,\n    thread_name_prefix=\'io\',\n    initializer=init_worker,\n) as ex:\n    print(list(ex.map(fetch, [f\'u{i}\' for i in range(4)])))',
                },
                {
                  type: 'p',
                  text: 'Очередь пула не ограничена: если отправить миллион задач, они все окажутся в памяти. Backpressure делают снаружи — семафором, чанками или `submit` порциями. `initializer` полезен для thread-local ресурсов: `requests.Session`, соединения БД, буферы. `thread_name_prefix` упрощает логи и профайлинг.',
                },
                {
                  type: 'table',
                  head: ['Сценарий', 'max_workers'],
                  rows: [
                    ['HTTP/API, ожидание сети', '10–50'],
                    ['БД, блокирующий драйвер', '5–20 (по лимиту пула)'],
                    ['CPU-bound', 'не потоки, а процессы'],
                    ['Смешанная нагрузка', 'разделить на два пула'],
                  ],
                },
              ],
            },
            {
              id: 'py-l30-s2',
              title: 'submit и Future: больше контроля',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'submit возвращает Future',
                  code: 'from concurrent.futures import ThreadPoolExecutor, as_completed\nimport time\n\ndef fetch(url):\n    time.sleep(1)\n    return f"data from {url}"\n\nurls = [f"u{i}" for i in range(10)]\n\nwith ThreadPoolExecutor(max_workers=5) as executor:\n    # Отправить задачи\n    futures = {executor.submit(fetch, u): u for u in urls}\n\n    # Собирать по мере завершения\n    for future in as_completed(futures):\n        url = futures[future]\n        try:\n            result = future.result()\n            print(f"✓ {url}: {result}")\n        except Exception as e:\n            print(f"✗ {url}: {e}")',
                },
                {
                  type: 'list',
                  items: [
                    'executor.submit(func, *args) — запустить одну задачу, вернуть Future',
                    'future.result() — дождаться результата (блокирует)',
                    'future.result(timeout=5) — с таймаутом',
                    'future.done() — завершена ли',
                    'as_completed(futures) — итератор по мере завершения, не в порядке submit',
                    'future.exception() — исключение, если упало',
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Таймаут на задачу',
                  code: 'from concurrent.futures import ThreadPoolExecutor, TimeoutError\n\nwith ThreadPoolExecutor(max_workers=3) as executor:\n    future = executor.submit(fetch, "slow_url")\n    try:\n        result = future.result(timeout=2)\n    except TimeoutError:\n        print("Задача не уложилась в 2 секунды")',
                },
                {
                  type: 'p',
                  text: '`Future` — объект-обещание: он хранит состояние (`PENDING`, `RUNNING`, `FINISHED`), результат или исключение. `result()` блокирует до завершения и повторно поднимает исключение; `exception()` возвращает его без raise. `cancel()` срабатывает, только если задача ещё не начала выполняться, иначе вернёт `False`. Колбэки `add_done_callback` выполняются в потоке воркера, а не в главном.',
                },
                {
                  type: 'code',
                  caption: 'submit, as_completed и wait',
                  lang: 'python',
                  code: 'from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, as_completed, wait\nimport time\n\ndef fetch(url, delay):\n    time.sleep(delay)\n    return url\n\nurls = {\'a\': 0.2, \'b\': 0.1, \'c\': 0.3}\nwith ThreadPoolExecutor(max_workers=3) as ex:\n    futures = {ex.submit(fetch, u, d): u for u, d in urls.items()}\n\n    done, not_done = wait(futures, timeout=0.15, return_when=FIRST_COMPLETED)\n    print(\'готовы:\', len(done), \'в работе:\', len(not_done))\n\n    for fut in as_completed(futures):\n        print(\'готово:\', futures[fut], fut.result())',
                },
                {
                  type: 'p',
                  text: '`as_completed` даёт итератор по мере готовности, `wait` — снимок множеств на момент таймаута. `future.result(timeout=5)` не отменяет задачу: по таймауту вы получите `TimeoutError`, а работа продолжится. Отмена уже запущенной задачи в Python-пуле невозможна — это ограничение `concurrent.futures`, в отличие от asyncio, где `Task.cancel()` ставит `CancelledError` в точку `await`.',
                },
                {
                  type: 'table',
                  head: ['Вызов', 'Поведение'],
                  rows: [
                    ['future.result()', 'блокирует, поднимает исключение'],
                    ['future.result(timeout=2)', 'TimeoutError, задача продолжает работать'],
                    ['future.exception()', 'исключение или None'],
                    ['future.cancel()', 'True только до старта'],
                    ['as_completed(fs)', 'порядок завершения'],
                    ['wait(fs, ...)', 'done/not_done снимком'],
                  ],
                },
              ],
            },
            {
              id: 'py-l30-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Чем `executor.submit()` отличается от `executor.map()`?',
                options: [
                  { id: 'a', text: 'submit — для одной задачи и возвращает Future; map — для iterable и возвращает список' },
                  { id: 'b', text: 'submit быстрее' },
                  { id: 'c', text: 'map параллельный, submit последовательный' },
                  { id: 'd', text: 'Это одно и то же' },
                ],
                correct: ['a'],
                explanation:
                  'submit — одна задача → Future (можно управлять таймаутом, порядком, ошибками). map — пачка задач → список результатов в порядке входа (проще, но меньше контроля). submit используют, когда нужен контроль над каждой задачей.',
              },
            },
            {
              id: 'py-l30-s4',
              title: 'Практика: тайминги пула',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сколько времени займёт N задач в пуле из W воркеров, если каждая задача — T секунд? Формула: `ceil(N / W) × T` (волны параллелизма). Например, 8 задач, 4 воркера, по 0.5 сек — 2 волны × 0.5 = 1 сек.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'import math\n\nn_tasks = 8          # задач\nworkers = 4          # потоков в пуле\nt_per = 0.5          # секунд на задачу\n\n# Задача: посчитать время выполнения.\n# waves = ceil(n_tasks / workers)\n# total = waves * t_per\n# Формат: "<total> сек" (одно число)\n\ntotal = None  # TODO\nprint(f"{total} сек")\n',
                    task: 'Посчитайте время: `waves = ceil(8 / 4) = 2`, `total = 2 × 0.5 = 1.0`. Выведите с суффиксом `сек`.',
                    solution:
                      'import math\n\nn_tasks = 8\nworkers = 4\nt_per = 0.5\n\nwaves = math.ceil(n_tasks / workers)\ntotal = waves * t_per\nprint(f"{total} сек")',
                    expected: { type: 'stdout', value: '1.0 сек' },
                    hint: 'waves = math.ceil(n_tasks / workers); total = waves * t_per',
                  },
                },
                {
                  type: 'note',
                  text: 'Если задач 8, а воркеров 4 — 2 волны по 0.5 сек = 1.0 сек. Если 8 задач, 8 воркеров — 1 волна, 0.5 сек. Но: 8 воркеров ≠ 8× ускорение, если задача — CPU-bound (GIL). Для I/O (sleep, HTTP) — близко к идеалу. На собеседовании: «сколько воркеров ставить?» — «для I/O 10–50, для CPU-bound — не потоки, а процессы».',
                },
                {
                  type: 'p',
                  text: 'Пул работает волнами: `waves = ceil(n / workers)`, время ≈ `waves × T`, если задачи одинаковые. При 8 задачах, 4 воркерах и 0,5 с получаем 2 волны и 1 с. Если задачи разной длины, волновая модель ломается: короткие задачи «добирают» освободившихся воркеров, и итог ближе к `max(сумма / workers, самая долгая)`.',
                },
                {
                  type: 'code',
                  caption: 'Проверка волновой модели',
                  lang: 'python',
                  code: 'import math\nimport time\nfrom concurrent.futures import ThreadPoolExecutor\n\ndef task(seconds):\n    time.sleep(seconds)\n\ndef run(n, workers, seconds):\n    start = time.perf_counter()\n    with ThreadPoolExecutor(max_workers=workers) as ex:\n        list(ex.map(task, [seconds] * n))\n    return time.perf_counter() - start\n\nn, workers, seconds = 8, 4, 0.5\nprint(\'волн:\', math.ceil(n / workers))\nprint(\'факт:\', round(run(n, workers, seconds), 2), \'c\')',
                },
                {
                  type: 'p',
                  text: 'Выбор числа воркеров — не «чем больше, тем лучше». Для I/O-задач потолок задаёт внешняя система: пул соединений, лимиты API, БД. Для CPU-bound потоки бесполезны, а процессы ограничены числом ядер и памятью. Закон Литтла подсказывает: чтобы держать 500 RPS при среднем ответе 100 мс, нужно около 50 одновременных запросов, а не 500 потоков.',
                },
                {
                  type: 'p',
                  text: 'Пул не создаёт «магическую» параллельность: если задач меньше, чем воркеров, лишние потоки простаивают. Для смешанной нагрузки держите два пула — I/O и CPU — и не давайте им делить одни и те же лимиты.',
                },
              ],
            },
            {
              id: 'py-l30-s5',
              title: 'Проверь себя: map vs submit',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Когда стоит выбрать `submit` вместо `map`?',
                options: [
                  { id: 'a', text: 'Нужен таймаут на отдельную задачу' },
                  { id: 'b', text: 'Нужно обрабатывать результаты по мере завершения (as_completed)' },
                  { id: 'c', text: 'Нужен список результатов в порядке исходного iterable' },
                  { id: 'd', text: 'Нужна разная обработка ошибок для разных задач' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'submit + Future даёт: таймаут (a), as_completed (b), кастомную обработку ошибок (d). А map (c) — проще, но даёт список в порядке iterable и общий try/except на весь список. Для «все задачи простые и одинаковые» — map. Для «нужен контроль над каждой» — submit.',
              },
            },
          ],
        },
        {
          id: 'py-l31',
          title: 'Lock, RLock и race condition',
          minutes: 30,
          steps: [
            {
              id: 'py-l31-s1',
              title: 'Race condition: когда данные портятся',
              type: 'theory',
              blocks: [
                {
                  type: 'mermaid',
                  caption: 'Потерянное обновление: оба потока читают старый counter',
                  code: 'sequenceDiagram\n  participant T1 as Поток 1\n  participant C as counter = 0\n  participant T2 as Поток 2\n\n  T1->>C: read → 0\n  T2->>C: read → 0\n  Note over T1,T2: Оба потока прочитали<br/>старое значение 0\n  T1->>C: write 1\n  T2->>C: write 1\n  Note over C: Результат: 1<br/>(ожидалось 2)<br/>Одно обновление потеряно',
                },
                {
                  type: 'p',
                  text: 'Race condition — ситуация, когда два потока одновременно читают и пишут общие данные, и результат зависит от порядка. Классический пример: счётчик, который два потока увеличивают на 1 — а получается не 2, а 1, потому что оба прочитали старое значение до того, как записать новое.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Демонстрация гонки',
                  code: 'import threading\n\ncounter = 0\n\ndef increment():\n    global counter\n    for _ in range(100_000):\n        counter += 1     # НЕ атомарно: read → add → write\n\nthreads = [threading.Thread(target=increment) for _ in range(5)]\nfor t in threads: t.start()\nfor t in threads: t.join()\n\nprint(counter)   # ожидалось 500_000, а получится ~487_000 (разное)\n\n# Причина: counter += 1 — три байткода (LOAD, ADD, STORE).\n# Между ними GIL может переключить поток. Два потока читают 10,\n# оба пишут 11 — единица потеряна.',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Исправление: Lock',
                  code: 'import threading\n\ncounter = 0\nlock = threading.Lock()\n\ndef increment():\n    global counter\n    for _ in range(100_000):\n        with lock:          # ← только один поток входит одновременно\n            counter += 1\n\nthreads = [threading.Thread(target=increment) for _ in range(5)]\nfor t in threads: t.start()\nfor t in threads: t.join()\n\nprint(counter)   # всегда 500_000',
                },
                {
                  type: 'note',
                  text: 'Race condition — самая коварная категория багов: проявляется не всегда, зависит от скорости, нагрузки, удачи. В тестах — то самое «падает через раз». Использование Lock — обязательная практика при работе с общими данными в потоках.',
                },
                {
                  type: 'p',
                  text: 'Race condition — это не «одновременная запись», а потерянное обновление из-за чередования шагов. `counter += 1` компилируется в несколько байткодов: загрузить значение, сложить, сохранить. GIL гарантирует атомарность отдельного байткода, но не последовательности, поэтому между load и store поток может быть вытеснен, и два потока запишут одно и то же число.',
                },
                {
                  type: 'code',
                  caption: 'Воспроизводимая гонка',
                  lang: 'python',
                  code: 'import threading\nimport time\n\ncounter = 0\n\ndef bump():\n    global counter\n    for _ in range(100_000):\n        current = counter      # read\n        time.sleep(0)          # уступаем GIL — окно для гонки\n        counter = current + 1  # write\n\nthreads = [threading.Thread(target=bump) for _ in range(4)]\nfor t in threads:\n    t.start()\nfor t in threads:\n    t.join()\n\nprint(counter)   # заметно меньше 400_000 — обновления потеряны',
                },
                {
                  type: 'p',
                  text: 'В тестах гонка проявляется как flaky: на быстрой машине проходит, на загруженной CI падает. Ловить её стресс-тестом (много итераций, маленький switch interval, несколько прогонов), а не одним запуском. В свободнопоточной сборке Python 3.13+ гонки вылезают чаще, потому что потоки действительно идут параллельно.',
                },
                {
                  type: 'table',
                  head: ['Операция', 'Атомарна в CPython?'],
                  rows: [
                    ['list.append', 'да (деталь реализации)'],
                    ['d[k] = v', 'да'],
                    ['x += 1', 'нет: load/add/store'],
                    ['lst[0] += 1', 'нет: get/set'],
                    ['d[k] = d.get(k, 0) + 1', 'нет'],
                    ['len(lst)', 'да'],
                  ],
                },
              ],
            },
            {
              id: 'py-l31-s2',
              title: 'Lock vs RLock vs Semaphore',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Три примитива синхронизации',
                  code: 'import threading\n\n# Lock — простой мьютекс: один поток за раз\nlock = threading.Lock()\nwith lock:\n    ...    # только один поток здесь\n\n# RLock (reentrant) — можно повторно войти из того же потока\nrlock = threading.RLock()\nwith rlock:\n    with rlock:      # не заблокируется\n        ...\n\n# Semaphore — N потоков одновременно\nsem = threading.Semaphore(3)\nwith sem:\n    ...    # до 3 потоков одновременно\n\n# Event — сигнал между потоками\nevent = threading.Event()\n# поток 1: event.wait()  — ждёт\n# поток 2: event.set()   — будит всех',
                },
                {
                  type: 'table',
                  caption: 'Когда что',
                  head: ['Примитив', 'Смысл', 'Когда'],
                  rows: [
                    ['Lock', '1 поток за раз', 'Общий счётчик, файл, БД-соединение'],
                    ['RLock', '1 поток, но можно входить повторно', 'Рекурсивные вызовы с lock'],
                    ['Semaphore(N)', 'N потоков за раз', 'Rate limiting (не больше 5 запросов одновременно)'],
                    ['Event', 'Флаг + оповещение', 'Один поток ждёт сигнала от другого'],
                    ['Condition', 'Ожидание условия', 'Producer-consumer, сложные сценарии'],
                  ],
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Rate limiting через Semaphore',
                  code: 'import threading\nimport time\nimport requests\n\nsem = threading.Semaphore(5)   # не больше 5 запросов одновременно\n\ndef fetch(url):\n    with sem:\n        return requests.get(url, timeout=10)\n\nthreads = [threading.Thread(target=fetch, args=(u,)) for u in urls]\nfor t in threads: t.start()\nfor t in threads: t.join()\n# 100 запросов, но не более 5 одновременно — сервер не упадёт',
                },
                {
                  type: 'p',
                  text: '`Lock` — бинарный семафор: `acquire` ждёт, пока другой поток не отпустит. `RLock` запоминает владельца и счётчик, поэтому тот же поток может войти повторно, а другой — нет. `Semaphore(N)` разрешает N входов, `BoundedSemaphore` запрещает отпускать больше, чем захвачено (ловит баги). `Event` — флаг с оповещением, `Condition` — ожидание произвольного условия, `Barrier` — синхронная точка для N потоков.',
                },
                {
                  type: 'code',
                  caption: 'Единый порядок захвата против дедлока',
                  lang: 'python',
                  code: 'import threading\n\nlock_a = threading.Lock()\nlock_b = threading.Lock()\n\ndef transfer(src, dst, amount, first, second):\n    # всегда захватываем в одном и том же порядке\n    with first:\n        with second:\n            src[0] -= amount\n            dst[0] += amount\n\nacc1, acc2 = [100], [50]\nt1 = threading.Thread(target=transfer, args=(acc1, acc2, 10, lock_a, lock_b))\nt2 = threading.Thread(target=transfer, args=(acc2, acc1, 5, lock_a, lock_b))\nt1.start(); t2.start()\nt1.join(); t2.join()\nprint(acc1, acc2)     # [95] [55]',
                },
                {
                  type: 'p',
                  text: 'Дедлок возникает, когда два потока держат по одной блокировке и ждут вторую. Лечится глобальным порядком захвата, `acquire(timeout=...)` с повторной попыткой или сведением к одной блокировке. GIL не спасает от дедлока: это логическая взаимоблокировка, а не гонка за байткод. И не держите Lock во время сетевого вызова — это сериализует всю секцию и убивает конкурентность.',
                },
                {
                  type: 'table',
                  head: ['Примитив', 'Смысл', 'Типичное применение'],
                  rows: [
                    ['Lock', 'один вход', 'счётчик, общий буфер'],
                    ['RLock', 'повторный вход того же потока', 'рекурсивные методы'],
                    ['Semaphore(N)', 'N входов', 'rate limiting, пул ресурсов'],
                    ['Event', 'флаг + оповещение', 'старт/стоп воркеров'],
                    ['Condition', 'ожидание условия', 'producer-consumer'],
                    ['Barrier', 'точка встречи N потоков', 'фазовые тесты'],
                  ],
                },
              ],
            },
            {
              id: 'py-l31-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Два потока увеличивают общий счётчик. Что использовать, чтобы результат был корректным?',
                options: [
                  { id: 'a', text: 'Ничего — GIL защищает от гонок' },
                  { id: 'b', text: 'threading.Lock вокруг counter += 1' },
                  { id: 'c', text: 'time.sleep() между операциями' },
                  { id: 'd', text: 'Добавить больше потоков' },
                ],
                correct: ['b'],
                explanation:
                  'GIL защищает отдельные байткоды, но не составные операции (read → add → write). Между ними поток может быть вытеснен. Lock сериализует доступ: только один поток за раз выполняет counter += 1.',
              },
            },
            {
              id: 'py-l31-s4',
              title: 'Проверь себя: примитивы',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте примитив синхронизации и его назначение',
                pairs: [
                  { left: 'Lock', right: 'Только один поток за раз' },
                  { left: 'RLock', right: 'Тот же поток может войти повторно' },
                  { left: 'Semaphore(N)', right: 'N потоков одновременно' },
                  { left: 'Event', right: 'Флаг: один поток ждёт, другой будит' },
                ],
                explanation:
                  'Lock — «один за раз». RLock — «один, но можно повторно из того же потока» (например, рекурсивный вызов). Semaphore(N) — «N за раз» (rate limiting). Event — «сигнал» между потоками (один ждёт, другой устанавливает).',
              },
            },
            {
              id: 'py-l31-s5',
              title: 'Практика: симуляция race и Lock',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сымитируем race condition без реальных потоков: каждый «поток» читает counter, прибавляет 1, пишет обратно. Если два потока «одновременно» прочитали одно и то же значение — одна инкрементация теряется. Посчитаем, сколько получится при N инкрементациях с `lost`-потерями.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'total_increments = 100   # инкрементаций\nlost_per_pair = 1        # потерь на пару «одновременных» чтений\n# Сымитируем: каждые 2 инкремента, выполненных «одновременно»,\n# теряют 1 (оба прочитали одно значение).\n# lost = (total_increments // 2) * lost_per_pair\n# final = total_increments - lost\n\nlost = None  # TODO\nfinal = None  # TODO\nprint(f"{final}")\n',
                    task: 'Посчитайте `lost = (total_increments // 2) × lost_per_pair` и `final = total_increments - lost`. Выведите `final`.',
                    solution:
                      'total_increments = 100\nlost_per_pair = 1\n\nlost = (total_increments // 2) * lost_per_pair\nfinal = total_increments - lost\nprint(f"{final}")',
                    expected: { type: 'stdout', value: '50' },
                    hint: 'lost = (total_increments // 2) * lost_per_pair; final = total_increments - lost',
                  },
                },
                {
                  type: 'note',
                  text: '100 инкрементаций «парами» → 50 пар → 50 потеряно → 50 осталось. Это упрощённая модель, но она показывает суть: без Lock результат непредсказуем и обычно меньше ожидаемого. С Lock — всегда 100. Именно поэтому Lock обязателен для счётчиков, буферов, любых общих mutable-структур в потоках.',
                },
                {
                  type: 'p',
                  text: 'Модель потерь проста: если два потока прочитали одно значение до записи, одна инкрементация теряется. При N инкрементах парами теряется около половины — именно это показывает учебный расчёт. В реальности потери зависят от планировщика: может теряться 1 из 1000, а может 1 из 2 — поэтому баг и нестабилен.',
                },
                {
                  type: 'code',
                  caption: 'Счётчик с Lock и замер цены',
                  lang: 'python',
                  code: 'import threading\nimport time\n\ncounter = 0\nlock = threading.Lock()\n\ndef bump():\n    global counter\n    for _ in range(100_000):\n        with lock:\n            counter += 1\n\nstart = time.perf_counter()\nthreads = [threading.Thread(target=bump) for _ in range(4)]\nfor t in threads: t.start()\nfor t in threads: t.join()\nprint(counter, round(time.perf_counter() - start, 3), \'c\')   # 400000',
                },
                {
                  type: 'p',
                  text: 'Lock гарантирует корректность, но стоит времени: на 400 тысячах инкрементов накладные расходы заметны, а при высокой конкуренции потоки простаивают в ожидании. Если счётчик нужен только для статистики, часто лучше `queue.Queue` или атомарные операции на уровне БД. Если операция тяжёлая — уменьшайте критическую секцию: считайте локально, а под lock только обновляйте общий результат.',
                },
                {
                  type: 'p',
                  text: 'При высокой конкуренции помогает striped counter: N независимых счётчиков, поток берёт `hash(threading.get_ident()) % N`, а итог суммируется в конце — ожидания на одном lock меньше.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l32',
          title: 'multiprocessing: обход GIL',
          minutes: 30,
          steps: [
            {
              id: 'py-l32-s1',
              title: 'Процессы вместо потоков',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'multiprocessing создаёт отдельные процессы ОС. У каждого процесса — свой Python-интерпретатор, своя память, свой GIL. Это позволяет реально использовать все ядра. Плата — дороже создание (десятки мс против микросекунд), и данные надо явно передавать через IPC (очереди, pipes, shared memory).',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Тот же CPU-bound, но в процессах',
                  code: 'from multiprocessing import Pool\nimport time\n\ndef cpu_work(n):\n    return sum(i * i for i in range(n))\n\nif __name__ == "__main__":      # ← обязательно для multiprocessing!\n    data = [10_000_000] * 4\n\n    # Последовательно\n    start = time.perf_counter()\n    list(map(cpu_work, data))\n    print(f"Последовательно: {time.perf_counter() - start:.2f} сек")\n\n    # В 4 процесса — реальное ускорение\n    start = time.perf_counter()\n    with Pool(4) as pool:\n        pool.map(cpu_work, data)\n    print(f"В процессах: {time.perf_counter() - start:.2f} сек")\n    # В процессах: ~4x быстрее на 4 ядрах',
                },
                {
                  type: 'note',
                  text: 'if __name__ == "__main__": — ОБЯЗАТЕЛЬНО для multiprocessing на Windows и macOS. Без этого дочерние процессы при импорте модуля снова создадут процессы — бесконечная рекурсия и краш. Это не прихоть, а требование spawn-модели.',
                },
                {
                  type: 'p',
                  text: 'Процесс — это отдельный интерпретатор с собственной памятью и собственным GIL. Поэтому CPU-bound реально распараллеливается, но данные не разделяются: аргументы и результаты передаются через pickle и IPC. Запуск процесса стоит десятки миллисекунд (на Windows — дороже), поэтому пул процессов почти всегда лучше, чем `Process` на каждую задачу.',
                },
                {
                  type: 'code',
                  caption: 'Process с очередью результатов',
                  lang: 'python',
                  code: 'import multiprocessing as mp\n\ndef work(x, q):\n    q.put(x * x)\n\nif __name__ == \'__main__\':\n    q = mp.Queue()\n    procs = [mp.Process(target=work, args=(i, q)) for i in range(4)]\n    for p in procs:\n        p.start()\n    results = [q.get() for _ in procs]\n    for p in procs:\n        p.join()\n    print(sorted(results))   # [0, 1, 4, 9]',
                },
                {
                  type: 'p',
                  text: 'Стартовые методы: `spawn` (Windows и macOS по умолчанию) запускает новый интерпретатор и импортирует модуль — отсюда обязательный `if __name__ == \'__main__\'`; `fork` (Linux) копирует процесс со всей памятью, быстрее, но небезопасен с потоками и на 3.14+ перестал быть методом по умолчанию; `forkserver` — компромисс. Выбирать явно: `mp.get_context(\'spawn\')`.',
                },
                {
                  type: 'table',
                  head: ['Свойство', 'Потоки', 'Процессы'],
                  rows: [
                    ['Память', 'общая', 'раздельная, через IPC'],
                    ['GIL', 'один', 'у каждого свой'],
                    ['CPU-bound', 'не ускоряет', 'ускоряет'],
                    ['Создание', 'микросекунды', 'десятки миллисекунд'],
                    ['Windows', 'работает', 'нужен __main__'],
                  ],
                },
              ],
            },
            {
              id: 'py-l32-s2',
              title: 'Pool, обмен данными, ограничения',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Pool: параллельные вычисления',
                  code: 'from multiprocessing import Pool\n\ndef process_image(path):\n    # CPU-bound: чтение, обработка, запись\n    return f"processed {path}"\n\nif __name__ == "__main__":\n    files = [f"img_{i}.jpg" for i in range(100)]\n    with Pool() as pool:                    # Pool() = CPU cores\n        results = pool.map(process_image, files)\n    print(f"Обработано {len(results)} файлов")\n\n    # С таймаутом\n    with Pool(4) as pool:\n        try:\n            result = pool.apply_async(process_image, (files[0],)).get(timeout=10)\n        except TimeoutError:\n            print("Не уложилось")',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Обмен данными: Queue и Manager',
                  code: 'from multiprocessing import Process, Queue\n\ndef worker(q):\n    q.put("результат из процесса")\n\nif __name__ == "__main__":\n    q = Queue()\n    p = Process(target=worker, args=(q,))\n    p.start()\n    print(q.get())     # "результат из процесса"\n    p.join()\n\n# Для сложных структур — Manager\nfrom multiprocessing import Manager\nwith Manager() as manager:\n    shared_dict = manager.dict()\n    # процессы могут писать в shared_dict',
                },
                {
                  type: 'table',
                  caption: 'Threading vs Multiprocessing',
                  head: ['Критерий', 'threading', 'multiprocessing'],
                  rows: [
                    ['GIL', 'Один на всех', 'У каждого свой'],
                    ['CPU-bound', 'Не ускоряет', 'Ускоряет (реально)'],
                    ['I/O-bound', 'Хорошо', 'Работает, но оверкилл'],
                    ['Создание', 'Микросекунды', 'Десятки миллисекунд'],
                    ['Обмен данными', 'Общая память (нужен Lock)', 'IPC (Queue, Manager, shared memory)'],
                    ['Windows', 'Работает', 'Только через if __name__'],
                  ],
                },
                {
                  type: 'p',
                  text: '`Pool` — пул процессов с методами `map`, `starmap`, `imap`, `imap_unordered`, `apply_async`. `map` режет вход на чанки (`chunksize`), чтобы не гонять IPC на каждый элемент; для больших задач это критично. `imap_unordered` отдаёт результаты по мере готовности и не держит весь список в памяти — то, что нужно для потоковой обработки.',
                },
                {
                  type: 'code',
                  caption: 'Потоковая обработка через imap_unordered',
                  lang: 'python',
                  code: 'from multiprocessing import Pool\n\ndef work(x):\n    return x * x\n\nif __name__ == \'__main__\':\n    with Pool(4) as pool:\n        for result in pool.imap_unordered(work, range(10), chunksize=2):\n            print(result, end=\' \')\n    print()',
                },
                {
                  type: 'p',
                  text: 'Обмен данными: `Queue`/`Pipe` — потоки байтов через pickle, `Manager` — прокси к словарю/списку (удобно, но медленно: каждый доступ — IPC), `Value`/`Array` — разделяемая память для простых типов, `shared_memory` — для numpy-массивов без копирования. Ограничения: нельзя передать лямбду, открытый файл, сокет или объект с несериализуемым состоянием; исключения тоже должны быть picklable.',
                },
                {
                  type: 'table',
                  head: ['Способ обмена', 'Скорость', 'Когда'],
                  rows: [
                    ['Queue / Pipe', 'средняя', 'сообщения, задачи'],
                    ['Manager.dict/list', 'низкая', 'редкие обновления'],
                    ['Value / Array', 'высокая', 'числа, фиксированные буферы'],
                    ['shared_memory', 'высокая', 'numpy-массивы, изображения'],
                    ['Pool.map', 'высокая на чанках', 'пакетная обработка'],
                  ],
                },
              ],
            },
            {
              id: 'py-l32-s3',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Зачем нужен `if __name__ == "__main__":` в multiprocessing на Windows?',
                options: [
                  { id: 'a', text: 'Без него дочерние процессы при импорте модуля создадут новые процессы — бесконечная рекурсия' },
                  { id: 'b', text: 'Это ускоряет выполнение в 2 раза' },
                  { id: 'c', text: 'Windows использует spawn-модель: дочерний процесс импортирует ваш модуль заново' },
                  { id: 'd', text: 'Это требование PEP 8' },
                ],
                correct: ['a', 'c'],
                explanation:
                  'Windows/macOS используют spawn: дочерний процесс импортирует ваш модуль заново. Без защиты `if __name__` он снова создаст процессы, те — ещё, и так до краша. На Linux (fork) такого не было бы. b — миф (ускорения нет). d — PEP 8 не про multiprocessing.',
              },
            },
            {
              id: 'py-l32-s4',
              title: 'Проверь себя: когда multiprocessing',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'У вас 1000 HTTP-запросов к API. Что выбрать?',
                options: [
                  { id: 'a', text: 'multiprocessing — процессы быстрее' },
                  { id: 'b', text: 'threading/async — I/O-bound, GIL отпускается на I/O' },
                  { id: 'c', text: 'Всё равно — разницы нет' },
                  { id: 'd', text: 'multiprocessing, потому что запросов много' },
                ],
                correct: ['b'],
                explanation:
                  'HTTP — I/O-bound: GIL отпускается, потоки/async работают параллельно. multiprocessing (a, d) — оверкилл: 1000 процессов × ~30 MB RAM = 30 GB, IPC-оверхед. Правило: I/O — потоки/async, CPU-bound (вычисления, парсинг, шифрование) — процессы.',
              },
            },
            {
              id: 'py-l32-s5',
              title: 'Практика: параллельное ускорение',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Сколько времени займёт CPU-bound задача на N ядрах, если последовательно — T секунд? Формула: `T / N` (в идеале, без учёта оверхеда). Реально — `T / N × 1.1` (10% оверхед на IPC и создание процессов).',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      't_sequential = 20.0    # секунд последовательно\ncores = 4              # процессов\noverhead = 1.1         # 10% оверхед\n\n# Задача: посчитать время с multiprocessing.\n# parallel = (t_sequential / cores) * overhead\n# Формат: два знака после точки\n\nparallel = None  # TODO\nprint(f"{parallel:.2f} сек")\n',
                    task: 'Посчитайте `parallel = (t_sequential / cores) × overhead`. Выведите с точностью 2 знака.',
                    solution:
                      't_sequential = 20.0\ncores = 4\noverhead = 1.1\n\nparallel = (t_sequential / cores) * overhead\nprint(f"{parallel:.2f} сек")',
                    expected: { type: 'stdout', value: '5.50 сек' },
                    hint: 'parallel = (t_sequential / cores) * overhead',
                  },
                },
                {
                  type: 'note',
                  text: '20 сек / 4 ядра × 1.1 = 5.5 сек. В идеале было бы 5 сек. Оверхед — создание процессов, передача данных через IPC, синхронизация. Для реальных задач: 4× ускорение на 4 ядрах — уже хорошо. 8× на 8 ядрах — редкость (амдал: не всё параллелится). На собеседовании: «какое ускорение ожидать?» — «2–3× на 4 ядрах — реалистично, 4× — идеал».',
                },
                {
                  type: 'p',
                  text: 'Идеальное ускорение `T / N` почти недостижимо: запуск процессов, pickling аргументов и результатов, синхронизация и неравномерность задач съедают 10–30%. Закон Амдала добавляет второй предел: последовательная часть работы не параллелится, поэтому при 10% последовательного кода максимум — около 10× даже на бесконечном числе ядер.',
                },
                {
                  type: 'code',
                  caption: 'Оценка с оверхедом и закон Амдала',
                  lang: 'python',
                  code: 'def amdahl(p, n):\n    return 1 / ((1 - p) + p / n)\n\nfor n in (1, 2, 4, 8, 16):\n    print(n, round(amdahl(0.9, n), 2))\n# 1 1.0 / 2 1.82 / 4 3.08 / 8 4.71 / 16 6.4',
                },
                {
                  type: 'p',
                  text: 'Память тоже ограничивает: каждый процесс — это интерпретатор и копия данных, десятки мегабайт минимум. Четыре процесса на задачу с большим DataFrame могут утроить потребление RAM. Для I/O-задач процессы не нужны вовсе: 1000 HTTP-запросов в 1000 процессов — это гигабайты памяти и секунды на запуск, тогда как asyncio обойдётся одним процессом.',
                },
                {
                  type: 'p',
                  text: 'Передача больших объектов через IPC стоит дорого: pickle копирует данные, а `Manager`-прокси делает IPC на каждый доступ. Для numpy-массивов используйте `shared_memory`, для больших результатов — запись в файл или БД, а не возврат через `Pool`. `chunksize` уменьшайте только когда задач много и они короткие. Перед выбором N процессов проверьте, что задача действительно CPU-bound: если она ждёт сеть, процессы только добавят оверхед.',
                },
              ],
            },
          ],
        },
        {
          id: 'py-l33',
          title: 'Что выбрать: сравнение и практика в тестах',
          minutes: 30,
          steps: [
            {
              id: 'py-l33-s1',
              title: 'Дерево решений',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'text',
                  caption: 'Алгоритм выбора',
                  code: 'Задача I/O-bound (сеть, диск, БД)?\n├── Мало задач (< 100) → asyncio (проще, легче)\n├── Много задач + нужна совместимость → ThreadPoolExecutor\n└── Уже есть блокирующие библиотеки (requests) → ThreadPoolExecutor\n\nЗадача CPU-bound (вычисления)?\n├── Используется numpy/scipy → threading может помочь (GIL отпускается в C)\n└── Чистый Python → multiprocessing\n\nСмешанная задача?\n→ Разделить: I/O через потоки/async, CPU через процессы',
                },
                {
                  type: 'table',
                  caption: 'Итоговое сравнение',
                  head: ['Инструмент', 'I/O-bound', 'CPU-bound', 'Простота', 'Когда выбирать'],
                  rows: [
                    ['asyncio', '✅✅', '❌', 'Средне', 'Много HTTP/DB, современный код'],
                    ['threading', '✅', '❌', 'Просто', 'Блокирующие библиотеки (requests)'],
                    ['ThreadPoolExecutor', '✅', '❌', 'Просто', 'Пул потоков, стандарт'],
                    ['multiprocessing', '⚠️', '✅✅', 'Сложно', 'CPU-bound: парсинг, крипто, ML'],
                    ['ProcessPoolExecutor', '⚠️', '✅', 'Средне', 'Пул процессов, стандарт'],
                  ],
                },
                {
                  type: 'note',
                  text: 'Правило: если задача — «много запросов к API», asyncio или ThreadPoolExecutor. Если «много вычислений», multiprocessing. Не пытайтесь обойти GIL через threading для CPU — это не работает. И не используйте multiprocessing для I/O — это оверкилл.',
                },
                {
                  type: 'p',
                  text: 'Выбор инструмента начинается с измерения, а не с интуиции. `timeit` меряет микробенчмарки, `cProfile` + `pstats` — где именно сосредоточено время, `py-spy` снимает профиль работающего процесса без правок кода, `tracemalloc` и `memray` ищут утечки памяти. Без профиля оптимизация превращается в угадывание: часто «медленное место» — не тот цикл, на который думали.',
                },
                {
                  type: 'code',
                  caption: 'timeit, cProfile, py-spy',
                  lang: 'bash',
                  code: '# микробенчмарк\npython -m timeit -s \'data = list(range(1000))\' \'sum(data)\'\n\n# профиль функций\npython -m cProfile -o prof.out app.py\npython -c \'import pstats; pstats.Stats("prof.out").sort_stats("cumtime").print_stats(10)\'\n\n# профиль работающего процесса\npy-spy top --pid 12345',
                },
                {
                  type: 'p',
                  text: 'Порядок оптимизации: алгоритм и структура данных, батчинг I/O, кэширование, C-расширения (numpy), и только потом конкурентность. Преждевременный `-n auto` или `multiprocessing` на задаче, которая выполняется 50 мс, даст замедление. Правило: сначала профиль, потом гипотеза, потом замер до/после на одном и том же окружении.',
                },
                {
                  type: 'table',
                  head: ['Инструмент', 'Что измеряет', 'Когда'],
                  rows: [
                    ['timeit', 'микробенчмарк', 'сравнить два выражения'],
                    ['cProfile', 'время по функциям', 'найти горячие функции'],
                    ['py-spy', 'сэмплы стека', 'профиль без перезапуска'],
                    ['tracemalloc', 'выделения памяти', 'утечки и пики'],
                    ['pytest --durations=10', 'медленные тесты', 'ускорить прогон'],
                  ],
                },
              ],
            },
            {
              id: 'py-l33-s2',
              title: 'Параллельные тесты: pytest-xdist',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Самое частое применение многопоточности в QA — параллельный запуск тестов. pytest-xdist запускает тесты в нескольких процессах (не потоках!) — реальное ускорение на всех ядрах.',
                },
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Установка и запуск',
                  code: 'pip install pytest-xdist\n\n# 4 процесса\npytest -n 4\n\n# автоопределение числа ядер\npytest -n auto\n\n# по файлам (-n loadfile — быстрее старт)\npytest -n auto --dist=loadfile',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'Что ломается при параллелизме',
                  code: '# ПРОБЛЕМА: все тесты используют одного и того же пользователя test@x.com\n# при параллельном запуске они мешают друг другу — race condition в БД\n\ndef test_update_profile():\n    user = get_or_create("test@x.com")    # ← один пользователь на всех!\n    user.name = "Анна"\n    ...\n\n# РЕШЕНИЕ: уникальные данные на тест\nimport uuid\n\ndef test_update_profile():\n    email = f"user_{uuid.uuid4().hex[:8]}@x.com"    # ← уникальный\n    user = create_user(email=email)\n    user.name = "Анна"\n    ...',
                },
                {
                  type: 'list',
                  items: [
                    'pytest -n N — N процессов (не потоков)',
                    '-n auto — по числу CPU-ядер',
                    'Тесты должны быть независимы: не делить данные, не полагаться на порядок',
                    'Уникальные данные на тест (uuid, timestamp в email) — обязательны',
                    'Фикстуры scope=session создаются один раз на каждый процесс (не на весь прогон)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Если тесты зелёные последовательно, но падают с -n auto — это shared state. 90% случаев: два теста одновременно пишут в одну строку БД или используют один файл. Фикс — уникальные данные на тест. Это одна из самых частых задач в QA-автоматизации.',
                },
                {
                  type: 'p',
                  text: 'pytest-xdist запускает тесты в отдельных процессах-воркерах, поэтому реально использует все ядра. `-n auto` берёт число CPU, `--dist loadfile` раздаёт целыми файлами (меньше конфликтов и быстрее старт), `loadscope` держит вместе тесты одного класса или модуля, `loadgroup` — по маркеру `xdist_group`. Главное правило: тесты не должны делить состояние.',
                },
                {
                  type: 'code',
                  caption: 'conftest.py: уникальные данные и каталог воркера',
                  lang: 'python',
                  code: 'import uuid\nimport pytest\n\n@pytest.fixture\ndef unique_email():\n    return f\'user_{uuid.uuid4().hex[:8]}@example.com\'\n\n@pytest.fixture(scope=\'session\')\ndef worker_dir(tmp_path_factory, worker_id):\n    return tmp_path_factory.mktemp(f\'worker-{worker_id}\')',
                },
                {
                  type: 'p',
                  text: '`worker_id` — фикстура xdist: `gw0`, `gw1`, а при запуске без xdist — `master`. `scope=\'session\'` в xdist означает «на процесс», а не «на весь прогон»: база данных, браузер, кэш создаются N раз. Отсюда классические грабли: фикстура с `DROP TABLE` в session-скоупе роняет параллельные тесты.',
                },
                {
                  type: 'table',
                  head: ['Режим --dist', 'Как распределяет', 'Когда'],
                  rows: [
                    ['load', 'по одному тесту', 'максимальный параллелизм'],
                    ['loadfile', 'целыми файлами', 'быстрый старт, меньше конфликтов'],
                    ['loadscope', 'модуль/класс целиком', 'общие фикстуры'],
                    ['loadgroup', 'по маркеру xdist_group', 'связанные тесты на одном воркере'],
                    ['worksteal', 'динамически забирает', 'неравномерные тесты'],
                  ],
                },
              ],
            },
            {
              id: 'py-l33-s3',
              title: 'Playwright: параллельные браузеры',
              type: 'theory',
              blocks: [
                {
                  type: 'code',
                  lang: 'bash',
                  caption: 'Параллельные браузеры в Playwright',
                  code: '# pytest-xdist + pytest-playwright\npytest -n 4\n\n# Каждый процесс получит свой браузер (context)\n# 4 браузера параллельно — в 4 раза быстрее',
                },
                {
                  type: 'code',
                  lang: 'python',
                  caption: 'conftest.py: один браузер на процесс',
                  code: 'import pytest\nfrom playwright.sync_api import sync_playwright\n\n@pytest.fixture(scope="session")\ndef browser():\n    """Один браузер на весь процесс — не на каждый тест"""\n    with sync_playwright() as p:\n        b = p.chromium.launch(headless=True)\n        yield b\n        b.close()\n\n@pytest.fixture\ndef page(browser):\n    """Свежая страница на каждый тест (но тот же браузер)"""\n    context = browser.new_context()\n    page = context.new_page()\n    yield page\n    context.close()',
                },
                {
                  type: 'list',
                  items: [
                    'scope="session" для browser — создаётся один раз на процесс',
                    'scope="function" для page — новая страница на каждый тест',
                    'context — изолированные куки, хранилище, сессия',
                    'pytest -n 4 → 4 процесса → 4 браузера',
                    'Не создавайте новый браузер на каждый тест — это медленно (2–5 сек на запуск)',
                  ],
                },
                {
                  type: 'note',
                  text: 'Playwright сам по себе поддерживает параллельные контексты в одном браузере (context). Но pytest-xdist с несколькими процессами — быстрее: каждый процесс использует своё ядро. Комбинация: N процессов × M контекстов = N×M параллельных тестов.',
                },
                {
                  type: 'p',
                  text: 'Playwright параллелит двумя способами: несколько процессов xdist, в каждом свой браузер, и несколько контекстов внутри одного браузера. Контекст изолирует cookies, localStorage и кэш, поэтому тесты не мешают друг другу. Браузер — дорогой ресурс (сотни мегабайт RAM), его создают один раз на процесс, а страницу — на каждый тест.',
                },
                {
                  type: 'code',
                  caption: 'conftest.py: браузер на процесс, страница на тест',
                  lang: 'python',
                  code: 'import pytest\nfrom playwright.sync_api import sync_playwright\n\n@pytest.fixture(scope=\'session\')\ndef browser():\n    with sync_playwright() as p:\n        b = p.chromium.launch(headless=True)\n        yield b\n        b.close()\n\n@pytest.fixture\ndef page(browser):\n    context = browser.new_context()\n    page = context.new_page()\n    yield page\n    context.close()',
                },
                {
                  type: 'p',
                  text: 'С `pytest-playwright` фикстуры `browser` и `page` уже есть, а `--browser chromium|firefox|webkit` выбирает движок. Не создавайте браузер в function-scope: запуск Chromium — 1–3 секунды на тест. Тяжёлые артефакты (trace, video) включайте только при падении: они замедляют прогон и занимают диск. Для отладки локально — `--headed` и `--slowmo`.',
                },
                {
                  type: 'table',
                  head: ['Ресурс', 'Scope', 'Почему'],
                  rows: [
                    ['playwright', 'session', 'процесс-драйвер один'],
                    ['browser', 'session', 'дорогой запуск'],
                    ['context', 'function', 'изоляция cookies и storage'],
                    ['page', 'function', 'свежее состояние DOM'],
                    ['trace/video', 'on failure', 'скорость и диск'],
                  ],
                },
              ],
            },
            {
              id: 'py-l33-s4',
              title: 'Проверь себя',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Что важно при параллельном запуске тестов через pytest-xdist?',
                options: [
                  { id: 'a', text: 'Уникальные тестовые данные на каждый тест (uuid, timestamp)' },
                  { id: 'b', text: 'Тесты не должны зависеть от порядка выполнения' },
                  { id: 'c', text: 'Использовать threading вместо процессов' },
                  { id: 'd', text: 'Фикстуры scope=session создаются один раз на процесс, а не на весь прогон' },
                ],
                correct: ['a', 'b', 'd'],
                explanation:
                  'Независимость и уникальные данные — обязательны, иначе race condition. pytest-xdist использует процессы (не потоки) — вариант C неверен. Фикстуры session создаются на каждый процесс — это надо помнить при настройке БД, браузеров и т.д.',
              },
            },
            {
              id: 'py-l33-s5',
              title: 'Проверь себя: задача → инструмент',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте задачу и оптимальный инструмент',
                pairs: [
                  { left: '100 HTTP-запросов к API', right: 'asyncio.gather + httpx' },
                  { left: 'Парсинг 1000 больших JSON', right: 'multiprocessing.Pool' },
                  { left: '100 запросов к БД через блокирующий psycopg2', right: 'ThreadPoolExecutor' },
                  { left: 'Параллельный прогон pytest', right: 'pytest-xdist (-n auto)' },
                ],
                explanation:
                  'HTTP без блокирующих библиотек — asyncio. CPU-bound парсинг — multiprocessing. Блокирующий клиент БД — ThreadPoolExecutor (не переписывать на async). Параллельные тесты — pytest-xdist. Правило: «много ждём» → потоки/async, «много считаем» → процессы, «тесты» → xdist.',
              },
            },
          ],
        },
      ],
    },

    // ─────────────────────────────────────────────
    // m6 — Практикум (было py-m10)
    // ─────────────────────────────────────────────
    {
      id: 'py-a-m6',
      title: 'Практикум',
      lessons: [
        {
          id: 'py-l34',
          title: 'Практика: ООП, декораторы, генераторы, async и GIL',
          minutes: 35,
          steps: [
            {
              id: 'py-l34-s1',
              title: 'Вызов конструктора родителя',
              type: 'quiz',
              quiz: {
                kind: 'single',
                question: 'Как в дочернем классе корректно вызвать конструктор `__init__` родительского класса?',
                options: [
                  { id: 'a', text: 'parent.__init__(self)' },
                  { id: 'b', text: 'super().__init__()' },
                  { id: 'c', text: 'this.super()' },
                  { id: 'd', text: 'BaseClass.init()' },
                ],
                correct: ['b'],
                explanation:
                  'В Python 3 функция super().__init__(...) автоматически находит родительский класс согласно порядку разрешения методов (MRO) и передаёт экземпляр self.',
              },
            },
            {
              id: 'py-l34-s2',
              title: 'Сохранение метаданных в декораторе',
              type: 'quiz',
              quiz: {
                kind: 'fill',
                question: 'Какой декоратор из модуля `functools` нужно повесить на функцию `wrapper` внутри вашего декоратора, чтобы сохранить `__name__` и `__doc__` оригинальной функции? (напишите `functools.имя` или просто `имя`)',
                accepted: ['wraps', 'functools.wraps', '@functools.wraps', '@wraps'],
                placeholder: 'functools....',
                hint: 'От английского «оборачивать»',
                explanation:
                  '@functools.wraps(func) копирует __name__, __doc__, __annotations__ и __wrapped__ с исходной функции на обёртку wrapper.',
              },
            },
            {
              id: 'py-l34-s3',
              title: 'Порядок работы асинхронного кода с gather',
              type: 'quiz',
              quiz: {
                kind: 'sorting',
                question: 'Расставьте шаги выполнения асинхронного скрипта с `asyncio.gather` в правильном порядке',
                items: [
                  'Объявление корутин через async def fetch(url)',
                  'Запуск цикла событий через asyncio.run(main())',
                  'Параллельное планирование корутин через await asyncio.gather(fetch("a"), fetch("b"))',
                  'Передача управления в event loop на точках await во время ожидания I/O',
                  'Возврат списка собранных результатов из gather и закрытие event loop',
                ],
                correct: [
                  'Объявление корутин через async def fetch(url)',
                  'Запуск цикла событий через asyncio.run(main())',
                  'Параллельное планирование корутин через await asyncio.gather(fetch("a"), fetch("b"))',
                  'Передача управления в event loop на точках await во время ожидания I/O',
                  'Возврат списка собранных результатов из gather и закрытие event loop',
                ],
                explanation:
                  'asyncio.run создаёт event loop, gather запускает корутины конкурентно, на каждом await управление переключается между задачами, а по завершении всех — возвращается итоговый список.',
              },
            },
            {
              id: 'py-l34-s4',
              title: 'Изменяемое поле в @dataclass',
              type: 'quiz',
              quiz: {
                kind: 'cloze',
                question: 'Заполните пропуски, чтобы безопасно задать пустой список по умолчанию для поля `tags` в `@dataclass`:',
                text: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Article:\n    title: str\n    tags: list[str] = ____(____=list)',
                blanks: [
                  { accepted: ['field'], hint: 'функция настройки поля dataclass' },
                  { accepted: ['default_factory'], hint: 'фабрика значения по умолчанию' },
                ],
                explanation:
                  'В dataclass нельзя писать tags: list = [] (Python выбросит ValueError, защищая от общего списка для всех экземпляров). Используется field(default_factory=list).',
              },
            },
            {
              id: 'py-l34-s5',
              title: 'Магические методы и концепции',
              type: 'quiz',
              quiz: {
                kind: 'matching',
                question: 'Сопоставьте механизм Python и его назначение',
                pairs: [
                  { left: '__eq__', right: 'Определяет поведение оператора сравнения ==' },
                  { left: 'yield', right: 'Превращает функцию в ленивый генератор' },
                  { left: 'threading.Lock()', right: 'Защищает общие данные от состояния гонки (race condition) в потоках' },
                  { left: 'Protocol (typing)', right: 'Структурная (утиная) типизация для проверки наличия методовmypy/pyright' },
                ],
                explanation:
                  '__eq__ отвечает за ==, yield отдаёт значения по одному из генератора, Lock сериализует доступ к критической секции, а Protocol описывает интерфейс без наследования.',
              },
            },
            {
              id: 'py-l34-s6',
              title: 'Расчёт времени параллельных корутин',
              type: 'quiz',
              quiz: {
                kind: 'number',
                question: 'Вы запустили 15 корутин параллельно через `asyncio.gather`, но ограничили их общим `asyncio.Semaphore(5)` (не более 5 одновременно). Каждая корутина ждёт сеть ровно 2 секунды. За сколько секунд завершатся все 15 корутин?',
                correct: 6,
                explanation:
                  '15 задач при лимите семафора в 5 параллельных пойдут в 3 волны (15 / 5 = 3). Каждая волна занимает 2 секунды: 3 × 2 = 6 секунд.',
              },
            },
            {
              id: 'py-l34-s7',
              title: 'Выбор инструмента параллелизма: asyncio vs threading vs multiprocessing',
              type: 'quiz',
              quiz: {
                kind: 'table',
                question: 'Отметьте, какой инструмент лучше всего подходит для каждой характеристики',
                columns: ['asyncio', 'threading', 'multiprocessing'],
                rows: [
                  { label: 'Обходит GIL и загружает все ядра CPU на 100% в чистом Python-коде', correct: ['multiprocessing'] },
                  { label: 'Работает в одном потоке через кооперативную многозадачность (event loop + await)', correct: ['asyncio'] },
                  { label: 'Позволяет распараллелить вызовы старой синхронной библиотеки requests без переписывания на async', correct: ['threading'] },
                  { label: 'У каждого воркера своя изолированная память ОС и свой экземпляр интерпретатора', correct: ['multiprocessing'] },
                ],
                explanation:
                  'Для CPU-bound задач в Python нужен multiprocessing (обход GIL за счёт отдельных процессов). Для I/O со старыми блокирующими библиотеками — ThreadPoolExecutor (threading), для современного сетевого кода — asyncio.',
              },
            },
            {
              id: 'py-l34-s8',
              title: 'Особенности генераторов и типизации',
              type: 'quiz',
              quiz: {
                kind: 'multiple',
                question: 'Какие утверждения о генераторах и аннотациях типов (Type Hints) в Python верны?',
                options: [
                  { id: 'a', text: 'Генератор вычисляет элементы лениво по одному и не хранит всю последовательность в памяти' },
                  { id: 'b', text: 'По одному и тому же объекту-генератору можно пройтись циклом for сколько угодно раз' },
                  { id: 'c', text: 'Сам интерпретатор Python по умолчанию НЕ проверяет несовпадение type hints в рантайме (для этого нужны mypy или pyright)' },
                  { id: 'd', text: 'Запись str | None в Python 3.10+ эквивалентна Optional[str]' },
                ],
                correct: ['a', 'c', 'd'],
                explanation:
                  'Генератор одноразовый (после первого прохода он исчерпан, поэтому b — неверно). Аннотации типов проверяются статическими анализаторами (mypy/pyright), а синтаксис X | None заменил Optional[X].',
              },
            },
            {
              id: 'py-l34-s9',
              title: 'Напишите генератор чётных чисел',
              type: 'quiz',
              quiz: {
                kind: 'code',
                question: 'Напишите функцию-генератор `even_numbers(n)`, которая через `yield` по очереди выдаёт чётные числа от `0` до `n` (не включая `n`), используя `range(0, n, 2)`.',
                starterCode: 'def even_numbers(n: int):\n    ',
                mustInclude: [
                  { pattern: 'def\\s+even_numbers', message: 'Объявите функцию even_numbers' },
                  { pattern: 'for\\s+.*in\\s+range', message: 'Используйте цикл for с range' },
                  { pattern: 'yield\\s+', message: 'Используйте ключевое слово yield для генератора' },
                ],
                explanation:
                  'def even_numbers(n: int):\n    for i in range(0, n, 2):\n        yield i',
              },
            },
            {
              id: 'py-l34-s10',
              title: 'Практика в Python: @dataclass с вычисляемым свойством @property',
              type: 'theory',
              blocks: [
                {
                  type: 'p',
                  text: 'Соединим `@dataclass`, типизацию и декоратор `@property`: создайте датакласс `Item` с полями `price: int` и `qty: int = 1`, и добавьте ему свойство `total`, возвращающее `self.price * self.qty`.',
                },
                {
                  type: 'python',
                  python: {
                    starterCode:
                      'from dataclasses import dataclass\n\n@dataclass\nclass Item:\n    price: int\n    qty: int = 1\n\n    @property\n    def total(self) -> int:\n        # Верните произведение цены на количество\n        pass\n\nitem = Item(price=250, qty=4)\nprint(item.total)\n',
                    task: 'Реализуйте свойство `total` внутри датакласса `Item`, чтобы код вывел `1000`.',
                    solution:
                      'from dataclasses import dataclass\n\n@dataclass\nclass Item:\n    price: int\n    qty: int = 1\n\n    @property\n    def total(self) -> int:\n        return self.price * self.qty\n\nitem = Item(price=250, qty=4)\nprint(item.total)',
                    expected: { type: 'stdout', value: '1000' },
                    hint: 'Внутри метода total напишите: return self.price * self.qty',
                  },
                },
                {
                  type: 'p',
                  text: '`@property` в dataclass — это обычный data-дескриптор класса, а не поле. Он не попадает в `__init__`, `__repr__`, `asdict` и сравнение, потому что dataclass смотрит только на аннотации полей. Это удобно для вычисляемых значений: `total = price * qty` не нужно хранить и синхронизировать. Если значение дорогое, кэшируйте его явно — `cached_property` требует `__dict__` и несовместим со `slots=True`. Определить property с тем же именем, что и поле, в теле dataclass нельзя: аннотация не создаёт имя, `@price.setter` упадёт с `NameError`, а dataclass всё равно перезапишет атрибут.',
                },
                {
                  type: 'code',
                  caption: 'Вычисляемое свойство и валидация в __post_init__',
                  lang: 'python',
                  code: 'from dataclasses import dataclass\n\n@dataclass\nclass Item:\n    price: int\n    qty: int = 1\n\n    def __post_init__(self):\n        if self.price < 0:\n            raise ValueError(\'цена отрицательная\')\n\n    @property\n    def total(self) -> int:\n        return self.price * self.qty\n\nitem = Item(250, 4)\nprint(item.total)      # 1000\nprint(item)            # Item(price=250, qty=4)',
                },
                {
                  type: 'p',
                  text: 'Тонкость: property с именем поля конфликтует с dataclass — аннотация не создаёт атрибут, а сгенерированный `__init__` пишет в `self.price`. Если определить `price = property(...)` уже после создания класса, сеттер заработает, но внутри тела dataclass это сделать нельзя. Надёжнее валидировать в `__post_init__`, а property заводить для вычисляемых имён, которые не входят в поля.',
                },
                {
                  type: 'table',
                  head: ['Способ', 'Входит в repr/eq', 'Когда'],
                  rows: [
                    ['@property', 'нет', 'вычисляемое, дешёвое'],
                    ['field(init=False) + __post_init__', 'да', 'значение нужно хранить'],
                    ['cached_property', 'нет', 'дорогое вычисление, есть __dict__'],
                    ['обычное поле', 'да', 'входные данные'],
                  ],
                },
              ],
            },
            {
              id: 'py-l34-s11',
              title: 'Тренажёр: окружение uv, проверка типов mypy и параллельный pytest',
              type: 'theory',
              blocks: [
                {
                  type: 'terminal',
                  terminal: {
                    prompt: 'dev@py-pro:~/project$',
                    task: 'Создайте виртуальное окружение через современный менеджер uv (uv venv), запустите строгую проверку типов в папке src через mypy --strict src/ и запустите автотесты параллельно на всех ядрах (pytest -n auto).',
                    commands: [
                      {
                        instruction: 'Шаг 1: Создайте виртуальное окружение командой uv venv',
                        acceptedPatterns: ['^uv\\s+venv(\\s+\\.venv)?$'],
                        output: 'Using CPython 3.12.7\nCreating virtual environment at: .venv',
                      },
                      {
                        instruction: 'Шаг 2: Проверьте типы в директории src в строгом режиме (mypy --strict src/)',
                        acceptedPatterns: ['^mypy\\s+--strict\\s+src/?$'],
                        output: 'Success: no issues found in 14 source files',
                      },
                      {
                        instruction: 'Шаг 3: Запустите тесты параллельно на всех доступных ядрах через pytest -n auto',
                        acceptedPatterns: ['^pytest\\s+-n\\s+auto$'],
                        output: '4 workers [48 items]\n................................................ [100%]\n48 passed in 2.14s',
                      },
                    ],
                    solution: 'uv venv\nmypy --strict src/\npytest -n auto',
                    hint: 'Последовательность: uv venv → mypy --strict src/ → pytest -n auto.',
                  },
                },
                {
                  type: 'p',
                  text: 'Рабочий цикл зрелого проекта: `uv sync --frozen` воспроизводит окружение, `ruff check` и `ruff format --check` проверяют стиль, `mypy --strict src/` — типы, `pytest -n auto` — тесты. Порядок важен: линтер и типы падают за секунды и экономят минуты тестов. В CI каждый шаг — отдельная команда, чтобы по логу было видно, что именно сломалось.',
                },
                {
                  type: 'code',
                  caption: 'CI: установка, линт, типы, тесты',
                  lang: 'yaml',
                  code: 'steps:\n  - uses: astral-sh/setup-uv@v3\n  - run: uv sync --frozen\n  - run: uv run ruff check .\n  - run: uv run ruff format --check .\n  - run: uv run mypy --strict src/\n  - run: uv run pytest -n auto --maxfail=1 -q',
                },
                {
                  type: 'p',
                  text: '`uv run` выполняет команду в окружении проекта без активации — это удобно и в CI, и локально. `--frozen` обязателен: иначе CI может обновить lock и получить другие версии. `-n auto` не стоит включать для тестов, которые пишут в общую БД без изоляции: сначала уникальные данные и фикстуры, потом параллелизм. Кэшируйте зависимости (`uv cache`, `.mypy_cache`, `.pytest_cache`) между запусками CI: это часто ускоряет сборку в разы. И не запускайте `--maxfail=1` в nightly-прогоне — там нужен полный список падений.',
                },
                {
                  type: 'table',
                  head: ['Шаг', 'Команда', 'Что ловит'],
                  rows: [
                    ['Окружение', 'uv sync --frozen', 'расхождение зависимостей'],
                    ['Стиль', 'ruff check / format', 'ошибки и форматирование'],
                    ['Типы', 'mypy --strict src/', 'несовместимые типы'],
                    ['Тесты', 'pytest -n auto', 'регрессии'],
                    ['Покрытие', 'pytest --cov=src', 'непокрытые ветки'],
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};