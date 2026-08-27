import { pool } from './pool.ts';
import type { IsoDate, PartySize, RoomRow, RoomSummary } from '../types.ts';

function toRoomSummary(row: RoomRow): RoomSummary {
  return { id: row.id, name: row.name, capacity: row.capacity, description: row.description };
}

export async function listRooms(): Promise<RoomSummary[]> {
  const { rows } = await pool.query<RoomRow>(
    'SELECT id, name, capacity, description FROM rooms ORDER BY id'
  );
  return rows.map(toRoomSummary);
}

export async function findAvailableRooms(
  checkIn: IsoDate,
  checkOut: IsoDate,
  guests?: PartySize
): Promise<RoomSummary[]> {
  const params: (string | number)[] = [checkIn, checkOut];
  let capacityFilter = '';
  if (guests !== undefined) {
    params.push(guests);
    capacityFilter = 'AND r.capacity >= $3';
  }

  const { rows } = await pool.query<RoomRow>(
    `SELECT r.id, r.name, r.capacity, r.description
       FROM rooms r
      WHERE NOT EXISTS (
        SELECT 1 FROM bookings b
         WHERE b.room_id = r.id
           AND b.status = 'confirmed'
           AND daterange(b.check_in, b.check_out, '[)') && daterange($1::date, $2::date, '[)')
      )
      ${capacityFilter}
      ORDER BY r.id`,
    params
  );
  return rows.map(toRoomSummary);
}
