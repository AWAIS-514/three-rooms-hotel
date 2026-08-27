import type { Request, Response } from 'express';
import {
  addReview,
  bookingView,
  cancelBooking,
  createBooking,
  setDinnerNights,
  type NewBooking,
} from '../db/bookings.ts';
import { badRequest } from '../http/errors.ts';
import { body, prop, routeParam } from '../http/request.ts';
import { isValidDateString, today } from '../utils/dates.ts';
import { EMAIL_PATTERN, isPartySize, isRating } from '../utils/guards.ts';
import type { IsoDate } from '../types.ts';

export async function getBookingByReference(req: Request, res: Response): Promise<void> {
  res.json(await bookingView(routeParam(req, 'reference')));
}

export async function cancelBookingByReference(req: Request, res: Response): Promise<void> {
  res.json(await cancelBooking(routeParam(req, 'reference')));
}

export async function postBooking(req: Request, res: Response): Promise<void> {
  const booking = await createBooking(parseNewBooking(body(req)));
  res.status(201).json(booking);
}

export async function putDinners(req: Request, res: Response): Promise<void> {
  const reference = routeParam(req, 'reference');
  const nights = parseDinnerNights(prop(body(req), 'dinners'));
  res.json(await setDinnerNights(reference, nights));
}

export async function postReview(req: Request, res: Response): Promise<void> {
  const reference = routeParam(req, 'reference');
  const { rating, comment } = parseReview(body(req));
  res.status(201).json(await addReview(reference, rating, comment));
}

function parseNewBooking(payload: unknown): NewBooking {
  const rawRoomId = prop(payload, 'roomId');
  const roomId = rawRoomId == null ? NaN : Number(rawRoomId);
  const guests = Number(prop(payload, 'guests'));
  const checkIn = prop(payload, 'checkIn');
  const checkOut = prop(payload, 'checkOut');
  const guestName = prop(payload, 'guestName');
  const guestEmail = prop(payload, 'guestEmail');

  if (!Number.isInteger(roomId)) throw badRequest('roomId is required');
  if (!isPartySize(guests)) throw badRequest('guests must be 1 or 2');
  if (!isValidDateString(checkIn) || !isValidDateString(checkOut)) {
    throw badRequest('checkIn and checkOut must be YYYY-MM-DD dates');
  }
  if (checkOut <= checkIn) throw badRequest('checkOut must be after checkIn');
  if (checkIn < today()) throw badRequest('checkIn cannot be in the past');
  if (typeof guestName !== 'string' || !guestName.trim()) throw badRequest('guestName is required');
  if (typeof guestEmail !== 'string' || !EMAIL_PATTERN.test(guestEmail)) {
    throw badRequest('a valid guestEmail is required');
  }

  return {
    roomId,
    guests,
    checkIn,
    checkOut,
    guestName: guestName.trim(),
    guestEmail: guestEmail.trim().toLowerCase(),
  };
}

function parseDinnerNights(raw: unknown): IsoDate[] {
  if (!Array.isArray(raw)) throw badRequest('dinners must be an array of dates');
  for (const night of raw) {
    if (!isValidDateString(night)) throw badRequest(`invalid date: ${String(night)}`);
  }
  return raw as IsoDate[];
}

function parseReview(payload: unknown): { rating: number; comment: string } {
  const rating = Number(prop(payload, 'rating'));
  if (!isRating(rating)) throw badRequest('rating must be 1-5');
  const rawComment = prop(payload, 'comment');
  return { rating, comment: typeof rawComment === 'string' ? rawComment.trim() : '' };
}
