import type { Request, Response } from 'express';
import { listAdminBookings, type BookingStatusFilter } from '../db/admin-bookings.ts';
import { queryString } from '../http/request.ts';

export async function listBookings(req: Request, res: Response): Promise<void> {
  const status = queryString(req, 'status');
  const filter: BookingStatusFilter | undefined =
    status === 'confirmed' || status === 'cancelled' ? status : undefined;
  res.json(await listAdminBookings(filter));
}
