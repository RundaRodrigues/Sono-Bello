import { test } from "../fixtures/test";
import { expect } from "@playwright/test";

const validUsername =
  process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const userInitials = process.env.SONO_USER_INITIALS ?? "RR";

const invalidUsername = process.env.SONO_INVALID_USERNAME ?? "invalid.user@example.com";
const invalidPassword = process.env.SONO_INVALID_PASSWORD ?? "InvalidPass123!";

test.describe("SonoChart Backoffice Login", () => {
  test("login page renders the form", async ({ loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.usernameInput.first()).toBeVisible();
    await expect(loginPage.passwordInput.first()).toBeVisible();
    await expect(loginPage.submitButton.first()).toBeVisible();
  });

  test("login with valid credentials", async ({ loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.login(validUsername, validPassword);
    await dashboardPage.assertLoaded();
    await dashboardPage.assertUserInitials(userInitials);
  });

  test("login with invalid credentials", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(invalidUsername, invalidPassword);
    await loginPage.assertLoginFailed();
  });

  test("login with empty credentials stays on login page", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login("", "");
    await expect(loginPage.page).toHaveURL(/\/Login/i);
  });

  test("login with valid user and wrong password fails", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(validUsername, invalidPassword);
    await loginPage.assertLoginFailed();
  });
});
