import type { JSX } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAdminLayout } from './useAdminLayout.ts';

export function AdminLayout(): JSX.Element {
  const { email, logout } = useAdminLayout();

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <span className="brand">The Three Rooms · Staff</span>
        <nav className="admin-nav">
          <NavLink to="/admin/overview">Overview</NavLink>
          <NavLink to="/admin/bookings">Bookings</NavLink>
          <NavLink to="/admin/dinners">Dinners</NavLink>
          <NavLink to="/admin/reviews">Reviews</NavLink>
          <span className="who">{email}</span>
          <button className="link logout" onClick={logout}>
            Log out
          </button>
        </nav>
      </header>
      <div className="admin-body container-wide">
        <Outlet />
      </div>
    </div>
  );
}
