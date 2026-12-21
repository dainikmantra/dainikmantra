import { translateActive } from '@dainikmantra/shared';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { ReminderPreferences } from '@dainikmantra/shared';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-sadhana', {
      name: translateActive('reminderChannelName'),
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }
}

export async function getNotificationPermissionStatus(): Promise<Notifications.PermissionStatus> {
  const res = await Notifications.getPermissionsAsync();
  return res.status;
}

export async function requestNotificationPermission(): Promise<boolean> {
  await ensureAndroidNotificationChannel();
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Schedules or cancels opt-in daily reminders according to user preferences.
 * Never schedules notifications without explicit OS permission.
 */
export async function syncDailyReminderSchedules(
  prefs: ReminderPreferences
): Promise<{ ok: boolean; message: string }> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!prefs.dailyPoojaEnabled && !prefs.dailyMantraEnabled) {
    return { ok: true, message: translateActive('remindersDisabled') };
  }

  const perms = await Notifications.getPermissionsAsync();
  if (!perms.granted) {
    return {
      ok: false,
      message: translateActive('reminderPermissionDenied'),
    };
  }

  await ensureAndroidNotificationChannel();

  const [hourStr, minStr] = prefs.preferredTime.split(':');
  const hour = Math.min(23, Math.max(0, Number.parseInt(hourStr || '6', 10) || 6));
  const minute = Math.min(59, Math.max(0, Number.parseInt(minStr || '30', 10) || 30));

  if (prefs.dailyPoojaEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: translateActive('reminderPoojaTitle'),
        body: translateActive('reminderPoojaBody'),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        channelId: Platform.OS === 'android' ? 'daily-sadhana' : undefined,
        hour,
        minute,
      },
    });
  }

  if (prefs.dailyMantraEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: translateActive('reminderMantraTitle'),
        body: translateActive('reminderMantraBody'),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        channelId: Platform.OS === 'android' ? 'daily-sadhana' : undefined,
        hour,
        minute: (minute + 5) % 60,
      },
    });
  }

  return {
    ok: true,
    message: translateActive('reminderSavedAt', { time: prefs.preferredTime }),
  };
}
