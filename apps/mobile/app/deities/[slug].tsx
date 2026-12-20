import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  getAudioTitle,
  getDeityIntroduction,
  getDeityName,
  getDeitySourceReference,
  getDeityTraditionalSignificance,
  getFestivalName,
  getFestivalsByDeityId,
  getFestivalTiming,
  getMantraMeaning,
  getMantraTitle,
  getPoojaSignificance,
  getPoojaStepInstruction,
  getPoojaStepTitle,
  getPoojaTitle,
  getWeekdayName,
  WEEKDAYS,
  type WeekdayInfo,
} from '@dainikmantra/shared';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { useTranslation } from '../../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

export default function DeityDetailsScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const router = useRouter();
  const { language, t } = useTranslation();

  const {
    deities,
    mantras,
    audioTracks,
    weekdayRelations,
    getDeityBySlug,
    getPoojaGuideByDeityId,
  } = useDevotionalContent();

  const { selectTrack } = useMobileState();

  const deity = (slug ? getDeityBySlug(slug) : undefined) ?? deities[0];
  if (!deity) return null;

  const poojaGuide = getPoojaGuideByDeityId(deity.id);
  const deityMantras = mantras.filter(
    (m) => m.deityId === deity.id && m.publicationStatus === 'PUBLISHED'
  );
  const deityAudio = audioTracks.filter(
    (a) =>
      a.deityId === deity.id &&
      a.availabilityStatus === 'AVAILABLE' &&
      a.publicationStatus === 'PUBLISHED'
  );
  const associatedDays = weekdayRelations
    .filter((r) => r.deityId === deity.id && r.publicationStatus === 'PUBLISHED')
    .map((relation) => ({
      relation,
      weekday: WEEKDAYS.find((w) => w.key === relation.weekdayKey),
    }))
    .filter((x): x is { relation: typeof x.relation; weekday: WeekdayInfo } => Boolean(x.weekday));
  const festivals = getFestivalsByDeityId(deity.id);

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi={t('lockDeitiesTitle')}
      descriptionHindi={t('lockDeitiesDesc')}
    >
      <ScrollView style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
      <View style={COMMON_STYLES.cardHighlight}>
        <View style={{ alignItems: 'center' }}>
          <DeityPortraitView
            deityId={deity.id}
            theme={deity.theme}
            deityNameHindi={getDeityName(deity, language)}
            width={210}
            showDisclosure
          />
        </View>
        <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 14, textAlign: 'center', fontSize: 23 }]}>
          {getDeityName(deity, language)} ({language === 'en' ? deity.nameHindi : deity.nameEnglish})
        </Text>
        <Text style={[COMMON_STYLES.bodyText, { marginTop: 8 }]}>
          {getDeityIntroduction(deity, language)}
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          {getDeityTraditionalSignificance(deity, language)}
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8, fontSize: 12 }]}>
          {t('sourceLabel')}: {getDeitySourceReference(deity, language)}
        </Text>
      </View>

      {associatedDays.length > 0 && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('deityWeekdaysTitle')}</Text>
          <View style={styles.daysRow}>
            {associatedDays.map(({ relation, weekday }) => (
              <Pressable
                key={relation.id}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/pooja',
                    params: { day: weekday.key, deity: deity.slug },
                  })
                }
                style={COMMON_STYLES.softBtn}
              >
                <Text style={styles.dayLink}>{getWeekdayName(weekday, language)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {poojaGuide && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{getPoojaTitle(poojaGuide, language)}</Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
            {getPoojaSignificance(poojaGuide, language)}
          </Text>
          <View style={{ marginTop: 12, gap: 8 }}>
            {poojaGuide.stepsHindi.map((st) => (
              <Text key={st.stepNumber} style={COMMON_STYLES.bodyText}>
                {st.stepNumber}.{' '}
                <Text style={{ fontWeight: '700' }}>
                  {getPoojaStepTitle(poojaGuide.id, st, language)}:
                </Text>{' '}
                {getPoojaStepInstruction(poojaGuide.id, st, language)}
              </Text>
            ))}
          </View>
        </View>
      )}

      {deityMantras.length > 0 && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>
            {t('deityMantrasTitle')} ({deityMantras.length})
          </Text>
          <View style={{ marginTop: 12, gap: 12 }}>
            {deityMantras.map((m) => (
              <View key={m.id} style={styles.subBox}>
                <Text style={styles.subTitle}>{getMantraTitle(m, language)}</Text>
                <Text style={[COMMON_STYLES.sanskritText, { fontSize: 17, marginTop: 6 }]}>
                  {m.sanskritDevanagari}
                </Text>
                <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
                  {getMantraMeaning(m, language)}
                </Text>
                <View style={styles.btnRow}>
                  <Pressable
                    onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: m.slug } })}
                    style={[COMMON_STYLES.primaryBtn, { flex: 1, minHeight: 40, paddingVertical: 8 }]}
                  >
                    <Text style={COMMON_STYLES.primaryBtnText}>{t('homeStartJaapBtn')}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push(`/mantras/${m.slug}`)}
                    style={[COMMON_STYLES.outlineBtn, { flex: 1, minHeight: 40, paddingVertical: 8 }]}
                  >
                    <Text style={COMMON_STYLES.outlineBtnText}>{t('mantraFullDetailsBtn')}</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {deityAudio.length > 0 && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('deityAudioTitle')}</Text>
          <View style={{ marginTop: 10, gap: 8 }}>
            {deityAudio.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => selectTrack(a.id, true)}
                style={styles.audioRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.subTitle}>{getAudioTitle(a, language)}</Text>
                  <Text style={COMMON_STYLES.mutedText}>{a.durationLabel}</Text>
                </View>
                <Ionicons name="play-circle" size={28} color={COLORS.primary} />
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {festivals.length > 0 && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('deityFestivalsTitle')}</Text>
          <View style={{ marginTop: 10, gap: 8 }}>
            {festivals.map((f) => (
              <View key={f.id} style={styles.subBox}>
                <Text style={styles.subTitle}>{getFestivalName(f, language)}</Text>
                <Text style={COMMON_STYLES.mutedText}>{getFestivalTiming(f, language)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      </ScrollView>
    </LockedFeatureWrapper>
  );
}

const styles = StyleSheet.create({
  daysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  dayLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  subBox: {
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  subTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  audioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
