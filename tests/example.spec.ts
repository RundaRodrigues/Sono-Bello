import { test } from "../fixtures/test";
import { expect } from "@playwright/test";
import { loginTestAccount } from "../fixtures/accounts";

// Login-form tests use a dedicated account (NOT in the worker pool) so logging
// in here never collides with a worker's session on the same account.
const validUsername = loginTestAccount.username;
const validPassword = loginTestAccount.password;
const userInitials = process.env.SONO_USER_INITIALS ?? "A0";

const invalidUsername = process.env.SONO_INVALID_USERNAME ?? "invalid.user@example.com";
const invalidPassword = process.env.SONO_INVALID_PASSWORD ?? "InvalidPass123!";

test.describe("SonoChart Backoffice Login", () => {
  // These tests exercise the login flow itself, so they must start unauthenticated
  // (ignore the shared storageState session reused by the other specs).
  test.use({ storageState: undefined });
  // Serial so two login tests never sign into the dedicated login account at the
  // same time (one account logged in twice would lock it).
  test.describe.configure({ mode: "serial" });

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
