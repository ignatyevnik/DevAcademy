"""Page Object для модального окна поиска."""

from __future__ import annotations

import re

from playwright.sync_api import Page


class SearchModal:
    def __init__(self, page: Page) -> None:
        self.page = page

    @property
    def root(self):
        return self.page.get_by_role("dialog", name="Поиск")

    @property
    def input(self):
        # У input role=combobox, поэтому ищем по роли, а не по CSS.
        return self.root.get_by_role("combobox")

    @property
    def results(self):
        return self.root.get_by_role("option")

    def search(self, query: str) -> None:
        self.input.fill(query)

    def first_result(self):
        return self.results.first

    def open_first(self) -> None:
        self.page.keyboard.press("Enter")

    def close(self) -> None:
        self.page.keyboard.press("Escape")
