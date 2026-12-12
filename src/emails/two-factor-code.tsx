import { Section, Text } from "react-email";

import { TWO_FACTOR } from "@/lib/auth/two-factor";
import { siteConfig } from "@/lib/site";

import {
  EmailLayout,
  EmailText,
  greetingName,
} from "./_components/email-layout";

export type TwoFactorCodeEmailProps = {
  name: string;
  code: string;
};

const monoFamily =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

export default function TwoFactorCodeEmail({
  name,
  code,
}: TwoFactorCodeEmailProps) {
  return (
    <EmailLayout
      preview={`Your ${siteConfig.name} sign-in code is ${code}. It expires in ${TWO_FACTOR.otpMinutes} minutes.`}
      icon="shield-check"
      heading="Your sign-in code"
      description={`Enter this code to finish signing in to your ${siteConfig.name} account.`}
      badge={{
        icon: "clock",
        label: `Expires in ${TWO_FACTOR.otpMinutes} minutes`,
      }}
      note={{
        icon: "key-round",
        text: "Didn't try to sign in? Someone may know your password. Change it now, then sign out your other devices.",
      }}
    >
      <EmailText>
        Hi {greetingName(name)}, here&apos;s the code you asked for. It works
        once.
      </EmailText>
      <Section className="bg-canvas mb-5 rounded-lg border border-solid border-border px-4 py-5 text-center">
        <Text
          className="m-0 text-[32px] leading-10 font-semibold tracking-[0.3em] text-foreground"
          style={{ fontFamily: monoFamily }}
        >
          {code}
        </Text>
      </Section>
    </EmailLayout>
  );
}

TwoFactorCodeEmail.PreviewProps = {
  name: "Alex",
  code: "482913",
} satisfies TwoFactorCodeEmailProps;
