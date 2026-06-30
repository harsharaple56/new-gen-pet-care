import { create } from 'zustand';
import { petService } from '../services/petService';
import type { ApiPet, PetQuery } from '../types/pet';
import type { PaginationMeta } from '../types/api';

interface PetState {
  pets: ApiPet[];
  myListings: ApiPet[];
  meta: PaginationMeta | null;
  loading: boolean;
  error: string | null;

  fetchPets: (query?: PetQuery) => Promise<void>;
  fetchMyListings: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  pets: [] as ApiPet[],
  myListings: [] as ApiPet[],
  meta: null as PaginationMeta | null,
  loading: false,
  error: null as string | null,
};

export const usePetStore = create<PetState>((set) => ({
  ...initialState,

  fetchPets: async (query) => {
    set({ loading: true, error: null });
    try {
      const { pets, meta } = await petService.list(query);
      set({ pets, meta: meta ?? null, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load pets' });
    }
  },

  fetchMyListings: async () => {
    set({ loading: true, error: null });
    try {
      const myListings = await petService.myListings();
      set({ myListings, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load listings' });
    }
  },

  reset: () => set(initialState),
}));
