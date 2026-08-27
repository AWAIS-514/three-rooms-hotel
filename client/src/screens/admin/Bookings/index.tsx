import type { JSX } from 'react';
import { Message } from '../../../components/Message/index.tsx';
import { StatusPill } from '../../../components/StatusPill/index.tsx';
import { Stars } from '../../../components/Stars/index.tsx';
import { formatDate } from '../../../shared/helper/date.ts';
import { useBookings, type StatusFilter } from './useBookings.ts';

export function BookingsScreen(): JSX.Element {
  const {
    bookings,
    selected,
    statusFilter,
    error,
    loading,
    notice,
    setStatusFilter,
    showDetails,
    closeDetails,
    cancel,
  } = useBookings();

  return (
    <div>
      <h1>Bookings</h1>
      <Message error={error} success={notice} />

      <div className="filter">
        <label htmlFor="statusFilter">Filter</label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter);
          }}
        >
          <option value="">All</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="card scroll-x">
        <table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Guest</th>
              <th>Room</th>
              <th>Dates</th>
              <th>Guests</th>
              <th>Status</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.reference}>
                <td>
                  <code>{booking.reference}</code>
                </td>
                <td>
                  {booking.guestName}
                  <br />
                  <span className="small muted">{booking.guestEmail}</span>
                </td>
                <td>{booking.roomName}</td>
                <td className="small">
                  {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
                </td>
                <td>{booking.guests}</td>
                <td>
                  <StatusPill status={booking.status} />
                </td>
                <td>
                  <button
                    className="link"
                    onClick={() => {
                      void showDetails(booking.reference);
                    }}
                  >
                    details
                  </button>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  {loading ? 'Loading bookings…' : 'No bookings.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="card">
          <div className="split-row">
            <h2>{selected.reference}</h2>
            <StatusPill status={selected.status} />
          </div>
          <p className="muted">
            {selected.room.name} · {formatDate(selected.checkIn)} → {formatDate(selected.checkOut)}{' '}
            · {selected.guests} {selected.guests === 1 ? 'guest' : 'guests'}
          </p>
          <p>
            <strong>{selected.guestName}</strong> — {selected.guestEmail}
          </p>

          <h4>Dinner nights</h4>
          {selected.dinners.length > 0 ? (
            <ul>
              {selected.dinners.map((night) => (
                <li key={night}>{formatDate(night)}</li>
              ))}
            </ul>
          ) : (
            <p className="muted small">No dinners booked.</p>
          )}

          {selected.review && (
            <>
              <h4>Review</h4>
              <Stars rating={selected.review.rating} />
              <p className="muted">{selected.review.comment}</p>
            </>
          )}

          <div className="card-section">
            {selected.status === 'confirmed' && (
              <button
                className="danger"
                onClick={() => {
                  void cancel(selected.reference);
                }}
              >
                Cancel booking
              </button>
            )}
            <button className="secondary spaced-left" onClick={closeDetails}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
