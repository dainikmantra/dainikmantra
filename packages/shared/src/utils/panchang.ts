/**
 * Offline Hindu Panchang engine.
 *
 * Sun and Moon positions use the standard low/medium precision series from Jean Meeus,
 * "Astronomical Algorithms" (ch. 25 and 47). Accuracy is a few arc-minutes, which places
 * tithi / nakshatra / yoga end times within a few minutes. Sidereal values use the
 * Lahiri (Chitrapaksha) ayanamsa. Months follow the amanta reckoning internally and are
 * displayed in the purnimanta (North Indian) style.
 *
 * Festival dates follow common smarta rules (tithi prevailing at sunrise, midday, pradosh or
 * midnight depending on the festival). Regional calendars can differ by a day; the UI says so.
 */

export interface PanchangLocation {
  id: string;
  nameHindi: string;
  nameEnglish: string;
  latitude: number;
  longitude: number;
}

export const PANCHANG_LOCATIONS: PanchangLocation[] = [
  { id: 'delhi', nameHindi: 'नई दिल्ली', nameEnglish: 'New Delhi', latitude: 28.6139, longitude: 77.209 },
  { id: 'varanasi', nameHindi: 'वाराणसी', nameEnglish: 'Varanasi', latitude: 25.3176, longitude: 82.9739 },
  { id: 'ujjain', nameHindi: 'उज्जैन', nameEnglish: 'Ujjain', latitude: 23.1765, longitude: 75.7885 },
  { id: 'mumbai', nameHindi: 'मुंबई', nameEnglish: 'Mumbai', latitude: 19.076, longitude: 72.8777 },
  { id: 'kolkata', nameHindi: 'कोलकाता', nameEnglish: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
  { id: 'chennai', nameHindi: 'चेन्नई', nameEnglish: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
  { id: 'bengaluru', nameHindi: 'बेंगलुरु', nameEnglish: 'Bengaluru', latitude: 12.9716, longitude: 77.5946 },
  { id: 'jaipur', nameHindi: 'जयपुर', nameEnglish: 'Jaipur', latitude: 26.9124, longitude: 75.7873 },
  { id: 'lucknow', nameHindi: 'लखनऊ', nameEnglish: 'Lucknow', latitude: 26.8467, longitude: 80.9462 },
  { id: 'patna', nameHindi: 'पटना', nameEnglish: 'Patna', latitude: 25.5941, longitude: 85.1376 },
  { id: 'ahmedabad', nameHindi: 'अहमदाबाद', nameEnglish: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714 },
  { id: 'hyderabad', nameHindi: 'हैदराबाद', nameEnglish: 'Hyderabad', latitude: 17.385, longitude: 78.4867 },
];

export const DEFAULT_PANCHANG_LOCATION = PANCHANG_LOCATIONS[0];

export function getPanchangLocation(id?: string | null): PanchangLocation {
  return PANCHANG_LOCATIONS.find((l) => l.id === id) ?? DEFAULT_PANCHANG_LOCATION;
}

type Name = { hi: string; en: string };
const n = (hi: string, en: string): Name => ({ hi, en });

export const TITHI_NAMES: Name[] = [
  n('प्रतिपदा', 'Pratipada'),
  n('द्वितीया', 'Dwitiya'),
  n('तृतीया', 'Tritiya'),
  n('चतुर्थी', 'Chaturthi'),
  n('पंचमी', 'Panchami'),
  n('षष्ठी', 'Shashthi'),
  n('सप्तमी', 'Saptami'),
  n('अष्टमी', 'Ashtami'),
  n('नवमी', 'Navami'),
  n('दशमी', 'Dashami'),
  n('एकादशी', 'Ekadashi'),
  n('द्वादशी', 'Dwadashi'),
  n('त्रयोदशी', 'Trayodashi'),
  n('चतुर्दशी', 'Chaturdashi'),
  n('पूर्णिमा', 'Purnima'),
];
const AMAVASYA: Name = n('अमावस्या', 'Amavasya');

export const NAKSHATRA_NAMES: Name[] = [
  n('अश्विनी', 'Ashwini'),
  n('भरणी', 'Bharani'),
  n('कृत्तिका', 'Krittika'),
  n('रोहिणी', 'Rohini'),
  n('मृगशिरा', 'Mrigashira'),
  n('आर्द्रा', 'Ardra'),
  n('पुनर्वसु', 'Punarvasu'),
  n('पुष्य', 'Pushya'),
  n('आश्लेषा', 'Ashlesha'),
  n('मघा', 'Magha'),
  n('पूर्वा फाल्गुनी', 'Purva Phalguni'),
  n('उत्तरा फाल्गुनी', 'Uttara Phalguni'),
  n('हस्त', 'Hasta'),
  n('चित्रा', 'Chitra'),
  n('स्वाति', 'Swati'),
  n('विशाखा', 'Vishakha'),
  n('अनुराधा', 'Anuradha'),
  n('ज्येष्ठा', 'Jyeshtha'),
  n('मूल', 'Mula'),
  n('पूर्वाषाढ़ा', 'Purva Ashadha'),
  n('उत्तराषाढ़ा', 'Uttara Ashadha'),
  n('श्रवण', 'Shravana'),
  n('धनिष्ठा', 'Dhanishtha'),
  n('शतभिषा', 'Shatabhisha'),
  n('पूर्वा भाद्रपद', 'Purva Bhadrapada'),
  n('उत्तरा भाद्रपद', 'Uttara Bhadrapada'),
  n('रेवती', 'Revati'),
];

export const YOGA_NAMES: Name[] = [
  n('विष्कम्भ', 'Vishkambha'),
  n('प्रीति', 'Priti'),
  n('आयुष्मान', 'Ayushman'),
  n('सौभाग्य', 'Saubhagya'),
  n('शोभन', 'Shobhana'),
  n('अतिगण्ड', 'Atiganda'),
  n('सुकर्मा', 'Sukarma'),
  n('धृति', 'Dhriti'),
  n('शूल', 'Shula'),
  n('गण्ड', 'Ganda'),
  n('वृद्धि', 'Vriddhi'),
  n('ध्रुव', 'Dhruva'),
  n('व्याघात', 'Vyaghata'),
  n('हर्षण', 'Harshana'),
  n('वज्र', 'Vajra'),
  n('सिद्धि', 'Siddhi'),
  n('व्यतीपात', 'Vyatipata'),
  n('वरीयान', 'Variyana'),
  n('परिघ', 'Parigha'),
  n('शिव', 'Shiva'),
  n('सिद्ध', 'Siddha'),
  n('साध्य', 'Sadhya'),
  n('शुभ', 'Shubha'),
  n('शुक्ल', 'Shukla'),
  n('ब्रह्म', 'Brahma'),
  n('इन्द्र', 'Indra'),
  n('वैधृति', 'Vaidhriti'),
];

const MOVABLE_KARANAS: Name[] = [
  n('बव', 'Bava'),
  n('बालव', 'Balava'),
  n('कौलव', 'Kaulava'),
  n('तैतिल', 'Taitila'),
  n('गर', 'Garaja'),
  n('वणिज', 'Vanija'),
  n('विष्टि (भद्रा)', 'Vishti (Bhadra)'),
];

export const RASHI_NAMES: Name[] = [
  n('मेष', 'Mesha (Aries)'),
  n('वृषभ', 'Vrishabha (Taurus)'),
  n('मिथुन', 'Mithuna (Gemini)'),
  n('कर्क', 'Karka (Cancer)'),
  n('सिंह', 'Simha (Leo)'),
  n('कन्या', 'Kanya (Virgo)'),
  n('तुला', 'Tula (Libra)'),
  n('वृश्चिक', 'Vrishchika (Scorpio)'),
  n('धनु', 'Dhanu (Sagittarius)'),
  n('मकर', 'Makara (Capricorn)'),
  n('कुंभ', 'Kumbha (Aquarius)'),
  n('मीन', 'Meena (Pisces)'),
];

export const LUNAR_MONTH_NAMES: Name[] = [
  n('चैत्र', 'Chaitra'),
  n('वैशाख', 'Vaishakha'),
  n('ज्येष्ठ', 'Jyeshtha'),
  n('आषाढ़', 'Ashadha'),
  n('श्रावण', 'Shravana'),
  n('भाद्रपद', 'Bhadrapada'),
  n('आश्विन', 'Ashwin'),
  n('कार्तिक', 'Kartik'),
  n('मार्गशीर्ष', 'Margashirsha'),
  n('पौष', 'Pausha'),
  n('माघ', 'Magha'),
  n('फाल्गुन', 'Phalguna'),
];

// ---------------------------------------------------------------------------
// Astronomy
// ---------------------------------------------------------------------------

const DEG = Math.PI / 180;
const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 330 * 60_000;
const DELTA_T_SECONDS = 70;
const SYNODIC_RATE = 360 / 29.530588; // mean elongation gain, degrees per day

const norm360 = (x: number) => ((x % 360) + 360) % 360;
const normSigned = (x: number) => {
  const v = norm360(x);
  return v > 180 ? v - 360 : v;
};
const sin = (d: number) => Math.sin(d * DEG);
const cos = (d: number) => Math.cos(d * DEG);

function julianCenturiesTT(date: Date): number {
  const jd = date.getTime() / DAY_MS + 2440587.5 + DELTA_T_SECONDS / 86400;
  return (jd - 2451545.0) / 36525;
}

function nutationLongitude(T: number): number {
  const omega = 125.04452 - 1934.136261 * T;
  const L = 280.4665 + 36000.7698 * T;
  const Lm = 218.3165 + 481267.8813 * T;
  return (-17.2 * sin(omega) - 1.32 * sin(2 * L) - 0.23 * sin(2 * Lm) + 0.21 * sin(2 * omega)) / 3600;
}

/** Apparent tropical longitude of the Sun in degrees. */
export function sunLongitude(date: Date): number {
  const T = julianCenturiesTT(date);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) +
    (0.019993 - 0.000101 * T) * sin(2 * M) +
    0.000289 * sin(3 * M);
  return norm360(L0 + C - 0.00569 + nutationLongitude(T));
}

// Meeus table 47.A: [D, M, M', F, coefficient in 1e-6 degrees]
const MOON_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399], [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351], [3, 0, -2, 0, -340], [4, 0, -3, 0, 330], [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294],
];

/** Apparent tropical longitude of the Moon in degrees. */
export function moonLongitude(date: Date): number {
  const T = julianCenturiesTT(date);
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const A1 = 119.75 + 131.849 * T;
  const A2 = 53.09 + 479264.29 * T;

  let sum = 0;
  for (const [d, m, mp, f, c] of MOON_TERMS) {
    const e = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1;
    sum += c * e * sin(d * D + m * M + mp * Mp + f * F);
  }
  sum += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
  return norm360(Lp + sum / 1e6 + nutationLongitude(T));
}

/** Lahiri ayanamsa in degrees (linear model, good to ~0.01° for 1900–2100). */
export function lahiriAyanamsa(date: Date): number {
  const T = julianCenturiesTT(date);
  return 23.853 + 1.3969 * T;
}

const siderealSun = (d: Date) => norm360(sunLongitude(d) - lahiriAyanamsa(d));
const siderealMoon = (d: Date) => norm360(moonLongitude(d) - lahiriAyanamsa(d));
const elongation = (d: Date) => norm360(moonLongitude(d) - sunLongitude(d));
const yogaAngle = (d: Date) => norm360(siderealSun(d) + siderealMoon(d));

function sunEquatorial(date: Date): { ra: number; dec: number } {
  const T = julianCenturiesTT(date);
  const lambda = sunLongitude(date);
  const eps = 23.439291 - 0.0130042 * T + 0.00256 * cos(125.04 - 1934.136 * T);
  const ra = norm360(Math.atan2(cos(eps) * sin(lambda), cos(lambda)) / DEG);
  const dec = Math.asin(sin(eps) * sin(lambda)) / DEG;
  return { ra, dec };
}

function greenwichSiderealDegrees(date: Date): number {
  const jd = date.getTime() / DAY_MS + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  return norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
}

/** Sunrise or sunset (upper limb with refraction, -0.833°). Null in polar day/night. */
function solarEvent(localNoon: Date, loc: PanchangLocation, kind: 'rise' | 'set'): Date | null {
  let t = localNoon.getTime() + (kind === 'rise' ? -6 : 6) * 3_600_000;
  for (let i = 0; i < 6; i += 1) {
    const at = new Date(t);
    const { ra, dec } = sunEquatorial(at);
    const cosH0 = (sin(-0.833) - sin(loc.latitude) * sin(dec)) / (cos(loc.latitude) * cos(dec));
    if (cosH0 < -1 || cosH0 > 1) return null;
    const H0 = Math.acos(cosH0) / DEG;
    const hourAngle = normSigned(greenwichSiderealDegrees(at) + loc.longitude - ra);
    const target = kind === 'rise' ? -H0 : H0;
    const delta = normSigned(target - hourAngle);
    t += (delta / 360.9856) * DAY_MS;
    if (Math.abs(delta) < 0.001) break;
  }
  return new Date(t);
}

/** Next instant after `from` when floor(angle/width) advances. */
function findSegmentEnd(from: Date, angleFn: (d: Date) => number, width: number): Date {
  const start = from.getTime();
  const v0 = angleFn(from);
  const need = (Math.floor(v0 / width) + 1) * width - v0;
  const progress = (t: number) => norm360(angleFn(new Date(t)) - v0);
  let lo = start;
  let hi = start;
  const step = 2 * 3_600_000;
  for (let i = 0; i < 48; i += 1) {
    hi = lo + step;
    const p = progress(hi);
    if (p >= need && p < 300) break;
    lo = hi;
  }
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2;
    const p = progress(mid);
    if (p >= need && p < 300) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

function refineNewMoon(guess: number): number {
  let t = guess;
  for (let i = 0; i < 8; i += 1) {
    const e = normSigned(elongation(new Date(t)));
    t -= (e / SYNODIC_RATE) * DAY_MS;
    if (Math.abs(e) < 1e-5) break;
  }
  return t;
}

export interface LunarMonthInfo {
  /** 0 = Chaitra … 11 = Phalguna (amanta reckoning). */
  amantaIndex: number;
  isAdhik: boolean;
  newMoonStart: Date;
  newMoonEnd: Date;
}

export function getLunarMonth(date: Date): LunarMonthInfo {
  const e = elongation(date);
  const prev = refineNewMoon(date.getTime() - (e / SYNODIC_RATE) * DAY_MS);
  const next = refineNewMoon(date.getTime() + ((360 - e) / SYNODIC_RATE) * DAY_MS);
  const r1 = Math.floor(siderealSun(new Date(prev)) / 30);
  const r2 = Math.floor(siderealSun(new Date(next)) / 30);
  return { amantaIndex: (r1 + 1) % 12, isAdhik: r1 === r2, newMoonStart: new Date(prev), newMoonEnd: new Date(next) };
}

// ---------------------------------------------------------------------------
// Panchang for a civil day
// ---------------------------------------------------------------------------

export interface TimeWindow {
  start: Date;
  end: Date;
}

export interface PanchangDay {
  dateKey: string;
  location: PanchangLocation;
  weekdayIndex: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  /** 1–30: 1–15 shukla (15 = purnima), 16–30 krishna (30 = amavasya). Prevailing at sunrise. */
  tithiNumber: number;
  tithiEndsAt: Date;
  /** Next tithi when the current one ends before the next sunrise. */
  nextTithiNumber: number;
  nakshatraIndex: number;
  nakshatraEndsAt: Date;
  yogaIndex: number;
  yogaEndsAt: Date;
  karanaName: Name;
  karanaEndsAt: Date;
  moonRashiIndex: number;
  sunRashiIndex: number;
  lunarMonth: LunarMonthInfo;
  vikramSamvat: number;
  shakaSamvat: number;
  rahuKaal: TimeWindow;
  yamaganda: TimeWindow;
  gulikaKaal: TimeWindow;
  abhijitMuhurat: TimeWindow;
  brahmaMuhurat: TimeWindow;
}

/** 'YYYY-MM-DD' for a Date, in IST. */
export function toIstDateKey(date: Date): string {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function istNoon(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12) - IST_OFFSET_MS);
}

const sunriseCache = new Map<string, Date>();
const sunsetCache = new Map<string, Date>();

function sunriseFor(dateKey: string, loc: PanchangLocation): Date {
  const key = `${loc.id}|${loc.latitude}|${loc.longitude}|${dateKey}`;
  let v = sunriseCache.get(key);
  if (!v) {
    v = solarEvent(istNoon(dateKey), loc, 'rise') ?? new Date(istNoon(dateKey).getTime() - 6 * 3_600_000);
    if (sunriseCache.size > 2000) sunriseCache.clear();
    sunriseCache.set(key, v);
  }
  return v;
}

function sunsetFor(dateKey: string, loc: PanchangLocation): Date {
  const key = `${loc.id}|${loc.latitude}|${loc.longitude}|${dateKey}`;
  let v = sunsetCache.get(key);
  if (!v) {
    v = solarEvent(istNoon(dateKey), loc, 'set') ?? new Date(istNoon(dateKey).getTime() + 6 * 3_600_000);
    if (sunsetCache.size > 2000) sunsetCache.clear();
    sunsetCache.set(key, v);
  }
  return v;
}

/** Tithi number (1–30) prevailing at an instant. */
export function tithiAt(date: Date): number {
  return Math.floor(elongation(date) / 12) + 1;
}

function karanaName(index: number): Name {
  if (index === 0) return n('किंस्तुघ्न', 'Kimstughna');
  if (index === 57) return n('शकुनि', 'Shakuni');
  if (index === 58) return n('चतुष्पद', 'Chatushpada');
  if (index === 59) return n('नाग', 'Naga');
  return MOVABLE_KARANAS[(index - 1) % 7];
}

function window8(sunrise: Date, sunset: Date, part: number): TimeWindow {
  const len = (sunset.getTime() - sunrise.getTime()) / 8;
  const start = sunrise.getTime() + (part - 1) * len;
  return { start: new Date(start), end: new Date(start + len) };
}

const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
const YAMAGANDA_PART = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

export function getPanchang(dateKey: string, location: PanchangLocation = DEFAULT_PANCHANG_LOCATION): PanchangDay {
  const sunrise = sunriseFor(dateKey, location);
  const sunset = sunsetFor(dateKey, location);
  const nextSunrise = sunriseFor(addDaysToDateKey(dateKey, 1), location);
  const weekdayIndex = new Date(`${dateKey}T00:00:00Z`).getUTCDay();

  const tithiNumber = tithiAt(sunrise);
  const tithiEndsAt = findSegmentEnd(sunrise, elongation, 12);
  const karanaIndex = Math.floor(elongation(sunrise) / 6);
  const karanaEndsAt = findSegmentEnd(sunrise, elongation, 6);
  const nakshatraWidth = 360 / 27;
  const nakshatraIndex = Math.floor(siderealMoon(sunrise) / nakshatraWidth);
  const nakshatraEndsAt = findSegmentEnd(sunrise, siderealMoon, nakshatraWidth);
  const yogaIndex = Math.floor(yogaAngle(sunrise) / nakshatraWidth);
  const yogaEndsAt = findSegmentEnd(sunrise, yogaAngle, nakshatraWidth);

  const lunarMonth = getLunarMonth(sunrise);
  const [year, month] = dateKey.split('-').map(Number);
  const beforeNewYear = month <= 4 && lunarMonth.amantaIndex >= 9;
  const vikramSamvat = year + (beforeNewYear ? 56 : 57);
  const shakaSamvat = vikramSamvat - 135;

  const dayLen = sunset.getTime() - sunrise.getTime();
  const noon = sunrise.getTime() + dayLen / 2;
  const muhurta = dayLen / 15;
  const prevNightLen = sunrise.getTime() - sunsetFor(addDaysToDateKey(dateKey, -1), location).getTime();

  return {
    dateKey,
    location,
    weekdayIndex,
    sunrise,
    sunset,
    nextSunrise,
    tithiNumber,
    tithiEndsAt,
    nextTithiNumber: (tithiNumber % 30) + 1,
    nakshatraIndex,
    nakshatraEndsAt,
    yogaIndex,
    yogaEndsAt,
    karanaName: karanaName(karanaIndex),
    karanaEndsAt,
    moonRashiIndex: Math.floor(siderealMoon(sunrise) / 30),
    sunRashiIndex: Math.floor(siderealSun(sunrise) / 30),
    lunarMonth,
    vikramSamvat,
    shakaSamvat,
    rahuKaal: window8(sunrise, sunset, RAHU_PART[weekdayIndex]),
    yamaganda: window8(sunrise, sunset, YAMAGANDA_PART[weekdayIndex]),
    gulikaKaal: window8(sunrise, sunset, GULIKA_PART[weekdayIndex]),
    abhijitMuhurat: { start: new Date(noon - muhurta / 2), end: new Date(noon + muhurta / 2) },
    brahmaMuhurat: {
      start: new Date(sunrise.getTime() - (prevNightLen / 15) * 2),
      end: new Date(sunrise.getTime() - prevNightLen / 15),
    },
  };
}

// ---------------------------------------------------------------------------
// Display helpers
// ---------------------------------------------------------------------------

type Lang = 'hi' | 'en';
const pick = (name: Name, lang: Lang) => (lang === 'en' ? name.en : name.hi);

export function getTithiName(tithiNumber: number, lang: Lang): string {
  if (tithiNumber === 30) return pick(AMAVASYA, lang);
  return pick(TITHI_NAMES[(tithiNumber - 1) % 15], lang);
}

export function getPakshaName(tithiNumber: number, lang: Lang): string {
  const shukla = tithiNumber <= 15;
  if (lang === 'en') return shukla ? 'Shukla Paksha' : 'Krishna Paksha';
  return shukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
}

/** Month name in the purnimanta (North Indian) style, with Adhik prefix when relevant. */
export function getPurnimantaMonthName(day: Pick<PanchangDay, 'tithiNumber' | 'lunarMonth'>, lang: Lang): string {
  const { amantaIndex, isAdhik } = day.lunarMonth;
  const index = day.tithiNumber > 15 && !isAdhik ? (amantaIndex + 1) % 12 : amantaIndex;
  const base = pick(LUNAR_MONTH_NAMES[index], lang);
  if (!isAdhik) return base;
  return lang === 'en' ? `Adhik ${base}` : `अधिक ${base}`;
}

export function getNakshatraName(index: number, lang: Lang): string {
  return pick(NAKSHATRA_NAMES[index], lang);
}

export function getYogaName(index: number, lang: Lang): string {
  return pick(YOGA_NAMES[index], lang);
}

export function getKaranaName(day: Pick<PanchangDay, 'karanaName'>, lang: Lang): string {
  return pick(day.karanaName, lang);
}

export function getPanchangRashiName(index: number, lang: Lang): string {
  return pick(RASHI_NAMES[index], lang);
}

/** "06:58" (24h) or "6:58 am" in IST. */
export function formatIstTime(date: Date, lang: Lang = 'hi'): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const h = ist.getUTCHours();
  const m = String(ist.getUTCMinutes()).padStart(2, '0');
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (lang === 'en') return `${h12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  return `${h12}:${m} ${h < 12 ? 'पूर्वाह्न' : 'अपराह्न'}`;
}

/** Time with a day hint when the instant falls on another IST date than `dateKey`. */
export function formatIstTimeOnDay(date: Date, dateKey: string, lang: Lang = 'hi'): string {
  const base = formatIstTime(date, lang);
  const diff = Math.round(
    (Date.parse(`${toIstDateKey(date)}T00:00:00Z`) - Date.parse(`${dateKey}T00:00:00Z`)) / DAY_MS
  );
  if (diff === 0) return base;
  if (diff === 1) return lang === 'en' ? `${base} (next day)` : `${base} (अगले दिन)`;
  const label = formatIstDayMonth(date, lang);
  return `${base}, ${label}`;
}

const HI_MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatIstDayMonth(date: Date, lang: Lang = 'hi'): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const months = lang === 'en' ? EN_MONTHS : HI_MONTHS;
  return `${ist.getUTCDate()} ${months[ist.getUTCMonth()]}`;
}

export function formatDateKey(dateKey: string, lang: Lang = 'hi'): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const months = lang === 'en' ? EN_MONTHS : HI_MONTHS;
  return `${d} ${months[m - 1]} ${y}`;
}

// ---------------------------------------------------------------------------
// Vrat & festival calendar
// ---------------------------------------------------------------------------

type Rule = 'sunrise' | 'midday' | 'aparahna' | 'pradosh' | 'nishita' | 'moonrise';

export type ObservanceKind = 'festival' | 'vrat';

export interface ObservanceDefinition {
  id: string;
  kind: ObservanceKind;
  nameHindi: string;
  nameEnglish: string;
  /** Amanta month (0 = Chaitra); omitted for monthly observances. */
  month?: number;
  tithi: number;
  rule: Rule;
  deityIds?: string[];
  /** Also emit the day after the matched day under this name (e.g. Holi after Holika Dahan). */
  nextDay?: { id: string; nameHindi: string; nameEnglish: string };
}

const MONTHLY: ObservanceDefinition[] = [
  { id: 'ekadashi-shukla', kind: 'vrat', nameHindi: 'एकादशी व्रत (शुक्ल)', nameEnglish: 'Ekadashi Vrat (Shukla)', tithi: 11, rule: 'sunrise', deityIds: ['deity-vishnu'] },
  { id: 'ekadashi-krishna', kind: 'vrat', nameHindi: 'एकादशी व्रत (कृष्ण)', nameEnglish: 'Ekadashi Vrat (Krishna)', tithi: 26, rule: 'sunrise', deityIds: ['deity-vishnu'] },
  { id: 'pradosh-shukla', kind: 'vrat', nameHindi: 'प्रदोष व्रत', nameEnglish: 'Pradosh Vrat', tithi: 13, rule: 'pradosh', deityIds: ['deity-shiva'] },
  { id: 'pradosh-krishna', kind: 'vrat', nameHindi: 'प्रदोष व्रत', nameEnglish: 'Pradosh Vrat', tithi: 28, rule: 'pradosh', deityIds: ['deity-shiva'] },
  { id: 'purnima', kind: 'vrat', nameHindi: 'पूर्णिमा', nameEnglish: 'Purnima', tithi: 15, rule: 'sunrise' },
  { id: 'amavasya', kind: 'vrat', nameHindi: 'अमावस्या', nameEnglish: 'Amavasya', tithi: 30, rule: 'sunrise' },
  { id: 'vinayaka-chaturthi', kind: 'vrat', nameHindi: 'विनायक चतुर्थी', nameEnglish: 'Vinayaka Chaturthi', tithi: 4, rule: 'midday', deityIds: ['deity-ganesha'] },
  { id: 'sankashti-chaturthi', kind: 'vrat', nameHindi: 'संकष्टी चतुर्थी', nameEnglish: 'Sankashti Chaturthi', tithi: 19, rule: 'moonrise', deityIds: ['deity-ganesha'] },
  { id: 'masik-shivratri', kind: 'vrat', nameHindi: 'मासिक शिवरात्रि', nameEnglish: 'Masik Shivratri', tithi: 29, rule: 'nishita', deityIds: ['deity-shiva'] },
];

const ANNUAL: ObservanceDefinition[] = [
  { id: 'vasant-panchami', kind: 'festival', nameHindi: 'वसंत पंचमी', nameEnglish: 'Vasant Panchami', month: 10, tithi: 5, rule: 'midday', deityIds: ['deity-saraswati'] },
  { id: 'maha-shivratri', kind: 'festival', nameHindi: 'महाशिवरात्रि', nameEnglish: 'Maha Shivratri', month: 10, tithi: 29, rule: 'nishita', deityIds: ['deity-shiva'] },
  {
    id: 'holika-dahan', kind: 'festival', nameHindi: 'होलिका दहन', nameEnglish: 'Holika Dahan', month: 11, tithi: 15, rule: 'pradosh',
    nextDay: { id: 'holi', nameHindi: 'होली', nameEnglish: 'Holi' },
  },
  { id: 'chaitra-navratri', kind: 'festival', nameHindi: 'चैत्र नवरात्रि आरंभ', nameEnglish: 'Chaitra Navratri begins', month: 0, tithi: 1, rule: 'sunrise', deityIds: ['deity-durga'] },
  { id: 'ram-navami', kind: 'festival', nameHindi: 'राम नवमी', nameEnglish: 'Ram Navami', month: 0, tithi: 9, rule: 'midday', deityIds: ['deity-vishnu'] },
  { id: 'hanuman-jayanti', kind: 'festival', nameHindi: 'हनुमान जयंती', nameEnglish: 'Hanuman Jayanti', month: 0, tithi: 15, rule: 'sunrise', deityIds: ['deity-hanuman'] },
  { id: 'akshaya-tritiya', kind: 'festival', nameHindi: 'अक्षय तृतीया', nameEnglish: 'Akshaya Tritiya', month: 1, tithi: 3, rule: 'sunrise', deityIds: ['deity-lakshmi'] },
  { id: 'guru-purnima', kind: 'festival', nameHindi: 'गुरु पूर्णिमा', nameEnglish: 'Guru Purnima', month: 3, tithi: 15, rule: 'sunrise' },
  { id: 'nag-panchami', kind: 'festival', nameHindi: 'नाग पंचमी', nameEnglish: 'Nag Panchami', month: 4, tithi: 5, rule: 'sunrise', deityIds: ['deity-shiva'] },
  { id: 'raksha-bandhan', kind: 'festival', nameHindi: 'रक्षा बंधन', nameEnglish: 'Raksha Bandhan', month: 4, tithi: 15, rule: 'sunrise' },
  { id: 'janmashtami', kind: 'festival', nameHindi: 'श्री कृष्ण जन्माष्टमी', nameEnglish: 'Krishna Janmashtami', month: 4, tithi: 23, rule: 'nishita', deityIds: ['deity-krishna'] },
  { id: 'ganesh-chaturthi', kind: 'festival', nameHindi: 'गणेश चतुर्थी', nameEnglish: 'Ganesh Chaturthi', month: 5, tithi: 4, rule: 'midday', deityIds: ['deity-ganesha'] },
  { id: 'sharad-navratri', kind: 'festival', nameHindi: 'शारदीय नवरात्रि आरंभ', nameEnglish: 'Sharad Navratri begins', month: 6, tithi: 1, rule: 'sunrise', deityIds: ['deity-durga'] },
  { id: 'dussehra', kind: 'festival', nameHindi: 'विजयादशमी (दशहरा)', nameEnglish: 'Vijayadashami (Dussehra)', month: 6, tithi: 10, rule: 'aparahna', deityIds: ['deity-durga'] },
  { id: 'sharad-purnima', kind: 'festival', nameHindi: 'शरद पूर्णिमा', nameEnglish: 'Sharad Purnima', month: 6, tithi: 15, rule: 'pradosh', deityIds: ['deity-lakshmi'] },
  { id: 'karwa-chauth', kind: 'festival', nameHindi: 'करवा चौथ', nameEnglish: 'Karwa Chauth', month: 6, tithi: 19, rule: 'moonrise' },
  { id: 'dhanteras', kind: 'festival', nameHindi: 'धनतेरस', nameEnglish: 'Dhanteras', month: 6, tithi: 28, rule: 'pradosh', deityIds: ['deity-lakshmi'] },
  { id: 'diwali', kind: 'festival', nameHindi: 'दीपावली (लक्ष्मी पूजन)', nameEnglish: 'Diwali (Lakshmi Puja)', month: 6, tithi: 30, rule: 'pradosh', deityIds: ['deity-lakshmi', 'deity-ganesha'] },
  { id: 'govardhan-puja', kind: 'festival', nameHindi: 'गोवर्धन पूजा', nameEnglish: 'Govardhan Puja', month: 7, tithi: 1, rule: 'sunrise', deityIds: ['deity-krishna'] },
  { id: 'bhai-dooj', kind: 'festival', nameHindi: 'भाई दूज', nameEnglish: 'Bhai Dooj', month: 7, tithi: 2, rule: 'midday' },
  { id: 'chhath', kind: 'festival', nameHindi: 'छठ पूजा (संध्या अर्घ्य)', nameEnglish: 'Chhath Puja (Sandhya Arghya)', month: 7, tithi: 6, rule: 'sunrise' },
  { id: 'dev-uthani-ekadashi', kind: 'festival', nameHindi: 'देवउठनी एकादशी', nameEnglish: 'Dev Uthani Ekadashi', month: 7, tithi: 11, rule: 'sunrise', deityIds: ['deity-vishnu'] },
  { id: 'kartik-purnima', kind: 'festival', nameHindi: 'कार्तिक पूर्णिमा (देव दीपावली)', nameEnglish: 'Kartik Purnima (Dev Deepawali)', month: 7, tithi: 15, rule: 'sunrise' },
];

export interface Observance {
  id: string;
  dateKey: string;
  kind: ObservanceKind;
  nameHindi: string;
  nameEnglish: string;
  deityIds: string[];
}

export function getObservanceName(o: Pick<Observance, 'nameHindi' | 'nameEnglish'>, lang: Lang): string {
  return lang === 'en' ? o.nameEnglish : o.nameHindi;
}

function ruleInstant(rule: Rule, dateKey: string, loc: PanchangLocation): Date {
  const rise = sunriseFor(dateKey, loc).getTime();
  const set = sunsetFor(dateKey, loc).getTime();
  switch (rule) {
    case 'midday':
      return new Date((rise + set) / 2);
    case 'aparahna':
      return new Date(rise + (set - rise) * 0.7);
    case 'pradosh':
      return new Date(set + 72 * 60_000);
    case 'moonrise':
      return new Date(set + 150 * 60_000);
    case 'nishita': {
      const nextRise = sunriseFor(addDaysToDateKey(dateKey, 1), loc).getTime();
      return new Date((set + nextRise) / 2);
    }
    default:
      return new Date(rise);
  }
}

const isVishti = (date: Date) => {
  const k = Math.floor(elongation(date) / 6);
  return k >= 1 && k <= 56 && (k - 1) % 7 === 6;
};

/**
 * Holika Dahan is not performed during Bhadra (Vishti karana). When Bhadra covers pradosh on the
 * first purnima evening and the purnima lasts at least three prahar (3/4 of daylight) after the next
 * sunrise, the dahan moves to the next evening (Dharmasindhu rule).
 */
function holikaMovesToNextDay(dayKey: string, nextKey: string, loc: PanchangLocation): boolean {
  if (!isVishti(ruleInstant('pradosh', dayKey, loc))) return false;
  const rise = sunriseFor(nextKey, loc);
  if (tithiAt(rise) !== 15) return false;
  const purnimaEnd = findSegmentEnd(rise, elongation, 12).getTime();
  const daylight = sunsetFor(nextKey, loc).getTime() - rise.getTime();
  return purnimaEnd - rise.getTime() >= daylight * 0.75;
}

/**
 * Vrats and festivals between `fromDateKey` and `fromDateKey + days` (inclusive start, exclusive end),
 * sorted by date. Festivals are listed before vrats on the same day.
 */
export function getObservances(
  fromDateKey: string,
  days: number,
  location: PanchangLocation = DEFAULT_PANCHANG_LOCATION
): Observance[] {
  const rules: Rule[] = ['sunrise', 'midday', 'aparahna', 'pradosh', 'nishita', 'moonrise'];
  // One extra day before and after so that skipped (kshaya) tithis can be detected at the edges.
  const keys: string[] = [];
  for (let i = -1; i <= days; i += 1) keys.push(addDaysToDateKey(fromDateKey, i));

  const tithiByRule = new Map<Rule, number[]>();
  for (const rule of rules) tithiByRule.set(rule, keys.map((k) => tithiAt(ruleInstant(rule, k, location))));
  const months = keys.map((k) => getLunarMonth(sunriseFor(k, location)));

  const out: Observance[] = [];
  const seen = new Set<string>();
  const push = (o: Observance) => {
    const key = `${o.id}|${o.dateKey}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(o);
  };

  const defs = [...ANNUAL, ...MONTHLY];
  for (const def of defs) {
    const series = tithiByRule.get(def.rule)!;
    for (let i = 1; i < keys.length - 1; i += 1) {
      const t = series[i];
      const prev = series[i - 1];
      const hit = t === def.tithi && prev !== def.tithi;
      // Kshaya: target tithi never prevailed at the rule instant; it fell between prev and today.
      const skipped = !hit && prev !== def.tithi && t === (def.tithi % 30) + 1 && prev === ((def.tithi + 28) % 30) + 1;
      if (!hit && !skipped) continue;
      if (def.month !== undefined) {
        const m = months[i];
        if (m.isAdhik || m.amantaIndex !== def.month) continue;
      }
      if (def.id === 'holika-dahan' && holikaMovesToNextDay(keys[i], keys[i + 1], location)) {
        if (i < days) push({ id: def.id, dateKey: keys[i + 1], kind: def.kind, nameHindi: def.nameHindi, nameEnglish: def.nameEnglish, deityIds: [] });
        if (def.nextDay && i + 1 < days) {
          const holiKey = addDaysToDateKey(keys[i + 1], 1);
          push({ id: def.nextDay.id, dateKey: holiKey, kind: def.kind, nameHindi: def.nextDay.nameHindi, nameEnglish: def.nextDay.nameEnglish, deityIds: [] });
        }
        continue;
      }
      if (i - 1 < days) {
        push({ id: def.id, dateKey: keys[i], kind: def.kind, nameHindi: def.nameHindi, nameEnglish: def.nameEnglish, deityIds: def.deityIds ?? [] });
      }
      if (def.nextDay && i < days) {
        push({ id: def.nextDay.id, dateKey: keys[i + 1], kind: def.kind, nameHindi: def.nextDay.nameHindi, nameEnglish: def.nextDay.nameEnglish, deityIds: def.deityIds ?? [] });
      }
    }
  }

  // Makar Sankranti: the day the sidereal Sun enters Capricorn (270°), counted sunrise to sunrise.
  for (let i = 1; i < keys.length - 1; i += 1) {
    if (i - 1 >= days) break;
    const a = siderealSun(sunriseFor(keys[i], location));
    const b = siderealSun(sunriseFor(keys[i + 1], location));
    if (a < 270 && b >= 270) {
      push({ id: 'makar-sankranti', dateKey: keys[i], kind: 'festival', nameHindi: 'मकर संक्रांति', nameEnglish: 'Makar Sankranti', deityIds: ['deity-surya'] });
    }
  }

  return out.sort((x, y) =>
    x.dateKey === y.dateKey ? (x.kind === y.kind ? 0 : x.kind === 'festival' ? -1 : 1) : x.dateKey < y.dateKey ? -1 : 1
  );
}
