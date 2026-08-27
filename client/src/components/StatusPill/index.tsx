import { memo } from 'react';
import type { BookingStatus } from '../../types.ts';

export const StatusPill = memo(function StatusPill({ status }: { status: BookingStatus }) {
  return <span className={`pill ${status}`}>{status}</span>;
});
