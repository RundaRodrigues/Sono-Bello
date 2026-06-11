import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("2. Tracking Form", () => {
  test.describe.configure({ mode: "serial" });

  test.skip(
    !patientUrl || !runMutatingWorkflowTests,
    "Set SONO_PATIENT_URL and SONO_ALLOW_MUTATING_WORKFLOW_TESTS=1 to run patient workflow regression tests."
  );

  test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
    await loginPage.goto();
    await loginPage.login(validUsername, validPassword);
    await patientWorkflowPage.gotoPatient(patientUrl!);
  });

  test(
    "a. Information from all sections feeds into Extra Clearance",
    async ({ patientWorkflowPage }) => {
      const clearanceValue = `Tracking to clearance ${Date.now()}`;

      await patientWorkflowPage.openSection("Tracking Form");
      await patientWorkflowPage.fillText("Medical Clearance", clearanceValue);
      await patientWorkflowPage.fillText("Financial Clearance", clearanceValue);
      await patientWorkflowPage.fillText("Scheduling Clearance", clearanceValue);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Extra Clearance");
      await patientWorkflowPage.expectText(clearanceValue);
    }
  );
});
