import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Redirect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  buildDemoHoroscopeStore,
  FEATURES,
  getAdjacentHoroscopeDates,
  getHoroscopeSignForDateIst,
  getIstDateContext,
  getRashifalDisclaimer,
  buildRashifalShareCard,
  getRashiCareer,
  getRashiFinance,
  getRashiLuckyColour,
  getRashiName,
  getRashiOverview,
  getRashiRelationships,
  getRashiWellbeing,
  RASHIFAL_DISCLAIMER_HINDI,
  RASHIFAL_LIST,
  type DailyHoroscopeRecord,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useMobileState } from '../../src/context/MobileStateContext';
import { useTranslation } from '../../src/i18n';
import { ShareButton } from '../../src/components/share/ShareButton';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';
import { fetchRashifalByDateIst } from '../../src/services/contentService';

export default function RashifalRoute() {
  return FEATURES.rashifal ? <RashifalScreen /> : <Redirect href="/(tabs)" />;
}

function RashifalScreen() {
  const { language, t } = useTranslation();
  const { selectedRashi, setSelectedRashi } = useMobileState();
  const ist = getIstDateContext();
  const fallbackStore = useMemo(() => buildDemoHoroscopeStore(), []);
  const [selectedDateIst, setSelectedDateIst] = useState(ist.isoDateIst);
  const [cloudRecord, setCloudRecord] = useState<DailyHoroscopeRecord | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchRashifalByDateIst(selectedDateIst).then((res) => {
      if (!active) return;
      if (res.source === 'supabase') {
        setCloudRecord(res.record);
        setAvailableDates(res.availableDates);
        setCloudNotice(null);
      } else {
        setCloudRecord(null);
        setAvailableDates([]);
        setCloudNotice(res.errorMessage);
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
  const fallbackAdj = getAdjacentHoroscopeDates(selectedDateIst, effectiveStore);
  const idx = availableDates.indexOf(selectedDateIst);
  const prevDateIst =
    availableDates.length > 0 && idx > 0 ? availableDates[idx - 1] : fallbackAdj.prevDateIst;
  const nextDateIst =
    availableDates.length > 0 && idx >= 0 && idx < availableDates.length - 1
      ? availableDates[idx + 1]
      : fallbackAdj.nextDateIst;

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader title={t('rashifalHeaderTitle')} showMusicShortcut />
      <LockedFeatureWrapper
        variant="screen"
        titleHindi={t('lockRashifalTitle')}
        descriptionHindi={t('lockRashifalDesc')}
      >
        <ScrollView contentContainerStyle={COMMON_STYLES.contentContainer}>
        {cloudNotice && <StateNotice variant="warning" message={cloudNotice} />}

        {/* Date Navigation */}
        <View style={[COMMON_STYLES.card, styles.dateBar]}>
          <Pressable
            onPress={() => prevDateIst && setSelectedDateIst(prevDateIst)}
            disabled={!prevDateIst}
            style={[COMMON_STYLES.softBtn, styles.dateNavBtn, !prevDateIst && { opacity: 0.4 }]}
          >
            <Ionicons name="chevron-back" size={14} color={COLORS.secondary} />
            <Text style={styles.dateBtnText} numberOfLines={1}>{t('rashifalPrevDay')}</Text>
          </Pressable>

          <Pressable
            onPress={() => setSelectedDateIst(ist.isoDateIst)}
            style={[COMMON_STYLES.outlineBtn, styles.dateNavBtn]}
          >
            <Text style={[COMMON_STYLES.outlineBtnText, styles.dateCenterText]} numberOfLines={1}>
              {selectedDateIst === ist.isoDateIst
                ? t('rashifalTodayDate', { date: ist.isoDateIst })
                : selectedDateIst}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => nextDateIst && setSelectedDateIst(nextDateIst)}
            disabled={!nextDateIst}
            style={[COMMON_STYLES.softBtn, styles.dateNavBtn, !nextDateIst && { opacity: 0.4 }]}
          >
            <Text style={styles.dateBtnText} numberOfLines={1}>{t('rashifalNextDay')}</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.secondary} />
          </Pressable>
        </View>

        {/* 12 Zodiac Sign Grid */}
        <View style={styles.rashiGrid}>
          {RASHIFAL_LIST.map((rashi) => {
            const selected = rashi.key === selectedRashi;
            return (
              <Pressable
                key={rashi.key}
                onPress={() => setSelectedRashi(rashi.key)}
                style={[styles.rashiTile, selected && styles.rashiTileActive]}
              >
                <View style={[styles.symbolCircle, selected && { backgroundColor: COLORS.primary }]}>
                  <Text style={[styles.symbolText, selected && { color: '#FFFFFF' }]}>
                    {rashi.symbol}
                  </Text>
                </View>
                <Text style={styles.rashiName}>{getRashiName(rashi, language)}</Text>
                <Text style={styles.rashiEng}>
                  {language === 'en' ? rashi.nameHindi : rashi.nameEnglish}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Detailed Prediction */}
        {loading && !result ? (
          <View style={[COMMON_STYLES.card, { alignItems: 'center', padding: 28 }]}>
            <ActivityIndicator color={COLORS.primary} />
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>{t('loading')}</Text>
          </View>
        ) : !result ? (
          <View style={COMMON_STYLES.card}>
            <Text style={COMMON_STYLES.sectionTitle}>
              {selectedDateIst} (IST)
            </Text>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
              {t('rashifalEmptyNotice', { date: selectedDateIst })}
            </Text>
            <Pressable
              onPress={() => setSelectedDateIst(ist.isoDateIst)}
              style={[COMMON_STYLES.primaryBtn, { marginTop: 12 }]}
            >
              <Text style={COMMON_STYLES.primaryBtnText}>{t('rashifalBackTodayBtn')}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={COMMON_STYLES.cardHighlight}>
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>
                {result.record.dateIst} IST •{' '}
                {result.record.isDemoContent ? t('rashifalDemoTag') : t('rashifalPublishedTag')}
              </Text>
            </View>
            <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, fontSize: 22 }]}>
              {result.item.symbol} {result.item.nameHindi} ({result.item.nameEnglish})
            </Text>
            <Text style={COMMON_STYLES.mutedText}>{result.item.elementHindi}</Text>
            {result.record.isDemoContent && (
              <Text
                style={[COMMON_STYLES.mutedText, { marginTop: 8, fontWeight: '600', color: COLORS.secondary }]}
                accessibilityRole="alert"
              >
                {t('rashifalDemoBanner')}
              </Text>
            )}

            <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
              {getRashiOverview(result.item, language)}
            </Text>

            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>{t('rashifalCareerHeading')}</Text>
              <Text style={COMMON_STYLES.bodyText}>{getRashiCareer(result.item, language)}</Text>
            </View>
            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>{t('rashifalFinanceHeading')}</Text>
              <Text style={COMMON_STYLES.bodyText}>{getRashiFinance(result.item, language)}</Text>
            </View>
            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>{t('rashifalRelationshipsHeading')}</Text>
              <Text style={COMMON_STYLES.bodyText}>{getRashiRelationships(result.item, language)}</Text>
            </View>
            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>{t('rashifalWellbeingHeading')}</Text>
              <Text style={COMMON_STYLES.bodyText}>{getRashiWellbeing(result.item, language)}</Text>
            </View>

            <View style={styles.luckyRow}>
              <Text style={styles.luckyText}>
                {t('rashifalLuckyColour')} {getRashiLuckyColour(result.item, language)}
              </Text>
              <Text style={styles.luckyText}>
                {t('rashifalLuckyNumber')} {result.item.luckyNumber}
              </Text>
            </View>

            <ShareButton
              style={{ marginTop: 12, alignSelf: 'flex-start' }}
              getModel={() =>
                buildRashifalShareCard(
                  {
                    signName: getRashiName(result.item, language),
                    symbol: result.item.symbol,
                    dateKey: result.record.dateIst,
                    overview: getRashiOverview(result.item, language),
                    luckyColour: getRashiLuckyColour(result.item, language),
                    sections: [
                      { label: t('rashifalCareerHeading'), value: getRashiCareer(result.item, language) },
                      { label: t('rashifalFinanceHeading'), value: getRashiFinance(result.item, language) },
                      { label: t('rashifalRelationshipsHeading'), value: getRashiRelationships(result.item, language) },
                      { label: t('rashifalWellbeingHeading'), value: getRashiWellbeing(result.item, language) },
                    ],
                  },
                  language === 'en' ? 'en' : 'hi'
                )
              }
            />

            <Text style={[COMMON_STYLES.mutedText, { marginTop: 12, fontSize: 12 }]}>
              {t('sourceLabel')}: {result.record.sourceLabelHindi}
            </Text>
          </View>
        )}

        <StateNotice
          variant="warning"
          message={getRashifalDisclaimer(RASHIFAL_DISCLAIMER_HINDI, language)}
        />
        </ScrollView>
      </LockedFeatureWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    padding: 12,
  },
  dateNavBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 38,
    flexShrink: 1,
  },
  dateBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  dateCenterText: {
    fontSize: 12.5,
  },
  rashiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  rashiTile: {
    width: '31.5%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  rashiTileActive: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF5E6',
  },
  symbolCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  rashiName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  rashiEng: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  sectionBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  subHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  luckyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  luckyText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
