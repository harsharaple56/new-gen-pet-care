/**
 * LoginScreen
 * Reference: Screens/screen-login.png
 * Welcome heading, email + password inputs, forgot link, purple sign-in,
 * social options and a sign-up shortcut.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppButton, AppInput, Screen } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import type { ScreenProps } from '@/navigation/types';

export function LoginScreen({ navigation }: ScreenProps<'Login'>) {
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const submit = async () => {
    const next: typeof errors = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) next.email = 'Enter a valid email';
    if (password.length < 6) next.password = 'Minimum 6 characters';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigation.reset({ index: 0, routes: [{ name: 'Dashboard' }] });
    } catch (err) {
      Alert.alert('Login failed', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.logo}>
            <Ionicons name="paw" size={34} color={colors.white} />
          </View>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue to PawPremium</Text>

          <View style={styles.form}>
            <AppInput
              label="Email Address"
              icon="mail-outline"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
            />
            <AppInput
              label="Password"
              icon="lock-closed-outline"
              placeholder="Enter your password"
              password
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />
            <TouchableOpacity style={styles.forgot} hitSlop={8}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <AppButton label="Sign In" onPress={submit} loading={submitting} />

            <View style={styles.dividerRow}>
              <View style={styles.line} />
              <Text style={styles.or}>or continue with</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.socials}>
              <TouchableOpacity style={styles.social}>
                <Ionicons name="logo-google" size={22} color="#EA4335" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.social}>
                <Ionicons name="logo-apple" size={22} color={colors.textDark} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.social}>
                <Ionicons name="logo-facebook" size={22} color="#1877F2" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don&apos;t have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Otp', {})} hitSlop={8}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingTop: spacing.xxl, paddingBottom: spacing.lg },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, marginTop: 4 },
  form: { marginTop: spacing.xxl },
  forgot: { alignSelf: 'flex-end', marginBottom: spacing.lg },
  forgotText: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.primary },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.xl },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  or: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  socials: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg },
  social: {
    width: 60,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { flexDirection: 'row', justifyContent: 'center', paddingVertical: spacing.md },
  footerText: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted },
  footerLink: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
});
