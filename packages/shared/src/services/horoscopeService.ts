import type { DailyHoroscopeRecord, RashifalItem, RashiKey } from '../types';
import { RASHIFAL_DISCLAIMER_HINDI, RASHIFAL_LIST } from '../data/rashifal';
import { getIstDateContext } from '../utils/ist';

function shiftIsoDateIst(isoDateIst: string, deltaDays: number): string {
  const [y, m, d] = isoDateIst.split('-').map((p) => Number.parseInt(p, 10));
  const ms = Date.UTC(y, m - 1, d) + deltaDays * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Generates clearly-labelled demo horoscope records keyed specifically to the current IST date
 * and the immediately preceding IST date so date navigation can be exercised honestly.
 * Never returns stale entries if a queried date has no matching record.
 */
export function buildDemoHoroscopeStore(referenceDate: Date = new Date()): Record<string, DailyHoroscopeRecord> {
  const todayIst = getIstDateContext(referenceDate).isoDateIst;
  const yesterdayIst = shiftIsoDateIst(todayIst, -1);

  const yesterdayEntries: RashifalItem[] = RASHIFAL_LIST.map((item, idx) => ({
    ...item,
    overviewHindi: `${item.nameHindi} राशि (${yesterdayIst} डेमो अभिलेख): कल की तुलना में आज आत्म-चिंतन और धैर्यपूर्ण संवाद पर ध्यान देना उपयोगी रहा।`,
    luckyNumber: ((item.luckyNumber + idx) % 9) + 1,
  }));

  return {
    [yesterdayIst]: {
      dateIst: yesterdayIst,
      sourceLabelHindi: 'DainikMantra संपादकीय डेमो राशिफल संग्रह (पिछला दिन)',
      isDemoContent: true,
      disclaimerHindi: RASHIFAL_DISCLAIMER_HINDI,
      entries: yesterdayEntries,
    },
    [todayIst]: {
      dateIst: todayIst,
      sourceLabelHindi: 'DainikMantra संपादकीय डेमो राशिफल संग्रह (आज)',
      isDemoContent: true,
      disclaimerHindi: RASHIFAL_DISCLAIMER_HINDI,
      entries: RASHIFAL_LIST,
    },
  };
}

export function getHoroscopeForDateIst(
  dateIst: string,
  store: Record<string, DailyHoroscopeRecord> = buildDemoHoroscopeStore()
): DailyHoroscopeRecord | null {
  return store[dateIst] ?? null;
}

export function getHoroscopeSignForDateIst(
  dateIst: string,
  rashiKey: RashiKey,
  store: Record<string, DailyHoroscopeRecord> = buildDemoHoroscopeStore()
): { record: DailyHoroscopeRecord; item: RashifalItem } | null {
  const record = getHoroscopeForDateIst(dateIst, store);
  if (!record) return null;
  const item = record.entries.find((e) => e.key === rashiKey) ?? record.entries[0];
  return item ? { record, item } : null;
}

export function getAdjacentHoroscopeDates(
  currentDateIst: string,
  store: Record<string, DailyHoroscopeRecord> = buildDemoHoroscopeStore()
): { prevDateIst: string | null; nextDateIst: string | null } {
  const availableDates = Object.keys(store).sort();
  const idx = availableDates.indexOf(currentDateIst);
  if (idx === -1) {
    // If user navigated onto an empty date, allow stepping back/forward toward available dates
    const earlier = availableDates.filter((d) => d < currentDateIst);
    const later = availableDates.filter((d) => d > currentDateIst);
    return {
      prevDateIst: earlier.length > 0 ? earlier[earlier.length - 1] : null,
      nextDateIst: later.length > 0 ? later[0] : null,
    };
  }
  return {
    prevDateIst: idx > 0 ? availableDates[idx - 1] : null,
    nextDateIst: idx < availableDates.length - 1 ? availableDates[idx + 1] : null,
  };
}
