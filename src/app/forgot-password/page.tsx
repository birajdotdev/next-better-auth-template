import type { Metadata } from "next"

import { Brand } from "@/components/brand"
import { ForgotPasswordForm } from "@/components/forgot-password-form"

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link to reset your Acme Inc. password.",
}

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Brand className="self-center" />
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
