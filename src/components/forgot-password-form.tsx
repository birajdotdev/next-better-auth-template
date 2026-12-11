"use client"

import { useState } from "react"
import Link from "next/link"
import { revalidateLogic, useForm } from "@tanstack/react-form"
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react"

import { authClient } from "@/lib/auth/client"
import { forgotPasswordSchema } from "@/lib/validations/auth"
import { cn } from "@/lib/utils"

import { FormAlert } from "@/components/form-alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [serverError, setServerError] = useState<string | null>(null)
  // The address a link was sent to, once the request succeeds.
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: "" },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: forgotPasswordSchema },
    onSubmitInvalid: () => {
      setServerError(null)
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      const email = value.email.trim()

      // The response is the same whether or not the account exists, so this
      // page can't be used to find out who has one.
      const { error } = await authClient
        .requestPasswordReset({
          email,
          redirectTo: `${window.location.origin}/reset-password`,
        })
        // A network failure throws instead of returning an error.
        .catch(() => ({ error: { status: 0, message: undefined } }))

      if (error) {
        setServerError(
          error.status === 429
            ? "Too many requests. Wait a minute, then try again."
            : (error.message ?? "Could not send the email. Please try again.")
        )
        return
      }

      setSentTo(email)
    },
  })

  if (sentTo) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted">
            <MailCheckIcon className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">
            Check your email
          </h1>
          <p className="text-sm text-muted-foreground" role="status">
            If an account exists for{" "}
            <span className="font-medium text-foreground">{sentTo}</span>,
            we&apos;ve sent a link to reset your password. It expires in 1
            hour.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Button size="lg" render={<Link href="/login" />}>
            Back to log in
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              form.reset()
              setSentTo(null)
            }}
          >
            Use a different email
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Forgot your password?
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your email and we&apos;ll send you a link to choose a new one.
        </p>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup className="gap-5">
          {serverError && <FormAlert message={serverError} />}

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

          <Field>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? <Spinner /> : "Send reset link"}
                </Button>
              )}
            </form.Subscribe>
            <FieldDescription className="text-center">
              <Link href="/login" className="inline-flex items-center gap-1">
                <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                Back to log in
              </Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
