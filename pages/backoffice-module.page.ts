import { expect, type Locator, type Page } from "@playwright/test";

export class BackofficeModulePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(route: string): Promise<void> {
    await this.page.goto(`/sonochartbackoffice/${route}`, {
      waitUntil: "domcontentloaded",
    });
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
    await expect(this.page).toHaveURL(new RegExp(`/sonochartbackoffice/${route}`, "i"));
  }

  async expectTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(new RegExp(title, "i"));
  }

  async expectTableColumns(columns: string[]): Promise<void> {
    for (const column of columns) {
      await expect(
        this.page.getByText(column, { exact: true }).first(),
        `Expected table column "${column}"`
      ).toBeVisible();
    }
  }

  async expectAction(name: string): Promise<void> {
    const action = this.page.getByRole("button", { name: new RegExp(name, "i") });
    await expect(action, `Expected action "${name}"`).toBeVisible();
    await expect(action).toBeEnabled();
  }

  async expectSearch(placeholder: RegExp): Promise<Locator> {
    const search = this.page.getByPlaceholder(placeholder).first();
    await expect(search).toBeVisible();
    await expect(search).toBeEnabled();
    return search;
  }

  async searchAndExpectResult(placeholder: RegExp, query: string): Promise<void> {
    const search = await this.expectSearch(placeholder);
    await search.fill(query);
    await this.page.waitForLoadState("networkidle").catch(() => undefined);
    await expect(
      this.page.locator("tbody tr, [role='row']").filter({ hasText: query }).first()
    ).toBeVisible();
  }

  async expectRowsPresent(): Promise<void> {
    const firstDataRow = this.page.locator("tbody tr, [role='row']").nth(1);
    await expect(firstDataRow).toBeVisible();
  }

  async expectGridText(pattern: RegExp): Promise<void> {
    await expect(this.page.locator("body")).toContainText(pattern);
  }

  async expectRowContains(rowText: string, expectedValues: string[]): Promise<void> {
    const row = this.page.locator("tbody tr, [role='row']").filter({ hasText: rowText }).first();
    await expect(row, `Expected row containing "${rowText}"`).toBeVisible();
    for (const value of expectedValues) {
      await expect(row, `Expected "${value}" in row "${rowText}"`).toContainText(value);
    }
  }
}
