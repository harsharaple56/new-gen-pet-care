export type ApiUserRole = 'USER' | 'SHOP_OWNER' | 'ADMIN';

/** User as returned by the backend (never includes passwordHash). */
export interface ApiUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  role: ApiUserRole;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  state: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}
