/**
 * Renders the Lucide icons the email templates use to PNGs in
 * public/email/icons/. Gmail and Outlook don't display SVG, so emails need
 * raster icons served by the app. Run `pnpm email:icons` after changing the
 * list below, and commit the PNGs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createElement } from "react";
import {
  ClockIcon,
  InfoIcon,
  KeyRoundIcon,
  LogInIcon,
  MailCheckIcon,
  MailIcon,
  ShieldCheckIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UserRoundCheckIcon,
  type LucideIcon,
} from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

// Colors match the email theme in src/emails/_components/email-layout.tsx.
const foreground = "#0a0a0a";
const muted = "#737373";
const destructive = "#dc2626";

// The file name each template refers to, its icon and its color.
const icons: Record<string, [LucideIcon, string]> = {
  "mail-check": [MailCheckIcon, foreground],
  "key-round": [KeyRoundIcon, foreground],
  "user-round-check": [UserRoundCheckIcon, foreground],
  "trash-destructive": [Trash2Icon, destructive],
  clock: [ClockIcon, foreground],
  mail: [MailIcon, foreground],
  "log-in": [LogInIcon, foreground],
  "alert-destructive": [TriangleAlertIcon, destructive],
  info: [InfoIcon, muted],
  "shield-check": [ShieldCheckIcon, muted],
};

// Drawn at 3x the largest size an email shows (20px), so icons stay sharp
// on high-density screens.
const size = 60;

const outDir = path.join(process.cwd(), "public/email/icons");
await mkdir(outDir, { recursive: true });

for (const [name, [Icon, color]] of Object.entries(icons)) {
  const svg = renderToStaticMarkup(
    createElement(Icon, { size, color, strokeWidth: 2 })
  );
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  await writeFile(path.join(outDir, `${name}.png`), png);
  console.log(`public/email/icons/${name}.png`);
}
