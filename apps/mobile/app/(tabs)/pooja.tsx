import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  getIstDateContext,
  getWeekdayInfo,
  WEEKDAYS,
  type WeekdayKey,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

const VALID_DAYS = new Set<WeekdayKey>(WEEKDAYS.map((w) => w.key));

export default function PoojaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ day?: string; deity?: string }>();
  const ist = getIstDateContext();

  const {
    getDeitiesForWeekday,
    getDeityBySlug,
    getPoojaGuideByDeityId,
    getMantraBySlug,
  } = useDevotionalContent();

  const initialDay: WeekdayKey =
    params.day && VALID_DAYS.has(params.day as WeekdayKey)
      ? (params.day as WeekdayKey)
      : ist.weekdayKey;

  const [selectedDay, setSelectedDay] = useState<WeekdayKey>(initialDay);
  const deityOptions = getDeitiesForWeekday(selectedDay);
  const [selectedDeitySlug, setSelectedDeitySlug] = useState<string>(
    params.deity || deityOptions[0]?.deity.slug || 'shiva'
  );

  useEffect(() => {
    if (params.day && VALID_DAYS.has(params.day as WeekdayKey)) {
      setSelectedDay(params.day as WeekdayKey);
    }
  }, [params.day]);

  useEffect(() => {
    const options = getDeitiesForWeekday(selectedDay);
    if (params.deity) {
      setSelectedDeitySlug(params.deity);
    } else if (!options.some((o) => o.deity.slug === selectedDeitySlug)) {
      setSelectedDeitySlug(options[0]?.deity.slug ?? 'shiva');
    }
  }, [selectedDay, params.deity, selectedDeitySlug, getDeitiesForWeekday]);

  const weekdayInfo = getWeekdayInfo(selectedDay);
  const activeDeity = getDeityBySlug(selectedDeitySlug) ?? deityOptions[0]?.deity;
  const activeGuide = activeDeity ? getPoojaGuideByDeityId(activeDeity.id) : undefined;
  const relevantMantras = (activeGuide?.relevantMantraSlugs ?? [])
    .map((slug) => getMantraBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader title="दैनिक एवं वार पूजा" showMusicShortcut showDeitiesShortcut />
      <LockedFeatureWrapper
        variant="screen"
        titleHindi="संपूर्ण दैनिक व वार पूजा विधि अनलॉक करें"
        descriptionHindi="सभी 7 वारों और 11 देवताओं की पूजा सामग्री, चरणबद्ध विधि और आरती निर्देश हेतु 2-दिन ट्रायल शुरू करें।"
      >
        <ScrollView contentContainerStyle={COMMON_STYLES.contentContainer}>
        {/* 7 Weekday Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          {WEEKDAYS.map((day) => {
            const active = day.key === selectedDay;
            const isToday = day.key === ist.weekdayKey;
            return (
              <Pressable
                key={day.key}
                onPress={() => setSelectedDay(day.key)}
                style={[styles.dayPill, active && styles.dayPillActive]}
              >
                <Text style={[styles.dayPillText, active && styles.dayPillTextActive]}>
                  {day.weekdayHindi} {isToday ? '(आज)' : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {weekdayInfo && (
          <View style={COMMON_STYLES.card}>
            <Text style={COMMON_STYLES.sectionTitle}>{weekdayInfo.weekdayHindi} — देव चयन</Text>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
              {weekdayInfo.traditionalSummaryHindi}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.pillsRow, { marginTop: 12 }]}
            >
              {deityOptions.map(({ relation, deity }) => {
                const isSelected = activeDeity?.id === deity.id;
                return (
                  <Pressable
                    key={relation.id}
                    onPress={() => setSelectedDeitySlug(deity.slug)}
                    style={[styles.deityOption, isSelected && styles.deityOptionActive]}
                  >
                    <DeityPortraitView
                      deityId={deity.id}
                      theme={deity.theme}
                      deityNameHindi={deity.nameHindi}
                    />
                    <Text style={styles.deityName}>{deity.nameHindi}</Text>
                    <Text style={styles.deityAssoc} numberOfLines={2}>
                      {relation.associationLabelHindi}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {activeDeity && activeGuide && (
          <>
            <View style={COMMON_STYLES.cardHighlight}>
              <View style={styles.headerFlex}>
                <View style={{ width: 96 }}>
                  <DeityPortraitView
                    deityId={activeDeity.id}
                    theme={activeDeity.theme}
                    deityNameHindi={activeDeity.nameHindi}
                  />
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={COMMON_STYLES.sectionTitle}>{activeGuide.titleHindi}</Text>
                  <Text style={COMMON_STYLES.mutedText}>आराध्य देव: {activeDeity.nameHindi}</Text>
                  <Pressable
                    onPress={() => router.push(`/deities/${activeDeity.slug}`)}
                    style={COMMON_STYLES.softBtn}
                  >
                    <Text style={styles.linkText}>संपूर्ण देव परिचय →</Text>
                  </Pressable>
                </View>
              </View>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
                {activeGuide.significanceHindi}
              </Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
                {activeGuide.introductionHindi}
              </Text>
            </View>

            {/* Preparation & Samagri */}
            <View style={COMMON_STYLES.card}>
              <Text style={COMMON_STYLES.sectionTitle}>पूर्व तैयारी एवं पूजा सामग्री</Text>
              <View style={{ marginTop: 10, gap: 6 }}>
                {activeGuide.preparationHindi.map((prep, idx) => (
                  <Text key={idx} style={COMMON_STYLES.bodyText}>
                    • {prep}
                  </Text>
                ))}
              </View>
              <View style={{ marginTop: 14, gap: 8 }}>
                {activeGuide.samagriItems.map((item) => (
                  <View key={item.id} style={styles.samagriRow}>
                    <Ionicons
                      name={item.isEssential ? 'checkmark-circle' : 'ellipse-outline'}
                      size={18}
                      color={item.isEssential ? COLORS.success : COLORS.textMuted}
                      style={{ marginTop: 2 }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>
                        {item.nameHindi} ({item.isEssential ? 'आवश्यक' : 'वैकल्पिक'})
                      </Text>
                      {item.substitutionHindi && (
                        <Text style={COMMON_STYLES.mutedText}>विकल्प: {item.substitutionHindi}</Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Step-by-Step Pooja Vidhi */}
            <View style={COMMON_STYLES.card}>
              <Text style={COMMON_STYLES.sectionTitle}>सरल पूजा विधि (क्रमबद्ध)</Text>
              <View style={{ marginTop: 12, gap: 12 }}>
                {activeGuide.stepsHindi.map((step) => (
                  <View key={step.stepNumber} style={styles.stepBox}>
                    <View style={styles.stepNum}>
                      <Text style={styles.stepNumText}>{step.stepNumber}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.itemTitle}>{step.titleHindi}</Text>
                      <Text style={COMMON_STYLES.bodyText}>{step.instructionHindi}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Relevant Mantras */}
            {relevantMantras.length > 0 && (
              <View style={COMMON_STYLES.card}>
                <Text style={COMMON_STYLES.sectionTitle}>संबंधित संस्कृत मंत्र</Text>
                <View style={{ marginTop: 12, gap: 14 }}>
                  {relevantMantras.map((m) => (
                    <View key={m.id} style={styles.mantraBox}>
                      <Text style={styles.itemTitle}>{m.titleHindi}</Text>
                      <Text style={[COMMON_STYLES.sanskritText, { fontSize: 18, marginTop: 6 }]}>
                        {m.sanskritDevanagari}
                      </Text>
                      <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
                        <Text style={{ fontWeight: '700', color: COLORS.text }}>उच्चारण: </Text>
                        {m.hindiPronunciation}
                      </Text>
                      <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
                        <Text style={{ fontWeight: '700', color: COLORS.text }}>अर्थ: </Text>
                        {m.hindiMeaning}
                      </Text>
                      <View style={[styles.rowGap, { marginTop: 10 }]}>
                        <Pressable
                          onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: m.slug } })}
                          style={[COMMON_STYLES.primaryBtn, { flex: 1, minHeight: 40, paddingVertical: 8 }]}
                        >
                          <Text style={COMMON_STYLES.primaryBtnText}>Start Jaap</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => router.push(`/mantras/${m.slug}`)}
                          style={[COMMON_STYLES.outlineBtn, { flex: 1, minHeight: 40, paddingVertical: 8 }]}
                        >
                          <Text style={COMMON_STYLES.outlineBtnText}>संदर्भ व अर्थ</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Aarti, Concluding & Notes */}
            <View style={COMMON_STYLES.card}>
              <Text style={COMMON_STYLES.sectionTitle}>आरती, समापन एवं स्रोत</Text>
              <Text style={[styles.itemTitle, { marginTop: 8 }]}>
                {activeGuide.aartiInfo.titleHindi} ({activeGuide.aartiInfo.verificationStatus})
              </Text>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 4 }]}>
                {activeGuide.aartiInfo.guidanceHindi}
              </Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
                {activeGuide.importantNotesHindi}
              </Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 8, fontSize: 12 }]}>
                स्रोत: {activeGuide.sourceReference}
              </Text>
            </View>
          </>
        )}
        </ScrollView>
      </LockedFeatureWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pillsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  dayPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayPillActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  dayPillText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  dayPillTextActive: {
    color: '#FFFFFF',
  },
  deityOption: {
    width: 140,
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    gap: 6,
  },
  deityOptionActive: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF5E6',
  },
  deityName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  deityAssoc: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  headerFlex: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  samagriRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  stepBox: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  mantraBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 10,
  },
});
