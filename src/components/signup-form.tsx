"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { revalidateLogic, useForm } from "@tanstack/react-form"
import { z } from "zod"

import { signUp } from "@/lib/auth/client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/password-input"
import { SocialAuthButtons } from "@/components/social-auth-buttons"
import { Spinner } from "./ui/spinner"

const MIN_PASSWORD_LENGTH = 8

const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  email: z.email("Enter a valid email address."),
  password: z
    .string()
    .min(
      MIN_PASSWORD_LENGTH,
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
    ),
  acceptTerms: z
    .boolean()
    .refine((value) => value, "Accept the terms to create an account."),
})

const STRENGTH_LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"]
const STRENGTH_COLORS = [
  "bg-muted",
  "bg-destructive",
  "bg-amber-500",
  "bg-primary/60",
  "bg-primary",
]

// A rough guide for the user; the schema only enforces the minimum length.
function passwordStrength(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) return 0
  let score = 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return score
}

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { name: "", email: "", password: "", acceptTerms: false },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: signupSchema },
    onSubmit: async ({ value }) => {
      setServerError(null)

      // Email verification is off, so sign-up also signs the user in.
      const { error } = await signUp.email({
        name: value.name.trim(),
        email: value.email,
        password: value.password,
      })

      if (error) {
        setServerError(error.message ?? "Could not create your account.")
        return
      }

      router.push("/dashboard")
      router.refresh()
    },
  })

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Get started in under a minute.
        </p>
      </div>

      <SocialAuthButtons />

      <FieldSeparator className="uppercase tracking-wide">
        Or sign up with email
      </FieldSeparator>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup className="gap-5">
          <form.Field name="name">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    placeholder="Jane Doe"
                    autoComplete="name"
                    className="h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
          <form.Field name="email">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="email"
                    autoComplete="email"
                    placeholder="m@example.com"
                    className="h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
          <form.Field name="password">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              const strength = passwordStrength(field.state.value)
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                  <PasswordInput
                    id={field.name}
                    name={field.name}
                    autoComplete="new-password"
                    placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                    className="h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                    aria-describedby={`${field.name}-strength`}
                  />
                  <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={cn(
                          "h-1 rounded-full transition-colors",
                          step <= strength
                            ? STRENGTH_COLORS[strength]
                            : "bg-muted"
                        )}
                      />
                    ))}
                  </div>
                  {isInvalid ? (
                    <FieldError errors={field.state.meta.errors} />
                  ) : (
                    <FieldDescription
                      id={`${field.name}-strength`}
                      aria-live="polite"
                    >
                      {field.state.value
                        ? `${STRENGTH_LABELS[strength]} password`
                        : "Use 8+ characters with a mix of letters, numbers and symbols."}
                    </FieldDescription>
                  )}
                </Field>
              )
            }}
          </form.Field>
          <form.Field name="acceptTerms">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <Field orientation="horizontal">
                    <Checkbox
                      id={field.name}
                      name={field.name}
                      checked={field.state.value}
                      onCheckedChange={(checked) =>
                        field.handleChange(!!checked)
                      }
                      aria-invalid={isInvalid}
                    />
                    <FieldLabel htmlFor={field.name} className="font-normal">
                      <span>
                        I agree to the{" "}
                        <a href="#" className="underline underline-offset-4">
                          Terms of Service
                        </a>{" "}
                        and{" "}
                        <a href="#" className="underline underline-offset-4">
                          Privacy Policy
                        </a>
                        .
                      </span>
                    </FieldLabel>
                  </Field>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>

          {serverError && <FieldError>{serverError}</FieldError>}

          <Field>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? <Spinner /> : "Create account"}
                </Button>
              )}
            </form.Subscribe>
            <FieldDescription className="text-center">
              Already have an account? <Link href="/login">Log in</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
