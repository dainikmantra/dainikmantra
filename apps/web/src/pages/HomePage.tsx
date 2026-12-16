import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle,
  Flame,
  Music,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  getActiveFestivalForIstDate,
  getIstDateContext,
  getRashiByKey,
  HOME_MANTRA_CATEGORY_KEYS,
  MANTRA_CATEGORIES,
  RASHIFAL_LIST,
  resolveMediaUrl,
  selectDailyDeityImage,
  WEEKDAYS,
} from '@dainikmantra/shared';
import { CircularProgress } from '../components/CircularProgress';
import { DeityPortrait } from '../components/DeityPortrait';
import { HeroDevotionalVisual } from '../components/DevotionalArt';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';

export function HomePage() {
  const {
    mantras,
    darshanImages,
    getDeitiesForWeekday,
    getDeityById,
    getPoojaGuideByDeityId,
  } = useDevotionalContent();

  const ist = getIstDateContext();
  const todayDeities = getDeitiesForWeekday(ist.weekdayKey);
  const activeFestival = getActiveFestivalForIstDate(ist.isoDateIst);
  const festivalDeity = activeFestival ? getDeityById(activeFestival.featuredDeityId) : undefined;
  const primaryTodayDeity = festivalDeity ?? todayDeities[0]?.deity;
  const primaryGuide = primaryTodayDeity ? getPoojaGuideByDeityId(primaryTodayDeity.id) : undefined;
  const todayDeityMantras = primaryTodayDeity
    ? mantras.filter((m) => m.deityId === primaryTodayDeity.id && m.publicationStatus === 'PUBLISHED')
    : [];
  const todayMantra =
    todayDeityMantras.find((m) => m.verificationStatus === 'VERIFIED') ??
    todayDeityMantras[0] ??
    mantras[0];

  const todayDarshan = primaryTodayDeity
    ? selectDailyDeityImage(primaryTodayDeity.id, {
        isoDateIstOverride: ist.isoDateIst,
        collection: darshanImages,
      })
    : null;

  useEffect(() => {
    const preloadUrl = resolveMediaUrl(todayDarshan?.image?.storagePath);
    if (preloadUrl) {
      const preloadImg = new window.Image();
      preloadImg.src = preloadUrl;
    }
  }, [todayDarshan?.image?.storagePath]);

  const {
    activeJaap,
    selectedRashi,
    activeAudioItem,
    audioStatus,
    audioError,
    toggleMusicPlay,
    playNextTrack,
    openFullPlayer,
    cacheDailyDarshan,
  } = useAppState();

  const myRashi = getRashiByKey(selectedRashi);

  useEffect(() => {
    if (primaryTodayDeity) {
      cacheDailyDarshan({
        dateIst: ist.isoDateIst,
        featuredDeityId: primaryTodayDeity.id,
        imageId: todayDarshan?.image?.id ?? null,
      });
    }
  }, [cacheDailyDarshan, ist.isoDateIst, primaryTodayDeity, todayDarshan?.image?.id]);

  const homeCategories = HOME_MANTRA_CATEGORY_KEYS.map((key) =>
    MANTRA_CATEGORIES.find((cat) => cat.key === key)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const hasSavedProgress = activeJaap.count > 0;

  return (
    <div>
      {/* SECTION 1: HERO */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-card">
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <span className="badge">
                  <CalendarDays size={15} />
                  {ist.weekdayHindi} • {ist.formattedDateHindi} (IST)
                </span>
                <span className="badge badge-soft font-hindi">{ist.greetingHindi}</span>
              </div>

              <h1 className="hero-title">हर दिन की शुरुआत, मंत्रों और भक्ति के साथ।</h1>

              <p className="hero-subtitle font-hindi">
                अपनी दैनिक पूजा करें, पवित्र संस्कृत मंत्रों का जाप करें और आध्यात्मिक शांति का अनुभव करें।
              </p>

              <div className="hero-actions">
                <Link
                  to={primaryTodayDeity ? `/pooja/${ist.weekdayKey}/${primaryTodayDeity.slug}` : '/pooja'}
                  className="btn btn-primary"
                >
                  <Flame size={19} />
                  आज की पूजा देखें
                </Link>
                <Link to={`/jaap/${todayMantra.slug}`} className="btn btn-outline">
                  <Sparkles size={19} />
                  मंत्र जाप शुरू करें
                </Link>
              </div>
            </div>

            <div className="hero-visual">
              <HeroDevotionalVisual />
              <p
                className="font-hindi"
                style={{
                  margin: '8px 0 0',
                  fontSize: '0.9rem',
                  color: 'var(--color-secondary)',
                  fontWeight: 600,
                }}
              >
                हर दिन, हर मंत्र, हर आस्था।
              </p>
            </div>
          </div>
        </div>
      </section>

      <hr className="divider-sacred" />

      {/* SECTION 2A: TODAY'S FEATURED DARSHAN ("आज के दर्शन") */}
      {primaryTodayDeity && (
        <section className="page-section-tight" style={{ paddingTop: 40, paddingBottom: 12 }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: 18 }}>
              <div>
                <span className="badge">
                  <Sparkles size={14} /> आज के दर्शन • {ist.weekdayHindi}, {ist.formattedDateHindi} (IST)
                </span>
                <h2 className="section-title" style={{ marginTop: 10 }}>
                  आज के दर्शन
                </h2>
                <p className="section-subtitle">
                  {activeFestival
                    ? `विशेष पर्व दर्शन (${activeFestival.nameHindi}) • भारतीय मानक समय (IST) अनुसार दैनिक दर्शन`
                    : 'भारतीय मानक समय (IST) के अनुसार आज का दैनिक भक्ति दर्शन'}
                </p>
              </div>
            </div>

            <div
              className="card"
              style={{
                border: '1.5px solid var(--color-accent)',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF7E9 100%)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 28,
                alignItems: 'center',
              }}
            >
              <DeityPortrait
                deityId={primaryTodayDeity.id}
                theme={primaryTodayDeity.theme}
                deityNameHindi={primaryTodayDeity.nameHindi}
                variant="feature"
                priority
                showDisclosure
              />

              <div style={{ flex: '1 1 300px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <span className="badge">{ist.weekdayHindi} • {ist.isoDateIst}</span>
                  {todayDarshan?.image && (
                    <span className="badge badge-soft">{todayDarshan.image.titleHindi}</span>
                  )}
                </div>

                <h3
                  className="font-sanskrit"
                  style={{
                    margin: '0 0 8px',
                    fontSize: 'clamp(1.45rem, 2.4vw, 1.95rem)',
                    color: 'var(--color-secondary)',
                  }}
                >
                  {primaryTodayDeity.nameHindi} ({primaryTodayDeity.nameEnglish})
                </h3>

                <p className="font-hindi" style={{ margin: '0 0 12px', fontSize: '1.04rem', color: 'var(--color-text)' }}>
                  {primaryTodayDeity.shortDescriptionHindi}
                </p>

                <p className="font-hindi" style={{ margin: '0 0 20px', fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
                  प्रातः शांत मन से प्रभु का स्मरण करें, दिन की मंगलकामना करें और अपनी परंपरा के अनुसार सरल पूजा या मंत्र जप करें।
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <Link
                    to={`/pooja/${ist.weekdayKey}/${primaryTodayDeity.slug}`}
                    className="btn btn-primary"
                  >
                    <Flame size={18} />
                    View Pooja (पूजा देखें)
                  </Link>
                  <Link
                    to={`/mantras/${todayMantra.slug}`}
                    className="btn btn-outline"
                  >
                    <BookOpen size={18} />
                    Read Mantra (मंत्र पढ़ें)
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2B: TODAY'S WORSHIP — MULTIPLE DEITY SELECTION */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge">आज की पूजा • {ist.weekdayHindi} ({ist.weekdayEnglish}) • IST</span>
              <h2 className="section-title" style={{ marginTop: 10 }}>
                आज आप किसकी पूजा करना चाहते हैं?
              </h2>
              <p className="section-subtitle">
                पारंपरिक रूप से {ist.weekdayHindi} से संबद्ध प्रमुख देव विकल्प — अपनी आस्था व कुल परंपरा अनुसार चुनें
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link to={`/pooja/${ist.weekdayKey}`} className="btn btn-outline btn-sm">
                सभी देखें <ArrowRight size={16} />
              </Link>
              <Link to="/deities" className="btn btn-soft btn-sm">
                सभी देवी-देवता
              </Link>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: hasSavedProgress || primaryGuide ? 18 : 0 }}>
            {todayDeities.map(({ relation, deity }) => (
              <article
                key={relation.id}
                className="card card-interactive"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  border: '1.5px solid var(--color-accent)',
                  background: 'linear-gradient(160deg, #FFFFFF 0%, #FFF9EF 100%)',
                }}
              >
                <div style={{ maxWidth: 210, width: '100%', marginInline: 'auto' }}>
                  <DeityPortrait deityId={deity.id} theme={deity.theme} deityNameHindi={deity.nameHindi} variant="card" />
                </div>
                <div>
                  <span className="badge badge-soft" style={{ fontSize: '0.73rem', marginBottom: 6 }}>
                    {ist.weekdayHindi} • {relation.associationLabelHindi}
                  </span>
                  <h3 style={{ margin: 0, fontSize: '1.22rem', color: 'var(--color-secondary)' }}>
                    {deity.nameHindi}
                  </h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                    {deity.nameEnglish}
                  </div>
                </div>

                <p className="font-hindi" style={{ margin: 0, fontSize: '0.94rem', color: 'var(--color-text)' }}>
                  {relation.shortContextHindi}
                </p>

                <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <Link to={`/pooja/${ist.weekdayKey}/${deity.slug}`} className="btn btn-primary btn-sm">
                    <Flame size={15} /> View Pooja
                  </Link>
                  <Link to={`/mantras?deity=${deity.id}`} className="btn btn-outline btn-sm">
                    <BookOpen size={15} /> View Mantras
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {hasSavedProgress && (
            <div className="notice-box" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span className="font-hindi">
                आपका पिछला जप सत्र प्रगति पर है: <strong>{activeJaap.count} / {activeJaap.target}</strong>
              </span>
              <Link to="/jaap" className="btn btn-secondary btn-sm">
                जाप जारी रखें <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: DAILY MANTRA */}
      <section className="page-section" style={{ backgroundColor: 'rgba(246, 237, 224, 0.5)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              {todayMantra.verificationStatus === 'VERIFIED' ? (
                <span className="badge badge-verified">
                  <CheckCircle size={14} /> आज का प्रमुख संस्कृत मंत्र • VERIFIED
                </span>
              ) : (
                <span className="badge badge-soft">
                  <AlertCircle size={14} /> आज का प्रमुख संस्कृत मंत्र • {todayMantra.verificationNoteHindi}
                </span>
              )}
              <h2 className="section-title" style={{ marginTop: 10 }}>
                {todayMantra.titleHindi} ({todayMantra.titleEnglish})
              </h2>
              <p className="section-subtitle">
                {todayMantra.deityHindi} • स्रोत: {todayMantra.sourceReference}
              </p>
            </div>
          </div>

          <div className="card" style={{ border: '1.5px solid var(--color-accent)' }}>
            <div className="sanskrit-callout" style={{ marginBottom: 22 }}>
              <p className="sanskrit-callout-text" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>
                {todayMantra.sanskritDevanagari}
              </p>
            </div>

            <div className="grid-2" style={{ marginBottom: 24 }}>
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
                  हिंदी उच्चारण (Hindi Pronunciation)
                </div>
                <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text)', fontSize: '1.03rem' }}>
                  {todayMantra.hindiPronunciation}
                </p>
              </div>
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
                  सरल हिंदी अर्थ (Hindi Meaning)
                </div>
                <p className="font-hindi" style={{ margin: 0, color: 'var(--color-text)', fontSize: '1.03rem' }}>
                  {todayMantra.hindiMeaning}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to={`/jaap/${todayMantra.slug}`} className="btn btn-primary">
                <Sparkles size={18} />
                Start Jaap (जाप शुरू करें)
              </Link>
              <Link to={`/mantras/${todayMantra.slug}`} className="btn btn-outline">
                शब्दार्थ व विवरण पढ़ें
              </Link>
              <Link to="/mantras" className="btn btn-soft">
                <BookOpen size={18} />
                View All Mantras
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: POOJA BY WEEKDAY (MON–SUN, MULTIPLE DEITIES) */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">वार के अनुसार दैनिक पूजा (सोमवार से रविवार)</h2>
              <p className="section-subtitle">
                प्रत्येक वार के लिए एक से अधिक पारंपरिक देवता विकल्प उपलब्ध हैं—अपनी श्रद्धा के अनुसार चुनें
              </p>
            </div>
            <Link to="/pooja" className="btn btn-soft btn-sm">
              सभी वार देखें <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-7">
            {WEEKDAYS.map((day) => {
              const isToday = day.key === ist.weekdayKey;
              const options = getDeitiesForWeekday(day.key);
              const leadDeity = options[0]?.deity;
              return (
                <div
                  key={day.key}
                  className="card card-interactive"
                  style={{
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: 10,
                    borderColor: isToday ? 'var(--color-primary)' : undefined,
                    backgroundColor: isToday ? '#FFF6EA' : undefined,
                  }}
                >
                  <span className={`badge ${isToday ? '' : 'badge-soft'}`} style={{ fontSize: '0.78rem' }}>
                    {day.weekdayHindi}
                  </span>
                  {leadDeity && (
                    <div style={{ width: 92 }}>
                      <DeityPortrait deityId={leadDeity.id} theme={leadDeity.theme} deityNameHindi={leadDeity.nameHindi} variant="card" />
                    </div>
                  )}
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-secondary)', lineHeight: 1.4 }}>
                    {options.map((o) => o.deity.nameHindi).join(', ')}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                    {options.length} देव विकल्प
                  </div>
                  <Link
                    to={`/pooja/${day.key}`}
                    className="btn btn-outline btn-sm"
                    style={{ width: '100%', marginTop: 'auto', fontSize: '0.82rem' }}
                  >
                    पूजा देखें
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: MANTRA LIBRARY */}
      <section className="page-section" style={{ backgroundColor: 'rgba(246, 237, 224, 0.45)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">पवित्र संस्कृत मंत्र संग्रह</h2>
              <p className="section-subtitle">
                वेद, उपनिषद एवं पुराण आधारित 13 प्रामाणिक मंत्र श्रेणियाँ
              </p>
            </div>
            <Link to="/mantras" className="btn btn-outline btn-sm">
              मंत्र पुस्तकालय खोलें <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-4">
            {homeCategories.map((cat) => (
              <Link
                key={cat.key}
                to={`/mantras?category=${cat.key}`}
                className="card card-interactive"
                style={{
                  padding: 18,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <DeityPortrait theme={cat.deityTheme} deityNameHindi={cat.titleHindi} variant="thumb" />
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: '1.02rem' }}>
                    {cat.titleHindi}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                    {cat.titleEnglish}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: JAAP COUNTER PREVIEW */}
      <section className="page-section">
        <div className="container">
          <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 28, alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <CircularProgress value={activeJaap.count} max={108} size={210} strokeWidth={10}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-secondary)', lineHeight: 1.1 }}>
                    {activeJaap.count}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                    / 108 माला चक्र
                  </div>
                </div>
              </CircularProgress>
            </div>

            <div>
              <span className="badge">इंटरैक्टिव मंत्र जप काउंटर</span>
              <h2 className="section-title" style={{ marginTop: 12 }}>
                एकाग्रता के साथ 108 मंत्र जप साधना
              </h2>
              <p className="font-hindi" style={{ color: 'var(--color-text-muted)', margin: '10px 0 20px' }}>
                11, 21, 51, 108 या अपनी इच्छित संख्या चुनें। बड़े स्पर्श बटन, अनडू (Undo) और सुरक्षित प्रगति के साथ शांत जप अनुभव।
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link to="/jaap" className="btn btn-primary">
                  <Sparkles size={18} />
                  Start Jaap (काउंटर खोलें)
                </Link>
                <Link to="/mantras" className="btn btn-soft">
                  मंत्र चुनें
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: DAILY RASHIFAL */}
      <section className="page-section" style={{ backgroundColor: 'rgba(246, 237, 224, 0.45)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">दैनिक राशिफल (12 राशियाँ)</h2>
              <p className="section-subtitle">
                अपनी राशि चुनें और आज की पारंपरिक दैनिक मार्गदर्शिका पढ़ें (डेमो सामग्री)
              </p>
            </div>
            <Link to="/rashifal" className="btn btn-outline btn-sm">
              विस्तृत राशिफल देखें <ArrowRight size={16} />
            </Link>
          </div>

          <div className="card" style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
            <div style={{ flex: '1 1 280px' }}>
              <span className="badge" style={{ marginBottom: 6 }}>
                मेरी चयनित राशि: {myRashi.symbol} {myRashi.nameHindi} ({myRashi.nameEnglish})
              </span>
              <p className="font-hindi" style={{ margin: '6px 0 0', fontSize: '0.96rem' }}>
                {myRashi.overviewHindi}
              </p>
            </div>
            <Link to={`/rashifal/${myRashi.key}`} className="btn btn-primary btn-sm">
              पूरा राशिफल पढ़ें <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid-6">
            {RASHIFAL_LIST.map((rashi) => (
              <Link
                key={rashi.key}
                to={`/rashifal/${rashi.key}`}
                className="card card-interactive"
                style={{
                  padding: 14,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-accent-soft)',
                    color: 'var(--color-secondary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  {rashi.symbol}
                </span>
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: '0.96rem' }}>
                  {rashi.nameHindi}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                  {rashi.nameEnglish}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: DEVOTIONAL MUSIC */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">भक्ति एवं ध्यान संगीत</h2>
              <p className="section-subtitle">
                बांसुरी, ध्यान नाद एवं मंदिर परिवेश — सत्यापित कॉपीराइट-मुक्त ऑडियो प्रणाली
              </p>
            </div>
            <Link to="/music" className="btn btn-outline btn-sm">
              सभी ट्रैक देखें <ArrowRight size={16} />
            </Link>
          </div>

          <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-accent-soft)',
                  color: 'var(--color-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Music size={26} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>
                  {activeAudioItem?.titleHindi ?? 'भक्ति संगीत'}
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  {activeAudioItem
                    ? `${activeAudioItem.deityNameHindi} • ${activeAudioItem.durationLabel} • ${
                        audioStatus === 'playing' ? 'चल रहा है (Playing)' : 'मूल ध्यान ऑडियो उपलब्ध'
                      }`
                    : 'ऑडियो जल्द उपलब्ध होगा।'}
                </div>
                {audioError && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-secondary)', marginTop: 4 }}>
                    {audioError}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={toggleMusicPlay}
                disabled={!activeAudioItem}
                aria-label={audioStatus === 'playing' ? 'Pause music' : 'Play music'}
              >
                {audioStatus === 'playing' ? <Pause size={18} /> : <Play size={18} />}
                {audioStatus === 'playing' ? 'रोकें (Pause)' : 'चलाएँ (Play)'}
              </button>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => playNextTrack()}>
                अगला ट्रैक
              </button>
              {activeAudioItem && (
                <button type="button" className="btn btn-soft btn-sm" onClick={openFullPlayer}>
                  Full Player
                </button>
              )}
              <Link to="/music" className="btn btn-outline btn-sm">
                भक्ति संगीत खोलें
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
