import { create } from 'zustand';
import { chatService } from '../services/chatService';
import type { ApiChat, ApiMessage } from '../types/chat';

interface ChatState {
  chats: ApiChat[];
  messages: ApiMessage[];
  activeChatId: string | null;
  loading: boolean;
  error: string | null;

  fetchChats: () => Promise<void>;
  fetchMessages: (chatId: string) => Promise<void>;
  appendMessage: (message: ApiMessage) => void;
  setActiveChat: (chatId: string | null) => void;
  reset: () => void;
}

const initialState = {
  chats: [] as ApiChat[],
  messages: [] as ApiMessage[],
  activeChatId: null as string | null,
  loading: false,
  error: null as string | null,
};

export const useChatStore = create<ChatState>((set, get) => ({
  ...initialState,

  fetchChats: async () => {
    set({ loading: true, error: null });
    try {
      const chats = await chatService.list();
      set({ chats, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load chats' });
    }
  },

  fetchMessages: async (chatId) => {
    set({ loading: true, error: null, activeChatId: chatId });
    try {
      const messages = await chatService.messages(chatId);
      set({ messages, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as { message?: string }).message ?? 'Failed to load messages' });
    }
  },

  appendMessage: (message) => {
    // Avoid duplicates when the socket echoes our own message.
    if (get().messages.some((m) => m.id === message.id)) return;
    if (message.chatId !== get().activeChatId) return;
    set({ messages: [...get().messages, message] });
  },

  setActiveChat: (chatId) => set({ activeChatId: chatId }),

  reset: () => set(initialState),
}));
