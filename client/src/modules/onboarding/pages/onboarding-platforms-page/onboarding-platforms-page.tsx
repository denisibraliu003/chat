import { OnboardingStep } from "~/modules/onboarding/components/onboarding-step/onboarding-step";
import { PlatformPicker } from "~/modules/onboarding/components/platform-picker/platform-picker";
import { useOnboardingDraft } from "~/modules/onboarding/hooks/use-onboarding-draft";

export function OnboardingPlatformsPage() {
  const { selectedPlatforms, setSelectedPlatforms } = useOnboardingDraft();

  return (
    <OnboardingStep step="platforms">
      <PlatformPicker
        selectedPlatforms={selectedPlatforms}
        onSelectionChange={setSelectedPlatforms}
      />
    </OnboardingStep>
  );
}
