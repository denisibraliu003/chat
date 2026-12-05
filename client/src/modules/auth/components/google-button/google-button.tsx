import { If, Switch } from "@commonkit/conditional";
import { Button, Spinner } from "@heroui/react";
import { useState } from "react";

import { GoogleLogo } from "~/modules/auth/components/google-logo/google-logo";
import { authErrorMessage } from "~/modules/auth/utils/auth-errors";
import { authClient } from "~/shared/lib/auth/auth-client";

/** Starts the Google OAuth flow: home on success, `/sign-in?error=…` on failure. */
export function GoogleButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="tertiary"
        fullWidth
        className="h-11 rounded-full bg-foreground text-background hover:bg-foreground/90 md:h-10"
        isPending={pending}
        onPress={async () => {
          setPending(true);
          setError(null);
          try {
            const { error: signInError } = await authClient.signIn.social({
              provider: "google",
              callbackURL: `${window.location.origin}/`,
              errorCallbackURL: `${window.location.origin}/sign-in`,
            });
            // Keep the button pending while the browser navigates to Google.
            if (!signInError) return;
            setError(authErrorMessage(signInError));
          } catch {
            setError(authErrorMessage(null));
          }
          setPending(false);
        }}
      >
        <Switch>
          <Switch.Case condition={pending}>
            <Spinner color="current" size="sm" />
          </Switch.Case>
          <Switch.Default>
            <GoogleLogo />
          </Switch.Default>
        </Switch>
        Sign in with Google
      </Button>
      <If condition={error !== null}>
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      </If>
    </div>
  );
}
