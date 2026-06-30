/**
 * AddPetListingScreen
 * Reference: Screens/add-pet-listing.png
 * Step 1 of the sell flow — photo uploader, pet name, breed, price and
 * description, with a coral "Continue" action.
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
import { AppButton, AppInput, Screen, ScreenHeader } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useImagePicker } from '@/hooks/useImagePicker';
import { petService } from '@/services/petService';
import { uploadService } from '@/services/uploadService';
import { useLocationStore } from '@/store/locationStore';
import { usePetStore } from '@/store/petStore';
import type { ScreenProps } from '@/navigation/types';

export function AddPetListingScreen({ navigation }: ScreenProps<'AddPetListing'>) {
  const { images, pickFromGallery } = useImagePicker({ allowsMultipleSelection: true });
  const coords = useLocationStore((s) => s.coords);
  const city = useLocationStore((s) => s.city);
  const state = useLocationStore((s) => s.state);
  const fetchMyListings = usePetStore((s) => s.fetchMyListings);
  const [name, setName] = useState('Cooper');
  const [breed] = useState('Welsh Corgi');
  const [price, setPrice] = useState('1,200');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});

  const submit = async () => {
    const priceValue = Number(price.replace(/[^0-9.]/g, ''));
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Pet name is required';
    if (!price.trim() || !Number.isFinite(priceValue) || priceValue <= 0) next.price = 'Enter a valid price';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (images.length === 0) {
      Alert.alert('Add a photo', 'Please add at least one photo of your pet.');
      return;
    }

    setSaving(true);
    try {
      const pet = await petService.create({
        name: name.trim(),
        type: 'Dog',
        breed: breed.trim() || undefined,
        price: priceValue,
        description: description.trim() || undefined,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        city: city ?? undefined,
        state: state ?? undefined,
      });
      if (images.length) {
        await uploadService.uploadPetImages(pet.id, images);
      }
      await fetchMyListings();
      navigation.navigate('MyPetListings');
    } catch (err) {
      Alert.alert('Could not create listing', (err as { message?: string }).message ?? 'Please try again');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <StatusBar style="dark" />
      <ScreenHeader
        onBack={() => navigation.goBack()}
        right={<View style={{ width: 44 }} />}
      />
      <View style={styles.titleBlock}>
        <Text style={styles.step}>STEP 1 OF 3</Text>
        <Text style={styles.title}>Add Pet Details</Text>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Text style={styles.label}>Photos</Text>
          <View style={styles.photoRow}>
            {images.map((img) => (
              <Image key={img.uri} source={{ uri: img.uri }} style={styles.photo} />
            ))}
            <TouchableOpacity style={styles.addPhoto} activeOpacity={0.8} onPress={() => pickFromGallery()}>
              <Ionicons name="add" size={28} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <AppInput label="Pet Name" placeholder="Cooper" value={name} onChangeText={setName} error={errors.name} />

          <Text style={styles.label}>Breed</Text>
          <TouchableOpacity style={styles.dropdown} activeOpacity={0.8}>
            <Text style={styles.dropdownText}>{breed}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <AppInput
            label="Price"
            prefix="$"
            placeholder="1,200"
            keyboardType="number-pad"
            value={price}
            onChangeText={setPrice}
            error={errors.price}
            containerStyle={{ marginTop: spacing.lg }}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.textarea}
            multiline
            placeholder="Tell buyers about your pet's personality, training and health..."
            placeholderTextColor={colors.textFaint}
            value={description}
            onChangeText={setDescription}
          />
        </ScrollView>

        <AppButton
          label="Continue to Step 2"
          variant="coral"
          loading={saving}
          onPress={submit}
          style={styles.btn}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  titleBlock: { marginTop: spacing.sm, marginBottom: spacing.lg },
  step: { fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.primary, letterSpacing: 1 },
  title: { fontFamily: fonts.extrabold, fontSize: fontSize.title, color: colors.textDark, marginTop: 4 },
  scroll: { paddingBottom: spacing.lg },
  label: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textDark, marginBottom: spacing.sm },
  photoRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  photo: { width: 96, height: 96, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  addPhoto: {
    width: 96,
    height: 96,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    height: 56,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  dropdownText: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textDark },
  textarea: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 120,
    padding: spacing.lg,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.textDark,
    textAlignVertical: 'top',
  },
  btn: { marginBottom: spacing.md },
});
