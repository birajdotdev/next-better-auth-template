import { siteConfig } from "@/lib/site";

import {
  EmailAlert,
  EmailButtons,
  EmailLayout,
  EmailText,
  greetingName,
  LinkFallback,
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
      icon="trash-destructive"
      tone="destructive"
      heading="Delete your account?"
      description={`Confirm that you want to permanently delete your ${siteConfig.name} account.`}
      badge={{ icon: "clock", label: "Expires in 1 hour" }}
      note={{
        icon: "shield-check",
        text: "Didn't ask for this? Ignore this email and consider changing your password.",
      }}
    >
      <EmailText>
        Hi {greetingName(name)}, the link below deletes your account. It only
        works in a browser where you&apos;re logged in.
      </EmailText>
      <EmailAlert
        icon="alert-destructive"
        title="This can't be undone"
        tone="destructive"
      >
        Your profile, sessions and connected accounts are removed for good.
      </EmailAlert>
      <EmailButtons
        buttons={[
          { href: url, label: "Delete my account", variant: "destructive" },
        ]}
      />
      <LinkFallback href={url} />
    </EmailLayout>
  );
}

DeleteAccountEmail.PreviewProps = {
  name: "Alex",
  url: "http://localhost:3000/api/auth/delete-user/callback?token=example",
} satisfies DeleteAccountEmailProps;
