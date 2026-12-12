/**
 * Two-factor settings shared by the server config (options.ts), the emails
 * and the screens that describe them, so the copy always matches.
 */
export const TWO_FACTOR = {
  /** How long an emailed sign-in code works. */
  otpMinutes: 5,
  /** How long "Trust this device" skips the second step. */
  trustDeviceDays: 30,
  /** How many backup codes each set has. */
  backupCodeCount: 10,
} as const;
