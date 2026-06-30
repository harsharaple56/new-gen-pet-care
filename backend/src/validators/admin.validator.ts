import { z } from 'zod';

/** Shared pagination + search query for list endpoints. */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

// ───────────────────────── Auth ─────────────────────────
export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;

// ───────────────────────── Users ─────────────────────────
export const listUsersQuerySchema = paginationQuerySchema.extend({
  role: z.enum(['USER', 'SHOP_OWNER', 'ADMIN']).optional(),
  verified: z.enum(['true', 'false']).optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
});
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

export const updateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  bio: z.string().max(500).optional(),
  isPhoneVerified: z.boolean().optional(),
  isEmailVerified: z.boolean().optional(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const updateUserRoleSchema = z.object({
  role: z.enum(['USER', 'SHOP_OWNER', 'ADMIN']),
});
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

// ───────────────────────── Pets ─────────────────────────
export const listPetsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['ACTIVE', 'SOLD', 'INACTIVE', 'PENDING_REVIEW', 'REJECTED']).optional(),
  gender: z.enum(['MALE', 'FEMALE', 'UNKNOWN']).optional(),
  vaccinated: z.enum(['true', 'false']).optional(),
  ownerId: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});
export type ListPetsQuery = z.infer<typeof listPetsQuerySchema>;

export const updatePetStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SOLD', 'INACTIVE', 'PENDING_REVIEW', 'REJECTED']),
});
export type UpdatePetStatusInput = z.infer<typeof updatePetStatusSchema>;

export const updatePetSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.string().min(1).optional(),
  breed: z.string().optional(),
  price: z.number().min(0).optional(),
  description: z.string().optional(),
});
export type UpdatePetInput = z.infer<typeof updatePetSchema>;

// ───────────────────────── Shops ─────────────────────────
export const listShopsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING_REVIEW', 'REJECTED']).optional(),
  verified: z.enum(['true', 'false']).optional(),
});
export type ListShopsQuery = z.infer<typeof listShopsQuerySchema>;

export const updateShopStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING_REVIEW', 'REJECTED']),
});
export type UpdateShopStatusInput = z.infer<typeof updateShopStatusSchema>;

export const verifyShopSchema = z.object({
  isVerified: z.boolean(),
});
export type VerifyShopInput = z.infer<typeof verifyShopSchema>;

export const updateShopSchema = z.object({
  shopName: z.string().min(1).optional(),
  description: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});
export type UpdateShopInput = z.infer<typeof updateShopSchema>;

// ───────────────────────── Reports ─────────────────────────
export const listReportsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['OPEN', 'REVIEWED', 'RESOLVED']).optional(),
  reason: z.string().optional(),
  entity: z.enum(['user', 'pet', 'shop']).optional(),
});
export type ListReportsQuery = z.infer<typeof listReportsQuerySchema>;

export const updateReportStatusSchema = z.object({
  status: z.enum(['OPEN', 'REVIEWED', 'RESOLVED']),
});
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;

export const updateReportNoteSchema = z.object({
  adminNote: z.string().max(2000),
});
export type UpdateReportNoteInput = z.infer<typeof updateReportNoteSchema>;

// ───────────────────────── Reviews ─────────────────────────
export const listReviewsQuerySchema = paginationQuerySchema.extend({
  minRating: z.coerce.number().int().min(1).max(5).optional(),
});
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;

// ───────────────────────── Notifications ─────────────────────────
export const listNotificationsQuerySchema = paginationQuerySchema;
export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;

export const createNotificationSchema = z
  .object({
    title: z.string().min(1),
    body: z.string().optional(),
    type: z.string().default('GENERAL'),
    targetType: z.enum(['ALL', 'ROLE', 'USER']),
    targetRole: z.enum(['USER', 'SHOP_OWNER', 'ADMIN']).optional(),
    targetUserId: z.string().optional(),
  })
  .refine((d) => d.targetType !== 'ROLE' || !!d.targetRole, {
    message: 'targetRole is required when targetType is ROLE',
    path: ['targetRole'],
  })
  .refine((d) => d.targetType !== 'USER' || !!d.targetUserId, {
    message: 'targetUserId is required when targetType is USER',
    path: ['targetUserId'],
  });
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;

// ───────────────────────── Settings ─────────────────────────
export const updateSettingSchema = z.object({
  value: z.string(),
  type: z.string().optional(),
});
export type UpdateSettingInput = z.infer<typeof updateSettingSchema>;
