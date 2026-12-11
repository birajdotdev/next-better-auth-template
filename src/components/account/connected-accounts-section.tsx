"use client"

import { Suspense, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { refreshAccountSettings } from "@/app/dashboard/account/actions"
import { authClient } from "@/lib/auth/client"
import {
  SECTION_COPY,
  SettingsPanelBody,
} from "@/components/account/settings-panel"
import { FormAlert } from "@/components/form-alert"
import { PROVIDERS, type ProviderId } from "@/components/social-auth-buttons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

// `id` is Better Auth's account id, which unlinkAccount takes.
export type LinkedAccount = { id: string; providerId: string }

// Codes Better Auth puts in ?error= when linking fails after the redirect.
const LINK_ERRORS: Record<string, string> = {
  access_denied: "Connecting was cancelled.",
  email_does_not_match:
    "That account uses a different email address. You can only connect accounts with the same email as this one.",
  account_already_linked_to_different_user:
    "That account is already connected to a different user.",
}
const DEFAULT_LINK_ERROR = "Could not connect the account. Please try again."

export function ConnectedAccountsSection({
  accounts,
}: {
  accounts: LinkedAccount[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, setPending] = useState<ProviderId | null>(null)
  const [error, setError] = useState<string | null>(null)
  // A ?error= from an earlier attempt stops applying once the user acts.
  const [showCallbackError, setShowCallbackError] = useState(true)

  // Going back from the provider can restore the page with buttons disabled.
  useEffect(() => {
    function reset(event: PageTransitionEvent) {
      if (event.persisted) setPending(null)
    }
    window.addEventListener("pageshow", reset)
    return () => window.removeEventListener("pageshow", reset)
  }, [])

  // Better Auth refuses to remove the only way to sign in.
  const isOnlySignInMethod = accounts.length <= 1

  function start(provider: ProviderId) {
    setPending(provider)
    setError(null)
    setShowCallbackError(false)
  }

  async function connect(provider: ProviderId) {
    start(provider)
    // On success the client redirects to the provider, so stay pending.
    // Coming back is a full page load, which shows the settings as a page
    // open on this section: ?section= on success, ?error= on failure.
    const { error } = await authClient
      .linkSocial({
        provider,
        callbackURL: `${pathname}?section=connections`,
        errorCallbackURL: pathname,
      })
      .catch(() => ({ error: { message: undefined } }))

    if (error) {
      setError(error.message ?? DEFAULT_LINK_ERROR)
      setPending(null)
    }
  }

  async function disconnect(provider: ProviderId, account: LinkedAccount) {
    start(provider)
    const { error } = await authClient
      .unlinkAccount({ accountId: account.id })
      .catch(() => ({ error: { message: undefined } }))
    setPending(null)

    if (error) {
      setError(error.message ?? "Could not disconnect the account.")
      return
    }
    toast.success("Account disconnected.")
    // Drop a leftover ?error= from the URL. Only the page can have one, so
    // the dialog never navigates here.
    if (new URLSearchParams(window.location.search).has("error")) {
      router.replace(pathname)
    }
    await refreshAccountSettings()
  }

  return (
    <SettingsPanelBody {...SECTION_COPY.connections}>
      <div className="flex flex-col gap-4">
        {error ? (
          <FormAlert message={error} />
        ) : (
          showCallbackError && (
            <Suspense>
              <LinkCallbackError />
            </Suspense>
          )
        )}
        <ItemGroup className="gap-3">
          {PROVIDERS.map(({ id, label, Icon }) => {
            const account = accounts.find((a) => a.providerId === id)
            return (
              <Item key={id} variant="outline" className="gap-3.5">
                <ItemMedia
                  variant="icon"
                  className="size-8 rounded-md border bg-background"
                >
                  <Icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    {label}
                    {account && (
                      <Badge variant="secondary">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-emerald-500"
                        />
                        Connected
                      </Badge>
                    )}
                  </ItemTitle>
                  <ItemDescription>
                    {account
                      ? isOnlySignInMethod
                        ? "Your only way to sign in, so it can't be disconnected."
                        : `You can sign in with ${label}.`
                      : "Not connected."}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  {account ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pending !== null || isOnlySignInMethod}
                      onClick={() => disconnect(id, account)}
                    >
                      {pending === id && <Spinner data-icon="inline-start" />}
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={pending !== null}
                      onClick={() => connect(id)}
                    >
                      {pending === id && <Spinner data-icon="inline-start" />}
                      Connect
                    </Button>
                  )}
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
      </div>
    </SettingsPanelBody>
  )
}

function LinkCallbackError() {
  const error = useSearchParams().get("error")
  if (!error) return null
  return <FormAlert message={LINK_ERRORS[error] ?? DEFAULT_LINK_ERROR} />
}
