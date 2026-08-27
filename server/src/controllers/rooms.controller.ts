import type { Request, Response } from 'express';
import { findAvailableRooms, listRooms } from '../db/rooms.ts';
import { badRequest } from '../http/errors.ts';
import { queryDate, queryString } from '../http/request.ts';
import { isPartySize } from '../utils/guards.ts';
import type { PartySize } from '../types.ts';

export async function getRooms(_req: Request, res: Response): Promise<void> {
  res.json(await listRooms());
}

export async function getAvailability(req: Request, res: Response): Promise<void> {
  const checkIn = queryDate(req, 'checkIn');
  const checkOut = queryDate(req, 'checkOut');
  if (!checkIn || !checkOut) throw badRequest('checkIn and checkOut are required');
  if (checkOut <= checkIn) throw badRequest('checkOut must be after checkIn');

  const guests = parseGuests(queryString(req, 'guests'));
  const rooms = await findAvailableRooms(checkIn, checkOut, guests);
  res.json({ checkIn, checkOut, rooms });
}

function parseGuests(raw: string | undefined): PartySize | undefined {
  if (raw === undefined) return undefined;
  const guests = Number(raw);
  if (!isPartySize(guests)) throw badRequest('guests must be 1 or 2');
  return guests;
}
