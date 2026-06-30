import { z } from 'zod';

const genderEnum = z.enum(['MALE', 'FEMALE', 'UNKNOWN']);
const statusEnum = z.enum(['ACTIVE', 'SOLD', 'INACTIVE', 'PENDING_REVIEW']);

export const createPetSchema = z.object({
  name: z.string().min(1).max(80),
  type: z.string().min(1).max(40),
  breed: z.string().max(80).optional(),
  age: z.string().max(40).optional(),
  gender: genderEnum.optional(),
  price: z.coerce.number().min(0).default(0),
  description: z.string().max(2000).optional(),
  healthStatus: z.string().max(500).optional(),
  vaccinated: z.coerce.boolean().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
});

export const updatePetSchema = createPetSchema.partial();

export const updatePetStatusSchema = z.object({
  status: statusEnum,
});

export const listPetsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().optional(),
  type: z.string().optional(),
  breed: z.string().optional(),
  gender: genderEnum.optional(),
  vaccinated: z.coerce.boolean().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  status: statusEnum.optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radiusKm: z.coerce.number().optional(),
  sort: z.enum(['newest', 'priceAsc', 'priceDesc']).default('newest'),
});

export type CreatePetInput = z.infer<typeof createPetSchema>;
export type UpdatePetInput = z.infer<typeof updatePetSchema>;
export type ListPetsQuery = z.infer<typeof listPetsQuerySchema>;
