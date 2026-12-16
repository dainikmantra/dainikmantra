import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  buildDemoHoroscopeStore,
  getAdjacentHoroscopeDates,
  getHoroscopeSignForDateIst,
  getIstDateContext,
  RASHIFAL_DISCLAIMER_HINDI,
  RASHIFAL_LIST,
  type DailyHoroscopeRecord,
  type RashiKey,
} from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { fetchRashifalByDateIst } from '../services/contentService';

export function RashifalPage() {
  const { sign } = useParams<{ sign?: string }>();
  const { selectedRashi, setSelectedRashi } = useAppState();
  const ist = getIstDateContext();
  const fallbackStore = useMemo(() => buildDemoHoroscopeStore(), []);
  const [selectedDateIst, setSelectedDateIst] = useState<string>(ist.isoDateIst);
  const [cloudRecord, setCloudRecord] = useState<DailyHoroscopeRecord | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (sign && RASHIFAL_LIST.some((r) => r.key === sign)) {
      setSelectedRashi(sign as RashiKey);
    }
  }, [sign, setSelectedRashi]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchRashifalByDateIst(selectedDateIst).then((res) => {
      if (!active) return;
      if (res.source === 'supabase') {
        setCloudRecord(res.record);
        setAvailableDates(res.availableDates);
      } else {
        setCloudRecord(null);
        setAvailableDates([]);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedDateIst]);

  const effectiveStore = useMemo(() => {
    if (cloudRecord) {
      return { ...fallbackStore, [cloudRecord.dateIst]: cloudRecord };
    }
    return fallbackStore;
  }, [cloudRecord, fallbackStore]);

  const result = getHoroscopeSignForDateIst(selectedDateIst, selectedRashi, effectiveStore);
  const adjacentFallback = getAdjacentHoroscopeDates(selectedDateIst, effectiveStore);
  const idx = availableDates.indexOf(selectedDateIst);
  const prevDateIst =
    availableDates.length > 0 && idx > 0 ? availableDates[idx - 1] : adjacentFallback.prevDateIst;
  const nextDateIst =
    availableDates.length > 0 && idx >= 0 && idx < availableDates.length - 1
      ? availableDates[idx + 1]
      : adjacentFallback.nextDateIst;

  return (
    <div className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge">दैनिक राशिफल • {ist.formattedDateHindi} (IST) • Demo Content</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              दैनिक राशिफल (12 राशियाँ)
            </h1>
            <p className="section-subtitle">
              अपनी राशि चुनें और तिथि के अनुसार पारंपरिक मार्गदर्शन पढ़ें
            </p>
          </div>
        </div>

        {/* Date Navigation Bar */}
        <div
          className="card"
          style={{
            marginBottom: 22,
            padding: 16,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              disabled={!prevDateIst}
              onClick={() => prevDateIst && setSelectedDateIst(prevDateIst)}
            >
              <ChevronLeft size={16} /> पिछला दिन
            </button>

            <button
              type="button"
              className={`btn btn-sm ${selectedDateIst === ist.isoDateIst ? 'btn-secondary' : 'btn-outline'}`}
              onClick={() => setSelectedDateIst(ist.isoDateIst)}
            >
              <CalendarDays size={15} /> आज ({ist.isoDateIst} IST)
            </button>

            <button
              type="button"
              className="btn btn-soft btn-sm"
              disabled={!nextDateIst}
              onClick={() => nextDateIst && setSelectedDateIst(nextDateIst)}
            >
              अगला दिन <ChevronRight size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label htmlFor="rashifal-date-picker" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
              तिथि चुनें:
            </label>
            <input
              id="rashifal-date-picker"
              type="date"
              className="input-field"
              style={{ width: 'auto', minHeight: 40, padding: '6px 12px' }}
              value={selectedDateIst}
              onChange={(e) => e.target.value && setSelectedDateIst(e.target.value)}
            />
          </div>
        </div>

        {/* 12 Zodiac Sign Grid */}
        <div className="grid-6" style={{ marginBottom: 24 }}>
          {RASHIFAL_LIST.map((rashi) => {
            const isSelected = rashi.key === selectedRashi;
            return (
              <button
                key={rashi.key}
                type="button"
                onClick={() => setSelectedRashi(rashi.key)}
                className="card card-interactive"
                style={{
                  padding: 14,
                  textAlign: 'center',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  borderColor: isSelected ? 'var(--color-primary)' : undefined,
                  borderWidth: isSelected ? 2 : 1,
                  backgroundColor: isSelected ? '#FFF4E4' : 'var(--color-card)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-accent-soft)',
                    color: isSelected ? '#FFFFFF' : 'var(--color-secondary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  {rashi.symbol}
                </span>
                <span style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: '0.94rem' }}>
                  {rashi.nameHindi}
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  {rashi.nameEnglish}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Rashi Card or Honest Empty State for unavailable dates */}
        {loading && !result ? (
          <div className="card" style={{ textAlign: 'center', padding: 36, marginBottom: 20 }}>
            <p className="font-hindi" style={{ margin: 0 }}>राशिफल लोड हो रहा है...</p>
          </div>
        ) : !result ? (
          <div className="card" style={{ textAlign: 'center', padding: 36, marginBottom: 20 }}>
            <h2 style={{ margin: '0 0 8px', color: 'var(--color-secondary)' }}>
              {selectedDateIst} (IST) के लिए राशिफल उपलब्ध नहीं है
            </h2>
            <p className="font-hindi" style={{ margin: '0 0 18px', color: 'var(--color-text-muted)' }}>
              पुरानी तिथि के फल को आज का भविष्यफल मानकर नहीं दिखाया जाता। उपलब्ध तिथि पर जाने के लिए नीचे क्लिक करें।
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setSelectedDateIst(ist.isoDateIst)}
            >
              आज के राशिफल ({ist.isoDateIst}) पर जाएँ
            </button>
          </div>
        ) : (
          <article className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-accent-soft)',
                    border: '2px solid var(--color-accent)',
                    color: 'var(--color-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    fontWeight: 700,
                  }}
                >
                  {result.item.symbol}
                </div>
                <div>
                  <h2 className="section-title" style={{ margin: 0 }}>
                    {result.item.nameHindi} राशि ({result.item.nameEnglish})
                  </h2>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                    तत्व: {result.item.elementHindi} • तिथि: {result.record.dateIst} (IST)
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <span className="badge">शुभ रंग: {result.item.luckyColourHindi}</span>
                <span className="badge">शुभ अंक: {result.item.luckyNumber}</span>
              </div>
            </div>

            <p className="font-hindi" style={{ fontSize: '1.08rem', margin: '0 0 20px' }}>
              {result.item.overviewHindi}
            </p>

            <div className="grid-2">
              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
                  <Briefcase size={18} />
                  करियर एवं कार्य (Career)
                </div>
                <p className="font-hindi" style={{ margin: 0 }}>{result.item.careerHindi}</p>
              </div>

              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
                  <Wallet size={18} />
                  धन एवं वित्त (Finance)
                </div>
                <p className="font-hindi" style={{ margin: 0 }}>{result.item.financeHindi}</p>
              </div>

              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
                  <HeartHandshake size={18} />
                  परिवार एवं संबंध (Relationships)
                </div>
                <p className="font-hindi" style={{ margin: 0 }}>{result.item.relationshipsHindi}</p>
              </div>

              <div style={{ padding: 16, borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--color-secondary)', marginBottom: 6 }}>
                  <Sparkles size={18} />
                  स्वास्थ्य एवं मन (Wellbeing)
                </div>
                <p className="font-hindi" style={{ margin: 0 }}>{result.item.wellbeingHindi}</p>
              </div>
            </div>

            <div style={{ marginTop: 18, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
              स्रोत: {result.record.sourceLabelHindi} • तिथि: {result.record.dateIst} (IST)
            </div>
          </article>
        )}

        <div className="notice-box font-hindi">{RASHIFAL_DISCLAIMER_HINDI}</div>
      </div>
    </div>
  );
}
