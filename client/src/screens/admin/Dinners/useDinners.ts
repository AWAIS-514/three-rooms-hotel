import { api } from '../../../api/index.ts';
import { useAdmin } from '../../../shared/hooks/useAdmin.ts';
import { useApiResource } from '../../../shared/hooks/useApiResource.ts';

export function useDinners() {
  const { token } = useAdmin();
  const { data: schedule, error, loading } = useApiResource(
    (signal) => api.adminDinners(token, signal),
    [token]
  );
  return { schedule, error, loading };
}
