import type { JSX } from 'react';
import { Link } from 'react-router-dom';
import { Message } from '../../../components/Message/index.tsx';
import { StatusPill } from '../../../components/StatusPill/index.tsx';
import { Stars } from '../../../components/Stars/index.tsx';
import { formatDate } from '../../../shared/helper/date.ts';
import { useManageBooking } from './useManageBooking.ts';

export function ManageBookingScreen(): JSX.Element {
  const {
    reference,
    booking,
    error,
    notice,
    busy,
    setReference,
    submitLookup,
    toggleDinner,
    cancelBooking,
  } = useManageBooking();

  return (
    <div className="page">
      <h1>Manage your booking</h1>
      <Message error={error} success={notice} />

      <form className="card" onSubmit={submitLookup}>
        <label htmlFor="reference">Booking confirmation reference</label>
        <div className="lookup">
          <input
            id="reference"
            value={reference}
            onChange={(e) => {
              setReference(e.target.value);
            }}
            placeholder="HTL-XXXXXX"
            required
          />
          <button disabled={busy}>{busy ? 'Looking…' : 'Find booking'}</button>
        </div>
      </form>

      {booking && (
        <div className="card">
          <div className="split-row">
            <h2>{booking.room.name}</h2>
            <StatusPill status={booking.status} />
          </div>
          <p className="muted">
            {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} · {booking.guests}{' '}
            {booking.guests === 1 ? 'guest' : 'guests'} · booked by {booking.guestName}
          </p>
          <p className="small muted">Reference: {booking.reference}</p>

          {booking.status === 'confirmed' && (
            <>
              <h3>Dinner at the hotel</h3>
              <p className="small muted">
                Tick the nights you&rsquo;d like dinner. You can change this any time before your
                stay.
              </p>
              {booking.nights.map((night) => (
                <div className="checkbox-row" key={night}>
                  <input
                    type="checkbox"
                    id={`dinner-${night}`}
                    checked={booking.dinners.includes(night)}
                    onChange={() => {
                      void toggleDinner(night);
                    }}
                  />
                  <label htmlFor={`dinner-${night}`}>{formatDate(night)}</label>
                </div>
              ))}

              <div className="card-section">
                <button
                  className="danger"
                  onClick={() => {
                    void cancelBooking();
                  }}
                >
                  Cancel booking
                </button>
              </div>
            </>
          )}

          {booking.review && (
            <div className="card-section">
              <h3>Your review</h3>
              <Stars rating={booking.review.rating} />
              <p className="muted">{booking.review.comment}</p>
            </div>
          )}
          {booking.canReview && (
            <p className="small">
              Your stay is over —{' '}
              <Link to={`/review?ref=${booking.reference}`}>leave a review</Link>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
