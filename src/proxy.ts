import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { auth } from "@/lib/auth/server";

const AUTH_PAGES = ["/login", "/signup"];

export async function proxy(request: NextRequest) {
  const hasSessionCookie = getSessionCookie(request) !== null;

  if (AUTH_PAGES.includes(request.nextUrl.pathname)) {
    // Send signed-in visitors to the dashboard before the form renders.
    // Visitors with no cookie are signed out, so they skip the database.
    if (!hasSessionCookie) return NextResponse.next();

    // Validate the cookie instead of trusting it: a stale one would otherwise
    // bounce between /login and /dashboard forever. disableRefresh keeps this
    // read-only, since the proxy can't write the refreshed cookie.
    const session = await auth.api.getSession({
      headers: request.headers,
      query: { disableRefresh: true },
    });
    return session
      ? NextResponse.redirect(new URL("/dashboard", request.url))
      : NextResponse.next();
  }

  // Protected pages: an optimistic check that doesn't validate the cookie.
  // requireUser() in src/lib/auth/session.ts does that on the page itself.
  if (!hasSessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
