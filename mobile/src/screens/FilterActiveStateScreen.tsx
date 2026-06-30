/**
 * FilterActiveStateScreen
 * Reference: Screens/filter-active-state.png
 * Listing feed showing the active filter chips, a results count and a 2-column
 * pet grid with the dark floating tab bar.
 */
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBar, FilterChip, PetCard, Screen } from '@/components';
import { colors, fonts, fontSize, spacing } from '@/constants/theme';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { useFavorites } from '@/store/favorites';
import { usePetStore } from '@/store/petStore';
import { mapApiPetToPet } from '@/utils/adapters';
import type { ScreenProps } from '@/navigation/types';

export function FilterActiveStateScreen({ navigation, route }: ScreenProps<'FilterActiveState'>) {
  const go = useTabNavigation();
  const { isPetSaved, togglePet } = useFavorites();
  const params = route.params ?? {};
  const initialChips = useMemo(() => {
    const chips: string[] = [];
    if (params.species?.length) chips.push(...params.species);
    if (params.priceMax) chips.push(`Under $${params.priceMax.toLocaleString()}`);
    if (params.verifiedOnly) chips.push('Verified');
    return chips.length ? chips : ['Dogs', 'Under $1,500', 'Verified'];
  }, [params.species, params.priceMax, params.verifiedOnly]);
  const [filters, setFilters] = useState(initialChips);

  const apiPets = usePetStore((s) => s.pets);
  const fetchPets = usePetStore((s) => s.fetchPets);
  const fetchFavorites = useFavorites().refresh;

  useEffect(() => {
    void fetchPets({ status: 'ACTIVE', limit: 50 });
    void fetchFavorites?.();
  }, [fetchPets, fetchFavorites]);

  const data = useMemo(() => {
    let list = apiPets.map(mapApiPetToPet).filter((p) => p.status === 'ACTIVE');
    if (params.verifiedOnly) list = list.filter((p) => p.verified);
    if (typeof params.priceMin === 'number') list = list.filter((p) => p.price >= params.priceMin!);
    if (typeof params.priceMax === 'number') list = list.filter((p) => p.price <= params.priceMax!);
    return list;
  }, [apiPets, params.verifiedOnly, params.priceMin, params.priceMax]);
  const remove = (f: string) => setFilters((prev) => prev.filter((x) => x !== f));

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
            <Text style={styles.title}>Find Your{'\n'}New Best Friend</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              <FilterChip label="All" onPress={() => setFilters([])} />
              {filters.map((f) => (
                <FilterChip key={f} label={f} active removable onPress={() => remove(f)} />
              ))}
              {filters.length > 0 ? (
                <TouchableOpacity style={styles.clear} onPress={() => setFilters([])}>
                  <Text style={styles.clearText}>Clear All</Text>
                </TouchableOpacity>
              ) : null}
            </ScrollView>
            <Text style={styles.results}>Showing {data.length} results</Text>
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
      />
      <BottomTabBar active="search" onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 130 },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark, lineHeight: 34 },
  chips: { alignItems: 'center', paddingVertical: spacing.lg },
  clear: { justifyContent: 'center', paddingHorizontal: spacing.sm },
  clearText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary },
  results: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.lg },
  column: { gap: spacing.lg },
  cardWrap: { flex: 1, marginBottom: spacing.lg },
});
