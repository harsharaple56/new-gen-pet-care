import { api, unwrap } from './api';
import type { ApiUser } from '../types/user';
import type { Coordinates } from '../types/location';

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  city?: string;
  state?: string;
  bio?: string;
  avatarUrl?: string;
}

export const userService = {
  me(): Promise<ApiUser> {
    return unwrap<ApiUser>(api.get('/users/me'));
  },

  updateProfile(payload: UpdateProfilePayload): Promise<ApiUser> {
    return unwrap<ApiUser>(api.patch('/users/profile', payload));
  },

  updateLocation(coords: Coordinates & { city?: string; state?: string }): Promise<ApiUser> {
    return unwrap<ApiUser>(api.patch('/users/location', coords));
  },

  updateAvatar(formData: FormData): Promise<ApiUser> {
    return unwrap<ApiUser>(
      api.patch('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },
};
