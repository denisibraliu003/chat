import type { ReactNode } from "react";
import { AuthLayoutLogo } from "./AuthLayoutLogo";

export function AuthLayoutHeader({ children }: { children: ReactNode }) {
	return (
		<header className="flex flex-col items-start gap-4">
			<AuthLayoutLogo />
			{children}
		</header>
	);
}
