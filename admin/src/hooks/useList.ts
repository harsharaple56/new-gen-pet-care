import { useCallback, useEffect, useState } from 'react';
import type { ListResult } from '../services/admin';
import type { PageMeta } from '../types';
import { getErrorMessage } from '../services/api';

const EMPTY_META: PageMeta = { total: 0, page: 1, limit: 20, totalPages: 1 };

export function useList<T>(fetcher: (params: Record<string, unknown>) => Promise<ListResult<T>>) {
  const [rows, setRows] = useState<T[]>([]);
  const [meta, setMeta] = useState<PageMeta>(EMPTY_META);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetcher({ page, search: search || undefined, ...filters });
      setRows(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fetcher, page, search, filters]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    rows, meta, loading, error, page, search, filters,
    setPage, setSearch: (s: string) => { setPage(1); setSearch(s); },
    setFilters: (f: Record<string, unknown>) => { setPage(1); setFilters(f); },
    reload: load,
  };
}
