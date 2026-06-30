/**
 * ShopCard — horizontal shop row used in favorites, map sheet and lists.
 */
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import type { Shop } from '@/types';
import { FilterChip } from './FilterChip';
import { RatingBadge } from './RatingBadge';

interface ShopCardProps {
  shop: Shop;
  onPress?: () => void;
  compact?: boolean;
}

export function ShopCard({ shop, onPress, compact }: ShopCardProps) {
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={[styles.card, !compact && shadow.card]}>
      <Image source={{ uri: shop.images[0] }} style={styles.thumb} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {shop.shopName}
        </Text>
        <View style={styles.metaRow}>
          <RatingBadge value={shop.rating} />
          <Text style={styles.dot}>•</Text>
          <Text style={styles.distance}>{shop.distanceKm} km away</Text>
        </View>
        <View style={styles.chips}>
          {shop.categories.slice(0, 2).map((c, i) => (
            <FilterChip key={c} label={c} active={i === 0} />
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.md,
    alignItems: 'center',
  },
  thumb: { width: 90, height: 90, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  body: { flex: 1, marginLeft: spacing.md },
  name: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { color: colors.textFaint },
  distance: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  chips: { flexDirection: 'row', marginTop: spacing.sm },
});
