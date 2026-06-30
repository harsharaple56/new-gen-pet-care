export type UserRole = 'USER' | 'SHOP_OWNER' | 'ADMIN';
export type PetStatus = 'ACTIVE' | 'SOLD' | 'INACTIVE' | 'PENDING_REVIEW' | 'REJECTED';
export type ShopStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_REVIEW' | 'REJECTED';
export type ReportStatus = 'OPEN' | 'REVIEWED' | 'RESOLVED';
export type Gender = 'MALE' | 'FEMALE' | 'UNKNOWN';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PageMeta;
}

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  city: string | null;
  state: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string | null;
  price: number;
  gender: Gender;
  vaccinated: boolean;
  status: PetStatus;
  city: string | null;
  ownerId: string;
  owner?: { fullName: string };
  createdAt: string;
}

export interface Shop {
  id: string;
  shopName: string;
  description: string | null;
  city: string | null;
  state: string | null;
  status: ShopStatus;
  isVerified: boolean;
  owner?: { fullName: string };
  createdAt: string;
}

export interface Report {
  id: string;
  reason: string;
  description: string | null;
  status: ReportStatus;
  adminNote: string | null;
  petId: string | null;
  shopId: string | null;
  targetUserId: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  user?: { fullName: string };
  shop?: { shopName: string } | null;
  createdAt: string;
}

export interface Chat {
  id: string;
  lastMessage: string | null;
  sender?: { fullName: string };
  receiver?: { fullName: string };
  updatedAt: string;
}

export interface Message {
  id: string;
  message: string | null;
  imageUrl: string | null;
  senderId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string | null;
  type: string;
  createdAt: string;
}

export interface AppSetting {
  id: string;
  key: string;
  value: string;
  type: string;
  updatedAt: string;
}

export interface DashboardSummary {
  counts: {
    totalUsers: number;
    totalPets: number;
    activePets: number;
    soldPets: number;
    pendingPets: number;
    totalShops: number;
    verifiedShops: number;
    pendingShops: number;
    totalReports: number;
    openReports: number;
    totalChats: number;
    totalReviews: number;
  };
  charts: {
    petStatus: ChartPoint[];
    shopVerification: ChartPoint[];
    reportStatus: ChartPoint[];
  };
  recentUsers: AdminUser[];
  recentPets: Pet[];
  recentShops: Shop[];
  recentReports: Report[];
}

export interface ChartPoint {
  name: string;
  value: number;
}
