"use client";

import { useLayoutEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { authClient, signIn } from "@/lib/auth/client";
import { loginSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  AuthCard,
  AuthCardFooter,
  AuthCardHeader,
  AuthFooterLink,
} from "@/components/auth-card";
import { CheckEmail, ResendVerificationButton } from "@/components/check-email";
import { PasswordInput } from "@/components/password-input";
import {
  AuthErrorAlert,
  SocialAuthButtons,
} from "@/components/social-auth-buttons";
import { TwoFactorForm } from "@/components/two-factor-form";

import { Spinner } from "./ui/spinner";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  // A ?error= left by a failed social sign-in stops applying once the user
  // tries again.
  const [showCallbackError, setShowCallbackError] = useState(true);
  // Set when the password was right but the email isn't verified yet.
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  // Set when the password was right and the account has 2FA on.
  const [twoFactor, setTwoFactor] = useState<{
    email: string;
    methods: string[];
    otpSent: boolean;
  } | null>(null);

  // An error from an earlier attempt no longer applies.
  function clearErrors() {
    setServerError(null);
    setShowCallbackError(false);
  }

  const form = useForm({
    defaultValues: { email: "", password: "", rememberMe: false },
    // Validate on submit, then re-validate on every change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: loginSchema },
    // Move to the first field that needs fixing once its error has rendered.
    onSubmitInvalid: () => {
      clearErrors();
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
    },
    onSubmit: async ({ value }) => {
      clearErrors();
      const email = value.email.trim();
      const { data, error } = await signIn
        .email({ ...value, email })
        // A network failure throws instead of returning an error.
        .catch(() => ({
          data: null,
          error: { code: undefined, message: undefined },
        }));

      // Better Auth has just emailed a fresh verification link.
      if (error?.code === "EMAIL_NOT_VERIFIED") {
        setUnverifiedEmail(email);
        return;
      }
      if (error) {
        setServerError(error.message ?? "Could not sign in. Please try again.");
        return;
      }

      // The password was right, but no session yet: a code comes next.
      if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
        // Sent by the twoFactor plugin, but missing from the client's types.
        const { twoFactorMethods: methods = [] } = data as {
          twoFactorMethods?: string[];
        };
        // With no authenticator app, the code comes by email: send it now.
        const otpSent =
          !methods.includes("totp") &&
          (await authClient.twoFactor
            .sendOtp()
            .then(({ error }) => !error)
            .catch(() => false));
        setTwoFactor({ email, methods, otpSent });
        return;
      }

      router.push("/dashboard");
      router.refresh();
    },
  });

  // With cacheComponents, Next.js hides this page on navigation instead of
  // unmounting it, so its state would come back on the next visit: after
  // logging out, /login would show the finished 2FA step, still verifying.
  // Start over whenever the page is hidden.
  useLayoutEffect(() => {
    return () => {
      setTwoFactor(null);
      setUnverifiedEmail(null);
      setServerError(null);
      form.reset();
    };
  }, [form]);

  if (twoFactor) {
    return (
      <TwoFactorForm
        className={className}
        email={twoFactor.email}
        methods={twoFactor.methods}
        otpSent={twoFactor.otpSent}
        onBack={() => {
          setTwoFactor(null);
          form.setFieldValue("password", "");
        }}
        {...props}
      />
    );
  }

  if (unverifiedEmail) {
    return (
      <CheckEmail
        title="Verify your email"
        className={className}
        description="You need to verify your email before you can log in. We've sent a new link to:"
        email={unverifiedEmail}
        note="The link expires in 1 hour. Check your spam folder if you can't find it."
        footer={
          <Button
            variant="link"
            className="h-auto p-0 text-muted-foreground hover:text-foreground"
            onClick={() => setUnverifiedEmail(null)}
          >
            <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
            Back to log in
          </Button>
        }
        {...props}
      >
        <ResendVerificationButton email={unverifiedEmail} />
      </CheckEmail>
    );
  }

  return (
    <AuthCard className={className} {...props}>
      <AuthCardHeader
        title="Welcome back"
        description="Log in to your account to pick up where you left off."
      />
      <CardContent className="flex flex-col gap-6">
        <AuthErrorAlert
          error={serverError}
          showCallbackError={showCallbackError}
        />

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-5">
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
            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <div className="flex items-center">
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Link
                        href="/forgot-password"
                        className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <PasswordInput
                      id={field.name}
                      name={field.name}
                      autoComplete="current-password"
                      placeholder="Enter your password"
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
            <form.Field name="rememberMe">
              {(field) => (
                <Field orientation="horizontal">
                  <Checkbox
                    id={field.name}
                    name={field.name}
                    checked={field.state.value}
                    onCheckedChange={(checked) => field.handleChange(!!checked)}
                  />
                  <FieldLabel htmlFor={field.name} className="font-normal">
                    Keep me signed in
                  </FieldLabel>
                </Field>
              )}
            </form.Field>

            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? <Spinner /> : "Log in"}
                  {!isSubmitting && <ArrowRightIcon data-icon="inline-end" />}
                </Button>
              )}
            </form.Subscribe>
          </FieldGroup>
        </form>

        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
          Or continue with
        </FieldSeparator>

        <SocialAuthButtons onStart={clearErrors} onError={setServerError} />
      </CardContent>
      <AuthCardFooter>
        Don&apos;t have an account?{" "}
        <AuthFooterLink href="/signup">Sign up</AuthFooterLink>
      </AuthCardFooter>
    </AuthCard>
  );
}
