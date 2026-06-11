import { expect, test, type APIRequestContext } from "@playwright/test";

const scriptPaths = {
  appointmentModel: "/SonoChart/scripts/SC_Appointment_BL.model.js",
  commonFormModel: "/SonoChart/scripts/SC_CommonForm_CS.model.js",
  medicalClearanceModel: "/SonoChart/scripts/SC_MedicalClearance_CW.model.js",
  appointmentsDashboard:
    "/SonoChart/scripts/SC_CW.Dashboard.AppointmentsSalesList.mvc.js",
  completedDocuSign:
    "/SonoChart/scripts/SC_CW.Dashboard.CompletedDocuSignCount.mvc.js",
  createWalkIn: "/SonoChart/scripts/SC_CW.AppointmentPage.CreateWalkIn.mvc.js",
  trackingFormList:
    "/SonoChart/scripts/SC_MedicalClearance_CW.List_MedicalClearance.TrackingFormList.mvc.js",
  extraClearanceList:
    "/SonoChart/scripts/SC_MedicalClearance_CW.List_MedicalClearance.ExtraClearanceList.mvc.js",
};

test.describe("Published SonoChart clinical contracts", () => {
  test("medical clearance model exposes every workflow step needed by the regression suite", async ({
    request,
  }) => {
    const model = await fetchScript(request, scriptPaths.medicalClearanceModel);

    for (const step of [
      "consultationIntake",
      "patientIntake",
      "medicalClearanceTracking",
      "preOpTreatmentPlan",
      "patientTransportation",
      "preoperative",
      "preOpNurse",
      "postoperative",
      "postOpNurse",
      "extraClearancePatientSignature",
      "treatmentPlanPatientSignaturePatientForm",
      "nonInvasiveProcedureQuote",
      "nonInvasiveNurse",
      "dOSPatientSignature",
    ]) {
      expect(model).toContain(`staticEntities.step, "${step}"`);
    }
  });

  test("quote, financial agreement, DocuSign, and consent form types are present in the published model", async ({
    request,
  }) => {
    const model = await fetchScript(request, scriptPaths.medicalClearanceModel);

    for (const formType of [
      "preOpProcedureQuote",
      "preOpProcedureQuoteSignature",
      "preopFinancialAgreement",
      "preOpFinancialAgreementSignature",
      "patientTransportation",
      "nonInvasiveProcedureQuote",
      "nonInvasivePQVenusFinancialAgreement",
      "surgicalConsentSignaturePatientForm",
    ]) {
      expect(model).toContain(`staticEntities.formType, "${formType}"`);
    }
  });

  test("appointment types cover pre-op, day of surgery, post-op, contour/non-invasive, tracking, and extra clearance flows", async ({
    request,
  }) => {
    const model = await fetchScript(request, scriptPaths.medicalClearanceModel);

    for (const appointmentType of [
      "preOp",
      "dayOfSurgery",
      "postOp",
      "trackingForm",
      "extraClearance",
      "medicalClearance",
      "nonInvasive",
      "nonInvasiveProcedureQuote",
      "nonInvasiveBallancerPro",
      "nonInvasiveVenusVelashape",
    ]) {
      expect(model).toContain(`staticEntities.appointmentType, "${appointmentType}"`);
    }
  });

  test("clinical data models include persisted structures for forms that feed downstream screens", async ({
    request,
  }) => {
    const [appointmentModel, medicalModel, commonFormModel] = await Promise.all([
      fetchScript(request, scriptPaths.appointmentModel),
      fetchScript(request, scriptPaths.medicalClearanceModel),
      fetchScript(request, scriptPaths.commonFormModel),
    ]);

    for (const structure of [
      "TrackingForms_STRRec",
      "MedicalClearances_STRRec",
      "ExtraClearance_STRRec",
      "MedicationOrder_STRRec",
      "AppointmentSales_STRRec",
    ]) {
      expect(appointmentModel).toContain(structure);
    }

    for (const structure of [
      "ProcedureQuoteItem_STRRecord",
      "FinancialAgreement_STRRecord",
      "E_TrackingSurgeon_STRRecord",
      "SurgeonSignature_STRRecord",
    ]) {
      expect(medicalModel).toContain(structure);
    }

    expect(commonFormModel).toContain("ScreeningRiskRec");
  });

  test("dashboard and medical clearance lists call the real OutSystems screenservices", async ({
    request,
  }) => {
    const [
      appointmentsDashboard,
      completedDocuSign,
      createWalkIn,
      trackingFormList,
      extraClearanceList,
    ] = await Promise.all([
      fetchScript(request, scriptPaths.appointmentsDashboard),
      fetchScript(request, scriptPaths.completedDocuSign),
      fetchScript(request, scriptPaths.createWalkIn),
      fetchScript(request, scriptPaths.trackingFormList),
      fetchScript(request, scriptPaths.extraClearanceList),
    ]);

    expect(appointmentsDashboard).toContain(
      "screenservices/SC_CW/Dashboard/AppointmentsSalesList/DataActionGetList"
    );
    expect(appointmentsDashboard).toContain(
      "screenservices/SC_CW/Dashboard/AppointmentsSalesList/DataActionSearchPatients"
    );
    expect(appointmentsDashboard).toContain(
      "screenservices/SC_CW/Dashboard/AppointmentsSalesList/DataActionGetDropdowns"
    );
    expect(completedDocuSign).toContain(
      "screenservices/SC_CW/Dashboard/CompletedDocuSignCount/DataActionGetData"
    );
    expect(createWalkIn).toContain(
      "screenservices/SC_CW/AppointmentPage/CreateWalkIn/ActionWalkIn_SaveAndValidade"
    );
    expect(trackingFormList).toContain(
      "screenservices/SC_MedicalClearance_CW/List_MedicalClearance/TrackingFormList/DataActionGetList"
    );
    expect(extraClearanceList).toContain(
      "screenservices/SC_MedicalClearance_CW/List_MedicalClearance/ExtraClearanceList/DataActionGetList"
    );
  });
});

async function fetchScript(
  request: APIRequestContext,
  path: string
): Promise<string> {
  const response = await request.get(path);
  expect(response.ok(), `${path} should be published`).toBeTruthy();
  return response.text();
}
