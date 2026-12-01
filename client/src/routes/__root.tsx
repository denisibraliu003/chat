import { useTheme } from "@heroui/react";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ThemeSwitcher, toThemeMode } from "../components/theme-switcher";

function RootLayout() {
	// The single theme controller for the app. A saved choice in
	// localStorage wins; otherwise "system" follows the device color-scheme. The
	// hook keeps <html> in sync while the page is open, so every route renders in
	// the current appearance. `theme` is the saved preference, persisted by the hook; `ThemeSwitcher` only
	// reports the visitor's choice back to it.
	const { setTheme, theme } = useTheme("system");

	return (
		<div className="relative">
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
