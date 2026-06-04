"""Positive test scenarios (POS-001 … POS-020) for https://www.saucedemo.com/"""
import re

import pytest
from playwright.sync_api import Page, expect

from config import VALID_PASSWORD, VALID_USER
from pages.cart_page import CartPage
from pages.checkout_page import CheckoutPage
from pages.inventory_page import InventoryPage
from pages.login_page import LoginPage

pytestmark = pytest.mark.positive


class TestLoginPositive:
    def test_pos_001_valid_login_standard_user(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.login(VALID_USER, VALID_PASSWORD)
        InventoryPage(page).assert_loaded()
        expect(page.locator(".shopping_cart_link")).to_be_visible()

    def test_pos_002_login_page_ui(self, page: Page, app_url: str):
        login = LoginPage(page, app_url)
        login.open()
        login.assert_login_ui_visible()


class TestInventoryPositive:
    def test_pos_003_inventory_loads(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.assert_loaded()
        for item in logged_in_page.locator(".inventory_item").all():
            expect(item.locator(".inventory_item_name")).to_be_visible()
            expect(item.locator(".inventory_item_price")).to_be_visible()
            expect(item.locator("button")).to_be_visible()

    def test_pos_004_sort_name_a_to_z(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.sort_by("az")
        names = inv.product_names()
        assert names == sorted(names)

    def test_pos_005_sort_price_low_to_high(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.sort_by("lohi")
        prices = inv.product_prices()
        assert prices == sorted(prices)

    def test_pos_006_add_single_item(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_name("Sauce Labs Backpack")
        expect(logged_in_page.locator(".shopping_cart_badge")).to_have_text("1")
        expect(
            logged_in_page.locator(".inventory_item")
            .filter(has_text="Sauce Labs Backpack")
            .locator("button")
        ).to_have_text("Remove")

    def test_pos_007_add_multiple_items(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_name("Sauce Labs Backpack")
        inv.add_to_cart_by_name("Sauce Labs Bike Light")
        expect(logged_in_page.locator(".shopping_cart_badge")).to_have_text("2")

    def test_pos_008_remove_item_from_inventory(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.remove_from_inventory_by_index(0)
        expect(logged_in_page.locator(".shopping_cart_badge")).to_have_count(0)


class TestProductDetailPositive:
    def test_pos_009_open_product_detail(self, logged_in_page: Page):
        InventoryPage(logged_in_page).open_product_detail(0)
        expect(logged_in_page).to_have_url(re.compile(r".*inventory-item\.html"))
        expect(logged_in_page.locator("[data-test='inventory-item']")).to_be_visible()
        expect(logged_in_page.locator(".inventory_details_name")).to_be_visible()
        expect(logged_in_page.locator(".inventory_details_desc")).to_be_visible()
        expect(logged_in_page.locator(".inventory_details_price")).to_be_visible()

    def test_pos_010_add_from_detail_and_view_cart(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.open_product_detail(0)
        logged_in_page.locator("button").filter(has_text="Add to cart").click()
        inv.open_cart()
        assert CartPage(logged_in_page).item_count() >= 1


class TestCartPositive:
    def test_pos_011_view_cart_with_checkout(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        cart = CartPage(logged_in_page)
        cart.assert_loaded()
        assert cart.item_count() >= 1
        expect(logged_in_page.locator("[data-test='continue-shopping']")).to_be_visible()
        expect(logged_in_page.locator("#checkout")).to_be_visible()

    def test_pos_012_continue_shopping(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).continue_shopping()
        inv.assert_loaded()
        expect(logged_in_page.locator(".shopping_cart_badge")).to_have_text("1")

    def test_pos_013_remove_item_from_cart(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        cart = CartPage(logged_in_page)
        before = cart.item_count()
        cart.remove_first_item()
        assert cart.item_count() < before


class TestCheckoutPositive:
    def test_pos_014_checkout_step_one(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        expect(logged_in_page).to_have_url(re.compile(r".*checkout-step-one\.html"))
        expect(logged_in_page.locator("#first-name")).to_be_visible()
        expect(logged_in_page.locator("#last-name")).to_be_visible()
        expect(logged_in_page.locator("#postal-code")).to_be_visible()

    def test_pos_015_complete_checkout(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        msg = CheckoutPage(logged_in_page).complete_order("John", "Doe", "12345")
        assert "Thank you" in msg

    def test_pos_016_cancel_checkout_returns_to_cart(self, logged_in_page: Page):
        """App returns to cart.html on Cancel (documented actual behavior)."""
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        CheckoutPage(logged_in_page).cancel()
        expect(logged_in_page).to_have_url(re.compile(r".*cart\.html"))

    def test_pos_017_back_home_clears_cart(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.open_cart()
        CartPage(logged_in_page).checkout()
        checkout = CheckoutPage(logged_in_page)
        checkout.complete_order("John", "Doe", "12345")
        checkout.back_home()
        inv.assert_loaded()
        expect(logged_in_page.locator(".shopping_cart_badge")).to_have_count(0)


class TestMenuPositive:
    def test_pos_018_open_side_menu(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.open_menu()
        expect(logged_in_page.locator("#inventory_sidebar_link")).to_be_visible()
        expect(logged_in_page.locator("#about_sidebar_link")).to_be_visible()
        expect(logged_in_page.locator("#logout_sidebar_link")).to_be_visible()
        expect(logged_in_page.locator("#reset_sidebar_link")).to_be_visible()
        inv.close_menu()
        expect(logged_in_page.locator(".bm-menu")).to_be_hidden()

    def test_pos_019_logout(self, logged_in_page: Page, app_url: str):
        InventoryPage(logged_in_page).logout()
        LoginPage(logged_in_page, app_url).assert_on_login_page()

    def test_pos_020_reset_app_state(self, logged_in_page: Page):
        inv = InventoryPage(logged_in_page)
        inv.add_to_cart_by_index(0)
        inv.reset_app_state()
        expect(logged_in_page.locator(".shopping_cart_badge")).to_have_count(0)
        inv.open_cart()
        assert CartPage(logged_in_page).item_count() == 0
