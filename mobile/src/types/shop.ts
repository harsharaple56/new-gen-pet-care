import type { ApiUser } from './user';

export type ApiShopStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_REVIEW';

export interface ApiShopImage {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

export interface ApiShopService {
  id: string;
  shopId: string;
  serviceName: string;
  price: number;
  description: string | null;
}

export interface ApiShop {
  id: string;
  ownerId: string;
  shopName: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  openingTime: string | null;
  closingTime: string | null;
  rating: number;
  totalReviews: number;
  isVerified: boolean;
  status: ApiShopStatus;
  createdAt: string;
  updatedAt: string;
  images: ApiShopImage[];
  services: ApiShopService[];
  owner?: ApiUser;
  distanceKm?: number;
}

export interface CreateShopPayload {
  shopName: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  openingTime?: string;
  closingTime?: string;
}

export interface ShopQuery {
  page?: number;
  limit?: number;
  search?: string;
  service?: string;
  minRating?: number;
  verifiedOnly?: boolean;
  city?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}
