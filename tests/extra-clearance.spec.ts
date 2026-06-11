import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";

test.describe("3. Extra Clearance", () => {
  test.describe.configure({ mode: "serial" });

  test.skip(!patientUrl, "Set SONO_PATIENT_URL to run patient workflow regression tests.");

  test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
    await loginPage.goto();
    await loginPage.login(validUsername, validPassword);
    await patientWorkflowPage.gotoPatient(patientUrl!);
  });

  test(
    "a. DocuSign and Downloads buttons are not impacted",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.openSection("Extra Clearance");
      await patientWorkflowPage.expectActionEnabled("DocuSign");
      await patientWorkflowPage.expectActionEnabled("Downloads");
    }
  );
});
