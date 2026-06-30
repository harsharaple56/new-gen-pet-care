/**
 * RegisterShopScreen
 * Reference: Screens/register-shop.png
 * Step 2 of shop onboarding — banner + logo upload, shop identity fields and a
 * "Save & Continue" action.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppButton, AppInput, Screen } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useImagePicker } from '@/hooks/useImagePicker';
import { shopService } from '@/services/shopService';
import { useLocationStore } from '@/store/locationStore';
import { useShopStore } from '@/store/shopStore';
import type { ScreenProps } from '@/navigation/types';

export function RegisterShopScreen({ navigation }: ScreenProps<'RegisterShop'>) {
  const banner = useImagePicker();
  const logo = useImagePicker();
  const coords = useLocationStore((s) => s.coords);
  const fetchMyShop = useShopStore((s) => s.fetchMyShop);
  const [shopName, setShopName] = useState('PetZone Soho');
  const [city, setCity] = useState('New York, Manhattan');
  const [phone, setPhone] = useState('');
  const [about, setAbout] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ shopName?: string; city?: string; phone?: string }>({});

  const bannerImg = banner.images[0];
  const logoImg = logo.images[0];

  const save = async () => {
    const next: typeof errors = {};
    if (!shopName.trim()) next.shopName = 'Shop name is required';
    if (!city.trim()) next.city = 'City / area is required';
    if (phone.trim() && !/^[+\d][\d\s()-]{6,}$/.test(phone.trim())) next.phone = 'Enter a valid phone number';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const shop = await shopService.create({
        shopName: shopName.trim(),
        city: city.trim() || undefined,
        phone: phone.trim() || undefined,
        description: about.trim() || undefined,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
      });
      const images = [logoImg, bannerImg].filter(Boolean);
      if (images.length) {
        const form = new FormData();
        images.forEach((img) => {
          const name = img!.fileName ?? img!.uri.split('/').pop() ?? `shop-${Date.now()}.jpg`;
          form.append('images', { uri: img!.uri, name, type: img!.mimeType ?? 'image/jpeg' } as unknown as Blob);
        });
        await shopService.uploadImages(shop.id, form);
      }
      await fetchMyShop();
      navigation.navigate('ShopDashboard');
    } catch (err) {
      Alert.alert('Could not save shop', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <StatusBar style="dark" />
      <View style={styles.topRow}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.textDark} />
        </TouchableOpacity>
        <View style={styles.stepChip}>
          <Text style={styles.stepChipText}>STEP 2/3</Text>
        </View>
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>
      </View>

      <Text style={styles.title}>Shop Identity</Text>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <TouchableOpacity style={styles.banner} activeOpacity={0.8} onPress={() => banner.pickFromGallery()}>
            {bannerImg ? (
              <Image source={{ uri: bannerImg.uri }} style={styles.bannerImage} />
            ) : (
              <>
                <View style={styles.bannerIcon}>
                  <Ionicons name="camera-outline" size={26} color={colors.primary} />
                </View>
                <Text style={styles.bannerTitle}>Tap to upload banner image</Text>
                <Text style={styles.bannerSub}>JPG/PNG • 1440×480 recommended</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.logoRow}>
            <TouchableOpacity style={styles.logoUpload} activeOpacity={0.8} onPress={() => logo.pickFromGallery()}>
              {logoImg ? (
                <Image source={{ uri: logoImg.uri }} style={styles.logoImage} />
              ) : (
                <Ionicons name="add" size={26} color={colors.primary} />
              )}
              <View style={styles.logoBadge}>
                <Ionicons name="camera" size={12} color={colors.white} />
              </View>
            </TouchableOpacity>
            <View style={styles.logoText}>
              <Text style={styles.logoTitle}>Shop Logo</Text>
              <Text style={styles.logoSub}>Circular icon for maps & lists</Text>
            </View>
          </View>

          <AppInput label="Shop Name" placeholder="PetZone Soho" value={shopName} onChangeText={setShopName} error={errors.shopName} />
          <AppInput label="City / Area" icon="location-outline" placeholder="New York, Manhattan" value={city} onChangeText={setCity} error={errors.city} />
          <AppInput
            label="Business Phone"
            icon="call-outline"
            placeholder="+1 (555) 000-0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            error={errors.phone}
          />

          <Text style={styles.label}>About Shop</Text>
          <TextInput
            style={styles.textarea}
            multiline
            placeholder="Describe your services, specialities and what makes your shop great..."
            placeholderTextColor={colors.textFaint}
            value={about}
            onChangeText={setAbout}
          />
        </ScrollView>

        <AppButton
          label="Save & Continue"
          loading={saving}
          onPress={save}
          style={styles.btn}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.sm },
  back: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepChip: { backgroundColor: colors.primarySoft, paddingHorizontal: spacing.lg, height: 32, borderRadius: radius.pill, justifyContent: 'center' },
  stepChipText: { fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.primary, letterSpacing: 0.5 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primaryLight },
  dotActive: { width: 20, backgroundColor: colors.primary },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark, marginTop: spacing.xl },
  scroll: { paddingTop: spacing.xl, paddingBottom: spacing.lg },
  banner: {
    height: 150,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primaryLight,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bannerImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bannerIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  bannerTitle: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
  bannerSub: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textMuted, marginTop: 4 },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.xl },
  logoUpload: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: { width: '100%', height: '100%', borderRadius: radius.pill },
  logoBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  logoText: { marginLeft: spacing.lg },
  logoTitle: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  logoSub: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  label: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textDark, marginBottom: spacing.sm },
  textarea: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 110,
    padding: spacing.lg,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.textDark,
    textAlignVertical: 'top',
  },
  btn: { marginBottom: spacing.md },
});
