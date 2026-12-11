"use client"

import { useEffect, useState } from "react"
import { MailCheckIcon } from "lucide-react"

import { authClient } from "@/lib/auth/client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/** Better Auth allows 3 sends a minute, so space them out. */
const RESEND_COOLDOWN_SECONDS = 30

/** The page Better Auth sends people to after they follow a verification link. */
export function verifyEmailCallbackURL() {
  return `${window.location.origin}/verify-email`
}

/**
 * Shown after an email with a link has been sent: an icon, a heading, a
 * message naming the address, and the actions passed as children.
 */
export function CheckEmail({
  title = "Check your email",
  children,
  actions,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  title?: string
  actions: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-muted">
          <MailCheckIcon className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground" role="status">
          {children}
        </p>
      </div>
      <div className="flex flex-col gap-3">{actions}</div>
    </div>
  )
}

type ResendState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "cooldown"; secondsLeft: number; message: string }

/** Sends another verification link, then waits before allowing another. */
export function ResendVerificationButton({ email }: { email: string }) {
  // Start in cooldown: an email has only just been sent.
  const [state, setState] = useState<ResendState>({
    kind: "cooldown",
    secondsLeft: RESEND_COOLDOWN_SECONDS,
    message: "",
  })

  const cooling = state.kind === "cooldown" && state.secondsLeft > 0
  useEffect(() => {
    if (!cooling) return
    const timer = setInterval(() => {
      setState((current) =>
        current.kind === "cooldown"
          ? { ...current, secondsLeft: Math.max(current.secondsLeft - 1, 0) }
          : current
      )
    }, 1000)
    return () => clearInterval(timer)
  }, [cooling])

  async function resend() {
    setState({ kind: "sending" })
    const { error } = await authClient
      .sendVerificationEmail({ email, callbackURL: verifyEmailCallbackURL() })
      // A network failure throws instead of returning an error.
      .catch(() => ({ error: { status: 0 } }))

    setState({
      kind: "cooldown",
      secondsLeft: RESEND_COOLDOWN_SECONDS,
      message: !error
        ? "We've sent another link."
        : error.status === 429
          ? "Too many requests. Wait a minute, then try again."
          : "Could not send the email. Please try again.",
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="lg"
        disabled={state.kind === "sending" || cooling}
        onClick={resend}
      >
        {state.kind === "sending" ? (
          <Spinner />
        ) : cooling ? (
          `Resend email in ${state.secondsLeft}s`
        ) : (
          "Resend email"
        )}
      </Button>
      <p
        className="min-h-5 text-center text-sm text-muted-foreground"
        aria-live="polite"
      >
        {state.kind === "cooldown" ? state.message : ""}
      </p>
    </div>
  )
}
