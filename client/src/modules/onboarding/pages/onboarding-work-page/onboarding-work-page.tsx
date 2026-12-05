import { OnboardingStep } from "~/modules/onboarding/components/onboarding-step/onboarding-step";
import { WorkDetailsFields } from "~/modules/onboarding/components/work-details-fields/work-details-fields";
import { useOnboardingDraft } from "~/modules/onboarding/hooks/use-onboarding-draft";

export function OnboardingWorkPage() {
  const { details, setDetails } = useOnboardingDraft();

  return (
    <OnboardingStep step="work">
      <WorkDetailsFields details={details} onChange={setDetails} />
    </OnboardingStep>
  );
}
