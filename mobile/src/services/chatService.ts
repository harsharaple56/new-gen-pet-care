import { api, unwrap } from './api';
import type {
  ApiChat,
  ApiMessage,
  CreateChatPayload,
  SendMessagePayload,
} from '../types/chat';

export const chatService = {
  list(): Promise<ApiChat[]> {
    return unwrap<ApiChat[]>(api.get('/chats'));
  },

  create(payload: CreateChatPayload): Promise<ApiChat> {
    return unwrap<ApiChat>(api.post('/chats', payload));
  },

  messages(chatId: string): Promise<ApiMessage[]> {
    return unwrap<ApiMessage[]>(api.get(`/chats/${chatId}/messages`));
  },

  sendMessage(chatId: string, payload: SendMessagePayload): Promise<ApiMessage> {
    return unwrap<ApiMessage>(api.post(`/chats/${chatId}/messages`, payload));
  },

  markRead(messageId: string): Promise<ApiMessage> {
    return unwrap<ApiMessage>(api.patch(`/messages/${messageId}/read`));
  },
};
