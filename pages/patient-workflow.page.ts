import { expect, type Locator, type Page } from "@playwright/test";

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

  private byName(name: string): Locator {
    const pattern = this.matchText(name);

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
