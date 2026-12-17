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
      name: 'दैनिक पूजा एवं मंत्र स्मरण',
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
    return { ok: true, message: 'दैनिक रिमाइंडर बंद कर दिए गए हैं।' };
  }

  const perms = await Notifications.getPermissionsAsync();
  if (!perms.granted) {
    return {
      ok: false,
      message: 'सूचना अनुमति प्राप्त नहीं हुई; बिना अनुमति के रिमाइंडर नहीं चलाया जाएगा।',
    };
  }

  await ensureAndroidNotificationChannel();

  const [hourStr, minStr] = prefs.preferredTime.split(':');
  const hour = Math.min(23, Math.max(0, Number.parseInt(hourStr || '6', 10) || 6));
  const minute = Math.min(59, Math.max(0, Number.parseInt(minStr || '30', 10) || 30));

  if (prefs.dailyPoojaEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'दैनिक पूजा का समय • DainikMantra',
        body: 'आज के आराध्य देव के दर्शन करें और सरल दैनिक पूजा विधि देखें।',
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
        title: 'मंत्र जप स्मरण • हर दिन, हर मंत्र, हर आस्था',
        body: 'शांत मन से आज के मंत्र का 11, 21 या 108 बार जप करें।',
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
    message: `दैनिक रिमाइंडर ${prefs.preferredTime} बजे के लिए सहेजा गया।`,
  };
}
