"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";

import { ACCOUNT_SETTINGS_TAG } from "@/lib/account";
import { auth } from "@/lib/auth/server";
import { CURRENT_USER_TAG } from "@/lib/auth/session";

/**
 * Call after changing the account through Better Auth's client. Expires the
 * cached settings and the cached user in the sidebar, and re-renders the
 * current route with fresh data. That also clears prefetched routes from the
 * client cache, so an old copy can't come back on the next visit.
 */
export async function refreshAccountSettings() {
  // Checked fresh, not through the cached requireUser().
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return;

  updateTag(ACCOUNT_SETTINGS_TAG);
  updateTag(CURRENT_USER_TAG);
}
