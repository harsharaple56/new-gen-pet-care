/**
 * ShopDetailsScreen
 * Reference: Screens/shop-details.png
 * Hero with overlapping logo, open status, rating, category chips, a
 * Services/Photos/Reviews tab strip and sticky call/directions actions.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, Avatar, FilterChip, RatingBadge, TrustBadge } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { shops as mockShops } from '@/data/mock';
import { reviewService } from '@/services/reviewService';
import { shopService } from '@/services/shopService';
import { mapApiShopToShop } from '@/utils/adapters';
import type { ApiReview } from '@/types/review';
import type { ApiShop } from '@/types/shop';
import type { ScreenProps } from '@/navigation/types';

const TABS = ['Services', 'Photos', 'Reviews'] as const;

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons key={i} name={i <= rating ? 'star' : 'star-outline'} size={size} color={colors.gold} />
      ))}
    </View>
  );
}

export function ShopDetailsScreen({ navigation, route }: ScreenProps<'ShopDetails'>) {
  const insets = useSafeAreaInsets();
  const [apiShop, setApiShop] = useState<ApiShop | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Services');
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    let active = true;
    shopService
      .getById(route.params.shopId)
      .then((s) => active && setApiShop(s))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [route.params.shopId]);

  const loadReviews = React.useCallback(() => {
    setLoadingReviews(true);
    reviewService
      .list({ shopId: route.params.shopId })
      .then(setReviews)
      .catch(() => undefined)
      .finally(() => setLoadingReviews(false));
  }, [route.params.shopId]);

  // Load reviews on mount and refresh whenever the screen regains focus
  // (e.g. after returning from the Write a Review modal).
  useEffect(() => {
    loadReviews();
    const unsubscribe = navigation.addListener('focus', loadReviews);
    return unsubscribe;
  }, [navigation, loadReviews]);

  const shop = apiShop
    ? mapApiShopToShop(apiShop)
    : mockShops.find((s) => s.id === route.params.shopId) ?? mockShops[0];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View>
          <Image source={{ uri: shop.images[0] }} style={styles.hero} />
          <View style={[styles.heroControls, { top: insets.top + 8 }]}>
            <TouchableOpacity style={styles.roundBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={22} color={colors.textDark} />
            </TouchableOpacity>
            <View style={styles.heroRight}>
              <TouchableOpacity style={styles.roundBtn}>
                <Ionicons name="share-outline" size={22} color={colors.textDark} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.roundBtn}
                onPress={() =>
                  navigation.navigate('ReportListing', {
                    shopId: shop.id,
                    targetName: shop.shopName,
                  })
                }
              >
                <Ionicons name="flag-outline" size={20} color={colors.coral} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={styles.logoRow}>
            <Avatar uri={shop.logoUrl} size={72} ring ringColor={colors.primary} />
          </View>

          <View style={styles.nameRow}>
            <Text style={styles.name}>{shop.shopName}</Text>
            {shop.isOpenNow ? <TrustBadge label="OPEN NOW" size="md" /> : null}
          </View>
          <View style={styles.metaRow}>
            <RatingBadge value={shop.rating} />
            <Text style={styles.metaText}>({shop.totalReviews} reviews)</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.metaText}>{shop.distanceKm} km away</Text>
          </View>

          <View style={styles.chips}>
            {shop.categories.map((c, i) => (
              <FilterChip key={c} label={c} active={i === 0} />
            ))}
          </View>

          <View style={styles.tabs}>
            {TABS.map((t) => (
              <TouchableOpacity key={t} style={styles.tab} onPress={() => setTab(t)}>
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
                {tab === t ? <View style={styles.tabUnderline} /> : null}
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'Services' ? (
            shop.services.map((sv) => (
              <View key={sv.id} style={[styles.serviceCard, shadow.soft]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceName}>{sv.serviceName}</Text>
                  <Text style={styles.serviceMeta}>{sv.durationLabel} • ${sv.price}</Text>
                </View>
                <TouchableOpacity style={styles.bookBtn}>
                  <Text style={styles.bookText}>Book</Text>
                </TouchableOpacity>
              </View>
            ))
          ) : tab === 'Photos' ? (
            <View style={styles.photoGrid}>
              {[...shop.images, ...shop.images].map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.photo} />
              ))}
            </View>
          ) : (
            <View>
              <View style={styles.reviewsSummary}>
                <Text style={styles.placeholder}>
                  {shop.totalReviews} verified reviews • {shop.rating.toFixed(1)} average rating.
                </Text>
                <AppButton
                  label="Write a Review"
                  variant="outline"
                  fullWidth={false}
                  onPress={() =>
                    navigation.navigate('WriteReview', {
                      shopId: shop.id,
                      targetName: shop.shopName,
                    })
                  }
                  left={<Ionicons name="create-outline" size={18} color={colors.primary} />}
                  style={styles.reviewBtn}
                />
              </View>

              {reviews.length === 0 ? (
                <Text style={styles.noReviews}>
                  {loadingReviews ? 'Loading reviews…' : 'No reviews yet. Be the first to review!'}
                </Text>
              ) : (
                reviews.map((rev) => (
                  <View key={rev.id} style={[styles.reviewCard, shadow.soft]}>
                    <View style={styles.reviewTop}>
                      <Avatar uri={rev.user.avatarUrl ?? 'https://i.pravatar.cc/100'} size={40} />
                      <View style={styles.reviewHead}>
                        <Text style={styles.reviewName}>{rev.user.fullName}</Text>
                        <Stars rating={rev.rating} />
                      </View>
                      <Text style={styles.reviewDate}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    {rev.comment ? <Text style={styles.reviewComment}>{rev.comment}</Text> : null}
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.actionBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.callBtn}>
          <Ionicons name="call-outline" size={20} color={colors.primary} />
          <Text style={styles.callText}>Call Shop</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dirBtn} onPress={() => navigation.navigate('MapView')}>
          <Ionicons name="navigate-outline" size={20} color={colors.white} />
          <Text style={styles.dirText}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: { width: '100%', height: 280, backgroundColor: colors.surfaceMuted },
  heroControls: { position: 'absolute', left: spacing.xl, right: spacing.xl, flexDirection: 'row', justifyContent: 'space-between' },
  heroRight: { flexDirection: 'row', gap: spacing.sm },
  roundBtn: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    marginTop: -28,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  logoRow: { marginTop: -52, marginBottom: spacing.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  name: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.textDark },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  metaText: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  dot: { color: colors.textFaint },
  chips: { flexDirection: 'row', marginTop: spacing.lg },
  tabs: { flexDirection: 'row', gap: spacing.xxl, marginTop: spacing.xl, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { alignItems: 'center', paddingBottom: spacing.md },
  tabText: { fontFamily: fonts.semibold, fontSize: fontSize.md, color: colors.textMuted },
  tabTextActive: { color: colors.primary, fontFamily: fonts.bold },
  tabUnderline: { position: 'absolute', bottom: -1, height: 3, width: 36, borderRadius: 2, backgroundColor: colors.primary },
  serviceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, marginTop: spacing.lg },
  serviceName: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark },
  serviceMeta: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted, marginTop: 4 },
  bookBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.xl, height: 42, borderRadius: radius.pill, justifyContent: 'center' },
  bookText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.white },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.lg },
  photo: { width: '47%', height: 120, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  placeholder: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, lineHeight: 22, flex: 1, paddingRight: spacing.md },
  reviewsSummary: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.sm },
  reviewBtn: { paddingHorizontal: spacing.lg, height: 44 },
  noReviews: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, marginTop: spacing.lg, textAlign: 'center' },
  reviewCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, marginTop: spacing.lg },
  reviewTop: { flexDirection: 'row', alignItems: 'center' },
  reviewHead: { flex: 1, marginLeft: spacing.md, gap: 2 },
  reviewName: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  reviewDate: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textFaint },
  reviewComment: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textBody, marginTop: spacing.md, lineHeight: 22 },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 56,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  callText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
  dirBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    ...shadow.button,
  },
  dirText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.white },
});
