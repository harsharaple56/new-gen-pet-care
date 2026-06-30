import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import type { ToggleFavoriteInput } from '../validators/favorite.validator';
import { petInclude } from '../repositories/pet.repository';
import { shopInclude } from '../repositories/shop.repository';

export const favoriteService = {
  async list(userId: string) {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        pet: { include: petInclude },
        shop: { include: shopInclude },
      },
    });
    return favorites;
  },

  async toggle(userId: string, input: ToggleFavoriteInput) {
    const where =
      input.type === 'PET'
        ? { userId_petId: { userId, petId: input.petId as string } }
        : { userId_shopId: { userId, shopId: input.shopId as string } };

    const existing = await prisma.favorite.findUnique({ where });
    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return { favorited: false, type: input.type };
    }

    await prisma.favorite.create({
      data: {
        userId,
        type: input.type,
        petId: input.type === 'PET' ? input.petId : null,
        shopId: input.type === 'SHOP' ? input.shopId : null,
      },
    });
    return { favorited: true, type: input.type };
  },

  async remove(userId: string, id: string) {
    const fav = await prisma.favorite.findUnique({ where: { id } });
    if (!fav) throw AppError.notFound('Favorite not found');
    if (fav.userId !== userId) throw AppError.forbidden();
    await prisma.favorite.delete({ where: { id } });
    return { id };
  },

  async add(userId: string, input: ToggleFavoriteInput) {
    return prisma.favorite.create({
      data: {
        userId,
        type: input.type,
        petId: input.type === 'PET' ? input.petId : null,
        shopId: input.type === 'SHOP' ? input.shopId : null,
      },
    });
  },
};
