import { createFileRoute } from "@tanstack/react-router";

import { OnboardingPage } from "~/modules/onboarding/pages/onboarding-page/onboarding-page";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Set up your inbox | Unified Chat" }] }),
  component: OnboardingPage,
});
