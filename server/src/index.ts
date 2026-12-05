import { createDb } from "~/db/db";
import { parseEnv } from "~/env/env";

import { createApp } from "./createApp";

const env = parseEnv(process.env);

export const app = createApp({
  db: createDb(env.DATABASE_URL),
  config: {
    clientUrl: env.CLIENT_URL,
    authSecret: env.BETTER_AUTH_SECRET,
    authBaseUrl: env.BETTER_AUTH_URL,
    googleClientId: env.GOOGLE_CLIENT_ID,
    googleClientSecret: env.GOOGLE_CLIENT_SECRET,
  },
});

export default {
  port: env.PORT,
  fetch: app.fetch,
};
