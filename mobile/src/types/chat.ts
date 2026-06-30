import type { ApiUser } from './user';
import type { ApiPet } from './pet';
import type { ApiShop } from './shop';

export type ApiMessageType = 'TEXT' | 'IMAGE';

export interface ApiMessage {
  id: string;
  chatId: string;
  senderId: string;
  message: string | null;
  imageUrl: string | null;
  messageType: ApiMessageType;
  isRead: boolean;
  createdAt: string;
}

export interface ApiChat {
  id: string;
  senderId: string;
  receiverId: string;
  petId: string | null;
  shopId: string | null;
  lastMessage: string | null;
  createdAt: string;
  updatedAt: string;
  sender: ApiUser;
  receiver: ApiUser;
  pet?: ApiPet | null;
  shop?: ApiShop | null;
}

export interface CreateChatPayload {
  receiverId: string;
  petId?: string;
  shopId?: string;
  message?: string;
}

export interface SendMessagePayload {
  message?: string;
  imageUrl?: string;
  messageType?: ApiMessageType;
}
