import { z } from 'zod';

export const toggleFavoriteSchema = z
  .object({
    type: z.enum(['PET', 'SHOP']),
    petId: z.string().optional(),
    shopId: z.string().optional(),
  })
  .refine((v) => (v.type === 'PET' ? !!v.petId : !!v.shopId), {
    message: 'petId is required for PET and shopId for SHOP',
  });

export type ToggleFavoriteInput = z.infer<typeof toggleFavoriteSchema>;
