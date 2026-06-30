/**
 * ProfileSettingsScreen
 * Reference: Screens/profile-settings.png
 * Centered profile header, stats card, account settings rows with toggles, a
 * coral log-out button and the dark tab bar (profile active).
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { AppButton, Avatar, BottomTabBar, Screen } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { currentUser } from '@/data/mock';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import { chatService } from '@/services/chatService';
import { petService } from '@/services/petService';
import { sellerService } from '@/services/sellerService';
import { useAuthStore } from '@/store/authStore';
import type { ScreenProps } from '@/navigation/types';

export function ProfileSettingsScreen({ navigation }: ScreenProps<'ProfileSettings'>) {
  const go = useTabNavigation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [stats, setStats] = useState({ listings: 0, chats: 0, reviews: 0 });

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    void Promise.all([
      petService.myListings().catch(() => []),
      chatService.list().catch(() => []),
      sellerService.getTrustProfile(user.id).catch(() => null),
    ]).then(([listings, chats, profile]) => {
      if (!active) return;
      setStats({
        listings: listings.length,
        chats: chats.length,
        reviews: profile?.reviews.length ?? 0,
      });
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const displayName = user?.fullName ?? currentUser.fullName;
  const displayBio = user?.bio ?? currentUser.bio;
  const avatarUri = user?.avatarUrl ?? currentUser.avatarUrl!;

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.avatarWrap}>
          <Avatar uri={avatarUri} size={120} />
          <TouchableOpacity style={styles.editBadge} activeOpacity={0.85}>
            <Ionicons name="pencil" size={16} color={colors.white} />
          </TouchableOpacity>
        </View>

        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.bio}>{displayBio}</Text>

        <View style={[styles.statsCard, shadow.soft]}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{String(stats.listings).padStart(2, '0')}</Text>
            <Text style={styles.statLabel}>LISTINGS</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.chats}</Text>
            <Text style={styles.statLabel}>CHATS</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.reviews}</Text>
            <Text style={styles.statLabel}>REVIEWS</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account Settings</Text>

        <View style={[styles.row, shadow.soft]}>
          <Ionicons name="notifications-outline" size={22} color={colors.primary} />
          <Text style={styles.rowLabel}>Notifications</Text>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>

        <TouchableOpacity style={[styles.row, shadow.soft]} activeOpacity={0.85}>
          <Ionicons name="shield-checkmark-outline" size={22} color={colors.primary} />
          <Text style={styles.rowLabel}>Privacy &amp; Security</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={[styles.row, shadow.soft]}>
          <Ionicons name="sunny-outline" size={22} color={colors.primary} />
          <Text style={styles.rowLabel}>Dark Mode</Text>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>

        <TouchableOpacity style={[styles.row, shadow.soft]} activeOpacity={0.85}>
          <Ionicons name="help-circle-outline" size={22} color={colors.primary} />
          <Text style={styles.rowLabel}>Help &amp; Support</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.separator} />

        <AppButton
          label="Log Out"
          variant="outlineCoral"
          onPress={handleLogout}
          style={styles.logout}
        />

        <Text style={styles.version}>PawPremium v2.4.0 • Made with love for pets</Text>
      </ScrollView>

      <BottomTabBar active="profile" onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 140, alignItems: 'stretch' },
  avatarWrap: { alignSelf: 'center' },
  editBadge: {
    position: 'absolute',
    right: 0,
    bottom: 4,
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },
  name: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark, textAlign: 'center', marginTop: spacing.lg },
  bio: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22, paddingHorizontal: spacing.xl },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    marginTop: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.primary },
  statLabel: { fontFamily: fonts.semibold, fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2, letterSpacing: 0.5 },
  sectionTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.textDark, marginTop: spacing.xxl, marginBottom: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    height: 64,
    marginBottom: spacing.md,
  },
  rowLabel: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark },
  separator: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xl },
  logout: { marginBottom: spacing.xl },
  version: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textFaint, textAlign: 'center' },
});
