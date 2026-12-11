"use client"

import { Suspense, use, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  LinkIcon,
  LockIcon,
  MonitorSmartphoneIcon,
  Trash2Icon,
  UserRoundIcon,
  XIcon,
} from "lucide-react"

import type { AccountSettingsData } from "@/lib/account"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn, initials } from "@/lib/utils"
import { ConnectedAccountsSection } from "@/components/account/connected-accounts-section"
import {
  DeleteAccountRow,
  DeleteAccountSection,
} from "@/components/account/delete-account-section"
import { PasswordSection } from "@/components/account/password-section"
import { ProfileSection } from "@/components/account/profile-section"
import { SessionsSection } from "@/components/account/sessions-section"
import {
  SettingsPanelSkeleton,
  type SectionId,
} from "@/components/account/settings-panel"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

const SECTIONS = [
  { id: "profile", label: "Profile", short: "Profile", Icon: UserRoundIcon },
  { id: "password", label: "Password", short: "Password", Icon: LockIcon },
  {
    id: "connections",
    label: "Connected accounts",
    short: "Accounts",
    Icon: LinkIcon,
  },
  {
    id: "sessions",
    label: "Sessions",
    short: "Sessions",
    Icon: MonitorSmartphoneIcon,
  },
  { id: "danger", label: "Delete account", short: "Delete", Icon: Trash2Icon },
] as const

// Phones get a segmented row with no room for a fifth tab, so deleting the
// account moves to the bottom of Profile there.
const MOBILE_SECTIONS = SECTIONS.filter(({ id }) => id !== "danger")

// Restyles the tabs as the sidebar's menu buttons.
const SIDEBAR_TAB =
  "h-8 flex-none justify-start gap-2 px-2 font-normal text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[selected]:bg-sidebar-accent data-[selected]:font-medium data-[selected]:text-sidebar-accent-foreground group-data-[variant=default]/tabs-list:data-[selected]:shadow-none group-data-[variant=default]/tabs-list:data-active:shadow-none dark:text-sidebar-foreground dark:hover:text-sidebar-accent-foreground dark:data-[selected]:border-transparent dark:data-[selected]:bg-sidebar-accent dark:data-[selected]:text-sidebar-accent-foreground"

const DESTRUCTIVE_TAB =
  "mt-4 text-destructive hover:bg-destructive/10 hover:text-destructive data-[selected]:bg-destructive/10 data-[selected]:text-destructive dark:text-destructive dark:hover:text-destructive dark:data-[selected]:bg-destructive/20 dark:data-[selected]:text-destructive"

export type AccountSettingsVariant = "dialog" | "page"

// The frame, the menu and each section's heading need no data, so they show
// at once. Only what reads `data` waits, each part behind its own skeleton.
// When `data` comes from a prefetch, nothing waits at all.
export function AccountSettings({
  variant,
  data,
}: {
  variant: AccountSettingsVariant
  data: Promise<AccountSettingsData>
}) {
  const isMobile = useIsMobile()
  const [section, setSection] = useState<SectionId>("profile")
  const active = isMobile && section === "danger" ? "profile" : section
  const activeLabel = SECTIONS.find(({ id }) => id === active)?.label

  return (
    <Tabs
      value={active}
      onValueChange={(value) => setSection(value as SectionId)}
      orientation={isMobile ? "horizontal" : "vertical"}
      data-layout={variant}
      className="group/account-settings min-h-0 flex-1 gap-0 data-vertical:flex-row"
    >
      {variant === "page" && (
        <Suspense>
          <SectionFromUrl onSection={setSection} />
        </Suspense>
      )}

      {isMobile ? (
        <TabsList
          aria-label="Account sections"
          className="mx-4 mt-4 flex w-auto shrink-0 group-data-horizontal/tabs:h-9"
        >
          {MOBILE_SECTIONS.map(({ id, short }) => (
            <TabsTrigger key={id} value={id}>
              {short}
            </TabsTrigger>
          ))}
        </TabsList>
      ) : (
        <div className="flex w-56 shrink-0 flex-col border-r bg-sidebar p-2 text-sidebar-foreground">
          <div
            id="account-sections-label"
            className="flex h-8 shrink-0 items-center px-2 text-xs font-medium text-sidebar-foreground/70"
          >
            Account
          </div>
          <TabsList
            aria-labelledby="account-sections-label"
            className="w-full items-stretch gap-0.5 rounded-none bg-transparent p-0"
          >
            {SECTIONS.map(({ id, label, Icon }) => (
              <TabsTrigger
                key={id}
                value={id}
                className={cn(SIDEBAR_TAB, id === "danger" && DESTRUCTIVE_TAB)}
              >
                <Icon aria-hidden="true" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <Suspense fallback={<UserSummarySkeleton />}>
            <UserSummary data={data} />
          </Suspense>
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {variant === "dialog" && !isMobile && (
          <header className="flex h-14 shrink-0 items-center gap-2 px-6">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>Account</BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{activeLabel}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <DialogClose
              render={
                <Button variant="ghost" size="icon-sm" className="-mr-2 ml-auto" />
              }
            >
              <XIcon />
              <span className="sr-only">Close</span>
            </DialogClose>
          </header>
        )}

        {/* Hidden panels stay mounted, so a half-filled form survives a
            look at another section. */}
        <Panel section="profile">
          <Resolved data={data}>
            {({ user, accounts, sessions }) => (
              <ProfileSection
                name={user.name}
                email={user.email}
                image={user.image}
                emailVerified={user.emailVerified}
                createdAt={user.createdAt}
                signInMethods={accounts.length}
                activeSessions={sessions.length}
              >
                {isMobile && (
                  <>
                    <Separator />
                    <DeleteAccountRow />
                  </>
                )}
              </ProfileSection>
            )}
          </Resolved>
        </Panel>
        <Panel section="password">
          <Resolved data={data}>
            {({ hasPassword, user }) => (
              <PasswordSection hasPassword={hasPassword} email={user.email} />
            )}
          </Resolved>
        </Panel>
        <Panel section="connections">
          <Resolved data={data}>
            {({ accounts }) => <ConnectedAccountsSection accounts={accounts} />}
          </Resolved>
        </Panel>
        <Panel section="sessions">
          <Resolved data={data}>
            {({ sessions, currentSessionId }) => (
              <SessionsSection
                sessions={sessions}
                currentSessionId={currentSessionId}
              />
            )}
          </Resolved>
        </Panel>
        {!isMobile && (
          <Panel section="danger">
            <DeleteAccountSection />
          </Panel>
        )}
      </div>
    </Tabs>
  )
}

function Panel({
  section,
  children,
}: {
  section: SectionId
  children: React.ReactNode
}) {
  return (
    <TabsContent value={section} keepMounted className="flex min-h-0 flex-col">
      <Suspense fallback={<SettingsPanelSkeleton section={section} />}>
        {children}
      </Suspense>
    </TabsContent>
  )
}

// Suspends until the settings arrive, then renders with them.
function Resolved({
  data,
  children,
}: {
  data: Promise<AccountSettingsData>
  children: (data: AccountSettingsData) => React.ReactNode
}) {
  return children(use(data))
}

// The page opens on the section in ?section=. Linking Google or GitHub comes
// back with ?section=connections, or with ?error= when it fails, so the user
// sees how it went. Read after the first render, so the page's shell can be
// prerendered without the URL.
function SectionFromUrl({
  onSection,
}: {
  onSection: (section: SectionId) => void
}) {
  const params = useSearchParams()
  const requested = params.has("error") ? "connections" : params.get("section")
  const section = SECTIONS.find(({ id }) => id === requested)?.id

  useEffect(() => {
    if (section) onSection(section)
  }, [section, onSection])

  return null
}

function UserSummary({ data }: { data: Promise<AccountSettingsData> }) {
  const { user } = use(data)
  return (
    <div className="mt-auto flex items-center gap-2 p-2 text-left text-sm">
      <Avatar className="size-8">
        {user.image && <AvatarImage src={user.image} alt="" />}
        <AvatarFallback>{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
    </div>
  )
}

function UserSummarySkeleton() {
  return (
    <div className="mt-auto flex items-center gap-2 p-2">
      <Skeleton className="size-8 rounded-full" />
      <div className="grid flex-1 gap-1.5">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  )
}
