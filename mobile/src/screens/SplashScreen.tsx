/**
 * SplashScreen
 * Reference: Screens/screen-splash.png
 * Purple full-bleed splash with paw logo, app name and a loading indicator.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import type { ScreenProps } from '@/navigation/types';

export function SplashScreen({ navigation }: ScreenProps<'Splash'>) {
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    // Keep the splash visible briefly, then route based on the restored session.
    const t = setTimeout(() => {
      if (status === 'authenticated') {
        navigation.reset({ index: 0, routes: [{ name: 'Dashboard' }] });
      } else if (status === 'unauthenticated' || status === 'idle') {
        navigation.replace('OnboardingOne');
      }
    }, 1800);
    return () => clearTimeout(t);
  }, [navigation, status]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <View style={styles.logo}>
          <Ionicons name="paw" size={56} color={colors.primary} />
        </View>
        <Text style={styles.title}>PawPremium</Text>
        <Text style={styles.tagline}>Premium care for your best friend</Text>
      </View>
      <ActivityIndicator color={colors.white} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  logo: {
    width: 120,
    height: 120,
    borderRadius: radius.xxl,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.display, color: colors.white },
  tagline: { fontFamily: fonts.medium, fontSize: fontSize.md, color: 'rgba(255,255,255,0.85)', marginTop: spacing.sm },
  loader: { position: 'absolute', bottom: 64 },
});
