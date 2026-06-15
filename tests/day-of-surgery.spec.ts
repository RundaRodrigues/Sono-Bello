import { expect } from "@playwright/test";
import { test } from "../fixtures/test";
import { ensureBackofficeSession } from "../fixtures/session";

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
      !runMutatingWorkflowTests,
      "Set SONO_ALLOW_MUTATING_WORKFLOW_TESTS=1 to run patient workflow regression tests."
    );

    test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
      await ensureBackofficeSession(patientWorkflowPage.page, loginPage);
      await patientWorkflowPage.createWalkInPatient();
    });

    test(
      "a. Intake & Consultation appointment exposes its scheduling actions",
      async ({ patientWorkflowPage }) => {
        await patientWorkflowPage.expectText("Intake & Consultation");
        await patientWorkflowPage.expectActionEnabled("Start Appointment");
        await patientWorkflowPage.expectActionEnabled("Cancel Appointment");
      }
    );

    test(
      "b. Surgery preparation tiles (Biometrics and Measurements) are present",
      async ({ patientWorkflowPage }) => {
        await patientWorkflowPage.expectText("Most Recent Biometrics");
        await patientWorkflowPage.expectText("Most Recent Measurements");
      }
    );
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
