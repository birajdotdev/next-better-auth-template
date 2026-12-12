import { expect, test } from "@playwright/test";

import { logIn, openAccountFromUserMenu } from "./support/auth";
import { alice, bob } from "./support/users";

// With Cache Components, Next.js keeps visited pages hidden in the tab and
// keeps prefetched pages with the session's data for up to 5 minutes. A tab
// whose user logged out elsewhere must not carry on from them, and the next
// person to log in on it must find nothing of the last account.
test("logging out in another tab clears this one for the next person", async ({
  page,
  context,
  baseURL,
}) => {
  await logIn(page, baseURL!, alice);
  await page.goto("/dashboard");
  await openAccountFromUserMenu(page, alice);
  await expect(page.getByText("This device")).toBeVisible();

  // Alice logs out in a second tab.
  const otherTab = await context.newPage();
  await otherTab.goto("/dashboard");
  await otherTab.getByRole("button", { name: /E2E Alice/ }).click();
  await otherTab.getByRole("menuitem", { name: "Log out" }).click();
  await otherTab.waitForURL((url) => url.pathname === "/login");
  await otherTab.close();

  // This tab starts over at /login, with nothing of hers left in it.
  await page.waitForURL((url) => url.pathname === "/login");
  expect(await page.content()).not.toContain(alice.email);

  // Bob logs in on the same tab.
  await page.getByRole("textbox", { name: "Email" }).fill(bob.email);
  await page.getByRole("textbox", { name: "Password" }).fill(bob.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((url) => url.pathname === "/dashboard");

  await openAccountFromUserMenu(page, bob);
  await expect(page.getByText("This device")).toBeVisible();
  await expect(page.locator("body")).toContainText(bob.email);
  expect(await page.content()).not.toContain(alice.email);
});
