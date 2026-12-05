import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import type { Db } from "~/db/db";

export type AuthConfig = {
  clientUrl: string;
  authSecret: string;
  authBaseUrl: string;
  googleClientId: string;
  googleClientSecret: string;
};

export function createAuth({ db, config }: { db: Db; config: AuthConfig }) {
  return betterAuth({
    secret: config.authSecret,
    baseURL: config.authBaseUrl,
    trustedOrigins: [config.clientUrl],
    database: drizzleAdapter(db, { provider: "pg" }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 64,
      requireEmailVerification: false,
    },
    socialProviders: {
      google: {
        clientId: config.googleClientId,
        clientSecret: config.googleClientSecret,
      },
    },
    account: { accountLinking: { enabled: false } },
  });
}

export type Auth = ReturnType<typeof createAuth>;
