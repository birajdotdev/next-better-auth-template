"use client";

import { useState } from "react";
import { MailCheckIcon } from "lucide-react";

import { authClient } from "@/lib/auth/client";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  SECTION_COPY,
  SettingsPanelBody,
} from "@/components/account/settings-panel";

export function DeleteAccountSection() {
  return (
    <SettingsPanelBody {...SECTION_COPY.danger}>
      <DeleteAccountRow />
    </SettingsPanelBody>
  );
}

// Nothing is deleted here: Better Auth emails a link, and following it while
// signed in deletes the account and sends the user to /delete-account.
function DeleteAccountRow() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  async function requestDeletion() {
    setState("sending");
    const { error } = await authClient
      .deleteUser({ callbackURL: "/delete-account?status=deleted" })
      .catch(() => ({ error: { message: undefined } }));

    if (error) {
      toast.error(error.message ?? "Could not send the confirmation email.");
      setState("idle");
      return;
    }
    setState("sent");
    setOpen(false);
  }

  return (
    <Item variant="outline" className="gap-3.5">
      <ItemContent className="basis-64">
        <ItemTitle>Delete your account</ItemTitle>
        <ItemDescription>
          Permanently delete your account, your sign-in methods and everything
          in it.
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {state === "sent" ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MailCheckIcon aria-hidden="true" className="size-4 shrink-0" />
            Check your email for a link to confirm. It expires in 1 hour.
          </p>
        ) : (
          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger
              render={<Button variant="destructive" className="max-md:h-9" />}
            >
              Delete account
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  We&apos;ll email you a link to confirm. Your account is
                  deleted only when you open it in this browser while signed in.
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
                  {state === "sending" && <Spinner data-icon="inline-start" />}
                  Email me the link
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </ItemActions>
    </Item>
  );
}
