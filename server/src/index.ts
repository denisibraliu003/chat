import { createApp } from "./createApp";
import { parseEnv } from "./env/env";

const env = parseEnv(process.env);

export const app = createApp({ config: { clientUrl: env.CLIENT_URL } });

export default {
	port: env.PORT,
	fetch: app.fetch,
};
