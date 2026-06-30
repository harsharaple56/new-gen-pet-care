/**
 * PetDetailsScreen
 * Reference: Screens/pet-details.png
 * Hero image with floating controls, info sheet, seller trust card, health and
 * location sections, plus a sticky bookmark + chat action bar.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, Avatar, TrustBadge } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { pets, sellerProfiles } from '@/data/mock';
import { chatService } from '@/services/chatService';
import { petService } from '@/services/petService';
import { useFavorites } from '@/store/favorites';
import { mapApiPetToPet } from '@/utils/adapters';
import type { ApiPet } from '@/types/pet';
import type { ScreenProps } from '@/navigation/types';

export function PetDetailsScreen({ navigation, route }: ScreenProps<'PetDetails'>) {
  const insets = useSafeAreaInsets();
  const { isPetSaved, togglePet } = useFavorites();
  const [apiPet, setApiPet] = useState<ApiPet | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let active = true;
    petService
      .getById(route.params.petId)
      .then((p) => active && setApiPet(p))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [route.params.petId]);

  const pet = apiPet ? mapApiPetToPet(apiPet) : pets.find((p) => p.id === route.params.petId) ?? pets[0];
  const owner = apiPet?.owner;
  const fallbackSeller = sellerProfiles[pet.ownerId] ?? Object.values(sellerProfiles)[0];
  const seller = {
    userId: owner?.id ?? fallbackSeller.userId,
    name: owner?.fullName ?? fallbackSeller.name,
    avatarUrl: owner?.avatarUrl ?? fallbackSeller.avatarUrl,
    verified: owner?.isPhoneVerified ?? fallbackSeller.verified,
    totalListings: fallbackSeller.totalListings,
    responseRate: fallbackSeller.responseRate,
  };
  const liked = isPetSaved(pet.id);

  const startChat = async () => {
    if (!owner?.id) {
      navigation.navigate('Chat', { chatId: 'ch1' });
      return;
    }
    setStarting(true);
    try {
      const chat = await chatService.create({ receiverId: owner.id, petId: pet.id });
      navigation.navigate('Chat', { chatId: chat.id });
    } catch (err) {
      Alert.alert('Could not start chat', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setStarting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View>
          <Image source={{ uri: pet.images[0] }} style={styles.hero} />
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
                    petId: pet.id,
                    targetUserId: owner?.id,
                    targetName: pet.name,
                  })
                }
              >
                <Ionicons name="flag-outline" size={20} color={colors.coral} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{pet.name} the {pet.breed.split(' ').pop()}</Text>
            <Text style={styles.price}>${pet.price.toLocaleString()}</Text>
          </View>

          <View style={styles.chips}>
            <View style={[styles.chip, styles.chipFilled]}>
              <Text style={styles.chipFilledText}>{pet.breed}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{pet.ageLabel}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{pet.gender}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.sellerCard, shadow.soft]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('SellerTrustProfile', { sellerId: seller.userId })}
          >
            <Avatar uri={seller.avatarUrl} size={48} />
            <View style={styles.sellerInfo}>
              <View style={styles.sellerNameRow}>
                <Text style={styles.sellerName}>{seller.name}</Text>
                {seller.verified ? <TrustBadge label="Verified" showCheck /> : null}
              </View>
              <Text style={styles.sellerMeta}>{seller.totalListings} listings • {seller.responseRate}% response</Text>
            </View>
            <TouchableOpacity
              style={styles.viewShop}
              onPress={() => navigation.navigate('ShopDashboard')}
            >
              <Text style={styles.viewShopText}>VIEW SHOP</Text>
            </TouchableOpacity>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>About This Pet</Text>
          <Text style={styles.body}>{pet.description}</Text>

          <Text style={styles.sectionTitle}>Health Status</Text>
          <View style={styles.healthChips}>
            {pet.healthStatus.map((h) => (
              <View key={h} style={styles.healthChip}>
                <Ionicons name="checkmark-circle" size={16} color={colors.greenBadgeText} />
                <Text style={styles.healthChipText}>{h}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.mapBox}>
            <Image
              source={{ uri: 'https://i.imgur.com/8mhvJ8N.png' }}
              style={styles.mapImage}
            />
            <View style={styles.mapPin}>
              <Ionicons name="location" size={28} color={colors.primary} />
            </View>
            <View style={styles.mapLabel}>
              <Ionicons name="location-outline" size={16} color={colors.textMuted} />
              <Text style={styles.mapLabelText}>{pet.city}, {pet.state}</Text>
            </View>
          </View>

          <AppButton
            label="Write a Review"
            variant="outline"
            onPress={() =>
              navigation.navigate('WriteReview', { petId: pet.id, targetName: pet.name })
            }
            left={<Ionicons name="create-outline" size={20} color={colors.primary} />}
            style={styles.reviewBtn}
          />
        </View>
      </ScrollView>

      <View style={[styles.actionBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.bookmark} onPress={() => togglePet(pet.id)}>
          <Ionicons name={liked ? 'bookmark' : 'bookmark-outline'} size={24} color={colors.primary} />
        </TouchableOpacity>
        <AppButton
          label="Chat with Seller"
          loading={starting}
          onPress={startChat}
          style={styles.chatBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: { width: '100%', height: 360, backgroundColor: colors.surfaceMuted },
  heroControls: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRight: { flexDirection: 'row', gap: spacing.sm },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    marginTop: -28,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { flex: 1, fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.textDark, paddingRight: spacing.md },
  price: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.primary },
  chips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  chip: {
    paddingHorizontal: spacing.lg,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
  },
  chipFilled: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textBody },
  chipFilledText: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.white },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
  sellerInfo: { flex: 1, marginLeft: spacing.md },
  sellerNameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sellerName: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  sellerMeta: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  viewShop: { backgroundColor: colors.primarySoft, paddingHorizontal: spacing.md, height: 34, borderRadius: radius.pill, justifyContent: 'center' },
  viewShopText: { fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.primary },
  sectionTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.lg, color: colors.textDark, marginTop: spacing.xxl, marginBottom: spacing.md },
  body: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textBody, lineHeight: 24 },
  healthChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  healthChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.greenBadge,
    paddingHorizontal: spacing.md,
    height: 38,
    borderRadius: radius.pill,
  },
  healthChipText: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.greenBadgeText },
  mapBox: { height: 160, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.surfaceMuted, justifyContent: 'center', alignItems: 'center' },
  mapImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  mapPin: { },
  mapLabel: {
    position: 'absolute',
    left: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    height: 34,
    borderRadius: radius.pill,
  },
  mapLabelText: { fontFamily: fonts.semibold, fontSize: fontSize.xs, color: colors.textDark },
  reviewBtn: { marginTop: spacing.xxl },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bookmark: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBtn: { flex: 1 },
});
