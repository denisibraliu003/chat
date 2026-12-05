import { createFileRoute } from "@tanstack/react-router";

import { OnboardingReviewPage } from "~/modules/onboarding/pages/onboarding-review-page/onboarding-review-page";

export const Route = createFileRoute("/_authenticated/onboarding/review")({
  head: () => ({ meta: [{ title: "Review your setup | Unified Chat" }] }),
  component: OnboardingReviewPage,
});
