export type ApiError = Error & {
  status?: number;
  details?: unknown;
};

export type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string;
  signal?: AbortSignal;
};

export type QueryValue = string | number | undefined | null;

export type DateRange = Partial<Record<'from' | 'to' | 'limit', string | number>>;

export type BookingDraft = {
  roomId: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
};

export type ReviewDraft = {
  rating: number;
  comment: string;
};
