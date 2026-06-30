/**
 * ScreenHeader — circular back button + centered bold title (+ optional right action).
 * Matches the rounded back-button header used on detail/form screens.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, fonts, fontSize, radius } from '@/constants/theme';

interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  rightLabel?: string;
  onRightPress?: () => void;
}

export function ScreenHeader({ title, onBack, right, rightLabel, onRightPress }: ScreenHeaderProps) {
  return (
    <View style={styles.row}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.circle} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={22} color={colors.textDark} />
        </TouchableOpacity>
      ) : (
        <View style={styles.circle} />
      )}
      {title ? <Text style={styles.title}>{title}</Text> : <View />}
      {right ? (
        right
      ) : rightLabel ? (
        <TouchableOpacity onPress={onRightPress} hitSlop={8}>
          <Text style={styles.rightLabel}>{rightLabel}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.circle} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.bold, fontSize: fontSize.xl, color: colors.textDark },
  rightLabel: { fontFamily: fonts.semibold, fontSize: fontSize.md, color: colors.primary },
});
