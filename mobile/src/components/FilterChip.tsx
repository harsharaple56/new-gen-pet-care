/**
 * FilterChip — pill used for categories and active filters.
 * Active = solid purple with white text. Inactive = white with border.
 * Supports a removable variant (shows an x) for active filter state.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';

interface FilterChipProps {
  label: string;
  active?: boolean;
  removable?: boolean;
  onPress?: () => void;
}

export function FilterChip({ label, active, removable, onPress }: FilterChipProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.chip, active ? styles.active : styles.inactive]}
    >
      <Text style={[styles.label, active ? styles.activeLabel : styles.inactiveLabel]}>
        {label}
      </Text>
      {removable ? (
        <Ionicons
          name="close"
          size={14}
          color={active ? colors.white : colors.textMuted}
          style={{ marginLeft: 4 }}
        />
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  active: { backgroundColor: colors.primary },
  inactive: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  label: { fontFamily: fonts.semibold, fontSize: fontSize.sm },
  activeLabel: { color: colors.white },
  inactiveLabel: { color: colors.textBody },
});
