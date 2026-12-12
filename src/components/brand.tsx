import Link from "next/link";
import { CommandIcon } from "lucide-react";

import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

// public/icon.svg, favicon.ico and apple-icon.png draw this same mark.
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground",
        className
      )}
    >
      <CommandIcon className="size-4" aria-hidden="true" />
    </span>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5 font-semibold", className)}
    >
      <BrandMark />
      {siteConfig.name}
    </Link>
  );
}
