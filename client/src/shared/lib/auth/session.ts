import { queryOptions } from "@tanstack/react-query";

import { queryKeys } from "~/shared/lib/query-keys";

import { authClient } from "./auth-client";

/** The only session cache; Better Auth's `useSession` is deliberately unused. */
export const sessionQueryOptions = queryOptions({
  queryKey: queryKeys.session,
  queryFn: async () => {
    const { data, error } = await authClient.getSession();
    if (error) throw error;
    return data;
  },
  staleTime: 60_000,
});
