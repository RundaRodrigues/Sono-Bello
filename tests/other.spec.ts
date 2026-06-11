import { expect, type APIRequestContext } from "@playwright/test";
import { test } from "../fixtures/test";

const patientUrl = process.env.SONO_PATIENT_URL;
const validUsername = process.env.SONO_USERNAME ?? "runda.rodrigues@axians.com";
const validPassword = process.env.SONO_PASSWORD ?? "Rrodrigues.123";
const completeAppointmentEndpoint = process.env.SONO_COMPLETE_APPOINTMENT_ENDPOINT;
const syncEndpoint = process.env.SONO_SYNC_ENDPOINT;
const webhookHealthEndpoint = process.env.SONO_WEBHOOK_HEALTH_ENDPOINT;

test.describe("8. Other", () => {
  test.describe.configure({ mode: "serial" });

  test(
    "a. Complete Appointment API endpoint responds correctly",
    async ({ request }) => {
      test.skip(
        !completeAppointmentEndpoint,
        "Set SONO_COMPLETE_APPOINTMENT_ENDPOINT to run this API regression test."
      );

      const response = await callEndpoint(
        request,
        completeAppointmentEndpoint!,
        process.env.SONO_COMPLETE_APPOINTMENT_METHOD ?? "POST"
      );

      expect(response.ok()).toBeTruthy();
      expect(await response.text()).toMatch(/complete|completed|success|true/i);
    }
  );

  test(
    "b. Syncing updates work without impacting the webhook",
    async ({ request }) => {
      test.skip(
        !syncEndpoint || !webhookHealthEndpoint,
        "Set SONO_SYNC_ENDPOINT and SONO_WEBHOOK_HEALTH_ENDPOINT to run this API regression test."
      );

      const syncResponse = await callEndpoint(
        request,
        syncEndpoint!,
        process.env.SONO_SYNC_METHOD ?? "POST"
      );
      expect(syncResponse.ok()).toBeTruthy();

      const webhookResponse = await callEndpoint(
        request,
        webhookHealthEndpoint!,
        process.env.SONO_WEBHOOK_HEALTH_METHOD ?? "GET"
      );
      expect(webhookResponse.ok()).toBeTruthy();
    }
  );

  test.describe("Back Office Consents", () => {
    test.skip(!patientUrl, "Set SONO_PATIENT_URL to run this workflow test.");

    test(
      "c. Back Office Consents are connected correctly",
      async ({ loginPage, patientWorkflowPage }) => {
        await loginPage.goto();
        await loginPage.login(validUsername, validPassword);
        await patientWorkflowPage.gotoPatient(patientUrl!);

        await patientWorkflowPage.openSection("Back Office Consents");
        await patientWorkflowPage.expectText("Consent");
        await patientWorkflowPage.expectActionEnabled("DocuSign");
      }
    );
  });
});

async function callEndpoint(
  request: APIRequestContext,
  endpoint: string,
  method: string
) {
  switch (method.toUpperCase()) {
    case "POST":
      return request.post(endpoint);
    case "PUT":
      return request.put(endpoint);
    case "PATCH":
      return request.patch(endpoint);
    case "DELETE":
      return request.delete(endpoint);
    default:
      return request.get(endpoint);
  }
}
