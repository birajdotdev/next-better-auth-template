import { expect, test } from "@playwright/test";

import { logIn } from "./support/auth";
import { alice } from "./support/users";

test("the home page offers the dashboard only while the session is live", async ({
  browser,
  page,
  baseURL,
}) => {
  // A second device, signed in as the same user.
  const device = await browser.newContext({ baseURL });
  const devicePage = await device.newPage();
  await logIn(devicePage, baseURL!, alice);

  const header = devicePage.getByRole("banner");
  await devicePage.goto("/");
  await expect(header.getByRole("link", { name: "Dashboard" })).toBeVisible();

  // Signed out from another device, as a password reset or "sign out other
  // devices" does. The device keeps its cookie, but the session is gone.
  await logIn(page, baseURL!, alice);
  const revoke = await page.request.post("/api/auth/revoke-other-sessions", {
    headers: { origin: baseURL! },
  });
  expect(revoke.ok(), await revoke.text()).toBe(true);
  const { cookies } = await device.storageState();
  expect(cookies.some((c) => c.name.endsWith("session_token"))).toBe(true);

  // The header first shows the signed-out buttons as the fallback while
  // the session is checked, so wait for the page to settle before looking.
  await devicePage.goto("/", { waitUntil: "networkidle" });
  await expect(header.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(header.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await device.close();
});
