"use client"

import { useState } from "react"
import Link from "next/link"
import { revalidateLogic, useForm } from "@tanstack/react-form"

import { signUp } from "@/lib/auth/client"
import { MIN_PASSWORD_LENGTH, signupSchema } from "@/lib/validations/auth"
import { cn } from "@/lib/utils"
import {
  CheckEmail,
  ResendVerificationButton,
  verifyEmailCallbackURL,
} from "@/components/check-email"
import { FormAlert } from "@/components/form-alert"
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

const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"]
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
  const [serverError, setServerError] = useState<string | null>(null)
  // The address the verification link went to, once sign-up succeeds.
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { name: "", email: "", password: "", acceptTerms: false },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: signupSchema },
    // Move to the first field that needs fixing once its error has rendered.
    onSubmitInvalid: () => {
      // An error from an earlier attempt no longer applies.
      setServerError(null)
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      const email = value.email.trim()

      // Sign-up doesn't sign the user in: following the emailed link does.
      // A taken email gets the same response, so this can't reveal who has
      // an account; Better Auth emails that address's owner instead.
      const { error } = await signUp
        .email({
          name: value.name.trim(),
          email,
          password: value.password,
          callbackURL: verifyEmailCallbackURL(),
        })
        // A network failure throws instead of returning an error.
        .catch(() => ({ error: { message: undefined } }))

      if (error) {
        setServerError(error.message ?? "Could not create your account.")
        return
      }

      setSentTo(email)
    },
  })

  if (sentTo) {
    return (
      <CheckEmail
        className={className}
        actions={
          <>
            <ResendVerificationButton email={sentTo} />
            <Button variant="ghost" size="lg" render={<Link href="/login" />}>
              Back to log in
            </Button>
          </>
        }
        {...props}
      >
        We&apos;ve sent a link to{" "}
        <span className="font-medium text-foreground">{sentTo}</span>. Follow
        it to verify your email and finish creating your account.
      </CheckEmail>
    )
  }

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
          {serverError && <FormAlert message={serverError} />}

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
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                    aria-describedby={
                      isInvalid ? `${field.name}-error` : undefined
                    }
                  />
                  {isInvalid && (
                    <FieldError
                      id={`${field.name}-error`}
                      errors={field.state.meta.errors}
                    />
                  )}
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
                    placeholder="Enter your email address"
                    className="h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                    aria-describedby={
                      isInvalid ? `${field.name}-error` : undefined
                    }
                  />
                  {isInvalid && (
                    <FieldError
                      id={`${field.name}-error`}
                      errors={field.state.meta.errors}
                    />
                  )}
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
                    placeholder="Create a password"
                    className="h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                    aria-describedby={
                      isInvalid
                        ? `${field.name}-error`
                        : `${field.name}-strength`
                    }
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
                    <FieldError
                      id={`${field.name}-error`}
                      errors={field.state.meta.errors}
                    />
                  ) : (
                    <FieldDescription
                      id={`${field.name}-strength`}
                      aria-live="polite"
                    >
                      {strength === 0
                        ? `Must be at least ${MIN_PASSWORD_LENGTH} characters.`
                        : `${STRENGTH_LABELS[strength]} password`}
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
                      aria-describedby={
                        isInvalid ? `${field.name}-error` : undefined
                      }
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
                  {isInvalid && (
                    <FieldError
                      id={`${field.name}-error`}
                      errors={field.state.meta.errors}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>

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
