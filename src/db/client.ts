import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "@/lib/env";
import * as schema from "@/db/schema";

const globalForDb = globalThis as unknown as {
  sql?: ReturnType<typeof postgres>;
};

function getSql() {
  if (!globalForDb.sql) {
    globalForDb.sql = postgres(getEnv().databaseUrl, { max: 10 });
  }
  return globalForDb.sql;
}

export const db = drizzle(getSql(), { schema });
