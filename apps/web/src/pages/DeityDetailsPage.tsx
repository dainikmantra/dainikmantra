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
  getFestivalsByDeityId,
  POOJA_TRADITION_DISCLAIMER_HINDI,
  WEEKDAYS,
  type WeekdayInfo,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useDevotionalContent } from '../context/ContentContext';

export function DeityDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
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
            {fromDay ? 'वार पूजा चयन पर वापस जाएँ' : 'सभी देवी-देवता'}
          </Link>
          <Link to="/pooja" className="btn btn-outline btn-sm">
            सभी 7 वार की पूजा
          </Link>
        </div>

        {/* 1. Deity Introduction & Traditional Significance */}
        <article className="card" style={{ marginBottom: 24, border: '1.5px solid var(--color-accent)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', marginBottom: 18 }}>
            <DeityPortrait
              deityId={deity.id}
              theme={deity.theme}
              deityNameHindi={deity.nameHindi}
              variant="feature"
              showDisclosure
            />
            <div style={{ flex: '1 1 300px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                {deity.verificationStatus === 'VERIFIED' ? (
                  <span className="badge badge-verified">
                    <CheckCircle size={13} /> VERIFIED
                  </span>
                ) : (
                  <span className="badge badge-soft">
                    <AlertCircle size={13} /> NEEDS_REVIEW
                  </span>
                )}
                <span className="badge">{deity.nameEnglish}</span>
              </div>
              <h1 className="section-title" style={{ margin: 0 }}>
                {deity.nameHindi} — पूजा, मंत्र एवं परिचय
              </h1>
              <p className="font-hindi" style={{ margin: '10px 0 0', fontSize: '1.03rem' }}>
                {deity.introductionHindi}
              </p>
            </div>
          </div>

          <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', marginBottom: 16 }}>
            <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
              धार्मिक एवं पारंपरिक महत्व
            </div>
            <p className="font-hindi" style={{ margin: 0 }}>{deity.traditionalSignificanceHindi}</p>
          </div>

          {/* Associated Weekdays (Many-to-Many) */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CalendarDays size={17} /> संबद्ध वार एवं परंपराएँ (Associated Weekdays)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {weekdayRelations.map(({ relation, weekday }) => (
                <Link
                  key={relation.id}
                  to={`/pooja/${weekday.key}/${deity.slug}`}
                  className="badge"
                  style={{ padding: '7px 14px' }}
                >
                  {weekday.weekdayHindi} ({relation.associationLabelHindi})
                </Link>
              ))}
            </div>
          </div>

          {primaryMantra && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to={`/jaap/${primaryMantra.slug}`} className="btn btn-primary">
                <Sparkles size={18} />
                Start Jaap ({primaryMantra.titleHindi})
              </Link>
              <Link to={`/mantras?deity=${deity.id}`} className="btn btn-outline">
                {deity.nameHindi} के सभी मंत्र देखें
              </Link>
            </div>
          )}
        </article>

        {/* 2. Pooja Vidhi & Pooja Samagri */}
        {poojaGuide && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: 10 }}>
              {poojaGuide.titleHindi}
            </h2>
            <p className="font-hindi" style={{ color: 'var(--color-text-muted)', marginBottom: 18 }}>
              {poojaGuide.introductionHindi}
            </p>

            <div className="notice-box font-hindi" style={{ marginBottom: 20 }}>
              {POOJA_TRADITION_DISCLAIMER_HINDI}
            </div>

            <div style={{ marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 10px', color: 'var(--color-secondary)' }}>पूजा की तैयारी (Preparation)</h3>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {poojaGuide.preparationHindi.map((item) => (
                  <li key={item} className="font-hindi">{item}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginBottom: 22 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)' }}>पूजा सामग्री (Pooja Samagri)</h3>
              <div className="samagri-grid">
                {poojaGuide.samagriItems.map((item) => (
                  <div key={item.id} className="samagri-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                      <CheckCircle2 size={17} color={item.isEssential ? '#2E7D32' : '#E58A24'} style={{ flexShrink: 0 }} />
                      <span className="font-hindi" style={{ fontWeight: 600 }}>{item.nameHindi}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      श्रेणी: {item.category} • {item.isEssential ? 'आवश्यक' : 'वैकल्पिक'}
                      {item.substitutionHindi ? ` — ${item.substitutionHindi}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 22 }}>
              <h3 style={{ margin: '0 0 12px', color: 'var(--color-secondary)' }}>चरणबद्ध पूजा विधि (Step-by-Step Vidhi)</h3>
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
                        {step.titleHindi}
                      </div>
                      <div className="font-hindi">{step.instructionHindi}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aarti Info & Concluding Practices */}
            <div className="grid-2">
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <strong style={{ color: 'var(--color-secondary)' }}>आरती जानकारी (Aarti)</strong>
                  <span className={`badge ${poojaGuide.aartiInfo.verificationStatus === 'VERIFIED' ? 'badge-verified' : 'badge-soft'}`} style={{ fontSize: '0.72rem' }}>
                    {poojaGuide.aartiInfo.verificationStatus}
                  </span>
                </div>
                <div className="font-hindi" style={{ fontWeight: 600, marginBottom: 4 }}>
                  {poojaGuide.aartiInfo.titleHindi}
                </div>
                <div className="font-hindi" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
                  {poojaGuide.aartiInfo.guidanceHindi}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                  स्रोत: {poojaGuide.aartiInfo.sourceReference}
                </div>
              </div>

              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <strong style={{ color: 'var(--color-secondary)', display: 'block', marginBottom: 8 }}>
                  समापन एवं महत्वपूर्ण टिप्पणियाँ
                </strong>
                <ul style={{ margin: '0 0 10px', paddingLeft: 18 }}>
                  {poojaGuide.concludingPracticesHindi.map((p) => (
                    <li key={p} className="font-hindi" style={{ fontSize: '0.92rem' }}>{p}</li>
                  ))}
                </ul>
                <p className="font-hindi" style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  {poojaGuide.importantNotesHindi}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Popular Mantras for this Deity */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="section-title" style={{ fontSize: '1.45rem', marginBottom: 16 }}>
            {deity.nameHindi} के प्रमुख संस्कृत मंत्र ({deityMantras.length})
          </h2>
          {deityMantras.length === 0 ? (
            <p className="font-hindi" style={{ color: 'var(--color-text-muted)' }}>
              इस देवता के लिए अभी कोई अलग मंत्र जोड़ा जा रहा है।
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
                    <strong style={{ fontSize: '1.12rem', color: 'var(--color-secondary)' }}>{mantra.titleHindi}</strong>
                    {mantra.verificationStatus === 'VERIFIED' ? (
                      <span className="badge badge-verified" style={{ fontSize: '0.75rem' }}>
                        <CheckCircle size={13} /> VERIFIED
                      </span>
                    ) : (
                      <span className="badge badge-soft" style={{ fontSize: '0.75rem' }}>
                        <AlertCircle size={13} /> NEEDS_REVIEW
                      </span>
                    )}
                  </div>
                  <p className="font-sanskrit" style={{ margin: '0 0 10px', fontSize: '1.25rem', color: 'var(--color-secondary)', whiteSpace: 'pre-line' }}>
                    {mantra.sanskritDevanagari}
                  </p>
                  <p className="font-hindi" style={{ margin: '0 0 6px', fontSize: '0.96rem' }}>
                    <strong>उच्चारण:</strong> {mantra.hindiPronunciation}
                  </p>
                  <p className="font-hindi" style={{ margin: '0 0 10px', fontSize: '0.96rem', color: 'var(--color-text-muted)' }}>
                    <strong>अर्थ:</strong> {mantra.hindiMeaning}
                  </p>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: 12 }}>
                    <BookMarked size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                    स्रोत: {mantra.sourceReference}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary btn-sm">
                      <Sparkles size={15} /> Start Jaap
                    </Link>
                    <Link to={`/mantras/${mantra.slug}`} className="btn btn-outline btn-sm">
                      शब्दार्थ व विवरण पढ़ें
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
              संबंधित पर्व (Related Festivals)
            </h2>
            {relatedFestivals.length === 0 ? (
              <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                पर्व सूची का विस्तार आगामी चरण में किया जाएगा।
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {relatedFestivals.map((f) => (
                  <div key={f.id} style={{ padding: 12, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>{f.nameHindi}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>{f.timingNoteHindi}</div>
                    <div className="font-hindi" style={{ fontSize: '0.9rem', marginTop: 4 }}>{f.descriptionHindi}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
              संदर्भ एवं स्रोत (References)
            </h2>
            <p className="font-hindi" style={{ margin: '0 0 10px' }}>
              <strong>देवता परिचय स्रोत:</strong> {deity.sourceReference}
            </p>
            {poojaGuide && (
              <p className="font-hindi" style={{ margin: '0 0 12px', color: 'var(--color-text-muted)' }}>
                <strong>पूजा विधि स्रोत:</strong> {poojaGuide.sourceReference}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link to={`/music?deity=${deity.id}`} className="btn btn-outline btn-sm">
                भक्ति संगीत प्लेलिस्ट ({deityAudio.length > 0 ? `${deityAudio.length} उपलब्ध` : 'आरती पृष्ठ'})
              </Link>
              <Link to="/deities" className="btn btn-soft btn-sm">
                अन्य सभी देवी-देवता देखें
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
