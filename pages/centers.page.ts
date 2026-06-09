import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

export class CentersPage {
  readonly page: Page;
  readonly centersText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.centersText = page.getByText(/^Centers$/);
  }

  async assertLoaded(): Promise<void> {
    await expect(this.centersText.first()).toBeVisible();
  }

  async openCenterByName(name: string): Promise<void> {
    const link = this.page.getByRole("link", { name });
    await expect(link).toBeVisible();
    await Promise.all([
      this.page.waitForLoadState("networkidle"),
      link.click(),
    ]);
  }
}
