import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Plain object on purpose: the pre-deploy command runs `drizzle-kit migrate`
// in the standalone container, so drizzle.config.ts must not import from it.

const globalForDb = globalThis as unknown as {
  __chDb?: ReturnType<typeof drizzle<typeof schema>>;
  __chSql?: ReturnType<typeof postgres>;
};

function client() {
  if (!globalForDb.__chSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    globalForDb.__chSql = postgres(url, {
      // Railway's pooler/proxy handles concurrency; keep connections modest.
      max: 5,
      // sslmode is carried in the URL for Railway's postgres-ssl image.
    });
  }
  return globalForDb.__chSql;
}

export function db() {
  if (!globalForDb.__chDb) {
    globalForDb.__chDb = drizzle(client(), { schema });
  }
  return globalForDb.__chDb;
}

export { schema };