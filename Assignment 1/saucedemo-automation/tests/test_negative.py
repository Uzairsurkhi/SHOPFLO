"""Negative test scenarios (NEG-001 … NEG-018) for https://www.saucedemo.com/"""
import re

import pytest
from playwright.sync_api import Page, expect

from config import BASE_URL, PROBLEM_USER, VALID_PASSWORD, VALID_USER
from pages.navigation import goto_page
from pages.cart_page import CartPage
from pages.checkout_page import CheckoutPage
from pages.inventory_page import InventoryPage
from pages.login_page import LoginPage

pytestmark = pytest.mark.negative


class TestLoginNegative:
    def test_neg_001_locked_out_user(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login("locked_out_user", VALID_PASSWORD)
        assert "locked out" in login.error_message().lower()
        login.assert_stays_on_login()

    def test_neg_002_invalid_username(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login("invalid_user", VALID_PASSWORD)
        assert "do not match" in login.error_message()

    def test_neg_003_wrong_password(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(VALID_USER, "wrong_pass")
        assert "do not match" in login.error_message()

    def test_neg_004_empty_username(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login("", VALID_PASSWORD)
        assert "Username is required" in login.error_message()

    def test_neg_005_empty_password(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(VALID_USER, "")
        assert "Password is required" in login.error_message()

    def test_neg_006_both_fields_empty(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login("", "")
        assert "required" in login.error_message().lower()

    def test_neg_007_username_only_spaces(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login("   ", VALID_PASSWORD)
        assert "inventory" not in page.url
        assert login.error_message()

    def test_neg_017_case_sensitive_password(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(VALID_USER, "SECRET_SAUCE")
        assert "do not match" in login.error_message()


class TestCartCheckoutNegative:
    def test_neg_008_checkout_allowed_with_empty_cart(self, logged_in_page: Page):
        """Known app behavior: empty cart still exposes Checkout."""
        goto_page(logged_in_page, f"{BASE_URL}cart.html")
        cart = CartPage(logged_in_page)
        cart.assert_loaded()
        assert cart.item_count() == 0
        cart.checkout()
        expect(logged_in_page).to_have_url(re.compile(r".*checkout-step-one\.html"))

    def test_neg_009_missing_first_name(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.fill_customer_info(last="Doe", postal="12345")
        checkout.continue_checkout()
        assert "First Name is required" in checkout.error_message()

    def test_neg_010_missing_last_name(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.fill_customer_info(first="John", postal="12345")
        checkout.continue_checkout()
        assert "Last Name is required" in checkout.error_message()

    def test_neg_011_missing_postal_code(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.fill_customer_info(first="John", last="Doe")
        checkout.continue_checkout()
        assert "Postal Code is required" in checkout.error_message()

    def test_neg_012_all_customer_fields_empty(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.continue_checkout()
        assert "required" in checkout.error_message().lower()

    def test_neg_013_cancel_from_checkout_overview(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.fill_customer_info("John", "Doe", "12345")
        checkout.continue_checkout()
        checkout.cancel()
        expect(logged_in_page).to_have_url(re.compile(r".*inventory\.html"))

    def test_neg_014_empty_cart_checkout_still_available(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        cart = CartPage(logged_in_page)
        cart.remove_first_item()
        assert cart.item_count() == 0
        expect(logged_in_page.locator("#checkout")).to_be_enabled()
        cart.checkout()
        expect(logged_in_page).to_have_url(re.compile(r".*checkout-step-one\.html"))


class TestSessionNegative:
    def test_neg_015_direct_inventory_without_login(self, page: Page):
        goto_page(page, f"{BASE_URL}inventory.html")
        expect(page).not_to_have_url(re.compile(r".*inventory\.html$"))

    def test_neg_016_browser_back_after_logout(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(VALID_USER, VALID_PASSWORD)
        InventoryPage(page).assert_loaded()
        InventoryPage(page).logout()
        login.assert_on_login_page()
        page.go_back()
        expect(page).not_to_have_url(re.compile(r".*inventory\.html$"))


class TestProblemUserNegative:
    @pytest.mark.optional
    def test_neg_018_problem_user_known_issues(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(PROBLEM_USER, VALID_PASSWORD)
        inv = InventoryPage(page)
        inv.assert_loaded()
        inv.add_to_cart_by_name("Sauce Labs Backpack")
        inv.open_product_detail(1)
        expect(page.locator(".inventory_details_img")).to_be_visible()
        page.locator("button").filter(has_text="Add to cart").click()
        inv.open_cart()
        assert CartPage(page).item_count() >= 1
