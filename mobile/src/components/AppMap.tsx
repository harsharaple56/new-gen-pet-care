/**
 * AppMap — real map surface backed by react-native-maps. Designed to drop into
 * the existing MapViewScreen as a full-bleed background (absolute fill) without
 * changing any of the overlay UI (search pill, markers sheet, FAB).
 *
 * Note: react-native-maps is a native module and is not available on web; the
 * MapViewScreen keeps its static fallback for the web/Expo-Go-less case.
 */
import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { colors } from '@/constants/theme';
import { env } from '@/config/env';

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title?: string;
  description?: string;
  kind?: 'pet' | 'shop' | 'user';
  onPress?: () => void;
}

interface AppMapProps {
  region: Region;
  markers?: MapMarker[];
  showsUserLocation?: boolean;
  style?: StyleProp<ViewStyle>;
  onRegionChangeComplete?: (region: Region) => void;
}

const markerColor: Record<NonNullable<MapMarker['kind']>, string> = {
  pet: colors.primary,
  shop: colors.coral,
  user: colors.blue,
};

export function AppMap({
  region,
  markers = [],
  showsUserLocation = true,
  style,
  onRegionChangeComplete,
}: AppMapProps) {
  return (
    <MapView
      provider={env.MAP_PROVIDER === 'google' ? PROVIDER_GOOGLE : undefined}
      style={[StyleSheet.absoluteFill, style]}
      initialRegion={region}
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      onRegionChangeComplete={onRegionChangeComplete}
    >
      {markers.map((m) => (
        <Marker
          key={m.id}
          coordinate={{ latitude: m.latitude, longitude: m.longitude }}
          title={m.title}
          description={m.description}
          pinColor={markerColor[m.kind ?? 'shop']}
          onPress={m.onPress}
        />
      ))}
    </MapView>
  );
}
