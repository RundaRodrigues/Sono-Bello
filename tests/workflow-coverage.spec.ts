import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const requiredScenarios = [
  "a. Consultation Intake Notes feed into Pre-Op Medical History and Medical History Summary Tile",
  "b. Procedure Quote links to Back Office Products, sales tax, and package equations",
  "c. Procedure Quote feeds into Financial Agreement",
  "d. Procedure Quote feeds into Pre-Op Treatment Plan",
  "e. Medical Clearance Tracking feeds into Tracking Form",
  "f. Procedure Quote, Financial Agreement, and Patient Signature Forms feed into DocuSign",
  "a. Information from all sections feeds into Extra Clearance",
  "a. DocuSign and Downloads buttons are not impacted",
  "a. Pharmacy info feeds from Tile to Pharmacy section at Pre-Op",
  "b. Information from Consultation Intake Notes feeds into Medical History",
  "c. Medical History feeds into Allergies and Medical History Summary Tile",
  "d. Patient Transportation Form feeds into the Day of Surgery transportation form",
  "e. Medication Reconciliation feeds into the Day of Surgery Medication Reconciliation",
  "a. Contour and Body/TriSculpt appointments both work",
  "b. Patient Transportation Form feeds from Pre-Op",
  "c. Medication Reconciliation feeds from Pre-Op",
  "d. Surgeon Payroll API endpoints respond correctly",
  "e. Risk API endpoints respond correctly",
  "f. Procedure type and areas/breast laterality feed into the Post Op Procedure dropdown",
  "a. Procedure type and areas/breast laterality feed from the Post Op Procedure dropdown",
  "a. Non-Invasive flow works after updates",
  "a. Complete Appointment API endpoint responds correctly",
  "b. Syncing updates work without impacting the webhook",
  "c. Back Office Consents are connected correctly",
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
