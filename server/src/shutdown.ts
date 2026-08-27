import type { Server } from 'node:http';
import { pool } from './db/pool.ts';

const SHUTDOWN_TIMEOUT_MS = 10_000;

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

/** Registers SIGINT/SIGTERM + crash handlers that drain the server and pool, then exit. */
export function installGracefulShutdown(server: Server): void {
  let shuttingDown = false;

  async function shutdown(reason: string, code = 0): Promise<void> {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[server] shutting down (${reason})`);
    setTimeout(() => {
      console.error('[server] shutdown timed out, forcing exit');
      process.exit(code || 1);
    }, SHUTDOWN_TIMEOUT_MS).unref();

    try {
      await closeServer(server);
      await pool.end();
      process.exit(code);
    } catch (err) {
      console.error('[server] error during shutdown:', err);
      process.exit(code || 1);
    }
  }

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('unhandledRejection', (err) => {
    console.error('[server] unhandled rejection:', err);
    void shutdown('unhandledRejection', 1);
  });
  process.on('uncaughtException', (err) => {
    console.error('[server] uncaught exception:', err);
    void shutdown('uncaughtException', 1);
  });
}
