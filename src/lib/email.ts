import type { ReactElement } from "react";
import { render } from "react-email";
import { Resend } from "resend";

import { siteConfig } from "@/lib/site";

type Email = {
  to: string;
  subject: string;
  /** A template from src/emails, rendered to both HTML and plain text. */
  react: ReactElement;
};

// Send from a domain verified in Resend (the Vercel Resend integration sets
// RESEND_EMAIL_DOMAIN). Without one, fall back to Resend's shared test
// sender, which only delivers to your own Resend account's address.
const domain = process.env.RESEND_EMAIL_DOMAIN;
const from = domain
  ? `${siteConfig.name} <noreply@${domain}>`
  : `${siteConfig.name} <onboarding@resend.dev>`;

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

/**
 * Sends an email through Resend. Without RESEND_API_KEY it prints the email
 * to the server console instead, so auth flows still work locally.
 */
export async function sendEmail({ to, subject, react }: Email) {
  const [html, text] = await Promise.all([
    render(react),
    render(react, { plainText: true }),
  ]);

  if (!resend) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set, so the email can't be sent.");
    }
    console.info(`\n[email] To: ${to}\n[email] Subject: ${subject}\n${text}\n`);
    return;
  }

  const { error } = await resend.emails.send({ from, to, subject, html, text });
  if (error) {
    throw new Error(`Could not send "${subject}": ${error.message}`);
  }
}
