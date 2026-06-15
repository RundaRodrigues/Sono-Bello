import { expect } from "@playwright/test";
import { test } from "../fixtures/test";
import { ensureBackofficeSession } from "../fixtures/session";
import type { CreatedPatient } from "../pages/patient-workflow.page";

const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("1. Intake and Consultation", () => {
  test.describe.configure({ mode: "serial" });

  test.skip(
    !runMutatingWorkflowTests,
    "Set SONO_ALLOW_MUTATING_WORKFLOW_TESTS=1 to run patient workflow regression tests."
  );

  let patient: CreatedPatient;

  test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
    await ensureBackofficeSession(patientWorkflowPage.page, loginPage);
    // Each test creates its own Walk In patient and lands on their facesheet.
    patient = await patientWorkflowPage.createWalkInPatient();
  });

  test(
    "a. Walk In creates an Intake & Consultation patient on the facesheet",
    async ({ patientWorkflowPage }) => {
      // The Walk In flow lands on the new patient's facesheet.
      expect(patient.url).toMatch(/PatientFacesheet/i);

      // The facesheet shows the data entered in the Walk In form.
      await patientWorkflowPage.expectText(
        `${patient.firstName} ${patient.lastName}`
      );
      await patientWorkflowPage.expectText(patient.dob); // Date of Birth
      await patientWorkflowPage.expectText(patient.center); // Assigned Center
    }
  );

  test(
    "b. Facesheet exposes the core clinical tiles for the patient",
    async ({ patientWorkflowPage }) => {
      for (const tile of [
        "Patient Data",
        "Medical History",
        "Most Recent Allergies List",
        "Most Recent Biometrics",
        "Most Recent Measurements",
        "Pharmacy Information",
        "Non-Invasive",
      ]) {
        await patientWorkflowPage.expectText(tile);
      }
    }
  );

  test(
    "c. Intake & Consultation appointment is created with its actions",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.expectText("Intake & Consultation");
      await patientWorkflowPage.expectActionEnabled("Start Appointment");
      await patientWorkflowPage.expectActionEnabled("Cancel Appointment");
    }
  );
});
