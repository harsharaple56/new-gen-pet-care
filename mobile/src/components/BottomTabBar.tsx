/**
 * BottomTabBar — floating pill navigation matching the PNG references.
 * Center item is a raised purple paw button. Two variants: dark (default)
 * and light (used on the map screen). Active item turns purple.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, fonts, radius, shadow, spacing } from '@/constants/theme';

export type TabKey = 'home' | 'search' | 'sell' | 'map' | 'profile';

interface BottomTabBarProps {
  active: TabKey;
  variant?: 'dark' | 'light';
  withLabels?: boolean;
  onNavigate: (tab: TabKey) => void;
}

const ITEMS: { key: TabKey; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'search', icon: 'search', label: 'Search' },
  { key: 'sell', icon: 'paw', label: '' },
  { key: 'map', icon: 'map-outline', label: 'Nearby' },
  { key: 'profile', icon: 'person-outline', label: 'Profile' },
];

export function BottomTabBar({
  active,
  variant = 'light',
  withLabels,
  onNavigate,
}: BottomTabBarProps) {
  const isDark = variant === 'dark';
  const inactiveColor = isDark ? '#8A8A8A' : colors.textMuted;

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={[styles.bar, isDark ? styles.dark : styles.light, shadow.floating]}>
        {ITEMS.map((item) => {
          if (item.key === 'sell') {
            return (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.85}
                onPress={() => onNavigate('sell')}
                style={styles.center}
              >
                <Ionicons name="paw" size={26} color={colors.white} />
              </TouchableOpacity>
            );
          }
          const isActive = active === item.key;
          const color = isActive ? colors.primary : inactiveColor;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.7}
              onPress={() => onNavigate(item.key)}
              style={styles.item}
            >
              <Ionicons name={item.icon} size={24} color={color} />
              {withLabels ? (
                <Text style={[styles.label, { color: isActive ? colors.primary : inactiveColor }]}>
                  {item.label}
                </Text>
              ) : null}
              {isActive && !withLabels ? <View style={styles.dot} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '90%',
    height: 72,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
  },
  dark: { backgroundColor: colors.dark },
  light: { backgroundColor: colors.white },
  item: { alignItems: 'center', justifyContent: 'center', flex: 1, gap: 3 },
  label: { fontFamily: fonts.semibold, fontSize: 11 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, marginTop: 3 },
  center: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    ...shadow.button,
  },
});
