import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CircleCheckIcon, Link2OffIcon, LogInIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  AuthCard,
  AuthCardFooter,
  AuthCardHeader,
  AuthCardSkeleton,
  AuthFooterLink,
} from "@/components/auth-card";

export const metadata: Metadata = {
  title: "Delete account",
  description: "Confirm deleting your Acme Inc. account.",
};

export default function Page({ searchParams }: PageProps<"/delete-account">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Result searchParams={searchParams} />
    </Suspense>
  );
}

// The emailed link goes through /api/auth/delete-user/callback, which deletes
// the account and lands here with ?status=deleted. If it can't, the route
// handler in src/app/api/auth/[...all]/route.ts sends it here with ?error=:
// FAILED_TO_GET_USER_INFO when the browser isn't logged in, INVALID_TOKEN when
// the link expired, was used, or belongs to another account.
async function Result({
  searchParams,
}: Pick<PageProps<"/delete-account">, "searchParams">) {
  const { status, error } = await searchParams;

  if (status === "deleted") {
    return (
      <AuthCard>
        <AuthCardHeader
          icon={CircleCheckIcon}
          tone="success"
          title="Your account is deleted"
          description="Your account, its sign-in methods and everything in it are gone. Thanks for trying Acme Inc."
        />
        <CardContent className="flex flex-col">
          <Button size="lg" render={<Link href="/" />}>
            Back to home
          </Button>
        </CardContent>
        <AuthCardFooter>
          Changed your mind?{" "}
          <AuthFooterLink href="/signup">Create a new account</AuthFooterLink>
        </AuthCardFooter>
      </AuthCard>
    );
  }

  // The link is still good: it only works in a logged-in browser.
  if (error === "FAILED_TO_GET_USER_INFO") {
    return (
      <AuthCard>
        <AuthCardHeader
          icon={LogInIcon}
          title="Log in to delete your account"
          description="For your security, the link only works in a browser where you're logged in. Log in, then open the link in the email again. It works for 1 hour."
        />
        <CardContent className="flex flex-col">
          <Button size="lg" render={<Link href="/login" />}>
            Log in
          </Button>
        </CardContent>
      </AuthCard>
    );
  }

  if (error) {
    return (
      <AuthCard>
        <AuthCardHeader
          icon={Link2OffIcon}
          tone="destructive"
          title="This link isn't valid"
          description="Deletion links work once, expire after 1 hour, and only for the account that asked for them. Your account hasn't been deleted. Ask for a new link in your account settings."
        />
        <CardContent className="flex flex-col">
          {/* The proxy sends anyone who isn't logged in to /login first. */}
          <Button size="lg" render={<Link href="/dashboard/account#danger" />}>
            Go to account settings
          </Button>
        </CardContent>
      </AuthCard>
    );
  }

  redirect("/");
}
