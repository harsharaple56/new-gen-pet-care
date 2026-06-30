/**
 * WishlistFavoritesScreen
 * Reference: Screens/wishlist-favorites.png
 * Segmented Pets/Shops control with saved items, falling back to the
 * concentric-circle empty state when nothing is saved.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBar, EmptyState, PetCard, Screen, ShopCard } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { useFavorites } from '@/store/favorites';
import { useFavoriteStore } from '@/store/favoriteStore';
import { mapApiPetToPet, mapApiShopToShop } from '@/utils/adapters';
import type { ScreenProps } from '@/navigation/types';

type Segment = 'Pets' | 'Shops';

export function WishlistFavoritesScreen({ navigation }: ScreenProps<'WishlistFavorites'>) {
  const go = useTabNavigation();
  const [segment, setSegment] = useState<Segment>('Pets');
  const fav = useFavorites();
  const favorites = useFavoriteStore((s) => s.favorites);
  const fetchFavorites = useFavoriteStore((s) => s.fetchFavorites);

  useEffect(() => {
    void fetchFavorites();
  }, [fetchFavorites]);

  const savedPets = useMemo(
    () => favorites.filter((f) => f.type === 'PET' && f.pet).map((f) => mapApiPetToPet(f.pet!)),
    [favorites],
  );
  const savedShops = useMemo(
    () => favorites.filter((f) => f.type === 'SHOP' && f.shop).map((f) => mapApiShopToShop(f.shop!)),
    [favorites],
  );

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <View style={styles.headerRow}>
        <Text style={styles.title}>Favorites</Text>
        <TouchableOpacity style={styles.filterBtn}>
          <Ionicons name="options-outline" size={22} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <View style={styles.segment}>
        {(['Pets', 'Shops'] as Segment[]).map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.segmentItem, segment === s && styles.segmentActive]}
            onPress={() => setSegment(s)}
          >
            <Text style={[styles.segmentText, segment === s && styles.segmentTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {segment === 'Pets' ? (
          savedPets.length ? (
            <View style={styles.grid}>
              {savedPets.map((pet) => (
                <View key={pet.id} style={styles.gridItem}>
                  <PetCard
                    pet={pet}
                    variant="feed"
                    liked
                    onToggleLike={() => fav.togglePet(pet.id)}
                    onPress={() => navigation.navigate('PetDetails', { petId: pet.id })}
                  />
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              title="No favorites yet"
              subtitle="Save pets and shops you love to find them easily."
              actionLabel="Browse Pets"
              onAction={() => navigation.navigate('PetListingFeed')}
            />
          )
        ) : savedShops.length ? (
          savedShops.map((shop) => (
            <View key={shop.id} style={{ marginBottom: spacing.md }}>
              <ShopCard shop={shop} onPress={() => navigation.navigate('ShopDetails', { shopId: shop.id })} />
            </View>
          ))
        ) : (
          <EmptyState
            icon="storefront-outline"
            title="No saved shops"
            subtitle="Bookmark shops you trust to revisit them anytime."
            actionLabel="Explore Shops"
            onAction={() => navigation.navigate('MapView')}
          />
        )}
      </ScrollView>

      <BottomTabBar active="search" onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.dark,
    borderRadius: radius.pill,
    padding: 5,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  segmentItem: { flex: 1, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: colors.primary },
  segmentText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: 'rgba(255,255,255,0.7)' },
  segmentTextActive: { color: colors.white },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 140 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: { width: '48%', marginBottom: spacing.lg },
});
