import { expect, type Locator, type Page } from "@playwright/test";

export type WalkInPatient = {
  firstName: string;
  lastName: string;
  /** MM/DD/YYYY */
  dob: string;
  /** Center to create the Walk In against (Walk In binds CenterId from it). */
  center: string;
};

export type CreatedPatient = WalkInPatient & { url: string };

/**
 * Builds unique, identifiable Walk In patient data so each test run creates a
 * fresh record (and QA data is easy to spot/clean up). Override any field.
 */
export function makeWalkInPatient(
  overrides: Partial<WalkInPatient> = {}
): WalkInPatient {
  const stamp = Date.now().toString(36).toUpperCase();
  return {
    firstName: overrides.firstName ?? "QA",
    lastName: overrides.lastName ?? `Test_${stamp}`,
    dob: overrides.dob ?? "01/15/1990",
    center:
      overrides.center ?? process.env.SONO_CENTER_SCOTTSDALE ?? "AZ - Scottsdale",
  };
}

export class PatientWorkflowPage {
  readonly page: Page;
  private readonly clientErrors: string[] = [];

  constructor(page: Page) {
    this.page = page;
    this.page.on("pageerror", (error) => {
      this.clientErrors.push(error.message);
    });
    this.page.on("console", (message) => {
      if (message.type() === "error") {
        this.clientErrors.push(message.text());
      }
    });
  }

  async gotoPatient(patientUrl: string): Promise<void> {
    await this.page.goto(patientUrl, { waitUntil: "domcontentloaded" });
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
  }

  /**
   * Creates a brand-new patient through the Walk In flow so workflow tests
   * are self-contained and don't depend on SONO_PATIENT_URL.
   *
   * Flow: profile menu -> "SonoChart" -> "Walk In" -> fill First/Last/DOB ->
   * submit -> land on the patient sheet. Returns the patient sheet URL.
   */
  async createWalkInPatient(
    overrides: Partial<WalkInPatient> = {}
  ): Promise<CreatedPatient> {
    const patient = makeWalkInPatient(overrides);

    // Open the profile menu (user initials button, top-right) to reveal the
    // "SonoChart" entry, which navigates to the SonoChart dashboard.
    await this.page
      .getByRole("button", { name: /user initials/i })
      .first()
      .click();
    await this.byName("SonoChart").first().click();
    await this.page.waitForLoadState("networkidle").catch(() => undefined);

    // Selecting a center is what actually binds CenterId for the Walk In flow
    // (relying on the default display is not enough -> "CenterId is mandatory").
    // After selecting, give the dashboard a moment to rebind before opening the
    // dialog, which captures the bound CenterId on open.
    await this.selectCenter(patient.center);
    await this.page.waitForTimeout(1_500);

    await this.byName("Walk In").first().click();
    const dialog = this.page.getByRole("dialog");
    await expect(dialog, "Expected the Walk In dialog to open").toBeVisible();
    await this.page.waitForTimeout(1_500);

    // Unlabeled textboxes in document order: 0=First Name, 1=Last Name,
    // 2=Date of Birth, 3=Staff Name (prefilled), 4=Date (prefilled).
    const fields = dialog.getByRole("textbox");
    await fields.nth(0).fill(patient.firstName);
    await fields.nth(1).fill(patient.lastName);
    await fields.nth(2).fill(patient.dob);

    await dialog
      .getByRole("button", { name: /create profile and appointment/i })
      .click();
    await expect(
      this.page.getByText(/walk-?in has been successfully completed/i),
      "Walk In creation should succeed"
    ).toBeVisible();

    // Close the dialog, then open the freshly created patient from the dashboard
    // "New Patients" list to land on the patient facesheet.
    await dialog.locator(".modal__header a").first().click().catch(() => undefined);
    await this.page.keyboard.press("Escape").catch(() => undefined);
    await expect(dialog).toBeHidden({ timeout: 10_000 }).catch(() => undefined);

    // The patient appears as a ".patient-resume" card; that container is the
    // clickable target (the inner name span intercepts pointer events).
    const patientCard = this.page
      .locator(".patient-resume")
      .filter({ hasText: patient.lastName })
      .first();
    await patientCard.scrollIntoViewIfNeeded().catch(() => undefined);
    // Clicking the card navigates; wait for the navigation together with the
    // click so the element detaching mid-navigation isn't treated as a failure.
    await Promise.all([
      this.page.waitForURL(/PatientFacesheet/i, { timeout: 15_000 }),
      patientCard.click(),
    ]);
    await this.page.waitForLoadState("networkidle").catch(() => undefined);

    return { ...patient, url: this.page.url() };
  }

  /**
   * Selects a center from the SonoChart dashboard "Center:" submenu so the
   * Walk In flow has a CenterId bound to it.
   */
  async selectCenter(center: string): Promise<void> {
    const submenu = this.page
      .locator(".osui-submenu")
      .filter({ hasText: /Center:/i })
      .first();
    await submenu.locator(".osui-submenu__header").first().click();

    const search = submenu.locator('input[type="search"]').first();
    await search.fill(center);

    const pattern = new RegExp(this.escapeRegExp(center), "i");
    await submenu.locator(".osui-submenu__items").getByText(pattern).first().click();

    // Selecting a center navigates to /SonoChart/Dashboard and rebinds CenterId.
    // Wait until the dashboard re-renders with the chosen center in the banner,
    // otherwise opening Walk In too early fails with "CenterId is mandatory".
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
    await expect(
      this.page.getByRole("button", {
        name: new RegExp(`Center:\\s*${this.escapeRegExp(center)}`, "i"),
      }),
      "Expected the selected center to be applied on the dashboard"
    ).toBeVisible();
  }

  async openSection(name: string): Promise<void> {
    const section = this.byName(name).first();
    await expect(section, `Expected to find section "${name}"`).toBeVisible();
    await section.click();
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
  }

  async fillText(label: string, value: string): Promise<void> {
    const field = this.field(label).first();
    await expect(field, `Expected to find field "${label}"`).toBeVisible();
    await field.fill(value);
  }

  async chooseOption(label: string, value: string): Promise<void> {
    const field = this.field(label).first();
    await expect(field, `Expected to find selector "${label}"`).toBeVisible();

    const tagName = await field.evaluate((el) => el.tagName.toLowerCase());
    if (tagName === "select") {
      await field.selectOption({ label: value });
      return;
    }

    await field.click();
    await this.byName(value).first().click();
  }

  async clickAction(name: string): Promise<void> {
    const action = this.byName(name).first();
    await expect(action, `Expected to find action "${name}"`).toBeVisible();
    await expect(action).toBeEnabled();
    await action.click();
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
  }

  async clickActionAndExpectServerResponse(
    name: string,
    urlPattern: RegExp = /\/(?:screenservices|moduleservices|rest)\//i
  ): Promise<void> {
    const action = this.byName(name).first();
    await expect(action, `Expected to find action "${name}"`).toBeVisible();
    await expect(action).toBeEnabled();

    const responsePromise = this.page.waitForResponse(
      (response) =>
        urlPattern.test(response.url()) &&
        response.request().method() !== "GET",
      { timeout: 15_000 }
    );

    await action.click();
    const response = await responsePromise;
    expect(
      response.ok(),
      `${name} should complete successfully: ${response.status()} ${response.url()}`
    ).toBeTruthy();
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
  }

  async expectText(value: string): Promise<void> {
    await expect(this.page.getByText(value, { exact: false }).first()).toBeVisible();
  }

  async expectFieldValue(label: string, value: string): Promise<void> {
    await expect(this.field(label).first()).toHaveValue(value);
  }

  async expectActionEnabled(name: string): Promise<void> {
    const action = this.byName(name).first();
    await expect(action, `Expected to find action "${name}"`).toBeVisible();
    await expect(action).toBeEnabled();
  }

  async expectDropdownOption(label: string, option: string): Promise<void> {
    const dropdown = this.field(label).first();
    await expect(dropdown, `Expected to find dropdown "${label}"`).toBeVisible();
    await dropdown.click();
    await expect(this.byName(option).first()).toBeVisible();
  }

  async reloadAndExpectText(value: string): Promise<void> {
    await this.page.reload({ waitUntil: "domcontentloaded" });
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
    await this.expectText(value);
  }

  expectNoClientErrors(): void {
    expect(this.clientErrors, "Unexpected browser console/page errors").toEqual([]);
  }

  private byName(name: string | RegExp): Locator {
    const pattern = typeof name === "string" ? this.matchText(name) : name;

    return this.page
      .getByRole("link", { name: pattern })
      .or(this.page.getByRole("button", { name: pattern }))
      .or(this.page.getByRole("tab", { name: pattern }))
      .or(this.page.getByRole("menuitem", { name: pattern }))
      .or(this.page.getByText(pattern));
  }

  private field(label: string): Locator {
    const pattern = this.matchText(label);
    const testId = this.toTestId(label);

    return this.page
      .getByTestId(testId)
      .or(this.page.getByLabel(pattern))
      .or(this.page.getByRole("textbox", { name: pattern }))
      .or(this.page.getByRole("combobox", { name: pattern }))
      .or(this.page.locator(`[placeholder*="${this.cssString(label)}" i]`));
  }

  private matchText(value: string): RegExp {
    return new RegExp(this.escapeRegExp(value), "i");
  }

  private toTestId(label: string): string {
    return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  private cssString(value: string): string {
    return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }
}
