import { Outlet } from "@tanstack/react-router";
import { useState } from "react";
import type { PlatformId } from "shared";

import type { WorkDetails } from "~/modules/onboarding/components/work-details-fields/work-details-fields";
import { OnboardingDraftContext } from "~/modules/onboarding/hooks/use-onboarding-draft";

import { DEFAULT_WORK_DETAILS } from "./utils";

export function OnboardingFlow() {
  const [details, setDetails] = useState<WorkDetails>(DEFAULT_WORK_DETAILS);

  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<PlatformId>>(
    new Set(),
  );

  return (
    <OnboardingDraftContext
      value={{ details, setDetails, selectedPlatforms, setSelectedPlatforms }}
    >
      <Outlet />
    </OnboardingDraftContext>
  );
}
