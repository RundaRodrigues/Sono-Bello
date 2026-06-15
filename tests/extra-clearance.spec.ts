import { test } from "../fixtures/test";
import { ensureBackofficeSession } from "../fixtures/session";

const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("3. Extra Clearance", () => {
  test.describe.configure({ mode: "serial" });

  test.skip(
    !runMutatingWorkflowTests,
    "Set SONO_ALLOW_MUTATING_WORKFLOW_TESTS=1 to run patient workflow regression tests."
  );

  test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
    await ensureBackofficeSession(patientWorkflowPage.page, loginPage);
    await patientWorkflowPage.createWalkInPatient();
  });

  test(
    "a. Patient record and clearance actions are available",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.expectActionEnabled("Access Log");
      await patientWorkflowPage.expectActionEnabled("Driver's License");
      await patientWorkflowPage.expectActionEnabled("Print All Records");
    }
  );
});
