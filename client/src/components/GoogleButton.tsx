import { Button } from "@heroui/react";
import { useState } from "react";
import { authClient } from "../lib/auth/authClient";
import { authErrorMessage } from "../lib/auth/authErrors";

function GoogleLogo() {
	return (
		<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
			<path
				fill="#4285F4"
				d="M23.5 12.27c0-.82-.07-1.6-.21-2.36H12v4.47h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.73z"
			/>
			<path
				fill="#34A853"
				d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
			/>
			<path
				fill="#FBBC05"
				d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.29a12 12 0 0 0 0 10.78l4-3.1z"
			/>
			<path
				fill="#EA4335"
				d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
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
				variant="outline"
				isPending={pending}
				isDisabled={pending}
				onPress={async () => {
					setPending(true);
					setError(null);
					const { error } = await authClient.signIn.social({
						provider: "google",
						callbackURL: `${window.location.origin}/`,
						errorCallbackURL: `${window.location.origin}/sign-in`,
					});
					// On success the browser is navigating to Google.
					if (error) {
						setError(authErrorMessage(error));
						setPending(false);
					}
				}}
			>
				<GoogleLogo />
				Continue with Google
			</Button>
			{error && (
				<p role="alert" className="text-sm text-danger">
					{error}
				</p>
			)}
		</div>
	);
}
