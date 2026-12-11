import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { CircleCheckIcon, LinkIcon } from "lucide-react"

import { Brand } from "@/components/brand"
import { Button } from "@/components/ui/button"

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
      <Message
        icon={<LinkIcon className="size-5" aria-hidden="true" />}
        title={
          error === "TOKEN_EXPIRED"
            ? "This link has expired"
            : "This link isn't valid"
        }
        description="Verification links expire after 1 hour. Log in and we'll email you a new one."
        action={
          <Button size="lg" render={<Link href="/login" />}>
            Log in
          </Button>
        }
      />
    )
  }

  // The proxy sends anyone who isn't signed in on to /login.
  return (
    <Message
      icon={<CircleCheckIcon className="size-5" aria-hidden="true" />}
      title="Email verified"
      description="Thanks for confirming your email. Your account is ready."
      action={
        <Button size="lg" render={<Link href="/dashboard" />}>
          Continue to dashboard
        </Button>
      }
    />
  )
}

function Message({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-muted">
          {icon}
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground" role="status">
          {description}
        </p>
      </div>
      {action}
    </div>
  )
}
