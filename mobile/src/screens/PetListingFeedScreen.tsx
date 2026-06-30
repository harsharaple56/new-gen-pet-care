/**
 * PetListingFeedScreen
 * Reference: Screens/pet-listing-feed.png
 * Title, category chips, a sort action, 2-column verified pet grid, a
 * "Sell a Pet" FAB and the dark floating tab bar.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BottomTabBar, EmptyState, FilterChip, PetCard, Screen, SkeletonCard } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { petFilters } from '@/data/mock';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { useFavorites } from '@/store/favorites';
import { useFavoriteStore } from '@/store/favoriteStore';
import { usePetStore } from '@/store/petStore';
import { mapApiPetToPet } from '@/utils/adapters';
import type { ScreenProps } from '@/navigation/types';

export function PetListingFeedScreen({ navigation }: ScreenProps<'PetListingFeed'>) {
  const go = useTabNavigation();
  const { isPetSaved, togglePet } = useFavorites();
  const [active, setActive] = useState('All');
  const apiPets = usePetStore((s) => s.pets);
  const loading = usePetStore((s) => s.loading);
  const fetchPets = usePetStore((s) => s.fetchPets);
  const fetchFavorites = useFavoriteStore((s) => s.fetchFavorites);

  useEffect(() => {
    void fetchPets({ status: 'ACTIVE', limit: 50 });
    void fetchFavorites();
  }, [fetchPets, fetchFavorites]);

  const data = useMemo(
    () =>
      apiPets
        .map(mapApiPetToPet)
        .filter(
          (p) =>
            p.status === 'ACTIVE' &&
            (active === 'All' || p.type.toLowerCase() === active.slice(0, -1).toLowerCase()),
        ),
    [apiPets, active],
  );

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Find Your{'\n'}New Best Friend</Text>
              <TouchableOpacity style={styles.sortBtn} onPress={() => navigation.navigate('SearchFilter')}>
                <Ionicons name="options-outline" size={22} color={colors.textDark} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={petFilters}
              horizontal
              keyExtractor={(i) => i}
              showsHorizontalScrollIndicator={false}
              style={styles.chips}
              renderItem={({ item }) => (
                <FilterChip label={item} active={active === item} onPress={() => setActive(item)} />
              )}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <PetCard
              pet={item}
              variant="feed"
              liked={isPetSaved(item.id)}
              onToggleLike={() => togglePet(item.id)}
              onPress={() => navigation.navigate('PetDetails', { petId: item.id })}
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.column}>
              <View style={styles.cardWrap}><SkeletonCard /></View>
              <View style={styles.cardWrap}><SkeletonCard /></View>
            </View>
          ) : (
            <EmptyState
              title="No pets found"
              subtitle="Try a different category or check back soon."
            />
          )
        }
      />

      <TouchableOpacity
        style={[styles.fab, shadow.button]}
        activeOpacity={0.9}
        onPress={() => navigation.navigate('AddPetListing')}
      >
        <Ionicons name="add" size={22} color={colors.white} />
        <Text style={styles.fabText}>Sell a Pet</Text>
      </TouchableOpacity>

      <BottomTabBar active="search" onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 130 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark, lineHeight: 34 },
  sortBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  chips: { marginTop: spacing.xl, marginBottom: spacing.lg },
  column: { gap: spacing.lg },
  cardWrap: { flex: 1, marginBottom: spacing.lg },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 52,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  fabText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.white },
});
