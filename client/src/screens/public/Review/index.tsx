import type { JSX } from 'react';
import { Message } from '../../../components/Message/index.tsx';
import { Stars } from '../../../components/Stars/index.tsx';
import { formatDate } from '../../../shared/helper/date.ts';
import type { Rating } from '../../../types.ts';
import { useReview } from './useReview.ts';

const RATINGS: Rating[] = [5, 4, 3, 2, 1];

export function ReviewScreen(): JSX.Element {
  const vm = useReview();

  return (
    <div className="page">
      <h1>Leave a review</h1>
      <Message error={vm.error} />

      <form className="card" onSubmit={vm.submitLookup}>
        <label htmlFor="reference">Booking confirmation reference</label>
        <div className="lookup">
          <input
            id="reference"
            value={vm.reference}
            onChange={(e) => {
              vm.setReference(e.target.value);
            }}
            placeholder="HTL-XXXXXX"
            required
          />
          <button disabled={vm.busy}>{vm.busy ? 'Looking…' : 'Find booking'}</button>
        </div>
      </form>

      {vm.booking?.review && (
        <div className="card">
          <h2>Thanks for your review</h2>
          <p className="muted">
            {vm.booking.room.name} · {formatDate(vm.booking.checkIn)}
          </p>
          <Stars rating={vm.booking.review.rating} />
          <p>{vm.booking.review.comment}</p>
        </div>
      )}

      {vm.booking && !vm.booking.review && vm.booking.canReview && (
        <form
          className="card"
          onSubmit={(e) => {
            void vm.submitReview(e);
          }}
        >
          <h2>How was your stay in {vm.booking.room.name}?</h2>
          <p className="muted small">
            {formatDate(vm.booking.checkIn)} → {formatDate(vm.booking.checkOut)}
          </p>
          <label htmlFor="rating">Rating</label>
          <select
            id="rating"
            value={vm.rating}
            onChange={(e) => {
              vm.setRating(Number(e.target.value) as Rating);
            }}
          >
            {RATINGS.map((value) => (
              <option key={value} value={value}>
                {value} star{value > 1 ? 's' : ''}
              </option>
            ))}
          </select>
          <label htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            value={vm.comment}
            onChange={(e) => {
              vm.setComment(e.target.value);
            }}
            placeholder="Tell us about your stay…"
          />
          <div className="form-actions">
            <button disabled={vm.busy}>{vm.busy ? 'Submitting…' : 'Submit review'}</button>
          </div>
        </form>
      )}

      {vm.unavailableReason && (
        <div className="card">
          <p className="muted">{vm.unavailableReason}</p>
        </div>
      )}
    </div>
  );
}
