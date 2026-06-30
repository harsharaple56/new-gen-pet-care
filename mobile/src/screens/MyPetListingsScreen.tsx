/**
 * MyPetListingsScreen
 * Reference: Screens/my-pet-listings.png
 * Stats summary card, status tabs and listing rows with view/like counts,
 * status badges, a coral FAB and a labelled dark tab bar.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBar, EmptyState, Screen } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { usePetStore } from '@/store/petStore';
import { mapApiPetToPet } from '@/utils/adapters';
import type { PetStatus } from '@/types';
import type { ScreenProps } from '@/navigation/types';

type Tab = 'Active' | 'Sold' | 'Drafts';
const TAB_STATUS: Record<Tab, PetStatus> = { Active: 'ACTIVE', Sold: 'SOLD', Drafts: 'DRAFT' };

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  ACTIVE: { bg: colors.primarySoft, color: colors.primary, label: 'ACTIVE' },
  SOLD: { bg: colors.greenBadge, color: colors.greenBadgeText, label: 'SOLD' },
  DRAFT: { bg: colors.surfaceMuted, color: colors.textMuted, label: 'DRAFT' },
};

export function MyPetListingsScreen({ navigation }: ScreenProps<'MyPetListings'>) {
  const go = useTabNavigation();
  const [tab, setTab] = useState<Tab>('Active');
  const myListings = usePetStore((s) => s.myListings);
  const fetchMyListings = usePetStore((s) => s.fetchMyListings);

  useEffect(() => {
    void fetchMyListings();
  }, [fetchMyListings]);

  const listings = useMemo(() => myListings.map(mapApiPetToPet), [myListings]);

  const counts = useMemo(
    () => ({
      Active: listings.filter((p) => p.status === 'ACTIVE').length,
      Sold: listings.filter((p) => p.status === 'SOLD').length,
      Drafts: listings.filter((p) => p.status === 'DRAFT').length,
    }),
    [listings],
  );

  const data = listings.filter((p) => p.status === TAB_STATUS[tab]);

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <View style={styles.headerRow}>
        <Text style={styles.title}>My Listings</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddPetListing')}>
          <Ionicons name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      <View style={[styles.statsCard, shadow.button]}>
        {(['Active', 'Sold', 'Drafts'] as Tab[]).map((t, i) => (
          <React.Fragment key={t}>
            {i > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.stat}>
              <Text style={styles.statValue}>{String(counts[t]).padStart(2, '0')}</Text>
              <Text style={styles.statLabel}>{t.toUpperCase()}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>

      <View style={styles.tabs}>
        {(['Active', 'Sold', 'Drafts'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={styles.tab}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            {tab === t ? <View style={styles.tabUnderline} /> : null}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {data.length === 0 ? (
          <EmptyState
            title={`No ${tab.toLowerCase()} listings`}
            subtitle="Create a listing to get started."
            actionLabel="Add Listing"
            onAction={() => navigation.navigate('AddPetListing')}
          />
        ) : null}
        {data.map((pet) => {
          const status = STATUS_STYLE[pet.status];
          return (
            <TouchableOpacity
              key={pet.id}
              activeOpacity={0.9}
              style={[styles.row, shadow.soft]}
              onPress={() => navigation.navigate('PetDetails', { petId: pet.id })}
            >
              <Image source={{ uri: pet.images[0] }} style={styles.thumb} />
              <View style={styles.rowBody}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowName}>{pet.name}</Text>
                  <Text style={styles.rowPrice}>${pet.price.toLocaleString()}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Ionicons name="eye-outline" size={15} color={colors.textMuted} />
                  <Text style={styles.metaText}>{pet.views}</Text>
                  <Ionicons name="heart-outline" size={15} color={colors.textMuted} style={{ marginLeft: 10 }} />
                  <Text style={styles.metaText}>{pet.likes}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity hitSlop={8} style={styles.more}>
                <Ionicons name="ellipsis-vertical" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, shadow.floating]}
        activeOpacity={0.9}
        onPress={() => navigation.navigate('AddPetListing')}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>

      <BottomTabBar active="profile" withLabels onNavigate={go} />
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
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: radius.xxl,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    paddingVertical: spacing.xl,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.white },
  statLabel: { fontFamily: fonts.semibold, fontSize: fontSize.xs, color: 'rgba(255,255,255,0.8)', marginTop: 2, letterSpacing: 0.5 },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 4 },
  tabs: { flexDirection: 'row', paddingHorizontal: spacing.xl, marginTop: spacing.xl, gap: spacing.xxl },
  tab: { alignItems: 'center', paddingBottom: spacing.sm },
  tabText: { fontFamily: fonts.semibold, fontSize: fontSize.md, color: colors.textMuted },
  tabTextActive: { color: colors.primary, fontFamily: fonts.bold },
  tabUnderline: { height: 3, width: 28, borderRadius: 2, backgroundColor: colors.primary, marginTop: 6 },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 140 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  thumb: { width: 70, height: 70, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  rowBody: { flex: 1, marginLeft: spacing.md },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowName: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark },
  rowPrice: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  metaText: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textMuted, marginLeft: 4 },
  statusBadge: { marginLeft: 'auto', paddingHorizontal: spacing.sm, height: 22, borderRadius: radius.pill, justifyContent: 'center' },
  statusText: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.4 },
  more: { paddingLeft: spacing.sm, alignSelf: 'flex-start' },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: 110,
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
