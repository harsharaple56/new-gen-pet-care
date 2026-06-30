/**
 * useFavorites — thin compatibility hook that preserves the original API
 * (pets/shops sets + toggle/isSaved helpers) used across the screens, but is now
 * backed by the real, API-persisted favorite store. This keeps every screen's
 * markup unchanged while wiring favorites to the backend.
 */
import { useFavoriteStore } from './favoriteStore';

export function useFavorites() {
  const petIds = useFavoriteStore((s) => s.petIds);
  const shopIds = useFavoriteStore((s) => s.shopIds);
  const toggle = useFavoriteStore((s) => s.toggle);
  const fetchFavorites = useFavoriteStore((s) => s.fetchFavorites);

  return {
    pets: petIds,
    shops: shopIds,
    refresh: fetchFavorites,
    isPetSaved: (id: string) => petIds.has(id),
    isShopSaved: (id: string) => shopIds.has(id),
    togglePet: (id: string) => {
      void toggle({ type: 'PET', petId: id });
    },
    toggleShop: (id: string) => {
      void toggle({ type: 'SHOP', shopId: id });
    },
  };
}
