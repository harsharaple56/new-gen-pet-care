import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { publicUserSelect } from './selectors';

const chatInclude = {
  sender: { select: publicUserSelect },
  receiver: { select: publicUserSelect },
  pet: { include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } } },
  shop: { include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } } },
} satisfies Prisma.ChatInclude;

export const chatRepository = {
  findForUser(userId: string) {
    return prisma.chat.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      orderBy: { updatedAt: 'desc' },
      include: chatInclude,
    });
  },

  findExisting(senderId: string, receiverId: string, petId?: string, shopId?: string) {
    return prisma.chat.findFirst({
      where: {
        petId: petId ?? null,
        shopId: shopId ?? null,
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      },
      include: chatInclude,
    });
  },

  findById(id: string) {
    return prisma.chat.findUnique({ where: { id }, include: chatInclude });
  },

  create(data: Prisma.ChatCreateInput) {
    return prisma.chat.create({ data, include: chatInclude });
  },

  touchLastMessage(id: string, lastMessage: string) {
    return prisma.chat.update({ where: { id }, data: { lastMessage } });
  },

  messages(chatId: string) {
    return prisma.message.findMany({ where: { chatId }, orderBy: { createdAt: 'asc' } });
  },

  createMessage(data: Prisma.MessageCreateInput) {
    return prisma.message.create({ data });
  },

  markRead(messageId: string) {
    return prisma.message.update({ where: { id: messageId }, data: { isRead: true } });
  },
};

export { chatInclude };
