import { useCallback } from 'react';
import { useLocationStore } from '../store/locationStore';
import type { Coordinates } from '../types/location';

/**
 * Convenience hook around the location store. Handles permission request, the
 * loading state and the resolved coordinates so screens stay declarative.
 */
export function useCurrentLocation() {
  const { coords, city, state, permissionGranted, loading, error, requestLocation } =
    useLocationStore();

  const request = useCallback((): Promise<Coordinates | null> => requestLocation(), [requestLocation]);

  return { coords, city, state, permissionGranted, loading, error, request };
}
