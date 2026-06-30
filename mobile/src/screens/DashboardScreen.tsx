/**
 * DashboardScreen
 * Reference: Screens/screen-dashboard.png
 * Greeting header, purple promo banner, service categories, featured pets grid
 * and the dark floating tab bar.
 */
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Avatar, BottomTabBar, PetCard, Screen } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { categories, currentUser } from '@/data/mock';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { useFavorites } from '@/store/favorites';
import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useNotificationStore } from '@/store/notificationStore';
import { usePetStore } from '@/store/petStore';
import { mapApiPetToPet } from '@/utils/adapters';
import type { ScreenProps } from '@/navigation/types';

export function DashboardScreen({ navigation }: ScreenProps<'Dashboard'>) {
  const go = useTabNavigation();
  const { isPetSaved, togglePet } = useFavorites();
  const user = useAuthStore((s) => s.user);
  const apiPets = usePetStore((s) => s.pets);
  const fetchPets = usePetStore((s) => s.fetchPets);
  const fetchFavorites = useFavoriteStore((s) => s.fetchFavorites);
  const notifications = useNotificationStore((s) => s.items);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);

  useEffect(() => {
    void fetchPets({ status: 'ACTIVE', limit: 10 });
    void fetchFavorites();
    void fetchNotifications();
  }, [fetchPets, fetchFavorites, fetchNotifications]);

  const featured = useMemo(
    () => apiPets.map(mapApiPetToPet).filter((p) => p.status === 'ACTIVE').slice(0, 4),
    [apiPets],
  );

  const firstName = user?.fullName?.split(' ')[0] ?? 'there';
  const avatarUri = user?.avatarUrl ?? currentUser.avatarUrl!;
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Avatar uri={avatarUri} size={48} />
            <View style={{ marginLeft: spacing.md }}>
              <Text style={styles.greeting}>Hey, {firstName}!</Text>
              <Text style={styles.welcome}>Welcome Home</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.bell} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={22} color={colors.textDark} />
            {hasUnread ? <View style={styles.bellDot} /> : null}
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.banner, shadow.button]}
        >
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Find the Best Pet Care Near You</Text>
            <TouchableOpacity
              style={styles.bookBtn}
              onPress={() => navigation.navigate('MapView')}
            >
              <Text style={styles.bookBtnText}>BOOK NOW</Text>
            </TouchableOpacity>
          </View>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&q=80',
            }}
            style={styles.bannerImage}
          />
        </LinearGradient>

        <View style={styles.categories}>
          {categories.map((cat) => (
            <TouchableOpacity key={cat.id} style={styles.category} activeOpacity={0.8}>
              <View style={[styles.categoryCircle, { backgroundColor: cat.color }]}>
                {cat.iconSet === 'mci' ? (
                  <MaterialCommunityIcons name={cat.icon as any} size={24} color={colors.white} />
                ) : (
                  <Ionicons name={cat.icon as any} size={24} color={colors.white} />
                )}
              </View>
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Pets</Text>
          <TouchableOpacity onPress={() => navigation.navigate('PetListingFeed')}>
            <Text style={styles.viewAll}>VIEW ALL</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          {featured.map((pet) => (
            <View key={pet.id} style={styles.gridItem}>
              <PetCard
                pet={pet}
                variant="dashboard"
                liked={isPetSaved(pet.id)}
                onToggleLike={() => togglePet(pet.id)}
                onPress={() => navigation.navigate('PetDetails', { petId: pet.id })}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <BottomTabBar active="home" onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 130 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  greeting: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  welcome: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark },
  bell: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  bellDot: {
    position: 'absolute',
    top: 12,
    right: 13,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.coral,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  banner: {
    flexDirection: 'row',
    borderRadius: radius.xxl,
    padding: spacing.xl,
    marginTop: spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
  },
  bannerText: { flex: 1, paddingRight: spacing.md },
  bannerTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.white, lineHeight: 26 },
  bookBtn: {
    backgroundColor: colors.greenBadge,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
    height: 38,
    borderRadius: radius.pill,
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  bookBtnText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.greenBadgeText, letterSpacing: 0.3 },
  bannerImage: { width: 96, height: 96, borderRadius: radius.xl },
  categories: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xxl },
  category: { alignItems: 'center' },
  categoryCircle: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  categoryLabel: { fontFamily: fonts.semibold, fontSize: fontSize.xs, color: colors.textBody, marginTop: spacing.sm },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xxl,
  },
  sectionTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark },
  viewAll: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primary, letterSpacing: 0.3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: spacing.lg },
  gridItem: { width: '48%', marginBottom: spacing.lg },
});
