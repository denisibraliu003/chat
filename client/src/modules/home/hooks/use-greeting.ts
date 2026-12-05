import { useQuery } from "@tanstack/react-query";

import { api } from "~/shared/lib/api";
import { queryKeys } from "~/shared/lib/query-keys";

/** The signed-in user's greeting from `GET /api/hello`. */
export function useGreeting() {
  return useQuery({
    queryKey: queryKeys.hello,
    queryFn: async () => {
      const res = await api.api.hello.$get();
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return res.json();
    },
  });
}
