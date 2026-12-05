import { Button, Spinner } from "@heroui/react";
import { useState } from "react";
import { authClient } from "~/lib/auth/authClient";
import { authErrorMessage } from "~/lib/auth/authErrors";

function GoogleLogo() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path
				fill="currentColor"
				d="M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972-3.332 0-6.033-2.701-6.033-6.032s2.701-6.032 6.033-6.032c1.498 0 2.866.549 3.921 1.453l2.814-2.814C17.503 2.988 15.139 2 12.545 2 7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748z"
			/>
		</svg>
	);
}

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
						const { error } = await authClient.signIn.social({
							provider: "google",
							callbackURL: `${window.location.origin}/`,
							errorCallbackURL: `${window.location.origin}/sign-in`,
						});
						// Keep the button pending while the browser navigates to Google.
						if (!error) return;
						setError(authErrorMessage(error));
					} catch {
						setError(authErrorMessage(null));
					}
					setPending(false);
				}}
			>
				{pending ? <Spinner color="current" size="sm" /> : <GoogleLogo />}
				Sign in with Google
			</Button>
			{error && (
				<p role="alert" className="text-sm text-danger">
					{error}
				</p>
			)}
		</div>
	);
}
