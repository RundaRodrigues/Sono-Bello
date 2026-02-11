import { test } from "../fixtures/test";

const validUsername =
  process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const scottsdaleCenterName =
  process.env.SONO_CENTER_SCOTTSDALE ?? "AZ - Scottsdale";

test("center detail - Scottsdale has forms", async ({
  loginPage,
  dashboardPage,
  centersPage,
  centerDetailPage,
}) => {
  await loginPage.goto();
  await loginPage.login(validUsername, validPassword);
  await dashboardPage.assertLoaded();

  await centersPage.assertLoaded();
  await centersPage.openCenterByName(scottsdaleCenterName);

  await centerDetailPage.assertLoaded();
  await centerDetailPage.assertFormsPresent();
});
