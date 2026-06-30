/**
 * AppInput — rounded text field used in auth, setup and form screens.
 * Supports a leading icon, password toggle and a trailing element (chevron).
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';

interface AppInputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  password?: boolean;
  trailing?: React.ReactNode;
  error?: string;
  containerStyle?: ViewStyle;
  prefix?: string;
}

export function AppInput({
  label,
  icon,
  password,
  trailing,
  error,
  containerStyle,
  prefix,
  ...rest
}: AppInputProps) {
  const [hidden, setHidden] = useState(!!password);
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.field, error ? styles.fieldError : null]}>
        {icon ? (
          <Ionicons name={icon} size={20} color={colors.textMuted} style={styles.icon} />
        ) : null}
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          placeholderTextColor={colors.textFaint}
          style={styles.input}
          secureTextEntry={hidden}
          {...rest}
        />
        {password ? (
          <TouchableOpacity onPress={() => setHidden((h) => !h)} hitSlop={8}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        ) : (
          trailing
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  label: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    color: colors.textDark,
    marginBottom: spacing.sm,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 56,
  },
  fieldError: { borderColor: colors.coral },
  icon: { marginRight: spacing.sm },
  prefix: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.coral, marginRight: 4 },
  input: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.textDark,
    paddingVertical: 0,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    color: colors.coral,
    marginTop: 6,
    marginLeft: 4,
  },
});
