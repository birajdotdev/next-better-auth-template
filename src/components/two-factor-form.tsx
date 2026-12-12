"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  KeyRoundIcon,
  MailIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  type LucideIcon,
} from "lucide-react";

import { authClient } from "@/lib/auth/client";
import { TWO_FACTOR } from "@/lib/auth/two-factor";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  AuthCard,
  AuthCardFooter,
  AuthCardHeader,
} from "@/components/auth-card";
import { CodeInput } from "@/components/code-input";
import { FormAlert } from "@/components/form-alert";

type Method = "totp" | "otp" | "backup";

/** Better Auth allows 3 requests to each 2FA endpoint per 10 seconds. */
const RESEND_COOLDOWN_SECONDS = 30;

const COPY: Record<
  Method,
  { icon: LucideIcon; title: string; switchLabel: string }
> = {
  totp: {
    icon: SmartphoneIcon,
    title: "Enter your authenticator code",
    switchLabel: "Use your authenticator app",
  },
  otp: {
    icon: MailIcon,
    title: "Check your email",
    switchLabel: "Email me a code instead",
  },
  backup: {
    icon: KeyRoundIcon,
    title: "Use a backup code",
    switchLabel: "Use a backup code",
  },
};

type VerifyError = { code?: string; message?: string; status?: number };

/**
 * The second step of logging in, shown by the login form once the password
 * was right for an account with two-factor authentication. Better Auth has
 * set a short-lived cookie for this sign-in (10 minutes), and the session is
 * created only once one of the codes checks out.
 */
export function TwoFactorForm({
  email,
  methods,
  otpSent,
  onBack,
  className,
  ...props
}: React.ComponentProps<typeof AuthCard> & {
  email: string;
  /** What Better Auth returned as twoFactorMethods: "totp" and/or "otp". */
  methods: string[];
  /** Whether the login form already emailed a code. */
  otpSent: boolean;
  onBack: () => void;
}) {
  const router = useRouter();
  const hasTotp = methods.includes("totp");
  const hasOtp = methods.includes("otp");
  // Backup codes are made when an authenticator app is set up.
  const available: Method[] = [
    ...(hasTotp ? (["totp"] as const) : []),
    ...(hasOtp ? (["otp"] as const) : []),
    ...(hasTotp ? (["backup"] as const) : []),
  ];

  const [method, setMethod] = useState<Method>(hasTotp ? "totp" : "otp");
  const [code, setCode] = useState("");
  const [trustDevice, setTrustDevice] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set when this sign-in can't go on: it timed out or had too many tries.
  const [expired, setExpired] = useState(false);
  const [emailed, setEmailed] = useState(otpSent);

  function switchTo(next: Method) {
    setMethod(next);
    setCode("");
    setError(null);
    if (next === "otp" && !emailed) void sendCode();
  }

  async function sendCode() {
    setError(null);
    const { error } = await authClient.twoFactor
      .sendOtp()
      .catch(() => ({ error: { status: 0 } as VerifyError }));
    if (error) {
      handleError(error);
      return false;
    }
    setEmailed(true);
    return true;
  }

  function handleError(error: VerifyError) {
    switch (error.code) {
      case "INVALID_TWO_FACTOR_COOKIE":
      case "TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE":
        setExpired(true);
        return;
      case "INVALID_CODE":
      case "INVALID_BACKUP_CODE":
        setError(
          method === "totp"
            ? "That code isn't right. Codes change every 30 seconds, so enter the one showing now."
            : "That code isn't right. Check it and try again."
        );
        return;
      case "OTP_HAS_EXPIRED":
        setError("That code has expired. Send a new one below.");
        return;
      case "ACCOUNT_TEMPORARILY_LOCKED":
        setError(
          "Too many wrong codes. Sign-in is locked for 15 minutes to protect your account."
        );
        return;
    }
    if (error.status === 429) {
      setError("Too many tries. Wait a few seconds, then try again.");
      return;
    }
    setError(error.message ?? "Could not verify the code. Please try again.");
  }

  async function verify(value: string) {
    if (pending) return;
    setPending(true);
    setError(null);
    const body = { code: value, trustDevice };
    const request =
      method === "totp"
        ? authClient.twoFactor.verifyTotp(body)
        : method === "otp"
          ? authClient.twoFactor.verifyOtp(body)
          : authClient.twoFactor.verifyBackupCode(body);
    const { error } = await request.catch(() => ({
      error: { status: 0 } as VerifyError,
    }));

    if (error) {
      setPending(false);
      setCode("");
      handleError(error);
      return;
    }
    // Stay pending while the dashboard loads.
    router.push("/dashboard");
    router.refresh();
  }

  if (expired) {
    return (
      <AuthCard className={className} {...props}>
        <AuthCardHeader
          icon={ShieldCheckIcon}
          tone="destructive"
          title="Log in again"
          description="This sign-in timed out or had too many wrong codes. Enter your password again to get a new code."
          announce
        />
        <CardContent className="flex flex-col">
          <Button size="lg" onClick={onBack}>
            Back to log in
          </Button>
        </CardContent>
      </AuthCard>
    );
  }

  const { icon, title } = COPY[method];
  const description =
    method === "totp" ? (
      "Open your authenticator app and enter the 6-digit code it shows."
    ) : method === "otp" ? (
      emailed ? (
        <>
          We sent a 6-digit code to{" "}
          <span className="font-medium text-foreground">{email}</span>. It
          expires in {TWO_FACTOR.otpMinutes} minutes.
        </>
      ) : (
        <>
          We&apos;re emailing a code to{" "}
          <span className="font-medium text-foreground">{email}</span>.
        </>
      )
    ) : (
      "Enter one of the backup codes you saved when you set up your authenticator app. Each code works once."
    );

  return (
    <AuthCard className={className} {...props}>
      <AuthCardHeader icon={icon} title={title} description={description} />
      <CardContent className="flex flex-col gap-6">
        {error && <FormAlert message={error} />}

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            verify(method === "backup" ? code.trim() : code);
          }}
        >
          <FieldGroup className="gap-5">
            {method === "backup" ? (
              <Field data-invalid={!!error || undefined}>
                <FieldLabel htmlFor="backup-code">Backup code</FieldLabel>
                <Input
                  // Remount on each method so autoFocus runs.
                  key="backup"
                  id="backup-code"
                  name="code"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoFocus
                  placeholder="xxxxx-xxxxx"
                  className="h-9 font-mono"
                  value={code}
                  onValueChange={setCode}
                  aria-invalid={!!error}
                />
              </Field>
            ) : (
              <Field data-invalid={!!error || undefined}>
                <FieldLabel htmlFor="two-factor-code" className="sr-only">
                  {method === "totp" ? "Authenticator code" : "Email code"}
                </FieldLabel>
                <CodeInput
                  key={method}
                  id="two-factor-code"
                  autoFocus
                  value={code}
                  onValueChange={setCode}
                  // Verify as soon as the last digit is in.
                  onValueCommit={verify}
                  disabled={pending}
                  aria-invalid={!!error}
                />
              </Field>
            )}

            <Field orientation="horizontal">
              <Checkbox
                id="trust-device"
                checked={trustDevice}
                onCheckedChange={(checked) => setTrustDevice(!!checked)}
              />
              <FieldLabel htmlFor="trust-device" className="font-normal">
                Trust this device for {TWO_FACTOR.trustDeviceDays} days
              </FieldLabel>
            </Field>

            <Button
              type="submit"
              size="lg"
              disabled={
                pending ||
                (method === "backup" ? !code.trim() : code.length < 6)
              }
            >
              {pending ? <Spinner /> : "Verify"}
            </Button>
          </FieldGroup>
        </form>

        {method === "otp" && <ResendCodeButton onResend={sendCode} />}

        {available.length > 1 && (
          <>
            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
              Having trouble?
            </FieldSeparator>
            <div className="flex flex-col gap-2">
              {available
                .filter((other) => other !== method)
                .map((other) => {
                  const OtherIcon = COPY[other].icon;
                  return (
                    <Button
                      key={other}
                      variant="outline"
                      size="lg"
                      onClick={() => switchTo(other)}
                    >
                      <OtherIcon data-icon="inline-start" aria-hidden="true" />
                      {COPY[other].switchLabel}
                    </Button>
                  );
                })}
            </div>
          </>
        )}
      </CardContent>
      <AuthCardFooter>
        <Button
          variant="link"
          className="h-auto p-0 text-muted-foreground hover:text-foreground"
          onClick={onBack}
        >
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
          Back to log in
        </Button>
      </AuthCardFooter>
    </AuthCard>
  );
}

/** Emails another code, then waits before allowing another. */
function ResendCodeButton({ onResend }: { onResend: () => Promise<boolean> }) {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  const cooling = secondsLeft > 0;
  useEffect(() => {
    if (!cooling) return;
    const timer = setInterval(
      () => setSecondsLeft((s) => Math.max(s - 1, 0)),
      1000
    );
    return () => clearInterval(timer);
  }, [cooling]);

  async function resend() {
    setSending(true);
    const sent = await onResend();
    setSending(false);
    setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    setMessage(sent ? "We've sent a new code." : "");
  }

  return (
    <div className="-mt-2 flex flex-col items-center gap-1">
      <Button
        variant="link"
        className="h-auto p-0 text-muted-foreground hover:text-foreground"
        disabled={sending || cooling}
        onClick={resend}
      >
        {sending ? (
          <Spinner />
        ) : cooling ? (
          `Resend code in ${secondsLeft}s`
        ) : (
          "Resend code"
        )}
      </Button>
      <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
