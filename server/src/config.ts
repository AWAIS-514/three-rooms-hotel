import {
  readAdminAccounts,
  readCorsOrigins,
  readDatabaseUrl,
  readJwtSecret,
  readPort,
} from './env.ts';

export const config = {
  port: readPort(),
  databaseUrl: readDatabaseUrl(),
  jwtSecret: readJwtSecret(),
  corsOrigins: readCorsOrigins(),
  adminAccounts: readAdminAccounts(),
};

export function databaseName(url: string = config.databaseUrl): string {
  return new URL(url).pathname.replace(/^\//, '');
}
