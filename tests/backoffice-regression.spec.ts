import { test } from "../fixtures/test";
import { ensureBackofficeSession } from "../fixtures/session";

const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";

test.describe("Backoffice integration data required by patient workflows", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ loginPage, dashboardPage }) => {
    await ensureBackofficeSession(dashboardPage.page, loginPage);
    await dashboardPage.assertLoaded();
  });

  test("Products exposes quote products, package categories, procedure types, and sales tax action", async ({
    backofficeModulePage,
  }) => {
    await backofficeModulePage.goto("Products");
    await backofficeModulePage.expectTitle("Products");
    await backofficeModulePage.expectAction("Add New Product");
    await backofficeModulePage.expectAction("Sync Products");
    await backofficeModulePage.expectAction("Update Sales Tax");
    await backofficeModulePage.expectTableColumns([
      "Name",
      "Category",
      "Procedure Type",
      "Is Enabled",
      "Is Active",
    ]);

    await backofficeModulePage.searchAndExpectResult(/Search by Name/i, "10OFFBODY");
    await backofficeModulePage.expectRowContains("10OFFBODY", ["Package", "TriSculpt"]);
  });

  test("Procedure Types contains operative, contour, and non-invasive procedure families", async ({
    backofficeModulePage,
  }) => {
    await backofficeModulePage.goto("ProcedureTypes");
    await backofficeModulePage.expectTitle("ProcedureTypes");
    await backofficeModulePage.expectAction("Add New Procedure Type");
    await backofficeModulePage.expectTableColumns(["Name", "Code", "Is Active"]);

    for (const procedureType of ["TriSculpt", "Contour", "Non-Invasive", "AbEX"]) {
      await backofficeModulePage.searchAndExpectResult(/Search by Name/i, procedureType);
    }
  });

  test("Legal Consent configurations include patient forms used by financial, transportation, and non-invasive flows", async ({
    backofficeModulePage,
  }) => {
    await backofficeModulePage.goto("LegalConsentConfigs");
    await backofficeModulePage.expectTitle("Legal Consent Configurations");
    await backofficeModulePage.expectAction("Add Configuration");
    await backofficeModulePage.expectTableColumns([
      "Name",
      "Type",
      "Status",
      "Version",
      "Is Enabled",
    ]);

    for (const consent of [
      "Financial Agreement",
      "Patient Transportation",
      "Non-Invasive",
      "Outside Requests",
    ]) {
      await backofficeModulePage.searchAndExpectResult(/Search by Name, Type/i, consent);
    }
  });

  test("Forms List exposes submitted forms and clinical form types used by DocuSign and downloads", async ({
    backofficeModulePage,
  }) => {
    await backofficeModulePage.goto("FormsList");
    await backofficeModulePage.expectTitle("Forms List");
    await backofficeModulePage.expectTableColumns([
      "Doc Uid",
      "Appointment",
      "Patient",
      "Form Status",
      "Form Type",
      "Version",
    ]);
    await backofficeModulePage.expectRowsPresent();
    await backofficeModulePage.searchAndExpectResult(
      /Search by Appointment, Process, Patient, Center/i,
      "AZ - Scottsdale"
    );
  });

  test("Appointments List loads real appointment records including non-invasive appointment data", async ({
    backofficeModulePage,
  }) => {
    await backofficeModulePage.goto("AppointmentsList");
    await backofficeModulePage.expectTitle("Appointments List");
    await backofficeModulePage.expectTableColumns([
      "Appointment",
      "External Id",
      "Center",
      "Patient",
      "Status",
      "Type",
      "Surgeon",
      "Treatment Area",
    ]);
    await backofficeModulePage.expectRowsPresent();
    await backofficeModulePage.expectGridText(/NPRE/);
    await backofficeModulePage.expectGridText(/CPPOS|CLPOS/);
    await backofficeModulePage.expectGridText(/CPNI|NNI/);
  });

  test("Synchronization Logs show webhook activity and successful sync status", async ({
    backofficeModulePage,
  }) => {
    await backofficeModulePage.goto("SyncLogs");
    await backofficeModulePage.expectTitle("Synchronization Logs");
    await backofficeModulePage.expectTableColumns([
      "Start",
      "End",
      "Type",
      "Status",
      "Center",
      "Requested By",
    ]);
    await backofficeModulePage.expectRowsPresent();
    await backofficeModulePage.expectGridText(/Webhook Zenoti To Server/);
    await backofficeModulePage.expectGridText(/Success/);
  });
});
