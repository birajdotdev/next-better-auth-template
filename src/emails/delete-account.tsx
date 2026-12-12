import {
  EmailAction,
  EmailLayout,
  EmailNote,
  EmailText,
  Greeting,
} from "./_components/email-layout";

export type DeleteAccountEmailProps = {
  name: string;
  url: string;
};

export default function DeleteAccountEmail({
  name,
  url,
}: DeleteAccountEmailProps) {
  return (
    <EmailLayout
      preview="Confirm that you want to delete your account. This can't be undone."
      heading="Delete your account?"
    >
      <Greeting name={name} />
      <EmailText>
        Use this link to permanently delete your account and everything in it.
        This can&apos;t be undone. The link expires in 1 hour and only works in
        a browser where you&apos;re logged in.
      </EmailText>
      <EmailAction href={url} destructive>
        Delete my account
      </EmailAction>
      <EmailNote>
        If you didn&apos;t ask to delete your account, ignore this email and
        consider changing your password.
      </EmailNote>
    </EmailLayout>
  );
}

DeleteAccountEmail.PreviewProps = {
  name: "Alex",
  url: "http://localhost:3000/api/auth/delete-user/callback?token=example",
} satisfies DeleteAccountEmailProps;
