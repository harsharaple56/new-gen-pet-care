import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const notificationService = {
  list(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  create(userId: string, title: string, body?: string, type = 'GENERAL') {
    return prisma.notification.create({ data: { userId, title, body, type } });
  },

  async markRead(userId: string, id: string) {
    const notif = await prisma.notification.findUnique({ where: { id } });
    if (!notif || notif.userId !== userId) throw AppError.notFound('Notification not found');
    return prisma.notification.update({ where: { id }, data: { isRead: true } });
  },

  async markAllRead(userId: string) {
    await prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
    return { success: true };
  },
};
