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
