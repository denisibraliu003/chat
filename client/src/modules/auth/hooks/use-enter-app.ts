import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { queryKeys } from "~/shared/lib/query-keys";

/** After a successful sign-in or sign-up: refetch the session so route guards see it, then go home. */
export function useEnterApp() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.resetQueries({ queryKey: queryKeys.session });
    await navigate({ to: "/" });
  };
}
