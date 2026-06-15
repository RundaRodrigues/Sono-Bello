import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const baseURL = process.env.BASE_URL ?? "https://os-dev.sonobelloapps.com";
const browserChannel = process.env.PLAYWRIGHT_CHANNEL;
const desktopChrome = browserChannel
  ? { ...devices["Desktop Chrome"], channel: browserChannel }
  : { ...devices["Desktop Chrome"] };

export default defineConfig({
  testDir: "./tests",
  // Patient workflow tests create a Walk In patient end-to-end (and webkit is
  // slower), so give them more headroom than the default 30s.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // One worker per pool account (see fixtures/accounts.ts) so each worker owns a
  // distinct account and no account is logged in by two workers at once —
  // concurrent logins on a single account trip the lockout. Must equal the
  // worker-pool size (currently 2; Automation 03 is reserved for login tests).
  workers: 2,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    // Login-form tests (example.spec.ts) run on chromium ONLY. They sign into a
    // dedicated account, so running them on another engine too would log that
    // account in twice at once and lock it.
    { name: "chromium", use: desktopChrome },
    {
      name: "edge",
      testIgnore: /example\.spec\.ts/,
      use: { ...devices["Desktop Edge"], channel: "msedge" },
    },
    {
      name: "webkit",
      testIgnore: /example\.spec\.ts/,
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "Mobile Safari",
      testIgnore: /example\.spec\.ts/,
      use: { ...devices["iPad (gen 7)"] },
    },
  ],
});
