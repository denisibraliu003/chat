import { createContext, useContext } from "react";

import type { WorkDetails } from "~/modules/onboarding/components/work-details-fields/work-details-fields";

type OnboardingDraft = {
  details: WorkDetails;
  setDetails: (details: WorkDetails) => void;
  selectedPlatforms: Set<string | number>;
  setSelectedPlatforms: (keys: Set<string | number>) => void;
};

export const OnboardingDraftContext = createContext<OnboardingDraft | null>(
  null,
);

export function useOnboardingDraft() {
  const draft = useContext(OnboardingDraftContext);
  if (!draft) throw new Error("Onboarding draft is unavailable");
  return draft;
}
