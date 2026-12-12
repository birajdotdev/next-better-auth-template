import { twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // The login form handles the 2FA step itself (see two-factor-form.tsx), so
  // the plugin isn't given a page to redirect to.
  plugins: [twoFactorClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
