"""End-to-end purchase flows."""
import pytest
from playwright.sync_api import Page, expect

from config import VALID_PASSWORD, VALID_USER
from pages.cart_page import CartPage
from pages.checkout_page import CheckoutPage
from pages.inventory_page import InventoryPage
from pages.login_page import LoginPage

pytestmark = pytest.mark.e2e


class TestE2E:
    def test_e2e_001_full_purchase_two_items(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(VALID_USER, VALID_PASSWORD)
        inv = InventoryPage(page)
        inv.add_to_cart_by_index(0)
        inv.add_to_cart_by_index(1)
        inv.open_cart()
        assert CartPage(page).item_count() == 2
        CartPage(page).checkout()
        msg = CheckoutPage(page).complete_order("John", "Doe", "12345")
        assert "Thank you" in msg
        CheckoutPage(page).back_home()
        expect(page.locator(".shopping_cart_badge")).to_have_count(0)

    def test_e2e_007_locked_user_blocked(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login("locked_out_user", VALID_PASSWORD)
        assert "locked out" in login.error_message().lower()
        assert "inventory" not in page.url

    def test_e2e_008_invalid_checkout_blocks_order(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.continue_checkout()
        assert "required" in checkout.error_message().lower()
