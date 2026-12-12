"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormAlert } from "@/components/form-alert";

export const PROVIDERS = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "github", label: "GitHub", Icon: GitHubIcon },
] as const;

export type ProviderId = (typeof PROVIDERS)[number]["id"];

// Codes Better Auth or the provider puts in ?error= after a failed redirect.
const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Sign-in was cancelled.",
  account_not_linked:
    "An account with this email already exists. Log in with your email and password instead.",
  email_not_found:
    "Your account didn't share an email address, which is required to sign in.",
};
const DEFAULT_ERROR_MESSAGE = "Could not sign in. Please try again.";

/**
 * The auth card's one error alert, shown above the form. `error` is the latest
 * attempt's error, from either the form or the social buttons. Without one, it
 * shows the error a failed social sign-in redirected back with, until the user
 * makes a new attempt (`showCallbackError` false).
 */
export function AuthErrorAlert({
  error,
  showCallbackError,
}: {
  error: string | null;
  showCallbackError: boolean;
}) {
  if (error) return <FormAlert message={error} />;
  if (!showCallbackError) return null;

  return (
    <Suspense>
      <CallbackError />
    </Suspense>
  );
}

export function SocialAuthButtons({
  onStart,
  onError,
}: {
  /** Called when a sign-in starts, so the card can clear older errors. */
  onStart: () => void;
  /** Called when the request fails before the redirect to the provider. */
  onError: (message: string) => void;
}) {
  // A failed sign-in returns to the page it started from.
  const pathname = usePathname();
  const [pending, setPending] = useState<ProviderId | null>(null);

  // Going back from the provider can restore this page from the back/forward
  // cache with the buttons still disabled.
  useEffect(() => {
    function reset(event: PageTransitionEvent) {
      if (event.persisted) setPending(null);
    }
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function handleSignIn(provider: ProviderId) {
    setPending(provider);
    onStart();

    // On success the client redirects to the provider, so stay pending.
    const { error } = await signIn
      .social({
        provider,
        callbackURL: "/dashboard",
        errorCallbackURL: pathname,
      })
      // A network failure throws instead of returning an error.
      .catch(() => ({ error: { message: undefined } }));

    if (error) {
      onError(error.message ?? DEFAULT_ERROR_MESSAGE);
      setPending(null);
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {PROVIDERS.map(({ id, label, Icon }) => (
        <Button
          key={id}
          variant="outline"
          type="button"
          size="lg"
          disabled={pending !== null}
          onClick={() => handleSignIn(id)}
        >
          {pending === id ? <Spinner /> : <Icon />}
          {label}
        </Button>
      ))}
    </div>
  );
}

// Separate so that useSearchParams doesn't keep the buttons out of the
// prerendered HTML.
function CallbackError() {
  const error = useSearchParams().get("error");
  if (!error) return null;

  return <FormAlert message={ERROR_MESSAGES[error] ?? DEFAULT_ERROR_MESSAGE} />;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2-1.9 3.3-4.7 3.3-8Z"
      />
      <path
        fill="#34A853"
        d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}
