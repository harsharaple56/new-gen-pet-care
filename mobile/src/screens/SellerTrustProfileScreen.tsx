/**
 * SellerTrustProfileScreen
 * Reference: Screens/seller-trust-profile.png
 * Bottom-sheet trust profile with verification badge, trust stats, reviews and
 * a message action. Presented as a transparent modal.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, Avatar, RatingBadge, TrustBadge } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { sellerProfiles } from '@/data/mock';
import { chatService } from '@/services/chatService';
import { sellerService, type ApiSellerTrustProfile } from '@/services/sellerService';
import type { ScreenProps } from '@/navigation/types';

function Stars({ rating, size = 18 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={size}
          color={colors.gold}
        />
      ))}
    </View>
  );
}

export function SellerTrustProfileScreen({ navigation, route }: ScreenProps<'SellerTrustProfile'>) {
  const insets = useSafeAreaInsets();
  const sellerId = route.params.sellerId;
  const [profile, setProfile] = useState<ApiSellerTrustProfile | null>(null);
  const [messaging, setMessaging] = useState(false);

  useEffect(() => {
    let active = true;
    sellerService
      .getTrustProfile(sellerId)
      .then((p) => active && setProfile(p))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [sellerId]);

  const fallback = sellerProfiles[sellerId] ?? sellerProfiles.s1;
  const seller = profile
    ? {
        name: profile.fullName,
        avatarUrl: profile.avatarUrl ?? fallback.avatarUrl,
        verified: profile.trustProfile?.status === 'VERIFIED' || profile.isPhoneVerified,
        responseRate: profile.trustProfile?.responseRate ?? fallback.responseRate,
        memberSince: new Date(profile.createdAt).getFullYear(),
        totalListings: profile.totalListings,
        reviewCount: profile.reviews.length,
        reviews: profile.reviews.map((r) => ({
          id: r.id,
          userName: r.user.fullName,
          userAvatar: r.user.avatarUrl ?? fallback.avatarUrl,
          rating: r.rating,
          comment: r.comment ?? '',
        })),
      }
    : fallback;

  const messageSeller = async () => {
    setMessaging(true);
    try {
      const chat = await chatService.create({ receiverId: sellerId });
      navigation.replace('Chat', { chatId: chat.id });
    } catch (err) {
      Alert.alert('Could not start chat', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setMessaging(false);
    }
  };

  return (
    <View style={styles.overlay}>
      <StatusBar style="light" />
      <Pressable style={styles.backdrop} onPress={() => navigation.goBack()} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.handle} />
        <TouchableOpacity
          style={styles.reportBtn}
          onPress={() =>
            navigation.navigate('ReportListing', { targetUserId: sellerId, targetName: seller.name })
          }
          hitSlop={8}
        >
          <Ionicons name="flag-outline" size={18} color={colors.coral} />
        </TouchableOpacity>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.headerCenter}>
            <Avatar uri={seller.avatarUrl} size={96} />
            <Text style={styles.name}>{seller.name}</Text>
            {seller.verified ? <TrustBadge label="Verified Seller" showCheck size="md" /> : null}
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{seller.responseRate}%</Text>
              <Text style={styles.statLabel}>Response</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{seller.memberSince}</Text>
              <Text style={styles.statLabel}>Member</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{seller.totalListings}</Text>
              <Text style={styles.statLabel}>Listings</Text>
            </View>
          </View>

          <View style={styles.reviewsHeader}>
            <Text style={styles.reviewsTitle}>
              Reviews <Text style={styles.reviewsCount}>({seller.reviewCount})</Text>
            </Text>
            <Stars rating={0} />
          </View>

          {seller.reviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <Avatar uri={rev.userAvatar} size={40} />
                <View style={{ marginLeft: spacing.md }}>
                  <Text style={styles.reviewName}>{rev.userName}</Text>
                  <Stars rating={rev.rating} size={14} />
                </View>
              </View>
              <Text style={styles.reviewComment}>&quot;{rev.comment}&quot;</Text>
            </View>
          ))}

          <TouchableOpacity style={styles.viewAll}>
            <Text style={styles.viewAllText}>View All Reviews</Text>
          </TouchableOpacity>
        </ScrollView>

        <AppButton
          label="Message Seller"
          loading={messaging}
          onPress={messageSeller}
          style={styles.btn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    maxHeight: '88%',
  },
  handle: { alignSelf: 'center', width: 48, height: 5, borderRadius: 3, backgroundColor: colors.primaryLight, marginBottom: spacing.xl },
  reportBtn: { position: 'absolute', top: spacing.xl, right: spacing.xl, width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  headerCenter: { alignItems: 'center', gap: spacing.md },
  name: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.textDark },
  stats: { flexDirection: 'row', marginTop: spacing.xxl, marginBottom: spacing.xl },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark },
  statLabel: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  reviewsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  reviewsTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark },
  reviewsCount: { fontFamily: fonts.medium, color: colors.textFaint },
  reviewCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.md },
  reviewTop: { flexDirection: 'row', alignItems: 'center' },
  reviewName: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark, marginBottom: 2 },
  reviewComment: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textBody, marginTop: spacing.md, lineHeight: 22 },
  viewAll: { alignItems: 'center', paddingVertical: spacing.lg },
  viewAllText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
  btn: { marginTop: spacing.sm },
});
