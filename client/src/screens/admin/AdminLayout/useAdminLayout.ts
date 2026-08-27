import { useNavigate } from 'react-router-dom';
import { session } from '../../../shared/helper/session.ts';
import { useAdmin } from '../../../shared/hooks/useAdmin.ts';

export function useAdminLayout() {
  const navigate = useNavigate();
  const { email } = useAdmin();

  const logout = (): void => {
    session.clear();
    navigate('/admin/login', { replace: true });
  };

  return { email, logout };
}
