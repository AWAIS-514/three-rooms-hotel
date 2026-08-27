import express from 'express';
import type { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.ts';
import { apiRateLimit } from './middleware/rate-limit.ts';
import { apiRoutes } from './routes/index.ts';
import { errorHandler, notFoundHandler } from './http/error-middleware.ts';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', apiRateLimit, apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
