import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ArrowRightIcon, Link2OffIcon, ShieldCheckIcon } from "lucide-react"

import { AuthCard, AuthCardFooter, AuthCardHeader } from "@/components/auth-card"
import { Brand } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Verify email",
  description: "Verify the email address for your Acme Inc. account.",
}

export default function Page({ searchParams }: PageProps<"/verify-email">) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Brand className="self-center" />
        <Suspense>
          <Result searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  )
}

// The emailed link goes through /api/auth/verify-email, which verifies the
// email, signs the user in and lands here. If the link is bad it lands here
// with ?error=TOKEN_EXPIRED, INVALID_TOKEN, USER_NOT_FOUND or INVALID_USER.
async function Result({
  searchParams,
}: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { error } = await searchParams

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
          <Link
            href="/signup"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign up
          </Link>
        </AuthCardFooter>
      </AuthCard>
    )
  }

  // The proxy sends anyone who isn't signed in on to /login.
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
  )
}
