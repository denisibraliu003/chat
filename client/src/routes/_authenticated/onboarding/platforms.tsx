import { createFileRoute } from "@tanstack/react-router";

import { OnboardingPlatformsPage } from "~/modules/onboarding/pages/onboarding-platforms-page/onboarding-platforms-page";

export const Route = createFileRoute("/_authenticated/onboarding/platforms")({
  head: () => ({ meta: [{ title: "Choose your platforms | Unified Chat" }] }),
  component: OnboardingPlatformsPage,
});
