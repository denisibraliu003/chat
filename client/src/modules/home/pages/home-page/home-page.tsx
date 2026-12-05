import { Typography } from "@heroui/react";

import { SignOutButton } from "~/modules/auth/components/sign-out-button/sign-out-button";
import { GreetingCard } from "~/modules/home/components/greeting-card/greeting-card";

export function HomePage() {
  return (
    <div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-6">
      <Typography.Heading level={1} className="text-3xl font-bold">
        Unified Chat
      </Typography.Heading>
      <GreetingCard />
      <SignOutButton />
    </div>
  );
}
