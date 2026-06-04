import re
from typing import Optional

from playwright.sync_api import Page, expect


class InventoryPage:
    def __init__(self, page: Page):
        self.page = page

    def assert_loaded(self) -> None:
        expect(self.page).to_have_url(re.compile(r".*inventory\.html"))
        expect(self.page.locator(".inventory_item")).to_have_count(6)

    def product_names(self) -> list[str]:
        return self.page.locator(".inventory_item_name").all_inner_texts()

    def product_prices(self) -> list[float]:
        texts = self.page.locator(".inventory_item_price").all_inner_texts()
        return [float(t.replace("$", "")) for t in texts]

    def sort_by(self, value: str) -> None:
        self.page.locator(".product_sort_container").select_option(value)

    def add_to_cart_by_index(self, index: int = 0) -> None:
        item = self.page.locator(".inventory_item").nth(index)
        item.locator("button").filter(has_text="Add to cart").click()

    def remove_from_inventory_by_index(self, index: int = 0) -> None:
        item = self.page.locator(".inventory_item").nth(index)
        item.locator("button").filter(has_text="Remove").click()

    def open_product_detail(self, index: int = 0) -> None:
        self.page.locator(".inventory_item_name").nth(index).click()

    def cart_badge_count(self) -> Optional[str]:
        badge = self.page.locator(".shopping_cart_badge")
        return badge.inner_text() if badge.count() else None

    def open_cart(self) -> None:
        self.page.locator(".shopping_cart_link").click()

    def open_menu(self) -> None:
        self.page.locator("#react-burger-menu-btn").click()
        expect(self.page.locator(".bm-menu-wrap")).to_be_visible()

    def logout(self) -> None:
        self.open_menu()
        logout = self.page.locator("[data-test='logout-sidebar-link']")
        expect(logout).to_be_visible()
        logout.click()

    def close_menu(self) -> None:
        self.page.locator("#react-burger-cross-btn").click()

    def reset_app_state(self) -> None:
        self.open_menu()
        self.page.locator("#reset_sidebar_link").click()
        self.page.reload()

    def add_to_cart_by_name(self, product_name: str) -> None:
        item = self.page.locator(".inventory_item").filter(
            has=self.page.locator(".inventory_item_name", has_text=product_name)
        )
        item.locator("button").filter(has_text="Add to cart").click()
