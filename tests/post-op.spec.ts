import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const runMutatingWorkflowTests =
  process.env.SONO_ALLOW_MUTATING_WORKFLOW_TESTS === "1";

test.describe("6. Post Op", () => {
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
    "a. Procedure type and areas/breast laterality feed from the Post Op Procedure dropdown",
    async ({ patientWorkflowPage }) => {
      const procedure = "TriSculpt";
      const area = "Abdomen";
      const laterality = "Left";

      await patientWorkflowPage.openSection("Post Op");
      await patientWorkflowPage.chooseOption("Post Op Procedure", procedure);
      await patientWorkflowPage.expectText(procedure);
      await patientWorkflowPage.expectText(area);
      await patientWorkflowPage.expectText(laterality);
    }
  );
});
