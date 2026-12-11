import type { Metadata } from "next"

import { AuthTerms } from "@/components/auth-card"
import { Brand } from "@/components/brand"
import { LoginForm } from "@/components/login-form"

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Acme Inc. account.",
}

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Brand className="self-center" />
        <LoginForm />
        <AuthTerms />
      </div>
    </div>
  )
}
