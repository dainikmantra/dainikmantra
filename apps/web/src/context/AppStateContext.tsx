import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AUDIO_LIBRARY,
  getAudioById,
  getIstDateContext,
  getMantraBySlug,
  type AudioItem,
  type DemoUser,
  type JaapSessionRecord,
  type MusicRepeatMode,
  type RashiKey,
  type RecentAudioPlay,
  type ReminderPreferences,
  type UserPlaylist,
} from '@dainikmantra/shared';
import {
  loadPersistedAppState,
  savePersistedAppState,
  type ActiveJaapState,
  type DailyDarshanCache,
  type PersistedAppState,
} from '../services/storageService';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'unavailable' | 'error';

interface AppStateContextValue {
  user: DemoUser | null;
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
  loginDemoUser: (payload: { fullName: string; email: string }) => void;
  logoutDemoUser: () => void;
  updatePreferences: (prefs: { fullName?: string; preferredLanguage?: 'hi' | 'en'; selectedRashi?: RashiKey }) => void;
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
  const initialLoad = useRef(loadPersistedAppState());
  const [state, setState] = useState<PersistedAppState>(initialLoad.current.state);
  const [storageWarning, setStorageWarning] = useState<string | null>(
    initialLoad.current.hadStorageError
      ? 'ब्राउज़र स्टोरेज पढ़ने में त्रुटि हुई; डिफ़ॉल्ट सत्र आरंभ किया गया है।'
      : null
  );
  const [wasSessionRestored, setWasSessionRestored] = useState<boolean>(
    initialLoad.current.state.activeJaap.count > 0 && !initialLoad.current.state.activeJaap.isCompleted
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStatus, setAudioStatus] = useState<AudioPlaybackStatus>('idle');
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);

  const lastTapAtRef = useRef<number>(0);

  useEffect(() => {
    const ok = savePersistedAppState(state);
    if (!ok) {
      setStorageWarning('स्थानीय स्टोरेज में डेटा सहेजा नहीं जा सका।');
    }
  }, [state]);

  const activeTrackId = state.musicPrefs.activeTrackId;
  const musicVolume = state.musicPrefs.volume;
  const repeatMode = state.musicPrefs.repeatMode;
  const shuffleOn = state.musicPrefs.shuffleOn;
  const playbackRate = state.musicPrefs.playbackRate;

  const activeAudioItem = getAudioById(activeTrackId) ?? AUDIO_LIBRARY[0];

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

      if (!track || !track.filePath || track.availabilityStatus !== 'AVAILABLE') {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        setAudioStatus('unavailable');
        setAudioError('ऑडियो जल्द उपलब्ध होगा।');
        setAudioCurrentTime(0);
        setAudioDuration(0);
        return;
      }

      // Always pause any currently playing audio before switching
      audio.pause();
      setAudioError(null);
      setAudioStatus('loading');

      const targetHref = new URL(track.filePath, window.location.origin).href;
      if (audio.src !== targetHref) {
        audio.src = track.filePath;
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
        setAudioError('ऑडियो फाइल चलाने में त्रुटि हुई। कृपया फाइल की उपलब्धता या ब्राउज़र अनुमति जाँचें।');
      }
    },
    [musicVolume, playbackRate, recordRecentPlay]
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
      setAudioError('ऑडियो फाइल लोड नहीं हो सकी (Missing or unsupported audio file).');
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
        setAudioError('ऑडियो जल्द उपलब्ध होगा।');
        return;
      }

      setState((prev) => ({
        ...prev,
        musicPrefs: { ...prev.musicPrefs, activeTrackId: trackId },
      }));

      if (autoPlay) {
        void playTrackElement(trackId, resumeSeconds);
      } else if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = track.filePath;
        audioRef.current.load();
        setAudioStatus('paused');
        setAudioError(null);
      }
    },
    [playTrackElement]
  );

  const playNextTrack = useCallback(
    (playlistAudioIds?: string[]) => {
      const pool =
        playlistAudioIds && playlistAudioIds.length > 0
          ? playlistAudioIds.map((id) => getAudioById(id)).filter((x): x is AudioItem => Boolean(x))
          : AUDIO_LIBRARY;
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
    [activeTrackId, selectTrack, shuffleOn]
  );

  const playPrevTrack = useCallback(
    (playlistAudioIds?: string[]) => {
      const pool =
        playlistAudioIds && playlistAudioIds.length > 0
          ? playlistAudioIds.map((id) => getAudioById(id)).filter((x): x is AudioItem => Boolean(x))
          : AUDIO_LIBRARY;
      if (pool.length === 0) return;

      const idx = pool.findIndex((t) => t.id === activeTrackId);
      const prevIdx = (idx - 1 + pool.length) % pool.length;
      selectTrack(pool[prevIdx].id, true);
    },
    [activeTrackId, selectTrack]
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
      setAudioError('ऑडियो जल्द उपलब्ध होगा।');
      return;
    }

    if (audioStatus === 'playing') {
      audio.pause();
      recordRecentPlay(track.id, audio.currentTime || 0);
      setAudioStatus('paused');
    } else {
      void playTrackElement(track.id);
    }
  }, [activeTrackId, audioStatus, playTrackElement, recordRecentPlay]);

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
    if (!item.downloadPermitted || item.availabilityStatus !== 'AVAILABLE' || !item.filePath) {
      return { ok: false, message: 'इस ऑडियो फाइल को डाउनलोड करने की अनुमति नहीं है या फाइल उपलब्ध नहीं है।' };
    }
    try {
      const response = await fetch(item.filePath);
      if (!response.ok) {
        return { ok: false, message: `डाउनलोड विफल (HTTP ${response.status})। फाइल उपलब्ध नहीं है।` };
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = item.downloadFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      return { ok: true, message: `"${item.downloadFilename}" सफलतापूर्वक डाउनलोड हो गया।` };
    } catch {
      return { ok: false, message: 'ऑडियो डाउनलोड करने में नेटवर्क त्रुटि हुई। कृपया पुनः प्रयास करें।' };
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
  const loginDemoUser = ({ fullName, email }: { fullName: string; email: string }) => {
    setState((prev) => ({
      ...prev,
      user: {
        id: 'demo-user-1',
        fullName: fullName.trim() || 'साधक',
        email: email.trim(),
        preferredLanguage: 'hi',
        selectedRashi: prev.selectedRashi,
      },
    }));
  };

  const logoutDemoUser = () => {
    setState((prev) => ({ ...prev, user: null }));
  };

  const updatePreferences = (prefs: {
    fullName?: string;
    preferredLanguage?: 'hi' | 'en';
    selectedRashi?: RashiKey;
  }) => {
    setState((prev) => ({
      ...prev,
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
  };

  const setSelectedRashi = (rashi: RashiKey) => {
    setState((prev) => ({
      ...prev,
      selectedRashi: rashi,
      user: prev.user ? { ...prev.user, selectedRashi: rashi } : null,
    }));
  };

  const toggleFavorite = (slug: string) => {
    setState((prev) => {
      const exists = prev.favoriteSlugs.includes(slug);
      return {
        ...prev,
        favoriteSlugs: exists
          ? prev.favoriteSlugs.filter((item) => item !== slug)
          : [...prev.favoriteSlugs, slug],
      };
    });
  };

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
  }, []);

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

      if (state.activeJaap.isPaused) {
        return false;
      }

      const { isoDateIst } = getIstDateContext(new Date(nowMs));
      const willComplete = state.activeJaap.count + 1 === state.activeJaap.target;

      if (state.vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(willComplete ? [45, 40, 80] : 22);
        } catch {
          // Ignore unsupported vibration errors
        }
      }

      setState((prev) => {
        if (prev.activeJaap.isPaused) return prev;
        const startedAtMs = prev.activeJaap.startedAtMs ?? nowMs;
        const lastResumedAtMs = prev.activeJaap.lastResumedAtMs ?? nowMs;
        const nextCount = prev.activeJaap.count + 1;
        const reachedTarget = nextCount >= prev.activeJaap.target;
        const totalDuration = Math.max(1, computeTotalElapsed({ ...prev.activeJaap, lastResumedAtMs }, nowMs));

        let updatedHistory = prev.jaapHistory;
        if (nextCount === prev.activeJaap.target) {
          const newRecord: JaapSessionRecord = {
            id: `jaap-${nowMs}`,
            mantraSlug: prev.activeJaap.mantraSlug,
            mantraTitleHindi,
            targetCount: prev.activeJaap.target,
            completedCount: nextCount,
            status: 'completed',
            durationSeconds: totalDuration,
            dateIst: isoDateIst,
            updatedAt: new Date(nowMs).toISOString(),
          };
          updatedHistory = [newRecord, ...prev.jaapHistory].slice(0, 40);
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
      setWasSessionRestored(false);
      return true;
    },
    [state.activeJaap.count, state.activeJaap.isPaused, state.activeJaap.target, state.vibrationEnabled]
  );

  const undoJaap = useCallback(() => {
    setState((prev) => {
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

  const updateReminderPrefs = useCallback((prefs: Partial<ReminderPreferences>) => {
    setState((prev) => ({
      ...prev,
      reminderPrefs: {
        ...prev.reminderPrefs,
        ...prefs,
        updatedAt: getIstDateContext().isoDateIst,
      },
    }));
  }, []);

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
        selectedRashi: state.selectedRashi,
        favoriteSlugs: state.favoriteSlugs,
        favoriteAudioIds: state.favoriteAudioIds,
        recentAudioPlays: state.recentAudioPlays,
        userPlaylists: state.userPlaylists,
        jaapHistory: state.jaapHistory,
        activeJaap: state.activeJaap,
        wasSessionRestored,
        vibrationEnabled: state.vibrationEnabled,
        storageWarning,
        activeTrackId,
        activeAudioItem,
        audioStatus,
        audioError,
        audioCurrentTime,
        audioDuration,
        musicVolume,
        repeatMode,
        shuffleOn,
        playbackRate,
        isFullPlayerOpen,
        reminderPrefs: state.reminderPrefs,
        dailyDarshanCache: state.dailyDarshanCache,
        loginDemoUser,
        logoutDemoUser,
        updatePreferences,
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
