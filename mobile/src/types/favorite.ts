import type { ApiPet } from './pet';
import type { ApiShop } from './shop';

export type ApiFavoriteType = 'PET' | 'SHOP';

export interface ApiFavorite {
  id: string;
  userId: string;
  type: ApiFavoriteType;
  petId: string | null;
  shopId: string | null;
  createdAt: string;
  pet?: ApiPet | null;
  shop?: ApiShop | null;
}

export interface ToggleFavoritePayload {
  type: ApiFavoriteType;
  petId?: string;
  shopId?: string;
}

export interface ToggleFavoriteResult {
  favorited: boolean;
  type: ApiFavoriteType;
}
