import { api } from '../../../api/index.ts';
import { useApiResource } from '../../../shared/hooks/useApiResource.ts';

export function useHome() {
  const { data: rooms, error, loading } = useApiResource((signal) => api.listRooms(signal), []);
  return { rooms: rooms ?? [], error, loading };
}
