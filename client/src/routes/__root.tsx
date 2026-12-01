import { useTheme } from "@heroui/react";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ThemeSwitcher, toThemeMode } from "../components/theme-switcher";

function RootLayout() {
	// The single theme controller for the app. Defaulting to "system" resolves the
	// device color-scheme preference and keeps <html> in sync while the page is
	// open, so every route renders in the visitor's current appearance. `theme` is
	// the saved preference and is persisted by the hook; `ThemeSwitcher` only
	// reports the visitor's choice back to it.
	const { setTheme, theme } = useTheme("system");

	return (
		<div className="relative min-h-screen bg-background text-foreground">
			<header className="absolute top-0 right-0 z-10 p-4">
				<ThemeSwitcher mode={toThemeMode(theme)} onModeChange={setTheme} />
			</header>
			<Outlet />
			<TanStackRouterDevtools />
		</div>
	);
}

export const Route = createRootRoute({
	component: RootLayout,
});
