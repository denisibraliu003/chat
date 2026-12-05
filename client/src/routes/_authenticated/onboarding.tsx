import { createFileRoute, redirect } from "@tanstack/react-router";

import { OnboardingPage } from "~/modules/onboarding/pages/onboarding-page/onboarding-page";
import { onboardingStatusQueryOptions } from "~/shared/lib/onboarding-status";

export const Route = createFileRoute("/_authenticated/onboarding")({
  beforeLoad: async ({ context }) => {
    const { status } = await context.queryClient.ensureQueryData(
      onboardingStatusQueryOptions,
    );
    if (status !== "pending") throw redirect({ to: "/" });
  },
  head: () => ({ meta: [{ title: "Set up your inbox | Unified Chat" }] }),
  component: OnboardingPage,
});
