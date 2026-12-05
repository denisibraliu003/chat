import { Typography } from "@heroui/react";
import type { ReactNode } from "react";
import { GoogleButton } from "./GoogleButton";
import { ThemeToggle } from "./ThemeToggle";

type AuthLayoutProps = {
	title: string;
	subtitle: string;
	switchPrompt: string;
	switchLabel: string;
	switchHref: string;
	children: ReactNode;
};

// Placeholder mark (ReUI logo), to be replaced.
function Logo() {
	return (
		<svg
			width="28"
			height="28"
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className="text-foreground"
		>
			<rect width="24" height="24" rx="6" fill="currentColor" />
			<path
				d="M7 8h10M7 12h10M7 16h6"
				stroke="var(--background)"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function AuthLayout({
	title,
	subtitle,
	switchPrompt,
	switchLabel,
	switchHref,
	children,
}: AuthLayoutProps) {
	return (
		<div className="flex flex-1 flex-col">
			<header className="flex items-center justify-between gap-4 p-4">
				<div className="flex items-center gap-2">
					<Logo />
					<span className="text-lg font-semibold">Unified Chat</span>
				</div>
				<div className="flex items-center gap-4">
					<p className="text-sm text-muted">
						{switchPrompt}{" "}
						<a
							href={switchHref}
							className="font-medium text-foreground underline"
						>
							{switchLabel}
						</a>
					</p>
					<ThemeToggle />
				</div>
			</header>
			<main className="flex flex-1 items-center justify-center p-4">
				<div className="flex w-full max-w-sm flex-col gap-6">
					<div className="flex flex-col gap-1 text-center">
						<Typography.Heading level={1} className="text-2xl font-semibold">
							{title}
						</Typography.Heading>
						<Typography.Paragraph className="text-muted">
							{subtitle}
						</Typography.Paragraph>
					</div>
					<GoogleButton />
					<div className="flex items-center gap-3 text-sm text-muted">
						<hr className="flex-1 border-border" />
						<span>or</span>
						<hr className="flex-1 border-border" />
					</div>
					{children}
				</div>
			</main>
		</div>
	);
}
