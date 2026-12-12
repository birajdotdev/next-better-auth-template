import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionCookie } from "better-auth/cookies";

import { auth } from "./server";

export const CURRENT_USER_TAG = "current-user";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

/**
 * Data Access Layer: the real session check for pages. proxy.ts only looks
 * for the cookie, so every protected page must call this. It reads request
 * headers, so call it from inside a <Suspense> boundary.
 *
 * 'use cache: private' keeps the result in this user's browser only, never
 * in a server cache. It is also what lets Better Auth read the clock to check
 * the session's expiry while a session-aware prefetch renders the route;
 * outside a cache scope that read is a "Blocking Route" error.
 *
 * A cached result can be up to 5 minutes old in the browser, so Server
 * Actions and Route Handlers check the session themselves with
 * auth.api.getSession() instead of calling this.
 *
 * Keep `stale` at 5 minutes or more: below that the result drops out of the
 * route's prefetched App Shell, and below 30 seconds out of prefetching.
 */
export async function requireUser(): Promise<CurrentUser> {
  "use cache: private";
  cacheTag(CURRENT_USER_TAG);
  cacheLife({ stale: 300 });

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const { id, name, email, image } = session.user;
  return { id, name, email, image: image ?? null };
}

/**
 * Whether this request has a live session, for pages that only change what
 * they offer, such as the home page's Dashboard button. A cookie alone isn't
 * enough: it stays in the browser after its session ends elsewhere, through
 * a password reset or "sign out other devices". Requests with no cookie skip
 * the database. disableRefresh keeps this read-only, since a page can't
 * write the refreshed cookie. Reads request headers, so call it from inside
 * a <Suspense> boundary.
 */
export async function hasValidSession(): Promise<boolean> {
  const requestHeaders = await headers();
  if (getSessionCookie(requestHeaders) === null) return false;

  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableRefresh: true },
  });
  return session !== null;
}
