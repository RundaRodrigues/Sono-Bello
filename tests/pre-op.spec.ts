import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("4. Pre-Op", () => {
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
    "a. Pharmacy info feeds from Tile to Pharmacy section at Pre-Op",
    async ({ patientWorkflowPage }) => {
      const pharmacy = `Automation Pharmacy ${Date.now()}`;

      await patientWorkflowPage.openSection("Pharmacy Tile");
      await patientWorkflowPage.fillText("Pharmacy", pharmacy);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Pharmacy");
      await patientWorkflowPage.expectText(pharmacy);
    }
  );

  test(
    "b. Information from Consultation Intake Notes feeds into Medical History",
    async ({ patientWorkflowPage }) => {
      const intakeNote = `Pre-op intake note ${Date.now()}`;

      await patientWorkflowPage.openSection("Consultation Intake Notes");
      await patientWorkflowPage.fillText("Medical History", intakeNote);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Medical History");
      await patientWorkflowPage.expectText(intakeNote);
    }
  );

  test(
    "c. Medical History feeds into Allergies and Medical History Summary Tile",
    async ({ patientWorkflowPage }) => {
      const allergy = `Automation allergy ${Date.now()}`;

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Medical History");
      await patientWorkflowPage.fillText("Allergies", allergy);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Allergies");
      await patientWorkflowPage.expectText(allergy);
      await patientWorkflowPage.openSection("Medical History Summary");
      await patientWorkflowPage.expectText(allergy);
    }
  );

  test(
    "d. Patient Transportation Form feeds into the Day of Surgery transportation form",
    async ({ patientWorkflowPage }) => {
      const driver = `Automation Driver ${Date.now()}`;

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Patient Transportation Form");
      await patientWorkflowPage.fillText("Driver Name", driver);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Day of Surgery");
      await patientWorkflowPage.openSection("Patient Transportation Form");
      await patientWorkflowPage.expectText(driver);
    }
  );

  test(
    "e. Medication Reconciliation feeds into the Day of Surgery Medication Reconciliation",
    async ({ patientWorkflowPage }) => {
      const medication = `Automation Medication ${Date.now()}`;

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Medication Reconciliation");
      await patientWorkflowPage.fillText("Medication", medication);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Day of Surgery");
      await patientWorkflowPage.openSection("Medication Reconciliation");
      await patientWorkflowPage.expectText(medication);
    }
  );
});
