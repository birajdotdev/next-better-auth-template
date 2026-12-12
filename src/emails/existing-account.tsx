import { Link } from "react-email";

import {
  EmailAction,
  EmailLayout,
  EmailNote,
  EmailText,
  Greeting,
} from "./_components/email-layout";

export type ExistingAccountEmailProps = {
  name: string;
  loginUrl: string;
  resetUrl: string;
};

/**
 * Sent instead of a verification email when someone signs up with an email
 * that already has an account, so sign-up never reveals who has one.
 */
export default function ExistingAccountEmail({
  name,
  loginUrl,
  resetUrl,
}: ExistingAccountEmailProps) {
  return (
    <EmailLayout
      preview="Someone tried to sign up with your email address."
      heading="You already have an account"
    >
      <Greeting name={name} />
      <EmailText>
        Someone tried to create an account with this email address, but you
        already have one. You can log in instead.
      </EmailText>
      <EmailAction href={loginUrl}>Log in</EmailAction>
      <EmailNote>
        Forgotten your password?{" "}
        <Link href={resetUrl} className="text-muted underline">
          Reset it here
        </Link>
        .
      </EmailNote>
      <EmailNote>If this wasn&apos;t you, you can ignore this email.</EmailNote>
    </EmailLayout>
  );
}

ExistingAccountEmail.PreviewProps = {
  name: "Alex",
  loginUrl: "http://localhost:3000/login",
  resetUrl: "http://localhost:3000/forgot-password",
} satisfies ExistingAccountEmailProps;
