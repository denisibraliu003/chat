import { OnboardingReview } from "~/modules/onboarding/components/onboarding-review/onboarding-review";
import { OnboardingStep } from "~/modules/onboarding/components/onboarding-step/onboarding-step";
import { useOnboardingDraft } from "~/modules/onboarding/hooks/use-onboarding-draft";

export function OnboardingReviewPage() {
  const { details, selectedPlatforms } = useOnboardingDraft();

  return (
    <OnboardingStep step="review">
      <OnboardingReview
        details={details}
        selectedPlatforms={selectedPlatforms}
      />
    </OnboardingStep>
  );
}
