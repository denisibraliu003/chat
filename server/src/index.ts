import { createApp } from "./createApp";
import { createDb } from "./db/db";
import { parseEnv } from "./env/env";

const env = parseEnv(process.env);

export const app = createApp({
	db: createDb(env.DATABASE_URL),
	config: {
		clientUrl: env.CLIENT_URL,
		authSecret: env.BETTER_AUTH_SECRET,
		authBaseUrl: env.BETTER_AUTH_URL,
	},
});

export default {
	port: env.PORT,
	fetch: app.fetch,
};
