/**
 * SkeletonLoadingScreen
 * Reference: Screens/skeleton-loading.png
 * Shimmering placeholder for the listing feed while data loads — title, chip
 * placeholders and a 2-column skeleton card grid.
 */
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomTabBar, Screen, SkeletonBlock, SkeletonCard } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useTabNavigation } from '@/hooks/useTabNavigation';
import type { ScreenProps } from '@/navigation/types';

export function SkeletonLoadingScreen({}: ScreenProps<'SkeletonLoading'>) {
  const go = useTabNavigation();

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Text style={styles.title}>Find Your New Best Friend</Text>

        <View style={styles.chips}>
          {[64, 92, 80, 72].map((w, i) => (
            <SkeletonBlock key={i} style={{ width: w, height: 40, borderRadius: radius.pill }} />
          ))}
        </View>

        <View style={styles.grid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.gridItem}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </View>

      <BottomTabBar active="search" onNavigate={go} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark },
  chips: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: spacing.xl },
  gridItem: { width: '48%', marginBottom: spacing.lg },
});
