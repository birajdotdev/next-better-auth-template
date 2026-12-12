/**
 * Config used only by the Better Auth CLI (`pnpm auth:generate`).
 *
 * The CLI can't load modules that import "server-only" (src/lib/db does), and
 * schema generation never connects to the database, so this file pairs the
 * shared options with a placeholder Drizzle instance instead of the real one.
 */
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth";

import { authOptions } from "./options";

export const auth = betterAuth({
  ...authOptions,
  database: drizzleAdapter({}, { provider: "pg" }),
});
