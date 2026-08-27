import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, messageOf } from '../../../api/index.ts';
import type { BookingView, IsoDate } from '../../../types.ts';

export function useManageBooking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reference, setReference] = useState(searchParams.get('ref') ?? '');
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(
    async (ref: string): Promise<void> => {
      const trimmed = ref.trim();
      setError('');
      setNotice('');
      setBusy(true);
      try {
        setBooking(await api.getBooking(trimmed));
        setSearchParams({ ref: trimmed });
      } catch (err) {
        setBooking(null);
        setError(messageOf(err));
      } finally {
        setBusy(false);
      }
    },
    [setSearchParams]
  );

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) void lookup(ref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submitLookup(event: FormEvent): void {
    event.preventDefault();
    void lookup(reference);
  }

  async function toggleDinner(night: IsoDate): Promise<void> {
    if (!booking) return;
    const nights = new Set(booking.dinners);
    if (nights.has(night)) nights.delete(night);
    else nights.add(night);
    try {
      setBooking(await api.setDinners(booking.reference, [...nights]));
      setNotice('Dinner plans updated.');
    } catch (err) {
      setError(messageOf(err));
    }
  }

  async function cancelBooking(): Promise<void> {
    if (!booking) return;
    if (!window.confirm('Cancel this booking? This cannot be undone.')) return;
    try {
      setBooking(await api.cancelBooking(booking.reference));
      setNotice('Your booking has been cancelled.');
    } catch (err) {
      setError(messageOf(err));
    }
  }

  return {
    reference,
    booking,
    error,
    notice,
    busy,
    setReference,
    submitLookup,
    toggleDinner,
    cancelBooking,
  };
}
