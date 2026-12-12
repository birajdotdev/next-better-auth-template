import { siteConfig } from "@/lib/site";

import {
  EmailAlert,
  EmailButtons,
  EmailLayout,
  EmailText,
  greetingName,
  LinkFallback,
} from "./_components/email-layout";

export type ResetPasswordEmailProps = {
  name: string;
  url: string;
};

export default function ResetPasswordEmail({
  name,
  url,
}: ResetPasswordEmailProps) {
  return (
    <EmailLayout
      preview="Choose a new password. The link expires in 1 hour."
      icon="key-round"
      heading="Reset your password"
      description={`We got a request to reset the password for your ${siteConfig.name} account.`}
      badge={{ icon: "clock", label: "Expires in 1 hour" }}
      note={{
        icon: "shield-check",
        text: "Didn't ask for this? Ignore this email and your password stays the same.",
      }}
    >
      <EmailText>
        Hi {greetingName(name)}, use the button below to choose a new password.
      </EmailText>
      <EmailButtons buttons={[{ href: url, label: "Reset password" }]} />
      <EmailAlert icon="log-in" title="You'll be signed out everywhere">
        Resetting your password ends every active session, on every device.
      </EmailAlert>
      <LinkFallback href={url} />
    </EmailLayout>
  );
}

ResetPasswordEmail.PreviewProps = {
  name: "Alex",
  url: "http://localhost:3000/api/auth/reset-password/example?callbackURL=%2Freset-password",
} satisfies ResetPasswordEmailProps;
