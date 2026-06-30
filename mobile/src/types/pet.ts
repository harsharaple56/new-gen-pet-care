import type { ApiUser } from './user';

export type ApiPetGender = 'MALE' | 'FEMALE' | 'UNKNOWN';
export type ApiPetStatus = 'ACTIVE' | 'SOLD' | 'INACTIVE' | 'PENDING_REVIEW';

export interface ApiPetImage {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

export interface ApiPet {
  id: string;
  ownerId: string;
  name: string;
  type: string;
  breed: string | null;
  age: string | null;
  gender: ApiPetGender;
  price: number;
  description: string | null;
  healthStatus: string | null;
  vaccinated: boolean;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  state: string | null;
  status: ApiPetStatus;
  views: number;
  createdAt: string;
  updatedAt: string;
  images: ApiPetImage[];
  owner?: ApiUser;
  distanceKm?: number;
}

export interface CreatePetPayload {
  name: string;
  type: string;
  breed?: string;
  age?: string;
  gender?: ApiPetGender;
  price?: number;
  description?: string;
  healthStatus?: string;
  vaccinated?: boolean;
  latitude?: number;
  longitude?: number;
  city?: string;
  state?: string;
}

export interface PetQuery {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  breed?: string;
  gender?: ApiPetGender;
  vaccinated?: boolean;
  minPrice?: number;
  maxPrice?: number;
  city?: string;
  state?: string;
  status?: ApiPetStatus;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  sort?: 'newest' | 'priceAsc' | 'priceDesc';
}
