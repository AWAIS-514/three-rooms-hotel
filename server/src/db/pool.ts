import pg from 'pg';
import type { PoolClient } from 'pg';
import { config } from '../config.ts';

const DATE_OID = 1082;
pg.types.setTypeParser(DATE_OID, (value: string) => value);

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err: Error) => {
  console.error('[db] idle client error:', err);
});

export async function withTransaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await run(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      console.error('[db] rollback failed:', rollbackErr);
    }
    throw err;
  } finally {
    client.release();
  }
}
