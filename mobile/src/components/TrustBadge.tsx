/**
 * TrustBadge — green pill used for "VERIFIED", "Verified Seller", "OPEN NOW".
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';

interface TrustBadgeProps {
  label: string;
  showCheck?: boolean;
  size?: 'sm' | 'md';
}

export function TrustBadge({ label, showCheck, size = 'sm' }: TrustBadgeProps) {
  return (
    <View style={[styles.badge, size === 'md' && styles.md]}>
      <Text style={[styles.label, size === 'md' && styles.labelMd]}>{label}</Text>
      {showCheck ? (
        <Ionicons name="checkmark-circle" size={size === 'md' ? 16 : 12} color={colors.greenBadgeText} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.greenBadge,
    paddingHorizontal: spacing.sm,
    height: 22,
    borderRadius: radius.pill,
  },
  md: { height: 34, paddingHorizontal: spacing.lg },
  label: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.greenBadgeText,
  },
  labelMd: { fontSize: fontSize.sm, letterSpacing: 0 },
});
