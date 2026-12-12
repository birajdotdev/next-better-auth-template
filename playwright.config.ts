import { defineConfig, devices } from "@playwright/test";

// Not 3000, so the suite never runs against (or collides with) `pnpm dev`.
const port = 3100;
const baseURL = `http://localhost:${port}`;

/**
 * End-to-end tests against a production build, since Cache Components and
 * prefetching behave differently under `next dev`. The build exposes the
 * testing API that instant() from @next/playwright needs; see
 * instant-nav.rig.md.
 */
export default defineConfig({
  testDir: "./e2e",
  // One browser at a time: the tests share two seeded accounts, and Better
  // Auth rate-limits sign-ins.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Always a fresh build: an old one without the testing API would make
    // every instant() test pass without pausing anything.
    command: `pnpm build && pnpm start --port ${port}`,
    env: { EXPOSE_TESTING_API: "1" },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
