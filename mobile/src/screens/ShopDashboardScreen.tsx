/**
 * ShopDashboardScreen
 * Reference: Screens/shop-dashboard.png
 * Owner greeting with earnings, stat cards with sparklines, pending booking
 * requests, recent reviews and a quick-actions grid.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Avatar, BottomTabBar, RatingBadge, Screen } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { dashboardStats } from '@/data/mock';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { reviewService } from '@/services/reviewService';
import { useShopStore } from '@/store/shopStore';
import { mapApiShopToShop } from '@/utils/adapters';
import type { ApiReview } from '@/types/review';
import type { ScreenProps } from '@/navigation/types';

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values);
  return (
    <View style={styles.spark}>
      {values.map((v, i) => (
        <View key={i} style={[styles.sparkBar, { height: 6 + (v / max) * 20 }]} />
      ))}
    </View>
  );
}

const QUICK = [
  { label: 'Edit Shop', icon: 'settings-outline' },
  { label: 'Add Service', icon: 'add-circle-outline' },
  { label: 'Analytics', icon: 'bar-chart-outline' },
  { label: 'Promotions', icon: 'flash-outline' },
] as const;

const AVATAR_FALLBACK =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80';

export function ShopDashboardScreen({ navigation }: ScreenProps<'ShopDashboard'>) {
  const go = useTabNavigation();
  const apiShop = useShopStore((s) => s.myShop);
  const fetchMyShop = useShopStore((s) => s.fetchMyShop);
  const [reviews, setReviews] = useState<ApiReview[]>([]);

  useEffect(() => {
    void fetchMyShop();
  }, [fetchMyShop]);

  useEffect(() => {
    if (!apiShop?.id) return;
    let active = true;
    reviewService
      .list({ shopId: apiShop.id })
      .then((list) => active && setReviews(list))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [apiShop?.id]);

  const shop = apiShop ? mapApiShopToShop(apiShop) : null;
  const shopName = shop?.shopName ?? 'PetZone';
  const shopLogo = shop?.logoUrl ?? 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=200&q=80';
  const stats = [
    { label: 'BOOKINGS TODAY', value: '12', spark: [4, 6, 5, 8, 7, 12] },
    { label: 'TOTAL REVIEWS', value: shop ? shop.rating.toFixed(1) : '4.8', spark: [3, 4, 4, 5, 5, 5] },
    { label: 'PROFILE VIEWS', value: '1.2k', spark: [5, 4, 6, 7, 9, 11] },
  ];

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Avatar uri={shopLogo} size={48} />
            <View style={{ marginLeft: spacing.md }}>
              <Text style={styles.hello}>Hello, {shopName}! 👋</Text>
              <Text style={styles.dashTitle}>Dashboard</Text>
            </View>
          </View>
          <View style={styles.earnings}>
            <Text style={styles.earningsText}>${dashboardStats.earnings.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          {stats.map((s) => (
            <View key={s.label} style={[styles.statCard, shadow.soft]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
              <Sparkline values={s.spark} />
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pending Requests</Text>
          <Text style={styles.viewAll}>View All</Text>
        </View>

        {[
          { id: 'rq1', pet: 'Cooper', service: 'Grooming', owner: 'Mike Ross', time: '10:30 AM' },
          { id: 'rq2', pet: 'Luna', service: 'Spa Package', owner: 'Rachel Z.', time: '01:00 PM' },
        ].map((req) => (
          <View key={req.id} style={[styles.requestCard, shadow.soft]}>
            <Image source={{ uri: 'https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=200&q=80' }} style={styles.reqThumb} />
            <View style={styles.reqInfo}>
              <Text style={styles.reqTitle}>{req.pet} • {req.service}</Text>
              <Text style={styles.reqOwner}>Owner: {req.owner}</Text>
              <Text style={styles.reqTime}>{req.time}</Text>
            </View>
            <View style={styles.reqActions}>
              <TouchableOpacity style={styles.declineBtn}>
                <Ionicons name="close" size={20} color={colors.coral} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.acceptBtn}>
                <Ionicons name="checkmark" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Reviews</Text>
        </View>
        {reviews.length === 0 ? (
          <Text style={styles.reviewEmpty}>No reviews yet.</Text>
        ) : (
          reviews.slice(0, 5).map((rev) => (
            <View key={rev.id} style={[styles.reviewCard, shadow.soft]}>
              <Avatar uri={rev.user.avatarUrl ?? AVATAR_FALLBACK} size={40} />
              <View style={styles.reviewInfo}>
                <View style={styles.reviewTop}>
                  <Text style={styles.reviewName}>{rev.user.fullName}</Text>
                  <RatingBadge value={rev.rating} size={12} />
                </View>
                <Text style={styles.reviewComment}>{rev.comment}</Text>
              </View>
            </View>
          ))
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.quickGrid}>
          {QUICK.map((q) => (
            <TouchableOpacity
              key={q.label}
              style={styles.quickCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('RegisterShop')}
            >
              <View style={styles.quickIcon}>
                <Ionicons name={q.icon} size={22} color={colors.primary} />
              </View>
              <Text style={styles.quickLabel}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <BottomTabBar active="home" withLabels onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 140 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  hello: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  dashTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark },
  earnings: { backgroundColor: colors.greenBadge, paddingHorizontal: spacing.lg, height: 38, borderRadius: radius.pill, justifyContent: 'center' },
  earningsText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.greenBadgeText },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  statCard: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.md },
  statValue: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark },
  statLabel: { fontFamily: fonts.semibold, fontSize: 9, color: colors.textMuted, marginTop: 2, letterSpacing: 0.3 },
  spark: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 26, marginTop: spacing.sm },
  sparkBar: { width: 4, borderRadius: 2, backgroundColor: colors.primaryLight },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xxl, marginBottom: spacing.md },
  sectionTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.lg, color: colors.textDark },
  viewAll: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary },
  requestCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.md, marginBottom: spacing.md },
  reqThumb: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  reqInfo: { flex: 1, marginLeft: spacing.md },
  reqTitle: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  reqOwner: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  reqTime: { fontFamily: fonts.semibold, fontSize: fontSize.xs, color: colors.primary, marginTop: 2 },
  reqActions: { flexDirection: 'row', gap: spacing.sm },
  declineBtn: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' },
  acceptBtn: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  reviewCard: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.md, marginBottom: spacing.md },
  reviewInfo: { flex: 1, marginLeft: spacing.md },
  reviewTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reviewName: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  reviewComment: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textBody, marginTop: 4, lineHeight: 20 },
  reviewEmpty: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted, marginBottom: spacing.md },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.md },
  quickCard: {
    width: '47%',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  quickIcon: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  quickLabel: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
});
