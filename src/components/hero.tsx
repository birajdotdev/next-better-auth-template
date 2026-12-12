import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { getSessionCookie } from "better-auth/cookies";
import { ArrowRightIcon, ChevronDownIcon, PlusIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Brand } from "@/components/brand";
import { CopyCommand } from "@/components/copy-command";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = ["Product", "Docs", "Pricing", "Changelog"];

const notifications = [
  {
    id: "updates",
    label: "Product updates",
    description: "New features and releases.",
    on: true,
  },
  {
    id: "security",
    label: "Security alerts",
    description: "Sign-ins from new devices.",
    on: true,
  },
  {
    id: "marketing",
    label: "Marketing emails",
    description: "Tips, offers and news.",
    on: false,
  },
];

const members = [
  {
    initials: "SD",
    name: "Sofia Davis",
    email: "m@example.com",
    role: "Owner",
  },
  {
    initials: "JL",
    name: "Jackson Lee",
    email: "p@example.com",
    role: "Member",
  },
  {
    initials: "IN",
    name: "Isabella Nguyen",
    email: "i@example.com",
    role: "Member",
  },
];

function SiteNav() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
        <div className="flex flex-wrap items-center gap-8">
          <Brand />
          <nav aria-label="Main" className="hidden flex-wrap gap-6 md:flex">
            {navLinks.map((label) => (
              <a
                key={label}
                href="#"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {/* The rest of the page is static; only this waits for the cookie. */}
          <Suspense fallback={<SignedOutActions />}>
            <AccountActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

// Only checks that a session cookie is there, so the home page doesn't wait
// on the database. A stale cookie just means /dashboard sends them to log in.
async function AccountActions() {
  const signedIn = getSessionCookie(await headers()) !== null;
  if (!signedIn) return <SignedOutActions />;
  return (
    <Button render={<Link href="/dashboard" />}>
      Dashboard
      <ArrowRightIcon data-icon="inline-end" />
    </Button>
  );
}

function SignedOutActions() {
  return (
    <>
      <Button variant="ghost" render={<Link href="/login" />}>
        Log in
      </Button>
      <Button render={<Link href="/signup" />}>Sign up</Button>
    </>
  );
}

function SignupCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>
          Enter your email below to create your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="hero-email">Email</FieldLabel>
              <Input id="hero-email" type="email" placeholder="m@example.com" />
            </Field>
            <Field>
              <FieldLabel htmlFor="hero-password">Password</FieldLabel>
              <Input id="hero-password" type="password" />
            </Field>
            <Button type="submit" className="w-full">
              Create account
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function NotificationsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what you want to hear about.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {notifications.map((item) => (
          <FieldLabel
            key={item.id}
            htmlFor={`notify-${item.id}`}
            className="*:data-[slot=field]:p-3"
          >
            <Field orientation="horizontal">
              <FieldContent>
                <span className="font-medium">{item.label}</span>
                <FieldDescription>{item.description}</FieldDescription>
              </FieldContent>
              <Switch id={`notify-${item.id}`} defaultChecked={item.on} />
            </Field>
          </FieldLabel>
        ))}
      </CardContent>
    </Card>
  );
}

function TeamCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>Invite your team to collaborate.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {members.map((m) => (
          <div key={m.email} className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarFallback>{m.initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{m.name}</p>
              <p className="truncate text-muted-foreground">{m.email}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              aria-label={`Role for ${m.name}: ${m.role}`}
            >
              {m.role}
              <ChevronDownIcon
                data-icon="inline-end"
                className="text-muted-foreground"
              />
            </Button>
          </div>
        ))}
        <Button variant="outline" className="mt-1 w-full">
          <PlusIcon data-icon="inline-start" />
          Invite member
        </Button>
      </CardContent>
    </Card>
  );
}

export function Hero() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <SiteNav />
      <main>
        <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-20 text-center md:py-24">
          <Badge
            variant="outline"
            className="h-7 gap-2 rounded-full py-0 pr-3 pl-1 text-[13px]"
            render={<a href="#" />}
          >
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
              New
            </span>
            Introducing blocks for every page
            <ArrowRightIcon data-icon="inline-end" />
          </Badge>

          <h1 className="mt-7 max-w-4xl text-4xl leading-[1.05] font-bold tracking-tighter text-balance sm:text-5xl md:text-6xl">
            Build your product UI, without starting from scratch
          </h1>

          <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
            Beautifully designed, accessible components you copy into your app
            and make your own. Open source, open code, and built to be
            customized.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="h-11 px-5"
              render={<Link href="/signup" />}
            >
              Get started
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-11 px-5"
              render={<Link href="/dashboard" />}
            >
              Browse components
            </Button>
          </div>

          <div className="mt-5">
            <CopyCommand command="npx shadcn@latest init" />
          </div>

          <div className="mt-16 w-full rounded-[28px] border bg-muted/40 p-3 text-left">
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              <SignupCard />
              <NotificationsCard />
              <TeamCard />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
