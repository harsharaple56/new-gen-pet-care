import { z } from 'zod';

export const createChatSchema = z.object({
  receiverId: z.string().min(1),
  petId: z.string().optional(),
  shopId: z.string().optional(),
  message: z.string().max(2000).optional(),
});

export const sendMessageSchema = z.object({
  message: z.string().max(2000).optional(),
  imageUrl: z.string().url().optional(),
  messageType: z.enum(['TEXT', 'IMAGE']).default('TEXT'),
}).refine((v) => !!v.message || !!v.imageUrl, {
  message: 'A message or image is required',
});

export type CreateChatInput = z.infer<typeof createChatSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
