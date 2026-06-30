import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { publicUserSelect } from './selectors';

const shopInclude = {
  images: { orderBy: { sortOrder: 'asc' } },
  services: { orderBy: { createdAt: 'asc' } },
  owner: { select: publicUserSelect },
} satisfies Prisma.ShopInclude;

export const shopRepository = {
  findMany(where: Prisma.ShopWhereInput, orderBy: Prisma.ShopOrderByWithRelationInput, skip: number, take: number) {
    return prisma.shop.findMany({ where, orderBy, skip, take, include: shopInclude });
  },

  count(where: Prisma.ShopWhereInput) {
    return prisma.shop.count({ where });
  },

  findById(id: string) {
    return prisma.shop.findUnique({ where: { id }, include: shopInclude });
  },

  findByOwner(ownerId: string) {
    return prisma.shop.findFirst({ where: { ownerId }, include: shopInclude });
  },

  create(data: Prisma.ShopCreateInput) {
    return prisma.shop.create({ data, include: shopInclude });
  },

  update(id: string, data: Prisma.ShopUpdateInput) {
    return prisma.shop.update({ where: { id }, data, include: shopInclude });
  },

  delete(id: string) {
    return prisma.shop.delete({ where: { id } });
  },

  addImages(shopId: string, urls: string[], startOrder: number) {
    return prisma.shopImage.createMany({
      data: urls.map((imageUrl, i) => ({ shopId, imageUrl, sortOrder: startOrder + i })),
    });
  },
};

export { shopInclude };
