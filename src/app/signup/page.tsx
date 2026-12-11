import type { Metadata } from "next"

import { AuthTerms } from "@/components/auth-card"
import { Brand } from "@/components/brand"
import { SignupForm } from "@/components/signup-form"

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your Acme Inc. account.",
}

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Brand className="self-center" />
        <SignupForm />
        <AuthTerms />
      </div>
    </div>
  )
}
