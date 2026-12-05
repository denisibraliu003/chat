import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import { createApp } from "~/createApp";
import * as schema from "~/db/schema/auth-schema";

import { testConfig } from "./test-config";

export { testConfig };

export async function createTestApp(client = new PGlite()) {
  const db = drizzle(client, { schema });
  await migrate(db, {
    migrationsFolder: `${import.meta.dirname}/../../drizzle`,
  });
  return createApp({ db, config: testConfig });
}
