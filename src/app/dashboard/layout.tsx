import { Suspense } from "react"

import { AppSidebar } from "@/components/app-sidebar"
import { NavUser, NavUserSkeleton } from "@/components/nav-user"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { requireUser } from "@/lib/auth/session"

// The sidebar is static, so it is prerendered into the shell and shows at
// once. Only <CurrentUser> waits for the session.
export default function DashboardLayout({
  children,
  modal,
}: LayoutProps<"/dashboard">) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar
        variant="inset"
        footer={
          <Suspense fallback={<NavUserSkeleton />}>
            <CurrentUser />
          </Suspense>
        }
      />
      <SidebarInset>{children}</SidebarInset>
      {/* The account settings dialog, when open. See @modal/(.)account. */}
      {modal}
    </SidebarProvider>
  )
}

// Reads the session; redirects to /login if it is missing or invalid.
async function CurrentUser() {
  const user = await requireUser()
  return <NavUser user={user} />
}
