import { useMemo, useState } from 'react';
import { api } from '../../../api/index.ts';
import { useAdmin } from '../../../shared/hooks/useAdmin.ts';
import { useApiResource } from '../../../shared/hooks/useApiResource.ts';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue.ts';
import { addDays, today } from '../../../shared/helper/date.ts';
import type { OverviewBookingCell } from '../../../types.ts';

const OVERVIEW_WINDOW_DAYS = 14;

export function useOverview() {
  const { token } = useAdmin();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(addDays(today(), OVERVIEW_WINDOW_DAYS));

  const debouncedFrom = useDebouncedValue(from, 300);
  const debouncedTo = useDebouncedValue(to, 300);

  const { data: grid, error, loading } = useApiResource(
    (signal) => api.adminOverview(token, { from: debouncedFrom, to: debouncedTo }, signal),
    [token, debouncedFrom, debouncedTo]
  );

  const occupancy = useMemo(() => {
    const map = new Map<string, OverviewBookingCell>();
    for (const booking of grid?.bookings ?? []) {
      for (const night of booking.nights) {
        map.set(`${String(booking.roomId)}|${night}`, booking);
      }
    }
    return map;
  }, [grid]);

  return {
    from,
    to,
    grid,
    error,
    loading,
    setFrom,
    setTo,
    cellFor: (roomId: number, day: string): OverviewBookingCell | undefined =>
      occupancy.get(`${String(roomId)}|${day}`),
  };
}
