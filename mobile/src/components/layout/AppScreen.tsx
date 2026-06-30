/**
 * AppScreen — safe-area page wrapper that respects notch / Dynamic Island and
 * the iPhone home indicator. Visual output is identical to the existing Screen
 * wrapper; this only adds configurable safe-area edges and insets.
 */
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/constants/theme';

interface AppScreenProps {
  children: React.ReactNode;
  backgroundColor?: string;
  noHorizontalPadding?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}

export function AppScreen({
  children,
  backgroundColor = colors.background,
  noHorizontalPadding = false,
  edges = ['top', 'left', 'right'],
  style,
}: AppScreenProps) {
  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor }]}>
      <View style={[styles.body, !noHorizontalPadding && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: { flex: 1 },
  padded: { paddingHorizontal: spacing.xl },
});
