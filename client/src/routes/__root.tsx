import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from "@tanstack/react-router";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({ meta: [{ title: "Unified Chat" }] }),
    component: () => (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <HeadContent />
        <Outlet />
      </div>
    ),
  },
);
