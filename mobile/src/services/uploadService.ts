import { api, unwrap } from './api';
import type { ApiUser } from '../types/user';
import type { ApiPet } from '../types/pet';
import type { ApiShop } from '../types/shop';

/** A picked image asset (shape compatible with expo-image-picker). */
export interface PickedImage {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

function appendImage(form: FormData, field: string, image: PickedImage): void {
  const name = image.fileName ?? image.uri.split('/').pop() ?? `upload-${Date.now()}.jpg`;
  const type = image.mimeType ?? 'image/jpeg';
  // React Native FormData expects this { uri, name, type } shape.
  form.append(field, { uri: image.uri, name, type } as unknown as Blob);
}

/** Builds multipart form data for a single or multiple images. */
export const uploadService = {
  buildSingle(image: PickedImage, field = 'image'): FormData {
    const form = new FormData();
    appendImage(form, field, image);
    return form;
  },

  buildMany(images: PickedImage[], field = 'images'): FormData {
    const form = new FormData();
    images.forEach((img) => appendImage(form, field, img));
    return form;
  },

  uploadAvatar(image: PickedImage): Promise<ApiUser> {
    return unwrap<ApiUser>(
      api.patch('/users/avatar', uploadService.buildSingle(image), {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },

  uploadPetImages(petId: string, images: PickedImage[]): Promise<ApiPet> {
    return unwrap<ApiPet>(
      api.post(`/pets/${petId}/images`, uploadService.buildMany(images), {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },

  uploadShopImages(shopId: string, images: PickedImage[]): Promise<ApiShop> {
    return unwrap<ApiShop>(
      api.post(`/shops/${shopId}/images`, uploadService.buildMany(images), {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },
};
