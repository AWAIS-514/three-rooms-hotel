import { memo } from 'react';
import type { JSX } from 'react';
import { Loading } from '../../../components/Loading/index.tsx';
import { Message } from '../../../components/Message/index.tsx';
import { Stars } from '../../../components/Stars/index.tsx';
import { formatDate } from '../../../shared/helper/date.ts';
import type { AdminReview } from '../../../types.ts';
import { useReviews } from './useReviews.ts';

const ReviewList = memo(function ReviewList({
  title,
  reviews,
}: {
  title: string;
  reviews: AdminReview[];
}) {
  return (
    <div className="card review-list">
      <h3>{title}</h3>
      {reviews.length === 0 && <p className="muted small">Nothing in this range.</p>}
      {reviews.map((review, index) => (
        <div className="entry" key={`${review.reference}-${String(index)}`}>
          <Stars rating={review.rating} />
          <p>{review.comment || <span className="muted">(no comment)</span>}</p>
          <p className="small muted">
            {review.guestName} · {review.roomName} · {formatDate(review.createdAt)}
          </p>
        </div>
      ))}
    </div>
  );
});

export function ReviewsScreen(): JSX.Element {
  const { from, to, data, error, loading, setFrom, setTo, clearRange } = useReviews();

  return (
    <div>
      <h1>Reviews</h1>
      <Message error={error} />

      <div className="row date-range">
        <div>
          <label htmlFor="from">From</label>
          <input
            id="from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
            }}
          />
        </div>
        <div>
          <label htmlFor="to">To</label>
          <input
            id="to"
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
            }}
          />
        </div>
      </div>
      {(from || to) && (
        <button className="link" onClick={clearRange}>
          clear range
        </button>
      )}

      {loading && !data && <Loading />}
      {data && (
        <>
          <div className="stat-row stat-row--spaced">
            <div className="stat">
              <div className="n">{data.stats.count}</div>
              <div className="l">reviews</div>
            </div>
            <div className="stat">
              <div className="n">{data.stats.average || '—'}</div>
              <div className="l">average rating</div>
            </div>
          </div>
          <div className="row">
            <ReviewList title="Latest" reviews={data.latest} />
            <ReviewList title="Best" reviews={data.best} />
            <ReviewList title="Worst" reviews={data.worst} />
          </div>
        </>
      )}
    </div>
  );
}
