import { Router } from 'express';
import { asyncHandler } from '../http/async-handler.ts';
import { getAvailability, getRooms } from '../controllers/rooms.controller.ts';
import {
  cancelBookingByReference,
  getBookingByReference,
  postBooking,
  postReview,
  putDinners,
} from '../controllers/bookings.controller.ts';

export const publicRoutes = Router();

publicRoutes.get('/rooms', asyncHandler(getRooms));
publicRoutes.get('/availability', asyncHandler(getAvailability));
publicRoutes.post('/bookings', asyncHandler(postBooking));
publicRoutes.get('/bookings/:reference', asyncHandler(getBookingByReference));
publicRoutes.post('/bookings/:reference/cancel', asyncHandler(cancelBookingByReference));
publicRoutes.put('/bookings/:reference/dinners', asyncHandler(putDinners));
publicRoutes.post('/bookings/:reference/review', asyncHandler(postReview));
