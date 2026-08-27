import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import { pool, withTransaction } from './pool.ts';
import { config } from '../config.ts';
import { generateReference } from '../utils/reference.ts';
import { addDays, nightsBetween, today } from '../utils/dates.ts';
import type { IsoDate, PartySize, Rating, RoomRow } from '../types.ts';

const BCRYPT_ROUNDS = 10;

type SeedRoom = {
  name: string;
  capacity: PartySize;
  description: string;
};

type SeedBooking = {
  room: number;
  name: string;
  email: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  guests: PartySize;
  dinners: IsoDate[];
  review?: { rating: Rating; comment: string };
};

const ROOMS: SeedRoom[] = [
  {
    name: 'The Garden Room',
    capacity: 2,
    description: 'Ground-floor room opening onto the garden. Queen bed.',
  },
  {
    name: 'The Loft',
    capacity: 2,
    description: 'Top-floor room with sloped ceilings and a skylight. Double bed.',
  },
  { name: 'The Nook', capacity: 1, description: 'Cosy single room overlooking the courtyard.' },
];

export async function seed(): Promise<void> {
  for (const account of config.adminAccounts) {
    const hash = await bcrypt.hash(account.password, BCRYPT_ROUNDS);
    await pool.query(
      `INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [account.email, hash]
    );
  }

  for (const room of ROOMS) {
    await pool.query(
      `INSERT INTO rooms (name, capacity, description) VALUES ($1, $2, $3)
       ON CONFLICT (name) DO UPDATE SET capacity = EXCLUDED.capacity, description = EXCLUDED.description`,
      [room.name, room.capacity, room.description]
    );
  }

  const { rows: rooms } = await pool.query<RoomRow>('SELECT * FROM rooms ORDER BY id');
  const [gardenRoom, loft, nook] = rooms;
  if (!gardenRoom || !loft || !nook) {
    throw new Error('seed: expected the three rooms to exist after upsert');
  }

  const { rows: counts } = await pool.query<{ n: number }>(
    'SELECT count(*)::int AS n FROM bookings'
  );
  if ((counts[0]?.n ?? 0) > 0) {
    console.log('[db] bookings already present, skipping sample bookings');
    return;
  }

  const sample: SeedBooking[] = [
    {
      room: gardenRoom.id,
      name: 'Priya Nair',
      email: 'priya@example.com',
      checkIn: addDays(today(), -10),
      checkOut: addDays(today(), -7),
      guests: 2,
      dinners: [addDays(today(), -10), addDays(today(), -8)],
      review: { rating: 5, comment: 'Wonderful stay, the garden was gorgeous at breakfast.' },
    },
    {
      room: loft.id,
      name: 'Tom Becker',
      email: 'tom@example.com',
      checkIn: addDays(today(), 1),
      checkOut: addDays(today(), 4),
      guests: 1,
      dinners: [addDays(today(), 1)],
    },
    {
      room: nook.id,
      name: 'Aisha Khan',
      email: 'aisha@example.com',
      checkIn: addDays(today(), 5),
      checkOut: addDays(today(), 8),
      guests: 1,
      dinners: [],
    },
    {
      room: loft.id,
      name: 'Marco Rossi',
      email: 'marco@example.com',
      checkIn: addDays(today(), -20),
      checkOut: addDays(today(), -18),
      guests: 2,
      dinners: [addDays(today(), -20), addDays(today(), -19)],
    },
  ];

  for (const booking of sample) {
    await withTransaction(async (client) => {
      const reference = generateReference();
      const { rows } = await client.query<{ id: number }>(
        `INSERT INTO bookings (reference, room_id, guest_name, guest_email, check_in, check_out, guests)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          reference,
          booking.room,
          booking.name,
          booking.email,
          booking.checkIn,
          booking.checkOut,
          booking.guests,
        ]
      );
      const bookingId = rows[0]?.id;
      if (bookingId === undefined) throw new Error('seed: INSERT did not return an id');

      const validNights = new Set(nightsBetween(booking.checkIn, booking.checkOut));
      for (const date of booking.dinners) {
        if (validNights.has(date)) {
          await client.query(
            'INSERT INTO booking_dinners (booking_id, dinner_date) VALUES ($1, $2)',
            [bookingId, date]
          );
        }
      }
      if (booking.review) {
        await client.query(
          'INSERT INTO reviews (booking_id, rating, comment) VALUES ($1, $2, $3)',
          [bookingId, booking.review.rating, booking.review.comment]
        );
      }
      console.log(`[db] seeded booking ${reference} for ${booking.name}`);
    });
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  seed()
    .then(() => pool.end())
    .catch((err: unknown) => {
      console.error(err);
      process.exit(1);
    });
}
