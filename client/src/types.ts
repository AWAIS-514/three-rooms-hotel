import type { ReactNode } from 'react';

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

export type AvailabilityResponse = {
  checkIn: IsoDate | undefined;
  checkOut: IsoDate | undefined;
  rooms: RoomSummary[];
};

export type LoginResponse = {
  token: string;
  email: string;
};

export type OverviewBookingCell = {
  reference: string;
  roomId: number;
  guestName: string;
  checkIn: IsoDate;
  checkOut: IsoDate;
  guests: PartySize;
  nights: IsoDate[];
};

export type OverviewResponse = {
  from: IsoDate;
  to: IsoDate;
  days: IsoDate[];
  rooms: { id: number; name: string; capacity: PartySize }[];
  bookings: OverviewBookingCell[];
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

export type AdminSession = {
  token: string;
  email: string;
};

export type MessageProps = {
  error?: string;
  success?: string;
};

export type RequireAdminProps = {
  children: ReactNode;
};
