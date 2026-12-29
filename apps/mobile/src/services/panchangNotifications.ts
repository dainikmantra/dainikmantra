import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  PANCHANG_NOTIFICATION_PREFIX,
  planPanchangNotifications,
  translate,
  type AppLanguage,
  type PanchangLocation,
} from '@dainikmantra/shared';
import type { PanchangNotifyPrefs } from '../lib/panchangNotifyPrefs';

const CHANNEL_ID = 'panchang-alerts';

async function cancelPanchangNotifications(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(PANCHANG_NOTIFICATION_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

/**
 * Replaces this app's scheduled Panchang notifications. Other reminders are left untouched.
 * Never schedules anything without notification permission.
 */
export async function syncPanchangNotifications(
  prefs: PanchangNotifyPrefs,
  location: PanchangLocation,
  language: AppLanguage
): Promise<{ ok: boolean; scheduled: number }> {
  await cancelPanchangNotifications();
  if (!prefs.morning && !prefs.festivals) return { ok: true, scheduled: 0 };

  const perms = await Notifications.getPermissionsAsync();
  if (!perms.granted) return { ok: false, scheduled: 0 };

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: translate(language, 'panchangNotifyChannel'),
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }

  const planned = planPanchangNotifications(prefs, location, language);
  for (const p of planned) {
    await Notifications.scheduleNotificationAsync({
      identifier: p.id,
      content: { title: p.title, body: p.body, data: { url: '/panchang' } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: p.at,
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });
  }
  return { ok: true, scheduled: planned.length };
}
