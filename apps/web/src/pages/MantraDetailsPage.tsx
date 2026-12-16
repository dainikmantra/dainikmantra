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
import { DeityPortrait } from '../components/DeityPortrait';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';

export function MantraDetailsPage() {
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
            मंत्र संग्रह पर लौटें
          </Link>
          {deity && (
            <Link to={`/deities/${deity.slug}`} className="btn btn-outline btn-sm">
              {deity.nameHindi} का पृष्ठ देखें
            </Link>
          )}
        </div>

        <article className="card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 96, flexShrink: 0 }}>
                <DeityPortrait deityId={mantra.deityId} theme={mantra.deityTheme} deityNameHindi={mantra.deityHindi} variant="card" />
              </div>
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <span className="badge">{mantra.deityHindi}</span>
                  {mantra.verificationStatus === 'VERIFIED' ? (
                    <span className="badge badge-verified">
                      <CheckCircle size={13} /> {mantra.sourceType} • VERIFIED
                    </span>
                  ) : (
                    <span className="badge badge-soft">
                      <AlertCircle size={13} /> {mantra.sourceType} • NEEDS_REVIEW
                    </span>
                  )}
                </div>
                <h1 className="section-title" style={{ margin: 0 }}>
                  {mantra.titleHindi}
                </h1>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
                  {mantra.titleEnglish} • ID: {mantra.id} • पारंपरिक जप सुझाव: {mantra.suggestedCount}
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
              {favored ? 'पसंदीदा में सहेजा गया' : 'Add to Favorites'}
            </button>
          </div>

          {/* A. Original Sanskrit */}
          <div className="sanskrit-callout" style={{ marginBottom: 24 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8 }}>
              मूल संस्कृत पाठ (Original Sanskrit in Devanagari)
            </div>
            <p className="sanskrit-callout-text">{mantra.sanskritDevanagari}</p>
          </div>

          {/* B. Hindi Pronunciation & D. Complete Meaning */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 24 }}>
            <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.08rem', color: 'var(--color-secondary)' }}>
                हिंदी उच्चारण मार्गदर्शिका (Hindi Pronunciation)
              </h2>
              <p className="font-hindi" style={{ margin: 0, fontSize: '1.08rem' }}>
                {mantra.hindiPronunciation}
              </p>
            </div>

            {/* C. Word-by-word Meaning */}
            <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: '1.08rem', color: 'var(--color-secondary)' }}>
                शब्द-दर-शब्द अर्थ (Word-by-Word Meaning)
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
                संपूर्ण हिंदी अर्थ (Complete Hindi Meaning)
              </h2>
              <p className="font-hindi" style={{ margin: 0, fontSize: '1.08rem' }}>
                {mantra.hindiMeaning}
              </p>
            </div>

            {/* E. Spiritual & Traditional Context */}
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--color-secondary)' }}>
                आध्यात्मिक एवं पारंपरिक संदर्भ (Spiritual &amp; Traditional Context)
              </h2>
              <p className="font-hindi" style={{ margin: '0 0 6px', color: 'var(--color-text-muted)' }}>
                {mantra.detailedExplanationHindi}
              </p>
              <p className="font-hindi" style={{ margin: '0 0 6px', fontSize: '0.94rem' }}>
                <strong>पारंपरिक संदर्भ:</strong> {mantra.traditionalContextHindi}
              </p>
              <p className="font-hindi" style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                <strong>जप संख्या मार्गदर्शन:</strong> {mantra.repetitionGuidanceNoteHindi}
              </p>
            </div>

            {/* Sources and Verification */}
            <div className="notice-box font-hindi">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 4 }}>
                <BookMarked size={18} />
                स्रोत एवं सत्यापन स्थिति ({mantra.verificationStatus})
              </div>
              <div><strong>ग्रंथ / स्रोत शीर्षक:</strong> {mantra.sourceTitleHindi} ({mantra.sourceType})</div>
              <div><strong>संदर्भ:</strong> {mantra.sourceReference}</div>
              <div style={{ marginTop: 4, color: 'var(--color-text-muted)' }}>
                <strong>समीक्षा स्थिति:</strong> {mantra.verificationNoteHindi}
              </div>
              {mantra.traditionNotesHindi && (
                <div style={{ marginTop: 4, color: 'var(--color-text-muted)' }}>
                  <strong>पाठ भेद / परंपरा टिप्पणी:</strong> {mantra.traditionNotesHindi}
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
              <strong style={{ color: 'var(--color-secondary)' }}>उच्चारण ऑडियो ({mantra.audioStatus}):</strong>{' '}
              यह स्थान केवल सत्यापित एवं स्पष्ट संस्कृत उच्चारण रिकॉर्डिंग के लिए सुरक्षित है। असत्यापित ऑडियो प्रकाशित नहीं किया गया है।
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary">
              <Sparkles size={18} />
              Start Jaap ({mantra.suggestedCount} बार जप शुरू करें)
            </Link>
            {relatedPooja && deity && (
              <Link to={`/deities/${deity.slug}`} className="btn btn-outline">
                <Flame size={18} />
                संबंधित पूजा विधि ({deity.nameHindi})
              </Link>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(mantra.slug)}
              className="btn btn-soft"
            >
              <Heart size={18} fill={favored ? '#762C24' : 'none'} />
              {favored ? 'पसंदीदा से हटाएँ' : 'पसंदीदा में जोड़ें'}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
