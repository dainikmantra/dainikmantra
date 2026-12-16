import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import {
  FESTIVAL_GUIDES,
  getIstDateContext,
  getUpcomingDarshanSchedule,
  WEEKDAYS,
  type WeekdayInfo,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useDevotionalContent } from '../context/ContentContext';

export function DeitiesPage() {
  const { deities, weekdayRelations, darshanImages, isLoading } = useDevotionalContent();
  const ist = getIstDateContext();
  const sampleSchedule = getUpcomingDarshanSchedule('deity-shiva', 7, { collection: darshanImages });
  return (
    <div className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge">देवी-देवता एवं पर्व परिचय</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              प्रमुख देवी-देवता (Deities Directory)
            </h1>
            <p className="section-subtitle">
              अपनी श्रद्धा के अनुसार किसी भी देवता को चुनें और उनकी पूजा विधि, मंत्र, संबद्ध वार एवं पर्व पढ़ें
            </p>
          </div>
          <Link to="/pooja" className="btn btn-outline btn-sm">
            वार के अनुसार पूजा देखें <ArrowRight size={16} />
          </Link>
        </div>

        {isLoading && (
          <p className="font-hindi" style={{ color: 'var(--color-text-muted)', marginBottom: 14 }}>
            देवी-देवता जानकारी लोड हो रही है...
          </p>
        )}

        <div className="grid-3" style={{ marginBottom: 40 }}>
          {deities.map((deity) => {
            const weekdayLinks = weekdayRelations
              .filter((r) => r.deityId === deity.id && r.publicationStatus === 'PUBLISHED')
              .map((relation) => ({
                relation,
                weekday: WEEKDAYS.find((w) => w.key === relation.weekdayKey),
              }))
              .filter((x): x is { relation: typeof x.relation; weekday: WeekdayInfo } => Boolean(x.weekday));
            return (
              <article
                key={deity.id}
                className="card card-interactive"
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div style={{ maxWidth: 200, width: '100%', marginInline: 'auto' }}>
                  <DeityPortrait deityId={deity.id} theme={deity.theme} deityNameHindi={deity.nameHindi} variant="card" />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.22rem', color: 'var(--color-secondary)' }}>
                    {deity.nameHindi}
                  </h2>
                  <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    {deity.nameEnglish}
                  </div>
                </div>

                <p className="font-hindi" style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-text)' }}>
                  {deity.shortDescriptionHindi}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {weekdayLinks.map(({ weekday }) => (
                    <span key={weekday.id} className="badge badge-soft" style={{ fontSize: '0.76rem' }}>
                      {weekday.weekdayHindi}
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 6, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <Link to={`/deities/${deity.slug}`} className="btn btn-primary btn-sm">
                    पूजा व विवरण देखें
                  </Link>
                  <Link to={`/mantras?deity=${deity.id}`} className="btn btn-outline btn-sm">
                    <BookOpen size={15} /> मंत्र
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Initial Researched Festival Collection */}
        <div className="section-header">
          <div>
            <span className="badge">प्रमुख हिंदू पर्व एवं व्रत परिचय (प्रारंभिक संग्रह)</span>
            <h2 className="section-title" style={{ marginTop: 10 }}>
              प्रमुख धार्मिक पर्व (Festival Guides)
            </h2>
            <p className="section-subtitle">
              पंचांग तिथियाँ प्रतिवर्ष परिवर्तित होती हैं; यहाँ परंपरागत पर्वों का प्रारंभिक संक्षिप्त परिचय दिया गया है
            </p>
          </div>
        </div>

        <div className="grid-2">
          {FESTIVAL_GUIDES.map((fest) => (
            <article key={fest.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <h3 style={{ margin: 0, color: 'var(--color-secondary)', fontSize: '1.16rem' }}>
                    {fest.nameHindi} ({fest.nameEnglish})
                  </h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <CalendarDays size={14} /> {fest.timingNoteHindi}
                  </div>
                </div>
                {fest.verificationStatus === 'VERIFIED' ? (
                  <span className="badge badge-verified" style={{ fontSize: '0.74rem' }}>
                    <CheckCircle size={12} /> VERIFIED
                  </span>
                ) : (
                  <span className="badge badge-soft" style={{ fontSize: '0.74rem' }}>
                    <AlertCircle size={12} /> NEEDS_REVIEW
                  </span>
                )}
              </div>

              <p className="font-hindi" style={{ margin: 0, fontSize: '0.94rem' }}>
                {fest.descriptionHindi}
              </p>
              <p className="font-hindi" style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                <strong>परंपरागत आचार:</strong> {fest.traditionalObservanceHindi}
              </p>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                <strong>स्रोत:</strong> {fest.sourceReference}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                {fest.associatedDeityIds.map((id) => {
                  const deity = deities.find((d) => d.id === id);
                  if (!deity) return null;
                  return (
                    <Link key={id} to={`/deities/${deity.slug}`} className="btn btn-soft btn-sm">
                      <Sparkles size={14} /> {deity.nameHindi}
                    </Link>
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        {/* Daily Rotation Schedule Preview */}
        <div className="card" style={{ marginTop: 32 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--color-secondary)' }}>
                दैनिक दर्शन चित्र रोटेशन (IST Calendar Rotation Preview)
              </h2>
              <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                आज की तिथि ({ist.isoDateIst} IST) से आगामी 7 दिनों का स्वचालित दर्शन कार्यक्रम — एक ही दिन में चित्र नहीं बदलता
              </div>
            </div>
            <span className="badge">Asia/Kolkata (IST)</span>
          </div>

          <div className="samagri-grid">
            {sampleSchedule.map((slot) => (
              <div
                key={slot.dateIst}
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: '0.88rem' }}>
                  {slot.dateIst} (IST)
                </div>
                <div className="font-hindi" style={{ fontSize: '0.86rem', color: 'var(--color-text)' }}>
                  {slot.image?.titleHindi ?? 'चित्र प्रतीक्षारत'}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  मोड: {slot.selectionReason}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
