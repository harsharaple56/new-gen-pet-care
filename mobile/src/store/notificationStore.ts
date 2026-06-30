import { create } from 'zustand';
import { notificationService } from '../services/notificationService';
import type { ApiNotification } from '../types/notification';

interface NotificationState {
  items: ApiNotification[];
  loading: boolean;
  error: string | null;

  unreadCount: () => number;
  fetchNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  items: [] as ApiNotification[],
  loading: false,
  error: null as string | null,
};

export const useNotificationStore = create<NotificationState>((set, get) => ({
  ...initialState,

  unreadCount: () => get().items.filter((n) => !n.isRead).length,

  fetchNotifications: async () => {
    set({ loading: true, error: null });
    try {
      const items = await notificationService.list();
      set({ items, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load notifications' });
    }
  },

  markRead: async (id) => {
    // Optimistic update.
    set((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, isRead: true } : n)) }));
    try {
      await notificationService.markRead(id);
    } catch {
      void get().fetchNotifications();
    }
  },

  markAllRead: async () => {
    set((s) => ({ items: s.items.map((n) => ({ ...n, isRead: true })) }));
    try {
      await notificationService.markAllRead();
    } catch {
      void get().fetchNotifications();
    }
  },

  reset: () => set(initialState),
}));
