from playwright.sync_api import Page, expect

from pages.navigation import goto_page


class LoginPage:
    def __init__(self, page: Page, base_url: str):
        self.page = page
        self.base_url = base_url

    def open(self) -> None:
        goto_page(self.page, self.base_url)

    def login(self, username: str, password: str) -> None:
        self.page.locator("#user-name").fill(username)
        self.page.locator("#password").fill(password)
        self.page.locator("#login-button").click()

    def error_message(self) -> str:
        return self.page.locator("[data-test='error']").inner_text()

    def assert_on_login_page(self) -> None:
        expect(self.page).to_have_url(self.base_url)
        expect(self.page.locator("#login-button")).to_be_visible()

    def assert_stays_on_login(self) -> None:
        expect(self.page).to_have_url(self.base_url)
        expect(self.page.locator("#login-button")).to_be_visible()

    def assert_login_ui_visible(self) -> None:
        expect(self.page.locator("#user-name")).to_be_visible()
        expect(self.page.locator("#password")).to_be_visible()
        expect(self.page.locator("#login-button")).to_be_visible()
        expect(self.page.get_by_text("Accepted usernames are:")).to_be_visible()
        expect(self.page.get_by_text("secret_sauce")).to_be_visible()
