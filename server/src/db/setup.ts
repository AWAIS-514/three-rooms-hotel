import pg from 'pg';
import { config, databaseName } from '../config.ts';
import { migrate } from './migrate.ts';
import { seed } from './seed.ts';
import { pool } from './pool.ts';

const SAFE_DB_NAME = /^[A-Za-z0-9_$-]+$/;

async function createDatabaseIfMissing(): Promise<void> {
  const name = databaseName();
  if (!SAFE_DB_NAME.test(name)) {
    throw new Error(`Refusing to create database with unsafe name "${name}"`);
  }
  const maintenanceUrl = new URL(config.databaseUrl);
  maintenanceUrl.pathname = '/postgres';

  const client = new pg.Client({ connectionString: maintenanceUrl.toString() });
  await client.connect();
  try {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (rowCount === 0) {
      await client.query(`CREATE DATABASE "${name}"`);
      console.log(`[db] created database "${name}"`);
    } else {
      console.log(`[db] database "${name}" already exists`);
    }
  } finally {
    await client.end();
  }
}

async function main(): Promise<void> {
  await createDatabaseIfMissing();
  await migrate();
  await seed();
  await pool.end();
  console.log('[db] setup complete');
}

main().catch((err: unknown) => {
  console.error('[db] setup failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
