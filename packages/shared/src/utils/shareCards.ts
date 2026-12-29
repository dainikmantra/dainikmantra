import type { JaapStats } from './jaapStats';
import {
  formatDateKey,
  formatIstTime,
  getNakshatraName,
  getObservanceName,
  getPakshaName,
  getPurnimantaMonthName,
  getTithiName,
  getYogaName,
  type Observance,
  type PanchangDay,
} from './panchang';

/**
 * Public website address printed on share cards and messages. Leave empty until the website is
 * live on its final domain; cards then show only the brand name.
 */
export const SHARE_WEBSITE_URL: string = '';

type Lang = 'hi' | 'en';

export type ShareCardKind = 'mantra' | 'panchang' | 'rashifal' | 'streak';

/** Content for a shareable image card (1080×1350) and the matching WhatsApp text. */
export interface ShareCardModel {
  kind: ShareCardKind;
  /** Small label at the top, e.g. "आज का मंत्र". */
  eyebrow: string;
  /** Date or context line under the eyebrow. */
  dateLabel: string;
  title: string;
  /** Large centred text (mantra, streak number). */
  highlight?: string;
  /** Label / value pairs; a row without a label is a plain paragraph. */
  rows: Array<{ label: string; value: string }>;
  /** 'table' puts label and value on one line; 'stacked' puts the value under its label. */
  rowLayout: 'table' | 'stacked';
  footerLines: string[];
  /** Message for WhatsApp or any text share. */
  text: string;
  /** Suggested file name without extension. */
  fileName: string;
}

const TAGLINE: Record<Lang, string> = {
  hi: 'हर दिन, हर मंत्र, हर आस्था',
  en: 'Every day, every mantra, every faith',
};

function footer(lang: Lang): string[] {
  const lines = [`DainikMantra • ${TAGLINE[lang]}`];
  if (SHARE_WEBSITE_URL) lines.push(SHARE_WEBSITE_URL.replace(/^https?:\/\//, ''));
  return lines;
}

function signature(lang: Lang): string {
  const base = lang === 'en' ? '— Shared from DainikMantra 🙏' : '— DainikMantra से 🙏';
  return SHARE_WEBSITE_URL ? `${base}\n${SHARE_WEBSITE_URL}` : base;
}

/** Indian digit grouping (1,08,000) without relying on Intl support in the JS engine. */
export function formatIndianNumber(n: number): string {
  const str = String(Math.max(0, Math.floor(n)));
  if (str.length <= 3) return str;
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${str.slice(-3)}`;
}

/** Shortens text at a word boundary. */
export function clampShareText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trim()}…`;
}

export function buildMantraShareCard(
  input: { title: string; sanskrit: string; meaning: string; deity: string; dateKey: string },
  lang: Lang
): ShareCardModel {
  const eyebrow = lang === 'en' ? "Today's Mantra" : 'आज का मंत्र';
  const dateLabel = formatDateKey(input.dateKey, lang);
  const meaning = clampShareText(input.meaning, 230);
  return {
    kind: 'mantra',
    rowLayout: 'stacked',
    eyebrow,
    dateLabel,
    title: input.title,
    highlight: input.sanskrit.trim(),
    rows: [
      { label: lang === 'en' ? 'Meaning' : 'अर्थ', value: meaning },
      { label: lang === 'en' ? 'Deity' : 'देवता', value: input.deity },
    ],
    footerLines: footer(lang),
    text: `🕉️ *${eyebrow}* — ${dateLabel}\n\n*${input.title}*\n${input.sanskrit.trim()}\n\n${meaning}\n\n${signature(lang)}`,
    fileName: `dainikmantra-mantra-${input.dateKey}`,
  };
}

export function buildPanchangShareCard(day: PanchangDay, nextFestival: Observance | undefined, lang: Lang): ShareCardModel {
  const eyebrow = lang === 'en' ? "Today's Panchang" : 'आज का पंचांग';
  const dateLabel = formatDateKey(day.dateKey, lang);
  const city = lang === 'en' ? day.location.nameEnglish : day.location.nameHindi;
  const range = (w: { start: Date; end: Date }) => `${formatIstTime(w.start, lang)} – ${formatIstTime(w.end, lang)}`;
  const L = (hi: string, en: string) => (lang === 'en' ? en : hi);
  const rows = [
    { label: L('तिथि', 'Tithi'), value: `${getPakshaName(day.tithiNumber, lang)} ${getTithiName(day.tithiNumber, lang)}` },
    { label: L('मास', 'Month'), value: getPurnimantaMonthName(day, lang) },
    { label: L('नक्षत्र', 'Nakshatra'), value: getNakshatraName(day.nakshatraIndex, lang) },
    { label: L('योग', 'Yoga'), value: getYogaName(day.yogaIndex, lang) },
    { label: L('सूर्योदय / सूर्यास्त', 'Sunrise / Sunset'), value: `${formatIstTime(day.sunrise, lang)} / ${formatIstTime(day.sunset, lang)}` },
    { label: L('राहु काल', 'Rahu Kaal'), value: range(day.rahuKaal) },
    { label: L('अभिजीत मुहूर्त', 'Abhijit Muhurat'), value: range(day.abhijitMuhurat) },
  ];
  if (nextFestival) {
    rows.push({
      label: L('आगामी पर्व', 'Next festival'),
      value: `${getObservanceName(nextFestival, lang)} • ${formatDateKey(nextFestival.dateKey, lang)}`,
    });
  }
  const title = `${city} • ${L('विक्रम संवत', 'Vikram Samvat')} ${day.vikramSamvat}`;
  const text = [
    `📅 *${eyebrow}* — ${dateLabel} (${city})`,
    '',
    ...rows.map((r) => `• ${r.label}: ${r.value}`),
    '',
    signature(lang),
  ].join('\n');
  return {
    kind: 'panchang',
    rowLayout: 'table',
    eyebrow,
    dateLabel,
    title,
    rows,
    footerLines: footer(lang),
    text,
    fileName: `dainikmantra-panchang-${day.dateKey}`,
  };
}

export function buildRashifalShareCard(
  input: {
    signName: string;
    symbol: string;
    dateKey: string;
    overview: string;
    luckyColour?: string;
    /** Optional short sections such as career, finance, relationships, wellbeing. */
    sections?: Array<{ label: string; value: string }>;
  },
  lang: Lang
): ShareCardModel {
  const eyebrow = lang === 'en' ? "Today's Rashifal" : 'आज का राशिफल';
  const dateLabel = formatDateKey(input.dateKey, lang);
  const overview = clampShareText(input.overview, 260);
  const rows: Array<{ label: string; value: string }> = [{ label: '', value: overview }];
  for (const section of input.sections ?? []) {
    if (section.value.trim()) rows.push({ label: section.label, value: clampShareText(section.value, 120) });
  }
  if (input.luckyColour) rows.push({ label: lang === 'en' ? 'Lucky colour' : 'शुभ रंग', value: input.luckyColour });
  return {
    kind: 'rashifal',
    rowLayout: 'stacked',
    eyebrow,
    dateLabel,
    title: '',
    highlight: `${input.symbol} ${input.signName}`.trim(),
    rows,
    footerLines: footer(lang),
    text: `✨ *${eyebrow}: ${input.signName} ${input.symbol}* — ${dateLabel}\n\n${overview}\n\n${signature(lang)}`,
    fileName: `dainikmantra-rashifal-${input.dateKey}`,
  };
}

export function buildStreakShareCard(stats: JaapStats, dateKey: string, lang: Lang): ShareCardModel {
  const eyebrow = lang === 'en' ? 'My Jaap Journey' : 'मेरी जाप साधना';
  const dateLabel = formatDateKey(dateKey, lang);
  const days = stats.currentStreak;
  const highlight = lang === 'en' ? `🔥 ${days}-day streak` : `🔥 ${days} दिन लगातार`;
  const total = formatIndianNumber(stats.totalCount);
  const rows = [
    { label: lang === 'en' ? 'Total jaap' : 'कुल जाप', value: total },
    { label: lang === 'en' ? 'Best streak' : 'सर्वश्रेष्ठ', value: lang === 'en' ? `${stats.bestStreak} days` : `${stats.bestStreak} दिन` },
    { label: lang === 'en' ? 'Active days' : 'साधना के दिन', value: String(stats.activeDays) },
  ];
  const title = lang === 'en' ? 'Daily mantra jaap with DainikMantra' : 'DainikMantra के साथ रोज़ मंत्र जाप';
  const invite = lang === 'en' ? 'Join me in daily jaap!' : 'आप भी रोज़ जाप से जुड़ें!';
  return {
    kind: 'streak',
    rowLayout: 'table',
    eyebrow,
    dateLabel,
    title,
    highlight,
    rows,
    footerLines: footer(lang),
    text: `📿 *${eyebrow}*\n${highlight} • ${rows[0].label}: ${total}\n\n${invite}\n\n${signature(lang)}`,
    fileName: `dainikmantra-jaap-${dateKey}`,
  };
}
