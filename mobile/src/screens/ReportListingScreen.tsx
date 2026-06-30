/**
 * ReportListingScreen
 * A bottom-sheet modal for reporting a shop, pet listing or seller.
 * Uses reportService.create against the live backend.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { reportService } from '@/services/reportService';
import { useAuthStore } from '@/store/authStore';
import type { ScreenProps } from '@/navigation/types';

const REASONS = [
  'Spam or misleading',
  'Inappropriate content',
  'Scam or fraud',
  'Animal welfare concern',
  'Duplicate listing',
  'Other',
] as const;

export function ReportListingScreen({ navigation, route }: ScreenProps<'ReportListing'>) {
  const insets = useSafeAreaInsets();
  const { shopId, petId, targetUserId, targetName } = route.params;
  const user = useAuthStore((s) => s.user);

  const [reason, setReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to submit a report.');
      return;
    }
    if (!reason) {
      Alert.alert('Select a reason', 'Please choose why you are reporting this.');
      return;
    }
    setSubmitting(true);
    try {
      await reportService.create({
        shopId,
        petId,
        targetUserId,
        reason,
        description: description.trim() || undefined,
      });
      Alert.alert('Report submitted', 'Thanks for helping keep the community safe.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Could not submit', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.overlay}>
      <StatusBar style="light" />
      <Pressable style={styles.backdrop} onPress={() => navigation.goBack()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.kav}
      >
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Report</Text>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
          {targetName ? <Text style={styles.subtitle}>Reporting {targetName}</Text> : null}

          <Text style={styles.label}>Reason</Text>
          <View style={styles.reasons}>
            {REASONS.map((r) => {
              const active = reason === r;
              return (
                <TouchableOpacity
                  key={r}
                  style={[styles.reason, active && styles.reasonActive]}
                  onPress={() => setReason(r)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={active ? colors.coral : colors.textFaint}
                  />
                  <Text style={[styles.reasonText, active && styles.reasonTextActive]}>{r}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Details (optional)</Text>
          <TextInput
            style={styles.textarea}
            placeholder="Add any additional context…"
            placeholderTextColor={colors.textFaint}
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={1000}
            textAlignVertical="top"
          />

          <AppButton
            label="Submit Report"
            variant="coral"
            loading={submitting}
            onPress={submit}
            style={styles.btn}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay },
  kav: { width: '100%' },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    maxHeight: '90%',
  },
  handle: { alignSelf: 'center', width: 48, height: 5, borderRadius: 3, backgroundColor: colors.coralSoft, marginBottom: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.textDark },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, marginTop: spacing.xs },
  label: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textDark, marginTop: spacing.xl, marginBottom: spacing.sm },
  reasons: { gap: spacing.sm },
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    height: 52,
  },
  reasonActive: { borderColor: colors.coral, backgroundColor: colors.coralSoft },
  reasonText: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textBody },
  reasonTextActive: { fontFamily: fonts.bold, color: colors.textDark },
  textarea: {
    minHeight: 100,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.textDark,
  },
  btn: { marginTop: spacing.xl },
});
