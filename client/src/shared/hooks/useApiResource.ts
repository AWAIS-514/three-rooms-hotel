import { useCallback, useEffect, useRef, useState } from 'react';
import type { DependencyList } from 'react';

type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

type ApiResource<T> = {
  data: T | null;
  error: string;
  loading: boolean;
  refetch: () => void;
};

export function useApiResource<T>(fetcher: Fetcher<T>, deps: DependencyList): ApiResource<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetcherRef
      .current(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  return { data, error, loading, refetch };
}
