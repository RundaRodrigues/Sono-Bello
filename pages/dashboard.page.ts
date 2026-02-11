import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

export class DashboardPage {
  readonly page: Page;
  readonly centersLink: Locator;
  readonly userMenuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.centersLink = page.getByRole("link", { name: /^Centers$/i });
    this.userMenuButton = page.getByRole("button", { name: /user initials/i });
  }

  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/sonochartbackoffice/i);
    await expect(this.page).not.toHaveURL(/\/Login/i);
    await expect(this.centersLink).toBeVisible();
  }

  async assertUserInitials(initials: string): Promise<void> {
    await expect(this.userMenuButton).toBeVisible();
    await expect(this.userMenuButton).toContainText(initials);
  }
}
