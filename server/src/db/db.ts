import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as authSchema from "~/db/schema/auth-schema";
import * as profileSchema from "~/db/schema/profile-schema";

export const schema = { ...authSchema, ...profileSchema };

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// Pooled Neon URL (PgBouncer transaction mode): prepared statements must be off.
export function createDb(url: string): Db {
  return drizzle(postgres(url, { prepare: false }), { schema });
}
