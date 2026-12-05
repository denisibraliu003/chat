import type { ApiResponse } from "shared";

import { createRouter } from "~/auth/requireAuth";

export default createRouter().get("/", (c) => {
  const data: ApiResponse = {
    message: `Hello ${c.var.user.name}!`,
    success: true,
  };
  return c.json(data, { status: 200 });
});
