import type { JSX } from 'react';
import { Loading } from '../../../components/Loading/index.tsx';
import { Message } from '../../../components/Message/index.tsx';
import { formatDate } from '../../../shared/helper/date.ts';
import { useOverview } from './useOverview.ts';

export function OverviewScreen(): JSX.Element {
  const { from, to, grid, error, loading, setFrom, setTo, cellFor } = useOverview();

  return (
    <div>
      <h1>Overview</h1>
      <p className="muted">Who is in which room, night by night.</p>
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

      {loading && !grid && <Loading />}
      {grid && (
        <div className="grid-overview card">
          <table>
            <thead>
              <tr>
                <th>Room</th>
                {grid.days.map((day) => (
                  <th key={day} title={formatDate(day)}>
                    {day.slice(5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.rooms.map((room) => (
                <tr key={room.id}>
                  <td>
                    <strong>{room.name}</strong>
                  </td>
                  {grid.days.map((day) => {
                    const cell = cellFor(room.id, day);
                    return cell ? (
                      <td
                        key={day}
                        className="busy"
                        title={`${cell.guestName} · ${cell.reference}`}
                      >
                        {cell.guestName.split(' ')[0]}
                      </td>
                    ) : (
                      <td key={day} className="free">
                        ·
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
