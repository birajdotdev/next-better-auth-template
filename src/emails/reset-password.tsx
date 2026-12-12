import {
  EmailAction,
  EmailLayout,
  EmailNote,
  EmailText,
  Greeting,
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
      heading="Reset your password"
    >
      <Greeting name={name} />
      <EmailText>
        Use this link to choose a new password. It expires in 1 hour, and
        resetting your password signs you out on every device.
      </EmailText>
      <EmailAction href={url}>Reset password</EmailAction>
      <EmailNote>
        If you didn&apos;t ask to reset your password, you can ignore this
        email. Your password won&apos;t change.
      </EmailNote>
    </EmailLayout>
  );
}

ResetPasswordEmail.PreviewProps = {
  name: "Alex",
  url: "http://localhost:3000/api/auth/reset-password/example?callbackURL=%2Freset-password",
} satisfies ResetPasswordEmailProps;
