import type { Metadata } from "next"
import { Suspense } from "react"

import { Brand } from "@/components/brand"
import { ResetPasswordForm } from "@/components/reset-password-form"

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for your Acme Inc. account.",
  // The URL carries a reset token: keep it out of the Referer header.
  referrer: "no-referrer",
}

export default function Page({ searchParams }: PageProps<"/reset-password">) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Brand className="self-center" />
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  )
}

// The emailed link goes through /api/auth/reset-password/<token>, which checks
// the token and lands here with ?token=<token>, or ?error=INVALID_TOKEN.
async function Form({
  searchParams,
}: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token, error } = await searchParams
  const validToken = typeof token === "string" && !error ? token : null
  return <ResetPasswordForm key={validToken} token={validToken} />
}
