import { memo } from 'react';
import type { Rating } from '../../types.ts';

const MAX_RATING = 5;

export const Stars = memo(function Stars({ rating }: { rating: Rating }) {
  return (
    <span className="stars" title={`${String(rating)} / ${String(MAX_RATING)}`}>
      {'★'.repeat(rating)}
      {'☆'.repeat(MAX_RATING - rating)}
    </span>
  );
});
