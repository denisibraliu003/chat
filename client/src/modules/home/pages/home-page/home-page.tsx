import { buttonVariants, Typography } from "@heroui/react";
import { Link, useRouter } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import { SignOutButton } from "~/modules/auth/components/sign-out-button/sign-out-button";
import { GreetingCard } from "~/modules/home/components/greeting-card/greeting-card";
import { ThemeToggle } from "~/shared/components/theme-toggle/theme-toggle";

export function HomePage() {
  const router = useRouter();

  return (
    <>
      <header className="flex justify-end p-3">
        <ThemeToggle />
      </header>
      <div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-6">
        <Typography.Heading level={1} className="text-3xl font-bold">
          Unified Chat
        </Typography.Heading>
        <GreetingCard />
        <Link
          to="/onboarding"
          className={buttonVariants({ variant: "primary" })}
        >
          Set up your inbox
        </Link>
        <SignOutButton />
      </div>
      <TanStackRouterDevtools router={router} />
    </>
  );
}
