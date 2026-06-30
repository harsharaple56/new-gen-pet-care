import { Prisma } from '@prisma/client';

/** Reusable Prisma select that guarantees passwordHash is never returned. */
export const publicUserSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  avatarUrl: true,
  role: true,
  isPhoneVerified: true,
  isEmailVerified: true,
  latitude: true,
  longitude: true,
  city: true,
  state: true,
  bio: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;
