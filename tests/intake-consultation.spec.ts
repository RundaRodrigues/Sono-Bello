import { expect } from "@playwright/test";
import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("1. Intake and Consultation", () => {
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
    "a. Consultation Intake Notes feed into Pre-Op Medical History and Medical History Summary Tile",
    async ({ patientWorkflowPage }) => {
      const note = `Automated intake history ${Date.now()}`;

      await patientWorkflowPage.openSection("Consultation Intake Notes");
      await patientWorkflowPage.fillText("Medical History", note);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Medical History");
      await patientWorkflowPage.expectText(note);
      await patientWorkflowPage.openSection("Medical History Summary");
      await patientWorkflowPage.expectText(note);
    }
  );

  test(
    "b. Procedure Quote links to Back Office Products, sales tax, and package equations",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.openSection("Procedure Quote");
      await patientWorkflowPage.chooseOption("Product", "Back Office");
      await patientWorkflowPage.fillText("Package Price", "1000");
      await patientWorkflowPage.fillText("Discount", "100");
      await patientWorkflowPage.clickActionAndExpectServerResponse("Calculate");

      await patientWorkflowPage.expectText("Sales Tax");
      await expect(
        patientWorkflowPage.page.getByText(/total|package/i).first()
      ).toBeVisible();
    }
  );

  test(
    "c. Procedure Quote feeds into Financial Agreement",
    async ({ patientWorkflowPage }) => {
      const quoteTotal = "1234";

      await patientWorkflowPage.openSection("Procedure Quote");
      await patientWorkflowPage.fillText("Total", quoteTotal);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Financial Agreement");
      await patientWorkflowPage.expectText(quoteTotal);
    }
  );

  test(
    "d. Procedure Quote feeds into Pre-Op Treatment Plan",
    async ({ patientWorkflowPage }) => {
      const procedure = "TriSculpt";
      const area = "Abdomen";

      await patientWorkflowPage.openSection("Procedure Quote");
      await patientWorkflowPage.chooseOption("Procedure Type", procedure);
      await patientWorkflowPage.chooseOption("Area", area);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Treatment Plan");
      await patientWorkflowPage.expectText(procedure);
      await patientWorkflowPage.expectText(area);
    }
  );

  test(
    "e. Medical Clearance Tracking feeds into Tracking Form",
    async ({ patientWorkflowPage }) => {
      const clearanceNote = `Clearance tracking ${Date.now()}`;

      await patientWorkflowPage.openSection("Medical Clearance Tracking");
      await patientWorkflowPage.fillText("Clearance Notes", clearanceNote);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Tracking Form");
      await patientWorkflowPage.expectText(clearanceNote);
    }
  );

  test(
    "f. Procedure Quote, Financial Agreement, and Patient Signature Forms feed into DocuSign",
    async ({ patientWorkflowPage }) => {
      await patientWorkflowPage.openSection("Procedure Quote");
      await patientWorkflowPage.expectActionEnabled("DocuSign");

      await patientWorkflowPage.openSection("Financial Agreement");
      await patientWorkflowPage.expectActionEnabled("DocuSign");

      await patientWorkflowPage.openSection("Patient Signature Forms");
      await patientWorkflowPage.clickActionAndExpectServerResponse("DocuSign");
      await patientWorkflowPage.expectText("Procedure Quote");
      await patientWorkflowPage.expectText("Financial Agreement");
      await patientWorkflowPage.expectText("Patient Signature");
    }
  );
});
