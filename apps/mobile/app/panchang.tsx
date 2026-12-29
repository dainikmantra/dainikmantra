import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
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
  getPanchangRashiName,
  getPurnimantaMonthName,
  getTithiName,
  getYogaName,
  PANCHANG_LOCATIONS,
  type TimeWindow,
} from '@dainikmantra/shared';
import { useTranslation } from '../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../src/lib/theme';
import { usePanchangLocation } from '../src/lib/panchangLocation';
import { ShareButton } from '../src/components/share/ShareButton';

const UPCOMING_DAYS = 120;
const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export default function PanchangScreen() {
  const { language, t } = useTranslation();
  const lang = language === 'en' ? 'en' : 'hi';
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const todayKey = getIstDateContext().isoDateIst;
  const [dateKey, setDateKey] = useState(todayKey);
  const [festivalsOnly, setFestivalsOnly] = useState(false);
  const [location, setLocationId] = usePanchangLocation();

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

  const goTo = (key: string) => {
    setDateKey(key);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <>
      <Stack.Screen options={{ title: t('panchangTitle') }} />
      <ScrollView ref={scrollRef} style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
        <View style={COMMON_STYLES.cardHighlight}>
          <Text style={COMMON_STYLES.sectionTitle}>{formatDateKey(dateKey, lang)}</Text>
          <Text style={COMMON_STYLES.mutedText}>{(lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_HI)[day.weekdayIndex]}</Text>

          <View style={styles.navRow}>
            <Pressable
              onPress={() => goTo(addDaysToDateKey(dateKey, -1))}
              style={[COMMON_STYLES.softBtn, styles.navBtn]}
              accessibilityRole="button"
              accessibilityLabel={t('panchangPrevDay')}
            >
              <Ionicons name="chevron-back" size={18} color={COLORS.secondary} />
            </Pressable>
            <Pressable
              onPress={() => goTo(todayKey)}
              style={[dateKey === todayKey ? COMMON_STYLES.secondaryBtn : COMMON_STYLES.outlineBtn, styles.todayBtn]}
              accessibilityRole="button"
            >
              <Text style={dateKey === todayKey ? styles.todayTextActive : COMMON_STYLES.outlineBtnText}>
                {t('panchangToday')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => goTo(addDaysToDateKey(dateKey, 1))}
              style={[COMMON_STYLES.softBtn, styles.navBtn]}
              accessibilityRole="button"
              accessibilityLabel={t('panchangNextDay')}
            >
              <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
            </Pressable>
            <ShareButton
              compact
              getModel={() =>
                buildPanchangShareCard(
                  day,
                  getObservances(dateKey, 120, location).find((o) => o.kind === 'festival'),
                  lang
                )
              }
            />
          </View>

          <View style={styles.sunRow}>
            <View style={styles.sunBox}>
              <Ionicons name="sunny-outline" size={20} color={COLORS.primary} />
              <Text style={COMMON_STYLES.mutedText}>{t('panchangSunrise')}</Text>
              <Text style={styles.sunTime}>{formatIstTime(day.sunrise, lang)}</Text>
            </View>
            <View style={styles.sunBox}>
              <Ionicons name="moon-outline" size={20} color={COLORS.secondary} />
              <Text style={COMMON_STYLES.mutedText}>{t('panchangSunset')}</Text>
              <Text style={styles.sunTime}>{formatIstTime(day.sunset, lang)}</Text>
            </View>
          </View>

          {dayObservances.length > 0 && (
            <View style={styles.observanceBox}>
              <Text style={styles.observanceText}>
                🪔 {dayObservances.map((o) => getObservanceName(o, lang)).join(' • ')}
              </Text>
            </View>
          )}
        </View>

        <View>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="location-outline" size={18} color={COLORS.secondary} />
            <Text style={styles.smallHeading}>{t('panchangLocationLabel')}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {PANCHANG_LOCATIONS.map((l) => {
              const active = l.id === location.id;
              return (
                <Pressable
                  key={l.id}
                  onPress={() => setLocationId(l.id)}
                  style={[styles.chip, active && styles.chipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {lang === 'en' ? l.nameEnglish : l.nameHindi}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={COMMON_STYLES.card}>
          {rows.map((r, i) => (
            <View key={r.label} style={[styles.row, i > 0 && styles.rowDivider]}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <View style={styles.rowValueWrap}>
                <Text style={styles.rowValue}>{r.value}</Text>
                {r.note ? <Text style={styles.rowNote}>{r.note}</Text> : null}
              </View>
            </View>
          ))}
        </View>

        <View style={COMMON_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="sunny-outline" size={19} color={COLORS.success} />
            <Text style={COMMON_STYLES.sectionTitle}>{t('panchangAuspicious')}</Text>
          </View>
          <TimeRow label={t('panchangBrahma')} value={range(day.brahmaMuhurat)} />
          <TimeRow label={t('panchangAbhijit')} value={range(day.abhijitMuhurat)} />
        </View>

        <View style={COMMON_STYLES.card}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="alert-circle-outline" size={19} color={COLORS.error} />
            <Text style={COMMON_STYLES.sectionTitle}>{t('panchangInauspicious')}</Text>
          </View>
          <TimeRow label={t('panchangRahu')} value={range(day.rahuKaal)} />
          <TimeRow label={t('panchangYamaganda')} value={range(day.yamaganda)} />
          <TimeRow label={t('panchangGulika')} value={range(day.gulikaKaal)} />
        </View>

        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('panchangUpcomingTitle')}</Text>
          <View style={[styles.chipRow, { marginTop: 10 }]}>
            {[
              { active: !festivalsOnly, label: t('panchangFilterAll'), onPress: () => setFestivalsOnly(false) },
              { active: festivalsOnly, label: t('panchangFilterFestivals'), onPress: () => setFestivalsOnly(true) },
            ].map((c) => (
              <Pressable key={c.label} onPress={c.onPress} style={[styles.chip, c.active && styles.chipActive]}>
                <Text style={[styles.chipText, c.active && styles.chipTextActive]}>{c.label}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ marginTop: 10, gap: 8 }}>
            {shownUpcoming.map((o) => {
              const diff = dayDiff(todayKey, o.dateKey);
              const when =
                diff === 0 ? t('panchangToday') : diff === 1 ? t('panchangTomorrow') : t('panchangDaysAway', { n: diff });
              const festival = o.kind === 'festival';
              return (
                <Pressable
                  key={`${o.id}-${o.dateKey}`}
                  onPress={() => goTo(o.dateKey)}
                  style={[styles.upItem, festival && styles.upItemFestival]}
                  accessibilityRole="button"
                >
                  <View style={{ flex: 1 }}>
                    <Text style={COMMON_STYLES.mutedText}>{formatDateKey(o.dateKey, lang)}</Text>
                    <Text style={styles.upName}>{getObservanceName(o, lang)}</Text>
                  </View>
                  <Text style={styles.upWhen}>{when}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text style={[COMMON_STYLES.mutedText, { fontSize: 12 }]}>
          {t('panchangDisclaimer', { city: lang === 'en' ? location.nameEnglish : location.nameHindi })}
        </Text>
      </ScrollView>
    </>
  );
}

function TimeRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.timeRow}>
      <Text style={styles.timeLabel}>{label}</Text>
      <Text style={styles.timeValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  navRow: { flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'center' },
  navBtn: { width: 46, paddingHorizontal: 0 },
  todayBtn: { flex: 1 },
  todayTextActive: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  sunRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  sunBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.accentSoft,
  },
  sunTime: { fontSize: 16, fontWeight: '700', color: COLORS.secondary },
  observanceBox: {
    marginTop: 12,
    padding: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.accent,
    backgroundColor: '#FFF6E8',
  },
  observanceText: { fontSize: 14.5, fontWeight: '700', color: COLORS.secondary, lineHeight: 21 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  smallHeading: { fontSize: 15, fontWeight: '700', color: COLORS.secondary },
  chipRow: { flexDirection: 'row', gap: 8, flexWrap: 'nowrap' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13.5, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: '#FFFFFF' },
  row: { flexDirection: 'row', paddingVertical: 10, gap: 12 },
  rowDivider: { borderTopWidth: 1, borderTopColor: COLORS.border },
  rowLabel: { width: 92, fontSize: 13.5, color: COLORS.textMuted, paddingTop: 1 },
  rowValueWrap: { flex: 1 },
  rowValue: { fontSize: 15.5, fontWeight: '700', color: COLORS.secondary },
  rowNote: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2, lineHeight: 18 },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    borderStyle: 'dashed',
  },
  timeLabel: { fontSize: 14.5, fontWeight: '600', color: COLORS.text },
  timeValue: { fontSize: 14.5, fontWeight: '700', color: COLORS.secondary },
  upItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  upItemFestival: { backgroundColor: '#FFF6E8', borderColor: COLORS.accent },
  upName: { fontSize: 15, fontWeight: '700', color: COLORS.secondary, marginTop: 1 },
  upWhen: { fontSize: 12, color: COLORS.textMuted },
});
