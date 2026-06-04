import re

from playwright.sync_api import Page, expect


class CartPage:
    def __init__(self, page: Page):
        self.page = page

    def assert_loaded(self) -> None:
        expect(self.page).to_have_url(re.compile(r".*cart\.html"))

    def item_count(self) -> int:
        return self.page.locator(".cart_item").count()

    def remove_first_item(self) -> None:
        self.page.locator(".cart_item").first.locator("button.cart_button").click()

    def continue_shopping(self) -> None:
        self.page.locator("[data-test='continue-shopping']").click()

    def checkout(self) -> None:
        self.page.locator("#checkout").click()
