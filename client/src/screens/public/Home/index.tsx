import type { JSX } from 'react';
import { Link } from 'react-router-dom';
import { Loading } from '../../../components/Loading/index.tsx';
import { Message } from '../../../components/Message/index.tsx';
import { useHome } from './useHome.ts';

export function HomeScreen(): JSX.Element {
  const { rooms, error, loading } = useHome();

  return (
    <>
      <section className="hero">
        <h1>A very small hotel</h1>
        <p>
          Three rooms, a garden, and dinner if you&rsquo;d like it. Pick your dates and we&rsquo;ll
          show you what&rsquo;s free.
        </p>
        <p className="cta">
          <Link to="/book">
            <button>Check availability</button>
          </Link>
        </p>
      </section>

      <section>
        <h2>Our rooms</h2>
        <Message error={error} />
        {loading && rooms.length === 0 && <Loading label="Loading rooms…" />}
        {rooms.map((room) => (
          <div className="card room-card" key={room.id}>
            <h3>{room.name}</h3>
            <div className="cap">Sleeps {room.capacity}</div>
            <p className="muted">{room.description}</p>
          </div>
        ))}
      </section>
    </>
  );
}
