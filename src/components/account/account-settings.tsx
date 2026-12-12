"use client";

import { Suspense, use, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  LinkIcon,
  LockIcon,
  MonitorSmartphoneIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react";

import type { AccountSettingsData } from "@/lib/account";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConnectedAccountsSection } from "@/components/account/connected-accounts-section";
import { DeleteAccountSection } from "@/components/account/delete-account-section";
import { PasswordSection } from "@/components/account/password-section";
import { ProfileSection } from "@/components/account/profile-section";
import { SessionsSection } from "@/components/account/sessions-section";
import {
  SettingsPanelSkeleton,
  type SectionId,
} from "@/components/account/settings-panel";
import { TwoFactorSection } from "@/components/account/two-factor-section";

const SECTIONS = [
  { id: "profile", label: "Profile", Icon: UserRoundIcon },
  { id: "password", label: "Password", Icon: LockIcon },
  { id: "two-factor", label: "Two-factor", Icon: ShieldCheckIcon },
  { id: "connections", label: "Connected accounts", Icon: LinkIcon },
  { id: "sessions", label: "Sessions", Icon: MonitorSmartphoneIcon },
  { id: "danger", label: "Delete account", Icon: Trash2Icon },
] as const;

// Every section is a card on one page, with a menu that jumps to each. The
// cards and their headings need no data, so they are in the static shell;
// only what reads `data` waits, each part behind its own skeleton.
export function AccountSettings({
  data,
}: {
  data: Promise<AccountSettingsData>;
}) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
      <Suspense>
        <ScrollToSectionFromUrl />
      </Suspense>

      <nav
        aria-label="Account sections"
        className="-mx-1 flex shrink-0 gap-1 overflow-x-auto px-1 lg:sticky lg:top-6 lg:mx-0 lg:w-48 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0"
      >
        {SECTIONS.map(({ id, label, Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "justify-start gap-2 font-normal text-muted-foreground hover:text-foreground",
              id === "danger" &&
                "text-destructive hover:bg-destructive/10 hover:text-destructive lg:mt-4"
            )}
          >
            <Icon aria-hidden="true" />
            {label}
          </a>
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <Section id="profile">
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
              />
            )}
          </Resolved>
        </Section>
        <Section id="password">
          <Resolved data={data}>
            {({ hasPassword, user }) => (
              <PasswordSection hasPassword={hasPassword} email={user.email} />
            )}
          </Resolved>
        </Section>
        <Section id="two-factor">
          <Resolved data={data}>
            {({ hasPassword, user, twoFactor }) => (
              <TwoFactorSection
                hasPassword={hasPassword}
                email={user.email}
                status={twoFactor}
              />
            )}
          </Resolved>
        </Section>
        <Section id="connections">
          <Resolved data={data}>
            {({ accounts }) => <ConnectedAccountsSection accounts={accounts} />}
          </Resolved>
        </Section>
        <Section id="sessions">
          <Resolved data={data}>
            {({ sessions, currentSessionId }) => (
              <SessionsSection
                sessions={sessions}
                currentSessionId={currentSessionId}
              />
            )}
          </Resolved>
        </Section>
        <Section id="danger" className="ring-destructive/30">
          <DeleteAccountSection />
        </Section>
      </div>
    </div>
  );
}

function Section({
  id,
  className,
  children,
}: {
  id: SectionId;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      id={id}
      className={cn(
        "scroll-mt-6 gap-0 py-0 [--card-spacing:--spacing(6)]",
        className
      )}
    >
      <Suspense fallback={<SettingsPanelSkeleton section={id} />}>
        {children}
      </Suspense>
    </Card>
  );
}

// Suspends until the settings arrive, then renders with them.
function Resolved({
  data,
  children,
}: {
  data: Promise<AccountSettingsData>;
  children: (data: AccountSettingsData) => React.ReactNode;
}) {
  return children(use(data));
}

// Linking Google or GitHub comes back with ?section=connections, or with
// ?error= when it fails, so scroll to that card for the user to see how it
// went. Read after the first render, so the page's shell can be prerendered
// without the URL.
function ScrollToSectionFromUrl() {
  const params = useSearchParams();
  const requested = params.has("error") ? "connections" : params.get("section");
  const section = SECTIONS.find(({ id }) => id === requested)?.id;

  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView();
  }, [section]);

  return null;
}
