# instant-nav rig: Next.js + Better Auth template

- BUILD: `pnpm test:e2e` builds and serves the app itself: Playwright's `webServer` runs `pnpm build && pnpm start --port 3100` with `EXPOSE_TESTING_API=1` (playwright.config.ts). It always builds fresh, so a build without the testing API can't be measured.
- EXPOSE: `EXPOSE_TESTING_API=1` sets `experimental.exposeTestingApiInProductionBuild` in next.config.ts. Set only by the Playwright web server; never set it on Vercel.
- RUN: `pnpm test:e2e` (all), or `pnpm test:e2e e2e/instant.spec.ts`. Base URL `http://localhost:3100`, from playwright.config.ts. Port 3100 must be free; the run fails rather than reuse a server.
- TEST USER: two seeded email/password accounts, E2E Alice and E2E Bob (e2e/support/users.ts), recreated by e2e/global-setup.ts in the database `DATABASE_URL` in .env.local points to (the Neon `dev` branch locally). Verified, no 2FA, no OAuth accounts. Tests sign in through `/api/auth/sign-in/email` with `page.request`, which sets the cookie without navigating the page.
- DRIFT: Better Auth's rate limit is on under `next start` (3 sign-ins per 10 s per IP, stored in Postgres); `signIn()` waits out a 429. Sessions from earlier tests stay on Alice's account during a run, so tests select rows by content, not count.
- CONTRACTS:
  - `/dashboard`, initial load: heading "Documents" and the section cards in the shell; the user menu (streams after the session read) absent under the pause.
  - `/dashboard` → `/dashboard/account`, client navigation from the user menu's Account item: heading "Account settings" and the sessions list ("This device") under the pause, since the settings are a `use cache: private` read with a 5-minute stale time and so part of the prefetched App Shell.
  - `/verify-email`, `/delete-account`, `/reset-password`, initial load: the brand and the `[aria-busy="true"]` placeholder card in the shell; the real card, which reads `searchParams`, absent under the pause.
  - Not instant() contracts, but guarded in the same suite: a logout in another tab sends this tab to /login with nothing of the account left in the DOM (account-switch.spec.ts); signing out another device works and its session token never reaches the page (sessions.spec.ts).
- LOOP: edit → `pnpm test:e2e` (build, start, test, stop; about 1–2 minutes) → repeat. No step needs the user.
- LIVENESS: n/a; local build and start on every run.
- WALLS: `pg` prints an SSL-mode deprecation warning from the server and the seed step; harmless. Chromium for Playwright: `pnpm exec playwright install chromium` once per machine.
