import {
  getIstDateContext,
  type DemoUser,
  type JaapSessionRecord,
  type RashiKey,
  type ReminderPreferences,
} from '@dainikmantra/shared';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const PENDING_JAAP_QUEUE_KEY = 'dainikmantra_pending_jaap_v1';

export interface CloudUserState {
  profile: DemoUser;
  favoriteSlugs: string[];
  jaapHistory: JaapSessionRecord[];
  reminderPrefs: ReminderPreferences;
}

export function loadPendingJaapQueue(): JaapSessionRecord[] {
  try {
    const raw = localStorage.getItem(PENDING_JAAP_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JaapSessionRecord[]) : [];
  } catch {
    return [];
  }
}

export function savePendingJaapQueue(queue: JaapSessionRecord[]): void {
  try {
    localStorage.setItem(PENDING_JAAP_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function enqueuePendingJaapSession(session: JaapSessionRecord): void {
  const existing = loadPendingJaapQueue();
  const filtered = existing.filter((item) => item.id !== session.id);
  savePendingJaapQueue([session, ...filtered].slice(0, 50));
}

export async function fetchCloudUserState(
  userId: string,
  fallbackEmail: string,
  fallbackName: string
): Promise<{ data: CloudUserState | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase कॉन्फ़िगर नहीं है।' };
  }

  try {
    const [profileRes, prefsRes, favRes, jaapRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
      supabase
        .from('user_favourites')
        .select('id, mantra_id, mantras(slug)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabase
        .from('jaap_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(0, 49),
    ]);

    const firstError = profileRes.error ?? prefsRes.error ?? favRes.error ?? jaapRes.error;
    if (firstError) {
      return { data: null, error: firstError.message };
    }

    const profileRow = profileRes.data;
    const prefsRow = prefsRes.data;

    const selectedRashi = (prefsRow?.selected_rashi ?? 'mesh') as RashiKey;
    const preferredLanguage =
      (prefsRow?.preferred_language ?? profileRow?.preferred_language ?? 'hi') === 'en'
        ? 'en'
        : 'hi';

    const favoriteSlugs: string[] = [];
    for (const row of favRes.data ?? []) {
      const m = row.mantras as unknown as { slug?: string } | null;
      if (m?.slug) {
        favoriteSlugs.push(m.slug);
      }
    }

    const jaapHistory: JaapSessionRecord[] = (jaapRes.data ?? []).map((row) => ({
      id: row.client_session_key || row.id,
      mantraSlug: row.mantra_slug,
      mantraTitleHindi: row.mantra_title,
      targetCount: row.target_count,
      completedCount: row.completed_count,
      status:
        row.status === 'in_progress' || row.status === 'paused' ? row.status : 'completed',
      durationSeconds: row.duration_seconds,
      dateIst: getIstDateContext(new Date(row.created_at)).isoDateIst,
      updatedAt: row.completed_at ?? row.created_at,
    }));

    const timeRaw = prefsRow?.notification_time ?? '06:30:00';
    const hhmm = timeRaw.slice(0, 5);

    return {
      data: {
        profile: {
          id: userId,
          fullName: profileRow?.full_name || fallbackName || 'साधक',
          email: profileRow?.email || fallbackEmail,
          preferredLanguage,
          selectedRashi,
        },
        favoriteSlugs,
        jaapHistory,
        reminderPrefs: {
          dailyPoojaEnabled: Boolean(prefsRow?.daily_pooja_reminder),
          dailyMantraEnabled: Boolean(prefsRow?.daily_mantra_reminder),
          preferredTime: hhmm,
          updatedAt: prefsRow?.updated_at ?? getIstDateContext().isoDateIst,
        },
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'उपयोगकर्ता डेटा लोड त्रुटि',
    };
  }
}

export async function fetchJaapHistoryPage(
  userId: string,
  page: number,
  pageSize: number
): Promise<{ items: JaapSessionRecord[]; totalCount: number; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { items: [], totalCount: 0, error: null };
  }
  const from = Math.max(0, (page - 1) * pageSize);
  const to = from + pageSize - 1;

  const { data, count, error } = await supabase
    .from('jaap_sessions')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    return { items: [], totalCount: 0, error: error.message };
  }

  return {
    items: (data ?? []).map((row) => ({
      id: row.client_session_key || row.id,
      mantraSlug: row.mantra_slug,
      mantraTitleHindi: row.mantra_title,
      targetCount: row.target_count,
      completedCount: row.completed_count,
      status:
        row.status === 'in_progress' || row.status === 'paused' ? row.status : 'completed',
      durationSeconds: row.duration_seconds,
      dateIst: getIstDateContext(new Date(row.created_at)).isoDateIst,
      updatedAt: row.completed_at ?? row.created_at,
    })),
    totalCount: count ?? 0,
    error: null,
  };
}

export async function syncProfileAndPreferences(
  userId: string,
  email: string,
  patch: {
    fullName?: string;
    preferredLanguage?: 'hi' | 'en';
    selectedRashi?: RashiKey;
    dailyPoojaEnabled?: boolean;
    dailyMantraEnabled?: boolean;
    preferredTime?: string;
  }
): Promise<{ ok: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase कॉन्फ़िगर नहीं है।' };
  }

  try {
    if (patch.fullName !== undefined || patch.preferredLanguage !== undefined) {
      const profileUpdate: {
        id: string;
        email: string;
        full_name?: string;
        preferred_language?: string;
      } = { id: userId, email };
      if (patch.fullName !== undefined) profileUpdate.full_name = patch.fullName.trim() || 'साधक';
      if (patch.preferredLanguage !== undefined) {
        profileUpdate.preferred_language = patch.preferredLanguage;
      }

      const { error } = await supabase
        .from('profiles')
        .upsert(profileUpdate, { onConflict: 'id' });
      if (error) return { ok: false, error: error.message };
    }

    const prefUpdate: {
      user_id: string;
      preferred_language?: string;
      selected_rashi?: string;
      daily_reminders_enabled?: boolean;
      daily_pooja_reminder?: boolean;
      daily_mantra_reminder?: boolean;
      notification_time?: string;
    } = { user_id: userId };

    if (patch.preferredLanguage !== undefined) prefUpdate.preferred_language = patch.preferredLanguage;
    if (patch.selectedRashi !== undefined) prefUpdate.selected_rashi = patch.selectedRashi;
    if (patch.dailyPoojaEnabled !== undefined) {
      prefUpdate.daily_pooja_reminder = patch.dailyPoojaEnabled;
    }
    if (patch.dailyMantraEnabled !== undefined) {
      prefUpdate.daily_mantra_reminder = patch.dailyMantraEnabled;
    }
    if (patch.dailyPoojaEnabled !== undefined || patch.dailyMantraEnabled !== undefined) {
      prefUpdate.daily_reminders_enabled = Boolean(
        patch.dailyPoojaEnabled || patch.dailyMantraEnabled
      );
    }
    if (patch.preferredTime !== undefined) {
      prefUpdate.notification_time =
        patch.preferredTime.length === 5 ? `${patch.preferredTime}:00` : patch.preferredTime;
    }

    const { error: prefErr } = await supabase
      .from('user_preferences')
      .upsert(prefUpdate, { onConflict: 'user_id' });

    if (prefErr) return { ok: false, error: prefErr.message };
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'सिंक त्रुटि' };
  }
}

export async function syncFavouriteMantra(
  userId: string,
  mantraSlug: string,
  shouldBeFavorite: boolean
): Promise<{ ok: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase कॉन्फ़िगर नहीं है।' };
  }

  try {
    const { data: mantraRow, error: lookupErr } = await supabase
      .from('mantras')
      .select('id')
      .eq('slug', mantraSlug)
      .maybeSingle();

    if (lookupErr) return { ok: false, error: lookupErr.message };
    if (!mantraRow) return { ok: false, error: 'मंत्र रिकॉर्ड डेटाबेस में नहीं मिला।' };

    if (shouldBeFavorite) {
      const { error } = await supabase.from('user_favourites').upsert(
        { user_id: userId, mantra_id: mantraRow.id },
        { onConflict: 'user_id,mantra_id', ignoreDuplicates: true }
      );
      return { ok: !error, error: error?.message ?? null };
    } else {
      const { error } = await supabase
        .from('user_favourites')
        .delete()
        .eq('user_id', userId)
        .eq('mantra_id', mantraRow.id);
      return { ok: !error, error: error?.message ?? null };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'पसंदीदा सिंक त्रुटि' };
  }
}

export async function syncJaapSessionToCloud(
  userId: string,
  session: JaapSessionRecord
): Promise<{ ok: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    enqueuePendingJaapSession(session);
    return { ok: false, error: 'ऑफ़लाइन मोड — सत्र स्थानीय कतार में सुरक्षित है।' };
  }

  try {
    const { data: mantraRow } = await supabase
      .from('mantras')
      .select('id, deity_id')
      .eq('slug', session.mantraSlug)
      .maybeSingle();

    const { error } = await supabase.from('jaap_sessions').upsert(
      {
        user_id: userId,
        deity_id: mantraRow?.deity_id ?? null,
        mantra_id: mantraRow?.id ?? null,
        mantra_slug: session.mantraSlug,
        mantra_title: session.mantraTitleHindi,
        target_count: session.targetCount,
        completed_count: session.completedCount,
        duration_seconds: session.durationSeconds,
        status: session.status,
        client_session_key: session.id,
        completed_at: session.status === 'completed' ? session.updatedAt : null,
      },
      { onConflict: 'user_id,client_session_key' }
    );

    if (error) {
      enqueuePendingJaapSession(session);
      return { ok: false, error: error.message };
    }
    return { ok: true, error: null };
  } catch (err) {
    enqueuePendingJaapSession(session);
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'नेटवर्क त्रुटि — स्थानीय कतार में सुरक्षित।',
    };
  }
}

export async function flushPendingJaapSessions(
  userId: string
): Promise<{ syncedCount: number; remainingCount: number }> {
  const queue = loadPendingJaapQueue();
  if (queue.length === 0 || !isSupabaseConfigured || !supabase) {
    return { syncedCount: 0, remainingCount: queue.length };
  }

  const remaining: JaapSessionRecord[] = [];
  let syncedCount = 0;

  for (const item of queue) {
    const { data: mantraRow } = await supabase
      .from('mantras')
      .select('id, deity_id')
      .eq('slug', item.mantraSlug)
      .maybeSingle();

    const { error } = await supabase.from('jaap_sessions').upsert(
      {
        user_id: userId,
        deity_id: mantraRow?.deity_id ?? null,
        mantra_id: mantraRow?.id ?? null,
        mantra_slug: item.mantraSlug,
        mantra_title: item.mantraTitleHindi,
        target_count: item.targetCount,
        completed_count: item.completedCount,
        duration_seconds: item.durationSeconds,
        status: item.status,
        client_session_key: item.id,
        completed_at: item.status === 'completed' ? item.updatedAt : null,
      },
      { onConflict: 'user_id,client_session_key' }
    );

    if (error) {
      remaining.push(item);
    } else {
      syncedCount += 1;
    }
  }

  savePendingJaapQueue(remaining);
  return { syncedCount, remainingCount: remaining.length };
}
