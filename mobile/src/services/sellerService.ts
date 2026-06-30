import { api, unwrap } from './api';
import type { ApiUser } from '../types/user';

export interface ApiSellerReview {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: Pick<ApiUser, 'id' | 'fullName' | 'avatarUrl'>;
}

export interface ApiSellerTrustProfile extends ApiUser {
  trustProfile: {
    id: string;
    responseRate: number | null;
    status: string;
    totalSales: number | null;
  } | null;
  totalListings: number;
  reviews: ApiSellerReview[];
}

export const sellerService = {
  getTrustProfile(sellerId: string): Promise<ApiSellerTrustProfile> {
    return unwrap<ApiSellerTrustProfile>(api.get(`/sellers/${sellerId}/trust-profile`));
  },
};
