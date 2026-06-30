import { api } from './api';
import type {
  AdminUser,
  AppSetting,
  ApiEnvelope,
  Chat,
  DashboardSummary,
  Message,
  Notification,
  PageMeta,
  Pet,
  Report,
  Review,
  Shop,
} from '../types';

export interface ListResult<T> {
  data: T[];
  meta: PageMeta;
}

async function getList<T>(url: string, params?: Record<string, unknown>): Promise<ListResult<T>> {
  const res = await api.get<ApiEnvelope<T[]>>(url, { params });
  const meta = res.data.meta ?? { total: res.data.data.length, page: 1, limit: res.data.data.length || 1, totalPages: 1 };
  return { data: res.data.data, meta };
}
async function getOne<T>(url: string): Promise<T> {
  const res = await api.get<ApiEnvelope<T>>(url);
  return res.data.data;
}
async function patch<T>(url: string, body: unknown): Promise<T> {
  const res = await api.patch<ApiEnvelope<T>>(url, body);
  return res.data.data;
}
async function del<T>(url: string): Promise<T> {
  const res = await api.delete<ApiEnvelope<T>>(url);
  return res.data.data;
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<ApiEnvelope<{ user: AdminUser; token: string }>>('/auth/login', { email, password }).then((r) => r.data.data),
  me: () => getOne<AdminUser>('/auth/me'),
};

export const dashboardApi = {
  summary: () => getOne<DashboardSummary>('/dashboard'),
};

export const usersApi = {
  list: (p: Record<string, unknown>) => getList<AdminUser>('/users', p),
  get: (id: string) => getOne<AdminUser>(`/users/${id}`),
  update: (id: string, body: Partial<AdminUser>) => patch<AdminUser>(`/users/${id}`, body),
  setRole: (id: string, role: string) => patch<AdminUser>(`/users/${id}/role`, { role }),
  setStatus: (id: string, isActive: boolean) => patch<AdminUser>(`/users/${id}/status`, { isActive }),
  remove: (id: string) => del(`/users/${id}`),
};

export const petsApi = {
  list: (p: Record<string, unknown>) => getList<Pet>('/pets', p),
  get: (id: string) => getOne<Pet>(`/pets/${id}`),
  setStatus: (id: string, status: string) => patch<Pet>(`/pets/${id}/status`, { status }),
  remove: (id: string) => del(`/pets/${id}`),
};

export const shopsApi = {
  list: (p: Record<string, unknown>) => getList<Shop>('/shops', p),
  get: (id: string) => getOne<Shop>(`/shops/${id}`),
  setStatus: (id: string, status: string) => patch<Shop>(`/shops/${id}/status`, { status }),
  verify: (id: string, isVerified: boolean) => patch<Shop>(`/shops/${id}/verify`, { isVerified }),
  remove: (id: string) => del(`/shops/${id}`),
};

export const reportsApi = {
  list: (p: Record<string, unknown>) => getList<Report>('/reports', p),
  setStatus: (id: string, status: string) => patch<Report>(`/reports/${id}/status`, { status }),
  setNote: (id: string, adminNote: string) => patch<Report>(`/reports/${id}/note`, { adminNote }),
};

export const reviewsApi = {
  list: (p: Record<string, unknown>) => getList<Review>('/reviews', p),
  remove: (id: string) => del(`/reviews/${id}`),
};

export const chatsApi = {
  list: (p: Record<string, unknown>) => getList<Chat>('/chats', p),
  messages: (id: string) => getOne<Message[]>(`/chats/${id}/messages`),
};

export const notificationsApi = {
  list: (p: Record<string, unknown>) => getList<Notification>('/notifications', p),
  create: (body: Record<string, unknown>) => api.post('/notifications', body).then((r) => r.data.data),
};

export const settingsApi = {
  list: () => getOne<AppSetting[]>('/settings'),
  update: (key: string, value: string, type?: string) => patch<AppSetting>(`/settings/${key}`, { value, type }),
};
