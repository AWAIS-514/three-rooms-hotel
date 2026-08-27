import { pool } from './pool.ts';
import type { AdminBookingRow, IsoDate, PartySize } from '../types.ts';

type Row = {
  reference: string;
  guest_name: string;
  guest_email: string;
  room_name: string;
  check_in: IsoDate;
  check_out: IsoDate;
  guests: PartySize;
  status: AdminBookingRow['status'];
  created_at: Date;
};

export type BookingStatusFilter = 'confirmed' | 'cancelled';

export async function listAdminBookings(status?: BookingStatusFilter): Promise<AdminBookingRow[]> {
  const { rows } = await pool.query<Row>(
    `SELECT b.reference, b.guest_name, b.guest_email, b.check_in, b.check_out,
            b.guests, b.status, b.created_at, r.name AS room_name
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
       ${status ? 'WHERE b.status = $1' : ''}
      ORDER BY b.check_in DESC`,
    status ? [status] : []
  );

  return rows.map((row) => ({
    reference: row.reference,
    guestName: row.guest_name,
    guestEmail: row.guest_email,
    roomName: row.room_name,
    checkIn: row.check_in,
    checkOut: row.check_out,
    guests: row.guests,
    status: row.status,
    createdAt: row.created_at.toISOString(),
  }));
}
