import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, messageOf } from '../../../api/index.ts';
import type { BookingView, Rating } from '../../../types.ts';

function unavailableReasonFor(booking: BookingView | null): string | null {
  if (!booking || booking.review || booking.canReview) return null;
  return booking.status === 'cancelled'
    ? 'This booking was cancelled, so it cannot be reviewed.'
    : 'You can leave a review once your stay is over.';
}

export function useReview() {
  const [searchParams] = useSearchParams();
  const [reference, setReference] = useState(searchParams.get('ref') ?? '');
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [rating, setRating] = useState<Rating>(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function lookup(): Promise<void> {
    setError('');
    setBusy(true);
    try {
      setBooking(await api.getBooking(reference.trim()));
    } catch (err) {
      setBooking(null);
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (searchParams.get('ref')) void lookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submitLookup(event: FormEvent): void {
    event.preventDefault();
    void lookup();
  }

  async function submitReview(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!booking) return;
    setError('');
    setBusy(true);
    try {
      setBooking(await api.addReview(booking.reference, { rating, comment }));
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  return {
    reference,
    booking,
    rating,
    comment,
    error,
    busy,
    unavailableReason: unavailableReasonFor(booking),
    setReference,
    setRating,
    setComment,
    submitLookup,
    submitReview,
  };
}
