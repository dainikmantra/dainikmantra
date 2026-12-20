import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  CheckCircle,
  Flame,
  Heart,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  getDeityName,
  getMantraDeityName,
  getMantraExplanation,
  getMantraMeaning,
  getMantraRepetitionNote,
  getMantraSourceReference,
  getMantraTitle,
  getMantraTraditionContext,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';

export function MantraDetailsPage() {
  const { language, t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const { mantras, getMantraBySlug, getDeityById, getPoojaGuideByDeityId } = useDevotionalContent();
  const mantra = (slug ? getMantraBySlug(slug) : undefined) ?? mantras[0];
  const deity = getDeityById(mantra.deityId);
  const relatedPooja = getPoojaGuideByDeityId(mantra.deityId);
  const { isFavorite, toggleFavorite } = useAppState();
  const favored = isFavorite(mantra.slug);

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 920 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          <Link to="/mantras" className="btn btn-soft btn-sm">
            <ArrowLeft size={16} />
            {t('mantrasHeaderTitle')}
          </Link>
          {deity && (
            <Link to={`/deities/${deity.slug}`} className="btn btn-outline btn-sm">
              {t('mantraDeityGuideLink', { deity: getDeityName(deity, language) })}
            </Link>
          )}
        </div>

        <article className="card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 96, flexShrink: 0 }}>
                <DeityPortrait
                  deityId={mantra.deityId}
                  theme={mantra.deityTheme}
                  deityNameHindi={getMantraDeityName(mantra, language)}
                  variant="card"
                />
              </div>
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <span className="badge">{getMantraDeityName(mantra, language)}</span>
                  {mantra.verificationStatus === 'VERIFIED' ? (
                    <span className="badge badge-verified">
                      <CheckCircle size={13} /> {mantra.sourceType} • {t('verifiedBadge')}
                    </span>
                  ) : (
                    <span className="badge badge-soft">
                      <AlertCircle size={13} /> {mantra.sourceType} • {t('needsReviewBadge')}
                    </span>
                  )}
                </div>
                <h1 className="section-title" style={{ margin: 0 }}>
                  {getMantraTitle(mantra, language)}
                </h1>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                  {language === 'en' ? mantra.titleHindi : mantra.titleEnglish} • {mantra.id} • ({mantra.suggestedCount})
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleFavorite(mantra.slug)}
              className={`btn btn-sm ${favored ? 'btn-secondary' : 'btn-outline'}`}
              aria-pressed={favored}
            >
              <Heart size={18} fill={favored ? '#FFFFFF' : 'none'} />
              {favored ? t('mantraRemoveFavorite') : t('mantraAddFavorite')}
            </button>
          </div>

          {/* A. Original Sanskrit */}
          <div className="sanskrit-callout" style={{ marginBottom: 24 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8 }}>
              {t('mantraDetailTitle')}
            </div>
            <p className="sanskrit-callout-text">{mantra.sanskritDevanagari}</p>
          </div>

          {/* B. Hindi Pronunciation & D. Complete Meaning */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 24 }}>
            <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.08rem', color: 'var(--color-secondary)' }}>
                {t('homePronunciationLabel')}
              </h2>
              <p className="font-hindi" style={{ margin: 0, fontSize: '1.08rem' }}>
                {mantra.hindiPronunciation}
              </p>
            </div>

            {/* C. Word-by-word Meaning */}
            <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.08rem', color: 'var(--color-secondary)' }}>
                {t('mantraWordByWordTitle')}
              </h2>
              <div className="samagri-grid">
                {mantra.wordByWordMeaningHindi.map((item) => (
                  <div
                    key={item.word}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="font-sanskrit" style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: '1.04rem' }}>
                      {item.word}
                    </div>
                    <div className="font-hindi" style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                      {item.meaningHindi}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--color-secondary)' }}>
                {t('homeMeaningLabel')}
              </h2>
              <p className="font-hindi" style={{ margin: 0, fontSize: '1.08rem' }}>
                {getMantraMeaning(mantra, language)}
              </p>
            </div>

            {/* E. Spiritual & Traditional Context */}
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--color-secondary)' }}>
                {t('mantraDetailedExplanationTitle')}
              </h2>
              <p className="font-hindi" style={{ margin: '0 0 6px', color: 'var(--color-text-muted)' }}>
                {getMantraExplanation(mantra, language)}
              </p>
              <p className="font-hindi" style={{ margin: '0 0 6px', fontSize: '0.94rem' }}>
                <strong>{t('traditionalContextLabel')}:</strong> {getMantraTraditionContext(mantra, language)}
              </p>
              <p className="font-hindi" style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                <strong>({mantra.suggestedCount})</strong> {getMantraRepetitionNote(mantra, language)}
              </p>
            </div>

            {/* Sources and Verification */}
            <div className="notice-box font-hindi">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 4 }}>
                <BookMarked size={18} />
                {t('sourceLabel')} ({mantra.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')})
              </div>
              <div><strong>{t('sourceLabel')}:</strong> {getMantraSourceReference(mantra, language)} ({mantra.sourceType})</div>
              {language === 'hi' && (
                <div style={{ marginTop: 4, color: 'var(--color-text-muted)' }}>
                  {mantra.verificationNoteHindi}
                </div>
              )}
              {mantra.traditionNotesHindi && language === 'hi' && (
                <div style={{ marginTop: 4, color: 'var(--color-text-muted)' }}>
                  {mantra.traditionNotesHindi}
                </div>
              )}
            </div>
          </div>

          {/* Audio status notice */}
          <div
            style={{
              padding: 16,
              borderRadius: 'var(--radius-sm)',
              border: '1px dashed var(--color-accent)',
              backgroundColor: '#FFFDF8',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginBottom: 24,
            }}
          >
            <Volume2 size={24} color="#762C24" style={{ flexShrink: 0 }} />
            <div className="font-hindi" style={{ fontSize: '0.94rem', color: 'var(--color-text-muted)' }}>
              <strong style={{ color: 'var(--color-secondary)' }}>{t('mantraAudioLabel')}</strong>{' '}
              {t('mantraAudioPending')}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary">
              <Sparkles size={18} />
              {t('mantraStartJaapWithCount', { count: mantra.suggestedCount })}
            </Link>
            {relatedPooja && deity && (
              <Link to={`/deities/${deity.slug}`} className="btn btn-outline">
                <Flame size={18} />
                {getDeityName(deity, language)} — {t('deityOpenPoojaBtn')}
              </Link>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(mantra.slug)}
              className="btn btn-soft"
            >
              <Heart size={18} fill={favored ? '#762C24' : 'none'} />
              {favored ? t('mantraRemoveFavorite') : t('mantraAddFavorite')}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
