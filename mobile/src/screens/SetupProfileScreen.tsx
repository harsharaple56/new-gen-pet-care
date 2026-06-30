/**
 * SetupProfileScreen
 * Reference: Screens/screen-setup.png
 * Avatar upload, basic profile fields and a continue action into the app.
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
import { AppButton, AppInput, Avatar, Screen, ScreenHeader } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useImagePicker } from '@/hooks/useImagePicker';
import { uploadService } from '@/services/uploadService';
import { userService } from '@/services/userService';
import { useAuthStore } from '@/store/authStore';
import type { ScreenProps } from '@/navigation/types';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&q=80';

export function SetupProfileScreen({ navigation }: ScreenProps<'SetupProfile'>) {
  const setUser = useAuthStore((s) => s.setUser);
  const { images, pickFromGallery } = useImagePicker();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const avatarUri = images[0]?.uri ?? DEFAULT_AVATAR;

  const continueSetup = async () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Full name is required';
    if (phone.trim() && !/^[+\d][\d\s()-]{6,}$/.test(phone.trim())) next.phone = 'Enter a valid phone number';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      let user = await userService.updateProfile({
        fullName: name.trim() || undefined,
        phone: phone.trim() || undefined,
        city: city.trim() || undefined,
      });
      if (images[0]) {
        user = await uploadService.uploadAvatar(images[0]);
      }
      setUser(user);
      navigation.replace('Dashboard');
    } catch (err) {
      Alert.alert('Could not save profile', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <StatusBar style="dark" />
      <ScreenHeader title="Setup Profile" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={styles.heading}>Tell us about you</Text>
          <Text style={styles.sub}>Complete your profile to get the best experience.</Text>

          <View style={styles.avatarWrap}>
            <Avatar
              uri={avatarUri}
              size={110}
            />
            <TouchableOpacity style={styles.cameraBadge} activeOpacity={0.85} onPress={() => pickFromGallery()}>
              <Ionicons name="camera" size={18} color={colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <AppInput
              label="Full Name"
              icon="person-outline"
              placeholder="Alex Thompson"
              value={name}
              onChangeText={setName}
              error={errors.name}
            />
            <AppInput
              label="Phone Number"
              icon="call-outline"
              placeholder="+1 555 0142"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              error={errors.phone}
            />
            <AppInput
              label="City"
              icon="location-outline"
              placeholder="Brooklyn, NY"
              value={city}
              onChangeText={setCity}
            />
          </View>
        </ScrollView>

        <AppButton
          label="Continue"
          onPress={continueSetup}
          loading={saving}
          style={styles.btn}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: spacing.lg },
  heading: { fontFamily: fonts.extrabold, fontSize: fontSize.xxl, color: colors.textDark, marginTop: spacing.lg },
  sub: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted, marginTop: 4 },
  avatarWrap: { alignSelf: 'center', marginTop: spacing.xxl },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },
  form: { marginTop: spacing.xxxl },
  btn: { marginBottom: spacing.md },
});
