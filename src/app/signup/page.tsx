import { AuthBrand } from "@/components/auth-brand"
import { SignupForm } from "@/components/signup-form"

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <AuthBrand className="self-center" />
        <SignupForm />
      </div>
    </div>
  )
}
