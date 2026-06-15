export type SonoAccount = {
  username: string;
  password: string;
};

/**
 * Worker pool: accounts used to run tests in parallel — ONE account per worker,
 * never shared. Keep `workers` in playwright.config.ts equal to the pool size
 * so no account is ever logged in by two workers at the same time (concurrent
 * logins on a single account trip the "too many failed login attempts" lock).
 *
 * Login uses the account USERNAME (display name), not an email.
 */
export const accounts: SonoAccount[] = [
  {
    username: process.env.SONO_USERNAME ?? "Automation 01",
    password: process.env.SONO_PASSWORD ?? "Automation123",
  },
  {
    username: process.env.SONO_USERNAME_2 ?? "Automation 02",
    password: process.env.SONO_PASSWORD_2 ?? "Automation123",
  },
].filter((account) => Boolean(account.username && account.password));

/**
 * A SEPARATE account dedicated to the login-form tests (example.spec.ts), which
 * log in fresh. It must NOT be one of the worker-pool accounts above — otherwise
 * that account would be signed in twice at once (the worker's reused session
 * plus the test's fresh login), which locks the account.
 */
export const loginTestAccount: SonoAccount = {
  username: process.env.SONO_USERNAME_3 ?? "Automation 03",
  password: process.env.SONO_PASSWORD_3 ?? "Automation123",
};

/** Picks the pool account for a parallel worker (1:1 when workers === pool size). */
export function accountForWorker(parallelIndex: number): SonoAccount {
  return accounts[parallelIndex % accounts.length];
}
