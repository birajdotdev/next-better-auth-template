import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";

export const ACCOUNT_SETTINGS_TAG = "account-settings";

export type AccountSettingsData = {
  user: {
    name: string;
    email: string;
    image: string | null;
    emailVerified: boolean;
    /** ISO date string. */
    createdAt: string;
  };
  hasPassword: boolean;
  twoFactor: {
    enabled: boolean;
    /** Whether an authenticator app is set up and confirmed. */
    authenticator: boolean;
    /** Unused backup codes, or null with no authenticator app. */
    backupCodesLeft: number | null;
  };
  /** `id` is Better Auth's account id, which unlinkAccount takes. */
  accounts: { id: string; providerId: string }[];
  /** Most recently active first. */
  sessions: {
    id: string;
    token: string;
    userAgent: string | null;
    ipAddress: string | null;
    /** ISO date string. */
    lastActive: string;
  }[];
  currentSessionId: string;
};

/**
 * Everything the account settings show. It is the user's own data, so
 * 'use cache: private' keeps it out of server caches and in this user's
 * browser only. Its 5-minute stale time puts it in the route's App Shell, so
 * a link to the settings prefetches it and reopening them reuses it; keep it
 * at 5 minutes or more. Changes call refreshAccountSettings() to drop it.
 */
export async function getAccountSettings(): Promise<AccountSettingsData> {
  "use cache: private";
  cacheTag(ACCOUNT_SETTINGS_TAG);
  cacheLife({ stale: 300 });

  const requestHeaders = await headers();
  const [session, accounts, sessions] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    auth.api.listUserAccounts({ headers: requestHeaders }).catch(() => null),
    auth.api.listSessions({ headers: requestHeaders }).catch(() => null),
  ]);
  if (!session || !accounts || !sessions) redirect("/login");

  const { user } = session;
  const twoFactor = await getTwoFactorStatus(user.id, user.twoFactorEnabled);
  return {
    user: {
      name: user.name,
      email: user.email,
      image: user.image ?? null,
      emailVerified: user.emailVerified,
      createdAt: new Date(user.createdAt).toISOString(),
    },
    hasPassword: accounts.some(
      (account) => account.providerId === "credential"
    ),
    twoFactor,
    accounts: accounts.map(({ id, providerId }) => ({ id, providerId })),
    sessions: sessions
      .toSorted((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
      .map(({ id, token, userAgent, ipAddress, updatedAt }) => ({
        id,
        token,
        userAgent: userAgent ?? null,
        ipAddress: ipAddress ?? null,
        lastActive: new Date(updatedAt).toISOString(),
      })),
    currentSessionId: session.session.id,
  };
}

async function getTwoFactorStatus(
  userId: string,
  enabled: boolean | null | undefined
): Promise<AccountSettingsData["twoFactor"]> {
  const row = await db.query.twoFactor.findFirst({
    where: { userId },
    columns: { verified: true },
  });
  // A row that isn't verified is an authenticator setup left unfinished.
  const authenticator = !!row && row.verified !== false;
  if (!authenticator) {
    return { enabled: !!enabled, authenticator, backupCodesLeft: null };
  }

  // Server-only: the codes are decrypted here and only their count leaves.
  const { backupCodes } = await auth.api
    .viewBackupCodes({ body: { userId } })
    .catch(() => ({ backupCodes: null }));
  return {
    enabled: !!enabled,
    authenticator,
    backupCodesLeft: backupCodes?.length ?? null,
  };
}
