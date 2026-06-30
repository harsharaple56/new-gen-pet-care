import { api, unwrap } from './api';
import type { ApiNotification } from '../types/notification';

export const notificationService = {
  list(): Promise<ApiNotification[]> {
    return unwrap<ApiNotification[]>(api.get('/notifications'));
  },

  markRead(id: string): Promise<ApiNotification> {
    return unwrap<ApiNotification>(api.patch(`/notifications/${id}/read`));
  },

  markAllRead(): Promise<{ success: boolean }> {
    return unwrap<{ success: boolean }>(api.patch('/notifications/read-all'));
  },
};
