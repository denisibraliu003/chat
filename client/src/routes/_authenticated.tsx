import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ThemeToggle } from "~/components/shared/theme-toggle/theme-toggle";
import { sessionQueryOptions } from "~/lib/auth/session";

export const Route = createFileRoute("/_authenticated")({
	beforeLoad: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		if (!session) throw redirect({ to: "/sign-in" });
	},
	component: () => (
		<>
			<header className="flex justify-end p-3">
				<ThemeToggle />
			</header>
			<Outlet />
			<TanStackRouterDevtools />
		</>
	),
});
