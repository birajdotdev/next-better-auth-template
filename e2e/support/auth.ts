import { expect, type APIRequestContext, type Page } from "@playwright/test";

import type { TestUser } from "./users";

/**
 * Signs in through Better Auth's API with the request context given. Called
 * with page.request, the session cookie lands in the page's browser context
 * without navigating the page, which instant() needs for an initial load.
 *
 * Better Auth allows 3 sign-ins per 10 seconds, so a 429 waits for as long
 * as it asks and tries again.
 */
export async function signIn(
  request: APIRequestContext,
  baseURL: string,
  user: TestUser
) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await request.post("/api/auth/sign-in/email", {
      data: { email: user.email, password: user.password },
      // Better Auth checks the origin of cookie-carrying requests.
      headers: { origin: baseURL },
    });
    if (response.status() !== 429) {
      expect(response.ok(), await response.text()).toBe(true);
      return response;
    }
    const seconds = Number(response.headers()["x-retry-after"] ?? 10);
    await new Promise((resolve) => setTimeout(resolve, (seconds + 1) * 1000));
  }
  throw new Error(`Sign-in for ${user.email} stayed rate-limited.`);
}

/** Signs the page's browser context in as the user. */
export async function logIn(page: Page, baseURL: string, user: TestUser) {
  await signIn(page.request, baseURL, user);
}

/** Opens the account page from the user menu in the sidebar. */
export async function openAccountFromUserMenu(page: Page, user: TestUser) {
  await page.getByRole("button", { name: new RegExp(user.name) }).click();
  await page.getByRole("menuitem", { name: "Account" }).click();
  await page.waitForURL((url) => url.pathname === "/dashboard/account");
}
