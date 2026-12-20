import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  buildDemoHoroscopeStore,
  getAdjacentHoroscopeDates,
  getHoroscopeSignForDateIst,
  getIstDateContext,
  RASHIFAL_DISCLAIMER_HINDI,
  RASHIFAL_LIST,
  type DailyHoroscopeRecord,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useMobileState } from '../../src/context/MobileStateContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';
import { fetchRashifalByDateIst } from '../../src/services/contentService';

export default function RashifalScreen() {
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
      <BrandHeader title="दैनिक राशिफल (12 राशियाँ)" showMusicShortcut />
      <LockedFeatureWrapper
        variant="screen"
        titleHindi="संपूर्ण दैनिक राशिफल अनलॉक करें"
        descriptionHindi="सभी 12 राशियों का करियर, वित्त, संबंध व स्वास्थ्य विश्लेषण देखने के लिए 2-दिन ट्रायल शुरू करें।"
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
            <Text style={styles.dateBtnText} numberOfLines={1}>पिछला दिन</Text>
          </Pressable>

          <Pressable
            onPress={() => setSelectedDateIst(ist.isoDateIst)}
            style={[COMMON_STYLES.outlineBtn, styles.dateNavBtn]}
          >
            <Text style={[COMMON_STYLES.outlineBtnText, styles.dateCenterText]} numberOfLines={1}>
              {selectedDateIst === ist.isoDateIst ? `आज (${ist.isoDateIst})` : selectedDateIst}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => nextDateIst && setSelectedDateIst(nextDateIst)}
            disabled={!nextDateIst}
            style={[COMMON_STYLES.softBtn, styles.dateNavBtn, !nextDateIst && { opacity: 0.4 }]}
          >
            <Text style={styles.dateBtnText} numberOfLines={1}>अगला दिन</Text>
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
                <Text style={styles.rashiName}>{rashi.nameHindi}</Text>
                <Text style={styles.rashiEng}>{rashi.nameEnglish}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Detailed Prediction */}
        {loading && !result ? (
          <View style={[COMMON_STYLES.card, { alignItems: 'center', padding: 28 }]}>
            <ActivityIndicator color={COLORS.primary} />
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>राशिफल लोड हो रहा है...</Text>
          </View>
        ) : !result ? (
          <View style={COMMON_STYLES.card}>
            <Text style={COMMON_STYLES.sectionTitle}>
              {selectedDateIst} (IST) के लिए राशिफल उपलब्ध नहीं है
            </Text>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
              पुरानी तिथि के फल को आज के भविष्यफल के रूप में नहीं दिखाया जाता।
            </Text>
            <Pressable
              onPress={() => setSelectedDateIst(ist.isoDateIst)}
              style={[COMMON_STYLES.primaryBtn, { marginTop: 12 }]}
            >
              <Text style={COMMON_STYLES.primaryBtnText}>आज के राशिफल पर जाएँ</Text>
            </Pressable>
          </View>
        ) : (
          <View style={COMMON_STYLES.cardHighlight}>
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>
                {result.record.dateIst} IST • {result.record.isDemoContent ? 'Demo / Traditional Guidance' : 'Published'}
              </Text>
            </View>
            <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, fontSize: 22 }]}>
              {result.item.symbol} {result.item.nameHindi} ({result.item.nameEnglish})
            </Text>
            <Text style={COMMON_STYLES.mutedText}>{result.item.elementHindi}</Text>

            <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
              {result.item.overviewHindi}
            </Text>

            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>कार्य एवं व्यवसाय (Career)</Text>
              <Text style={COMMON_STYLES.bodyText}>{result.item.careerHindi}</Text>
            </View>
            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>आर्थिक स्थिति (Finance)</Text>
              <Text style={COMMON_STYLES.bodyText}>{result.item.financeHindi}</Text>
            </View>
            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>परिवार एवं संबंध (Relationships)</Text>
              <Text style={COMMON_STYLES.bodyText}>{result.item.relationshipsHindi}</Text>
            </View>
            <View style={styles.sectionBox}>
              <Text style={styles.subHeading}>स्वास्थ्य एवं मन (Wellbeing)</Text>
              <Text style={COMMON_STYLES.bodyText}>{result.item.wellbeingHindi}</Text>
            </View>

            <View style={styles.luckyRow}>
              <Text style={styles.luckyText}>शुभ रंग: {result.item.luckyColourHindi}</Text>
              <Text style={styles.luckyText}>शुभ अंक: {result.item.luckyNumber}</Text>
            </View>

            <Text style={[COMMON_STYLES.mutedText, { marginTop: 12, fontSize: 12 }]}>
              स्रोत: {result.record.sourceLabelHindi}
            </Text>
          </View>
        )}

        <StateNotice variant="warning" message={RASHIFAL_DISCLAIMER_HINDI} />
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
