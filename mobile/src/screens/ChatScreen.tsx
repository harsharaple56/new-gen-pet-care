/**
 * ChatScreen
 * Reference: Screens/chat-screen.png
 * Conversation header with call/video actions, message bubbles (incoming,
 * outgoing and a listing card), a quick "Make an Offer" action and an input bar.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { chats as mockChats } from '@/data/mock';
import { chatService } from '@/services/chatService';
import { socketService } from '@/services/socketService';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import type { ApiMessage } from '@/types/chat';
import type { ScreenProps } from '@/navigation/types';

export function ChatScreen({ navigation, route }: ScreenProps<'Chat'>) {
  const chatId = route.params.chatId;
  const me = useAuthStore((s) => s.user?.id) ?? '';
  const messages = useChatStore((s) => s.messages);
  const apiChats = useChatStore((s) => s.chats);
  const fetchChats = useChatStore((s) => s.fetchChats);
  const fetchMessages = useChatStore((s) => s.fetchMessages);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const [draft, setDraft] = useState('');

  const mockChat = mockChats[0];
  const apiChat = apiChats.find((c) => c.id === chatId);
  const other = apiChat ? (apiChat.sender.id === me ? apiChat.receiver : apiChat.sender) : null;
  const chat = {
    participant: {
      avatar: other?.avatarUrl ?? mockChat.participant.avatar,
      name: other?.fullName ?? mockChat.participant.name,
      online: false,
    },
  };

  useEffect(() => {
    void fetchChats();
    void fetchMessages(chatId);
    socketService.joinChat(chatId);
    const handler = (msg: ApiMessage) => appendMessage(msg);
    socketService.onReceiveMessage(handler);
    return () => {
      socketService.offReceiveMessage(handler);
    };
  }, [chatId, fetchChats, fetchMessages, appendMessage]);

  const send = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    try {
      if (socketService.get()?.connected) {
        socketService.sendMessage({ chatId, message: text, messageType: 'TEXT' }, (res) => {
          if (res.success && res.message) appendMessage(res.message);
        });
      } else {
        const saved = await chatService.sendMessage(chatId, { message: text, messageType: 'TEXT' });
        appendMessage(saved);
      }
    } catch {
      /* keep the UI responsive; message send failures are non-fatal here */
    }
  };

  const renderMessage = (msg: ApiMessage) => {
    const mine = msg.senderId === me;

    if (msg.messageType === 'IMAGE' && msg.imageUrl) {
      return (
        <View key={msg.id} style={[styles.msgRow, mine ? styles.rowRight : styles.rowLeft]}>
          {!mine ? <Avatar uri={chat.participant.avatar} size={36} /> : null}
          <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
            <Image source={{ uri: msg.imageUrl }} style={styles.listingImage} />
          </View>
        </View>
      );
    }

    return (
      <View key={msg.id} style={[styles.msgRow, mine ? styles.rowRight : styles.rowLeft]}>
        {!mine ? <Avatar uri={chat.participant.avatar} size={36} /> : null}
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <Text style={[styles.bubbleText, mine ? styles.textMine : styles.textTheirs]}>
            {msg.message}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={[styles.header, shadow.soft]}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <Avatar uri={chat.participant.avatar} size={44} online={chat.participant.online} />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{chat.participant.name}</Text>
          <Text style={styles.headerStatus}>
            {chat.participant.online ? 'Online' : 'Offline'}
          </Text>
        </View>
        <TouchableOpacity hitSlop={8} style={styles.headerAction}>
          <Ionicons name="call-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity hitSlop={8} style={styles.headerAction}>
          <Ionicons name="videocam-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.messages} showsVerticalScrollIndicator={false}>
          <Text style={styles.dayDivider}>TODAY</Text>
          {messages.map(renderMessage)}
          <View style={styles.offerRow}>
            <TouchableOpacity style={styles.offerBtn}>
              <Text style={styles.offerText}>Make an Offer</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <View style={styles.inputBar}>
          <TouchableOpacity hitSlop={8}>
            <Ionicons name="add" size={26} color={colors.primary} />
          </TouchableOpacity>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor={colors.textMuted}
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={send}
              returnKeyType="send"
            />
            <Ionicons name="happy-outline" size={22} color={colors.textMuted} />
          </View>
          <TouchableOpacity style={styles.sendBtn} activeOpacity={0.85} onPress={send}>
            <Ionicons name="send" size={20} color={colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  headerInfo: { flex: 1 },
  headerName: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark },
  headerStatus: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.green },
  headerAction: { paddingHorizontal: 4 },
  messages: { padding: spacing.xl, paddingBottom: spacing.lg },
  dayDivider: { alignSelf: 'center', fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.textFaint, letterSpacing: 1, marginBottom: spacing.xl },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginBottom: spacing.lg },
  rowLeft: { justifyContent: 'flex-start' },
  rowRight: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '76%', borderRadius: radius.xl, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  bubbleTheirs: { backgroundColor: colors.surfaceMuted, borderBottomLeftRadius: 6 },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  bubbleText: { fontFamily: fonts.medium, fontSize: fontSize.md, lineHeight: 22 },
  textTheirs: { color: colors.textDark },
  textMine: { color: colors.white },
  listingRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginBottom: spacing.lg },
  listingCard: { flexDirection: 'row', backgroundColor: colors.surfaceMuted, borderRadius: radius.xl, padding: spacing.sm, maxWidth: '76%', borderBottomLeftRadius: 6 },
  listingImage: { width: 72, height: 72, borderRadius: radius.lg, backgroundColor: colors.border },
  listingInfo: { marginLeft: spacing.md, justifyContent: 'center' },
  listingName: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  listingPrice: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.coral, marginTop: 2 },
  listingLink: { fontFamily: fonts.bold, fontSize: fontSize.xs, color: colors.primary, marginTop: 4, letterSpacing: 0.4 },
  offerRow: { alignItems: 'center', marginTop: spacing.sm },
  offerBtn: { borderWidth: 1.5, borderColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: spacing.xxl, height: 44, justifyContent: 'center' },
  offerText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 52,
  },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textDark },
  sendBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
});
