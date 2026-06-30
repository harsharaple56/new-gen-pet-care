import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useList } from '../hooks/useList';

describe('useList', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads rows and meta', async () => {
    const fetcher = vi.fn().mockResolvedValue({ data: [{ id: '1' }], meta: { total: 1, page: 1, limit: 20, totalPages: 1 } });
    const { result } = renderHook(() => useList(fetcher));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.rows).toHaveLength(1);
  });

  it('captures errors', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('nope'));
    const { result } = renderHook(() => useList(fetcher));
    await waitFor(() => expect(result.current.error).toBe('nope'));
  });

  it('resets page when searching', async () => {
    const fetcher = vi.fn().mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 } });
    const { result } = renderHook(() => useList(fetcher));
    act(() => result.current.setPage(3));
    act(() => result.current.setSearch('cat'));
    await waitFor(() => expect(result.current.page).toBe(1));
    expect(fetcher).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'cat', page: 1 }));
  });
});
