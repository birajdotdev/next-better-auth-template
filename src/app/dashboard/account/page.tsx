import type { Metadata } from "next"

import { getAccountSettings } from "@/lib/account"
import { AccountSettings } from "@/components/account/account-settings"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your profile, sign-in methods and devices.",
}

// In-app links to this URL open the settings in a dialog instead (see
// app/dashboard/@modal/(.)account). This page is what a full page load shows:
// a refresh, a shared link, or coming back from connecting Google or GitHub.
export default function AccountPage() {
  return (
    <>
      <SiteHeader title="Account" />
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Account settings
          </h2>
          <p className="text-muted-foreground">
            Manage your profile, how you sign in, and your devices.
          </p>
        </div>
        <div className="flex h-[min(38rem,calc(100svh-12rem))] min-h-[28rem] overflow-hidden rounded-xl bg-card text-sm text-card-foreground ring-1 ring-foreground/10">
          <AccountSettings variant="page" data={getAccountSettings()} />
        </div>
      </div>
    </>
  )
}
