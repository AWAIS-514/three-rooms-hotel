import type { Request, Response } from 'express';
import { loadReviewsSummary } from '../db/reviews.ts';
import { queryDate, queryString } from '../http/request.ts';

export async function getReviews(req: Request, res: Response): Promise<void> {
  const from = queryDate(req, 'from');
  const to = queryDate(req, 'to');
  const limit = Number(queryString(req, 'limit')) || undefined;
  res.json(await loadReviewsSummary(from, to, limit));
}
