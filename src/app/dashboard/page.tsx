import type { Metadata } from "next"
import { Suspense } from "react"

import { AppSidebar } from "@/components/app-sidebar"
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { DataTable } from "@/components/data-table"
import { NavUser, NavUserSkeleton } from "@/components/nav-user"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { requireUser } from "@/lib/auth/session"

import data from "./data.json"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Acme Inc. dashboard.",
}

// Everything here except the user menu is static, so it is prerendered into
// the shell and shows at once. Only <CurrentUser> waits for the session.
export default function Page() {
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
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards />
              <div className="px-4 lg:px-6">
                <ChartAreaInteractive />
              </div>
              <DataTable data={data} />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

// Reads the session; redirects to /login if it is missing or invalid.
async function CurrentUser() {
  const user = await requireUser()
  return <NavUser user={user} />
}
