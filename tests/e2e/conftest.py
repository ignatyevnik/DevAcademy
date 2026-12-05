"""Общие настройки и фикстуры для Python-Playwright тестов DevAcademy.

Главная идея:
- pytest находит тесты в tests/e2e/test_*.py;
- pytest-playwright создаёт браузер, контекст и страницу;
- каждый тест получает свежий контекст (чистый localStorage), поэтому тесты
  не зависят друг от друга;
- фикстура app_page открывает приложение и падает, если в браузере была
  необработанная JS-ошибка.
"""

from __future__ import annotations

import os

import pytest
from playwright.sync_api import Page

# Адрес приложения. По умолчанию — preview-сборка на 4175.
# Для dev-сервера задайте переменную окружения BASE_URL.
BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:4175/DevAcademy/")


@pytest.fixture(scope="session")
def browser_context_args(browser_context_args: dict) -> dict:
    """Один раз на весь прогон задаём размер окна и блокируем service worker.

    Service worker полезен в проде, но в тестах он может отдавать старую
    закэшированную сборку. Для проверки PWA его включают отдельным тестом.
    """
    return {
        **browser_context_args,
        "viewport": {"width": 1280, "height": 900},
        "service_workers": "block",
    }


@pytest.fixture
def app_page(page: Page) -> Page:
    """Открывает главную и проверяет, что она вообще отрисовалась."""
    errors: list[str] = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    page.goto(BASE_URL, wait_until="networkidle")
    page.get_by_role("heading", level=1).wait_for()

    yield page

    # Если тест упал из-за JS-ошибки, сообщение будет в отчёте, а не только
    # в консоли браузера.
    assert not errors, "Необработанные ошибки JavaScript: " + "; ".join(errors)


@pytest.fixture
def app_base_url() -> str:
    """Позволяет тестам строить прямые ссылки на курсы и уроки."""
    return BASE_URL
