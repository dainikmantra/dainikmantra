import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  CalendarDays,
  CheckCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  getDeityIntroduction,
  getDeityName,
  getDeitySourceReference,
  getDeityTraditionalSignificance,
  getFestivalDescription,
  getFestivalName,
  getFestivalsByDeityId,
  getFestivalTiming,
  getMantraMeaning,
  getMantraSourceReference,
  getMantraTitle,
  getPoojaAartiInfo,
  getPoojaConcluding,
  getPoojaImportantNotes,
  getPoojaIntroduction,
  getPoojaPreparation,
  getPoojaSamagriName,
  getPoojaSamagriSubstitution,
  getPoojaSourceReference,
  getPoojaStepInstruction,
  getPoojaStepTitle,
  getPoojaTitle,
  getRelationTraditionLabel,
  getSamagriCategoryLabel,
  getWeekdayName,
  POOJA_TRADITION_DISCLAIMER_HINDI,
  WEEKDAYS,
  type WeekdayInfo,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';

export function DeityDetailsPage() {
  const { language, t } = useTranslation();
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const fromDay = searchParams.get('day');

  const {
    deities,
    mantras,
    audioTracks,
    weekdayRelations: allWeekdayRelations,
    getDeityBySlug,
    getPoojaGuideByDeityId,
    getMantraBySlug,
  } = useDevotionalContent();

  const deity = (slug ? getDeityBySlug(slug) : undefined) ?? deities[0];
  const poojaGuide = getPoojaGuideByDeityId(deity.id);
  const aartiInfo = poojaGuide ? getPoojaAartiInfo(poojaGuide, language) : undefined;
  const weekdayRelations = allWeekdayRelations
    .filter((r) => r.deityId === deity.id && r.publicationStatus === 'PUBLISHED')
    .map((relation) => ({
      relation,
      weekday: WEEKDAYS.find((w) => w.key === relation.weekdayKey),
    }))
    .filter((x): x is { relation: typeof x.relation; weekday: WeekdayInfo } => Boolean(x.weekday));
  const deityMantras = mantras.filter(
    (m) => m.deityId === deity.id && m.publicationStatus === 'PUBLISHED'
  );
  const relatedFestivals = getFestivalsByDeityId(deity.id);
  const primaryMantra =
    deityMantras[0] ?? (poojaGuide ? getMantraBySlug(poojaGuide.relevantMantraSlugs[0]) : undefined);
  const deityAudio = audioTracks.filter(
    (a) => a.deityId === deity.id && a.availabilityStatus === 'AVAILABLE' && a.publicationStatus === 'PUBLISHED'
  );

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 980 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          <Link to={fromDay ? `/pooja/${fromDay}` : '/deities'} className="btn btn-soft btn-sm">
            <ArrowLeft size={16} />
            {fromDay ? t('goBack') : t('allDeities')}
          </Link>
          <Link to="/pooja" className="btn btn-outline btn-sm">
            {t('poojaHeaderTitle')}
          </Link>
        </div>

        {/* 1. Deity Introduction & Traditional Significance */}
        <article className="card" style={{ marginBottom: 24, border: '1.5px solid var(--color-accent)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', marginBottom: 18 }}>
            <DeityPortrait
              deityId={deity.id}
              theme={deity.theme}
              deityNameHindi={getDeityName(deity, language)}
              variant="feature"
              showDisclosure
            />
            <div style={{ flex: '1 1 300px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                {deity.verificationStatus === 'VERIFIED' ? (
                  <span className="badge badge-verified">
                    <CheckCircle size={13} /> {t('verifiedBadge')}
                  </span>
                ) : (
                  <span className="badge badge-soft">
                    <AlertCircle size={13} /> {t('needsReviewBadge')}
                  </span>
                )}
                <span className="badge">
                  {language === 'en' ? deity.nameHindi : deity.nameEnglish}
                </span>
              </div>
              <h1 className="section-title" style={{ margin: 0 }}>
                {getDeityName(deity, language)}
              </h1>
              <p className="font-hindi" style={{ margin: '10px 0 0', fontSize: '1.03rem' }}>
                {getDeityIntroduction(deity, language)}
              </p>
            </div>
          </div>

          <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', marginBottom: 16 }}>
            <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
              {t('poojaSignificanceTitle')}
            </div>
            <p className="font-hindi" style={{ margin: 0 }}>
              {getDeityTraditionalSignificance(deity, language)}
            </p>
          </div>

          {/* Associated Weekdays (Many-to-Many) */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CalendarDays size={17} /> {t('deityWeekdaysTitle')}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {weekdayRelations.map(({ relation, weekday }) => (
                <Link
                  key={relation.id}
                  to={`/pooja/${weekday.key}/${deity.slug}`}
                  className="badge"
                  style={{ padding: '7px 14px' }}
                >
                  {getWeekdayName(weekday, language)} ({getRelationTraditionLabel(relation, language)})
                </Link>
              ))}
            </div>
          </div>

          {primaryMantra && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to={`/jaap/${primaryMantra.slug}`} className="btn btn-primary">
                <Sparkles size={18} />
                {t('homeStartJaapBtn')} ({getMantraTitle(primaryMantra, language)})
              </Link>
              <Link to={`/mantras?deity=${deity.id}`} className="btn btn-outline">
                {t('homeAllMantrasBtn')}
              </Link>
            </div>
          )}
        </article>

        {/* 2. Pooja Vidhi & Pooja Samagri */}
        {poojaGuide && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: 10 }}>
              {getPoojaTitle(poojaGuide, language)}
            </h2>
            <p className="font-hindi" style={{ color: 'var(--color-text-muted)', marginBottom: 18 }}>
              {getPoojaIntroduction(poojaGuide, language)}
            </p>

            <div className="notice-box font-hindi" style={{ marginBottom: 20 }}>
              {language === 'en'
                ? 'Customs and fasting practices vary by region, family, and sampradaya.'
                : POOJA_TRADITION_DISCLAIMER_HINDI}
            </div>

            <div style={{ marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 10px', color: 'var(--color-secondary)' }}>
                {t('poojaPreparationTitle')}
              </h3>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {getPoojaPreparation(poojaGuide, language).map((item) => (
                  <li key={item} className="font-hindi">{item}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: 22 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)' }}>
                {t('poojaSamagriTitle')}
              </h3>
              <div className="samagri-grid">
                {poojaGuide.samagriItems.map((item) => {
                  const sub = getPoojaSamagriSubstitution(poojaGuide.id, item, language);
                  return (
                    <div key={item.id} className="samagri-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                        <CheckCircle2 size={17} color={item.isEssential ? '#2E7D32' : '#E58A24'} style={{ flexShrink: 0 }} />
                        <span className="font-hindi" style={{ fontWeight: 600 }}>
                          {getPoojaSamagriName(poojaGuide.id, item, language)}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                        {getSamagriCategoryLabel(item.category, language)} •{' '}
                        {item.isEssential ? t('essentialBadge') : t('poojaOptionalLabel')}
                        {sub ? ` — ${sub}` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ marginBottom: 22 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)' }}>
                {t('poojaStepsTitle')}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {poojaGuide.stepsHindi.map((step) => (
                  <div
                    key={step.stepNumber}
                    style={{
                      display: 'flex',
                      gap: 14,
                      alignItems: 'flex-start',
                      padding: 14,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg)',
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        backgroundColor: step.isEssential ? 'var(--color-primary)' : 'var(--color-secondary)',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {step.stepNumber}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 4 }}>
                        {getPoojaStepTitle(poojaGuide.id, step, language)}
                      </div>
                      <div className="font-hindi">
                        {getPoojaStepInstruction(poojaGuide.id, step, language)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aarti Info & Concluding Practices */}
            <div className="grid-2">
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <strong style={{ color: 'var(--color-secondary)' }}>{t('poojaConcludingTitle')}</strong>
                  <span className={`badge ${aartiInfo?.verificationStatus === 'VERIFIED' ? 'badge-verified' : 'badge-soft'}`} style={{ fontSize: '0.72rem' }}>
                    {aartiInfo?.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')}
                  </span>
                </div>
                <div className="font-hindi" style={{ fontWeight: 600, marginBottom: 4 }}>
                  {aartiInfo?.titleHindi}
                </div>
                <div className="font-hindi" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
                  {aartiInfo?.guidanceHindi}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                  {t('sourceLabel')}: {aartiInfo?.sourceReference}
                </div>
              </div>

              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <strong style={{ color: 'var(--color-secondary)', display: 'block', marginBottom: 8 }}>
                  {t('poojaAartiNotesTitle')}
                </strong>
                <ul style={{ margin: '0 0 10px', paddingLeft: 18 }}>
                  {getPoojaConcluding(poojaGuide, language).map((p) => (
                    <li key={p} className="font-hindi" style={{ fontSize: '0.92rem' }}>{p}</li>
                  ))}
                </ul>
                <p className="font-hindi" style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  {getPoojaImportantNotes(poojaGuide, language)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Popular Mantras for this Deity */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="section-title" style={{ fontSize: '1.45rem', marginBottom: 16 }}>
            {t('deityMantrasTitle')} ({deityMantras.length})
          </h2>
          {deityMantras.length === 0 ? (
            <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
              {t('mantraEmptyState')}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {deityMantras.map((mantra) => (
                <div
                  key={mantra.id}
                  style={{
                    padding: 18,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: '#FFFDF9',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    <strong style={{ fontSize: '1.12rem', color: 'var(--color-secondary)' }}>
                      {getMantraTitle(mantra, language)}
                    </strong>
                    {mantra.verificationStatus === 'VERIFIED' ? (
                      <span className="badge badge-verified" style={{ fontSize: '0.75rem' }}>
                        <CheckCircle size={13} /> {t('verifiedBadge')}
                      </span>
                    ) : (
                      <span className="badge badge-soft" style={{ fontSize: '0.75rem' }}>
                        <AlertCircle size={13} /> {t('needsReviewBadge')}
                      </span>
                    )}
                  </div>
                  <p className="font-sanskrit" style={{ margin: '0 0 10px', fontSize: '1.25rem', color: 'var(--color-secondary)', whiteSpace: 'pre-line' }}>
                    {mantra.sanskritDevanagari}
                  </p>
                  <p className="font-hindi" style={{ margin: '0 0 6px', fontSize: '0.96rem' }}>
                    <strong>{t('homePronunciationLabel')}:</strong> {mantra.hindiPronunciation}
                  </p>
                  <p className="font-hindi" style={{ margin: '0 0 10px', fontSize: '0.96rem', color: 'var(--color-text-muted)' }}>
                    <strong>{t('homeMeaningLabel')}:</strong> {getMantraMeaning(mantra, language)}
                  </p>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: 12 }}>
                    <BookMarked size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                    {t('sourceLabel')}: {getMantraSourceReference(mantra, language)}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary btn-sm">
                      <Sparkles size={15} /> {t('homeStartJaapBtn')}
                    </Link>
                    <Link to={`/mantras/${mantra.slug}`} className="btn btn-outline btn-sm">
                      {t('mantraFullDetailsBtn')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Related Festivals & Verified Source */}
        <div className="grid-2">
          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
              {t('deityFestivalsTitle')}
            </h2>
            {relatedFestivals.length === 0 ? (
              <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                —
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {relatedFestivals.map((f) => (
                  <div key={f.id} style={{ padding: 12, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>
                      {getFestivalName(f, language)}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                      {getFestivalTiming(f, language)}
                    </div>
                    <div className="font-hindi" style={{ fontSize: '0.9rem', marginTop: 4 }}>
                      {getFestivalDescription(f, language)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
              {t('sourceLabel')}
            </h2>
            <p className="font-hindi" style={{ margin: '0 0 10px' }}>
              <strong>{getDeityName(deity, language)}:</strong> {getDeitySourceReference(deity, language)}
            </p>
            {poojaGuide && (
              <p className="font-hindi" style={{ margin: '0 0 12px', color: 'var(--color-text-muted)' }}>
                <strong>{t('poojaHeaderTitle')}:</strong> {getPoojaSourceReference(poojaGuide, language)}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link to={`/music?deity=${deity.id}`} className="btn btn-outline btn-sm">
                {t('navMusic')} ({deityAudio.length})
              </Link>
              <Link to="/deities" className="btn btn-soft btn-sm">
                {t('allDeities')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
