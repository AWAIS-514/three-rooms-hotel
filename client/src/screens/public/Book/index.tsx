import type { JSX } from 'react';
import { Link } from 'react-router-dom';
import { Message } from '../../../components/Message/index.tsx';
import { formatDate, today } from '../../../shared/helper/date.ts';
import type { PartySize } from '../../../types.ts';
import { useBook } from './useBook.ts';

export function BookScreen(): JSX.Element {
  const vm = useBook();

  if (vm.step === 'done' && vm.confirmation) {
    const { confirmation } = vm;
    return (
      <div className="page page--roomy">
        <h1>You&rsquo;re booked in</h1>
        <p>
          We&rsquo;ve held <strong>{confirmation.room.name}</strong> for you.
        </p>
        <div className="confirmation-ref">{confirmation.reference}</div>
        <p className="muted">
          Keep this reference — you&rsquo;ll need it to manage your booking or leave a review. From{' '}
          {formatDate(confirmation.checkIn)} to {formatDate(confirmation.checkOut)},{' '}
          {confirmation.guests} {confirmation.guests === 1 ? 'guest' : 'guests'}.
        </p>
        <Link to={`/manage?ref=${confirmation.reference}`}>
          <button>Manage this booking</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Book a stay</h1>
      <Message error={vm.error} />

      <form
        onSubmit={(e) => {
          void vm.searchRooms(e);
        }}
        className="card"
      >
        <div className="row">
          <div>
            <label htmlFor="checkIn">Check in</label>
            <input
              id="checkIn"
              type="date"
              min={today()}
              value={vm.checkIn}
              onChange={(e) => {
                vm.setCheckIn(e.target.value);
              }}
              required
            />
          </div>
          <div>
            <label htmlFor="checkOut">Check out</label>
            <input
              id="checkOut"
              type="date"
              min={vm.checkIn || today()}
              value={vm.checkOut}
              onChange={(e) => {
                vm.setCheckOut(e.target.value);
              }}
              required
            />
          </div>
          <div>
            <label htmlFor="guests">Guests</label>
            <select
              id="guests"
              value={vm.guests}
              onChange={(e) => {
                vm.setGuests(Number(e.target.value) as PartySize);
              }}
            >
              <option value={1}>1 person</option>
              <option value={2}>2 people</option>
            </select>
          </div>
        </div>
        <div className="form-actions">
          <button disabled={vm.busy}>{vm.busy ? 'Searching…' : 'Show available rooms'}</button>
        </div>
      </form>

      {vm.step !== 'dates' && (
        <section>
          <h2>Available rooms</h2>
          {vm.availableRooms.length === 0 && (
            <p className="muted">
              Nothing free for those dates and party size. Try different dates.
            </p>
          )}
          {vm.availableRooms.map((room) => (
            <button
              type="button"
              key={room.id}
              className={`card room-card as-button ${vm.selectedRoom?.id === room.id ? 'selected' : ''}`}
              onClick={() => {
                vm.chooseRoom(room);
              }}
            >
              <h3>{room.name}</h3>
              <div className="cap">Sleeps {room.capacity}</div>
              <p className="muted">{room.description}</p>
              {vm.selectedRoom?.id === room.id && <span className="small">Selected ✓</span>}
            </button>
          ))}
        </section>
      )}

      {vm.step === 'confirm' && vm.selectedRoom && (
        <form
          onSubmit={(e) => {
            void vm.confirmBooking(e);
          }}
          className="card"
        >
          <h2>Confirm your booking</h2>
          <p className="muted">
            {vm.selectedRoom.name} · {formatDate(vm.checkIn)} → {formatDate(vm.checkOut)} ·{' '}
            {vm.guests} {vm.guests === 1 ? 'guest' : 'guests'}
          </p>
          <label htmlFor="guestName">Your name</label>
          <input
            id="guestName"
            value={vm.guestName}
            onChange={(e) => {
              vm.setGuestName(e.target.value);
            }}
            required
          />
          <label htmlFor="guestEmail">Email</label>
          <input
            id="guestEmail"
            type="email"
            value={vm.guestEmail}
            onChange={(e) => {
              vm.setGuestEmail(e.target.value);
            }}
            required
          />
          <div className="form-actions">
            <button disabled={vm.busy}>{vm.busy ? 'Booking…' : 'Confirm booking'}</button>
          </div>
        </form>
      )}
    </div>
  );
}
