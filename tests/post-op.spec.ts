import { test } from "../fixtures/test";
import { ensureBackofficeSession } from "../fixtures/session";
import type { CreatedPatient } from "../pages/patient-workflow.page";

const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("6. Post Op", () => {
  test.describe.configure({ mode: "serial" });

  test.skip(
    !runMutatingWorkflowTests,
    "Set SONO_ALLOW_MUTATING_WORKFLOW_TESTS=1 to run patient workflow regression tests."
  );

  let patient: CreatedPatient;

  test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
    await ensureBackofficeSession(patientWorkflowPage.page, loginPage);
    patient = await patientWorkflowPage.createWalkInPatient();
  });

  test(
    "a. Performed Procedure tile is present on the facesheet",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.expectText("Performed Procedure");
    }
  );

  test(
    "b. Facesheet shows the patient and their intake appointment",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.expectText(
        `${patient.firstName} ${patient.lastName}`
      );
      await patientWorkflowPage.expectText("Intake & Consultation");
    }
  );
});
