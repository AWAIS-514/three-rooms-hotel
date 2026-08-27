import { createApp } from './app.ts';
import { config } from './config.ts';
import { installGracefulShutdown } from './shutdown.ts';

const server = createApp().listen(config.port, () => {
  console.log(`[server] listening on http://localhost:${String(config.port)}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  const message =
    err.code === 'EADDRINUSE'
      ? `[server] port ${String(config.port)} is already in use`
      : `[server] failed to start: ${String(err)}`;
  console.error(message);
  process.exit(1);
});

installGracefulShutdown(server);
