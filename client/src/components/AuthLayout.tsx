import { Button, Popover, Separator, Surface, Typography } from "@heroui/react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import polarMark from "~/assets/polar-mark.svg";
import { GoogleButton } from "./GoogleButton";
import { ThemeToggle } from "./ThemeToggle";

type AuthLayoutProps = {
	title: string;
	subtitle: string;
	switchPrompt: string;
	switchLabel: string;
	switchHref: "/sign-in" | "/sign-up";
	children: ReactNode;
};

export function AuthLayout({
	title,
	subtitle,
	switchPrompt,
	switchLabel,
	switchHref,
	children,
}: AuthLayoutProps) {
	return (
		<main className="flex min-h-dvh items-center justify-center px-4 py-8">
			<Surface className="flex w-full max-w-md flex-col gap-8 rounded-3xl p-6 sm:p-12 dark:bg-surface/70">
				<header className="flex flex-col items-start gap-4">
					<Popover>
						<Button
							aria-label="Appearance"
							variant="ghost"
							isIconOnly
							className="size-12 rounded-xl md:size-12"
						>
							<img
								src={polarMark}
								alt=""
								width={48}
								height={48}
								className="dark:invert"
							/>
						</Button>
						<Popover.Content placement="bottom start">
							<Popover.Dialog aria-label="Appearance">
								<ThemeToggle />
							</Popover.Dialog>
						</Popover.Content>
					</Popover>
					<Typography.Heading
						level={1}
						className="text-2xl font-[450] tracking-normal"
					>
						{title}
					</Typography.Heading>
					<Typography.Paragraph className="text-lg leading-7 text-muted">
						{subtitle}
					</Typography.Paragraph>
				</header>
				<div className="flex flex-col gap-4 [--border-width-field:1px] [--field-border:var(--border)] [&_.input]:h-11 [&_.input]:rounded-xl [&_.input]:shadow-none [&_.label]:sr-only md:[&_.input]:h-10">
					<GoogleButton />
					<div className="flex items-center gap-6 text-sm text-muted">
						<Separator isDecorative className="flex-1" />
						<span>or</span>
						<Separator isDecorative className="flex-1" />
					</div>
					{children}
				</div>
				<p className="pt-2 text-center text-xs leading-5 text-muted">
					{switchPrompt}{" "}
					<Link
						to={switchHref}
						className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:underline"
					>
						{switchLabel}
					</Link>
				</p>
			</Surface>
		</main>
	);
}
