import { useTheme } from "@heroui/react";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

function RootLayout() {
	// The single theme controller for the app. Defaulting to "system" resolves the
	// device color-scheme preference and keeps <html> in sync while the page is
	// open, so every route renders in the visitor's current appearance.
	useTheme("system");

	return (
		<div className="min-h-screen bg-background text-foreground">
			<Outlet />
			<TanStackRouterDevtools />
		</div>
	);
}

export const Route = createRootRoute({
	component: RootLayout,
});
