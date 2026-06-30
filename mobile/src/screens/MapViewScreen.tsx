/**
 * MapViewScreen
 * Reference: Screens/map-view.png
 * Full-bleed map with a floating search bar, circular location markers, a user
 * pin, a bottom shop sheet with a green filter FAB and the light tab bar.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppMap, Avatar, BottomTabBar, FilterChip, RatingBadge } from '@/components';
import type { MapMarker } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { shops as mockShops } from '@/data/mock';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { useLocationStore } from '@/store/locationStore';
import { useShopStore } from '@/store/shopStore';
import { mapApiShopToShop } from '@/utils/adapters';
import type { ScreenProps } from '@/navigation/types';

const DEFAULT_REGION = { latitude: 40.6782, longitude: -73.9442, latitudeDelta: 0.05, longitudeDelta: 0.05 };

export function MapViewScreen({ navigation }: ScreenProps<'MapView'>) {
  const go = useTabNavigation();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<'map' | 'list'>('map');
  const coords = useLocationStore((s) => s.coords);
  const city = useLocationStore((s) => s.city);
  const state = useLocationStore((s) => s.state);
  const requestLocation = useLocationStore((s) => s.requestLocation);
  const apiShops = useShopStore((s) => s.shops);
  const fetchShops = useShopStore((s) => s.fetchShops);

  useEffect(() => {
    void requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    void fetchShops(
      coords ? { lat: coords.latitude, lng: coords.longitude, radiusKm: 25 } : undefined,
    );
  }, [fetchShops, coords]);

  const shop = apiShops.length ? mapApiShopToShop(apiShops[0]) : mockShops[0];
  const locationLabel = city ? `${city}${state ? `, ${state}` : ''}` : 'Brooklyn, NY';

  const shopList = useMemo(
    () => (apiShops.length ? apiShops.map(mapApiShopToShop) : mockShops),
    [apiShops],
  );

  const region = coords
    ? { latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
    : DEFAULT_REGION;

  const markers = useMemo<MapMarker[]>(
    () =>
      apiShops
        .filter((s) => s.latitude != null && s.longitude != null)
        .map((s) => ({
          id: s.id,
          latitude: s.latitude as number,
          longitude: s.longitude as number,
          title: s.shopName,
          kind: 'shop' as const,
          onPress: () => navigation.navigate('ShopDetails', { shopId: s.id }),
        })),
    [apiShops, navigation],
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {Platform.OS === 'web' ? (
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=900&q=80' }}
          style={styles.map}
        />
      ) : (
        <AppMap region={region} markers={markers} />
      )}
      <View style={styles.mapTint} pointerEvents="none" />

      {/* List view — nearby pet care shops */}
      {view === 'list' ? (
        <ScrollView
          style={styles.listPanel}
          contentContainerStyle={[
            styles.listContent,
            { paddingTop: insets.top + 130, paddingBottom: 160 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.listHeading}>Nearby Pet Care Shops</Text>
          {shopList.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.shopCard, shadow.card]}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('ShopDetails', { shopId: s.id })}
            >
              <Image source={{ uri: s.images[0] }} style={styles.shopCardThumb} />
              <View style={styles.shopCardInfo}>
                <Text style={styles.shopCardName} numberOfLines={1}>
                  {s.shopName}
                </Text>
                <View style={styles.sheetMeta}>
                  <RatingBadge value={s.rating} />
                  <Text style={styles.dot}>•</Text>
                  <Text style={styles.distance}>{s.distanceKm} km away</Text>
                </View>
                <View style={styles.sheetChips}>
                  {s.categories.slice(0, 2).map((c) => (
                    <FilterChip key={c} label={c} />
                  ))}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : null}

      {/* Search bar */}
      <View style={[styles.searchBar, { top: insets.top + 8 }, shadow.card]}>
        <View style={styles.searchDot} />
        <Text style={styles.searchText}>{locationLabel}</Text>
        <TouchableOpacity hitSlop={8} onPress={() => navigation.navigate('SearchFilter')}>
          <Ionicons name="options-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Map / List toggle */}
      <View style={[styles.toggle, { top: insets.top + 72 }, shadow.card]}>
        <TouchableOpacity
          style={[styles.toggleBtn, view === 'map' && styles.toggleBtnActive]}
          activeOpacity={0.9}
          onPress={() => setView('map')}
        >
          <Ionicons name="map-outline" size={16} color={view === 'map' ? colors.white : colors.textMuted} />
          <Text style={[styles.toggleText, view === 'map' && styles.toggleTextActive]}>Map</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, view === 'list' && styles.toggleBtnActive]}
          activeOpacity={0.9}
          onPress={() => setView('list')}
        >
          <Ionicons name="list-outline" size={16} color={view === 'list' ? colors.white : colors.textMuted} />
          <Text style={[styles.toggleText, view === 'list' && styles.toggleTextActive]}>List</Text>
        </TouchableOpacity>
      </View>

      {view === 'map' ? (
        <>
          {/* Markers */}
          <View style={[styles.markerPet, { top: insets.top + 120 }]}>
            <Avatar uri="https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=200&q=80" size={56} ring ringColor={colors.primary} />
            <View style={[styles.pointer, { borderTopColor: colors.primary }]} />
          </View>
          <View style={[styles.markerShop, { top: insets.top + 220 }]}>
            <Avatar uri={shop.images[0]} size={56} ring ringColor={colors.greenBadge} />
            <View style={[styles.pointer, { borderTopColor: colors.greenBadge }]} />
          </View>
          <View style={[styles.userDot, { top: insets.top + 360 }]} />

          {/* Bottom shop sheet */}
          <View style={[styles.sheet, shadow.floating]}>
            <View style={styles.handle} />
            <View style={styles.sheetRow}>
              <Image source={{ uri: shop.images[0] }} style={styles.sheetThumb} />
              <View style={styles.sheetInfo}>
                <Text style={styles.sheetName}>{shop.shopName}</Text>
                <View style={styles.sheetMeta}>
                  <RatingBadge value={shop.rating} />
                  <Text style={styles.dot}>•</Text>
                  <Text style={styles.distance}>{shop.distanceKm} km away</Text>
                </View>
                <View style={styles.sheetChips}>
                  <FilterChip label={shop.categories[0]} active />
                  <FilterChip label={shop.categories[1] ?? 'Spa'} />
                </View>
              </View>
            </View>
            <View style={styles.sheetActions}>
              <TouchableOpacity
                style={styles.detailsBtn}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('ShopDetails', { shopId: shop.id })}
              >
                <Text style={styles.detailsText}>View Shop Details</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.filterFab} activeOpacity={0.9}>
                <Ionicons name="options-outline" size={22} color={colors.greenBadgeText} />
              </TouchableOpacity>
            </View>
          </View>
        </>
      ) : null}

      <BottomTabBar active="map" variant="light" withLabels onNavigate={go} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8E4D8' },
  map: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  mapTint: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(251,248,233,0.15)' },
  searchBar: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  searchDot: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.primary },
  searchText: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  markerPet: { position: 'absolute', right: 70, alignItems: 'center' },
  markerShop: { position: 'absolute', left: 60, alignItems: 'center' },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
  },
  userDot: {
    position: 'absolute',
    alignSelf: 'center',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    borderWidth: 5,
    borderColor: colors.white,
  },
  sheet: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 110,
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: spacing.xl,
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.primaryLight, marginBottom: spacing.lg },
  sheetRow: { flexDirection: 'row' },
  sheetThumb: { width: 90, height: 90, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  sheetInfo: { flex: 1, marginLeft: spacing.md },
  sheetName: { fontFamily: fonts.extrabold, fontSize: fontSize.lg, color: colors.textDark },
  sheetMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { color: colors.textFaint },
  distance: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  sheetChips: { flexDirection: 'row', marginTop: spacing.md },
  sheetActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  detailsBtn: {
    flex: 1,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
  detailsText: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.white },
  filterFab: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.greenBadge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  toggleBtnActive: { backgroundColor: colors.primary },
  toggleText: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textMuted },
  toggleTextActive: { color: colors.white },
  listPanel: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  listContent: { paddingHorizontal: spacing.lg, gap: spacing.md },
  listHeading: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    color: colors.textDark,
    marginBottom: spacing.xs,
  },
  shopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
  },
  shopCardThumb: { width: 72, height: 72, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  shopCardInfo: { flex: 1 },
  shopCardName: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
});
