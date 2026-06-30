/**
 * AppScrollScreen — safe-area scrollable page wrapper. Adds bottom inset padding
 * so content never collides with the iPhone home indicator or the floating tab
 * bar. Visual layout is unchanged from a plain ScrollView.
 */
import React from 'react';
import { ScrollView, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Edge, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '@/constants/theme';

interface AppScrollScreenProps {
  children: React.ReactNode;
  backgroundColor?: string;
  noHorizontalPadding?: boolean;
  /** Extra bottom padding (e.g. when a floating tab bar overlays the content). */
  bottomInset?: number;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}

export function AppScrollScreen({
  children,
  backgroundColor = colors.background,
  noHorizontalPadding = false,
  bottomInset = 0,
  edges = ['top', 'left', 'right'],
  contentStyle,
}: AppScrollScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor }]}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          !noHorizontalPadding && styles.padded,
          { paddingBottom: insets.bottom + bottomInset },
          contentStyle,
        ]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  padded: { paddingHorizontal: spacing.xl },
});
