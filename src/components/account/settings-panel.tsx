import { cn } from "@/lib/utils";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// The inside of one section's card on the account page: the section's title
// and description over its content, and an optional footer for its actions.

// Shared by each section and its loading state, so the heading doesn't move
// when the data arrives.
export const SECTION_COPY = {
  profile: {
    title: "Profile",
    description: "How you appear across the app.",
  },
  password: {
    title: "Password",
    description: "Change the password you use to sign in with your email.",
  },
  "two-factor": {
    title: "Two-factor authentication",
    description:
      "Ask for a code as well as your password when you log in with your email.",
  },
  connections: {
    title: "Connected accounts",
    description: "Sign in faster with an account you already use.",
  },
  sessions: {
    title: "Sessions",
    description:
      "Devices where you're signed in. Sign out any you don't recognize, then change your password.",
  },
  danger: {
    title: "Delete account",
    description: "Actions here can't be undone.",
  },
} as const;

export type SectionId = keyof typeof SECTION_COPY;

export function SettingsPanelSkeleton({ section }: { section: SectionId }) {
  return (
    <SettingsPanelBody {...SECTION_COPY[section]} aria-busy="true">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-14 rounded-lg" />
        <Skeleton className="h-14 rounded-lg" />
      </div>
    </SettingsPanelBody>
  );
}

export function SettingsPanelBody({
  title,
  description,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  title: string;
  description: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-6 py-6", className)} {...props}>
      <CardHeader>
        <CardTitle>
          <h3>{title}</h3>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">{children}</CardContent>
    </div>
  );
}

export function SettingsPanelFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <CardFooter
      className={cn(
        "flex-col-reverse gap-2 py-4 md:flex-row md:justify-end",
        className
      )}
      {...props}
    />
  );
}
