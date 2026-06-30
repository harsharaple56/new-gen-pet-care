/**
 * ImageUploader — reusable image-picker surface. It wires expo-image-picker
 * logic behind a tappable tile + preview grid. Screens that already have a photo
 * grid in their Figma design can instead call useImagePicker directly; this
 * component is provided for the generic case (e.g. shop logo, extra photos).
 */
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { useImagePicker } from '@/hooks/useImagePicker';
import type { PickedImage } from '@/services/uploadService';

interface ImageUploaderProps {
  multiple?: boolean;
  label?: string;
  onChange?: (images: PickedImage[]) => void;
}

export function ImageUploader({ multiple = false, label = 'Add Photo', onChange }: ImageUploaderProps) {
  const { images, pickFromGallery, removeImage } = useImagePicker({ allowsMultipleSelection: multiple });

  const handlePick = async () => {
    const picked = await pickFromGallery();
    if (picked.length) onChange?.(multiple ? [...images, ...picked] : picked);
  };

  const handleRemove = (uri: string) => {
    removeImage(uri);
    onChange?.(images.filter((i) => i.uri !== uri));
  };

  return (
    <View style={styles.row}>
      {images.map((img) => (
        <View key={img.uri} style={styles.tile}>
          <Image source={{ uri: img.uri }} style={styles.image} />
          <Pressable style={styles.remove} onPress={() => handleRemove(img.uri)} hitSlop={8}>
            <Ionicons name="close" size={14} color={colors.white} />
          </Pressable>
        </View>
      ))}
      {(multiple || images.length === 0) && (
        <Pressable style={styles.addTile} onPress={handlePick}>
          <Ionicons name="camera-outline" size={22} color={colors.primary} />
          <Text style={styles.addLabel}>{label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const TILE = 96;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { width: TILE, height: TILE, borderRadius: radius.md, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryLight,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  addLabel: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.primary },
});
