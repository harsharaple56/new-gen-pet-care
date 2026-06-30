import { create } from 'zustand';
import * as Location from 'expo-location';
import type { Coordinates } from '../types/location';

interface LocationState {
  coords: Coordinates | null;
  city: string | null;
  state: string | null;
  permissionGranted: boolean;
  loading: boolean;
  error: string | null;

  requestLocation: () => Promise<Coordinates | null>;
  reset: () => void;
}

const initialState = {
  coords: null as Coordinates | null,
  city: null as string | null,
  state: null as string | null,
  permissionGranted: false,
  loading: false,
  error: null as string | null,
};

export const useLocationStore = create<LocationState>((set) => ({
  ...initialState,

  requestLocation: async () => {
    set({ loading: true, error: null });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        set({ loading: false, permissionGranted: false, error: 'Location permission denied' });
        return null;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords: Coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      // Best-effort reverse geocode for city/state labels.
      let city: string | null = null;
      let state: string | null = null;
      try {
        const [place] = await Location.reverseGeocodeAsync(coords);
        city = place?.city ?? place?.subregion ?? null;
        state = place?.region ?? null;
      } catch {
        /* reverse geocoding is optional */
      }

      set({ coords, city, state, permissionGranted: true, loading: false });
      return coords;
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to get location' });
      return null;
    }
  },

  reset: () => set(initialState),
}));
