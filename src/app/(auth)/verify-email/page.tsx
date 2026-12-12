import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, Link2OffIcon, ShieldCheckIcon } from "lucide-react";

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
  title: "Verify email",
  description: "Verify the email address for your Acme Inc. account.",
};

export default function Page({ searchParams }: PageProps<"/verify-email">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Result searchParams={searchParams} />
    </Suspense>
  );
}

// The emailed link goes through /api/auth/verify-email, which verifies the
// email, signs the user in and lands here. If the link is bad it lands here
// with ?error=TOKEN_EXPIRED, INVALID_TOKEN, USER_NOT_FOUND or INVALID_USER.
async function Result({
  searchParams,
}: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { error } = await searchParams;

  if (error) {
    return (
      <AuthCard>
        <AuthCardHeader
          icon={Link2OffIcon}
          tone="destructive"
          title={
            error === "TOKEN_EXPIRED"
              ? "This link has expired"
              : "This link isn't valid"
          }
          description="Verification links work once and expire after 1 hour. Log in and we'll email you a new one."
        />
        <CardContent className="flex flex-col">
          <Button size="lg" render={<Link href="/login" />}>
            Log in to get a new link
          </Button>
        </CardContent>
        <AuthCardFooter>
          Don&apos;t have an account?{" "}
          <AuthFooterLink href="/signup">Sign up</AuthFooterLink>
        </AuthCardFooter>
      </AuthCard>
    );
  }

  // Verifying signs the user in. Anyone who isn't is sent to /login by the
  // proxy when they continue to the dashboard.
  return (
    <AuthCard>
      <AuthCardHeader
        icon={ShieldCheckIcon}
        tone="success"
        title="Email verified"
        description="Thanks for confirming your email. Your account is ready to use."
      />
      <CardContent className="flex flex-col">
        <Button size="lg" render={<Link href="/dashboard" />}>
          Continue to dashboard
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </Button>
      </CardContent>
    </AuthCard>
  );
}
