import "server-only";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { env } from "../env";
import * as schema from "./schema";

type DB = LibSQLDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __db?: { client: Client; db: DB; ready: Promise<void> } };

function init() {
  const client = createClient({ url: env.databaseUrl, authToken: env.databaseToken });
  const db = drizzle(client, { schema });
  const ready = (async () => {
    await client.execute("PRAGMA foreign_keys = ON").catch(() => {});
    for (const stmt of schema.BOOTSTRAP_SQL) await client.execute(stmt);
  })();
  return { client, db, ready };
}

/** Lazily-initialised database (works locally with a file and on Turso in production). */
export async function getDb(): Promise<DB> {
  globalForDb.__db ??= init();
  await globalForDb.__db.ready;
  return globalForDb.__db.db;
}

export { schema };
