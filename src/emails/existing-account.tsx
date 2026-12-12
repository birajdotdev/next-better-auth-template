import { siteConfig } from "@/lib/site";

import {
  EmailButtons,
  EmailLayout,
  EmailText,
  greetingName,
} from "./_components/email-layout";

export type ExistingAccountEmailProps = {
  name: string;
  email: string;
  loginUrl: string;
  resetUrl: string;
};

/**
 * Sent instead of a verification email when someone signs up with an email
 * that already has an account, so sign-up never reveals who has one.
 */
export default function ExistingAccountEmail({
  name,
  email,
  loginUrl,
  resetUrl,
}: ExistingAccountEmailProps) {
  return (
    <EmailLayout
      preview="Someone tried to sign up with your email address."
      icon="user-round-check"
      heading="You already have an account"
      description={`Someone tried to sign up for ${siteConfig.name} with this email address.`}
      badge={{ icon: "mail", label: email }}
      note={{
        icon: "info",
        text: "Wasn't you? No action needed. Your account hasn't changed.",
      }}
    >
      <EmailText>
        Hi {greetingName(name)}, nothing new was created because this address
        already has an account. Log in to pick up where you left off, or reset
        your password if you&apos;ve forgotten it.
      </EmailText>
      <EmailButtons
        buttons={[
          { href: loginUrl, label: "Log in" },
          { href: resetUrl, label: "Reset password", variant: "outline" },
        ]}
      />
    </EmailLayout>
  );
}

ExistingAccountEmail.PreviewProps = {
  name: "Alex",
  email: "alex@example.com",
  loginUrl: "http://localhost:3000/login",
  resetUrl: "http://localhost:3000/forgot-password",
} satisfies ExistingAccountEmailProps;
