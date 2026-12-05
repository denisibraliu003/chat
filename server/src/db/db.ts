import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "~/db/schema/auth-schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// Pooled Neon URL (PgBouncer transaction mode): prepared statements must be off.
export function createDb(url: string): Db {
  return drizzle(postgres(url, { prepare: false }), { schema });
}
