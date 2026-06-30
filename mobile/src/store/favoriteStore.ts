import { create } from 'zustand';
import { favoriteService } from '../services/favoriteService';
import type { ApiFavorite, ToggleFavoritePayload } from '../types/favorite';

interface FavoriteState {
  favorites: ApiFavorite[];
  petIds: Set<string>;
  shopIds: Set<string>;
  loading: boolean;
  error: string | null;

  fetchFavorites: () => Promise<void>;
  toggle: (payload: ToggleFavoritePayload) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
  isPetSaved: (petId: string) => boolean;
  isShopSaved: (shopId: string) => boolean;
  reset: () => void;
}

const initialState = {
  favorites: [] as ApiFavorite[],
  petIds: new Set<string>(),
  shopIds: new Set<string>(),
  loading: false,
  error: null as string | null,
};

function indexFavorites(favorites: ApiFavorite[]) {
  const petIds = new Set<string>();
  const shopIds = new Set<string>();
  favorites.forEach((f) => {
    if (f.petId) petIds.add(f.petId);
    if (f.shopId) shopIds.add(f.shopId);
  });
  return { petIds, shopIds };
}

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  ...initialState,

  fetchFavorites: async () => {
    set({ loading: true, error: null });
    try {
      const favorites = await favoriteService.list();
      set({ favorites, ...indexFavorites(favorites), loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load favorites' });
    }
  },

  toggle: async (payload) => {
    // Optimistic update.
    const id = payload.type === 'PET' ? payload.petId : payload.shopId;
    if (id) {
      const key = payload.type === 'PET' ? 'petIds' : 'shopIds';
      const next = new Set(get()[key]);
      next.has(id) ? next.delete(id) : next.add(id);
      set({ [key]: next } as Partial<FavoriteState>);
    }
    try {
      const result = await favoriteService.toggle(payload);
      await get().fetchFavorites();
      return result.favorited;
    } catch (err) {
      set({ error: (err as { message?: string }).message ?? 'Failed to update favorite' });
      await get().fetchFavorites();
      return false;
    }
  },

  remove: async (id) => {
    await favoriteService.remove(id);
    await get().fetchFavorites();
  },

  isPetSaved: (petId) => get().petIds.has(petId),
  isShopSaved: (shopId) => get().shopIds.has(shopId),

  reset: () => set(initialState),
}));
