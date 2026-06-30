import { prisma } from '../config/prisma';
import type { CreateReportInput } from '../validators/misc.validator';

export const reportService = {
  create(userId: string, input: CreateReportInput) {
    return prisma.report.create({
      data: {
        reportedById: userId,
        targetUserId: input.targetUserId ?? null,
        petId: input.petId ?? null,
        shopId: input.shopId ?? null,
        reason: input.reason,
        description: input.description ?? null,
      },
    });
  },

  myReports(userId: string) {
    return prisma.report.findMany({
      where: { reportedById: userId },
      orderBy: { createdAt: 'desc' },
    });
  },
};
