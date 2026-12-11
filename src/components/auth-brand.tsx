import Link from "next/link"
import { CommandIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function AuthBrand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5 font-semibold", className)}
    >
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <CommandIcon className="size-4" />
      </span>
      Acme Inc.
    </Link>
  )
}
