import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { AuthLayout } from "../components/AuthLayout";
import { authClient } from "../lib/auth/authClient";
import { authErrorMessage } from "../lib/auth/authErrors";
import { signUpSchema } from "../lib/auth/schemas";
import { sessionQueryOptions } from "../lib/auth/session";
import { createForm } from "../lib/form/createForm";

export const Route = createFileRoute("/sign-up")({
	beforeLoad: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		if (session) throw redirect({ to: "/" });
	},
	component: SignUp,
});

const { Form, FormInput, FormSubmit, FormError } = createForm(signUpSchema);

function SignUp() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return (
		<AuthLayout
			title="Create your account"
			subtitle="Sign up to start using Unified Chat"
			switchPrompt="Already have an account?"
			switchLabel="Sign in"
			switchHref="/sign-in"
		>
			<Form
				defaultValues={{ name: "", email: "", password: "" }}
				onSubmit={async (values) => {
					const { error } = await authClient.signUp.email(values);
					if (error) return authErrorMessage(error);
					await queryClient.resetQueries({
						queryKey: sessionQueryOptions.queryKey,
					});
					await navigate({ to: "/" });
				}}
			>
				<FormError />
				<FormInput name="name" label="Name" autoComplete="name" />
				<FormInput
					name="email"
					label="Email"
					type="email"
					autoComplete="email"
				/>
				<FormInput
					name="password"
					label="Password"
					type="password"
					autoComplete="new-password"
				/>
				<FormSubmit>Create account</FormSubmit>
			</Form>
		</AuthLayout>
	);
}
