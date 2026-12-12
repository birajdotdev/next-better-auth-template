import {
  EmailAction,
  EmailLayout,
  EmailNote,
  EmailText,
  Greeting,
} from "./_components/email-layout";

export type VerifyEmailProps = {
  name: string;
  url: string;
};

export default function VerifyEmail({ name, url }: VerifyEmailProps) {
  return (
    <EmailLayout
      preview="Confirm your email address. The link expires in 1 hour."
      heading="Verify your email"
    >
      <Greeting name={name} />
      <EmailText>
        Confirm this is your email address to finish setting up your account.
        The link expires in 1 hour.
      </EmailText>
      <EmailAction href={url}>Verify email</EmailAction>
      <EmailNote>
        If you didn&apos;t create an account, you can ignore this email.
      </EmailNote>
    </EmailLayout>
  );
}

VerifyEmail.PreviewProps = {
  name: "Alex",
  url: "http://localhost:3000/api/auth/verify-email?token=example&callbackURL=%2Fverify-email",
} satisfies VerifyEmailProps;
