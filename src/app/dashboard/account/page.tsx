import type { Metadata } from "next"
import { Suspense } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { AccountOverview } from "@/components/account/account-overview"
import { AccountSectionNav } from "@/components/account/account-section-nav"
import { ConnectedAccountsCard } from "@/components/account/connected-accounts-card"
import { DeleteAccountCard } from "@/components/account/delete-account-card"
import { PasswordCard } from "@/components/account/password-card"
import { ProfileCard } from "@/components/account/profile-card"
import { SessionsCard } from "@/components/account/sessions-card"
import { SiteHeader } from "@/components/site-header"
import { Skeleton } from "@/components/ui/skeleton"
import { auth } from "@/lib/auth/server"

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your profile, sign-in methods and devices.",
}

export default function AccountPage() {
  return (
    <>
      <SiteHeader title="Account" />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 lg:px-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Account settings
          </h2>
          <p className="text-muted-foreground">
            Manage your profile, how you sign in, and where you&apos;re signed
            in.
          </p>
        </div>
        <Suspense fallback={<AccountSettingsSkeleton />}>
          <AccountSettings />
        </Suspense>
      </div>
    </>
  )
}

// Every change on this page ends with router.refresh(), which renders this
// again with fresh data.
async function AccountSettings() {
  const requestHeaders = await headers()
  const [session, accounts, sessions] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    auth.api.listUserAccounts({ headers: requestHeaders }).catch(() => null),
    auth.api.listSessions({ headers: requestHeaders }).catch(() => null),
  ])
  if (!session || !accounts || !sessions) redirect("/login")

  const { user } = session
  const hasPassword = accounts.some(
    (account) => account.providerId === "credential"
  )

  return (
    <>
      <AccountOverview
        name={user.name}
        email={user.email}
        image={user.image}
        emailVerified={user.emailVerified}
        createdAt={new Date(user.createdAt)}
        signInMethods={accounts.length}
        activeSessions={sessions.length}
      />
      <SettingsLayout>
        <section id="profile" className="scroll-mt-6">
          <ProfileCard name={user.name} email={user.email} image={user.image} />
        </section>
        <section id="password" className="scroll-mt-6">
          <PasswordCard hasPassword={hasPassword} email={user.email} />
        </section>
        <section id="connections" className="scroll-mt-6">
          <ConnectedAccountsCard
            accounts={accounts.map(({ id, providerId }) => ({
              id,
              providerId,
            }))}
          />
        </section>
        <section id="sessions" className="scroll-mt-6">
          <SessionsCard
            currentSessionId={session.session.id}
            sessions={sessions
              .toSorted(
                (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)
              )
              .map(({ id, token, userAgent, ipAddress, updatedAt }) => ({
                id,
                token,
                userAgent: userAgent ?? null,
                ipAddress: ipAddress ?? null,
                lastActive: new Date(updatedAt).toISOString(),
              }))}
          />
        </section>
        <section id="danger" className="scroll-mt-6">
          <DeleteAccountCard />
        </section>
      </SettingsLayout>
    </>
  )
}

// Section menu beside the cards on large screens, a scrolling row above them
// on small ones.
function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
      <AccountSectionNav className="-mx-1 lg:sticky lg:top-6 lg:mx-0 lg:w-48 lg:shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
    </div>
  )
}

function AccountSettingsSkeleton() {
  return (
    <>
      <Skeleton className="h-28 rounded-xl" />
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <div className="flex gap-1 lg:w-48 lg:flex-col">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-9 w-28 rounded-md lg:w-full" />
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-6">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    </>
  )
}
