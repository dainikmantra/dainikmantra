import { Link } from 'react-router-dom';
import { Maximize2, Music, Pause, Play, SkipForward, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FullScreenAudioPlayer } from './FullScreenAudioPlayer';

export function MiniMusicPlayer() {
  const {
    activeAudioItem,
    audioStatus,
    toggleMusicPlay,
    playNextTrack,
    openFullPlayer,
    stopMusic,
  } = useAppState();

  const isVisible =
    Boolean(activeAudioItem) &&
    (audioStatus === 'playing' || audioStatus === 'paused' || audioStatus === 'loading');

  return (
    <>
      <FullScreenAudioPlayer />
      {isVisible && activeAudioItem && (
        <aside
          aria-label="Active Devotional Music Mini Player"
          className="mini-music-player"
        >
          <div className="container mini-music-inner">
            <Link to="/music" style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-primary)',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Music size={18} />
              </span>
              <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <strong style={{ color: 'var(--color-secondary)', display: 'block', fontSize: '0.9rem' }}>
                  {activeAudioItem.titleHindi}
                </strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  {audioStatus === 'playing'
                    ? 'चल रहा है (Playing)'
                    : audioStatus === 'loading'
                    ? 'लोड हो रहा है...'
                    : 'विराम (Paused)'}
                </span>
              </span>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ minHeight: 38, padding: '6px 12px' }}
                onClick={toggleMusicPlay}
                aria-label={audioStatus === 'playing' ? 'Pause music' : 'Play music'}
              >
                {audioStatus === 'playing' ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ minHeight: 38, padding: '6px 10px' }}
                onClick={() => playNextTrack()}
                aria-label="Next track"
              >
                <SkipForward size={16} />
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ minHeight: 38, padding: '6px 10px' }}
                onClick={openFullPlayer}
                aria-label="Open full-screen audio player"
                title="Full Player"
              >
                <Maximize2 size={16} />
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ minHeight: 38, padding: '6px 10px' }}
                onClick={stopMusic}
                aria-label="Close mini player"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
