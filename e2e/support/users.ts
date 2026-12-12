import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { Pool } from "pg";

export type TestUser = { name: string; email: string; password: string };

// Two accounts, so a test can switch people in one tab. Verified, with no
// 2FA. example.test never receives mail; nothing is sent to it anyway.
export const alice: TestUser = {
  name: "E2E Alice",
  email: "e2e-alice@example.test",
  password: "e2e-password-alice",
};

export const bob: TestUser = {
  name: "E2E Bob",
  email: "e2e-bob@example.test",
  password: "e2e-password-bob",
};

/**
 * Recreates the test accounts in the database the app uses (DATABASE_URL
 * from .env.local), so each run starts with one email/password sign-in
 * method and no sessions. Written straight to the database instead of
 * through sign-up, which would send a verification email.
 */
export async function seedUsers(users: TestUser[]) {
  config({ path: ".env.local", quiet: true });
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    for (const user of users) {
      // Cascades to the account's sessions, sign-in methods and 2FA.
      await pool.query(`delete from "user" where email = $1`, [user.email]);

      const userId = randomUUID();
      const now = new Date();
      await pool.query(
        `insert into "user" (id, name, email, email_verified, created_at, updated_at)
         values ($1, $2, $3, true, $4, $4)`,
        [userId, user.name, user.email, now]
      );
      await pool.query(
        `insert into account (id, account_id, provider_id, user_id, password, created_at, updated_at)
         values ($1, $2, 'credential', $2, $3, $4, $4)`,
        [randomUUID(), userId, await hashPassword(user.password), now]
      );
    }
  } finally {
    await pool.end();
  }
}
