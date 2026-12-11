"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

export const ACCOUNT_SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "password", label: "Password" },
  { id: "connections", label: "Connected accounts" },
  { id: "sessions", label: "Sessions" },
  { id: "danger", label: "Danger zone", destructive: true },
] as const

export type AccountSectionId = (typeof ACCOUNT_SECTIONS)[number]["id"]

// Highlights the section nearest the top of the viewport as the page scrolls.
export function AccountSectionNav({ className }: { className?: string }) {
  const [active, setActive] = useState<AccountSectionId>("profile")

  useEffect(() => {
    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        const first = ACCOUNT_SECTIONS.find(({ id }) => visible.has(id))
        if (first) setActive(first.id)
      },
      { rootMargin: "0px 0px -60% 0px" }
    )
    for (const { id } of ACCOUNT_SECTIONS) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <nav aria-label="Account sections" className={className}>
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {ACCOUNT_SECTIONS.map((section) => (
          <li key={section.id} className="shrink-0">
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "location" : undefined}
              onClick={() => setActive(section.id)}
              className={cn(
                "flex h-9 items-center rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                "aria-[current]:bg-muted aria-[current]:font-medium aria-[current]:text-foreground",
                "destructive" in section &&
                  "text-destructive hover:text-destructive aria-[current]:text-destructive"
              )}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
