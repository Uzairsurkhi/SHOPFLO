from playwright.sync_api import Error, Page


def goto_page(page: Page, url: str) -> None:
    """Navigate and tolerate redirect-aborted loads (common on saucedemo)."""
    try:
        page.goto(url, wait_until="domcontentloaded")
    except Error as exc:
        if "ERR_ABORTED" not in str(exc):
            raise
    page.wait_for_load_state("domcontentloaded")
