import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(projectRoot, '.env') });

export type AdminAccount = { email: string; password: string };

/** Returns the env var when set to a non-empty value, otherwise the local-dev default. */
function fromEnv(name: string, fallback: string): string {
  const value = process.env[name];
  if (value !== undefined && value !== '') return value;
  return fallback;
}

function readList(name: string, fallback: string): string[] {
  return fromEnv(name, fallback)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function readPort(): number {
  const port = Number(process.env.PORT ?? 4000);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT must be a valid port number, got "${process.env.PORT ?? ''}"`);
  }
  return port;
}

export function readDatabaseUrl(): string {
  const url = fromEnv('DATABASE_URL', 'postgres://localhost:5432/hotel_web_app');
  try {
    void new URL(url);
  } catch {
    throw new Error(`DATABASE_URL is not a valid connection URL: ${url}`);
  }
  return url;
}

export function readJwtSecret(): string {
  return fromEnv('JWT_SECRET', 'dev-only-secret-change-me');
}

export function readCorsOrigins(): string[] {
  return readList('CORS_ORIGINS', 'http://localhost:5173');
}

export function readAdminAccounts(): AdminAccount[] {
  const devDefault = 'awais@hotel.test:password123,ahmad@hotel:password123';
  return readList('ADMIN_ACCOUNTS', devDefault).map((entry) => {
    const separator = entry.indexOf(':');
    if (separator === -1) {
      throw new Error(`ADMIN_ACCOUNTS entry "${entry}" must be in email:password form`);
    }
    const email = entry.slice(0, separator).trim().toLowerCase();
    const password = entry.slice(separator + 1);
    if (!email || !password) {
      throw new Error(`ADMIN_ACCOUNTS entry "${entry}" must have a non-empty email and password`);
    }
    return { email, password };
  });
}
