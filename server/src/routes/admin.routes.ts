import { Router } from 'express';
import { asyncHandler } from '../http/async-handler.ts';
import { loginRateLimit } from '../middleware/rate-limit.ts';
import { requireAdmin } from '../middleware/require-admin.ts';
import { getMe, postLogin } from '../controllers/auth.controller.ts';
import { getOverview } from '../controllers/overview.controller.ts';
import { listBookings } from '../controllers/admin-bookings.controller.ts';
import { getDinners } from '../controllers/dinners.controller.ts';
import { getReviews } from '../controllers/reviews.controller.ts';
import {
  cancelBookingByReference,
  getBookingByReference,
} from '../controllers/bookings.controller.ts';

export const adminRoutes = Router();

adminRoutes.post('/login', loginRateLimit, asyncHandler(postLogin));

adminRoutes.use(requireAdmin);

adminRoutes.get('/me', getMe);
adminRoutes.get('/overview', asyncHandler(getOverview));
adminRoutes.get('/bookings', asyncHandler(listBookings));
adminRoutes.get('/bookings/:reference', asyncHandler(getBookingByReference));
adminRoutes.post('/bookings/:reference/cancel', asyncHandler(cancelBookingByReference));
adminRoutes.get('/dinners', asyncHandler(getDinners));
adminRoutes.get('/reviews', asyncHandler(getReviews));
