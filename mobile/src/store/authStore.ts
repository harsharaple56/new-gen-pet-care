import { create } from 'zustand';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';
import { setUnauthorizedHandler } from '../services/api';
import type { ApiUser } from '../types/user';
import type { AuthCredentials, RegisterPayload } from '../types/auth';

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: ApiUser | null;
  token: string | null;
  status: AuthStatus;
  error: string | null;

  login: (credentials: AuthCredentials) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  restore: () => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: ApiUser) => void;
  reset: () => void;
}

const initialState = {
  user: null,
  token: null,
  status: 'idle' as AuthStatus,
  error: null,
};

export const useAuthStore = create<AuthState>((set, get) => ({
  ...initialState,

  login: async (credentials) => {
    set({ status: 'loading', error: null });
    try {
      const { user, token } = await authService.login(credentials);
      socketService.connect(token);
      set({ user, token, status: 'authenticated' });
    } catch (err) {
      set({ status: 'unauthenticated', error: (err as { message?: string }).message ?? 'Login failed' });
      throw err;
    }
  },

  register: async (payload) => {
    set({ status: 'loading', error: null });
    try {
      const { user, token } = await authService.register(payload);
      socketService.connect(token);
      set({ user, token, status: 'authenticated' });
    } catch (err) {
      set({ status: 'unauthenticated', error: (err as { message?: string }).message ?? 'Registration failed' });
      throw err;
    }
  },

  restore: async () => {
    set({ status: 'loading' });
    try {
      const session = await authService.restoreSession();
      if (session) {
        socketService.connect(session.token);
        set({ user: session.user, token: session.token, status: 'authenticated' });
      } else {
        set({ status: 'unauthenticated' });
      }
    } catch {
      set({ status: 'unauthenticated' });
    }
  },

  logout: async () => {
    await authService.logout();
    socketService.disconnect();
    set({ ...initialState, status: 'unauthenticated' });
  },

  setUser: (user) => set({ user }),

  reset: () => set(initialState),
}));

// Auto-logout when any request returns 401.
setUnauthorizedHandler(() => {
  void useAuthStore.getState().logout();
});
