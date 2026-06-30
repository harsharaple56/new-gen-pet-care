import { io, type Socket } from 'socket.io-client';
import { env } from '../config/env';
import type { ApiMessage, SendMessagePayload } from '../types/chat';

/**
 * Thin wrapper around socket.io-client. The same singleton socket is reused for
 * the whole session and authenticated with the JWT.
 */
let socket: Socket | null = null;

export const socketService = {
  connect(token: string): Socket {
    if (socket?.connected) return socket;
    socket = io(env.SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: true,
    });
    return socket;
  },

  get(): Socket | null {
    return socket;
  },

  joinChat(chatId: string): void {
    socket?.emit('join_chat_room', chatId);
  },

  sendMessage(
    payload: SendMessagePayload & { chatId: string },
    ack?: (res: { success: boolean; message?: ApiMessage; error?: string }) => void,
  ): void {
    socket?.emit('send_message', payload, ack);
  },

  onReceiveMessage(handler: (msg: ApiMessage) => void): void {
    socket?.on('receive_message', handler);
  },

  offReceiveMessage(handler: (msg: ApiMessage) => void): void {
    socket?.off('receive_message', handler);
  },

  startTyping(chatId: string): void {
    socket?.emit('typing_start', { chatId });
  },

  stopTyping(chatId: string): void {
    socket?.emit('typing_stop', { chatId });
  },

  onTyping(handler: (data: { chatId: string; userId: string }) => void): void {
    socket?.on('typing_start', handler);
  },

  offTyping(handler: (data: { chatId: string; userId: string }) => void): void {
    socket?.off('typing_start', handler);
  },

  markRead(messageId: string, chatId: string): void {
    socket?.emit('message_read', { messageId, chatId });
  },

  disconnect(): void {
    socket?.disconnect();
    socket = null;
  },
};
