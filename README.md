# Next.js + Better Auth Template

A starter for Next.js 16 apps with complete authentication built on [Better Auth](https://better-auth.com), Postgres and Drizzle ORM, plus a dashboard and account settings UI built with shadcn/ui.

## Features

- **Email and password** sign-up and login, with required email verification
- **Password reset** by emailed link; resetting signs out every device
- **Social login** with Google and GitHub
- **Account settings page**: edit profile, change password, manage active sessions, link and unlink social accounts, and delete the account (confirmed by email)
- **Account-enumeration safe** sign-up: a taken email gets the same response, and its owner is emailed instead
- **Rate limiting** stored in Postgres, so it holds across serverless instances
- **Route protection** in `src/proxy.ts`, with a real session check in `requireUser()` (`src/lib/auth/session.ts`)
- **Transactional email** through Resend, with templates built in [React Email](https://react.email) and a local preview server; without an API key, emails are printed to the server console in development
- **Dashboard** with sidebar, charts and a data table, plus light and dark themes

## Stack

Next.js 16 (App Router, React 19, React Compiler) · Better Auth · Drizzle ORM · Postgres (Neon works out of the box) · Resend · React Email · Tailwind CSS 4 · shadcn/ui · TanStack Form · Zod · pnpm

## Getting started

1. **Create your repo** with GitHub's **Use this template** button, then clone it and install dependencies:

   ```bash
   pnpm install
   ```

2. **Set environment variables.** Copy the example file and fill it in:

   ```bash
   cp .env.example .env.local
   pnpm auth:secret   # prints a value for BETTER_AUTH_SECRET
   ```

   | Variable                                    | Required   | Notes                                                                                                |
   | ------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------- |
   | `DATABASE_URL`                              | Yes        | Pooled Postgres connection, used at runtime                                                          |
   | `DATABASE_URL_UNPOOLED`                     | Yes        | Direct connection, used by drizzle-kit for migrations                                                |
   | `BETTER_AUTH_SECRET`                        | Yes        | At least 32 random characters                                                                        |
   | `BETTER_AUTH_URL`                           | No         | The app's URL. Defaults to `http://localhost:3000`; detected on Vercel. Set it on other hosts        |
   | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For Google | Callback URL: `<app URL>/api/auth/callback/google`                                                   |
   | `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | For GitHub | Callback URL: `<app URL>/api/auth/callback/github`                                                   |
   | `RESEND_API_KEY`                            | Production | Without it, emails are logged to the console in development                                          |
   | `RESEND_EMAIL_DOMAIN`                       | Production | Domain verified in Resend; emails come from `noreply@<domain>`. Set by the Vercel Resend integration |

3. **Create the database tables:**

   ```bash
   pnpm db:migrate
   ```

4. **Start the dev server:**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) and sign up. Without `RESEND_API_KEY`, the verification link appears in the terminal.

## Scripts

| Script               | What it does                                                        |
| -------------------- | ------------------------------------------------------------------- |
| `pnpm dev`           | Start the dev server                                                |
| `pnpm build`         | Production build                                                    |
| `pnpm lint`          | Run ESLint                                                          |
| `pnpm format`        | Format with Prettier                                                |
| `pnpm email:dev`     | Preview the email templates at http://localhost:3001                |
| `pnpm email:icons`   | Regenerate the email icons in `public/email/icons/`                 |
| `pnpm auth:generate` | Regenerate `src/lib/db/schema/auth.ts` from the Better Auth options |
| `pnpm auth:secret`   | Generate a `BETTER_AUTH_SECRET`                                     |
| `pnpm db:generate`   | Create a migration from schema changes                              |
| `pnpm db:migrate`    | Apply migrations                                                    |
| `pnpm db:push`       | Push the schema straight to the database (handy for prototyping)    |

## Project structure

```
src/
├── app/
│   ├── (auth)/            # login, signup, forgot/reset password, verify email
│   ├── api/auth/[...all]/ # Better Auth route handler
│   └── dashboard/         # protected dashboard and account settings
├── emails/                # React Email templates; shared layout in _components/
├── components/            # app components; shadcn/ui primitives in ui/
├── lib/
│   ├── auth/              # Better Auth options, server and client instances, session helpers
│   ├── db/                # Drizzle client, schema and migrations
│   ├── email.ts           # renders a template and sends it through Resend
│   └── site.ts            # app name and description
└── proxy.ts               # redirects for protected and auth pages
```

## Customizing

- **Branding:** change the app name and description in `src/lib/site.ts`, and the icons in `public/`.
- **Auth options and plugins:** edit `src/lib/auth/options.ts`. If a plugin adds tables, run `pnpm auth:generate` and then `pnpm db:generate` to create a migration.
- **Emails:** templates live in `src/emails/` and share a shadcn-style card layout and building blocks (buttons, alert, link box) in `src/emails/_components/email-layout.tsx`. Its colors are hex copies of the theme in `globals.css`, because email clients don't support `oklch()` or CSS variables. Icons are PNGs, since Gmail and Outlook don't show SVG: add a Lucide icon to `scripts/email-icons.mts` and run `pnpm email:icons`. Run `pnpm email:dev` to preview the templates; with the app running on port 3000 the logo and icons load too. To send a new email, add a template with `PreviewProps` and call `sendEmail({ to, subject, react })`.
- **Your own tables:** add them under `src/lib/db/schema/` and export them from `schema/index.ts`. `demo.ts` is a placeholder you can delete.
- **Social providers:** remove a provider from `socialProviders` in `options.ts` and its button in `src/components/social-auth-buttons.tsx` if you don't need it.

## Deploying

Any host that runs Next.js works. Set the same environment variables there, and add the production callback URLs to your Google and GitHub OAuth apps. On Vercel, leave `BETTER_AUTH_URL` unset: the production domain (your custom domain once you add one) and each deployment's preview URLs are read from Vercel's system environment variables, and auth only answers on those hosts. On other hosts, set `BETTER_AUTH_URL` to your production URL. To sign in with Google or GitHub on a preview, add its callback URL to the OAuth app too. Run `pnpm db:migrate` against the production database before the first deploy.
