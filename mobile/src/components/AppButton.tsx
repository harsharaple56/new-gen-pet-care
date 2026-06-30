/**
 * AppButton — primary action button used across the app.
 * Variants match the PNG references: solid purple, coral, outline, soft.
 */
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';

type Variant = 'primary' | 'coral' | 'outline' | 'outlineCoral' | 'soft' | 'dark';

interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  left?: React.ReactNode;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  fullWidth = true,
  style,
  left,
}: AppButtonProps) {
  const isOutline = variant === 'outline' || variant === 'outlineCoral';
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        fullWidth && styles.fullWidth,
        styles[variant],
        variant === 'primary' && !disabled && shadow.button,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? colors.primary : colors.white} />
      ) : (
        <>
          {left}
          <Text style={[styles.label, isOutline ? styles.outlineLabel : styles.solidLabel, variant === 'outlineCoral' && { color: colors.coral }]}>
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 58,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  fullWidth: { alignSelf: 'stretch' },
  primary: { backgroundColor: colors.primary },
  coral: { backgroundColor: colors.coral },
  dark: { backgroundColor: colors.dark },
  soft: { backgroundColor: colors.primarySoft },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
  outlineCoral: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.coral },
  disabled: { opacity: 0.5 },
  label: { fontFamily: fonts.bold, fontSize: fontSize.lg },
  solidLabel: { color: colors.white },
  outlineLabel: { color: colors.primary },
});
