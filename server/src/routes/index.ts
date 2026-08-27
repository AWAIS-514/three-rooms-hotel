import { Router } from 'express';
import { pool } from '../db/pool.ts';
import { asyncHandler } from '../http/async-handler.ts';
import { publicRoutes } from './public.routes.ts';
import { adminRoutes } from './admin.routes.ts';

export const apiRoutes = Router();

apiRoutes.get(
  '/health',
  asyncHandler(async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', db: 'up' });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'down' });
    }
  })
);

apiRoutes.use(publicRoutes);
apiRoutes.use('/admin', adminRoutes);
