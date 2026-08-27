import type { Pool, PoolClient } from 'pg';
import { pool, withTransaction } from './pool.ts';
import { badRequest, conflict, notFound } from '../http/errors.ts';
import { generateReference } from '../utils/reference.ts';
import { isDatabaseError } from '../utils/guards.ts';
import { nightsBetween, today } from '../utils/dates.ts';
import type { BookingView, BookingWithRoomRow, IsoDate, PartySize, ReviewRow } from '../types.ts';

export type Queryable = Pool | PoolClient;

const EXCLUSION_VIOLATION = '23P01';

type LoadedBooking = {
  booking: BookingWithRoomRow;
  dinners: IsoDate[];
  review: Pick<ReviewRow, 'rating' | 'comment' | 'created_at'> | null;
};

export type NewBooking = {
  roomId: number;
  checkIn: IsoDate;
  checkOut: IsoDate;
  guests: PartySize;
  guestName: string;
  guestEmail: string;
};

async function loadBooking(reference: string, db: Queryable = pool): Promise<LoadedBooking> {
  const { rows } = await db.query<BookingWithRoomRow>(
    `SELECT b.*, r.name AS room_name, r.capacity AS room_capacity
       FROM bookings b
       JOIN rooms r ON r.id = b.room_id
      WHERE b.reference = $1`,
    [reference]
  );
  const booking = rows[0];
  if (!booking) throw notFound('No booking found for that reference');

  const [dinnerRows, reviewRows] = await Promise.all([
    db.query<{ dinner_date: IsoDate }>(
      'SELECT dinner_date FROM booking_dinners WHERE booking_id = $1',
      [booking.id]
    ),
    db.query<Pick<ReviewRow, 'rating' | 'comment' | 'created_at'>>(
      'SELECT rating, comment, created_at FROM reviews WHERE booking_id = $1',
      [booking.id]
    ),
  ]);

  return {
    booking,
    dinners: dinnerRows.rows.map((row) => row.dinner_date),
    review: reviewRows.rows[0] ?? null,
  };
}

function toBookingView({ booking, dinners, review }: LoadedBooking): BookingView {
  return {
    reference: booking.reference,
    status: booking.status,
    room: { id: booking.room_id, name: booking.room_name, capacity: booking.room_capacity },
    guestName: booking.guest_name,
    guestEmail: booking.guest_email,
    checkIn: booking.check_in,
    checkOut: booking.check_out,
    guests: booking.guests,
    nights: nightsBetween(booking.check_in, booking.check_out),
    dinners: [...dinners].sort(),
    review: review
      ? {
          rating: review.rating,
          comment: review.comment,
          createdAt: review.created_at.toISOString(),
        }
      : null,
    canReview: booking.status === 'confirmed' && booking.check_out <= today() && !review,
    createdAt: booking.created_at.toISOString(),
  };
}

export async function bookingView(reference: string, db?: Queryable): Promise<BookingView> {
  return toBookingView(await loadBooking(reference, db));
}

export async function createBooking(input: NewBooking): Promise<BookingView> {
  return withTransaction(async (tx) => {
    const { rows } = await tx.query<{ capacity: PartySize }>(
      'SELECT capacity FROM rooms WHERE id = $1',
      [input.roomId]
    );
    const room = rows[0];
    if (!room) throw notFound('Room not found');
    if (room.capacity < input.guests) {
      throw badRequest('That room does not fit the number of guests');
    }

    let reference: string;
    try {
      const inserted = await tx.query<{ reference: string }>(
        `INSERT INTO bookings (reference, room_id, guest_name, guest_email, check_in, check_out, guests)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING reference`,
        [
          generateReference(),
          input.roomId,
          input.guestName,
          input.guestEmail,
          input.checkIn,
          input.checkOut,
          input.guests,
        ]
      );
      const row = inserted.rows[0];
      if (!row) throw new Error('createBooking: INSERT did not return a reference');
      reference = row.reference;
    } catch (err) {
      if (isDatabaseError(err) && err.code === EXCLUSION_VIOLATION) {
        throw conflict('That room is no longer available for those dates');
      }
      throw err;
    }

    return bookingView(reference, tx);
  });
}

export async function cancelBooking(reference: string): Promise<BookingView> {
  return withTransaction(async (tx) => {
    const { booking } = await loadBooking(reference, tx);
    if (booking.status === 'cancelled') throw conflict('This booking is already cancelled');
    await tx.query(`UPDATE bookings SET status = 'cancelled' WHERE id = $1`, [booking.id]);
    return bookingView(reference, tx);
  });
}

export async function setDinnerNights(reference: string, nights: IsoDate[]): Promise<BookingView> {
  return withTransaction(async (tx) => {
    const { booking } = await loadBooking(reference, tx);
    if (booking.status === 'cancelled') throw conflict('This booking is cancelled');

    const stayNights = new Set(nightsBetween(booking.check_in, booking.check_out));
    const validated = [...new Set(nights)];
    for (const night of validated) {
      if (!stayNights.has(night)) throw badRequest(`${night} is not a night of this booking`);
    }

    await tx.query('DELETE FROM booking_dinners WHERE booking_id = $1', [booking.id]);
    for (const night of validated) {
      await tx.query('INSERT INTO booking_dinners (booking_id, dinner_date) VALUES ($1, $2)', [
        booking.id,
        night,
      ]);
    }

    return bookingView(reference, tx);
  });
}

export async function addReview(
  reference: string,
  rating: number,
  comment: string
): Promise<BookingView> {
  return withTransaction(async (tx) => {
    const { booking, review } = await loadBooking(reference, tx);
    if (booking.status === 'cancelled') throw conflict('Cannot review a cancelled booking');
    if (booking.check_out > today()) {
      throw conflict('You can only review after the last day of your booking');
    }
    if (review) throw conflict('A review has already been submitted for this booking');

    await tx.query('INSERT INTO reviews (booking_id, rating, comment) VALUES ($1, $2, $3)', [
      booking.id,
      rating,
      comment,
    ]);

    return bookingView(reference, tx);
  });
}
