"use client";

import { useLayoutEffect, useState } from "react";
import Link from "next/link";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { KeyRoundIcon } from "lucide-react";

import { authClient } from "@/lib/auth/client";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  AuthCard,
  AuthCardFooter,
  AuthCardHeader,
  BackToLoginLink,
} from "@/components/auth-card";
import { CheckEmail } from "@/components/check-email";
import { FormAlert } from "@/components/form-alert";

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [serverError, setServerError] = useState<string | null>(null);
  // The address a link was sent to, once the request succeeds.
  const [sentTo, setSentTo] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { email: "" },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: forgotPasswordSchema },
    onSubmitInvalid: () => {
      setServerError(null);
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const email = value.email.trim();

      // The response is the same whether or not the account exists, so this
      // page can't be used to find out who has one.
      const { error } = await authClient
        .requestPasswordReset({
          email,
          redirectTo: `${window.location.origin}/reset-password`,
        })
        // A network failure throws instead of returning an error.
        .catch(() => ({ error: { status: 0, message: undefined } }));

      if (error) {
        setServerError(
          error.status === 429
            ? "Too many requests. Wait a minute, then try again."
            : (error.message ?? "Could not send the email. Please try again.")
        );
        return;
      }

      setSentTo(email);
    },
  });

  // With cacheComponents, Next.js hides this page on navigation instead of
  // unmounting it. Start over whenever it's hidden, so a later visit shows
  // the form, not "Check your email" for the last address.
  useLayoutEffect(() => {
    return () => {
      setSentTo(null);
      setServerError(null);
      form.reset();
    };
  }, [form]);

  if (sentTo) {
    return (
      <CheckEmail
        className={className}
        description="If an account exists for this address, we've sent a link to reset your password."
        email={sentTo}
        emailAction={
          <Button
            variant="ghost"
            size="sm"
            aria-label="Change email"
            onClick={() => {
              form.reset();
              setSentTo(null);
            }}
          >
            Change
          </Button>
        }
        note="The link works once and expires in 1 hour."
        footer="Can't find it? Check your spam folder."
        {...props}
      >
        <Button size="lg" render={<Link href="/login" />}>
          Back to log in
        </Button>
      </CheckEmail>
    );
  }

  return (
    <AuthCard className={className} {...props}>
      <AuthCardHeader
        icon={KeyRoundIcon}
        title="Forgot your password?"
        description="Enter the email you signed up with and we'll send you a link to reset it."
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

            <form.Field name="email">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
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
                );
              }}
            </form.Field>

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? <Spinner /> : "Send reset link"}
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
