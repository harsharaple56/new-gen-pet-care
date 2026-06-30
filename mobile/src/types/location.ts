export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationState {
  coords: Coordinates | null;
  city?: string | null;
  state?: string | null;
  permissionGranted: boolean;
  loading: boolean;
  error: string | null;
}
