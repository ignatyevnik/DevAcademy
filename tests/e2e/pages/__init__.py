"""Пакет Page Objects для Python-Playwright тестов DevAcademy."""

from .course_page import CoursePage, LessonPage
from .home_page import HomePage
from .search_modal import SearchModal

__all__ = ["HomePage", "SearchModal", "CoursePage", "LessonPage"]
