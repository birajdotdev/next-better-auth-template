import { Resend } from "resend";

import { siteConfig } from "@/lib/site";

type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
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
export async function sendEmail(email: Email) {
  if (!resend) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set, so the email can't be sent.");
    }
    console.info(
      `\n[email] To: ${email.to}\n[email] Subject: ${email.subject}\n${email.text}\n`
    );
    return;
  }

  const { error } = await resend.emails.send({ from, ...email });
  if (error) {
    throw new Error(`Could not send "${email.subject}": ${error.message}`);
  }
}

/**
 * A short email built around one link: a greeting, a line of intro, the
 * link, then a closing line. Returns both the plain-text and HTML bodies.
 */
export function linkEmail({
  name,
  intro,
  link,
  outro,
}: {
  name: string;
  intro: string;
  link: { label: string; url: string };
  outro: string;
}): Pick<Email, "text" | "html"> {
  return {
    text: `Hi ${name},\n\n${intro}\n\n${link.url}\n\n${outro}`,
    html: [
      `<p>Hi ${escapeHtml(name)},</p>`,
      `<p>${escapeHtml(intro)}</p>`,
      `<p><a href="${escapeHtml(link.url)}">${escapeHtml(link.label)}</a></p>`,
      `<p>${escapeHtml(outro)}</p>`,
    ].join(""),
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
