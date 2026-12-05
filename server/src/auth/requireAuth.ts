import { Hono } from "hono";
import { createMiddleware } from "hono/factory";

import type { Auth } from "./auth";

type AuthSession = Auth["$Infer"]["Session"];

/** Context every router can rely on: `createApp` runs `requireAuth` before all of them. */
export type AuthEnv = {
  Variables: {
    user: AuthSession["user"];
    session: AuthSession["session"];
  };
};

export const requireAuth = (auth: Auth) =>
  createMiddleware<AuthEnv>(async (c, next) => {
    const result = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!result) return c.json({ message: "Unauthorized" }, 401);

    c.set("user", result.user);
    c.set("session", result.session);

    await next();
  });

/** Router whose handlers read `c.var.user` / `c.var.session`, set by the app-level guard. */
export const createRouter = () => new Hono<AuthEnv>();
