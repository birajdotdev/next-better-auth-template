"use client"

import { revalidateLogic, useForm } from "@tanstack/react-form"
import { BadgeCheckIcon, CircleAlertIcon } from "lucide-react"

import { refreshAccountSettings } from "@/app/dashboard/account/actions"
import { authClient } from "@/lib/auth/client"
import { initials } from "@/lib/utils"
import { profileSchema } from "@/lib/validations/auth"
import {
  SECTION_COPY,
  SettingsPanelBody,
  SettingsPanelFooter,
} from "@/components/account/settings-panel"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

const memberSince = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

export function ProfileSection({
  name,
  email,
  image,
  emailVerified,
  createdAt,
  signInMethods,
  activeSessions,
  children,
}: {
  name: string
  email: string
  image: string | null
  emailVerified: boolean
  /** ISO date string. */
  createdAt: string
  signInMethods: number
  activeSessions: number
  /** Shown under the fields. */
  children?: React.ReactNode
}) {
  const form = useForm({
    defaultValues: { name },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: profileSchema },
    onSubmit: async ({ value, formApi }) => {
      const newName = value.name.trim()
      const { error } = await authClient
        .updateUser({ name: newName })
        .catch(() => ({ error: { message: undefined } }))

      if (error) {
        toast.error(error.message ?? "Could not save your name.")
        return
      }
      // The saved name becomes the new baseline for "unchanged".
      formApi.reset({ name: newName })
      toast.success("Name updated.")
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
      <SettingsPanelBody {...SECTION_COPY.profile}>
        <Item variant="muted">
          <ItemMedia>
            <Avatar className="size-10">
              {image && <AvatarImage src={image} alt="" />}
              <AvatarFallback className="font-medium">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="flex-wrap">
              {name}
              {emailVerified ? (
                <Badge variant="outline">
                  <BadgeCheckIcon data-icon="inline-start" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <CircleAlertIcon data-icon="inline-start" />
                  Unverified
                </Badge>
              )}
            </ItemTitle>
            <ItemDescription>
              Member since {memberSince.format(new Date(createdAt))} ·{" "}
              {plural(signInMethods, "sign-in method")} ·{" "}
              {plural(activeSessions, "session")}
            </ItemDescription>
          </ItemContent>
        </Item>
        <FieldGroup>
          <form.Field name="name">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                  <Input
                    id="profile-name"
                    name={field.name}
                    autoComplete="name"
                    className="max-md:h-9"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onValueChange={field.handleChange}
                    aria-invalid={isInvalid}
                    aria-describedby={
                      isInvalid ? "profile-name-error" : "profile-name-hint"
                    }
                  />
                  {isInvalid ? (
                    <FieldError
                      id="profile-name-error"
                      errors={field.state.meta.errors}
                    />
                  ) : (
                    <FieldDescription id="profile-name-hint">
                      Shown on your profile and in emails we send you.
                    </FieldDescription>
                  )}
                </Field>
              )
            }}
          </form.Field>
          <Field data-disabled>
            <FieldLabel htmlFor="profile-email">Email</FieldLabel>
            <Input
              id="profile-email"
              type="email"
              className="max-md:h-9"
              value={email}
              disabled
              aria-describedby="profile-email-hint"
            />
            <FieldDescription id="profile-email-hint">
              Your email can&apos;t be changed.
            </FieldDescription>
          </Field>
        </FieldGroup>
        {children}
      </SettingsPanelBody>
      <SettingsPanelFooter>
        <form.Subscribe
          selector={(state) => [state.isSubmitting, state.isDefaultValue]}
        >
          {([isSubmitting, isUnchanged]) => (
            <Button
              type="submit"
              className="max-md:h-9"
              disabled={isSubmitting || isUnchanged}
            >
              {isSubmitting && <Spinner data-icon="inline-start" />}
              Save changes
            </Button>
          )}
        </form.Subscribe>
      </SettingsPanelFooter>
    </form>
  )
}
