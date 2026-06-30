/**
 * WriteReviewScreen
 * A bottom-sheet modal for submitting a review for a shop or a pet listing.
 * Uses reviewService.create against the live backend.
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
import { reviewService } from '@/services/reviewService';
import { useAuthStore } from '@/store/authStore';
import type { ScreenProps } from '@/navigation/types';

const RATING_HINTS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function WriteReviewScreen({ navigation, route }: ScreenProps<'WriteReview'>) {
  const insets = useSafeAreaInsets();
  const { shopId, petId, targetName } = route.params;
  const user = useAuthStore((s) => s.user);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to leave a review.');
      return;
    }
    if (rating < 1) {
      Alert.alert('Add a rating', 'Tap the stars to rate from 1 to 5.');
      return;
    }
    setSubmitting(true);
    try {
      await reviewService.create({
        shopId,
        petId,
        rating,
        comment: comment.trim() || undefined,
      });
      Alert.alert('Thank you!', 'Your review has been submitted.', [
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
            <Text style={styles.title}>Write a Review</Text>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
          {targetName ? <Text style={styles.subtitle}>How was your experience with {targetName}?</Text> : null}

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <TouchableOpacity key={i} onPress={() => setRating(i)} hitSlop={6} activeOpacity={0.7}>
                <Ionicons
                  name={i <= rating ? 'star' : 'star-outline'}
                  size={40}
                  color={colors.gold}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.ratingHint}>{rating > 0 ? RATING_HINTS[rating] : 'Tap to rate'}</Text>

          <Text style={styles.label}>Your review (optional)</Text>
          <TextInput
            style={styles.textarea}
            placeholder="Share details of your experience…"
            placeholderTextColor={colors.textFaint}
            value={comment}
            onChangeText={setComment}
            multiline
            maxLength={1000}
            textAlignVertical="top"
          />

          <AppButton
            label="Submit Review"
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
  },
  handle: { alignSelf: 'center', width: 48, height: 5, borderRadius: 3, backgroundColor: colors.primaryLight, marginBottom: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.textDark },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, marginTop: spacing.xs },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, marginTop: spacing.xl },
  ratingHint: { textAlign: 'center', fontFamily: fonts.semibold, fontSize: fontSize.md, color: colors.primary, marginTop: spacing.md },
  label: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textDark, marginTop: spacing.xl, marginBottom: spacing.sm },
  textarea: {
    minHeight: 120,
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
