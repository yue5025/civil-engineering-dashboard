import { useState, useEffect, useCallback, useRef } from 'react';

interface UseApiOptions<T> {
  immediate?: boolean;
  deps?: any[];          // 依赖数组变化时自动重新请求
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useApi<T>(
  apiCall: () => Promise<{ data: T }>,
  options: UseApiOptions<T> = {}
): UseApiResult<T> {
  const { immediate = true, deps } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<Error | null>(null);

  // 使用 ref 持有回调，避免无限循环
  const apiCallRef = useRef(apiCall);
  const onSuccessRef = useRef(options.onSuccess);
  const onErrorRef = useRef(options.onError);
  useEffect(() => { apiCallRef.current = apiCall; });
  useEffect(() => { onSuccessRef.current = options.onSuccess; });
  useEffect(() => { onErrorRef.current = options.onError; });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCallRef.current();
      setData(response.data);
      onSuccessRef.current?.(response.data);
    } catch (err) {
      const e = err instanceof Error ? err : new Error('Unknown error');
      setError(e);
      onErrorRef.current?.(e);
    } finally {
      setLoading(false);
    }
  }, []); // 空依赖，fetchData 永不重建

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate, ...(deps || [])]);

  return { data, loading, error, refetch: fetchData };
}

// 用于 mutations（创建、更新、删除）
export function useMutation<T, P = unknown>(
  apiCall: (params: P) => Promise<{ data: T }>
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const apiCallRef = useRef(apiCall);
  useEffect(() => { apiCallRef.current = apiCall; });

  const mutate = useCallback(async (params: P) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCallRef.current(params);
      setData(response.data);
      return response.data;
    } catch (err) {
      const e = err instanceof Error ? err : new Error('Unknown error');
      setError(e);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { mutate, data, loading, error };
}
