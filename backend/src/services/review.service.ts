import { prisma } from '../config/prisma';
import { publicUserSelect } from '../repositories/selectors';
import type { CreateReviewInput } from '../validators/misc.validator';

export const reviewService = {
  async list(params: { shopId?: string; petId?: string }) {
    return prisma.review.findMany({
      where: { shopId: params.shopId, petId: params.petId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: publicUserSelect } },
    });
  },

  async create(userId: string, input: CreateReviewInput) {
    const review = await prisma.review.create({
      data: {
        userId,
        shopId: input.shopId ?? null,
        petId: input.petId ?? null,
        rating: input.rating,
        comment: input.comment ?? null,
      },
      include: { user: { select: publicUserSelect } },
    });

    // Recompute the shop aggregate rating when reviewing a shop.
    if (input.shopId) {
      const agg = await prisma.review.aggregate({
        where: { shopId: input.shopId },
        _avg: { rating: true },
        _count: { rating: true },
      });
      await prisma.shop.update({
        where: { id: input.shopId },
        data: {
          rating: Number((agg._avg.rating ?? 0).toFixed(2)),
          totalReviews: agg._count.rating,
        },
      });
    }
    return review;
  },
};
