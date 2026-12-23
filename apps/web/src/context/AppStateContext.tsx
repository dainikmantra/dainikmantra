import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  getIstDateContext,
  resolveMediaUrl,
  sanitizeDownloadFilename,
  type AppLanguage,
  type AudioItem,
  type DemoUser,
  type JaapSessionRecord,
  type MusicRepeatMode,
  type RashiKey,
  type RecentAudioPlay,
  type ReminderPreferences,
  type UserPlaylist,
  setActiveLanguage,
  translate,
  type TranslationKey,
  type TranslationParams,
} from '@dainikmantra/shared';
import { useDevotionalContent } from './ContentContext';
import {
  getCurrentSession,
  logoutUser,
  subscribeAuthStateChange,
} from '../services/authService';
import { deleteMyAccount } from '../services/accountService';
import {
  fetchCloudUserState,
  flushPendingJaapSessions,
  loadPendingJaapQueue,
  savePendingJaapQueue,
  syncFavouriteMantra,
  syncJaapSessionToCloud,
  syncProfileAndPreferences,
} from '../services/userSyncService';
import {
  DEFAULT_APP_STATE,
  loadPersistedAppState,
  savePersistedAppState,
  type ActiveJaapState,
  type DailyDarshanCache,
  type PersistedAppState,
} from '../services/storageService';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'unavailable' | 'error';

/** Notices are stored as translation descriptors so they re-render instantly on language change. */
interface NoticeDescriptor {
  key: TranslationKey;
  params?: TranslationParams;
}

interface AppStateContextValue {
  user: DemoUser | null;
  authLoading: boolean;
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
  storageWarning: string | null;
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
  dailyDarshanCache: DailyDarshanCache | null;
  logoutSession: () => Promise<void>;
  deleteAccount: () => Promise<{ ok: boolean; message: string }>;
  syncPendingNow: () => Promise<void>;
  updatePreferences: (prefs: { fullName?: string; preferredLanguage?: AppLanguage; selectedRashi?: RashiKey }) => void;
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
  updateReminderPrefs: (prefs: Partial<ReminderPreferences>) => void;
  cacheDailyDarshan: (cache: DailyDarshanCache) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);
const DEBOUNCE_MS = 180;

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const { audioTracks, getAudioById, getMantraBySlug } = useDevotionalContent();
  const initialLoad = useRef(loadPersistedAppState());
  const [state, setState] = useState<PersistedAppState>(() => {
    const base = initialLoad.current.state;
    if (base.user?.id === 'demo-user-1') {
      return { ...base, user: null };
    }
    return base;
  });
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [syncNotice, setSyncNotice] = useState<NoticeDescriptor | null>(null);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(() => loadPendingJaapQueue().length);
  const [storageWarning, setStorageWarning] = useState<NoticeDescriptor | null>(
    initialLoad.current.hadStorageError ? { key: 'storageReadError' } : null
  );
  const stateRef = useRef<PersistedAppState>(state);
  stateRef.current = state;
  const [wasSessionRestored, setWasSessionRestored] = useState<boolean>(
    initialLoad.current.state.activeJaap.count > 0 && !initialLoad.current.state.activeJaap.isCompleted
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioPlaybackStatus>('idle');
  const [audioError, setAudioError] = useState<NoticeDescriptor | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);

  const lastTapAtRef = useRef<number>(0);

  const hydrateAuthenticatedUser = useCallback(async (userId: string, email: string, fullName: string) => {
    const flushRes = await flushPendingJaapSessions(userId);
    setPendingSyncCount(flushRes.remainingCount);

    const cloud = await fetchCloudUserState(userId, email, fullName);
    if (cloud.data) {
      const cloudData = cloud.data;
      // Language precedence: an unsynced local choice (guest/offline) or a missing cloud
      // preference keeps the local language and is pushed up; otherwise the cloud wins
      // so a choice made on another device (Android/web) is applied here.
      const localSnap = stateRef.current;
      const keepLocalLanguage = localSnap.languagePendingSync || !cloudData.hasCloudLanguage;
      const resolvedLanguage = keepLocalLanguage
        ? localSnap.preferredLanguage
        : cloudData.profile.preferredLanguage;
      setState((prev) => {
        const mergedHistoryMap = new Map<string, JaapSessionRecord>();
        cloudData.jaapHistory.forEach((rec) => mergedHistoryMap.set(rec.id, rec));
        loadPendingJaapQueue().forEach((rec) => mergedHistoryMap.set(rec.id, rec));
        const mergedHistory = Array.from(mergedHistoryMap.values())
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
        void syncProfileAndPreferences(userId, email, { preferredLanguage: resolvedLanguage }).then((res) => {
          if (res.ok) {
            setState((prev) =>
              prev.preferredLanguage === resolvedLanguage ? { ...prev, languagePendingSync: false } : prev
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
          preferredLanguage: prev.preferredLanguage ?? prev.user?.preferredLanguage ?? 'hi',
          selectedRashi: prev.selectedRashi,
        },
      }));
      setSyncNotice({ key: 'syncProfileIssue', params: { error: cloud.error } });
    }
  }, []);

  useEffect(() => {
    let active = true;

    void getCurrentSession().then(async (session) => {
      if (!active) return;
      if (session?.user) {
        const metaName =
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name
            : 'साधक';
        await hydrateAuthenticatedUser(session.user.id, session.user.email ?? '', metaName);
      } else {
        setState((prev) => (prev.user ? { ...prev, user: null } : prev));
      }
      if (active) setAuthLoading(false);
    });

    const unsubscribe = subscribeAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        const metaName =
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name
            : 'साधक';
        void hydrateAuthenticatedUser(session.user.id, session.user.email ?? '', metaName);
      } else {
        setState((prev) => ({ ...prev, user: null }));
        setSyncNotice(null);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateAuthenticatedUser]);

  const syncPendingNow = useCallback(async () => {
    if (!state.user || state.user.id === 'demo-user-1') return;
    const res = await flushPendingJaapSessions(state.user.id);
    setPendingSyncCount(res.remainingCount);
    if (res.syncedCount > 0) {
      setSyncNotice({ key: 'syncOfflineJaapSynced', params: { count: res.syncedCount } });
    }
  }, [state.user]);

  useEffect(() => {
    const handleOnline = () => {
      void syncPendingNow();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [syncPendingNow]);

  useEffect(() => {
    const ok = savePersistedAppState(state);
    if (!ok) {
      setStorageWarning({ key: 'storageWriteError' });
    }
  }, [state]);

  const activeTrackId = state.musicPrefs.activeTrackId;
  const musicVolume = state.musicPrefs.volume;
  const repeatMode = state.musicPrefs.repeatMode;
  const shuffleOn = state.musicPrefs.shuffleOn;
  const playbackRate = state.musicPrefs.playbackRate;

  const activeAudioItem = getAudioById(activeTrackId) ?? audioTracks[0];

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

  const playTrackElement = useCallback(
    async (trackId: string, resumeSeconds?: number) => {
      const track = getAudioById(trackId);
      const audio = audioRef.current;
      if (!audio) return;

      const resolvedAudioUrl = resolveMediaUrl(track?.filePath);
      if (!track || !resolvedAudioUrl || track.availabilityStatus !== 'AVAILABLE') {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        setAudioStatus('unavailable');
        setAudioError({ key: 'audioComingSoon' });
        setAudioCurrentTime(0);
        setAudioDuration(0);
        return;
      }

      // Always pause any currently playing audio before switching
      audio.pause();
      setAudioError(null);
      setAudioStatus('loading');

      const targetHref = new URL(resolvedAudioUrl, window.location.origin).href;
      if (audio.src !== targetHref) {
        audio.src = resolvedAudioUrl;
        audio.load();
      }
      audio.volume = musicVolume;
      audio.playbackRate = playbackRate;

      if (typeof resumeSeconds === 'number' && resumeSeconds > 0) {
        audio.currentTime = resumeSeconds;
      }

      try {
        await audio.play();
        setAudioStatus('playing');
        recordRecentPlay(track.id, audio.currentTime || 0);
        if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: track.titleHindi,
            artist: track.deityNameHindi,
            album: 'DainikMantra Bhakti Sangeet',
          });
        }
      } catch {
        setAudioStatus('error');
        setAudioError({ key: 'audioPlayError' });
      }
    },
    [musicVolume, playbackRate, recordRecentPlay, getAudioById]
  );

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Initialize single HTMLAudioElement
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleTimeUpdate = () => setAudioCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => setAudioDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const handlePlaying = () => {
      setAudioStatus('playing');
      setAudioError(null);
    };
    const handlePause = () => {
      setAudioStatus((prev) => (prev === 'playing' || prev === 'loading' ? 'paused' : prev));
    };
    const handleError = () => {
      setAudioStatus('error');
      setAudioError({ key: 'audioFileLoadFailed' });
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const selectTrack = useCallback(
    (trackId: string, autoPlay = true, resumeSeconds?: number) => {
      const track = getAudioById(trackId);
      if (!track) {
        if (audioRef.current) audioRef.current.pause();
        setAudioStatus('unavailable');
        setAudioError({ key: 'audioComingSoon' });
        return;
      }

      setState((prev) => ({
        ...prev,
        musicPrefs: { ...prev.musicPrefs, activeTrackId: trackId },
      }));

      if (autoPlay) {
        void playTrackElement(trackId, resumeSeconds);
      } else if (audioRef.current) {
        const resolvedUrl = resolveMediaUrl(track.filePath);
        audioRef.current.pause();
        if (resolvedUrl) {
          audioRef.current.src = resolvedUrl;
          audioRef.current.load();
          setAudioStatus('paused');
          setAudioError(null);
        }
      }
    },
    [playTrackElement, getAudioById]
  );

  const playNextTrack = useCallback(
    (playlistAudioIds?: string[]) => {
      const pool =
        playlistAudioIds && playlistAudioIds.length > 0
          ? playlistAudioIds.map((id) => getAudioById(id)).filter((x): x is AudioItem => Boolean(x))
          : audioTracks;
      if (pool.length === 0) return;

      if (shuffleOn && pool.length > 1) {
        const candidates = pool.filter((item) => item.id !== activeTrackId);
        const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
        selectTrack(pick.id, true);
        return;
      }

      const idx = pool.findIndex((t) => t.id === activeTrackId);
      const next = pool[(idx + 1) % pool.length];
      selectTrack(next.id, true);
    },
    [activeTrackId, audioTracks, getAudioById, selectTrack, shuffleOn]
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

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        void audio.play().catch(() => setAudioStatus('paused'));
      } else if (repeatMode === 'all') {
        playNextTrack();
      } else {
        setAudioStatus('paused');
        setAudioCurrentTime(0);
      }
    };

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [playNextTrack, repeatMode]);

  const toggleMusicPlay = useCallback(() => {
    const track = getAudioById(activeTrackId);
    const audio = audioRef.current;
    if (!track || !audio) {
      setAudioStatus('unavailable');
      setAudioError({ key: 'audioComingSoon' });
      return;
    }

    if (audioStatus === 'playing') {
      audio.pause();
      recordRecentPlay(track.id, audio.currentTime || 0);
      setAudioStatus('paused');
    } else {
      void playTrackElement(track.id);
    }
  }, [activeTrackId, audioStatus, getAudioById, playTrackElement, recordRecentPlay]);

  const seekMusic = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || seconds, seconds));
    setAudioCurrentTime(audio.currentTime);
  }, []);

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
      return {
        ...prev,
        musicPrefs: { ...prev.musicPrefs, repeatMode: next },
      };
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
    if (audioRef.current) {
      if (activeAudioItem) {
        recordRecentPlay(activeAudioItem.id, audioRef.current.currentTime || 0);
      }
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setAudioStatus('idle');
    setAudioCurrentTime(0);
    setIsFullPlayerOpen(false);
  }, [activeAudioItem, recordRecentPlay]);

  const downloadAudioTrack = useCallback(async (item: AudioItem): Promise<{ ok: boolean; message: string }> => {
    const resolvedDownloadUrl = resolveMediaUrl(item.filePath);
    if (!item.downloadPermitted || item.availabilityStatus !== 'AVAILABLE' || !resolvedDownloadUrl) {
      return { ok: false, message: translate(stateRef.current.preferredLanguage, 'downloadNotPermitted') };
    }
    try {
      const response = await fetch(resolvedDownloadUrl);
      if (!response.ok) {
        return {
          ok: false,
          message: translate(stateRef.current.preferredLanguage, 'downloadHttpFailed', { status: response.status }),
        };
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const safeFilename = sanitizeDownloadFilename(item.downloadFilename, `${item.id}.wav`);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = safeFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      return {
        ok: true,
        message: translate(stateRef.current.preferredLanguage, 'downloadSuccess', { file: safeFilename }),
      };
    } catch {
      return { ok: false, message: translate(stateRef.current.preferredLanguage, 'downloadNetworkError') };
    }
  }, []);

  // Audio Favorites & Custom Playlists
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
    const newPl: UserPlaylist = {
      id: `pl-${Date.now()}`,
      name: clean,
      audioIds: [],
      createdAt: getIstDateContext().isoDateIst,
    };
    setState((prev) => ({ ...prev, userPlaylists: [...prev.userPlaylists, newPl] }));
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

  // Auth & Profile helpers
  const logoutSession = useCallback(async () => {
    await logoutUser();
    // Do not leave the previous account's private data visible on a shared device.
    setState((prev) => ({ ...prev, user: null, favoriteSlugs: [], jaapHistory: [] }));
    setSyncNotice(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    const currentUser = stateRef.current.user;
    const res = await deleteMyAccount();
    if (!res.ok) return res;
    if (currentUser) {
      const others = loadPendingJaapQueue().filter((item) => item.ownerUserId !== currentUser.id);
      savePendingJaapQueue(others);
      setPendingSyncCount(others.length);
    }
    // Everything personal goes; only the chosen language stays in this browser.
    setState((prev) => ({
      ...DEFAULT_APP_STATE,
      preferredLanguage: prev.preferredLanguage,
      musicPrefs: prev.musicPrefs,
    }));
    setSyncNotice(null);
    return res;
  }, []);

  useEffect(() => {
    document.documentElement.lang = state.preferredLanguage;
  }, [state.preferredLanguage]);

  const updatePreferences = useCallback(
    (prefs: {
      fullName?: string;
      preferredLanguage?: AppLanguage;
      selectedRashi?: RashiKey;
    }) => {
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
      if (state.user) {
        void syncProfileAndPreferences(state.user.id, state.user.email, prefs).then((res) => {
          if (!res.ok && res.error) {
            setSyncNotice({ key: 'syncPreferenceError', params: { error: res.error } });
            return;
          }
          setSyncNotice(null);
          if (res.ok && languageChanged) {
            setState((prev) =>
              prev.preferredLanguage === prefs.preferredLanguage ? { ...prev, languagePendingSync: false } : prev
            );
          }
        });
      }
    },
    [state.user]
  );

  const setLanguage = useCallback(
    (language: AppLanguage) => {
      setActiveLanguage(language);
      updatePreferences({ preferredLanguage: language });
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
        void syncProfileAndPreferences(state.user.id, state.user.email, { selectedRashi: rashi });
      }
    },
    [state.user]
  );

  const toggleFavorite = useCallback(
    (slug: string) => {
      const exists = state.favoriteSlugs.includes(slug);
      setState((prev) => ({
        ...prev,
        favoriteSlugs: exists
          ? prev.favoriteSlugs.filter((item) => item !== slug)
          : [...prev.favoriteSlugs, slug],
      }));
      if (state.user) {
        void syncFavouriteMantra(state.user.id, slug, !exists).then((res) => {
          if (!res.ok && res.error) setSyncNotice({ key: 'syncFavouriteError', params: { error: res.error } });
        });
      }
    },
    [state.favoriteSlugs, state.user]
  );

  const isFavorite = (slug: string) => state.favoriteSlugs.includes(slug);

  // Jaap counter operations
  const computeTotalElapsed = (jaap: ActiveJaapState, nowMs: number): number => {
    if (jaap.isPaused || !jaap.lastResumedAtMs) {
      return jaap.elapsedSeconds;
    }
    return jaap.elapsedSeconds + Math.max(0, Math.round((nowMs - jaap.lastResumedAtMs) / 1000));
  };

  const setActiveJaapMantra = useCallback((slug: string, suggestedTarget = 108) => {
    const nowMs = Date.now();
    const { isoDateIst } = getIstDateContext(new Date(nowMs));

    setState((prev) => {
      if (prev.activeJaap.mantraSlug === slug) {
        return prev;
      }

      let nextHistory = prev.jaapHistory;
      if (prev.activeJaap.count > 0 && !prev.activeJaap.isCompleted) {
        const previousMantra = getMantraBySlug(prev.activeJaap.mantraSlug);
        const totalDuration = Math.max(1, computeTotalElapsed(prev.activeJaap, nowMs));
        const interruptedRecord: JaapSessionRecord = {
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
        nextHistory = [interruptedRecord, ...prev.jaapHistory].slice(0, 40);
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
  }, [getMantraBySlug]);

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
      if (nowMs - lastTapAtRef.current < DEBOUNCE_MS) {
        return false;
      }
      lastTapAtRef.current = nowMs;

      // A completed round must not keep counting (109/108) or create duplicate completed records.
      if (state.activeJaap.isPaused || state.activeJaap.isCompleted) {
        return false;
      }

      const { isoDateIst } = getIstDateContext(new Date(nowMs));
      const willComplete = state.activeJaap.count + 1 === state.activeJaap.target;
      const completedRecord = willComplete
        ? ({
            id: `jaap-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
            mantraSlug: state.activeJaap.mantraSlug,
            mantraTitleHindi,
            targetCount: state.activeJaap.target,
            completedCount: state.activeJaap.count + 1,
            status: 'completed',
            durationSeconds: Math.max(
              1,
              computeTotalElapsed(
                {
                  ...state.activeJaap,
                  lastResumedAtMs: state.activeJaap.lastResumedAtMs ?? nowMs,
                },
                nowMs
              )
            ),
            dateIst: isoDateIst,
            updatedAt: new Date(nowMs).toISOString(),
          } satisfies JaapSessionRecord)
        : null;

      if (state.vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(willComplete ? [45, 40, 80] : 22);
        } catch {
          // Ignore unsupported vibration errors
        }
      }

      setState((prev) => {
        if (prev.activeJaap.isPaused || prev.activeJaap.isCompleted) return prev;
        const startedAtMs = prev.activeJaap.startedAtMs ?? nowMs;
        const lastResumedAtMs = prev.activeJaap.lastResumedAtMs ?? nowMs;
        const nextCount = prev.activeJaap.count + 1;
        const reachedTarget = nextCount >= prev.activeJaap.target;
        const totalDuration = Math.max(1, computeTotalElapsed({ ...prev.activeJaap, lastResumedAtMs }, nowMs));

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

      if (completedRecord && state.user) {
        void syncJaapSessionToCloud(state.user.id, completedRecord).then((res) => {
          setPendingSyncCount(loadPendingJaapQueue().length);
          if (!res.ok && res.error) {
            setSyncNotice({ key: 'syncJaapQueued', params: { error: res.error } });
          } else {
            setSyncNotice(null);
          }
        });
      }

      setWasSessionRestored(false);
      return true;
    },
    [state.activeJaap, state.user, state.vibrationEnabled]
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

  const toggleVibration = useCallback(() => {
    setState((prev) => ({ ...prev, vibrationEnabled: !prev.vibrationEnabled }));
  }, []);

  const dismissRestoredNotice = useCallback(() => {
    setWasSessionRestored(false);
  }, []);

  const updateReminderPrefs = useCallback(
    (prefs: Partial<ReminderPreferences>) => {
      const nextPrefs: ReminderPreferences = {
        ...state.reminderPrefs,
        ...prefs,
        updatedAt: getIstDateContext().isoDateIst,
      };
      setState((prev) => ({
        ...prev,
        reminderPrefs: nextPrefs,
      }));
      if (state.user) {
        void syncProfileAndPreferences(state.user.id, state.user.email, {
          dailyPoojaEnabled: nextPrefs.dailyPoojaEnabled,
          dailyMantraEnabled: nextPrefs.dailyMantraEnabled,
          preferredTime: nextPrefs.preferredTime,
        });
      }
    },
    [state.reminderPrefs, state.user]
  );

  const cacheDailyDarshan = useCallback((cache: DailyDarshanCache) => {
    setState((prev) => {
      if (
        prev.dailyDarshanCache?.dateIst === cache.dateIst &&
        prev.dailyDarshanCache?.featuredDeityId === cache.featuredDeityId &&
        prev.dailyDarshanCache?.imageId === cache.imageId
      ) {
        return prev;
      }
      return { ...prev, dailyDarshanCache: cache };
    });
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        user: state.user,
        authLoading,
        syncNotice: syncNotice ? translate(state.preferredLanguage, syncNotice.key, syncNotice.params) : null,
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
        storageWarning: storageWarning
          ? translate(state.preferredLanguage, storageWarning.key, storageWarning.params)
          : null,
        activeTrackId,
        activeAudioItem,
        audioStatus,
        audioError: audioError ? translate(state.preferredLanguage, audioError.key, audioError.params) : null,
        audioCurrentTime,
        audioDuration,
        musicVolume,
        repeatMode,
        shuffleOn,
        playbackRate,
        isFullPlayerOpen,
        reminderPrefs: state.reminderPrefs,
        dailyDarshanCache: state.dailyDarshanCache,
        logoutSession,
        deleteAccount,
        syncPendingNow,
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
        openFullPlayer: () => setIsFullPlayerOpen(true),
        closeFullPlayer: () => setIsFullPlayerOpen(false),
        stopMusic,
        downloadAudioTrack,
        updateReminderPrefs,
        cacheDailyDarshan,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
