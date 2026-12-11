import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

// One section of the account settings: a scrolling body under the section's
// title, and an optional footer that stays put for the section's actions.

// Shared by each section and its loading state, so the heading doesn't move
// when the data arrives.
export const SECTION_COPY = {
  profile: {
    title: "Profile",
    description: "How you appear across the app.",
  },
  password: {
    title: "Password",
    description: "Change the password you use to sign in with your email.",
  },
  connections: {
    title: "Connected accounts",
    description: "Sign in faster with an account you already use.",
  },
  sessions: {
    title: "Sessions",
    description:
      "Devices where you're signed in. Sign out any you don't recognize, then change your password.",
  },
  danger: {
    title: "Delete account",
    description: "Actions here can't be undone.",
  },
} as const

export type SectionId = keyof typeof SECTION_COPY

export function SettingsPanelSkeleton({ section }: { section: SectionId }) {
  return (
    <SettingsPanelBody {...SECTION_COPY[section]} aria-busy="true">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-14 rounded-lg" />
        <Skeleton className="h-14 rounded-lg" />
      </div>
    </SettingsPanelBody>
  )
}

export function SettingsPanelBody({
  title,
  description,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  title: string
  description: React.ReactNode
}) {
  return (
    <div
      className={cn(
        // In the dialog a breadcrumb header sits above the body, so it needs
        // no top padding of its own there.
        "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-5 md:p-6 md:group-data-[layout=dialog]/account-settings:pt-0",
        className
      )}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-base leading-snug font-medium">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  )
}

export function SettingsPanelFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 border-t bg-muted/50 p-4 md:flex-row md:items-center md:justify-end md:px-6",
        className
      )}
      {...props}
    />
  )
}
