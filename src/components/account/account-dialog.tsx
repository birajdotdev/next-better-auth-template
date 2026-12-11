"use client"

import { useRouter } from "next/navigation"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"

const TITLE = "Account settings"
const DESCRIPTION = "Manage your profile, how you sign in, and your devices."

// The account settings over the page the user came from: a dialog on larger
// screens, a drawer on phones. It only shows for in-app navigation to
// /dashboard/account; loading that URL renders the full page instead.
// Closing goes back in history, which takes the URL back with it.
export function AccountDialog({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const isMobile = useIsMobile()

  function onOpenChange(open: boolean) {
    if (!open) router.back()
  }

  if (isMobile) {
    return (
      <Drawer open onOpenChange={onOpenChange} showSwipeHandle>
        <DrawerContent className="h-(--drawer-content-max-height)">
          <DrawerHeader>
            <DrawerTitle>{TITLE}</DrawerTitle>
            <DrawerDescription>{DESCRIPTION}</DrawerDescription>
          </DrawerHeader>
          {children}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[min(36rem,calc(100dvh-4rem))] gap-0 overflow-hidden p-0 sm:max-w-3xl"
      >
        <DialogTitle className="sr-only">{TITLE}</DialogTitle>
        <DialogDescription className="sr-only">{DESCRIPTION}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  )
}
