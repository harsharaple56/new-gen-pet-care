import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tokenStore, getErrorMessage } from '../services/api';
import { AxiosError } from 'axios';

describe('tokenStore', () => {
  beforeEach(() => localStorage.clear());
  it('sets, gets and clears token', () => {
    tokenStore.set('abc');
    expect(tokenStore.get()).toBe('abc');
    tokenStore.clear();
    expect(tokenStore.get()).toBeNull();
  });
});

describe('getErrorMessage', () => {
  it('extracts envelope message from axios error', () => {
    const err = new AxiosError('net');
    err.response = { data: { message: 'Forbidden' } } as never;
    expect(getErrorMessage(err)).toBe('Forbidden');
  });
  it('falls back to error message', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('boom');
  });
  it('handles unknown', () => {
    expect(getErrorMessage('weird')).toBe('Unexpected error');
  });
});

describe('admin api service', () => {
  beforeEach(() => vi.resetModules());
  it('login posts credentials and returns data', async () => {
    vi.doMock('axios', () => {
      const post = vi.fn().mockResolvedValue({ data: { data: { user: { id: '1' }, token: 't' } } });
      return { default: { create: () => ({ post, interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } }, get: vi.fn(), patch: vi.fn(), delete: vi.fn() }) }, AxiosError };
    });
    const { authApi } = await import('../services/admin');
    const res = await authApi.login('e', 'p');
    expect(res.token).toBe('t');
  });
});
