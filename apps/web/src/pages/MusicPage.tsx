import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Download,
  Heart,
  History,
  Info,
  ListMusic,
  Loader2,
  Maximize2,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  AARTI_CATALOG,
  BHAKTI_AUDIO_CATEGORIES,
  getAartiDeityName,
  getAartiNote,
  getAartiTitle,
  getAudioDeityName,
  getAudioTitle,
  getBhaktiCategoryLabel,
  getDeityName,
  type AudioItem,
  type BhaktiAudioCategoryKey,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

export function MusicPage() {
  const { language, t } = useTranslation();
  const { deities, audioTracks, getAudioById } = useDevotionalContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as BhaktiAudioCategoryKey | 'all') || 'all';
  const initialDeity = searchParams.get('deity') || 'deity-shiva';

  const [selectedCategory, setSelectedCategory] = useState<BhaktiAudioCategoryKey | 'all'>(initialCat);
  const [selectedPlaylistDeityId, setSelectedPlaylistDeityId] = useState<string>(initialDeity);
  const [searchQuery, setSearchQuery] = useState('');
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [downloadFeedback, setDownloadFeedback] = useState<{ id: string; ok: boolean; message: string } | null>(null);

  const {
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
    favoriteAudioIds,
    recentAudioPlays,
    userPlaylists,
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
    downloadAudioTrack,
    toggleFavoriteAudio,
    isFavoriteAudio,
    createPlaylist,
    addAudioToPlaylist,
    removeAudioFromPlaylist,
  } = useAppState();

  const handleCategoryChange = (cat: BhaktiAudioCategoryKey | 'all') => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredAudio = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return audioTracks.filter((item) => {
      if (item.publicationStatus !== 'PUBLISHED' || item.availabilityStatus !== 'AVAILABLE') {
        return false;
      }
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.titleHindi.toLowerCase().includes(q) ||
        item.titleEnglish.toLowerCase().includes(q) ||
        item.deityNameHindi.toLowerCase().includes(q)
      );
    });
  }, [audioTracks, searchQuery, selectedCategory]);

  const filteredAartis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AARTI_CATALOG.filter((entry) => {
      if (!q) return true;
      return (
        entry.aartiTitleHindi.toLowerCase().includes(q) ||
        entry.aartiTitleEnglish.toLowerCase().includes(q) ||
        entry.deityNameHindi.toLowerCase().includes(q) ||
        entry.deityNameEnglish.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  const selectedDeityObj = deities.find((d) => d.id === selectedPlaylistDeityId) ?? deities[0];
  const selectedDeityAudio = audioTracks.filter(
    (item) =>
      item.deityId === selectedDeityObj.id &&
      item.publicationStatus === 'PUBLISHED' &&
      item.availabilityStatus === 'AVAILABLE'
  );
  const selectedDeityAarti = AARTI_CATALOG.find((a) => a.deityId === selectedDeityObj.id);

  const maxSeek =
    audioDuration > 0
      ? audioDuration
      : activeAudioItem?.durationSeconds ?? 18;

  const repeatLabel = t('musicRepeatLabel', {
    mode: repeatMode === 'one' ? '1' : repeatMode === 'all' ? 'All' : 'Off',
  });

  const handleDownload = async (item: AudioItem) => {
    const res = await downloadAudioTrack(item);
    setDownloadFeedback({ id: item.id, ok: res.ok, message: res.message });
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName);
    setNewPlaylistName('');
  };

  const favoriteItems = favoriteAudioIds
    .map((id) => getAudioById(id))
    .filter((x): x is AudioItem => Boolean(x));

  return (
    <div className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge">{t('navMusic')}</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              {t('musicHeaderTitle')}
            </h1>
            <p className="section-subtitle">
              {t('musicAvailabilityBanner', { count: audioTracks.length })}
            </p>
          </div>
        </div>

        {/* Honest Audio Availability Notice */}
        <div className="notice-box font-hindi" style={{ marginBottom: 24, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Info size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            {t('musicAvailabilityBanner', { count: audioTracks.length })}
          </div>
        </div>

        {/* Active Player Control Bar */}
        {activeAudioItem && (
          <div
            className="card"
            style={{
              marginBottom: 26,
              background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF6E8 100%)',
              border: '1.5px solid var(--color-accent)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 18, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 72, flexShrink: 0 }}>
                  <DeityPortrait
                    deityId={activeAudioItem.deityId}
                    theme={activeAudioItem.deityTheme}
                    deityNameHindi={getAudioDeityName(activeAudioItem, language)}
                    variant="card"
                  />
                </div>
                <div>
                  <span className="badge badge-verified" style={{ fontSize: '0.75rem', marginBottom: 4 }}>
                    {(() => {
                      const cat = BHAKTI_AUDIO_CATEGORIES.find((c) => c.key === activeAudioItem.category);
                      return cat ? getBhaktiCategoryLabel(cat, language) : activeAudioItem.category;
                    })()} • {activeAudioItem.language}
                  </span>
                  <h2 style={{ margin: 0, fontSize: '1.24rem', color: 'var(--color-secondary)' }}>
                    {getAudioTitle(activeAudioItem, language)}
                  </h2>
                  <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                    {getAudioDeityName(activeAudioItem, language)} • {activeAudioItem.sourceInfo}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => playPrevTrack()} aria-label={t('previous')}>
                  <SkipBack size={17} />
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={toggleMusicPlay}>
                  {audioStatus === 'loading' ? <Loader2 size={17} /> : audioStatus === 'playing' ? <Pause size={17} /> : <Play size={17} />}
                  {audioStatus === 'playing' ? t('homePauseBtn') : t('homePlayBtn')}
                </button>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => playNextTrack()} aria-label={t('next')}>
                  <SkipForward size={17} />
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${shuffleOn ? 'btn-secondary' : 'btn-soft'}`}
                  onClick={toggleShuffle}
                  title={shuffleOn ? t('musicShuffleOn') : t('musicShuffleOff')}
                >
                  <Shuffle size={16} />
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${repeatMode !== 'off' ? 'btn-secondary' : 'btn-soft'}`}
                  onClick={cycleRepeatMode}
                >
                  <Repeat size={16} /> {repeatLabel}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={openFullPlayer}>
                  <Maximize2 size={16} /> {t('homeFullPlayerBtn')}
                </button>
              </div>
            </div>

            {(audioStatus === 'unavailable' || audioStatus === 'error') && audioError && (
              <div
                role="alert"
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: '#FFF3E0',
                  border: '1px solid var(--color-accent)',
                  color: 'var(--color-secondary)',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 14,
                }}
              >
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                <span>{audioError}</span>
              </div>
            )}

            {/* Seek bar, Speed & Volume */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 18, alignItems: 'center', marginBottom: 12 }}>
              <div>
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
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                  <span>
                    {formatAudioTime(audioCurrentTime)} / {audioDuration > 0 ? formatAudioTime(audioDuration) : activeAudioItem.durationLabel}
                  </span>
                  <span>
                    {audioStatus === 'playing'
                      ? t('musicStatusPlaying')
                      : audioStatus === 'paused'
                        ? t('musicStatusPaused')
                        : t('musicStatusIdle')}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 150 }}>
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

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                  {t('musicSpeedLabel')}
                </span>
                {SPEED_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`btn btn-sm ${playbackRate === rate ? 'btn-secondary' : 'btn-soft'}`}
                    style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.8rem' }}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => toggleFavoriteAudio(activeAudioItem.id)}
                  className={`btn btn-sm ${isFavoriteAudio(activeAudioItem.id) ? 'btn-secondary' : 'btn-soft'}`}
                >
                  <Heart size={15} fill={isFavoriteAudio(activeAudioItem.id) ? '#FFFFFF' : 'none'} />
                  {isFavoriteAudio(activeAudioItem.id) ? t('mantraRemoveFavorite') : t('mantraAddFavorite')}
                </button>
                {activeAudioItem.downloadPermitted && (
                  <button
                    type="button"
                    onClick={() => handleDownload(activeAudioItem)}
                    className="btn btn-outline btn-sm"
                  >
                    <Download size={15} /> {t('musicDownloadAudioBtn')} ({activeAudioItem.downloadFilename})
                  </button>
                )}
              </div>
            </div>

            {downloadFeedback?.id === activeAudioItem.id && (
              <div
                role="status"
                style={{
                  marginTop: 10,
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: downloadFeedback.ok ? 'var(--color-success)' : 'var(--color-error)',
                }}
              >
                {downloadFeedback.message}
              </div>
            )}
          </div>
        )}

        {/* Search & 8 Bhakti Audio Categories */}
        <div className="card" style={{ marginBottom: 26, padding: 20 }}>
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <Search
              size={20}
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
              }}
            />
              <input
                type="search"
                className="input-field"
                style={{ paddingLeft: 44 }}
                placeholder={t('musicSearchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t('musicSearchPlaceholder')}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-secondary' : 'btn-soft'}`}
                onClick={() => handleCategoryChange('all')}
              >
                {t('musicAllCategories')} ({audioTracks.length})
              </button>
              {BHAKTI_AUDIO_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  className={`btn btn-sm ${selectedCategory === cat.key ? 'btn-secondary' : 'btn-soft'}`}
                  onClick={() => handleCategoryChange(cat.key)}
                >
                  {cat.code}. {getBhaktiCategoryLabel(cat, language)}
                </button>
              ))}
            </div>
          </div>

        {/* Available Audio Tracks for Selected Category / Search */}
        {(selectedCategory !== 'aarti' || filteredAudio.length > 0) && (
          <section style={{ marginBottom: 36 }}>
            <h2 className="section-title" style={{ fontSize: '1.42rem', marginBottom: 14 }}>
              {t('musicAvailableTracksTitle', { count: filteredAudio.length })}
            </h2>

            {filteredAudio.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                <p className="font-hindi" style={{ margin: '0 0 8px', fontWeight: 600 }}>
                  {t('musicAudioUnavailableNotice')}
                </p>
              </div>
            ) : (
              <div className="grid-3">
                {filteredAudio.map((item) => {
                  const isActive = item.id === activeTrackId;
                  const favored = isFavoriteAudio(item.id);
                  const cat = BHAKTI_AUDIO_CATEGORIES.find((c) => c.key === item.category);
                  return (
                    <div
                      key={item.id}
                      className="card card-interactive"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                        borderColor: isActive ? 'var(--color-primary)' : undefined,
                        backgroundColor: isActive ? '#FFF6EA' : undefined,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <DeityPortrait
                          deityId={item.deityId}
                          theme={item.deityTheme}
                          deityNameHindi={getAudioDeityName(item, language)}
                          variant="thumb"
                        />
                        <div>
                          <span className="badge badge-verified" style={{ fontSize: '0.72rem', marginBottom: 4 }}>
                            {cat ? getBhaktiCategoryLabel(cat, language) : item.category} • {item.durationLabel}
                          </span>
                          <h3 style={{ margin: 0, fontSize: '1.06rem', color: 'var(--color-secondary)' }}>
                            {getAudioTitle(item, language)}
                          </h3>
                          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                            {getAudioDeityName(item, language)}
                          </div>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        {item.sourceInfo}
                      </div>

                      <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => (isActive ? toggleMusicPlay() : selectTrack(item.id, true))}
                          className={`btn btn-sm ${isActive && audioStatus === 'playing' ? 'btn-secondary' : 'btn-primary'}`}
                        >
                          {isActive && audioStatus === 'playing' ? <Pause size={15} /> : <Play size={15} />}
                          {isActive && audioStatus === 'playing' ? t('homePauseBtn') : t('homePlayBtn')}
                        </button>

                        {item.downloadPermitted && (
                          <button
                            type="button"
                            onClick={() => handleDownload(item)}
                            className="btn btn-outline btn-sm"
                            aria-label={t('musicDownloadAudioBtn')}
                          >
                            <Download size={15} /> {t('musicSaveOfflineBtn')}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleFavoriteAudio(item.id)}
                          className={`btn btn-sm ${favored ? 'btn-secondary' : 'btn-soft'}`}
                          aria-label={t('mantraAddFavorite')}
                        >
                          <Heart size={15} fill={favored ? '#FFFFFF' : 'none'} />
                        </button>
                      </div>

                      {downloadFeedback?.id === item.id && (
                        <div style={{ fontSize: '0.8rem', color: downloadFeedback.ok ? 'var(--color-success)' : 'var(--color-error)' }}>
                          {downloadFeedback.message}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* God-Wise Aarti Library */}
        <section style={{ marginBottom: 38 }}>
          <div className="section-header">
            <div>
              <span className="badge">{t('musicAartiCatalogTitle', { count: filteredAartis.length })}</span>
              <h2 className="section-title" style={{ marginTop: 8 }}>
                {t('musicAartiCatalogTitle', { count: filteredAartis.length })}
              </h2>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 20 }}>
            {filteredAartis.map((entry) => {
              const linkedAudio = entry.audioId ? getAudioById(entry.audioId) : undefined;
              const isPlayingThis = linkedAudio && linkedAudio.id === activeTrackId && audioStatus === 'playing';
              return (
                <article key={entry.id} className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
                  <div style={{ width: 108, flexShrink: 0 }}>
                    <DeityPortrait
                      deityId={entry.deityId}
                      theme={entry.deityTheme}
                      deityNameHindi={getAartiDeityName(entry, language)}
                      variant="card"
                    />
                  </div>

                  <div style={{ flex: '1 1 230px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="badge badge-soft" style={{ fontSize: '0.75rem' }}>
                        {getAartiDeityName(entry, language)}
                      </span>
                      {linkedAudio && (
                        <span className="badge badge-verified" style={{ fontSize: '0.74rem' }}>
                          {linkedAudio.durationLabel}
                        </span>
                      )}
                    </div>

                    <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--color-secondary)' }}>
                      {getAartiTitle(entry, language)}
                    </h3>

                    <p className="font-hindi" style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                      {getAartiNote(entry, language)}
                    </p>

                    {linkedAudio ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                        <button
                          type="button"
                          onClick={() => (linkedAudio.id === activeTrackId ? toggleMusicPlay() : selectTrack(linkedAudio.id, true))}
                          className={`btn btn-sm ${isPlayingThis ? 'btn-secondary' : 'btn-primary'}`}
                        >
                          {isPlayingThis ? <Pause size={15} /> : <Play size={15} />}
                          {isPlayingThis ? t('homePauseBtn') : t('homePlayBtn')}
                        </button>
                        {linkedAudio.downloadPermitted && (
                          <button
                            type="button"
                            onClick={() => handleDownload(linkedAudio)}
                            className="btn btn-outline btn-sm"
                          >
                            <Download size={15} /> {t('musicDownloadAudioBtn')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleFavoriteAudio(linkedAudio.id)}
                          className={`btn btn-sm ${isFavoriteAudio(linkedAudio.id) ? 'btn-secondary' : 'btn-soft'}`}
                        >
                          <Heart size={15} fill={isFavoriteAudio(linkedAudio.id) ? '#FFFFFF' : 'none'} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <span
                          className="badge"
                          style={{ backgroundColor: '#FFF3E0', color: 'var(--color-secondary)', fontSize: '0.82rem' }}
                        >
                          {t('musicAudioUnavailableNotice')}
                        </span>
                        <Link to={`/deities/${entry.deitySlug}`} className="btn btn-soft btn-sm">
                          {getAartiDeityName(entry, language)} — {t('musicDeityPageLink')}
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* God-Wise Playlists */}
        <section className="card" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <ListMusic size={21} /> {t('musicDeityPlaylistTitle')}
              </h2>
            </div>
            <Link to={`/deities/${selectedDeityObj.slug}`} className="btn btn-outline btn-sm">
              {getDeityName(selectedDeityObj, language)} — {t('deityOpenPoojaBtn')}
            </Link>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
            {deities.slice(0, 10).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedPlaylistDeityId(d.id)}
                className={`btn btn-sm ${selectedPlaylistDeityId === d.id ? 'btn-secondary' : 'btn-soft'}`}
              >
                {getDeityName(d, language)}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center', padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
            <div style={{ width: 96, flexShrink: 0 }}>
              <DeityPortrait
                deityId={selectedDeityObj.id}
                theme={selectedDeityObj.theme}
                deityNameHindi={getDeityName(selectedDeityObj, language)}
                variant="card"
              />
            </div>
            <div style={{ flex: '1 1 260px' }}>
              <h3 style={{ margin: '0 0 6px', color: 'var(--color-secondary)' }}>
                {getDeityName(selectedDeityObj, language)}
              </h3>
              {selectedDeityAudio.length === 0 ? (
                <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                  {t('musicNoDeityTracks', { deity: getDeityName(selectedDeityObj, language) })} ({selectedDeityAarti?.sourceReference ?? 'MP3'})
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selectedDeityAudio.map((aud) => (
                    <div key={aud.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 12px', background: '#FFFFFF', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                      <span>
                        <strong>{getAudioTitle(aud, language)}</strong> ({aud.durationLabel})
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => selectTrack(aud.id, true)}
                      >
                        <Play size={14} /> {t('homePlayBtn')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Favorites, Recently Played & Simple Playlists */}
        <section className="grid-3">
          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.12rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Heart size={18} /> {t('profileFavAudioTitle', { count: favoriteItems.length })}
            </h2>
            {favoriteItems.length === 0 ? (
              <p className="font-hindi" style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                {t('profileFavAudioEmpty')}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {favoriteItems.map((aud) => (
                  <div key={aud.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{getAudioTitle(aud, language)}</span>
                    <button type="button" className="btn btn-soft btn-sm" onClick={() => selectTrack(aud.id, true)}>
                      <Play size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.12rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <History size={18} /> {language === 'en' ? `Recently Played (${recentAudioPlays.length})` : `हाल ही में सुना गया (${recentAudioPlays.length})`}
            </h2>
            {recentAudioPlays.length === 0 ? (
              <p className="font-hindi" style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                {language === 'en'
                  ? 'Played tracks will appear here so you can resume right where you left off.'
                  : 'चलाए गए ट्रैक यहाँ दिखेंगे ताकि आप वहीं से पुनः सुन सकें।'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentAudioPlays.slice(0, 5).map((rec) => {
                  const aud = getAudioById(rec.audioId);
                  if (!aud) return null;
                  return (
                    <div key={rec.audioId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.88rem' }}>
                        <strong>{getAudioTitle(aud, language)}</strong> ({formatAudioTime(rec.lastPositionSeconds)})
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => selectTrack(aud.id, true, rec.lastPositionSeconds)}
                      >
                        {t('jaapResume')}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.12rem', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Music size={18} /> {language === 'en' ? `My Playlists (${userPlaylists.length})` : `मेरी प्लेलिस्ट (${userPlaylists.length})`}
            </h2>
            <form onSubmit={handleCreatePlaylist} style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              <input
                type="text"
                className="input-field"
                style={{ minHeight: 38, padding: '6px 10px' }}
                placeholder={language === 'en' ? 'New playlist name...' : 'नई प्लेलिस्ट का नाम...'}
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                style={{ minHeight: 38 }}
                aria-label={language === 'en' ? 'Create playlist' : 'प्लेलिस्ट बनाएँ'}
              >
                <Plus size={16} />
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {userPlaylists.map((pl) => (
                <div key={pl.id} style={{ padding: 10, borderRadius: '8px', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--color-secondary)' }}>{pl.name}</strong>
                    {activeAudioItem && !pl.audioIds.includes(activeAudioItem.id) && (
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        style={{ minHeight: 28, padding: '2px 8px', fontSize: '0.74rem' }}
                        onClick={() => addAudioToPlaylist(pl.id, activeAudioItem.id)}
                      >
                        + {language === 'en' ? 'Add current track' : 'वर्तमान ट्रैक जोड़ें'}
                      </button>
                    )}
                  </div>
                  {pl.audioIds.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {language === 'en' ? 'Playlist is empty' : 'प्लेलिस्ट खाली है'}
                    </div>
                  ) : (
                    pl.audioIds.map((aid) => {
                      const aud = getAudioById(aid);
                      if (!aud) return null;
                      return (
                        <div key={aid} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', marginTop: 4 }}>
                          <button
                            type="button"
                            onClick={() => selectTrack(aud.id, true)}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--color-text)', textAlign: 'left' }}
                          >
                            ▶ {getAudioTitle(aud, language)}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeAudioFromPlaylist(pl.id, aid)}
                            aria-label={t('a11yRemoveFromPlaylist')}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
