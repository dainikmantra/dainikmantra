import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import NetInfo from '@react-native-community/netinfo';
import {
  FEATURES,
  getIstDateContext,
  hasActiveSubscriptionAccess,
  type AppLanguage,
  type AudioItem,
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
  setActiveLanguage,
  translate,
  type TranslationKey,
  type TranslationParams,
} from '@dainikmantra/shared';
import { useDevotionalContent } from './ContentContext';
import { buildSimulatedSubscription, isDevTestingEnabled } from '../lib/devTesting';
import { resolveMobileAudioSource } from '../lib/mediaAssets';
import {
  getCurrentSession,
  logoutUser,
  subscribeAuthStateChange,
} from '../services/phoneAuthService';
import { deleteMyAccount } from '../services/accountService';
import { downloadAndSaveMobileAudio } from '../services/audioDownloadService';
import { syncDailyReminderSchedules } from '../services/notificationService';
import {
  DEFAULT_MOBILE_STATE,
  loadDevSimulationCache,
  loadMobileState,
  loadPendingJaapQueue,
  loadSubscriptionCache,
  saveDevSimulationCache,
  saveMobileState,
  savePendingJaapQueue,
  saveSubscriptionCache,
  type ActiveJaapState,
  type MobilePersistedState,
} from '../services/offlineCache';
import { fetchUserSubscription } from '../services/subscriptionStatusService';
import {
  fetchCloudUserState,
  flushPendingJaapSessions,
  syncFavouriteMantra,
  syncJaapSessionToCloud,
  syncProfileAndPreferences,
} from '../services/userSyncService';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'unavailable' | 'error';

/** Notices are stored as translation descriptors so they re-render instantly on language change. */
interface NoticeDescriptor {
  key: TranslationKey;
  params?: TranslationParams;
}

const rawNotice = (message: string): NoticeDescriptor => ({ key: 'rawMessage', params: { message } });

interface MobileStateContextValue {
  user: DemoUser | null;
  authLoading: boolean;
  subscription: SubscriptionRecord | null;
  subscriptionLoading: boolean;
  hasPremiumAccess: boolean;
  hasSkippedPaywall: boolean;
  isOffline: boolean;
  syncNotice: string | null;
  pendingSyncCount: number;
  language: AppLanguage;
  selectedRashi: RashiKey;
  favoriteSlugs: string[];
  favoriteAudioIds: string[];
  recentAudioPlays: RecentAudioPlay[];
  userPlaylists: UserPlaylist[];
  jaapHistory: JaapSessionRecord[];
  activeJaap: ActiveJaapState;
  wasSessionRestored: boolean;
  vibrationEnabled: boolean;
  activeTrackId: string;
  activeAudioItem: AudioItem | undefined;
  audioStatus: AudioPlaybackStatus;
  audioError: string | null;
  audioCurrentTime: number;
  audioDuration: number;
  musicVolume: number;
  repeatMode: MusicRepeatMode;
  shuffleOn: boolean;
  playbackRate: number;
  isFullPlayerOpen: boolean;
  reminderPrefs: ReminderPreferences;
  devSimEnabled: boolean;
  devSimState: DevSubscriptionSimulationState;
  devRefundStatus: AuthRefundStatus;
  setDevSimulation: (next: DevSubscriptionSimulationState, refundStatus?: AuthRefundStatus) => void;
  skipPaywallForSession: () => void;
  resetPaywallSkip: () => void;
  logoutSession: () => Promise<void>;
  deleteAccount: () => Promise<{ ok: boolean; message: string }>;
  syncPendingNow: () => Promise<void>;
  refreshUserFromCloud: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
  updatePreferences: (prefs: {
    fullName?: string;
    preferredLanguage?: AppLanguage;
    selectedRashi?: RashiKey;
  }) => void;
  setLanguage: (language: AppLanguage) => void;
  setSelectedRashi: (rashi: RashiKey) => void;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  toggleFavoriteAudio: (audioId: string) => void;
  isFavoriteAudio: (audioId: string) => boolean;
  createPlaylist: (name: string) => void;
  addAudioToPlaylist: (playlistId: string, audioId: string) => void;
  removeAudioFromPlaylist: (playlistId: string, audioId: string) => void;
  setActiveJaapMantra: (slug: string, suggestedTarget?: number) => void;
  setActiveJaapTarget: (target: number) => void;
  incrementJaap: (mantraTitleHindi: string) => boolean;
  undoJaap: () => void;
  resetJaap: () => void;
  pauseJaap: () => void;
  resumeJaap: () => void;
  startFreshJaapRound: () => void;
  toggleVibration: () => void;
  dismissRestoredNotice: () => void;
  selectTrack: (trackId: string, autoPlay?: boolean, resumeSeconds?: number) => void;
  toggleMusicPlay: () => void;
  playNextTrack: (playlistAudioIds?: string[]) => void;
  playPrevTrack: (playlistAudioIds?: string[]) => void;
  seekMusic: (seconds: number) => void;
  setMusicVolume: (vol: number) => void;
  cycleRepeatMode: () => void;
  toggleShuffle: () => void;
  setPlaybackRate: (rate: number) => void;
  openFullPlayer: () => void;
  closeFullPlayer: () => void;
  stopMusic: () => void;
  downloadAudioTrack: (item: AudioItem) => Promise<{ ok: boolean; message: string }>;
  updateReminderPrefs: (prefs: Partial<ReminderPreferences>) => Promise<string | null>;
}

const MobileStateContext = createContext<MobileStateContextValue | null>(null);
const DEBOUNCE_MS = 160;

export function MobileStateProvider({ children }: { children: React.ReactNode }) {
  const { audioTracks, getAudioById, getMantraBySlug } = useDevotionalContent();
  const [state, setState] = useState<MobilePersistedState>(DEFAULT_MOBILE_STATE);
  const [hydratedStorage, setHydratedStorage] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [syncNotice, setSyncNotice] = useState<NoticeDescriptor | null>(null);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [wasSessionRestored, setWasSessionRestored] = useState(false);

  // Start idle: the player preloads the last track on launch, which would otherwise read as
  // "paused" and pop up the mini player before the user has played anything.
  const [audioStatusOverride, setAudioStatusOverride] = useState<AudioPlaybackStatus | null>('idle');
  const [audioError, setAudioError] = useState<NoticeDescriptor | null>(null);
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);
  const [realSubscription, setRealSubscription] = useState<SubscriptionRecord | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState<boolean>(false);
  const [hasSkippedPaywall, setHasSkippedPaywall] = useState<boolean>(false);
  const devSimEnabled = isDevTestingEnabled();
  const [devSimState, setDevSimState] = useState<DevSubscriptionSimulationState>('real');
  const [devRefundStatus, setDevRefundStatus] = useState<AuthRefundStatus>('processed');
  const stateRef = useRef<MobilePersistedState>(DEFAULT_MOBILE_STATE);
  stateRef.current = state;
  const lastTapAtRef = useRef<number>(0);
  const handledFinishRef = useRef<boolean>(false);
  const initialSessionDoneRef = useRef<boolean>(false);
  const hydratingUserRef = useRef<string | null>(null);

  // Load persisted mobile AsyncStorage state (+ dev simulator state if dev build) on launch
  useEffect(() => {
    let active = true;
    void loadMobileState().then(async (loaded) => {
      if (!active) return;
      const queue = await loadPendingJaapQueue();
      if (devSimEnabled) {
        const sim = await loadDevSimulationCache();
        if (sim && active) {
          setDevSimState(sim.state);
          setDevRefundStatus(sim.refundStatus);
        }
      }
      setState(loaded);
      setPendingSyncCount(queue.length);
      setWasSessionRestored(loaded.activeJaap.count > 0 && !loaded.activeJaap.isCompleted);
      setHydratedStorage(true);
    });
    return () => {
      active = false;
    };
  }, [devSimEnabled]);

  useEffect(() => {
    if (!hydratedStorage) return;
    void saveMobileState(state);
  }, [hydratedStorage, state]);

  // Configure background playback & exclusive audio focus on Android/iOS
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
      allowsRecording: false,
      shouldRouteThroughEarpiece: false,
    }).catch(() => {
      // Ignore audio mode error on unsupported environments (e.g. web preview)
    });
  }, []);

  const activeTrackId = state.musicPrefs.activeTrackId;
  const activeAudioItem = getAudioById(activeTrackId) ?? audioTracks[0];
  // expo-audio re-creates (and releases) the player whenever the hook's source changes, which
  // would stop playback right after a track switch. Freeze the initial source; switching is done
  // with player.replace() in selectTrack/toggleMusicPlay.
  const [initialSource] = useState(() => resolveMobileAudioSource(activeAudioItem?.filePath));
  const player = useAudioPlayer(initialSource, { updateInterval: 400, keepAudioSessionActive: true });
  const playerStatus = useAudioPlayerStatus(player);

  useEffect(() => {
    player.volume = state.musicPrefs.volume;
  }, [player, state.musicPrefs.volume]);

  useEffect(() => {
    try {
      player.setPlaybackRate(state.musicPrefs.playbackRate);
    } catch {
      // Ignore transient playback rate changes while unloaded
    }
  }, [player, state.musicPrefs.playbackRate]);

  const recordRecentPlay = useCallback((audioId: string, positionSeconds: number) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const filtered = prev.recentAudioPlays.filter((r) => r.audioId !== audioId);
      const updated: RecentAudioPlay[] = [
        { audioId, lastPositionSeconds: Math.max(0, Math.floor(positionSeconds)), playedAt: nowIso },
        ...filtered,
      ].slice(0, 15);
      return { ...prev, recentAudioPlays: updated };
    });
  }, []);

  const selectTrack = useCallback(
    (trackId: string, autoPlay = true, resumeSeconds?: number) => {
      const track = getAudioById(trackId);
      const source = resolveMobileAudioSource(track?.filePath);
      if (!track || !source || track.availabilityStatus !== 'AVAILABLE') {
        player.pause();
        setAudioStatusOverride('unavailable');
        setAudioError({ key: 'audioComingSoon' });
        return;
      }

      setAudioStatusOverride('loading');
      setAudioError(null);
      handledFinishRef.current = false;

      setState((prev) => ({
        ...prev,
        musicPrefs: { ...prev.musicPrefs, activeTrackId: trackId },
      }));

      try {
        player.pause();
        player.replace(source);
        player.volume = state.musicPrefs.volume;
        player.setActiveForLockScreen(true, {
          title: track.titleHindi,
          artist: track.deityNameHindi,
          albumTitle: 'DainikMantra Bhakti',
        });

        if (typeof resumeSeconds === 'number' && resumeSeconds > 0) {
          void player.seekTo(resumeSeconds);
        }

        if (autoPlay) {
          player.play();
          setAudioStatusOverride(null);
          recordRecentPlay(track.id, resumeSeconds ?? 0);
        } else {
          setAudioStatusOverride('paused');
        }
      } catch {
        setAudioStatusOverride('error');
        setAudioError({ key: 'audioLoadError' });
      }
    },
    [getAudioById, player, recordRecentPlay, state.musicPrefs.volume]
  );

  const playNextTrack = useCallback(
    (playlistAudioIds?: string[]) => {
      const pool =
        playlistAudioIds && playlistAudioIds.length > 0
          ? playlistAudioIds.map((id) => getAudioById(id)).filter((x): x is AudioItem => Boolean(x))
          : audioTracks;
      if (pool.length === 0) return;

      if (state.musicPrefs.shuffleOn && pool.length > 1) {
        const candidates = pool.filter((item) => item.id !== activeTrackId);
        const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
        selectTrack(pick.id, true);
        return;
      }

      const idx = pool.findIndex((t) => t.id === activeTrackId);
      const next = pool[(idx + 1) % pool.length];
      selectTrack(next.id, true);
    },
    [activeTrackId, audioTracks, getAudioById, selectTrack, state.musicPrefs.shuffleOn]
  );

  const playPrevTrack = useCallback(
    (playlistAudioIds?: string[]) => {
      const pool =
        playlistAudioIds && playlistAudioIds.length > 0
          ? playlistAudioIds.map((id) => getAudioById(id)).filter((x): x is AudioItem => Boolean(x))
          : audioTracks;
      if (pool.length === 0) return;

      const idx = pool.findIndex((t) => t.id === activeTrackId);
      const prevIdx = (idx - 1 + pool.length) % pool.length;
      selectTrack(pool[prevIdx].id, true);
    },
    [activeTrackId, audioTracks, getAudioById, selectTrack]
  );

  // Handle track completion according to Repeat Mode
  useEffect(() => {
    if (playerStatus.didJustFinish && !handledFinishRef.current) {
      handledFinishRef.current = true;
      if (state.musicPrefs.repeatMode === 'one') {
        void player.seekTo(0).then(() => {
          player.play();
          handledFinishRef.current = false;
        });
      } else if (state.musicPrefs.repeatMode === 'all') {
        playNextTrack();
      } else {
        setAudioStatusOverride('paused');
      }
    } else if (!playerStatus.didJustFinish && playerStatus.playing) {
      handledFinishRef.current = false;
    }
  }, [player, playerStatus.didJustFinish, playerStatus.playing, playNextTrack, state.musicPrefs.repeatMode]);

  const audioStatus: AudioPlaybackStatus = audioStatusOverride
    ? audioStatusOverride
    : playerStatus.isBuffering
      ? 'loading'
      : playerStatus.playing
        ? 'playing'
        : playerStatus.isLoaded
          ? 'paused'
          : 'idle';

  const toggleMusicPlay = useCallback(() => {
    const track = getAudioById(activeTrackId);
    const source = resolveMobileAudioSource(track?.filePath);
    if (!track || !source || track.availabilityStatus !== 'AVAILABLE') {
      setAudioStatusOverride('unavailable');
      setAudioError({ key: 'audioComingSoon' });
      return;
    }

    setAudioStatusOverride(null);
    setAudioError(null);

    if (playerStatus.playing) {
      player.pause();
      recordRecentPlay(track.id, playerStatus.currentTime || 0);
      setAudioStatusOverride('paused');
    } else {
      if (!playerStatus.isLoaded) {
        player.replace(source);
      }
      player.setActiveForLockScreen(true, {
        title: track.titleHindi,
        artist: track.deityNameHindi,
        albumTitle: 'DainikMantra Bhakti',
      });
      player.play();
      recordRecentPlay(track.id, playerStatus.currentTime || 0);
    }
  }, [activeTrackId, getAudioById, player, playerStatus.currentTime, playerStatus.isLoaded, playerStatus.playing, recordRecentPlay]);

  const seekMusic = useCallback(
    (seconds: number) => {
      if (!Number.isFinite(seconds)) return;
      const clamped = Math.max(0, Math.min(playerStatus.duration || seconds, seconds));
      void player.seekTo(clamped);
    },
    [player, playerStatus.duration]
  );

  const setMusicVolume = useCallback((vol: number) => {
    const safeVol = Math.min(1, Math.max(0, vol));
    setState((prev) => ({
      ...prev,
      musicPrefs: { ...prev.musicPrefs, volume: safeVol },
    }));
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setState((prev) => {
      const order: MusicRepeatMode[] = ['one', 'all', 'off'];
      const next = order[(order.indexOf(prev.musicPrefs.repeatMode) + 1) % order.length];
      return { ...prev, musicPrefs: { ...prev.musicPrefs, repeatMode: next } };
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      musicPrefs: { ...prev.musicPrefs, shuffleOn: !prev.musicPrefs.shuffleOn },
    }));
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setState((prev) => ({
      ...prev,
      musicPrefs: { ...prev.musicPrefs, playbackRate: rate },
    }));
  }, []);

  const stopMusic = useCallback(() => {
    if (activeAudioItem) {
      recordRecentPlay(activeAudioItem.id, playerStatus.currentTime || 0);
    }
    player.pause();
    void player.seekTo(0);
    player.clearLockScreenControls();
    setAudioStatusOverride('idle');
    setIsFullPlayerOpen(false);
  }, [activeAudioItem, player, playerStatus.currentTime, recordRecentPlay]);

  const toggleFavoriteAudio = useCallback((audioId: string) => {
    setState((prev) => {
      const exists = prev.favoriteAudioIds.includes(audioId);
      return {
        ...prev,
        favoriteAudioIds: exists
          ? prev.favoriteAudioIds.filter((id) => id !== audioId)
          : [...prev.favoriteAudioIds, audioId],
      };
    });
  }, []);

  const isFavoriteAudio = useCallback(
    (audioId: string) => state.favoriteAudioIds.includes(audioId),
    [state.favoriteAudioIds]
  );

  const createPlaylist = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean) return;
    const pl: UserPlaylist = {
      id: `pl-${Date.now()}`,
      name: clean,
      audioIds: [],
      createdAt: getIstDateContext().isoDateIst,
    };
    setState((prev) => ({ ...prev, userPlaylists: [...prev.userPlaylists, pl] }));
  }, []);

  const addAudioToPlaylist = useCallback((playlistId: string, audioId: string) => {
    setState((prev) => ({
      ...prev,
      userPlaylists: prev.userPlaylists.map((pl) =>
        pl.id === playlistId && !pl.audioIds.includes(audioId)
          ? { ...pl, audioIds: [...pl.audioIds, audioId] }
          : pl
      ),
    }));
  }, []);

  const removeAudioFromPlaylist = useCallback((playlistId: string, audioId: string) => {
    setState((prev) => ({
      ...prev,
      userPlaylists: prev.userPlaylists.map((pl) =>
        pl.id === playlistId ? { ...pl, audioIds: pl.audioIds.filter((id) => id !== audioId) } : pl
      ),
    }));
  }, []);

  // Auth lifecycle, profile & subscription hydration
  const loadSubscriptionForUser = useCallback(async (userId: string, phone?: string | null) => {
    setSubscriptionLoading(true);
    const cached = await loadSubscriptionCache(userId);
    if (cached) {
      setRealSubscription(cached);
    }
    const res = await fetchUserSubscription(userId, phone);
    if (res.subscription) {
      setRealSubscription(res.subscription);
      void saveSubscriptionCache(res.subscription);
    } else if (!cached) {
      setRealSubscription(null);
    }
    setSubscriptionLoading(false);
  }, []);

  const hydrateAuthenticatedUser = useCallback(
    async (userId: string, email: string, phoneNumber: string, fullName: string) => {
      if (hydratingUserRef.current === userId) return;
      hydratingUserRef.current = userId;
      try {
        const flushRes = await flushPendingJaapSessions(userId);
        setPendingSyncCount(flushRes.remainingCount);

        const [cloud] = await Promise.all([
          fetchCloudUserState(userId, email, phoneNumber, fullName),
          loadSubscriptionForUser(userId, phoneNumber),
        ]);

        if (cloud.data) {
          const cloudData = cloud.data;
          const pendingLocal = await loadPendingJaapQueue();
          // Language precedence: an unsynced local choice (guest/offline) or a missing cloud
          // preference keeps the local language and is pushed up; otherwise the cloud wins
          // so a choice made on another device (web/Android) is applied here.
          const localSnap = stateRef.current;
          const keepLocalLanguage = localSnap.languagePendingSync || !cloudData.hasCloudLanguage;
          const resolvedLanguage = keepLocalLanguage
            ? localSnap.preferredLanguage
            : cloudData.profile.preferredLanguage;
          setState((prev) => {
            const mergedMap = new Map<string, JaapSessionRecord>();
            cloudData.jaapHistory.forEach((rec) => mergedMap.set(rec.id, rec));
            pendingLocal.forEach((rec) => mergedMap.set(rec.id, rec));
            const mergedHistory = Array.from(mergedMap.values())
              .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
              .slice(0, 50);

            return {
              ...prev,
              preferredLanguage: resolvedLanguage,
              languagePendingSync: keepLocalLanguage,
              user: { ...cloudData.profile, preferredLanguage: resolvedLanguage },
              selectedRashi: cloudData.profile.selectedRashi,
              favoriteSlugs: cloudData.favoriteSlugs,
              jaapHistory: mergedHistory,
              reminderPrefs: cloudData.reminderPrefs,
            };
          });
          if (keepLocalLanguage) {
            void syncProfileAndPreferences(
              userId,
              { email, phoneNumber },
              { preferredLanguage: resolvedLanguage }
            ).then((res) => {
              if (res.ok) {
                setState((prev) =>
                  prev.preferredLanguage === resolvedLanguage
                    ? { ...prev, languagePendingSync: false }
                    : prev
                );
              }
            });
          }
          setSyncNotice(
            flushRes.syncedCount > 0
              ? { key: 'syncOfflineJaapSynced', params: { count: flushRes.syncedCount } }
              : null
          );
        } else if (cloud.error) {
          setState((prev) => ({
            ...prev,
            user: {
              id: userId,
              fullName: fullName || 'साधक',
              email,
              phoneNumber: phoneNumber || undefined,
              preferredLanguage: prev.preferredLanguage ?? prev.user?.preferredLanguage ?? 'hi',
              selectedRashi: prev.selectedRashi,
            },
          }));
          setSyncNotice(rawNotice(cloud.error));
        }
      } finally {
        hydratingUserRef.current = null;
      }
    },
    [loadSubscriptionForUser]
  );

  const refreshSubscription = useCallback(async () => {
    const current = stateRef.current.user;
    if (!current) return;
    await loadSubscriptionForUser(current.id, current.phoneNumber ?? null);
  }, [loadSubscriptionForUser]);

  const refreshUserFromCloud = useCallback(async () => {
    const session = await getCurrentSession();
    if (session?.user) {
      const metaName =
        typeof session.user.user_metadata?.full_name === 'string'
          ? session.user.user_metadata.full_name
          : 'साधक';
      await hydrateAuthenticatedUser(
        session.user.id,
        session.user.email ?? '',
        session.user.phone ?? '',
        metaName
      );
    }
  }, [hydrateAuthenticatedUser]);

  // Wait for AsyncStorage hydration so cloud data (incl. language) is never overwritten
  // by the late-arriving local snapshot, and the first frame uses the saved language.
  useEffect(() => {
    if (!hydratedStorage) return;
    let active = true;
    void getCurrentSession().then(async (session) => {
      if (!active) return;
      initialSessionDoneRef.current = true;
      if (session?.user) {
        const metaName =
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name
            : 'साधक';
        await hydrateAuthenticatedUser(
          session.user.id,
          session.user.email ?? '',
          session.user.phone ?? '',
          metaName
        );
      } else {
        setState((prev) => (prev.user ? { ...prev, user: null } : prev));
        setRealSubscription(null);
      }
      if (active) setAuthLoading(false);
    });

    const unsub = subscribeAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'INITIAL_SESSION' && initialSessionDoneRef.current) {
        return;
      }
      if (session?.user) {
        const metaName =
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name
            : 'साधक';
        void hydrateAuthenticatedUser(
          session.user.id,
          session.user.email ?? '',
          session.user.phone ?? '',
          metaName
        );
      } else {
        setState((prev) => ({ ...prev, user: null }));
        setRealSubscription(null);
        setHasSkippedPaywall(false);
        void saveSubscriptionCache(null);
        setSyncNotice(null);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      unsub();
    };
  }, [hydrateAuthenticatedUser, hydratedStorage]);

  const syncPendingNow = useCallback(async () => {
    const currentUser = stateRef.current.user;
    if (!currentUser) return;
    const res = await flushPendingJaapSessions(currentUser.id);
    setPendingSyncCount(res.remainingCount);
    if (res.syncedCount > 0) {
      setSyncNotice({ key: 'syncOfflineJaapSynced', params: { count: res.syncedCount } });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((netState) => {
      const offline = netState.isConnected === false;
      setIsOffline(offline);
      if (!offline && stateRef.current.user) {
        void syncPendingNow();
      }
    });
    return () => unsubscribe();
  }, [syncPendingNow]);

  const logoutSession = useCallback(async () => {
    await logoutUser();
    // Do not leave the previous account's private data visible on a shared device.
    setState((prev) => ({ ...prev, user: null, favoriteSlugs: [], jaapHistory: [] }));
    setRealSubscription(null);
    setHasSkippedPaywall(false);
    if (devSimEnabled) {
      setDevSimState('real');
      void saveDevSimulationCache({ state: 'real', refundStatus: 'processed' });
    }
    void saveSubscriptionCache(null);
    setSyncNotice(null);
  }, [devSimEnabled]);

  const deleteAccount = useCallback(async () => {
    const currentUser = stateRef.current.user;
    const res = await deleteMyAccount();
    if (!res.ok) return res;
    if (currentUser) {
      const queue = await loadPendingJaapQueue();
      const others = queue.filter((item) => item.ownerUserId !== currentUser.id);
      await savePendingJaapQueue(others);
      setPendingSyncCount(others.length);
    }
    void syncDailyReminderSchedules(DEFAULT_MOBILE_STATE.reminderPrefs).catch(() => {
      // Cancelling reminders is best-effort; the account itself is already deleted.
    });
    // Everything personal goes; only the chosen language stays on the device.
    setState((prev) => ({
      ...DEFAULT_MOBILE_STATE,
      preferredLanguage: prev.preferredLanguage,
      musicPrefs: prev.musicPrefs,
    }));
    setRealSubscription(null);
    void saveSubscriptionCache(null);
    setSyncNotice(null);
    return res;
  }, []);

  const setDevSimulation = useCallback(
    (next: DevSubscriptionSimulationState, refundStatus?: AuthRefundStatus) => {
      if (!devSimEnabled) return;
      const nextRefund = refundStatus ?? devRefundStatus;
      setDevSimState(next);
      if (refundStatus) setDevRefundStatus(refundStatus);
      setHasSkippedPaywall(false);
      void saveDevSimulationCache({ state: next, refundStatus: nextRefund });
    },
    [devRefundStatus, devSimEnabled]
  );

  const skipPaywallForSession = useCallback(() => setHasSkippedPaywall(true), []);
  const resetPaywallSkip = useCallback(() => setHasSkippedPaywall(false), []);

  const updatePreferences = useCallback(
    (prefs: { fullName?: string; preferredLanguage?: AppLanguage; selectedRashi?: RashiKey }) => {
      const languageChanged = prefs.preferredLanguage !== undefined;
      setState((prev) => ({
        ...prev,
        preferredLanguage: prefs.preferredLanguage ?? prev.preferredLanguage,
        // Marked pending until Supabase confirms; guests keep it pending so it is pushed on login.
        languagePendingSync: languageChanged ? true : prev.languagePendingSync,
        selectedRashi: prefs.selectedRashi ?? prev.selectedRashi,
        user: prev.user
          ? {
              ...prev.user,
              fullName: prefs.fullName ?? prev.user.fullName,
              preferredLanguage: prefs.preferredLanguage ?? prev.user.preferredLanguage,
              selectedRashi: prefs.selectedRashi ?? prev.user.selectedRashi,
            }
          : null,
      }));
      const currentUser = stateRef.current.user;
      if (currentUser) {
        void syncProfileAndPreferences(
          currentUser.id,
          { email: currentUser.email, phoneNumber: currentUser.phoneNumber },
          prefs
        ).then((res) => {
          if (!res.ok && res.error) {
            setSyncNotice({ key: 'syncPreferenceError', params: { error: res.error } });
            return;
          }
          if (res.ok && languageChanged) {
            setState((prev) =>
              prev.preferredLanguage === prefs.preferredLanguage
                ? { ...prev, languagePendingSync: false }
                : prev
            );
          }
        });
      }
    },
    []
  );

  const setLanguage = useCallback(
    (language: AppLanguage) => {
      // Switch service-level language immediately so rescheduled reminders use it.
      setActiveLanguage(language);
      updatePreferences({ preferredLanguage: language });
      const reminders = stateRef.current.reminderPrefs;
      if (reminders.dailyPoojaEnabled || reminders.dailyMantraEnabled) {
        void syncDailyReminderSchedules(reminders).catch(() => {
          // Reminder text refresh is best-effort; existing schedules remain active.
        });
      }
    },
    [updatePreferences]
  );

  const setSelectedRashi = useCallback(
    (rashi: RashiKey) => {
      setState((prev) => ({
        ...prev,
        selectedRashi: rashi,
        user: prev.user ? { ...prev.user, selectedRashi: rashi } : null,
      }));
      if (state.user) {
        void syncProfileAndPreferences(
          state.user.id,
          { email: state.user.email, phoneNumber: state.user.phoneNumber },
          { selectedRashi: rashi }
        );
      }
    },
    [state.user]
  );

  const toggleFavorite = useCallback((slug: string) => {
    // Read the latest state (not a render-time closure) so rapid taps never lose an update.
    const snap = stateRef.current;
    const exists = snap.favoriteSlugs.includes(slug);
    const nextFavorites = exists
      ? snap.favoriteSlugs.filter((item) => item !== slug)
      : [...snap.favoriteSlugs, slug];
    stateRef.current = { ...snap, favoriteSlugs: nextFavorites };
    setState((prev) => ({ ...prev, favoriteSlugs: nextFavorites }));
    if (snap.user) {
      void syncFavouriteMantra(snap.user.id, slug, !exists).then((res) => {
        if (!res.ok && res.error) {
          setSyncNotice({ key: 'syncFavouriteError', params: { error: res.error } });
        }
      });
    }
  }, []);

  // Jaap counter operations
  const computeTotalElapsed = (jaap: ActiveJaapState, nowMs: number): number => {
    if (jaap.isPaused || !jaap.lastResumedAtMs) return jaap.elapsedSeconds;
    return jaap.elapsedSeconds + Math.max(0, Math.round((nowMs - jaap.lastResumedAtMs) / 1000));
  };

  const setActiveJaapMantra = useCallback(
    (slug: string, suggestedTarget = 108) => {
      const nowMs = Date.now();
      const { isoDateIst } = getIstDateContext(new Date(nowMs));

      setState((prev) => {
        if (prev.activeJaap.mantraSlug === slug) return prev;
        let nextHistory = prev.jaapHistory;
        if (prev.activeJaap.count > 0 && !prev.activeJaap.isCompleted) {
          const previousMantra = getMantraBySlug(prev.activeJaap.mantraSlug);
          const totalDuration = Math.max(1, computeTotalElapsed(prev.activeJaap, nowMs));
          const interrupted: JaapSessionRecord = {
            id: `jaap-int-${nowMs}`,
            mantraSlug: prev.activeJaap.mantraSlug,
            mantraTitleHindi: previousMantra?.titleHindi ?? prev.activeJaap.mantraSlug,
            targetCount: prev.activeJaap.target,
            completedCount: prev.activeJaap.count,
            status: 'in_progress',
            durationSeconds: totalDuration,
            dateIst: isoDateIst,
            updatedAt: new Date(nowMs).toISOString(),
          };
          nextHistory = [interrupted, ...prev.jaapHistory].slice(0, 50);
        }
        return {
          ...prev,
          jaapHistory: nextHistory,
          activeJaap: {
            mantraSlug: slug,
            count: 0,
            target: suggestedTarget,
            elapsedSeconds: 0,
            isPaused: false,
            isCompleted: false,
            startedAtMs: null,
            lastResumedAtMs: null,
          },
        };
      });
      setWasSessionRestored(false);
    },
    [getMantraBySlug]
  );

  const setActiveJaapTarget = useCallback((target: number) => {
    const safeTarget = Math.max(1, Math.min(10008, Math.floor(target)));
    setState((prev) => ({
      ...prev,
      activeJaap: {
        ...prev.activeJaap,
        target: safeTarget,
        isCompleted: prev.activeJaap.count >= safeTarget,
      },
    }));
  }, []);

  const incrementJaap = useCallback(
    (mantraTitleHindi: string): boolean => {
      const nowMs = Date.now();
      if (nowMs - lastTapAtRef.current < DEBOUNCE_MS) return false;
      lastTapAtRef.current = nowMs;
      const snap = stateRef.current;
      // A completed round must not keep counting (109/108) or create duplicate completed records.
      if (snap.activeJaap.isPaused || snap.activeJaap.isCompleted) return false;

      const { isoDateIst } = getIstDateContext(new Date(nowMs));
      const willComplete = snap.activeJaap.count + 1 === snap.activeJaap.target;
      const completedRecord: JaapSessionRecord | null = willComplete
        ? {
            id: `jaap-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
            mantraSlug: snap.activeJaap.mantraSlug,
            mantraTitleHindi,
            targetCount: snap.activeJaap.target,
            completedCount: snap.activeJaap.count + 1,
            status: 'completed',
            durationSeconds: Math.max(
              1,
              computeTotalElapsed(
                { ...snap.activeJaap, lastResumedAtMs: snap.activeJaap.lastResumedAtMs ?? nowMs },
                nowMs
              )
            ),
            dateIst: isoDateIst,
            updatedAt: new Date(nowMs).toISOString(),
          }
        : null;

      if (snap.vibrationEnabled) {
        if (willComplete) {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        } else {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      }

      setState((prev) => {
        if (prev.activeJaap.isPaused || prev.activeJaap.isCompleted) return prev;
        const startedAtMs = prev.activeJaap.startedAtMs ?? nowMs;
        const lastResumedAtMs = prev.activeJaap.lastResumedAtMs ?? nowMs;
        const nextCount = prev.activeJaap.count + 1;
        const reachedTarget = nextCount >= prev.activeJaap.target;
        const totalDuration = Math.max(
          1,
          computeTotalElapsed({ ...prev.activeJaap, lastResumedAtMs }, nowMs)
        );

        let updatedHistory = prev.jaapHistory;
        if (completedRecord && nextCount === prev.activeJaap.target) {
          updatedHistory = [completedRecord, ...prev.jaapHistory].slice(0, 50);
        }

        return {
          ...prev,
          jaapHistory: updatedHistory,
          activeJaap: {
            ...prev.activeJaap,
            count: nextCount,
            elapsedSeconds: reachedTarget ? totalDuration : prev.activeJaap.elapsedSeconds,
            isCompleted: reachedTarget,
            startedAtMs,
            lastResumedAtMs: reachedTarget ? null : lastResumedAtMs,
          },
        };
      });

      if (completedRecord && snap.user) {
        void syncJaapSessionToCloud(snap.user.id, completedRecord).then(async (res) => {
          const q = await loadPendingJaapQueue();
          setPendingSyncCount(q.length);
          if (!res.ok && res.error) {
            setSyncNotice(rawNotice(res.error));
          } else {
            setSyncNotice(null);
          }
        });
      }

      setWasSessionRestored(false);
      return true;
    },
    []
  );

  const undoJaap = useCallback(() => {
    setState((prev) => {
      // A completed round is already recorded (and synced); start a fresh round instead.
      if (prev.activeJaap.isCompleted) return prev;
      const nextCount = Math.max(0, prev.activeJaap.count - 1);
      return {
        ...prev,
        activeJaap: {
          ...prev.activeJaap,
          count: nextCount,
          isCompleted: nextCount >= prev.activeJaap.target,
        },
      };
    });
  }, []);

  const resetJaap = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeJaap: {
        ...prev.activeJaap,
        count: 0,
        elapsedSeconds: 0,
        isPaused: false,
        isCompleted: false,
        startedAtMs: null,
        lastResumedAtMs: null,
      },
    }));
    setWasSessionRestored(false);
  }, []);

  const pauseJaap = useCallback(() => {
    const nowMs = Date.now();
    setState((prev) => ({
      ...prev,
      activeJaap: {
        ...prev.activeJaap,
        elapsedSeconds: computeTotalElapsed(prev.activeJaap, nowMs),
        isPaused: true,
        lastResumedAtMs: null,
      },
    }));
  }, []);

  const resumeJaap = useCallback(() => {
    const nowMs = Date.now();
    setState((prev) => ({
      ...prev,
      activeJaap: {
        ...prev.activeJaap,
        isPaused: false,
        startedAtMs: prev.activeJaap.startedAtMs ?? nowMs,
        lastResumedAtMs: nowMs,
      },
    }));
    setWasSessionRestored(false);
  }, []);

  const startFreshJaapRound = useCallback(() => {
    resetJaap();
  }, [resetJaap]);

  const toggleVibration = useCallback(() => {
    setState((prev) => ({ ...prev, vibrationEnabled: !prev.vibrationEnabled }));
  }, []);

  const dismissRestoredNotice = useCallback(() => setWasSessionRestored(false), []);

  const updateReminderPrefs = useCallback(
    async (prefs: Partial<ReminderPreferences>): Promise<string | null> => {
      const nextPrefs: ReminderPreferences = {
        ...state.reminderPrefs,
        ...prefs,
        updatedAt: getIstDateContext().isoDateIst,
      };
      setState((prev) => ({ ...prev, reminderPrefs: nextPrefs }));

      if (state.user) {
        void syncProfileAndPreferences(
          state.user.id,
          { email: state.user.email, phoneNumber: state.user.phoneNumber },
          {
            dailyPoojaEnabled: nextPrefs.dailyPoojaEnabled,
            dailyMantraEnabled: nextPrefs.dailyMantraEnabled,
            preferredTime: nextPrefs.preferredTime,
          }
        );
      }

      const scheduleRes = await syncDailyReminderSchedules(nextPrefs);
      return scheduleRes.message;
    },
    [state.reminderPrefs, state.user]
  );

  const effectiveUser = useMemo<DemoUser | null>(() => {
    if (devSimEnabled && devSimState === 'unauthenticated') {
      return null;
    }
    if (state.user) return state.user;
    if (devSimEnabled && devSimState !== 'real') {
      return {
        id: 'dev-sim-user',
        fullName: 'QA साधक (Dev Simulation)',
        email: '',
        phoneNumber: '+919876543210',
        preferredLanguage: state.preferredLanguage,
        selectedRashi: state.selectedRashi,
      };
    }
    return null;
  }, [devSimEnabled, devSimState, state.preferredLanguage, state.selectedRashi, state.user]);

  const effectiveSubscription = useMemo<SubscriptionRecord | null>(() => {
    if (!devSimEnabled || devSimState === 'real') return realSubscription;
    if (devSimState === 'unauthenticated') return null;
    return buildSimulatedSubscription({
      userId: effectiveUser?.id ?? 'dev-sim-user',
      phoneNumber: effectiveUser?.phoneNumber ?? '+919876543210',
      status: devSimState,
      refundStatus: devRefundStatus,
    });
  }, [devRefundStatus, devSimEnabled, devSimState, effectiveUser?.id, effectiveUser?.phoneNumber, realSubscription]);

  const hasPremiumAccess = useMemo(
    () =>
      !FEATURES.paidSubscriptions ||
      Boolean(effectiveUser && hasActiveSubscriptionAccess(effectiveSubscription)),
    [effectiveSubscription, effectiveUser]
  );

  const openFullPlayer = useCallback(() => setIsFullPlayerOpen(true), []);
  const closeFullPlayer = useCallback(() => setIsFullPlayerOpen(false), []);
  const isFavorite = useCallback((slug: string) => state.favoriteSlugs.includes(slug), [state.favoriteSlugs]);

  const contextValue = useMemo<MobileStateContextValue>(
    () => ({
      user: effectiveUser,
      authLoading,
      subscription: effectiveSubscription,
      subscriptionLoading,
      hasPremiumAccess,
      hasSkippedPaywall,
      isOffline,
      syncNotice: syncNotice
        ? translate(state.preferredLanguage, syncNotice.key, syncNotice.params)
        : null,
      pendingSyncCount,
      language: state.preferredLanguage,
      selectedRashi: state.selectedRashi,
      favoriteSlugs: state.favoriteSlugs,
      favoriteAudioIds: state.favoriteAudioIds,
      recentAudioPlays: state.recentAudioPlays,
      userPlaylists: state.userPlaylists,
      jaapHistory: state.jaapHistory,
      activeJaap: state.activeJaap,
      wasSessionRestored,
      vibrationEnabled: state.vibrationEnabled,
      activeTrackId,
      activeAudioItem,
      audioStatus,
      audioError: audioError
        ? translate(state.preferredLanguage, audioError.key, audioError.params)
        : null,
      audioCurrentTime: playerStatus.currentTime || 0,
      audioDuration: playerStatus.duration || activeAudioItem?.durationSeconds || 0,
      musicVolume: state.musicPrefs.volume,
      repeatMode: state.musicPrefs.repeatMode,
      shuffleOn: state.musicPrefs.shuffleOn,
      playbackRate: state.musicPrefs.playbackRate,
      isFullPlayerOpen,
      reminderPrefs: state.reminderPrefs,
      devSimEnabled,
      devSimState,
      devRefundStatus,
      setDevSimulation,
      skipPaywallForSession,
      resetPaywallSkip,
      logoutSession,
      deleteAccount,
      syncPendingNow,
      refreshUserFromCloud,
      refreshSubscription,
      updatePreferences,
      setLanguage,
      setSelectedRashi,
      toggleFavorite,
      isFavorite,
      toggleFavoriteAudio,
      isFavoriteAudio,
      createPlaylist,
      addAudioToPlaylist,
      removeAudioFromPlaylist,
      setActiveJaapMantra,
      setActiveJaapTarget,
      incrementJaap,
      undoJaap,
      resetJaap,
      pauseJaap,
      resumeJaap,
      startFreshJaapRound,
      toggleVibration,
      dismissRestoredNotice,
      selectTrack,
      toggleMusicPlay,
      playNextTrack,
      playPrevTrack,
      seekMusic,
      setMusicVolume,
      cycleRepeatMode,
      toggleShuffle,
      setPlaybackRate,
      openFullPlayer,
      closeFullPlayer,
      stopMusic,
      downloadAudioTrack: downloadAndSaveMobileAudio,
      updateReminderPrefs,
    }),
    [
      state,
      effectiveUser,
      authLoading,
      effectiveSubscription,
      subscriptionLoading,
      hasPremiumAccess,
      hasSkippedPaywall,
      isOffline,
      syncNotice,
      pendingSyncCount,
      wasSessionRestored,
      activeTrackId,
      activeAudioItem,
      audioStatus,
      audioError,
      playerStatus.currentTime,
      playerStatus.duration,
      isFullPlayerOpen,
      devSimEnabled,
      devSimState,
      devRefundStatus,
      setDevSimulation,
      skipPaywallForSession,
      resetPaywallSkip,
      logoutSession,
      deleteAccount,
      syncPendingNow,
      refreshUserFromCloud,
      refreshSubscription,
      updatePreferences,
      setLanguage,
      setSelectedRashi,
      toggleFavorite,
      isFavorite,
      toggleFavoriteAudio,
      isFavoriteAudio,
      createPlaylist,
      addAudioToPlaylist,
      removeAudioFromPlaylist,
      setActiveJaapMantra,
      setActiveJaapTarget,
      incrementJaap,
      undoJaap,
      resetJaap,
      pauseJaap,
      resumeJaap,
      startFreshJaapRound,
      toggleVibration,
      dismissRestoredNotice,
      selectTrack,
      toggleMusicPlay,
      playNextTrack,
      playPrevTrack,
      seekMusic,
      setMusicVolume,
      cycleRepeatMode,
      toggleShuffle,
      setPlaybackRate,
      openFullPlayer,
      closeFullPlayer,
      stopMusic,
      updateReminderPrefs,
    ]
  );

  return <MobileStateContext.Provider value={contextValue}>{children}</MobileStateContext.Provider>;
}

export function useMobileState() {
  const ctx = useContext(MobileStateContext);
  if (!ctx) throw new Error('useMobileState must be used within MobileStateProvider');
  return ctx;
}
