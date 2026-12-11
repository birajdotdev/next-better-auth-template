"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MonitorIcon, SmartphoneIcon } from "lucide-react"

import { authClient } from "@/lib/auth/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

type DeviceSession = {
  id: string
  token: string
  userAgent: string | null
  ipAddress: string | null
  /** ISO date string. */
  lastActive: string
}

export function SessionsCard({
  sessions,
  currentSessionId,
}: {
  sessions: DeviceSession[]
  currentSessionId: string
}) {
  const router = useRouter()
  // A session id, or "others" for the sign-out-everywhere-else button.
  const [pending, setPending] = useState<string | null>(null)
  const otherCount = sessions.filter((s) => s.id !== currentSessionId).length

  async function run(
    key: string,
    action: () => Promise<{ error: { message?: string } | null }>,
    success: string
  ) {
    setPending(key)
    const { error } = await action().catch(() => ({
      error: { message: undefined },
    }))
    setPending(null)
    if (error) {
      toast.error(error.message ?? "Could not sign out the device.")
      return
    }
    toast.success(success)
    router.refresh()
  }

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="font-semibold">Active sessions</CardTitle>
        <CardDescription>
          Devices where you&apos;re signed in. Sign out any you don&apos;t
          recognize, then change your password.
        </CardDescription>
        {otherCount > 0 && (
          <CardAction>
            <Button
              variant="outline"
              size="sm"
              disabled={pending !== null}
              onClick={() =>
                run(
                  "others",
                  () => authClient.revokeOtherSessions(),
                  "Signed out of all other devices."
                )
              }
            >
              {pending === "others" && <Spinner data-icon="inline-start" />}
              Sign out all others
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-0 overflow-hidden rounded-lg border">
          {sessions.map((session) => {
            const isCurrent = session.id === currentSessionId
            const device = describeDevice(session.userAgent)
            return (
              <Item
                key={session.id}
                variant={isCurrent ? "muted" : "default"}
                className="gap-4 rounded-none border-0 border-b border-border px-4 py-3.5 last:border-b-0"
              >
                <ItemMedia
                  variant="icon"
                  className="size-9 rounded-md border bg-background"
                >
                  {device.mobile ? <SmartphoneIcon /> : <MonitorIcon />}
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    {device.label}
                    {isCurrent && <Badge>This device</Badge>}
                  </ItemTitle>
                  <ItemDescription suppressHydrationWarning>
                    {[
                      session.ipAddress,
                      isCurrent
                        ? "Active now"
                        : `Last active ${formatRelative(session.lastActive)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </ItemDescription>
                </ItemContent>
                {!isCurrent && (
                  <ItemActions>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={pending !== null}
                      onClick={() =>
                        run(
                          session.id,
                          () =>
                            authClient.revokeSession({ token: session.token }),
                          "Device signed out."
                        )
                      }
                    >
                      {pending === session.id && (
                        <Spinner data-icon="inline-start" />
                      )}
                      Sign out
                    </Button>
                  </ItemActions>
                )}
              </Item>
            )
          })}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

// Enough to tell devices apart, not a full user-agent parser.
function describeDevice(userAgent: string | null) {
  if (!userAgent) return { label: "Unknown device", mobile: false }

  const browser =
    [
      [/Edg\//, "Edge"],
      [/OPR\/|Opera/, "Opera"],
      [/Firefox\//, "Firefox"],
      [/Chrome\//, "Chrome"],
      [/Safari\//, "Safari"],
    ] as const
  const os = [
    [/iPhone|iPad/, "iOS"],
    [/Android/, "Android"],
    [/Mac OS X|Macintosh/, "macOS"],
    [/Windows/, "Windows"],
    [/CrOS/, "ChromeOS"],
    [/Linux/, "Linux"],
  ] as const

  const browserName = browser.find(([pattern]) => pattern.test(userAgent))?.[1]
  const osName = os.find(([pattern]) => pattern.test(userAgent))?.[1]
  const label =
    browserName && osName
      ? `${browserName} on ${osName}`
      : (browserName ?? osName ?? "Unknown device")

  return { label, mobile: /Mobi|Android|iPhone|iPad/.test(userAgent) }
}

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

function formatRelative(iso: string) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000
  const units = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ] as const
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relativeTime.format(Math.round(seconds / size), unit)
    }
  }
  return "just now"
}
