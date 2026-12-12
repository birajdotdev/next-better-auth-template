import type { ReactNode } from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  pixelBasedPreset,
  Preview,
  Section,
  Tailwind,
  Text,
  type TailwindConfig,
} from "react-email";

import { siteConfig } from "@/lib/site";

// Images need an absolute URL that email clients can reach, so the logo is
// served by the app itself from public/. Recipients can't load it from
// localhost, so it only shows in real inboxes once the app is deployed.
const baseUrl = process.env.BETTER_AUTH_URL ?? "";

// The app's light theme in hex: email clients don't understand oklch() or
// CSS variables. Keep these in step with src/app/globals.css.
const tailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        background: "#ffffff",
        canvas: "#f5f5f5",
        foreground: "#0a0a0a",
        muted: "#525252",
        border: "#e5e5e5",
        primary: "#171717",
        "primary-foreground": "#fafafa",
        destructive: "#dc2626",
      },
    },
  },
} satisfies TailwindConfig;

const fontFamily =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/**
 * The frame every email shares: logo and app name, a white card with the
 * heading and content, then a footer.
 */
export function EmailLayout({
  preview,
  heading,
  children,
}: {
  /** Inbox preview text shown after the subject. Keep it under 90 characters. */
  preview: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <Html lang="en">
      <Tailwind config={tailwindConfig}>
        <Head />
        <Body className="bg-canvas m-0 py-10" style={{ fontFamily }}>
          <Preview>{preview}</Preview>
          <Container className="mx-auto max-w-[480px] px-4">
            <Section className="mb-6">
              <table role="presentation" cellPadding={0} cellSpacing={0}>
                <tbody>
                  <tr>
                    {baseUrl && (
                      <td className="pr-3 align-middle">
                        <Img
                          src={`${baseUrl}/apple-icon.png`}
                          width="32"
                          height="32"
                          alt=""
                          className="rounded-lg"
                        />
                      </td>
                    )}
                    <td className="align-middle text-base font-semibold text-foreground">
                      {siteConfig.name}
                    </td>
                  </tr>
                </tbody>
              </table>
            </Section>
            <Section className="rounded-xl border border-solid border-border bg-background px-8 py-8">
              <Heading
                as="h1"
                className="mt-0 mb-4 text-2xl leading-8 font-semibold text-foreground"
              >
                {heading}
              </Heading>
              {children}
            </Section>
            <Text className="mx-2 mt-6 mb-0 text-xs leading-5 text-muted">
              You received this email because of activity on your{" "}
              {siteConfig.name} account.
              {baseUrl && (
                <>
                  {" "}
                  {/* Plain text would print the domain and then the URL. */}
                  <Link
                    href={baseUrl}
                    className="text-muted underline"
                    data-skip-in-text
                  >
                    {baseUrl.replace(/^https?:\/\//, "")}
                  </Link>
                </>
              )}
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

export function EmailText({ children }: { children: ReactNode }) {
  return (
    <Text className="mt-0 mb-4 text-base leading-6 text-foreground">
      {children}
    </Text>
  );
}

/** Small, muted text for the lines after the button. */
export function EmailNote({ children }: { children: ReactNode }) {
  return (
    <Text className="mt-0 mb-3 text-sm leading-5 text-muted">{children}</Text>
  );
}

export function Greeting({ name }: { name: string }) {
  return <EmailText>Hi {name.trim() || "there"},</EmailText>;
}

/**
 * The email's one main action, followed by the raw URL for clients that
 * block the button and for people who'd rather check where a link goes.
 */
export function EmailAction({
  href,
  children,
  destructive = false,
}: {
  href: string;
  children: ReactNode;
  destructive?: boolean;
}) {
  return (
    <>
      <Section className="my-6">
        <Button
          href={href}
          className={`box-border block rounded-lg px-5 py-3 text-center text-base font-semibold no-underline ${
            destructive
              ? "bg-destructive text-white"
              : "bg-primary text-primary-foreground"
          }`}
        >
          {children}
        </Button>
      </Section>
      {/* The plain-text version already prints the URL after the button. */}
      <Section data-skip-in-text>
        <EmailNote>
          If the button doesn&apos;t work, copy this link into your browser:
          <br />
          <Link href={href} className="break-all text-muted underline">
            {href}
          </Link>
        </EmailNote>
      </Section>
      <Hr className="my-6 border-0 border-t border-solid border-border" />
    </>
  );
}
