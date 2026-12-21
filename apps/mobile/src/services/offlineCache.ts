import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getIstDateContext,
  normalizeLanguage,
  type AppLanguage,
  type AuthRefundStatus,
  type DemoUser,
  type DevSubscriptionSimulationState,
  type JaapSessionRecord,
  type MusicRepeatMode,
  type RashiKey,
  type RecentAudioPlay,
  type ReminderPreferences,
  type SubscriptionRecord,
  type UserPlaylist,
} from '@dainikmantra/shared';

export interface ActiveJaapState {
  mantraSlug: string;
  count: number;
  target: number;
  elapsedSeconds: number;
  isPaused: boolean;
  isCompleted: boolean;
  startedAtMs: number | null;
  lastResumedAtMs: number | null;
}

export interface MusicPreferences {
  activeTrackId: string;
  volume: number;
  repeatMode: MusicRepeatMode;
  shuffleOn: boolean;
  playbackRate: number;
}

export interface MobilePersistedState {
  version: 1;
  user: DemoUser | null;
  preferredLanguage: AppLanguage;
  /** True when the local language choice has not yet been saved to Supabase (guest/offline choice). */
  languagePendingSync: boolean;
  selectedRashi: RashiKey;
  favoriteSlugs: string[];
  favoriteAudioIds: string[];
  recentAudioPlays: RecentAudioPlay[];
  userPlaylists: UserPlaylist[];
  jaapHistory: JaapSessionRecord[];
  activeJaap: ActiveJaapState;
  vibrationEnabled: boolean;
  musicPrefs: MusicPreferences;
  reminderPrefs: ReminderPreferences;
}

export interface DevSimulationCache {
  state: DevSubscriptionSimulationState;
  refundStatus: AuthRefundStatus;
}

const MOBILE_STATE_KEY = 'dainikmantra_mobile_state_v1';
const PENDING_JAAP_KEY = 'dainikmantra_mobile_pending_jaap_v1';
const CONTENT_CACHE_KEY = 'dainikmantra_mobile_content_cache_v1';
const SUBSCRIPTION_CACHE_KEY = 'dainikmantra_mobile_subscription_cache_v1';
const DEV_SIM_CACHE_KEY = 'dainikmantra_mobile_dev_sim_v1';

export const DEFAULT_MOBILE_STATE: MobilePersistedState = {
  version: 1,
  user: null,
  preferredLanguage: 'hi',
  languagePendingSync: false,
  selectedRashi: 'mesh',
  favoriteSlugs: ['gayatri-mantra', 'om-namah-shivaya'],
  favoriteAudioIds: [],
  recentAudioPlays: [],
  userPlaylists: [
    {
      id: 'pl-morning',
      name: 'प्रातःकालीन साधना (Morning Sadhana)',
      audioIds: ['aud-med-tanpura', 'aud-tmp-bell'],
      createdAt: getIstDateContext().isoDateIst,
    },
  ],
  jaapHistory: [],
  activeJaap: {
    mantraSlug: 'om-namah-shivaya',
    count: 0,
    target: 108,
    elapsedSeconds: 0,
    isPaused: false,
    isCompleted: false,
    startedAtMs: null,
    lastResumedAtMs: null,
  },
  vibrationEnabled: true,
  musicPrefs: {
    activeTrackId: 'aud-med-tanpura',
    volume: 0.75,
    repeatMode: 'one',
    shuffleOn: false,
    playbackRate: 1,
  },
  reminderPrefs: {
    dailyPoojaEnabled: false,
    dailyMantraEnabled: false,
    preferredTime: '06:30',
    updatedAt: getIstDateContext().isoDateIst,
  },
};

export async function loadMobileState(): Promise<MobilePersistedState> {
  try {
    const raw = await AsyncStorage.getItem(MOBILE_STATE_KEY);
    if (!raw) return DEFAULT_MOBILE_STATE;
    const parsed = JSON.parse(raw) as Partial<MobilePersistedState>;
    const rawJaap = (parsed.activeJaap ?? {}) as Partial<ActiveJaapState>;

    const restoredJaap: ActiveJaapState = {
      mantraSlug: rawJaap.mantraSlug ?? DEFAULT_MOBILE_STATE.activeJaap.mantraSlug,
      count: typeof rawJaap.count === 'number' && rawJaap.count >= 0 ? rawJaap.count : 0,
      target: typeof rawJaap.target === 'number' && rawJaap.target >= 1 ? rawJaap.target : 108,
      elapsedSeconds:
        typeof rawJaap.elapsedSeconds === 'number' && rawJaap.elapsedSeconds >= 0
          ? rawJaap.elapsedSeconds
          : 0,
      isPaused: typeof rawJaap.count === 'number' && rawJaap.count > 0 ? true : Boolean(rawJaap.isPaused),
      isCompleted: Boolean(rawJaap.isCompleted),
      startedAtMs: typeof rawJaap.startedAtMs === 'number' ? rawJaap.startedAtMs : null,
      lastResumedAtMs: null,
    };

    return {
      version: 1,
      user: parsed.user ?? null,
      preferredLanguage: normalizeLanguage(parsed.preferredLanguage ?? parsed.user?.preferredLanguage),
      languagePendingSync: Boolean(parsed.languagePendingSync),
      selectedRashi: parsed.selectedRashi ?? 'mesh',
      favoriteSlugs: Array.isArray(parsed.favoriteSlugs)
        ? parsed.favoriteSlugs
        : DEFAULT_MOBILE_STATE.favoriteSlugs,
      favoriteAudioIds: Array.isArray(parsed.favoriteAudioIds) ? parsed.favoriteAudioIds : [],
      recentAudioPlays: Array.isArray(parsed.recentAudioPlays) ? parsed.recentAudioPlays : [],
      userPlaylists: Array.isArray(parsed.userPlaylists)
        ? parsed.userPlaylists
        : DEFAULT_MOBILE_STATE.userPlaylists,
      jaapHistory: Array.isArray(parsed.jaapHistory) ? parsed.jaapHistory : [],
      activeJaap: restoredJaap,
      vibrationEnabled:
        typeof parsed.vibrationEnabled === 'boolean' ? parsed.vibrationEnabled : true,
      musicPrefs: {
        activeTrackId:
          parsed.musicPrefs?.activeTrackId ?? DEFAULT_MOBILE_STATE.musicPrefs.activeTrackId,
        volume:
          typeof parsed.musicPrefs?.volume === 'number'
            ? Math.min(1, Math.max(0, parsed.musicPrefs.volume))
            : 0.75,
        repeatMode: parsed.musicPrefs?.repeatMode ?? 'one',
        shuffleOn: Boolean(parsed.musicPrefs?.shuffleOn),
        playbackRate:
          typeof parsed.musicPrefs?.playbackRate === 'number' ? parsed.musicPrefs.playbackRate : 1,
      },
      reminderPrefs: parsed.reminderPrefs ?? DEFAULT_MOBILE_STATE.reminderPrefs,
    };
  } catch {
    return DEFAULT_MOBILE_STATE;
  }
}

export async function saveMobileState(state: MobilePersistedState): Promise<boolean> {
  try {
    await AsyncStorage.setItem(MOBILE_STATE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export async function loadPendingJaapQueue(): Promise<JaapSessionRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_JAAP_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JaapSessionRecord[]) : [];
  } catch {
    return [];
  }
}

export async function savePendingJaapQueue(queue: JaapSessionRecord[]): Promise<void> {
  try {
    await AsyncStorage.setItem(PENDING_JAAP_KEY, JSON.stringify(queue));
  } catch {
    // Ignore cache write errors
  }
}

export async function enqueuePendingJaapSession(session: JaapSessionRecord): Promise<void> {
  const existing = await loadPendingJaapQueue();
  const filtered = existing.filter((item) => item.id !== session.id);
  await savePendingJaapQueue([session, ...filtered].slice(0, 60));
}

export async function saveContentCache<T>(bundle: T): Promise<void> {
  try {
    await AsyncStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage limit errors
  }
}

export async function loadContentCache<T>(): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(CONTENT_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function saveSubscriptionCache(sub: SubscriptionRecord | null): Promise<void> {
  try {
    if (!sub) {
      await AsyncStorage.removeItem(SUBSCRIPTION_CACHE_KEY);
      return;
    }
    await AsyncStorage.setItem(SUBSCRIPTION_CACHE_KEY, JSON.stringify(sub));
  } catch {
    // Ignore storage limit errors
  }
}

export async function loadSubscriptionCache(userId: string): Promise<SubscriptionRecord | null> {
  try {
    const raw = await AsyncStorage.getItem(SUBSCRIPTION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SubscriptionRecord;
    return parsed?.userId === userId ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveDevSimulationCache(sim: DevSimulationCache): Promise<void> {
  try {
    await AsyncStorage.setItem(DEV_SIM_CACHE_KEY, JSON.stringify(sim));
  } catch {
    // Ignore dev cache write errors
  }
}

export async function loadDevSimulationCache(): Promise<DevSimulationCache | null> {
  try {
    const raw = await AsyncStorage.getItem(DEV_SIM_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DevSimulationCache;
  } catch {
    return null;
  }
}
