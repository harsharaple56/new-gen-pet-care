import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { publicUserSelect } from '../repositories/selectors';

export const sellerService = {
  /** Returns a seller's public profile, trust profile and recent reviews. */
  async getTrustProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { ...publicUserSelect, trustProfile: true },
    });
    if (!user) throw AppError.notFound('Seller not found');

    const [listings, reviews] = await Promise.all([
      prisma.pet.count({ where: { ownerId: userId } }),
      prisma.review.findMany({
        where: { pet: { ownerId: userId } },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { user: { select: publicUserSelect } },
      }),
    ]);

    return { ...user, totalListings: listings, reviews };
  },
};
