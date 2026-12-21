import { useState } from 'react';
import {
  Download,
  Heart,
  Minimize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import {
  BHAKTI_AUDIO_CATEGORIES,
  getAudioDeityName,
  getAudioTitle,
  getBhaktiCategoryLabel,
} from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';
import { DeityPortrait } from './DeityPortrait';

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

export function FullScreenAudioPlayer() {
  const { language, t } = useTranslation();
  const {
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
    toggleMusicPlay,
    playNextTrack,
    playPrevTrack,
    seekMusic,
    setMusicVolume,
    cycleRepeatMode,
    toggleShuffle,
    setPlaybackRate,
    closeFullPlayer,
    downloadAudioTrack,
    isFavoriteAudio,
    toggleFavoriteAudio,
  } = useAppState();

  const [downloadStatus, setDownloadStatus] = useState<{ ok: boolean; message: string } | null>(null);

  if (!isFullPlayerOpen || !activeAudioItem) return null;

  const categoryMeta = BHAKTI_AUDIO_CATEGORIES.find((c) => c.key === activeAudioItem.category);
  const maxSeek = audioDuration > 0 ? audioDuration : activeAudioItem.durationSeconds;
  const favored = isFavoriteAudio(activeAudioItem.id);

  const handleDownload = async () => {
    const res = await downloadAudioTrack(activeAudioItem);
    setDownloadStatus(res);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('a11yFullPlayer')}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'linear-gradient(180deg, #FFF9F0 0%, #F5E7D2 100%)',
        overflowY: 'auto',
        padding: '24px 18px 40px',
      }}
    >
      <div className="container" style={{ maxWidth: 680 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span className="badge">{t('navMusic')} • {t('homeFullPlayerBtn')}</span>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={closeFullPlayer}
            aria-label={t('musicCollapsePlayer')}
          >
            <Minimize2 size={16} /> {t('musicCollapsePlayer')} <X size={16} />
          </button>
        </div>

        <div className="card" style={{ textAlign: 'center', border: '1.5px solid var(--color-accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
            <DeityPortrait
              deityId={activeAudioItem.deityId}
              theme={activeAudioItem.deityTheme}
              deityNameHindi={getAudioDeityName(activeAudioItem, language)}
              variant="feature"
              priority
            />
          </div>

          <span className="badge badge-soft" style={{ marginBottom: 8 }}>
            {categoryMeta ? getBhaktiCategoryLabel(categoryMeta, language) : activeAudioItem.category} • {activeAudioItem.language}
          </span>

          <h2 className="section-title" style={{ margin: '6px 0 4px', fontSize: '1.55rem' }}>
            {getAudioTitle(activeAudioItem, language)}
          </h2>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.96rem', marginBottom: 18 }}>
            {getAudioDeityName(activeAudioItem, language)} • {activeAudioItem.sourceInfo}
          </div>

          {audioError && (
            <div className="notice-box" role="alert" style={{ marginBottom: 14, textAlign: 'left' }}>
              {audioError}
            </div>
          )}

          {/* Seek */}
          <div style={{ marginBottom: 18 }}>
            <input
              type="range"
              min={0}
              max={maxSeek}
              step={0.1}
              value={Math.min(audioCurrentTime, maxSeek)}
              onChange={(e) => seekMusic(Number(e.target.value))}
              aria-label={t('a11ySeekPosition')}
              style={{ width: '100%', accentColor: '#E58A24' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
              <span>{formatAudioTime(audioCurrentTime)}</span>
              <span>{audioDuration > 0 ? formatAudioTime(audioDuration) : activeAudioItem.durationLabel}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <button
              type="button"
              className={`btn btn-sm ${shuffleOn ? 'btn-secondary' : 'btn-soft'}`}
              onClick={toggleShuffle}
              aria-pressed={shuffleOn}
              title={t('a11yShuffle')}
            >
              <Shuffle size={16} />
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => playPrevTrack()}
              aria-label={t('a11yPreviousTrack')}
            >
              <SkipBack size={18} />
            </button>

            <button
              type="button"
              className="btn btn-primary"
              style={{ minWidth: 128 }}
              onClick={toggleMusicPlay}
            >
              {audioStatus === 'playing' ? <Pause size={20} /> : <Play size={20} />}
              {audioStatus === 'playing' ? t('homePauseBtn') : t('homePlayBtn')}
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => playNextTrack()}
              aria-label={t('a11yNextTrack')}
            >
              <SkipForward size={18} />
            </button>

            <button
              type="button"
              className={`btn btn-sm ${repeatMode !== 'off' ? 'btn-secondary' : 'btn-soft'}`}
              onClick={cycleRepeatMode}
              title={t('a11yRepeatMode')}
            >
              <Repeat size={16} /> {repeatMode}
            </button>
          </div>

          {/* Speed & Volume */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 18, padding: '12px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                {t('musicSpeedLabel')}
              </span>
              {SPEED_OPTIONS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`btn btn-sm ${playbackRate === rate ? 'btn-secondary' : 'btn-soft'}`}
                  style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.82rem' }}
                >
                  {rate}x
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Volume2 size={18} color="#762C24" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
                aria-label={t('a11yVolume')}
                style={{ width: 110, accentColor: '#762C24' }}
              />
            </div>
          </div>

          {/* Favorite & Download Actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={() => toggleFavoriteAudio(activeAudioItem.id)}
              className={`btn btn-sm ${favored ? 'btn-secondary' : 'btn-outline'}`}
            >
              <Heart size={16} fill={favored ? '#FFFFFF' : 'none'} />
              {favored ? t('mantraRemoveFavorite') : t('mantraAddFavorite')}
            </button>

            {activeAudioItem.downloadPermitted && (
              <button
                type="button"
                onClick={handleDownload}
                className="btn btn-outline btn-sm"
              >
                <Download size={16} />
                {t('musicDownloadAudioBtn')} ({activeAudioItem.downloadFilename})
              </button>
            )}
          </div>

          {downloadStatus && (
            <div
              role="status"
              style={{
                marginTop: 12,
                fontSize: '0.88rem',
                fontWeight: 600,
                color: downloadStatus.ok ? 'var(--color-success)' : 'var(--color-error)',
              }}
            >
              {downloadStatus.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
