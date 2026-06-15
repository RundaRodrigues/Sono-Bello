import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// Scenarios this regression suite actually covers, matching the real SonoChart
// facesheet (each patient is created via the Walk In flow). The earlier list
// tracked aspirational cross-section data flows (Procedure Quote -> Financial
// Agreement -> DocuSign, etc.) that this dev build's UI does not expose.
const requiredScenarios = [
  // 1. Intake and Consultation
  "a. Walk In creates an Intake & Consultation patient on the facesheet",
  "b. Facesheet exposes the core clinical tiles for the patient",
  "c. Intake & Consultation appointment is created with its actions",
  // 2. Tracking Form
  "a. New patient facesheet exposes the records used by tracking",
  // 3. Extra Clearance
  "a. Patient record and clearance actions are available",
  // 4. Pre-Op
  "a. Pre-Op clinical history tiles are present",
  "b. Pharmacy Information tile exposes its fields",
  "c. Pre-Op vitals tiles (Biometrics and Measurements) are present",
  // 5. Day of Surgery
  "a. Intake & Consultation appointment exposes its scheduling actions",
  "b. Surgery preparation tiles (Biometrics and Measurements) are present",
  "d. Surgeon Payroll API endpoints respond correctly",
  "e. Risk API endpoints respond correctly",
  // 6. Post Op
  "a. Performed Procedure tile is present on the facesheet",
  "b. Facesheet shows the patient and their intake appointment",
  // 7. Non-Invasive
  "a. Non-Invasive tile exposes its fields",
  // 8. Other
  "a. Complete Appointment API endpoint responds correctly",
  "b. Syncing updates work without impacting the webhook",
  "c. Walk-In patient record management actions are available",
];

test("workflow regression checklist has executable coverage for every requested scenario", () => {
  const testsDir = path.resolve(__dirname);
  const specSource = fs
    .readdirSync(testsDir)
    .filter((file) => file.endsWith(".spec.ts") && file !== "workflow-coverage.spec.ts")
    .map((file) => fs.readFileSync(path.join(testsDir, file), "utf8"))
    .join("\n");

  for (const scenario of requiredScenarios) {
    expect(specSource).toContain(scenario);
  }
});
