import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  computeJaapStats,
  dailyLogFromSessions,
  getIstDateContext,
  mergeDailyLogs,
  toIstDateKey,
  trimDailyLog,
  type JaapDailyLog,
  type JaapStats,
} from '@dainikmantra/shared';
import { useMobileState } from '../context/MobileStateContext';
import { isSupabaseConfigured, supabase } from './supabase';

const storageKey = (userId: string | undefined) => `dm_jaap_daily_log:${userId ?? 'guest'}`;

async function readLog(key: string): Promise<JaapDailyLog> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? mergeDailyLogs(JSON.parse(raw) as JaapDailyLog) : {};
  } catch {
    return {};
  }
}

/** Jaap count per IST day for the signed-in user over the last ~400 days (read-only, own rows via RLS). */
async function fetchCloudDailyLog(userId: string): Promise<JaapDailyLog | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const since = new Date(Date.now() - 400 * 86_400_000).toISOString();
  const { data, error } = await supabase
    .from('jaap_sessions')
    .select('created_at, completed_count')
    .eq('user_id', userId)
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(5000);
  if (error || !data) return null;
  return dailyLogFromSessions(
    data.map((row) => ({ dateIst: toIstDateKey(new Date(row.created_at)), completedCount: row.completed_count }))
  );
}

/** Streak, totals and badges from device history, cloud history and the jaap in progress. */
export function useJaapStats(): JaapStats {
  const { user, jaapHistory, activeJaap } = useMobileState();
  const todayKey = getIstDateContext().isoDateIst;
  const key = storageKey(user?.id);
  const [deviceLog, setDeviceLog] = useState<JaapDailyLog>({});
  const [cloudLog, setCloudLog] = useState<JaapDailyLog | null>(null);

  useEffect(() => {
    let cancelled = false;
    void readLog(key).then((stored) => {
      const merged = trimDailyLog(mergeDailyLogs(stored, dailyLogFromSessions(jaapHistory)), todayKey);
      if (cancelled) return;
      setDeviceLog(merged);
      void AsyncStorage.setItem(key, JSON.stringify(merged)).catch(() => undefined);
    });
    return () => {
      cancelled = true;
    };
  }, [key, jaapHistory, todayKey]);

  useEffect(() => {
    if (!user) {
      setCloudLog(null);
      return;
    }
    let cancelled = false;
    void fetchCloudDailyLog(user.id).then((log) => {
      if (!cancelled) setCloudLog(log);
    });
    return () => {
      cancelled = true;
    };
  }, [user, jaapHistory.length]);

  const activeToday =
    !activeJaap.isCompleted &&
    activeJaap.count > 0 &&
    activeJaap.startedAtMs !== null &&
    toIstDateKey(new Date(activeJaap.startedAtMs)) === todayKey
      ? activeJaap.count
      : 0;

  return useMemo(() => {
    const log = mergeDailyLogs(deviceLog, cloudLog);
    if (activeToday > 0) log[todayKey] = (log[todayKey] ?? 0) + activeToday;
    return computeJaapStats(log, todayKey);
  }, [deviceLog, cloudLog, activeToday, todayKey]);
}
