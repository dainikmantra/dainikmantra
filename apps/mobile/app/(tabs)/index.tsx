import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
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
  selectDailyDeityImage,
  WEEKDAYS,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { CircularProgressSvg } from '../../src/components/CircularProgressSvg';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { useTranslation } from '../../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';
import { usePanchangLocation } from '../../src/lib/panchangLocation';
import { ShareButton } from '../../src/components/share/ShareButton';

export default function HomeScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);

  const {
    mantras,
    darshanImages,
    dataSource,
    contentError,
    refreshContent,
    getDeitiesForWeekday,
    getDeityById,
    getPoojaGuideByDeityId,
  } = useDevotionalContent();

  const {
    user,
    hasPremiumAccess,
    subscription,
    isOffline,
    activeJaap,
    selectedRashi,
    activeAudioItem,
    audioStatus,
    toggleMusicPlay,
    openFullPlayer,
  } = useMobileState();

  const ist = getIstDateContext();
  const [panchangLocation] = usePanchangLocation();
  const panchangLang = language === 'en' ? 'en' : 'hi';
  const panchang = useMemo(() => getPanchang(ist.isoDateIst, panchangLocation), [ist.isoDateIst, panchangLocation]);
  const upcomingFestivals = useMemo(
    () => getObservances(ist.isoDateIst, 120, panchangLocation).filter((o) => o.kind === 'festival'),
    [ist.isoDateIst, panchangLocation]
  );
  const todayDeities = getDeitiesForWeekday(ist.weekdayKey);
  const activeFestival = getActiveFestivalForIstDate(ist.isoDateIst);
  const festivalDeity = activeFestival
    ? getDeityById(activeFestival.featuredDeityId)
    : undefined;
  const primaryDeity = festivalDeity ?? todayDeities[0]?.deity;
  const primaryGuide = primaryDeity ? getPoojaGuideByDeityId(primaryDeity.id) : undefined;
  const todayMantras = primaryDeity
    ? mantras.filter((m) => m.deityId === primaryDeity.id && m.publicationStatus === 'PUBLISHED')
    : [];
  const featuredMantra =
    todayMantras.find((m) => m.verificationStatus === 'VERIFIED') ??
    todayMantras[0] ??
    mantras[0];

  const todayDarshan = primaryDeity
    ? selectDailyDeityImage(primaryDeity.id, {
        isoDateIstOverride: ist.isoDateIst,
        collection: darshanImages,
      })
    : null;

  const myRashi = getRashiByKey(selectedRashi);
  const featuredCategories = HOME_MANTRA_CATEGORY_KEYS.map((key) =>
    MANTRA_CATEGORIES.find((cat) => cat.key === key)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshContent();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader showMusicShortcut showDeitiesShortcut />
      <ScrollView
        contentContainerStyle={COMMON_STYLES.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={COLORS.primary}
          />
        }
      >
        {(isOffline || contentError) && (
          <StateNotice
            variant="warning"
            message={
              isOffline
                ? t('offlineNotice')
                : contentError ?? ''
            }
          />
        )}

        {/* Namaste Greeting Hero */}
        <View style={COMMON_STYLES.cardHighlight}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>
              {language === 'en' ? ist.weekdayEnglish : ist.weekdayHindi} •{' '}
              {language === 'en' ? ist.formattedDateEnglish : ist.formattedDateHindi} (IST)
            </Text>
          </View>
          <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, fontSize: 23, lineHeight: 31 }]}>
            {t('homeGreetingLine', { name: user?.fullName ? ` ${user.fullName}` : '' })}{'\n'}
            {t('homeHeroTitle')}
          </Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
            {t('homeHeroSubtitle')}
          </Text>
          <View style={[styles.rowGap, { marginTop: 14 }]}>
            <Pressable
              onPress={() => router.push('/(tabs)/pooja')}
              style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
            >
              <Ionicons name="flame" size={18} color="#FFFFFF" />
              <Text style={COMMON_STYLES.primaryBtnText}>{t('homeHeroPoojaBtn')}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/jaap')}
              style={[COMMON_STYLES.secondaryBtn, { flex: 1 }]}
            >
              <MaterialCommunityIcons name="meditation" size={18} color="#FFFFFF" />
              <Text style={COMMON_STYLES.primaryBtnText}>{t('navJaap')}</Text>
            </Pressable>
          </View>
        </View>

        {/* Section 1: Daily Darshan */}
        {primaryDeity && (
          <View style={COMMON_STYLES.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <View style={COMMON_STYLES.badge}>
                  <Text style={COMMON_STYLES.badgeText}>
                    {t('homeDailyDarshanTitle')} •{' '}
                    {language === 'en' ? ist.formattedDateEnglish : ist.formattedDateHindi}
                  </Text>
                </View>
                <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 8 }]}>
                  {getDeityName(primaryDeity, language)}
                </Text>
              </View>
              <Text style={styles.sourceTag}>
                {dataSource === 'supabase' ? t('cloudLive') : t('offlineReady')}
              </Text>
            </View>

            {activeFestival && (
              <View style={{ marginTop: 8 }}>
                <StateNotice
                  variant="info"
                  message={t('homeFestivalBanner', {
                    nameHindi: activeFestival.nameHindi,
                    nameEnglish: activeFestival.nameEnglish,
                  })}
                />
              </View>
            )}

            <View style={{ alignItems: 'center', marginTop: 14 }}>
              <DeityPortraitView
                deityId={primaryDeity.id}
                theme={primaryDeity.theme}
                deityNameHindi={getDeityName(primaryDeity, language)}
                width={230}
                showDisclosure
              />
            </View>

            <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
              {language === 'en'
                ? todayDarshan?.image?.titleEnglish ?? getDeityShortDescription(primaryDeity, language)
                : todayDarshan?.image?.titleHindi ?? primaryDeity.shortDescriptionHindi}
            </Text>

            <View style={[styles.rowGap, { marginTop: 14 }]}>
              <Pressable
                onPress={() => router.push(`/deities/${primaryDeity.slug}`)}
                style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
              >
                <Text style={COMMON_STYLES.primaryBtnText}>{t('homeViewPoojaBtn')}</Text>
              </Pressable>
              {featuredMantra && (
                <Pressable
                  onPress={() => router.push(`/mantras/${featuredMantra.slug}`)}
                  style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
                >
                  <Text style={COMMON_STYLES.outlineBtnText}>{t('homeReadMantraBtn')}</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Section 2: Multi-Deity Selection for Today (Protected with Paywall Blur) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi={t('lockWorshipTitle')}
          descriptionHindi={t('lockWorshipDesc')}
        >
          <View style={{ gap: 10 }}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={COMMON_STYLES.sectionTitle}>{t('homeTodayWorshipTitle')}</Text>
                <Text style={COMMON_STYLES.sectionSubtitle}>
                  {t('homeTodayWorshipSubtitle', {
                    weekday: language === 'en' ? ist.weekdayEnglish : ist.weekdayHindi,
                  })}
                </Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/pooja')} style={COMMON_STYLES.softBtn}>
                <Text style={styles.linkText}>{t('viewAll')}</Text>
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
              {todayDeities.map(({ relation, deity }) => (
                <Pressable
                  key={relation.id}
                  onPress={() => router.push(`/deities/${deity.slug}`)}
                  style={[COMMON_STYLES.card, styles.deityCardH]}
                >
                  <DeityPortraitView
                    deityId={deity.id}
                    theme={deity.theme}
                    deityNameHindi={getDeityName(deity, language)}
                  />
                  <Text style={styles.deityCardTitle}>{getDeityName(deity, language)}</Text>
                  <Text style={styles.deityCardLabel} numberOfLines={2}>
                    {getRelationTraditionLabel(relation, language)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </LockedFeatureWrapper>

        {/* Section 3: Daily Recommended Mantra (Free Preview) */}
        {featuredMantra && (
          <View style={COMMON_STYLES.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={COMMON_STYLES.badge}>
                <Text style={COMMON_STYLES.badgeText}>{t('homeTodayMantraBadge')}</Text>
              </View>
              <Text style={styles.verifyTag}>
                {featuredMantra.verificationStatus === 'VERIFIED'
                  ? t('verifiedBadge')
                  : t('needsReviewBadge')}
              </Text>
            </View>

            <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10 }]}>
              {getMantraTitle(featuredMantra, language)}
            </Text>

            <View style={[COMMON_STYLES.sanskritBox, { marginTop: 12 }]}>
              <Text style={COMMON_STYLES.sanskritText}>{featuredMantra.sanskritDevanagari}</Text>
            </View>

            <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
              <Text style={{ fontWeight: '700' }}>{t('homePronunciationLabel')}: </Text>
              {featuredMantra.hindiPronunciation}
            </Text>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              <Text style={{ fontWeight: '700', color: COLORS.text }}>{t('homeMeaningLabel')}: </Text>
              {getMantraMeaning(featuredMantra, language)}
            </Text>

            <View style={[styles.rowGap, { marginTop: 14 }]}>
              <Pressable
                onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: featuredMantra.slug } })}
                style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
              >
                <Text style={COMMON_STYLES.primaryBtnText}>{t('homeStartJaapBtn')}</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/mantras')}
                style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
              >
                <Text style={COMMON_STYLES.outlineBtnText}>
                  {t('homeAllMantrasBtn')} ({mantras.length})
                </Text>
              </Pressable>
            </View>
            <ShareButton
              style={{ marginTop: 10, alignSelf: 'flex-start' }}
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
          </View>
        )}

        {/* Section 4: Active / Shortcut Jaap Counter (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi={t('lockJaapTitle')}
          descriptionHindi={t('lockJaapDesc')}
        >
          <View style={[COMMON_STYLES.card, { alignItems: 'center', gap: 12 }]}>
            <Text style={COMMON_STYLES.sectionTitle}>{t('homeJaapCardTitle')}</Text>
            <CircularProgressSvg current={activeJaap.count} target={activeJaap.target} size={154} />
            <Text style={COMMON_STYLES.mutedText}>
              {activeJaap.count > 0 && !activeJaap.isCompleted
                ? t('homeJaapResumeHint', { count: activeJaap.count, target: activeJaap.target })
                : t('homeJaapDefaultHint')}
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/jaap')}
              style={[COMMON_STYLES.primaryBtn, { width: '100%' }]}
            >
              <Text style={COMMON_STYLES.primaryBtnText}>
                {activeJaap.count > 0 ? t('homeContinueJaap') : t('homeOpenCounterBtn')}
              </Text>
            </Pressable>
          </View>
        </LockedFeatureWrapper>

        {/* Section 5: Mantra Categories Quick Grid (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi={t('lockMantrasTitle')}
          descriptionHindi={t('lockMantrasDesc')}
        >
          <View style={COMMON_STYLES.card}>
            <View style={styles.sectionHeaderRow}>
              <Text style={COMMON_STYLES.sectionTitle}>{t('homeMantraCategoriesTitle')}</Text>
              <Pressable onPress={() => router.push('/mantras')}>
                <Text style={styles.linkText}>{t('viewAll')} →</Text>
              </Pressable>
            </View>
            <View style={styles.chipGrid}>
              {featuredCategories.map((cat) => (
                <Pressable
                  key={cat.key}
                  onPress={() => router.push({ pathname: '/mantras', params: { category: cat.key } })}
                  style={styles.catChip}
                >
                  <Text style={styles.catChipText}>{getMantraCategoryTitle(cat, language)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </LockedFeatureWrapper>

        {/* Section 6: Bhakti Audio Quick Preview (Protected) */}
        {activeAudioItem && (
          <LockedFeatureWrapper
            variant="card"
            titleHindi={t('lockAudioTitle')}
            descriptionHindi={t('lockAudioDesc')}
          >
            <View style={COMMON_STYLES.card}>
              <View style={styles.sectionHeaderRow}>
                <Text style={COMMON_STYLES.sectionTitle}>{t('homeAudioCardTitle')}</Text>
                <Pressable onPress={() => router.push('/music')}>
                  <Text style={styles.linkText}>{t('allTracks')} →</Text>
                </Pressable>
              </View>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 8, fontWeight: '700' }]}>
                {getAudioTitle(activeAudioItem, language)}
              </Text>
              <Text style={COMMON_STYLES.mutedText}>
                {getAudioDeityName(activeAudioItem, language)} • {activeAudioItem.durationLabel}
              </Text>
              <View style={[styles.rowGap, { marginTop: 12 }]}>
                <Pressable onPress={toggleMusicPlay} style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}>
                  <Ionicons
                    name={audioStatus === 'playing' ? 'pause' : 'play'}
                    size={18}
                    color="#FFFFFF"
                  />
                  <Text style={COMMON_STYLES.primaryBtnText}>
                    {audioStatus === 'playing' ? t('homePauseBtn') : t('homePlayBtn')}
                  </Text>
                </Pressable>
                <Pressable onPress={openFullPlayer} style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}>
                  <Text style={COMMON_STYLES.outlineBtnText}>{t('homeFullPlayerBtn')}</Text>
                </Pressable>
              </View>
            </View>
          </LockedFeatureWrapper>
        )}

        {/* Today's Panchang */}
        <Pressable onPress={() => router.push('/panchang')} style={COMMON_STYLES.card} accessibilityRole="button">
          <View style={styles.sectionHeaderRow}>
            <Text style={[COMMON_STYLES.sectionTitle, { flex: 1 }]}>{t('panchangTitle')}</Text>
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
          </View>
          <Text style={[COMMON_STYLES.bodyText, { marginTop: 8, fontWeight: '700' }]}>
            {getPurnimantaMonthName(panchang, panchangLang)} • {getPakshaName(panchang.tithiNumber, panchangLang)} •{' '}
            {getTithiName(panchang.tithiNumber, panchangLang)}
          </Text>
          <Text style={COMMON_STYLES.mutedText}>
            {t('panchangNakshatra')}: {getNakshatraName(panchang.nakshatraIndex, panchangLang)} • {t('panchangRahu')}:{' '}
            {formatIstTime(panchang.rahuKaal.start, panchangLang)} – {formatIstTime(panchang.rahuKaal.end, panchangLang)}
          </Text>
          <Text style={COMMON_STYLES.mutedText}>
            {t('panchangSunrise')} {formatIstTime(panchang.sunrise, panchangLang)} • {t('panchangSunset')}{' '}
            {formatIstTime(panchang.sunset, panchangLang)}
          </Text>
          {upcomingFestivals[0] && (
            <Text style={[COMMON_STYLES.bodyText, { marginTop: 6 }]}>
              🪔 {getObservanceName(upcomingFestivals[0], panchangLang)} — {formatDateKey(upcomingFestivals[0].dateKey, panchangLang)}
            </Text>
          )}
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 6, fontSize: 12, fontWeight: '700', color: COLORS.secondary }]}>
            {t('panchangHomeCta')} →
          </Text>
        </Pressable>

        {/* Section 7: Daily Rashifal Preview (Protected) */}
        {FEATURES.rashifal && (
          <LockedFeatureWrapper
            variant="card"
            titleHindi={t('lockRashifalTitle')}
            descriptionHindi={t('lockRashifalDesc')}
          >
            <Pressable
              onPress={() => router.push('/(tabs)/rashifal')}
              style={COMMON_STYLES.card}
            >
              <View style={styles.sectionHeaderRow}>
                <Text style={[COMMON_STYLES.sectionTitle, { flex: 1 }]}>
                  {t('homeRashifalTitle', {
                    rashi: getRashiName(myRashi, language),
                    symbol: myRashi.symbol,
                  })}
                </Text>
                <Ionicons name="chevron-forward" size={20} color={COLORS.secondary} />
              </View>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 8 }]} numberOfLines={3}>
                {getRashiOverview(myRashi, language)}
              </Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 6, fontSize: 12 }]}>
                {t('homeRashifalTapHint')}
              </Text>
            </Pressable>
          </LockedFeatureWrapper>
        )}

        {/* Section 8: Quick Weekdays + Primary Pooja Link (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi={t('lockWeekdaysTitle')}
          descriptionHindi={t('lockWeekdaysDesc')}
        >
          <View style={COMMON_STYLES.card}>
            <Text style={COMMON_STYLES.sectionTitle}>{t('homeWeekdaysTitle')}</Text>
            {primaryGuide && (
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
                {t('homePrimaryGuideLabel', { title: getPoojaTitle(primaryGuide, language) })}
              </Text>
            )}
            <View style={styles.chipGrid}>
              {WEEKDAYS.map((day) => (
                <Pressable
                  key={day.key}
                  onPress={() => router.push({ pathname: '/(tabs)/pooja', params: { day: day.key } })}
                  style={[
                    styles.catChip,
                    day.key === ist.weekdayKey && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      day.key === ist.weekdayKey && { color: '#FFFFFF' },
                    ]}
                  >
                    {getWeekdayName(day, language)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 12 }]}>
              {t('homeFestivalsLabel', {
                list: upcomingFestivals
                  .slice(0, 4)
                  .map((o) => `${getObservanceName(o, panchangLang)} (${formatDateKey(o.dateKey, panchangLang)})`)
                  .join(' • '),
              })}
            </Text>
          </View>
        </LockedFeatureWrapper>

        {!hasPremiumAccess && (
          <Pressable
            onPress={() => router.push(user ? '/subscription' : '/auth')}
            style={COMMON_STYLES.primaryBtn}
          >
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
            <Text style={COMMON_STYLES.primaryBtnText}>
              {user ? t('homeUnlockCtaSignedIn') : t('homeUnlockCtaGuest')}
            </Text>
          </Pressable>
        )}

        {hasPremiumAccess && subscription?.isSimulated && (
          <StateNotice variant="info" message={t('homeSimNotice')} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hScroll: {
    gap: 12,
    paddingVertical: 4,
  },
  deityCardH: {
    width: 152,
    padding: 10,
    gap: 6,
  },
  deityCardTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  deityCardLabel: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  sourceTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  verifyTag: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.success,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondary,
  },
});
