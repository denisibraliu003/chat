import { Hono } from "hono";
import { cors } from "hono/cors";
import hello from "./hello/hello";

export type AppConfig = {
	clientUrl: string;
};

export function createApp({ config }: { config: AppConfig }) {
	return new Hono()
		.basePath("/api")
		.use(cors({ origin: config.clientUrl, credentials: true }))
		.route("/hello", hello);
}

export type AppType = ReturnType<typeof createApp>;
