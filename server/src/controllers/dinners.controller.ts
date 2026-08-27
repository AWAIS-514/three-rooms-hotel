import type { Request, Response } from 'express';
import { loadUpcomingDinners } from '../db/dinners.ts';

export async function getDinners(_req: Request, res: Response): Promise<void> {
  res.json(await loadUpcomingDinners());
}
