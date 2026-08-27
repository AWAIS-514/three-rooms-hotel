import { memo } from 'react';
import type { JSX } from 'react';
import { Loading } from '../../../components/Loading/index.tsx';
import { Message } from '../../../components/Message/index.tsx';
import { formatDate } from '../../../shared/helper/date.ts';
import type { DinnerService } from '../../../types.ts';
import { useDinners } from './useDinners.ts';

const DinnerCard = memo(function DinnerCard({
  title,
  service,
}: {
  title: string;
  service: DinnerService;
}) {
  return (
    <div className="card dinner-card">
      <h2>{title}</h2>
      <p className="muted small">{formatDate(service.date)}</p>
      <div className="stat">
        <div className="n">{service.totalGuests}</div>
        <div className="l">dinners to prepare</div>
      </div>
      {service.bookings.length === 0 ? (
        <p className="muted">No one booked for dinner.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Guest</th>
              <th>Room</th>
              <th>Covers</th>
            </tr>
          </thead>
          <tbody>
            {service.bookings.map((booking) => (
              <tr key={booking.reference}>
                <td>{booking.guestName}</td>
                <td>{booking.roomName}</td>
                <td>{booking.guests}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
});

export function DinnersScreen(): JSX.Element {
  const { schedule, error, loading } = useDinners();

  return (
    <div>
      <h1>Dinners schedule</h1>
      <p className="muted">How many dinners the kitchen needs to prepare.</p>
      <Message error={error} />
      {loading && !schedule && <Loading />}
      {schedule && (
        <div className="row">
          <DinnerCard title="Today" service={schedule.today} />
          <DinnerCard title="Tomorrow" service={schedule.tomorrow} />
        </div>
      )}
    </div>
  );
}
