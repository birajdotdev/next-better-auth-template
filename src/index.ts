import { sql } from "drizzle-orm";
import { db, pool } from "./db";
import { demoUsers } from "./schema";

// Wrapped in main() instead of top-level await so it runs in this CommonJS project.
async function main() {
  try {
    await db.insert(demoUsers).values({ name: "Ada" });

    const rows = await db.select().from(demoUsers);
    console.log("demo_users:", rows);

    const result = await db.execute(sql`SELECT version()`);
    console.log("Postgres version:", result.rows[0].version);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
