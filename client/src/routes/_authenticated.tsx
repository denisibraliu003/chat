import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { sessionQueryOptions } from "~/shared/lib/auth/session";
import { onboardingStatusQueryOptions } from "~/shared/lib/onboarding-status";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const session =
      await context.queryClient.ensureQueryData(sessionQueryOptions);
    if (!session) throw redirect({ to: "/sign-in" });

    const { status } = await context.queryClient.ensureQueryData(
      onboardingStatusQueryOptions,
    );
    if (status === "pending" && !location.pathname.startsWith("/onboarding"))
      throw redirect({ to: "/onboarding" });
  },
  component: Outlet,
});
