import type { ApiUser } from './user';

/** A review as returned by the backend, including the public author profile. */
export interface ApiReview {
  id: string;
  userId: string;
  shopId: string | null;
  petId: string | null;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: Pick<ApiUser, 'id' | 'fullName' | 'avatarUrl'>;
}

/** Query for listing reviews — at least one target should be provided. */
export interface ReviewQuery {
  shopId?: string;
  petId?: string;
}

/** Payload for submitting a review — exactly one of shopId/petId is required. */
export interface CreateReviewPayload {
  shopId?: string;
  petId?: string;
  rating: number;
  comment?: string;
}
