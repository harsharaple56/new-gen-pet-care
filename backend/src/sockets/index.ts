import type { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import { chatService } from '../services/chat.service';
import type { JwtPayload } from '../types';

interface AuthedSocket extends Socket {
  user?: JwtPayload;
}

interface SendMessagePayload {
  chatId: string;
  message?: string;
  imageUrl?: string;
  messageType?: 'TEXT' | 'IMAGE';
}

interface TypingPayload {
  chatId: string;
}

interface ReadPayload {
  messageId: string;
  chatId: string;
}

/** Personal room name for direct user notifications. */
const userRoom = (userId: string) => `user:${userId}`;
/** Chat room name shared by both participants. */
const chatRoom = (chatId: string) => `chat:${chatId}`;

export function initSocket(io: Server): void {
  // Authenticate every socket connection with the JWT from the handshake.
  io.use((socket: AuthedSocket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ??
      (socket.handshake.headers.authorization?.replace('Bearer ', '') as string | undefined);
    if (!token) return next(new Error('Authentication required'));
    try {
      socket.user = verifyToken(token);
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthedSocket) => {
    const user = socket.user;
    if (!user) {
      socket.disconnect();
      return;
    }

    // Each user automatically joins their personal room.
    socket.join(userRoom(user.userId));

    socket.on('join_user_room', () => {
      socket.join(userRoom(user.userId));
    });

    socket.on('join_chat_room', (chatId: string) => {
      socket.join(chatRoom(chatId));
    });

    socket.on('send_message', async (payload: SendMessagePayload, ack?: (res: unknown) => void) => {
      try {
        const saved = await chatService.sendMessage(payload.chatId, user.userId, {
          message: payload.message,
          imageUrl: payload.imageUrl,
          messageType: payload.messageType ?? 'TEXT',
        });
        // Broadcast to everyone in the chat room (including sender for echo).
        io.to(chatRoom(payload.chatId)).emit('receive_message', saved);
        ack?.({ success: true, message: saved });
      } catch (err) {
        ack?.({ success: false, error: (err as Error).message });
      }
    });

    socket.on('typing_start', (payload: TypingPayload) => {
      socket.to(chatRoom(payload.chatId)).emit('typing_start', { chatId: payload.chatId, userId: user.userId });
    });

    socket.on('typing_stop', (payload: TypingPayload) => {
      socket.to(chatRoom(payload.chatId)).emit('typing_stop', { chatId: payload.chatId, userId: user.userId });
    });

    socket.on('message_read', async (payload: ReadPayload) => {
      try {
        await chatService.markRead(payload.messageId);
        io.to(chatRoom(payload.chatId)).emit('message_read', payload);
      } catch {
        /* ignore read failures */
      }
    });

    socket.on('disconnect', () => {
      socket.leave(userRoom(user.userId));
    });
  });
}
