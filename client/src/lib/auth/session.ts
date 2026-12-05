import { queryOptions } from "@tanstack/react-query";
import { authClient } from "./authClient";

/** The only session cache; Better Auth's `useSession` is deliberately unused. */
export const sessionQueryOptions = queryOptions({
	queryKey: ["session"],
	queryFn: async () => {
		const { data, error } = await authClient.getSession();
		if (error) throw error;
		return data;
	},
	staleTime: 60_000,
});
