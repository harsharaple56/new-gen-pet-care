/**
 * RatingBadge — gold star + rating value. Used on cards and shop details.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, fontSize } from '@/constants/theme';

interface RatingBadgeProps {
  value: number;
  suffix?: string;
  size?: number;
}

export function RatingBadge({ value, suffix, size = 14 }: RatingBadgeProps) {
  return (
    <View style={styles.row}>
      <Ionicons name="star" size={size} color={colors.gold} />
      <Text style={[styles.value, { fontSize: size + 1 }]}>{value.toFixed(1)}</Text>
      {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  value: { fontFamily: fonts.bold, color: colors.textDark },
  suffix: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
});
