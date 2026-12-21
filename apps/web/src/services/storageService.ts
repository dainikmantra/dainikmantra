import {
  getIstDateContext,
  normalizeLanguage,
  type AppLanguage,
  type DemoUser,
  type JaapSessionRecord,
  type MusicRepeatMode,
  type RashiKey,
  type RecentAudioPlay,
  type ReminderPreferences,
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

export interface DailyDarshanCache {
  dateIst: string;
  featuredDeityId: string;
  imageId: string | null;
}

export interface PersistedAppState {
  version: 2;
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
  dailyDarshanCache: DailyDarshanCache | null;
}

const STORAGE_KEY = 'dainikmantra_state_v2';
const LEGACY_KEY = 'dainikmantra_demo_state_v1';

export const DEFAULT_APP_STATE: PersistedAppState = {
  version: 2,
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
      createdAt: '2026-12-16',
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
    volume: 0.7,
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
  dailyDarshanCache: null,
};

export function loadPersistedAppState(): { state: PersistedAppState; hadStorageError: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) {
      return { state: DEFAULT_APP_STATE, hadStorageError: false };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    const rawJaap = (parsed.activeJaap ?? {}) as Partial<ActiveJaapState>;

    const restoredJaap: ActiveJaapState = {
      mantraSlug: rawJaap.mantraSlug ?? DEFAULT_APP_STATE.activeJaap.mantraSlug,
      count: typeof rawJaap.count === 'number' && rawJaap.count >= 0 ? rawJaap.count : 0,
      target: typeof rawJaap.target === 'number' && rawJaap.target >= 1 ? rawJaap.target : 108,
      elapsedSeconds: typeof rawJaap.elapsedSeconds === 'number' && rawJaap.elapsedSeconds >= 0 ? rawJaap.elapsedSeconds : 0,
      isPaused: typeof rawJaap.count === 'number' && rawJaap.count > 0 ? true : Boolean(rawJaap.isPaused),
      isCompleted: Boolean(rawJaap.isCompleted),
      startedAtMs: typeof rawJaap.startedAtMs === 'number' ? rawJaap.startedAtMs : null,
      lastResumedAtMs: null,
    };

    return {
      state: {
        version: 2,
        user: parsed.user ?? null,
        preferredLanguage: normalizeLanguage(parsed.preferredLanguage ?? parsed.user?.preferredLanguage),
        languagePendingSync: Boolean(parsed.languagePendingSync),
        selectedRashi: parsed.selectedRashi ?? 'mesh',
        favoriteSlugs: Array.isArray(parsed.favoriteSlugs)
          ? parsed.favoriteSlugs
          : DEFAULT_APP_STATE.favoriteSlugs,
        favoriteAudioIds: Array.isArray(parsed.favoriteAudioIds) ? parsed.favoriteAudioIds : [],
        recentAudioPlays: Array.isArray(parsed.recentAudioPlays) ? parsed.recentAudioPlays : [],
        userPlaylists: Array.isArray(parsed.userPlaylists)
          ? parsed.userPlaylists
          : DEFAULT_APP_STATE.userPlaylists,
        jaapHistory: Array.isArray(parsed.jaapHistory) ? parsed.jaapHistory : [],
        activeJaap: restoredJaap,
        vibrationEnabled:
          typeof parsed.vibrationEnabled === 'boolean' ? parsed.vibrationEnabled : true,
        musicPrefs: {
          activeTrackId: parsed.musicPrefs?.activeTrackId ?? DEFAULT_APP_STATE.musicPrefs.activeTrackId,
          volume:
            typeof parsed.musicPrefs?.volume === 'number'
              ? Math.min(1, Math.max(0, parsed.musicPrefs.volume))
              : 0.7,
          repeatMode: parsed.musicPrefs?.repeatMode ?? 'one',
          shuffleOn: Boolean(parsed.musicPrefs?.shuffleOn),
          playbackRate:
            typeof parsed.musicPrefs?.playbackRate === 'number' ? parsed.musicPrefs.playbackRate : 1,
        },
        reminderPrefs: parsed.reminderPrefs ?? DEFAULT_APP_STATE.reminderPrefs,
        dailyDarshanCache: parsed.dailyDarshanCache ?? null,
      },
      hadStorageError: false,
    };
  } catch {
    return { state: DEFAULT_APP_STATE, hadStorageError: true };
  }
}

export function savePersistedAppState(state: PersistedAppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
