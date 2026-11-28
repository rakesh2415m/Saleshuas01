import "server-only";
import path from "node:path";
import fs from "node:fs";
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { migrate as migratePg } from "drizzle-orm/postgres-js/migrator";
import * as schema from "./schema";
import { seed } from "./seed";

export type DB = PostgresJsDatabase<typeof schema>;

const g = globalThis as unknown as { __shDb?: Promise<DB> };
const migrationsFolder = path.join(process.cwd(), "drizzle");

async function connect(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  let db: DB;
  if (url) {
    const postgres = (await import("postgres")).default;
    const ssl = /sslmode=disable/.test(url) || /localhost|127\.0\.0\.1/.test(url) ? false : "require";
    const client = postgres(url, { max: 5, ssl, onnotice: () => {} });
    db = drizzlePg(client, { schema });
    await migratePg(db, { migrationsFolder });
  } else {
    // Local development: a Postgres-compatible database stored in .data/
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle: drizzleLite } = await import("drizzle-orm/pglite");
    const { migrate: migrateLite } = await import("drizzle-orm/pglite/migrator");
    const dir = path.join(process.cwd(), ".data", "db");
    fs.mkdirSync(dir, { recursive: true });
    const client = new PGlite(dir);
    const lite = drizzleLite(client, { schema });
    await migrateLite(lite, { migrationsFolder });
    db = lite as unknown as DB;
  }
  await seed(db);
  return db;
}

export function getDb(): Promise<DB> {
  if (!g.__shDb) {
    g.__shDb = connect().catch((e) => {
      g.__shDb = undefined;
      throw e;
    });
  }
  return g.__shDb;
}

export { schema };
