/**
 * PetCard — 2-column pet card used on the dashboard and listing feed.
 * variant 'feed'      -> chips (age + verified) and large purple price.
 * variant 'dashboard' -> rating + price row under the name.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import type { Pet } from '@/types';
import { RatingBadge } from './RatingBadge';
import { TrustBadge } from './TrustBadge';

interface PetCardProps {
  pet: Pet;
  variant?: 'feed' | 'dashboard';
  liked?: boolean;
  onPress?: () => void;
  onToggleLike?: () => void;
}

export function PetCard({ pet, variant = 'feed', liked, onPress, onToggleLike }: PetCardProps) {
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={[styles.card, shadow.card]}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: pet.images[0] }} style={styles.image} />
        <TouchableOpacity style={styles.heart} onPress={onToggleLike} activeOpacity={0.8}>
          <Ionicons
            name={liked ? 'heart' : 'heart-outline'}
            size={18}
            color={liked ? colors.coral : colors.white}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {variant === 'feed' ? (
          <>
            <Text style={styles.name} numberOfLines={1}>
              {pet.name}
            </Text>
            <View style={styles.chipsRow}>
              <View style={styles.ageChip}>
                <Text style={styles.ageChipText}>{pet.ageLabel.replace(/\s/g, '').toUpperCase()}</Text>
              </View>
              {pet.verified ? <TrustBadge label="VERIFIED" /> : null}
            </View>
            <Text style={styles.price}>${pet.price.toLocaleString()}</Text>
          </>
        ) : (
          <>
            <Text style={styles.name} numberOfLines={1}>
              {pet.name}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {pet.breed} • {pet.ageLabel}
            </Text>
            <View style={styles.metaRow}>
              <RatingBadge value={pet.rating} />
              <Text style={styles.priceSmall}>${pet.price.toLocaleString()}</Text>
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 150, backgroundColor: colors.surfaceMuted },
  heart: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.md },
  name: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  chipsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 8 },
  ageChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    height: 22,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  ageChipText: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.4, color: colors.primaryDark },
  price: { fontFamily: fonts.extrabold, fontSize: fontSize.xl, color: colors.primary, marginTop: 2 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  priceSmall: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
});
