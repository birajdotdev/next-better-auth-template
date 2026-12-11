"use client"

import { useRouter } from "next/navigation"
import { revalidateLogic, useForm } from "@tanstack/react-form"

import { authClient } from "@/lib/auth/client"
import { initials } from "@/lib/utils"
import { profileSchema } from "@/lib/validations/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

export function ProfileCard({
  name,
  email,
  image,
}: {
  name: string
  email: string
  image: string | null | undefined
}) {
  const router = useRouter()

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
      router.refresh()
    },
  })

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="font-semibold">Profile</CardTitle>
        <CardDescription>How you appear across the app.</CardDescription>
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
          <div className="flex items-center gap-4 rounded-lg border border-dashed bg-muted/40 p-4">
            <Avatar className="size-12">
              {image && <AvatarImage src={image} alt="" />}
              <AvatarFallback className="font-semibold">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium">Profile picture</p>
              <FieldDescription>
                Synced from Google or GitHub when you sign in with them.
              </FieldDescription>
            </div>
          </div>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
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
                      className="h-9"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onValueChange={field.handleChange}
                      aria-invalid={isInvalid}
                      aria-describedby={
                        isInvalid ? "profile-name-error" : undefined
                      }
                    />
                    {isInvalid && (
                      <FieldError
                        id="profile-name-error"
                        errors={field.state.meta.errors}
                      />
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
                className="h-9"
                value={email}
                disabled
              />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-wrap justify-between gap-4 py-4">
          <p className="text-sm text-muted-foreground">
            Your email can&apos;t be changed here.
          </p>
          <form.Subscribe
            selector={(state) => [state.isSubmitting, state.isDefaultValue]}
          >
            {([isSubmitting, isUnchanged]) => (
              <Button type="submit" disabled={isSubmitting || isUnchanged}>
                {isSubmitting && <Spinner data-icon="inline-start" />}
                Save changes
              </Button>
            )}
          </form.Subscribe>
        </CardFooter>
      </form>
    </Card>
  )
}
