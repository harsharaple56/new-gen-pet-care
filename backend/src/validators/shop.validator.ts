import { z } from 'zod';

export const createShopSchema = z.object({
  shopName: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  openingTime: z.string().max(20).optional(),
  closingTime: z.string().max(20).optional(),
});

export const updateShopSchema = createShopSchema.partial();

export const createServiceSchema = z.object({
  serviceName: z.string().min(1).max(120),
  price: z.coerce.number().min(0).default(0),
  description: z.string().max(500).optional(),
});

export const updateServiceSchema = createServiceSchema.partial();

export const listShopsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().optional(),
  service: z.string().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  verifiedOnly: z.coerce.boolean().optional(),
  city: z.string().optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radiusKm: z.coerce.number().optional(),
});

export type CreateShopInput = z.infer<typeof createShopSchema>;
export type UpdateShopInput = z.infer<typeof updateShopSchema>;
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type ListShopsQuery = z.infer<typeof listShopsQuerySchema>;
