import { pool } from './pool.ts';
import type { AdminReview, IsoDate, Rating, ReviewsResponse } from '../types.ts';

const DEFAULT_REVIEW_COUNT = 5;
const MAX_REVIEW_COUNT = 50;

type ReviewSummaryRow = {
  rating: Rating;
  comment: string;
  created_at: Date;
  reference: string;
  guest_name: string;
  room_name: string;
};

function dateRangeWhere(from?: IsoDate, to?: IsoDate): { where: string; params: string[] } {
  const conditions: string[] = [];
  const params: string[] = [];
  if (from) {
    params.push(from);
    conditions.push(`rv.created_at >= $${String(params.length)}::date`);
  }
  if (to) {
    params.push(to);
    conditions.push(`rv.created_at < ($${String(params.length)}::date + 1)`);
  }
  return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', params };
}

function toReview(row: ReviewSummaryRow): AdminReview {
  return {
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at.toISOString(),
    reference: row.reference,
    guestName: row.guest_name,
    roomName: row.room_name,
  };
}

export async function loadReviewsSummary(
  from?: IsoDate,
  to?: IsoDate,
  limit?: number
): Promise<ReviewsResponse> {
  const count = Math.min(Math.max(limit ?? DEFAULT_REVIEW_COUNT, 1), MAX_REVIEW_COUNT);
  const { where, params } = dateRangeWhere(from, to);

  const topReviews = (orderBy: string) =>
    pool.query<ReviewSummaryRow>(
      `SELECT rv.rating, rv.comment, rv.created_at, b.reference, b.guest_name, r.name AS room_name
         FROM reviews rv
         JOIN bookings b ON b.id = rv.booking_id
         JOIN rooms r ON r.id = b.room_id
         ${where}
        ORDER BY ${orderBy}
        LIMIT ${String(count)}`,
      params
    );

  const [latest, best, worst, summary] = await Promise.all([
    topReviews('rv.created_at DESC'),
    topReviews('rv.rating DESC, rv.created_at DESC'),
    topReviews('rv.rating ASC, rv.created_at DESC'),
    pool.query<{ count: number; average: string }>(
      `SELECT count(*)::int AS count, COALESCE(round(avg(rv.rating), 2), 0) AS average
         FROM reviews rv ${where}`,
      params
    ),
  ]);

  const stats = summary.rows[0] ?? { count: 0, average: '0' };

  return {
    stats: { count: stats.count, average: Number(stats.average) },
    latest: latest.rows.map(toReview),
    best: best.rows.map(toReview),
    worst: worst.rows.map(toReview),
  };
}
