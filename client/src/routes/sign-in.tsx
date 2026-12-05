import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignInPage } from "~/modules/auth/pages/sign-in-page/sign-in-page";
import { sessionQueryOptions } from "~/shared/lib/auth/session";

export const Route = createFileRoute("/sign-in")({
  beforeLoad: async ({ context }) => {
    const session =
      await context.queryClient.ensureQueryData(sessionQueryOptions);
    if (session) throw redirect({ to: "/" });
  },
  validateSearch: (search: Record<string, unknown>): { error?: string } =>
    typeof search.error === "string" ? { error: search.error } : {},
  head: () => ({ meta: [{ title: "Sign in | Unified Chat" }] }),
  component: SignInPage,
});
