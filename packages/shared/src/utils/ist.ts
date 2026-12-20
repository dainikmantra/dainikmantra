import type { WeekdayKey } from '../types';

export const IST_TIMEZONE = 'Asia/Kolkata';

const WEEKDAY_MAP: Record<string, { index: 0 | 1 | 2 | 3 | 4 | 5 | 6; key: WeekdayKey; hi: string; en: string }> = {
  Sun: { index: 0, key: 'sunday', hi: 'रविवार', en: 'Sunday' },
  Mon: { index: 1, key: 'monday', hi: 'सोमवार', en: 'Monday' },
  Tue: { index: 2, key: 'tuesday', hi: 'मंगलवार', en: 'Tuesday' },
  Wed: { index: 3, key: 'wednesday', hi: 'बुधवार', en: 'Wednesday' },
  Thu: { index: 4, key: 'thursday', hi: 'गुरुवार', en: 'Thursday' },
  Fri: { index: 5, key: 'friday', hi: 'शुक्रवार', en: 'Friday' },
  Sat: { index: 6, key: 'saturday', hi: 'शनिवार', en: 'Saturday' },
};

export interface IstDateContext {
  isoDateIst: string;
  weekdayIndex: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  weekdayKey: WeekdayKey;
  weekdayHindi: string;
  weekdayEnglish: string;
  formattedDateHindi: string;
  formattedDateEnglish: string;
  greetingHindi: string;
  greetingEnglish: string;
}

/**
 * Computes the current calendar date, weekday, and greeting strictly in Indian Standard Time (Asia/Kolkata).
 */
export function getIstDateContext(now: Date = new Date()): IstDateContext {
  const shortWeekday = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    weekday: 'short',
  }).format(now);

  const weekdayInfo = WEEKDAY_MAP[shortWeekday] ?? WEEKDAY_MAP.Sun;

  const isoParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = isoParts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = isoParts.find((p) => p.type === 'month')?.value ?? '01';
  const day = isoParts.find((p) => p.type === 'day')?.value ?? '01';
  const isoDateIst = `${year}-${month}-${day}`;

  const formattedDateHindi = new Intl.DateTimeFormat('hi-IN', {
    timeZone: IST_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const formattedDateEnglish = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    hour: 'numeric',
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(hourStr, 10);

  let greetingHindi = 'नमस्ते, शुभ प्रभात';
  let greetingEnglish = 'Namaste, Good Morning';
  if (hour >= 12 && hour < 17) {
    greetingHindi = 'नमस्ते, शुभ दोपहर';
    greetingEnglish = 'Namaste, Good Afternoon';
  } else if (hour >= 17 && hour < 21) {
    greetingHindi = 'नमस्ते, शुभ संध्या';
    greetingEnglish = 'Namaste, Good Evening';
  } else if (hour >= 21 || hour < 4) {
    greetingHindi = 'नमस्ते, शुभ रात्रि';
    greetingEnglish = 'Namaste, Good Night';
  }

  return {
    isoDateIst,
    weekdayIndex: weekdayInfo.index,
    weekdayKey: weekdayInfo.key,
    weekdayHindi: weekdayInfo.hi,
    weekdayEnglish: weekdayInfo.en,
    formattedDateHindi,
    formattedDateEnglish,
    greetingHindi,
    greetingEnglish,
  };
}
