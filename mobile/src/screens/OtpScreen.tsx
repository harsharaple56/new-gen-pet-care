/**
 * OtpScreen
 * Reference: Screens/screen-otp.png
 * Four-digit verification entry with auto-advance, resend timer and verify CTA.
 */
import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import {
  Alert,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TextInput,
  TextInputKeyPressEventData,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppButton, Screen, ScreenHeader } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { authService } from '@/services/authService';
import type { ScreenProps } from '@/navigation/types';

const LENGTH = 4;

export function OtpScreen({ navigation, route }: ScreenProps<'Otp'>) {
  const phoneParam = route.params?.phone;
  const phone = phoneParam ?? 'your number';
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''));
  const [submitting, setSubmitting] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  const setDigit = (index: number, value: string) => {
    const char = value.replace(/[^0-9]/g, '').slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = char;
      return next;
    });
    if (char && index < LENGTH - 1) inputs.current[index + 1]?.focus();
  };

  const onKeyPress = (
    index: number,
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const complete = digits.every((d) => d !== '');

  const verify = async () => {
    // If we arrived without a real phone number (demo sign-up shortcut),
    // skip the network round-trip and continue the flow.
    if (!phoneParam) {
      navigation.replace('SetupProfile');
      return;
    }
    setSubmitting(true);
    try {
      await authService.verifyOtp(phoneParam, digits.join(''));
      navigation.replace('SetupProfile');
    } catch (err) {
      Alert.alert('Verification failed', (err as { message?: string }).message ?? 'Invalid code');
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (!phoneParam) return;
    try {
      await authService.sendOtp(phoneParam);
      Alert.alert('Code sent', 'A new verification code is on its way.');
    } catch (err) {
      Alert.alert('Could not resend', (err as { message?: string }).message ?? 'Please try again');
    }
  };

  return (
    <Screen>
      <StatusBar style="dark" />
      <ScreenHeader onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Text style={styles.title}>Verify Your Number</Text>
        <Text style={styles.subtitle}>
          We&apos;ve sent a 4-digit code to{'\n'}
          <Text style={styles.phone}>{phone}</Text>
        </Text>

        <View style={styles.boxes}>
          {digits.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputs.current[index] = ref)}
              style={[styles.box, digit ? styles.boxFilled : null]}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(v) => setDigit(index, v)}
              onKeyPress={(e) => onKeyPress(index, e)}
            />
          ))}
        </View>

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn&apos;t receive the code? </Text>
          <TouchableOpacity hitSlop={8} onPress={resend}>
            <Text style={styles.resendLink}>Resend</Text>
          </TouchableOpacity>
        </View>
      </View>

      <AppButton
        label="Verify"
        disabled={!complete}
        loading={submitting}
        onPress={verify}
        style={styles.btn}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, marginTop: spacing.xxl },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, marginTop: spacing.md, lineHeight: 23 },
  phone: { fontFamily: fonts.bold, color: colors.textDark },
  boxes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xxxl, paddingHorizontal: spacing.sm },
  box: {
    width: 64,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    textAlign: 'center',
    fontFamily: fonts.extrabold,
    fontSize: fontSize.title,
    color: colors.textDark,
  },
  boxFilled: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xxl },
  resendText: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted },
  resendLink: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
  btn: { marginBottom: spacing.md },
});
