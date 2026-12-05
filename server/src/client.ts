import { hc } from "hono/client";

import type { AppType } from "./createApp";

export type { AppType };
export type Client = ReturnType<typeof hc<AppType>>;

export const hcWithType = (
  url: string,
  options: Parameters<typeof hc>[1] = {},
): Client =>
  hc<AppType>(url, {
    ...options,
    init: { ...options.init, credentials: "include" },
  });
