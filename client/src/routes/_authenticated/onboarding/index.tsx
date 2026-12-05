import { createFileRoute } from "@tanstack/react-router";

import { OnboardingWorkPage } from "~/modules/onboarding/pages/onboarding-work-page/onboarding-work-page";

export const Route = createFileRoute("/_authenticated/onboarding/")({
  component: OnboardingWorkPage,
});
