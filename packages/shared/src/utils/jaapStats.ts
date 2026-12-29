import { addDaysToDateKey } from './panchang';

/** Jaap count per IST day: { 'YYYY-MM-DD': count }. */
export type JaapDailyLog = Record<string, number>;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** Sums session counts per IST day. */
export function dailyLogFromSessions(sessions: Array<{ dateIst: string; completedCount: number }>): JaapDailyLog {
  const log: JaapDailyLog = {};
  for (const s of sessions) {
    if (!DATE_KEY.test(s.dateIst) || !(s.completedCount > 0)) continue;
    log[s.dateIst] = (log[s.dateIst] ?? 0) + s.completedCount;
  }
  return log;
}

/** Merges logs from several sources (device, cloud) taking the larger count for each day. */
export function mergeDailyLogs(...logs: Array<JaapDailyLog | null | undefined>): JaapDailyLog {
  const out: JaapDailyLog = {};
  for (const log of logs) {
    if (!log) continue;
    for (const [day, count] of Object.entries(log)) {
      if (!DATE_KEY.test(day) || typeof count !== 'number' || !Number.isFinite(count) || count <= 0) continue;
      out[day] = Math.max(out[day] ?? 0, Math.floor(count));
    }
  }
  return out;
}

/** Keeps only the most recent `maxDays` days so stored logs stay small. */
export function trimDailyLog(log: JaapDailyLog, todayKey: string, maxDays = 800): JaapDailyLog {
  const cutoff = addDaysToDateKey(todayKey, -maxDays);
  const out: JaapDailyLog = {};
  for (const [day, count] of Object.entries(log)) if (day >= cutoff) out[day] = count;
  return out;
}

export interface JaapBadge {
  id: string;
  kind: 'streak' | 'total';
  threshold: number;
  icon: string;
  titleHindi: string;
  titleEnglish: string;
}

export const JAAP_BADGES: JaapBadge[] = [
  { id: 'streak-3', kind: 'streak', threshold: 3, icon: '🪔', titleHindi: '3 दिन लगातार', titleEnglish: '3-day streak' },
  { id: 'streak-7', kind: 'streak', threshold: 7, icon: '🔥', titleHindi: '7 दिन लगातार', titleEnglish: '7-day streak' },
  { id: 'streak-21', kind: 'streak', threshold: 21, icon: '🌼', titleHindi: '21 दिन साधना', titleEnglish: '21-day sadhana' },
  { id: 'streak-40', kind: 'streak', threshold: 40, icon: '🌺', titleHindi: '40 दिन अनुष्ठान', titleEnglish: '40-day anushthan' },
  { id: 'streak-108', kind: 'streak', threshold: 108, icon: '👑', titleHindi: '108 दिन तपस्या', titleEnglish: '108-day tapasya' },
  { id: 'total-108', kind: 'total', threshold: 108, icon: '📿', titleHindi: 'पहली माला', titleEnglish: 'First mala' },
  { id: 'total-1008', kind: 'total', threshold: 1008, icon: '🕉️', titleHindi: '1,008 जाप', titleEnglish: '1,008 jaap' },
  { id: 'total-11000', kind: 'total', threshold: 11000, icon: '🌟', titleHindi: '11,000 जाप', titleEnglish: '11,000 jaap' },
  { id: 'total-108000', kind: 'total', threshold: 108000, icon: '🏆', titleHindi: '1,08,000 जाप', titleEnglish: '1,08,000 jaap' },
];

export function getJaapBadgeTitle(badge: JaapBadge, lang: 'hi' | 'en'): string {
  return lang === 'en' ? badge.titleEnglish : badge.titleHindi;
}

export interface JaapStats {
  /** Consecutive days with jaap, ending today, or yesterday when today is not done yet. */
  currentStreak: number;
  bestStreak: number;
  doneToday: boolean;
  todayCount: number;
  totalCount: number;
  activeDays: number;
  /** Oldest first, ending today. */
  last7: Array<{ dateKey: string; count: number }>;
  earnedBadgeIds: string[];
  /** The next badge still to earn, with progress 0–1. */
  nextBadge: { badge: JaapBadge; progress: number } | null;
}

export function computeJaapStats(log: JaapDailyLog, todayKey: string): JaapStats {
  const days = Object.keys(log)
    .filter((d) => log[d] > 0 && d <= todayKey)
    .sort();
  const has = (d: string) => (log[d] ?? 0) > 0;

  let bestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of days) {
    run = prev !== null && addDaysToDateKey(prev, 1) === d ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    prev = d;
  }

  const doneToday = has(todayKey);
  let currentStreak = 0;
  let cursor = doneToday ? todayKey : addDaysToDateKey(todayKey, -1);
  while (has(cursor)) {
    currentStreak += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }

  const totalCount = days.reduce((sum, d) => sum + log[d], 0);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dateKey = addDaysToDateKey(todayKey, i - 6);
    return { dateKey, count: log[dateKey] ?? 0 };
  });

  const earnedBadgeIds = JAAP_BADGES.filter((b) =>
    b.kind === 'streak' ? bestStreak >= b.threshold : totalCount >= b.threshold
  ).map((b) => b.id);

  let nextBadge: JaapStats['nextBadge'] = null;
  for (const b of JAAP_BADGES) {
    if (earnedBadgeIds.includes(b.id)) continue;
    const value = b.kind === 'streak' ? currentStreak : totalCount;
    const progress = Math.min(1, value / b.threshold);
    if (!nextBadge || progress > nextBadge.progress) nextBadge = { badge: b, progress };
  }

  return {
    currentStreak,
    bestStreak,
    doneToday,
    todayCount: log[todayKey] ?? 0,
    totalCount,
    activeDays: days.length,
    last7,
    earnedBadgeIds,
    nextBadge,
  };
}
