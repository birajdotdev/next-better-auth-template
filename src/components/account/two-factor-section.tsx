"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  KeyRoundIcon,
  MailIcon,
  SmartphoneIcon,
  type LucideIcon,
} from "lucide-react";
import QRCode from "react-qr-code";

import type { AccountSettingsData } from "@/lib/account";
import { authClient } from "@/lib/auth/client";
import { TWO_FACTOR } from "@/lib/auth/two-factor";
import { siteConfig } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  SECTION_COPY,
  SettingsPanelBody,
  SettingsPanelFooter,
} from "@/components/account/settings-panel";
import { CodeInput } from "@/components/code-input";
import { FormAlert } from "@/components/form-alert";
import { PasswordInput } from "@/components/password-input";
import { refreshAccountSettings } from "@/app/dashboard/account/actions";

type Status = AccountSettingsData["twoFactor"];

/** Changes that need the user's password first. */
type Action = "totp" | "otp" | "regenerate" | "disable";

type Step =
  | { kind: "overview" }
  | { kind: "confirm"; action: Action }
  | { kind: "scan"; totpURI: string; backupCodes: string[] }
  | { kind: "codes"; backupCodes: string[]; after: "setup" | "regenerate" };

type AuthError = { code?: string; message?: string; status?: number };
const networkError = { error: { status: 0 } as AuthError };

function errorMessage(error: AuthError, fallback: string) {
  if (error.code === "INVALID_PASSWORD") return "That password isn't right.";
  if (error.code === "INVALID_CODE") {
    return "That code isn't right. Codes change every 30 seconds, so enter the one showing now.";
  }
  if (error.status === 429) return "Too many tries. Wait a few seconds.";
  return error.message ?? fallback;
}

export function TwoFactorSection({
  hasPassword,
  email,
  status,
}: {
  hasPassword: boolean;
  email: string;
  status: Status;
}) {
  const [step, setStep] = useState<Step>({ kind: "overview" });
  const toOverview = () => setStep({ kind: "overview" });

  // With cacheComponents, Next.js hides this page on navigation instead of
  // unmounting it, so a setup key or backup codes would still be on screen
  // when the user came back. Go back to the overview whenever it's hidden.
  useLayoutEffect(() => {
    return () => setStep({ kind: "overview" });
  }, []);

  // Once the codes show, 2FA is on or the old codes are gone. Fetch the new
  // status now, so the overview is right even if the user leaves this step
  // without pressing "I've saved my codes".
  const showingCodes = step.kind === "codes";
  useEffect(() => {
    if (showingCodes) void refreshAccountSettings();
  }, [showingCodes]);

  // Better Auth asks for the password to change 2FA, and the second step
  // only guards email/password sign-in, so accounts without one can't use it.
  if (!hasPassword) {
    return (
      <SettingsPanelBody {...SECTION_COPY["two-factor"]}>
        <p className="text-sm text-muted-foreground">
          Add a password first. Two-factor authentication asks for a code when
          you log in with your email and password. Google and GitHub sign-ins
          use the second step you&apos;ve set up with those accounts.
        </p>
      </SettingsPanelBody>
    );
  }

  switch (step.kind) {
    case "confirm":
      return (
        <ConfirmPassword
          action={step.action}
          email={email}
          onCancel={toOverview}
          onDone={setStep}
        />
      );
    case "scan":
      return (
        <ScanQRCode
          totpURI={step.totpURI}
          onCancel={toOverview}
          onVerified={() =>
            setStep({
              kind: "codes",
              backupCodes: step.backupCodes,
              after: "setup",
            })
          }
        />
      );
    case "codes":
      return (
        <ShowBackupCodes
          codes={step.backupCodes}
          after={step.after}
          onDone={async () => {
            // Fetch the new status first, so the overview never shows the old.
            await refreshAccountSettings();
            toOverview();
            toast.success(
              step.after === "setup"
                ? "Authenticator app set up. You'll need a code to log in."
                : "New backup codes saved. Your old ones no longer work."
            );
          }}
        />
      );
    case "overview":
      return (
        <Overview
          status={status}
          onAction={(action) => setStep({ kind: "confirm", action })}
        />
      );
  }
}

function Overview({
  status,
  onAction,
}: {
  status: Status;
  onAction: (action: Action) => void;
}) {
  const { enabled, authenticator, backupCodesLeft } = status;
  const fewCodesLeft = backupCodesLeft !== null && backupCodesLeft <= 3;

  return (
    <>
      <SettingsPanelBody {...SECTION_COPY["two-factor"]}>
        <ItemGroup className="gap-3">
          <MethodItem
            icon={SmartphoneIcon}
            title="Authenticator app"
            badge={
              authenticator ? (
                <Badge variant="secondary">On</Badge>
              ) : !enabled ? (
                <Badge variant="outline">Recommended</Badge>
              ) : null
            }
            description="Get codes from an app like Google Authenticator, 1Password or Authy, even when you're offline."
            action={
              !authenticator && (
                <Button className="max-md:h-9" onClick={() => onAction("totp")}>
                  Set up
                </Button>
              )
            }
          />
          <MethodItem
            icon={MailIcon}
            title="Email codes"
            badge={enabled && <Badge variant="secondary">On</Badge>}
            description={
              enabled
                ? `When you log in, you can ask for a code by email instead. Codes work for ${TWO_FACTOR.otpMinutes} minutes.`
                : "Get a code by email each time you log in."
            }
            action={
              !enabled && (
                <Button
                  variant="outline"
                  className="max-md:h-9"
                  onClick={() => onAction("otp")}
                >
                  Turn on
                </Button>
              )
            }
          />
          {authenticator && (
            <MethodItem
              icon={KeyRoundIcon}
              title="Backup codes"
              badge={
                backupCodesLeft !== null && (
                  <Badge variant={fewCodesLeft ? "destructive" : "secondary"}>
                    {backupCodesLeft} of {TWO_FACTOR.backupCodeCount} left
                  </Badge>
                )
              }
              description={
                fewCodesLeft
                  ? "You're running out. Make new ones before you lose access to your app."
                  : "Each one gets you in once if you lose your phone."
              }
              action={
                <Button
                  variant="outline"
                  className="max-md:h-9"
                  onClick={() => onAction("regenerate")}
                >
                  Make new codes
                </Button>
              }
            />
          )}
        </ItemGroup>
      </SettingsPanelBody>
      {enabled && (
        <SettingsPanelFooter>
          <Button
            variant="destructive"
            className="max-md:h-9"
            onClick={() => onAction("disable")}
          >
            Turn off two-factor authentication
          </Button>
        </SettingsPanelFooter>
      )}
    </>
  );
}

function MethodItem({
  icon: Icon,
  title,
  badge,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  badge?: React.ReactNode;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Item variant="outline" className="gap-3.5">
      <ItemMedia variant="icon">
        <Icon aria-hidden="true" />
      </ItemMedia>
      <ItemContent className="basis-56">
        <ItemTitle>
          {title}
          {badge}
        </ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
      {action && <ItemActions>{action}</ItemActions>}
    </Item>
  );
}

const CONFIRM_COPY: Record<
  Action,
  { title: string; description: string; submit: string }
> = {
  totp: {
    title: "Set up an authenticator app",
    description: "Enter your password to start. Next you'll scan a QR code.",
    submit: "Continue",
  },
  otp: {
    title: "Turn on email codes",
    description:
      "Enter your password. From then on, logging in will also need a code we email you.",
    submit: "Turn on",
  },
  regenerate: {
    title: "Make new backup codes",
    description:
      "Enter your password. Your current backup codes will stop working.",
    submit: "Make new codes",
  },
  disable: {
    title: "Turn off two-factor authentication",
    description:
      "Enter your password. Logging in will need only your password, and your authenticator app and backup codes will stop working.",
    submit: "Turn off",
  },
};

function ConfirmPassword({
  action,
  email,
  onCancel,
  onDone,
}: {
  action: Action;
  email: string;
  onCancel: () => void;
  onDone: (next: Step) => void;
}) {
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = CONFIRM_COPY[action];

  async function submit() {
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setPending(true);
    setError(null);

    if (action === "totp") {
      const { data, error } = await authClient.twoFactor
        .enable({ password, method: "totp" })
        .catch(() => ({ data: null, ...networkError }));
      setPending(false);
      if (error || !data || !("totpURI" in data) || !data.totpURI) {
        setError(errorMessage(error ?? {}, "Could not start the setup."));
        return;
      }
      onDone({
        kind: "scan",
        totpURI: data.totpURI,
        backupCodes: data.backupCodes ?? [],
      });
      return;
    }

    if (action === "regenerate") {
      const { data, error } = await authClient.twoFactor
        .generateBackupCodes({ password })
        .catch(() => ({ data: null, ...networkError }));
      setPending(false);
      if (error || !data) {
        setError(errorMessage(error ?? {}, "Could not make new codes."));
        return;
      }
      onDone({ kind: "codes", backupCodes: data.backupCodes, after: action });
      return;
    }

    const { error } = await (
      action === "otp"
        ? authClient.twoFactor.enable({ password, method: "otp" })
        : authClient.twoFactor.disable({ password })
    ).catch(() => networkError);
    if (error) {
      setPending(false);
      setError(errorMessage(error, "Could not save the change."));
      return;
    }
    // Fetch the new status first, so the overview never shows the old.
    await refreshAccountSettings();
    onDone({ kind: "overview" });
    toast.success(
      action === "otp"
        ? "Email codes are on. You'll need a code to log in."
        : "Two-factor authentication is off."
    );
  }

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <SettingsPanelBody title={copy.title} description={copy.description}>
        {error && <FormAlert message={error} />}
        {/* Lets password managers match the saved password. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={email}
          hidden
          readOnly
        />
        <Field className="sm:max-w-sm">
          <FieldLabel htmlFor="two-factor-password">Password</FieldLabel>
          <PasswordInput
            id="two-factor-password"
            name="password"
            autoComplete="current-password"
            autoFocus
            className="max-md:h-9"
            value={password}
            onValueChange={setPassword}
            aria-invalid={!!error}
          />
        </Field>
      </SettingsPanelBody>
      <SettingsPanelFooter>
        <Button
          type="button"
          variant="outline"
          className="max-md:h-9"
          disabled={pending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={action === "disable" ? "destructive" : "default"}
          className="max-md:h-9"
          disabled={pending}
        >
          {pending && <Spinner data-icon="inline-start" />}
          {copy.submit}
        </Button>
      </SettingsPanelFooter>
    </form>
  );
}

function ScanQRCode({
  totpURI,
  onCancel,
  onVerified,
}: {
  totpURI: string;
  onCancel: () => void;
  onVerified: () => void;
}) {
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const secret = new URL(totpURI).searchParams.get("secret") ?? "";

  async function verify(value: string) {
    if (pending) return;
    setPending(true);
    setError(null);
    // Signed in, so this confirms the setup instead of logging in, and turns
    // two-factor on.
    const { error } = await authClient.twoFactor
      .verifyTotp({ code: value })
      .catch(() => networkError);
    setPending(false);
    if (error) {
      setCode("");
      setError(errorMessage(error, "Could not check the code."));
      return;
    }
    onVerified();
  }

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        verify(code);
      }}
    >
      <SettingsPanelBody
        title="Scan the QR code"
        description="Open your authenticator app, add an account and scan this code. Then enter the 6-digit code the app shows."
      >
        {error && <FormAlert message={error} />}
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          {/* Always dark on white: scanners need the contrast. */}
          <div className="shrink-0 rounded-lg border bg-white p-3">
            <QRCode
              value={totpURI}
              size={152}
              title={`QR code to add ${siteConfig.name} to your authenticator app`}
            />
          </div>
          <div className="flex w-full min-w-0 flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <p className="text-sm text-muted-foreground">
                Can&apos;t scan it? Enter this key in the app instead:
              </p>
              <div className="flex items-center gap-1 rounded-lg border bg-muted/50 py-1 pr-1 pl-3">
                <code className="min-w-0 flex-1 font-mono text-sm break-all">
                  {secret.match(/.{1,4}/g)?.join(" ")}
                </code>
                <CopyButton text={secret} label="Copy key" />
              </div>
            </div>
            <Field data-invalid={!!error || undefined}>
              <FieldLabel htmlFor="setup-code">Code from the app</FieldLabel>
              <CodeInput
                id="setup-code"
                className="justify-start"
                value={code}
                onValueChange={setCode}
                onValueCommit={verify}
                disabled={pending}
                aria-invalid={!!error}
              />
            </Field>
          </div>
        </div>
      </SettingsPanelBody>
      <SettingsPanelFooter>
        <Button
          type="button"
          variant="outline"
          className="max-md:h-9"
          disabled={pending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="max-md:h-9"
          disabled={pending || code.length < 6}
        >
          {pending && <Spinner data-icon="inline-start" />}
          Verify and turn on
        </Button>
      </SettingsPanelFooter>
    </form>
  );
}

function ShowBackupCodes({
  codes,
  after,
  onDone,
}: {
  codes: string[];
  after: "setup" | "regenerate";
  onDone: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const text = codes.join("\n");

  function download() {
    const file = new Blob(
      [
        `${siteConfig.name} backup codes\n`,
        "Each code logs you in once if you can't use your authenticator app.\n\n",
        text,
        "\n",
      ],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "backup-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <SettingsPanelBody
        title="Save your backup codes"
        description={
          after === "setup"
            ? "Two-factor authentication is on. If you lose your phone, each of these codes logs you in once. Keep them somewhere safe, like a password manager."
            : "Your old codes no longer work. Each of these logs you in once. Keep them somewhere safe, like a password manager."
        }
      >
        <ul className="grid grid-cols-2 gap-x-10 gap-y-2 rounded-lg border bg-muted/50 px-5 py-3 font-mono text-sm whitespace-nowrap sm:w-fit">
          {codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={text} label="Copy codes" showLabel />
          <Button variant="outline" onClick={download}>
            <DownloadIcon data-icon="inline-start" aria-hidden="true" />
            Download
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          You won&apos;t see these codes again once you leave this step.
        </p>
      </SettingsPanelBody>
      <SettingsPanelFooter>
        <Button
          className="max-md:h-9"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            await onDone();
          }}
        >
          {pending && <Spinner data-icon="inline-start" />}
          I&apos;ve saved my codes
        </Button>
      </SettingsPanelFooter>
    </>
  );
}

function CopyButton({
  text,
  label,
  showLabel = false,
}: {
  text: string;
  label: string;
  showLabel?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast.error("Could not copy. Select the text and copy it instead.");
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const Icon = copied ? CheckIcon : CopyIcon;
  return showLabel ? (
    <Button variant="outline" onClick={copy}>
      <Icon data-icon="inline-start" aria-hidden="true" />
      {copied ? "Copied" : label}
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={copy}
      aria-label={copied ? "Copied" : label}
    >
      <Icon />
    </Button>
  );
}
