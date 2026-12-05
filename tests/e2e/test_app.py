"""Сквозные тесты DevAcademy на Python + pytest + Playwright.

Запуск:
    pytest tests/e2e -v
Против другого адреса:
    BASE_URL=http://127.0.0.1:5180/DevAcademy/ pytest tests/e2e -v
"""

from __future__ import annotations

import re

from playwright.sync_api import Page, expect

from .pages import HomePage, LessonPage, SearchModal


def test_home_page_loads_and_has_catalog(app_page: Page, app_base_url: str) -> None:
    """Главная открывается, каталог и уровни отрисованы."""
    home = HomePage(app_page, app_base_url)

    expect(home.heading).to_have_text("Инженерная база знаний")
    assert home.course_cards.count() >= 40, "Похоже, каталог курсов не загрузился"

    # Уровни каталога — это заголовки h3 внутри каталога.
    expect(home.level_heading("Новичок")).to_be_visible()
    expect(home.level_heading("Средний")).to_be_visible()


def test_catalog_filter_shows_only_selected_category(app_page: Page, app_base_url: str) -> None:
    """Фильтр Frontend скрывает чужие курсы, но оставляет свои."""
    home = HomePage(app_page, app_base_url)
    home.filter_category("Frontend")

    expect(home.course_link("Основы вёрстки: HTML и CSS")).to_be_visible()
    expect(home.course_link("JavaScript: основы")).to_be_visible()
    expect(home.course_link("Docker с нуля")).to_have_count(0)


def test_search_ranks_title_match_and_opens_lesson(app_page: Page, app_base_url: str) -> None:
    """Поиск «javascript» ведёт в курс JavaScript, а не в случайное упоминание.

    Это одновременно тест релевантности и клавиатурного сценария:
    Ctrl+K → ввод → Enter → урок.
    """
    home = HomePage(app_page, app_base_url)
    home.open_search_with_keyboard()

    modal = SearchModal(app_page)
    expect(modal.input).to_be_visible()
    modal.search("javascript")

    expect(modal.first_result()).to_contain_text("JavaScript: основы")
    # Пока модалка открыта, страница под ней не должна скроллиться.
    assert app_page.evaluate("document.body.style.overflow") == "hidden"

    modal.open_first()
    expect(app_page).to_have_url(re.compile(r"#/course/javascript/lesson/"))
    expect(app_page.get_by_role("heading", level=1)).to_be_visible()


def test_quiz_answer_is_saved_after_reload(app_page: Page, app_base_url: str) -> None:
    """После ответа квиз засчитывается и переживает перезагрузку."""
    lesson = LessonPage(app_page, app_base_url)
    lesson.open("javascript", "js-intro-1", step=2)

    expect(app_page.get_by_role("heading", name="Проверка: первый запуск")).to_be_visible()
    assert lesson.radios.count() >= 2, "В квизе не отрисовались варианты ответа"

    lesson.choose_first_answer()
    lesson.check()

    expect(app_page.get_by_text("Верно!")).to_be_visible()

    app_page.reload(wait_until="networkidle")
    expect(app_page.get_by_text("Решено ранее")).to_be_visible()


def test_unknown_route_shows_404_and_returns_to_catalog(app_page: Page, app_base_url: str) -> None:
    """Битый адрес не должен давать белый экран."""
    app_page.goto(f"{app_base_url}#/unknown-route", wait_until="networkidle")

    expect(app_page.get_by_role("heading", level=1)).to_have_text("Страница не найдена")
    app_page.get_by_role("button", name="К каталогу курсов").click()

    expect(app_page).to_have_url(re.compile(r"#/$"))
    expect(app_page.get_by_role("heading", level=1)).to_have_text("Инженерная база знаний")


def test_mobile_menu_opens_without_horizontal_scroll(app_page: Page) -> None:
    """Мобильное меню открывается, страница не разъезжается по ширине."""
    app_page.set_viewport_size({"width": 390, "height": 844})
    app_page.reload(wait_until="networkidle")

    app_page.get_by_role("button", name="Открыть меню").click()
    expect(app_page.get_by_role("button", name="Закрыть меню")).to_be_visible()
    expect(app_page.get_by_role("link", name=re.compile("Мои заметки")).last).to_be_visible()

    overflow = app_page.evaluate(
        "document.documentElement.scrollWidth - document.documentElement.clientWidth"
    )
    assert overflow <= 1, f"Горизонтальный скролл на мобильном: {overflow}px"


def test_theme_toggle_persists_after_reload(app_page: Page) -> None:
    """Тёмная тема переключается и запоминается в localStorage."""
    app_page.get_by_role("button", name="Включить тёмную тему").click()

    expect(app_page.locator("html")).to_have_class(re.compile("dark"))
    app_page.reload(wait_until="networkidle")
    expect(app_page.locator("html")).to_have_class(re.compile("dark"))
