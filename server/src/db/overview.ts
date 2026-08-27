import { pool } from './pool.ts';
import { addDays, nightsBetween, today } from '../utils/dates.ts';
import type { IsoDate, OverviewResponse, PartySize } from '../types.ts';

const OVERVIEW_WINDOW_DAYS = 14;

type BookingRow = {
  reference: string;
  room_id: number;
  guest_name: string;
  check_in: IsoDate;
  check_out: IsoDate;
  guests: PartySize;
};

export async function loadOverview(from?: IsoDate, to?: IsoDate): Promise<OverviewResponse> {
  const start = from ?? today();
  const end = to ?? addDays(start, OVERVIEW_WINDOW_DAYS);

  const [rooms, bookings] = await Promise.all([
    pool.query<{ id: number; name: string; capacity: PartySize }>(
      'SELECT id, name, capacity FROM rooms ORDER BY id'
    ),
    pool.query<BookingRow>(
      `SELECT reference, room_id, guest_name, check_in, check_out, guests
         FROM bookings
        WHERE status = 'confirmed'
          AND daterange(check_in, check_out, '[)') && daterange($1::date, $2::date, '[)')
        ORDER BY check_in`,
      [start, end]
    ),
  ]);

  return {
    from: start,
    to: end,
    days: nightsBetween(start, end),
    rooms: rooms.rows,
    bookings: bookings.rows.map((row) => ({
      reference: row.reference,
      roomId: row.room_id,
      guestName: row.guest_name,
      checkIn: row.check_in,
      checkOut: row.check_out,
      guests: row.guests,
      nights: nightsBetween(row.check_in, row.check_out),
    })),
  };
}
