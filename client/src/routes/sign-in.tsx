import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { AuthLayout } from "~/components/AuthLayout";
import { authClient } from "~/lib/auth/authClient";
import { authErrorMessage } from "~/lib/auth/authErrors";
import { signInSchema } from "~/lib/auth/schemas";
import { sessionQueryOptions } from "~/lib/auth/session";
import { createForm } from "~/lib/form/createForm";

export const Route = createFileRoute("/sign-in")({
	beforeLoad: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		if (session) throw redirect({ to: "/" });
	},
	validateSearch: (search: Record<string, unknown>): { error?: string } =>
		typeof search.error === "string" ? { error: search.error } : {},
	head: () => ({ meta: [{ title: "Sign in | Unified Chat" }] }),
	component: SignIn,
});

const { Form, FormInput, FormSubmit, FormError } = createForm(signInSchema);

function SignIn() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const { error: oauthError } = Route.useSearch();

	return (
		<AuthLayout
			title="Welcome back"
			subtitle="Sign in to your account."
			switchPrompt="Don't have an account?"
			switchLabel="Sign up"
			switchHref="/sign-up"
		>
			<Form
				className="flex flex-col gap-2"
				defaultValues={{ email: "", password: "" }}
				onSubmit={async (values) => {
					const { error } = await authClient.signIn.email(values);
					if (error) return authErrorMessage(error);
					await queryClient.resetQueries({
						queryKey: sessionQueryOptions.queryKey,
					});
					await navigate({ to: "/" });
				}}
			>
				<FormError />
				{oauthError && (
					<p role="alert" className="text-sm text-danger">
						{authErrorMessage(oauthError)}
					</p>
				)}
				<FormInput
					name="email"
					label="Email"
					placeholder="Email"
					type="email"
					autoComplete="email"
				/>
				<FormInput
					name="password"
					label="Password"
					placeholder="Password"
					type="password"
					autoComplete="current-password"
				/>
				<FormSubmit
					variant="tertiary"
					className="h-11 w-full rounded-full border border-border font-medium md:h-10"
				>
					Sign in with email
				</FormSubmit>
			</Form>
		</AuthLayout>
	);
}
