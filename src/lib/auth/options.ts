import { after } from "next/server";
import type { BetterAuthOptions } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { linkEmail, sendEmail } from "@/lib/email";

/**
 * Better Auth options shared by the runtime instance (server.ts) and the CLI
 * config (cli.ts). Everything except the database connection goes here,
 * so plugins that add tables are picked up by `pnpm auth:generate`.
 */
export const authOptions = {
  emailAndPassword: {
    enabled: true,
    // The link goes to /api/auth/reset-password/<token>, which checks the
    // token and sends the user on to /reset-password. Tokens last an hour.
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        ...linkEmail({
          name: user.name,
          intro:
            "Use this link to choose a new password. It expires in 1 hour.",
          link: { label: "Reset your password", url },
          outro:
            "If you didn't ask to reset your password, you can ignore this email.",
        }),
      });
    },
    // Someone who reset their password may have done it because the account
    // was compromised, so sign out every device.
    revokeSessionsOnPasswordReset: true,
    // Email/password accounts can't log in until the address is verified.
    // This also makes sign-up answer the same way for a taken email, so the
    // form can't be used to find out who has an account.
    requireEmailVerification: true,
    // ...and instead the owner of that email hears about the attempt.
    onExistingUserSignUp: async ({ user }) => {
      // The account was never verified, so its owner most likely signed up,
      // missed the email and is trying again: send a fresh link instead.
      if (!user.emailVerified) {
        // Imported here because server.ts imports this file, and the CLI
        // can't load server.ts.
        const { auth } = await import("./server");
        await auth.api.sendVerificationEmail({ body: { email: user.email } });
        return;
      }

      await sendEmail({
        to: user.email,
        subject: "You already have an account",
        ...linkEmail({
          name: user.name,
          intro:
            "Someone tried to create an account with this email address, but you already have one. Log in instead, or reset your password if you've forgotten it.",
          link: {
            label: "Log in",
            url: `${process.env.BETTER_AUTH_URL}/login`,
          },
          outro: "If this wasn't you, you can ignore this email.",
        }),
      });
    },
  },
  emailVerification: {
    // The link goes to /api/auth/verify-email, which marks the email verified
    // and redirects to its callbackURL, with ?error=<code> if the link is
    // invalid or expired. Every link lands on /verify-email, set here rather
    // than by the forms: on sign-in, Better Auth also sends the user to the
    // callbackURL after a successful login.
    sendVerificationEmail: async ({ user, url: verifyURL }) => {
      const url = new URL(verifyURL);
      url.searchParams.set("callbackURL", "/verify-email");
      await sendEmail({
        to: user.email,
        subject: "Verify your email address",
        ...linkEmail({
          name: user.name,
          intro:
            "Confirm this is your email address to finish setting up your account. The link expires in 1 hour.",
          link: { label: "Verify your email", url: url.toString() },
          outro: "If you didn't create an account, you can ignore this email.",
        }),
      });
    },
    sendOnSignUp: true,
    // An unverified login attempt sends a fresh link, so an expired one is
    // never a dead end.
    sendOnSignIn: true,
    // Following the link signs the user in.
    autoSignInAfterVerification: true,
  },
  user: {
    deleteUser: {
      enabled: true,
      // Deleting needs a click on an emailed link, which works for accounts
      // with no password too. The link only works in a browser where the
      // user is signed in, and then sends them to the deleteUser callbackURL.
      sendDeleteAccountVerification: async ({ user, url }) => {
        await sendEmail({
          to: user.email,
          subject: "Confirm deleting your account",
          ...linkEmail({
            name: user.name,
            intro:
              "Use this link to permanently delete your account and everything in it. This can't be undone. The link expires in 1 hour.",
            link: { label: "Delete my account", url },
            outro:
              "If you didn't ask to delete your account, ignore this email and consider changing your password.",
          }),
        });
      },
      deleteTokenExpiresIn: 60 * 60,
    },
  },
  advanced: {
    // Send emails after the response, so the reset request takes the same
    // time whether or not the account exists. Better Auth logs any failure.
    backgroundTasks: {
      handler: (promise) => after(promise),
    },
  },
  // Each provider's OAuth app needs the callback URL
  // <BETTER_AUTH_URL>/api/auth/callback/<provider>.
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      // Let people with several Google accounts choose one.
      prompt: "select_account",
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  // On by default in production only. The default in-memory store keeps a
  // separate count per serverless instance, so store counts in Postgres.
  rateLimit: {
    storage: "database",
  },
  // Where OAuth failures land when the request's own error URL is unknown,
  // such as an expired state.
  onAPIError: {
    errorURL: "/login",
  },
  // nextCookies must stay the last plugin so server actions can set cookies.
  plugins: [nextCookies()],
} satisfies BetterAuthOptions;
