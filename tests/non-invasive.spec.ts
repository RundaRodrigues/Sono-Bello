import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runNonInvasive = process.env.RUN_NON_INVASIVE === "1";

test.describe("7. Non-Invasive", () => {
  test.describe.configure({ mode: "serial" });

  test.skip(
    !runNonInvasive,
    "Run only when Non-Invasive updates are being deployed (set RUN_NON_INVASIVE=1)."
  );
  test.skip(!patientUrl, "Set SONO_PATIENT_URL to run this workflow test.");

  test.beforeEach(async ({ loginPage, patientWorkflowPage }) => {
    await loginPage.goto();
    await loginPage.login(validUsername, validPassword);
    await patientWorkflowPage.gotoPatient(patientUrl!);
  });

  test("a. Non-Invasive flow works after updates", async ({
    patientWorkflowPage,
  }) => {
    await patientWorkflowPage.openSection("Non-Invasive");
    await patientWorkflowPage.expectActionEnabled("Save");
    await patientWorkflowPage.expectActionEnabled("DocuSign");
  });
});
