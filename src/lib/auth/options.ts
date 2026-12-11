import type { BetterAuthOptions } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";

import { sendEmail } from "@/lib/email";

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
        text: `Hi ${user.name},\n\nUse this link to choose a new password. It expires in 1 hour.\n\n${url}\n\nIf you didn't ask to reset your password, you can ignore this email.`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Use this link to choose a new password. It expires in 1 hour.</p><p><a href="${url}">Reset your password</a></p><p>If you didn't ask to reset your password, you can ignore this email.</p>`,
      });
    },
    // Someone who reset their password may have done it because the account
    // was compromised, so sign out every device.
    revokeSessionsOnPasswordReset: true,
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

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
