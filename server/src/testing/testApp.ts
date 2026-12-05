import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import { createApp } from "~/createApp";
import * as schema from "~/db/schema/auth-schema";

export const testConfig = {
  clientUrl: "http://localhost:5173",
  authSecret: "test-secret-test-secret-test-secret-1234",
  authBaseUrl: "http://localhost:3000",
  googleClientId: "test-google-client-id",
  googleClientSecret: "test-google-client-secret",
};

export async function createTestApp(client = new PGlite()) {
  const db = drizzle(client, { schema });
  await migrate(db, {
    migrationsFolder: `${import.meta.dirname}/../../drizzle`,
  });
  return createApp({ db, config: testConfig });
}
