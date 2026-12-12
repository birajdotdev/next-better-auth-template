import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowLeftIcon, MailIcon, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";

import { FieldDescription } from "./ui/field";

/**
 * The card every auth screen sits in: compose AuthCardHeader, CardContent and
 * AuthCardFooter inside it.
 */
export function AuthCard({
  className,
  ...props
}: React.ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn("w-full gap-6 [--card-spacing:--spacing(6)]", className)}
      {...props}
    />
  );
}

const authCardIconVariants = cva(
  "mb-2 flex size-11 items-center justify-center rounded-xl [&_svg]:size-5",
  {
    variants: {
      tone: {
        default: "border bg-background shadow-xs",
        success: "bg-primary text-primary-foreground",
        destructive: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  }
);

/**
 * The centred icon, heading and description. Set `announce` when the card
 * replaces a form after an action, so screen readers read out the result.
 */
export function AuthCardHeader({
  icon: Icon,
  tone,
  title,
  description,
  announce = false,
  className,
  ...props
}: Omit<React.ComponentProps<typeof CardHeader>, "title"> &
  VariantProps<typeof authCardIconVariants> & {
    /** Left out on login and sign-up, where the brand mark sits above. */
    icon?: LucideIcon;
    title: string;
    description: React.ReactNode;
    announce?: boolean;
  }) {
  return (
    <CardHeader
      className={cn("justify-items-center text-center", className)}
      {...props}
    >
      {Icon && (
        <span className={authCardIconVariants({ tone })}>
          <Icon aria-hidden="true" />
        </span>
      )}
      <CardTitle className="text-xl font-semibold tracking-tight">
        <h1>{title}</h1>
      </CardTitle>
      <CardDescription role={announce ? "status" : undefined}>
        {description}
      </CardDescription>
    </CardHeader>
  );
}

/**
 * Stands in for a card that depends on the URL, such as a result read from
 * ?error=, while it streams in: the same frame, an icon, a heading, two lines
 * of description and one button, so the page doesn't jump when it arrives.
 */
export function AuthCardSkeleton() {
  return (
    <AuthCard aria-busy="true">
      <CardHeader className="justify-items-center">
        <Skeleton className="mb-2 size-11 rounded-xl" />
        <Skeleton className="h-7 w-48" />
        <div className="grid w-full justify-items-center gap-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col">
        <Skeleton className="h-9" />
      </CardContent>
    </AuthCard>
  );
}

/** The muted strip under the card for a secondary link or a hint. */
export function AuthCardFooter({
  className,
  ...props
}: React.ComponentProps<typeof CardFooter>) {
  return (
    <CardFooter
      className={cn(
        "justify-center gap-1 py-4 text-center text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

/** A link inside AuthCardFooter's text, such as "Sign up". */
export function AuthFooterLink({
  className,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "font-medium text-foreground underline-offset-4 hover:underline",
        className
      )}
      {...props}
    />
  );
}

/** The terms line under the login and sign-up cards. */
export function AuthTerms() {
  return (
    <FieldDescription className="text-center">
      By continuing, you agree to our <a href="#">Terms of Service</a> and{" "}
      <a href="#">Privacy Policy</a>.
    </FieldDescription>
  );
}

/** A quiet link back to the log in page, for the card footer. */
export function BackToLoginLink() {
  return (
    <Link
      href="/login"
      className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-foreground hover:underline"
    >
      <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
      Back to log in
    </Link>
  );
}

/** The address an email was sent to, with an optional action such as Change. */
export function AuthEmail({
  email,
  action,
}: {
  email: string;
  action?: React.ReactNode;
}) {
  return (
    <Item variant="muted" size="sm" className="flex-nowrap py-1.5 pr-1.5">
      <ItemMedia variant="icon" className="text-muted-foreground">
        <MailIcon aria-hidden="true" />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="block w-full truncate">{email}</ItemTitle>
      </ItemContent>
      {action && <ItemActions>{action}</ItemActions>}
    </Item>
  );
}

/** A short line of supporting detail, such as when a link expires. */
export function AuthNote({
  icon: Icon,
  className,
  children,
  ...props
}: React.ComponentProps<"p"> & { icon: LucideIcon }) {
  return (
    <p
      className={cn("flex gap-2 text-sm text-muted-foreground", className)}
      {...props}
    >
      <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
