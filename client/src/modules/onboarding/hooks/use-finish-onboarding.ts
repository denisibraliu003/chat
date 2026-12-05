import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { CompleteOnboardingInput } from "shared";

import { api } from "~/shared/lib/api";
import { onboardingStatusQueryOptions } from "~/shared/lib/onboarding-status";

type Finish =
  | { action: "skip" }
  | { action: "complete"; answers: CompleteOnboardingInput };

/**
 * Completes or skips onboarding, then goes home. A 409 means another tab
 * already finished it: drop the cached status so the guard refetches it.
 */
export function useFinishOnboarding() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (finish: Finish) => {
      const res =
        finish.action === "skip"
          ? await api.api.onboarding.skip.$post()
          : await api.api.onboarding.complete.$post({ json: finish.answers });

      if (res.status === 409)
        await queryClient.resetQueries({
          queryKey: onboardingStatusQueryOptions.queryKey,
        });
      else if (res.ok)
        queryClient.setQueryData(
          onboardingStatusQueryOptions.queryKey,
          await res.json(),
        );
      else throw new Error(`Request failed (${res.status})`);

      await navigate({ to: "/" });
    },
  });
}
