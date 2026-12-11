import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

config({ path: [".env.local", ".env"], quiet: true });

// The app uses the pooled connection.
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Keep scale-to-zero disconnects from crashing the process.
pool.on("error", (err) => {
  console.error("Postgres pool error:", err.message);
});

export const db = drizzle(pool);
