/**
 * NotificationsScreen
 * Reached from the Dashboard bell. Lists the user's notifications with an
 * unread indicator and a "Mark all read" action. Styled with the shared
 * design tokens to match the rest of the app.
 */
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EmptyState, Screen, ScreenHeader, SkeletonBlock } from '@/components';
import { colors, fonts, fontSize, radius, shadow, spacing } from '@/constants/theme';
import { useNotificationStore } from '@/store/notificationStore';
import type { ApiNotification } from '@/types/notification';
import type { ScreenProps } from '@/navigation/types';

const ICON_BY_TYPE: Record<string, keyof typeof Ionicons.glyphMap> = {
  CHAT: 'chatbubble-ellipses',
  MESSAGE: 'chatbubble-ellipses',
  FAVORITE: 'heart',
  LISTING: 'paw',
  REVIEW: 'star',
  GENERAL: 'notifications',
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function NotificationsScreen({ navigation }: ScreenProps<'Notifications'>) {
  const items = useNotificationStore((s) => s.items);
  const loading = useNotificationStore((s) => s.loading);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const hasUnread = items.some((n) => !n.isRead);

  const renderItem = ({ item }: { item: ApiNotification }) => {
    const icon = ICON_BY_TYPE[item.type] ?? 'notifications';
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => item.isRead || void markRead(item.id)}
        style={[styles.card, shadow.soft, !item.isRead && styles.cardUnread]}
      >
        <View style={[styles.iconWrap, !item.isRead && styles.iconWrapUnread]}>
          <Ionicons name={icon} size={20} color={item.isRead ? colors.textMuted : colors.primary} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          {item.body ? <Text style={styles.subtitle} numberOfLines={2}>{item.body}</Text> : null}
          <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
        </View>
        {!item.isRead ? <View style={styles.dot} /> : null}
      </TouchableOpacity>
    );
  };

  return (
    <Screen padded={false}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <ScreenHeader
          title="Notifications"
          onBack={() => navigation.goBack()}
          rightLabel={hasUnread ? 'Mark all read' : undefined}
          onRightPress={() => void markAllRead()}
        />
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.list}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.card, shadow.soft]}>
              <SkeletonBlock style={styles.iconWrap} />
              <View style={styles.body}>
                <SkeletonBlock style={styles.skelLine} />
                <SkeletonBlock style={styles.skelLineSm} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon="notifications-outline"
              title="No notifications yet"
              subtitle="We'll let you know when something happens."
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardUnread: { backgroundColor: colors.primarySoft },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconWrapUnread: { backgroundColor: colors.white },
  body: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  subtitle: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  time: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textFaint, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginLeft: spacing.sm },
  skelLine: { width: '70%', height: 14, borderRadius: 6 },
  skelLineSm: { width: '45%', height: 12, borderRadius: 6, marginTop: 8 },
});
