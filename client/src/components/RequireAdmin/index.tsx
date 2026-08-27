import type { JSX } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { session } from '../../shared/helper/session.ts';
import { AdminContext } from '../../shared/hooks/useAdmin.ts';
import type { RequireAdminProps } from '../../types.ts';

export function RequireAdmin({ children }: RequireAdminProps): JSX.Element {
  const location = useLocation();
  const { token, email } = session;
  if (!token || !email) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  return <AdminContext.Provider value={{ token, email }}>{children}</AdminContext.Provider>;
}
