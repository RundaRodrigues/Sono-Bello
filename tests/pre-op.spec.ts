import { test } from "../fixtures/test";
import { ensureBackofficeSession } from "../fixtures/session";

const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("4. Pre-Op", () => {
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
    "a. Pre-Op clinical history tiles are present",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.expectText("Medical History");
      await patientWorkflowPage.expectText("Most Recent Allergies List");
    }
  );

  test(
    "b. Pharmacy Information tile exposes its fields",
    async ({ patientWorkflowPage }) => {
      // The tile is collapsed by default; expand it before reading its fields.
      await patientWorkflowPage.openSection("Pharmacy Information");
      for (const field of ["Pharmacy Name", "Phone Number"]) {
        await patientWorkflowPage.expectText(field);
      }
    }
  );

  test(
    "c. Pre-Op vitals tiles (Biometrics and Measurements) are present",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.expectText("Most Recent Biometrics");
      await patientWorkflowPage.expectText("Most Recent Measurements");
    }
  );
});
