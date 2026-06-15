import { test as base } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/login.page";
import { DashboardPage } from "../pages/dashboard.page";
import { CentersPage } from "../pages/centers.page";
import { CenterDetailPage } from "../pages/center-detail.page";
import { PatientWorkflowPage } from "../pages/patient-workflow.page";
import { BackofficeModulePage } from "../pages/backoffice-module.page";
import { accountForWorker } from "./accounts";

type Fixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  centersPage: CentersPage;
  centerDetailPage: CenterDetailPage;
  patientWorkflowPage: PatientWorkflowPage;
  backofficeModulePage: BackofficeModulePage;
};

type WorkerFixtures = {
  // Path to a storageState file holding this worker's authenticated session.
  workerStorageState: string;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
  // Every test in a worker reuses that worker's authenticated session, so the
  // suite logs in once per worker (with the worker's assigned account) instead
  // of once per test. Specs that test login itself opt out with
  // `test.use({ storageState: undefined })`.
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  workerStorageState: [
    async ({ browser }, use) => {
      const id = test.info().parallelIndex;
      const account = accountForWorker(id);
      const fileName = path.resolve(
        __dirname,
        "..",
        "playwright",
        ".auth",
        `worker-${id}.json`
      );

      fs.mkdirSync(path.dirname(fileName), { recursive: true });

      // Log in once with this worker's account and persist the session.
      // newPage() does not inherit the project's baseURL, so set it here for
      // the relative navigations in LoginPage.
      const baseURL =
        process.env.BASE_URL ?? "https://os-dev.sonobelloapps.com";
      const page = await browser.newPage({ storageState: undefined, baseURL });
      const loginPage = new LoginPage(page);
      const dashboardPage = new DashboardPage(page);
      await loginPage.goto();
      await loginPage.login(account.username, account.password);
      await dashboardPage.assertLoaded();
      await page.context().storageState({ path: fileName });
      await page.close();

      await use(fileName);
    },
    { scope: "worker" },
  ],

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  centersPage: async ({ page }, use) => {
    await use(new CentersPage(page));
  },
  centerDetailPage: async ({ page }, use) => {
    await use(new CenterDetailPage(page));
  },
  patientWorkflowPage: async ({ page }, use) => {
    await use(new PatientWorkflowPage(page));
  },
  backofficeModulePage: async ({ page }, use) => {
    await use(new BackofficeModulePage(page));
  },
});

export { expect } from "@playwright/test";
