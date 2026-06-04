from playwright.sync_api import Page, expect


class CheckoutPage:
    def __init__(self, page: Page):
        self.page = page

    def fill_customer_info(
        self,
        first: str = "",
        last: str = "",
        postal: str = "",
    ) -> None:
        if first:
            self.page.locator("#first-name").fill(first)
        if last:
            self.page.locator("#last-name").fill(last)
        if postal:
            self.page.locator("#postal-code").fill(postal)

    def continue_checkout(self) -> None:
        self.page.locator("#continue").click()

    def cancel(self) -> None:
        self.page.locator("#cancel").click()

    def finish(self) -> None:
        self.page.locator("#finish").click()

    def error_message(self) -> str:
        return self.page.locator("[data-test='error']").inner_text()

    def dismiss_error(self) -> None:
        self.page.locator(".error-button").click()

    def complete_order(self, first: str, last: str, postal: str) -> str:
        self.fill_customer_info(first, last, postal)
        self.continue_checkout()
        self.finish()
        header = self.page.locator(".complete-header").inner_text()
        expect(self.page.locator(".complete-header")).to_contain_text("Thank you")
        return header

    def back_home(self) -> None:
        self.page.locator("#back-to-products").click()
