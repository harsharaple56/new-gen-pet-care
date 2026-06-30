/**
 * AppMap.web — web fallback for AppMap. `react-native-maps` is a native module
 * that cannot bundle for web, so Metro resolves this `.web` variant instead of
 * `AppMap.tsx` when bundling for the web platform. It renders a lightweight
 * placeholder surface with simple marker pins so map-based screens still load
 * (and remain interactive) in a browser preview. Native builds are untouched.
 */
import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

export interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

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

export function AppMap({ markers = [], style }: AppMapProps) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.surface, style]}>
      <View style={styles.grid} pointerEvents="none" />
      <Text style={styles.note}>Map preview (web)</Text>
      <View style={styles.markers}>
        {markers.map((m) => (
          <Pressable
            key={m.id}
            onPress={m.onPress}
            style={[styles.pin, { backgroundColor: markerColor[m.kind ?? 'shop'] }]}
          >
            <Text style={styles.pinLabel} numberOfLines={1}>
              {m.title ?? '•'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    backgroundColor: '#E8EAF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    borderColor: 'rgba(0,0,0,0.05)',
    borderWidth: 1,
  },
  note: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: 12,
  },
  markers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  pin: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    maxWidth: 160,
  },
  pinLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
