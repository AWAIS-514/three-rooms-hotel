import type { Request, Response } from 'express';
import { loadOverview } from '../db/overview.ts';
import { queryDate } from '../http/request.ts';

export async function getOverview(req: Request, res: Response): Promise<void> {
  const from = queryDate(req, 'from');
  const to = queryDate(req, 'to');
  res.json(await loadOverview(from, to));
}
