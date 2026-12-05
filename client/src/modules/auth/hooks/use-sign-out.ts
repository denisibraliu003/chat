import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { authClient } from "~/shared/lib/auth/auth-client";

/** Ends the session, drops every cached query (all of it is the user's), and goes to `/sign-in`. */
export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      await authClient.signOut();
      queryClient.clear();
      await navigate({ to: "/sign-in" });
    },
  });
}
