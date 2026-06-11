import { test as base } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/login.page";
import { DashboardPage } from "../pages/dashboard.page";
import { CentersPage } from "../pages/centers.page";
import { CenterDetailPage } from "../pages/center-detail.page";
import { PatientWorkflowPage } from "../pages/patient-workflow.page";
import { BackofficeModulePage } from "../pages/backoffice-module.page";

type Fixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  centersPage: CentersPage;
  centerDetailPage: CenterDetailPage;
  patientWorkflowPage: PatientWorkflowPage;
  backofficeModulePage: BackofficeModulePage;
};

export const test = base.extend<Fixtures>({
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
