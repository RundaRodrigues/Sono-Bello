import { test } from "../fixtures/test";
import { expect } from "@playwright/test";
import { ensureBackofficeSession } from "../fixtures/session";

const validUsername =
  process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const scottsdaleCenterName =
  process.env.SONO_CENTER_SCOTTSDALE ?? "AZ - Scottsdale";

test.describe("Centers", () => {
  test.beforeEach(async ({ loginPage, dashboardPage }) => {
    await ensureBackofficeSession(dashboardPage.page, loginPage);
    await dashboardPage.assertLoaded();
  });

  test("navigate from dashboard to Centers", async ({
    dashboardPage,
    centersPage,
  }) => {
    await dashboardPage.centersLink.click();
    await centersPage.assertLoaded();
  });

  test("center detail - Scottsdale has forms", async ({
    centersPage,
    centerDetailPage,
  }) => {
    await centersPage.assertLoaded();
    await centersPage.openCenterByName(scottsdaleCenterName);

    await centerDetailPage.assertLoaded();
    await centerDetailPage.assertFormsPresent();
  });

  test("center detail - name field is populated", async ({
    centersPage,
    centerDetailPage,
  }) => {
    await centersPage.assertLoaded();
    await centersPage.openCenterByName(scottsdaleCenterName);

    await centerDetailPage.assertLoaded();
    await expect(centerDetailPage.nameInput).not.toHaveValue("");
  });

  test("center detail - back button returns to Centers list", async ({
    centersPage,
    centerDetailPage,
  }) => {
    await centersPage.assertLoaded();
    await centersPage.openCenterByName(scottsdaleCenterName);

    await centerDetailPage.assertLoaded();
    await centerDetailPage.backButton.click();
    await centersPage.assertLoaded();
  });
});
