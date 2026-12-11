"use client"

import { useState } from "react"
import Link from "next/link"
import { revalidateLogic, useForm } from "@tanstack/react-form"
import { CircleCheckIcon, LinkIcon } from "lucide-react"

import { authClient } from "@/lib/auth/client"
import { MIN_PASSWORD_LENGTH, resetPasswordSchema } from "@/lib/validations/auth"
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
import { PasswordInput } from "@/components/password-input"
import { Spinner } from "@/components/ui/spinner"

type Status = "editing" | "done" | "invalid-link"

/**
 * Sets a new password with the token from the emailed link. Pass no token when
 * the link was already found to be invalid or expired.
 */
export function ResetPasswordForm({
  token,
  className,
  ...props
}: React.ComponentProps<"div"> & { token: string | null }) {
  const [status, setStatus] = useState<Status>(
    token ? "editing" : "invalid-link"
  )
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { password: "" },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: resetPasswordSchema },
    onSubmitInvalid: () => {
      setServerError(null)
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
    },
    onSubmit: async ({ value }) => {
      if (!token) return
      setServerError(null)

      const { error } = await authClient
        .resetPassword({ newPassword: value.password, token })
        // A network failure throws instead of returning an error.
        .catch(() => ({ error: { code: undefined, message: undefined } }))

      if (error) {
        // The link expired or was already used while the page was open.
        if (error.code === "INVALID_TOKEN") {
          setStatus("invalid-link")
          return
        }
        setServerError(
          error.message ?? "Could not reset your password. Please try again."
        )
        return
      }

      setStatus("done")
    },
  })

  if (status === "invalid-link") {
    return (
      <StatusMessage
        className={className}
        icon={<LinkIcon className="size-5" aria-hidden="true" />}
        title="This link has expired"
        description="Reset links work once and expire after 1 hour. Request a new one to choose a password."
        action={
          <Button size="lg" render={<Link href="/forgot-password" />}>
            Request a new link
          </Button>
        }
        {...props}
      />
    )
  }

  if (status === "done") {
    return (
      <StatusMessage
        className={className}
        icon={<CircleCheckIcon className="size-5" aria-hidden="true" />}
        title="Password updated"
        description="You've been signed out on all devices. Log in with your new password."
        action={
          <Button size="lg" render={<Link href="/login" />}>
            Log in
          </Button>
        }
        {...props}
      />
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Choose a new password
        </h1>
        <p className="text-sm text-muted-foreground">
          You&apos;ll be signed out on all devices once it&apos;s changed.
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

          <form.Field name="password">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>New password</FieldLabel>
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
                    aria-describedby={`${field.name}-${isInvalid ? "error" : "hint"}`}
                  />
                  {isInvalid ? (
                    <FieldError
                      id={`${field.name}-error`}
                      errors={field.state.meta.errors}
                    />
                  ) : (
                    <FieldDescription id={`${field.name}-hint`}>
                      Must be at least {MIN_PASSWORD_LENGTH} characters.
                    </FieldDescription>
                  )}
                </Field>
              )
            }}
          </form.Field>

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? <Spinner /> : "Update password"}
              </Button>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>
    </div>
  )
}

function StatusMessage({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  icon: React.ReactNode
  title: string
  description: string
  action: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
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
