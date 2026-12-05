"""Page Object для главной страницы.

Page Object прячет детали селекторов от тестов. Если вёрстка изменится,
правим один файл, а не десять тестов.
"""

from __future__ import annotations

import re

from playwright.sync_api import Page


class HomePage:
    def __init__(self, page: Page, base_url: str) -> None:
        self.page = page
        self.base_url = base_url

    def open(self) -> None:
        self.page.goto(self.base_url, wait_until="networkidle")

    @property
    def heading(self):
        return self.page.get_by_role("heading", level=1)

    @property
    def course_cards(self):
        # В карточке курса есть ссылка на /course/<slug>.
        return self.page.locator('a[href*="/course/"]')

    @property
    def search_button(self):
        return self.page.get_by_role("button", name=re.compile("Поиск по урокам"))

    def open_search(self) -> None:
        self.search_button.click()

    def open_search_with_keyboard(self) -> None:
        self.page.keyboard.press("Control+K")

    def filter_category(self, name: str) -> None:
        self.page.get_by_role("button", name=re.compile(rf"^{name}\b")).click()

    def course_link(self, title: str):
        return self.page.get_by_role("link", name=re.compile(title))

    def level_heading(self, level: str):
        return self.page.get_by_role("heading", name=level, exact=True)
