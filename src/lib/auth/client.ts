import { twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // The login form handles the 2FA step itself (see two-factor-form.tsx), so
  // the plugin isn't given a page to redirect to.
  plugins: [twoFactorClient()],
  fetchOptions: {
    onError: ({ response }) => redirectIfSignedOut(response),
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;

/**
 * Opens the dashboard after logging in, with a full page load rather than
 * router.push. With cacheComponents, Next.js keeps visited pages hidden in
 * the tab, state and all, and keeps prefetched pages with the previous
 * session's data for up to 5 minutes. A tab doesn't always pass through a
 * full load between two people: an expired session sends it to /login with
 * a client-side redirect. Loading the dashboard afresh drops all of it, and
 * replacing the entry keeps Back from returning to the finished login form.
 */
export function openDashboard() {
  window.location.replace("/dashboard");
}

/**
 * A dashboard tab can outlive its session: the user logged out in another
 * tab, or signed this device out from another one. Its next request then
 * fails with 401, so send the user to log in instead of showing the error.
 * A 401 can also mean a wrong password, so check that the session is
 * really gone first.
 */
async function redirectIfSignedOut(response: Response) {
  if (response.status !== 401) return;
  if (!window.location.pathname.startsWith("/dashboard")) return;

  // Plain fetch, so a failure here can't come back through this handler.
  const session = await fetch("/api/auth/get-session", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : undefined))
    .catch(() => undefined);
  // null means signed out; undefined means the check itself failed.
  if (session === null) window.location.replace("/login");
}
