/**
 * OnboardingOneScreen
 * Reference: Screens/screen-ob-1.png
 * Cream background, hero illustration, title, subtitle, page dots and a
 * purple Next button with a Skip shortcut.
 */
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppButton, Screen } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import type { ScreenProps } from '@/navigation/types';

export function OnboardingOneScreen({ navigation }: ScreenProps<'OnboardingOne'>) {
  return (
    <Screen>
      <StatusBar style="dark" />
      <View style={styles.topRow}>
        <View />
        <TouchableOpacity onPress={() => navigation.replace('Login')} hitSlop={8}>
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <Image
          source={{
            uri: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=900&q=80',
          }}
          style={styles.image}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Find Your Perfect Companion</Text>
        <Text style={styles.subtitle}>
          Browse thousands of verified pets and premium care services near you, all in one place.
        </Text>
      </View>

      <View style={styles.dots}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
      </View>

      <AppButton label="Next" onPress={() => navigation.navigate('OnboardingTwo')} style={styles.btn} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.sm },
  skip: { fontFamily: fonts.semibold, fontSize: fontSize.md, color: colors.textMuted },
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: spacing.lg },
  image: { width: '100%', height: '100%', borderRadius: radius.xxl, backgroundColor: colors.surfaceMuted },
  content: { paddingHorizontal: spacing.xs },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark, textAlign: 'center' },
  subtitle: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 23,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryLight },
  dotActive: { width: 24, backgroundColor: colors.primary },
  btn: { marginBottom: spacing.md },
});
