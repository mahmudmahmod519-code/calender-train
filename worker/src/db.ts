import { neon } from '@neondatabase/serverless';

export type Row = Record<string, unknown>;

export interface Db {
  /** Run a parameterized query ($1, $2, ...) and return all rows. */
  query(text: string, params?: unknown[]): Promise<Row[]>;
  findOne(text: string, params?: unknown[]): Promise<Row | null>;
  findMany(text: string, params?: unknown[]): Promise<Row[]>;
}

/**
 * Creates a Db backed by the Neon HTTP (fetch-based) serverless driver.
 * This works on Cloudflare Workers because it uses HTTP, not a raw TCP
 * connection (which the pg / node-postgres driver requires).
 */
export function createDb(connectionString: string): Db {
  // The Neon HTTP driver is invoked as a plain function: sql(text, params).
  const sql = neon(connectionString) as unknown as (
    text: string,
    params?: unknown[],
  ) => Promise<Row[]>;

  const query = async (text: string, params: unknown[] = []): Promise<Row[]> => {
    const rows = await sql(text, params);
    return Array.isArray(rows) ? rows : [];
  };

  return {
    query,
    async findOne(text, params) {
      const rows = await query(text, params);
      return rows[0] ?? null;
    },
    async findMany(text, params) {
      return query(text, params);
    },
  };
}

export interface EnvLike {
  DATABASE_URL?: string;
}

export function dbFromEnv(env: EnvLike): Db {
  if (!env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
  return createDb(env.DATABASE_URL);
}