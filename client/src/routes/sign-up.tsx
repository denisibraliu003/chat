import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignUpPage } from "~/modules/auth/pages/sign-up-page/sign-up-page";
import { sessionQueryOptions } from "~/shared/lib/auth/session";

export const Route = createFileRoute("/sign-up")({
  beforeLoad: async ({ context }) => {
    const session =
      await context.queryClient.ensureQueryData(sessionQueryOptions);
    if (session) throw redirect({ to: "/" });
  },
  head: () => ({ meta: [{ title: "Sign up | Unified Chat" }] }),
  component: SignUpPage,
});
