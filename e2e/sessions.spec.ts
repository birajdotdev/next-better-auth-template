import { expect, request, test } from "@playwright/test";

import { logIn, signIn } from "./support/auth";
import { alice } from "./support/users";

test("signing out another device works without its token in the page", async ({
  page,
  baseURL,
}) => {
  // A second device: its own sign-in, with its own session cookie.
  const device = await request.newContext({
    baseURL,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });
  await signIn(device, baseURL!, alice);
  const { cookies } = await device.storageState();
  const sessionCookie = cookies.find((c) => c.name.endsWith("session_token"));
  expect(sessionCookie).toBeDefined();
  // The cookie is "<token>.<signature>", URL-encoded.
  const deviceToken = decodeURIComponent(sessionCookie!.value).split(".")[0]!;

  await logIn(page, baseURL!, alice);
  await page.goto("/dashboard/account#sessions");

  const otherDevice = page
    .locator('#sessions [data-slot="item"]')
    .filter({ hasText: "Safari on iOS" });
  await expect(otherDevice).toBeVisible();
  // The page, and the settings data it was sent, never carry the token.
  expect(await page.content()).not.toContain(deviceToken);

  await otherDevice.getByRole("button", { name: "Sign out" }).click();
  await expect(
    page
      .getByRole("region", { name: "Notifications" })
      .getByText("Device signed out.")
  ).toBeVisible();
  await expect(otherDevice).toHaveCount(0);

  // The device's session is gone on the server too.
  const check = await device.get("/api/auth/get-session");
  expect(await check.json()).toBeNull();
  await device.dispose();
});
