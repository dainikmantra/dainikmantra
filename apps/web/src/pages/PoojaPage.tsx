import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CheckCircle,
  CheckCircle2,
  Flame,
  Sparkles,
} from 'lucide-react';
import {
  getDeityName,
  getIstDateContext,
  getMantraMeaning,
  getMantraTitle,
  getPoojaAartiInfo,
  getPoojaConcluding,
  getPoojaImportantNotes,
  getPoojaIntroduction,
  getPoojaPreparation,
  getPoojaSamagriName,
  getPoojaSamagriSubstitution,
  getPoojaSignificance,
  getPoojaSourceReference,
  getPoojaStepInstruction,
  getPoojaStepTitle,
  getPoojaTitle,
  getRelationContext,
  getRelationTraditionLabel,
  getSamagriCategoryLabel,
  getWeekdayInfo,
  getWeekdayName,
  getWeekdaySummary,
  POOJA_TRADITION_DISCLAIMER_HINDI,
  WEEKDAYS,
  type WeekdayKey,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';

const VALID_DAYS = new Set<WeekdayKey>(WEEKDAYS.map((w) => w.key));

export function PoojaPage() {
  const { language, t } = useTranslation();
  const {
    getDeitiesForWeekday,
    getDeityBySlug,
    getMantraBySlug,
    getPoojaGuideByDeityId,
  } = useDevotionalContent();

  const { dayKey, deitySlug } = useParams<{ dayKey?: string; deitySlug?: string }>();
  const navigate = useNavigate();
  const ist = getIstDateContext();

  const resolvedDay: WeekdayKey =
    dayKey && VALID_DAYS.has(dayKey as WeekdayKey) ? (dayKey as WeekdayKey) : ist.weekdayKey;

  const [selectedDay, setSelectedDay] = useState<WeekdayKey>(resolvedDay);
  const deityOptions = getDeitiesForWeekday(selectedDay);

  const [selectedDeitySlug, setSelectedDeitySlug] = useState<string>(
    deitySlug || deityOptions[0]?.deity.slug || 'shiva'
  );

  useEffect(() => {
    setSelectedDay(resolvedDay);
  }, [resolvedDay]);

  useEffect(() => {
    const options = getDeitiesForWeekday(selectedDay);
    if (deitySlug) {
      setSelectedDeitySlug(deitySlug);
    } else if (!options.some((o) => o.deity.slug === selectedDeitySlug)) {
      setSelectedDeitySlug(options[0]?.deity.slug ?? 'shiva');
    }
  }, [selectedDay, deitySlug, selectedDeitySlug, getDeitiesForWeekday]);

  const weekdayInfo = getWeekdayInfo(selectedDay);
  const activeDeity =
    getDeityBySlug(selectedDeitySlug) ?? deityOptions[0]?.deity;
  const activeGuide = activeDeity ? getPoojaGuideByDeityId(activeDeity.id) : undefined;
  const aartiInfo = activeGuide ? getPoojaAartiInfo(activeGuide, language) : undefined;
  const relevantMantras = (activeGuide?.relevantMantraSlugs ?? [])
    .map((slug) => getMantraBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const handleSelectWeekday = (key: WeekdayKey) => {
    setSelectedDay(key);
    const firstSlug = getDeitiesForWeekday(key)[0]?.deity.slug;
    if (firstSlug) {
      setSelectedDeitySlug(firstSlug);
    }
    navigate(`/pooja/${key}`, { replace: true });
  };

  const handleSelectDeity = (slug: string) => {
    setSelectedDeitySlug(slug);
    navigate(`/pooja/${selectedDay}/${slug}`, { replace: true });
  };

  return (
    <div className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge">{t('poojaHeaderTitle')}</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              {t('poojaHeaderTitle')}
            </h1>
            <p className="section-subtitle">
              {t('homeTodayWorshipSubtitle', {
                weekday: language === 'en' ? ist.weekdayEnglish : ist.weekdayHindi,
              })}
            </p>
          </div>
          <Link to="/deities" className="btn btn-outline btn-sm">
            {t('allDeities')}
          </Link>
        </div>

        {/* Step 1: 7 Weekday Cards */}
        <div className="grid-7" style={{ marginBottom: 22 }}>
          {WEEKDAYS.map((day) => {
            const isSelected = day.key === selectedDay;
            const isToday = day.key === ist.weekdayKey;
            const options = getDeitiesForWeekday(day.key);
            const lead = options[0]?.deity;
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => handleSelectWeekday(day.key)}
                className="card card-interactive"
                style={{
                  padding: 14,
                  textAlign: 'center',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  borderColor: isSelected ? 'var(--color-primary)' : undefined,
                  borderWidth: isSelected ? 2 : 1,
                  backgroundColor: isSelected ? '#FFF4E4' : 'var(--color-card)',
                }}
              >
                <span className={`badge ${isToday ? '' : 'badge-soft'}`} style={{ fontSize: '0.75rem' }}>
                  {getWeekdayName(day, language)} {isToday ? t('poojaTodaySuffix') : ''}
                </span>
                {lead && (
                  <DeityPortrait
                    deityId={lead.id}
                    theme={lead.theme}
                    deityNameHindi={getDeityName(lead, language)}
                    variant="thumb"
                  />
                )}
                <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--color-secondary)' }}>
                  {options.length} {language === 'en' ? 'options' : 'देव विकल्प'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="notice-box font-hindi" style={{ marginBottom: 24 }}>
          {language === 'en'
            ? 'Customs and fasting practices vary by region, family, and sampradaya. These weekday associations reflect common devotional traditions rather than strict mandates.'
            : POOJA_TRADITION_DISCLAIMER_HINDI}
        </div>

        {/* Step 2: Selectable Deity Cards for the Selected Weekday */}
        <div style={{ marginBottom: 28 }}>
          <h2 className="section-title" style={{ fontSize: '1.45rem', marginBottom: 6 }}>
            {t('poojaDeitySelectionTitle', { weekday: getWeekdayName(weekdayInfo, language) })}
          </h2>
          <p className="font-hindi" style={{ margin: '0 0 18px', color: 'var(--color-text-muted)' }}>
            {getWeekdaySummary(weekdayInfo, language)}
          </p>

          <div className="grid-3">
            {deityOptions.map(({ relation, deity }) => {
              const isSelected = activeDeity?.id === deity.id;
              return (
                <article
                  key={relation.id}
                  className="card card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    borderColor: isSelected ? 'var(--color-primary)' : undefined,
                    borderWidth: isSelected ? 2 : 1,
                    backgroundColor: isSelected ? '#FFF8EE' : 'var(--color-card)',
                  }}
                >
                  <div style={{ maxWidth: 185, width: '100%', marginInline: 'auto' }}>
                    <DeityPortrait
                      deityId={deity.id}
                      theme={deity.theme}
                      deityNameHindi={getDeityName(deity, language)}
                      variant="card"
                    />
                  </div>
                  <div>
                    <span className="badge badge-soft" style={{ fontSize: '0.73rem', marginBottom: 4 }}>
                      {getWeekdayName(weekdayInfo, language)} • {getRelationTraditionLabel(relation, language)}
                    </span>
                    <h3 style={{ margin: 0, fontSize: '1.16rem', color: 'var(--color-secondary)' }}>
                      {getDeityName(deity, language)}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      {language === 'en' ? deity.nameHindi : deity.nameEnglish}
                    </div>
                  </div>

                  <p className="font-hindi" style={{ margin: 0, fontSize: '0.92rem' }}>
                    {getRelationContext(relation, language)}
                  </p>

                  <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => handleSelectDeity(deity.slug)}
                      className={`btn btn-sm ${isSelected ? 'btn-secondary' : 'btn-primary'}`}
                    >
                      <Flame size={15} />
                      {isSelected ? t('poojaSelectGuideTitle') : t('homeViewPoojaBtn')}
                    </button>
                    <Link to={`/mantras?deity=${deity.id}`} className="btn btn-outline btn-sm">
                      <BookOpen size={15} /> {t('homeViewMantrasBtn')}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Step 3: Complete 15-Part Pooja Guide for the Selected Deity */}
        {activeDeity && activeGuide && (
          <div className="card" style={{ border: '1.5px solid var(--color-accent)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 18, marginBottom: 20 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
                <DeityPortrait
                  deityId={activeDeity.id}
                  theme={activeDeity.theme}
                  deityNameHindi={getDeityName(activeDeity, language)}
                  variant="feature"
                  showDisclosure
                />
                <div style={{ flex: '1 1 280px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                    <span className="badge">{getWeekdayName(weekdayInfo, language)}</span>
                    {activeGuide.verificationStatus === 'VERIFIED' ? (
                      <span className="badge badge-verified">
                        <CheckCircle size={13} /> {t('verifiedBadge')}
                      </span>
                    ) : (
                      <span className="badge badge-soft">
                        <AlertCircle size={13} /> {t('needsReviewBadge')}
                      </span>
                    )}
                  </div>
                  <h2 className="section-title" style={{ margin: 0 }}>
                    {getPoojaTitle(activeGuide, language)}
                  </h2>
                  <div style={{ fontSize: '0.94rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                    {t('poojaGuideDeityPrefix')} {getDeityName(activeDeity, language)}
                  </div>
                </div>
              </div>

              <Link to={`/deities/${activeDeity.slug}?day=${selectedDay}`} className="btn btn-outline btn-sm">
                {t('poojaCompleteIntroLink')}
              </Link>
            </div>

            {/* Significance & Introduction */}
            <div className="grid-2" style={{ marginBottom: 20 }}>
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--color-secondary)' }}>
                  {t('poojaSignificanceTitle')}
                </h3>
                <p className="font-hindi" style={{ margin: 0 }}>
                  {getPoojaSignificance(activeGuide, language)}
                </p>
              </div>
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--color-secondary)' }}>
                  {t('poojaPreparationTitle')}
                </h3>
                <p className="font-hindi" style={{ margin: '0 0 8px' }}>
                  {getPoojaIntroduction(activeGuide, language)}
                </p>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {getPoojaPreparation(activeGuide, language).map((item) => (
                    <li key={item} className="font-hindi" style={{ fontSize: '0.93rem' }}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pooja Samagri */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)', fontSize: '1.15rem' }}>
                {t('poojaSamagriTitle')}
              </h3>
              <div className="samagri-grid">
                {activeGuide.samagriItems.map((item) => {
                  const sub = getPoojaSamagriSubstitution(activeGuide.id, item, language);
                  return (
                    <div key={item.id} className="samagri-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={17} color={item.isEssential ? '#2E7D32' : '#E58A24'} style={{ flexShrink: 0 }} />
                        <span className="font-hindi" style={{ fontWeight: 600 }}>
                          {getPoojaSamagriName(activeGuide.id, item, language)}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                        {getSamagriCategoryLabel(item.category, language)} •{' '}
                        {item.isEssential ? t('essentialBadge') : t('poojaOptionalLabel')}
                        {sub ? ` — ${t('poojaSubstitutionPrefix')} ${sub}` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step-by-step Vidhi */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)', fontSize: '1.15rem' }}>
                {t('poojaStepsTitle')}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activeGuide.stepsHindi.map((step) => (
                  <div
                    key={step.stepNumber}
                    style={{
                      display: 'flex',
                      gap: 14,
                      alignItems: 'flex-start',
                      padding: 15,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: '#FFFDF9',
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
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
                        {getPoojaStepTitle(activeGuide.id, step, language)}
                      </div>
                      <div className="font-hindi">
                        {getPoojaStepInstruction(activeGuide.id, step, language)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Relevant Sanskrit Mantras */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)', fontSize: '1.15rem' }}>
                {t('poojaRelevantMantrasTitle')}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {relevantMantras.map((mantra) => (
                  <div
                    key={mantra.id}
                    style={{
                      padding: 18,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                      <strong style={{ color: 'var(--color-secondary)', fontSize: '1.08rem' }}>
                        {getMantraTitle(mantra, language)}
                      </strong>
                      <span className={`badge ${mantra.verificationStatus === 'VERIFIED' ? 'badge-verified' : 'badge-soft'}`} style={{ fontSize: '0.73rem' }}>
                        {mantra.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')}
                      </span>
                    </div>
                    <p className="font-sanskrit" style={{ margin: '0 0 10px', fontSize: '1.25rem', color: 'var(--color-secondary)', whiteSpace: 'pre-line' }}>
                      {mantra.sanskritDevanagari}
                    </p>
                    <p className="font-hindi" style={{ margin: '0 0 6px', fontSize: '0.94rem' }}>
                      <strong>{t('homePronunciationLabel')}:</strong> {mantra.hindiPronunciation}
                    </p>
                    <p className="font-hindi" style={{ margin: '0 0 12px', fontSize: '0.94rem', color: 'var(--color-text-muted)' }}>
                      <strong>{t('homeMeaningLabel')}:</strong> {getMantraMeaning(mantra, language)}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary btn-sm">
                        <Sparkles size={16} /> {t('homeStartJaapBtn')}
                      </Link>
                      <Link to={`/mantras/${mantra.slug}`} className="btn btn-outline btn-sm">
                        {t('mantraFullDetailsBtn')}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aarti, Concluding Practices, Important Notes & References */}
            <div className="grid-2">
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ color: 'var(--color-secondary)' }}>{t('poojaConcludingTitle')}</strong>
                  <span className={`badge ${aartiInfo?.verificationStatus === 'VERIFIED' ? 'badge-verified' : 'badge-soft'}`} style={{ fontSize: '0.72rem' }}>
                    {aartiInfo?.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')}
                  </span>
                </div>
                <div className="font-hindi" style={{ fontWeight: 600, marginBottom: 4 }}>{aartiInfo?.titleHindi}</div>
                <p className="font-hindi" style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  {aartiInfo?.guidanceHindi}
                </p>
                <ul style={{ margin: '0 0 8px', paddingLeft: 18 }}>
                  {getPoojaConcluding(activeGuide, language).map((p) => (
                    <li key={p} className="font-hindi" style={{ fontSize: '0.9rem' }}>{p}</li>
                  ))}
                </ul>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                  {t('sourceLabel')}: {aartiInfo?.sourceReference}
                </div>
              </div>

              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <strong style={{ color: 'var(--color-secondary)', display: 'block', marginBottom: 6 }}>
                  {t('poojaAartiNotesTitle')}
                </strong>
                <p className="font-hindi" style={{ margin: '0 0 10px', fontSize: '0.92rem' }}>
                  {getPoojaImportantNotes(activeGuide, language)}
                </p>
                <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <BookMarked size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span><strong>{t('sourceLabel')}:</strong> {getPoojaSourceReference(activeGuide, language)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
