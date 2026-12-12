import type { Metadata } from "next";

import { getAccountSettings } from "@/lib/account";
import { Separator } from "@/components/ui/separator";
import { AccountSettings } from "@/components/account/account-settings";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your profile, sign-in methods and devices.",
};

export default function AccountPage() {
  return (
    <>
      <SiteHeader title="Account" />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Account settings
          </h2>
          <p className="text-muted-foreground">
            Manage your profile, how you sign in, and your devices.
          </p>
        </div>
        <Separator />
        <AccountSettings data={getAccountSettings()} />
      </div>
    </>
  );
}
