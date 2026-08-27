import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pool } from './pool.ts';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

export async function migrate(): Promise<void> {
  const sql = await fs.readFile(path.join(currentDir, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('[db] schema applied');
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  migrate()
    .then(() => pool.end())
    .catch((err: unknown) => {
      console.error(err);
      process.exit(1);
    });
}
