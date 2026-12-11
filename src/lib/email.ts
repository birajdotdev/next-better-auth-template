import { Resend } from "resend";

import { siteConfig } from "@/lib/site";

type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

// Resend's shared test sender only delivers to your own Resend account's
// address. Set EMAIL_FROM to an address on a domain you've verified in Resend.
const from = process.env.EMAIL_FROM ?? `${siteConfig.name} <onboarding@resend.dev>`;

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

/**
 * Sends an email through Resend. Without RESEND_API_KEY it prints the email
 * to the server console instead, so auth flows still work locally.
 */
export async function sendEmail(email: Email) {
  if (!resend) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set, so the email can't be sent.");
    }
    console.info(
      `\n[email] To: ${email.to}\n[email] Subject: ${email.subject}\n${email.text}\n`,
    );
    return;
  }

  const { error } = await resend.emails.send({ from, ...email });
  if (error) {
    throw new Error(`Could not send "${email.subject}": ${error.message}`);
  }
}
