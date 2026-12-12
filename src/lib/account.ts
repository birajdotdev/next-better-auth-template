import "server-only";

import { cacheTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/server";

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
 * browser only. The default profile's 5-minute stale time puts it in the
 * route's App Shell, so a link to the settings prefetches it and reopening
 * them reuses it. Changes call refreshAccountSettings() to drop it.
 */
export async function getAccountSettings(): Promise<AccountSettingsData> {
  "use cache: private";
  cacheTag(ACCOUNT_SETTINGS_TAG);

  const requestHeaders = await headers();
  const [session, accounts, sessions] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    auth.api.listUserAccounts({ headers: requestHeaders }).catch(() => null),
    auth.api.listSessions({ headers: requestHeaders }).catch(() => null),
  ]);
  if (!session || !accounts || !sessions) redirect("/login");

  const { user } = session;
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
