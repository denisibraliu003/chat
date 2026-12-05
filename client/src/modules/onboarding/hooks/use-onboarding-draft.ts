import { createContext, useContext } from "react";
import type { PlatformId } from "shared";

import type { WorkDetails } from "~/modules/onboarding/components/work-details-fields/work-details-fields";

type OnboardingDraft = {
  details: WorkDetails;
  setDetails: (details: WorkDetails) => void;
  selectedPlatforms: Set<PlatformId>;
  setSelectedPlatforms: (platforms: Set<PlatformId>) => void;
};

export const OnboardingDraftContext = createContext<OnboardingDraft | null>(
  null,
);

export function useOnboardingDraft() {
  const draft = useContext(OnboardingDraftContext);
  if (!draft) throw new Error("Onboarding draft is unavailable");
  return draft;
}
