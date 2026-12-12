import type { ReactNode } from "react";
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  pixelBasedPreset,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
  type TailwindConfig,
} from "react-email";

import { appUrl } from "@/lib/app-url";
import { siteConfig } from "@/lib/site";

// Images need an absolute URL that email clients can reach, so the logo and
// icons are served by the app itself from public/. Recipients can't load
// them from localhost, so they only show in real inboxes once the app is
// deployed. Previews link the production domain too, which isn't behind
// Vercel's deployment protection.
const baseUrl = appUrl;

// The app's light theme in hex: email clients don't understand oklch() or
// CSS variables. Keep these in step with src/app/globals.css.
const tailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: {
        background: "#ffffff",
        canvas: "#fafafa",
        foreground: "#0a0a0a",
        muted: "#f5f5f5",
        "muted-foreground": "#737373",
        border: "#e5e5e5",
        primary: "#171717",
        "primary-foreground": "#fafafa",
        destructive: "#dc2626",
        "destructive-muted": "#fef2f2",
      },
    },
  },
} satisfies TailwindConfig;

// Inter where it's installed, as in the app; otherwise the system UI font.
// Web fonts aren't loaded: most email clients ignore them.
const fontFamily =
  'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const monoFamily =
  'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

// shadcn's shadow-sm. Outlook ignores it, which is fine.
const shadowSm = "0 1px 2px 0 rgba(0, 0, 0, 0.05)";

/** PNGs in public/email/icons, made by `pnpm email:icons`. */
export type EmailIconName =
  | "mail-check"
  | "key-round"
  | "user-round-check"
  | "trash-destructive"
  | "clock"
  | "mail"
  | "log-in"
  | "alert-destructive"
  | "info"
  | "shield-check";

function Icon({
  name,
  size,
  className,
}: {
  name: EmailIconName;
  size: number;
  className?: string;
}) {
  if (!baseUrl) return null;
  return (
    <Img
      src={`${baseUrl}/email/icons/${name}.png`}
      width={size}
      height={size}
      alt=""
      className={className}
    />
  );
}

/**
 * The frame every email shares, laid out like a shadcn Card: the app's logo
 * and name above; a card with an icon, title, description and optional
 * badge, then the content, then a muted footer note; and a footer line.
 */
export function EmailLayout({
  preview,
  icon,
  tone = "default",
  heading,
  description,
  badge,
  note,
  children,
}: {
  /** Inbox preview text shown after the subject. Keep it under 90 characters. */
  preview: string;
  icon: EmailIconName;
  /** "destructive" tints the icon tile red, for actions that can't be undone. */
  tone?: "default" | "destructive";
  heading: string;
  description: string;
  badge?: { icon: EmailIconName; label: string };
  /** The "didn't ask for this?" line in the card's footer. */
  note: { icon: EmailIconName; text: string };
  children: ReactNode;
}) {
  return (
    <Html lang="en">
      <Tailwind config={tailwindConfig}>
        <Head>
          {/* Lets mobile clients that honour it lay the email out at phone width. */}
          <meta name="viewport" content="width=device-width, initial-scale=1" />
        </Head>
        <Body
          className="bg-canvas m-0 py-12 text-foreground"
          style={{ fontFamily }}
        >
          <Preview>{preview}</Preview>
          <Container className="mx-auto max-w-[552px] px-4">
            <Section className="mb-6">
              <Row>
                {baseUrl && (
                  <Column className="w-[38px] align-middle">
                    <Img
                      src={`${baseUrl}/apple-icon.png`}
                      width="28"
                      height="28"
                      alt=""
                      className="rounded-lg"
                    />
                  </Column>
                )}
                <Column className="align-middle text-[15px] leading-5 font-semibold tracking-[-0.01em]">
                  {siteConfig.name}
                </Column>
              </Row>
            </Section>

            <Section
              className="rounded-xl border border-solid border-border bg-background"
              style={{ boxShadow: shadowSm }}
            >
              <Section className="px-8 pt-8 pb-6">
                {baseUrl && (
                  <table role="presentation" cellPadding={0} cellSpacing={0}>
                    <tbody>
                      <tr>
                        <td
                          align="center"
                          className={`h-10 w-10 rounded-[10px] align-middle ${
                            tone === "destructive"
                              ? "bg-destructive-muted"
                              : "bg-muted"
                          }`}
                        >
                          <Icon name={icon} size={20} className="mx-auto" />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
                <Heading
                  as="h1"
                  className={`mb-0 text-[22px] leading-7 font-semibold tracking-[-0.02em] text-foreground ${
                    baseUrl ? "mt-4" : "mt-0"
                  }`}
                >
                  {heading}
                </Heading>
                <Text className="mt-1.5 mb-0 text-sm leading-5 text-muted-foreground">
                  {description}
                </Text>
                {badge && (
                  <Text className="mt-4 mb-0 text-xs leading-[18px]">
                    <span className="inline-block rounded-md bg-muted px-2 py-0.5 font-medium text-primary">
                      <Icon
                        name={badge.icon}
                        size={12}
                        className="mr-1.5 inline-block align-[-1px]"
                      />
                      {badge.label}
                    </span>
                  </Text>
                )}
              </Section>
              <Hr className="m-0 border-0 border-t border-solid border-border" />
              <Section className="px-8 pt-6 pb-3">{children}</Section>
              <Section className="bg-canvas rounded-b-[11px] border-0 border-t border-solid border-border px-8 py-4">
                <Row>
                  {baseUrl && (
                    <Column className="w-[26px] align-top">
                      <Icon name={note.icon} size={16} className="mt-0.5" />
                    </Column>
                  )}
                  <Column className="align-top">
                    <Text className="m-0 text-[13px] leading-5 text-muted-foreground">
                      {note.text}
                    </Text>
                  </Column>
                </Row>
              </Section>
            </Section>

            <Text className="mx-1 mt-6 mb-0 text-xs leading-[18px] text-muted-foreground">
              You received this email because of activity on your{" "}
              {siteConfig.name} account.
              {baseUrl && (
                <>
                  {" "}
                  {/* Plain text would print the domain and then the URL. */}
                  <Link
                    href={baseUrl}
                    className="text-muted-foreground underline"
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

/** Body copy: 16px, as email clients on phones need. */
export function EmailText({ children }: { children: ReactNode }) {
  return (
    <Text className="mt-0 mb-5 text-base leading-[26px] text-foreground">
      {children}
    </Text>
  );
}

/** The greeting's name, or "there" for an account with no name. */
export function greetingName(name: string) {
  return name.trim() || "there";
}

const buttonVariants = {
  default: "bg-primary text-primary-foreground py-[11px]",
  destructive: "bg-destructive text-white py-[11px]",
  // One pixel less padding for the border, so every variant is 40px tall.
  outline:
    "border border-solid border-border bg-background text-foreground py-[10px]",
};

/** A row of shadcn-style buttons. Put the main action first. */
export function EmailButtons({
  buttons,
}: {
  buttons: {
    href: string;
    label: string;
    variant?: keyof typeof buttonVariants;
  }[];
}) {
  return (
    <Section className="mb-5">
      {buttons.map(({ href, label, variant = "default" }, index) => (
        <Button
          key={href}
          href={href}
          className={`box-border inline-block rounded-lg px-5 text-sm leading-[18px] font-medium no-underline ${
            buttonVariants[variant]
          } ${index < buttons.length - 1 ? "mr-2" : ""}`}
          style={variant === "outline" ? { boxShadow: shadowSm } : undefined}
        >
          {label}
        </Button>
      ))}
    </Section>
  );
}

/**
 * The button's URL in a muted box, for clients that block the button and for
 * people who'd rather check where a link goes.
 */
export function LinkFallback({ href }: { href: string }) {
  return (
    // The plain-text version already prints the URL after the button.
    <Section
      className="bg-canvas mb-5 rounded-lg border border-solid border-border px-[14px] py-3"
      data-skip-in-text
    >
      <Text className="m-0 text-xs leading-4 text-muted-foreground">
        Button not working? Paste this link into your browser:
      </Text>
      <Link
        href={href}
        className="mt-1 block text-xs leading-[18px] break-all text-foreground no-underline"
        style={{ fontFamily: monoFamily }}
      >
        {href}
      </Link>
    </Section>
  );
}

/** A shadcn Alert: an icon, a short title and a line of detail. */
export function EmailAlert({
  icon,
  title,
  tone = "default",
  children,
}: {
  icon: EmailIconName;
  title: string;
  tone?: "default" | "destructive";
  children: ReactNode;
}) {
  return (
    <Section className="mb-5 rounded-[10px] border border-solid border-border px-4 py-3">
      <Row>
        {baseUrl && (
          <Column className="w-[28px] align-top">
            <Icon name={icon} size={16} className="mt-0.5" />
          </Column>
        )}
        <Column className="align-top">
          <Text
            className={`m-0 text-sm leading-5 font-medium ${
              tone === "destructive" ? "text-destructive" : "text-foreground"
            }`}
          >
            {title}
          </Text>
          <Text className="mt-0.5 mb-0 text-sm leading-5 text-muted-foreground">
            {children}
          </Text>
        </Column>
      </Row>
    </Section>
  );
}
