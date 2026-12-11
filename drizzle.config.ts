import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Drizzle Kit only reads .env on its own; load .env.local first, then .env.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    // Migrations use the direct (unpooled) connection.
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
});
