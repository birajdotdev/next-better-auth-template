import { createElement } from "react";
import { after } from "next/server";
import DeleteAccountEmail from "@/emails/delete-account";
import ExistingAccountEmail from "@/emails/existing-account";
import ResetPasswordEmail from "@/emails/reset-password";
import TwoFactorCodeEmail from "@/emails/two-factor-code";
import VerifyEmail from "@/emails/verify-email";
import type { BetterAuthOptions } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";

import { allowedHosts, appProtocol, appUrl, originFor } from "@/lib/app-url";
import { sendEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site";

import { TWO_FACTOR } from "./two-factor";

/**
 * Better Auth options shared by the runtime instance (server.ts) and the CLI
 * config (cli.ts). Everything except the database connection goes here,
 * so plugins that add tables are picked up by `pnpm auth:generate`.
 */
export const authOptions = {
  // The base URL comes from each request's host, checked against
  // allowedHosts, so production and preview deployments each get links and
  // trusted origins of their own. The fallback covers calls with no request,
  // such as the CLI. See src/lib/app-url.ts.
  baseURL: {
    allowedHosts,
    protocol: appProtocol,
    fallback: appUrl,
  },
  emailAndPassword: {
    enabled: true,
    // The link goes to /api/auth/reset-password/<token>, which checks the
    // token and sends the user on to /reset-password. Tokens last an hour.
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: `Reset your ${siteConfig.name} password`,
        react: createElement(ResetPasswordEmail, { name: user.name, url }),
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
    onExistingUserSignUp: async ({ user }, request) => {
      // The account was never verified, so its owner most likely signed up,
      // missed the email and is trying again: send a fresh link instead.
      if (!user.emailVerified) {
        // Imported here because server.ts imports this file, and the CLI
        // can't load server.ts.
        const { auth } = await import("./server");
        // Pass the request's headers so the link uses the host the user
        // signed up on.
        await auth.api.sendVerificationEmail({
          body: { email: user.email },
          headers: request?.headers,
        });
        return;
      }

      const origin = originFor(request);
      await sendEmail({
        to: user.email,
        subject: `You already have an account with ${siteConfig.name}`,
        react: createElement(ExistingAccountEmail, {
          name: user.name,
          email: user.email,
          loginUrl: `${origin}/login`,
          resetUrl: `${origin}/forgot-password`,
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
        subject: `Verify your email for ${siteConfig.name}`,
        react: createElement(VerifyEmail, {
          name: user.name,
          url: url.toString(),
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
          subject: `Confirm deleting your ${siteConfig.name} account`,
          react: createElement(DeleteAccountEmail, { name: user.name, url }),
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
  // <app URL>/api/auth/callback/<provider>, for each host it's used on.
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
  plugins: [
    // Two-factor authentication for email/password sign-in. Once it's on, a
    // correct password returns { twoFactorRedirect, twoFactorMethods }
    // instead of a session, and the session is created only after a code is
    // verified. Google and GitHub sign-ins skip it: those providers run
    // their own second step.
    twoFactor({
      // The account's name in authenticator apps.
      issuer: siteConfig.name,
      // Email codes: offered at sign-in to everyone with 2FA on, so they
      // also work as a fallback for an authenticator app left at home.
      otpOptions: {
        sendOTP: async ({ user, otp }) => {
          await sendEmail({
            to: user.email,
            subject: `${otp} is your ${siteConfig.name} sign-in code`,
            react: createElement(TwoFactorCodeEmail, {
              name: user.name,
              code: otp,
            }),
          });
        },
        period: TWO_FACTOR.otpMinutes,
        // Only a hash is kept, so a database leak doesn't expose live codes.
        storeOTP: "hashed",
      },
      backupCodeOptions: {
        amount: TWO_FACTOR.backupCodeCount,
      },
      // "Trust this device" skips the code on this browser for this long.
      trustDeviceMaxAge: TWO_FACTOR.trustDeviceDays * 24 * 60 * 60,
    }),
    // nextCookies must stay the last plugin so server actions can set cookies.
    nextCookies(),
  ],
} satisfies BetterAuthOptions;
