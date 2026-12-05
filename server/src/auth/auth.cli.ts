// Config consumed only by `bun run auth:schema` (Better Auth CLI). The
// database is a stand-in: the CLI reads the options, it never connects.
import type { Db } from "~/db/db";

import { createAuth } from "./auth";

export const auth = createAuth({
  db: {} as Db,
  config: {
    clientUrl: "http://localhost:5173",
    authSecret: "cli-only-secret-cli-only-secret-123",
    authBaseUrl: "http://localhost:3000",
    googleClientId: "cli",
    googleClientSecret: "cli",
  },
});
