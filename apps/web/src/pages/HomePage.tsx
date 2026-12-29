import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronRight, Flame, Pause, Play, Sparkles } from 'lucide-react';
import {
  buildMantraShareCard,
  FEATURES,
  formatDateKey,
  formatIstTime,
  getNakshatraName,
  getObservanceName,
  getObservances,
  getPakshaName,
  getPanchang,
  getPanchangLocation,
  getPurnimantaMonthName,
  getTithiName,
  getActiveFestivalForIstDate,
  getAudioDeityName,
  getAudioTitle,
  getDeityName,
  getDeityShortDescription,
  getIstDateContext,
  getMantraCategoryTitle,
  getMantraMeaning,
  getMantraTitle,
  getPoojaTitle,
  getRashiByKey,
  getRashiName,
  getRashiOverview,
  getRelationTraditionLabel,
  getWeekdayName,
  HOME_MANTRA_CATEGORY_KEYS,
  MANTRA_CATEGORIES,
  resolveMediaUrl,
  selectDailyDeityImage,
  WEEKDAYS,
} from '@dainikmantra/shared';
import { CircularProgress } from '../components/CircularProgress';
import { DeityPortrait } from '../components/DeityPortrait';
import { useAppState } from '../context/AppStateContext';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';
import { ShareButton } from '../components/ShareButton';

/**
 * Home page. Mirrors the Android app's home screen (apps/mobile/app/(tabs)/index.tsx):
 * same sections, order and wording, one column on phones and two columns on larger screens.
 */
function readPanchangLocation(): string | null {
  try {
    return window.localStorage.getItem('dm_panchang_location');
  } catch {
    return null;
  }
}

export function HomePage() {
  const navigate = useNavigate();
  const { language, t } = useTranslation();
  const {
    mantras,
    darshanImages,
    dataSource,
    contentError,
    getDeitiesForWeekday,
    getDeityById,
    getPoojaGuideByDeityId,
  } = useDevotionalContent();

  const {
    user,
    activeJaap,
    selectedRashi,
    activeAudioItem,
    audioStatus,
    toggleMusicPlay,
    openFullPlayer,
    cacheDailyDarshan,
  } = useAppState();

  const ist = getIstDateContext();
  const todayDeities = getDeitiesForWeekday(ist.weekdayKey);
  const activeFestival = getActiveFestivalForIstDate(ist.isoDateIst);
  const festivalDeity = activeFestival ? getDeityById(activeFestival.featuredDeityId) : undefined;
  const primaryDeity = festivalDeity ?? todayDeities[0]?.deity;
  const primaryGuide = primaryDeity ? getPoojaGuideByDeityId(primaryDeity.id) : undefined;
  const todayMantras = primaryDeity
    ? mantras.filter((m) => m.deityId === primaryDeity.id && m.publicationStatus === 'PUBLISHED')
    : [];
  const featuredMantra =
    todayMantras.find((m) => m.verificationStatus === 'VERIFIED') ?? todayMantras[0] ?? mantras[0];

  const todayDarshan = primaryDeity
    ? selectDailyDeityImage(primaryDeity.id, {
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

  useEffect(() => {
    if (primaryDeity) {
      cacheDailyDarshan({
        dateIst: ist.isoDateIst,
        featuredDeityId: primaryDeity.id,
        imageId: todayDarshan?.image?.id ?? null,
      });
    }
  }, [cacheDailyDarshan, ist.isoDateIst, primaryDeity, todayDarshan?.image?.id]);

  const myRashi = getRashiByKey(selectedRashi);
  const panchangLang = language === 'en' ? 'en' : 'hi';
  const panchangLocation = getPanchangLocation(readPanchangLocation());
  const panchang = useMemo(() => getPanchang(ist.isoDateIst, panchangLocation), [ist.isoDateIst, panchangLocation]);
  const upcomingFestivals = useMemo(
    () => getObservances(ist.isoDateIst, 120, panchangLocation).filter((o) => o.kind === 'festival'),
    [ist.isoDateIst, panchangLocation]
  );
  const featuredCategories = HOME_MANTRA_CATEGORY_KEYS.map((key) =>
    MANTRA_CATEGORIES.find((cat) => cat.key === key)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const weekdayLabel = language === 'en' ? ist.weekdayEnglish : ist.weekdayHindi;
  const dateLabel = language === 'en' ? ist.formattedDateEnglish : ist.formattedDateHindi;

  return (
    <div className="container">
      <div className="app-stack" style={{ alignItems: 'start' }}>
        {contentError && (
          <div className="notice-box app-span-2" role="status">
            {contentError}
          </div>
        )}

        {/* Namaste greeting */}
        <section className="app-card-highlight app-span-2">
          <span className="badge">
            {weekdayLabel} • {dateLabel} (IST)
          </span>
          <h1 className="app-title font-hindi" style={{ marginTop: 10, fontSize: 23, lineHeight: 1.35 }}>
            {t('homeGreetingLine', { name: user?.fullName ? ` ${user.fullName}` : '' })}
            <br />
            {t('homeHeroTitle')}
          </h1>
          <p className="app-muted font-hindi" style={{ marginTop: 6 }}>
            {t('homeHeroSubtitle')}
          </p>
          <div className="app-btn-row" style={{ marginTop: 14, maxWidth: 520 }}>
            <Link to="/pooja" className="btn btn-primary">
              <Flame size={18} />
              {t('homeHeroPoojaBtn')}
            </Link>
            <Link to="/jaap" className="btn btn-secondary">
              <Sparkles size={18} />
              {t('navJaap')}
            </Link>
          </div>
        </section>

        {/* Section 1: Daily darshan */}
        {primaryDeity && (
          <section className="app-card">
            <div className="app-row">
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="badge">
                  {t('homeDailyDarshanTitle')} • {dateLabel}
                </span>
                <h2 className="app-title" style={{ marginTop: 8 }}>
                  {getDeityName(primaryDeity, language)}
                </h2>
              </div>
              <span className="app-tag">{dataSource === 'supabase' ? t('cloudLive') : t('offlineReady')}</span>
            </div>

            {activeFestival && (
              <div className="notice-box" style={{ marginTop: 8 }}>
                {t('homeFestivalBanner', {
                  nameHindi: activeFestival.nameHindi,
                  nameEnglish: activeFestival.nameEnglish,
                })}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <div style={{ width: 230, maxWidth: '100%' }}>
                <DeityPortrait
                  deityId={primaryDeity.id}
                  theme={primaryDeity.theme}
                  deityNameHindi={getDeityName(primaryDeity, language)}
                  variant="card"
                  priority
                  showDisclosure
                />
              </div>
            </div>

            <p className="app-body font-hindi" style={{ marginTop: 12 }}>
              {language === 'en'
                ? todayDarshan?.image?.titleEnglish ?? getDeityShortDescription(primaryDeity, language)
                : todayDarshan?.image?.titleHindi ?? primaryDeity.shortDescriptionHindi}
            </p>

            <div className="app-btn-row" style={{ marginTop: 14 }}>
              <Link to={`/pooja/${ist.weekdayKey}/${primaryDeity.slug}`} className="btn btn-primary">
                {t('homeViewPoojaBtn')}
              </Link>
              {featuredMantra && (
                <Link to={`/mantras/${featuredMantra.slug}`} className="btn btn-outline">
                  {t('homeReadMantraBtn')}
                </Link>
              )}
            </div>
          </section>
        )}

        {/* Section 3: Daily recommended mantra (kept next to darshan on wide screens) */}
        {featuredMantra && (
          <section className="app-card">
            <div className="app-row">
              <span className="badge">{t('homeTodayMantraBadge')}</span>
              <span className={featuredMantra.verificationStatus === 'VERIFIED' ? 'app-tag-verified' : 'app-tag'}>
                {featuredMantra.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')}
              </span>
            </div>

            <h2 className="app-title" style={{ marginTop: 10 }}>
              {getMantraTitle(featuredMantra, language)}
            </h2>

            <p className="app-sanskrit-box" style={{ marginTop: 12 }}>
              {featuredMantra.sanskritDevanagari}
            </p>

            <p className="app-body font-hindi" style={{ marginTop: 12 }}>
              <strong>{t('homePronunciationLabel')}: </strong>
              {featuredMantra.hindiPronunciation}
            </p>
            <p className="app-muted font-hindi" style={{ marginTop: 6 }}>
              <strong style={{ color: 'var(--color-text)' }}>{t('homeMeaningLabel')}: </strong>
              {getMantraMeaning(featuredMantra, language)}
            </p>

            <div className="app-btn-row" style={{ marginTop: 14 }}>
              <Link to={`/jaap/${featuredMantra.slug}`} className="btn btn-primary">
                {t('homeStartJaapBtn')}
              </Link>
              <Link to="/mantras" className="btn btn-outline">
                {t('homeAllMantrasBtn')} ({mantras.length})
              </Link>
              <ShareButton
                className="btn btn-soft"
                getModel={() =>
                  buildMantraShareCard(
                    {
                      title: getMantraTitle(featuredMantra, language),
                      sanskrit: featuredMantra.sanskritDevanagari,
                      meaning: getMantraMeaning(featuredMantra, language),
                      deity: language === 'en' ? featuredMantra.deityEnglish : featuredMantra.deityHindi,
                      dateKey: ist.isoDateIst,
                    },
                    panchangLang
                  )
                }
              />
            </div>
          </section>
        )}

        {/* Section 2: Today's deities */}
        <section className="app-card app-span-2">
          <div className="app-row">
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 className="app-title">{t('homeTodayWorshipTitle')}</h2>
              <p className="app-subtitle font-hindi">
                {t('homeTodayWorshipSubtitle', { weekday: weekdayLabel })}
              </p>
            </div>
            <Link to="/pooja" className="btn btn-soft btn-sm">
              {t('viewAll')}
            </Link>
          </div>

          <div className="h-scroll" style={{ marginTop: 10 }}>
            {todayDeities.map(({ relation, deity }) => (
              <Link key={relation.id} to={`/deities/${deity.slug}`} className="deity-card-h">
                <DeityPortrait deityId={deity.id} theme={deity.theme} deityNameHindi={getDeityName(deity, language)} />
                <span className="deity-card-h-title">{getDeityName(deity, language)}</span>
                <span className="deity-card-h-label">{getRelationTraditionLabel(relation, language)}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Section 4: Jaap counter shortcut */}
        <section className="app-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <h2 className="app-title">{t('homeJaapCardTitle')}</h2>
          <CircularProgress value={activeJaap.count} max={activeJaap.target} size={154} strokeWidth={9}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-secondary)', lineHeight: 1.1 }}>
                {activeJaap.count}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>/ {activeJaap.target}</div>
            </div>
          </CircularProgress>
          <p className="app-muted font-hindi">
            {activeJaap.count > 0 && !activeJaap.isCompleted
              ? t('homeJaapResumeHint', { count: activeJaap.count, target: activeJaap.target })
              : t('homeJaapDefaultHint')}
          </p>
          <Link to="/jaap" className="btn btn-primary" style={{ width: '100%' }}>
            {activeJaap.count > 0 ? t('homeContinueJaap') : t('homeOpenCounterBtn')}
          </Link>
        </section>

        {/* Section 5: Mantra categories */}
        <section className="app-card">
          <div className="app-row">
            <h2 className="app-title">{t('homeMantraCategoriesTitle')}</h2>
            <Link to="/mantras" className="app-link">
              {t('viewAll')} →
            </Link>
          </div>
          <div className="chip-grid">
            {featuredCategories.map((cat) => (
              <Link key={cat.key} to={`/mantras?category=${cat.key}`} className="chip">
                {getMantraCategoryTitle(cat, language)}
              </Link>
            ))}
          </div>
        </section>

        {/* Section 6: Bhakti audio */}
        {activeAudioItem && (
          <section className="app-card">
            <div className="app-row">
              <h2 className="app-title">{t('homeAudioCardTitle')}</h2>
              <Link to="/music" className="app-link">
                {t('allTracks')} →
              </Link>
            </div>
            <p className="app-body" style={{ marginTop: 8, fontWeight: 700 }}>
              {getAudioTitle(activeAudioItem, language)}
            </p>
            <p className="app-muted">
              {getAudioDeityName(activeAudioItem, language)} • {activeAudioItem.durationLabel}
            </p>
            <div className="app-btn-row" style={{ marginTop: 12 }}>
              <button type="button" onClick={toggleMusicPlay} className="btn btn-primary">
                {audioStatus === 'playing' ? <Pause size={18} /> : <Play size={18} />}
                {audioStatus === 'playing' ? t('homePauseBtn') : t('homePlayBtn')}
              </button>
              <button type="button" onClick={openFullPlayer} className="btn btn-outline">
                {t('homeFullPlayerBtn')}
              </button>
            </div>
          </section>
        )}

        {/* Today's Panchang */}
        <Link to="/panchang" className="app-card card-interactive" style={{ display: 'block' }}>
          <div className="app-row">
            <h2 className="app-title" style={{ flex: 1 }}>
              {t('panchangTitle')}
            </h2>
            <CalendarDays size={20} color="var(--color-primary)" aria-hidden="true" />
          </div>
          <p className="app-body font-hindi" style={{ marginTop: 8, fontWeight: 700 }}>
            {getPurnimantaMonthName(panchang, panchangLang)} • {getPakshaName(panchang.tithiNumber, panchangLang)} •{' '}
            {getTithiName(panchang.tithiNumber, panchangLang)}
          </p>
          <p className="app-muted font-hindi">
            {t('panchangNakshatra')}: {getNakshatraName(panchang.nakshatraIndex, panchangLang)} • {t('panchangRahu')}:{' '}
            {formatIstTime(panchang.rahuKaal.start, panchangLang)} – {formatIstTime(panchang.rahuKaal.end, panchangLang)}
          </p>
          <p className="app-muted font-hindi">
            {t('panchangSunrise')} {formatIstTime(panchang.sunrise, panchangLang)} • {t('panchangSunset')}{' '}
            {formatIstTime(panchang.sunset, panchangLang)}
          </p>
          {upcomingFestivals[0] && (
            <p className="app-body font-hindi" style={{ marginTop: 6 }}>
              🪔 {getObservanceName(upcomingFestivals[0], panchangLang)} — {formatDateKey(upcomingFestivals[0].dateKey, panchangLang)}
            </p>
          )}
          <span className="app-link" style={{ display: 'inline-block', marginTop: 8 }}>
            {t('panchangHomeCta')} →
          </span>
        </Link>

        {/* Section 7: Daily Rashifal */}
        {FEATURES.rashifal && (
          <Link to={`/rashifal/${myRashi.key}`} className="app-card card-interactive" style={{ display: 'block' }}>
            <div className="app-row">
              <h2 className="app-title" style={{ flex: 1 }}>
                {t('homeRashifalTitle', { rashi: getRashiName(myRashi, language), symbol: myRashi.symbol })}
              </h2>
              <ChevronRight size={20} color="var(--color-secondary)" aria-hidden="true" />
            </div>
            <p
              className="app-body font-hindi"
              style={{
                marginTop: 8,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {getRashiOverview(myRashi, language)}
            </p>
            <p className="app-muted font-hindi" style={{ marginTop: 6, fontSize: 12 }}>
              {t('homeRashifalTapHint')}
            </p>
          </Link>
        )}

        {/* Section 8: Weekdays and the main pooja guide */}
        <section className="app-card">
          <h2 className="app-title">{t('homeWeekdaysTitle')}</h2>
          {primaryGuide && (
            <p className="app-muted font-hindi" style={{ marginTop: 4 }}>
              {t('homePrimaryGuideLabel', { title: getPoojaTitle(primaryGuide, language) })}
            </p>
          )}
          <div className="chip-grid">
            {WEEKDAYS.map((day) => (
              <button
                key={day.key}
                type="button"
                onClick={() => navigate(`/pooja/${day.key}`)}
                className={`chip ${day.key === ist.weekdayKey ? 'active' : ''}`}
              >
                {getWeekdayName(day, language)}
              </button>
            ))}
          </div>
          <p className="app-muted font-hindi" style={{ marginTop: 12 }}>
            {t('homeFestivalsLabel', {
              list: upcomingFestivals
                .slice(0, 4)
                .map((o) => `${getObservanceName(o, panchangLang)} (${formatDateKey(o.dateKey, panchangLang)})`)
                .join(' • '),
            })}
          </p>
        </section>
      </div>
    </div>
  );
}
