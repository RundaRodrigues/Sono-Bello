import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page
      .locator("#Input_UsernameVal")
      .or(page.getByRole("textbox", { name: /username/i }))
      .or(
        page.locator(
          'input[type="email"], input[name*="email" i], input[id*="email" i], input[id*="user" i], input[placeholder*="email" i], input[placeholder*="user" i]'
        )
      );
    this.passwordInput = page
      .locator("#Input_PasswordVal")
      .or(page.getByRole("textbox", { name: /password/i }))
      .or(
        page.locator(
          'input[type="password"], input[name*="password" i], input[id*="password" i], input[placeholder*="password" i]'
        )
      );
    this.submitButton = page
      .getByRole("button", { name: /log in|login|sign in/i })
      .or(page.locator('input[type="submit"], button[type="submit"]'));
    this.errorMessage = page.locator(
      '[role="alert"], .validation-summary-errors, .text-danger, .alert, .alert-danger, .error'
    );
  }

  async goto(): Promise<void> {
    await this.page.goto("/sonochartbackoffice/Login", {
      waitUntil: "domcontentloaded",
    });
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await Promise.all([
      this.page.waitForLoadState("networkidle"),
      this.submitButton.click(),
    ]);
  }

  async assertLoginFailed(): Promise<void> {
    await expect(this.page).toHaveURL(/\/Login/i);

    const knownErrorText = this.page.getByText(
      /invalid|incorrect|failed|not match|unauthorized|unable|error/i
    );

    await expect(
      this.errorMessage.or(knownErrorText).first()
    ).toBeVisible();
  }
}
