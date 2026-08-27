import { useState } from 'react';
import { api, messageOf } from '../../../api/index.ts';
import { useAdmin } from '../../../shared/hooks/useAdmin.ts';
import { useApiResource } from '../../../shared/hooks/useApiResource.ts';
import type { BookingView } from '../../../types.ts';

export type StatusFilter = '' | 'confirmed' | 'cancelled';

export function useBookings() {
  const { token } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('');
  const [selected, setSelected] = useState<BookingView | null>(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  const {
    data,
    error: listError,
    loading,
    refetch,
  } = useApiResource(
    (signal) => api.adminBookings(token, statusFilter, signal),
    [token, statusFilter]
  );

  async function showDetails(reference: string): Promise<void> {
    setActionError('');
    setNotice('');
    try {
      setSelected(await api.adminGetBooking(token, reference));
    } catch (err) {
      setActionError(messageOf(err));
    }
  }

  async function cancel(reference: string): Promise<void> {
    if (!window.confirm(`Cancel booking ${reference}?`)) return;
    try {
      setSelected(await api.adminCancelBooking(token, reference));
      setNotice(`Booking ${reference} cancelled.`);
      refetch();
    } catch (err) {
      setActionError(messageOf(err));
    }
  }

  return {
    bookings: data ?? [],
    selected,
    statusFilter,
    error: listError || actionError,
    loading,
    notice,
    setStatusFilter,
    showDetails,
    closeDetails: () => {
      setSelected(null);
    },
    cancel,
  };
}
