import { createContext, useContext } from 'react';
import type { AdminSession } from '../../types.ts';

export const AdminContext = createContext<AdminSession | null>(null);

export function useAdmin(): AdminSession {
  const session = useContext(AdminContext);
  if (!session) {
    throw new Error('useAdmin must be used within <RequireAdmin>');
  }
  return session;
}
