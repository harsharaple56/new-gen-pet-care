/**
 * AppKeyboardScreen — safe-area wrapper that keeps inputs visible when the
 * keyboard opens (used by Login / OTP / Setup / Chat). Preserves design spacing;
 * it only adds KeyboardAvoidingView + optional scrolling behaviour.
 */
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/constants/theme';

interface AppKeyboardScreenProps {
  children: React.ReactNode;
  backgroundColor?: string;
  noHorizontalPadding?: boolean;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}

export function AppKeyboardScreen({
  children,
  backgroundColor = colors.background,
  noHorizontalPadding = false,
  scroll = true,
  edges = ['top', 'left', 'right', 'bottom'],
  contentStyle,
}: AppKeyboardScreenProps) {
  const padded = !noHorizontalPadding && styles.padded;

  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.scrollContent, padded, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, padded, contentStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  padded: { paddingHorizontal: spacing.xl },
});
