import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { publicUserSelect } from './selectors';

const petInclude = {
  images: { orderBy: { sortOrder: 'asc' } },
  owner: { select: publicUserSelect },
} satisfies Prisma.PetInclude;

export const petRepository = {
  findMany(where: Prisma.PetWhereInput, orderBy: Prisma.PetOrderByWithRelationInput, skip: number, take: number) {
    return prisma.pet.findMany({ where, orderBy, skip, take, include: petInclude });
  },

  count(where: Prisma.PetWhereInput) {
    return prisma.pet.count({ where });
  },

  findById(id: string) {
    return prisma.pet.findUnique({ where: { id }, include: petInclude });
  },

  create(data: Prisma.PetCreateInput) {
    return prisma.pet.create({ data, include: petInclude });
  },

  update(id: string, data: Prisma.PetUpdateInput) {
    return prisma.pet.update({ where: { id }, data, include: petInclude });
  },

  delete(id: string) {
    return prisma.pet.delete({ where: { id } });
  },

  incrementViews(id: string) {
    return prisma.pet.update({ where: { id }, data: { views: { increment: 1 } } });
  },

  addImages(petId: string, urls: string[], startOrder: number) {
    return prisma.petImage.createMany({
      data: urls.map((imageUrl, i) => ({ petId, imageUrl, sortOrder: startOrder + i })),
    });
  },
};

export { petInclude };
