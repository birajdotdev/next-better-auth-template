import { instant } from "@next/playwright";
import { expect, test } from "@playwright/test";

import { logIn } from "./support/auth";
import { alice } from "./support/users";

// What each route shows before any request-time content arrives. Inside
// instant(), Next.js holds that content back; each test checks the shell is
// there, that the request-time part is not (which also proves the pause
// worked), and that it streams in once released.

test.describe("dashboard", () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await logIn(page, baseURL!, alice);
  });

  test("initial load paints the layout before the session", async ({
    page,
    baseURL,
  }) => {
    const userMenu = page.getByRole("button", { name: /E2E Alice/ });

    await instant(
      page,
      async () => {
        await page.goto("/dashboard");
        await expect(
          page.getByRole("heading", { level: 1, name: "Documents" })
        ).toBeVisible();
        await expect(page.getByText("Total Revenue")).toBeVisible();
        await expect(userMenu).toHaveCount(0);
      },
      { baseURL }
    );

    await expect(userMenu).toBeVisible();
  });

  test("opening Account shows the settings, data included, at once", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /E2E Alice/ }).click();
    const account = page.getByRole("menuitem", { name: "Account" });
    await expect(account).toBeVisible();

    await instant(page, async () => {
      await account.click();
      await page.waitForURL((url) => url.pathname === "/dashboard/account");
      await expect(
        page.getByRole("heading", { level: 2, name: "Account settings" })
      ).toBeVisible();
      // The settings come from a 'use cache: private' read with a 5-minute
      // stale time, so they are part of the prefetched page: the sessions
      // list is there before anything streams.
      await expect(page.getByText("This device")).toBeVisible();
    });
  });
});

// Pages reached from emailed links read the URL, so their card streams in.
// The frame and a card-shaped placeholder show first.
const linkPages = [
  {
    url: "/verify-email?error=INVALID_TOKEN",
    heading: "This link isn't valid",
  },
  {
    url: "/delete-account?error=INVALID_TOKEN",
    heading: "This link isn't valid",
  },
  {
    url: "/reset-password?token=e2e-not-a-real-token",
    heading: "Choose a new password",
  },
];

for (const { url, heading } of linkPages) {
  test(`${url.split("?")[0]} paints a placeholder card first`, async ({
    page,
    baseURL,
  }) => {
    const card = page.getByRole("heading", { level: 1, name: heading });

    await instant(
      page,
      async () => {
        await page.goto(url);
        await expect(
          page.getByRole("link", { name: "Acme Inc." })
        ).toBeVisible();
        await expect(page.locator('[aria-busy="true"]')).toBeVisible();
        await expect(card).toHaveCount(0);
      },
      { baseURL }
    );

    await expect(card).toBeVisible();
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  });
}
