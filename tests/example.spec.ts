import { test } from "../fixtures/test";

const validUsername =
  process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const userInitials = process.env.SONO_USER_INITIALS ?? "RR";

const invalidUsername = process.env.SONO_INVALID_USERNAME ?? "invalid.user@example.com";
const invalidPassword = process.env.SONO_INVALID_PASSWORD ?? "InvalidPass123!";

test.describe("SonoChart Backoffice Login", () => {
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
});
