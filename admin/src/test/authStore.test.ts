import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../services/admin', () => ({
  authApi: {
    login: vi.fn(),
    me: vi.fn(),
  },
}));

import { useAuthStore } from '../store/authStore';
import { authApi } from '../services/admin';

const sampleUser = { id: '1', fullName: 'Admin', email: 'a@b.dev', role: 'ADMIN' } as never;

describe('authStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, loading: false, initialized: false });
    vi.clearAllMocks();
  });

  it('logs in, stores token & user', async () => {
    (authApi.login as ReturnType<typeof vi.fn>).mockResolvedValue({ user: sampleUser, token: 'tok' });
    await useAuthStore.getState().login('a@b.dev', 'pw');
    expect(localStorage.getItem('ppc_admin_token')).toBe('tok');
    expect(useAuthStore.getState().user).toEqual(sampleUser);
  });

  it('logout clears state', () => {
    localStorage.setItem('ppc_admin_token', 'tok');
    useAuthStore.setState({ user: sampleUser });
    useAuthStore.getState().logout();
    expect(localStorage.getItem('ppc_admin_token')).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('bootstrap without token marks initialized', async () => {
    await useAuthStore.getState().bootstrap();
    expect(useAuthStore.getState().initialized).toBe(true);
    expect(authApi.me).not.toHaveBeenCalled();
  });

  it('bootstrap with token loads user', async () => {
    localStorage.setItem('ppc_admin_token', 'tok');
    (authApi.me as ReturnType<typeof vi.fn>).mockResolvedValue(sampleUser);
    await useAuthStore.getState().bootstrap();
    expect(useAuthStore.getState().user).toEqual(sampleUser);
  });

  it('login error resets loading and rethrows', async () => {
    (authApi.login as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('bad'));
    await expect(useAuthStore.getState().login('x', 'y')).rejects.toThrow('bad');
    expect(useAuthStore.getState().loading).toBe(false);
  });
});
