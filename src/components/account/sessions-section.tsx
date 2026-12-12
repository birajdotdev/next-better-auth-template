"use client";

import { useState } from "react";
import { MonitorIcon, SmartphoneIcon } from "lucide-react";

import { authClient } from "@/lib/auth/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  SECTION_COPY,
  SettingsPanelBody,
  SettingsPanelFooter,
} from "@/components/account/settings-panel";
import {
  refreshAccountSettings,
  signOutDevice,
} from "@/app/dashboard/account/actions";

export type DeviceSession = {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  /** ISO date string. */
  lastActive: string;
};

export function SessionsSection({
  sessions,
  currentSessionId,
}: {
  sessions: DeviceSession[];
  currentSessionId: string;
}) {
  // A session id, or "others" for the sign-out-everywhere-else button.
  const [pending, setPending] = useState<string | null>(null);
  const otherCount = sessions.filter((s) => s.id !== currentSessionId).length;

  async function run(
    key: string,
    action: () => Promise<{ error: { message?: string } | null }>,
    success: string,
    { refresh = true }: { refresh?: boolean } = {}
  ) {
    setPending(key);
    const { error } = await action().catch(() => ({
      error: { message: undefined },
    }));
    setPending(null);
    if (error) {
      toast.error(error.message ?? "Could not sign out the device.");
      return;
    }
    toast.success(success);
    if (refresh) await refreshAccountSettings();
  }

  return (
    <>
      <SettingsPanelBody {...SECTION_COPY.sessions}>
        <ItemGroup className="gap-3">
          {sessions.map((session) => {
            const isCurrent = session.id === currentSessionId;
            const device = describeDevice(session.userAgent);
            return (
              <Item key={session.id} variant="outline" className="gap-3.5">
                <ItemMedia
                  variant="icon"
                  className="size-8 rounded-md border bg-background"
                >
                  {device.mobile ? <SmartphoneIcon /> : <MonitorIcon />}
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    {device.label}
                    {isCurrent && (
                      <Badge variant="secondary">This device</Badge>
                    )}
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
                          () => signOutDevice(session.id),
                          "Device signed out.",
                          // The action refreshes the settings itself.
                          { refresh: false }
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
            );
          })}
        </ItemGroup>
      </SettingsPanelBody>
      {otherCount > 0 && (
        <SettingsPanelFooter>
          <Button
            variant="outline"
            className="max-md:h-9"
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
            Sign out all other devices
          </Button>
        </SettingsPanelFooter>
      )}
    </>
  );
}

// Enough to tell devices apart, not a full user-agent parser.
function describeDevice(userAgent: string | null) {
  if (!userAgent) return { label: "Unknown device", mobile: false };

  const browser = [
    [/Edg\//, "Edge"],
    [/OPR\/|Opera/, "Opera"],
    [/Firefox\//, "Firefox"],
    [/Chrome\//, "Chrome"],
    [/Safari\//, "Safari"],
  ] as const;
  const os = [
    [/iPhone|iPad/, "iOS"],
    [/Android/, "Android"],
    [/Mac OS X|Macintosh/, "macOS"],
    [/Windows/, "Windows"],
    [/CrOS/, "ChromeOS"],
    [/Linux/, "Linux"],
  ] as const;

  const browserName = browser.find(([pattern]) => pattern.test(userAgent))?.[1];
  const osName = os.find(([pattern]) => pattern.test(userAgent))?.[1];
  const label =
    browserName && osName
      ? `${browserName} on ${osName}`
      : (browserName ?? osName ?? "Unknown device");

  return { label, mobile: /Mobi|Android|iPhone|iPad/.test(userAgent) };
}

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function formatRelative(iso: string) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const units = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ] as const;
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relativeTime.format(Math.round(seconds / size), unit);
    }
  }
  return "just now";
}
