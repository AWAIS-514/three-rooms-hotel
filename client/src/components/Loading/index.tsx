import { memo } from 'react';
import type { JSX } from 'react';

export const Loading = memo(function Loading({ label = 'Loading…' }: { label?: string }): JSX.Element {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="small muted">{label}</span>
    </div>
  );
});
