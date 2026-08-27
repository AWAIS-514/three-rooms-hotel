import { useState } from 'react';
import { api } from '../../../api/index.ts';
import { useAdmin } from '../../../shared/hooks/useAdmin.ts';
import { useApiResource } from '../../../shared/hooks/useApiResource.ts';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue.ts';

export function useReviews() {
  const { token } = useAdmin();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const debouncedFrom = useDebouncedValue(from, 300);
  const debouncedTo = useDebouncedValue(to, 300);

  const { data, error, loading } = useApiResource(
    (signal) => api.adminReviews(token, { from: debouncedFrom, to: debouncedTo }, signal),
    [token, debouncedFrom, debouncedTo]
  );

  return {
    from,
    to,
    data,
    error,
    loading,
    setFrom,
    setTo,
    clearRange: () => {
      setFrom('');
      setTo('');
    },
  };
}
