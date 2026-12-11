import { useCallback, useEffect, useRef, useState } from 'react';
import type { SortDirection } from './types';

export function useSortState(initialKey: string, initialAscending = true) {
  const [sortBy, setSortBy] = useState(initialKey);
  const [ascending, setAscending] = useState(initialAscending);

  const onSortChanged = useCallback((nextKey: string, nextAsc: boolean) => {
    setSortBy(nextKey);
    setAscending(nextAsc);
  }, []);

  const order: SortDirection = ascending ? 'asc' : 'desc';

  return { sortBy, ascending, order, onSortChanged };
}

export function usePolling(callback: () => void, intervalMs: number, enabled = true) {
  const saved = useRef(callback);
  saved.current = callback;

  useEffect(() => {
    if (!enabled || intervalMs <= 0) return;
    const id = setInterval(() => {
      saved.current();
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
}
