import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";

import { type AuthConfig, createAuth } from "~/auth/auth";
import { requireAuth } from "~/auth/requireAuth";
import type { Db } from "~/db/db";
import hello from "~/routes/hello/hello";
import onboarding from "~/routes/onboarding/onboarding";

export type AppConfig = AuthConfig;

export function createApp({ db, config }: { db: Db; config: AppConfig }) {
  const auth = createAuth({ db, config });
  // Only the Better Auth handler is public. Every router mounted after
  // `requireAuth` requires a session; never mount one above it.
  return new Hono()
    .basePath("/api")
    .onError((err, c) => {
      if (err instanceof HTTPException) return err.getResponse();
      console.error(err);
      return c.json({ message: "Internal Server Error" }, 500);
    })
    .use(cors({ origin: config.clientUrl, credentials: true }))
    .on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw))
    .use(requireAuth(auth))
    .route("/hello", hello)
    .route("/onboarding", onboarding(db));
}

export type AppType = ReturnType<typeof createApp>;
