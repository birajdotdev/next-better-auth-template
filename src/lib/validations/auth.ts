import { z } from "zod";

// Better Auth's default limits. Change these together with `emailAndPassword`
// in lib/auth/options.ts.
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

// `abort` stops at the "required" message, so an empty field never also
// reports a format or length problem.
function required(message: string) {
  return z.string().min(1, { error: message, abort: true });
}

const email = z
  .string()
  .trim()
  .min(1, { error: "Email is required.", abort: true })
  .check(z.email("Enter a valid email address."));

export const loginSchema = z.object({
  email,
  // No length rules on login: they would only block existing passwords.
  password: required("Password is required."),
  rememberMe: z.boolean(),
});

// For any password being set: sign-up and password reset.
const newPassword = required("Password is required.")
  .min(
    MIN_PASSWORD_LENGTH,
    `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  )
  .max(
    MAX_PASSWORD_LENGTH,
    `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`
  );

const name = z.string().trim().min(1, "Full name is required.");

export const signupSchema = z.object({
  name,
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ password: newPassword });

export const profileSchema = z.object({ name });

export const changePasswordSchema = z.object({
  // Like login: an existing password shouldn't fail today's length rules.
  currentPassword: required("Current password is required."),
  newPassword,
  revokeOtherSessions: z.boolean(),
});
