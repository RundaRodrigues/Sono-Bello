import type { Page } from "@playwright/test";
import type { LoginPage } from "../pages/login.page";
import { accountForWorker } from "./accounts";

// A known authenticated backoffice page used as the entry point. OutSystems
// redirects unauthenticated users from it to /Login.
const ENTRY_PATH = "/sonochartbackoffice/Centers";

/**
 * Ensures the page is on an authenticated SonoChart backoffice page.
 *
 * The worker already carries an authenticated session (see the
 * `workerStorageState` fixture), so this normally performs NO login — it just
 * lands on the backoffice. It only logs in as a fallback (e.g. the session
 * expired), using this worker's assigned account.
 */
export async function ensureBackofficeSession(
  page: Page,
  loginPage: LoginPage
): Promise<void> {
  await page.goto(ENTRY_PATH, { waitUntil: "domcontentloaded" });

  if (await loginPage.usernameInput.first().isVisible().catch(() => false)) {
    const id = Number(process.env.TEST_PARALLEL_INDEX ?? "0");
    const account = accountForWorker(id);
    await loginPage.login(account.username, account.password);
    await page.goto(ENTRY_PATH, { waitUntil: "domcontentloaded" });
  }

  await page.waitForLoadState("networkidle").catch(() => undefined);
}
