import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "~/modules/home/pages/home-page/home-page";

export const Route = createFileRoute("/_authenticated/")({
  component: HomePage,
});
