import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/*
 * The app's own alert, derived from shadcn's Alert. It lives outside
 * components/ui so that `shadcn apply` and `shadcn add --overwrite`, which
 * reinstall the files there, can't restyle it. Change its look here.
 */

const calloutVariants = cva(
  "group/callout relative grid w-full gap-0.5 rounded-lg border px-3 py-2.5 text-left text-sm has-data-[slot=callout-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2.5 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "border-destructive/30 bg-destructive/10 text-destructive *:data-[slot=callout-description]:text-destructive/90",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Callout({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof calloutVariants>) {
  return (
    <div
      data-slot="callout"
      role="alert"
      className={cn(calloutVariants({ variant }), className)}
      {...props}
    />
  );
}

function CalloutTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="callout-title"
      className={cn(
        "font-medium group-has-[>svg]/callout:col-start-2 [&_a]:underline [&_a]:underline-offset-3",
        className
      )}
      {...props}
    />
  );
}

function CalloutDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="callout-description"
      className={cn(
        "text-sm text-balance text-muted-foreground group-has-[>svg]/callout:col-start-2 md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  );
}

function CalloutAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="callout-action"
      className={cn("absolute top-2 right-2", className)}
      {...props}
    />
  );
}

export {
  Callout,
  CalloutTitle,
  CalloutDescription,
  CalloutAction,
  calloutVariants,
};
