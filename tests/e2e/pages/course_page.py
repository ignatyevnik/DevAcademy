"""Page Objects для страницы курса и урока."""

from __future__ import annotations

from playwright.sync_api import Page


class CoursePage:
    def __init__(self, page: Page, base_url: str) -> None:
        self.page = page
        self.base_url = base_url

    def open(self, slug: str) -> None:
        self.page.goto(f"{self.base_url}#/course/{slug}", wait_until="networkidle")

    @property
    def heading(self):
        return self.page.get_by_role("heading", level=1)


class LessonPage:
    def __init__(self, page: Page, base_url: str) -> None:
        self.page = page
        self.base_url = base_url

    def open(self, slug: str, lesson_id: str, step: int = 0) -> None:
        self.page.goto(
            f"{self.base_url}#/course/{slug}/lesson/{lesson_id}?step={step}",
            wait_until="networkidle",
        )

    @property
    def heading(self):
        return self.page.get_by_role("heading", level=1)

    @property
    def radios(self):
        return self.page.get_by_role("radio")

    def choose_first_answer(self) -> None:
        self.radios.first.click()

    def check(self) -> None:
        self.page.get_by_role("button", name="Проверить").click()
