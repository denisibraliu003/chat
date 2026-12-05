import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ThemeToggle } from "../components/ThemeToggle";

export const Route = createRootRoute({
	component: () => (
		<div className="flex min-h-screen flex-col bg-background text-foreground">
			<header className="flex justify-end p-3">
				<ThemeToggle />
			</header>
			<Outlet />
			<TanStackRouterDevtools />
		</div>
	),
});
