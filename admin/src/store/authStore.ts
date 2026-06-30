import { create } from 'zustand';
import { authApi } from '../services/admin';
import { tokenStore } from '../services/api';
import type { AdminUser } from '../types';

interface AuthState {
  user: AdminUser | null;
  loading: boolean;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  bootstrap: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  login: async (email, password) => {
    set({ loading: true });
    try {
      const { user, token } = await authApi.login(email, password);
      tokenStore.set(token);
      set({ user, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },
  logout: () => {
    tokenStore.clear();
    set({ user: null });
  },
  bootstrap: async () => {
    if (!tokenStore.get()) {
      set({ initialized: true });
      return;
    }
    try {
      const user = await authApi.me();
      set({ user, initialized: true });
    } catch {
      tokenStore.clear();
      set({ user: null, initialized: true });
    }
  },
}));
