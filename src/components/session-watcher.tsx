"use client";

import { useEffect, useRef } from "react";

import { useSession } from "@/lib/auth/client";

/**
 * Reloads the tab when its session ends or changes elsewhere: a logout or
 * login in another tab (Better Auth tells the other tabs), or a session that
 * expired or was signed out from another device (checked again when the tab
 * regains focus).
 *
 * Without it the tab carries on from what Next.js keeps in it: with
 * cacheComponents, visited pages stay hidden in the tab and prefetched pages
 * keep the session's data for up to 5 minutes, so following links after a
 * logout still showed the dashboard, name and email included, with no
 * request to the server. A full page load drops all of it; dashboard pages
 * go to /login, which they would redirect to anyway.
 */
export function SessionWatcher() {
  const { data, isPending, error } = useSession();
  const userId = data?.user.id ?? null;
  // The last known user, or undefined before the first answer.
  const previous = useRef<string | null>(undefined);

  useEffect(() => {
    // A failed check says nothing about the session.
    if (isPending || error) return;
    const before = previous.current;
    previous.current = userId;
    // Only a signed-in tab that changed: logging in from a signed-out page
    // navigates on its own.
    if (!before || before === userId) return;

    // Only pages that show the session. The auth pages don't, and reloading
    // one could undo its result, such as a finished password reset.
    const { pathname } = window.location;
    if (pathname.startsWith("/dashboard")) {
      if (userId) window.location.reload();
      else window.location.replace("/login");
    } else if (pathname === "/") {
      window.location.reload();
    }
  }, [userId, isPending, error]);

  return null;
}
