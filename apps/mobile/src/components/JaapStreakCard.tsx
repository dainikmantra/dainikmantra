import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { buildStreakShareCard, getIstDateContext, getJaapBadgeTitle, JAAP_BADGES } from '@dainikmantra/shared';
import { ShareButton } from './share/ShareButton';
import { useMobileState } from '../context/MobileStateContext';
import { useTranslation } from '../i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../lib/theme';
import { useJaapStats } from '../lib/useJaapStats';

const WEEKDAY_SHORT = {
  hi: ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'],
  en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
};

/** Indian digit grouping (1,08,000) without relying on Intl support in the JS engine. */
function formatIndian(n: number): string {
  const s = String(Math.floor(n));
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${last3}`;
}

/** Jaap streak, totals, last-7-days strip and badges. */
export function JaapStreakCard({ showCta = false }: { showCta?: boolean }) {
  const router = useRouter();
  const { language, t } = useTranslation();
  const lang = language === 'en' ? 'en' : 'hi';
  const { user } = useMobileState();
  const stats = useJaapStats();
  const lit = stats.currentStreak > 0;

  const message = stats.doneToday
    ? t('streakDoneToday')
    : lit
      ? t('streakKeepAlive', { n: stats.currentStreak })
      : t('streakStart');

  return (
    <View style={COMMON_STYLES.cardHighlight}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('streakTitle')}</Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 2 }]}>{message}</Text>
        </View>
        <View
          style={[styles.flame, lit && styles.flameLit]}
          accessible
          accessibilityLabel={`${stats.currentStreak} ${t('streakCurrentLabel')}`}
        >
          <Text style={[styles.flameIcon, !lit && { opacity: 0.35 }]}>🔥</Text>
          <Text style={[styles.flameCount, !lit && { color: COLORS.textMuted }]}>{stats.currentStreak}</Text>
          <Text style={styles.flameLabel}>{t('streakCurrentLabel')}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        {[
          { value: String(stats.bestStreak), label: t('streakBestLabel') },
          { value: formatIndian(stats.totalCount), label: t('streakTotalLabel') },
          { value: String(stats.activeDays), label: t('streakDaysLabel') },
        ].map((s) => (
          <View key={s.label} style={styles.statBox}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.subhead}>{t('streakLast7')}</Text>
      <View style={styles.weekRow}>
        {stats.last7.map((d, i) => {
          const weekday = new Date(`${d.dateKey}T00:00:00Z`).getUTCDay();
          const done = d.count > 0;
          const isToday = i === stats.last7.length - 1;
          return (
            <View key={d.dateKey} style={styles.dayCol}>
              <View style={[styles.dot, done && styles.dotDone, isToday && styles.dotToday]}>
                {done ? <Text style={styles.dotTick}>✓</Text> : null}
              </View>
              <Text style={styles.dayLabel}>{WEEKDAY_SHORT[lang][weekday]}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.subhead}>{t('streakBadgesTitle')}</Text>
      <View style={styles.badgeWrap}>
        {JAAP_BADGES.map((b) => {
          const earned = stats.earnedBadgeIds.includes(b.id);
          return (
            <View key={b.id} style={[styles.badge, earned ? styles.badgeEarned : styles.badgeLocked]}>
              <Text style={[styles.badgeText, earned && styles.badgeTextEarned]}>
                {b.icon} {getJaapBadgeTitle(b, lang)}
              </Text>
            </View>
          );
        })}
      </View>

      {stats.nextBadge && (
        <View style={{ marginTop: 12, gap: 6 }}>
          <Text style={COMMON_STYLES.mutedText}>
            {t('streakNextBadge', {
              badge: `${stats.nextBadge.badge.icon} ${getJaapBadgeTitle(stats.nextBadge.badge, lang)}`,
            })}
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.max(4, stats.nextBadge.progress * 100)}%` }]} />
          </View>
        </View>
      )}

      {lit && (
        <ShareButton
          style={{ marginTop: 12, alignSelf: 'flex-start' }}
          getModel={() => buildStreakShareCard(stats, getIstDateContext().isoDateIst, lang)}
        />
      )}

      {showCta && (
        <Pressable
          onPress={() => router.push('/(tabs)/jaap')}
          style={[COMMON_STYLES.primaryBtn, { marginTop: 14 }]}
          accessibilityRole="button"
        >
          <Text style={COMMON_STYLES.primaryBtnText}>{t('streakStartJaapBtn')}</Text>
        </Pressable>
      )}
      {!user && <Text style={[COMMON_STYLES.mutedText, { marginTop: 10, fontSize: 12.5 }]}>{t('streakGuestNote')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  flame: {
    alignItems: 'center',
    minWidth: 80,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.backgroundSoft,
  },
  flameLit: { backgroundColor: '#FFF1DC' },
  flameIcon: { fontSize: 22 },
  flameCount: { fontSize: 24, fontWeight: '800', color: COLORS.secondary },
  flameLabel: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  statValue: { fontSize: 17, fontWeight: '800', color: COLORS.secondary },
  statLabel: { fontSize: 11.5, color: COLORS.textMuted, textAlign: 'center' },
  subhead: { marginTop: 14, fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  dayCol: { alignItems: 'center', gap: 3, flex: 1 },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dotToday: { borderColor: COLORS.accent, borderWidth: 2.5 },
  dotTick: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  dayLabel: { fontSize: 11.5, color: COLORS.textMuted },
  badgeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill, borderWidth: 1 },
  badgeEarned: { backgroundColor: COLORS.accentSoft, borderColor: COLORS.accent },
  badgeLocked: { borderColor: COLORS.border, borderStyle: 'dashed', opacity: 0.55 },
  badgeText: { fontSize: 12, color: COLORS.textMuted },
  badgeTextEarned: { color: COLORS.secondary, fontWeight: '700' },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: COLORS.border, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
});
