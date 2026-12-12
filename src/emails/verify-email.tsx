import { siteConfig } from "@/lib/site";

import {
  EmailButtons,
  EmailLayout,
  EmailText,
  greetingName,
  LinkFallback,
} from "./_components/email-layout";

export type VerifyEmailProps = {
  name: string;
  url: string;
};

export default function VerifyEmail({ name, url }: VerifyEmailProps) {
  return (
    <EmailLayout
      preview="Confirm your email address. The link expires in 1 hour."
      icon="mail-check"
      heading="Verify your email"
      description={`One click to finish setting up your ${siteConfig.name} account.`}
      badge={{ icon: "clock", label: "Expires in 1 hour" }}
      note={{
        icon: "info",
        text: "Didn't create an account? You can safely ignore this email.",
      }}
    >
      <EmailText>
        Hi {greetingName(name)}, thanks for signing up. Confirm this is your
        email address and we&apos;ll sign you straight in.
      </EmailText>
      <EmailButtons buttons={[{ href: url, label: "Verify email" }]} />
      <LinkFallback href={url} />
    </EmailLayout>
  );
}

VerifyEmail.PreviewProps = {
  name: "Alex",
  url: "http://localhost:3000/api/auth/verify-email?token=example&callbackURL=%2Fverify-email",
} satisfies VerifyEmailProps;
