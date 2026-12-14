import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { migrate as migratePg } from 'drizzle-orm/node-postgres/migrator';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { Pool } from 'pg';
import * as schema from './schema.js';

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface DatabaseConnection {
  db: Database;
  close(): Promise<void>;
}

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url));
const apiFolder = new URL('../../', import.meta.url);
const localDataFolder = fileURLToPath(new URL(process.env.LOCAL_DATA_DIR ?? '.data/dev', apiFolder));

/** Connects to a Postgres server and brings its schema up to date. */
export async function connectToServer(url: string): Promise<DatabaseConnection> {
  const pool = new Pool({ connectionString: url });
  const db = drizzlePg(pool, { schema });
  await migratePg(db, { migrationsFolder });
  return { db, close: () => pool.end() };
}

/** Runs Postgres inside this process (PGlite). Data is kept in `folder`, or only in memory when omitted. */
export async function connectEmbedded(folder?: string): Promise<DatabaseConnection> {
  if (folder) mkdirSync(folder, { recursive: true });
  const client = new PGlite(folder);
  const db = drizzlePglite(client, { schema });
  await migratePglite(db, { migrationsFolder });
  return { db, close: () => client.close() };
}

/** DATABASE_URL selects a real server; without it, local data is saved on disk in apps/api/.data. */
export function connect(url = process.env.DATABASE_URL): Promise<DatabaseConnection> {
  if (url) return connectToServer(url);
  // Vercel's disk is wiped between requests, so local data would silently disappear.
  if (process.env.VERCEL) return Promise.reject(new Error('DATABASE_URL must be set on Vercel'));
  return connectEmbedded(localDataFolder);
}
