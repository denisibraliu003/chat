import { Hono } from "hono";
import { cors } from "hono/cors";
import { type AuthConfig, createAuth } from "./auth/auth";
import type { Db } from "./db/db";
import hello from "./hello/hello";

export type AppConfig = AuthConfig;

export function createApp({ db, config }: { db: Db; config: AppConfig }) {
	const auth = createAuth({ db, config });
	return new Hono()
		.basePath("/api")
		.use(cors({ origin: config.clientUrl, credentials: true }))
		.on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw))
		.route("/hello", hello(auth));
}

export type AppType = ReturnType<typeof createApp>;
