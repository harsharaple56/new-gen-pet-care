/**
 * Shared TypeScript domain types for the Pet Premium Care app.
 * Mirrors the planned backend models so the mock layer can be swapped for the
 * real API without touching the UI.
 */

export type UserRole = 'USER' | 'SHOP_OWNER' | 'ADMIN';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  role: UserRole;
  bio?: string;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  city?: string;
  state?: string;
  locationLat?: number;
  locationLng?: number;
}

export type PetGender = 'Male' | 'Female';

export type PetStatus = 'ACTIVE' | 'SOLD' | 'INACTIVE' | 'DRAFT' | 'PENDING_REVIEW';

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  type: string; // Dog, Cat, Bird, Reptile
  breed: string;
  ageLabel: string; // "2 Months", "1 year"
  gender: PetGender;
  price: number;
  description: string;
  healthStatus: string[];
  vaccinated: boolean;
  verified: boolean;
  rating: number;
  city: string;
  state: string;
  locationLat: number;
  locationLng: number;
  status: PetStatus;
  images: string[];
  views?: number;
  likes?: number;
}

export type ShopStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_REVIEW';

export interface ShopService {
  id: string;
  serviceName: string;
  durationLabel: string;
  price: number;
  description?: string;
}

export interface Shop {
  id: string;
  ownerId: string;
  shopName: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  locationLat: number;
  locationLng: number;
  openingTime: string;
  closingTime: string;
  isOpenNow: boolean;
  rating: number;
  totalReviews: number;
  distanceKm: number;
  isVerified: boolean;
  status: ShopStatus;
  categories: string[];
  images: string[];
  logoUrl: string;
  services: ShopService[];
}

export interface Category {
  id: string;
  label: string;
  icon: string; // vector icon name
  iconSet: 'ion' | 'mci' | 'feather';
  color: string;
}

export interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SellerTrustProfile {
  userId: string;
  name: string;
  avatarUrl: string;
  verified: boolean;
  responseRate: number; // percent
  memberSince: number;
  totalListings: number;
  reviewCount: number;
  reviews: Review[];
}

export type MessageType = 'TEXT' | 'IMAGE' | 'LISTING';

export interface ChatMessage {
  id: string;
  senderId: string;
  message?: string;
  type: MessageType;
  imageUrl?: string;
  listing?: { petId: string; name: string; price: number; image: string };
  createdAt: string;
}

export interface Chat {
  id: string;
  participant: { id: string; name: string; avatar: string; online: boolean };
  messages: ChatMessage[];
}

export type FavoriteType = 'PET' | 'SHOP';
