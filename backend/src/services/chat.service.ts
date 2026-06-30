import { chatRepository } from '../repositories/chat.repository';
import { AppError } from '../utils/AppError';
import type { CreateChatInput, SendMessageInput } from '../validators/chat.validator';

export const chatService = {
  listForUser(userId: string) {
    return chatRepository.findForUser(userId);
  },

  async getOrCreate(senderId: string, input: CreateChatInput) {
    if (input.receiverId === senderId) {
      throw AppError.badRequest('You cannot start a chat with yourself');
    }
    const existing = await chatRepository.findExisting(
      senderId,
      input.receiverId,
      input.petId,
      input.shopId,
    );
    if (existing) return existing;

    return chatRepository.create({
      sender: { connect: { id: senderId } },
      receiver: { connect: { id: input.receiverId } },
      pet: input.petId ? { connect: { id: input.petId } } : undefined,
      shop: input.shopId ? { connect: { id: input.shopId } } : undefined,
      lastMessage: input.message ?? null,
    });
  },

  async messages(chatId: string, userId: string) {
    const chat = await this.assertParticipant(chatId, userId);
    const messages = await chatRepository.messages(chat.id);
    return messages;
  },

  async sendMessage(chatId: string, senderId: string, input: SendMessageInput) {
    await this.assertParticipant(chatId, senderId);
    const message = await chatRepository.createMessage({
      chat: { connect: { id: chatId } },
      sender: { connect: { id: senderId } },
      message: input.message ?? null,
      imageUrl: input.imageUrl ?? null,
      messageType: input.messageType,
    });
    await chatRepository.touchLastMessage(chatId, input.message ?? '📷 Photo');
    return message;
  },

  async markRead(messageId: string) {
    return chatRepository.markRead(messageId);
  },

  async assertParticipant(chatId: string, userId: string) {
    const chat = await chatRepository.findById(chatId);
    if (!chat) throw AppError.notFound('Chat not found');
    if (chat.senderId !== userId && chat.receiverId !== userId) {
      throw AppError.forbidden('You are not part of this conversation');
    }
    return chat;
  },
};
