import { queryOptions } from "@tanstack/react-query";

import { api } from "~/shared/lib/api";
import { queryKeys } from "~/shared/lib/query-keys";

/**
 * The signed-in User's onboarding status, read by the `_authenticated` guard.
 * Only the onboarding mutations change it, so it never goes stale on its own.
 */
export const onboardingStatusQueryOptions = queryOptions({
  queryKey: queryKeys.onboarding,
  queryFn: async () => {
    const res = await api.api.onboarding.$get();
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return res.json();
  },
  staleTime: Number.POSITIVE_INFINITY,
});
