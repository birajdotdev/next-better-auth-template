"use client"

import { useState } from "react"
import Link from "next/link"
import { revalidateLogic, useForm } from "@tanstack/react-form"
import { MailCheckIcon } from "lucide-react"

import { refreshAccountSettings } from "@/app/dashboard/account/actions"
import { authClient } from "@/lib/auth/client"
import {
  changePasswordSchema,
  MIN_PASSWORD_LENGTH,
} from "@/lib/validations/auth"
import {
  SECTION_COPY,
  SettingsPanelBody,
  SettingsPanelFooter,
} from "@/components/account/settings-panel"
import { FormAlert } from "@/components/form-alert"
import { PasswordInput } from "@/components/password-input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

export function PasswordSection({
  hasPassword,
  email,
}: {
  hasPassword: boolean
  email: string
}) {
  return hasPassword ? (
    <ChangePassword email={email} />
  ) : (
    <SetPassword email={email} />
  )
}

function ChangePassword({ email }: { email: string }) {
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
      await refreshAccountSettings()
    },
  })

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <SettingsPanelBody {...SECTION_COPY.password}>
        {serverError && <FormAlert message={serverError} />}
        <FieldGroup>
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
                        className="max-md:h-9"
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
          <FieldSeparator />
          <form.Field name="revokeOtherSessions">
            {(field) => (
              <Field orientation="horizontal">
                <Checkbox
                  id="password-revoke"
                  name={field.name}
                  checked={field.state.value}
                  onCheckedChange={(checked) => field.handleChange(!!checked)}
                />
                <FieldContent>
                  <FieldLabel htmlFor="password-revoke">
                    Sign out of other devices
                  </FieldLabel>
                  <FieldDescription>
                    Every device signed in with your old password will need to
                    sign in again.
                  </FieldDescription>
                </FieldContent>
              </Field>
            )}
          </form.Field>
        </FieldGroup>
      </SettingsPanelBody>
      <SettingsPanelFooter>
        <Link
          href="/forgot-password"
          className="text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground md:mr-auto"
        >
          Forgot your password?
        </Link>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button
              type="submit"
              className="max-md:h-9"
              disabled={isSubmitting}
            >
              {isSubmitting && <Spinner data-icon="inline-start" />}
              Update password
            </Button>
          )}
        </form.Subscribe>
      </SettingsPanelFooter>
    </form>
  )
}

// Accounts created with Google or GitHub have no password. Setting one goes
// through the password-reset email, which proves the user owns the address.
function SetPassword({ email }: { email: string }) {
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
    <>
      <SettingsPanelBody
        title={SECTION_COPY.password.title}
        description="You sign in with Google or GitHub. Add a password to also log in with your email."
      >
        <p className="text-sm text-muted-foreground">
          We&apos;ll email you a link to set it. Setting it signs you out
          everywhere, including here.
        </p>
      </SettingsPanelBody>
      <SettingsPanelFooter>
        {state === "sent" ? (
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <MailCheckIcon aria-hidden="true" className="size-4" />
            Check {email} for the link.
          </p>
        ) : (
          <Button
            className="max-md:h-9"
            onClick={sendLink}
            disabled={state === "sending"}
          >
            {state === "sending" && <Spinner data-icon="inline-start" />}
            Email me a link
          </Button>
        )}
      </SettingsPanelFooter>
    </>
  )
}
