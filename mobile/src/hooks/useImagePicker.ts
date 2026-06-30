import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { PickedImage } from '../services/uploadService';

interface UseImagePickerOptions {
  allowsMultipleSelection?: boolean;
  quality?: number;
}

/**
 * Wraps expo-image-picker with permission handling and returns picked assets in
 * the { uri, fileName, mimeType } shape expected by uploadService.
 */
export function useImagePicker(options: UseImagePickerOptions = {}) {
  const { allowsMultipleSelection = false, quality = 0.7 } = options;
  const [images, setImages] = useState<PickedImage[]>([]);

  const mapAssets = (assets: ImagePicker.ImagePickerAsset[]): PickedImage[] =>
    assets.map((a) => ({ uri: a.uri, fileName: a.fileName, mimeType: a.mimeType }));

  const pickFromGallery = useCallback(async (): Promise<PickedImage[]> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow photo library access to add images.');
      return [];
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection,
      quality,
      allowsEditing: !allowsMultipleSelection,
    });
    if (result.canceled) return [];
    const picked = mapAssets(result.assets);
    setImages((prev) => (allowsMultipleSelection ? [...prev, ...picked] : picked));
    return picked;
  }, [allowsMultipleSelection, quality]);

  const takePhoto = useCallback(async (): Promise<PickedImage[]> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow camera access to take a photo.');
      return [];
    }
    const result = await ImagePicker.launchCameraAsync({ quality, allowsEditing: true });
    if (result.canceled) return [];
    const picked = mapAssets(result.assets);
    setImages((prev) => (allowsMultipleSelection ? [...prev, ...picked] : picked));
    return picked;
  }, [allowsMultipleSelection, quality]);

  const removeImage = useCallback((uri: string) => {
    setImages((prev) => prev.filter((img) => img.uri !== uri));
  }, []);

  const clear = useCallback(() => setImages([]), []);

  return { images, pickFromGallery, takePhoto, removeImage, clear };
}
