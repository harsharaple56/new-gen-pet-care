import { create } from 'zustand';
import { shopService } from '../services/shopService';
import type { ApiShop, ShopQuery } from '../types/shop';

interface ShopState {
  shops: ApiShop[];
  myShop: ApiShop | null;
  loading: boolean;
  error: string | null;

  fetchShops: (query?: ShopQuery) => Promise<void>;
  fetchMyShop: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  shops: [] as ApiShop[],
  myShop: null as ApiShop | null,
  loading: false,
  error: null as string | null,
};

export const useShopStore = create<ShopState>((set) => ({
  ...initialState,

  fetchShops: async (query) => {
    set({ loading: true, error: null });
    try {
      const { shops } = await shopService.list(query);
      set({ shops, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load shops' });
    }
  },

  fetchMyShop: async () => {
    set({ loading: true, error: null });
    try {
      const myShop = await shopService.myShop();
      set({ myShop, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? null, myShop: null });
    }
  },

  reset: () => set(initialState),
}));
