import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import {
  addDaysToDateKey,
  buildPanchangShareCard,
  formatDateKey,
  formatIstTime,
  formatIstTimeOnDay,
  getIstDateContext,
  getKaranaName,
  getNakshatraName,
  getObservanceName,
  getObservances,
  getPakshaName,
  getPanchang,
  getPanchangLocation,
  getPanchangRashiName,
  getPurnimantaMonthName,
  getTithiName,
  getYogaName,
  PANCHANG_LOCATIONS,
  type TimeWindow,
} from '@dainikmantra/shared';
import { useTranslation } from '../i18n';
import { ShareButton } from '../components/ShareButton';

const LOCATION_STORAGE_KEY = 'dm_panchang_location';
const UPCOMING_DAYS = 120;

function readStoredLocation(): string | null {
  try {
    return window.localStorage.getItem(LOCATION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function PanchangPage() {
  const { language, t } = useTranslation();
  const lang = language === 'en' ? 'en' : 'hi';
  const todayKey = getIstDateContext().isoDateIst;
  const [dateKey, setDateKey] = useState(todayKey);
  const [locationId, setLocationId] = useState<string>(() => getPanchangLocation(readStoredLocation()).id);
  const [festivalsOnly, setFestivalsOnly] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCATION_STORAGE_KEY, locationId);
    } catch {
      /* storage unavailable: keep in memory */
    }
  }, [locationId]);

  const location = getPanchangLocation(locationId);
  const day = useMemo(() => getPanchang(dateKey, location), [dateKey, location]);
  const upcoming = useMemo(() => getObservances(todayKey, UPCOMING_DAYS, location), [todayKey, location]);
  const dayObservances = useMemo(() => getObservances(dateKey, 1, location), [dateKey, location]);
  const shownUpcoming = festivalsOnly ? upcoming.filter((o) => o.kind === 'festival') : upcoming;

  const time = (d: Date) => formatIstTimeOnDay(d, dateKey, lang);
  const range = (w: TimeWindow) => `${formatIstTime(w.start, lang)} – ${formatIstTime(w.end, lang)}`;
  const tithiEndsBeforeNextSunrise = day.tithiEndsAt < day.nextSunrise;

  const rows: Array<{ label: string; value: string; note?: string }> = [
    {
      label: t('panchangTithi'),
      value: getTithiName(day.tithiNumber, lang),
      note:
        t('panchangUpto', { time: time(day.tithiEndsAt) }) +
        (tithiEndsBeforeNextSunrise ? ` • ${t('panchangThen', { name: getTithiName(day.nextTithiNumber, lang) })}` : ''),
    },
    { label: t('panchangPaksha'), value: getPakshaName(day.tithiNumber, lang) },
    {
      label: t('panchangNakshatra'),
      value: getNakshatraName(day.nakshatraIndex, lang),
      note: t('panchangUpto', { time: time(day.nakshatraEndsAt) }),
    },
    { label: t('panchangYoga'), value: getYogaName(day.yogaIndex, lang), note: t('panchangUpto', { time: time(day.yogaEndsAt) }) },
    { label: t('panchangKarana'), value: getKaranaName(day, lang), note: t('panchangUpto', { time: time(day.karanaEndsAt) }) },
    { label: t('panchangMonth'), value: getPurnimantaMonthName(day, lang) },
    { label: t('panchangSamvat'), value: t('panchangSamvatValue', { vs: day.vikramSamvat, shaka: day.shakaSamvat }) },
    { label: t('panchangMoonSign'), value: getPanchangRashiName(day.moonRashiIndex, lang) },
    { label: t('panchangSunSign'), value: getPanchangRashiName(day.sunRashiIndex, lang) },
  ];

  const weekday = new Date(`${dateKey}T00:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-IN' : 'hi-IN', {
    weekday: 'long',
    timeZone: 'UTC',
  });

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 900 }}>
        <div className="section-header">
          <div>
            <span className="badge">
              <CalendarDays size={14} /> {t('navPanchang')}
            </span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              {t('panchangTitle')}
            </h1>
            <p className="section-subtitle">{t('panchangSubtitle')}</p>
          </div>
        </div>

        <div className="app-stack" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <section className="app-card-highlight">
            <div className="app-row" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 className="app-title" style={{ fontSize: 20 }}>
                  {formatDateKey(dateKey, lang)}
                </h2>
                <p className="app-muted">{weekday}</p>
              </div>
              <label className="app-muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={16} aria-hidden="true" />
                <span className="sr-only">{t('panchangLocationLabel')}</span>
                <select
                  aria-label={t('panchangLocationLabel')}
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="select-field"
                  style={{ padding: '6px 10px', minHeight: 0, width: 'auto' }}
                >
                  {PANCHANG_LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {lang === 'en' ? l.nameEnglish : l.nameHindi}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setDateKey(addDaysToDateKey(dateKey, -1))}>
                <ChevronLeft size={16} /> {t('panchangPrevDay')}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${dateKey === todayKey ? 'btn-secondary' : 'btn-outline'}`}
                onClick={() => setDateKey(todayKey)}
              >
                {t('panchangToday')}
              </button>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setDateKey(addDaysToDateKey(dateKey, 1))}>
                {t('panchangNextDay')} <ChevronRight size={16} />
              </button>
              <ShareButton
                getModel={() =>
                  buildPanchangShareCard(
                    day,
                    getObservances(dateKey, 120, location).find((o) => o.kind === 'festival'),
                    lang
                  )
                }
              />
            </div>

            <div className="panchang-sun-row">
              <div>
                <Sunrise size={20} aria-hidden="true" />
                <span className="app-muted">{t('panchangSunrise')}</span>
                <strong>{formatIstTime(day.sunrise, lang)}</strong>
              </div>
              <div>
                <Sunset size={20} aria-hidden="true" />
                <span className="app-muted">{t('panchangSunset')}</span>
                <strong>{formatIstTime(day.sunset, lang)}</strong>
              </div>
            </div>

            {dayObservances.length > 0 && (
              <div className="notice-box" style={{ marginTop: 12 }}>
                <strong>{t('panchangTodayObservances')}:</strong>{' '}
                {dayObservances.map((o) => getObservanceName(o, lang)).join(' • ')}
              </div>
            )}
          </section>

          <section className="app-card">
            <dl className="panchang-grid">
              {rows.map((r) => (
                <div key={r.label} className="panchang-item">
                  <dt className="app-muted">{r.label}</dt>
                  <dd>
                    <strong>{r.value}</strong>
                    {r.note && <span className="app-muted panchang-note">{r.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="grid-2">
            <section className="app-card">
              <h2 className="app-title">
                <Sun size={18} aria-hidden="true" /> {t('panchangAuspicious')}
              </h2>
              <dl className="panchang-times">
                <div>
                  <dt>{t('panchangBrahma')}</dt>
                  <dd>{range(day.brahmaMuhurat)}</dd>
                </div>
                <div>
                  <dt>{t('panchangAbhijit')}</dt>
                  <dd>{range(day.abhijitMuhurat)}</dd>
                </div>
              </dl>
            </section>
            <section className="app-card">
              <h2 className="app-title">
                <Moon size={18} aria-hidden="true" /> {t('panchangInauspicious')}
              </h2>
              <dl className="panchang-times">
                <div>
                  <dt>{t('panchangRahu')}</dt>
                  <dd>{range(day.rahuKaal)}</dd>
                </div>
                <div>
                  <dt>{t('panchangYamaganda')}</dt>
                  <dd>{range(day.yamaganda)}</dd>
                </div>
                <div>
                  <dt>{t('panchangGulika')}</dt>
                  <dd>{range(day.gulikaKaal)}</dd>
                </div>
              </dl>
            </section>
          </div>

          <section className="app-card">
            <div className="app-row" style={{ flexWrap: 'wrap', gap: 8 }}>
              <h2 className="app-title">{t('panchangUpcomingTitle')}</h2>
              <div className="chip-grid" role="group">
                <button type="button" className={`chip ${!festivalsOnly ? 'active' : ''}`} onClick={() => setFestivalsOnly(false)}>
                  {t('panchangFilterAll')}
                </button>
                <button type="button" className={`chip ${festivalsOnly ? 'active' : ''}`} onClick={() => setFestivalsOnly(true)}>
                  {t('panchangFilterFestivals')}
                </button>
              </div>
            </div>
            <ul className="panchang-upcoming">
              {shownUpcoming.map((o) => {
                const diff = dayDiff(todayKey, o.dateKey);
                const when =
                  diff === 0 ? t('panchangToday') : diff === 1 ? t('panchangTomorrow') : t('panchangDaysAway', { n: diff });
                return (
                  <li key={`${o.id}-${o.dateKey}`} className={o.kind === 'festival' ? 'is-festival' : undefined}>
                    <button type="button" onClick={() => setDateKey(o.dateKey)}>
                      <span className="panchang-up-date">{formatDateKey(o.dateKey, lang)}</span>
                      <span className="panchang-up-name">{getObservanceName(o, lang)}</span>
                      <span className="app-muted panchang-up-when">{when}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <p className="app-muted" style={{ fontSize: '0.85rem' }}>
            {t('panchangDisclaimer', { city: lang === 'en' ? location.nameEnglish : location.nameHindi })}
          </p>
        </div>
      </div>
    </div>
  );
}
