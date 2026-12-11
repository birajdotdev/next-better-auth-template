import { getAccountSettings } from "@/lib/account"
import { AccountDialog } from "@/components/account/account-dialog"
import { AccountSettings } from "@/components/account/account-settings"

// Intercepts in-app navigation to /dashboard/account and shows the settings
// in a dialog over the current page. A full page load of that URL skips this
// and renders app/dashboard/account/page.tsx.
//
// The data is started here and read below Suspense boundaries inside
// <AccountSettings>, so the dialog's frame is part of the static shell. The
// data is a private cache with a 5-minute stale time, so it is also part of
// this user's App Shell: the "Account" link prefetches it, and the dialog
// opens complete.
export default function AccountModal() {
  return (
    <AccountDialog>
      <AccountSettings variant="dialog" data={getAccountSettings()} />
    </AccountDialog>
  )
}
