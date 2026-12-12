"use client";

import { useState } from "react";
import Link from "next/link";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import {
  ArrowRightIcon,
  CircleCheckIcon,
  CircleIcon,
  Link2OffIcon,
  LockKeyholeIcon,
} from "lucide-react";

import { authClient } from "@/lib/auth/client";
import {
  MIN_PASSWORD_LENGTH,
  resetPasswordSchema,
} from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import {
  AuthCard,
  AuthCardFooter,
  AuthCardHeader,
  AuthFooterLink,
  BackToLoginLink,
} from "@/components/auth-card";
import { FormAlert } from "@/components/form-alert";
import { PasswordInput } from "@/components/password-input";

type Status = "editing" | "done" | "invalid-link";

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
  );
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { password: "" },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: resetPasswordSchema },
    onSubmitInvalid: () => {
      setServerError(null);
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
    },
    onSubmit: async ({ value }) => {
      if (!token) return;
      setServerError(null);

      const { error } = await authClient
        .resetPassword({ newPassword: value.password, token })
        // A network failure throws instead of returning an error.
        .catch(() => ({ error: { code: undefined, message: undefined } }));

      if (error) {
        // The link expired or was already used while the page was open.
        if (error.code === "INVALID_TOKEN") {
          setStatus("invalid-link");
          return;
        }
        setServerError(
          error.message ?? "Could not reset your password. Please try again."
        );
        return;
      }

      setStatus("done");
    },
  });

  if (status === "invalid-link") {
    return (
      <AuthCard className={className} {...props}>
        <AuthCardHeader
          icon={Link2OffIcon}
          tone="destructive"
          title="This link has expired"
          description="Reset links work once and expire after 1 hour. Request a new one to choose a password."
          announce
        />
        <CardContent className="flex flex-col">
          <Button size="lg" render={<Link href="/forgot-password" />}>
            Request a new link
          </Button>
        </CardContent>
        <AuthCardFooter>
          <BackToLoginLink />
        </AuthCardFooter>
      </AuthCard>
    );
  }

  if (status === "done") {
    return (
      <AuthCard className={className} {...props}>
        <AuthCardHeader
          icon={CircleCheckIcon}
          tone="success"
          title="Password updated"
          description="Your password has been changed and you've been signed out on all devices."
          announce
        />
        <CardContent className="flex flex-col">
          {/* A full page load, not <Link>: the reset signed out every
              device, this browser included. If it was signed in, the tab
              may still hold /login as prefetched before the reset, a
              redirect to the dashboard, and would follow it to a cached
              dashboard whose every request fails. */}
          <Button size="lg" render={<a href="/login" />}>
            Log in with new password
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </Button>
        </CardContent>
        <AuthCardFooter>
          Didn&apos;t make this change?{" "}
          <AuthFooterLink href="/forgot-password">
            Reset it again
          </AuthFooterLink>
        </AuthCardFooter>
      </AuthCard>
    );
  }

  return (
    <AuthCard className={className} {...props}>
      <AuthCardHeader
        icon={LockKeyholeIcon}
        title="Choose a new password"
        description="You'll be signed out on all devices once it's changed."
      />
      <CardContent>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-5">
            {serverError && <FormAlert message={serverError} />}

            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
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
                      <FieldDescription
                        id={`${field.name}-hint`}
                        className="flex items-center gap-1.5"
                      >
                        {field.state.value.length >= MIN_PASSWORD_LENGTH ? (
                          <CircleCheckIcon
                            className="size-3.5 text-foreground"
                            aria-hidden="true"
                          />
                        ) : (
                          <CircleIcon className="size-3.5" aria-hidden="true" />
                        )}
                        At least {MIN_PASSWORD_LENGTH} characters
                      </FieldDescription>
                    )}
                  </Field>
                );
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
      </CardContent>
      <AuthCardFooter>
        <BackToLoginLink />
      </AuthCardFooter>
    </AuthCard>
  );
}
