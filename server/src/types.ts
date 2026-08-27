export type IsoDate = string;

export type BookingStatus = 'confirmed' | 'cancelled';

export type PartySize = 1 | 2;

export type Rating = 1 | 2 | 3 | 4 | 5;

export type RoomSummary = {
  id: number;
  name: string;
  capacity: PartySize;
  description: string;
};

export type BookingView = {
  reference: string;
  status: BookingStatus;
  room: { id: number; name: string; capacity: PartySize };
  guestName: string;
  guestEmail: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  guests: PartySize;
  nights: IsoDate[];
  dinners: IsoDate[];
  review: { rating: Rating; comment: string; createdAt: string } | null;
  canReview: boolean;
  createdAt: string;
};

export type LoginResponse = {
  token: string;
  email: string;
};

export type MeResponse = {
  email: string;
};

export type OverviewResponse = {
  from: IsoDate;
  to: IsoDate;
  days: IsoDate[];
  rooms: { id: number; name: string; capacity: PartySize }[];
  bookings: {
    reference: string;
    roomId: number;
    guestName: string;
    checkIn: IsoDate;
    checkOut: IsoDate;
    guests: PartySize;
    nights: IsoDate[];
  }[];
};

export type AdminBookingRow = {
  reference: string;
  guestName: string;
  guestEmail: string;
  roomName: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  guests: PartySize;
  status: BookingStatus;
  createdAt: string;
};

export type DinnerService = {
  date: IsoDate;
  totalGuests: number;
  bookings: { reference: string; guestName: string; roomName: string; guests: PartySize }[];
};

export type DinnersResponse = {
  today: DinnerService;
  tomorrow: DinnerService;
};

export type AdminReview = {
  rating: Rating;
  comment: string;
  createdAt: string;
  reference: string;
  guestName: string;
  roomName: string;
};

export type ReviewsResponse = {
  stats: { count: number; average: number };
  latest: AdminReview[];
  best: AdminReview[];
  worst: AdminReview[];
};

export type ErrorResponse = {
  error: string;
  details?: unknown;
};

export type AdminTokenClaims = {
  sub: number;
  email: string;
};

export type RoomRow = {
  id: number;
  name: string;
  capacity: PartySize;
  description: string;
};

export type AdminUserRow = {
  id: number;
  email: string;
  password_hash: string;
};

export type BookingRow = {
  id: number;
  reference: string;
  room_id: number;
  guest_name: string;
  guest_email: string;
  check_in: IsoDate;
  check_out: IsoDate;
  guests: PartySize;
  status: BookingStatus;
  created_at: Date;
};

export type BookingWithRoomRow = BookingRow & {
  room_name: string;
  room_capacity: PartySize;
};

export type ReviewRow = {
  id: number;
  booking_id: number;
  rating: Rating;
  comment: string;
  created_at: Date;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    interface Request {
      admin?: AdminTokenClaims;
    }
  }
}
