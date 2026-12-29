import { translate } from '../i18n/translate';
import type { AppLanguage } from '../i18n/types';
import {
  addDaysToDateKey,
  formatDateKey,
  formatIstTime,
  getNakshatraName,
  getObservanceName,
  getObservances,
  getPakshaName,
  getPanchang,
  getPurnimantaMonthName,
  getTithiName,
  toIstDateKey,
  type PanchangLocation,
} from './panchang';

export const PANCHANG_NOTIFICATION_PREFIX = 'dm-panchang-';
const MORNING_DAYS = 21;
const FESTIVAL_DAYS = 60;
const MAX_NOTIFICATIONS = 60;
const IST_OFFSET_MS = 330 * 60_000;

export interface PanchangNotifySwitches {
  morning: boolean;
  festivals: boolean;
}

function istInstant(dateKey: string, hour: number, minute: number): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hour, minute) - IST_OFFSET_MS);
}

export interface PlannedPanchangNotification {
  id: string;
  at: Date;
  title: string;
  body: string;
}

/** Notifications to schedule: 6 AM Panchang for 3 weeks and 7 PM eve-of alerts for 2 months (IST). */
export function planPanchangNotifications(
  prefs: PanchangNotifySwitches,
  location: PanchangLocation,
  language: AppLanguage,
  now: Date = new Date()
): PlannedPanchangNotification[] {
  const lang = language === 'en' ? 'en' : 'hi';
  const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) => translate(language, key, params);
  const todayKey = toIstDateKey(now);
  const planned: PlannedPanchangNotification[] = [];
  const observances = getObservances(todayKey, Math.max(MORNING_DAYS, FESTIVAL_DAYS) + 1, location);

  if (prefs.morning) {
    for (let i = 0; i < MORNING_DAYS; i += 1) {
      const dateKey = addDaysToDateKey(todayKey, i);
      const at = istInstant(dateKey, 6, 0);
      if (at <= now) continue;
      const day = getPanchang(dateKey, location);
      const todays = observances.filter((o) => o.dateKey === dateKey);
      const range = `${formatIstTime(day.rahuKaal.start, lang)} – ${formatIstTime(day.rahuKaal.end, lang)}`;
      planned.push({
        id: `${PANCHANG_NOTIFICATION_PREFIX}morning-${dateKey}`,
        at,
        title: todays.length
          ? t('panchangNotifyTodayTitle', { name: todays.map((o) => getObservanceName(o, lang)).join(' • ') })
          : t('panchangNotifyMorningTitle'),
        body:
          `${getPurnimantaMonthName(day, lang)} ${getPakshaName(day.tithiNumber, lang)} ${getTithiName(day.tithiNumber, lang)}` +
          ` • ${t('panchangNakshatra')}: ${getNakshatraName(day.nakshatraIndex, lang)}` +
          ` • ${t('panchangRahu')}: ${range}`,
      });
    }
  }

  if (prefs.festivals) {
    const byDate = new Map<string, string[]>();
    for (const o of observances) {
      if (o.dateKey <= todayKey || o.dateKey > addDaysToDateKey(todayKey, FESTIVAL_DAYS)) continue;
      byDate.set(o.dateKey, [...(byDate.get(o.dateKey) ?? []), getObservanceName(o, lang)]);
    }
    for (const [dateKey, names] of byDate) {
      const at = istInstant(addDaysToDateKey(dateKey, -1), 19, 0);
      if (at <= now) continue;
      planned.push({
        id: `${PANCHANG_NOTIFICATION_PREFIX}eve-${dateKey}`,
        at,
        title: t('panchangNotifyEveTitle', { name: [...new Set(names)].join(' • ') }),
        body: t('panchangNotifyEveBody', { date: formatDateKey(dateKey, lang) }),
      });
    }
  }

  return planned.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_NOTIFICATIONS);
}
