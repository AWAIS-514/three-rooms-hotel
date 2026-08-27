import type { JSX } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';

export function PublicLayout(): JSX.Element {
  return (
    <>
      <header className="site-header">
        <div className="inner">
          <Link to="/" className="brand">
            The Three Rooms
          </Link>
          <nav className="nav">
            <NavLink to="/book">Book a stay</NavLink>
            <NavLink to="/manage">Manage booking</NavLink>
            <NavLink to="/review">Leave a review</NavLink>
          </nav>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>

      <footer className="container footer">
        <span className="small">
          The Three Rooms · a very small hotel · <Link to="/admin">staff login</Link>
        </span>
      </footer>
    </>
  );
}
