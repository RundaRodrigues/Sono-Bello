import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

export class CenterDetailPage {
  readonly page: Page;
  readonly backButton: Locator;
  readonly nameInput: Locator;
  readonly externalIdInput: Locator;
  readonly phoneInput: Locator;
  readonly addressInput: Locator;
  readonly faxInput: Locator;
  readonly pinCodeInput: Locator;
  readonly serviceLineCombo: Locator;
  readonly isActiveCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;
    this.backButton = page.getByRole("button", { name: /back/i });
    this.nameInput = page.getByRole("textbox", { name: /name\*/i });
    this.externalIdInput = page.getByRole("textbox", {
      name: /external id/i,
    });
    this.phoneInput = page.getByRole("textbox", { name: /phone/i });
    this.addressInput = page.getByRole("textbox", { name: /address/i });
    this.faxInput = page.getByRole("textbox", { name: /fax/i });
    this.pinCodeInput = page.getByRole("textbox", { name: /pin code/i });
    this.serviceLineCombo = page.getByRole("combobox", {
      name: /select one or more options/i,
    });
    this.isActiveCheckbox = page.getByRole("checkbox", { name: /is active/i });
  }

  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/CenterDetail/i);
    await expect(this.backButton).toBeVisible();
  }

  async assertFormsPresent(): Promise<void> {
    await expect(this.nameInput).toBeVisible();
    await expect(this.externalIdInput).toBeVisible();
    await expect(this.phoneInput).toBeVisible();
    await expect(this.addressInput).toBeVisible();
    await expect(this.faxInput).toBeVisible();
    await expect(this.pinCodeInput).toBeVisible();
    await expect(this.serviceLineCombo).toBeVisible();
    await expect(this.isActiveCheckbox).toBeVisible();
  }
}
