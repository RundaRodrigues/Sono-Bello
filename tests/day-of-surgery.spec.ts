import { expect } from "@playwright/test";
import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";
const surgeonPayrollEndpoint = process.env.SONO_SURGEON_PAYROLL_ENDPOINT;
const riskEndpoint = process.env.SONO_RISK_ENDPOINT;

test.describe("5. Day of Surgery", () => {
  test.describe("UI workflows", () => {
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

    test("a. Contour and Body/TriSculpt appointments both work", async ({
      patientWorkflowPage,
    }) => {
      await patientWorkflowPage.openSection("Day of Surgery");

      for (const appointmentType of ["Contour", "Body/TriSculpt"]) {
        await patientWorkflowPage.clickAction("Add Appointment");
        await patientWorkflowPage.chooseOption("Appointment Type", appointmentType);
        await patientWorkflowPage.clickActionAndExpectServerResponse("Save");
        await patientWorkflowPage.expectText(appointmentType);
      }
    });

    test("b. Patient Transportation Form feeds from Pre-Op", async ({
      patientWorkflowPage,
    }) => {
      const driver = `Surgery Driver ${Date.now()}`;

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Patient Transportation Form");
      await patientWorkflowPage.fillText("Driver Name", driver);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Day of Surgery");
      await patientWorkflowPage.openSection("Patient Transportation Form");
      await patientWorkflowPage.expectText(driver);
    });

    test("c. Medication Reconciliation feeds from Pre-Op", async ({
      patientWorkflowPage,
    }) => {
      const medication = `Surgery Medication ${Date.now()}`;

      await patientWorkflowPage.openSection("Pre-Op");
      await patientWorkflowPage.openSection("Medication Reconciliation");
      await patientWorkflowPage.fillText("Medication", medication);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Day of Surgery");
      await patientWorkflowPage.openSection("Medication Reconciliation");
      await patientWorkflowPage.expectText(medication);
    });

    test("f. Procedure type and areas/breast laterality feed into the Post Op Procedure dropdown", async ({
      patientWorkflowPage,
    }) => {
      const procedure = "TriSculpt";
      const area = "Abdomen";
      const laterality = "Left";

      await patientWorkflowPage.openSection("Procedure Quote");
      await patientWorkflowPage.chooseOption("Procedure Type", procedure);
      await patientWorkflowPage.chooseOption("Area", area);
      await patientWorkflowPage.chooseOption("Laterality", laterality);
      await patientWorkflowPage.clickActionAndExpectServerResponse("Save");

      await patientWorkflowPage.openSection("Post Op");
      await patientWorkflowPage.expectDropdownOption("Post Op Procedure", procedure);
      await patientWorkflowPage.expectDropdownOption("Post Op Procedure", area);
      await patientWorkflowPage.expectDropdownOption("Post Op Procedure", laterality);
    });
  });

  test("d. Surgeon Payroll API endpoints respond correctly", async ({ request }) => {
    test.skip(
      !surgeonPayrollEndpoint,
      "Set SONO_SURGEON_PAYROLL_ENDPOINT to run this API regression test."
    );

    const response = await request.get(surgeonPayrollEndpoint!);
    expect(response.ok()).toBeTruthy();
    expect(await response.json()).toBeDefined();
  });

  test("e. Risk API endpoints respond correctly", async ({ request }) => {
    test.skip(!riskEndpoint, "Set SONO_RISK_ENDPOINT to run this API regression test.");

    const response = await request.get(riskEndpoint!);
    expect(response.ok()).toBeTruthy();
    expect(await response.json()).toBeDefined();
  });
});
