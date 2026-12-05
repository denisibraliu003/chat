import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { sessionQueryOptions } from "~/lib/auth/session";
import { ThemeToggle } from "~/shared/components/theme-toggle/theme-toggle";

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
