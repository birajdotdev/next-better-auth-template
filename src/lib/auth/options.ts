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
  // nextCookies must stay the last plugin so server actions can set cookies.
  plugins: [nextCookies()],
} satisfies BetterAuthOptions;
