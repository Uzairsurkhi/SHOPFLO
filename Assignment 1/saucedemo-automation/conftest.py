import pytest
from playwright.sync_api import Page

from config import BASE_URL, VALID_PASSWORD, VALID_USER


@pytest.fixture(scope="session")
def browser_type_launch_args(browser_type_launch_args):
    """Set USE_SYSTEM_CHROME=1 to launch installed Google Chrome instead of bundled Chromium."""
    import os

    args = dict(browser_type_launch_args)
    if os.getenv("USE_SYSTEM_CHROME"):
        args["channel"] = "chrome"
    return args


@pytest.fixture(scope="session")
def browser_context_args(browser_context_args):
    return {**browser_context_args, "viewport": {"width": 1280, "height": 720}}


@pytest.fixture(autouse=True)
def playwright_timeouts(page: Page):
    """Headed runs need extra time for animations and visible browser startup."""
    page.set_default_navigation_timeout(60_000)
    page.set_default_timeout(15_000)


@pytest.fixture
def app_url():
    return BASE_URL


@pytest.fixture
def logged_in_page(page: Page, app_url: str) -> Page:
    from pages.login_page import LoginPage

    login = LoginPage(page, app_url)
    login.open()
    login.login(VALID_USER, VALID_PASSWORD)
    return page
