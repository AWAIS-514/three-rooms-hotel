import { pool } from './pool.ts';
import { addDays, today } from '../utils/dates.ts';
import type { DinnerService, DinnersResponse, IsoDate, PartySize } from '../types.ts';

type DinnerRow = {
  dinner_date: IsoDate;
  reference: string;
  guest_name: string;
  guests: PartySize;
  room_name: string;
};

export async function loadUpcomingDinners(): Promise<DinnersResponse> {
  const dates: [IsoDate, IsoDate] = [today(), addDays(today(), 1)];

  const { rows } = await pool.query<DinnerRow>(
    `SELECT bd.dinner_date, b.reference, b.guest_name, b.guests, r.name AS room_name
       FROM booking_dinners bd
       JOIN bookings b ON b.id = bd.booking_id
       JOIN rooms r ON r.id = b.room_id
      WHERE b.status = 'confirmed'
        AND bd.dinner_date = ANY($1::date[])
      ORDER BY bd.dinner_date, b.guest_name`,
    [dates]
  );

  const serviceFor = (date: IsoDate): DinnerService => {
    const entries = rows.filter((row) => row.dinner_date === date);
    return {
      date,
      totalGuests: entries.reduce((sum, row) => sum + row.guests, 0),
      bookings: entries.map((row) => ({
        reference: row.reference,
        guestName: row.guest_name,
        roomName: row.room_name,
        guests: row.guests,
      })),
    };
  };

  return { today: serviceFor(dates[0]), tomorrow: serviceFor(dates[1]) };
}
