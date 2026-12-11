import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { formatRelativeTime, type AppNotification } from '@saferoute/shared';
import {
  ActionButton,
  SafetyBadge,
  StateBanner,
  SurfaceCard,
} from '@saferoute/ui';
import { useAppContext } from '../context/AppContext';

export function NotificationsScreen() {
  const { api, mode, palette } = useAppContext();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setError(null);
    try {
      const res = await api.fetchNotifications({ unreadOnly });
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch notifications'
      );
    }
  }, [api, unreadOnly]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  return (
    <ScrollView
      style={{ backgroundColor: palette.canvas }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      <View style={styles.topRow}>
        <Pressable
          onPress={() => setUnreadOnly((v) => !v)}
          style={[
            styles.chip,
            {
              backgroundColor: unreadOnly
                ? palette.safeContainer
                : palette.surface,
              borderColor: unreadOnly ? palette.safe : palette.hairline,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: unreadOnly ? palette.safe : palette.text,
            }}
          >
            {unreadOnly ? 'Showing Unread Only' : `All Alerts (${unreadCount} unread)`}
          </Text>
        </Pressable>

        <ActionButton
          label="Mark All Read"
          variant="outline"
          compact
          mode={mode}
          onPress={async () => {
            await api.markAllNotificationsRead();
            await loadNotifications();
          }}
        />
      </View>

      {error ? (
        <StateBanner
          kind="error"
          message={error}
          actionLabel="Retry"
          onAction={loadNotifications}
          mode={mode}
        />
      ) : null}

      {notifications.length === 0 && !error ? (
        <StateBanner
          kind="empty"
          title="All caught up"
          message="No notifications match your current filter."
          mode={mode}
        />
      ) : null}

      {notifications.map((n) => (
        <SurfaceCard
          key={n.id}
          mode={mode}
          highlightTone={!n.isRead ? 'safe' : undefined}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.text }]}>{n.title}</Text>
            <SafetyBadge
              label={n.isRead ? 'READ' : 'NEW'}
              tone={n.isRead ? 'neutral' : 'safe'}
              mode={mode}
              compact
            />
          </View>
          <Text style={[styles.body, { color: palette.mutedText }]}>
            {n.body}
          </Text>
          <View style={styles.footer}>
            <Text style={[styles.time, { color: palette.mutedText }]}>
              {formatRelativeTime(n.created_at)}
            </Text>
            {!n.isRead ? (
              <ActionButton
                label="Mark Read"
                variant="ghost"
                compact
                mode={mode}
                onPress={async () => {
                  await api.markNotificationRead(n.id);
                  await loadNotifications();
                }}
              />
            ) : null}
          </View>
        </SurfaceCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  time: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
