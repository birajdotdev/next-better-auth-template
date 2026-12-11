import type { BetterAuthOptions } from "better-auth";
import { nextCookies } from "better-auth/next-js";

/**
 * Better Auth options shared by the runtime instance (server.ts) and the CLI
 * config (cli.ts). Everything except the database connection goes here,
 * so plugins that add tables are picked up by `pnpm auth:generate`.
 */
export const authOptions = {
  emailAndPassword: {
    enabled: true,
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
