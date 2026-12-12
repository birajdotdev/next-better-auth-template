"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { isAPIError } from "better-auth/api";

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

/**
 * Signs out one of the user's other devices, by session id. Better Auth
 * revokes a session by its token, which is a credential for that device, so
 * the token is looked up here and never sent to the browser.
 */
export async function signOutDevice(
  sessionId: string
): Promise<{ error: { message?: string } | null }> {
  const requestHeaders = await headers();
  try {
    const sessions = await auth.api.listSessions({ headers: requestHeaders });
    const target = sessions.find((session) => session.id === sessionId);
    // Already gone, for example signed out from that device meanwhile.
    if (target) {
      await auth.api.revokeSession({
        body: { token: target.token },
        headers: requestHeaders,
      });
    }
  } catch (error) {
    return {
      error: { message: isAPIError(error) ? error.message : undefined },
    };
  }

  updateTag(ACCOUNT_SETTINGS_TAG);
  return { error: null };
}
