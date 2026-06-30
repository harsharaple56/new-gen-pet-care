import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { publicUserSelect } from './selectors';

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findByIdPublic(id: string) {
    return prisma.user.findUnique({ where: { id }, select: publicUserSelect });
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data, select: publicUserSelect });
  },

  update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({ where: { id }, data, select: publicUserSelect });
  },
};
