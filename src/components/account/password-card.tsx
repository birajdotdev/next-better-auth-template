"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { revalidateLogic, useForm } from "@tanstack/react-form"
import { MailCheckIcon } from "lucide-react"

import { authClient } from "@/lib/auth/client"
import {
  changePasswordSchema,
  MIN_PASSWORD_LENGTH,
} from "@/lib/validations/auth"
import { FormAlert } from "@/components/form-alert"
import { PasswordInput } from "@/components/password-input"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

export function PasswordCard({
  hasPassword,
  email,
}: {
  hasPassword: boolean
  email: string
}) {
  return hasPassword ? (
    <ChangePasswordCard email={email} />
  ) : (
    <SetPasswordCard email={email} />
  )
}

function ChangePasswordCard({ email }: { email: string }) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      revokeOtherSessions: true,
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: changePasswordSchema },
    onSubmitInvalid: () => setServerError(null),
    onSubmit: async ({ value, formApi }) => {
      setServerError(null)
      const { error } = await authClient
        .changePassword(value)
        .catch(() => ({ error: { message: undefined } }))

      if (error) {
        setServerError(error.message ?? "Could not change your password.")
        return
      }
      formApi.reset()
      toast.success(
        value.revokeOtherSessions
          ? "Password changed. Your other devices were signed out."
          : "Password changed."
      )
      router.refresh()
    },
  })

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="font-semibold">Password</CardTitle>
        <CardDescription>
          Change the password you use to sign in with your email.
        </CardDescription>
      </CardHeader>
      <form
        noValidate
        className="contents"
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <CardContent className="flex flex-col gap-6">
          {serverError && <FormAlert message={serverError} />}
          <FieldGroup className="gap-6">
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={email}
              hidden
              readOnly
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["currentPassword", "Current password", "current-password"],
                  ["newPassword", "New password", "new-password"],
                ] as const
              ).map(([name, label, autoComplete]) => (
                <form.Field key={name} name={name}>
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && !field.state.meta.isValid
                    const id = `password-${name}`
                    return (
                      <Field data-invalid={isInvalid || undefined}>
                        <FieldLabel htmlFor={id}>{label}</FieldLabel>
                        <PasswordInput
                          id={id}
                          name={field.name}
                          autoComplete={autoComplete}
                          className="h-9"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onValueChange={field.handleChange}
                          aria-invalid={isInvalid}
                          aria-describedby={
                            isInvalid ? `${id}-error` : undefined
                          }
                        />
                        {isInvalid ? (
                          <FieldError
                            id={`${id}-error`}
                            errors={field.state.meta.errors}
                          />
                        ) : (
                          name === "newPassword" && (
                            <FieldDescription>
                              At least {MIN_PASSWORD_LENGTH} characters.
                            </FieldDescription>
                          )
                        )}
                      </Field>
                    )
                  }}
                </form.Field>
              ))}
            </div>
            <form.Field name="revokeOtherSessions">
              {(field) => (
                <FieldLabel htmlFor="password-revoke">
                  <Field orientation="horizontal">
                    <Checkbox
                      id="password-revoke"
                      name={field.name}
                      checked={field.state.value}
                      onCheckedChange={(checked) =>
                        field.handleChange(!!checked)
                      }
                    />
                    <FieldContent>
                      <span className="font-medium">
                        Sign out of other devices
                      </span>
                      <FieldDescription>
                        Every device signed in with your old password will
                        need to sign in again.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                </FieldLabel>
              )}
            </form.Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-wrap justify-between gap-4 py-4">
          <Link
            href="/forgot-password"
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Forgot your password?
          </Link>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Spinner data-icon="inline-start" />}
                Update password
              </Button>
            )}
          </form.Subscribe>
        </CardFooter>
      </form>
    </Card>
  )
}

// Accounts created with Google or GitHub have no password. Setting one goes
// through the password-reset email, which proves the user owns the address.
function SetPasswordCard({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")

  async function sendLink() {
    setState("sending")
    const { error } = await authClient
      .requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      })
      .catch(() => ({ error: { message: undefined } }))

    if (error) {
      toast.error(error.message ?? "Could not send the email.")
      setState("idle")
      return
    }
    setState("sent")
  }

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="font-semibold">Password</CardTitle>
        <CardDescription>
          You sign in with Google or GitHub. Add a password to also log in with
          your email. We&apos;ll email you a link to set it. Setting it signs
          you out everywhere, including here.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end py-4">
        {state === "sent" ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MailCheckIcon aria-hidden="true" className="size-4" />
            Check {email} for the link.
          </p>
        ) : (
          <Button onClick={sendLink} disabled={state === "sending"}>
            {state === "sending" && <Spinner data-icon="inline-start" />}
            Email me a link
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
