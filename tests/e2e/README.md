# Python + Playwright: сквозные тесты DevAcademy

Учебный набор для ручного тестировщика, который хочет разобраться в автоматизации.
Тесты работают как **чёрный ящик**: открывают приложение в браузере и проверяют то,
что видит пользователь. Внутренний код React они не импортируют.

## 1. Что понадобится

- Node.js 26+ (для запуска самого приложения);
- Python 3.11+;
- Chromium для Playwright (скачивается отдельной командой).

## 2. Установка

Из корня репозитория:

### Windows PowerShell

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r tests/e2e/requirements.txt
python -m playwright install chromium
```

### macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r tests/e2e/requirements.txt
python -m playwright install chromium
```

> Важно: после `Activate.ps1` команда `pytest` появляется в PATH только в этом окне PowerShell.
> Если вы открыли новое окно или активация не сработала, запускайте через Python:
>
> ```powershell
> .\.venv\Scripts\python.exe -m pytest tests/e2e -v
> ```
>
> Это самый надёжный вариант — он не зависит от активации venv.
> Если PowerShell блокирует Activate.ps1:
>
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> .\.venv\Scripts\Activate.ps1
> ```

`requirements.txt` ставит три вещи:

- `pytest` — сам тест-раннер;
- `pytest-playwright` — фикстуры `page`, `context`, `browser`;
- `playwright` — Python-клиент браузера.

## 3. Запуск приложения

Тесты не поднимают сервер сами — приложение должно быть уже запущено.

Вариант А, dev-сервер:

```bash
npm ci
npm run dev -- --host 127.0.0.1 --port 5180
```

Вариант Б, preview собранной версии:

```bash
npm ci
npm run build
npx vite preview --host 127.0.0.1 --port 4175
```

По умолчанию тесты идут на `http://127.0.0.1:4175/DevAcademy/`.
Если сервер на другом порту, задайте `BASE_URL`.

PowerShell:

```powershell
$env:BASE_URL = "http://127.0.0.1:5180/DevAcademy/"
.\.venv\Scripts\python.exe -m pytest tests/e2e -v
```

Или без активации и без запоминания пути:

```powershell
.\tests\e2e\run.ps1
.\tests\e2e\run.ps1 --headed --slowmo=500
.\tests\e2e\run.ps1 -k "search or quiz"
```

macOS / Linux:

```bash
BASE_URL=http://127.0.0.1:5180/DevAcademy/ pytest tests/e2e -v
```

## 4. Как запускать тесты

```bash
pytest tests/e2e -v                         # все тесты
pytest tests/e2e -v -s                      # с выводом print()
pytest tests/e2e/test_app.py::test_search_ranks_title_match_and_opens_lesson -v
pytest tests/e2e -k "search or quiz" -v     # по имени
pytest tests/e2e -v --headed                # показать браузер
pytest tests/e2e -v --headed --slowmo=500   # замедлить шаги
pytest tests/e2e -v --browser=firefox       # другой браузер
```

Полезные режимы:

- `--headed` — видно, что происходит; лучший способ учиться.
- `--slowmo=500` — пауза 500 мс между действиями.
- `--screenshot=only-on-failure` уже включён в `pytest.ini`.
- `PWDEBUG=1 pytest ...` — пошаговый Playwright Inspector.

## 5. Структура

```text
pytest.ini               # настройки pytest (в корне репозитория)
tests/e2e/
├── conftest.py          # общие фикстуры: viewport, app_page, проверка JS-ошибок
├── requirements.txt     # Python-зависимости
├── pages/
│   ├── home_page.py     # главная: каталог, фильтры, поиск
│   ├── search_modal.py  # модалка поиска
│   └── course_page.py   # страница курса/урока
└── test_app.py          # сами тесты
```

### Page Object

В тесте не должно быть длинных CSS-селекторов. Вместо этого:

```python
home = HomePage(page, base_url)
home.filter_category("Frontend")
expect(home.course_link("JavaScript: основы")).to_be_visible()
```

Если завтра изменится вёрстка, правим `HomePage`, а тесты остаются читаемыми.

### Фикстуры

`app_page` в `conftest.py`:

1. открывает приложение;
2. подписывается на `pageerror`;
3. отдаёт страницу тесту;
4. после теста падает, если в браузере была необработанная JS-ошибка.

Каждый тест получает **новый контекст браузера**, поэтому localStorage,
тема и прогресс не протекают между тестами.

## 6. Как это работает внутри

```python
def test_example(page):
    page.goto("http://127.0.0.1:4175/DevAcademy/")
    page.get_by_role("button", name="Поиск").click()
    page.get_by_role("combobox").fill("javascript")
    page.keyboard.press("Enter")
    expect(page).to_have_url(re.compile("javascript"))
```

- `page` — вкладка браузера.
- `get_by_role` — поиск по доступной роли (кнопка, ссылка, combobox).
  Это устойчивее CSS-классов и заодно проверяет доступность.
- Действия (`click`, `fill`, `press`) автоматически ждут, пока элемент
  станет доступен.
- `expect` — «умное» ожидание: повторяет проверку, пока условие не станет
  истинным или не истечёт таймаут.
- `pageerror` ловит исключения JavaScript, которые не видны в обычных
  проверках текста.

## 7. Что покрывают тесты

- загрузка главной и каталога;
- фильтр категорий;
- поиск: релевантность, клавиатура, переход в урок;
- квиз: ответ, вердикт, сохранение после reload;
- 404 и возврат в каталог;
- мобильное меню и отсутствие горизонтального скролла;
- переключение и сохранение тёмной темы;
- отсутствие необработанных JS-ошибок.

Это не «все тесты проекта», а учебный каркас. Добавлять новые сценарии
лучше по одному: сначала ручной сценарий, потом Page Object, потом тест.

## 8. Если что-то не работает

| Ошибка | Что проверить |
|---|---|
| `ERR_CONNECTION_REFUSED` | Приложение не запущено или неверный `BASE_URL` |
| `Executable doesn't exist` | `python -m playwright install chromium` |
| Элемент не найден | Запустите `--headed` и проверьте, что видит пользователь |
| Тест проходит локально, падает в CI | Другой viewport, шрифты или таймауты; добавьте `expect`, а не `sleep` |
| Нужно посмотреть, что было | Скриншоты в `tests/e2e/artifacts/` |
