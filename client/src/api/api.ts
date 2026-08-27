import type {
  AdminBookingRow,
  AvailabilityResponse,
  BookingView,
  DinnersResponse,
  LoginResponse,
  OverviewResponse,
  ReviewsResponse,
  RoomSummary,
} from '../types.ts';
import type { BookingDraft, DateRange, ReviewDraft } from './types.ts';
import { buildQuery, request } from './request.ts';

const bookingPath = (reference: string, suffix = ''): string =>
  `/bookings/${encodeURIComponent(reference)}${suffix}`;

export const api = {
  listRooms: (signal?: AbortSignal): Promise<RoomSummary[]> => request('/rooms', { signal }),

  availability: (
    params: { checkIn: string; checkOut: string; guests: number },
    signal?: AbortSignal
  ): Promise<AvailabilityResponse> => request(`/availability${buildQuery(params)}`, { signal }),

  createBooking: (booking: BookingDraft): Promise<BookingView> =>
    request('/bookings', { method: 'POST', body: booking }),

  getBooking: (reference: string): Promise<BookingView> => request(bookingPath(reference)),

  cancelBooking: (reference: string): Promise<BookingView> =>
    request(bookingPath(reference, '/cancel'), { method: 'POST' }),

  setDinners: (reference: string, dinners: string[]): Promise<BookingView> =>
    request(bookingPath(reference, '/dinners'), { method: 'PUT', body: { dinners } }),

  addReview: (reference: string, review: ReviewDraft): Promise<BookingView> =>
    request(bookingPath(reference, '/review'), { method: 'POST', body: review }),

  adminLogin: (email: string, password: string): Promise<LoginResponse> =>
    request('/admin/login', { method: 'POST', body: { email, password } }),

  adminOverview: (
    token: string,
    range: DateRange = {},
    signal?: AbortSignal
  ): Promise<OverviewResponse> => request(`/admin/overview${buildQuery(range)}`, { token, signal }),

  adminBookings: (
    token: string,
    status: string,
    signal?: AbortSignal
  ): Promise<AdminBookingRow[]> =>
    request(`/admin/bookings${buildQuery({ status })}`, { token, signal }),

  adminGetBooking: (token: string, reference: string): Promise<BookingView> =>
    request(`/admin${bookingPath(reference)}`, { token }),

  adminCancelBooking: (token: string, reference: string): Promise<BookingView> =>
    request(`/admin${bookingPath(reference, '/cancel')}`, { method: 'POST', token }),

  adminDinners: (token: string, signal?: AbortSignal): Promise<DinnersResponse> =>
    request('/admin/dinners', { token, signal }),

  adminReviews: (
    token: string,
    range: DateRange = {},
    signal?: AbortSignal
  ): Promise<ReviewsResponse> => request(`/admin/reviews${buildQuery(range)}`, { token, signal }),
};
