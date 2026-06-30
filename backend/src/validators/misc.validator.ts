import { z } from 'zod';

export const createReviewSchema = z
  .object({
    shopId: z.string().optional(),
    petId: z.string().optional(),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().max(1000).optional(),
  })
  .refine((v) => !!v.shopId || !!v.petId, {
    message: 'shopId or petId is required',
  });

export const createReportSchema = z
  .object({
    targetUserId: z.string().optional(),
    petId: z.string().optional(),
    shopId: z.string().optional(),
    reason: z.string().min(2).max(120),
    description: z.string().max(1000).optional(),
  })
  .refine((v) => !!v.targetUserId || !!v.petId || !!v.shopId, {
    message: 'A target (user, pet or shop) is required',
  });

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
