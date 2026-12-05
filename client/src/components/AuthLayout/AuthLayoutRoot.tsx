import { Surface } from "@heroui/react";
import type { ReactNode } from "react";

export function AuthLayoutRoot({ children }: { children: ReactNode }) {
	return (
		<main className="flex min-h-dvh items-center justify-center px-4 py-8">
			<Surface className="flex w-full max-w-md flex-col gap-8 rounded-3xl p-6 sm:p-12 dark:bg-surface/70">
				{children}
			</Surface>
		</main>
	);
}
