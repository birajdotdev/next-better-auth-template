"use client"

import { useState } from "react"
import { MailCheckIcon } from "lucide-react"

import { authClient } from "@/lib/auth/client"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

// Nothing is deleted here: Better Auth emails a link, and following it while
// signed in deletes the account and sends the user to the home page.
export function DeleteAccountCard() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")

  async function requestDeletion() {
    setState("sending")
    const { error } = await authClient
      .deleteUser({ callbackURL: "/" })
      .catch(() => ({ error: { message: undefined } }))

    if (error) {
      toast.error(error.message ?? "Could not send the confirmation email.")
      setState("idle")
      return
    }
    setState("sent")
    setOpen(false)
  }

  return (
    <Card className="ring-destructive/30 [--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="font-semibold text-destructive">
          Danger zone
        </CardTitle>
        <CardDescription>Actions here can&apos;t be undone.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-destructive/30 p-4">
          <div className="flex flex-[1_1_16rem] flex-col gap-0.5">
            <p className="text-sm font-medium">Delete account</p>
            <p className="text-sm text-muted-foreground">
              Permanently delete your account, your sign-in methods and
              everything in it.
            </p>
          </div>
          {state === "sent" ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <MailCheckIcon aria-hidden="true" className="size-4" />
              Check your email for a link to confirm. It expires in 1 hour.
            </p>
          ) : (
            <AlertDialog open={open} onOpenChange={setOpen}>
              <AlertDialogTrigger render={<Button variant="destructive" />}>
                Delete account
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    We&apos;ll email you a link to confirm. Your account is
                    deleted only when you open it in this browser while signed
                    in.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={state === "sending"}>
                    Cancel
                  </AlertDialogCancel>
                  <Button
                    variant="destructive"
                    disabled={state === "sending"}
                    onClick={requestDeletion}
                  >
                    {state === "sending" && (
                      <Spinner data-icon="inline-start" />
                    )}
                    Email me the link
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
